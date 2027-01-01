// Marks drawn over a moving picture: circles, widths, angles and short names. All of them follow the joints.
import { coloursNow } from '../platform/colours'
import { STAGE } from './colours'
import { D, ad, dot, nm, su } from './math.js'
import type { Card } from './lessons/cards'
import type { Moment } from './lessons/play'
import type { Pose, Spot, Vec } from './lessons/build'

const BAD = '#FF9C8C'
const DARK = '#0A2422'
/** Where to look in a mistake. E elbow, K knee, ua shoulder, sp back */
const LOOK: Readonly<Record<string, string>> = {
  bounce: 'hand', heavy: 'pelvis', shrug: 'ua', half: 'hand', lift: 'spB', lowback: 'pelvis', knees: 'K', lock: 'K', heels: 'foot', round: 'spB',
  swing: 'chest', arch: 'spA', elbowmove: 'E', sag: 'pelvis', far: 'hand', liftoff: 'pelvis',
  behind: 'hand', hurry: 'foot', kneesbend: 'K', hipsdrop: 'pelvis', hipsup: 'pelvis', toohigh: 'spA', situp: 'chest', chestlift: 'chest',
}
export interface MarkWords { eyes: string; handle: string; dir: 'rtl' | 'ltr'; number: (n: number) => string }
interface Scene {
  x: CanvasRenderingContext2D
  /** Size in points, not in dots */
  w: number
  h: number
  project: (p: Vec) => number[]
  bones: Pose
  pose: Pose
  /** Which way the camera looks */
  turn: number
  time: number
  words: MarkWords
}
type Point = [number, number]
const mirror = (p: Vec): Vec => [-p[0]!, p[1]!, p[2]!]

export const drawMarks = (s: Scene, card: Card, moment: Moment | null, part: number): void => {
  const { x, w, h, bones, pose, turn, time } = s
  const lit = STAGE[coloursNow()].lit
  const T = bones.T as Record<string, Vec>
  const side = Math.abs(Math.abs(turn) - 88) < 8
  const near = Math.sin(turn * D) >= 0 ? 0 : 1
  const to = (p: Vec): Point => { const [a, b] = s.project(p) as Point; return [(a / 100) * w, (b / 100) * h] }
  const find = (v: Spot): Vec | undefined => (typeof v === 'function' ? v(T, pose, bones) : (T[v] ?? T[`${v}L`]))
  const colour = card.kind === 'wrong' ? BAD : lit
  const stroke = (path: () => void, tone: string, width: number): void => {
    for (const [c, l] of [[`${DARK}99`, width + 4], [tone, width]] as const) { x.beginPath(); path(); x.strokeStyle = c; x.lineWidth = l; x.stroke() }
  }
  const circle = (p: Vec): void => {
    const [a, b] = to(p)
    stroke(() => x.arc(a, b, Math.max(19, h * 0.075) * (1 + 0.08 * Math.sin(time * 6)), 0, Math.PI * 2), colour, 4)
  }
  /** Both sides of the body, or one when they cover each other */
  const both = (p: Vec): void => {
    const pair = side || Math.abs(p[0]!) < 0.02 ? [p] : [p, mirror(p)]
    if (!pair[1]) return circle(p)
    const [a, b] = [to(pair[0]!), to(pair[1])]
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < h * 0.13) circle(pair[near]!)
    else pair.forEach(circle)
  }
  const line = (a: Vec, b: Vec, dotted = false): void => {
    x.setLineDash(dotted ? [3, 10] : [])
    stroke(() => { x.moveTo(...to(a)); x.lineTo(...to(b)) }, lit, 4)
    x.setLineDash([])
  }
  const label = ([a, b]: Point, text: string, tone: string, size: number): void => {
    x.font = `700 ${size}px "Readex Pro Variable", sans-serif`
    const wide = x.measureText(text).width + 26
    const at = Math.max(wide / 2 + 6, Math.min(w - wide / 2 - 6, a))
    x.beginPath()
    x.roundRect(at - wide / 2, b - 17, wide, 34, 17)
    x.fillStyle = tone
    x.fill()
    x.fillStyle = DARK
    x.fillText(text, at, b + 1)
  }
  const fan = (centre: Vec, edge: Vec[], where: Vec, degrees: number): void => {
    x.beginPath()
    x.moveTo(...to(centre))
    for (const p of edge) x.lineTo(...to(p))
    x.closePath()
    x.globalAlpha = 0.3
    x.fillStyle = colour
    x.fill()
    x.globalAlpha = 1
    x.strokeStyle = colour
    x.lineWidth = 3
    x.stroke()
    label(to(where), `${s.words.number(degrees)}°`, colour, 20)
  }
  const along = Array.from({ length: 15 }, (_, i) => i / 14)
  const elbows = (): void => {
    for (const leg of ['L', 'R']) {
      const S = T[`ua${leg}`]!
      const arm = nm(su(T[`E${leg}`], S)) as Vec
      const body = nm(su(T[`ul${leg}`], S)) as Vec
      const a = nm([arm[0], 0, arm[2]]) as Vec
      const b = nm([0, 0, body[2]]) as Vec
      const between = (k: number, far: number): Vec => ad(S, nm(b.map((v, i) => v + (a[i]! - v) * k)), far)
      const degrees = Math.round(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) / D / 5) * 5
      fan(S, along.map((k) => between(k, 0.24)), between(0.5, 0.4), degrees)
    }
  }
  const bench = (): void => {
    const degrees = Math.max(1, Math.round(90 + pose.p))
    const at = (k: number, far: number): Vec => [0.17, 0.45 + far * Math.sin(degrees * k * D), 0.02 - far * Math.cos(degrees * k * D)]
    fan([0.17, 0.45, 0.02], along.map((k) => at(k, 0.5)), at(0.5, 0.66), degrees)
  }

  Object.assign(x, { lineCap: 'round', lineJoin: 'round', textAlign: 'center', textBaseline: 'middle', direction: s.words.dir })
  const mark = card.step?.mark
  if (mark && moment && (!mark.atEnd || moment.arrived)) {
    const ring = Array.isArray(mark.ring) ? mark.ring[moment.beat] : mark.ring
    const place = ring ? find(ring) : undefined
    if (place) both(place)
    if (mark.width) {
      const p = find(mark.width)!
      const shoulder: Vec = ad(T.uaL, [0.05, 0, 0])
      line(shoulder, mirror(shoulder), true)
      line(p, mirror(p))
      for (const [a, b] of [to(p), to(mirror(p))]) { x.beginPath(); x.arc(a, b, 8, 0, Math.PI * 2); x.fillStyle = lit; x.fill() }
    }
    if (mark.line) line(find(mark.line[0])!, find(mark.line[1])!, true)
    if (mark.name) { const [a, b] = to(find(mark.name[0])!); label([a, Math.min(h - 24, b + 18)], s.words[mark.name[1]], lit, 17) }
  }
  if (card.angle === 'elbows') { if (part > 0.45) elbows() }
  else if (card.angle === 'bench') bench()
  else if (card.mistake) { const place = find(LOOK[card.mistake] ?? 'chest'); if (place) both(place) }
}
