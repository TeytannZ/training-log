# Training knowledge: what the app teaches and why

The app must never give a limit without its reason. This file holds the reasons, how sure we are, and the rules built on them.

**How sure**
- **Strong:** several studies or a review agree.
- **Some:** one study, or studies that disagree.
- **Common advice:** what coaches usually teach, without good proof. The app never calls this "science".

"Read" means I read the study's abstract and the parts I needed. "Abstract" means I read the study's own abstract. On 28 December 2026 all abstracts that PubMed gives out were read again there, and nothing in the app had to change. "Summary" means I only saw a search summary, so it must be read again before its text goes into the app.

## 1. How many days a week

| What we know | How sure | Source |
|---|---|---|
| With the same number of sets per week, 2 and 4 days gave similar muscle and strength (21 people, 9 weeks). | Some | [1] read |
| 3 and 6 days also gave similar results with the same weekly work (28 trained men, 6 weeks). | Some | [2] abstract |
| Reviews agree: weekly work matters more than the number of days. | Strong | [3] read, [4] summary |
| Even one session a week makes beginners stronger. | Some | [5][6] read |
| Records of 14,690 people who trained once a week: roughly 30 to 50% stronger in the first year, then almost flat. The numbers come from one gym company, and some authors have ties to it. | Some | [24] summary |
| The World Health Organization advises strength training on 2 or more days a week. | Official advice | [25] summary |
| Benefit per session shrinks. For muscle growth, extra sets for one muscle in one session stop showing a clear benefit at about 11. | Some, not yet peer reviewed when found | [7] read |
| About 10 sets per muscle per week is a common target for growth, with less extra benefit as you add more. | Strong for the direction, less for the exact number | [8] summary |

**So 4 days is not a maximum. An earlier draft of the spec stopped at 4 without a reason, and that was wrong.**

What the app does:
- Offers 1, 2, 3, 4, 5 and 6 days. **1 day was missing from an earlier draft without a good reason.** It is grey ("possible"), and the screen says honestly that two are better if you can.
- For 5 or 6 it says plainly: more days spread the work out, they do not multiply the result. They suit people who like the gym or want shorter sessions.
- 3 days is already chosen, and anyone can change it. **(my call)**
- The day buttons are coloured. In someone's first training ever, 3 is green, 2 and 4 are grey, 5 and 6 are red ("too much for a start"). Under a year: 3 and 4 green, 6 red. Over a year: 3 and 4 green, the rest grey. If one rest day is not enough for them: 3 green, 5 and 6 red. This is common advice for beginners, not proven, and red never blocks. **(my call)**
- 7 is not offered. "Why?" explains that the app keeps one free day, which is common advice, not proven, and says so.
- Extra days divide the weekly sets. They never quietly add more.
- It warns when a plan has more than 10 sets for one muscle in a session, or more than 20 in a week, and says why. Helping muscles count as half a set.

## 2. Recovery, and when a plan does not fit

| What we know | How sure | Source |
|---|---|---|
| Sets taken until you can't do another rep tire you more. In one study speed was still lower a day later, while stopping 3 reps early was not. The differences were gone after 2 days. | Some | [9] read |
| Other studies found recovery taking 2 to 3 days after such sets. | Some | [10][11] summary |
| Split and full-body plans give similar results for the same weekly work, so changing is safe. | Strong | [12] summary |
| Soreness is worst after the first sessions and drops when you repeat them. | Strong for untrained people | [13] summary |
| Changing the training automatically from a daily "how recovered are you" score did not beat a normal plan. | Some | [14] summary |

What the app does:
- **Asks nothing before a workout.** An earlier draft asked "Is your body rested?" each time. It was annoying, and the study above found no gain from such scores.
- "My body is tired" is always there under "Change today's workout": same workout, one set less.
- Missing the low number of reps in most exercises two workouts in a row, or a "no" at the two-week check, brings **one** suggestion, not a list. It picks the first of these that has not been tried. If the person already said that one rest day is not enough, it starts with number 3:
  1. Stop 2 or 3 reps before failure.
  2. One set less per exercise for a week.
  3. Same number of days, more rest for each muscle. For a 3-day full body plan that is **full, rest, rest, upper, lower, rest, rest**. Every muscle then gets about 3 days between sessions instead of 2.
  4. Fewer days.
- In someone's first two weeks it suggests options 1 and 2 first, because early soreness usually fades.
- Changing plans keeps all weights and history, and can be undone.

## 3. How a plan is chosen

Four short questions, one per screen: trained before, days a week, where you train, and a health check. People who have trained before get a fifth: "Is one rest day enough for you?" Time is not asked. The app plans about 45 minutes and shows it, and the schedule can be made shorter later.

Then the app shows **one** suggested schedule: its week as seven days and one sentence about why. "Show other schedules" opens the rest, each with one honest sentence. After two weeks the app asks how it went.

| Days | Plans |
|---|---|
| 1 | Full body |
| 2 | Full body |
| 3 | Full body, or Full / Upper / Lower for more rest |
| 4 | Upper / Lower twice |
| 5 | Upper / Lower / Push / Pull / Legs |
| 6 | Push / Pull / Legs twice |

Plans are built from movements (push, pull, squat, hinge, and so on), and each movement is filled with an exercise that fits the person's equipment and experience. So one plan works in a full gym, with dumbbells, or with nothing.

**At home without equipment** the app says it plainly on the suggestion: the back and the front of the arm are hard to train. Pulling needs something to pull, so nothing fills the pulldown, the front of the arm and the upper chest. A day of only pulling would hold one exercise, so 5 and 6 days get Upper / Lower, 4 days, instead. **(my call)** What we know about training without weights:
- Push-ups and an equally hard, light bench press gave similar growth in 18 men over 8 weeks [98] abstract.
- Squats without weight gave similar thigh growth to barbell squats in inactive young women over 6 weeks [99] abstract. Nobody has shown this holds for years.

## 4. What every exercise must explain

No exercise goes into the app until all of these are filled in:

1. **Setup:** bench angle, seat height, pulley height, where the feet and hands go.
2. **Body position:** elbows, back, shoulder blades, head, knees.
3. **The movement** in up to four steps, with a breathing sentence written for that movement. "Breathe in on the way down" is wrong for a machine you push forward or a rope you pull down.
4. **Where you should feel it.**
5. **Common mistakes** (usually two or three), each with its fix, and both shown moving in 3D. Always think of these four: too heavy, wrong angle, wrong path, too fast.
6. **Safety:** alone, with a helper, or learn it with a professional first.
7. **Its substitutes, in order** (section 8), and the English name written on the machine.
8. **Source and how sure**, kept in the file for us and shown under "Why?".

All of it plays as a short 3D show, one movement and one sentence at a time, whenever "كيف ألعبه؟" is tapped. It never opens by itself. Nobody has to read a page between sets.

**Finding a bench angle.** The app shows degrees, a drawing, and the level to choose. A bench with 9 levels has about 10° each, so 30° is about the third level above flat. "Measure with my phone" uses the phone's tilt sensor: lay it on the bench and read the number. The person can save "my bench: level 3" and their seat heights for each exercise.

### Example: barbell bench press

| Point | What the app says | How sure |
|---|---|---|
| Bench | Flat works the middle and lower chest most. About 30° works the upper chest most. Above 45° the work moves to the front of the shoulder. | Some. One study of 30 people that measured muscle activity, not growth. Others found different best angles. [15] read |
| Grip | A little wider than the shoulders, under one and a half times their width. A wider grip puts more pressure on the shoulder joint. The 3D model uses the same width. | Some. 10 experienced lifters and a computer model. [16] read |
| Shoulder blades | Pulled together, which lowered the load on the shoulder in the same study. | Some [16] read |
| Elbows | About 45° from the body. It mattered less than the grip and shoulder blades. | Common advice, with a little support [16] |
| Back | A small natural arch, hips stay on the bench. | Common advice |
| Alone? | No. Have a helper behind your head, or use safety bars just below chest height. | Strong agreement among professional guides [17] summary |

### Points people often get wrong

- **Knees past the toes in a squat** are fine. The knees should follow the direction of the toes. [18] summary
- **A slightly rounded back in lifting** is not proven to cause back pain, but that evidence is weak. The app teaches a straight, firm back as a careful habit and does not scare people. [19] summary
- **Machines or free weights:** similar muscle growth. People get best at the kind they practise. [20] abstract

## 5. Safety levels

| Level | Examples | What the app does |
|---|---|---|
| Fine alone | Machines, cables, light dumbbells | Nothing extra |
| Needs a helper or safety bars | Bench press, barbell shoulder press, lying triceps press, barbell squat [17] | Reminder before the first set, and a machine version if you are alone |
| Learn it with a professional first | Deadlift, barbell squat | Not in a first-timer's plan. The app explains why, gives a similar safer exercise, and has a button "I learned it with a trainer" |

A deadlift does not need someone to catch the bar, because you can put it down. It needs someone who can see your technique. Training with supervision gave somewhat better strength results in a review of 12 studies [21] summary. The app never blocks an adult who decides differently.

Olympic lifts (clean, snatch) are not in the app, because they can't be taught safely by text and pictures. **(my call)**

**First weeks and after a break:** fewer sets and light weights. Doing far too much at once is the main cause of a rare but serious muscle injury. Very strong pain, swelling or dark urine after training means see a doctor at once. [22] summary

**Health check:** heart, kidney or metabolic disease, chest pain, fainting or unusual breathlessness means see a doctor before starting [23] summary. The answer is not stored. Stop at once with chest pain, dizziness or sudden sharp pain.

The app is general information. It is not a doctor or a coach.

## 6. Before an exercise is published

- At least one trustworthy source is read for its setup and its safety level.
- **The model must do what each sentence says.** Every sentence has its own movement, its own camera and a number measured from the model, such as "the bar is 1 cm from the chest" or "the knee bends 95°". A test fails if they disagree. **Best if a trainer looks at the movements too**, because we made them ourselves.
- The Arabic text is checked for clear, simple words.
- **Best if you can get it:** a qualified trainer reads the exercise texts once. I can't replace that, and the app must not claim it happened if it didn't.

## 7. Warm-up

| What we know | How sure | Source |
|---|---|---|
| In 32 studies, performance was better after a warm-up in 79% of the measurements, and there was little sign of harm. | Strong that it helps performance | [26] abstract read |
| 40 trained men: 6 reps at 40% and then 80% of the working weight, or at 80% alone, prepared them best. Very light sets alone were not enough. | Some | [27] read |
| A review of 11 studies on warming up for weights found mixed results. | Some | [28] summary |
| When time is short, lighter sets of the first exercise for each muscle matter more than general cardio. | Expert review | [29] read in part |
| Stretching a muscle for more than 60 seconds before lifting lowers strength by about 4 to 7.5%. Up to 60 seconds: 1 to 2%. | Strong | [30][31] read |
| **Whether a warm-up prevents injuries in weight training: we found no study that shows it.** Coaches advise it for that reason. | Common advice | [32] summary |

What the app does:
1. **Every workout opens on the warm-up screen:** 5 minutes of brisk walking, cycling or any moving machine, with a clock. All yellow, so nobody mistakes it for a normal step.
2. **Then lighter sets inside the first exercise:** 6 reps at about 40%, then 6 at about 80%. Later big exercises that use new muscles get one set at about 80%. **(my call, from [27] and [29])**
3. Someone lifting the lightest weights gets no extra sets, because the first set is already light.
4. **Skipping is possible but never silent.** It shows a red reason, says what is proven and what is only advice, and offers the light sets as the minimum.
5. The app never tells people to stretch for long before lifting.
6. It never says "a warm-up prevents injuries". It says coaches advise it for that and that it isn't proven yet for weights.
7. We found no trustworthy number for how many gym users skip warming up, so the app doesn't claim one.

## 8. When the machine is busy or missing

| What we know | How sure | Source |
|---|---|---|
| Doing exercises in another order does not change muscle growth. Strength grows most in what you do first. (11 studies) | Strong | [33] abstract read |
| Changing some exercises on purpose is fine. Changing them all the time at random may slow progress. (8 studies, 241 young men) | Some | [34] abstract read |
| The number on one machine can't be compared with another, because pulleys differ. | Mechanics, no controlled study | [35] summary |
| Not knowing how to use the machines was the top worry of about 60% of 800 members. | Company survey | [36] summary |

What the app does. On the workout screen, before the first set, a quiet link asks "machine not available?" (الجهاز غير متاح؟). One question, three answers:

1. **Busy now:** play the next exercise first, then come back. On the last exercise it offers a similar one.
2. **I don't know where it is:** a large moving picture and its English name, as printed on machines, to show to the staff.
3. **My gym doesn't have it:** one substitute for the same muscle, with its reason. "Another one" shows the next. It stays in the plan, and the missing machine is never suggested again until the person says otherwise in "gym equipment".

Rules:
- Order of substitutes: a similar machine, then dumbbells, then no equipment.
- A swap because it is busy is for today only. A swap because it is missing changes the plan.
- The substitute keeps its own weight and starts light. It never copies the number from the other machine.
- After about three missing machines, the app offers a short list to tick what the gym has. It never asks for this at the start. **(my call)**
- One gym for now. The data is shaped so a second gym can be added.

## 9. Common mistakes

Most mistakes in the app come from coaches' websites (Renaissance Periodization, BarBend, EliteFTS and others) that agree with each other. **This is common advice, not proven,** and the "i" button in the guide says so. What we do know: in US emergency rooms from 1990 to 2007, 65.5% of weight training injuries came from a weight falling on someone, and 90.4% involved free weights [37] abstract read. So "not alone" stays on the bench press screen itself.

## 10. Which workout is today, and how often we ask

| What we know | How sure | Source |
|---|---|---|
| Letting people choose the order of their sessions gave similar strength to a fixed order over 9 weeks. | Some | [38] summary |
| Strength holds for about 3 weeks without training, then slowly drops. Older work says up to 4. | Some | [39][40] abstract |
| Missing one day hardly affects building a habit. | Some | [41] summary |
| Seeing a broken streak makes people less likely to go on. | Some, not studied in gyms | [42] summary |
| People guess about one rep wrong when asked how many they had left, and it differs a lot between people. Experience didn't clearly help. | Strong | [43] summary |
| Guesses are better close to failure. | Some | [44] summary |

We found no study that tested missed gym days directly, and none on how annoying such questions are.

What the app does:
1. **The next workout is the one you did longest ago.** It never depends on the weekday. So missed, moved, skipped, swapped and extra days all fix themselves. The rules are in `SPEC.md`, section 6, and tested in `sketch/track.js`.
2. Same muscles the day before: it shows rest. You can still train.
3. In plans of up to 4 days, the expected days never show three in a row.
4. Three weeks or more away: about 10% lighter. **(my call for the number)**
5. Never two workouts pushed into one day to "catch up". No streaks, no red days.
6. **"How was the weight?" is asked only until the weight is found**, then only for a new exercise, after three weeks away, or after missing the reps twice in a row. The weight and reps you log tell the app the rest.

## 11. Which muscles each exercise works

There are three levels: **works most** (تعمل أكثر), **helps** (تساعد) and **keeps you steady** (تثبّت جسمك). They come from studies that measured muscle activity or growth. **Activity is not the same as growth**, so where both exist, growth decides. Where nobody measured our exact exercise, the row says so.

| Exercise | Works most | Helps | Where it comes from |
|---|---|---|---|
| Bench press, dumbbell bench, chest machine | Chest | Front shoulder, back of the arm, upper chest | [45][46]. The dumbbell and machine versions are taken from the same movement |
| Incline bench | Upper chest | Middle chest, front shoulder, back of the arm | [15][47] |
| Push-up | Chest | Back of the arm, front shoulder, upper chest, side of the chest | [48][49] |
| Shoulder machine, dumbbell shoulder press | Front and side of the shoulder | Back of the arm, between neck and shoulder, upper chest, side of the chest | [50] |
| Rope triceps, triceps overhead | Back of the arm | None | One muscle by design. Overhead grew it more [60] |
| Seated row, dumbbell row | Sides of the back, middle of the back | Back of the shoulder, front of the arm, forearm, between neck and shoulder | [51][52][53] |
| Leg press | Front of the thigh | Glutes, inner thigh, back of the thigh, calf | [54][55][78]. Inner thigh is taken from the squat |
| Squat, goblet squat | Front of the thigh, glutes | Inner thigh, lower back, calf | [56][57]. For the goblet squat only the thigh was measured [58] |
| Leg curl | Back of the thigh | Calf, inner thigh | [61][62]. Inner thigh is from anatomy, not measured |
| Incline dumbbell bench | Upper chest | Middle chest, front shoulder, back of the arm | [15][47], from the barbell version |
| Lat pulldown | Sides of the back | Front of the arm, middle of the back, back of the shoulder, forearm | [79][80][81]. Seven grips made no clear difference in the newest one |
| Dumbbell curl, cable curl | Front of the arm | Forearm | Palms up worked it most [82]. Whether pulldowns alone grow it as much is disputed [83] |
| Lateral raise | Side of the shoulder | Front shoulder, between neck and shoulder | [84], 10 bodybuilders |
| Leg extension | Front of the thigh | None | [85]. Squats hardly grow its middle part [56], so this comes first after the squat |
| Dumbbell Romanian deadlift | Back of the thigh, glutes | Lower back, inner thigh | [59][86], from the barbell version. **No study of the two-dumbbell version found** |
| Calf machine, calf raise | Calf | None | Standing grew the outer calf far more than sitting (about 9 to 12% against 1 to 2%) in 12 weeks [87]. So both are done standing |
| Bodyweight squat | Front of the thigh, glutes | Inner thigh, lower back, calf | [99], and the squat rows above |
| Split squat | Front of the thigh, glutes | Inner thigh, back of the thigh | [88][89]. A longer step works the hip more |
| Glute bridge | Glutes | Back of the thigh | [90][91]. Feet close to the hips |
| Long bridge (feet far) | Back of the thigh | Glutes, lower back | [91], 25 men: straighter knees move the work to the back of the thigh |
| Crunch | Belly | Sides of the belly | [92]. Less work for the hip than a full sit-up |
| Plank | Belly, sides of the belly | None | [93]. **No proof for any best number of seconds.** 20 to 60 is my call |
| Lying T raise | Middle of the back | Back of the shoulder, between neck and shoulder | [94] |
| Close push-up | Back of the arm | Chest, front and side of the chest | [95] |
| Pike push-up | Front and side of the shoulder | Back of the arm, between neck and shoulder, upper chest, side of the chest | **No study found.** From the shoulder press and an exercise library [96] |
| Deadlift | Lower back, glutes, back and front of the thigh | Inner thigh, middle and sides of the back, between neck and shoulder, forearm | [59]. The forearm is from the grip, not measured |

Worth teaching: **squats hardly grow the back of the thigh** [56][57]. That is why every plan needs a leg curl or a deadlift too.

**Muscles that keep you steady.** They hold the body or the weight still while others move it. They are striped in the picture and don't count as a set for that muscle.

| Exercise | Keeps you steady | Where it comes from |
|---|---|---|
| Bench presses, chest machine | Back of the shoulder blade, front of the arm, forearm (not the machine) | The shoulder blade muscle was measured [71]. The arm and forearm are from the grip and anatomy, not measured |
| Push-up | Belly, sides of the belly, front of the thigh, glutes, shoulder blade. The side of the chest (serratus) helps | Belly and serratus measured [48][49][72]. Thigh and glutes are from anatomy |
| Squat, goblet squat | Back of the thigh, belly, sides of the belly. Barbell: middle of the back. Goblet: arms | Trunk and leg muscles measured in the squat [73][74]. The back and arms are from holding the weight |
| Deadlift | Belly, sides of the belly, calf | Roles listed by ExRx [75], partly measured [59] |
| Seated row, dumbbell row | Shoulder blade, lower back. Seated: belly. Dumbbell: glutes, back of the thigh | Roles listed by ExRx [76]. Lower back measured in the bent-over row [53] |
| Shoulder machine, dumbbell shoulder press | Shoulder blade, forearm. Dumbbell: belly. The side of the chest (serratus) helps | Belly works more when standing than sitting [77]. The rest is anatomy |
| Rope triceps, triceps overhead | Forearm, belly. Rope: sides of the back. Overhead: shoulder | **No study found.** From anatomy only |
| Leg press, leg curl | None shown. Leg press also trains the back of the thigh a little, and leg curl trains it most | [78] |

For the 18 exercises added last, the steadying muscles are from anatomy and from the same movement in the rows above. Nobody measured them for these exact exercises.

**Technique papers behind the lessons:** squat, an expert commentary that gives stance and depth ranges [97]. Leg press, 12 studies in which moving the feet changed little to somewhat [54]. Overhead press, 8 bodybuilders [50]. Deadlift [59]. The rest of the lesson advice is common advice from coaches.

The three levels are a simple cut. Studies don't draw such lines. **(my call)**

### Pounds

Weights are saved in grams, so changing the unit changes no workout. In pounds the buttons move the way American gyms are built: dumbbells are sold in steps of 5 lb, with half steps from 7.5 to 27.5 lb [102][103], and the smallest usual plate is 2.5 lb, so a bar goes up by 5 [104]. Machines differ by maker, and some have small extra weights of 5 lb [105]. **Which step each exercise uses is our choice**, copied from the kilo steps. Any other weight can be typed. After changing the unit, the next suggestion moves to a weight that exists in the new one, for example 60 kg becomes 125 or 145 lb on the leg press.

## 12. One workout a day, and workouts nobody wrote down

| What we know | How sure | Source |
|---|---|---|
| Doing the same work in two sessions a day gave no more muscle than one. Leg strength rose more. | One small study of trained men | [63] abstract |
| Training on days in a row gave similar results to days spread out. | Some | [64][65] abstract |
| After sets to failure, the body needs 24 to 48 hours longer. | Some | [10] |
| Beginners who did far too much at once have been harmed. | Case reports only | [66] summary |
| Diaries filled in later look complete but often aren't what happened. The size of this is disputed. | One known study, not in gyms | [67] summary |
| Reminders raise use a little on the same day, and people get used to them. | Some, not in gyms | [68] abstract, [69] summary |

We found no study of a full second workout on the same day for beginners, and none on how well people remember gym weights after some days.

What the app does:
1. **One workout a day. (my call)** The next can start the next day, even if it is the same muscles. The app then advises rest but never blocks.
2. A workout stopped early can be finished the same day. A forgotten exercise can be added. Both belong to the same workout.
3. **A forgotten day can be any of the last five weeks**, picked from a calendar. An earlier version offered only four days, without a good reason. Older days are left out because after three weeks away the plan starts lighter anyway, so they change nothing. Other apps also let people pick a past day [70].
4. It asks which workout it was, never the weights. Suggestions use only weights written during training.
5. Preventing it matters more than repairing it: every set is saved at once, an open workout closes itself, and an optional reminder is off by default.

## 13. Showing progress

| What we know | How sure | Source |
|---|---|---|
| People who watch their progress reach their goals more often. The effect is bigger when it is written down. | Strong (138 studies), but mostly about weight, smoking, food and blood pressure, not lifting | [100] summary |
| Seeing or guessing the most you could lift once works best from a set of about 5. Above 10 repetitions it gets poor. | One study of 70 people, on two machines | [101] summary |
| About 10 sets a week per muscle is a common target. Fewer still help. | See section 1 | [8] summary |

We found no study of how much a normal person's weights jump from one week to the next, so the app never calls a small drop a loss.

What the app does. The limits are **(my call)**:
1. **The sentence starts from the day the weight was found.** The light first days, when the app looks for the right weight, would make progress look bigger than it is. It looks back one year at most.
2. **A day's weight is the one used in most of its sets**, so one hard try or one light set changes nothing. The same weight with more repetitions counts as progress too. Without weights, the best set counts. On a helping machine, less help is progress.
3. **Never a minus.** If the weight didn't rise, the app says what it is now and how it grows.
4. First shown: an exercise done in the last four weeks that went up, big exercises before small ones. The person can choose any other.
5. **The most you could lift once is called a guess**, comes only from sets of 10 or fewer, is rounded to whole kilos and says not to try it alone. Formula: weight × (1 + repetitions ÷ 30).
6. **Sets a week** is the average of the last four weeks, or of the weeks since the first workout. It gives no grade.
7. A forgotten exercise added two days later or more is kept in the record, but no suggestion and no chart uses its weight.

## Sources

1. [Two or four sessions, same weekly volume](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8766679/)
2. [Three or six days in trained men, 2018](https://pubmed.ncbi.nlm.nih.gov/29324578/)
3. [Weekly frequency and strength, meta-analysis](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6081873/)
4. [Weekly volume and frequency, 2025](https://www.semanticscholar.org/paper/The-Resistance-Training-Dose-Response:-Exploring-of-Pelland-Remmert/09fe56f89e54a93dc0ab4260976825479282d973)
5. [Smallest useful dose, overview](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11127831/)
6. [Minimalist training, review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10933173)
7. [Sets per session, 2025 preprint](https://sportrxiv.org/index.php/server/preprint/view/537)
8. [American College of Sports Medicine, 2026](https://journals.lww.com/acsm-msse/fulltext/2026/04000/american_college_of_sports_medicine_position.21.aspx) (numbers from articles about it, the page blocks automatic reading)
9. [Stopping before failure and recovery](https://pmc.ncbi.nlm.nih.gov/articles/PMC9908800/)
10. [Recovery time with and without failure, 2017](https://link.springer.com/article/10.1007/s00421-017-3725-7)
11. [Recovery after failure, 2026](https://www.nature.com/articles/s41598-026-59113-6)
12. [Split or full body, 2024 review](https://www.ovid.com/jnls/nsca-jscr/fulltext/10.1519/jsc.0000000000004774~efficacy-of-split-versus-full-body-resistance-training-on)
13. [Soreness drops when repeated, 2026 review](https://link.springer.com/article/10.1007/s00421-026-06442-z)
14. [Adjusting by recovery score](https://www.ovid.com/jnls/nsca-jscr/fulltext/10.1519/jsc.0000000000004836~autoregulation-does-not-provide-additional-benefits-to-a)
15. [Five bench angles](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7579505/)
16. [Bench press technique and shoulder load](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2024.1393235/full)
17. [NSCA basics manual, spotting](https://static1.squarespace.com/static/6183d44b96aef469154f0298/t/6a8b878e345aa5414061d79f/1787529103213/NSCA+Basics+of+strength+and+condititioning.pdf)
18. [Squat technique revisited, NSCA 2018](https://journals.lww.com/nsca-scj/fulltext/2018/12000/optimizing_squat_technique_revisited.10.aspx)
19. [Back rounding and back pain, 2020 review](https://www.jospt.org/doi/10.2519/jospt.2020.9218)
20. [Machines or free weights, 2023 review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10426227/)
21. [Supervision, 2022 review](https://journal.iusca.org/index.php/Journal/article/view/101)
22. [Exertional muscle breakdown, NSCA journal](https://journals.lww.com/nsca-scj/Fulltext/2014/12000/Rhabdomyolysis__Considerations_for_Recognition_and.6.aspx)
23. [Health screening before exercise](https://www.acefitness.org/continuing-education/certified/february-2018/6898/new-preparticipation-guidelines-remove-barriers-to-exercise/)
24. [Once a week for up to 7 years, Steele and others 2022](https://pure.solent.ac.uk/en/publications/long-term-time-course-of-strength-adaptation-to-minimal-dose-resi/)
25. [Physical activity, World Health Organization](https://www.who.int/europe/news-room/fact-sheets/item/physical-activity)
26. [Warm-up and performance, 2010 review](https://pubmed.ncbi.nlm.nih.gov/19996770/)
27. [Which warm-up sets work, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7558980/)
28. [Warm-up for resistance training, 2021 review](https://revistas.rcaap.pt/motricidade/article/view/21143)
29. [No time to lift, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8449772/)
30. [Static stretching before exercise, 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6895680/)
31. [Static stretching and strength, review](https://pubmed.ncbi.nlm.nih.gov/22316148/)
32. McCrary and others 2015, upper body warm-up review (found through search, not read)
33. [Exercise order, 2021 review](https://pubmed.ncbi.nlm.nih.gov/32077380/)
34. [Changing exercises, 2022 review](https://pubmed.ncbi.nlm.nih.gov/35438660/)
35. Articles on pulley ratios from repfitness.com and breakingmuscle.com
36. [Gym nerves survey, PureGym](https://www.puregym.com/blog/how-to-overcome-gymtimidation/)
37. [Weight training injuries, 2010](https://pubmed.ncbi.nlm.nih.gov/20139328/)
38. Flexible against fixed order of training days, 9 weeks (found through search, not read)
39. [Losing strength without training, 2013 review](https://pubmed.ncbi.nlm.nih.gov/23529287/)
40. [Short breaks from training, 2000 review](https://pubmed.ncbi.nlm.nih.gov/10966148/)
41. Lally and others 2010, how habits form (found through search, not read)
42. Silverman and Barasch, broken streaks (found through search, not read)
43. [Guessing the reps left, 2022 review](https://link.springer.com/article/10.1186/s40798-022-00526-8)
44. [Reps left and accuracy, PeerJ](https://peerj.com/articles/4105/)
45. [Bench press muscles, 2017 review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5295722/) (read in part)
46. [Which muscles grew from bench press, MRI, 24 men, 10 weeks, 2024](https://pubmed.ncbi.nlm.nih.gov/39593465/) (abstract)
47. [Flat or incline, 2023 review](https://www.mdpi.com/2076-3417/13/8/5203/htm) (summary)
48. [Push-up muscles, review](https://pmc.ncbi.nlm.nih.gov/articles/PMC9121296) (abstract)
49. [Push-ups and the belly muscles](https://pubmed.ncbi.nlm.nih.gov/25419894/) (abstract)
50. [Overhead press muscles, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9354811) (read in part)
51. [Rowing muscles, 2004](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC449729) (read in part)
52. [Shoulder muscles in rows and presses](https://pubmed.ncbi.nlm.nih.gov/24947920/) (abstract)
53. [Bent-over row and the back, 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/) (abstract, with a barbell)
54. [Leg press muscles, review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7369968/) (read in part)
55. [Glute growth, review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12018462/) (read in part)
56. [What squats grow, 10 weeks, 2019](https://link.springer.com/article/10.1007/s00421-019-04181-y) (summary)
57. [Squat or hip thrust, 2023](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1279170/full) (summary)
58. [Goblet squat](https://pubmed.ncbi.nlm.nih.gov/34341315/) (abstract)
59. [Deadlift muscles, review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7046193/) (read in part)
60. [Triceps with arms overhead](https://pubmed.ncbi.nlm.nih.gov/35819335/) (abstract)
61. [Seated or lying leg curl](https://pubmed.ncbi.nlm.nih.gov/33009197/) (abstract)
62. [Calf muscle at the knee](https://pmc.ncbi.nlm.nih.gov/articles/PMC4471746) (abstract)
63. [One or two sessions a day, 8 weeks, 23 trained men](https://pubmed.ncbi.nlm.nih.gov/33634677/) (abstract)
64. [Days in a row or spread out, 12 weeks, 30 men](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6015912/) (abstract)
65. [Days in a row or spread out, 2016](https://pubmed.ncbi.nlm.nih.gov/27682004/) (abstract)
66. [Muscle breakdown after too much too soon, case reports](https://www.racgp.org.au/afp/2016/december/resistance-exercise-induced-rhabdomyolysis-need-fo) (summary)
67. [Paper diaries filled in later, 2002](https://pmc.ncbi.nlm.nih.gov/articles/PMC111114) (summary)
68. [App reminders, 1,255 people, 89 days](https://pmc.ncbi.nlm.nih.gov/articles/PMC6293241) (abstract)
69. [Getting used to reminders](https://arxiv.org/pdf/2107.03544) (summary)
70. [Logging a past workout in Hevy](https://help.hevyapp.com/hc/en-us/articles/35687878672663) (summary)
71. [Shoulder blade muscles in pressing and rowing](https://pubmed.ncbi.nlm.nih.gov/21978788/) (abstract)
72. [Push-up and belly muscles](https://pubmed.ncbi.nlm.nih.gov/16540847/) and [a second study](https://pubmed.ncbi.nlm.nih.gov/26488636/) (abstract)
73. [Trunk muscles in the squat](https://pubmed.ncbi.nlm.nih.gov/24662228/) and [a second study](https://pubmed.ncbi.nlm.nih.gov/25226330/) (abstract)
74. [Leg and trunk muscles in the squat](https://pmc.ncbi.nlm.nih.gov/articles/PMC7241624) (summary)
75. [Deadlift, muscle roles, ExRx](https://exrx.net/Kinesiology/Deadlift) (summary, a reference site, not a study)
76. [Seated row, muscle roles, ExRx](https://exrx.net/WeightExercises/BackGeneral/CBWideGripStrBackSeatedRow) (summary, a reference site, not a study)
77. [Shoulder press sitting or standing](https://pubmed.ncbi.nlm.nih.gov/21877146/) (abstract)
78. [Back of the thigh in leg press and leg curl](https://pubmed.ncbi.nlm.nih.gov/38006325/) (abstract)
79. [Pulldown grip, 2010](https://pubmed.ncbi.nlm.nih.gov/20543740/) (abstract)
80. [Pulldown in front or behind the neck, 2009](https://pubmed.ncbi.nlm.nih.gov/19855327/) (abstract)
81. [Seven kinds of pulldown, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452428/) (abstract)
82. [Curl grips, 2023](https://pubmed.ncbi.nlm.nih.gov/36976950/) and [an earlier study, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6047503/) (abstract)
83. [Pulldown or curl for the arm, 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4592763/) found them similar. Mannarino and others 2021 found the curl better (abstract)
84. [Kinds of lateral raise, 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7503819/) (abstract)
85. [Leg extension and the angle of the hip](https://pubmed.ncbi.nlm.nih.gov/39699974/) and [squat or leg extension, 24 people, 2026](https://link.springer.com/article/10.1007/s00421-026-06391-7) (abstract)
86. [Kinds of Romanian deadlift, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8835508/) (abstract)
87. [Calf raise standing or sitting, 2023](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2023.1272106/full) (abstract)
88. [Step length in the split squat, 20 men](https://pmc.ncbi.nlm.nih.gov/articles/PMC10667687/) (abstract)
89. [Lunges in trained women](https://pmc.ncbi.nlm.nih.gov/articles/PMC8136561/) and [leaning the body in a lunge](https://pubmed.ncbi.nlm.nih.gov/18591759/) (abstract)
90. [Bridge muscles, 22 men, 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC5080170/) (abstract)
91. [Bridge and the bend of the knee, 25 men, 2020](https://repository.vtc.edu.hk/thei-fac-man-hos-sp/153/) and [on one leg](https://pmc.ncbi.nlm.nih.gov/articles/PMC5534144/) (abstract)
92. [Belly exercises compared](https://pubmed.ncbi.nlm.nih.gov/16494072/), [a second](https://pubmed.ncbi.nlm.nih.gov/19376473/) and [a third](https://pubmed.ncbi.nlm.nih.gov/16649890/) (abstract)
93. [Core exercises, 2020 review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7345922/) (abstract)
94. [Exercises for the shoulder blade muscles, 2003](https://pubmed.ncbi.nlm.nih.gov/12774999/) (abstract)
95. [Push-up hand width and muscles](https://pmc.ncbi.nlm.nih.gov/articles/PMC4732391/) and [a second study](https://pubmed.ncbi.nlm.nih.gov/26488636/) (abstract)
96. [Pike push-up, NASM exercise library](https://www.nasm.org/resource-center/exercise-library/pike-push-up) (summary, a reference site, not a study)
97. [Squat technique, expert commentary](https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/) (abstract)
98. [Push-ups or a light bench press, 18 men, 8 weeks, 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5812864/) and [harder push-ups or bench press, 2018](https://pubmed.ncbi.nlm.nih.gov/29466268/) (abstract)
99. [Squats with or without weight, 6 weeks, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10439966/) (abstract)
100. [Does watching your progress help you reach a goal? Harkin and others, 2016](https://eprints.whiterose.ac.uk/91437/) (summary)
101. [Guessing one repetition from several, Reynolds and others, 2006](https://www.unm.edu/~rrobergs/478RMStrengthPrediction.pdf) (summary)
102. [Dumbbells sold in pounds, Hammer Strength shop](https://shop.lifefitness.com/products/hammer-strength-4-sided-urethane-dumbbells) (maker's page, summary)
103. [Dumbbells and fixed bars, Life Fitness](https://www.lifefitness.com/en-us/catalog/accessories/dumbbells-fixed-barbells) (maker's page, summary)
104. [Plates in kilos and pounds, REP Fitness](https://repfitness.com/blogs/guides/kg-to-lbs-plate-conversion) (maker's page, summary)
105. [Life Fitness machine manual, small extra weights](https://caraudio.manualsonline.com/manuals/mfg/life_fitness/8006348637.html?p=7) (summary)
