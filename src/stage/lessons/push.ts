import { before, breathe, easier, fixed, hand, handMiddle, inThenOut, into, move, outThenIn, quick, slow, still, type Spot, type Step } from './build'

const EYES = fixed(0, 0.58, -0.67)
const shoulderLow: Spot = (T) => [T.uaL![0]!, T.footL![1]!, T.footL![2]!]
export const PUSH = {
  benchPress: [
    before('eyesUnderBar', still('R'), { cam: 'side', mark: { line: [EYES, fixed(0, 0.965, -0.665)], name: [EYES, 'eyes'] } }),
    before('gripWider', still('R'), { cam: 'back', mark: { width: hand } }),
    before('bladesBack', into('R0', 'R'), { cam: 'back', mark: { ring: 'ua' } }),
    move('barToLowChest', slow(), { mark: { ring: handMiddle, atEnd: true } }),
    move('pushUpStraight', quick(), { mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
  ],
  inclineBench: [
    before('benchThirty', [['flat', 0, 0.7], ['A', 1.6, 1.8]], { cam: 'side', tilt: true }),
    before('gripWider', still('R'), { cam: 'top', mark: { width: hand } }),
    move('barToUpperChest', slow(), { mark: { ring: handMiddle, atEnd: true } }),
    move('pushUpStraight', quick(), { mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
  ],
  chestMachine: [
    before('handleAtChest', into('low'), { cam: 'side', mark: { line: [hand, (_, P) => [P.g[0], P.g[1], -0.02]] } }),
    before('wholeBackOnPad', into('off'), { cam: 'side', mark: { ring: 'spB' } }),
    before('elbowsBelowShoulders', still(), { mark: { ring: 'E' } }),
    move('pushStraight', quick('A', 'B'), { mark: { ring: 'E', atEnd: true } }),
    move('backUntilStretch', slow('B', 'A')),
    breathe('outPushInBack', outThenIn),
  ],
  inclineDumbbell: [
    before('benchThirty', [['flat', 0, 0.7], ['A', 1.6, 1.8]], { cam: 'side', tilt: true }),
    move('dumbbellsBesideChest', slow(), { mark: { ring: hand, atEnd: true } }),
    move('pushStraight', quick(), { mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
  ],
  dumbbellBench: [
    before('sitThenLie', [['S', 0, 1.2], ['B', 2.2, 1]], { cam: 'side', mark: { ring: [hand, ''] } }),
    before('feetOnFloor', still('B'), { mark: { ring: 'foot' } }),
    move('dumbbellsBesideChest', slow(), { mark: { ring: hand, atEnd: true } }),
    move('pushStraight', quick(), { mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
  ],
  pushUp: [
    before('handsWider', still(), { cam: 'top', mark: { width: hand } }),
    before('straightBody', into('low'), { cam: 'side', mark: { line: ['ua', shoulderLow] } }),
    move('chestNearFloor', slow(), { cam: 'side', mark: { ring: (T) => [0, T.chest![1]! - 0.14, T.chest![2]!], atEnd: true } }),
    move('pushFloor', quick(), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
    easier('easierHandsHigh', [['T', 0, 0.4], ['TB', 1.8, 0.4], ['T', 1.3, 0.3]], { mark: { ring: hand } }),
  ],
} satisfies Record<string, Step[]>
