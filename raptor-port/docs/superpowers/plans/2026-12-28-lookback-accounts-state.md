# The look-back accounts and shared-inputs job: where it stands (chat 621, 28 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B3. The plan: `2026-12-24-lookback-accounts-fix-plan.md` (on `origin/claude/lookback-notes-569`, with the briefs; read them with
`git show`, `MSYS_NO_PATHCONV=1` first in Git Bash). The chat's block in `HANDOFF.md` points here; this page holds the detail. His go for this job is given (the session that started this chat said so). Nothing goes live without his "merge live".

- **Branch** `claude/lookback-accounts`, off `main` at `2dc7bd4d8d`; no pull request yet. **No app file is changed.** Own packages and a build are in the chat's folder.
- **Drawn, words reviewed, put to him:** `raptor-port/docs/mock/2026-12-28-lookback-accounts/` (`shoot.mjs`, `index.html`, `img/`): 1, Saber's bell when Ranger takes
  Outlaw off, "Outlaw taken off · Ranger" (D4493), and the emptied brief's line, never shown to him before, "Deleted with only Outlaw left in it · Ranger"; 2, "Deleted for ALL AVAIL ·
  Ranger" (D4495); 3, the Leave War's "Delete Static?" card in D4346's look; 4, the SXO words on Quals (R7-5), "the Highlight filters, and the SXO group and Manning counters on the
  Leave War". A fresh Opus reviewed the words (D4345).
- **With him since 28 Dec 26:** https://claude.ai/artifact/Q123sDmTSjFM6kiHK6sfMm (version 1798398533-ec56, cleared as `P-95d80a2f`): four numbered drawings, each recommended as drawn. His answer is awaited.
- **His words so far, 28 Dec 26, to chat 621:** on drawing 3, *"3 the delete button for the rest of the app is it red?"*; told that most of the app's Delete is reddish and the Leave War's posting
  cards are dashed grey by his own choice (D332, D2732, D2744), and asked "Question 3: should Delete on the Leave War's posting cards be red?", A make it red (recommended; the leave and bid
  sheets stay grey; drawn for him before it is built), B keep it dashed grey: *"A"*. **Drawings 1, 2 and 4: not answered yet.**
- **Next, on his answer:** record it (a ruling, or a look-only choice of this job: `record-decisions.md` §The rule), then build what is free, below. A changed drawing is drawn again,
  its list signed again (`node raptor-port/scripts/ask-gate.mjs hold`) and cleared by a fresh helper before he sees it.
- **For the build, from the word review:** the line names only people that scheduler added (D4493); three or more of those at once read "3 people taken off", as the bell does today (both told to him on the page); a scheduler who filed the
  input keeps today's "Deleted", one line, not two; an input of exactly two would read "Deleted for all 2 people" by the agreed pattern, and "both people" reads better: draft it with
  step 4. The plan's §5 is wrong that the Leave War shows "(S)" after a man's CAT: only a test calls that code.
- **Then build** by the plan's §6. Step 1's card, step 3 and step 6 are free once he has answered. Step 2 and step 4 write `state/perms.ts`: wait.
- **Agreed with the other chats, 28 Dec 26:** 619 (OIL) goes first on `leavewar/ui/BidPicker.tsx`, `leavewar/ui/SelectSheet.tsx`, `state/perms.ts`, `leavewar/state/store.ts`,
  `leavewar/sync.ts`, `state/person-delete.ts`, `state/plan.ts`, `ui/caldrag.ts`, and will message when its last step has landed; `bidpicker.css` waits with them. 620
  (published record): no overlap. Its R2-5 fix reads the history rows of a man's own part, so the build of `commitInput` must keep them: `inp:<shared id>:people` with `inp:<part id>` pv ['','1'] and him in `sub`, in one step; a delete's pv ['1','']; a Reject's `inp:<part id>:filed` pv ['','r']. Message it first if one must change. 618: the trim is live; its successor, 622, says when the faster checks are, and messages before splitting a test file. Its later
  master admin rule may need `perms.ts` and `undo-wire.ts` and it asks first; new tests go in new files, not into `escmembers-*`, `escpairs`, `inputafter`, `msq-guard-*`,
  `histjump` or `changes-doors`.
- **Astra:** ask him before each use (D4595, on `origin/claude/ask-astra-first-602`, not on `main`); until then a fresh, blind Opus or Fable takes its seat.
- **Seen, not in this job:** [QUALS-SANS-ASK]'s line could be drawn with the next Quals round; [ASK-TWICE-AMBER] place 8 and [BELL-WORDS-CLEAR] will reuse these words.
- **Not checked:** nothing built, so nothing walked; the look-back's saved tests were not run again here (chat 615 ran them on this same commit).
- **Rulings:** none new.
