import '@fontsource-variable/readex-pro/wght.css'
import './ui/styles/base.css'
import './ui/styles/themes.css'
import './ui/styles/parts.css'
import './ui/styles/screens.css'
import './ui/styles/plan.css'
import './ui/styles/progress.css'
import './ui/styles/lesson.css'
import './ui/styles/learn.css'
import './ui/styles/people.css'
import './ui/styles/install.css'
import './ui/styles/account.css'
import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { App, Trouble } from './app/App'
import { t } from './i18n'
import './platform/colours'
import './platform/install'
import { choices } from './platform/choices'
import { phone } from './platform/phone'
import { lookForUpdates } from './platform/update'

Object.assign(document.documentElement, { lang: t.lang, dir: t.dir })
void phone?.setLanguage({ language: choices.language })
/** A mistake in one screen must never leave a white page */
class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  override state = { broken: false }
  static getDerivedStateFromError(): { broken: boolean } { return { broken: true } }
  override render(): ReactNode { return this.state.broken ? <Trouble text={t.error.text} /> : this.props.children }
}
createRoot(document.getElementById('root')!).render(<StrictMode><Safe><App /></Safe></StrictMode>)
lookForUpdates()
