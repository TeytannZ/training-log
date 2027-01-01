// Words for signing in, waiting, the account and the owner's list of people.
import type { NotIn, Trouble } from '../../domain/trouble'
import { dayMonth } from './numbers'

const SAVED: Record<Trouble | 'synced' | 'busy' | 'soon', string> = {
  synced: 'Saved on your phone and in your account.', busy: 'Saving your workouts to your account.', soon: 'Saved on your phone. It reaches your account in a moment.',
  offline: 'Saved on your phone. It reaches your account when the internet is back.', full: 'Saved on your phone. The server is full for today, so the rest follows tomorrow.',
  newer: 'Saved on your phone. Update the app so it can reach your account.', signIn: 'Saved on your phone. Sign in again so it can reach your account.',
  refused: 'Saved on your phone, but the server did not accept it. Tell the owner of the app.',
}
const NOT_IN: Record<NotIn, string> = {
  closed: 'The Google window closed before you finished. Try again.', blocked: 'The browser blocked the Google window. Allow pop-ups, then try again.',
  offline: 'No internet. You need it only the first time you sign in.', other: 'This phone has the workouts of another account. Sign out of it first, then sign in with yours.', failed: 'We could not sign you in. Try again in a while.',
}
export const PEOPLE = {
  signIn: {
    title: 'Sign in', line: 'Your workouts stay with you, even on a new phone.', go: 'Sign in with Google', busy: 'Signing you in', care: 'General advice, not medical advice. For adults, 18 and over.', again: 'Sign in again', notIn: NOT_IN,
    erased: 'The owner of the app deleted your account and your workouts. If this is a mistake, talk to them.',
    privacy: 'What do we keep about you?', keeps: [
      'Your name and email from Google, your schedule, your workouts and your settings.', 'All of it is on your phone and on Google servers. No ads, and nobody tracks you.', 'Other people see neither your workouts nor your name.',
      'The owner of the app sees your name and email. The app does not show them your workouts, but they could open them on Google\'s website.', 'You can delete your account and your workouts any time. The owner of the app can also pause your access or delete your account, so save a copy if you want one.', 'The app is for people who are 18 or older.',
    ],
  },
  waiting: { title: 'Your request arrived', line: 'Tell the owner of the app, so they can approve you. Then the app opens by itself.', check: 'Am I approved?', notYet: 'Not approved yet.' },
  removed: { title: 'Your access is paused', line: 'The owner of the app paused your access. If this is a mistake, talk to them.', data: 'Your workouts are still on this phone. Save a copy of them.' },
  first: { title: 'Getting your workouts', again: 'Try again', offline: 'No internet. You need it only this time.', failed: 'We could not get your workouts. Try again in a while.' },
  me: {
    title: 'My account', mine: 'My account', saved: SAVED, check: 'Save now', out: 'Sign out', outLine: 'We clear your workouts from this phone. They stay in your account.',
    lose: 'This phone has workouts that did not reach your account yet. If you sign out now, you lose them.', outYes: 'Sign out', outAnyway: 'Sign out and lose them', copy: 'Save a copy first', stay: 'Stay',
    forget: 'Delete my account', forgetLine: 'We delete your workouts and schedule from your account and from this phone, and we cannot bring them back.', forgetAsk: 'Google will ask you to sign in again, so we know it is you.',
    forgetRemoved: 'The owner of the app keeps your name and email, because they paused your access.', forgetYes: 'Delete everything', forgetBusy: 'Deleting', forgetFailed: 'We could not delete everything. Try again.',
  },
  kept: { title: 'Older versions', line: 'You changed the same thing on two phones, so we kept the last change. Here is the older one. We delete it after 30 days.', row: 'Older change on another phone', back: 'Bring it back', done: 'It is back.', plan: 'Your schedule', none: 'Nothing here.' },
  list: {
    title: 'People', asking: (x: number) => (x === 0 ? 'Nobody is waiting' : x === 1 ? '1 person is waiting for you' : `${x} people are waiting for you`),
    waiting: 'Waiting for you', approved: 'Using the app', removed: 'Access paused', none: 'Nobody here yet. Send the link of the app to anyone you like. When they sign in, you see their request here.',
    yes: 'Approve', no: 'No', yesTo: (name: string) => `Approve ${name}`, noTo: (name: string) => `Do not approve ${name}`, stop: 'Pause access', stopLine: 'The app locks and shows nothing. The workouts stay saved, and you can open it again.', start: 'Allow access', startLine: 'The app opens again, with all the workouts.',
    erase: 'Delete the account and workouts', eraseLine: 'We clear everything from the server and the phone, and cannot bring it back.', when: 'This happens on their phone when it is online.',
    eraseAsk: (name: string) => `Delete the account of ${name}?`, erasePoints: ['We clear the name, email, schedule and all workouts from the server now.', 'Everything on their phone is cleared when it is online.', 'We cannot clear a file they saved before.', 'The same person may ask again, and only comes in if you approve.'],
    eraseYes: 'Delete everything', keep: 'Keep it', erasing: 'Not fully deleted', eraseFailed: 'The deletion is not finished. Check the internet, then try again from here.',
    asked: (day: string, today: string) => `Asked on ${dayMonth(day, today)}`, failed: 'We could not open the list. Check the internet, then try again.', again: 'Try again', noName: 'No name',
  },
}
