import { expect, test } from 'vitest'
import { notInOf, pause, troubleOf } from '../../src/domain/trouble'

test.each([['permission-denied', 'refused'], ['resource-exhausted', 'full'], ['unauthenticated', 'signIn'], ['auth/user-disabled', 'signIn'], ['other', 'signIn'], ['newer', 'newer'], ['unavailable', 'offline'], ['auth/network-request-failed', 'offline']])('%s means %s', (code, t) => expect(troubleOf({ code })).toBe(t))
test('anything unknown is tried again', () => { expect(troubleOf(new Error('x'))).toBe('offline'); expect(troubleOf(null)).toBe('offline') })
test('the pauses grow, up to a quarter of an hour', () => expect([1, 2, 3, 4, 5, 99].map(pause)).toEqual([5, 15, 60, 300, 900, 900]))
test.each([['auth/popup-closed-by-user', 'closed'], ['auth/popup-blocked', 'blocked'], ['auth/network-request-failed', 'offline'], ['other', 'other'], ['auth/unauthorized-domain', 'failed']])('sign-in: %s means %s', (code, t) => expect(notInOf({ code })).toBe(t))
