import { before, breathe, easier, hand, inThenOut, into, move, outThenIn, quick, slow, still, type Spot, type Step } from './build'

const middle: Spot = (T) => [0, T.pelvis![1]!, T.pelvis![2]!]
const shoulderLow: Spot = (T) => [T.uaL![0]!, T.footL![1]!, T.footL![2]!]
const underChest: Spot = (T) => [0, T.chest![1]! - 0.14, T.chest![2]!]
const bridge = [
  move('hipsUp', quick('A', 'B'), { cam: 'side', mark: { line: ['ua', 'K'], atEnd: true } }),
  move('hipsDown', slow('B', 'A'), { cam: 'side' }),
  breathe('outLiftInDown', outThenIn),
]
export const FLOOR = {
  gluteBridge: [before('lieKneesBent', still(), { mark: { ring: 'K' } }), ...bridge],
  longBridge: [before('lieFeetFar', still(), { cam: 'side', mark: { ring: 'foot' } }), ...bridge],
  crunch: [
    before('lieKneesBent', still(), { mark: { ring: 'K' } }),
    before('handsOnThighs', still(), { mark: { ring: hand } }),
    move('shouldersUp', quick('A', 'B'), { cam: 'side', mark: { ring: 'ua', atEnd: true } }),
    move('lowerBoth', slow('B', 'A'), { cam: 'side' }),
    breathe('outLiftInDown', outThenIn),
  ],
  plank: [
    before('elbowsUnder', still(), { cam: 'side', mark: { line: ['ua', 'E'], ring: 'E' } }),
    before('straightBody', into('low'), { cam: 'side', mark: { line: ['ua', shoulderLow] } }),
    move('holdStill', still(), { mark: { ring: middle } }),
    breathe('breatheCalm', inThenOut),
    easier('easierKnees', still('K'), { cam: 'side', mark: { ring: 'K' } }),
  ],
  proneRaise: [
    before('lieArmsOut', still(), { cam: 'top', mark: { ring: hand } }),
    move('armsUpBlades', quick('A', 'B'), { mark: { ring: hand, atEnd: true } }),
    move('lowerBoth', slow('B', 'A')),
    breathe('outLiftInDown', outThenIn),
  ],
  closePushUp: [
    before('handsNarrow', still(), { cam: 'top', mark: { width: hand } }),
    before('straightBody', into('low'), { cam: 'side', mark: { line: ['ua', shoulderLow] } }),
    move('chestNearFloor', slow(), { cam: 'side', mark: { ring: underChest, atEnd: true } }),
    move('pushFloor', quick(), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
    easier('easierHandsHigh', [['T', 0, 0.4], ['TB', 1.8, 0.4], ['T', 1.3, 0.3]], { mark: { ring: hand } }),
  ],
  pikePushUp: [
    before('hipsHigh', still(), { cam: 'side', mark: { ring: 'pelvis' } }),
    move('headDown', slow(), { cam: 'side', mark: { ring: 'ua', atEnd: true } }),
    move('pushFloor', quick(), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
    easier('easierLess', [['A', 0, 0.4], ['less', 1.5, 0.4], ['A', 1.2, 0.3]], { cam: 'side' }),
  ],
} satisfies Record<string, Step[]>
