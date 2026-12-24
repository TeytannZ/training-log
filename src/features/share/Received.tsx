import { use } from 'react'
import { Data, keep } from '../../app/live'
import { go } from '../../app/route'
import { setUp } from '../../data/store'
import { t } from '../../i18n'
import { given } from '../setup/given'
import { Get } from './Get'

/** fresh: a new phone. The questions about safety come first, then this schedule is the suggestion */
export const Received = ({ text, fresh = false }: { text: string; fresh?: boolean }) => {
  const data = use(Data)
  return (
    <Get text={text} firstWeekday={data?.firstWeekday ?? 0} note={fresh ? null : <p className="soft">{t.share.replaces}</p>} onTake={(shared) => {
      if (data) keep(setUp(data.person, shared, Date.now()).then(() => go({ at: 'plan' }, true)))
      else { given.set(shared); go({ at: 'setup', id: '1' }) }
    }} />
  )
}
