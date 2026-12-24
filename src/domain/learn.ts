// Which questions come next. No question repeats before all of them were asked. DESIGN, section 5.
export type Answer = 'right' | 'wrong' | 'unsure'
export type Answers = Readonly<Record<string, Answer>>
type Rounds = readonly (readonly string[])[]
export interface NextRound {
  /** null: every round is finished */
  round: number | null
  ask: readonly string[]
  /** mistakes: the ones that were wrong or not known. again: everything was right, so from the start */
  kind: 'new' | 'mistakes' | 'again'
}
export const ROUND_SIZE = 3

export const record = (answers: Answers, id: string, answer: Answer): Answers => ({ ...answers, [id]: answer })
export const roundsDone = (answers: Answers, rounds: Rounds): boolean[] => rounds.map((r) => r.every((id) => answers[id]))
export const topicDone = (answers: Answers, topic: readonly string[]): number => topic.filter((id) => answers[id]).length
/** turn: moves on in the review, so a hard question doesn't hide the others */
export const nextRound = (answers: Answers, rounds: Rounds, turn = 0): NextRound => {
  const round = roundsDone(answers, rounds).indexOf(false)
  if (round >= 0) return { round, ask: rounds[round]!.filter((id) => !answers[id]), kind: 'new' }
  const all = rounds.flat()
  const missed = all.filter((id) => answers[id] !== 'right')
  const list = missed.length > 0 ? missed : all
  const start = (turn * ROUND_SIZE) % list.length
  return { round: null, ask: [...list.slice(start), ...list.slice(0, start)].slice(0, ROUND_SIZE), kind: missed.length > 0 ? 'mistakes' : 'again' }
}
