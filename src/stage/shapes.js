// shapes for the equipment
import { ad, len, nm, qa, qb, qr, su } from './math.js'

export const boxM = () => {
  const p = [],
    n = []
  const q = (o, u, v, N) => {
    for (const [i, j] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.push(...ad(ad(o, u, i), v, j))
      n.push(...N)
    }
  }
  for (const [a, b2, c] of [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
  ])
    for (const s of [1, -1]) {
      const N = [0, 0, 0],
        u = [0, 0, 0],
        v = [0, 0, 0]
      N[a] = s
      u[b2] = 0.5 * s
      v[c] = 0.5
      q(
        N.map((x) => x * 0.5),
        u,
        v,
        N,
      )
    }
  return [p, n]
}
export const cylM = (k = 28) => {
  const p = [],
    n = []
  for (let i = 0; i < k; i++) {
    const a = (i / k) * 2 * Math.PI,
      b = ((i + 1) / k) * 2 * Math.PI,
      A = [Math.cos(a), 0, Math.sin(a)],
      C = [Math.cos(b), 0, Math.sin(b)]
    const u = (v) => [v[0], 0.5, v[2]],
      d = (v) => [v[0], -0.5, v[2]]
    p.push(...d(A), ...u(A), ...u(C), ...d(A), ...u(C), ...d(C))
    n.push(...A, ...A, ...C, ...A, ...C, ...C)
    p.push(0, 0.5, 0, ...u(C), ...u(A))
    n.push(0, 1, 0, 0, 1, 0, 0, 1, 0)
    p.push(0, -0.5, 0, ...d(A), ...d(C))
    n.push(0, -1, 0, 0, -1, 0, 0, -1, 0)
  }
  return [p, n]
}
export const balM = (k = 18) => {
  const p = [],
    n = [],
    at = (i, j) => {
      const a = (i / k) * Math.PI,
        b = (j / k) * 2 * Math.PI
      return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]
    }
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++)
      for (const v of [at(i, j), at(i, j + 1), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i + 1, j)]) {
        p.push(...v)
        n.push(...v)
      }
  return [p, n]
}
export const place = (q, t, s) => {
  const x = qr(q, [s[0], 0, 0]),
    y = qr(q, [0, s[1], 0]),
    z = qr(q, [0, 0, s[2]])
  return new Float32Array([...x, 0, ...y, 0, ...z, 0, ...t, 1])
}
export const box = (c, s, col, rx = 0, q) => ({ m: 'b', M: place(q || qa([1, 0, 0], rx), c, s), col }),
  rod = (a, b, r, col) => {
    const d = su(b, a)
    return { m: 'c', M: place(qb([0, 1, 0], nm(d)), ad(a, d, 0.5), [r, len(d), r]), col }
  }
export const ball = (c, r, col) => ({ m: 's', M: place([0, 0, 0, 1], c, [r, r, r]), col })
// a limb that gets thinner towards b, and an egg shape turned by q. Neither ever changes size
export const taper = (a, b, r0, r1, col) => ({ ...rod(a, b, r0, col), tp: r1 / r0 }),
  egg = (q, c, s, col, em = 0) => ({ m: 's', M: place(q, c, s), col, em })
