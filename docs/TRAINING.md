# Training knowledge: what the app teaches and why

The app must never give a limit without its reason. This file holds the reasons, how sure we are, and the rules built on them.

**How sure**
- **Strong:** several studies or a review agree.
- **Some:** one study, or studies that disagree.
- **Common advice:** what coaches usually teach, without good proof. The app never calls this "science".

"Read" means I read the study's abstract and the parts I needed. "Summary" means I only saw a search summary, so it must be read again before its text goes into the app.

## 1. How many days a week

| What we know | How sure | Source |
|---|---|---|
| With the same number of sets per week, 2 and 4 days gave similar muscle and strength (21 people, 9 weeks). | Some | [1] read |
| 3 and 6 days also gave similar results with the same weekly work (28 trained men, 6 weeks). | Some | [2] summary |
| Reviews agree: weekly work matters more than the number of days. | Strong | [3] read, [4] summary |
| Even one session a week makes beginners stronger. | Some | [5][6] read |
| Benefit per session shrinks. For muscle growth, extra sets for one muscle in one session stop showing a clear benefit at about 11. | Some, not yet peer reviewed when found | [7] read |
| About 10 sets per muscle per week is a common target for growth, with less extra benefit as you add more. | Strong for the direction, less for the exact number | [8] summary |

**So 4 days is not a maximum. An earlier draft of the spec stopped at 4 without a reason, and that was wrong.**

What the app does:
- Offers 2, 3, 4, 5 and 6 days, and "choose for me".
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
- Asks one question before a workout, only when the same muscles were trained in the last three days: "Is your body rested?" It can be turned off.
- One "still sore" only gives calm advice. The app never changes weights or plans on its own because of this answer.
- Three in a row, or a "no" at the two-week check, brings **one** suggestion, not a list. It picks the first of these that has not been tried. If the person already said that one rest day is not enough, it starts with number 3:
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
| 2 | Full body |
| 3 | Full body, or Full / Upper / Lower for more rest |
| 4 | Upper / Lower twice |
| 5 | Upper / Lower / Push / Pull / Legs |
| 6 | Push / Pull / Legs twice |

Plans are built from movements (push, pull, squat, hinge, and so on), and each movement is filled with an exercise that fits the person's equipment and experience. So one plan works in a full gym, with dumbbells, or with nothing.

## 4. What every exercise must explain

No exercise goes into the app until all of these are filled in:

1. **Setup:** bench angle, seat height, pulley height, where the feet and hands go.
2. **Body position:** elbows, back, shoulder blades, head, knees.
3. **The movement** in up to four steps, with breathing.
4. **Where you should feel it.**
5. **Common mistakes**, each with its fix.
6. **Safety:** alone, with a helper, or learn it with a professional first.
7. **An easier exercise and a similar one** for when the machine is busy.
8. **Source and how sure**, kept in the file for us and shown under "Why?".

All of it plays as a short show, one drawing and one sentence at a time, by itself the first time and whenever "كيف ألعبه؟" is tapped. Nobody has to read a page between sets.

**Finding a bench angle.** The app shows degrees, a drawing, and the level to choose. A bench with 9 levels has about 10° each, so 30° is about the third level above flat. "Measure with my phone" uses the phone's tilt sensor: lay it on the bench and read the number. The person can save "my bench: level 3" and their seat heights for each exercise.

### Example: barbell bench press

| Point | What the app says | How sure |
|---|---|---|
| Bench | Flat works the middle and lower chest most. About 30° works the upper chest most. Above 45° the work moves to the front of the shoulder. | Some. One study of 30 people that measured muscle activity, not growth. Others found different best angles. [15] read |
| Grip | A little wider than the shoulders, not very wide. A very wide grip puts more pressure on the shoulder joint. | Some. 10 experienced lifters and a computer model. [16] read |
| Shoulder blades | Pulled together, which lowered the load on the shoulder in the same study. | Some [16] read |
| Elbows | About 45° from the body. It mattered less than the grip and shoulder blades. | Common advice, with a little support [16] |
| Back | A small natural arch, hips stay on the bench. | Common advice |
| Alone? | No. Have a helper behind your head, or use safety bars just below chest height. | Strong agreement among professional guides [17] summary |

### Points people often get wrong

- **Knees past the toes in a squat** are fine. The knees should follow the direction of the toes. [18] summary
- **A slightly rounded back in lifting** is not proven to cause back pain, but that evidence is weak. The app teaches a straight, firm back as a careful habit and does not scare people. [19] summary
- **Machines or free weights:** similar muscle growth. People get best at the kind they practise. [20] summary

## 5. Safety levels

| Level | Examples | What the app does |
|---|---|---|
| Fine alone | Machines, cables, light dumbbells | Nothing extra |
| Needs a helper or safety bars | Bench press, barbell shoulder press, lying triceps press, barbell squat [17] | Reminder before the first set, and a machine version if you are alone |
| Learn it with a professional first | Deadlift, barbell squat | Not in a first-timer's plan. The app explains why, gives a similar safer exercise, and has a button "I learned it with a trainer" |

A deadlift does not need someone to catch the bar, because you can put it down. It needs someone who can see your technique. Training with supervision gave somewhat better strength results in a review of 12 studies [21] summary. The app never blocks an adult who decides differently.

Olympic lifts (clean, snatch) are not in the app, because they can't be taught safely by text and drawings. **(my call)**

**First weeks and after a break:** fewer sets and light weights. Doing far too much at once is the main cause of a rare but serious muscle injury. Very strong pain, swelling or dark urine after training means see a doctor at once. [22] summary

**Health check:** heart, kidney or metabolic disease, chest pain, fainting or unusual breathlessness means see a doctor before starting [23] summary. The answer is not stored. Stop at once with chest pain, dizziness or sudden sharp pain.

The app is general information. It is not a doctor or a coach.

## 6. Before an exercise is published

- At least one trustworthy source is read for its setup and its safety level.
- The drawing is compared with the text. Some free drawing sets label pictures wrongly.
- The Arabic text is checked for clear, simple words.
- **Best if you can get it:** a qualified trainer reads the exercise texts once. I can't replace that, and the app must not claim it happened if it didn't.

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
