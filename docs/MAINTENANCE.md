# Looking after the app

For the owner, and for whoever helps them. No code knowledge is needed to use this page: it says what to ask for, what to send, and what to be careful with. Where the work stands is in `docs/STATUS.md`.

## What the app is

A private workout log in Arabic, with English as a second language. It says which workout comes today, shows each exercise with moving 3D equipment, finds the right weight, times the rest and shows progress. People sign in with Google, and only those the owner approves get in.

It has three parts:

| Part | Where it lives | What happens if it stops |
|---|---|---|
| The website, which is the app | GitHub, at `teytannz.github.io/training-log` | People who opened it before can still train. New ones can't open it |
| The server, for signing in and copying workouts between phones | Google Firebase, free plan | Everybody goes on training. Their phones send the workouts later |
| The Android file, an extra | GitHub, under Releases | Nothing. The website does the same, without the alarm on a locked phone |

## What you have to do

- **When someone asks to come in:** open the app, settings, the list of people, tap approve. That is the only regular job.
- **Once a year:** ask Claude to "read CLAUDE.md and do the yearly check". It should look at: does everything still work on new phones, is everything still free, did Google change its rules, are the parts of the app out of date.
- **Anything else:** nothing. No bill can come, because no payment card is linked.

## If something is wrong

| You see | What it means | Do this |
|---|---|---|
| The app says for days that the workouts are only on the phone | The phone can't reach the server, or today's free amount is used up | Wait a day. The workouts are safe on the phone |
| Nobody can sign in | Firebase or its settings changed | Tell Claude what the screen says. Open `console.firebase.google.com` and look for a red message |
| The website is empty or broken after a change | The last change was bad | Tell Claude: "undo the last change on main". The one before comes back within minutes |
| Someone lost their phone | Their workouts are in their account | They sign in on the new phone |
| A person should no longer come in | | Settings, People, their name. **Pause** locks their app and can be undone. **Delete** clears their workouts from the server and their phone for good |
| A deleted person's email should also go from Google's sign-in list | The app can't do that, only you | A few weeks later, so that their phone has emptied itself: `console.firebase.google.com`, the project, Authentication, Users, their email, the three dots, delete account |
| GitHub or Google writes about a "leaked Google API key" | It is Firebase's public key, which is meant to be seen | Nothing. `docs/SPEC.md`, link 32 |

## To change X, look in Y

| To change | Look in | Careful |
|---|---|---|
| A word on a screen, in Arabic | `src/i18n/ar` | The English twin is in `src/i18n/en`. Read `docs/DESIGN.md` first |
| The names of exercises | `src/i18n/ar/names.ts` | |
| An exercise: sets, repetitions, muscles, substitutes | `src/content/exercises.ts` | Read `docs/TRAINING.md` first |
| The order of exercises in shared codes | `src/content/codes.ts` | Only add at the end. Otherwise old links open wrong exercises |
| How the weight is chosen | `src/domain/weight.ts`, `src/domain/suggest.ts` | `docs/TRAINING.md`, section 2 |
| Which workout comes today | `src/domain/today.ts` | `docs/TRAINING.md`, section 10 |
| The schedules we offer | `src/domain/plans.ts` | |
| A question in Learn | `src/content/learn.ts` for the answers and pictures, `src/i18n/ar/learn.ts` for the words | Read `docs/LEARN.md` first |
| A lesson's sentences and movements | `src/stage/lessons`, `src/i18n/ar/lessons.ts` | Each sentence is measured against the model by a test |
| How the equipment and the stand look | `src/stage` | Never a head, a face, fingers, skin, people or animals |
| Colours and sizes | `src/ui/styles/base.css` (charcoal, the shared greys, and sizes), `src/ui/styles/themes.css` (the other five), `src/stage/colours.ts` (3D pictures) | A test refuses colours that are hard to read |
| Which colours are the usual ones | `src/platform/colour-names.ts` | The first name in the list |
| Who may read or write what | `firebase/firestore.rules` | Reaches real users the moment it is sent. Ask first |
| How phones and the server agree | `src/data/sync.ts` | The most delicate file. A mistake can lose workouts |
| What is saved, and in which shape | `src/domain/types.ts`, `src/domain/check.ts`, `src/data/db.ts` | Old phones hold the old shape. It needs a plan for them first |
| The alarm, the reminder and updates on Android | `android/app/src/main/java/io/github/teytannz/traininglog` | |
| The sentence shown with an update | `news.json` | |
| Which server is used | `src/config.ts` | |
| The privacy page | `public/privacy.html`, Arabic and English | Every sentence is a promise, so it must be true. Change the date on it, and `src/i18n/ar/people.ts`, `src/i18n/en/people.ts` if they say the same |

## Files to be careful with

None of these is in GitHub, and none may ever be sent to anyone, Claude included:

| What | Where | Why |
|---|---|---|
| `training-log.p12` | `~/Keys/training-log` on your PC, and a USB stick | The key that signs the Android app. Lost: no phone can be updated again. Stolen: someone can make a false update |
| `for-github.txt` | The same folder | The key's password, and the key as text |
| `ANDROID_KEY` | GitHub, Settings, Environments, `release` | The same again, so GitHub can sign. Nobody can read it there, only replace it |

The folder exists only after the key was made. `docs/STATUS.md` says whether that has happened.

**These look secret and are not:** `src/config.ts` (where our server is) and `android/key.sha256` (what the key looks like from outside).

**Passwords:** only you know those of your Google and GitHub accounts. They are written nowhere here. Both accounts should have two-step sign-in, because whoever has them has everything.

## How to publish

Say to Claude: "read CLAUDE.md and publish". It asks you before each step that reaches people. What happens:

1. All tests are green on GitHub.
2. The number in `package.json` goes up, and `news.json` says in one sentence what is new.
3. **The website:** the work goes into `main`. A few minutes later it is live, and people get it the next time they open the app.
4. **Android, if wanted:** a tag such as `v2.0.1` on `main`. GitHub tests again, then waits for you: Actions, the waiting run, Review deployments, approve. Installed apps then find it by themselves.

**To take a bad version back:** never delete anything. The good code goes out once more under a new, higher number, because phones only move forward.

The first Android release needs some preparation once: `docs/STATUS.md`, "How to release and update".

## What was never tested

The list is kept in `docs/STATUS.md`, "What nobody tested", so there is only one. The most important lines: no real phone has run the new app yet, Xiaomi phones may silence alarms, and no trainer, dietitian or doctor has read the texts.

## If you only have the free Claude plan

If Claude can open the repository from GitHub, say "read CLAUDE.md and continue". If it can't, open the files on GitHub, use the download button of each, and put them into one chat. A chat takes up to 20 files, so send only one of these groups, and say in one sentence what you want.

**Always:** `CLAUDE.md`, `docs/STATUS.md`, `docs/MAINTENANCE.md`

| For | And also |
|---|---|
| Changing words | `docs/DESIGN.md`, `src/i18n/ar/app.ts`, `src/i18n/en/app.ts`, and the file that holds the sentence: `src/i18n/ar/plan.ts`, `src/i18n/ar/people.ts`, `src/i18n/ar/progress.ts` or `src/i18n/ar/learn.ts` |
| Exercises and schedules | `docs/TRAINING.md`, `src/content/exercises.ts`, `src/content/codes.ts`, `src/i18n/ar/names.ts`, `src/domain/plans.ts`, `src/domain/types.ts`, `tests/unit/data.test.ts` |
| Weights and today's workout | `docs/TRAINING.md`, `src/domain/suggest.ts`, `src/domain/weight.ts`, `src/domain/today.ts`, `src/domain/session.ts`, `src/domain/types.ts`, `tests/unit/suggest.test.ts`, `tests/unit/today.test.ts` |
| Learn | `docs/LEARN.md`, `src/content/learn.ts`, `src/i18n/ar/learn.ts`, `src/i18n/en/learn.ts`, `src/features/learn/Round.tsx` |
| Signing in, people, syncing | `docs/SPEC.md`, `src/data/sync.ts`, `src/data/engine.ts`, `src/data/server.ts`, `src/data/db.ts`, `firebase/firestore.rules`, `src/features/people/Gate.tsx`, `src/domain/check.ts` |
| Colours and layout | `docs/DESIGN.md`, `src/ui/styles/base.css`, `src/ui/styles/themes.css`, `src/ui/styles/parts.css`, `src/ui/styles/screens.css`, `src/ui/parts.tsx`, and a picture of the screen |
| The Android app | `docs/SPEC.md`, `android/app/build.gradle`, `android/app/src/main/AndroidManifest.xml`, and all files in `android/app/src/main/java/io/github/teytannz/traininglog` |
| Publishing | `.github/workflows/deploy.yml`, `.github/workflows/release.yml`, `package.json`, `news.json` |

A chat without the repository can't run the tests. So ask it for whole files, not for pieces, put them on a new branch on GitHub (the pencil on a file, then "Create a new branch"), and look at the green or red mark there. **Never save such a change straight to `main`: that publishes it.**
