# Status: read this first

Updated: 24 December 2026. This is the only status file. **After every finished step, replace old lines here. Don't add a diary.** This repo is public, so nothing personal and no key values go in it.

## In 30 seconds

- **What it is:** a private workout log in Arabic for the owner and people they approve. It shows today's workout, teaches each exercise with moving 3D equipment and a plain stand without a head, with the working muscles painted on it (no people or animals are ever drawn), finds the right weight, times the rest and shows progress. The website is the main app. An Android file is an extra.
- **Stage:** building. The owner approved the spec and the sketch on 23 December 2026. **Steps 1 to 3 of 10 work on the branch.** The live website is still the old app, and nothing from it is reused.
- **Waiting for the owner:** nothing. Say "continue" to start step 4.

## Continue from a new Claude account

1. Connect GitHub and open this repo.
2. `main` has these docs and the old app. **The new app's code is only on the branch `claude/upbeat-mendel-y6hnou`**, and its copy of this file is the newest. Say: "open the branch claude/upbeat-mendel-y6hnou, read CLAUDE.md and continue".
3. Read `CLAUDE.md`, this file, then the doc that fits the task: `SPEC.md` (what we build), `TRAINING.md` (exercises, plans, warm-up), `LEARN.md` (food, muscles, rest), `DESIGN.md` (screens and Arabic), `sketch/README.md` (the clickable model: the look to follow for screens not built yet).
4. Nothing needed lives only in the old account. The private page with the sketch and the private audit stay there. The sketch can be rebuilt from `docs/sketch`. The audit was about the old app and isn't needed for the new one.

## Done

- [x] Audit of the old app, research, `SPEC.md`, `TRAINING.md`, `LEARN.md`, `DESIGN.md`, clickable sketch version 10 (one look, light and dark)
- [x] Step 1: new project, colours, right to left, the font inside the app, tests, automatic checks on GitHub
- [x] Step 2: training rules with tests: next workout, weights, warm-up sets, plans for 1 to 6 days, missed and extra days, replacements
- [x] Step 3: phone database, today, forgotten day from the calendar, change today, warm-up, workout, missing machine, rest, finish and correcting it. The 3D drawing with 16 exercises. It survives reloads, midnight, a full phone and no 3D

## In progress

Nothing half-finished. These parts of steps 1 to 3 wait for a later step on purpose:

- The app starts everyone on a beginner plan (whole body, 3 days, gym) until the questions exist (step 4).
- "How do I do it?" lessons, and the pages My plan, Learn and Progress, show "we are building this page" (steps 4 and 5).
- A note on an exercise, and marking a set as a warm-up, from the three dots menu (step 4).
- The tab icon and installing the website as an app (step 7).

## Next, in order

4. Intro, questions, plans, sharing, exercises, 3D guide, Learn
5. Progress, backup
6. Sign-in, approval, sync, security rules (the owner creates a new Firebase project from click-by-click steps)
7. Android app, rest alarm, updates
8. English
9. Check with the owner, merge, publish
10. `MAINTENANCE.md`

## Decisions and why

| Decision | Why |
|---|---|
| Rebuild from zero, copy nothing | The owner's wish, after the audit |
| Website first, Android file as an extra | One app for every device. The Android file only adds the alarm on a locked phone |
| React, TypeScript, Vite, Capacitor, a new Firebase project on the free plan | One codebase, free, testable here |
| No coaching, chat, community or AI | The owner wants a finished app with almost no upkeep |
| The owner approves each member | Only for people they know, about 50 at most |
| 1 to 6 days, always with a reason | Weekly work matters more than days. 1 was once left out by mistake |
| Every workout opens on the warm-up, and skipping shows the reason | Many people skip it. The app says what is proven and what isn't |
| No people or animals in any picture. Equipment in 3D and a plain stand like a tailor's, never a head, face, fingers or skin | The owner's rule. Details in `DESIGN.md`, section 7. Also lighter and free of licence duties |
| The lesson never opens by itself | Forced tutorials annoy and didn't help in tests |
| "How was the weight?" only until the weight is found | Asking every set is annoying, and weight and reps already tell the app enough |
| Next workout = the one done longest ago, not tied to weekdays | Missed, moved, swapped and extra days fix themselves |
| Muscles painted on the whole stand in three levels: works most, helps, keeps you steady | The owner still missed muscles. Lists, sources and what nobody measured are in `TRAINING.md`, section 11 |
| Every lesson sentence has its own movement and a measured check | The owner saw the text say one thing and the model do another |
| The last set opens the finish screen at once | The owner couldn't tell what the old "last set" screen was for |
| One look, green and apricot, no blue | The owner chose look 1. The other two were removed |
| One workout a day | The owner's wish. Finishing or completing today's record is still allowed. `TRAINING.md`, section 12 |
| A forgotten day: any of the last five weeks, from a calendar | Four days had no good reason. Older days change nothing |
| Mistakes shown wrong, then right | Learning studies favour seeing both. Not tested on weight training |
| Busy, can't find it, or not in my gym: three different answers | Each needs a different next step |
| 21 questions in 7 numbered rounds | People must see where they are and that new questions are coming |
| Colour advice in green, grey and red, always with a word | Seen before it is read. Red never blocks |
| Updates download first and ask later | No internet must never lock anyone out |
| No food counting, no gram targets | Little benefit for these users and a risk for some |
| When the rest is over, the screen waits instead of jumping to the next set | The phone is often in a pocket. Jumping would hide the "how many?" question. This differs from the sketch |
| Correcting the reps also corrects the next weight | Otherwise the advice would come from a wrong number |
| A workout left open closes itself after 3 hours, and one that passes midnight stays on the day it began | One workout must never become two or block tomorrow |
| Saved on the phone first (IndexedDB with Dexie). The screen shows a number only after it is saved | What people see is never lost. If saving fails, the app says so |
| The new app writes its own small 3D code, no 3D library | 17 KB instead of several hundred, and the shape follows the owner's rule |
| Final design choices are Claude's, after research | The owner's wish |

## Known problems

- The old live app has open problems. They will not be fixed there, because it will be replaced.
- Training at home without any equipment has no plan yet. It comes in step 4 (one test is marked "todo" for it).
- The app has 16 exercises. It needs about 80, each with its movement, mistakes and sources (step 4).
- The old website left an offline helper (`sw.js`) in people's browsers. The new website must ship its own `sw.js` at the same address, or some people keep seeing the old app. Test this before publishing (steps 7 and 9).
- Sources marked "summary" in the docs were only seen as search results. Each must be read before its text ships.

## What nobody tested

- The 3D on a real phone: speed, heat and battery. Only a computer browser without a graphics card was used.
- The new app and the sketch on any real phone, or by anyone new to the gym.
- The sound, the shaking and keeping the screen on: only that they don't break anything.
- Any browser other than Chromium, so not Safari or Firefox.
- The Arabic, by a native speaker other than the owner.
- The exercise movements, mistakes and muscle lists, by a trainer. The food lessons, by a dietitian or doctor.

## How to test

```bash
npm ci
npm run check
npm run e2e
```

- `check`: style, 187 rule tests, build. `e2e`: 29 journeys, each on a small dark phone and a usual light one, in the built app with made-up data. GitHub runs both on every push that isn't on `main`.
- To look at the app: `npm run dev`, then open the address it prints.
- The sketch: `cd docs/sketch && python3 build.py`, then open `index.html`. Its own checks are in `sketch/README.md`.
- PC tests for the owner go in `~/Testing/training-log`, with fake data. Ask before any phone test.

## Where things are

| Folder | What |
|---|---|
| `src/domain` | The training rules. Depends on nothing |
| `src/content` | The exercises |
| `src/data` | The phone database |
| `src/stage` | The 3D drawing. `moves` has one movement per exercise |
| `src/i18n/ar` | Every Arabic word, and numbers with their words |
| `src/features` | The screens: `today`, `workout`, `finish` |
| `src/ui` | Shared pieces, icons, colours (`styles/base.css`) |
| `src/platform` | Sound, shaking, keeping the screen on |
| `src/app` | Which screen is open, and fresh data for all of them |
| `tests/unit`, `tests/e2e` | Rule tests, and journeys in a real browser |

## How to release and update

- **Any push to `main` rebuilds and replaces the live website** (`.github/workflows/deploy.yml`). Always ask the owner first.
- For documents only, put `[skip ci]` in the message of the last commit pushed. GitHub then doesn't start the build. Done once on 24 December 2026 with the owner's yes. Still ask first each time.
- The new app's release steps don't exist yet. They will be written in `MAINTENANCE.md`.
- There are no Android releases yet.

## Back up and restore

- **Code and docs:** GitHub holds everything. A second copy is a `git clone` of the repo.
- **Old app's data:** it has an export and an import in the app. It will not be moved to the new app.
- **New app, planned:** export everything to one file, and import checks it before merging. The signing key needs a copy outside GitHub.

## Accounts and keys (places only)

| What | Where |
|---|---|
| Code, website hosting, builds | GitHub, `TeytannZ/training-log` |
| Old app's Firebase project | Firebase website, in the owner's Google account. Its public settings are in the old app's `src/App.jsx`, on `main` (commit `f4b416b`) |
| New Firebase project | Not created yet. Created by the owner in the Firebase website |
| Android signing key and its password | Not created yet. Will be in GitHub's repository secrets, plus one copy the owner keeps offline |
| Google account for Android installs (limited distribution) | Not opened yet. Opened by the owner |

## Places the app writes to

The old app keeps its data in the browser's storage for the website, and in its Firebase project. Nothing has been installed on the owner's PC by this project. The new app keeps everything in the browser's storage under the name `training-log` (IndexedDB). Clearing the browser's data for the site deletes it, and there is no backup until step 5.

## Check later

| When | What |
|---|---|
| January 2027 | Google's developer checks for Android apps begin. Read the current rules before building the Android file (links 9 and 10 in `SPEC.md`) |
| Before step 6 | Firebase's free limits (link 11 in `SPEC.md`) |
| Before step 4 | Read every "summary" source used in a lesson or an exercise |
| When the new app is live and the owner agrees | Delete the old Firebase project and old branches |
| Once a year | Does the app still install on new phones, and is everything still free? |

## Open questions for the owner

1. Later: can a trainer look at the exercises once, and a dietitian or doctor at the food lessons?
2. Later: should the food section show a quotation? It isn't in the sketch.
