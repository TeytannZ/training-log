// Whose turn it is to be drawn. A list of 34 pictures drawn at once can stop a weak phone for seconds,
// so a picture waits until it is near the screen, and each frame draws one.
const NEAR = '300px'
const waiting = new Map<Element, () => void>()
const ready = new Set<Element>()
let frame = 0
const next = (): void => {
  frame = 0
  const [first] = ready
  if (!first) return
  const begin = waiting.get(first)
  leave(first)
  if (ready.size > 0) frame = requestAnimationFrame(next)
  begin?.()
}
let watcher: IntersectionObserver | null = null
const watch = (): IntersectionObserver => (watcher ??= new IntersectionObserver((all) => {
  for (const { target, isIntersecting } of all) { if (isIntersecting && waiting.has(target)) ready.add(target); else ready.delete(target) }
  if (ready.size > 0 && !frame) frame = requestAnimationFrame(next)
  // scrollMargin is for lists that scroll inside a sheet. Older browsers don't know it and draw a little later
}, { rootMargin: NEAR, scrollMargin: NEAR } as IntersectionObserverInit))

export const leave = (canvas: Element): void => {
  waiting.delete(canvas)
  ready.delete(canvas)
  watcher?.unobserve(canvas)
}
export const turn = (canvas: Element): Promise<void> => new Promise((begin) => { waiting.set(canvas, begin); watch().observe(canvas) })
