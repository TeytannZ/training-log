import { describe, expect, test } from 'vitest'
import { mayTell, type Moment } from '../../src/domain/update.ts'

const HOUR = 3_600_000
const now = 100 * HOUR
const usual: Moment = { now, opened: now - HOUR, later: null, training: false, resting: true, byItself: true, syncWaits: false }
describe('when a new version may be mentioned', () => {
  test('to someone who keeps the website open', () => expect(mayTell(usual)).toBe(true))
  test('never during a workout, even when the sync waits for it', () => expect(mayTell({ ...usual, training: true, syncWaits: true })).toBe(false))
  test('only on a main screen', () => expect(mayTell({ ...usual, resting: false })).toBe(false))
  test('not right after opening the website: next time it is used by itself', () => {
    expect(mayTell({ ...usual, opened: now - 9 * 60_000 })).toBe(false)
    expect(mayTell({ ...usual, opened: now - 10 * 60_000 })).toBe(true)
  })
  test('at once when the sync waits for it', () => expect(mayTell({ ...usual, opened: now, syncWaits: true })).toBe(true))
  test('at once in the Android app, which doesn’t change by itself', () => expect(mayTell({ ...usual, opened: now, byItself: false })).toBe(true))
  test('"later" is respected for a day', () => {
    expect(mayTell({ ...usual, later: now - 23 * HOUR, syncWaits: true })).toBe(false)
    expect(mayTell({ ...usual, later: now - 24 * HOUR })).toBe(true)
  })
})
