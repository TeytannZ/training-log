import { DK, IR, PA, YE, bar, benchG, db, lie, rackB, seat, tower, two } from '../gear.js'
import { D, ad } from '../math.js'
import { elbow, reach, touch } from '../reach.js'
import { box, rod } from '../shapes.js'

export const M = {}
/** A straight body turning around the toes, for the other push-ups */
export const FLOOR = {}

// bench press. R: the bar still on its hooks
{
  const s = { ...lie, pro: -8 },
    A = reach({ ...s, g: [0.285, 1, -0.455], gp: [0.9, -1, 0.55] }, 1, 0.7, 1.3, 170),
    B = touch({ ...s, g: [0.285, 0.7, -0.335], gp: [0.95, -1, 1.0] }, 0.5, 0.9),
    RK = { ...s, g: [0.285, 0.985, -0.665], gp: [0.9, -0.6, 0.5] }
  M.benchPress = {
    A,
    B,
    R: RK,
    R0: { ...RK, pro: 18 },
    up: 1,
    gear: (P) => [...benchG(), ...bar(P.g[1], P.g[2]), ...rackB(0.985, -0.665)],
    cam: [48, 30, 3.75, [0, 0.55, -0.05]],
    cams: { top: [0, 80, 3.1, [0, 0.7, -0.28]], side: [88, 6, 3.5, [0, 0.6, -0.22]], back: [140, 34, 3.4, [0, 0.62, -0.3]] },
    er: [
      { k: 'elbow', cam: 'top', W: { A: { gp: [1, -0.55, -0.1] }, B: { gp: [1, -0.35, 0.1], g: [0.36, 0.745, -0.42] } }, ang: 1 },
      { k: 'bounce', cam: 'side', W: { fx: 'bounce' } },
      {
        k: 'heavy',
        cam: 'side',
        W: { A: { r: [0, 0.585, 0.02], p: -86, sp: [0, -10, -6] }, B: { g: [0.285, 0.88, -0.37], r: [0, 0.655, 0.02], p: -76, sp: [0, -16, -12] }, fx: 'shake' },
      },
    ],
  }
}

// incline bench press
{
  const tilt = (a, w) => {
    const c = 0.47,
      S = [0, 0.555 + c * Math.sin(a * D), 0.02 - c * Math.cos(a * D)],
      b = { ...lie, p: -90 + a, pro: -8 }
    return w === 0
      ? reach({ ...b, g: [0.285, 1, S[2] + 0.03], gp: [0.9, -1, 0.5] }, 1, S[1] + 0.1, S[1] + 0.75, 170)
      : w === 1
        ? touch({ ...b, g: [0.285, S[1] + 0.165, S[2] + 0.09 + (0.05 * a) / 30], gp: [0.95, -1, 0.7] }, S[1] - 0.1, S[1] + 0.4)
        : { ...b, g: [0.285, S[1] + 0.42, S[2] - 0.2], gp: [0.9, -0.6, 0.5] }
  }
  M.inclineBench = {
    A: tilt(30, 0),
    B: tilt(30, 1),
    R: tilt(30, 2),
    flat: tilt(1, 0),
    up: 1,
    ang: 30,
    tilt,
    gear: (P) => [...benchG(90 + P.p), ...(P.bare ? [] : [...bar(P.g[1], P.g[2]), ...rackB(1.21, -0.587)])],
    cam: [56, 22, 3.7, [0, 0.74, -0.02]],
    cams: { side: [88, 5, 3.5, [0, 0.74, -0.1]], top: [0, 60, 3.2, [0, 0.8, -0.2]] },
    er: [{ k: 'steep', cam: 'side', W: { A: tilt(60, 0), B: tilt(60, 1), heat: ['frontDelt'] }, ang: 2 }],
  }
}

// chest machine. The seat follows the hips, so it can be too low
{
  const s = { r: [0, 0.56, 0], p: -8, sp: [0, -3, -2], f: [0.19, 0.075, 0.42], kp: [0.2, 1, 0.4] },
    A = { ...s, g: [0.34, 0.95, 0.2], gp: [1, -0.55, -0.35], pro: -8 },
    B = reach({ ...s, g: [0.27, 0.95, 0.5], gp: [1, -0.7, 0] }, 2, 0.3, 0.75, 170)
  const arm = (P) =>
    two(P, (g) => {
      const o = Math.sign(g[0])
      return [
        rod(ad(g, [-0.07, 0, 0]), ad(g, [0.07, 0, 0]), 0.019, DK),
        rod(ad(g, [o * 0.07, 0, 0]), [o * 0.5, g[1] - 0.03, g[2] - 0.04], 0.02, YE),
        rod([o * 0.5, g[1] - 0.03, g[2] - 0.04], [o * 0.5, 0.16, 0.02], 0.024, YE),
      ]
    })
  M.chestMachine = {
    pad: -8,
    A,
    B,
    low: { ...A, r: [0, 0.42, 0] },
    off: { ...A, p: 14, r: [0, 0.56, 0.05], gp: [1, -0.4, -0.4] },
    gear: (P) => [...seat(P.seat || P.r[1]), rod([-0.52, 0.16, 0.02], [0.52, 0.16, 0.02], 0.03, IR), tower(1.5, -0.42), ...arm(P)],
    cam: [48, 12, 3.6, [0, 0.74, 0.12]],
    cams: { top: [0, 66, 3.0, [0, 0.95, 0.1]], side: [88, 4, 3.4, [0, 0.74, 0.12]] },
    er: [
      {
        k: 'shrug',
        cam: [25, 8, 2.7, [0, 1.05, 0.1]],
        W: { A: { shr: 20, g: [0.34, 1.1, 0.21], gp: [1, 0.1, -0.3] }, B: { shr: 22, g: [0.27, 1.1, 0.56], gp: [1, 0.1, 0] } },
      },
      { k: 'half', cam: 'side', W: { A: { g: [0.3, 0.95, 0.4] }, fx: 'fast' } },
      {
        k: 'lift',
        cam: 'side',
        W: { A: { sp: [-6, -10, -6], r: [0, 0.56, 0.1], p: -14, seat: 0.56 }, B: { sp: [-9, -14, -8], r: [0, 0.57, 0.15], p: -14, seat: 0.56 }, fx: 'shake' },
      },
    ],
  }
}

// incline dumbbell bench: the same bench, one dumbbell in each hand
{
  const from = M.inclineBench,
    tilt = (a, w) => {
      const P = from.tilt(a, w)
      return w
        ? { ...P, g: [0.36, P.r[1] + 0.47 * Math.sin(a * D) + 0.12, P.r[2] - 0.47 * Math.cos(a * D) + 0.1], gp: [0.95, -1, 0.8] }
        : reach({ ...P, g: [0.24, 1, P.g[2]] }, 1, P.g[1] - 0.2, P.g[1] + 0.2, 170)
    }
  M.inclineDumbbell = {
    A: tilt(30, 0),
    B: tilt(30, 1),
    flat: tilt(1, 0),
    up: 1,
    ang: 30,
    tilt,
    gear: (P) => [...benchG(90 + P.p), ...(P.bare ? [] : two(P, (g) => db(g)))],
    cam: from.cam,
    cams: from.cams,
    er: [{ k: 'steep', cam: 'side', W: { A: tilt(60, 0), B: tilt(60, 1), heat: ['frontDelt'] }, ang: 2 }],
  }
}

// dumbbell bench. S: sitting with the dumbbells on the thighs
{
  const s = { ...lie, pro: -8 },
    A = reach({ ...s, g: [0.24, 1, -0.45], gp: [0.9, -1, 0.5] }, 1, 0.7, 1.3, 170),
    B = { ...s, g: [0.37, 0.655, -0.36], gp: [0.95, -1, 1.1] },
    S = { ...s, r: [0, 0.555, 0.1], p: -4, sp: [0, -1, -1], g: [0.17, 0.72, 0.36], gp: [1, -0.6, -0.6], pro: 0 }
  M.dumbbellBench = {
    A,
    B,
    S,
    up: 1,
    gear: (P) => [...benchG(), ...two(P, (g) => db(g))],
    cam: [48, 30, 3.75, [0, 0.55, -0.05]],
    cams: { top: [0, 80, 3.1, [0, 0.7, -0.28]], side: [88, 8, 3.6, [0, 0.64, 0.05]] },
    er: [{ k: 'elbow', cam: 'top', W: { A: { gp: [1, -0.55, -0.1] }, B: { gp: [1, -0.35, 0.1], g: [0.42, 0.76, -0.43] } }, ang: 1 }],
  }
}

// push-up. T: hands on a bench, which is easier
{
  const s = { fp: -66, fy: 0, tp: 52, c: 0, gh: [0, 0, 1.2], kp: [0, -1, 0.1] },
    T = (y, p, g, x = {}) => ({ ...s, r: [0, y, 0], p, f: [0.1, 0.158, -0.86], g, gp: [0.9, 0.55, -1], ...x })
  // a straight body turning around the toes. th is its angle to the floor
  const pl = (th, g, x) => T(0.158 + 0.862 * Math.sin(th * D), 90 - th, g, { ...x, r: [0, 0.158 + 0.862 * Math.sin(th * D), -0.86 + 0.862 * Math.cos(th * D)] }),
    up = (g, x, lo = 5, hi = 50) => {
      for (let n = 0; n < 16; n++) {
        const m = (lo + hi) / 2
        elbow(pl(m, g, x)) < 170 ? (lo = m) : (hi = m)
      }
      return pl(lo, g, x)
    }
  Object.assign(FLOOR, { s, pl, up })
  const A = up([0.29, 0.035, 0.42]),
    B = pl(1.2, [0.29, 0.035, 0.42])
  M.pushUp = {
    A,
    B,
    low: (() => {
      let P
      for (let p = A.p - 10; p < A.p + 40; p++) {
        P = { ...A, r: [0, A.r[1] - 0.15, A.r[2] + 0.04], p, sp: [-12, -11, 0] }
        if (elbow(P) < 158) break
      }
      return P
    })(),
    T: up([0.29, 0.475, 0.26], { bx: 1 }, 20, 70),
    TB: pl(27, [0.29, 0.475, 0.26], { bx: 1 }),
    up: 1,
    gear: (P) =>
      P.bx ? [box([0, 0.4, 0.3], [1.0, 0.08, 0.3], PA), rod([-0.38, 0.38, 0.3], [-0.38, 0.02, 0.3], 0.03, IR), rod([0.38, 0.38, 0.3], [0.38, 0.02, 0.3], 0.03, IR)] : [],
    cam: [58, 14, 3.6, [0, 0.3, -0.1]],
    cams: { side: [88, 5, 3.4, [0, 0.35, -0.1]], top: [20, 58, 3.4, [0, 0.2, -0.05]] },
    er: [{ k: 'sag', cam: 'side', W: { A: { r: [0, 0.33, 0], p: 58, sp: [-12, -10, 0] }, B: { r: [0, 0.155, 0.0], p: 76, sp: [-14, -10, 0] } } }],
  }
}
