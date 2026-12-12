# G1-4 brief — a fresh Fable's second check, re-read against G1-3b and G1-2b as built (8 Dec 26, chat 323)

Brief read whole: `2026-12-08-msq-guard-g1-4-brief.md` (Draft 1, Revision 2, Revision 3 — the latest wins). Read only: no
file changed but this one, nothing run. Code read in the working copy at `ac9611d92` (branch `claude/msq-s1-guard-6ae5e1`).
Also read: the first Fable check, G1-3b's and G1-2b's reports, the KR plan §5, §14 risk 7, §16.3 (G1-4), round three's page
(card 154, both parts; cards 149 and 150 now folded into it), the full rows D3442, D3413, D3349, D3613, D2825, D148, D350,
D2594, the People & accounts page l.187–188, l.197, and `state/undo-wire.ts`, `state/store.ts`, `state/guard.ts`,
`state/doorwait.ts`, `ui/guard.ts`, `ui/topstate.ts`, `ui/discard.ts`, `ui/DiscardCard.tsx`, `ui/lastpress.ts`,
`ui/Shell.tsx`, `ui/UsersPanel.tsx` (the judge), `leavewar/ui/Matrix.tsx`, `SelectSheet.tsx`, `Sheet.tsx`, `EventsSheet.tsx`,
`FlyRows.tsx`, `ReqPanel.tsx`, `undo/timeline.ts` and `undo/derive.ts` (read only), `testing/entry-checker.ts`, the guard tests.

**Verdict: not ready as written — one more revision (Revision 4), then buildable.** The design holds: the hook's place, the
`UNSAID` hand-back, the re-run naming the step and its direction, "nothing marked blocked", and `undo/timeline.ts` untouched
are all still right against the code. But Revision 3 was written before tonight's two builds and before card 150 was
withdrawn, and eleven points would now be built wrong or cannot be built as worded. The five that matter most: **F1** (the
picked-days panel is his rule now, not held), **F2** (the after-Discard close would write the panel's words and add a
step), **F3** (the Events window's Undo now meets the card — the first check's STOP is certain), **F4** (row 13 has no
button; its tests as worded cannot be pressed), **F6** (the marks, the landing's pass and the tests to re-point have moved).

---

## 1. The re-read — every stale point and its correction

| # | The brief says | The code now | Correction |
|---|---|---|---|
| S1 | Rev 3 A5: "the marks G1-4 removes are four" (`undo-wire.ts` l.668; `store.ts stepPage` l.338, l.344, l.345) | **Five.** `undo-wire.ts` l.668 `closeOpen([], { asks: 'G1-4' })`; `store.ts stepPage` l.359 (`view.setPage(p, { asks: 'G1-4' })`, the page offered), **l.364 (the waited road — G1-3b's F6 put `setPage(p, { asks: 'G1-4' })` there)**, l.367 (`STEP`'s opts), l.368 (`view.setPage(p, { asks: 'G1-4' })`) | Remove all five. Then `DiscardMark` (`state/guard.ts` l.34) is `'undrawn'` alone |
| S2 | Rev 3 B8: "`landThrough` builds its own pass `{ asks: kept.opts.asks ?? 'G1-2b' }` — G1-4 changes that line to carry the answer, leaving the default" | **Done by G1-2b.** `store.ts landThrough` l.207–221: `closeOpen(kept.opts.skip ?? [], passOf(kept.opts))` (l.214) and `view.setPage(want, kept ? passOf(kept.opts) : {})` (l.219); no default mark exists | Strike item 8's change. G1-4 only has to put the answer into `STEP`'s opts; the landing already carries it to the closing and to the page. Keep item 8's test (the pass the checker is told carries `discard`) |
| S3 | Rev 3 B9: the waited road "calls the store's `setPage(p)` with no opts … wears `'undrawn'` / `'G1-2b'`" | l.364 carries `{ asks: 'G1-4' }`; on the other squadron's road `otherRoad` (l.300) keeps it, so `ownFirst`'s card (l.385 `askDiscardAt(k.opts, p != null ? 'signout' : 'all')`) is skipped by the mark | The fix stands in new words: l.364 becomes `setPage(p, { door: 'page', discard: o.discard ?? [] })`. `ownFirst` then asks only for a form the answer does not name — see F4 for which forms the answer must name |
| S4 | Rev 3 D: "G1-2b not built — what that leaves open" (the whole section) | G1-2b is built (1efcda837..ac9611d92): `ownFirst` asks (l.385–395), `landThrough` carries the pass, `'G1-2b'` is gone from `DiscardMark`, `otherRoad` exists | Strike section D. One thing replaces it: `otherRoad`'s comment (l.298–299, l.328–330) says "the Undo's 'G1-4' stays" — rewrite it; with one mark left the function is unchanged |
| S5 | Rev 3 A1: `DiscardWhich = 'all' \| 'page' \| readonly string[]`, `askDiscardAt` l.143, `losesOf` l.670, the asker l.672 | `DiscardWhich = 'all' \| 'signout' \| 'page' \| readonly string[]` (`state/guard.ts` l.141); `askDiscardAt` l.148; `ui/guard.ts doorCloses` l.676, `losesOf` l.679, `frontFirst` l.685, `closeNamedForm` l.695 (exported), the asker l.701 | "G1-3's three shapes" are four. `'all'` now means "every form a door's closing closes" — it leaves out Help's "Report a problem" (`helpbug`, a `'no'` row with `form.page: true`); `'signout'` is every counted form. `losesOf`'s last branch assumes an array — the new step shape (Rev 3 A3) needs its own branch ahead of it |
| S6 | Rev 3 A4: `MENU_HOSTS` is `'.sqm-wrap, #drawer .drawer-panel'` | `'.sqm-wrap, #drawer .drawer-sqn, #drawer .drawer-panel, .bell-list'` (`ui/DiscardCard.tsx` l.43) | No Undo sits in any of the four; G1-4 adds none. Still true |
| S7 | Rev 3 B10: the roll-calls to re-point at l.731, l.835, l.1089, l.1067–1069, l.1200; `msq-guard-discard.test.tsx` l.341 | Moved, and two are new — see F6's list | F6 |
| S8 | Rev 3 B11: `ui/logout.ts closeUnchangedInput … guardRow(id)?.close?.()` (l.604) as the precedent for the after-step close | G1-3b added `ui/guard.ts closeNamedForm(id)` (l.695) — a row's own quiet close, or the handed closer | Use `closeNamedForm` — but never for the Leave War's row: F2 |
| S9 | Rev 3 C, the line list | `store.ts`: `landOwn` l.163 (the Tracker's question l.165), `landThrough` l.207–221, `otherRoad` l.300, `setPage` l.302, `STEP` l.357, `stepPage` l.358–370, `ownFirst` l.372. `undo-wire.ts`: `landingOf` l.172, `snapView` l.286 (its page line l.296), `postRestore` l.356 (the early return l.357, `bumpLwHistEpoch()` l.366), the hook l.658–670, installed l.865. `state/guard.ts`: `DiscardMark` l.34, `UNSAID` l.101, `closeOpen` l.122, `passOf` l.127, `WarSheet` l.176, `FormCount` l.180. `ui/guard.ts`: `CLOSERS` l.170, `handedClose` l.177, the `userrow` row's close `handedClose('userrow')`, `useGuardCloses` l.466, `useGuardCount` l.509, `formsAtRisk` l.532, `guardRow` l.610. `ui/topstate.ts`: `offCaret` l.347–351, the engine l.352–369 (the bodies l.360–367). `timeline.ts`: unchanged (hook l.1219 / l.1254, `snap` l.1220 / l.1255, the second conflict check l.1225–1226 / l.1257–1258, the apply l.1227 / l.1259, `restoreCommit`'s second ask l.1043–1044) | Replace the list |
| S10 | Rev 2 "Waits for his answer" 1 and 4; "Readings to name": "no note after Discard", "Discard at an Undo closes only the forms that Undo would close" | **Both ruled: D3442, readings 10 and 9** ("All 17 as written", 8 Dec 26) | Move both from readings to "What he ruled", citing D3442. Reading 10 carries a condition — "its picture shown before it is built": see "For the owner" 1 |
| S11 | Rev 2 "Waits" 2 and 3; Rev 3 E: "card 150 … **held until he answers 150**"; "card 149 … recommended A, unanswered" | Cards 149 and 150 were **withdrawn** (4644791b5): both are lines of card 154 part 1, as his rule (D3413 137 A, D3613 122 B), with their pictures — Redo, Undo on his iPhone, the board's Undo, the picked-days panel. The page: "So it will ask." | Nothing of the panel is held for him: F1. The three placements are built as drawn (05, 06, 07); what is left is his look |
| S12 | Rev 3 A5: `DiscardMark`'s comments at `state/guard.ts` l.27, `entry-checker.ts` l.83 | `state/guard.ts` l.24–31; `testing/entry-checker.ts` l.81–84; also `store.ts` l.212–213, l.328–330, l.362–366, l.378 ("never in landOwn (an Undo's landing, G1-4's)"); `ui/guard.ts` l.503–504 ("read by the Undo's hook"); `leavewar/ui/sheetcount.ts` l.9 ("G1-4 reads it so" — it must not: F1) | Rewrite each in the same commit; `npm run readings` on the touched files |
| S13 | Draft 1 "The presses": the top bar's pair, every page | `ui/Shell.tsx` l.319–320: the pair is drawn only on Edit Schedule, the Leave War, Inputs, Quals, the Tracker (its own engine), and on Admin and Logic for an admin. **None on View-only Sched or Help** | F4 |

---

## 2. Does the brief read his rulings right

Yes, with three corrections.

- **D3413 137 A, D3349, D3613, D2825, D2594, D148, D350** — read right. "Keep editing means the Undo or Redo is not made;
  where the form stays open nothing is asked" is built as the hook returning before any snap or write. "Not saved" alone
  still stops the squadron-changing Undo (the page's l.197). Nothing in the brief undoes another person's step or one of
  D350's five.
- **D3442 readings 9 and 10 are ruled** and the brief still lists them as readings waiting (S10). Reading 9 is consistent
  with row 21 closing everything: that Undo closes everything.
- **Reading 10's own condition is missed** — his ruled words are "(its picture shown before it is built)", and the page
  told him "you will see it with a picture first". The brief's Revision 2 says the opposite: "built so … shown to him with
  a picture of the built thing". For the owner, 1.
- **The picked-days panel is built on his rule, not on a reading** (card 154 part 1; the fresh Fable read
  `2026-12-08-msq-guard-card150-fable-read.md`). Its name "Selected days" is reading 15, ruled.
- **Still readings, to stay named as the builder's or the plan's** (none is his rule, none is new): the four cases as the
  reading of "would close the form"; "Not saved" asked only at the two squadron cases; the answer held inside one call;
  the picked-days panel's second road (another war's step) covered by the same rule; a row named by callsign is ruled
  (reading 16).
- **Built on nothing he has seen:** the card at the Events window's own Undo (F3). For the owner, 2.

---

## 3. Can it be built without touching `undo/timeline.ts` — yes

- **The seam.** `timeline.ts` hands the hook the entry and the direction (l.1219, l.1254) and returns whatever string it
  gives as the refusal's reason, before `snap` and before any write. `UNSAID` (`state/guard.ts` l.101) is passed over by
  the engine (`ui/topstate.ts` l.365, l.367 `saidByGuard`). No `sayBlocked` is reached, so `LAST_BLOCKED` is untouched and
  `newestUndoable()` offers the same step at the next press. Checked.
- **The re-run.** `globalUndo()` takes no argument; the answer is a value in `undo-wire.ts` set for one synchronous call.
  The hook matches `entry.seq` and `dir`. Everything asked before the hook (l.1205–1218) runs again from the top. Checked.
- **The two refusals after the hook** (the second conflict check, the apply and `restoreCommit`'s second ask) cannot be
  moved without `timeline.ts`. They stay risk 7's, with one thing G1-4 must not make worse: the after-step close runs
  only where the step is seen taken (`!!entry.undone === (dir === 'undo')`, set at l.1229 / l.1261 in the same call).
- **What the brief leaves unsaid about the seam — F9.** The hook is in `state/`; the body, the form closers and
  `closeNamedForm` are in `ui/`. The brief names `undoPress(dir, run)` and says both "the wire closes each in-place form"
  (Rev 2 F6) and "never from `state/undo-wire.ts`" (Rev 3 B11). One exact shape is needed.

---

## Findings

### F1 — The picked-days panel is told "held until he answers card 150"; it is his rule now, and "every applied step" is one step too wide
**State:** on the Leave War Saber drags 14–16 Dec for Cinch, types "Family trip", picks AM, presses Undo (card 154's
picture). **What goes wrong:** a builder following Revision 3 E pins today's silent close and reads no war sheet — the loss
card 154 tells him will ask. And a builder following Revision 2 F2 ("at every step the hook lets through") asks at a step
that leaves the panel open: `undo-wire.ts postRestore` l.357 returns before `bumpLwHistEpoch()` (l.366) when every change
of the step is in `insights.role`, so the panel stays — a card there is against 137 A.
**Cause:** Rev 3 E predates the card's withdrawal; `Matrix.tsx` l.655 drops the selection on `histEpoch`, `period.id` or
the open dates changing, nothing else.
**Fix (replace Revision 3 E's second bullet and Revision 2 item 1's F2 line):**
1. The panel's case is built. The coordinator's word for the one prop is still owed before the build starts:
   `leavewar/ui/Sheet.tsx` takes `goesAt?: 'restore'` and puts it in its `MARK` entry (l.59, l.523) and in the probe's
   list (l.62); `state/guard.ts WarSheet` gains `goesAt?: 'restore'`; `SelectSheet.tsx` l.459 passes it. Two lines of
   Leave War files, nothing else of them.
2. In the asker (`ui/guard.ts`), for the step shape: a `lwsheet` form is at risk **only** where its own sheet carries
   `goesAt: 'restore'` **and** the step is not insights-only (`!entry.forward.every(c => c.collection === 'insights.role')`
   — the hook hands that as a boolean, `restores`). **The resolver never reads a war sheet's `record`** (`lw.config/all`
   is coarse: it would ask where the sheet stays). Correct `sheetcount.ts` l.9's comment.
3. `ReqPanel` is also `modal={false}` and counted (`ReqPanel.tsx` l.116), so "a counted sheet that does not block" is not
   the test — only the explicit mark is. Whether any Undo closes the Required panel is still to be pressed first
   (`FlyRows.tsx` l.236–245 closes it only on a call); if it closes, back to the coordinator as Revision 3 says.
4. Tests: the panel at two boxes, Undo of something else → the card, second line "Selected days"; a posting panel → "Post
   out: Cinch"; Keep editing → the panel as typed, the step not taken; Discard → the step taken, the panel gone; one box →
   no card; **an insights-only step with the panel at two boxes → no card, the panel open as typed**; a step of another
   leave war → the card; Redo for each.

### F2 — After Discard, the "silent close of each form the answer named" would save the panel's words and add a step
**State:** F1's panel, Undo, Discard. **What goes wrong:** Revision 2 F6 has the wire close "each in-place form the answer
named by its own silent close" once the step is taken. The panel's row is `lwsheet`, whose close is
`closeWarAll(flushSync)` (`ui/guard.ts`, the `lwsheet` row) → the sheet's own `onClose`, `closeKeeping` (`SelectSheet.tsx`
l.459), which **keeps one man's typed words on the bids and the war's leave** (its comment, l.443–447). So Discard would
write "Family trip" to Cinch's days straight after the Undo: words he chose to discard are saved, a new step is made, and
the Redo of the Undo just taken is gone. Today the step's own signal drops the panel and writes nothing.
**Cause:** the answer's `named` is row ids for every case together; the after-step close was specified for Users rows and
the Input window only.
**Fix:** `DiscardAsked` (`state/guard.ts`) gains `after?: string[]` — the rows the asker resolved **by a handed `closesAt`
or by a removed record** (`userrow`, `archrow`, `giveaccess`, `inputedit`, `inputdlg`, `sqnmove`, `placeedit`), never
`lwsheet`, never a row at risk only because the page changes. The after-step close runs `closeNamedForm` over `after`
alone. The panel goes by the step's own draw, as today. Test: Discard at the panel → the step taken, **nothing written
after it** (the change stream holds the restore and no later command), `undoState().canRedo` true, Cinch's days carry no
"Family trip".

### F3 — The Events window's Undo now meets the card, with its button already removed
**State:** the picked-days panel at two boxes; Saber opens the war's settings, then Events (`Matrix.tsx` l.4781 — the
selection is not dropped), deletes an event, presses the note's Undo. Read from the code, not pressed. **What goes
wrong:** `EventsSheet.tsx` l.200–205 runs `setGone(null)` (the note and its Undo button go) and then the engine. With F1
built the hook raises the card for the panel under the sheet: it is anchored to a button React removes in the same turn;
after Keep editing the Events window has no Undo left for a step that was not taken; and the sheet's Tab trap
(`Sheet.tsx` l.602–621, heard first on the document) pulls the keys out of the card. The first check's F5 said "if any
case can raise a card at this press, STOP" — with the panel in, that stop is certain, so it must be settled before the
build, not met in it.
**Cause:** the press's own tidying runs before the answer, in a file the brief puts off limits.
**Fix:** before building, press it once to confirm the panel survives under the Events window. If it does, the
coordinator grants three lines in `EventsSheet.tsx`: the engine first; `setGone(null)` and the focus move only where no
card stands after it (`discardStanding()` null); and the note cleared when its deleted line is back in the list (so
Discard, which takes the step later, still clears it). The Tab trap lets a focus inside `[data-testid="discard-card"]`
alone (one condition in `Sheet.tsx`, the same word of the coordinator as F1's prop). Proved in the browser file. If the
panel does not survive under the Events window, pin that with a test and the first check's F5 stands unchanged. The card
at this press is drawn nowhere: for the owner, 2.

### F4 — Row 13 has no button; its tests "at the top bar's pair" cannot be pressed, and its answer leaves out Help's form
**State:** a squadron he only views in view. **What goes wrong:** the brief's tests ask for row 13 "at each of the three
presses" (Draft 1) and "at the top bar's pair, Undo and Redo" (Rev 2 F5). No pair is drawn there: `Shell.tsx` l.319–320,
and `msq-guard-drops.test.tsx` l.18–19, l.220–227, l.861–868 already call row 13 "a belt … driven through the engine". A
builder told to press it invents a state. Second: Rev 3 A2 gives row 13 `which: 'all'`, which leaves out `helpbug`
(`doorCloses`, `ui/guard.ts` l.676). The belt state "Help with Category and words typed, the engine's Undo" then changes
the page with `helpbug` at risk and no Discard carried: `view.setPage` (l.368) tells the page check
(`testing/entry-checker.ts` l.90–94), which throws — and the waited road's `ownFirst` would ask a second card for it.
**Fix:** (1) "Tests first" says: row 13, its Stay test and F7's waited road are **belts**, pressed by
`globalUndoEngine().undo()` as `msq-guard-drops` does, named so; no placement is asserted (nothing was pressed).
(2) Row 13's `which` is `'signout'` — the same as `ownFirst`'s own for a landing with a page (l.385) — so the answer
names every form the landing loses and the waited road asks nothing more. Row 21 keeps `'all'`: no Undo is drawn on Help,
so no press loses `helpbug` there; say so in the report with `Shell.tsx` l.319. (3) Add the fact to "The presses": which
counted forms can be open where a pair is drawn — Admin (the Users rows, Give access, "Add a person", Squadrons' three),
Inputs (the two settings windows, the Input window, the Calendar's forms), Quals (the new qualification), the Leave War
(the two panels that do not block), Edit Schedule and the board (the Calendar's floating forms only). A member can press
it too (Inputs, Quals): one in-place test as a member — his own Input window over an input his Undo removes.

### F5 — "Removed" read from the wrong image
**State:** the Input window open on an input, one change; Undo of the filing that made it. **What goes wrong:** the first
check's table (taken whole by Revision 2 F1) says the hook knows a removal from "the change's image, `before` for an Undo,
`after` for a Redo". That is true of `entry.forward`. The hook reads `entry.inverse` for an Undo (l.659), where a create
is already inverted to `{ op: 'delete', before: <the row> }` and a delete to `{ op: 'put', after: <the row> }` with **no
`before`** (`undo/derive.ts` l.228–237). Reading `before` there says "not removed" for the removal (no card, the window
closes with "That input was removed…", today's fault) and "removed" for a put-back.
**Fix:** state it in the hook's own terms: over the directional `changes` the hook already holds, a record is removed
where its **last** change in the list has `op === 'delete'` (closures are never coalesced, l.239–240) — the same reading
as `takesUnit`'s `c.op === 'delete' ? null : c.after` (l.662). Ids compared through `localOf` (l.221) for `settings`.

### F6 — The marks, and the tests that hold them, have moved; two of tonight's tests rest on the mark G1-4 removes
**What goes wrong:** following Revision 3 B10's line numbers the builder misses two tests and the "marks gone" scan
stays red, or he "fixes" them by weakening.
**Fix — the list as it stands** (each re-pointed with the ruling named, none weakened):
- `ui/msq-guard-discard-bell.test.tsx` l.469–477 — G1-2b's F3 test, "`setPage(…, { asks: 'G1-4' })` from 150 with Help
  typed: no card, the landing's closing told 'G1-4'". Its premise goes with the mark. Re-point: the same road with
  `{ door: 'page', discard: ['helpbug'] }` → no card, the closing's and the page's pass carry `helpbug` and no mark.
- `ui/msq-guard-rollcall.test.ts` l.735 and l.839 (R5's census line and its mutation — the `at` text follows the new
  call, e.g. `stepPage(land.primary, `), l.820 (still one caller), l.1082–1084 (`PressNow`'s `'G1-4'` and its comment),
  l.1104 (row 16: `now` → `'asks'`), l.1172–1176 (the five `why` texts, "G1-4's road"), **l.1268–1270** (row 21's source
  pin: now `setPage(p, { door: 'page', discard: o.discard ?? [] })`, and a behavioural belt test beside it — G1-3b's
  report, open item 5, says there is none), l.1290 (the planted sample).
- `ui/msq-guard-discard.test.tsx` l.341 (`closeOpen([], { asks: 'G1-4' } as any)` → `'undrawn'`).
- `ui/msq-guard-pagedoor.test.tsx` l.293 (a comment).
- New: a scan that no `'G1-4'` is left in `src/` outside comments naming the step, and `DiscardMark` is `'undrawn'`.
- `stepPage` after the change: l.359 `view.setPage(p, passOf(o))`; l.364 as above; l.367 `STEP = { ...k, opts: { ...k.opts,
  ...o }, page: p }`; l.368 `view.setPage(p, passOf(o))`. R11 (c) needs the second argument on both.

### F7 — The seam's shape is said two ways; bare callers have no body to run again
**State:** Discard at any card the hook raised. **What goes wrong:** (a) Rev 2 F6 has "the wire" close the in-place forms;
Rev 3 B11 says the close is never called from `state/undo-wire.ts`. `state/` cannot import `ui/guard.ts closeNamedForm`.
A builder picks one and either breaks the import rule or leaves the close out (the grey note shows — reading 10 broken).
(b) `probe-bridge.ts` l.137 and 214 test files call `globalUndo()` / `globalRedo()` / `_squadronRefusal` with no body
handed: on Discard there is nothing to run, so the step is never taken and the test or walk hangs on a card.
**Fix — one shape, written into the brief:**
1. `undo-wire.ts` exports `undoPress(dir, run, closeForm)`. `ui/topstate.ts` names the body once per direction and calls
   `offCaret(() => undoPress('undo', runUndo, closeNamedForm))`; all three presses come through the one engine
   (`Shell.tsx` l.321, `SchedBoard.tsx` l.766, `EventsSheet.tsx` l.203), so nothing else changes.
2. `undoPress` keeps `{ run, closeForm }` for the length of the call (`try … finally`). The hook, raising a card, copies
   them into the card's continuation together with the **entry itself** (not only its `seq` — the taken check reads
   `entry.undone`), `dir`, `named` and `after` (F2).
3. Discard → `withAnswer({ entry, dir, forms: named }, () => run())`, synchronous; then, the answer still set,
   `if (!!entry.undone === (dir === 'undo')) for (const id of after) closeForm(id)`; cleared in `finally`.
4. **With no body handed** (a bare call): the continuation runs `globalUndo()` or `globalRedo()` from `timeline.ts` and
   then `notify()`, and closes nothing after (no closer) — written down, with one test. The walks press the button.
5. The answer's `forms` stay readable by `snapView` after the hook lets the step through (Rev 3 B7 stands): `snapView`
   l.296 becomes `stepPage(land.primary, { discard: answeredForms() })`, where `answeredForms()` is `undefined` with no
   answer set, so a landing nobody asked about carries `{}` and the page check still catches a missed case.
6. The check set must include **the full unit suite under the checks lock**: any of the 214 files that undoes with a
   counted form open now meets the card. The brief's "the guard files" is not enough.

### F8 — The Users row's `closesAt` as worded is narrower than the judge
**State:** Bandit's whole row open, two boxes changed; an Undo of a step that changes what the row shows of him, or his
home, in a command filed under settings (so it lands on Admin, no page change). **What goes wrong:** Revision 2 F4 defines
`closesAt` as "his access facts or his grant lines would differ" (whole and archived rows) or `pickCannotGo` (a short
row). `UsersPanel.tsx judgeRow` l.714–724 also closes the row where he is deleted, where "another squadron's man here"
or his home or his archived mark flips, where the copy shown differs (`sameShown`, l.719), where the page's own
start changed (`startedOnChanged`), and where the day typed is gone (`dayGone`). A step that trips one of those and not
his access closes the row with the grey note and no card.
**Cause:** the fix named two of the judge's clauses.
**Fix:** `closesAt(changes)` is **`judgeRow` itself asked over the rows as they would stand** — every clause but
`byHisPick` (his own pick, never a step) — not a second rule beside it; where a clause cannot be read ahead of the step,
the builder says which and why in the report. The agreement test already asked for (each step in the list against each
kind of row: `closesAt` before equals the judge after) is what holds it — add to its list a callsign change and a home
change filed in a settings command, and note D350: adding, archive, restore, delete and a posting are never reached by
Undo, so they need no case.

### F9 — Tests missing, or unable to fail on the old code
**Unable to fail (pins — list them apart in the report, as G1-2b and G1-3b did):** one box → no card; a step that leaves
every form open → no card; "Not saved" at row 21 → the Retry note; a blocking Leave War sheet → the press is its
backdrop's; the Tracker's Ctrl+Z with its two windows; a remote change raising no card; "nothing remembered" after an
answered card; the Inputs tabs and month; the late cut-off's twin.
**Missing:**
- Keep editing, each case: no "Undid: …" bubble, no toast, `undoState()` naming the same step, `canRedo` unchanged; then
  Undo again → the card again.
- Escape and a press off the card = Keep editing, the step not taken.
- Undo by the keyboard (Enter on the focused button): the card hangs from that button (`lastpress.ts noteKey`).
- A second Undo press by the keys while the card stands: the first answered Keep editing, one card, no step.
- The direction: an answer for an Undo never lets a Redo through (built by hand, said so).
- Signed out under the card; the form closed by another road under the card (`discardStale`) → nothing taken.
- Row 21 with an in-place form as well → one card, each form once.
- After Discard at a page landing, the second conflict check refusing → the page changed, the forms gone, the step not
  taken, its words said, **no after-step close run**.
- F1's insights-only step; F2's "nothing written after the step"; F3's Events case; F4's member case; F7's bare call.
- A Tab from the schedule's Input pop-up never reaches the top bar's Undo (round three's fact covers the pointer only).
**The browser file** (`e2e/msq-guard-discard.spec.ts`, 19 cases today; under the checks lock, a port checked free,
after `npm run build`): add (1) a desktop, Bandit's row, Undo — the card 9px under Undo, the middle of Keep editing is
that button; Discard → the row closed, the "Undid: …" bubble, **no grey note at any moment** (reading 10 — jsdom cannot
prove the order of the close and the draw); (2) Redo, the same; (3) 402×874, Undo — the card's left edge 8px from the
screen's edge, its pointer at Undo's middle; Keep editing → his box focused; (4) the board's Undo with "Add a holiday"
(row 21) — the card over the form; (5) the Leave War's panel — the card, Keep editing, Discard; (6) the Input window on
Inputs over an input the Undo removes — no "That input was removed…" note. None can be seen failing on the old code
except by the card's absence; say so.

### F10 — Small corrections
- The card after a re-run that asks afresh (another step, a form not named): the last press is then the card's own
  Discard button, gone from the page, so `lastPressedOrOpener()` is null. Keep the button of the first ask with the
  continuation and hand it on; a test built by hand.
- The first press's `tellFirst` (`timeline.ts` l.1198) runs again on the re-run. Read `state/acctlines.ts tellMovesFirst`
  once and say in the report that a second pass says nothing twice.
- "Start only once G1-3 is joined … G1-5 may run beside you" (Draft 1): G1-3b and G1-2b are in this branch; say which
  commit the builder starts from (`ac9611d92`) and whether G1-5 or G1-6a is in a copy beside it (the `UsersPanel.tsx`
  and `Sheet.tsx` contacts).
- The brief is now three layers that correct each other. Fold Revisions 2 and 3 and this check into one text before it
  is handed over; a builder reading "this section wins" three times will miss one.

---

## 4. The answers asked for, in short

- **Keep editing** → the hook returns `UNSAID` before `snap`: nothing taken, nothing marked blocked, the same step
  offered. Right as designed; tests in F9.
- **Discard, then a refusal before the hook** → `globalUndo` returns at l.1205–1218, the hook is never reached, the
  answer is cleared in `finally`, nothing closed: the form whole, the refusal said by the body's own toast. Right, given
  F7's shape (the body, never `timeline.ts` bare from the wire).
- **The three presses as one engine** — true in code; the Events window's is the one that breaks (F3).
- **The picked-days panel** — what the builder would get wrong: treating it as held (F1), asking at an insights-only step
  (F1), reading the war's coarse record (F1), closing it by its row's close after Discard (F2), the Events window (F3).

## Saved data, the published record, OIL

Keep editing writes nothing. Discard takes exactly the step today's press takes. **F2 is the one place this build could
write where today's does not** — leave words saved to a man's days after he chose Discard, and a Redo lost. No OIL figure
and no published day is read or written by the hook; Grant OIL's reason and amount in the panel are typing only.

## For the owner (not brief fixes)

1. **No second note after Discard at an Undo — his ruled words say its picture comes before it is built** (D3442,
   reading 10). The brief builds it and shows the built thing. *Recommend:* a helper draws that one picture now (Bandit's
   row closed, the "Undid: …" bubble, no grey note) and it goes on his page before G1-4 is merged into the batch; the
   build goes ahead meanwhile, the close after the step being a few separable lines.
2. **The question at the Events window's own Undo** (F3), with picked days half filled under it — drawn nowhere (D1625).
   *Recommend:* it asks there as everywhere, the card under that Undo, one picture added to the round now being drawn;
   rare. The other way — that one press goes on closing the panel in silence — leaves a hole in his rule.
3. **The Required panel on the Leave War**, only if a press shows an Undo closes it: put to him then, as the brief says.

## Size

Revision 2's 9–11 h is short now. The panel is in (F1, F2), the Events window (F3), the seam's one shape and the full
suite (F7), the wider judge (F8), the re-points (F6), six browser cases (F9): **about 12–14 h**, one Opus builder, in
parts committed one by one as G1-2b was — (a) the hook, the answer and the marks; (b) the in-place cases and the
after-step close; (c) the Leave War's panel and the Events window; (d) the re-points, the browser file, the report.
High risk (the Undo, saved data): a fresh Fable and Astra read the finished code, each blind.

## Not checked, said so

Nothing was run and nothing was looked at in a browser. Not pressed: whether the picked-days panel survives under the
Events window (F3); whether any Undo closes the Required panel (F1); whether the close after the step lands before
React's draw in a real browser (F9's case 1 is the proof); the seven forms the first check's F1 has the builder press
before building (the holiday form, Every Monday, a holiday sheet read in, "Add a person", "+ New squadron", the two
settings windows, the new qualification).
