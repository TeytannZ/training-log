# Status: read this first

Updated: 23 December 2026. This is the only status file. **After every finished step, replace old lines here. Don't add a diary.** This repo is public, so nothing personal and no key values go in it.

## In 30 seconds

- **What it is:** a private workout log in Arabic for the owner and people they approve. It shows today's workout, teaches each exercise with moving 3D equipment and a plain stand without a head, with the working muscles painted on it (no people or animals are ever drawn), finds the right weight, times the rest and shows progress. The website is the main app. An Android file is an extra.
- **Stage:** design. **The new app does not exist yet.** The live website is still the old app, and nothing from it is reused.
- **Waiting for the owner:** (1) approve `SPEC.md` and the sketch, (2) say if these docs may go to `main`.
- **Do not build the app before the owner approves.**

## Continue from a new Claude account

1. Connect GitHub and open this repo.
2. All the new work is on the branch `claude/upbeat-mendel-y6hnou`, not on `main` yet. Say: "open the branch claude/upbeat-mendel-y6hnou, read CLAUDE.md and continue".
3. Read `CLAUDE.md`, this file, then the doc that fits the task: `SPEC.md` (what we build), `TRAINING.md` (exercises, plans, warm-up), `LEARN.md` (food, muscles, rest), `DESIGN.md` (screens and Arabic), `sketch/README.md` (the clickable model).
4. Nothing needed lives only in the old account. The private page with the sketch and the private audit stay there. The sketch can be rebuilt from `docs/sketch`. The audit was about the old app and isn't needed for the new one.

## Done

- [x] Audit of the old app. Result: rebuild from zero
- [x] Research on training, warm-up, learning movements, app design, Android rules and free limits. Sources are in each doc
- [x] `SPEC.md`, tenth draft, with `TRAINING.md`, `LEARN.md` and `DESIGN.md`
- [x] Clickable sketch, version 10, one look ("the stage", chosen by the owner), light and dark. It has: the intro, questions, 1 to 6 days, today with the date and handling of missed, extra, swapped and forgotten days, one workout a day, the whole stand with every muscle in three levels, lessons where the model does what each sentence says, warm-up, workout, busy or missing machine, 3D guide with common mistakes, rest, one finish screen where reps can be corrected, schedule, 7 rounds of questions, progress, install and update messages

## In progress

Nothing half-finished. Waiting for the two answers above.

## Next, in order

1. Project, look, right to left, tests
2. Training rules, with tests
3. Phone database, today, warm-up, workout, missing machine, rest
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
| Final design choices are Claude's, after research | The owner's wish |

## Known problems

- The old live app has open problems. They will not be fixed there, because it will be replaced.
- In the sketch, training at home without any equipment has no plan of its own yet. The sketch uses the dumbbell plan. The real app needs both.
- The sketch can't show that a workout left open closes itself and counts. The real app must do it.
- The sketch has 16 exercises. It does not yet show the question coming back after two weak workouts. The real app needs about 80, each with its movement, mistakes and sources.
- Sources marked "summary" in the docs were only seen as search results. Each must be read before its text ships.

## What nobody tested

- The 3D on a real phone: speed, heat and battery. Only a computer browser without a graphics card was used.
- The sketch on any real phone, or by anyone new to the gym.
- The Arabic, by a native speaker other than the owner.
- The exercise movements, mistakes and muscle lists, by a trainer. The food lessons, by a dietitian or doctor.

## How to test

```bash
cd docs/sketch && python3 build.py
```

- Look at it: open `docs/sketch/index.html` in a browser.
- Automatic checks: `node test-track.cjs`, `node test-lessons.cjs` (does the model do what the text says), `node test-screens.cjs A 1` (A light, a small and dark, parts 1 and 2) and `node test-behaviour.cjs`. They need Playwright with Chromium.
- PC tests for the owner go in `~/Testing/training-log`, with fake data. Ask before any phone test.

## How to release and update

- **Any push to `main` rebuilds and replaces the live website** (`.github/workflows/deploy.yml`). Always ask the owner first.
- For documents only, put `[skip ci]` in the message of the last commit pushed. GitHub then doesn't start the build. Still ask first.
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
| Old app's Firebase project | Firebase website, in the owner's Google account. Its public settings are in `src/App.jsx` |
| New Firebase project | Not created yet. Created by the owner in the Firebase website |
| Android signing key and its password | Not created yet. Will be in GitHub's repository secrets, plus one copy the owner keeps offline |
| Google account for Android installs (limited distribution) | Not opened yet. Opened by the owner |

## Places the app writes to

The old app keeps its data in the browser's storage for the website, and in its Firebase project. Nothing has been installed on the owner's PC by this project. The new app's list will be added when it exists.

## Check later

| When | What |
|---|---|
| January 2027 | Google's developer checks for Android apps begin. Read the current rules before building the Android file (links 9 and 10 in `SPEC.md`) |
| Before step 6 | Firebase's free limits (link 11 in `SPEC.md`) |
| Before step 1 | Newest stable versions of the tools, and the GitHub build's Node version |
| Before step 4 | Read every "summary" source used in a lesson or an exercise |
| When the new app is live and the owner agrees | Delete the old Firebase project and old branches |
| Once a year | Does the app still install on new phones, and is everything still free? |

## Open questions for the owner

1. Are the spec and the sketch approved?
2. May the docs go to `main` without changing the website?
3. Later: can a trainer look at the exercises once, and a dietitian or doctor at the food lessons?
4. Later: should the food section show a quotation? It isn't in the sketch.
