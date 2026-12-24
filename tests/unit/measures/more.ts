// What must be true on the stand for each sentence of the lessons added after the first 16.
import { all, backOn, deepEnough, feetApart, flatBack, flatFeet, grip, stays, straight, x, type Measure, type Ruler } from './ruler'

const still = (r: Ruler): number => Math.abs(r.P.A.p - r.P.B.p)
const footUp = (at: string) => (r: Ruler): number => r.T[at]!.toeL![1] - r.T[at]!.footL![1]

const curlUp: Measure = all(stays('EL'), x('near the shoulder', (r) => r.T.B!.uaL![1] - r.P.B.g[1], -0.05, 0.1), x('the elbow bends', (r) => r.elbow('B'), 35, 65), x('the body does not swing', still, 0, 1))
const elbowsAtSides: Measure = all(x('the elbow is beside the body', (r) => r.T.A!.EL![0] - r.T.A!.uaL![0], -0.03, 0.05), x('it was far', (r) => r.T.wide!.EL![0] - r.T.wide!.uaL![0], 0.1, 0.3))
const calf: Record<string, Measure> = {
  kneesStraight: all(x('straight', (r) => r.knee('F'), 158, 180), x('it was bent', (r) => r.knee('bent'), 90, 140)),
  heelsDown: all(x('the heel is lower than on flat ground', (r) => footUp('A')(r) + 0.038, 0.03, 0.1), x('the front of the foot stays', (r) => r.travel('toeL', 'B', 'A'), 0, 0.016)),
  heelsUp: all(x('the heel rises', (r) => r.T.B!.footL![1] - r.T.A!.footL![1], 0.1, 0.16), x('the body rises with it', (r) => r.T.B!.pelvis![1] - r.T.A!.pelvis![1], 0.1, 0.16), x('the knee does not help', (r) => Math.abs(r.knee('B') - r.knee('A')), 0, 3)),
}
const onEdge = (r: Ruler): number => r.T.A!.toeL![1] - 0.14
const bridge = (least: number, most: number): Record<string, Measure> => ({
  hipsUp: all(x('shoulder, hip and knee in one line', (r) => r.hipLine('B'), 158, 180), x('the shoulders stay on the floor', (r) => r.travel('uaL', 'A', 'B'), 0, 0.02), x('the knee', (r) => r.knee('B'), least, most), stays('footL')),
  hipsDown: x('the hips are on the floor', (r) => r.T.A!.pelvis![1], 0.09, 0.14),
})
const lying: Measure = all(x('on the back', (r) => r.P.A.p, -91, -89), x('the feet are on the floor', (r) => r.T.A!.footL![1], 0.05, 0.1))

export const MORE: Record<string, Record<string, Measure>> = {
  inclineDumbbell: {
    benchThirty: x('the bench', (r) => 90 + r.P.A.p, 28, 32),
    dumbbellsBesideChest: all(x('as high as the chest', (r) => r.P.B.g[1] - r.T.B!.chest![1], 0.1, 0.26), x('beside the chest', (r) => r.P.B.g[0], 0.3, 0.45), straight()),
    pushStraight: straight(),
  },
  latPulldown: {
    thighPad: all(x('the pad is on the thigh', (r) => 0.595 - (r.T.A!.KL![1] + 0.05), 0, 0.05), x('it was loose', (r) => r.P.loose.lift, 0.08, 0.2)),
    gripWider: grip(),
    bladesDownPull: all(
      x('the shoulders go down first', (r) => r.T.A!.uaL![1] - r.T.M!.uaL![1], 0.03, 0.12), x('while the arm is still straight', (r) => r.elbow('M'), 160, 180),
      x('as high as the top of the chest', (r) => r.P.B.g[1] - r.T.B!.chest![1], 0.05, 0.16), x('near the chest', (r) => r.gap('B'), -0.02, 0.08), x('the body leans back a little only', (r) => -r.P.B.p, 0, 15)),
    backSlowStraight: straight(),
  },
  dumbbellCurl: { elbowsAtSides, curlUp, lowerArmStraight: straight() },
  cableCurl: { cableLow: all(x('the pulley', (r) => r.P.A.py ?? 0.14, 0, 0.3), x('it was high', (r) => r.P.cab.py, 0.8, 1.5)), elbowsAtSides, curlUp, lowerArmStraight: straight() },
  lateralRaise: {
    softElbows: all(x('a small bend', (r) => r.elbow('A'), 155, 170), x('it stays', (r) => Math.abs(r.elbow('A') - r.elbow('B')), 0, 4)),
    raiseToSide: all(x('hands as high as the shoulders', (r) => r.P.B.g[1] - r.T.B!.uaL![1], -0.06, 0.04), x('to the side, not in front', (r) => r.P.B.g[2] / r.P.B.g[0], -0.1, 0.4), x('the body does not swing', still, 0, 1)),
    downToSides: x('beside the body', (r) => r.P.A.g[1] - r.T.A!.pelvis![1], -0.2, 0.05),
  },
  legExtension: {
    kneeAtAxis: all(x('the knee is at the axis', (r) => Math.hypot(r.T.A!.KL![1] - 0.62, r.T.A!.KL![2] - 0.43), 0, 0.03), x('it was far', (r) => r.T.far!.KL![2] - 0.43, 0.08, 0.2)),
    backOnPad: backOn(),
    legsStraight: all(x('the leg is straight', (r) => r.knee('B'), 165, 180), stays('KL'), stays('pelvis')),
    legsDownSlow: x('the knee bends', (r) => r.knee('A'), 75, 100),
  },
  dumbbellRomanian: {
    kneesSoft: all(x('a small bend', (r) => r.knee('A'), 145, 162), x('it was straighter', (r) => r.knee('K') - r.knee('A'), 4, 30), x('in front of the thigh', (r) => r.P.A.g[2] - r.T.A!.ulL![2], 0.08, 0.2)),
    hipsBack: all(x('the hips go back', (r) => r.T.A!.pelvis![2] - r.T.M!.pelvis![2], 0.08, 0.3), flatBack('M')),
    dumbbellsNearLegs: all(x('near the leg, half way', (r) => r.leg('M'), 0, 0.09), x('near the leg, low', (r) => r.leg('B'), 0, 0.1), flatBack('B'), x('the knee hardly bends more', (r) => r.knee('A') - r.knee('B'), 0, 25), x('under the knee', (r) => r.T.B!.KL![1] - r.P.B.g[1], 0.02, 0.2), straight('B')),
    standUpTall: x('the body is straight', (r) => Math.abs(r.P.A.p), 0, 4),
  },
  calfRaise: {
    ballsOnStep: all(x('the front of the foot is on the step', onEdge, 0.02, 0.05), x('the heel is off its edge', (r) => 0.07 - r.T.F!.footL![2], 0.05, 0.15), x('the hand is on the rail', (r) => Math.hypot(r.P.A.g[1] - 1.16, r.P.A.g[2] - 0.4), 0, 0.01)),
    ...calf,
  },
  calfMachine: {
    ballsOnEdge: all(x('the front of the foot is on the edge', onEdge, 0.02, 0.05), x('the heel is off it', (r) => 0.07 - r.T.F!.footL![2], 0.05, 0.15)),
    padsOnShoulders: all(x('the pad is on the shoulder', (r) => r.P.F.pad - 0.035 - r.T.F!.uaL![1], 0.02, 0.08), x('it was too high', (r) => r.P.out.pad - r.P.F.pad, 0.05, 0.2)),
    ...calf,
  },
  bodySquat: {
    feetShoulderWidth: feetApart(),
    armsForward: x('as high as the shoulders', (r) => Math.abs(r.P.A.g[1] - r.T.A!.uaL![1]), 0, 0.12),
    sitDown: all(flatFeet, deepEnough), standPushFloor: flatFeet,
    easierChair: x('sitting on the chair', (r) => r.T.C!.pelvis![1] - 0.46, 0.08, 0.14),
  },
  splitSquat: {
    splitStance: all(x('one foot in front', (r) => r.T.A!.footL![2] - r.T.A!.footR![2], 0.7, 1), x('the back heel is up', (r) => r.T.A!.footR![1] - r.T.A!.footL![1], 0.04, 0.1)),
    splitDown: all(x('the back knee is near the floor', (r) => r.T.B!.KR![1], 0.055, 0.14), x('the body is upright', (r) => r.P.B.p, 0, 12), x('the front knee', (r) => r.knee('B'), 75, 100)),
    splitUp: x('the front foot stays flat', (r) => r.travel('footL', 'B', 'A') + Math.abs(r.P.B.fp ?? 0), 0, 0.01),
    splitSwitch: x('the other foot is in front', (r) => r.T.S!.footR![2] - r.T.S!.footL![2], 0.7, 1),
  },
  gluteBridge: { lieKneesBent: all(lying, x('the knee', (r) => r.knee('A'), 45, 75)), ...bridge(60, 85) },
  longBridge: { lieFeetFar: all(lying, x('the knee is more open', (r) => r.knee('A'), 100, 140), x('the front of the foot is up', footUp('A'), 0, 0.1)), ...bridge(115, 145) },
  crunch: {
    lieKneesBent: all(lying, x('the knee', (r) => r.knee('A'), 45, 75)),
    handsOnThighs: x('the hand is on the thigh', (r) => r.leg('A') + 0.014, -0.03, 0.06),
    shouldersUp: all(x('the shoulders leave the floor', (r) => r.T.B!.uaL![1] - r.T.A!.uaL![1], 0.1, 0.25), stays('pelvis'), x('the lower back stays', (r) => r.travel('spA', 'A', 'B'), 0, 0.01)),
    lowerBoth: x('the shoulders are down', (r) => r.T.A!.uaL![1], 0.08, 0.17),
  },
  plank: {
    elbowsUnder: all(x('the elbow is on the floor', (r) => r.T.A!.EL![1], 0.03, 0.08), x('the hand too', (r) => r.P.A.g[1], 0.03, 0.08), x('the elbow is under the shoulder', (r) => Math.abs(r.T.A!.EL![2] - r.T.A!.uaL![2]), 0, 0.02)),
    straightBody: all(x('one straight line', (r) => r.line('A'), 166, 180), x('it was hanging', (r) => r.line('low'), 120, 160)),
    holdStill: x('nothing moves', (r) => r.travel('pelvis', 'A', 'B'), 0, 0.001),
    easierKnees: all(x('the knees are on the floor', (r) => r.T.K!.KL![1], 0.03, 0.09), x('the elbows too', (r) => r.T.K!.EL![1], 0.03, 0.08)),
  },
  proneRaise: {
    lieArmsOut: all(x('face down', (r) => r.P.A.p, 89, 91), x('the arms make a T', (r) => Math.abs(r.P.A.g[2] - r.T.A!.uaL![2]), 0, 0.05), straight(), x('the hands are on the floor', (r) => r.P.A.g[1], 0.02, 0.08)),
    armsUpBlades: all(x('the hands rise', (r) => r.P.B.g[1] - r.P.A.g[1], 0.15, 0.45), x('the shoulders go back', (r) => r.T.B!.uaL![1] - r.T.A!.uaL![1], 0.03, 0.12), straight('B'), x('the chest stays down', (r) => r.T.B!.chest![1] - r.T.A!.chest![1], -0.01, 0.03)),
    lowerBoth: x('the hands are on the floor', (r) => r.P.A.g[1], 0.02, 0.08),
  },
  closePushUp: {
    handsNarrow: x('hands compared with the shoulders', (r) => (2 * r.P.A.g[0]) / 0.39, 0.5, 0.85),
    straightBody: all(x('one straight line', (r) => r.line('A'), 168, 180), x('it was hanging', (r) => r.line('low'), 120, 165)),
    chestNearFloor: all(x('from the chest to the floor', (r) => r.T.B!.chest![1] - 0.155, 0.005, 0.09), x('the body stays straight', (r) => r.line('B'), 165, 180), x('the elbow is near the body', (r) => r.T.B!.EL![0] - r.T.B!.uaL![0], 0, 0.13)),
    pushFloor: straight(),
    easierHandsHigh: all(x('hands on the bench', (r) => r.P.T.g[1], 0.42, 0.52), straight('T')),
  },
  pikePushUp: {
    hipsHigh: all(x('the hips are the highest', (r) => r.T.A!.pelvis![1] - r.T.A!.uaL![1], 0.25, 0.6), straight(), x('the leg is almost straight', (r) => r.knee('A'), 150, 180)),
    headDown: all(x('the shoulders are near the floor', (r) => r.T.B!.uaL![1], 0.25, 0.4), x('the hips stay high', (r) => r.T.B!.pelvis![1] - r.T.B!.uaL![1], 0.25, 0.6), x('the elbow bends', (r) => r.elbow('B'), 50, 95)),
    pushFloor: straight(),
    easierLess: x('not as low', (r) => r.T.less!.uaL![1] - r.T.B!.uaL![1], 0.05, 0.2),
  },
}
