// Words of the schedule, its editor, the exercise list, sharing and the settings.
import type { Part } from '../../domain/bodyParts'
import type { Kind } from '../../domain/types'
import * as n from './numbers'

export const PLAN = {
  now: 'Your schedule now', mine: 'Your own schedule',
  line: (name: string, days: number) => `${name}, ${n.days(days)} a week.`,
  weekDone: 'You finished this week', today: 'today', trained: 'You trained',
  none: 'No workout', noneLine: 'No problem. You lost nothing, and the schedule goes on from where you stopped.', log: 'I did train, write it down',
  rest: 'Rest', restLine: 'Let your muscles rest today.', expected: 'Expected. If your day changes, the schedule moves with you.', isToday: 'Your workout today',
  change: 'Change schedule', share: 'Share it', library: 'All exercises', edit: 'Edit your schedule', editLine: 'Its days, exercises and sets',
  blank: 'Start with an empty schedule', blankLine: 'Add the exercises yourself', other: 'Or pick another schedule',
  changed: 'Your schedule is changed. Your weights are safe.',
  editor: {
    days: 'Days of the week', daysLine: 'Tap any day to change it.', what: (day: string) => `What do you train on ${day}?`, last: 'A schedule needs at least one workout day.',
    workouts: 'Workouts of the week', addDay: 'Add another workout to the week', noDay: 'Not on any day yet', about: (count: number, minutes: number) => `${n.exercises(count)}, about ${n.times(minutes)}`, empty: 'No exercises',
    add: 'Add an exercise', name: 'Name of the workout', rename: 'Rename', removeDay: 'Remove this workout from your schedule', removed: (x: string) => `Removed ${x}.`,
    earlier: 'Move it up', later: 'Move it down', remove: 'Remove it from here', look: 'See the exercise', emptyWorkout: 'Still empty. Add the first exercise.', moreRow: (x: string) => `${x}, options`,
    muchWeek: (muscle: string, sets: number) => `${muscle}: ${n.sets(sets)} a week`, muchOnce: (muscle: string, sets: number) => `${muscle}: ${n.sets(sets)} in one workout`,
    muchLine: 'More than what helps you.', muchTitle: 'Why is this a lot?',
    muchText: ['Every extra set helps you less than the one before it, and tires you more.', 'We warn you after 10 sets for a muscle in one workout, and after 20 in a week. A muscle that only helps counts as half a set.', 'We chose these limits for you from studies. They are not a rule. Your schedule stays the way you want it.'],
    noRest: 'You left no rest day. We suggest at least one. This is common advice, not a scientific rule.',
  },
}
const PARTS: Record<Part, string> = { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', arms: 'Arms', legs: 'Legs', core: 'Abs' }
const KINDS: Record<Exclude<Kind, 'assisted'>, string> = { weight: 'With weight', body: 'Without weight', timed: 'In seconds' }
export const LIBRARY = {
  title: 'All exercises', choose: 'Pick an exercise', search: 'Search by name', parts: PARTS, nothing: 'No exercise has this name.',
  helper: 'Not alone', learn: 'With a coach', missing: 'Not in your gym', already: 'Already in your workout', mine: 'Added by you',
  add: 'Add an exercise that is not here', edit: 'Edit', signLine: 'Its name in the gym',
  learned: 'I learned it with a coach', learnedLine: 'After that we may suggest it', instead: 'Instead of it',
  own: {
    title: 'New exercise', editTitle: 'Edit the exercise', name: 'What is it called?', like: 'Is it like one of these?', likeLine: 'We take the picture and the muscles from it.', none: 'Not like any of them', part: 'What does it train?', kind: 'How do you do it?', kinds: KINDS,
    remove: 'Delete this exercise', removeAsk: 'Delete it?', removeLine: 'It leaves your schedule. What you did before stays saved.', yes: 'Yes, delete it', chosen: (x: string) => `Like: ${x}`,
  },
}
export const SHARE = {
  title: 'Share your schedule', line: 'Open the camera of the other phone and point it at this code.', long: 'Your schedule is too long for a code. Send the link instead.', without: 'Only your schedule is sent, without your weights or past workouts.', code: 'Code of your schedule', send: 'Send the link', copied: 'Link copied. Paste it in any chat.',
  message: 'This is my workout schedule:', empty: 'Add exercises to your schedule first.',
  got: 'You got a schedule', gotLine: 'This copy is yours. Change anything you like.', take: 'Use this schedule', no: 'No, thanks', replaces: 'It replaces your schedule. Your weights are safe.',
  careful: 'Some exercises in it need a coach or a helper. They have a red warning.', broken: 'The link is not complete', brokenLine: 'Ask the sender to send it again.', home: 'Open the app',
}
export const ACCOUNT = {
  language: 'Language', unit: 'Weights in', units: { kg: 'Kilos (kg)', lb: 'Pounds (lb)' }, unitLine: 'Your past weights stay the same. We only write them in the unit you pick.', digits: 'Digits', twoLanguages: 'اللغة',
  open: 'Settings', title: 'Settings', gym: 'Machines in your gym', gymLine: 'Tell us what is missing, and we replace it in your schedule', 
  training: 'Your training', trainingLine: (gym: boolean, phone: boolean) => `${gym ? 'Machines, days' : 'Days'}${phone ? ', lessons and reminder' : ' and lessons'}`,
  colours: { pine: 'Pine', mint: 'Mint', coal: 'Charcoal', berry: 'Berry', violet: 'Violet', coffee: 'Coffee' }, light: 'Light or dark?',
  gymAsk: 'Switch off every machine your gym does not have.', gymMissing: (count: number) => `Missing: ${count}`,
  lesson: 'Offer the lesson the first time', lessonLine: 'A lesson never opens by itself', firstDay: 'First day of the week', look: 'Colors', looks: { auto: 'Same as the phone', light: 'Light', dark: 'Dark' },
  film: 'Watch the intro', again: 'Answer the first questions again', againLine: 'If your place or your days changed', saved: 'Your workouts are saved on this phone.',
}
