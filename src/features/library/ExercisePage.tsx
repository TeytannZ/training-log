// One exercise: what it trains, its name in the gym, and how sure it is to do alone.
import { keep, useData } from '../../app/live'
import { back, go } from '../../app/route'
import { setLearned } from '../../data/store'
import { musclesOf } from '../../domain/home'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Bar, Switch } from '../../ui/parts'
import { Moving, MuscleMap, MuscleWords } from '../../ui/pictures'

export const ExercisePage = ({ id }: { id: string }) => {
  const { person } = useData()
  const all = useAll()
  const words = useWords()(id)
  const e = all[id]
  const up = (): void => back({ at: 'library' })
  if (!e) return <><Bar title={t.library.title} onBack={up} /><main><p className="center">{t.library.nothing}</p></main></>
  return (
    <>
      <Bar title={t.library.title} onBack={up} after={e.own ? <button type="button" onClick={() => go({ at: 'own', id })}>{t.library.edit}</button> : null} />
      <main>
        <Moving key={id} move={id} className="bleed exercise-picture" />
        <h1 style={{ marginTop: 12 }}>{words.name}</h1>
        {words.sign ? <p className="soft">{t.library.signLine}: <b dir="ltr" lang="en">{words.sign}</b></p> : null}
        {words.help ? <p className="careful">{words.help}</p> : null}
        {e.safety === 'learn' ? <Switch on={person.learned.includes(id)} title={t.library.learned} line={t.library.learnedLine} onChange={(on) => keep(setLearned(id, on, Date.now()))} /> : null}
        <div style={{ marginTop: 14 }}><MuscleMap exercises={[id]} /><MuscleWords muscles={musclesOf([id], all)} /></div>
      </main>
    </>
  )
}
