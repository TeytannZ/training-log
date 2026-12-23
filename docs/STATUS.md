# Where we are

Updated: 23 December 2026

**Stage:** design. The new app is not built. The live website is still the old app.

**Next step:** the owner picks look 1, 2 or 3 and approves `docs/SPEC.md`. Then build in the order of its section 11.

## Done
- [x] Audit of the old app
- [x] Research on training, apps, Android rules, free limits and design
- [x] `docs/SPEC.md`: sixth draft
- [x] `docs/TRAINING.md`: what the app teaches, with sources
- [x] `docs/DESIGN.md`: rules for calm screens and natural Arabic, with the word list
- [x] `docs/LEARN.md`: food, supplements, muscles and rest, with sources and where the owner's view and the evidence differ
- [x] Clickable sketch, sixth version, in three looks (a private Claude page, not in this repo)

## Build steps
- [ ] 1. Project, look, right to left, tests
- [ ] 2. Training rules
- [ ] 3. Today, workout, rest
- [ ] 4. Questions, plans, sharing, exercises, Learn
- [ ] 5. Progress, backup
- [ ] 6. Sign-in, approval, sync, security rules
- [ ] 7. Android app, rest alarm, updates
- [ ] 8. English
- [ ] 9. Check with the owner, merge, publish
- [ ] 10. `docs/MAINTENANCE.md`

## Decided
- Rebuilt from zero. Nothing is copied from the old app.
- No coaching, community, chat or AI.
- Only people the owner knows, with approval. Free services only.
- 2 to 6 training days, always with the reason. One suggested schedule, others one tap away, easy to change.
- Colour shows what suits the person: green, grey, red, always with a word. Red never blocks.
- "How do I do it?" plays by itself.
- A Learn section that asks, waits, then explains. No question on Today. No food tracking, no gram targets.
- The website is the main app and is installed from the browser. The Android file is an extra.
- Updates download first and ask later. They never lock anyone out.
- Small effects are shown as numbers people can picture.
- One job per screen, main button always at the bottom, details only when asked.
- Arabic is written from the meaning, never translated.
- Final design decisions are Claude's. The owner's ideas are ideas, not orders.

## Still open
- Owner's choice of look 1, 2 or 3 (look 1 is recommended)
- Owner's approval of the spec
- A native speaker's corrections to the Arabic wording
- Whether a qualified trainer can read the exercise texts once, and a dietitian or doctor the food lessons
- Whether the food section should show the verse "وكلوا واشربوا ولا تسرفوا" (owner's choice; not in the sketch)
- Sources marked "summary" in `LEARN.md` must be read before their lessons ship

## Not to forget
- Every push to `main` changes the live website at once.
- The branch for this work is `claude/upbeat-mendel-y6hnou`.
- The old app's Firebase project should be deleted after the new app is live. Old accounts and workouts are not carried over.
