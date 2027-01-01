// The colours of the app. Each one shows a small screen in its own colours, and a tap changes the whole app at once.
import { keep, useData } from '../../app/live'
import { setPreferences } from '../../data/store'
import { t } from '../../i18n'
import { COLOURS } from '../../platform/colour-names'
import { setColours, useColours, useLight } from '../../platform/colours'
import { Icon } from '../../ui/icons'

const a = t.account
const LOOKS = ['auto', 'light', 'dark'] as const
export const Look = () => {
  const { look } = useData()
  const now = useColours()
  const light = useLight()
  return (
    <>
      <div className="looks">{COLOURS.map((c) => (
        <button key={c} type="button" aria-pressed={c === now} onClick={() => setColours(c)}>
          <span className="small-screen" data-colours={c} data-theme={light} aria-hidden="true"><i className="top"><Icon name="today" /></i><i className="text-line" /><i className="text-line half" /><i className="button" /></span>
          {a.colours[c]}
        </button>
      ))}</div>
      <h2 id="light">{a.light}</h2>
      <div className="pick" role="group" aria-labelledby="light">{LOOKS.map((x) => <button key={x} type="button" aria-pressed={x === (look ?? 'auto')} onClick={() => keep(setPreferences({ look: x === 'auto' ? undefined : x }, Date.now()))}>{a.looks[x]}</button>)}</div>
    </>
  )
}
