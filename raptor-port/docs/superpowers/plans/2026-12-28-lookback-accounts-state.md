# The look-back accounts and shared-inputs job: where it stands (chat 621, 28 Dec 26)

**BUILT AND CHECKED the same day by chat 624 (pull request 1090); what follows is the state before it.** Today's state: this chat's block in `HANDOFF.md`, and the evidence sheet `../../handpass/2026-12-28-lookback-accounts.md`.

For [ASTRA-LOOK-BACK-FAULTS], Part B3. The plan: `2026-12-24-lookback-accounts-fix-plan.md` (on `origin/claude/lookback-notes-569`, with the briefs; read them with
`git show`, `MSYS_NO_PATHCONV=1` first in Git Bash). The chat's block in `HANDOFF.md` points here; this page holds the detail. His go for this job is given (the session that started this chat said so). Nothing goes live without his "merge live".

- **Branch** `claude/lookback-accounts`, off `main` at `2dc7bd4d8d`; no pull request yet. **No app file is changed.** Own packages and a build are in the chat's folder.
- **Drawn, words reviewed, put to him:** `raptor-port/docs/mock/2026-12-28-lookback-accounts/` (`shoot.mjs`, `index.html`, `img/`): 1, Saber's bell when Ranger takes
  Outlaw off, "Outlaw taken off · Ranger" (D4493), and the emptied brief's line, never shown to him before, "Deleted with only Outlaw left in it · Ranger"; 2, "Deleted for ALL AVAIL ·
  Ranger" (D4495); 3, the Leave War's "Delete Static?" card in D4346's look; 4, the SXO words on Quals (R7-5), "the Highlight filters, and the SXO group and Manning counters on the
  Leave War". A fresh Opus reviewed the words (D4345).
- **With him since 28 Dec 26:** https://claude.ai/artifact/Q123sDmTSjFM6kiHK6sfMm (version 1798398533-ec56, cleared as `P-95d80a2f`): four numbered drawings, each recommended as drawn. Answered: below.
- **His words so far, 28 Dec 26, to chat 621:** on drawing 3, *"3 the delete button for the rest of the app is it red?"*; told that most of the app's Delete is reddish and the Leave War's posting
  cards are dashed grey by his own choice (D332, D2732, D2744), and asked "Question 3: should Delete on the Leave War's posting cards be red?", A make it red (recommended; the leave and bid
  sheets stay grey; drawn for him before it is built), B keep it dashed grey: *"A"*. Recorded as D4660; the red card is still to be drawn for him.
  On drawing 4 he asked, *"4 just to confirm if any of the standard quals is deleted. because some parts of the appp uses thatt to control how the app works. should we 1 not allow delete or 2 allow delete but if i want to add it back i can just pput the same name"*.
  Tried in the running app: "sxo" and "sc day" typed back bring the column and its ticks; "SC-DAY" makes a new empty column no rule reads. Put to him as question 5: A (recommended), delete stays
  and near spellings bring the real column back; B, as today; C, no delete for the columns the rules read. **His answers, 28 Dec 26, to chat 621:** *"Q5 B"* (delete stays exactly as today, the name must match),
  then *"the rest as recommended"* (drawings 1, 2 and 4 built as drawn). **All four drawings are answered; only the red Delete card is still to be drawn for him.** Rulings range: D4660 to D4669.
- **The red Delete's drawing** (D4660): `red-delete.html` beside the four drawings, its pictures `img/*-post-red.png` (part "post" of `shoot.mjs`: the app's own `.abtn.danger`, nothing else changed). A changed page is
  signed again (`node raptor-port/scripts/ask-gate.mjs hold`) and cleared by a fresh helper before he sees it.
- **The red Delete is approved as drawn:** *"Yes to the new delete button in red and medium"* and *"3 yes"* (28 Dec 26, about 03:35, to chat 624), to https://claude.ai/artifact/VVQaSn6XHaLmj5oHxoL7D1. No drawing waits for him; the Leave War's four posting cards may be built red. He also confirmed jobs 1 to 5 and Medium.
- **THE NIGHT OF 28 DEC 26, the jobs in order, rough times a guess:** all on this one branch, one builder at a time, checked once at the riskiest tier, FULL.
  1. The question card, one style (plan §1), without the Leave War's files: 1 h. 2. The SXO words (D4662), the LATE line and test (D4494), R7-3 and R7-4 noted as accepted: 30 min.
  3. The delete warning (plan §2b): 1½ h. 4. The lock goes, the refused filer, the bell (plan §2a, §2c), and the Leave War's posting cards in the new style: 2½ h, after 619's word.
  5. The FULL check (plan §7): the roll-call, scenarios by Astra and a fresh Opus, each blind; two fresh Opus walkers in Claude's cloud; two Astra sessions and one fresh Opus reading the code, with
  the security read (D4341; the multi-squadron build is live, so not its seven seats); fixes, re-walk, the sheet, the pull request: 3 h.
  **If 619 is not done by about 07:00:** finish and check 1 and 2 alone; 3 goes live only with 4 (plan §6), so it stays built and unchecked, and the morning report says so.
  **New sentences the build brings** (the refused filer's; the warning with ALL AVAIL): reviewed by a different fresh Opus (D4345), shown to him in the morning as built, his to change.
- **For the build, from the word review:** the line names only people that scheduler added (D4493); three or more of those at once read "3 people taken off", as the bell does today (both told to him on the page); a scheduler who filed the
  input keeps today's "Deleted", one line, not two; an input of exactly two would read "Deleted for all 2 people" by the agreed pattern, and "both people" reads better: draft it with
  step 4. The plan's §5 is wrong that the Leave War shows "(S)" after a man's CAT: only a test calls that code.
- **Agreed with the other chats, 28 Dec 26:** 619 (OIL) goes first on `leavewar/ui/BidPicker.tsx`, `leavewar/ui/SelectSheet.tsx`, `state/perms.ts`, `leavewar/state/store.ts`,
  `leavewar/sync.ts`, `state/person-delete.ts`, `state/plan.ts`, `ui/caldrag.ts`, and will message when its last step has landed; `bidpicker.css` waits with them. 620
  (published record): no overlap. Its R2-5 fix reads the history rows of a man's own part, so the build of `commitInput` must keep them: `inp:<shared id>:people` with `inp:<part id>` pv ['','1'] and him in `sub`, in one step; a delete's pv ['1','']; a Reject's `inp:<part id>:filed` pv ['','r']. Message it first if one must change. 618: the trim is live; its successor, 622, says when the faster checks are, and messages before splitting a test file. Its later
  master admin rule may need `perms.ts` and `undo-wire.ts` and it asks first; new tests go in new files, not into `escmembers-*`, `escpairs`, `inputafter`, `msq-guard-*`,
  `histjump` or `changes-doors`.
- **Astra:** in all its Model C seats, no asking (D4598, 26 Dec 26, ended D4595’s hold).
- **Seen, not in this job:** [QUALS-SANS-ASK]'s line could be drawn with the next Quals round; [ASK-TWICE-AMBER] place 8 and [BELL-WORDS-CLEAR] will reuse these words.
- **Not checked:** nothing built, so nothing walked; the look-back's saved tests were not run again here (chat 615 ran them on this same commit).
- **Rulings:** D4660 (the red Delete), D4661 (question 5), D4662 (the drawn words). D4663 to D4669 free for this job.
