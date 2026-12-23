// When a plan is too hard, one suggestion at a time. Order and reasons: TRAINING, section 2.
export type Relief = 'stopEarlier' | 'fewerSets' | 'moreRest' | 'fewerDays'
const ORDER: readonly Relief[] = ['stopEarlier', 'fewerSets', 'moreRest', 'fewerDays']

export interface ReliefInput { tried: readonly Relief[]; slow: boolean; firstTwoWeeks: boolean; days: number }
export const nextRelief = ({ tried, slow, firstTwoWeeks, days }: ReliefInput): Relief | null => {
  // Early soreness usually fades, so nobody changes a whole plan in the first two weeks
  const gentle = firstTwoWeeks ? ORDER.slice(0, 2) : slow ? ORDER.slice(2) : ORDER
  return gentle.find((r) => !tried.includes(r) && !(r === 'fewerDays' && days <= 1)) ?? null
}
