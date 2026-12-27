// One exercise: what it trains, its name in the gym, and how sure it is to do alone.
import { useState } from 'react'
import { keep, useData } from '../../app/live'
import { back, go } from '../../app/route'
import { setLearned, setNote } from '../../data/store'
import { musclesOf } from '../../domain/home'
import { LessonButton } from '../lesson/LessonButton'
import { t } from '../../i18n'
import { signOf, useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Switch, TextSheet } from '../../ui/parts'
import { Moving, MuscleMap, MuscleWords } from '../../ui/pictures'

export const ExercisePage = ({ id }: { id: string }) => {
  const { person, notes } = useData()
  const [writing, setWriting] = useState(false)
  const all = useAll()
  const words = useWords()(id)
  const sign = signOf(words)
  const e = all[id]
  const up = (): void => back({ at: 'library' })
  if (!e) return <><Bar title={t.library.title} onBack={up} /><main><p className="center">{t.library.nothing}</p></main></>
  return (
    <>
      <Bar title={t.library.title} onBack={up} after={e.own ? <button type="button" onClick={() => go({ at: 'own', id })}>{t.library.edit}</button> : null} />
      <main>
        <div className="with-lesson">
          <Moving key={id} move={id} className="bleed exercise-picture" />
          {e.own ? null : <LessonButton id={id} first={false} />}
        </div>
        <h1 style={{ marginTop: 12 }}>{words.name}</h1>
        {sign ? <p className="soft">{t.library.signLine}: <b dir="ltr" lang="en">{sign}</b></p> : null}
        {words.help ? <p className="careful">{words.help}</p> : null}
        <button type="button" className="note-line" onClick={() => setWriting(true)}><Icon name="note" />{notes[id] ?? t.workout.note}</button>
        {e.safety === 'learn' ? <Switch on={person.learned.includes(id)} title={t.library.learned} line={t.library.learnedLine} onChange={(on) => keep(setLearned(id, on, Date.now()))} /> : null}
        <div style={{ marginTop: 14 }}><MuscleMap exercises={[id]} /><MuscleWords muscles={musclesOf([id], all)} /></div>
      </main>
      {writing ? <TextSheet title={t.workout.note} start={notes[id] ?? ''} most={40} onClose={() => setWriting(false)} onSave={(text) => { keep(setNote(id, text, Date.now())); setWriting(false) }} /> : null}
    </>
  )
}
