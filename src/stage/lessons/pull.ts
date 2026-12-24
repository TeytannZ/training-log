import { before, breathe, fixed, hand, into, move, outThenIn, quick, slow, still, type Step } from './build'

export const PULL = {
  seatedRow: [
    before('kneesSlightlyBent', still(), { cam: 'side', mark: { ring: 'K' } }),
    before('chestUp', into('slump'), { cam: 'side', mark: { ring: 'spB' } }),
    move('bladesThenPull', [['A', 0, 0.5], ['M', 0.8, 0.5], ['B', 1.1, 1.3]], { mark: { ring: ['uaL', 'uaL', hand] } }),
    move('backSlowStraight', slow('B', 'A'), { mark: { ring: 'E', atEnd: true } }),
    breathe('outPullInBack', outThenIn),
  ],
  dumbbellRow: [
    before('hingeFlat', into('U'), { cam: 'side', mark: { ring: 'spB' } }),
    move('pullToSide', quick('A', 'B'), { cam: 'side', mark: { ring: hand, atEnd: true } }),
    move('lowerArmStraight', slow('B', 'A'), { cam: 'side', mark: { ring: 'E', atEnd: true } }),
    breathe('outPullInDown', outThenIn),
  ],
  deadlift: [
    before('barOverFoot', still('U'), { cam: 'side', mark: { line: [fixed(0.13, 0.235, 0.075), fixed(0.13, 0.01, 0.075)], ring: fixed(0.13, 0.04, 0.075) } }),
    before('bendAndGrip', into('U'), { cam: 'side', mark: { ring: hand, atEnd: true } }),
    before('flatBackBrace', into('slack'), { cam: 'side', mark: { ring: 'spB' } }),
    move('pushFloorBarClose', [['A', 0, 0.5], ['M', 1.6, 1.2]], { cam: 'side', mark: { ring: hand } }),
    move('standTall', [['M', 0, 0.4], ['B', 1.3, 1.5]], { cam: 'side', mark: { ring: 'pelvis', atEnd: true } }),
  ],
} satisfies Record<string, Step[]>
