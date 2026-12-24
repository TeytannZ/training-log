// An exercise that isn't in the list: its name, and either one that looks like it or what it trains.
import { useState } from 'react'
import { keep, useData } from '../../app/live'
import { back, go } from '../../app/route'
import { removeOwn, saveOwn } from '../../data/store'
import { isFor, PARTS, type Part } from '../../domain/bodyParts'
import { ownExercise, ownPlain, type PlainKind } from '../../domain/own'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Sheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'

const o = t.library.own
const KINDS: readonly PlainKind[] = ['weight', 'body', 'timed']
export const OwnForm = ({ id }: { id?: string | undefined }) => {
  const { removed } = useData()
  const all = useAll()
  const words = useWords()
  const old = id ? all[id] : undefined
  const [name, setName] = useState(old?.own?.name ?? '')
  const [like, setLike] = useState<string | null>(old?.own?.like ?? null)
  const [plain, setPlain] = useState(!!old && !old.own?.like)
  const [part, setPart] = useState<Part>(old ? (Object.keys(PARTS) as Part[]).find((p) => isFor(old, p)) ?? 'chest' : 'chest')
  const [kind, setKind] = useState<PlainKind>(old && old.kind !== 'assisted' ? old.kind : 'weight')
  const [open, setOpen] = useState<'like' | 'remove' | null>(null)
  const up = (): void => back({ at: 'library' })
  const save = (): void => {
    const own = old?.id ?? `own-${crypto.randomUUID()}`
    keep(saveOwn(like ? ownExercise(own, name, all[like]!) : ownPlain(own, name, PARTS[part][0], kind), Date.now()))
    up()
  }
  return (
    <>
      <Bar title={old ? o.editTitle : o.title} onBack={up} />
      <main>
        <label className="field"><b>{o.name}</b><input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} /></label>
        <h2 style={{ marginTop: 20 }}>{o.like}</h2><p className="soft">{o.likeLine}</p>
        <button type="button" className="option" aria-pressed={like !== null} onClick={() => setOpen('like')}>{like ? o.chosen(words(like).name) : t.library.choose}</button>
        <button type="button" className="option" aria-pressed={plain} onClick={() => { setLike(null); setPlain(true) }}>{o.none}</button>
        {plain ? (
          <>
            <h2 style={{ marginTop: 20 }}>{o.part}</h2>
            <div className="chips">{(Object.keys(PARTS) as Part[]).map((p) => <button key={p} type="button" aria-pressed={p === part} onClick={() => setPart(p)}>{t.library.parts[p]}</button>)}</div>
            <h2 style={{ marginTop: 16 }}>{o.kind}</h2>
            <div className="chips few">{KINDS.map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>{o.kinds[k]}</button>)}</div>
          </>
        ) : null}
        {old ? <button type="button" className="text push careful" onClick={() => setOpen('remove')}>{o.remove}</button> : null}
      </main>
      <div className="foot"><button type="button" className="go" disabled={!name.trim() || (!like && !plain)} onClick={save}>{t.save}</button></div>
      {open === 'like' ? (
        <Sheet title={o.like} onClose={() => setOpen(null)} foot={<button type="button" className="text" onClick={() => setOpen(null)}>{t.back}</button>}>
          {Object.keys(all).filter((x) => !all[x]!.own && !removed.includes(x)).map((x) => (
            <button key={x} type="button" className="row" onClick={() => { setLike(x); setPlain(false); setOpen(null) }}><Thumb move={x} /><span><b>{words(x).name}</b><small>{t.muscles(all[x]!.most)}</small></span><Icon name="next" /></button>
          ))}
        </Sheet>
      ) : null}
      {open === 'remove' ? (
        <Sheet title={o.removeAsk} onClose={() => setOpen(null)} foot={
          <><button type="button" className="text careful" onClick={() => { keep(removeOwn(old!.id, Date.now())); go({ at: 'library' }, true) }}>{o.yes}</button><button type="button" className="go quiet" onClick={() => setOpen(null)}>{t.back}</button></>
        }><p>{o.removeLine}</p></Sheet>
      ) : null}
    </>
  )
}
