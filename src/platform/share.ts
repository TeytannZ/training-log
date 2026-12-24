/** The website that opens a shared schedule. Inside the Android app (step 7) this must become the public address */
const site = (): string => location.origin + location.pathname
export const linkTo = (packed: string): string => `${site()}#/get/${packed}`

/** The phone's own share list, or a copy when there is none. false: nothing was sent */
export const send = async (text: string, url: string): Promise<'sent' | 'copied' | 'cancelled'> => {
  if (typeof navigator.share === 'function') {
    try { await navigator.share({ text, url }); return 'sent' } catch (e) { if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled' }
  }
  await navigator.clipboard.writeText(url)
  return 'copied'
}
