import { expect, test } from 'vitest'
import { slopeOf } from '../../src/platform/angle'

test.each([[0, 0, 0], [30, 0, 30], [-30, 0, 30], [0, 30, 30], [90, 0, 90], [21.4, 21.4, 30], [150, 0, 30], [180, 0, 0]])('phone tilted %i and %i lies on a slope of %i degrees', (front, side, slope) => {
  expect(Math.round(slopeOf(front, side))).toBe(slope)
})
