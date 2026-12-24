// The ready schedules: a week as seven circles, and a list to choose from.
import { dayFit, TEMPLATES, type Person } from '../../domain/plans'
import type { TemplateId } from '../../domain/types'
import { t } from '../../i18n'
import { Sheet } from '../../ui/parts'

export const templateTag = (id: TemplateId, best: TemplateId | null, p: Person) => {
  if (id === best) return <span className="tag good">{t.setup.best}</span>
  const days = TEMPLATES[id].filter((x) => x !== null).length
  return days > 4 && dayFit(days, p.experience, p.slow) === 'tooMuch' ? <span className="tag careful">{t.setup.much}</span> : null
}
export const TemplateWeek = ({ template, firstWeekday }: { template: TemplateId; firstWeekday: number }) => (
  <ul className="week plain">
    {TEMPLATES[template].map((key, i) => {
      const day = (firstWeekday + i) % 7
      return (
        <li key={day} className={key ? 'next' : 'rest'}>
          <span className="unseen">{`${t.num.WEEKDAYS[day]}: ${key ? t.workoutName(key) : t.today.dayState.rest}`}</span>
          <i aria-hidden="true">{key ? t.workoutShort(key) : null}</i><small aria-hidden="true">{t.num.SHORT_DAYS[day]}</small>
        </li>
      )
    })}
  </ul>
)
interface Props { list: readonly TemplateId[]; best: TemplateId | null; person: Person; now: TemplateId | null; onPick: (id: TemplateId) => void; onClose: () => void }
export const TemplateSheet = ({ list, best, person, now, onPick, onClose }: Props) => (
  <Sheet title={t.setup.choose} onClose={onClose} foot={<button type="button" className="text" onClick={onClose}>{t.back}</button>}>
    {list.map((id) => {
      const words = t.schedules[id]
      return <button key={id} type="button" className="option" onClick={() => onPick(id)}>{words.name}، {words.days}{id === now ? <span className="tag">{t.plan.now}</span> : templateTag(id, best, person)}<small>{words.why}</small></button>
    })}
  </Sheet>
)
