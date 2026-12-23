// Working out positions from the joints, so straight means straight.
import { G, mixP, solve } from './bones.js'
import { D, ad, dot, len, nm, qr, su } from './math.js'

export const deg = (a, b, c) => Math.acos(Math.max(-1, Math.min(1, dot(nm(su(a, b)), nm(su(c, b)))))) / D,
  elbow = (P) => {
    const S = solve(P).T.uaL,
      d = len(su(P.g, S)),
      a = 0.2545,
      b = 0.345
    return d > a + b ? 180 : Math.acos((a * a + b * b - d * d) / (2 * a * b)) / D
  }
// move the hand along one axis until the elbow has this angle
export const reach = (P, i, lo, hi, th = 172) => {
  let g = [...P.g]
  for (let n = 0; n < 16; n++) {
    const m = (lo + hi) / 2
    g[i] = m
    elbow({ ...P, g }) < th ? (lo = m) : (hi = m)
  }
  return { ...P, g }
}
// upper arm in this direction, forearm in that one. Used when the elbow must not move
export const L1 = 0.2545,
  L2 = 0.345,
  armTo = (P, e, d) => {
    let Q = { ...P, gp: e }
    for (let n = 0; n < 4; n++) {
      const S = solve(Q).T.uaL
      Q = { ...P, gp: e, g: ad(ad(S, nm(e), L1), nm(d), L2) }
    }
    return { ...Q, ax: [nm(e), nm(d), 0] }
  }
export const legTo = (P, e, d) => {
  const H = solve({ f: [0.15, 0.1, 0.4], ...P }).T.ulL,
    J = G.J,
    l = (a, b) => len(su(J[a], J[b]))
  return { ...P, kp: e, f: ad(ad(H, nm(e), l('ulL', 'llL')), nm(d), l('llL', 'footL')), ax: [nm(e), nm(d), 1] }
}
export const sl = (a, b, t) => {
    const w = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))),
      s = Math.sin(w)
    return s < 1e-3
      ? a
      : ad(
          a.map((x) => (x * Math.sin((1 - t) * w)) / s),
          b,
          Math.sin(t * w) / s,
        )
  },
  mix = (a, b, t) => {
    const P = mixP(a, b, t)
    delete P.ax
    if (a.ax && b.ax) {
      const e = sl(a.ax[0], b.ax[0], t),
        d = sl(a.ax[1], b.ax[1], t)
      return (a.ax[2] ? legTo : armTo)(P, e, d)
    }
    // an arm is never pulled longer than it is
    if (P.r && P.g && !P.gc && !P.gR) {
      const S = solve(P).T.uaL,
        d = su(P.g, S),
        l = len(d)
      if (l > 0.599) {
        if (len(su(a.g || P.g, b.g || P.g)) > 1e-6) P.g = ad(S, d, 0.599 / l)
        else P.r = ad(P.r, [0, d[1], d[2]], 1 - 0.599 / l)
      }
    }
    return P
  }
// how far a bar or a handle is from the front of the trunk. Below zero is inside it
export const FR = [
  ['pelvis', -0.03, 0, 0.09],
  ['spA', 0.055, 0, 0.088],
  ['spB', 0, 0.02, 0.086],
  ['spB', 0.1, 0.026, 0.098],
  ['chest', -0.015, 0.045, 0.108],
  ['chest', 0.055, 0.045, 0.106],
  ['chest', 0.108, 0.048, 0.084],
]
export const gap = (P, off = 0.014) => {
  const k = solve(P),
    g = [0, P.g[1], P.g[2]]
  let b = 9,
    o = 0
  for (let i = 0; i < FR.length - 1; i++)
    for (let u = 0; u <= 1; u += 0.1) {
      const pt = (j) => {
          const [n, y, z, f] = FR[j]
          return ad(k.T[n], qr(k.Q[n], [0, y, z + f]))
        },
        a = pt(i),
        c = pt(i + 1),
        p = ad(a, su(c, a), u),
        d = su(g, p),
        l = len(d)
      if (l < b) {
        b = l
        o = dot(d, qr(k.Q[FR[i][0]], [0, 0, 1])) < 0 ? -l : l
      }
    }
  return o - off
}
export const touch = (P, lo, hi, w = 0.006, off) => {
  let g = [...P.g]
  for (let n = 0; n < 16; n++) {
    const m = (lo + hi) / 2
    g[1] = m
    gap({ ...P, g }, off) > w ? (hi = m) : (lo = m)
  }
  return { ...P, g }
}
