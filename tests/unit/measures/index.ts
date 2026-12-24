import { FIRST } from './first'
import { MORE } from './more'
import type { Measure } from './ruler'

export const MEASURES: Record<string, Record<string, Measure>> = { ...FIRST, ...MORE }
