import { ARMS } from './arms'
import type { Step } from './build'
import { LEGS } from './legs'
import { PULL } from './pull'
import { PUSH } from './push'

const ALL = { ...PUSH, ...LEGS, ...PULL, ...ARMS }
export type LessonId = keyof typeof ALL
/** The right way, sentence by sentence. tests/unit/lessons.test.ts measures the stand against each one */
export const LESSONS: Readonly<Record<LessonId, Step[]>> = ALL
