import { go } from '../../app/route'
import { t } from '../../i18n'
import { Icon } from '../../ui/icons'

/** The lesson never opens by itself. The first time its button stands out, later it is quiet */
export const LessonButton = ({ id, first }: { id: string; first: boolean }) => (
  <button type="button" className={first ? 'first-time' : 'watch'} onClick={() => go({ at: 'lesson', id })}><Icon name="play" />{first ? t.lesson.first : t.lesson.open}</button>
)
