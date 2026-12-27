import { describe, expect, test } from 'vitest'
import { askNow, wayOf, type Browser } from '../../src/domain/install.ts'

const at = (agent: string, more: Partial<Browser> = {}): string => wayOf({ agent, touch: 0, installed: false, canAsk: false, ...more })
const CHROME = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Safari/605.1.15'
describe('how this browser installs the app', () => {
  test('already installed', () => expect(at(CHROME, { installed: true, canAsk: true })).toBe('done'))
  test('the browser lets us ask', () => expect(at(CHROME, { canAsk: true })).toBe('ask'))
  test('Android without our button: from the browser’s menu', () => expect(at(CHROME)).toBe('menu'))
  test('iPhone', () => expect(at(IPHONE)).toBe('iphone'))
  test('iPad says it is a Mac, but it has a touch screen', () => { expect(at(MAC, { touch: 5 })).toBe('iphone'); expect(at(MAC)).toBe('mac') })
  test('opened inside another app', () => {
    expect(at('Mozilla/5.0 (Linux; Android 16; X Build/B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/146.0.0.0 Mobile Safari/537.36')).toBe('inside')
    expect(at(`${CHROME} Instagram 400.0`)).toBe('inside')
    expect(at('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/500]')).toBe('insideIphone')
  })
  test('computers: Chrome and Edge can, Firefox can’t', () => {
    expect(at('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36')).toBe('computer')
    expect(at('Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0')).toBe('other')
  })
})
describe('when we ask by ourselves', () => {
  test('on the first visit, and once more after the first workout', () => {
    expect(askNow('ask', 0, 'first')).toBe(true)
    expect(askNow('ask', 1, 'first')).toBe(false)
    expect(askNow('ask', 1, 'workout')).toBe(true)
    expect(askNow('ask', 2, 'workout')).toBe(false)
  })
  test('never when it is installed, or takes looking for a menu on a computer', () => { expect(askNow('done', 0, 'first')).toBe(false); for (const w of ['other', 'computer', 'mac'] as const) expect(askNow(w, 0, 'first')).toBe(false) })
})
