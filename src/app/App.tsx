import { lazy, Suspense } from 'react'
import { Finish } from '../features/finish/Finish'
import { Today } from '../features/today/Today'
import { t } from '../i18n'
import { Icon } from '../ui/icons'
import { Data, useLoaded } from './live'
import { go, TABS, useRoute, type Route, type Tab } from './route'

const Setup = lazy(() => import('../features/setup/Setup').then((m) => ({ default: m.Setup })))
const Warmup = lazy(() => import('../features/workout/Warmup').then((m) => ({ default: m.Warmup })))
const Workout = lazy(() => import('../features/workout/Workout').then((m) => ({ default: m.Workout })))

const Tabs = ({ now }: { now: Tab }) => (
  <nav className="tabs">
    {TABS.map((tab) => (
      <button key={tab} type="button" {...(tab === now ? { 'aria-current': 'page' as const } : {})} onClick={() => go({ at: tab })}><Icon name={tab} />{t.tabs[tab]}</button>
    ))}
  </nav>
)
const Screen = ({ route }: { route: Route }) => {
  if (route.at === 'warmup') return <Warmup />
  if (route.at === 'workout') return <Workout />
  if (route.at === 'finish') return <Finish key={route.id} id={route.id} />
  const tab = route.at === 'setup' ? 'today' : route.at
  return <>{tab === 'today' ? <Today /> : <main><div className="message"><h1>{t.tabs[tab]}</h1><p className="soft">{t.soonHere}</p></div></main>}<Tabs now={tab} /></>
}
export const Trouble = ({ text }: { text: string }) => (
  <div className="app"><main><div className="message"><h1>{t.error.title}</h1><p>{text}</p></div></main>
    <div className="foot"><button type="button" className="go" onClick={() => location.reload()}>{t.error.again}</button></div></div>
)
export const App = () => {
  const route = useRoute()
  const { data, failed } = useLoaded()
  if (failed) return <Trouble text={t.error.noSpace} />
  return (
    <div className="app">
      <Suspense>{data ? <Data value={data}><Screen route={route} /></Data> : data === null ? <Setup step={route.at === 'setup' ? route.step : 0} /> : null}</Suspense>
    </div>
  )
}
