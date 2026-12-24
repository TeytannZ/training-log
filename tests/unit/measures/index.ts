import { FIRST } from './first'
import type { Measure } from './ruler'

export const MEASURES: Record<string, Record<string, Measure>> = { ...FIRST }
