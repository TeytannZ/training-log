# Status: read this first

Updated: 27 December 2026. This is the only status file. **After every finished step, replace old lines here. Don't add a diary.** This repo is public, so nothing personal and no key values go in it.

## In 30 seconds

- **What it is:** a private workout log in Arabic for the owner and people they approve. It shows today's workout, teaches each exercise with moving 3D equipment and a plain stand without a head, with the working muscles painted on it (no people or animals are ever drawn), finds the right weight, times the rest and shows progress. The website is the main app. An Android file is an extra.
- **Stage:** building. The owner approved the spec and the sketch on 23 December 2026. **Steps 1 to 5 of 10 work on the branch. Step 6 is built and tested against Google's test server, and the real server exists since 27 December 2026. The owner signed in to it with a real Google account and is marked as owner.** The live website is still the old app, and nothing from it is reused.
- **Waiting for the owner:** paste the block that removes the setup tool's access, and say whether the app opened after they became the owner.

## Continue from a new Claude account

1. Connect GitHub and open this repo.
2. `main` has these docs and the old app. **The new app's code is only on the branch `claude/upbeat-mendel-y6hnou`**, and its copy of this file is the newest. Say: "open the branch claude/upbeat-mendel-y6hnou, read CLAUDE.md and continue".
3. Read `CLAUDE.md`, this file, then the doc that fits the task: `SPEC.md` (what we build), `TRAINING.md` (exercises, plans, warm-up), `LEARN.md` (food, muscles, rest), `DESIGN.md` (screens and Arabic), `sketch/README.md` (the clickable model: the look to follow for screens not built yet).
4. Nothing needed lives only in the old account. The private page with the sketch and the private audit stay there. The sketch can be rebuilt from `docs/sketch`. The audit was about the old app and isn't needed for the new one.

## Done

- [x] Audit of the old app, research, `SPEC.md`, `TRAINING.md`, `LEARN.md`, `DESIGN.md`, clickable sketch version 10 (one look, light and dark)
- [x] Step 1: new project, colours, right to left, the font inside the app, tests, automatic checks on GitHub
- [x] Step 2: training rules with tests: next workout, weights, warm-up sets, plans for 1 to 6 days, missed and extra days, replacements
- [x] Step 3: phone database, today, forgotten day from the calendar, change today, warm-up, workout, missing machine, rest, finish and correcting it. It survives reloads, midnight, a full phone and no 3D
- [x] Step 4: the intro, the questions and one suggested schedule. My schedule, its editor, sharing by code or link, all exercises, own exercises, the account's basics. A 3D lesson for each of the 34 exercises, measured against its text. Learn, with 21 questions. Schedules for a gym, dumbbells, or no equipment. A seconds counter for the plank
- [x] Step 5: My progress (one sentence, one chart, this month), best numbers, sets a week, past workouts that can be corrected or deleted. A backup in one file that is checked before it is added, and a table for Excel

- [x] Step 6, the app's part: signing in with Google, waiting, the owner's list of people, sync between phones, earlier versions kept for 30 days, signing out, deleting the account, security rules, and a tool that sets up the server

## In progress

**Step 6, the real server.** Left to do, in this order:

1. Done: the free project `training-log-app-ba6619`, no card, database in `eur3`, rules read back, Google sign-in on. Its public settings are in `src/config.ts`. Checked from outside: a stranger can read and write nothing, and the key is refused outside Firebase (tried with Google's AI service).
2. Done on 27 December 2026: the owner ran the block with `try` to its end, which only happens after a real sign-in and the owner step. What they saw afterwards isn't known yet.
3. Check together: approve a second Google account, the same workout on two devices, sign out.
4. **Remind the owner to remove the setup tool's access to their Google account** (they asked for this): the block with `clean`, then https://myaccount.google.com/connections must not show "Firebase CLI" any more. Then delete `~/Testing/training-log`.

## The server

For the owner, on the PC. It opens Google's own page once. Nothing is installed, and everything stays in `~/Testing/training-log`. Running it twice is harmless:

```bash
mkdir -p ~/Testing/training-log/code && cd ~/Testing/training-log && curl -fsSL https://codeload.github.com/TeytannZ/training-log/tar.gz/refs/heads/claude/upbeat-mendel-y6hnou | tar xz -C code --strip-components=1 && bash code/firebase/pc.sh setup
```

The same block with another last word: `try` opens the app on the PC with the real server and then makes the signed-in person the owner, `owner` does only that last part, `clean` signs the PC out of Google's tool. To remove everything:

```bash
curl -fsSL https://codeload.github.com/TeytannZ/training-log/tar.gz/refs/heads/claude/upbeat-mendel-y6hnou | tar xz -C "$HOME/Testing/training-log/code" --strip-components=1 && bash "$HOME/Testing/training-log/code/firebase/pc.sh" clean && cd "$HOME/Testing/training-log" && rm -rf "$HOME/Testing/training-log/code" "$HOME/Testing/training-log/npm-cache" "$HOME/Testing/training-log/google-tool" "$HOME/Testing/training-log/node" && cd "$HOME" && rmdir "$HOME/Testing/training-log" && echo "RESULT: access removed. Left in Testing:" && ls -A "$HOME/Testing"
```


If the rules in `firebase/firestore.rules` change, `setup` sends the new ones and reads them back. **Changing them reaches real users at once, so ask first.**

## Access the owner wants gone when it isn't needed

The owner asked to be told, because they will forget. **At the end of every step, go through this list and say plainly what can go now, with one ready block or exact clicks.** Take a line out only after the owner confirms it is gone.

| What | Can go when | How |
|---|---|---|
| Google's setup tool ("Firebase CLI") signed in on the PC | The owner is marked and signing in works | The block with `clean`, then check https://myaccount.google.com/connections |
| The folder `~/Testing/training-log` (it holds that sign-in) | After `clean`, when no more trying is needed | Delete that folder |
| `localhost` as an allowed address | Before release | Firebase, Authentication, Settings, Authorized domains |

## The owner will move to a new Google account

They plan to make a new one for such things. **Best before step 7**, so that Google's Android account is opened with the new one from the start. Nothing here was tried yet, so read Google's page again first (https://firebase.google.com/docs/projects/iam/overview):

1. **Keep the old account until the last step.** A Firebase project needs an owner who can sign in, or nobody can manage it.
2. In Firebase: Project settings, Users and permissions, add the new account as Owner. Accept the invitation from the new account.
3. In the app with the old account: save a backup. Sign out, sign in with the new account, become the owner with the block (`clean` first, so the tool signs in with the new account), then add the backup.
4. Change the support email of Google sign-in to the new one. Check that both the app and Firebase work with the new account.
5. Only then remove the old account from the project and from the list of people. Everybody else's workouts stay as they are.

These wait for a later step on purpose:

- In the settings: kg or pounds, kind of digits (step 8).
- The tab icon and installing the website as an app (step 7).
- Saving a file from inside the Android app needs its own way (step 7, `src/platform/file.ts`).

**GitHub's free minutes:** this repo is public, so its tests and publishing cost nothing (GitHub counted 0 minutes for a run of 8 machines). If it ever becomes private, every run counts against 2,000 free minutes a month, and the six machines for the journeys must become one.

## Next, in order

6. The real server (see "In progress")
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
| 34 exercises now, not 80 | Every one has a lesson measured against the model. They fill every schedule, and people can add their own. More can be added later |
| Without equipment: never 5 or 6 days, and the app says the back and front of the arm are hard to train | Pulling needs something to pull. A day of only pulling would hold one exercise |
| The plank has a counter, and the seconds really held are saved | Nobody can count seconds and hold at once. It rings at the goal but never stops the person |
| A health answer "yes" says ask your doctor first, and never locks the app or saves the answer | It is private, and adults decide |
| Shared schedules carry no weights. On a new phone they still ask experience and health | Weights differ between people |
| Exercise codes in shared links are places in `src/content/codes.ts`: only add at the end | Otherwise old links open the wrong exercises |
| Schedule edits save at once, with undo. A deleted own exercise stays in old workouts | Nothing to forget, nothing lost |
| One note for each exercise holds the seat or bench level | One place to look |
| In Learn, "I don't know" is never counted as a mistake | People stop answering when they feel tested |
| Progress counts from the day the right weight was found, and never shows a minus | The light first days would make it look bigger than it is. Small ups and downs are normal. `TRAINING.md`, section 13 |
| On the chart, today is on the right | Sources disagree. The owner approved it so in the sketch. `DESIGN.md`, section 9 |
| "The most you could lift once" is called a guess | The formula can be wrong, and nobody should try it alone |
| A forgotten exercise added two days later or more changes no suggestion | Weights from memory are often wrong |
| Bringing a backup back only adds. A workout deleted on the phone comes back | Nobody should lose anything by opening an old file |
| The backup ends with .txt and isn't locked with a password | Phones share .txt for sure, and a forgotten password would lose everything. It holds workouts, notes and settings, no health answers |
| Google's window for signing in, not a page change | Google says a page change fails in today's browsers for a website outside Firebase. `SPEC.md`, link 30 |
| The owner is marked from outside the app, with the owner's own Google account | No app and no member can ever make an owner |
| One list of records for each person, and each record is one text | A quarter of the questions to the server, and one check for its shape |
| When two phones changed the same thing, the later one stays and the earlier can be brought back for 30 days | Nobody has to choose in the middle of training, and nothing is lost |
| An open workout is never sent or replaced | It would change under the fingers |
| One broken record is left out. One from a newer app stops the sync until the update | One mistake must not block everything, and an old app must not spoil new data |
| The screen for the app's options is called "الإعدادات", and the person's own page "حسابي" | Two pages with nearly the same name confused |
| The server's place is `eur3` (several countries in Europe). It can never be changed | Google keeps copies in more than one country. The app doesn't wait for the server, so distance matters little |
| Final design choices are Claude's, after research | The owner's wish |

## Known problems

- The old live app has open problems. They will not be fixed there, because it will be replaced.
- The old website left an offline helper (`sw.js`) in people's browsers. The new website must ship its own `sw.js` at the same address, or some people keep seeing the old app. Test this before publishing (steps 7 and 9).
- Sources marked "summary" or "abstract" in the docs were not read in full, because many sites block reading from here. Learn uses no fact that stands only on a "summary".
- No study was found for the pike push-up, the two-dumbbell Romanian deadlift, or the best plank time. `TRAINING.md`, section 11 says so.

## What nobody tested

- The 3D on a real phone: speed, heat and battery. Only a computer browser without a graphics card was used.
- The new app and the sketch on any real phone, or by anyone new to the gym.
- Measuring the bench with a real phone's tilt sensor, and scanning a shared code with a real camera.
- The sound, the shaking and keeping the screen on: only that they don't break anything.
- Any browser other than Chromium, so not Safari or Firefox. Safari is the strictest about windows such as Google's.
- **The real Google server.** Rules, approval and sync ran against Google's test server, and the setup tool against a pretend Google. Signing in with a real Google account was never tried.
- Sending a backup to another app from a real phone, and opening the table in real Excel.
- The Arabic, by a native speaker other than the owner.
- The exercise movements, mistakes and muscle lists, by a trainer. The food lessons, by a dietitian or doctor.

## How to test

```bash
npm ci
npm run check
npm run e2e
npm ci --prefix firebase && npm run e2e:server && npm --prefix firebase run test:setup
```

- `check`: style, 537 rule tests, build. `e2e`: 69 journeys, each on a small dark phone and a usual light one, in the built app with made-up data. GitHub runs everything on every push that isn't on `main`, the journeys split over six machines with one browser each, because those machines have no graphics card.
- `e2e:server`: 20 tests of the security rules, then 10 journeys with made-up people and several phones, against Google's test server on this computer. It needs Java 25. `test:setup`: the setup tool. The pictures stand still in these journeys, because GitHub's machine has no graphics card and moving ones slowed signing in from 1 to 15 seconds there.
- `e2e` uses a build without a server, and `e2e:server` one with the test server. No test ever reaches the real one.
- To look at the app: `npm run dev`, then open the address it prints.
- The sketch: `cd docs/sketch && python3 build.py`, then open `index.html`. Its own checks are in `sketch/README.md`.
- PC tests for the owner go in `~/Testing/training-log`, with fake data. Ask before any phone test.

## Where things are

| Folder | What |
|---|---|
| `src/domain` | The training rules. Depends on nothing |
| `src/content` | The exercises, their codes for sharing, the Learn questions |
| `src/data` | The phone database. `sync.ts` joins phone and server, `engine.ts` decides when, `server.ts` is the only file that talks to Firebase |
| `src/config.ts` | Where the server is (public settings) |
| `firebase` | The security rules and their tests, the setup tool, and `pc.sh` for the owner's PC |
| `src/stage` | The 3D drawing. `moves` has one movement per exercise, `lessons` one step for each sentence |
| `src/i18n/ar` | Every Arabic word, and numbers with their words |
| `src/features` | The screens: `setup`, `today`, `workout`, `finish`, `plan`, `share`, `library`, `lesson`, `learn`, `progress`, `past`, `account` (settings and backup), `people` (signing in, waiting, the person's page, the owner's list) |
| `src/ui` | Shared pieces, icons, colours (`styles/base.css`) |
| `src/platform` | Sound, shaking, keeping the screen on, sharing, files |
| `src/app` | Which screen is open, and fresh data for all of them |
| `tests/unit`, `tests/e2e`, `tests/server` | Rule tests, journeys in a real browser, and journeys with a server. `tests/unit/measures` checks every lesson sentence against the model |

## How to release and update

- **Any push to `main` rebuilds and replaces the live website** (`.github/workflows/deploy.yml`). Always ask the owner first.
- For documents only, put `[skip ci]` in the message of the last commit pushed. GitHub then doesn't start the build. Done once on 24 December 2026 with the owner's yes. Still ask first each time.
- The new app's release steps don't exist yet. They will be written in `MAINTENANCE.md`.
- There are no Android releases yet.

## Back up and restore

- **Code and docs:** GitHub holds everything. A second copy is a `git clone` of the repo.
- **Old app's data:** it has an export and an import in the app. It will not be moved to the new app.
- **New app:** account, "نسخة احتياطية", "احفظ نسخة" saves `training-log-<date>.txt`. To bring it back: the same page, "استرجع نسخة". On a new phone: "عندي نسخة احتياطية" under the first question. The file format is in `src/domain/backup.ts`, its checks in `check.ts`. If the format ever changes, raise `FORMAT` and keep reading the old one.
- **Signing key (step 7):** needs a copy outside GitHub.

## Accounts and keys (places only)

| What | Where |
|---|---|
| Code, website hosting, builds | GitHub, `TeytannZ/training-log` |
| Old app's Firebase project | Firebase website, in the owner's Google account. Its public settings are in the old app's `src/App.jsx`, on `main` (commit `f4b416b`) |
| New Firebase project | `training-log-app-ba6619`, in the owner's Google account. Its public settings are in `src/config.ts`. There is no secret key. GitHub or Google may send a warning about a "Google API key" in this repo: Firebase's own key is meant to be public (`SPEC.md`, link 32) |
| Android signing key and its password | Not created yet. Will be in GitHub's repository secrets, plus one copy the owner keeps offline |
| Google account for Android installs (limited distribution) | Not opened yet. Opened by the owner |

## Places the app writes to

The old app keeps its data in the browser's storage for the website, and in its Firebase project. Nothing has been installed on the owner's PC by this project. The setup block writes only into `~/Testing/training-log`: the code, Node if the PC has none that fits, Google's tool and its sign-in. All of it is safe to delete after `clean`. The new app keeps everything in the browser's storage under the name `training-log` (IndexedDB). Clearing the browser's data for the site deletes it. With a server, Google's sign-in is kept there too (`firebaseLocalStorageDb`), and everything except an open workout also stands in the person's records on the server. The shape is in `SPEC.md`, "Server records". Backups and tables go only where the person saves them, usually Downloads, and are safe to delete.

## Check later

| When | What |
|---|---|
| January 2027 | Google's developer checks for Android apps begin. Read the current rules before building the Android file (links 9 and 10 in `SPEC.md`) |
| Before release | Remove `localhost` from the allowed addresses in Firebase (Authentication, Settings, Authorized domains) |
| Before release | Try again to read in full the sources marked "summary" or "abstract" |
| When the new app is live and the owner agrees | Delete the old Firebase project and old branches |
| Once a year | Does the app still install on new phones, and is everything still free? |

## Open questions for the owner

1. Later: can a trainer look at the exercises once, and a dietitian or doctor at the food lessons?
2. Later: should the food section show a quotation? It isn't in the sketch.
