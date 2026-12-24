// Files on this device. The Android app (step 7) needs its own way to save, because its web page can't download.
export const saveFile = (name: string, text: string, type: string): void => {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
const asFile = (name: string, text: string): File => new File([text], name, { type: 'text/plain' })
/** Phones share text files. Chrome refuses kinds it doesn't know, so our copy ends with .txt */
export const canSendFile = (): boolean => typeof navigator.canShare === 'function' && navigator.canShare({ files: [asFile('a.txt', 'a')] })
/** false: the person changed their mind */
export const sendFile = async (name: string, text: string): Promise<boolean> => {
  try { await navigator.share({ files: [asFile(name, text)] }); return true } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return false
    throw e
  }
}
/** Browsers may clean up a website's storage when the phone is full. This asks them not to. They decide by themselves, or ask the person */
export const keepStorage = async (): Promise<void> => {
  try { if (!(await navigator.storage.persisted())) await navigator.storage.persist() } catch { /* An old browser: nothing changes */ }
}
