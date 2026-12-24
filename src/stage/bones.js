// A pose in, one place and one rotation for every joint out. Arms and legs keep their length.
// what each limb looks like at rest
import { JOINTS } from './joints.js'
import { ad, cr, dot, fr, inv, len, lerp, mx, nm, orth, qa, qb, qm, qr, qs, su } from './math.js'

const R = {}
for (const s of 'LR') {
  const S = JOINTS['ua' + s],
    E = JOINTS['la' + s],
    W = JOINTS['hand' + s],
    H = JOINTS['ul' + s],
    K = JOINTS['ll' + s],
    A = JOINTS['foot' + s],
    a = {}
  a.l1 = len(su(E, S))
  a.l2 = len(su(W, E))
  a.d1 = nm(su(E, S))
  a.d2 = nm(su(W, E))
  a.n = nm(cr(a.d1, a.d2))
  a.h = nm(su(JOINTS['f1' + s], W))
  a.k = orth(su(JOINTS['k2' + s], JOINTS['k5' + s]), a.h)
  a.p = cr(a.h, a.k)
  if (dot(a.p, su(JOINTS['ft' + s], JOINTS['f1' + s])) < 0) a.p = a.p.map((x) => -x)
  a.ps = dot(a.p, cr(a.h, a.k))
  a.L1 = len(su(K, H))
  a.L2 = len(su(A, K))
  a.e1 = nm(su(K, H))
  a.e2 = nm(su(A, K))
  R[s] = a
}

export const G = { R, J: JOINTS }

export const ik = (S, W, pole, l1, l2) => {
  let d = su(W, S),
    L = len(d)
  const M = (l1 + l2) * 0.998
  if (L > M) {
    W = ad(S, nm(d), M)
    L = M
    d = su(W, S)
  }
  L = Math.max(L, Math.abs(l1 - l2) * 1.02)
  const u = nm(d),
    p = orth(pole, u),
    c = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L),
    x = Math.acos(Math.max(-1, Math.min(1, c)))
  return { E: ad(ad(S, u, l1 * Math.cos(x)), p, l1 * Math.sin(x)), W, n: nm(cr(p, u)) }
}
// pose -> one rotation and one place for every bone
export const solve = (P) => {
  const { J, R } = G,
    Q = {},
    T = {},
    X = [1, 0, 0]
  Q.pelvis = qm(qa([0, 1, 0], P.yaw || 0), qa(X, P.p || 0))
  T.pelvis = P.r
  const ch = (k, pk, q) => {
    T[k] = ad(T[pk], qr(Q[pk], su(J[k], J[pk])))
    Q[k] = q ? qm(Q[pk], q) : Q[pk]
  }
  const s = P.sp || [0, 0, 0]
  ch('spA', 'pelvis', qa(X, s[0]))
  ch('spB', 'spA', qa(X, s[1]))
  ch('chest', 'spB', qa(X, s[2]))
  for (const s of 'LR') {
    const m = s === 'R',
      a = R[s],
      g = (k) => P[k + s] || (m && P[k] ? mx(P[k]) : P[k])
    // arm
    // the forearm always has the same length, from the elbow to the middle of the grip, so an arm that looks straight is straight
    let cl = qa([0, 0, 1], 0),
      r,
      S
    const gc = P.gc && (m ? mx(P.gc) : P.gc),
      aim = gc ? ad(T.chest, qr(Q.chest, su(gc, J.chest))) : g('g'),
      pole = g('gp')
    for (let it = 0; it < 3; it++) {
      ch('clav' + s, 'chest', cl)
      S = T['ua' + s] = ad(T['clav' + s], qr(Q['clav' + s], su(J['ua' + s], J['clav' + s])))
      r = ik(S, aim, pole, a.l1, 0.345)
      if (it === 2) break
      const u = qr(inv(Q.chest), nm(su(r.E, S))),
        up = Math.max(-0.25, u[1]),
        fw = u[2]
      cl = qm(qa([0, 1, 0], (m ? 1 : -1) * (Math.max(0, fw) * 14 + (P.pro || 0))), qa([0, 0, m ? -1 : 1], Math.max(0, up + 0.35) * 22 + (P.shr || 0)))
    }
    const d1 = nm(su(r.E, S)),
      full = qm(fr(d1, r.n), inv(fr(a.d1, a.n))),
      sw = qm(qb(qr(Q['clav' + s], a.d1), d1), Q['clav' + s])
    Q['ua1' + s] = qs(sw, full, 0.5)
    Q['ua2' + s] = full
    T['E' + s] = r.E
    T['hand' + s] = r.W
    // leg
    ch('ul' + s, 'pelvis')
    const H = T['ul' + s],
      l = ik(H, g('f'), g('kp') || [m ? -0.2 : 0.2, 0, 1], a.L1, a.L2),
      e1 = nm(su(l.E, H)),
      e2 = nm(su(l.W, l.E)),
      n1 = orth(X, a.e1),
      n2 = orth(X, a.e2),
      lf = qm(fr(e1, l.n), inv(fr(a.e1, n1))),
      ls = qm(qb(qr(Q.pelvis, a.e1), e1), Q.pelvis)
    Q['ul1' + s] = qs(ls, lf, 0.5)
    Q['ul2' + s] = lf
    T['ul1' + s] = T['ul2' + s] = H
    const kq = qm(fr(e2, l.n), inv(fr(a.e2, n2)))
    Q['ll1' + s] = Q['ll2' + s] = kq
    T['ll1' + s] = T['ll2' + s] = l.E
    T['foot' + s] = l.W
    Q['foot' + s] = qm(qa([0, 1, 0], (m ? -1 : 1) * (P.fy == null ? 8 : P.fy)), qa(X, -((m ? P.fpR : null) ?? P.fp ?? 0)))
    if (P.fl) Q['foot' + s] = qm(Q['foot' + s], qa([0, 0, 1], (m ? -1 : 1) * P.fl))
    ch('toe' + s, 'foot' + s, qa(X, (m ? P.tpR : null) ?? P.tp ?? 0))
    T['E' + s] = r.E
    T['K' + s] = l.E
  }
  return { Q, T }
}

export const mixP = (a, b, t) => {
  const o = {}
  for (const k in { ...a, ...b }) {
    const x = a[k] ?? b[k],
      y = b[k] ?? a[k]
    o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'number' ? lerp(x, y, t) : x
  }
  return o
}
