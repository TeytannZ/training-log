// Where the body is at any moment of a step.
import { mix } from '../reach.js'
import type { Breath, Pose, Step } from './build'

export interface Moment {
  pose: Pose
  /** Which beat, and how far into it */
  beat: number
  part: number
  breath: Breath | undefined
  /** It has arrived at the last position */
  arrived: boolean
  /** How visible. Between two rounds it fades: it never plays backwards */
  fade: number
}
const FADE = 0.3
const ease = (x: number): number => x * x * (3 - 2 * x)
export const secondsOf = (s: Step): number => s.play.reduce((sum, [, takes, stays], i) => sum + (i ? takes : 0) + stays, 0)
export const loops = (s: Step): boolean => s.play[0]![0] === s.play.at(-1)![0]

export const at = (m: Pose, s: Step, time: number): Moment => {
  const { play, tilt } = s
  const all = secondsOf(s)
  const f = loops(s) ? 0 : FADE
  const round = time % (all + f * 2)
  const now = Math.max(0, Math.min(all, round - f))
  const fade = f ? Math.min(1, round / f, (all + f * 2 - round) / f) : 1
  const pose = (name: string): Pose => (tilt ? { ...m[name], bare: 1 } : m[name])
  let sum = 0
  for (const [i, [name, takes, stays, breath]] of play.entries()) {
    if (i && now < sum + takes) {
      const part = ease((now - sum) / takes)
      const from = pose(play[i - 1]![0])
      return { pose: tilt ? { ...m.tilt(1 + (m.ang - 1) * part, 0), bare: 1 } : mix(from, pose(name), part), beat: i, part, breath, arrived: false, fade }
    }
    if (i) sum += takes
    if (now <= sum + stays) return { pose: pose(name), beat: i, part: 1, breath: breath && (play[i + 1] ?? play[i])![3], arrived: i === play.length - 1, fade }
    sum += stays
  }
  const last = play.at(-1)!
  return { pose: pose(last[0]), beat: play.length - 1, part: 1, breath: last[3], arrived: true, fade }
}
/** One still moment that shows the step, for people who asked their phone for less motion */
export const stillOf = (m: Pose, s: Step): Moment => {
  const last = s.play.at(-1)!
  return { pose: s.tilt ? { ...m.A, bare: 1 } : m[last[0]], beat: s.play.length - 1, part: 1, breath: last[3], arrived: true, fade: 1 }
}
