import { DK, HO, IR, ME, PA, PL, YE, opt } from '../gear.js'
import { ad, qa, qr } from '../math.js'
import { armTo } from '../reach.js'
import { ball, box, rod } from '../shapes.js'

export const M = {}

// walking warm-up
{
  // the treadmill alone, with its belt running
  M.treadmill = {
    show: '',
    ...((q) => ({ A: q, B: q }))({
      r: [0, 0.928, 0],
      p: 0,
      sp: [0, 0, 0],

      f: [0.13, 0.075, 0],
      kp: [0.15, 0, 1],

      gp: [0.35, 0, -1],
      g: [0.36, 0.84, 0.04],
    }),
    up: 1,
    heat: [],
    gear: () => {
      const p = ((opt.t || 0) * 0.9) % 0.24
      return [
        box([0, 0.06, 0], [0.6, 0.12, 1.62], DK),
        ...[-1, 1].map((d) => box([d * 0.36, 0.09, 0], [0.1, 0.16, 1.72], IR)),
        ...Array.from({ length: 6 }, (_, i) => {
          const z = 0.7 - p - i * 0.24
          return Math.abs(z) < 0.77 ? box([0, 0.122, z], [0.52, 0.006, 0.05], PL) : null
        }).filter(Boolean),
        box([0, 0.1, 0.98], [0.82, 0.2, 0.36], PA),
        ...[-1, 1].flatMap((d) => [
          rod([d * 0.38, 0.1, 0.92], [d * 0.38, 1.16, 1.06], 0.03, IR),
          rod([d * 0.38, 0.98, 1.04], [d * 0.38, 0.94, 0.42], 0.024, ME),
          rod([d * 0.38, 0.94, 0.42], [d * 0.38, 0.12, 0.4], 0.02, IR),
        ]),
        box([0, 1.2, 1.05], [0.82, 0.26, 0.06], DK, -25),
        box([0, 1.215, 1.015], [0.42, 0.13, 0.02], YE, -25),
      ]
    },
    cam: [146, 20, 4.1, [0, 0.6, 0.12]],
    cams: {},
  }
}

// equipment alone, for the intro and quiet screens
{
  const s = { r: [0, 0.928, 0], p: 0, sp: [0, 0, 0], f: [0.13, 0.075, 0], kp: [0.15, 0, 1], gp: [0.35, 0, -1], g: [0.36, 0.84, 0.04] }
  const load = (y, z, n) => {
    const w = 1.02,
      L = [
        [0.1, 0.03],
        [0.225, 0.055],
        [0.225, 0.055],
        [0.19, 0.045],
      ],
      o = [rod([-w, y, z], [w, y, z], 0.014, ME)]
    for (const d of [-1, 1]) {
      let x = 0.62
      o.push(rod([d * (x - 0.03), y, z], [d * x, y, z], 0.03, ME), rod([d * x, y, z], [d * w, y, z], 0.022, ME))
      L.forEach(([r, t], i) => {
        const u = Math.max(0, Math.min(1, n - i))
        if (!u) return
        const e = (1 - u) ** 2 * 1.3
        o.push(rod([d * (x + e), y, z], [d * (x + e + t), y, z], r, [YE, PL, DK, PL][i]), rod([d * (x + e + t), y, z], [d * (x + e + t + 0.004), y, z], r * 0.32, ME))
        x += t + 0.006
      })
    }
    return o
  }
  const rack = () =>
    [-1, 1]
      .flatMap((d) => [
        rod([d * 0.48, 0.02, -0.05], [d * 0.48, 1.55, -0.05], 0.03, IR),
        box([d * 0.48, 0.025, 0], [0.09, 0.05, 0.9], IR),
        box([d * 0.48, 1.02, 0.05], [0.05, 0.05, 0.16], YE),
      ])
      .concat(rod([-0.48, 1.5, -0.05], [0.48, 1.5, -0.05], 0.024, IR))
  opt.n = 3
  opt.y = 0
  opt.path = 0
  M.barbell = {
    A: s,
    B: s,
    show: '',
    up: 1,
    heat: [],
    gear: () => [
      ...rack(),
      ...load(1.07 + opt.y, 0.06, opt.n),
      ...(opt.path ? [{ ...rod([0.0, 1.07, 0.06], [0.0, 1.07 - 0.62 * opt.path, 0.06], 0.012, HO), em: 0.9 }, ball([0, 1.07 + opt.y, 0.06], 0.035, HO)] : []),
    ],
    cam: [28, 10, 4.3, [0, 0.92, 0]],
    cams: {},
  }
  M.whole = {
    A: { ...armTo({ ...s, g: [0.42, 0.86, 0.03] }, [0.42, -1, 0.0], [0.25, -1, 0.12]), f: [0.17, 0.075, 0] },
    show: 'atlm',
    heat: [],
    gear: () => [],
    cam: [0, 3, 3.4, [0, 0.8, 0]],
    cams: {},
  }
  M.dumbbell = {
    A: s,
    B: s,
    show: '',
    up: 1,
    heat: [],
    gear: () => {
      const t = opt.t || 0,
        c = [0, 0.62 + 0.03 * Math.sin(t * 1.6), 0],
        q = qa([0, 0, 1], 22),
        v = (x) => ad(c, qr(q, [x, 0, 0]))
      return [
        rod(v(-0.16), v(0.16), 0.026, ME),
        ...[-1, 1].flatMap((d) => [rod(v(d * 0.13), v(d * 0.21), 0.13, PL), rod(v(d * 0.21), v(d * 0.27), 0.1, DK), rod(v(d * 0.27), v(d * 0.29), 0.035, ME)]),
      ]
    },
    cam: [24, 12, 1.75, [0, 0.62, 0]],
    cams: {},
  }
}
