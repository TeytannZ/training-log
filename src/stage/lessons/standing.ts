import { before, breathe, easier, fixed, hand, heel, inThenOut, into, move, outThenIn, quick, slow, still, wholeFoot, type Spot, type Step } from './build'

const toes: Spot = (T) => T.toeL!
const kneeAxis = fixed(0.27, 0.62, 0.43)
const pad: Spot = (_, P) => [0.16, P.pad, 0.03]
const calf = [
  before('kneesStraight', into('bent', 'F'), { cam: 'side', mark: { ring: 'K' } }),
  move('heelsDown', slow('B', 'A'), { cam: 'low', mark: { ring: 'foot' } }),
  move('heelsUp', quick('A', 'B'), { cam: 'low', mark: { ring: 'foot' } }),
  breathe('outLiftInDown', outThenIn),
]

export const STANDING = {
  bodySquat: [
    before('feetShoulderWidth', still(), { cam: 'front', mark: { width: 'foot' } }),
    before('armsForward', still(), { cam: 'side', mark: { ring: hand } }),
    move('sitDown', slow(), { cam: 'side', mark: { ring: heel } }),
    move('standPushFloor', quick(), { cam: 'side', mark: { ring: wholeFoot } }),
    breathe('inDownOutUp', inThenOut),
    easier('easierChair', [['H', 0, 0.4], ['C', 1.8, 0.6], ['H', 1.4, 0.3]], { cam: 'side', mark: { ring: 'pelvis' } }),
  ],
  splitSquat: [
    before('splitStance', still(), { cam: 'side', mark: { ring: 'footR' } }),
    move('splitDown', slow(), { cam: 'side', mark: { ring: 'KR', atEnd: true } }),
    move('splitUp', quick(), { cam: 'side', mark: { ring: 'foot' } }),
    move('splitSwitch', still('S'), { cam: 'side', mark: { ring: 'footR' } }),
    breathe('inDownOutUp', inThenOut),
  ],
  calfRaise: [before('ballsOnStep', still('F'), { cam: 'low', mark: { ring: toes } }), ...calf],
  calfMachine: [
    before('ballsOnEdge', still('F'), { cam: 'low', mark: { ring: toes } }),
    before('padsOnShoulders', into('out', 'F'), { cam: 'side', mark: { ring: pad } }),
    ...calf,
  ],
  legExtension: [
    before('kneeAtAxis', into('far'), { cam: 'side', mark: { ring: kneeAxis } }),
    before('backOnPad', into('off'), { cam: 'side', mark: { ring: 'spB' } }),
    move('legsStraight', quick('A', 'B'), { mark: { ring: 'K', atEnd: true } }),
    move('legsDownSlow', slow('B', 'A')),
    breathe('outLiftInDown', outThenIn),
  ],
  dumbbellRomanian: [
    before('kneesSoft', into('K'), { cam: 'side', mark: { ring: 'K' } }),
    move('hipsBack', [['A', 0, 0.5], ['M', 1.4, 1.3]], { cam: 'side', mark: { ring: 'pelvis' } }),
    move('dumbbellsNearLegs', [['M', 0, 0.5], ['B', 1.4, 1.3]], { cam: 'side', mark: { ring: hand } }),
    move('standUpTall', quick(), { cam: 'side', mark: { ring: 'pelvis', atEnd: true } }),
    breathe('inDownOutUp', inThenOut),
  ],
} satisfies Record<string, Step[]>
