# Status: read this first

Updated: 1 January 2027. This is the only status file. **After every finished step, replace old lines here. Don't add a diary.** This repo is public, so nothing personal and no key values go in it.

## In 30 seconds

- **What it is:** a private workout log in Arabic (and English) for the owner and people they approve. It shows today's workout, teaches each exercise with moving 3D equipment and a plain stand without a head, with the working muscles painted on it (no people or animals are ever drawn), finds the right weight, times the rest and shows progress. The website is the main app. An Android file is an extra.
- **Stage:** building. The owner approved the spec and the sketch on 23 December 2026. **Everything is built. Only step 9 is left: publishing, with the owner.** The live website is still the old app, and nothing from it is reused.
- **Now, waiting for the owner:** **with accounts or without?** Asked on 2 January 2027. Claude recommends publishing for everybody **without accounts** (`SERVER` null in `src/config.ts`, as in the build `alone`): workouts stay on the phone, so the owner holds nobody's data. What is lost: the same workouts on two devices, and the list of people. With accounts it stays family only. If they choose without, the block below isn't needed, and the privacy page, `SPEC.md` and the tests must follow. Otherwise: the RESULT of the block with `setup`, which sends the new rules to the real server. They said yes on 1 January 2027. Until it ran, deleting a person fails there. Later they choose the usual colours: **Charcoal for now**, their word. When they have chosen, give the app's icon, the opening screen (`public/manifest.webmanifest`, `icon`, Android's `values.xml`) and the privacy page the same colours. They are still green. Then step 9, number 3. The owner said on 1 January 2027: **nobody uses the app yet, it is still being built. Don't ask again whether anyone uses the old one.** They also don't want to be given tests that Claude can do. The old live app stays as it is, and its sign-up is closed (the owner's word, not confirmed from outside).
- **The last full test on GitHub** (1 January 2027, commit `5e27aa0`): all 16 groups green. What changed in the app since 28 December: pausing or deleting a person, settings in groups, six sets of colours (two different colours each, Charcoal first), one line above the sign-in button, the privacy page, and a plank keeps the seconds the screen showed.

## Continue from a new Claude account

**The owner:**

1. Connect GitHub in the new Claude account (https://claude.ai/connect-github) and give the Claude GitHub App this repo.
2. Start a session with this repo and say: "open the branch claude/upbeat-mendel-y6hnou, read CLAUDE.md and continue".

**Claude:**

3. **The new app is only on the branch `claude/upbeat-mendel-y6hnou`, and this copy of the file is the newest.** (`claude/great-brown-k2g20s` is a copy of it that a session made on 1 January 2027. The owner agreed that every later step is saved on both.) `main` has the old app, which is the live website, and older copies of the documents. Keep working on that branch. If the new session gives you another branch name, start it from this one.
4. Read `CLAUDE.md`, this file, then the doc that fits the task: `SPEC.md` (what we build), `TRAINING.md` (exercises, plans, warm-up), `LEARN.md` (food, muscles, rest), `DESIGN.md` (screens and Arabic), `sketch/README.md` (the clickable model: the look to follow for new screens).
5. A new account has no network settings for this repo. Only for reading studies and looking at the live website does it need these hosts allowed: `teytannz.github.io`, `www.ncbi.nlm.nih.gov`, `pmc.ncbi.nlm.nih.gov`, `firebase.google.com`. Testing and building need none of them.

**What stays behind in the old account, and isn't needed:** two private pages (the sketch, which `docs/sketch` builds again, and the audit of the old app, whose results are in `SPEC.md` and here), Claude's own notes, and the owner's my-app-rules skill. What the notes and the skill say about this project is in `CLAUDE.md` and here.

## Done

- [x] Audit of the old app, research, `SPEC.md`, `TRAINING.md`, `LEARN.md`, `DESIGN.md`, clickable sketch version 10 (one look, light and dark)
- [x] Step 1: new project, colours, right to left, the font inside the app, tests, automatic checks on GitHub
- [x] Step 2: training rules with tests: next workout, weights, warm-up sets, plans for 1 to 6 days, missed and extra days, replacements
- [x] Step 3: phone database, today, forgotten day from the calendar, change today, warm-up, workout, missing machine, rest, finish and correcting it. It survives reloads, midnight, a full phone and no 3D
- [x] Step 4: the intro, the questions and one suggested schedule. My schedule, its editor, sharing by code or link, all exercises, own exercises, the account's basics. A 3D lesson for each of the 34 exercises, measured against its text. Learn, with 21 questions. Schedules for a gym, dumbbells, or no equipment. A seconds counter for the plank
- [x] Step 5: My progress (one sentence, one chart, this month), best numbers, sets a week, past workouts that can be corrected or deleted. A backup in one file that is checked before it is added, and a table for Excel

- [x] Step 6, with the real server: signing in with Google, waiting, the owner's list of people, sync between phones, earlier versions kept for 30 days, signing out, deleting the account, security rules, and a tool that sets up the server

- [x] Step 7: the website can be installed, opens without internet, and updates itself. An Android app with a rest alarm on a locked phone, a reminder, its own updates and Google's Android sign-in. GitHub builds it on every push and uses it on a made-up phone. The tools for signing and publishing it are ready. **Nothing is published**

- [x] Step 10, done before step 9: `docs/MAINTENANCE.md`, the owner's guide. The whole app was read again before the release, and the faults found were corrected, each with a test. The studies were read again on PubMed

- [x] Step 8: English for every screen, from left to right. Kilos or pounds, and 123 or ١٢٣. All three belong to the phone and are in the settings. An "English" button on the first screen and on the sign-in screen. Android's own few words follow the chosen language. A tool checks every screen for accessibility

## In progress

No code is half-finished. Step 9 goes on with "Now", at the top. **The owner approves nobody outside the family until they decide otherwise**, because of the data law in their country. What was found is in Claude's memory and was told to the owner. It stays out of this public repo, and so does the country.

The real server: free project `training-log-app-ba6619`, no card, database in `eur3`, rules read back, Google sign-in on. Its public settings are in `src/config.ts`. Checked from outside: a stranger can read and write nothing, and the key is refused outside Firebase (tried with Google's AI service). The owner signed in with a real Google account, became the owner, and the app went on working. Google's tool was removed from the PC after that, and **came back on 28 December 2026 with the block for the move**. It is still there, signed in to the new account since 1 January 2027, because the next steps use it.

## The server

For the owner, on the PC. It opens Google's own page once. Nothing is installed, and everything stays in `~/Testing/training-log`. Running it twice is harmless:

```bash
mkdir -p ~/Testing/training-log/code && cd ~/Testing/training-log && curl -fsSL https://codeload.github.com/TeytannZ/training-log/tar.gz/refs/heads/claude/upbeat-mendel-y6hnou | tar xz -C code --strip-components=1 && bash code/firebase/pc.sh setup
```

The same block with another last word: `try` opens the app on the PC with the real server and then makes the signed-in person the owner, `owner` does only that last part, `move` is `try` for a new Google account (it becomes the only owner in the app, and the earlier one an ordinary member who keeps their workouts), `key` makes the signing key of the Android app (see "How to release"), `close` takes `localhost` off the allowed addresses, `clean` signs the PC out of Google's tool. To remove everything:

```bash
curl -fsSL https://codeload.github.com/TeytannZ/training-log/tar.gz/refs/heads/claude/upbeat-mendel-y6hnou | tar xz -C "$HOME/Testing/training-log/code" --strip-components=1 && bash "$HOME/Testing/training-log/code/firebase/pc.sh" clean && cd "$HOME/Testing/training-log" && rm -rf "$HOME/Testing/training-log/code" "$HOME/Testing/training-log/npm-cache" "$HOME/Testing/training-log/google-tool" "$HOME/Testing/training-log/node" && cd "$HOME" && rmdir "$HOME/Testing/training-log" && echo "RESULT: access removed. Left in Testing:" && ls -A "$HOME/Testing"
```

If the rules in `firebase/firestore.rules` change, `setup` sends the new ones and reads them back. **Changing them reaches real users at once, so ask first.**

## Access the owner wants gone when it isn't needed

The owner asked to be told, because they will forget. **At the end of every step, go through this list and say plainly what can go now, with one ready block or exact clicks.** Take a line out only after the owner confirms it is gone. Each use of the setup block brings Google's tool back to the PC, so add it here again then.

| What | Can go when | How |
|---|---|---|
| The old account as an ordinary member in the app, with its few test workouts | When the owner has saved what they want of them | In the app, settings, People, its name, delete. It needs the new rules on the real server first |
| Google's setup tool on the PC, in `~/Testing/training-log`, perhaps signed in to the new account | After `close` (step 9, number 5) | The second block under "The server". It signs out and deletes the folder |
| Claude's access to GitHub from the old Claude account | **The owner keeps it for now**, because other projects use it. Remind them after 8 January 2027 (a reminder is set for 9 January) | In the old Claude account: https://claude.ai/customize/connectors/integration-github . Nobody tried this: the new account must still reach this repo afterwards |
| `localhost` as an allowed address | Before release | The setup block with the word `close`, or Firebase, Authentication, Settings, Authorized domains |

## Step 9, in order

Do one thing at a time with the owner, and ask before the steps marked **YES**.

**Don't delete the old Google account yet.** The old app, which is still the live website, has its own Firebase project (`training-log-eb31b`) there. It must live until step 3 is done, or be handed over too. GitHub, Claude and other projects may also use the old address: the owner changes it there first.

1. **Move to the new account: done on 1 January 2027.** The block with `move` said that the new account is the only owner in the app, that one earlier owner is an ordinary member now, and that the project has 0 other Owners at Google. `src/config.ts` didn't change, because the project is the same. The owner said that Google saved the contact address.
2. **Approve a second person, change a workout on two devices, sign out: closed.** The owner approved a second person on the real server, in their words. Claude runs the rest on Google's test server at every push, and doesn't ask the owner to do it.
3. **YES, publish the website.** First tell the owner: the old app disappears for everybody, and its workouts don't move. Whoever wants them must save them with the old app's own export before. The owner says that nobody uses it. Take the paragraph about the old version out of `public/privacy.html`, in both languages (a comment marks it), and change its date. Then merge the branch into `main`. The version is 2.0.0 already, and `news.json` stays empty, because there is no earlier new app to compare with. `main` is already merged into the branch, so nothing can clash.
4. **Look at the live address:** the old offline helper is gone, signing in works, installing works on the owner's phone (ask first), long lists on a weak phone.
5. **Close and clean.** The block with `close` (no more `localhost`), then `clean`, then the block that removes the folder. The old app's project `training-log-eb31b` can go once the new website is live and people have saved what they want. Only then may the old account go, as far as this project is concerned.
6. **Android, if the owner still wants it.** It can wait, the website has everything but the alarm on a locked phone. See "How to release and update".

**If the account ever changes again:** add the new one as Owner in Firebase (Settings, Users and permissions), accept the invitation that comes by e-mail, then the block of "The server" with the word `move`. Pages: [members and Owners](https://firebase.google.com/docs/projects/iam/overview), [the contact address](https://support.google.com/cloud/answer/15549049).

**GitHub's free minutes:** this repo is public, so its tests and publishing cost nothing (GitHub counted 0 minutes for a run of 8 machines). If it ever becomes private, every run counts against 2,000 free minutes a month, and the six machines for the journeys must become one. The owner's free minutes for private repos ran out once, in December 2026, and they expect Claude to watch this. So look whether a repo is private before adding or starting anything there.

## Decisions and why

| Decision | Why |
|---|---|
| Rebuild from zero, copy nothing | The owner's wish, after the audit |
| Android's sign-in uses Google's own window on the phone, not a web page | Google refuses its sign-in page inside apps |
| The signing key is made on the owner's PC and put into GitHub by the owner | Nobody else ever sees it, Claude included |
| Every Android release waits for the owner's click on GitHub | Installed apps update themselves, so a mistake would reach everybody |
| Our Android project is written by hand, without Capacitor's own tool | The tool wants a newer Node than ours, and the few files are easy to read |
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
| 18 and over, said above the sign-in button, with "general advice, not medical" | The advice comes from guidelines for adults, and nobody should have to tap to learn it. The owner agreed on 1 January 2027 |
| One layout (the stage), six sets of colours, no blue | On 1 January 2027 the owner said that green with yellow isn't good, and asked for better ones beside it, to choose the usual one later. That is the first name in `src/platform/colour-names.ts` |
| Two ways to remove a person: pause, or delete with everything | The owner's wish. Pausing locks the whole app and can be undone. Deleting empties the server at once and the phone when it is online |
| Settings show a few signs, and the rest is one tap deeper | The owner got lost in one long list |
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
| Language, unit and digits belong to the phone, and choosing one opens the app again | Two phones of one person may differ, for example one in a gym with pounds. Opening again keeps the code simple |
| The app always starts in Arabic, also on an English phone | Arabic first is the owner's rule. One tap changes it |
| Weights are saved in grams, whatever is shown | Changing the unit never changes a workout |
| The server's project stays, with the new Google account as Owner | The owner's decision. Nothing in the app has to change, and no workout moves |
| The website first, Android after it | Every phone gets the app at once. The Android file needs a key, a Google account for installs and a test on a real phone |
| Final design choices are Claude's, after research | The owner's wish |

## What the owner said no to

Don't suggest these again. The reasons are theirs.

| No to | Instead |
|---|---|
| Copying anything from the old app | Everything new |
| Clear people or animals in pictures or 3D, also a head, face, fingers or skin | Equipment and a plain stand. Details in `DESIGN.md`, section 7 |
| The first body shape (strange), muscles that slide, and few muscles | Muscles painted on the stand, all that work, in three levels |
| Blue, looks that are nearly the same, green with yellow, and one colour in many shades | Six sets, each with two different colours on calm grounds |
| Settings as one long list of texts | Groups with signs |
| Questions about who uses the app, and tests Claude can do itself | Claude tests, and says what it found |
| Everything in one day, or two workouts a day | One workout a day. "I want a new exercise today" was removed |
| Asking after every set how it was | Only until the right weight is found |
| Tutorials that open by themselves | A button for whoever wants to learn |
| Adding forgotten days only 4 days back | Five weeks, from a calendar |
| Limits without a reason, such as "at most 4 days" | 1 to 6 days, and every limit says why |
| Arabic translated word for word, and "سجل المجموعة" | Arabic from the meaning, with the words in `DESIGN.md`, section 4 |
| Much text, crowded screens, still pictures, the ugly scroll bar | One job for each screen, colour before text, movement |
| Strict food rules, counted grams, fear of food, pushing powders | Learn teaches calmly what is known and how sure it is |
| Coaching people, or an app that needs regular work | No coaching, chat or community. Approving people is the only job |
| Paying, trials, or a linked card | Free plans only |
| Setting up Firebase by hand, click by click | One block to paste |
| A second Firebase project for the new account | The same project, with a new Owner |
| Long replies, and having to remember things | 5 lines, and Claude reminds them |

## Known problems

- The old live app has open problems. They will not be fixed there, because it will be replaced. The one exception, asked for by the owner on 1 January 2027, is closing its sign-up.
- The old website left an offline helper (`sw.js`) in people's browsers. Ours stands at the same address and replaces it. This is tested with a made-up web host and the old helper's behaviour. Look at it once more on the live address in step 9.
- Until 27 December 2026 a tap could be followed by an empty or frozen page for 5 to 6 seconds on some of GitHub's machines (8 of 120 tries), after a list had drawn all 34 small pictures at once. Without 3D it never happened, and since each frame draws one picture near the screen, it didn't happen in 240 tries (`src/stage/turns.ts`). Short standstills, up to 1.7 seconds, still happen on those machines, which have no graphics card. Why the browser stood still isn't known, and nobody saw it on a real phone. Look at long lists on a weak phone in step 9.
- On 28 December 2026 every study marked "summary" or "abstract" that PubMed gives out was read again there, and no claim in the app had to change. Most were read as an abstract, not in full. What still stands only on a search summary is marked "summary" in the docs: mostly makers' pages, company surveys and a few studies that can't be opened from here. Learn uses no fact that stands only on a "summary".
- A very fast double tap on "done" in the warm-up sets can skip two of them. The same fault was corrected for the plus and minus buttons and for finishing a set, but not here. The place: `finishWarmup` in `src/features/workout/Workout.tsx`.
- GitHub warns that the building blocks in `.github/workflows` marked `@v4` and `@v3` use an old Node. They still work. Move them to newer ones before GitHub stops them.
- Safari's engine **for Linux** sometimes crashes by itself when the connection breaks during a look for a new version (2 in 80 tries, seen in the computer's own log, inside its own libraries). Only then does `tests/e2e/engine.ts` allow a second try. Any other failure stays a failure. Not seen in a real Safari, which nobody has tested yet.
- No study was found for the pike push-up, the two-dumbbell Romanian deadlift, or the best plank time. `TRAINING.md`, section 11 says so.

## What nobody tested

- The 3D on a real phone: speed, heat and battery. Only a computer browser without a graphics card was used.
- The Android app on any real phone, Xiaomi's above all: they may stop alarms of apps in the background. Google's sign-in inside it, because Google must know the signing key first. An update there: the made-up phone needed no question, but only after being told that our app may install apps. A real phone asks that once.
- Installing the website on a real Android phone and iPhone, and from inside WhatsApp or Instagram.
- The release itself on GitHub. Building, signing and checking the signature run on every push with a key that is thrown away.
- The new app and the sketch on any real phone, or by anyone new to the gym.
- Measuring the bench with a real phone's tilt sensor, and scanning a shared code with a real camera.
- The sound, the shaking and keeping the screen on: only that they don't break anything.
- Real Safari on a real iPhone. All journeys also run in Safari's engine and in Firefox, in GitHub's Linux versions of them, but without signing in there. Safari is the strictest about windows such as Google's.
- Very old browsers: below Chrome 111, Safari 16.4 and Firefox 121 the app says that the browser must be updated. Android 8 to 13 with the Android app: only a tool checks that nothing newer is used, and it runs on made-up phones with Android 14 and 16.
- **Sync between two devices, pausing and deleting a person on the real server.** They ran against Google's test server, which uses the same rules. Signing in, becoming the owner and approving a second person were done for real.
- Sending a backup to another app from a real phone, and opening the table in real Excel.
- The Arabic, by a native speaker other than the owner. The English, by a native speaker.
- Pounds in a real gym. The steps are our choice (`TRAINING.md`, section 11).
- The exercise movements, mistakes and muscle lists, by a trainer. The food lessons, by a dietitian or doctor.

## How to test

```bash
npm ci
npm run check
npm run e2e
npm ci --prefix firebase && npm run e2e:server && npm --prefix firebase run test:setup
```

- `check`: style, 754 rule tests, build. `e2e`: 131 journeys, each on a small dark phone and a usual light one, in the built app with made-up data. GitHub runs everything on every push that isn't on `main`, the journeys split over six machines with one browser each, because those machines have no graphics card. Six more run them once in Safari's engine and in Firefox (`ENGINE=webkit` or `ENGINE=firefox`).
- `e2e:server`: 25 tests of the security rules, then 14 journeys with made-up people, one of them in English, and several phones, against Google's test server on this computer. It needs Java 25. `test:setup`: the setup tool. The pictures stand still in these journeys, because GitHub's machine has no graphics card and moving ones slowed signing in from 1 to 15 seconds there.
- `e2e` uses a build without a server, and `e2e:server` one with the test server. No test ever reaches the real one.
- On the made-up phone, Android's tool for reading the screen fails about every second time while the countdown runs, because it waits for one quiet second. The test tries again for up to 200 seconds, and taps where the button stood before, or after five failed looks where it was measured on a picture. What the tap did is always checked. Freezing the notification bar was tried and is worse.
- The Android app (`android/test/run.mjs`) runs only on GitHub: this place has no made-up phone and can't reach Google's building blocks. To see its pictures: the run's page, "android-screens", kept 5 days, one for Android 16 and one for Android 14.
- **Here in Claude's cloud machine:** all journeys together take about 35 minutes, so run only the files you touched (`npx playwright test tests/e2e/<name>.spec.ts`) and let GitHub run the rest. `npm run e2e` builds `dist-alone` first. Running Playwright directly doesn't, so build it again after each change. Wait two seconds between two runs, because they use the same port. Always test the real build, never only `npm run dev`.
- Files that GitHub's runs save can't be downloaded from that machine. So the Android job also prints its pictures as text in its log, between the lines PICTURES and END: join those lines and decode them (base64).
- Studies can be read as text at `https://www.ncbi.nlm.nih.gov/research/bionlp/RESTful/pubmed.cgi/BioC_json/<PubMed number>/unicode`, and whole free ones at `.../pmcoa.cgi/BioC_json/PMC<number>/unicode`. Wait six seconds between two.
- Playwright must stay the version that fits the browser already on that machine (1.63.0 now).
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
| `src/i18n` | Every word, and numbers with their words. `ar` is the original, `en` has the same shape. `digits.ts` makes ١٢٣. `android/app/src/main/res/values` and `values-en` hold the few words Android says itself |
| `src/features` | The screens: `setup`, `today`, `workout`, `finish`, `plan`, `share`, `library`, `lesson`, `learn`, `progress`, `past`, `account` (settings and backup), `people` (signing in, waiting, the person's page, the owner's list) |
| `src/ui` | Shared pieces, icons, colours (`styles/base.css`) |
| `src/platform` | Sound, shaking, keeping the screen on, sharing, files |
| `offline` | The website's offline helper (`sw.js`) and what fills in its list of files |
| `icon` | The icon's drawing. `node icon/make.mjs` makes all sizes |
| `android` | The Android app around the page. `app/src/main/java`: one class for each part (alarm, reminder, updates, notifications, the window). `key.sh`, `build.sh`, `signed.sh`, `facts.mjs`: for a release. `test`: the made-up phone |
| `news.json` | One sentence about what is new, in Arabic and in English, shown with the update |
| `src/app` | Which screen is open, and fresh data for all of them |
| `tests/unit`, `tests/e2e`, `tests/server` | Rule tests, journeys in a real browser, and journeys with a server. `tests/unit/measures` checks every lesson sentence against the model |

## How to release and update

- A push to another branch than `main` publishes nothing, it only starts the tests. A tag that begins with `v` starts an Android release.
- **Any push to `main` rebuilds and replaces the live website** (`.github/workflows/deploy.yml`). Always ask the owner first.
- For documents only, put `[skip ci]` in the message of the last commit pushed. GitHub then doesn't start the build. Done once on 24 December 2026 with the owner's yes. Still ask first each time.
- **Website:** raise the number in `package.json`, write `news.json`, merge into `main`. People get it by themselves the next time they open the app.
- **Android:** the same number, then a tag like `v1.0.1` on `main` (`.github/workflows/release.yml`). All tests run, then GitHub waits for the owner's click, then every installed app finds the update. The file and its facts stand under Releases on GitHub.
- There are no releases yet. **Before the first one, with the owner, in step 9:**
  1. The website is out, and the new Google account is the only owner (step 9).
  2. The block of "The server" with the word `key`. It makes the signing key in `~/Keys/training-log` and lets the Android app sign in. The long number after RESULT is public: write its second part into `android/key.sha256`.
  3. On GitHub: Settings, Environments, a new one named `release`, Required reviewers: the owner. In it a secret named `ANDROID_KEY` with the whole text of `for-github.txt`. The owner pastes it there, never into a chat.
  4. A copy of `~/Keys/training-log` on a USB stick.
  5. Google's limited distribution account, made with the new Google account at https://developer.android.com/developer-verification/guides/limited-distribution . Read on 28 December 2026: free, open since August 2026, no ID document. It wants two-step sign-in, a payments profile with the legal name and address, and a contact address. At most 50 phones, and each is approved by a code or link and a yes on that phone. Our package `io.github.teytannz.traininglog` and the second long number after RESULT are registered there, and an APK signed with the key proves that it is ours. **Whether it is needed yet depends on the country:** the checks run in Brazil, Indonesia, Singapore and Thailand since 30 September 2026, and spread to all countries over several months from January 2027. Google gives no date for files from a website. Without the account, each phone needs a one-time setting with a day of waiting, and **without that setting updates fail too**.
  6. After the first release, write `true` for `RELEASED` in `src/config.ts`, so the website offers the download.

## Back up and restore

- **Code and docs:** GitHub holds everything. A second copy is a `git clone` of the repo.
- **Old app's data:** it has an export and an import in the app. It will not be moved to the new app.
- **New app:** account, "نسخة احتياطية", "احفظ نسخة" saves `training-log-<date>.txt`. To bring it back: the same page, "استرجع نسخة". On a new phone: "عندي نسخة احتياطية" under the first question. The file format is in `src/domain/backup.ts`, its checks in `check.ts`. If the format ever changes, raise `FORMAT` and keep reading the old one.
- **Signing key:** `~/Keys/training-log` on the owner's PC, plus a USB stick. Without it no phone can be updated again, only installed anew.

## Accounts and keys (places only)

| What | Where |
|---|---|
| Code, website hosting, builds | GitHub, `TeytannZ/training-log` |
| Old app's Firebase project | `training-log-eb31b`, in the owner's old Google account. Its public settings are in the old app's `src/App.jsx`, on `main` (commit `f4b416b`) |
| New Firebase project | `training-log-app-ba6619`. The new Google account is its only Owner. Its public settings are in `src/config.ts`. There is no secret key. GitHub or Google may send a warning about a "Google API key" in this repo: Firebase's own key is meant to be public (`SPEC.md`, link 32) |
| Android signing key and its password | Not created yet. Will be in `~/Keys/training-log` on the owner's PC, on a USB stick, and in GitHub as `ANDROID_KEY` in the environment `release` |
| Google account for Android installs (limited distribution) | Not opened yet. Opened by the owner |

## Places the app writes to

The old app keeps its data in the browser's storage for the website, and in its Firebase project. Nothing has been installed on the owner's PC by this project. The setup block writes only into `~/Testing/training-log`: the code, Node if the PC has none that fits, Google's tool and its sign-in. All of it is safe to delete after `clean`. The new app keeps everything in the browser's storage under the name `training-log` (IndexedDB). Four small notes stand in the browser's `localStorage`: `choices` (language, unit, digits), `colours` (the chosen colours), `training-log-install` (how often we asked to install) and `training-log-reminder` (Android only). The files for opening without internet are in the caches named `training-log-app-…`. Clearing the browser's data for the site deletes it all. The Android app keeps the same things inside itself, plus the chosen language, the running rest, the reminder and a downloaded update. Uninstalling removes everything. The signing key's folder `~/Keys/training-log` is the only thing on the PC that must be kept. With a server, Google's sign-in is kept there too (`firebaseLocalStorageDb`), and everything except an open workout also stands in the person's records on the server. The shape is in `SPEC.md`, "Server records". Backups and tables go only where the person saves them, usually Downloads, and are safe to delete.

## Check later

| When | What |
|---|---|
| Before the first Android release | Read Google's rules again (links 9 and 10 in `SPEC.md`). They change through 2027 |
| When the new app is live and the owner agrees | Delete the **old** app's Firebase project `training-log-eb31b` (never `training-log-app-ba6619`) and the branch, once it is in `main`. There are three branches now (`main`, this one, and the copy `claude/great-brown-k2g20s`, which the owner may delete at any time), no releases and no tags |
| With the next change of code | Newer parts exist: the letters (readex-pro 6.0.2), vite 8.4.6, oxlint 1.100.0. Looked up on 1 January 2027. None is urgent |
| From January 2027, before Android files are given to anyone | Has Google's check of app makers reached the owner's country? "How to release and update", number 5 |
| Once a year | Does the app still install on new phones, and is everything still free? |

## Open questions for the owner

1. Later: can a trainer look at the exercises once, and a dietitian or doctor at the food lessons?
2. Later: should the food section show a quotation? It isn't in the sketch.
3. The address for the privacy page: the owner will give a separate one. Until then the page names GitHub only.
