// Exercises on the floor. They need nothing at all.
import { D, ad } from '../math.js'
import { armTo, elbow } from '../reach.js'
import { PA } from '../gear.js'
import { box } from '../shapes.js'
import { FLOOR } from './push.js'

export const M = {}
const mat = (z = 0, l = 1.9) => () => [box([0, 0.008, z], [0.72, 0.016, l], PA)]

// close push-up. The hands are nearer than the shoulders
{
  const { pl, up } = FLOOR,
    x = { gp: [0.35, 0.4, -1] },
    hand = [0.14, 0.035, 0.4]
  // the middle hangs, as at the start of the mistake
  const sagging = (A) => {
    let P = A
    for (let p = A.p - 10; p < A.p + 40 && elbow(P) >= 158; p++) P = { ...A, r: [0, A.r[1] - 0.15, A.r[2] + 0.04], p, sp: [-12, -11, 0] }
    return P
  }
  M.closePushUp = {
    A: up(hand, x),
    B: pl(1.6, hand, x),
    low: sagging(up(hand, x)),
    T: up([0.14, 0.475, 0.25], { ...x, bx: 1 }, 20, 70),
    TB: pl(27.5, [0.14, 0.475, 0.25], { ...x, bx: 1 }),
    up: 1,
    gear: (P) => [...mat()(), ...(P.bx ? [box([0, 0.4, 0.3], [1.0, 0.08, 0.3], PA), box([0, 0.2, 0.3], [0.8, 0.4, 0.05], PA)] : [])],
    cam: [58, 14, 3.6, [0, 0.3, -0.1]],
    cams: { side: [88, 5, 3.4, [0, 0.35, -0.1]], top: [20, 58, 3.4, [0, 0.2, -0.05]] },
    er: [{ k: 'sag', cam: 'side', W: { A: { r: [0, 0.33, 0], p: 58, sp: [-12, -10, 0] }, B: { r: [0, 0.16, 0.0], p: 76, sp: [-14, -10, 0] } } }],
  }
}

// pike push-up. The hips stay high, so the shoulders do the work
{
  const s = { ...FLOOR.s, g: [0.27, 0.035, 0.42], gp: [1, 0.2, -0.5], f: [0.1, 0.158, -0.5], fp: -66, tp: 52, kp: [0, 0, 1] },
    A = (() => {
      let lo = 110,
        hi = 145
      const P = (p) => ({ ...s, r: [0, 0.955, -0.21], p, sp: [0, 0, 0] })
      for (let n = 0; n < 16; n++) elbow(P((lo + hi) / 2)) > 168 ? (lo = (lo + hi) / 2) : (hi = (lo + hi) / 2)
      return P(hi)
    })(),
    B = { ...s, r: [0, 0.74, 0.0], p: 142, sp: [0, 0, 0] }
  M.pikePushUp = {
    A,
    B,
    less: { ...s, r: [0, 0.85, -0.11], p: 135, sp: [0, 0, 0] },
    up: 1,
    gear: mat(-0.05, 1.7),
    cam: [62, 12, 3.7, [0, 0.45, -0.05]],
    cams: { side: [88, 5, 3.6, [0, 0.45, -0.05]] },
    er: [{ k: 'hipsdrop', cam: 'side', W: { A: FLOOR.up(s.g), B: FLOOR.pl(1.2, s.g) } }],
  }
}

// plank on the forearms. K: knees on the floor, which is easier
{
  const s = { fp: -66, fy: 0, tp: 52, kp: [0, -1, 0.1], sp: [0, 0, 0], f: [0.1, 0.158, -0.86] },
    at = (th, x = {}) => armTo({ ...s, r: [0, 0.158 + 0.862 * Math.sin(th * D), -0.86 + 0.862 * Math.cos(th * D)], p: 90 - th, g: [0.17, 0.05, 0.8], ...x }, [0.02, -1, 0], [-0.1, 0, 1]),
    A = { ...at(9), ax: 0 }
  M.plank = {
    A,
    B: { ...A, sp: [-1, 0.5, 0.5] },
    low: { ...A, ax: 0, r: ad(A.r, [0, -0.1, 0]), p: A.p - 12, sp: [-9, -8, 0] },
    K: at(9, { r: [0, 0.21, 0], p: 72.5, f: [0.1, 0.36, -0.7], fp: -150, tp: 10 }),
    gear: mat(),
    cam: [62, 12, 3.4, [0, 0.2, 0]],
    cams: { side: [88, 5, 3.3, [0, 0.25, 0]] },
    er: [
      { k: 'sag', cam: 'side', W: { A: { r: ad(A.r, [0, -0.1, 0]), p: A.p - 12, sp: [-9, -8, 0], ax: 0 }, B: { r: ad(A.r, [0, -0.11, 0]), p: A.p - 12, sp: [-10, -9, 0], ax: 0 } } },
      { k: 'hipsup', cam: 'side', W: { A: { r: [0, 0.5, -0.12], p: 112, ax: 0 }, B: { r: [0, 0.52, -0.12], p: 113, ax: 0 } } },
    ],
  }
}

// on the back with bent knees: crunch and the two bridges
{
  const back = { r: [0, 0.115, 0], p: -90, sp: [0, 0, 0], f: [0.13, 0.075, 0.42], fy: 4, kp: [0.1, 1, 0.1] },
    long = 0.47,
    // the shoulders stay on the floor and the hips go up by this angle
    bridge = (th, z) => ({ ...back, r: [0, 0.115 + long * Math.sin(th * D), -long + long * Math.cos(th * D)], p: -90 - th, f: [0.13, 0.075, z], g: [0.36, 0.045, -0.02], gp: [1, 0, -0.2] }),
    make = (z, th, x) => {
      const A = { ...bridge(0, z), ...x },
        B = { ...bridge(th, z), ...x }
      return {
        A,
        B,
        gear: mat(0.12, 2.3),
        cam: [58, 12, 3.2, [0, 0.22, 0]],
        cams: { side: [88, 5, 3.0, [0, 0.25, 0]] },
        er: [{ k: 'toohigh', cam: 'side', W: { B: { ...B, r: [0, B.r[1] + 0.12, B.r[2] + 0.02], p: B.p + 8, sp: [-14, -14, -4] } } }],
      }
    }
  M.gluteBridge = make(0.4, 26, {})
  M.longBridge = make(0.76, 14, { fp: 28 })

  const A = { ...back, g: [0.17, 0.33, 0.08], gp: [1, 0.2, -0.3] },
    B = { ...back, sp: [6, 20, 18], g: [0.17, 0.46, 0.19], gp: [1, 0, -0.3], pro: 8 }
  M.crunch = {
    A,
    B,
    gear: mat(-0.1),
    cam: [58, 14, 3.2, [0, 0.22, 0]],
    cams: { side: [88, 5, 2.9, [0, 0.25, 0]] },
    er: [{ k: 'situp', cam: 'side', W: { B: { p: -52, sp: [10, 14, 10], r: [0, 0.125, 0], g: [0.17, 0.5, 0.36] }, fx: 'fast' } }],
  }
}

// face down, arms out to the sides like a T
{
  const s = { r: [0, 0.125, 0], p: 90, sp: [0, 0, 0], f: [0.1, 0.06, -0.86], fy: 0, fp: -160, tp: 0, kp: [0, -1, 0.1] },
    arms = (k, x) => armTo({ ...s, ...x, g: [0.7, 0.1, 0.47] }, [1, k, 0.02], [1, k + 0.02, 0.02]),
    A = arms(-0.08, {}),
    B = arms(0.34, { pro: -16, sp: [-1, -2, -2] })
  M.proneRaise = {
    A,
    B,
    gear: mat(-0.15, 2),
    cam: [36, 30, 3.5, [0, 0.12, 0.1]],
    cams: { front: [14, 14, 3.2, [0, 0.16, 0.2]], top: [0, 66, 3.4, [0, 0.1, 0.05]] },
    er: [{ k: 'chestlift', cam: 'front', W: { B: arms(0.05, { sp: [-12, -16, -12] }) } }],
  }
}
