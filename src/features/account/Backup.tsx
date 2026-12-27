// Everything in one file, kept somewhere else than this phone. SPEC, section 9.
import { useState } from 'react'
import { keep, useAccount, useData, useNow, useWorkoutName } from '../../app/live'
import { back, go } from '../../app/route'
import { makeBackup, markBackedUp } from '../../data/backup'
import { dayOf, daysBetween } from '../../domain/days'
import { table } from '../../domain/table'
import { t } from '../../i18n'
import { canSendFile, saveFile, sendFile } from '../../platform/file'
import { phone } from '../../platform/phone'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar } from '../../ui/parts'

const b = t.backup
const nameOfFile = (end: string): string => `training-log-${dayOf(Date.now())}.${end}`
/** null: the person changed their mind */
const save = async (): Promise<string | null> => {
  const now = Date.now()
  try { if (!(await saveFile(nameOfFile('txt'), await makeBackup(now), 'text/plain'))) return null } catch { return b.notSaved }
  await markBackedUp(now)
  return phone ? b.savedThere : b.saved
}
const send = async (): Promise<string | null> => {
  const now = Date.now()
  const text = await makeBackup(now)
  try { if (!(await sendFile(nameOfFile('txt'), text))) return null } catch { return b.failed }
  await markBackedUp(now)
  return b.sent
}
const saveTable = (text: string): void => { saveFile(nameOfFile('csv'), text, 'text/csv').catch(() => {}) }
export const Backup = () => {
  const { backedUp, workouts } = useData()
  const all = useAll()
  const account = useAccount()
  const words = useWords()
  const nameOf = useWorkoutName()
  const today = dayOf(useNow(60_000))
  const [note, setNote] = useState<string | null>(null)
  const asTable = (): void => saveTable(table(workouts, all, { head: b.head, exercise: (id) => words(id).name, workout: nameOf }))
  const row = (name: string, line: string, tap: () => void) => <button type="button" className="row" onClick={tap}><span><b>{name}</b><small>{line}</small></span><Icon name="next" /></button>
  return (
    <>
      <Bar title={b.title} onBack={() => back({ at: 'account' })} />
      <main>
        <p>{account ? b.whySynced : phone ? b.whyPhone : b.why}</p>
        <p className="soft gap" style={{ marginTop: 8 }}>{b.last(backedUp === null ? null : daysBetween(dayOf(backedUp), today))}</p>
        {note ? <p className="said" role="status"><Icon name="check" /><span>{note}</span></p> : null}
        <div className="rows">
          {canSendFile() ? row(b.send, b.sendLine, () => keep(send().then(setNote))) : null}
          {row(b.restore, b.restoreLine, () => go({ at: 'restore' }))}
          {row(b.table, b.tableLine, asTable)}
        </div>
      </main>
      <div className="foot"><button type="button" className="go" onClick={() => keep(save().then(setNote))}>{b.save}</button></div>
    </>
  )
}
