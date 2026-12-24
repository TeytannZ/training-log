import { before, breathe, fixed, hand, handMiddle, heel, inThenOut, into, move, outThenIn, quick, slow, still, wholeFoot, type Spot, type Step } from './build'
import { MOVES } from '../moves/index.js'

const bar: Spot = (_, P, k) => MOVES.squat.bar(P, k)
const underBar: Spot = (_, P, k) => { const [x, , z] = MOVES.squat.bar(P, k) as number[]; return [x!, 0.01, z!] }
export const LEGS = {
  legPress: [
    before('feetMiddle', still(), { cam: 'feet', mark: { width: 'foot' } }),
    before('lowBackOnPad', into('off', 'C'), { cam: 'side', mark: { ring: 'spA' } }),
    before('safetyHandle', still(), { mark: { ring: hand, name: [(_, P) => [P.g[0] + 0.02, P.g[1] - 0.2, P.g[2]], 'handle'] } }),
    move('plateDownKnees', slow(), { cam: 'feet', mark: { ring: 'K' } }),
    move('stopBeforeHips', [['A', 0, 0.3], ['B', 1.6, 2.2]], { cam: 'side', mark: { ring: 'pelvis', atEnd: true } }),
    move('wholeFootNoLock', quick(), { cam: 'side', mark: { ring: 'K', atEnd: true } }),
    breathe('inDownOutPush', inThenOut),
  ],
  squat: [
    before('barOnBack', still(), { cam: 'back', mark: { ring: bar } }),
    before('feetShoulderWidth', still(), { cam: 'front', mark: { width: 'foot' } }),
    move('breatheBrace', [['A', 0, 0.4, 'in'], ['IN', 1.4, 2, 'in']], { mark: { ring: (T) => [0, T.spA![1]! + 0.06, T.spA![2]! + 0.09] } }),
    move('sitDown', slow(), { cam: 'side', mark: { ring: heel, line: [bar, underBar] } }),
    move('standBreatheOut', [['B', 0, 0.5, 'in'], ['A', 1.6, 1, 'out']], { cam: 'side', mark: { ring: wholeFoot } }),
  ],
  gobletSquat: [
    before('holdAtChest', still(), { mark: { ring: handMiddle } }),
    before('feetShoulderWidth', still(), { cam: 'front', mark: { width: 'foot' } }),
    move('sitDown', slow(), { cam: 'side', mark: { ring: heel } }),
    move('standPushFloor', quick(), { cam: 'side', mark: { ring: wholeFoot } }),
    breathe('inDownOutUp', inThenOut),
  ],
  legCurl: [
    before('kneeAtAxis', into('far'), { cam: 'side', mark: { ring: fixed(0.27, 0.62, 0.43) } }),
    before('backOnPad', into('off'), { cam: 'side', mark: { ring: 'spB' } }),
    move('heelsUnder', quick('A', 'B'), { mark: { ring: 'foot' } }),
    move('slowBack', slow('B', 'A')),
    breathe('outPullInBack', outThenIn),
  ],
} satisfies Record<string, Step[]>
