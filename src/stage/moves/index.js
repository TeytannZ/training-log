import { M as arms } from './arms.js'
import { M as floor } from './floor.js'
import { M as legs } from './legs.js'
import { M as pull } from './pull.js'
import { M as push } from './push.js'
import { M as scenery } from './scenery.js'
import { M as standing } from './standing.js'
import { M as upper } from './upper.js'

/** Every movement: positions A and B, others for getting ready, its equipment, its cameras and its usual mistakes */
export const MOVES = { ...push, ...legs, ...pull, ...arms, ...standing, ...upper, ...floor, ...scenery }
