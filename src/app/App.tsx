import { lazy, Suspense, useEffect } from 'react'
import { SERVER } from '../config'
import { start } from '../data/engine'
import { Finish } from '../features/finish/Finish'
import { Today } from '../features/today/Today'
import { t } from '../i18n'
import { AllExercises } from '../ui/catalogue'
import { Icon } from '../ui/icons'
import { Data, useLoaded } from './live'
import { News } from './News'
import { PhoneAlarm } from './PhoneAlarm'
import { back, go, TABS, useRoute, type Route, type Tab } from './route'

const Setup = lazy(() => import('../features/setup/Setup').then((m) => ({ default: m.Setup })))
const Warmup = lazy(() => import('../features/workout/Warmup').then((m) => ({ default: m.Warmup })))
const Workout = lazy(() => import('../features/workout/Workout').then((m) => ({ default: m.Workout })))
const Plan = lazy(() => import('../features/plan/Plan').then((m) => ({ default: m.Plan })))
const Editor = lazy(() => import('../features/plan/Editor').then((m) => ({ default: m.Editor })))
const WorkoutEditor = lazy(() => import('../features/plan/WorkoutEditor').then((m) => ({ default: m.WorkoutEditor })))
const Library = lazy(() => import('../features/library/Library').then((m) => ({ default: m.Library })))
const ExercisePage = lazy(() => import('../features/library/ExercisePage').then((m) => ({ default: m.ExercisePage })))
const OwnForm = lazy(() => import('../features/library/OwnForm').then((m) => ({ default: m.OwnForm })))
const Lesson = lazy(() => import('../features/lesson/Lesson').then((m) => ({ default: m.Lesson })))
const Learn = lazy(() => import('../features/learn/Learn').then((m) => ({ default: m.Learn })))
const TopicPage = lazy(() => import('../features/learn/Learn').then((m) => ({ default: m.TopicPage })))
const Round = lazy(() => import('../features/learn/Round').then((m) => ({ default: m.Round })))
const One = lazy(() => import('../features/learn/Round').then((m) => ({ default: m.One })))
const Share = lazy(() => import('../features/share/Share').then((m) => ({ default: m.Share })))
const Received = lazy(() => import('../features/share/Received').then((m) => ({ default: m.Received })))
const Account = lazy(() => import('../features/account/Account').then((m) => ({ default: m.Account })))
const Gym = lazy(() => import('../features/account/Account').then((m) => ({ default: m.Gym })))

const Progress = lazy(() => import('../features/progress/Progress').then((m) => ({ default: m.Progress })))
const Bests = lazy(() => import('../features/progress/Bests').then((m) => ({ default: m.Bests })))
const Sets = lazy(() => import('../features/progress/Sets').then((m) => ({ default: m.Sets })))
const Past = lazy(() => import('../features/past/Past').then((m) => ({ default: m.Past })))
const Record = lazy(() => import('../features/past/Record').then((m) => ({ default: m.Record })))
const Backup = lazy(() => import('../features/account/Backup').then((m) => ({ default: m.Backup })))
const Restore = lazy(() => import('../features/account/Restore').then((m) => ({ default: m.Restore })))

const Gate = lazy(() => import('../features/people/Gate').then((m) => ({ default: m.Gate })))
const Me = lazy(() => import('../features/people/Me').then((m) => ({ default: m.Me })))
const People = lazy(() => import('../features/people/People').then((m) => ({ default: m.People })))
const Install = lazy(() => import('../features/install/Install').then((m) => ({ default: m.Install })))
const Kept = lazy(() => import('../features/people/Kept').then((m) => ({ default: m.Kept })))

const Tabs = ({ now }: { now: Tab }) => (
  <nav className="tabs">
    {TABS.map((tab) => (
      <button key={tab} type="button" {...(tab === now ? { 'aria-current': 'page' as const } : {})} onClick={() => go({ at: tab })}><Icon name={tab} />{t.tabs[tab]}</button>
    ))}
  </nav>
)
const Screen = ({ route: { at, id } }: { route: Route }) => {
  switch (at) {
    case 'warmup': return <Warmup />
    case 'workout': return <Workout />
    case 'finish': return id ? <Finish key={id} id={id} /> : <Today />
    case 'setup': return <Setup step={Number(id) || 0} />
    case 'edit': return id ? <WorkoutEditor key={id} id={id} /> : <Editor />
    case 'library': return <Library key={id} id={id} />
    case 'exercise': return <ExercisePage key={id} id={id ?? ''} />
    case 'own': return <OwnForm key={id} id={id} />
    case 'lesson': return <Lesson key={id} id={id ?? ''} />
    case 'share': return <Share />
    case 'get': return <Received key={id} text={id ?? ''} />
    case 'account': return <Account />
    case 'gym': return <Gym />
    case 'round': return <Round />
    case 'question': return <One key={id} id={id ?? ''} />
    case 'topic': return <TopicPage id={id ?? ''} />
    case 'learn': return <><Learn /><Tabs now={at} /></>
    case 'today': return <><Today /><Tabs now={at} /></>
    case 'plan': return <><Plan /><Tabs now={at} /></>
    case 'progress': return <><Progress id={id} /><Tabs now={at} /></>
    case 'bests': return <Bests />
    case 'sets': return <Sets />
    case 'past': return <Past />
    case 'record': return <Record key={id} id={id ?? ''} />
    case 'backup': return <Backup />
    case 'restore': return <Restore done={id === 'done'} />
    case 'me': return <Me data />
    case 'people': return <People />
    case 'kept': return <Kept />
    case 'install': return <Install onEnd={() => back({ at: 'today' })} />
  }
}
/** The colours the person chose. Without a choice the phone decides */
const useLook = (look: 'light' | 'dark' | null | undefined): void => useEffect(() => {
  if (look) document.documentElement.dataset.theme = look
  else delete document.documentElement.dataset.theme
}, [look])
export const Trouble = ({ text }: { text: string }) => (
  <div className="app"><main><div className="message"><h1>{t.error.title}</h1><p>{text}</p></div></main>
    <div className="foot"><button type="button" className="go" onClick={() => location.reload()}>{t.error.again}</button></div></div>
)
/** With a server the film was already shown before signing in */
const FIRST = SERVER ? 1 : 0
const NewPhone = ({ route: { at, id } }: { route: Route }) => (at === 'restore' ? <Restore done={false} /> : at === 'get' && id ? <Received text={id} fresh /> : <Setup step={at === 'setup' ? Number(id) || FIRST : FIRST} />)
export const App = () => {
  const route = useRoute()
  const { data, failed } = useLoaded()
  useLook(data?.look)
  useEffect(start, [])
  if (failed) return <Trouble text={t.error.noSpace} />
  if (data === undefined) return null
  const inside = data ? <Data value={data}><AllExercises value={data.all}><Screen route={route} /><PhoneAlarm /></AllExercises></Data> : <NewPhone route={route} />
  const training = data?.workouts.some((w) => w.ended === null && !w.deleted) ?? false
  return <div className="app"><Suspense>{SERVER ? <Gate route={route} data={data !== null}>{inside}</Gate> : inside}</Suspense><News training={training} main={(TABS as readonly string[]).includes(route.at)} /></div>
}
