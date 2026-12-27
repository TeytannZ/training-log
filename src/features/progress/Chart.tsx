// One line on the stage. Today is on the right, so more weight goes up, as in school. Reasons: DESIGN, section 9.
import { useState } from 'react'
import { daysBetween } from '../../domain/days'
import type { Progress } from '../../domain/progress'
import type { Day } from '../../domain/types'
import { t } from '../../i18n'

const [W, H, TOP, BOTTOM, SIDE] = [340, 168, 30, 30, 18]
const p = t.progress
export const Chart = ({ data, today }: { data: Progress; today: Day }) => {
  const [picked, setPicked] = useState<number | null>(null)
  const { points, days, of, exercise: { kind } } = data
  const values = points.map((x) => x.value)
  const [low, high] = [Math.min(...values), Math.max(...values)]
  // A flat line stands in the middle
  const y = (v: number): number => (high === low ? (TOP + H - BOTTOM) / 2 : H - BOTTOM - ((v - low) / (high - low)) * (H - TOP - BOTTOM))
  const x = (day: Day): number => SIDE + (daysBetween(points[0]!.day, day) / days) * (W - 2 * SIDE)
  const spots = points.map((s) => [x(s.day), y(s.value)] as const)
  const line = spots.map((s) => s.map((v) => v.toFixed(1)).join(' ')).join('L')
  const at = picked === null || picked >= points.length ? points.length - 1 : picked
  const say = (i: number): string => p.point(t.num.dayMonth(points[i]!.day, today), p.amount(points[i]!.value, of, kind))
  const number = (v: number): string => (of === 'weight' ? t.num.weight(v) : t.num.plain(v))
  const pick = (part: number): void => setPicked(spots.reduce((best, s, i) => (Math.abs(s[0] - part * W) < Math.abs(spots[best]![0] - part * W) ? i : best), 0))
  const [atX, atY] = spots[at]!
  return (
    <figure className="chart-box">
      <button type="button" className="chart" aria-label={p.tapChart}
        onClick={(e) => { const box = e.currentTarget.getBoundingClientRect(); if (e.detail) pick((e.clientX - box.left) / box.width) }}
        onKeyDown={(e) => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); setPicked(Math.min(points.length - 1, Math.max(0, at + by))) } }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={p.chart(number(points[0]!.value), p.amount(points.at(-1)!.value, of, kind), days)}>
          <path className="under" d={`M${spots[0]![0]} ${H}L${line}L${spots.at(-1)![0]} ${H}Z`} />
          <path className="over" d={`M${line}`} />
          {points.length < 25 ? spots.slice(0, -1).map(([a, b], i) => <circle key={i} cx={a} cy={b} r="3.5" />) : null}
          <path className="here" d={`M${atX} ${atY}V${H}`} />
          <circle className="now" cx={atX} cy={atY} r="7" />
          {[0, points.length - 1].map((i) => <text key={i} x={spots[i]![0]} y={spots[i]![1] - 14} textAnchor={i === 0 ? 'start' : 'end'} dx={i === 0 ? -8 : 8}>{number(points[i]!.value)}</text>)}
        </svg>
      </button>
      <div className="chart-ends" aria-hidden="true"><span>{t.num.dayMonth(points[0]!.day, today)}</span><span>{points.at(-1)!.day === today ? p.now : t.num.dayMonth(points.at(-1)!.day, today)}</span></div>
      <figcaption className="chart-says" role="status">{picked === null ? p.tapChart : say(at)}</figcaption>
    </figure>
  )
}
