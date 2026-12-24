// One finished workout: what was done, and a way to correct all of it.
import { useEffect, useState } from 'react'
import { keep, useData, useNow, useWorkoutName } from '../../app/live'
import { back } from '../../app/route'
import { remove } from '../../data/store'
import { addDays, dayOf } from '../../domain/days'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Said, Sheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'
import { AddSheet } from '../today/AddSheet'
import { FixSheet } from '../workout/FixSheet'

const r = t.record
export const Record = ({ id }: { id: string }) => {
  const { workouts } = useData()
  const all = useAll()
  const words = useWords()
  const nameOf = useWorkoutName()
  const today = dayOf(useNow(60_000))
  const [open, setOpen] = useState<number | 'add' | 'remove' | null>(null)
  const [note, setNote] = useState<{ text: string; undo: () => void } | null>(null)
  const w = workouts.find((x) => x.id === id && x.ended !== null)
  const up = (): void => back({ at: 'past' })
  const gone = !w
  useEffect(() => { if (gone) back({ at: 'past' }) }, [gone])
  if (!w) return null
  const did = w.items.map((item, i) => ({ item, i })).filter(({ item }) => item.log.length > 0)
  const close = (): void => setOpen(null)
  const { weekday } = t.num.date(w.day)
  return (
    <>
      <Bar title={`${weekday} ${t.num.dayMonth(w.day, today)}`} onBack={up} />
      <main>
        <h1>{nameOf(w.key)}</h1>
        <p className="soft">{did.length > 0 ? r.fix : r.byHand}</p>
        {note ? <Said onUndo={() => { note.undo(); setNote(null) }}>{note.text}</Said> : null}
        <div className="rows">{did.map(({ item, i }) => (
          <button key={item.exercise} type="button" className="row" onClick={() => setOpen(i)}>
            <Thumb move={item.exercise} /><span><b>{words(item.exercise).name}</b><small>{t.num.setsDone(item.log, all[item.exercise]!.kind)}</small></span><Icon name="next" />
          </button>
        ))}</div>
        <button type="button" className="text" style={{ marginTop: 10 }} onClick={() => setOpen('add')}>{r.add}</button>
        <button type="button" className="text careful push" onClick={() => setOpen('remove')}>{r.remove}</button>
      </main>
      {typeof open === 'number' ? <FixSheet w={w} item={open} onClose={close} /> : null}
      {open === 'add' ? <AddSheet workout={w} past={addDays(w.day, 1) < today} onClose={close} onDone={(text, undo) => { close(); setNote({ text, undo }) }} /> : null}
      {open === 'remove' ? (
        <Sheet title={r.removeAsk} onClose={close} foot={<><button type="button" className="text" onClick={close}>{r.no}</button><button type="button" className="go quiet careful" onClick={() => keep(remove(id, Date.now()))}>{r.yes}</button></>}><p>{r.removeLine}</p></Sheet>
      ) : null}
    </>
  )
}
