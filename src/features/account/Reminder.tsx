// Only in the Android app: a reminder on training days. Off until the person turns it on.
import { useState } from 'react'
import { t } from '../../i18n'
import type { Phone } from '../../platform/phone'
import { setClock, useClock } from '../../platform/reminder'
import { Sheet, Switch } from '../../ui/parts'

const r = t.reminder
const USUAL = '17:00'
export const Reminder = ({ phone }: { phone: Phone }) => {
  const clock = useClock()
  const [refused, setRefused] = useState(false)
  const turn = async (on: boolean): Promise<void> => {
    if (!on) { setClock(null); return }
    let { allowed } = await phone.notifications()
    if (allowed === 'ask') allowed = (await phone.askNotifications()).allowed
    if (allowed === 'yes') setClock(USUAL)
    else setRefused(true)
  }
  return (
    <>
      <Switch on={clock !== null} title={r.title} line={r.line} onChange={(on) => void turn(on)} />
      {clock !== null ? <label className="row time"><b>{r.when}</b><input type="time" value={clock} onChange={(e) => { if (e.target.value) setClock(e.target.value) }} /></label> : null}
      {refused ? <Sheet title={r.refused} onClose={() => setRefused(false)} foot={<button type="button" className="go" onClick={() => { setRefused(false); void phone.openSettings() }}>{r.settings}</button>}><p>{r.refusedLine}</p></Sheet> : null}
    </>
  )
}
