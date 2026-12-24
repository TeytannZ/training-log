// The moving picture of a lesson. The camera glides from one step to the next, and the marks follow the joints.
import type { Muscles } from '../domain/home'
import { mix } from './reach.js'
import type { Card } from './lessons/cards'
import type { Breath, Pose } from './lessons/build'
import type { LessonId } from './lessons'
import { at, stillOf, type Moment } from './lessons/play'
import { drawMarks } from './marks'
import { pose } from './pace.js'
import { add, calm, draw, map, moveOf, seen, wake, type Cam } from './player'

export interface Guide {
  show: (card: Card) => void
  /** Frozen: the picture stays exactly as it is */
  freeze: (frozen: boolean) => void
  stop: () => void
}
const GLIDE = 0.65
const ease = (x: number): number => x * x * (3 - 2 * x)
const middleOf = (card: Card, m: Pose): number => (card.mistake ? ((m.er as Pose[]).find((e) => e.k === card.mistake).at ?? (card.wrong?.B || !card.wrong ? 0.98 : 0.02)) : 0.7)

export const guide = (canvas: HTMLCanvasElement, id: LessonId, muscles: Muscles, words: { eyes: string; handle: string }, onBreath: (b: Breath | null) => void): Guide => {
  const m = moveOf(id) as Pose
  let card: Card | null = null
  let time = 0
  let last: number | null = null
  let frozen = false
  let glide = 1
  let from: Cam | null = null
  let now: Cam | null = null
  let breath: Breath | null = null
  let size = ''
  const breathe = (b: Breath | null): void => { if (b !== breath) { breath = b; onBreath(b) } }
  const paint = (clock: number): void => {
    const passed = last === null ? 0 : Math.min(0.1, clock - last)
    last = clock
    if (!card) return
    const here = `${canvas.clientWidth}x${canvas.clientHeight}`
    if (card.kind === 'muscles') {
      canvas.style.opacity = '1'
      breathe(null)
      if (size !== here) { size = here; now = null; map(canvas, muscles, 30) }
      return
    }
    size = ''
    if (frozen && !calm.matches) return
    time += passed
    let moment: Moment | null = null
    let body: Pose
    let part = 0
    if (card.step) {
      moment = calm.matches ? stillOf(m, card.step) : at(m, card.step, time)
      body = moment.pose
      part = moment.part
    } else if (card.kind === 'careful') body = m.A
    else if (calm.matches) { part = middleOf(card, m); body = mix({ ...m.A, ...card.wrong?.A }, { ...m.B, ...card.wrong?.B }, part) }
    else [body, part] = pose(m, time, card.wrong) as [Pose, number]
    const fade = moment?.fade ?? 1
    canvas.style.opacity = String(fade)
    breathe(moment?.breath ?? null)

    const wanted = [...(typeof card.cam === 'string' ? m.cams[card.cam] : (card.cam ?? m.cam))] as Cam
    if (!calm.matches) wanted[0] += Math.sin(time * 0.45) * (card.cam ? 2.5 : 7)
    glide = calm.matches || !from ? 1 : Math.min(1, glide + passed / GLIDE)
    const k = ease(glide)
    now = from && k < 1
      ? [from[0] + (wanted[0] - from[0]) * k, from[1] + (wanted[1] - from[1]) * k, from[2] + (wanted[2] - from[2]) * k, from[3].map((v, i) => v + (wanted[3][i]! - v) * k)]
      : wanted
    draw(canvas, m, body, now, card.wrong?.heat ? [card.wrong.heat, [], []] : muscles)
    const v = seen()
    if (!v || k < 0.75 || fade < 0.9) return
    const x = canvas.getContext('2d')!
    const w = canvas.clientWidth
    x.save()
    x.scale(canvas.width / w, canvas.width / w)
    drawMarks({ x, w, h: canvas.clientHeight, project: (p) => v.project(p), bones: v.k, pose: body, turn: now[0], time, words }, card, moment, part)
    x.restore()
  }
  const end = add(paint)
  const watch = new ResizeObserver(() => wake())
  watch.observe(canvas)
  return {
    show: (next) => { card = next; time = 0; glide = 0; from = now; size = ''; if (calm.matches) wake() },
    freeze: (x) => { frozen = x },
    stop: () => { watch.disconnect(); end() },
  }
}
