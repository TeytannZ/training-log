// Equipment that several exercises share, and the colours.
import { ad, qa, qr } from './math.js'
import { box, rod } from './shapes.js'

export const ME = [0.55, 0.59, 0.66],
  DK = [0.16, 0.2, 0.3],
  PA = [0.2, 0.26, 0.42],
  PL = [0.13, 0.3, 0.86],
  YE = [0.98, 0.74, 0.12],
  IR = [0.36, 0.4, 0.48]
export const LN = [1, 1, 1],
  HO = [1, 0.3, 0.1],
  HE = [1, 0.7, 0.45],
  ST = [0.93, 0.8, 0.55]
// colours come from the look: metal, dark, pad, plate, moving part, frame, body, helping muscle, main muscle, steadying muscle
export const theme = (t) => [ME, DK, PA, PL, YE, IR, LN, HE, HO, ST].forEach((a, i) => t[i].forEach((v, j) => (a[j] = v)))
// side: seen from the side, so plates get small and the near post goes away
// t: seconds. n, y, path: how many plates the bar on the rack has, how far it moved, and how much of its line is drawn
export const opt = { side: 0, big: 1, t: 0, n: 3, y: 0, path: 0 }
export const bar = (y, z, w = 1.02, r0 = 0.215, c = PL) => {
  const r = r0 * (opt.side ? 0.42 : 1) * opt.big
  return [
    rod([-w, y, z], [w, y, z], 0.014, ME),
    ...[-1, 1].flatMap((s) => [
      rod([s * (w - 0.3), y, z], [s * (w - 0.25), y, z], r, c),
      rod([s * (w - 0.245), y, z], [s * (w - 0.205), y, z], r * 0.72, DK),
      rod([s * (w - 0.33), y, z], [s * (w - 0.3), y, z], 0.028, ME),
    ]),
  ]
}
export const db = (g, ax = [1, 0, 0], c = PL) => {
  const e = (k) => ad(g, ax, k)
  return [rod(e(-0.11), e(0.11), 0.015, ME), rod(e(-0.15), e(-0.07), 0.055, c), rod(e(0.07), e(0.15), 0.055, c)]
}
export const two = (P, f) => [P.g, [-P.g[0], P.g[1], P.g[2]]].flatMap(f)
export const benchG = (a = 0) => {
  const q = qa([1, 0, 0], a),
    pv = [0, 0.41, 0.02],
    up = (x) => ad(pv, qr(q, [0, -0.005, -x]))
  return [
    box(up(0.42), [0.29, 0.075, 0.84], PA, 0, q),
    box([0, 0.405, 0.22], [0.29, 0.075, 0.34], PA),
    rod([0, 0.37, 0.28], [0, 0.02, 0.34], 0.03, IR),
    rod([0, 0.37, -0.35], [0, 0.02, -0.5], 0.03, IR),
    box([0, 0.025, 0.34], [0.5, 0.05, 0.07], IR),
    box([0, 0.025, -0.5], [0.5, 0.05, 0.07], IR),
    ...(a ? [rod(up(0.55), [0, 0.05, -0.35], 0.022, IR)] : []),
  ]
}

export const lie = { r: [0, 0.555, 0.02], p: -90, sp: [0, -7, -5], f: [0.24, 0.075, 0.44], kp: [0.35, 1, 0.25], fy: 16 }
export const seat = (y, b = -0.17, t = 0.62, a = -8) => [
  box([0, y - 0.155, 0.06], [0.38, 0.07, 0.34], PA),
  box([0, y + 0.27, b - 0.035], [0.32, t, 0.07], PA, a),
  rod([0, y - 0.2, 0.1], [0, 0.03, 0.1], 0.04, IR),
  box([0, 0.025, 0.1], [0.55, 0.05, 0.7], IR),
]

export const rackB = (y, z) =>
  (opt.side ? [-1] : [-1, 1]).flatMap((s) => [
    rod([s * 0.56, 0.02, z - 0.04], [s * 0.56, y + 0.14, z - 0.04], 0.028, IR),
    box([s * 0.56, 0.025, z + 0.1], [0.08, 0.05, 0.62], IR),
    box([s * 0.56, y - 0.03, z + 0.01], [0.05, 0.03, 0.11], YE),
  ])

/** The dark tower that holds the weights of a machine */
export const tower = (h, z) => box([0, h / 2, z], [0.34, h, 0.12], DK)
