# Start here

**`docs/STATUS.md` is the one status file. Read it first. It is enough to continue from a new account with only this repo.**

1. Read `docs/STATUS.md`: where we are and what is next.
2. Read `docs/SPEC.md`: what we are building.
3. Read `docs/TRAINING.md` before touching exercises, plans or advice.
4. Read `docs/LEARN.md` before touching anything about food, supplements, muscles or rest.
5. Read `docs/DESIGN.md` before touching any screen or any Arabic text.
6. `docs/MAINTENANCE.md` is the owner's own guide: "to change X, look in Y", how to publish, sensitive files, what to send if they only have the free Claude plan. Keep it true when files move. A test checks that every file it names exists.

After every finished step, update `docs/STATUS.md` by replacing old lines, not adding to them, so the owner can come back after months and just say "read CLAUDE.md and continue".

## How to work with the owner
- Reply in 5 lines at most. First line is DONE or NOT DONE, then only what they must do next.
- Use simple words. The owner is not expected to read code.
- Research deeply, then decide. Ask only what truly can't be decided without them.
- Never ask for passwords or tokens. Spend nothing: free plans only.
- Say honestly what was not tested.

## Rules for the app
- Nothing is copied from the old app (`src/App.jsx` and the rest) into the new one.
- Every limit or suggestion in the app shows its reason. Never call common advice "science".
- One job per screen. Never overwhelm. Write Arabic from the meaning, never translate it.
- Arabic first and right to left. English is added last.
- Every push to `main` changes the live website at once.

## The owner's rules (23 December 2026)
Also follow the owner's my-app-rules skill.
1. Answer in 5 lines at most. Start with DONE, NOT DONE or QUESTION, then only what the owner must do next.
2. Never guess. If it is about what the owner wants, ask. If it is a fact, research it deeply in official and independent sources until it is clear, and say so if it still isn't.
3. Choose the best way to build it, free tools only. Follow this project's own docs, and say if one of these rules doesn't fit.
4. Before a push, merge or version change, check if that sends something to real users. If it does, ask first.
5. Never touch user data, keys or backups, and never delete repos or unmerged work, without the owner's yes.
6. Test it yourself first, with fake data. Then give one block to paste and say what to click. PC tests stay in `~/Testing/training-log`, away from the real app and its data. Ask before any phone test.
7. No mystery files on the owner's PC. When they say it works, give one block that removes everything the test added. List old branches and test releases, and the owner decides.
8. Only trusted tools and the permissions the app needs. Never ask for passwords or tokens in chat.
9. DONE means it was run and it works. Say what couldn't be tested. Save decisions and status in the docs.
