# How the app looks and talks

Read this before writing any screen or any Arabic text. The clickable model of all this is in `sketch/`. The goal is one sentence: **someone who is tired, new to the gym and holding the phone in one hand always knows the one thing to do next.**

## 1. Keeping it calm

1. **One job per screen.** One picture, one title, one main button. If a screen needs two main buttons, it is two screens.
2. **The main button never moves.** Full width, at the bottom, same height on every full screen. On the three main tabs it sits just above the tab bar.
3. **A second choice is plain text above the main button.** Never two coloured buttons together.
4. **Back is always the arrow at the top right. Less common actions are always behind the three dots at the top left.** Ending a workout early lives there, so nobody taps it by accident.
5. **Undo is a word (تراجع), never the back arrow.** The back arrow must never delete anything.
6. **One line of explanation at most.** Longer reasons open with "لماذا؟".
7. **We choose, they can change.** The app shows one suggested schedule. Other schedules are one tap away.
8. **Teach by showing, not by opening.** "كيف ألعبه؟" is a short 3D show, one movement and one sentence at a time (section 7). **It never opens by itself.** The first time its button stands out, later it is quiet. Doing nothing skips it. People prefer help they ask for, and forced tutorials didn't help in a test [4].
9. **Ask only what changes the answer.** A first-timer gets four questions. The recovery question in the first setup appears only for people who have trained before. **During training there is one question at most**, "كيف كان الوزن؟", and only until the app knows the weight. Anything the app can work out from weight and reps is never asked.
10. **An intro, but no tour.** The intro is a short film that sets the mood (section 8). It never explains buttons. Help sits where it is needed.
11. **Workout screens never scroll**, even on a 360 by 660 screen with normal text size.

## 2. The look: the stage

Chosen by the owner on 23 December 2026 out of three. The equipment stands on a dark stage that fills the top of the screen, and everything to read or press is below it.

| | |
|---|---|
| Colours | Six sets to choose from: charcoal and coral (the usual one for now), pine and rose, aubergine and mint, burgundy and gold, violet and peach, coffee and sage. **No blue**, the owner's wish |
| Letters | Readex Pro, stored inside the app. Normal text 16 to 18, small text 13 or more, main button 20 |
| Shapes | Round and soft |
| Today | Large moving picture, the workout's name and its rough length, this week's count, then small pictures of the exercises |
| Workout | Picture on top, the muscles in one quiet line, weight and reps in two bubbles |
| Rest | The light drains down the stage |

Rules:
- **Never one colour in many shades.** The owner found that overwhelming. Each set has a dark stage and a button in two colours that really differ, and the grounds, cards and texts are a calm grey that all sets share. A test measures both.
- **Every set has the same roles**, so nothing has to be learned again: a dark stage, a light ground, one colour to press, one for what is chosen. Green and red for advice and the colours of the muscles are the same in all.
- One colour for what you press. Warm-up has its own colour, so nobody mistakes it for a normal set.
- **In an exercise picture, only muscles are warm.** Equipment and plates have the quiet colour of the stage there. Plates in the colour of the button appear only in pictures of equipment alone. So the eye finds the muscles at once.
- Green, grey and red with a word are only for advice (section 3).
- Text over a picture always sits on a fade to the plain stage colour.
- Every button at least 44 by 44, workout buttons at least 50 high (46 on very small phones).
- Light and dark versions. Contrast at least 4.5 to 1, checked by a test.

## 3. Colour gives the advice

People should see the recommendation before they read it.

| Colour | Meaning | Words on it |
|---|---|---|
| Green | Best for you now | الأنسب، مناسب، سهل البداية |
| Grey | Fine | يكفي، ممكن |
| Red | Not now, or be careful | كثير، مع مدرب، ليس وحدك |

- **Always with a word on it.** Never colour alone, because some people can't tell red from green.
- **It depends on the person's answers.** Five days is red for a beginner and grey for someone experienced.
- **Red never blocks.** The person can still choose it, and sees one short sentence with the reason.
- **Three levels only.** No yellow, because yellow is rest and warm-up.
- Used on: training days, schedules, today's weight, the exercise list, bench angles, and lesson answers.

## 4. The Arabic

**Write the meaning in Arabic from the start. Never translate an English sentence.** Test: read it aloud. If you would not say it to a friend at the gym, rewrite it.

1. **Simple written Arabic**, correct but light. No dialect, because users may come from different countries. Gym words stay as people say them.
2. **Short sentences.** One idea each.
3. **Buttons say what happens:** "ابدأ المجموعة 2", not "متابعة" or "نعم".
4. **No "تم" + noun, no "قم بـ", no "يرجى".** Write "حفظنا تمرينك", not "تم حفظ التمرين بنجاح".
5. **One word for one thing**, everywhere.
6. **Numbers agree with the word:** تكرار، تكراران، 3 تكرارات، 11 تكراراً.
7. **Never blame or scare.** Say what to do.
8. **Numbers beat words like "a little".** Use a number people can picture: "300 غرام", "6 من كل 10". Always out of 10 or 100, with a picture of it. In studies, readers guessed wrong more often with words like "rare" than with numbers. [14][15]
9. **If a number is true but sounds bigger than it is, put the plain word first and the number next to it.** Never hide it.
10. **Never say "many people think so"** or anything else about people without a source.

### Our words

| We say | We don't say | Why |
|---|---|---|
| جدول | خطة، برنامج | "جدول تمارين" is what people write and search for |
| بنش برس، سكوات، ديدلفت، ليج برس | ضغط الصدر بالبار، القرفصاء، الرفعة المميتة، ضغط الأرجل | These are the names used in the gym. The library search finds both |
| سحب أرضي | تجديف بالكيبل جالساً | Same |
| مجموعة، تكرار | جولة، عدّة | Used in nearly all Arabic training pages. "عدة" without marks can also mean "equipment" or "several" |
| كيلو | كغ | The spoken word |
| كوع | مرفق | The everyday word |
| كيف ألعبه؟ | كيف أؤدّيه؟، طريقة اللعب | "أؤدّيه" is stiff, "طريقة اللعب" sounds like a video game |
| أنهيت المجموعة 1 | سجّل المجموعة، تم | You press it after the set, so it says what you just did. "سجّل" sounds like paperwork |
| كم تكراراً لعبت؟ | سجّل التكرارات | Asked during rest, when the answer is known |
| 30 ثانية أخرى | زد 30 ثانية | What a person would say |
| تراجع | تصغير، رجوع (for undo) | Clear result |

### Before and after

| Before | After |
|---|---|
| كم تكراراً إضافياً كنت تقدر عليه؟ | كيف كان الوزن؟ ثقيل، مناسب، خفيف، خفيف جداً |
| قارن خططاً أخرى | غيّر الجدول |
| لا تؤدّه وحدك | لا تلعبه وحدك |
| قرّب لوحي كتفيك من بعضهما وأبقِهما هكذا | ارجع كتفيك للخلف وثبّتهما على البنش |
| ما خبرتك في التمرين؟ | هل تمرّنت من قبل؟ |
| ماذا يتوفر لديك؟ | أين ستتمرن؟ |

**Honest limit:** no test can prove that Arabic sounds natural. The owner, or another native speaker, should read the sketch and mark anything odd. Every correction goes into the table above.

### The English

English was added last. It has exactly the words the Arabic has, and TypeScript refuses it if one is missing.

1. **Written from the meaning, like the Arabic.** Plain gym English, short sentences, the same facts and numbers. A test compares the numbers of the Learn questions in both.
2. **The screen turns around** (left to right). Arrows turn with it. The 3D pictures and the chart don't, so "front" always stands under the right half of the picture.
3. **The machine's name is shown only when it adds something.** In English it is often the same as the exercise.
4. **Digits:** 123 or ١٢٣ in Arabic, always 123 in English. With ١٢٣ the point, the comma and the percent sign change too: ٢٢٫٥ and ٥٠٪.
5. **Pound** is "باوند" in Arabic, as people in gyms say it. The school word "رطل" isn't used.
6. **Accessibility:** a tool (axe) checks every screen in both languages and both colours: names for screen readers, contrast and more.

## 5. Asking a question

A question must look different from a fact.
1. The question is large, with a "؟" on its picture.
2. "دورك. اختر جواباً:" stands above the answers, and each answer has an empty circle.
3. The main button is grey and says "اختر جواباً أولاً" until something is chosen. Then it says "هذا جوابي".
4. Choosing shows nothing yet. The person can change their mind.
5. Then green with a tick, or red with a cross, always in words, with what they chose and why.
6. "لا أعرف" is always there and is never shown as a mistake.
7. No score, no streak, no countdown.
8. **Always show where you are.** Seven numbered circles stand for the seven rounds: green tick for done, filled for next. The end screen says "أنهيت الجولة 1 من 7", and the button says "الجولة 2: 3 أسئلة جديدة". The next round shows different pictures.
9. **Never repeat a question before all are used.** After round 7 the button becomes "راجع هذه الأسئلة", and brings back what was wrong or not known. It doesn't say "mistakes", because "لا أعرف" is not one.

Why: guessing before seeing the answer helps people remember that answer. A review of 97 results found a medium effect (g = 0.54), and almost none for things that were not asked. [16] The choose-then-confirm step is how Duolingo works, according to people who studied its screens. [17] We found no study of this exact screen.

## 6. Before and after a workout

- **Warm-up first, always.** Its own warm colour, a treadmill with a running belt, a 5-minute clock, and a red box: "لا تتخطَّ الإحماء". Skipping opens the reason first. Rules and evidence: `TRAINING.md`, section 7.
- **Machine not available:** one quiet link beside "كيف ألعبه؟", only before the first set. It asks one question with three answers. `TRAINING.md`, section 8.

- **After the last set there is one screen, not two.** An extra "last set" screen with only a number and "finish" was tried, and the owner couldn't tell what it was for. Now the last set opens "أنهيت تمرين اليوم": today's muscles, what was done in each exercise, and "تم". Something wrong? Tap that exercise and correct it.
- **A number to check always stands under a question,** such as "كم تكراراً لعبت؟". A number alone explains nothing.

## 7. Pictures and the exercise guide

**No people and no animals in any picture, icon, intro or photo.** The owner's rule. It also suits people who avoid pictures of living beings. In detail:
- **Draw:** equipment, food that is no animal shape, objects, charts, and for movements one plain ivory stand, like the ones tailors use: a trunk closed by a flat dark lid, smooth limbs, balls for hands.
- **Never draw:** a head, neck, face, eyes, fingers, skin, hair, clothes, a statue or a cartoon.
- **The whole stand in every exercise:** trunk, arms, legs and feet. Drawing only some parts looked strange and hid muscles. Where a neck would start there is only a flat green lid, and the joints are plain green caps.
- Icons too: the account icon is two sliders, not a head and shoulders.
- Photos of machines without people are fine.

How the guide works:
1. **It opens only when tapped**, and one tap closes it.
2. **Two tabs: الطريقة and أخطاء شائعة.** The method plays first, then the mistakes follow.
3. **A mistake is always followed by the right way, from the same camera.** Studies of learning a movement by watching found that wrong and right together taught better than right alone, and wrong alone was worst [20] read. They were not done on weight training.
4. **Say which one it is before the movement starts** [21] summary. Red frame, cross and "خطأ شائع", or green frame, tick and "الصحيح". Never colour alone.
5. **Change only the wrong thing**, so the eye sees one difference. A circle marks the place. Angles are measured from the model itself and written in degrees.
6. **A new sentence must be impossible to miss:** the text panel slides in, its colour changes, the camera moves and the bar above moves on, all together.
7. **All the muscles are painted on the stand, in their real place and outline.** They bend with the part they sit on and never slide or stretch. A test checks this. Coral works most, peach helps, sand with stripes keeps you steady, each with a thin edge. The stripes and the words mean nobody has to tell colours apart.
8. The last step is "العضلات": the stand still, from the front and the back, with "تعمل أكثر", "تساعد" and "تثبّت جسمك" in words. The same picture opens from the line under the exercise's name. Many training apps show muscles this way, so people know it [24].
9. **The model does exactly what the sentence says, and only that.** Each sentence has its own movement, camera and mark: a ring on the place, a line for a width, or a label. "خذ نفساً" and "أخرج النفس" follow the movement. `test-lessons.cjs` measures the model against every sentence, so text and picture can't drift apart.
10. One sentence per step, and its movement plays twice, about 5 to 9 seconds. Between rounds it fades. It never plays backwards. It can be paused, moved by hand and replayed.
11. If the phone asks for less motion: a still picture, and taps to move on. If 3D doesn't work: the written steps.
12. Nothing plays while the page is hidden, and only one picture moves at a time, to save battery. The small pictures of a long list are drawn when they come near the screen, one per frame.

Moving pictures teach movements better than still ones: a medium to small effect overall, a large one for physical movements [18][19] summary.

## 8. The intro

About 8 seconds, shown once, with "تخطَّ" from the first moment. Only a barbell: it gets one light plate ("ابدأ خفيفاً"), moves along a straight line ("تعلّم الحركة الصحيحة"), then gets heavier ("ثم زد الوزن شيئاً فشيئاً"). Then the name and one button. It can be watched again from the account screen. It explains no buttons.

## 9. Progress

- **One sentence, one chart, one month.** Best numbers, sets for each part of the body and past workouts are one tap deeper, on three buttons at the bottom, like in My schedule.
- **Today is on the right of the chart, so more weight goes up.** Sources disagree. Apple says it depends on the country, and prefers right to left for the days of a battery chart [25]. Datawrapper and a 2024 paper also show time from right to left in Arabic [26][27]. We found no test of what Arabic readers understand better. The owner approved the sketch with today on the right, school maths is drawn that way, and a line that seems to fall is the worst mistake this page could make. So we keep it, write the date under both ends and mark today with a big dot. **(my call)** Bars that show an amount do start from the right.
- **One line only.** Numbers stand only at both ends. Touching the chart shows any other day.
- **Nothing red, no minus, no grade.** Zero sets for a part is a grey bar, not a warning.
- **Correcting is where the workout is:** open it, tap the exercise, change the weight for all sets at once or for each set. Deleting a workout asks first and says what changes.
- **A backup is one button.** Bringing one back shows what is new in the file before anything is added.

## 10. Settings

- **The first screen only shows where things are:** at most nine rows in cards, each with a sign, a name, and what is chosen now. So most questions are answered without opening anything.
- **Things that are chosen together stand together:** what touches training, what it looks like, language and numbers.
- **Colours are chosen by eye.** Each button is a small screen in its own colours, and a tap changes the whole app at once. No "save".
- Something that can't be undone is red, stands last, and asks once more in its own sheet.

## 11. Where this comes from

| Finding | How sure | Source |
|---|---|---|
| People liked simple pages that look familiar more than complex ones, even after a fraction of a second. | Good study, but of websites and of taste, not of use | [1] summary |
| Too many choices hurt most when the choice is hard and people don't know what they want. Beginners choosing a schedule fit that. | Review of 99 results. Some researchers disagree on the overall size | [2] summary |
| Show one question at a time, and only what matters now. | Expert guidance | [3] summary |
| Tutorials at the start did not help people do tasks better in a test with 70 people. | One study | [4] summary |
| Hard text is harder to understand on a phone. Short, simple text is fine. | Two studies by the same group | [5] summary |
| About half of phone users seen in the street held the phone in one hand. A wide button at the bottom suits both hands. | Large but old (2013) | [6] summary |
| Half of 800 gym members said knowing how to use the machines makes them less nervous. | Company survey | [7] summary |
| Colour labels like traffic lights help people pick better options. Tested on food labels, not on gym apps. | Several reviews | [10][11] summary |
| Splitting a lesson into short parts helps people learn it. Tested on school subjects, not on exercises. | Review of 56 studies, small to medium effect | [12] summary |
| Explaining why a wrong idea is wrong teaches better than only stating the fact. | Review of 33 studies, medium effect | [13] summary |
| Buttons should be verbs that say the result, and text should be written in Arabic first. | Agreement between Arabic writing guides | [8][9] read |

| People in one test rated tasks easier when they had skipped the tutorial (5.49 against 4.92 of 7, 70 people). | One study | [4] summary |
| Pairs of similar colours are seen as more harmonious, and a lighter shape on a darker ground is liked more. Tested on coloured squares, not on apps. | Good studies of taste | [22] summary |
| A simple shape teaches a movement about as well as video: results are mixed, with no clear winner. Tested with dots and lines, not with our stand. | Several small studies | [23] summary |

"Summary" means I read a search summary, not the full page. I found no good study of right-to-left phone layouts in gyms, or of whether plus and minus should swap sides in Arabic, so those are my choices and we test them.

A useful warning: an open fitness app had "cardio" translated as "عضلة القلب" (heart muscle). That is what word-by-word translation does.

1. [First impressions of websites, 2012](https://www.sciencedirect.com/science/article/abs/pii/S1071581912001127)
2. [Choice overload, 2015 review](https://chernev.com/wp-content/uploads/2017/02/ChoiceOverload_JCP_2015.pdf)
3. [Reducing effort in forms, Nielsen Norman Group](https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/)
4. [Mobile onboarding, Nielsen Norman Group](https://www.nngroup.com/articles/mobile-app-onboarding/)
5. [Reading on phones, Nielsen Norman Group](https://www.nngroup.com/articles/mobile-content-is-twice-as-difficult-2011/)
6. [Designing for thumbs](https://www.scotthurff.com/posts/how-to-design-for-thumbs-in-the-era-of-huge-screens/)
7. [Gym nerves survey, PureGym](https://www.puregym.com/blog/how-to-overcome-gymtimidation/)
8. [Arabic content style guide](https://github.com/UX-Writing/Content-Style-Guide-in-Arabic)
9. [Saudi UX writer guide](https://github.com/aboalkeer/saudi-ux-writer)
10. [Colour labels on food, 2021 review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8491916/)
11. [Food labels and choices, review](https://researchgate.net/publication/287977813_Impact_of_food_labelling_systems_on_food_choices_and_eating_behaviours_a_systematic_review_and_meta-analysis_of_randomized_studies)
12. [Splitting lessons into parts, 2019 review](https://www.researchgate.net/publication/330143605_A_Meta-analysis_of_the_Segmenting_Effect)
13. [Correcting wrong ideas, 2022 review](https://www.researchgate.net/publication/358088059_Refutation_Text_Facilitates_Learning_a_Meta-Analysis_of_Between-Subjects_Experiments)
14. [Words or numbers in health information, 2014 review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4153005/) (read)
15. [Showing health numbers, 2025 review](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12236432/) (read)
16. [Guessing before learning, 2023 review](https://pubmed.ncbi.nlm.nih.gov/37640836/) (abstract read)
17. [Duolingo screen review](https://theuxologist.com/patterns/f0f17ebc-500a-42e5-97cc-6e1dbf572c34) (summary)
18. Höffler and Leutner 2007, review of moving and still pictures: d = 0.37 overall, 1.06 for physical movements (found through search, not read)
19. Berney and Bétrancourt 2016, review: g = 0.23 (found through search, not read)
20. [Learning from right and wrong examples, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8729145/) (read, a hand task)
21. [Telling watchers what they will see, 2016](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4732016/) (summary)
22. Schloss and Palmer 2011, colour pairs: [PMC3037488](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3037488/) (summary)
23. Studies comparing dots, stick lines and video for learning movements, for example Ghorbani and Bund 2016 (found through search, not read)
24. Muscle pictures with main and helping muscles, for example [Jefit](https://www.jefit.com/features/bodymap) (company page, shows it is common, not that it works better)
25. [Design for Arabic, Apple, 2022](https://developer.apple.com/videos/play/wwdc2022/10034/) (summary)
26. [Charts from right to left, Datawrapper](https://www.datawrapper.de/blog/right-to-left-visualizations) (summary)
27. [Direction in Arabic charts, IEEE VIS 2024](https://discovery.ucl.ac.uk/id/eprint/10194127/) (summary)
