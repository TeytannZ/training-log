// What is drawn of the person: one plain stand, the same in every exercise, with a flat lid where a neck would start. Never a head, a neck, a face or fingers.
// The muscles are painted on it, see muscles.js. show: t trunk, a arms, l legs, m for the still picture without hands and feet.
import { G } from './bones.js'
import { HE, HO, IR, LN, ST } from './gear.js'
import { ad, cr, fr, len, nm, orth, qr, su } from './math.js'
import { ball, rod, taper } from './shapes.js'
import { loft } from './surface.js'

export const PF = {
  arm: [
    [0, 0.057],
    [0.12, 0.06],
    [0.3, 0.054],
    [0.55, 0.05],
    [0.8, 0.043],
    [1, 0.04],
  ],
  fore: [
    [0, 0.04],
    [0.22, 0.044],
    [0.5, 0.038],
    [0.8, 0.028],
    [1, 0.026],
  ],
  leg: [
    [0, 0.09],
    [0.2, 0.092],
    [0.45, 0.083],
    [0.7, 0.068],
    [0.9, 0.058],
    [1, 0.056],
  ],
  shin: [
    [0, 0.055],
    [0.25, 0.06],
    [0.5, 0.05],
    [0.75, 0.038],
    [1, 0.034],
  ],
}
export const lines = (P, k, show, heat = []) => {
  const { T, Q } = k,
    o = [],
    has = (x) => show.includes(x),
    B = LN,
    f = (b, v) => ad(T[b], qr(Q[b], v)),
    R = G.R,
    J = G.J,
    ht = heat.map((x) => [x.n || x, ((w) => [...(w == null || w === 1 ? HO : w > 0.3 ? HE : ST)])(x.k), x.k < 0.3 ? 1 : 0])
  if (has('t')) {
    const rg = (b, y, z, x, fr, bk) => ({ c: f(b, [0, y, z]), q: Q[b], x, f: fr, b: bk, v: J[b][1] + y })
    o.push(
      loft(
        [
          rg('pelvis', -0.126, 0, 0.002, 0.002, 0.002),
          rg('pelvis', -0.098, 0, 0.108, 0.062, 0.074),
          rg('pelvis', -0.03, 0, 0.162, 0.09, 0.108),
          rg('spA', 0.055, 0, 0.143, 0.088, 0.086),
          rg('spB', 0, 0.02, 0.126, 0.086, 0.078),
          rg('spB', 0.1, 0.026, 0.142, 0.098, 0.086),
          rg('chest', -0.015, 0.045, 0.164, 0.108, 0.094),
          rg('chest', 0.055, 0.045, 0.178, 0.106, 0.096),
          rg('chest', 0.108, 0.048, 0.172, 0.084, 0.084),
          rg('chest', 0.143, 0.05, 0.12, 0.06, 0.062),
          rg('chest', 0.156, 0.052, 0.04, 0.03, 0.03),
        ],
        B,
        't',
        40,
        1,
        ht,
      ),
    )
    o.push(rod(f('chest', [0, 0.148, 0.052]), f('chest', [0, 0.168, 0.052]), 0.046, IR))
  }
  const limb = (a, b, q0, q1, pf, m) => {
    const d = su(b, a),
      l = len(d),
      u = nm(d),
      r = PF[pf],
      r0 = r[0][1],
      r1 = r.at(-1)[1],
      at = (y, x, q) => ({ c: ad(a, u, y), q, x, f: x, b: x, v: y / l })
    o.push(
      loft(
        [
          at(-r0, 0.004, q0),
          at(-r0 * 0.72, r0 * 0.68, q0),
          ...r.map(([t, x]) => at(t * l, x, t < 0.4 ? q0 : q1)),
          at(l + r1 * 0.72, r1 * 0.68, q1),
          at(l + r1, 0.004, q1),
        ],
        B,
        pf,
        22,
        m ? 0 : 2,
        ht,
      ),
    )
  }
  // a frame for a limb: y down the limb, z to its front
  const frm = (a, b, z0) => {
    const u = nm(su(b, a)),
      z = orth(z0, u)
    return fr(cr(u, z), u)
  }
  for (const s of 'LR') {
    const m = s === 'R',
      U = T['ua' + s],
      E = T['E' + s],
      g = P['g' + s] || (P.gc ? ad(T.chest, qr(Q.chest, su(m ? [-P.gc[0], P.gc[1], P.gc[2]] : P.gc, J.chest))) : m ? [-P.g[0], P.g[1], P.g[2]] : P.g),
      H = T['ul' + s],
      K = T['K' + s],
      F = T['foot' + s],
      r = R[s],
      q1 = Q['ua1' + s],
      q2 = Q['ua2' + s],
      bend = qr(q2, orth(r.d2, r.d1)),
      lq = Q['ul2' + s],
      kq = Q['ll1' + s]
    if (has('a')) {
      const c = f('chest', [(m ? -1 : 1) * 0.115, 0.07, 0.05])
      o.push(taper(c, U, 0.07, 0.058, B), ball(U, 0.058, B))
      limb(U, E, frm(U, E, qr(q1, [0, 0, 1])), frm(U, E, bend), 'arm', m)
      limb(E, g, frm(E, g, bend), frm(E, g, bend), 'fore', m)
      o.push(ball(E, 0.047, IR))
      if (!has('m')) o.push(ball(g, 0.036, IR))
    }
    if (has('l')) {
      const a = frm(H, K, qr(lq, [0, 0, 1])),
        b = frm(K, F, qr(kq, [0, 0, 1]))
      limb(H, K, a, a, 'leg', m)
      limb(K, F, b, b, 'shin', m)
      o.push(ball(K, 0.066, IR))
      if (has('m')) continue
      const h = f('foot' + s, [0, -0.03, -0.04]),
        t = f('toe' + s, [0, 0.004, 0.045])
      o.push(taper(h, t, 0.037, 0.03, IR), ball(h, 0.037, IR), ball(t, 0.03, IR))
    }
  }
  return o
}
