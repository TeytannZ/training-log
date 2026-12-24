import { before, breathe, hand, handMiddle, into, move, outThenIn, quick, slow, still, type Step } from './build'

export const ARMS = {
  shoulderMachine: [
    before('handleAboveShoulders', into('low'), { cam: 'side', mark: { line: [hand, (_, P) => [P.g[0], P.g[1], -0.12]] } }),
    before('backOnPad', into('off'), { cam: 'side', mark: { ring: 'spB' } }),
    before('elbowsForward', still(), { cam: 'side', mark: { ring: 'E' } }),
    move('pressUpStraight', quick('A', 'B'), { mark: { ring: 'E', atEnd: true } }),
    move('handleDownToShoulders', slow('B', 'A'), { mark: { ring: hand, atEnd: true } }),
    breathe('outPushInDown', outThenIn),
  ],
  dumbbellPress: [
    before('sitBackOnPad', into('off', 'S'), { cam: 'side', mark: { ring: 'spB' } }),
    before('dumbbellsAtShoulders', into('S'), { mark: { ring: hand, atEnd: true } }),
    move('pressUpStraight', quick('A', 'B'), { mark: { ring: 'E', atEnd: true } }),
    move('dumbbellsDownToShoulders', slow('B', 'A'), { mark: { ring: hand, atEnd: true } }),
    breathe('outPushInDown', outThenIn),
  ],
  ropeTriceps: [
    before('cableHigh', into('cab'), { cam: 'tall', mark: { ring: (_, P) => [0, P.py ?? 2.04, 0.64] } }),
    before('elbowsAtSides', into('wide'), { mark: { ring: 'E' } }),
    before('leanForward', into('tall'), { cam: 'side', mark: { ring: 'spB' } }),
    move('ropeDown', quick('A', 'B'), { cam: 'near', mark: { ring: 'E', atEnd: true } }),
    move('slowElbowsStill', slow('B', 'A'), { cam: 'near', mark: { ring: 'E' } }),
    breathe('outPushInBack', outThenIn),
  ],
  dumbbellTriceps: [
    before('oneDumbbellOverhead', into('low', 'B'), { mark: { ring: handMiddle } }),
    move('behindHead', slow('B', 'A'), { cam: 'side', mark: { ring: 'E' } }),
    move('raiseStraight', quick('A', 'B'), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('inBehindOutUp', [['B', 0, 0.3, 'in'], ['A', 2.2, 0.3, 'in'], ['B', 1.5, 0.3, 'out']]),
  ],
} satisfies Record<string, Step[]>
