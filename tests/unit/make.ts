import { EXERCISES } from '../../src/content/exercises'
import { start } from '../../src/domain/session'
import type { Workout } from '../../src/domain/types'

export const begin = (ids: string[], now = 0): Workout =>
  start({ id: 'w', key: 'full', items: ids.map((exercise) => ({ exercise, sets: 3 })), all: EXERCISES, history: () => [], now })
