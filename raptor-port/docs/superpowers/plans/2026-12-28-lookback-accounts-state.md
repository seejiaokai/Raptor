# The look-back accounts and shared-inputs job: where it stands (chat 621, 28 Dec 26)

For [ASTRA-LOOK-BACK-FAULTS], Part B3. The plan: `2026-12-24-lookback-accounts-fix-plan.md` (on `origin/claude/lookback-notes-569`, with the briefs; read them with
`git show`, `MSYS_NO_PATHCONV=1` first in Git Bash). This page stands in for this chat's `HANDOFF.md` block until chat 618 says its trim of `HANDOFF.md` and
`OUTSTANDING.md` is live; then it moves there. His go for this job is given (the session that started this chat said so). Nothing goes live without his "merge live".

- **Branch** `claude/lookback-accounts`, off `main` at `2dc7bd4d8d`; no pull request yet. **No app file is changed.** Own packages and a build are in the chat's folder.
- **Drawn, not yet put to him:** `raptor-port/docs/mock/2026-12-28-lookback-accounts/` (`shoot.mjs`, `index.html`): 1, Saber's bell when Ranger takes Outlaw off (D4493), with
  a line never shown to him for the emptied brief, "Deleted for Outlaw · Ranger"; 2, ALL AVAIL alone deleted (D4495); 3, the Leave War's "Delete Static?" card in D4346's look;
  4, the SXO words on Quals (R7-5). First pictures: `D:/raptor-work/621/shots/`, phone and desktop, no page error.
- **Next, in order:** (a) the fresh Opus word review (asked for, not back when this was written): take its words into the page's two `@@…@@` marks and `SXO_WORDS`; (b) run `shoot.mjs`
  again, phone and desktop (the Quals picture is now two crops, `-head` and `-note`), look at each, copy the ones the page names to `img/`; (c) the list of rulings at the
  page's end: `node raptor-port/scripts/ask-gate.mjs hold` with every file; (d) a different fresh Opus clears that exact version (D4599); (e) publish, link to him, one
  notification.
- **Then build** by the plan's §6. Step 1's card, step 3 and step 6 are free once he has answered. Step 2 and step 4 write `state/perms.ts`: wait.
- **Agreed with the other chats, 28 Dec 26:** 619 (OIL) goes first on `leavewar/ui/BidPicker.tsx`, `leavewar/ui/SelectSheet.tsx`, `state/perms.ts`, `leavewar/state/store.ts`,
  `leavewar/sync.ts`, `state/person-delete.ts`, `state/plan.ts`, `ui/caldrag.ts`, and will message when its last step has landed; `bidpicker.css` waits with them. 620
  (published record): no overlap; message it before changing how `inputedit.tsx` writes a history line. 618: it will say when the trim and the faster checks are live; its later
  master admin rule may need `perms.ts` and `undo-wire.ts` and it asks first; new tests go in new files, not into `escmembers-*`, `escpairs`, `inputafter`, `msq-guard-*`,
  `histjump` or `changes-doors`.
- **Astra:** ask him before each use (D4595, on `origin/claude/ask-astra-first-602`, not on `main`); until then a fresh, blind Opus or Fable takes its seat.
- **Seen, not in this job:** [QUALS-SANS-ASK]'s line could be drawn with the next Quals round; [ASK-TWICE-AMBER] place 8 and [BELL-WORDS-CLEAR] will reuse these words.
- **Not checked:** nothing built, so nothing walked; the look-back's saved tests were not run again here (chat 615 ran them on this same commit).
- **Rulings:** none new.
