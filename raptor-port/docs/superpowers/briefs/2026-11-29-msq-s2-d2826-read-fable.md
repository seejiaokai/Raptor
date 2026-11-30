**Model:** Fable 5.2 (claude-fable-5-2) — checked; this is the Fable seat.

# Blind read of D2826 ("Add a person" half typed at his own midnight move) — reader `fable`

Worked only in `D:/rr/s2-218read-fable` and the hand-back folder. Read: READ-BRIEF.md whole, the diff, BRIEF 1 of the plan (decisions (a)–(j), §3, §4, §9), the full rows of D2826, D2902, D2825, D2821, D2730, D2903, D2998, D2626, D2251, D2806, D2955, D2956, and — before the access claim in F2 — `how-we-work-when-needed.md` §The platform and the database, `data-model.md`'s 8 Nov 26 note and `handover-dataverse.md`'s head (who may do what is the app's own roles, inside the app; the database refuses nobody). I did not read the People & accounts page whole — only the rows above.

Proofs (one file, three tests, all three FAIL on this copy — run once, then re-run for the saved output):
- `C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_5c1974eb-2398-4d3c-90ed-b7568f74a62b/a218/d2826read/fable/zz-fable-d2826-proof.test.tsx`
- `C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_5c1974eb-2398-4d3c-90ed-b7568f74a62b/a218/d2826read/fable/zz-fable-d2826-proof.output.txt`
- (also left in the copy at `raptor-port/src/ui/zz-fable-d2826-proof.test.tsx`; run with `npx vitest run src/ui/zz-fable-d2826-proof.test.tsx`)

Three findings survive. Two are from the finished code; one is words.

---

## F1 — MEDIUM. A form opened on the squadron he is moving TO is closed with a sentence that contradicts itself, and an honest add is thrown away

**The failure.** Saber (master admin, home 142) is moving to 150 from tomorrow. Tonight he picks 150 in the Schedules menu, opens Admin → Users (150's page), presses "+ Add a person" and types Bandit, seat, CAT — he is adding a man to 150. Midnight passes. The page is still 150's, the squadron in view is still 150, he is still a master admin: nothing about this add changed. Yet the form closes, his typing is dropped, and the note reads **"You are 150’s from today, so Bandit was not added to 150."** What should happen: the form stays and Add makes Bandit 150's. D2826's reason (typing meant for the old squadron must not be carried to the new one) does not apply; decision (e) covered a third squadron (149), not this one. The sentence gives "you are 150's" as the reason a man was not added to 150.

**Cause.** `raptor-port/src/ui/UsersPanel.tsx`, `judgeAdd` (l.623–630): the `moved` step asks only "is his home today different from his home when the form opened" (`home !== a.on.mine`), and it is asked BEFORE `startedOnChanged`. It never asks whether anything the add depends on changed.

**Fix, step by step.**
1. In `judgeAdd`, replace the line `if (a.on.mine !== null && home !== null && home !== a.on.mine) return 'moved'` with:
   `const movedHome = a.on.mine !== null && home !== null && home !== a.on.mine`
   `if (movedHome && (home !== a.on.unit || startedOnChanged(a.on))) return 'moved'`
   — so a move onto the very squadron the form was opened on closes the form only where something the add stands on changed too (the Hunter-with-Plan case in point 3 below); Saber's stays `ok`.
2. Leave the rest of the order as it is (`startedOnChanged` → `changed`, then `dayGone`).
3. Put to him, as a question (a reading, not mine to settle): an admin with Plan of 150 who works 150's page and moves to 150 becomes a member there, so his form must close — but the ruled sentence then reads "You are 150’s from today, so Bandit was not added to 150." Proposed words for that one case, for his ruling: **"You are a member of 150 from today, so Bandit was not added."** (not run — by reading: `adminThere(on.unit)` goes false, so step 1 still returns `moved`).
4. Add test F1 from the proof file to `msq-s2-d2826.test.tsx`.

**Failing test** — F1 in the proof file (whole text there). Printed: `expected { form: false, absurdSaid: true } to deeply equal { form: true, absurdSaid: false }`.

---

## F2 — MEDIUM. A suspended admin's "Add person" still adds the man — the one press of the three that does not ask whether his session still stands

**The failure.** Hunter (142's admin) has "Add a person" open with Bandit typed. Saber suspends Hunter's sign-in; nothing has redrawn on Hunter's screen yet. Hunter presses "Add person". **Bandit is added to 142's roster and the receipt says "Bandit added to the roster — set flight and quals on the Quals page".** What should happen: nothing is added (the brief: never "on any squadron after the admin's right there is gone"; §9: "session lapse still close[s] the form"). An open row and Give access both refuse this press (`adminThere` → `sessionLapsed`, since the fifth round's security finding 1a); the add form is the one press left. Under D2956's reading the app's own checks are the only lock, so this matters at the database step, when another admin's change arrives from another device. Reach: by the app's own controls only (another admin's Suspend, then his Add); the window is the time before the next redraw — the same "nothing redrawn" class the earlier rounds fixed for the row.

**Cause.** `pressAdd` (l.1707–1714): only `moved` stops the press. A judge answer of `changed` because his session is no longer his (`stillHim()` false) is sent on to the door, and the comment above it says the door refuses "a session lapsed". It does not: `addPersonAndAccount` / `addRosterPerson` (`state/accounts.ts` l.1402, `state/roster-add.ts` l.160) read the stale session (`mayManageRoster`, `adminOfUnit`), and a suspended account still reads as that squadron's admin. Proven for suspended; archived and deleted very likely the same road (not run). Made a member is refused by the door (the existing (d) pin).

**Fix, step by step.**
1. In `pressAdd`, straight after the `moved` line, add: `if (!stillHim()) { notify(); return }` — nothing sent; the app repaints and ends his session at once (the "Your access is suspended" screen says it), exactly as `openWork` does for a press that opens work. Not a silent no-op: the screen changes.
2. Correct `pressAdd`'s comment: a lapsed session is stopped here, not by the door.
3. Better still, and wider than this job's limits (file it if not done now): have both add doors refuse when `sessionLapsed()` and the session is not the same person's, so no caller can repeat this.
4. Add test F2 from the proof file.

**Failing test** — F2 in the proof file. Printed: `F2 door calls: 1 | said: ["Bandit added to the roster — set flight and quals on the Quals page"] | Bandit on a roster: true` → `a suspended admin adds nobody: expected true to be false`.

---

## F3 — LOW (words, the Fable-only point). The reuse of D2730 Q13's sentence for a man not yet added misleads, and the honest press loses its typing

**The failure.** Saber, no move, types Bandit at 23:59 with the Post in box untouched and presses "Add person" one second past midnight, before the app's wake redraws. The form closes, everything typed is dropped, and the note says **"Bandit’s row changed while it was open, so nothing was saved. Open it again."** Bandit has no row; nothing "changed"; and there is nothing to "open again" — the reader is sent looking for a row that does not exist, and is not told the real reason (the date in the box was yesterday's). An honest press refused. The window is about one second on a PC left awake (the wake fires at 00:00:01), so the harm is small; the sentence is wrong whenever it shows. The ruled sentence itself is not reworded — it is the reuse here (decision (f), the agent's reading) that misleads.

**Cause.** `pressAdd` l.1711: `if (who && dayGone(t, day)) { p.addFound(changedWhileOpenWords(who)); return }`.

**Proposed, for his ruling (new words, so not built without him):** keep the form as typed, redraw it so the box shows today, and say **"It is a new day, so Post in now shows today. Check it, then press Add again."** Steps: replace that line with a branch that calls `notify()` (the box redraws on today), says the new sentence once, and returns without `addFound`; the callsign test `who &&` is then not needed (the sentence names nobody), which also removes the odd split where no callsign typed goes to the door instead.

**Failing test** — F3 in the proof file. Printed: `F3 said: ["Bandit’s row changed while it was open, so nothing was saved. Open it again."] | form up: false`.

### Other sentences this change can show (word review, no test)
- **"Only an admin can add someone" / "Only an admin can add a person"** — now said at the press to Hunter, who IS an admin (of 142) and has just lost his Plan of 149 (the (d) road). It tells an admin he is not one. Proposed for his ruling: **"You no longer hold Plan of 149, so Bandit was not added to 149."** (Note also the two doors differ: "someone" with no sign-in typed, "a person" with one; the brief quotes only the second.)
- **"You are 150’s from today…"** (ruled, not reworded): where the app was asleep across more than one midnight, "from today" is off by the days slept. An observation only.
- `notAddedWords`: exact to D2826 and D2902, curly apostrophe, numbers from `unitById(...).num`, callsign as typed and trimmed. Correct.

---

## Explicit negatives — pressed, nothing found
- **Add to a squadron other than the one the form was opened on:** the door is always called with `a.on.unit`; no path re-reads the page's squadron. Draw, press, Escape, Cancel, Quals' route: none reaches the door after a move (`moved` first, existing tests 1–4 and (e) cover it; I re-read each path).
- **Plan lowered / made a member with nothing redrawn:** the door refuses by the store (`adminOfUnit` reads the account's level today). Only the lapsed-session states pass (F2).
- **Note said once:** draw path — one page state set during the draw, the redraw that follows finds the entry gone, so no second note; press path — one batch; as-the-page-goes — reads the last committed record, which no longer holds a closed entry. Strict mode covered by their tests 1, 2, 5.
- **Hunter's route:** the midnight entry moves the page off Admin inside the store's notify before the list draws again, so his note comes from the as-the-page-goes path while the session still reads admin; `stillHim()` accepts the remade member session. Sound.
- **Never to the next person:** who is looking is compared first in `judgeAdd`; account gone or put on another person → silent; Logout unmounts the page with `isAdmin()` false → silent.
- **Nothing typed → silent; own closes silent:** `noteOwed` asks `addFormDiffers`; Cancel, Escape and `shutAdd` only let go their slot by a functional write; `closeRow()`/`closeGive()` bare unchanged.
- **His own pick:** `byHisPick` is first, silent (D2825). With his pick already on another squadron and the view unchanged at midnight the stale pick flag is not read (view must differ) — correct, but that is the road into F1.
- **His own tab press past midnight before the wake:** the form goes silently with the page — his own leaving, as settled for rows; no note, nothing added.
- **The date:** the box only changes by a calendar pick (`DateBox` calls `onSelect` on every pick; there is no typed-date path), so a no-op `onChange` loses nothing; unset follows the day and is not counted (K2b); a picked day stays and is sent.
- **Three at once:** draw, press and page-goes all push row → Give access → add; the pressed one first.
- **One write per draw / Quals route:** the open request is handed to the one judging; a form closed on that draw is not reopened; the request is consumed once (`AdminPage` holds the counter, so no reopen on a later draw). An open form is kept (`openWork` and the judge both leave it).
- **After a successful add:** a fresh entry with a fresh "started on"; `dropWork` matches by that object, so a press's close cannot drop the re-taken form.
- **Stale-window open** (form opened in the second after midnight before the wake): closes silently on the wake's redraw — one second wide; not a finding.
- **Double press of Add before a redraw:** the second press hits the door's "callsign taken" refusal — as before this change.
- **D2955 / D56 / D785 / D2910–11 roads:** none claimed.

## One line per finding
- **F1 — medium:** a master admin adding to the squadron he moves to at midnight loses the form and reads "You are 150’s from today, so Bandit was not added to 150."
- **F2 — medium:** a suspended admin's "Add person", pressed before a redraw, still adds the man and says so.
- **F3 — low (words):** past a plain midnight the honest Add is refused with "Bandit’s row changed while it was open… Open it again." for a man with no row, the typing dropped; plus the door's "Only an admin can add…" said to a man who is an admin.