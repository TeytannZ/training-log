// Before every workout. It can be skipped, after seeing why it matters. The end of the clock is saved, so a reload keeps it.
import { useState } from 'react'
import { keep, useData, useNow } from '../../app/live'
import { go } from '../../app/route'
import { begin, choose } from '../../data/store'
import { dayOf } from '../../domain/days'
import { t } from '../../i18n'
import { allowSound } from '../../platform/alert'
import { Icon } from '../../ui/icons'
import { Alert, Sheet } from '../../ui/parts'
import { Moving } from '../../ui/pictures'
import { Drain } from './Drain'

const WALK = 300
export const Warmup = () => {
  const { choice } = useData()
  const now = useNow(250)
  const [cold, setCold] = useState(false)
  const mine = choice?.day === dayOf(now) ? choice : null
  const ends = mine?.warmupEnds ?? 0
  const start = (): void => { allowSound(); keep(begin(Date.now()).then(() => go({ at: 'workout' }, true))) }
  const bar = <header className="bar on-stage"><button type="button" aria-label={t.back} onClick={() => go({ at: 'today' }, true)}><Icon name="back" /></button><span>{t.warmup.title}</span><span /></header>
  if (ends) {
    const left = Math.max(0, Math.ceil((ends - now) / 1000))
    return (
      <>
        {bar}
        <main>
          <Drain part={left / WALK} text={left ? t.num.clock(left) : t.warmup.over}><div className="drain-picture"><Moving move="treadmill" className="cover bare" /></div></Drain>
          <p className="big center">{t.warmup.pace}</p>
        </main>
        <div className="foot"><button type="button" className="go" onClick={start}>{t.warmup.finish}</button></div>
      </>
    )
  }
  return (
    <>
      {bar}
      <main>
        <Moving move="treadmill" className="bleed fill warm" />
        <h1 className="center" style={{ marginTop: 12 }}>{t.warmup.head}</h1>
        <p className="big center">{t.warmup.walk}</p>
        <p className="soft center gap">{t.warmup.or}</p>
        <Alert title={t.warmup.dont}>{t.warmup.why}</Alert>
      </main>
      <div className="foot">
        <button type="button" className="text" onClick={() => setCold(true)}>{t.warmup.skip}</button>
        <button type="button" className="go" onClick={() => { allowSound(); keep(choose({ ...mine, warmupEnds: Date.now() + WALK * 1000 }, Date.now())) }}>{t.warmup.start}</button>
      </div>
      {cold ? (
        <Sheet title={t.warmup.cold} onClose={() => setCold(false)} foot={<><button type="button" className="text" onClick={start}>{t.warmup.skipWalk}</button><button type="button" className="go" onClick={() => setCold(false)}>{t.warmup.will}</button></>}>
          <Alert title={t.warmup.helps}>{t.warmup.study}</Alert>
          <p style={{ marginTop: 12 }}>{t.warmup.injuries}</p>
          <p><b>{t.warmup.short}</b></p>
        </Sheet>
      ) : null}
    </>
  )
}
