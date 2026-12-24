// Measures the stand itself, so a sentence of a lesson can be compared with what the picture really does.
import { MOVES } from '../../../src/stage/moves/index.js'
import { solve } from '../../../src/stage/bones.js'
import { len, su } from '../../../src/stage/math.js'
import { deg, gap as gapOf, mix } from '../../../src/stage/reach.js'

export type Vec = [number, number, number]
/* The drawing code is plain JavaScript. A position has many small parts, and only the measures below look inside */
// eslint-disable-next-line typescript/no-explicit-any
export type Pose = any
/** What is measured, its value, the least and the most it may be */
export type Fact = [what: string, value: number, least: number, most: number]
export interface Ruler {
  /** Positions, and where every joint is in them */
  P: Record<string, Pose>
  T: Record<string, Record<string, Vec>>
  /** The slope of the backrest */
  pad: number
  bar: (at: string) => Vec
  /** From the hands to the front of the body */
  gap: (at: string) => number
  /** From the bar to the leg */
  leg: (at: string) => number
  elbow: (at: string) => number
  knee: (at: string) => number
  /** How round the back is */
  bend: (at: string) => number
  /** Shoulder, hip and foot in one line: 180 */
  line: (at: string) => number
  /** Shoulder, hip and knee in one line: 180 */
  hipLine: (at: string) => number
  /** How far a joint travels between two positions */
  travel: (joint: string, a: string, b: string) => number
}
export type Measure = (r: Ruler) => Fact[]

export const isPose = (x: Pose): boolean => Boolean(x && typeof x === 'object' && x.r && x.g)
export const ruler = (id: string): Ruler => {
  const m = MOVES[id as keyof typeof MOVES] as Pose
  const P: Ruler['P'] = {}
  const T: Ruler['T'] = {}
  const K: Record<string, Pose> = {}
  for (const x in m) if (isPose(m[x])) { P[x] = m[x]; K[x] = solve(m[x]); T[x] = K[x].T }
  return {
    P, T, pad: m.pad ?? -6,
    bar: (x) => (m.bar ? m.bar(P[x], K[x]) : [0, P[x].g[1], P[x].g[2]]),
    gap: (x) => gapOf(P[x]),
    leg: (x) => {
      let best = 9
      for (const [a, c, top, low] of [['ulL', 'KL', 0.09, 0.06], ['KL', 'footL', 0.06, 0.034]] as const) for (let u = 0; u <= 1; u += 0.05) {
        const y = T[x]![a]![1] + (T[x]![c]![1] - T[x]![a]![1]) * u
        const z = T[x]![a]![2] + (T[x]![c]![2] - T[x]![a]![2]) * u
        best = Math.min(best, Math.hypot(P[x].g[1] - y, P[x].g[2] - z) - (top + (low - top) * u))
      }
      return best - 0.014
    },
    elbow: (x) => deg(T[x]!.uaL, T[x]!.EL, P[x].g),
    knee: (x) => deg(T[x]!.ulL, T[x]!.KL, T[x]!.footL),
    bend: (x) => Math.abs(P[x].sp.reduce((a: number, b: number) => a + b, 0)),
    line: (x) => deg(T[x]!.uaL, T[x]!.ulL, T[x]!.footL),
    hipLine: (x) => deg(T[x]!.uaL, T[x]!.ulL, T[x]!.KL),
    travel: (j, a, b) => {
      let far = 0
      for (let i = 0; i <= 20; i++) far = Math.max(far, len(su((solve(mix(P[a], P[b], i / 20)).T as Pose)[j], T[a]![j])))
      return far
    },
  }
}

const SHOULDERS = 0.39
export const straight = (at = 'A'): Measure => (r) => [['the arm is straight', r.elbow(at), 164, 180]]
export const grip = (at = 'A'): Measure => (r) => [['grip compared with the shoulders', (2 * r.P[at].g[0]) / SHOULDERS, 1.2, 1.6]]
export const feetApart = (at = 'A'): Measure => (r) => [['feet compared with the shoulders', (2 * r.P[at].f[0]) / SHOULDERS, 0.85, 1.15]]
export const stays = (joint: string, a = 'A', b = 'B'): Measure => (r) => [[`${joint} stays still`, r.travel(joint, a, b), 0, 0.025]]
export const backOn = (at = 'A', from = 'off'): Measure => (r) => [
  ['the back leans like the pad', Math.abs(r.P[at].p - r.pad), 0, 4], ['it was away from the pad', r.P[from].p - r.P[at].p, 12, 40],
]
export const flatFeet: Measure = (r) => [
  ['heels on the floor', Math.max(Math.abs(r.P.A.fp ?? 0), Math.abs(r.P.B.fp ?? 0)), 0, 1], ['the foot stays', r.travel('footL', 'A', 'B'), 0, 0.02],
]
export const deepEnough: Measure = (r) => [['down until the thigh is level', r.T.B!.ulL![1] - r.T.B!.KL![1], -0.12, 0.06]]
export const flatBack = (at = 'A', from?: string): Measure => (r) => [
  ['the back is straight', r.bend(at), 0, 8], ...(from ? [['it was round', r.bend(from), 30, 60] as Fact] : []),
]
export const all = (...list: Measure[]): Measure => (r) => list.flatMap((m) => m(r))
export const x = (what: string, value: (r: Ruler) => number, least: number, most: number): Measure => (r) => [[what, value(r), least, most]]
