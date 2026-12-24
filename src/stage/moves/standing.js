// More for the legs: without equipment, with dumbbells, and two machines.
import { G } from '../bones.js'
import { DK, IR, ME, PA, YE, db, seat, two } from '../gear.js'
import { D, ad } from '../math.js'
import { legTo, reach } from '../reach.js'
import { box, rod } from '../shapes.js'

export const M = {}

// squat without weight. C: sitting on a chair, which is easier
{
  const s = { f: [0.19, 0.075, 0], fy: 20, kp: [0.42, 0, 1], gp: [0.6, -1, 0] },
    A = reach({ ...s, r: [0, 0.93, -0.01], p: 3, sp: [0, -1, -1], g: [0.13, 1.33, 0.5] }, 2, 0.35, 0.75, 165),
    B = reach({ ...s, r: [0, 0.46, -0.2], p: 32, sp: [2, -2, -3], g: [0.13, 0.9, 0.5] }, 2, 0.3, 0.8, 165)
  M.bodySquat = {
    A,
    B,
    H: { ...A, ch: 1 },
    C: { ...reach({ ...s, r: [0, 0.57, -0.27], p: 24, sp: [1, -1, -2], g: [0.13, 0.98, 0.4] }, 2, 0.2, 0.75, 165), ch: 1 },
    up: 1,
    gear: (P) => (P.ch ? [box([0, 0.435, -0.36], [0.44, 0.05, 0.4], PA), ...[-1, 1].flatMap((k) => [-0.52, -0.2].map((z) => rod([k * 0.19, 0.42, z], [k * 0.19, 0.01, z], 0.018, IR)))] : []),
    cam: [40, 10, 4.0, [0, 0.76, 0]],
    cams: { front: [8, 8, 4.0, [0, 0.76, 0]], side: [88, 4, 4.0, [0, 0.8, 0]] },
    er: [
      { k: 'heels', cam: 'side', W: { B: { fp: -24, f: [0.19, 0.118, -0.03], r: [0, 0.53, -0.1] } } },
      { k: 'knees', cam: 'front', W: { B: { kp: [-0.12, 0, 1] } } },
    ],
  }
}

// split squat. S: the other foot in front
{
  const s = { f: [0.12, 0.075, 0.34], fR: [-0.12, 0.155, -0.5], fy: 3, fpR: -62, tpR: 48, kp: [0.12, 0, 1], sp: [0, -1, -1], g: [0.3, 0.8, 0.0], gp: [0.5, 0, -1] },
    A = reach({ ...s, r: [0, 0.84, -0.06], p: 3, g: [0.27, 0.8, -0.02] }, 1, 1.0, 0.5, 172),
    B = reach({ ...s, r: [0, 0.5, -0.07], p: 6, g: [0.27, 0.5, 0.0] }, 1, 0.7, 0.2, 172)
  M.splitSquat = {
    A,
    B,
    S: { ...A, f: [0.12, 0.155, -0.5], fR: [-0.12, 0.075, 0.34], fp: -62, tp: 48, fpR: 0, tpR: 0 },
    up: 1,
    gear: () => [],
    cam: [58, 10, 4.0, [0, 0.72, -0.05]],
    cams: { front: [12, 8, 4.0, [0, 0.72, 0]], side: [88, 4, 3.8, [0, 0.72, -0.05]] },
    er: [{ k: 'knees', cam: 'front', W: { B: { kp: [-0.2, 0, 1] } } }],
  }
}

// Calf raises. The front of the foot stays on a step and only the ankle turns
{
  const J = G.J,
    dy = J.footL[1] - J.toeL[1],
    dz = J.toeL[2] - J.footL[2],
    high = 0.14,
    // heels up by this many degrees
    on = (deg) => {
      const c = Math.cos(deg * D),
        i = Math.sin(deg * D),
        y = high + 0.034 + dy * c + dz * i,
        z = 0.1 - dz * c + dy * i
      return { f: [0.13, y, z], fy: 0, fp: -deg, tp: deg, r: [0, 0.858 + y, z + 0.004], p: 1, sp: [0, -1, -1], kp: [0.1, 0, 1] }
    },
    step = box([0, high / 2, 0.24], [0.8, high, 0.34], PA),
    hold = { g: [0.27, 1.16, 0.4], gp: [0.7, -1, 0] },
    free = (P) => ({ ...P, ...hold })
  M.calfRaise = {
    A: free(on(-16)),
    B: free(on(34)),
    bent: { ...free(on(0)), r: [0, 0.94, 0.02] },
    F: free(on(0)),
    gear: () => [step, rod([-0.5, 1.16, 0.4], [0.5, 1.16, 0.4], 0.02, ME), ...[-1, 1].map((k) => rod([k * 0.5, 0, 0.4], [k * 0.5, 1.16, 0.4], 0.024, IR))],
    cam: [128, 10, 3.9, [0, 0.72, 0.1]],
    cams: { side: [88, 4, 3.9, [0, 0.74, 0.1]], low: [112, 8, 2.1, [0, 0.36, 0.08]] },
    er: [{ k: 'hurry', cam: 'low', W: { A: free(on(0)), B: free(on(16)), fx: 'fast' } }],
  }
  const under = (deg, x = {}) => {
    const P = on(deg)
    return { ...P, g: [0.2, P.r[1] + 0.53, 0.2], gp: [0.7, -1, 0], pad: P.r[1] + 0.56, ...x }
  }
  M.calfMachine = {
    A: under(-16),
    B: under(34),
    F: under(0),
    out: under(0, { pad: 1.74, r: [0, 0.858 + on(0).f[1], 0.004] }),
    bent: under(0, { r: [0, 0.94, 0.02], g: [0.2, 1.47, 0.22] }),
    gear: (P) => [
      step,
      ...[-1, 1].flatMap((k) => [
        box([k * 0.16, P.pad, 0.03], [0.11, 0.07, 0.24], PA),
        rod([k * 0.16, P.pad + 0.03, 0.12], [k * 0.16, P.pad - 0.02, 0.5], 0.022, YE),
        rod([k * 0.2, P.g[1], P.g[2] - 0.0], [k * 0.16, P.pad, 0.2], 0.015, DK),
      ]),
      box([0, 0.95, 0.56], [0.42, 1.9, 0.12], DK),
      box([0, 0.02, 0.3], [0.8, 0.04, 0.7], IR),
    ],
    cam: [128, 10, 4.2, [0, 0.85, 0.1]],
    cams: { side: [88, 4, 4.3, [0, 0.9, 0.12]], low: [112, 8, 2.1, [0, 0.36, 0.08]] },
    er: [{ k: 'hurry', cam: 'low', W: { A: under(0), B: under(16), fx: 'fast' } }],
  }
}

// leg extension. The thigh stays still, only the lower leg turns
{
  const s = { r: [0, 0.62, 0], p: -8, sp: [0, -1, -1], g: [0.3, 0.6, 0.06], gp: [0.3, 0, -1], fy: 4 },
    th = [0.1, 0.0, 1],
    A = { ...legTo(s, th, [0, -1, -0.05]), fp: 0 },
    B = { ...legTo(s, th, [0, -0.12, 1]), fp: 12 }
  M.legExtension = {
    pad: -8,
    A,
    B,
    far: { ...A, r: [0, 0.62, 0.11], f: ad(A.f, [0, 0, 0.11]), ax: 0 },
    off: { ...A, p: 12, r: [0, 0.62, 0.02] },
    gear: (P) => {
      const dy = P.f[1] - 0.62,
        dz = P.f[2] - 0.43,
        l = Math.hypot(dy, dz),
        // in front of the shin, a little above the foot
        q = [0, 0.62 + dy * 0.86 + (dz / l) * 0.09, 0.43 + dz * 0.86 - (dy / l) * 0.09]
      return [
        ...seat(0.62, -0.17, 0.66, -8),
        rod([-0.24, q[1], q[2]], [0.24, q[1], q[2]], 0.045, DK),
        rod([0.24, q[1], q[2]], [0.24, 0.62, 0.43], 0.02, YE),
        rod([0.22, 0.62, 0.43], [0.27, 0.62, 0.43], 0.045, YE),
      ]
    },
    cam: [62, 8, 3.5, [0, 0.62, 0.18]],
    cams: { side: [88, 2, 3.4, [0, 0.62, 0.2]] },
    er: [{ k: 'liftoff', cam: 'side', W: { B: { r: [0, 0.69, 0.03], p: -2 }, fx: 'fast' } }],
  }
}

// Romanian deadlift with dumbbells. The hips go back, the knees hardly move
{
  const s = { f: [0.13, 0.075, 0], fy: 6, kp: [0.15, 0, 1] },
    A = reach({ ...s, r: [0, 0.925, -0.01], p: 2, sp: [0, -1, -2], g: [0.2, 0.8, 0.13], gp: [0.6, 0, -1] }, 1, 1.05, 0.6, 172),
    low = (x) => reach({ ...s, r: [0, 0.86, -0.23], p: 66, sp: [0, -1, -2], g: [0.2, 0.5, 0.13], gp: [0.6, 0, -1], ...x }, 1, 0.8, 0.2, 172)
  M.dumbbellRomanian = {
    A,
    B: low(),
    K: reach({ ...A, r: [0, 0.936, 0] }, 1, 1.05, 0.6, 172),
    M: reach({ ...s, r: [0, 0.905, -0.12], p: 34, sp: [0, -1, -2], g: [0.2, 0.7, 0.14], gp: [0.6, 0, -1] }, 1, 1.0, 0.3, 172),
    up: 1,
    gear: (P) => two(P, (g) => db(g)),
    cam: [128, 10, 4.0, [0, 0.76, -0.05]],
    cams: { side: [88, 4, 3.9, [0, 0.76, -0.05]] },
    er: [
      { k: 'round', cam: 'side', W: { A: { sp: [3, 6, 6] }, B: low({ sp: [16, 22, 16], p: 46, g: [0.2, 0.5, 0.16] }) } },
      { k: 'kneesbend', cam: 'side', W: { B: low({ r: [0, 0.6, -0.2], p: 36, g: [0.27, 0.4, 0.2] }) } },
    ],
  }
}
