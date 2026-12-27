// The 3D pictures. They load after the words, and without 3D the screen still works: it shows a simple sign instead.
import { useEffect, useRef, useState } from 'react'
import { musclesOf, type Muscles } from '../domain/home'
import { pictureOf } from '../domain/own'
import type { Catalogue } from '../domain/plans'
import { t } from '../i18n'
import type { MoveId, Scene } from '../stage/player'
import { leave, turn } from '../stage/turns'
import { useAll } from './catalogue'
import { Icon } from './icons'

type Player = typeof import('../stage/player')
type Paint = (p: Player, c: HTMLCanvasElement) => (() => void) | void
/** scene: one of many small pictures, so it waits for its turn unless it was drawn before */
const Canvas = ({ paint, none, scene }: { paint: Paint; none?: () => void; scene?: Scene }) => {
  const ref = useRef<HTMLCanvasElement>(null)
  const how = useRef(paint)
  const without = useRef(none)
  const [one] = useState(scene)
  const [no3d, setNo3d] = useState(false)
  useEffect(() => { how.current = paint })
  useEffect(() => {
    const canvas = ref.current
    let stop: (() => void) | void
    let watch: ResizeObserver | undefined
    let gone = false
    const begin = async (): Promise<void> => {
      const player = await import('../stage/player')
      if (gone || !ref.current) return
      if (!player.works()) { setNo3d(true); without.current?.(); return }
      if (one && !player.has(ref.current, one)) await turn(ref.current)
      if (gone || !ref.current) return
      stop = how.current(player, ref.current)
      if (stop) return
      let width = ref.current.clientWidth
      watch = new ResizeObserver(() => {
        if (!ref.current || ref.current.clientWidth === width) return
        width = ref.current.clientWidth
        how.current(player, ref.current)
      })
      watch.observe(ref.current)
    }
    begin().catch(() => { setNo3d(true); without.current?.() })
    return () => { gone = true; stop?.(); watch?.disconnect(); if (canvas) leave(canvas) }
  }, [one])
  return no3d ? <Icon name="today" /> : <canvas ref={ref} aria-hidden="true" />
}
/** What works in an exercise. Equipment alone has none. An own exercise without a picture gives null */
const sceneOf = (all: Catalogue, id: string, as?: Scene['as']): Scene | null => {
  const move = pictureOf(all[id], id) as MoveId | null
  return move && { move, ...(all[id] ? { muscles: musclesOf([id], all) } : {}), ...(as ? { as } : {}) }
}

export const Moving = ({ move, className = '', today = false }: { move: string; className?: string; today?: boolean }) => {
  const scene = sceneOf(useAll(), move, today ? 'today' : undefined)
  return <div className={`picture ${className}`}>{scene ? <Canvas key={move} paint={(p, c) => p.play(c, scene)} /> : <Icon name="today" />}</div>
}
export const Thumb = ({ move }: { move: string }) => {
  const scene = sceneOf(useAll(), move, 'thumb')
  return <span className={`thumb ${move === 'treadmill' ? 'warm' : ''}`}>{scene ? <Canvas key={move} scene={scene} paint={(p, c) => p.still(c, scene)} /> : <Icon name="today" />}</span>
}

export const Film = ({ onPart }: { onPart: (part: number) => void }) => <Canvas paint={(p, c) => p.film(c, onPart)} none={() => onPart(3)} />

const LEVELS = [['', t.works], ['helps', t.helps], ['steadies', t.steadies]] as const
export const MuscleWords = ({ muscles, levels = 3 }: { muscles: Muscles; levels?: number }) => (
  <div className="levels">
    {LEVELS.slice(0, levels).map(([kind, name], i) => (muscles[i]!.length > 0 ? <p key={name}><i className={`dot ${kind}`} /><b>{name}</b>{t.muscles(muscles[i]!)}</p> : null))}
  </div>
)
export const MuscleMap = ({ exercises, short = false }: { exercises: readonly string[]; short?: boolean }) => {
  const muscles = musclesOf(exercises, useAll())
  const label = LEVELS.flatMap(([, name], i) => (muscles[i]!.length > 0 ? [`${name}: ${t.muscles(muscles[i]!)}`] : [])).join('. ')
  return (
    <div className={`picture card muscle-map ${short ? 'short' : ''}`} role="img" aria-label={label}>
      <Canvas key={exercises.join()} paint={(p, c) => p.map(c, muscles, short ? 0 : 30)} />
      {short ? null : <span className="sides"><span>{t.front}</span><span>{t.behind}</span></span>}
    </div>
  )
}
