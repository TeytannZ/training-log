// The 3D pictures. They load after the words, and without 3D the screen still works: it shows a simple sign instead.
import { useEffect, useRef, useState } from 'react'
import { EXERCISES } from '../content/exercises'
import { musclesOf, type Muscles } from '../domain/home'
import { t } from '../i18n'
import type { MoveId, Scene } from '../stage/player'
import { Icon } from './icons'

type Player = typeof import('../stage/player')
type Paint = (p: Player, c: HTMLCanvasElement) => (() => void) | void
const Canvas = ({ paint, none }: { paint: Paint; none?: () => void }) => {
  const ref = useRef<HTMLCanvasElement>(null)
  const how = useRef(paint)
  const without = useRef(none)
  const [no3d, setNo3d] = useState(false)
  useEffect(() => { how.current = paint })
  useEffect(() => {
    let stop: (() => void) | void
    let watch: ResizeObserver | undefined
    let gone = false
    const begin = async (): Promise<void> => {
      const player = await import('../stage/player')
      if (gone || !ref.current) return
      if (!player.works()) { setNo3d(true); without.current?.(); return }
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
    return () => { gone = true; stop?.(); watch?.disconnect() }
  }, [])
  return no3d ? <Icon name="today" /> : <canvas ref={ref} aria-hidden="true" />
}
/** What works in an exercise. Equipment alone has none */
const sceneOf = (move: string, as?: Scene['as']): Scene => ({
  move: move as MoveId, ...(EXERCISES[move] ? { muscles: musclesOf([move], EXERCISES) } : {}), ...(as ? { as } : {}),
})

export const Moving = ({ move, className = '', today = false }: { move: string; className?: string; today?: boolean }) => (
  <div className={`picture ${className}`}><Canvas key={move} paint={(p, c) => p.play(c, sceneOf(move, today ? 'today' : undefined))} /></div>
)
export const Thumb = ({ move }: { move: string }) => (
  <span className={`thumb ${move === 'treadmill' ? 'warm' : ''}`}><Canvas key={move} paint={(p, c) => p.still(c, sceneOf(move, 'thumb'))} /></span>
)

export const Film = ({ onPart }: { onPart: (part: number) => void }) => <Canvas paint={(p, c) => p.film(c, onPart)} none={() => onPart(3)} />

const LEVELS = [['', t.works], ['helps', t.helps], ['steadies', t.steadies]] as const
export const MuscleWords = ({ muscles, levels = 3 }: { muscles: Muscles; levels?: number }) => (
  <div className="levels">
    {LEVELS.slice(0, levels).map(([kind, name], i) => (muscles[i]!.length > 0 ? <p key={name}><i className={`dot ${kind}`} /><b>{name}</b>{t.muscles(muscles[i]!)}</p> : null))}
  </div>
)
export const MuscleMap = ({ exercises, short = false }: { exercises: readonly string[]; short?: boolean }) => {
  const muscles = musclesOf(exercises, EXERCISES)
  const label = LEVELS.flatMap(([, name], i) => (muscles[i]!.length > 0 ? [`${name}: ${t.muscles(muscles[i]!)}`] : [])).join('. ')
  return (
    <div className={`picture card muscle-map ${short ? 'short' : ''}`} role="img" aria-label={label}>
      <Canvas key={exercises.join()} paint={(p, c) => p.map(c, muscles, short ? 0 : 30)} />
      {short ? null : <span className="sides"><span>{t.front}</span><span>{t.behind}</span></span>}
    </div>
  )
}
