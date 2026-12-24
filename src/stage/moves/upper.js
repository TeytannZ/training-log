// More for the back, the arms and the shoulders.
import { DK, IR, ME, PA, YE, db, two } from '../gear.js'
import { armTo, reach } from '../reach.js'
import { box, rod } from '../shapes.js'

export const M = {}

// lat pulldown. M: shoulders pulled down, arms still straight
{
  const s = { r: [0, 0.52, 0], p: -9, sp: [0, -2, -2], f: [0.17, 0.075, 0.38], kp: [0.15, 1, 0.4], gp: [0.7, -1, 0.05] },
    A = reach({ ...s, p: -5, g: [0.3, 1.5, 0.14], shr: 6 }, 1, 1.2, 1.75, 170),
    B = { ...s, g: [0.3, 0.99, 0.09], shr: -8, pro: -10 }
  M.latPulldown = {
    A,
    B,
    M: reach({ ...s, g: [0.3, 1.5, 0.14], shr: -8, pro: -8 }, 1, 1.15, 1.75, 168),
    loose: { ...A, lift: 0.12 },
    gear: (P) => {
      const [, y, z] = P.g,
        pad = 0.6 + (P.lift || 0)
      return [
        box([0, 0.38, 0.04], [0.36, 0.08, 0.36], PA),
        rod([0, 0.35, 0.05], [0, 0.03, 0.05], 0.04, IR),
        box([0, 0.025, 0.3], [0.5, 0.05, 1.0], IR),
        rod([-0.2, pad + 0.05, 0.27], [0.2, pad + 0.05, 0.27], 0.055, PA),
        rod([0, pad + 0.05, 0.27], [0, pad + 0.05, 0.62], 0.022, YE),
        rod([-0.52, y, z], [0.52, y, z], 0.015, ME),
        rod([0, y, z], [0, 2.02, 0.2], 0.007, DK),
        rod([-0.03, 2.04, 0.22], [0.03, 2.04, 0.22], 0.07, YE),
        box([0, 2.08, 0.42], [0.08, 0.07, 0.6], IR),
        box([0, 1.05, 0.68], [0.4, 2.1, 0.12], DK),
      ]
    },
    cam: [-138, 10, 4.5, [0, 1.02, 0.12]],
    cams: { side: [-88, 4, 4.5, [0, 1.04, 0.15]], back: [-172, 10, 4.0, [0, 1.1, 0]] },
    er: [
      { k: 'behind', cam: 'side', W: { A: { p: 8, g: [0.36, 1.53, 0.0] }, B: { p: 14, g: [0.38, 1.1, -0.1], gp: [0.7, -1, -0.3], pro: -4 } } },
      { k: 'swing', cam: 'side', W: { A: {}, B: { p: -38, g: [0.3, 0.98, -0.1] }, fx: 'fast' } },
    ],
  }
}

// biceps curls. The upper arm keeps its direction, only the forearm turns
{
  const s = { r: [0, 0.93, 0], p: 0, sp: [0, -1, -1], f: [0.14, 0.075, 0], kp: [0.2, 0, 1], g: [0.25, 0.8, 0.1] },
    down = [0.12, -1, 0.02],
    A = armTo(s, down, [0.1, -1, 0.14]),
    top = [0.02, 0.72, 0.7],
    B = armTo(s, down, top),
    er = [
      { k: 'elbowmove', cam: 'side', W: { B: armTo(s, [0.15, -0.6, 0.75], [0, 1, 0.3]) } },
      { k: 'swing', cam: 'side', W: { A: armTo({ ...s, p: 10 }, down, [0.1, -1, 0.16]), B: armTo({ ...s, p: -13, r: [0, 0.93, 0.05] }, [0.12, -1, 0.3], top), fx: 'fast' } },
    ],
    wide = armTo(s, [0.8, -1, 0.2], [0.05, -1, 0.3])
  M.dumbbellCurl = {
    A,
    B,
    wide,
    gear: (P) => two(P, (g) => db(g)),
    cam: [42, 8, 3.9, [0, 0.92, 0.05]],
    cams: { side: [88, 4, 3.9, [0, 0.92, 0.05]] },
    er,
  }
  M.cableCurl = {
    A,
    B,
    wide,
    cab: { ...A, py: 1.1 },
    gear: (P) => {
      const [, y, z] = P.g,
        py = P.py || 0.14
      return [
        rod([-0.36, y, z], [0.36, y, z], 0.015, ME),
        rod([0, y, z], [0, py, 0.6], 0.007, DK),
        rod([-0.03, py, 0.62], [0.03, py, 0.62], 0.07, YE),
        box([0, 0.85, 0.78], [0.4, 1.7, 0.12], DK),
        box([0, 0.025, 0.72], [0.7, 0.05, 0.5], IR),
      ]
    },
    cam: [-132, 10, 4.1, [0, 0.88, 0.15]],
    cams: { side: [-88, 4, 4.1, [0, 0.88, 0.2]] },
    er,
  }
}

// lateral raise. The bend in the elbow stays the same all the way
{
  const s = { r: [0, 0.93, 0], p: 4, sp: [0, -1, -1], f: [0.15, 0.075, 0], kp: [0.2, 0, 1], g: [0.3, 0.8, 0.1] },
    A = armTo(s, [0.3, -1, 0.02], [0.2, -1, 0.28]),
    B = armTo(s, [1, -0.06, 0.12], [1, 0.0, 0.42])
  M.lateralRaise = {
    A,
    B,
    gear: (P) => two(P, (g) => db(g, [0, 0, 1])),
    cam: [18, 8, 3.9, [0, 0.95, 0]],
    cams: { front: [4, 6, 3.9, [0, 0.95, 0]], side: [88, 4, 3.9, [0, 0.95, 0]] },
    er: [
      { k: 'shrug', cam: 'front', W: { B: armTo({ ...s, shr: 20 }, [1, 0.12, 0.12], [1, 0.15, 0.42]) } },
      { k: 'swing', cam: 'side', W: { A: armTo({ ...s, p: 14 }, [0.3, -1, 0.1], [0.1, -1, 0.3]), B: armTo({ ...s, p: -12, r: [0, 0.93, 0.05] }, [1, 0.0, 0.2], [1, 0.05, 0.42]), fx: 'fast' } },
    ],
  }
}
