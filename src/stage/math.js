// Vectors and rotations (quaternions as [x, y, z, w]), written for this project.
export const D = Math.PI / 180,
  ad = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  su = (a, b) => ad(a, b, -1),
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = (a) => Math.hypot(...a),
  nm = (a) => {
    const l = len(a) || 1
    return [a[0] / l, a[1] / l, a[2] / l]
  },
  mx = (a) => [-a[0], a[1], a[2]],
  lerp = (a, b, t) => a + (b - a) * t
export const orth = (a, n) => nm(ad(a, n, -dot(a, n)))
// quaternions [x,y,z,w]
export const qm = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ],
  qa = (ax, d) => {
    const s = Math.sin((d * D) / 2)
    return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos((d * D) / 2)]
  },
  qr = (q, v) => {
    const t = cr(q, v).map((x) => 2 * x)
    return ad(ad(v, t, q[3]), cr(q, t))
  }
export const qs = (a, b, t) => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1,
    q = a.map((x, i) => x + (s * b[i] - x) * t),
    l = Math.hypot(...q)
  return q.map((x) => x / l)
}
export const qf = (x, y, z) => {
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]],
    t = m[0] + m[4] + m[8]
  let q
  if (t > 0) {
    const s = 2 * Math.sqrt(t + 1)
    q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]
  } else if (m[0] > m[4] && m[0] > m[8]) {
    const s = 2 * Math.sqrt(1 + m[0] - m[4] - m[8])
    q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]
  } else if (m[4] > m[8]) {
    const s = 2 * Math.sqrt(1 + m[4] - m[0] - m[8])
    q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]
  } else {
    const s = 2 * Math.sqrt(1 + m[8] - m[0] - m[4])
    q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]
  }
  return q
}
export const inv = (q) => [-q[0], -q[1], -q[2], q[3]],
  fr = (d, n) => qf(d, n, cr(d, n)),
  qb = (a, b) => {
    const c = cr(a, b),
      w = 1 + dot(a, b)
    if (w < 1e-5) return qa(orth([0.3, 1, 0.2], a), 180)
    const l = Math.hypot(...c, w)
    return [c[0] / l, c[1] / l, c[2] / l, w / l]
  }
