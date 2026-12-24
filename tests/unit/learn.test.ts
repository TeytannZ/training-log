import { expect, test } from 'vitest'
import { QUESTIONS, ROUNDS, TOPICS } from '../../src/content/learn'
import { nextRound, record, roundsDone, topicDone } from '../../src/domain/learn'
import { LEARN } from '../../src/i18n/ar/learn'

const answerAll = (ids: readonly string[], right = true) => ids.reduce((a, id) => record(a, id, right ? 'right' : 'wrong'), {})

test('rounds come in order, and only questions that were not answered are asked', () => {
  expect(nextRound({}, ROUNDS)).toEqual({ round: 0, ask: ROUNDS[0], kind: 'new' })
  const one = record({}, ROUNDS[0]![0]!, 'wrong')
  expect(nextRound(one, ROUNDS)).toEqual({ round: 0, ask: ROUNDS[0]!.slice(1), kind: 'new' })
  expect(nextRound(answerAll(ROUNDS[0]!), ROUNDS)).toMatchObject({ round: 1, ask: ROUNDS[1] })
  expect(roundsDone(answerAll([...ROUNDS[0]!, ...ROUNDS[2]!]), ROUNDS)).toEqual([true, false, true, false, false, false, false])
})
test('nothing repeats before everything was asked. Then the wrong ones come back, three at a time', () => {
  const all = answerAll(ROUNDS.flat())
  expect(nextRound(all, ROUNDS)).toEqual({ round: null, ask: ROUNDS.flat().slice(0, 3), kind: 'again' })
  const some = record(record(record(record(all, 'sore', 'wrong'), 'ban', 'unsure'), 'morn', 'wrong'), 'pow', 'wrong')
  expect(nextRound(some, ROUNDS)).toEqual({ round: null, ask: ['pow', 'sore', 'ban'], kind: 'mistakes' })
  expect(nextRound(record(some, 'pow', 'right'), ROUNDS).ask).toEqual(['sore', 'ban', 'morn'])
})
test('another turn asks others, so a hard question does not hide the rest', () => {
  const some = ['pow', 'sore', 'ban', 'morn'].reduce((a, id) => record(a, id, 'wrong'), answerAll(ROUNDS.flat()))
  expect(nextRound(some, ROUNDS, 1).ask).toEqual(['morn', 'pow', 'sore'])
  expect(nextRound(answerAll(ROUNDS.flat()), ROUNDS, 8).ask).toEqual(ROUNDS[1])
  expect(nextRound(answerAll(['pow']), ROUNDS, 5).ask).toEqual(['sore', 'warm'])
  expect(nextRound(record(answerAll(ROUNDS.flat()), 'ban', 'wrong'), ROUNDS, 4).ask).toEqual(['ban'])
})
test('a topic counts what was answered', () => expect(topicDone(answerAll(['prot', 'sore']), TOPICS.food)).toBe(1))
test('21 questions in 7 rounds of 3, each once, and each belongs to one topic', () => {
  expect(ROUNDS.map((r) => r.length)).toEqual([3, 3, 3, 3, 3, 3, 3])
  const ids = ROUNDS.flat()
  expect(new Set(ids).size).toBe(21)
  expect(ids.toSorted()).toEqual(Object.values(TOPICS).flat().toSorted())
  expect(ids.toSorted()).toEqual(Object.keys(QUESTIONS).toSorted())
  for (const r of ROUNDS) expect(new Set(r.map((id) => Object.entries(TOPICS).find(([, list]) => list.includes(id))![0])).size, r.join()).toBeGreaterThan(1)
})
test.each(Object.keys(QUESTIONS))('%s has its words, a reason, and a source unless it is only common advice', (id) => {
  const words = LEARN.questions[id]!
  const q = QUESTIONS[id]!
  expect(words.ask).toMatch(/؟$/)
  expect(words.answers.length).toBeGreaterThanOrEqual(2)
  expect(words.answers[q.right]).toBeTruthy()
  for (const x of [words.head, words.text, words.keep, ...words.how]) expect(x.length).toBeGreaterThan(8)
  if (q.sure > 1) expect(q.sources.length).toBeGreaterThan(0)
  for (const [, url] of q.sources) expect(url).toMatch(/^https:\/\//)
  // Every part of the picture has its words
  const f = q.figure
  const parts = f.kind === 'foods' ? f.foods : f.kind === 'bars' || f.kind === 'split' ? f.parts : f.kind === 'ten' ? f.rows : []
  expect(words.labels ?? []).toHaveLength(parts.length)
  if (f.kind === 'bars' || f.kind === 'split') expect(words.values).toHaveLength(parts.length)
  if (f.kind === 'number') expect(words.values).toHaveLength(1)
  // Two short sentences, not a page
  expect(words.text.split(/[.؟!]\s/).length).toBeLessThanOrEqual(3)
  expect(JSON.stringify(words)).not.toMatch(/كثير(ون)? من الناس يظنون|غرام في اليوم|سعر/)
})
