import { before, breathe, hand, handMiddle, into, move, outThenIn, quick, slow, still, type Step } from './build'

export const UPPER = {
  latPulldown: [
    before('thighPad', into('loose'), { cam: 'side', mark: { ring: (_, P) => [0.2, 0.65 + (P.lift ?? 0), 0.27] } }),
    before('gripWider', still(), { cam: 'back', mark: { width: hand } }),
    move('bladesDownPull', [['A', 0, 0.5], ['M', 0.8, 0.5], ['B', 1.1, 1.3]], { mark: { ring: ['ua', 'ua', handMiddle] } }),
    move('backSlowStraight', slow('B', 'A'), { mark: { ring: 'E', atEnd: true } }),
    breathe('outPullInBack', outThenIn),
  ],
  dumbbellCurl: [
    before('elbowsAtSides', into('wide'), { mark: { ring: 'E' } }),
    move('curlUp', quick('A', 'B'), { cam: 'side', mark: { ring: 'E' } }),
    move('lowerArmStraight', slow('B', 'A'), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('outLiftInDown', outThenIn),
  ],
  cableCurl: [
    before('cableLow', into('cab'), { cam: 'side', mark: { ring: (_, P) => [0, P.py ?? 0.14, 0.62] } }),
    before('elbowsAtSides', into('wide'), { mark: { ring: 'E' } }),
    move('curlUp', quick('A', 'B'), { cam: 'side', mark: { ring: 'E' } }),
    move('lowerArmStraight', slow('B', 'A'), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('outLiftInDown', outThenIn),
  ],
  lateralRaise: [
    before('softElbows', still(), { mark: { ring: 'E' } }),
    move('raiseToSide', quick('A', 'B'), { cam: 'front', mark: { ring: hand, atEnd: true } }),
    move('downToSides', slow('B', 'A'), { cam: 'front' }),
    breathe('outLiftInDown', outThenIn),
  ],
} satisfies Record<string, Step[]>
