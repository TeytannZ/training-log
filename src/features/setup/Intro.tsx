import { useState } from 'react'
import { t } from '../../i18n'
import { Film } from '../../ui/pictures'
import { OtherLanguage } from '../account/Choices'

/** About 8 seconds, and one tap skips it. It explains no buttons. DESIGN, section 8 */
export const Intro = ({ onEnd }: { onEnd: () => void }) => {
  const [part, setPart] = useState(0)
  const over = part > 2
  return (
    <div className="intro">
      <Film onPart={setPart} />
      <OtherLanguage className="on-film" />
      {over ? (
        <div className="intro-end"><h1 dir="ltr" lang="en">Training Log</h1><p>{t.setup.name}</p><button type="button" className="go" onClick={onEnd}>{t.setup.begin}</button></div>
      ) : (
        <><button type="button" className="intro-skip" onClick={onEnd}>{t.setup.filmSkip}</button><p key={part} className="intro-text" aria-live="polite">{t.setup.film[part]}</p></>
      )}
    </div>
  )
}
