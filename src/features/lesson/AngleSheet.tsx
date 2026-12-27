// The phone lies on the bench and says how steep it is.
import { useEffect, useState } from 'react'
import { keep, useData } from '../../app/live'
import { setNote } from '../../data/store'
import { t } from '../../i18n'
import { watchSlope } from '../../platform/angle'
import { Sheet, TextSheet } from '../../ui/parts'

const PATIENCE = 4000
export const AngleSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const { notes } = useData()
  const [slope, setSlope] = useState<number | null>(null)
  const [none, setNone] = useState(false)
  const [writing, setWriting] = useState(false)
  useEffect(() => {
    const stop = watchSlope(setSlope)
    const timer = setTimeout(() => setNone(true), PATIENCE)
    return () => { stop(); clearTimeout(timer) }
  }, [])
  if (writing) return <TextSheet title={t.workout.note} start={notes[id] ?? ''} most={40} onClose={onClose} onSave={(text) => { keep(setNote(id, text, Date.now())); onClose() }} />
  const right = slope !== null && slope >= 25 && slope <= 35
  return (
    <Sheet title={t.lesson.measure} onClose={onClose} foot={<button type="button" className="go" onClick={() => setWriting(true)}>{t.lesson.writeLevel}</button>}>
      <p>{slope === null && none ? t.lesson.measureNone : t.lesson.measureHow}</p>
      {slope === null ? null : <div className={`slope ${right ? 'good' : 'careful'}`} role="status"><strong dir="ltr">{t.num.plain(slope)}°</strong><span>{t.lesson.slope(slope)}</span></div>}
    </Sheet>
  )
}
