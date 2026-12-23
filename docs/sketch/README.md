# The sketch

A clickable model of the app with made-up data. It shows the design. **It is not the app, and its code is not meant to be reused as it is**: the real app is built from `../SPEC.md` in TypeScript. The 3D parts (`engine.js`, `moves.js`, `body.py`) are the exception: they are new, written for this project, and can move into the app after a clean-up.

## Open it

```bash
cd docs/sketch && python3 build.py
```

Then open `docs/sketch/index.html` in a browser. The bar at the top switches between the three looks and between situations (new person, has a plan, rest day, update, install, intro).

## Files

| File | What it is |
|---|---|
| `app.js` | All screens and their Arabic text |
| `style.css` | The three looks, light and dark |
| `engine.js` | Draws the 3D body. Plain WebGL, no library |
| `moves.js` | Every exercise as two body positions, its equipment, camera, and its common mistakes |
| `body.js` | The body model, 200 KB, made by `body.py` |
| `body.py` | Makes `body.js` from MakeHuman's files (`base.obj`, `default.mhskel`, `default_weights.mhw` and two `.target` files) |
| `build.py` | Joins everything into `index.html` |
| `test-screens.cjs` | Opens every screen and looks for overflow, small buttons and empty pictures |
| `test-behaviour.cjs` | Checks rounds, warm-up, busy or missing machines, the guide, updates, contrast |

Tests need Playwright and Chromium: `node test-screens.cjs A 1`, `node test-behaviour.cjs`.

## Licence of the body

The body comes from [MakeHuman](https://github.com/makehumancommunity/makehuman), whose own model files are CC0, which means public domain: free for any use, also inside apps, with no need to name anyone. The licence is in its `LICENSE.md`, section C.
