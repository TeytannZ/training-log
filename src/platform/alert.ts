// Sound and shaking when the rest is over. Works only while the app is open. The Android app gets a real alarm in step 7.
let audio: AudioContext | null = null
/** Browsers allow sound only after a tap, so this runs inside one */
export const allowSound = (): void => {
  try { audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume().catch(() => {}) } catch { audio = null }
}
export const restIsOver = (): void => {
  if ('vibrate' in navigator) navigator.vibrate([200, 100, 200])
  if (audio?.state !== 'running') return
  for (const [i, tone] of [660, 880].entries()) {
    const from = audio.currentTime + i * 0.18
    const sound = new OscillatorNode(audio, { frequency: tone })
    const loud = new GainNode(audio, { gain: 0 })
    loud.gain.setValueAtTime(0, from)
    loud.gain.linearRampToValueAtTime(0.25, from + 0.02)
    loud.gain.linearRampToValueAtTime(0, from + 0.16)
    sound.connect(loud).connect(audio.destination)
    sound.start(from)
    sound.stop(from + 0.17)
  }
}
/** Keeps the screen on during a workout. The browser drops it when the page is hidden, so it is asked for again */
export const keepAwake = (): (() => void) => {
  let lock: WakeLockSentinel | null = null
  let over = false
  const ask = async (): Promise<void> => {
    if (document.hidden || !('wakeLock' in navigator)) return
    try { lock = await navigator.wakeLock.request('screen'); if (over) await lock.release() } catch { lock = null }
  }
  void ask()
  document.addEventListener('visibilitychange', ask)
  return () => { over = true; document.removeEventListener('visibilitychange', ask); lock?.release().catch(() => {}) }
}
