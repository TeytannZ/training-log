# The sketch

A clickable model of the app with made-up data. It shows the design. **It is not the app, and its code is not meant to be reused as it is**: the real app is built from `../SPEC.md` in TypeScript. The drawing and day rules (`engine.js`, `moves.js`, `track.js`) are the exception: they are new, written for this project, and can move into the app after a clean-up.

## Open it

```bash
cd docs/sketch && python3 build.py
```

Then open `docs/sketch/index.html` in a browser. The bar at the top switches between the three looks and between situations (new person, has a plan, missed some days, back after a month, trained yesterday, trained today, update, install, intro). The sketch always thinks it is Wednesday 23 December.

## Files

| File | What it is |
|---|---|
| `app.js` | All screens and their Arabic text |
| `style.css` | The three looks, light and dark |
| `engine.js` | Draws equipment, lines and dots in 3D. Plain WebGL, no library |
| `moves.js` | Every exercise as two positions, its equipment, camera, common mistakes, and which joints are drawn (`show`) |
| `joints.js` | Distances between joints, 1 KB of numbers. Nothing in it can be drawn as a body |
| `track.js` | Decides which workout is today |
| `build.py` | Joins everything into `index.html` |
| `test-screens.cjs` | Opens every screen and looks for overflow, small buttons and empty pictures |
| `test-track.cjs` | Checks missed, moved, extra, swapped and stopped days |
| `test-behaviour.cjs` | Checks days, questions, rounds, warm-up, busy or missing machines, the guide, updates, contrast |

Tests need Playwright and Chromium: `node test-screens.cjs A 1`, `node test-behaviour.cjs`. `node test-track.cjs` needs nothing.
