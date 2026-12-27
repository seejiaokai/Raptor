# Blind code read — fresh Opus 5.5 reader (one of three)

Read the exported copy D:/rr/a300-read of commit f3fd5255c, blind (no walk report, builder report, scenario list,
other reader's report, or HANDOFF opened). Scope: kr.patch (85cd421ee..f3fd5255c, raptor-port/src) against D2825 and
the guard-rail rulings.

## Findings (appended as confirmed)

### F1 (low; partly pre-existing K4, widened by KR-3) — a pick from the phone's ☰ menu refused LATE leaves the ☰ menu open over the Retry band
- What he sees: on a phone, Saber types "0730" in a Duty templates time box, opens ☰, taps 149. A save is on its way
  (the box was left as the menu opened, or — KR's new road — the door's own closing left it), so the pick waits. The
  save fails: the pick is refused with "Blocked: press Retry to save your changes, then pick 149." at the foot — but the
  ☰ menu stays open over the page, hiding the "Not saved" band and its Retry. Every other refused pick closes the menu
  (D2627 A16; the KR plan's reading R7).
- Cause: `ui/Drawer.tsx` `pick` (l.~203-211) decides `closesMenu = pickRefused(u) || pickWillAsk(u)` once, BEFORE the
  door; a refusal that comes after a wait (state/pick.ts `pickFrom`'s step-3 wait, or `closeThenPick` → doorwait.ts
  `closeThenEnter`'s wait for a save the closing started) never reaches the menu.
- Proof: `D:/rr/a300-read/raptor-port/src/__proof_opus__/p1-drawer-late-refusal.test.tsx` — fails on the last line
  (DRAWER true after the refusal). Its set-up reaches the pre-existing road (the drawer opening took the focus, so the
  save was already going); on Safari the KR road (closing starts the save) gives the same end state.
- Fix: in `ui/Drawer.tsx` `pick`, keep the promise: `const r = pickSquadron(u, { from: 'drawer' })`; when `r` is a
  promise and the menu was left open, `void r.then(() => { if (pickRefused(u) || saidByGuard-of-this-press) { setDrawer(false); notify() } })`
  — simplest exact form: after the promise settles, `if (UNIT !== u && saveRefused()) { setDrawer(false); notify() }`
  (import `UNIT` from engine/unitview and `saveRefused` from storage/savewait). Add a test beside B-tests for the ☰ menu:
  the closing's save fails → DRAWER false, note at the foot.

### F2 (test coverage, low-medium) — the entry checker, KR's "other half", is blind to whole families it says it covers
- What it means: no screen fault today (every door calls closeOpen, which closes these). But the checker that is meant to
  catch "a door that forgets closeOpen()" (the KR plan §14 risk 5; testing/entry-checker.ts head: "no family of windows
  is let off") cannot see: every window that only shows things (ALL AVAIL, Changes, Insights, a SANS day, the Leave
  War's day panel and show-only sheets, the Tracker's bubble, marking window, Down days, Failures); every Admin row or
  form opened and left unchanged (Users row, archived row, Give access, Add a person, + New squadron, a squadron's move,
  a place's row — useGuardOpen's `counts`); the two settings windows and the Calendar's forms while unchanged (`dirty`);
  and any row on a page the squadron in view does not offer (`rowReachable`). A future door that forgot to close any of
  these would pass every test.
- Cause: `testing/entry-checker.ts` l.119 `open: skip => G.whatIsOpen(skip)?.row.id`; `ui/guard.ts` `whatIsOpen`
  (l.~315-325) is the REFUSAL question — it skips rows where `!rowRefuses(row)`, `!rowReachable(row)`, and
  `row.dirty && !row.dirty()`, and the admin rows' `open()` is `workOn(id)` (changed only).
- Proof: `D:/rr/a300-read/raptor-port/src/__proof_opus__/p2-checker-blind.test.tsx` — both tests fail (whatIsOpen() null
  with ALL AVAIL and Insights open; the checker does not throw for an entry with an opened, unchanged Users row).
- Fix (step by step): 1. In `ui/guard.ts`, add `export function stillOpen(skip: readonly string[] = []): string | null`
  that walks GUARD_ORDER, skips `skip` and 'unsaved'/'trkask'/'no' rows, and returns the first id whose `row.open()` is
  true OR (`row.handed && CLOSERS.has(id)`) — exactly the condition closeOpen closes on (l.~377), with no reachability
  and no `dirty` test. 2. In `testing/entry-checker.ts` l.119 use `open: skip => (G ? G.stillOpen(skip) : null)`.
  3. Run the full unit suite: any test whose entry now trips it is either a real missing close or a raw state that needs
  the allow-list. (KR-5 can then drop `rowRefuses`/`dirty` without touching the checker.)

### F3 (medium — KR-4 made it lose work; the owner's call whether "a line that opens nothing" is a door at all) — a bell line that will open NOTHING still moves him to its squadron and drops his open work
- What he sees: Hunter (142's admin, Plan of 149) is on 149 with an Input window open and words typed. Someone deletes a
  142 input he is in; his bell shows "Deleted …". He taps it: the app moves him to 142, his window closes, his words are
  gone — and then says "That input is gone". Nothing opens. Every "Deleted" line does this (its input is gone by
  definition), and so does any input line whose input has since been deleted, a posting line whose man is deleted or a
  placeholder, and a line of a kind the bell does not know. Before KR-4 the tap was refused with the "Blocked:" note, so
  nothing was lost.
- Cause: `ui/topstate.ts` `openNotice` (l.~184-260) calls `enterForLine(u, …)` — which closes everything and enters
  (state/belltap.ts l.~76-86) — BEFORE it learns the tap opens nothing: `!LINE_KINDS[kind]` (l.~191), a posting's
  `!p || p.deleted || p.special` (l.~222), `!row` → "That input is gone" (l.~259). Only the Plan line is asked first
  (l.~183: "A PLAN LINE THAT WILL OPEN NOTHING ENTERS NOTHING … entering would close what he had open and drop his
  typing (D2825)") — the same reasoning, applied to one kind.
- Proof: `D:/rr/a300-read/raptor-port/src/__proof_opus__/p3-line-opens-nothing.test.tsx` — fails: after the tap UNIT is
  142, the window closed, its words null, the toast "That input is gone".
- Fix (step by step), in `ui/topstate.ts openNotice`, replacing the one-kind pre-check at l.~183:
  1. `const k = kindOf(n); const po0 = postOf(n); const who: any = po0 ? (PEOPLE as any)[po0.who] : null`
  2. `const gone = (k === 'sqplan' && !planRow(n)) || (!isAcctNotice(n) && !LINE_KINDS[k]) || (LINE_KINDS[k] === inputLine && !inpById(n.iid)) || (!!po0 && (!who || who.deleted || who.special))`
  3. `if (gone) { markNoticeRead(n.id); if (LINE_KINDS[k] === inputLine) HOOKS.toast('That input is gone'); notify(); return }`
  4. Leave the later checks as belts. Add a test: on 149 with a window and words, a "Deleted" line of 142 → still 149,
     window and words kept, "That input is gone", the line read. (If he rules a line that opens nothing should still
     bring its squadron, the pre-check for Plan lines should go instead — the two must not differ.)

## Explicit negatives (checked, nothing found)
- No door still refuses for open work: `ui/guard.ts guardAsk` (l.~666) refuses only the `unsaved` row; every door's
  only refusal goes through it (`refuse`/`refusalAt`); `pickRefused`/`pickWillAsk` read the same. No other refusal path.
- Every squadron/view-changing press found reaches `closeOpen` before its entry: the bar's and ☰'s pick and "Edit on 142 →"
  (pick.ts `closeThenPick`), the badge / ☰ / chip switch (store.ts `closeThenSwitch`), a bell line, the lit bell, the
  bell's OIL tap, the OIL list's card (belltap.ts `enterForLine` l.~84), the page door and ownSquadronFirst (store.ts
  `landThrough` with a kept door), Undo row 21 (undo-wire.ts l.~667), row 13 (the landing via STEP). The only
  `enterSquadron(…, true)` without a closing is `landThrough` with no door kept — reached by no press I could find (every
  page change by a press goes through store.ts setPage/ownFirst/stepPage; ui/ never calls view.setPage; notify is
  deferred only inside a command's reducer/post phase, where no press runs).
- Order at each door: "Not saved" first, then a save in flight waited for, then the Tracker (3b/4), then the closing, then
  a save the closing started, then the entry — pick.ts pickFrom/afterAsk, store.ts switchFrom/afterSwitchAsk,
  belltap.ts enterForLine, store.ts ownFirst/landOwn/landAfterAsk/landThrough all keep it; after every wait the first
  checks are made again (closeThenEnter's `stop`; `again` re-running the tap; landAfterAsk's refuse).
- The Tracker's closers (core.js closeEdit/closeInfo/closeModal/closeOrd/closeCopy/closeFlexWin/closeShowAll/
  closeLullPicker/closeLullCopy) only flip state — none makes the chart dirty after the question was skipped.
- Focus: SquadronMenu's move of the keys after the door does not steal them from the Tracker's question (the question
  takes them in a layout effect after the render, TrackerPage.tsx TrkAskOnly).
- A box that saves on leaving saves into its own squadron at every converted door (closeOpen's blur first, the page set
  back before the landing's closing); schedule text boxes commit synchronously on blur (ui/textedit.ts commitText), so no
  timer-delayed save lands after the entry.
- Undo row 21 is reached only by "+ New squadron" (the `unit:` row is written by state/units.ts addUnit alone), so the
  hook cannot close everything for an Undo that leaves the squadron in view.
- No stranding found: every wait ends at the saver's answer or the next press; a standing Tracker question is answered
  Stay by the next door; LANDING/KEPT are reset in finally blocks; LANDASK is cleared by whichever promise is current.
- The `then` moves (KR-4, F2): a stopped line stays unread and its list open; Admin's intent, the war's ring and the new
  period ask are set only once the page is there; React batches the page's notify and `then`'s writes into one render.
- The skipped test `ui/msq-s2-page.test.tsx` l.621 ("after KR has landed only … a pick of 142 and back … the edit gone")
  is now owed — KR has landed; its body is empty (a test to write, not a fault seen).

## Readings ruled
- (1) "Undid: …" still shows at an Undo/Redo that goes through and closes open work — SUPPORTED by the code (undo/
  timeline.ts globalUndo/globalRedo call showBubble after the step whatever the hook closed; closers are silent;
  drops-kit `noNote(undoStep)` encodes it). The owner's to decide.
- (2) A landing stopped after the closing leaves him on the page and squadron he was on, windows closed — SUPPORTED
  (store.ts landThrough sets the page back before closing; landAfterAsk refuses without entering or running `then`;
  belltap.ts's road never entered). During the wait the page drawn is the one he was on.
- Other readings the code makes of ruled words, none his: (a) only a Plan line that will open nothing "enters nothing" —
  every other line that opens nothing still brings its squadron (F3); (b) any door — a landing with no Tracker need of its
  own, an Undo's row-13 landing — answers a standing Tracker question Stay (extends R5); (c) after a late "Not saved"
  stop, what was closed stays closed (D2838 says only "the switch is stopped"); (d) the OIL card keeps its own list but
  its picks and any held sign-off are dropped (R10 plus R3); (e) Undo row 21 also closes the window it was pressed from
  (no `skip`; the board and the Events sheet's Undo are the in-window cases — neither reaches row 21 today); (f) a row on a
  page out of reach is closed too (closeOpen ignores rowReachable) — consistent with "what is open closes"; (g) "Not
  saved" now refuses every door, the page door, the card and a Redo silently (Q1 held).

## Tidiness (changed lines only; filed, not fixed)
- Duplicated: `() => { markNoticeRead(n.id); setBellList(false) }` written four times in ui/topstate.ts openNotice (one
  `readAndShut` const); belltap.ts `waitThenAgain` is the same body as store.ts ownRefused's/ownFirst's inline
  `void waitForSave().then(r => { if (r === 'go') again() })` (one helper in doorwait.ts); pick.ts `closeThenPick` and
  store.ts `closeThenSwitch` re-state their door's first two checks as `stop` by hand.
- Unread now: store.ts `viewSwitchAsks` (no caller left anywhere, and its comment does not say so — unlike pick.ts
  `askBeforeEntering`, which does); state/guard.ts `closeShown`/`setGuardClose` and ui/guard.ts `guardCloseShown`
  (said, KR-5); useGuardOpen's `counts` (said, KR-5).
- Untrue now: pick.ts `pickRefused` doc ("a refused pick closes the menu") — not for a late refusal (F1);
  testing/entry-checker.ts head "no family of windows is let off" (F2); "No door calls it yet / until KR-3" in
  state/doorwait.ts l.70, state/guard.ts l.129, ui/guard.ts l.106, tracker/role.js l.166, tracker/app/core.js l.225
  (KR-3/4 made them false, not touched); belltap.ts head "an entry made here counts as his pick for the band of a window
  left open" — no window is left open since KR; ui/guard.ts row comments that still say a row "refuses" ((f), (g), the
  Calendar family, the qedit/lgedit note on `qualsnew`) — KR-5's.

## Proof files (left in the copy, say so)
- D:/rr/a300-read/raptor-port/src/__proof_opus__/p1-drawer-late-refusal.test.tsx (F1, fails)
- D:/rr/a300-read/raptor-port/src/__proof_opus__/p2-checker-blind.test.tsx (F2, both fail)
- D:/rr/a300-read/raptor-port/src/__proof_opus__/p3-line-opens-nothing.test.tsx (F3, fails)
  Run: cd D:/rr/a300-read/raptor-port && npx vitest run src/__proof_opus__/
