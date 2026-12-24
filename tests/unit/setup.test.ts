import { beforeEach, expect, test } from 'vitest'
import 'fake-indexeddb/auto'
import { db } from '../../src/data/db'
import { load, prepare, setUp } from '../../src/data/store'
import { personFrom, questionsFor, type Answers } from '../../src/domain/setup'

const NEW: Answers = { experience: 0, slow: false, days: 3, place: 'gym' }

test('a first-timer gets four questions, others also say how they recover, before the days', () => {
  expect(questionsFor(undefined)).toEqual(['experience', 'days', 'place', 'health'])
  expect(questionsFor(0)).toEqual(['experience', 'days', 'place', 'health'])
  expect(questionsFor(1)).toEqual(['experience', 'recovery', 'days', 'place', 'health'])
})
test('recovery only counts for people who were asked', () => {
  expect(personFrom({ ...NEW, slow: true }).slow).toBe(false)
  expect(personFrom({ ...NEW, experience: 1, slow: true })).toMatchObject({ slow: true, experience: 1, missing: [], learned: [] })
})

beforeEach(async () => { await Promise.all(db.tables.map((t) => t.clear())) })
test('a new phone has no schedule until the questions are answered', async () => {
  await prepare(1)
  expect(await load()).toBeNull()
  await setUp(personFrom(NEW), 'full3', 2)
  const d = await load()
  expect(d?.plan.template).toBe('full3')
  expect(d?.person.place).toBe('gym')
  expect(d?.offerLesson).toBe(true)
})
test('answering again changes the schedule and keeps what the person did, what they learned and their settings', async () => {
  await setUp(personFrom({ ...NEW, experience: 1 }), 'full3', 2)
  const me = (await db.settings.get('me'))!
  await db.settings.put({ ...me, person: { ...me.person, missing: ['legPress'], learned: ['squat'] }, firstWeekday: 6, offerLesson: false })
  await db.workouts.add({ id: 'w', day: '2026-12-20', key: 'full', items: [], at: 0, rest: null, started: 1, ended: 1, changed: 1 })
  await setUp(personFrom({ ...NEW, experience: 2 }), 'upperLower', 3)
  const d = (await load())!
  expect(d.plan.template).toBe('upperLower')
  expect(d.person).toMatchObject({ experience: 2, missing: ['legPress'], learned: ['squat'] })
  expect(d.firstWeekday).toBe(6)
  expect(d.offerLesson).toBe(false)
  expect(d.workouts).toHaveLength(1)
  expect(await db.plans.count()).toBe(2)
})
