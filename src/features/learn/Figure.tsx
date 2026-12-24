// The picture of an answer: real numbers, or it says that it is only a drawing.
import type { Question } from '../../content/learn'
import { t } from '../../i18n'
import type { QuestionWords } from '../../i18n/ar/learn'
import { FoodPicture } from '../../ui/foods'
import { Moving, Thumb } from '../../ui/pictures'

export const Small = ({ q }: { q: Question }) => ('food' in q.picture ? <span className="thumb plate"><FoodPicture food={q.picture.food} /></span> : <Thumb move={q.picture.move} />)

const Inside = ({ q: { figure: f }, w }: { q: Question; w: QuestionWords }) => {
  const label = (i: number): string => w.labels?.[i] ?? ''
  const value = (i: number): string => w.values?.[i] ?? ''
  switch (f.kind) {
    case 'foods': return <div className="foods">{f.foods.map((x, i) => <span key={x}><i className="plate"><FoodPicture food={x} /></i>{label(i)}</span>)}</div>
    case 'bars': return <div className="bars">{f.parts.map((p, i) => <div key={label(i)}><span>{label(i)}</span><i><b className={p.tone ?? ''} style={{ width: `${p.part}%` }} /></i><em>{value(i)}</em></div>)}</div>
    case 'split': return <div className="split">{f.parts.map((p, i) => <span key={label(i)} style={{ flexGrow: p }}><b>{value(i)}</b>{label(i)}</span>)}</div>
    case 'ten': return <div className="ten">{f.rows.map((r, i) => <div key={label(i)}><p>{label(i)}</p><span role="img" aria-label={t.learn.of10(r.of10)}>{Array.from({ length: 10 }, (_, k) => <i key={k} className={k < r.of10 ? r.tone : ''} />)}</span></div>)}</div>
    case 'fifty': return <div className="fifty" aria-hidden="true">{Array.from({ length: 50 }, (_, k) => <i key={k} className={k < f.marked ? 'hot' : ''} />)}</div>
    case 'week': return <div className="seven" aria-hidden="true">{Array.from({ length: 7 }, (_, k) => <FoodPicture key={k} food="meal" className={k === f.missing ? 'gone' : ''} />)}</div>
    case 'number': return <strong className="big-number">{value(0)}</strong>
    case 'move': return <Moving move={f.move} />
  }
}
export const Figure = ({ q, w }: { q: Question; w: QuestionWords }) => {
  const drawn = q.figure.kind === 'bars' && q.figure.drawn
  const caption = [w.caption, drawn ? t.learn.drawn : ''].filter(Boolean).join('. ')
  return <div className={`figure ${q.figure.kind}-in`}><Inside q={q} w={w} />{caption ? <p>{caption}</p> : null}</div>
}
