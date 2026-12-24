// A copy of the schedule without weights. The other person scans the code with the phone's camera, or opens the link.
import { useState } from 'react'
import { encode } from 'uqr'
import { useData } from '../../app/live'
import { back } from '../../app/route'
import { CODES } from '../../content/codes'
import { schemeOf } from '../../domain/home'
import { pack } from '../../domain/share'
import { t } from '../../i18n'
import { linkTo, send } from '../../platform/share'
import { useAll } from '../../ui/catalogue'
import { Bar } from '../../ui/parts'

const Code = ({ text }: { text: string }) => {
  const { data, size } = encode(text, { ecc: 'L', border: 3 })
  const d = data.flatMap((row, y) => row.flatMap((on, x) => (on ? [`M${x} ${y}h1v1h-1z`] : []))).join('')
  return <svg className="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={t.share.code} shapeRendering="crispEdges"><path fill="#fff" d={`M0 0h${size}v${size}H0z`} /><path fill="#000" d={d} /></svg>
}
export const Share = () => {
  const { plan } = useData()
  const all = useAll()
  const [said, setSaid] = useState('')
  const empty = schemeOf(plan, all).workouts.length === 0
  const link = linkTo(pack(plan, CODES, all))
  const tap = (): void => { send(t.share.message, link).then((how) => { if (how === 'copied') setSaid(t.share.copied) }).catch(() => setSaid(link)) }
  return (
    <>
      <Bar title={t.share.title} onBack={() => back({ at: 'plan' })} />
      <main>
        {empty ? <div className="message"><p>{t.share.empty}</p></div> : <><p className="center">{t.share.line}</p><Code text={link} /><p className="soft center">{t.share.without}</p><p className="good center said-line" role="status" style={{ wordBreak: 'break-word' }}>{said}</p></>}
      </main>
      {empty ? null : <div className="foot"><button type="button" className="go" onClick={tap}>{t.share.send}</button></div>}
    </>
  )
}
