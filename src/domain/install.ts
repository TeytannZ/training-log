// How each browser puts the website on the home screen, and when we ask about it. SPEC, "Installing the website".
export interface Browser {
  /** What the browser calls itself */
  agent: string
  /** Fingers the screen can feel at once */
  touch: number
  installed: boolean
  /** The browser gave us its own install question to show */
  canAsk: boolean
}
/** done: installed. ask: our button works. menu (Android), iphone, computer, mac: by hand. inside, insideIphone: opened inside another app, which can't. other: this browser can't */
export type Way = 'done' | 'ask' | 'menu' | 'iphone' | 'computer' | 'mac' | 'inside' | 'insideIphone' | 'other'
export const wayOf = ({ agent, touch, installed, canAsk }: Browser): Way => {
  if (installed) return 'done'
  if (canAsk) return 'ask'
  const mac = agent.includes('Macintosh')
  const other = /; wv\)|Instagram|FBAN|FBAV|FB_IAB/.test(agent)
  if (/iPhone|iPad|iPod/.test(agent) || (mac && touch > 1)) return other || !agent.includes('Safari/') ? 'insideIphone' : 'iphone'
  if (other) return 'inside'
  if (agent.includes('Android')) return 'menu'
  if (agent.includes('Chrome/')) return 'computer'
  return mac && !agent.includes('Firefox') ? 'mac' : 'other'
}
const BY_ITSELF: readonly Way[] = ['ask', 'menu', 'iphone', 'inside', 'insideIphone']
/** Twice at most: at the first visit, and after the first finished workout */
export const askNow = (way: Way, times: number, when: 'first' | 'workout'): boolean => BY_ITSELF.includes(way) && times < (when === 'first' ? 1 : 2)
