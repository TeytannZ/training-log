// Words of My progress, past workouts and the backup.
import type { Problem } from '../../domain/backup'
import type { Part } from '../../domain/bodyParts'
import type { Progress } from '../../domain/progress'
import type { Grams, Kind } from '../../domain/types'
import * as n from './numbers'

type Facts = Pick<Progress, 'state' | 'of' | 'by' | 'now' | 'days'> & { kind: Kind; name: string; each: boolean }
const kg = (g: Grams, each: boolean): string => `${n.kilos(g)}${each ? ' per hand' : ''}`
const amount = (value: number, of: Progress['of'], kind: Kind): string => (of === 'weight' ? n.kilos(value) : (kind === 'timed' ? n.seconds : n.reps)(value))
const sentence = ({ state, of, by, now, days, kind, name, each }: Facts): string => {
  switch (state) {
    case 'start': return `You started ${name}`
    case 'more':
      if (kind === 'assisted') return `You need less help in ${name}: ${kg(by, each)} less in ${n.during(days)}.`
      return `You added ${of === 'weight' ? kg(by, each) : n.gained(by, kind)} to ${name} in ${n.during(days)}.`
    case 'reps': return `You added ${n.gained(by, kind)} to ${name} at the same weight, in ${n.during(days)}.`
    case 'same': return of === 'weight' ? `Your weight now in ${name}: ${kg(now, each)}` : `Your best set now in ${name}: ${amount(now, of, kind)}`
  }
}
const under = (state: Progress['state'], of: Progress['of']): string | null =>
  state === 'start' ? 'After the next time, you see the difference here.' : state === 'same' ? (of === 'weight' ? 'When you finish all the reps, we add weight.' : 'Try to do a little more each time.') : null

export const PROGRESS = {
  empty: 'After your first workout, you see here how much your weights went up.', noSets: 'Write down your sets while you train, and see here how much your weights went up.',
  sentence, under, amount, chart: (from: string, to: string, days: number) => `From ${from} to ${to} in ${n.during(days)}`, point: (day: string, value: string) => `${day}: ${value}`, tapChart: 'Tap the chart to see each day.',
  other: 'Pick another exercise', which: 'Which exercise?', now: 'Today',
  month: (days: number) => (days === 0 ? 'No workouts this month yet' : `You trained ${n.trainedDays(days)} this month`),
  bests: 'Your best numbers', sets: 'Sets for your muscles', past: 'Your past workouts',
  best: {
    none: 'After your first workout, you find your best numbers here.', heaviest: 'Heaviest weight', most: 'Most', least: 'Least help', on: (day: string) => `On ${day}`,
    estimate: (w: Grams, each: boolean) => `If you did only one rep, you might lift about ${kg(w, each)}.`, estimateLine: 'This is a rough calculation from your sets, and it can be wrong. Do not try it alone.', show: 'See the chart',
  },
  week: {
    none: 'After your first workout, you see here how many sets each part of your body gets.',
    line: (weeks: number) => (weeks < 2 ? 'Your sets this week.' : `Your sets per week, from the last ${weeks} weeks.`),
    number: (x: number) => String(Math.round(x * 2) / 2), tap: 'Tap any part to see its muscles.', enough: 'How many sets are enough?',
    part: (name: string, sets: string) => `${name}: ${sets}`, parts: { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', arms: 'Arms', legs: 'Legs', core: 'Abs' } satisfies Record<Part, string>,
    why: ['About 10 sets a week for a muscle is a common number for people who want bigger muscles.', 'Fewer sets help you too, especially at the start. And every set after that helps you less than the one before it.', 'A muscle that works most counts as a full set, and one that helps counts as half.'],
  },
}
export const RECORD = {
  none: 'No workouts yet.', fix: 'Tap any exercise to correct it.', byHand: 'You wrote this day without details. You can add what you did.', noDetails: 'No details', open: 'Open or correct it',
  whatElse: 'What else did you do?', addIt: 'Add it', added: (what: string) => `Added ${what}.`, add: 'Add an exercise you forgot', remembered: 'This goes only into your history. Our suggestions and the chart follow what you write while you train.',
  remove: 'Delete this workout', removeAsk: 'Delete it?', removeLine: 'It leaves your history and the chart, and the weights we suggest may change.', yes: 'Yes, delete it', no: 'No, keep it',
  sameWeight: 'One weight for all sets', eachWeight: 'The weight was not the same in every set', removeSet: (i: number) => `Delete set ${i}`, addSet: 'Add a set you forgot',
}
const PROBLEMS: Record<Problem | 'unread', readonly [string, string]> = {
  notOurs: ['This file is not a copy from this app.', 'Look for a file whose name begins with training-log.'], broken: ['The file is not complete, or something in it was changed.', 'Try another copy. We changed nothing on your phone.'],
  newer: ['This copy is from a newer version.', 'Update the app first, then try again.'], unread: ['We could not read the file.', 'Move it to your phone first, then try again.'],
}
export const BACKUP = {
  title: 'Backup', last: (days: number | null) => (days === null ? 'No copy saved yet' : `Last copy: ${n.ago(days)}`), have: 'I have a backup',
  why: 'Your workouts are only on this phone. If you lose it or clear the browser, this copy brings them back.', whyPhone: 'Your workouts are only on this phone. If you lose it or delete the app, this copy brings them back.', whySynced: 'Your workouts are in your account too. This is an extra copy that stays with you.',
  save: 'Save a copy', saved: 'Saved. You find it in the files of your phone, in Downloads.', savedThere: 'Saved in the place you chose.', notSaved: 'We could not save it. Try again.', send: 'Send the copy somewhere else', sendLine: 'To your email for example, so you still have it if you lose the phone', sent: 'The copy was sent.', failed: 'We could not send it. Try "Save a copy".',
  restore: 'Bring back a copy', restoreLine: 'Add your workouts from a file you saved', table: 'Table for Excel', tableLine: 'All your sets in a CSV file', head: ['Day', 'Workout', 'Exercise', 'Set', n.UNIT, 'Reps', 'Seconds'],
  pick: 'Pick the file', pickLine: 'Pick the file you saved before. Its name begins with training-log.', adds: 'We add what is in the file to your phone, and delete nothing from it.', problems: PROBLEMS, another: 'Pick another file',
  made: (day: string) => `Copy from ${day}`,
  fresh: (x: number) => (x === 0 ? 'Everything in this copy is already on your phone.' : x === 1 ? 'It has 1 workout that is not on this phone.' : `It has ${x} workouts that are not on this phone.`),
  empty: 'It has no workouts yet, but it has your schedule.', add: 'Add what is in it', done: 'Your workouts are back',
}
