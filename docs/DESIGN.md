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
8. **Teach by showing, not by opening.** "كيف ألعبه؟" is a 3D show that plays by itself, one movement and one sentence at a time (section 7). Nobody has to open rows one by one. It pauses when someone takes over, and does not play by itself when the phone asks for less motion.
9. **Ask only what changes the answer.** A first-timer gets four questions. The recovery question appears only for people who have trained before.
10. **An intro, but no tour.** The intro is a short film that sets the mood (section 8). It never explains buttons. Help sits where it is needed.
11. **Workout screens never scroll**, even on a 360 by 660 screen with normal text size.

## 2. The weight plate

The app has one memorable shape: a round weight plate.
- The moving 3D body stands in front of it.
- The ring around it shows the sets. Each finished set fills one part.
- During rest, the same plate turns yellow and becomes the clock.
- At the end, the ring shows the exercises finished.

- **The week is the same idea:** a loaded bar. A tall coloured plate is a training day, a small collar is a rest day, a tick means done. Tap a plate and a body turns below it with that day's muscles glowing.

One shape does the work of a picture, a progress bar and a timer, so the eye always looks at the same spot. Everything else stays quiet.

- **Colours:** blue is for what you can press and for progress. Yellow is only rest and warm-up: "not a normal set". Orange-red is only the working muscle and safety. Green means "good for you", "saved" or "correct". See section 3.
- **Letters:** stored inside the app. Normal text 16 to 18, small text 14 or more, main button 20.
- **Alignment:** under the plate, titles are centred. Lists and longer text start from the right.
- **Sizes:** every button at least 44 by 44, workout buttons at least 50 high.

### Three looks, the owner picks one

The sketch shows the same screens in three looks. The screens, words and button places do not change.

| Look | Feeling | Letters | What is special |
|---|---|---|---|
| 1 (recommended) | Strong, like a gym | Alexandria | The top is full blue. During rest it turns full yellow, so you can read the clock from far away |
| 2 | Friendly and soft | Baloo Bhaijaan 2 | Every muscle group has its own colour. Round buttons |
| 3 | Quiet | IBM Plex Sans Arabic | White, with very little colour |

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
- Muscle colours in look 2 never use green, red or yellow, so they can't be mistaken for advice.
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
| هل تعافيت من التمرين السابق؟ | هل ارتاح جسمك من آخر تمرين؟ |
| قارن خططاً أخرى | غيّر الجدول |
| لا تؤدّه وحدك | لا تلعبه وحدك |
| قرّب لوحي كتفيك من بعضهما وأبقِهما هكذا | ارجع كتفيك للخلف وثبّتهما على البنش |
| ما خبرتك في التمرين؟ | هل تمرّنت من قبل؟ |
| ماذا يتوفر لديك؟ | أين ستتمرن؟ |

**Honest limit:** no test can prove that Arabic sounds natural. The owner, or another native speaker, should read the sketch and mark anything odd. Every correction goes into the table above.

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
9. **Never repeat a question before all are used.** After round 7 the button becomes "راجع أخطائي".

Why: guessing before seeing the answer helps people remember that answer. A review of 97 results found a medium effect (g = 0.54), and almost none for things that were not asked. [16] The choose-then-confirm step is how Duolingo works, according to people who studied its screens. [17] We found no study of this exact screen.

## 6. Before and after a workout

- **Warm-up first, always.** Yellow screen, a walking body, a 5-minute clock, and a red box: "لا تتخطَّ الإحماء". Skipping opens the reason first. Rules and evidence: `TRAINING.md`, section 7.
- **Machine not available:** one quiet link beside "كيف ألعبه؟", only before the first set. It asks one question with three answers. `TRAINING.md`, section 8.

## 7. The 3D exercise guide

Why 3D: the old still drawings changed so quietly that the change was missed. Reviews found moving pictures teach movements better than still ones: a medium to small effect overall, and a large one for physical movements [18][19] summary.

1. **Two tabs: الطريقة and أخطاء شائعة.** The method plays first, then the mistakes follow by themselves.
2. **A mistake is always followed by the right way, from the same camera.** Studies of learning a movement by watching found that wrong and right together taught better than right alone, and wrong alone was worst [20] read. They were not done on weight training.
3. **Say which one it is before the movement starts** [21] summary. Red frame, cross and "خطأ شائع", or green frame, tick and "الصحيح". Never colour alone.
4. **Change only the wrong thing.** The rest of the body stays the same, so the eye sees one difference. A circle marks the place. Angles are measured from the model itself and written in degrees.
5. **A new sentence must be impossible to miss:** the text panel slides in, its colour changes, the camera moves, the label changes and the bar above moves on, all together.
6. The working muscle glows. On the breathing step, "خذ نفساً" and "أخرج النفس" follow the body.
7. One sentence per step, about 4.5 seconds. It can be paused, moved by hand and replayed.
8. If the phone asks for less motion: a still body in the position that matters, and taps to move on. If 3D doesn't work: the written steps.
9. Nothing plays while the page is hidden, and only one body moves at a time, to save battery.
10. The body is a plain statue without a face or hair to notice, so it stays about the movement.

## 8. The intro

About 8 seconds, shown once, with "تخطَّ" from the first moment. One person lifts the same bar three times and it gets heavier: "ابدأ خفيفاً"، "تعلّم الحركة الصحيحة"، "ثم زد الوزن شيئاً فشيئاً". Then the name and one button. It can be watched again from the account screen. It explains no buttons, because in a test with 70 people tutorials did not help [4].

## 9. Where this comes from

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
