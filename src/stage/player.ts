// Puts the moving pictures on the screen. One hidden WebGL surface draws everything, then each picture keeps its own copy,
// so a phone never holds more than one 3D surface. Only the newest live picture moves, and nothing moves while the page is hidden.
import type { Muscles } from '../domain/home'
import { opt, theme } from './gear.js'
import { MOVES } from './moves/index.js'
import { solve } from './bones.js'
import { pose } from './pace.js'
import { mix } from './reach.js'
import { lines } from './stand.js'
import { View } from './view.js'

export type MoveId = keyof typeof MOVES
export interface Scene {
  move: MoveId
  muscles?: Muscles
  /** thumb: small and close. today: leaves room for the title below it */
  as?: 'thumb' | 'today'
}
export type Cam = [turn: number, height: number, distance: number, target: number[], shift?: number[]]
interface Move { A: object; B?: object; up?: number; show?: string; cam: Cam; gear: (p: object, k: object) => object[] }

const colours = (hex: string): number[][] => hex.split(' ').map((x) => [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255))
/** metal, dark, pad, plate, moving part, frame, stand, helps, works most, keeps steady */
const EXERCISE = colours('9FB3AE 0A2422 2E7A70 4FA796 8FC9BC 55807A EFEBDD FFB98C FF5630 EDCC8C')
const ALONE = colours('9FB3AE 0A2422 2E6C64 FFAE5C F6E7C8 55807A EFEBDD FFB98C FF5630 EDCC8C')
const STILL_AT = { up: 0.75, down: 0.55 }

let view: InstanceType<typeof View> | null = null
let broken = false
/** The browser can take the surface away at any time, so it is made again when needed */
const surface = (): InstanceType<typeof View> | null => {
  if (view || broken) return view
  try {
    const canvas = document.createElement('canvas')
    canvas.addEventListener('webglcontextlost', () => { view = null })
    view = new View(canvas)
  } catch { broken = true }
  return view
}
export const works = (): boolean => surface() !== null
/** The last picture that was drawn, to find where a joint is on the screen */
export const seen = (): InstanceType<typeof View> | null => view

const heatOf = (m: Muscles | undefined): { n: string; k: number }[] => (m ? m.flatMap((list, level) => list.map((n) => ({ n, k: [1, 0.45, 0.2][level]! }))) : [])
const sizeOf = (c: HTMLCanvasElement): [number, number] => {
  const r = Math.min(2, devicePixelRatio || 1)
  return [Math.round(c.clientWidth * r), Math.round(c.clientHeight * r)]
}
const copy = (to: HTMLCanvasElement, w: number, h: number): void => {
  if (to.width !== w || to.height !== h) { to.width = w; to.height = h }
  const x = to.getContext('2d')!
  x.clearRect(0, 0, w, h)
  x.drawImage(view!.cv, 0, 0)
}
export const draw = (c: HTMLCanvasElement, move: Move, at: object, cam: Cam, muscles: Muscles | undefined): void => {
  const v = surface()
  const [w, h] = sizeOf(c)
  if (!v || !w || !h) return
  const show = move.show ?? 'atl'
  theme(show ? EXERCISE : ALONE)
  v.th = { al: 0.3, rim: 0.3 }
  v.lz = move.cam[0]
  opt.side = Math.abs(Math.abs(cam[0]) - 88) < 6 && cam[1] < 12 ? 1 : 0
  v.wh = [w, h]
  const bones = solve(at)
  v.draw(bones, [...move.gear(at, bones), ...lines(at, bones, show, heatOf(muscles))], cam)
  copy(c, w, h)
}

const stills = new Map<string, HTMLCanvasElement>()
export const moveOf = (id: MoveId): Move => MOVES[id] as unknown as Move
const keyOf = (c: HTMLCanvasElement, { move, as }: Scene): string => [move, ...sizeOf(c), as].join()
/** Already drawn once in this size, so showing it costs nothing */
export const has = (c: HTMLCanvasElement, scene: Scene): boolean => stills.has(keyOf(c, scene))
const middle = (m: Move): object => mix(m.A, m.B ?? m.A, m.up ? STILL_AT.up : STILL_AT.down)
export const still = (c: HTMLCanvasElement, scene: Scene): void => {
  const { move, muscles, as } = scene
  const m = moveOf(move)
  const key = keyOf(c, scene)
  const known = stills.get(key)
  if (known) {
    c.width = known.width
    c.height = known.height
    c.getContext('2d')!.drawImage(known, 0, 0)
    return
  }
  const [turn, height, distance, target] = m.cam
  opt.t = 0
  draw(c, m, middle(m), [turn, height, distance * (as === 'thumb' ? 0.82 : 0.95), target], muscles)
  if (as !== 'thumb' || !c.width) return
  const keep = document.createElement('canvas')
  keep.width = c.width
  keep.height = c.height
  keep.getContext('2d')!.drawImage(c, 0, 0)
  stills.set(key, keep)
}

type Paint = (t: number) => void
const live: Paint[] = []
let frame = 0
let last = 0
let cost = 0
const began = performance.now()
export const calm = matchMedia('(prefers-reduced-motion: reduce)')
const scenePaint = (canvas: HTMLCanvasElement, scene: Scene): Paint => (t) => {
  const m = moveOf(scene.move)
  const wide = canvas.clientWidth / canvas.clientHeight
  const swing = scene.move === 'barbell' || scene.move === 'dumbbell' ? 26 : 9
  const [turn, height, distance, target] = m.cam
  const far = distance * (wide > 1.25 ? 0.9 : wide < 0.9 ? 1.08 : 1) * (scene.as === 'today' ? 1.16 : 1)
  const cam: Cam = [turn + Math.sin(t * 0.35) * swing, height, far, target]
  if (scene.as === 'today') cam[4] = [0, 0.2]
  opt.t = t
  draw(canvas, m, calm.matches ? middle(m) : pose(m, t)[0], cam, scene.muscles)
}
const tick = (now: number): void => {
  frame = requestAnimationFrame(tick)
  const top = live.at(-1)
  // A slow phone gets fewer pictures a second instead of a hot battery
  if (!top || document.hidden || now - last < (cost > 14 ? 40 : 15)) return
  last = now
  const before = performance.now()
  top((now - began) / 1000)
  cost = cost * 0.9 + (performance.now() - before) * 0.1
}
export const wake = (): void => {
  cancelAnimationFrame(frame)
  if (calm.matches) { const top = live.at(-1); top?.(1) }
  else if (live.length > 0) frame = requestAnimationFrame(tick)
}
export const add = (paint: Paint): (() => void) => {
  live.push(paint)
  paint(calm.matches ? 1 : (performance.now() - began) / 1000)
  wake()
  return () => { live.splice(live.indexOf(paint), 1); wake() }
}
/** Starts a moving picture. Gives back how to stop it */
export const play = (canvas: HTMLCanvasElement, scene: Scene): (() => void) => add(scenePaint(canvas, scene))

const ease = (x: number): number => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k) }
/** The intro: the bar gets one light plate, moves along one straight line, then gets heavier. DESIGN, section 8 */
export const FILM_PART = 2.5
export const film = (canvas: HTMLCanvasElement, onPart: (part: number) => void): (() => void) => {
  const from = performance.now()
  let part = -1
  const stop = add(() => {
    const t = calm.matches ? 99 : (performance.now() - from) / 1000
    const at = Math.min(3, Math.floor(t / FILM_PART))
    const u = (t % FILM_PART) / FILM_PART
    const turn = ease(t / (FILM_PART * 3))
    let cam: Cam = [64 - 80 * turn, 14 - 6 * turn, 4 - 0.3 * turn, [0, 0.98, 0], [0, 0.1]]
    Object.assign(opt, { t, n: at === 0 ? ease((u - 0.05) / 0.45) : at === 1 ? 1 : at === 2 ? 1 + 3 * Math.min(1, Math.max(0, u - 0.04) / 0.62) : 4, y: 0, path: 0 })
    if (at === 1) {
      const down = u < 0.5 ? ease((u - 0.12) / 0.38) : 1 - ease((u - 0.5) / 0.38)
      opt.y = -0.62 * down
      opt.path = u < 0.5 ? down : 1 - ease((u - 0.88) / 0.12)
    }
    if (at === 3) cam = [-16 + (calm.matches ? 0 : Math.sin((t - FILM_PART * 3) * 0.5) * 14), 8, 3.9 + 0.3 * ease((t - FILM_PART * 3) / 0.8), [0, 1, 0], [0, 0.3]]
    draw(canvas, moveOf('barbell'), MOVES.barbell.A, cam, undefined)
    if (at !== part) { part = at; onPart(at) }
  })
  return () => { stop(); Object.assign(opt, { n: 3, y: 0, path: 0 }) }
}

const LOW: readonly string[] = ['quads', 'hamstrings', 'glutes', 'innerThigh', 'calves']
/** The muscles from the front (right half) and from the back (left half). It never moves */
export const map = (c: HTMLCanvasElement, muscles: Muscles, labels: number): void => {
  const v = surface()
  const [w, full] = sizeOf(c)
  const half = w >> 1
  const h = full - Math.round(labels * Math.min(2, devicePixelRatio || 1))
  if (!v || !half || h <= 0) return
  const all = muscles.flat()
  const legs = all.some((m) => LOW.includes(m))
  const trunk = all.some((m) => !LOW.includes(m))
  const [show, distance, height, tall] = legs && trunk ? ['atlm', 2.7, 0.8, 0.42] as const : legs ? ['tlm', 2.35, 0.64, 0.26] as const : ['atm', 1.66, 1.13, 0.7] as const
  theme(EXERCISE)
  v.th = { al: 0, rim: 0.3 }
  opt.side = 0
  const at = MOVES.whole.A
  const bones = solve(at)
  const stand = lines(at, bones, show, heatOf(muscles))
  c.width = w
  c.height = full
  v.wh = [half, h]
  for (const [turn, left] of [[0, w - half], [180, 0]] as const) {
    v.lz = turn
    v.draw(bones, stand, [turn, 3, distance * Math.max(1, (tall * h) / half), [0, height, 0]])
    c.getContext('2d')!.drawImage(v.cv, left, 0)
  }
}
