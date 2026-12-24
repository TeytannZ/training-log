// What must be true on the stand for each sentence of the first 16 lessons to be true.
import { all, backOn, deepEnough, feetApart, flatBack, flatFeet, grip, stays, straight, x, type Measure } from './ruler'

const len2 = Math.hypot
const curl: Measure = all(x('the knee bends', (r) => r.knee('B'), 50, 85), stays('KL'), stays('pelvis'))
export const FIRST: Record<string, Record<string, Measure>> = {
  benchPress: {
    eyesUnderBar: x('the bar is above the eyes', (r) => r.P.R.g[2] - (r.T.R!.uaL![2] - 0.2), -0.05, 0.05),
    gripWider: grip('R'),
    bladesBack: x('the shoulders go back', (r) => r.T.R0!.uaL![1] - r.T.R!.uaL![1], 0.03, 0.12),
    barToLowChest: all(x('from the bar to the chest', (r) => r.gap('B'), -0.02, 0.03), straight()),
    pushUpStraight: straight(),
  },
  inclineBench: {
    benchThirty: x('the bench', (r) => 90 + r.P.A.p, 28, 32),
    gripWider: grip('R'),
    barToUpperChest: all(x('from the bar to the chest', (r) => r.gap('B'), -0.02, 0.035), straight()),
    pushUpStraight: straight(),
  },
  chestMachine: {
    handleAtChest: x('the handle is at the middle of the chest', (r) => r.P.A.g[1] - r.T.A!.chest![1], -0.04, 0.04),
    wholeBackOnPad: backOn(),
    elbowsBelowShoulders: x('the elbow is under the shoulder', (r) => r.T.A!.uaL![1] - r.T.A!.EL![1], 0.05, 0.18),
    pushStraight: straight('B'),
    backUntilStretch: x('the elbow goes behind the shoulder', (r) => r.T.A!.uaL![2] - r.T.A!.EL![2], 0.02, 0.14),
  },
  dumbbellBench: {
    sitThenLie: all(x('dumbbells above the thigh', (r) => r.P.S.g[1] - (r.T.S!.ulL![1] * 0.3 + r.T.S!.KL![1] * 0.7), 0.08, 0.24), x('lying down', (r) => -r.P.B.p, 80, 95)),
    feetOnFloor: x('the foot', (r) => r.T.B!.footL![1], 0.05, 0.1),
    dumbbellsBesideChest: all(x('as high as the chest', (r) => r.P.B.g[1] - r.T.B!.chest![1], 0.05, 0.18), x('beside the chest', (r) => r.P.B.g[0], 0.3, 0.45), straight()),
    pushStraight: straight(),
  },
  pushUp: {
    handsWider: grip(),
    straightBody: all(x('one straight line', (r) => r.line('A'), 168, 180), x('it was hanging', (r) => r.line('low'), 120, 165)),
    chestNearFloor: all(x('from the chest to the floor', (r) => r.T.B!.chest![1] - 0.155, 0.005, 0.08), x('the body stays straight', (r) => r.line('B'), 165, 180), straight()),
    pushFloor: straight(),
    easierHandsHigh: all(x('hands on the bench', (r) => r.P.T.g[1], 0.42, 0.52), straight('T')),
  },
  legPress: {
    feetMiddle: feetApart(),
    lowBackOnPad: all(x('as in the exercise', (r) => Math.abs(r.P.C.p - r.P.A.p), 0, 1), x('it was away', (r) => r.P.off.p - r.P.C.p, 12, 40)),
    safetyHandle: x('the hand is on the handle', (r) => len2(r.P.A.g[1] - 0.355, r.P.A.g[2] - 0.06), 0, 0.04),
    plateDownKnees: x('the knee does not fall in', (r) => r.T.B!.KL![0] - r.T.B!.footL![0], -0.01, 0.12),
    stopBeforeHips: x('the hips stay', (r) => r.travel('pelvis', 'A', 'B'), 0, 0.005),
    wholeFootNoLock: x('the knee keeps a small bend', (r) => r.knee('A'), 138, 166),
  },
  squat: {
    barOnBack: x('the bar is as high as the shoulders', (r) => r.bar('A')[1] - r.T.A!.uaL![1], -0.06, 0.05),
    feetShoulderWidth: feetApart(),
    breatheBrace: x('not going down yet', (r) => r.knee('IN'), 160, 180),
    sitDown: all(flatFeet, x('the bar is above the middle of the foot, low', (r) => r.bar('B')[2] - 0.06, -0.07, 0.07), x('and high', (r) => r.bar('A')[2] - 0.06, -0.1, 0.07), deepEnough),
    standBreatheOut: flatFeet,
  },
  gobletSquat: {
    holdAtChest: all(x('in front of the chest', (r) => r.P.A.g[1] - r.T.A!.chest![1], -0.12, 0.08), x('close to it', (r) => r.gap('A') - 0.071, -0.01, 0.07)),
    feetShoulderWidth: feetApart(),
    sitDown: all(flatFeet, deepEnough),
    standPushFloor: flatFeet,
  },
  legCurl: {
    kneeAtAxis: all(x('the knee is at the axis', (r) => len2(r.T.A!.KL![1] - 0.62, r.T.A!.KL![2] - 0.43), 0, 0.03), x('it was far', (r) => r.T.far!.KL![2] - 0.43, 0.08, 0.2)),
    backOnPad: backOn(),
    heelsUnder: curl,
    slowBack: x('the leg is straight', (r) => r.knee('A'), 160, 180),
  },
  deadlift: {
    barOverFoot: x('the bar is above the middle of the foot', (r) => r.P.U.bar[1] - (r.T.U!.footL![2] - 0.04 + r.T.U!.toeL![2] + 0.06) / 2, -0.04, 0.04),
    bendAndGrip: all(x('the hand is on the bar', (r) => len2(r.P.A.g[1] - 0.235, r.P.A.g[2] - 0.075), 0, 0.01), straight()),
    flatBackBrace: flatBack('A', 'slack'),
    pushFloorBarClose: all(x('the bar is near the leg', (r) => r.leg('A'), -0.02, 0.05), x('and near the knee', (r) => r.leg('M'), -0.02, 0.05), flatBack('M')),
    standTall: all(x('the body is straight', (r) => Math.abs(r.P.B.p), 0, 3), x('the knee is straight', (r) => r.knee('B'), 160, 180), x('the bar is near the thigh', (r) => r.leg('B'), -0.03, 0.05)),
  },
  seatedRow: {
    kneesSlightlyBent: x('the knee', (r) => r.knee('A'), 125, 160),
    chestUp: flatBack('A', 'slump'),
    bladesThenPull: all(
      x('the shoulder goes back first', (r) => r.T.A!.uaL![2] - r.T.M!.uaL![2], 0.04, 0.2), x('while the arm is still straight', (r) => r.elbow('M'), 160, 180),
      x('the handle is at the belly', (r) => r.P.B.g[1] - r.P.B.r[1], 0.12, 0.28), x('near the belly', (r) => r.gap('B'), -0.02, 0.11)),
    backSlowStraight: straight(),
  },
  dumbbellRow: {
    hingeFlat: all(x('leaning forward', (r) => r.P.A.p, 45, 75), flatBack(), x('the knee', (r) => r.knee('A'), 115, 155)),
    pullToSide: all(
      x('beside the body', (r) => r.P.B.g[0], 0.18, 0.3), x('it reaches the waist', (r) => r.P.B.g[2] - (r.T.B!.pelvis![2] + r.T.B!.chest![2]) / 2, -0.1, 0.12),
      x('the body does not swing', (r) => Math.abs(r.P.A.p - r.P.B.p), 0, 1)),
    lowerArmStraight: straight(),
  },
  shoulderMachine: {
    handleAboveShoulders: all(x('the handle is above the shoulder', (r) => r.P.A.g[1] - r.T.A!.uaL![1], 0.03, 0.14), x('it was too high', (r) => r.P.low.g[1] - r.T.low!.uaL![1], 0.16, 0.4)),
    backOnPad: backOn(),
    elbowsForward: x('the elbow is in front of the shoulder', (r) => r.T.A!.EL![2] - r.T.A!.uaL![2], 0.04, 0.18),
    pressUpStraight: straight('B'),
    handleDownToShoulders: x('the handle is above the shoulder', (r) => r.P.A.g[1] - r.T.A!.uaL![1], 0.03, 0.14),
  },
  dumbbellPress: {
    sitBackOnPad: backOn(),
    dumbbellsAtShoulders: x('the dumbbell is above the shoulder', (r) => r.P.A.g[1] - r.T.A!.uaL![1], 0.03, 0.15),
    pressUpStraight: straight('B'),
    dumbbellsDownToShoulders: x('the dumbbell is above the shoulder', (r) => r.P.A.g[1] - r.T.A!.uaL![1], 0.03, 0.15),
  },
  ropeTriceps: {
    cableHigh: x('the pulley', (r) => r.P.A.py ?? 2.04, 1.85, 2.3),
    elbowsAtSides: all(x('the elbow is beside the body', (r) => r.T.A!.EL![0] - r.T.A!.uaL![0], -0.03, 0.04), x('it was far', (r) => r.T.wide!.EL![0] - r.T.wide!.uaL![0], 0.1, 0.3)),
    leanForward: x('leaning', (r) => r.P.A.p - r.P.tall.p, 5, 15),
    ropeDown: all(straight('B'), stays('EL')),
    slowElbowsStill: stays('EL', 'B', 'A'),
  },
  dumbbellTriceps: {
    oneDumbbellOverhead: straight('B'),
    behindHead: all(stays('EL', 'B', 'A'), x('behind the head', (r) => r.T.A!.uaL![2] - r.P.A.g[2], 0.15, 0.4)),
    raiseStraight: all(straight('B'), stays('EL')),
  },
}
