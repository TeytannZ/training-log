// One picture, one sentence, and only the steps of this very device. SPEC, "Installing the website".
import { useEffect, useState } from 'react'
import { t } from '../../i18n'
import { asked, askToInstall, inChrome, useWay } from '../../platform/install'
import { Sheet } from '../../ui/parts'

const s = t.install
export const Install = ({ onEnd }: { onEnd: () => void }) => {
  const way = useWay()
  const [help, setHelp] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(asked, [])
  const done = way === 'done'
  const main = way === 'ask' ? <button type="button" className="go" onClick={() => void askToInstall()}>{s.go}</button>
    : way === 'inside' ? <a className="go" href={inChrome()}>{s.inChrome}</a>
    : way === 'insideIphone' ? <button type="button" className="go" onClick={() => { navigator.clipboard.writeText(location.origin + location.pathname).then(() => setCopied(true)).catch(() => {}) }}>{copied ? s.copied : s.copy}</button>
    : null
  return (
    <>
      <main>
        <div className="picture bleed fill home-screen"><span><img src="./icons/icon-192.png" alt="" /><b dir="ltr" lang="en">Training Log</b></span></div>
        <h1 className="center" style={{ marginTop: 14 }}>{done ? s.done : s.title}</h1>
        <p className="center" style={{ marginTop: 8 }}>{done ? s.doneLine : s.line}</p>
        {done ? null : s.how[way].length > 1 ? <ol className="steps">{s.how[way].map((x) => <li key={x}>{x}</li>)}</ol> : <p className="soft center" style={{ marginTop: 14 }}>{s.how[way][0]}</p>}
      </main>
      <div className="foot">
        {done || way === 'menu' ? <button type="button" className="text" onClick={() => setHelp(true)}>{s.noIcon}</button> : null}
        {main ? <button type="button" className="text" onClick={onEnd}>{s.stay}</button> : null}
        {main ?? <button type="button" className="go" onClick={onEnd}>{done ? t.done : s.stay}</button>}
      </div>
      {help ? <Sheet title={s.noIcon} onClose={() => setHelp(false)} foot={<button type="button" className="go" onClick={() => setHelp(false)}>{t.close}</button>}>{s.noIconText.map((x) => <p key={x}>{x}</p>)}</Sheet> : null}
    </>
  )
}
