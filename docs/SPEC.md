# Training Log: spec for the new app

Status: **approved by the owner on 23 December 2026 (tenth draft).** What is built so far is in `STATUS.md`.
Last changes: the whole stand is shown in every exercise, muscles have three levels, every lesson sentence is measured against the model, and the last set opens one clear finish screen.

The training advice and its sources are in [`TRAINING.md`](TRAINING.md). Food, muscle and rest lessons are in [`LEARN.md`](LEARN.md). The rules for screens and Arabic wording are in [`DESIGN.md`](DESIGN.md). A clickable model is in [`sketch/`](sketch/README.md).

This app is written from zero. No code, text, training plan, exercise list, photo or design from the old app is reused.
Lines marked **(my call)** are decisions I made for you. Change any of them.

## 1. What it is, in one paragraph

A private gym logbook for you and the people you approve. You open it, it shows today's workout, and you record each set in two taps. If someone has no plan, a few short questions help them choose one. It finds the right weights for each person, remembers what they lifted last time, says what to try today, times the rest, and shows whether they are getting stronger. It works with no internet. The website is the main app: people install it from the browser and it opens like any other app. An Android file is an extra for people who want the rest alarm on a locked phone.

## 2. What must be true when it is finished

1. Recording a normal set takes two taps or fewer, with one hand.
2. Nothing you record is ever lost: not by closing the app, a dead battery, no internet, or a second phone.
3. The rest alert sounds on time with the phone locked in your pocket.
4. Nobody gets in unless you approve them.
5. A person can install the app from a button that works, it opens without a browser bar, nobody stays on an old version by accident, and an update never locks anyone out.
6. It costs nothing to run.
7. A person who has never trained can go from opening it to their first set without asking you anything.
8. It keeps working for months without you touching it (section 9, "Low upkeep").

**What would make it a failure even if it works:** it feels slow between sets, it is cluttered, it says "saved" when it isn't, or it nags.

## 3. What the research says, and what we do about it

| Finding | What we do |
|---|---|
| About two thirds of health and fitness apps are dropped within 90 days, and the effort of typing in data is one of the reasons. [1][2] | Weight and reps are already filled in from last time. You only change what is different. |
| People short of breath and using one hand change the wrong set by accident (one user's review). [3] | Finished sets are locked. You tap one to edit it, and every action has Undo. |
| Hiding text labels on buttons made an app harder to use, while clear, bold key actions were found faster. [4] | One main button on each screen, always with words. |
| Doing some training regularly matters more than a complicated program. [5] | Plans to compare, with reasons. A missed day is never punished, and there are no streaks. |
| Resting more than 60 seconds helps muscle growth a little. Beyond about 90 seconds there was no clear extra gain. [6] | Default rest is 90 seconds for small exercises and 150 for big ones **(my call, longer to keep strength up)**. You can change it. |
| Adding reps and adding weight both work. [7] | "Reps first, then weight" suggestions (section 6). |
| Formulas that guess your one-rep maximum get unreliable above about 10 reps. [8] | The estimate is shown only for sets of 10 reps or fewer, and is labelled "estimate". |
| Beginners are usually told to start light and adjust by how many reps they had left. Most sources suggest leaving 1 to 3. [17] | We never guess a weight from age or body size. The app finds it from the person's own first sets (section 6). |
| Google is bringing in developer checks for Android apps worldwide from January 2027. A free account covers up to 50 approved devices, with no ID document. [9][10] | We use that free account. See section 9. |
| Firebase's free plan has no file storage and refuses to host Android app files. [11][12] | No photo uploads. The app file sits on GitHub. |
| Standard phone reminders fire at most once every 9 minutes while the phone sleeps. [13] | The rest alert uses Android's alarm-clock function through a small part we write ourselves. |
| The well-known free exercise photo set says its photo rights are unclear. [14] | We don't use it. We draw our own 3D equipment and movement lines (section 7). |
| Hevy opens a new account on an empty workout page, Strong shows example plans without explaining them, and Fitbod explains its plan but then shows a paid trial with no visible way to close it. (One student's audit with screenshots.) [18] | The first screen helps you choose a plan, explains it, and nothing is ever locked. |
| Update prompts should let people choose the moment, and block only for real danger. [19][20] | One popup, never during a workout (section 9). |
| Hidden or decorated scroll bars make people miss content. [21] | Short pages first, then a thin, calm scroll bar (section 8). |

Limits of this research: I read the Android developer pages and the exercise set's own page directly. The rest comes from search summaries of the sources, not the full papers.

## 4. People and access

- **Owner:** you. You approve or remove people.
- **Member:** someone you approved.
- **Waiting:** someone who signed in and is not approved yet. They see only a "waiting for approval" screen.

How someone gets in: they open the website, sign in with Google and appear on your People screen. You tap Approve. No codes and no typing email addresses. **(my call)** Google's window is used, not a page change, because a page change does not work in today's browsers for a website outside Firebase [30].

Before signing in, one tap shows what is kept about a person: name, email, workouts, who can see them, how to delete them, and that the app is for adults. One line above the button says it without a tap: the advice is general and doesn't replace a doctor, and the app is for adults of 18 or over. The whole text is the page `public/privacy.html`, which Google's sign-in links to.

**Removing someone** has two ways, in the list of people:
- **Pause:** the server refuses them at once, and their app locks the next time it reaches the internet. Then no screen opens any more, not even without internet: no workout, schedule, exercise or lesson. They see only that their access stopped. Nothing is lost, and "Allow access" opens everything again. They can still save a file with their own workouts, or delete them. Their name and email stay, so they can't simply ask again.
- **Delete with everything:** the app asks once more. Then name, email, schedule and workouts are deleted from the server at once, and their phone empties itself the next time it reaches the internet. It can't be undone. Only the word "deleted" stays under their account number, so that every phone of theirs learns it. They may ask again like someone new, and come in only if you approve.

**What no app can do:** reach a phone that stays offline (it goes on until it is online once), or a file they saved before. That file is theirs, in their phone's downloads. It opens only inside the app, for someone who is let in. Read as plain text it shows only their own workouts. Google's sign-in list keeps their name and email until you delete them there (`MAINTENANCE.md`).

**There is no coaching.** Nobody has to send plans or check on anyone. The app never shows you other people's workouts, and members never see each other. (As owner of the Firebase project you could still open the raw data on Google's website. The app tells people this.)

**Helping someone when you are together:** open a plan, tap Share, and they scan the code from your screen (or open the link). They get their own copy of the plan. Your weights are not included, because theirs will be different. Anyone can share a plan this way, and it needs no server feature.

## 5. Screens

Four tabs, always with words: **اليوم (Today), جدولي (My schedule), تعلّم (Learn), تقدّمي (My progress).** The account opens from the icon at the top of Today. Every screen follows `DESIGN.md`.

**First time.** A short intro with a barbell, which can be skipped (`DESIGN.md`, section 8). Then four short questions, one per screen: trained before, days a week (1 to 6, 3 is already chosen), where you train, and a health check. People who have trained before get one more, about recovery, before the days question. **The day numbers are coloured by the answers:** green is the best fit, grey is fine, red is too much for now, each with a word on the button. Every number can still be chosen. Then **one** suggested schedule with its reason, and "show other schedules" for those who want to compare. Always a way out: "I already have a schedule". Details in `TRAINING.md`, sections 1 to 3.

**Today.** The date, the workout's name, which workout of the week it is ("workout 3 of 4 this week"), when you last trained, its exercises, and one button: Start. No question comes after Start. If a workout is unfinished, the button says Continue. "Change today's workout" (غيّر تمرين اليوم) offers another workout, a lighter one, a rest day, or "I trained and didn't log it". On a rest day the screen says why and when the next workout is, and training anyway is one tap. How it chooses: section 6, "Which workout is today".

**Warm-up.** Every workout opens on it: 5 minutes of walking with a clock, then lighter sets inside the first exercise. It can be skipped after seeing the reason. Rules in `TRAINING.md`, section 7.

**Before an exercise.** **The lesson never opens by itself.** The first time, its button stands out: "First time? See the movement" (أول مرة؟ شاهد الحركة). Ignoring it needs no tap at all. Later it is a quiet "How do I do it?" that is always there. A switch in the account turns the first-time offer off. Exercises that need a helper always show that one line in red on the workout screen.

**Workout.** One exercise, and only these things: the moving picture, the name, the sets, "How do I do it?", "Machine not available?" (only before the first set), the weight, the reps to aim for, and one button for after the set: "I finished set 1" (أنهيت المجموعة 1). The weight box is green at the suggested weight, with its reason, and turns red after a big jump. Tapping a number opens a number pad. An exercise held for time, like the plank, has a counter instead: start, hold, finish. The seconds really held are saved.
- Behind the three dots: swap the exercise, skip it, change order, add a set, mark a warm-up, write a note, correct an earlier set, end the workout.
- "Machine not available?" asks one question: busy now, can't find it, or my gym doesn't have it. Each answer leads to one clear next step (`TRAINING.md`, section 8).
- "How do I do it?" is a short 3D show that plays by itself, one movement and one sentence at a time: seat and grip, the movement, breathing, angles, the working muscle. Then the common mistakes, each wrong and then right (`DESIGN.md`, section 7). It can be paused, moved by hand and replayed. If the phone is set to reduce motion, it waits for taps. "Measure the bench with my phone" is on the bench card, with your own saved settings.

**Rest.** Starts by itself. A large clock fills the picture's place. Below it is the only thing to check, asked as a question: "How many reps did you do?" (كم تكراراً لعبت؟), already filled in, with minus and plus. The main button starts the next set or names the next exercise. "Add 30 seconds" is under the clock. Undo is at the top. Only while the app is still finding a person's weight for that exercise, usually one or two sets, this screen also asks "How was the weight?" and says why. After that it never asks again, except in the cases in section 6.

**Finish.** Finishing the last set opens it at once, with no screen between. "You finished today's workout" (أنهيت تمرين اليوم), today's muscles, one line for each exercise with its sets, reps and weight, this week's count, the next workout, and one button: Done (تم). Tapping an exercise corrects its reps. Undo is at the top. You can finish early: finished sets are kept, and a workout with no finished set is not counted.

**My schedule.** This week with real dates: a tick for days you trained, an outline for what is expected next, nothing for the other days. A missed day is never red. Tapping a day shows its exercises, or "I trained and didn't log it" for a day that passed. The expected days move by themselves when your week changes. Three buttons below: change the schedule, share it, all exercises. The editor and your own exercises are inside. Search finds gym names and formal Arabic names.

**Learn.** 21 questions in 7 numbered rounds of 3. The screen always shows which rounds are done, and the button promises new questions. No question repeats until all are used. After the last round it offers the ones you got wrong. Each one says "your turn, choose an answer" and waits: the button stays grey until something is chosen, the choice can be changed, and "I don't know" is always there. Then it says right or wrong, with one picture and two sentences. A round ends with three things to remember. Four topics can also be opened one by one: food, supplements, muscles, rest. "How do we know?" shows how sure we are and who paid when it matters. No counting, no targets, no goal weight. Rules, evidence and the lesson list are in `LEARN.md`.

**My progress.** One sentence ("Your bench went up 10 kilos in two months"), one chart, and the days trained this month. Any other exercise can be chosen. Best numbers, sets for each part of the body and past workouts are one tap deeper. Every past workout can be opened, corrected or deleted. How progress is measured is in `TRAINING.md`, section 13.

**Settings.** A short first screen with signs: my account (sign out, delete my account), people (owner only), your training (gym equipment, first questions, lesson offer, reminder on Android), colours (six sets, and light, dark or like the phone), language (language, kg or lb, digits 123 or ١٢٣, first day of the week), backup, installing, the intro. Each shows what is chosen now. Language, unit, digits and colours belong to this phone, not to the account. The app always starts in Arabic, with kilos and 123. A button on the first screen and on the sign-in screen offers English.

## 6. Rules

**Finding each person's weight.** The first time someone does an exercise, the app says to start light: the empty bar, the lightest dumbbell or the lightest machine setting. If even that is too heavy, it offers an easier exercise. After each set it asks "How was the weight?" and sets the next one. Under the question it says what "right" means: one or two reps left. Four simple words are easier to answer than counting spare reps.

| Answer | Next weight |
|---|---|
| Heavy (ثقيل), or they missed the low number of reps | about 10% less, at least one step |
| Right (مناسب) | stays the same: this is their weight, and the question stops |
| Light (خفيف) | about 5% more, at least one step |
| Very light (خفيف جداً) | about 20% more, at least two steps |

Skipping the question changes nothing, and they can always type another weight. Weights always match what their gym has. **When the question comes back:** a new or replacement exercise, a break of three weeks or more (the app also suggests about 10% less), or missing the low number of reps in two workouts in a row. Otherwise the app works from the weight and reps it already has. The percentages are **(my call)**, chosen to be careful, and not taken from one study.

**Suggestion for today**, once the weight is known. Each exercise has a rep range, for example 8 to 12.
- All sets reached the top number last time: suggest the next weight step and start again from the low number.
- Below the low number in two workouts in a row: suggest about 10% less. If it happens in most exercises, offer an easier week or more rest (`TRAINING.md`, section 2).
- Otherwise: same weight, one more rep.
- It is always only a suggestion, with the reason shown. It never changes your plan. **(my call)**

**Weight steps.** 2.5 kg by default, 1 kg for small dumbbell exercises. Changeable per exercise. Weights are stored in grams, so switching between kg and lb never spoils old numbers.

**Exercise types.** Weight and reps, bodyweight (with optional added weight), assisted, and timed (plank).

**Which workout is today.** Workouts are never tied to weekdays. The app looks at what you really did and offers the workout you did longest ago. **(my call, evidence in `TRAINING.md`, section 10)**

| What happened | What the app does |
|---|---|
| Missed days, moved days, rested more | The next workout waits. "We continue where you stopped." Nothing is lost and two workouts are never pushed into one day |
| Skipped one, or changed the order | The one left out comes next |
| Same muscles trained yesterday | Shows rest, says why and when the next one is. "I want to train today" still works |
| Trained more than planned | Counted. Once the week is done, more is called extra, not a duty |
| Trained without logging | "I trained and didn't log it" opens a calendar of the last five weeks. Tap the day, then the workout. The plan moves on. Undo is one tap. The app offers this by itself only when more than two days passed |
| Already trained today | **One workout a day.** No second one can start until tomorrow. "Why?" gives the reason and says it is our choice, not a rule of science |
| Stopped before the end | It counts. "Finish what is left" opens only the remaining exercises, today only |
| Did an exercise and forgot to write it | "Add an exercise you forgot" joins it to today's workout. It is not a second workout |
| Away 3 weeks or more | "Welcome back", weights about 10% lighter, then built up again |
| Changed the plan or number of days | Starts from what is most rested. Weights and history stay |

**Not forgetting comes first.** Every set is saved at once, and a workout left open closes itself and counts. So there is rarely anything to add by hand. A reminder on training days exists on the Android app only, and it is off until the person turns it on. **(my call, evidence in `TRAINING.md`, section 12)**

A day holds one workout, so a day that already has one can't take another, and neither can a future day. Weights from memory are never asked for and never change a suggestion. They can be added by hand.

The week starts on Sunday, or on the day chosen in the account. No streaks. The only count is "3 of 4 this week".

**Personal bests.** Heaviest weight, and best estimated maximum from sets of 10 reps or fewer. Warm-up sets never count.

**Weekly sets per muscle.** A set counts 1 for a main muscle, one half for a helping muscle and nothing for one that only keeps you steady. Which muscles each exercise works is in `TRAINING.md`, section 11.

**Health.** The app gives general training information, not medical advice, and says so before signing in. Accounts are for adults of 18 or over **(my call, because the guidelines used are for healthy adults)**.

## 7. Content, all new

- **Exercises:** 34 are ready, enough for every plan. The aim was about 80, and more can be added later, one at a time. People can add their own meanwhile. **(my call: each one needs full setup, position, mistakes, safety and a measured movement, and careful beats many.)** What each must contain is in `TRAINING.md`, section 4. All written new.
- **Pictures: no people and no animals, anywhere.** The app draws the equipment in 3D, and a plain ivory stand like a tailor's, shown whole in every exercise. Every working muscle is painted on it and never leaves its place: coral for the ones that work most, peach for the ones that help, striped sand for the ones that keep you steady. Never a head, neck, face, fingers or skin. The exact rule is in `DESIGN.md`, section 7. This suits everyone, also people who avoid pictures of living beings. The engine and movements were written for this project (`sketch/engine.js`, `sketch/moves.js`). An exercise is a few positions and one measured movement for each sentence, so adding one takes about 30 to 40 lines, not new artwork.
- **Muscles in words and in a still picture.** Each exercise names its muscles under its title. A tap shows them from the front and the back. Today's list shows all of today's muscles together.
- **Licence:** everything is drawn by our own code, so there is nothing to credit. The body model of the seventh draft is gone.
- **Size and battery:** about 30 KB of code instead of the earlier 200 KB body. One moving picture at a time, stopped when the page is hidden. **Not yet measured on a real phone.** If it is too slow on the owner's phone, we make ready-made still and moving pictures from the same model.
- **Checked one by one** against the text, from the side and the front. You can report any that look wrong. A trainer's look is still the best check.
- **Stored inside the app**, so they work with no internet.
- **Your own exercises** can use a movement from the library or none.
- **Plans:** 1, 2, 3, 4, 5 and 6 days, for a full gym, dumbbells or no equipment, listed in `TRAINING.md`, section 3. First-timers get fewer, easier exercises, mostly machines when they have them.

## 8. Look

- **One layout, the stage, in six sets of colours:** charcoal (the usual one for now), pine, mint, berry, violet and coffee, each with two different colours on calm grounds (`DESIGN.md`, section 2). No blue. Each has a light and a dark version that follows the phone. The owner asked for them on 1 January 2027 and will choose the usual one later.
- Colours, letters, sizes, button places and wording rules are in `DESIGN.md`.
- **Scrolling:** workout screens never scroll, even on small phones. Elsewhere the scroll bar is thin and quiet and never moves the page. The main button never covers what you are reading.
- **Contrast:** at least 4.5 to 1 for all text, checked by an automatic test.
- **Right to left** from the first line of code. Numbers with units never get jumbled. Arrows flip; clocks, check marks and charts over time don't.
- **Works with** screen readers, larger system text and reduced motion. Colour is never the only signal.
- **Every screen** has designed empty, loading, offline and error states. Errors say what happened and what to do.

## 9. How it is built

### Approaches considered

1. **One codebase for website and Android, with a small native part for the rest alert (chosen).** Every screen can be tested in a real browser here. One fix reaches both.
2. **Separate native Android app plus a website.** Slightly smoother on Android, but everything is built and fixed twice.
3. **Flutter for both.** Good on Android, but its web version is heavier to load, and Arabic text and screen readers on the web need extra care. This comparison is my judgement, not a measured test.

### Parts

- **App:** TypeScript, React, Vite. **Android:** Capacitor. **Tests:** Vitest, Playwright, Firebase's local emulator.
- **Backend:** a brand-new Firebase project on the free Spark plan. Google sign-in and Firestore only.
- **Website:** GitHub Pages. **Android file:** GitHub Releases, built and signed by GitHub Actions.

### Folders

```
src/domain/     training rules only: no screen, no internet, fully tested
src/data/       phone database, sync, backup
src/platform/   differences between Android and web: alarm, sign-in, sharing
src/features/   one folder per screen: today, workout, plans, progress, me, people
src/ui/         shared buttons, colours, letters
src/content/    exercises, starter plans
src/i18n/       ar, then en
android/        the Android project and the rest-alarm part
firebase/       security rules and their tests
docs/           STATUS, SPEC, TRAINING, LEARN, DESIGN, MAINTENANCE
```

Rule: screens never talk to Firebase directly, and `domain` depends on nothing. No file over about 300 lines.

### Saving and sync

- The phone's own database is what the app reads and writes. Every tap is saved there first, so the app never waits for the internet.
- Each workout, plan and custom exercise is a separate record with its own ID and change time. Two devices adding workouts can never overwrite each other.
- If the same record was edited on two devices, the later edit wins and the earlier one is kept for 30 days, with a Restore button, on the device that noticed it. Notes and Learn answers of both are joined instead. An open workout is never replaced.
- Changes wait in a queue until the server confirms them. The app shows one honest sentence: where the workouts are, and what to do if they are not in the account yet.
- Only changes since the last sync are downloaded, with a small overlap so none is missed.
- An unfinished workout stays on the device where it was started. **(my call)**
- Deleting marks a record as deleted, so it does not come back from another device.
- If another phone has a newer version of the app, only the sync waits for the update. Nothing is overwritten.
- Signing out tries to send first, warns if something would be lost and offers a copy, then clears the phone. One account's data can never reach another account.
- **Backup:** one text file, `training-log-<date>.txt`, saved on the device or sent elsewhere. It ends with .txt because browsers share that kind for sure [27]. An open workout is closed in the file, and deleted ones stay out.
- **Bringing a backup back:** the whole file is checked first, and anything strange refuses all of it. The app shows how many workouts are new, then adds them in one step, all or nothing. It never deletes. If both have the same workout, the later change stays. A workout deleted on the phone comes back. Schedule and settings come from the file only on a phone where nobody trained yet. A new phone offers it before the questions.
- **CSV for spreadsheets:** one line for each set. A name can't turn into a formula [28].
- **Asking the browser to keep the data:** done once a workout is finished. Browsers may say no, and Safari can delete a website's data after seven days without a visit unless it is on the home screen [29]. So the backup matters.

### Low upkeep

You asked for a finished app you don't have to keep fixing. So:

- The only regular job is tapping Approve for a new person.
- Everything important is inside the app: exercises, 3D pictures, plans and letters. No outside service can break it by changing.
- Once someone is approved, the app keeps working on their phone even if the server is unreachable.
- No timed jobs, no AI service, nothing that expires each month. Versions of all parts are fixed, so nothing changes by itself.
- Anyone can export their data to a file, so nobody is stuck if you stop.

**What I can't promise:** Google can change its Android rules or Firebase's free plan, and a very old app can stop installing on new phones. Expect a small update now and then, perhaps once a year. That is my estimate, not a guarantee.

### Free limits

Firebase's free plan allows 50,000 reads and 20,000 writes a day and 1 GB of data [11]. Read on 24 December 2026: one free database for each project, and the count starts again around midnight Pacific time. No payment card is linked, so nothing can ever be charged [31]. Expected use is around 100 reads and 20 writes per person per day, so 50 people use about a tenth of the reads and a twentieth of the writes. This is an estimate. If a limit is ever reached, the app keeps working on the phone and syncs the next day.

### Server records

```
members/{user}                    name, email, status: waiting / approved / removed / owner / deleted, asked, decided
users/{user}/records/{kind}_{id}  v (shape), changed (on the phone), at (the server's clock), data (text)
```

`kind` is workout, plan, own or settings. One list instead of four means one question to the server instead of four. The owner is the person whose status is `owner`. Only the owner's own Google account can set that, from outside the app (`firebase/setup.mjs owner`).

### Security

- Rules on the server decide everything. The app hiding a button is never the protection.
- Default is no access. A member can touch only their own records and only while approved. The owner can see the list of people and approve, pause or delete them, but cannot read their workouts through the app. Only after marking an account as deleted, which can't be taken back, may the owner's app fetch its records, to delete them.
- Nobody can approve themselves or become owner. The owner's record cannot be changed from any app.
- Every write is checked for shape and size.
- Every rule has a test for "allowed" and a test for "refused", and publishing is blocked if one fails.
- The Android app's phone backup is off, and all connections are encrypted.
- No ads and no tracking.

### Rest alert on Android

The app sets an Android alarm for the exact end time, and shows a notification counting down with Skip and 30 seconds more, the same 30 as in the app. It rings and vibrates when the phone is locked or another app is open. With our app on the screen, the page rings by itself. A tap on Skip or 30 seconds more counts even if Android closed the app meanwhile. The app then opens on the workout, not on the first screen. On the website, the alert works only while the page is open, and the app says so.

### Installing the website

A website cannot hide the browser's bar by itself. Browsers remove it only when the person installs the site. We tested the old live site on 23 December 2026: Chrome found nothing wrong with it, so it could already be installed, but the app never told anyone.

- **No extra app is needed.** We never send people to a third-party "website to app" program. It would see their data and could disappear.
- **When we ask:** on the first visit, before signing in, because signing in first and installing later can mean signing in twice on iPhone. "Continue in the browser" is always there. We ask once more after the first finished workout, then only in the account screen. **(my call)**
- **Android (Chrome, Edge, Samsung):** our own Install button opens the phone's question. Done.
- **Xiaomi phones:** they can block the icon without a message. "The icon didn't appear?" explains the permission to turn on. [24]
- **iPhone:** Apple allows no button, so we show three steps with pictures.
- **Computer:** Chrome or Edge. Firefox on Linux may not offer it, so we say so.
- **Links opened inside WhatsApp or Instagram:** these can't install, so we show "Open in Chrome" or "Open in Safari". Needs testing on real phones.
- Once installed, the app hides the Install button and never mentions it again.

### Updates

The rule: **an update may ask for a moment, but it may never take the app away.**

1. The app looks for a new version when it opens and when the internet returns. If the check fails, nothing happens and nothing is shown.
2. It downloads everything quietly, in the background. The version you have keeps working the whole time.
3. **The message appears only when the new version is completely on the phone.** So losing the internet after seeing it changes nothing. If a download is cut, it starts again later without a word.
4. **Website:** the new version is used by itself the next time the app is opened, with no question. The message is only for people who keep the app open. So nobody stays behind.
5. **Android file:** the message returns each time the app opens until it is installed.
6. Never during a workout. It waits until the workout is finished.
7. "Later" always works, even for important updates. If an old version can no longer talk to the server safely, only the sync pauses: "Sync is waiting for the update". Training and saving on the phone continue.
8. The first version that changes the shape of the saved data must keep a copy of the old one until it has worked once. Nothing has changed the shape so far.
9. **Website:** each file is checked against its fingerprint, and one that is already on the phone isn't downloaded again. **Android file:** the same check, a cut download goes on where it stopped, and Android refuses a file that isn't signed with our key.
10. What is new, in one short sentence, stands in `news.json`. Empty: the message says only that the update is ready.

### Android file and Google's new rules

- The Android file is an extra. The website is the main app (see "Installing the website"). Approved people see a Download button in their account. The file itself is on GitHub, where anyone with the link could fetch it, but it is useless without your approval.
- **Updates:** see "Updates" above. The Android file follows the same rules.
- On Android 12 and later, an app may update itself without the system's question if certain conditions are met [22]. We build for that. Where the phone doesn't allow it, the person confirms once with a tap. The first install always needs their permission.
- If the phone asks for a confirmation, it is one tap, and only after the file is fully downloaded and checked.
- Files are downloaded on Wi-Fi by themselves. On mobile data the app waits, and after 3 days it asks and shows the size. **(my call)**
- **Google's rule change**, read again on 28 December 2026: the checks run in Brazil, Indonesia, Singapore and Thailand since 30 September 2026. From January 2027 they spread to all countries and ways of installing, over several months [10]. There is still no exact date for files downloaded from a website. After that, apps from unregistered developers need a one-time setting with a one-day wait on each phone. Where that setting is off, updates of such an app fail too [9].
- **Installing an update:** an app may not open itself again, so after an update a notification says "the app was updated" and opens it.
- **Reminder on a training day:** Android only, off until the person turns it on. It may come some minutes late, which costs less battery.
- **What the app asks for:** notifications at the first rest, exact alarms, installing its own updates, internet. Nothing else.
- **Our answer:** you open Google's free "limited distribution" account. It needs a Google account with 2-step sign-in and a payments profile with your legal name and address. It has no fee and asks for no ID document. The app's name and the signing key's public number are registered there. Each person's phone is then approved once through a link or QR code. The limit is 50 devices. This is for people you know, which is how you plan to use it.
- **If you ever pass 50:** nothing has to be rebuilt. Extra people use the website, which they can add to their home screen. It has everything except the alarm on a locked phone. Google also has a full developer account without this limit, but you can ignore it unless you need it.
- The signing key must be kept safe. If it is lost, installed apps cannot be updated.

## 10. Not in the first version

Coaching, seeing other people's workouts, public community, ratings, chat, food or calorie tracking, body weight goals, photos and videos of your own, smart watches, AI plans, iPhone app, Windows or Linux programs. iPhone, Windows and Linux people use the website.

## 11. Order of work

1. Project, look, right to left, tests and automatic checks
2. Training rules, with tests
3. Phone database, today, warm-up, workout, missing machine, rest
4. The intro, the questions, plans, sharing by code, library, 3D guide, Learn
5. Progress, backup
6. Sign-in, approval, sync, security rules
7. Android app, rest alarm, updates
8. English
9. Check on real services with you, then merge into main and publish (last, the rest is done)
10. `docs/MAINTENANCE.md` and the "start here" pointer in `CLAUDE.md`

## 12. How we know it works

- **Rules:** tests for every line in section 6, every row of the "Which workout is today" table, and every plan rule in `TRAINING.md`.
- **Exercise content:** an automatic check refuses an exercise with a missing setup, mistake, substitute, safety level or source.
- **3D guide:** a test that measures the model against every sentence of every lesson, tests that the picture really moves, that the lesson never opens by itself, that a muscle keeps its place in every position, that every exercise names its muscles, that every mistake is followed by its fix, and that everything still works without 3D and with less motion.
- **Updates:** tests for a new version, a refused update, internet lost before, during and after the download, and a popup held back during a workout.
- **Installing:** a test that Chrome finds no install problem, on every build.
- **No lost data:** tests that close the app mid-set, go offline, use two devices, fill the storage, and break the server.
- **Security:** allowed and refused tests on the local Firebase emulator.
- **Screens:** whole journeys in a real browser in Arabic and English, light and dark, on small and large phones, with accessibility checks.
- **Android:** built and started on an emulator by GitHub.
- **Only you can test:** installing the website on a real Android phone and iPhone, Google sign-in on a real phone, the alarm while locked, installing and updating, and Google's device approval. You get a short checklist.

## 13. What you will need to do

1. Approve this spec.
2. Done, and the project stays with the new Google account: paste one block on your PC, sign in on Google's page, and send me the RESULT. It makes the free Firebase project, the rules and Google sign-in. What it prints is not secret [32].
3. Sign in to the app once, then paste a second block that makes you the owner.
4. Save the signing key in GitHub's secrets and keep a copy.
5. Open Google's free limited distribution account.
6. Test on your phone for about ten minutes.
7. If you can, ask one qualified trainer to read the exercise texts once, and a dietitian or doctor to read the food lessons once.
8. Read the Arabic once and tell me any word that sounds odd.

## Sources

1. [When and why adults abandon health apps, JMIR 2024](https://www.jmir.org/2024/1/e56897)
2. [Factors behind continued fitness app use, 2025 review](https://link.springer.com/article/10.1007/s11301-025-00537-1)
3. [Setgraph user reviews, App Store](https://apps.apple.com/us/app/id1209781676)
4. [Google's research on expressive design](https://design.google/library/expressive-material-design-google-research)
5. [American College of Sports Medicine, 2026 resistance training guidelines](https://journals.lww.com/acsm-msse/fulltext/2026/04000/american_college_of_sports_medicine_position.21.aspx)
6. [Rest between sets, 2024 meta-analysis](https://www.frontiersin.org/articles/10.3389/fspor.2024.1429789/full)
7. [Adding load or adding reps, 2022 trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC9528903)
8. [Accuracy of one-rep maximum formulas, 2026 preprint](https://arxiv.org/pdf/2603.17495v1.pdf)
9. [Android limited distribution accounts](https://developer.android.com/developer-verification/guides/limited-distribution)
10. [Android developer verification in 2027](https://developer.android.com/blog/posts/android-developer-verification-2027)
11. [Firebase prices and free limits](https://firebase.google.com/pricing)
12. [Firebase Hosting questions: blocked file types](https://firebase.google.com/docs/hosting/faq-and-troubleshooting)
13. [Capacitor local notifications](https://capacitorjs.com/docs/apis/local-notifications)
14. [Free Exercise DB licence notes](https://github.com/yuhonas/free-exercise-db)
15. (no longer used)
16. (no longer used)
17. [Choosing a first weight, Jefit](https://www.jefit.com/blog/how-to-choose-initial-weight-for-beginner-strength-training) and [MacroFactor's help page](https://help.macrofactorapp.com/en/articles/377-how-do-i-know-what-weight-to-start-with)
18. [Student audit of Hevy, Strong and Fitbod, 2026](https://github.com/Donnie2444/Gym-tracker)
19. [In-app updates, Android developers](https://developer.android.com/guide/playcore/in-app-updates)
20. [App update practice, 2026](https://www.forasoft.com/blog/article/seamless-app-updates-user-experience)
21. [Scrolling and scroll bars, Nielsen Norman Group](https://www.nngroup.com/articles/scrolling-and-scrollbars/)
22. [Android installer rules](https://developer.android.com/reference/android/content/pm/PackageInstaller.SessionParams)
23. [Installing web apps, web.dev](https://web.dev/articles/promote-install) and [Chrome's install rules](https://developer.chrome.com/blog/update-install-criteria)
24. [Icon missing on Xiaomi phones, user reports](https://xiaomi.eu/community/threads/chromes-add-to-home-screen-feature-does-not-work.44616/)
25. [Safe website updates, Chrome developers](https://developer.chrome.com/docs/workbox/handling-service-worker-updates)
26. [Why "online" can't be trusted, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)
27. [Sharing files from a website, web.dev](https://web.dev/articles/web-share) (summary)
28. [Formulas hidden in CSV files, OWASP](https://owasp.org/www-community/attacks/CSV_Injection) (summary)
29. [When browsers delete data, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria) (summary)
30. [Signing in on browsers that block third-party storage, Firebase](https://firebase.google.com/docs/auth/web/redirect-best-practices)
31. [Free plan, Firebase](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
32. [Why these settings are public, Firebase](https://firebase.google.com/docs/projects/api-keys)
