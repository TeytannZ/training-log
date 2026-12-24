// What a lesson is made of: one sentence, one movement, one thing to look at.
import type { Say } from '../../i18n/ar/lessons'

export type Vec = number[]
type Joints = Record<string, Vec>
/* The drawing code is plain JavaScript: a position has many small parts that only it knows */
// eslint-disable-next-line typescript/no-explicit-any
export type Pose = any
/** A joint by its name, or a place worked out from the joints, the position and the bones */
export type Spot = string | ((T: Joints, P: Pose, bones: Pose) => Vec)
export type Breath = 'in' | 'out'
/** Which position, seconds to get there, seconds to stay, and the breath on the way */
export type Beat = [pose: string, takes: number, stays: number, breath?: Breath]
export interface Mark {
  /** A circle. A list has one for each beat */
  ring?: Spot | Spot[]
  /** From one side to the other, compared with the shoulders */
  width?: Spot
  line?: [Spot, Spot]
  /** Words on the picture: a key of LESSON.marks */
  name?: [Spot, 'eyes' | 'handle']
  /** Only when the movement has arrived */
  atEnd?: true
}
export interface Step {
  kind: 'before' | 'move' | 'breathe' | 'easier'
  say: Say
  play: Beat[]
  cam?: string
  mark?: Mark
  /** The bench rises to its angle, with nobody on it */
  tilt?: true
}
type More = Omit<Step, 'kind' | 'say' | 'play'>
const step = (kind: Step['kind']) => (say: Say, play: Beat[], more: More = {}): Step => ({ kind, say, play, ...more })
export const before = step('before')
export const move = step('move')
export const breathe = step('breathe')
export const easier = step('easier')

// The usual ways to play a step
export const slow = (a = 'A', b = 'B'): Beat[] => [[a, 0, 0.5], [b, 2, 1.1]]
export const quick = (a = 'B', b = 'A'): Beat[] => [[a, 0, 0.5], [b, 1.3, 1.2]]
/** From the wrong place to the right one */
export const into = (from: string, to = 'A'): Beat[] => [[from, 0, 0.8], [to, 1.3, 1.6]]
export const still = (a = 'A'): Beat[] => [[a, 0, 4]]
/** Breathe in while the weight comes down */
export const inThenOut: Beat[] = [['A', 0, 0.3, 'in'], ['B', 2.2, 0.3, 'in'], ['A', 1.6, 0.3, 'out']]
/** The hard part comes first */
export const outThenIn: Beat[] = [['A', 0, 0.3, 'out'], ['B', 1.5, 0.3, 'out'], ['A', 2.2, 0.3, 'in']]

// Places to look at
export const hand: Spot = (_, P) => P.g
export const handMiddle: Spot = (_, P) => [0, P.g[1], P.g[2]]
export const heel: Spot = (T) => [T.footL![0]!, 0.045, T.footL![2]! - 0.04]
export const wholeFoot: Spot = (T) => [T.footL![0]!, 0.05, T.footL![2]! + 0.05]
export const fixed = (...p: Vec): Spot => () => p
