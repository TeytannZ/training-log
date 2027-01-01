# Start here

**`docs/STATUS.md` is the one status file. Read it first. It is enough to continue from a new account with only this repo.**

1. Read `docs/STATUS.md`: where we are and what is next.
2. Read `docs/SPEC.md`: what we are building.
3. Read `docs/TRAINING.md` before touching exercises, plans or advice.
4. Read `docs/LEARN.md` before touching anything about food, supplements, muscles or rest.
5. Read `docs/DESIGN.md` before touching any screen or any Arabic text.
6. `docs/MAINTENANCE.md` is the owner's own guide: "to change X, look in Y", how to publish, sensitive files, what to send if they only have the free Claude plan. Keep it true when files move. A test checks that every file it names exists.

After every finished step, update `docs/STATUS.md` by replacing old lines, not adding to them, so the owner can come back after months and just say "read CLAUDE.md and continue".

**The new app is on the branch `claude/upbeat-mendel-y6hnou` until it is published. `main` still holds the old app, which is the live website.** If `src/domain` doesn't exist where you are, you are on the wrong branch.

## How to work with the owner
- Reply in 5 lines at most. First line is DONE or NOT DONE, then only what they must do next.
- Use simple words. The owner is not expected to read code.
- Research deeply, then decide. Ask only what truly can't be decided without them.
- Never ask for passwords or tokens. Spend nothing: free plans only.
- Say honestly what was not tested.
- The final choice is Claude's, design included, after deep research. The owner throws in ideas and doesn't want to limit it. What they refused is in `docs/STATUS.md`, "What the owner said no to".
- They will forget things, so remind them. At the end of each step say which sensitive access can be removed now, with one ready block or exact clicks (`docs/STATUS.md`, "Access the owner wants gone").
- They must see what happens: a short word now and then during long work.

## Rules for the app
- Nothing is copied from the old app (`src/App.jsx` and the rest) into the new one.
- Every limit or suggestion in the app shows its reason. Never call common advice "science".
- One job per screen. Never overwhelm. Write Arabic from the meaning, never translate it.
- Arabic first and right to left. The app always starts in Arabic. English is the second language, written from the meaning too.
- Every push to `main` changes the live website at once.
- `src/domain` depends on nothing. Screens never talk to Firebase themselves, only `src/data/server.ts` does. No file over about 300 lines. No new library without checking who makes it.
- A fault gets a test that fails first, then the correction.
- This repo is public: nothing personal, no names of the owner's other projects, no keys.

## The owner's rules (23 December 2026)
Also follow the owner's my-app-rules skill. If this Claude account doesn't have it, the part after these nine rules says what it adds.
1. Answer in 5 lines at most. Start with DONE, NOT DONE or QUESTION, then only what the owner must do next.
2. Never guess. If it is about what the owner wants, ask. If it is a fact, research it deeply in official and independent sources until it is clear, and say so if it still isn't.
3. Choose the best way to build it, free tools only. Follow this project's own docs, and say if one of these rules doesn't fit.
4. Before a push, merge or version change, check if that sends something to real users. If it does, ask first.
5. Never touch user data, keys or backups, and never delete repos or unmerged work, without the owner's yes.
6. Test it yourself first, with fake data. Then give one block to paste and say what to click. PC tests stay in `~/Testing/training-log`, away from the real app and its data. Ask before any phone test.
7. No mystery files on the owner's PC. When they say it works, give one block that removes everything the test added. List old branches and test releases, and the owner decides.
8. Only trusted tools and the permissions the app needs. Never ask for passwords or tokens in chat.
9. DONE means it was run and it works. Say what couldn't be tested. Save decisions and status in the docs.

## What the my-app-rules skill adds
- What wins: the owner's current message, then this file and the docs, then the skill. Safety rules give way only to a clear yes about that exact thing.
- All questions go in one message, each with the answer you recommend.
- What the owner must run is one complete block that ends with a short RESULT to send back. Never ask them to edit a command.
- Blocks that delete use full paths only, no wildcards, and show what is left. Never real data, keys or backups.
- Never change the app's ID, signing key, storage place, shape of the data or update address once people use it, without a tested way over, a backup and the owner's yes.
- Ask before adding anything to the PC outside the app's folder. Nothing of this project goes into `~/Documents`.
- Some of the owner's projects keep keys in a private folder on the PC that exists nowhere else. Never move it, clean it or ask to see it. This project's is `~/Keys/training-log`, once it is made.
- Keep the list of every place the app writes to (`docs/STATUS.md`, "Places the app writes to").
- Before a release, try the real thing as a person gets it: install, open, update with the data kept, remove.
- Easy and never crowded. Looks matter a lot to the owner.
