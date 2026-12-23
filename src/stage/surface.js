// One smooth surface through several rings {c centre, q rotation, x half width, f depth in front, b depth behind, v place on the muscle map}. n is the part. mir 2: the other side of the body.
import { lerp, qr, qs } from './math.js'
import { rise, uv } from './muscles.js'

export const SL = 5,
  CS = {},
  IX = {},
  side = (n) =>
    (CS[n] ||= Array.from({ length: n + 1 }, (_, j) => {
      const a = (j / n - 0.25) * 2 * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a),
        e = 0.88
      return [Math.sign(c) * Math.abs(c) ** e, Math.sign(s) * Math.abs(s) ** e, Math.atan2(c, s) / 2 / Math.PI]
    })),
  cm = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
export const loft = (R, col, part, K = 24, mir = 0, ht = []) => {
    const n = (R.length - 1) * SL + 1,
      cs = side(K),
      C = K + 1,
      p = new Float32Array(n * C * 3),
      N = new Float32Array(n * C * 3),
      r = new Float32Array(n * C * 3)
    let o = 0
    for (let i = 0; i < n; i++) {
      const k = Math.min(R.length - 2, Math.floor(i / SL)),
        t = i / SL - k,
        A = R[Math.max(0, k - 1)],
        B = R[k],
        Q = R[k + 1],
        E = R[Math.min(R.length - 1, k + 2)],
        m = (g, j) => (j == null ? Math.max(0.002, cm(A[g], B[g], Q[g], E[g], t)) : cm(A[g][j], B[g][j], Q[g][j], E[g][j], t)),
        q = qs(B.q, Q.q, t),
        X = qr(q, [1, 0, 0]),
        Z = qr(q, [0, 0, 1]),
        x = m('x'),
        f = m('f'),
        b = m('b'),
        c0 = m('c', 0),
        c1 = m('c', 1),
        c2 = m('c', 2),
        v = lerp(B.v, Q.v, t)
      for (let j = 0; j < C; j++) {
        const u = cs[j][0],
          w = cs[j][1],
          h0 = w > 0 ? f : b
        let a = j === 0 ? -0.5 : j === K ? 0.5 : cs[j][2]
        if (part === 't') a = Math.abs(a) * 2
        else if (mir === 2) a = -a
        const up = rise(part, a, v) * Math.min(1, x / 0.03),
          l = Math.hypot(u, w),
          du = u * x + (u / l) * up,
          dw = w * h0 + (w / l) * up,
          U = uv(part, a, v)
        p[o] = c0 + X[0] * du + Z[0] * dw
        p[o + 1] = c1 + X[1] * du + Z[1] * dw
        p[o + 2] = c2 + X[2] * du + Z[2] * dw
        r[o] = U[0] / 1024
        r[o + 1] = U[1] / 512
        o += 3
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < C; j++) {
        const a = (Math.min(n - 1, i + 1) * C + j) * 3,
          b = (Math.max(0, i - 1) * C + j) * 3,
          c = (i * C + (j + 1 > K ? 1 : j + 1)) * 3,
          d = (i * C + (j ? j - 1 : K - 1)) * 3,
          x1 = p[a] - p[b],
          y1 = p[a + 1] - p[b + 1],
          z1 = p[a + 2] - p[b + 2],
          x2 = p[c] - p[d],
          y2 = p[c + 1] - p[d + 1],
          z2 = p[c + 2] - p[d + 2]
        let x = y1 * z2 - z1 * y2,
          y = z1 * x2 - x1 * z2,
          z = x1 * y2 - y1 * x2
        const l = Math.hypot(x, y, z) || 1,
          q = (i * C + j) * 3
        N[q] = x / l
        N[q + 1] = y / l
        N[q + 2] = z / l
      }
    const m = Math.floor(n / 2) * C * 3,
      g = m + (K / 2) * 3
    if (N[m] * (p[m] - p[g]) + N[m + 1] * (p[m + 1] - p[g + 1]) + N[m + 2] * (p[m + 2] - p[g + 2]) < 0) for (let i = 0; i < N.length; i++) N[i] = -N[i]
    const key = n + 'x' + K
    if (!IX[key]) {
      const ix = []
      for (let i = 0; i < n - 1; i++)
        for (let j = 0; j < K; j++) {
          const a = i * C + j,
            b = a + 1,
            c = a + C,
            d = b + C
          ix.push(a, b, d, a, d, c)
        }
      IX[key] = new Uint16Array(ix)
    }
    return { m: 'd', p, N, r, key, part, ht, M: ID, col }
  },
  ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])
