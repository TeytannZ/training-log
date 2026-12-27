// All words of the screens in English, with exactly the shape of src/i18n/ar/app.ts. Written from the meaning in plain gym English,
// never translated word by word. Rules: docs/DESIGN.md.
import type { Grams } from '../../domain/types'
import type { Fit } from '../../domain/plans'
import type { Relation } from '../../features/workout/advice'
import type { TodayFacts } from '../ar/app'
import type { Words } from '..'
import { EXERCISE_WORDS, MUSCLE_NAMES, SCHEDULES, SHORT_WORKOUTS, WORKOUT_NAMES } from './names'
import * as n from './numbers'
import { FEEL, LESSON, MISTAKES, SAY } from './lessons'
import { LEARN } from './learn'
import { ACCOUNT, LIBRARY, PLAN, SHARE } from './plan'
import { BACKUP, PROGRESS, RECORD } from './progress'
import { PEOPLE } from './people'
import { INSTALL } from './install'

const today = (f: TodayFacts): { tag: string; title: string; say: string } => {
  const next = `Next: ${f.next}, ${n.soon(Math.max(1, f.inDays))}.`
  const plan = `Today's workout, about ${n.times(f.minutes)}`
  switch (f.mode) {
    case 'new': return { tag: 'Your first workout', title: f.name, say: 'We start light, and find the weight that fits you.' }
    case 'active': return { tag: 'You started', title: f.name, say: 'Everything you finished is saved. Go on from where you stopped.' }
    case 'late': return { tag: plan, title: f.name, say: `You last trained ${n.ago(f.gap)}. No problem, we go on from where you stopped.` }
    case 'back': return { tag: 'Welcome back', title: f.name, say: `You last trained ${n.ago(f.gap)}. We made your weights 10% lighter, and raise them with you.` }
    case 'full': return { tag: 'Extra, not a must', title: f.name, say: 'You finished all the workouts of this week. Rest if you like.' }
    case 'rest': return { tag: 'Today', title: 'Rest', say: `You trained the same muscles ${n.ago(f.gap)}, so let them rest. ${next}` }
    case 'lazy': return { tag: 'Today', title: 'Rest', say: `Rest well. Your workout waits for you: ${f.next}.` }
    case 'empty': return { tag: 'Your own schedule', title: 'Pick your exercises', say: 'Your schedule is still empty. Add the first exercise.' }
    case 'done': return { tag: 'Today', title: 'Workout done', say: f.next ? next : '' }
    case 'go': return {
      tag: plan, title: f.name,
      say: f.careful ? `You trained the same muscles ${n.ago(f.gap)}. Go lighter if you feel tired.` : `Last time: ${f.last}, ${n.ago(f.gap)}.`,
    }
  }
}

const advice = (r: Relation, step: Grams): string => {
  switch (r) {
    case 'first': return 'Start light. We adjust the weight after the first set.'
    case 'same': return 'Same weight as last time. Try for one more rep.'
    case 'up': return `${n.kilos(step)} more, because you did all the reps last time.`
    case 'top': return 'You reached the highest number. Keep it.'
    case 'missed': return 'Lighter, because it was too heavy the last two times.'
    case 'back': return '10% lighter after this break.'
    case 'feltUp': return 'More weight, because it was light for you.'
    case 'feltDown': return 'Less weight, because it was heavy for you.'
    case 'feltRight': return 'This weight fits you. Stay with it.'
    case 'lightest': return 'This is the lightest weight. Do what you can.'
    case 'lighter': return 'Lighter than we suggested, and that is fine.'
    case 'littleMore': return 'A little more. Good.'
    case 'jump': return `A big jump. Try ${n.kilos(step)} first.`
    case 'jumpNew': return 'Start lighter. We raise the weight with you.'
    case 'noWeight': return 'No weights. Do as many as you can.'
  }
}

const daysLine = (days: number, slow: boolean, much: boolean): string => {
  if (much) return slow ? 'You need longer rest between workouts.' : 'A lot for the start. Begin with 3, and add more after two months.'
  return [
    'Even one day makes you stronger. Two are better if you can.', 'Two are enough to get stronger, if you keep going.', 'One day on, one day off.', 'Shorter workouts, and every muscle twice.',
  ][days - 1] ?? 'Shorter workouts, but no faster results.'
}

export const en: Words = {
  lang: 'en', dir: 'ltr', asks: '?',
  num: n,
  exercise: (id) => EXERCISE_WORDS[id] ?? { name: id },
  muscle: MUSCLE_NAMES,
  muscles: (list) => n.list(list.map((m, i) => (i === 0 ? MUSCLE_NAMES[m] : MUSCLE_NAMES[m].toLowerCase()))),
  workoutName: (key) => WORKOUT_NAMES[key] ?? key,
  workoutShort: (key) => SHORT_WORKOUTS[key] ?? key,
  tabs: { today: 'Today', plan: 'Schedule', learn: 'Learn', progress: 'Progress' },
  learn: LEARN,
  back: 'Back', close: 'Close', undo: 'Undo', save: 'Save', done: 'Done',
  less: 'Less', more: 'More', kg: n.UNIT, kgEach: `${n.UNIT} per hand`, options: 'Options',
  front: 'Front', behind: 'Back',
  works: 'Work most', helps: 'Help', steadies: 'Keep you steady',
  install: INSTALL,
  reminder: {
    title: 'Remind me on workout days', line: 'Once, on the day your workout is due', when: 'When?', today: 'Workout day',
    refused: 'Notifications are off', refusedLine: 'We can only remind you if you allow notifications in the phone settings.', settings: 'Open phone settings',
  },
  update: { title: 'The update is ready', line: 'It is all on your device, so you need no internet. Your workouts and weights stay the same.', use: 'Use the new version', later: 'Later',
    phoneLine: 'It is all on your phone. The app closes for a moment to update, then open it again. Your workouts and weights stay the same.', phoneUse: 'Update now',
    big: 'There is an update', bigLine: (mb) => `We did not download it yet because you are not on Wi-Fi. It is ${mb} MB.`, bigUse: 'Download it now' },
  error: { title: 'Something went wrong', text: 'Your workouts are safe on your phone. Open the app again.', again: 'Open again', noSpace: 'We could not save on your phone. It may be full, or you are in a private window.' },
  schedules: SCHEDULES,
  plan: PLAN, account: ACCOUNT, library: LIBRARY, share: SHARE, progress: PROGRESS, record: RECORD, backup: BACKUP, people: PEOPLE,
  lesson: { ...LESSON, say: SAY, mistakes: MISTAKES, feel: FEEL },
  setup: {
    film: ['Start light', 'Learn the right way', 'Then add weight bit by bit'], filmSkip: 'Skip', name: 'Your workout, step by step', begin: 'Let\'s start',
    progress: (at, all) => `Question ${at} of ${all}`, next: 'Next', why: 'Why?',
    experience: { ask: 'Have you trained before?', answers: ['No, this is my first time', 'Yes, for less than a year', 'Yes, for more than a year'] },
    recovery: { ask: 'After one rest day, how does your body feel?', answers: ['Rested, I can train', 'Still sore', 'I don\'t know'] },
    days: { ask: 'How many days a week can you train?', fit: { best: 'Best', good: 'Good', enough: 'Enough', possible: 'Possible', tooMuch: 'A lot' } satisfies Record<Fit, string>, line: daysLine },
    place: { ask: 'Where will you train?', answers: ['At a gym', 'At home, with dumbbells', 'At home, with no equipment'] },
    health: {
      ask: 'Do you have any of these?', note: 'We ask to keep you safe, and do not save your answer.',
      list: ['Heart or kidney disease, or diabetes', 'Chest pain, or fainting', 'Short of breath for no clear reason'], answers: ['No, none of them', 'Yes, or I\'m not sure'],
    },
    doctor: { title: 'Ask your doctor first', text: 'Training is most likely good for you, but your doctor knows what fits you. Ask before you start.', go: 'I asked, show my schedule' },
    whyOne: { title: 'Is one day enough?', text: [
      'Researchers followed the records of 14,690 people who trained once a week. They got about 30 to 50% stronger in the first year, then it became very slow.',
      'But the World Health Organization suggests at least two days. So start with what you can, and add a day when you are able to.'] },
    whyMany: { title: 'Are 6 days better than 3?', text: [
      'Researchers compared them with the same amount of training, and the results were close.', 'Pick more days if you love the gym or want shorter workouts.',
      'We still leave you at least one rest day. This is common advice, not a scientific rule.'] },
    try: 'Try it for two weeks, and change it any time.', others: 'Show other schedules', take: 'Start with this schedule', best: 'Best for you', noKit: 'Without equipment, the back and the biceps are hard to train.', much: 'A lot for you now', choose: 'Pick a schedule', own: 'I have my own schedule',
  },
  today: {
    facts: today,
    count: (done, goal, training) =>
      !training ? `${done} of ${goal} this week` : done >= goal ? `You finished ${done} of ${goal} this week` : `Workout ${done + 1} of ${goal} this week`,
    fillPlan: 'Add your exercises', start: 'Start workout', goOn: 'Continue workout', change: 'Change today\'s workout',
    notLogged: 'I trained but didn\'t write it down', notLoggedAsk: 'Trained but didn\'t write it down?', anyway: 'I want to train today',
    addForgotten: 'Add an exercise you forgot', finishRest: 'Finish the rest of your workout', whyOnce: 'Why can\'t I train again today?',
    list: 'Today\'s workout', showList: 'Show today\'s exercises', warmup: 'Warm-up', warmupLine: 'Walk for 5 minutes, then a light weight',
    range: (sets, low, high, timed) => `${n.sets(sets)}, ${low} to ${timed ? n.seconds(high) : n.reps(high)}`,
    what: 'What would you like today?', turn: 'It\'s next', yesterday: 'Trained yesterday', never: 'Not done yet', last: (d) => `Last time: ${n.ago(d)}`,
    tired: 'My body is tired', tiredLine: 'Same workout, with one set less of everything', resting: 'I\'ll rest today', restingLine: 'Your workout waits, and you lose nothing',
    whichDay: 'On which day did you train?', older: 'Older days do not change your next workout.', trained: 'you trained',
    whatOn: (day) => `What did you do ${day}?`, onlyDay: 'We only write down the day. The weights we suggest stay the same.', otherDay: 'Another day',
    onDay: (weekday, day, month) => `on ${weekday} ${day} ${month}`,
    logged: (what, day) => `Saved: ${what}, ${day}.`,
    whatElse: 'What else did you do today?', otherExercise: 'Another exercise', addIt: 'Add it to today\'s workout', added: (what) => `Added ${what} to today's workout.`,
    onceTitle: 'Why one workout a day?',
    onceText: [
      'In a study with 23 men, some trained twice a day for 8 weeks. Their muscles did not grow more than the others, but their legs got stronger.',
      'And a second full workout on the same day is a lot for your body. So we count one workout a day. This is our choice, not a scientific rule.',
      'Stopped before you finished? You can go on any time today.',
    ],
    dayState: { done: 'you trained', none: 'no workout', rest: 'rest', next: 'expected' },
  },
  warmup: {
    title: 'Warm-up', head: 'Warm up first', walk: 'Walk fast for 5 minutes.', or: 'Or use the bike, or any machine that gets you moving.',
    dont: 'Don\'t skip the warm-up', why: 'People who warm up before training do better.', start: 'Start the warm-up', skip: 'Skip the warm-up',
    pace: 'Walk until you breathe faster but can still talk.', finish: 'Done, start the workout', over: 'Done',
    cold: 'Start cold?', helps: 'Warming up really helps', study: 'In 32 studies, people did better after a warm-up in 79% of the measurements.',
    injuries: 'Coaches also suggest it to avoid injuries. For lifting weights this is not proven yet, but it only costs you 5 minutes.',
    short: 'Short on time? At least do the light sets.', skipWalk: 'Skip the walk', will: 'I\'ll warm up',
  },
  workout: {
    bar: (at, all) => `Exercise ${at} of ${all}`,
    setsDone: (done, all) => `You finished ${done} of ${n.sets(all)}`,
    musclesOf: (list) => `Muscles: ${list}`,
    notThere: 'Machine not free?', lessWeight: 'Less weight', moreWeight: 'More weight', typeWeight: 'Type the weight', advice,
    finished: (set) => `Set ${set} done`, tapAfter: 'Tap here after you finish it', eachLeg: 'each leg', count: 'Start counting', goalIs: (s) => `Your goal is ${n.seconds(s)}`,
    warmupSet: (i, all) => (all === 1 ? 'Warm-up' : `Warm-up ${i} of ${all}`), warmupWhy: (w) => `A light weight, to get your body ready for ${w}.`, warmupDone: 'Warm-up done',
    swap: 'Swap the exercise', swapLine: 'The machine is not free, or it does not fit you', later: 'Do it later', laterLine: (x) => `Do ${x} first`,
    note: 'My note', noteLine: 'Like: seat on level 4', warmupWas: 'The last set was a warm-up', warmupWasLine: 'We do not count it',
    addSet: 'Add a set', fix: 'Correct an earlier set', skip: 'Skip this exercise', end: 'End the workout now', endLine: 'What you finished is saved',
    where: 'What\'s the problem?', busy: 'Someone is using it', busyNext: (x) => `Do ${x} first, then come back`, busySame: 'Do a similar exercise',
    lost: 'I can\'t find it', lostLine: 'See what it looks like and its name', gone: 'My gym doesn\'t have it', goneLine: 'We replace it for good',
    look: 'Look for this', signLine: 'This name is written on the machine. Show it to anyone who works at the gym.', found: 'Found it',
    instead: 'Do this instead', sameMuscles: (m) => `Also trains: ${m}.`, onlyDumbbell: 'You only need dumbbells.', nothingNeeded: 'You need nothing for it.',
    forGood: 'It takes the place of the first one in your schedule.', forToday: 'Only for today\'s workout.', another: 'Another one', use: 'Do this one',
    noOther: 'There is no other one', noOtherText: 'Skip this exercise today, and do the rest.', skipIt: 'Skip it',
  },
  rest: {
    title: 'Rest', over: 'Rest is over', more: '30 seconds more', left: 'Time left',
    how: 'How many reps did you do?', howLong: 'How many seconds did you hold?', feel: 'How was the weight?', feelWhy: 'We only ask the first time, to find your weight.',
    feels: { heavy: 'Heavy', right: 'Just right', light: 'Light', veryLight: 'Very light' },
    stay: 'We stay at this weight', nextWeight: (w) => `Next set: ${w}`,
    next: (x) => `Next: ${x}`, start: (set) => `Start set ${set}`,
    skip: 'Start now', nextSet: (x, set, sets) => `Next: ${x}, set ${set} of ${sets}`, onlyOpen: 'We ring when the rest is over, as long as the app is open in front of you.',
  },
  finish: {
    title: 'Workout finished', nothing: 'You didn\'t finish any set today', nothingLine: 'We do not count this as a workout. Your schedule stays the same.', fix: 'Did something else? Tap the exercise and correct it.',
    week: (d, goal) => `${d} of ${goal} this week`, next: (x, d) => `Next: ${x}, ${n.soon(d)}.`,
    sore: 'You may be a little sore tomorrow, and that is normal. If the pain is very strong or your urine turns dark, see a doctor right away.',
    set: (i) => `Set ${i}`,
  },
}
