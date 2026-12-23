// where the body is at time t (seconds): slow down, a short stop, then back
import { mix } from './reach.js'

export const pose = (m, t, w) => {
  if (m.fn) return [m.fn(t), 0]
  const W = w || {},
    A = { ...m.A, ...W.A },
    B = { ...m.B, ...W.B },
    fx = W.fx
  const ez = (x) => x * x * (3 - 2 * x)
  let k
  const go = fx === 'fast' || fx === 'bounce' ? 0.55 : fx === 'shake' ? 1.5 : m.up ? 1.9 : 1.2,
    bk = fx === 'fast' || fx === 'bounce' ? 0.45 : fx === 'shake' ? 2.4 : m.up ? 1.2 : 1.9,
    h1 = fx === 'bounce' ? 0 : 0.35,
    h2 = fx === 'bounce' ? 0 : 0.35,
    T = go + h1 + bk + h2
  const x = t % T
  k =
    x < go
      ? fx === 'bounce'
        ? (x / go) ** 2
        : ez(x / go)
      : x < go + h1
        ? 1
        : x < go + h1 + bk
          ? fx === 'bounce'
            ? 1 - Math.sqrt((x - go - h1) / bk)
            : 1 - ez((x - go - h1) / bk)
          : 0
  const P = mix(A, B, k)
  if (fx === 'shake') {
    const s = Math.sin(t * 38) * 0.007 + Math.sin(t * 23) * 0.006
    P.g = [P.g[0], P.g[1] + s, P.g[2] + s * 0.5]
    if (!P.gR) P.gR = [-P.g[0], P.g[1] - s * 2 + Math.sin(t * 3) * 0.02, P.g[2]]
  }
  return [P, k, T]
}
