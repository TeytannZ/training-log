// A lesson as a list of cards: the right way, the muscles, then each mistake next to its fix.
import type { Safety } from '../../domain/types'
import { MOVES } from '../moves/index.js'
import type { Pose, Step } from './build'
import { LESSONS, type LessonId } from './index'
import { loops, secondsOf } from './play'

export interface Card {
  kind: Step['kind'] | 'angle' | 'muscles' | 'wrong' | 'right' | 'careful'
  /** Belongs to the second tab */
  mistakes: boolean
  step?: Step
  /** learn: not without a trainer the first time. helper: not alone */
  careful?: Exclude<Safety, 'alone'>
  mistake?: string
  /** How the movement differs in a mistake */
  wrong?: Pose
  cam?: string | number[]
  /** elbows: the angle between the arm and the body. bench: the angle of the bench */
  angle?: 'elbows' | 'bench'
  /** Seconds it stays on the screen */
  lasts: number
}
export const lengthOf = (s: Step): number => secondsOf(s) + (loops(s) ? 0 : 0.6)
/** Every sentence is shown twice, so there is time to read it and then to watch it */
const timeFor = (s: Step): number => { const one = lengthOf(s); return s.play.length < 2 ? 4.6 : one * (one > 5.5 ? 1 : 2) }
const ANGLES = { 1: 'elbows', 2: 'bench' } as const

export const cardsOf = (id: LessonId, safety: Safety): Card[] => {
  const mistakes = (MOVES[id] as Pose).er as { k: string; cam: string | number[]; W: Pose; ang?: 1 | 2 }[]
  const elbows = mistakes.find((x) => x.ang === 1)
  const careful = (inMistakes: boolean): Card[] => (safety === 'alone' ? [] : [{ kind: 'careful', careful: safety, mistakes: inMistakes, lasts: 6 }])
  return [
    ...(safety === 'learn' ? careful(false) : []),
    ...LESSONS[id].map((step): Card => ({ kind: step.kind, step, mistakes: false, lasts: timeFor(step), ...(step.cam ? { cam: step.cam } : {}), ...(step.tilt ? { angle: 'bench' as const } : {}) })),
    ...(elbows ? [{ kind: 'angle', mistakes: false, cam: elbows.cam, angle: 'elbows', lasts: 4.6 } as Card] : []),
    { kind: 'muscles', mistakes: false, lasts: 9 },
    ...mistakes.flatMap((x): Card[] => {
      const same = { mistakes: true, mistake: x.k, cam: x.cam, lasts: 4.6, ...(x.ang ? { angle: ANGLES[x.ang] } : {}) }
      return [{ ...same, kind: 'wrong', wrong: x.W }, { ...same, kind: 'right' }]
    }),
    ...(safety === 'helper' ? careful(true) : []),
  ]
}
