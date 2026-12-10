# Fix-round read — FX1 to FX4 (KR's FULL check, 6 Dec 26)

**Reader:** a fresh Opus 5.5, blind. I did not write these fixes. I saw only the brief (`fixread-brief.md`), the diff
(`fixes.patch`) and the working copy's source. I did NOT open `HANDOFF.md`, `docs/handpass/2026-12-06-msq-s1-kr/`, any
`*msq-s1-kr*` brief, or any other reader's report (astra-read.md, fable-read.md, opus-read.md beside the brief were left
unopened).

**What I read:** `src/ui/topstate.ts` (the bell's tap, `openNotice`, `LINE_KINDS`, `openInputOnPage`); `src/state/store.ts`
lines 56–360 (`realNotify`, `landOnOfferedPage`, `landOnOwnPage`, `landOwn`, `landAfterAsk`, `landThrough`, `setPage`,
`ownSquadronFirst`, `stepPage`, `ownFirst`); `src/state/guard.ts` (`refuse`, `refusalAt`, `closeOpen`, the checker);
`src/state/doorwait.ts` (`saveGoing`, `waitForSave`, `closeThenEnter`); `src/storage/savewait.ts`; `src/state/pick.ts`
(`pickSquadron` and its door); `src/ui/Drawer.tsx` (whole menu, the page list, the switch, `DrawerSquadron`);
`src/ui/SquadronMenu.tsx` (the desktop list's pick); `src/ui/UsersPanel.tsx` (the other `pickSquadron` caller);
`src/state/undo-wire.ts squadronRefusal`; `src/state/notices.ts` (`postOf`, `sansDueOf`, the SANS line shapes);
`src/engine/inputs.ts inpById`; `src/tracker/TrackerPage.tsx`, `tracker.css`, `App.jsx`, `components/Modals.jsx` (the
question's inline layers); every `z-index` of 400 and over in the app's stylesheets, the toast's inline layer, the top
bar's, the save band's; `src/ui/Shell.tsx` (the Tracker section's className).

**Ran:** `npx vitest run src/ui/msq-kr-fullcheck.test.tsx src/tracker/msq-trk-ask-keys.test.tsx` — 2 files, 10 tests,
all pass. I ran nothing more once I saw the checks lock held by the host's full suite, so as not to run beside it; those
files' neighbours (the undo, bell and drawer door tests) are in that suite.

**Verdict:** all four fixes are right by the rule, and complete over the twin paths I could find. **No important finding.**
Three small notes (nits) at the end. Explicit negatives under each fix.

---

## FX1 — a bell line of another squadron that opens nothing now enters nothing

**Right.** The new block runs before `enterForLine`, so no squadron is entered and nothing is closed for a line that can
open nothing. It marks exactly what the old belts marked: the line read; "That input is gone" for an input's line only;
nothing said for a posting line or an unknown kind. The belts below are left as they were and can no longer be reached
for these cases. No note is said twice: the early return comes before every other toast.

Checked, and nothing wrong:
- **`inpById` is not limited to the squadron in view.** `INPUTS` is the one list of every squadron's inputs (rows carry
  `u`; the bell's OIL tap already looks a row up before entering its squadron). So a 142 input that still exists, tapped
  from 149, is found and goes on to open as before. This was the main way the fix could have turned live lines into
  false "That input is gone" taps, and it does not.
- **`PEOPLE` is the one table of every person**, not the squadron in view's. So a 142 man who still exists is not taken
  for "gone" from 149.
- **Every kind of line:** an input's line (all 16 kinds map to `inputLine`; the `f === inputLine` test is a plain
  identity test and holds); a posting line (`po`, `poback`, `pofail` — `postOf` returns only for these); a squadron Plan
  line (its own check stays first); a holiday's line (opens a list, untouched); a Leave War line (always opens the war,
  untouched); a SANS line (opens the SANS tab, untouched); his own account's line (left out by `!isAcctNotice`, handled
  further down as before); an unknown kind or an empty `what` (read, nothing said, as the old belt did after entering).
- **The same line in a squadron he may not enter** (`where === 'no'`): before, a gone input still said "That input is
  gone" and a posting line was only read; the same now, just earlier.
- **Under "Not saved":** such a line used to be refused with the Retry note at the entry and stay unread; it is now read
  at once with its usual words. That is right by the rule — it no longer brings another squadron, so there is nothing for
  "Not saved" to stop — and it is the same as the squadron Plan line already did.
- **A tap that waited** (the Tracker's question, a save) calls `openNotice` again through `again`; the early check runs
  again there, so an input deleted during the wait no longer enters the squadron either. Better than before.
- **Phone and desktop** share this one function; nothing to twin.

## FX2 — the Tracker's "Save them before switching?" question on its own tab now stands above a floating window

**Right.** While the question stands on the Tracker's own tab the page carries `trk-askup`, and the stylesheet puts the
question's shade and box at 700 / 701 with `!important`, beating their inline 100 / 101. The class comes off in the
effect's cleanup, on every road out (answered, the page left, the component gone).

Checked, and nothing wrong:
- **The lift really works in the browser**, not just in the test: nothing between the question and the page's root makes
  a layer of its own (no transform, filter, `contain`, `isolation` or `z-index` on `#page-tracker`, `.trk-host` or
  `.tr-root`; `.page.on`'s fade is opacity only and over after 0.15 s; `content-visibility` is set only on a dozing page,
  which the Tracker's own tab is not). So 700 counts against the whole app's layers. (The transform on `#dlgModal` itself
  only makes a layer for its own contents.)
- **The class is not wiped by a redraw:** the Shell's className for the Tracker section changes only when the page
  changes, and then `here` turns false and the class is meant to go anyway.
- **Every road that raises this question on the Tracker's tab** shares `core.switchAsking && core.dlg` — the pick (bar and
  ☰), the bell's line, the switch to the member view, Logout, and the landing's ask — so all are lifted. The other-page
  form (`trk-askonly`) is mutually exclusive with this one (`active` true or false).
- **What it now covers** while the question stands: the top bar (60, or 490 with the squadron menu), the bell list (500),
  the toast and the grey "Blocked:" note (540), the date calendar layer (600), Raptor's question card (415) and the save
  band. Not a fault: the question is the one thing waiting on him and its answers must be reachable; the other-page form
  already sat at 700 over all of these; and the door asks "Not saved" and waits out a save still going *before* it asks
  this question, so the band cannot newly appear under it from the press itself. It also fixes a twin nobody filed: the
  bell list (500) used to cover the question when a bell line raised it on the Tracker's tab.

## FX3 — an Undo's landing back on his own squadron asks "Not saved" and waits for a save before closing anything

**Right.** In `landOwn`'s no-question road, with a door kept, it now: puts back the page he was on; refuses under "Not
saved" with nothing closed or entered; waits for a save still going with the doors' one wait, then runs the whole order
again through `landAfterAsk` (refuse, wait, close, wait for a save the closing started, enter, then the press's own
`then`); only then reaches `landThrough`. That is the plan's §5 order (2, 3, then 6, 7, 8).

Checked, and nothing wrong:
- **Every road into `landOwn`:**
  - `setPage` (through `ownFirst`, `KEPT` set): the door asked "Not saved" and "a save going" a moment before, in the
    same turn, so both pass again here and the press goes through as before. The second `refuse()` calls the guard's
    pure ask; on a pass it only tells the test checker "leave" a second time (a no-op in the app).
  - `ownSquadronFirst` (`want` null, so no page is put back): the same — both checks already passed in that turn.
  - The Undo's and Redo's `stepPage` (`STEP` → `step`, spent on the step's own notify): the case the fix is for. Redo
    shares `stepPage` with Undo, so it is covered by the same lines.
  - A landing no door made (`kept` null): untouched — asks nothing, closes nothing, as before.
- **Re-entry while inside the notify:** the refusal and the wait run inside `realNotify`. If the guard's note were to call
  `notify()` there, the nested pass finds the page already put back (an offered page) and `STEP` already spent, so it
  starts no second landing.
- **The landing's promise** is handed to `LANDASK` by both callers (`landOnOwnPage`, `ownFirst`), and cleared when it
  settles; `ownFirst` reports 'asked' and the press's `then` runs from `landAfterAsk` once landed.
- **The Tracker-question road** (`asked` non-null) already ran refuse → wait → close in `landAfterAsk`; unchanged.
- **No landing that never comes:** the wait finishes 'go' as soon as nothing is on its way (landed or refused), and the
  test's control case lands 142 on Inputs with the window closed.
- **Under "Not saved" on the Undo road nothing is said**, and the Undo's own change has been made; the band and Retry are
  there. That is the page door's / Redo's silence held for his question (the brief's exclusion), not a new fault.
- **Outside FX3, noted for completeness, not a finding of this round:** the other Undo road, one that takes the squadron
  in view away (`undo-wire.ts squadronRefusal`), closes what is open and does not wait for a save that closing started
  before the Undo writes. It was not one of the four findings and its order was built that way in KR-4; I raise it only
  so the host can confirm it was looked at in the full check.

## FX4 — the ☰ menu closes after a pick refused late

**Right.** `pickSquadron` returns either nothing (done at once) or a promise that settles once the door has answered. The
menu then closes only when all three hold: the pick did not enter (`UNIT !== u`), the saver shows "Not saved"
(`saveRefused()` — the very test the guard's "Not saved" refusal uses), and the menu is still open. A pick that goes
through leaves the menu open (D2384), as before.

Checked, and nothing wrong:
- **Every way a pick can stop late:** the closing's own save refused (the case); a save going before the pick, then
  refused (the wait finishes 'go', the door's re-check refuses, the menu closes); a pick dropped by another press (no
  "Not saved", so the menu is left alone — that press decides); a Leave War sheet that would not close (a fault, not
  "Not saved" — left alone). A pick that will ask the Tracker's question or is refused at once already closed the menu
  before the door, and `late` is skipped for those, so the menu is not closed twice.
- **Twins:** the desktop's squadron list closes itself on every pick (`setOpen(null)` before the door), so it cannot stand
  over the band. The ☰ menu's page list and its switch to the member view close the menu on every press. The other
  `pickSquadron` caller (Admin → Users' edit-on-press) is not a menu.
- **Type:** `pickSquadron` is `void | Promise<void>`, so `r.then` is safe.

---

## Small notes (nits — none blocks)

1. **FX2's test reads one stylesheet for "the floating windows' top layer".** It takes the highest `z-index` in
   `22-float-windows.css` (411), but other windows that stay open across a page change sit in other files — the Changes
   window's bar at 412 (`20-changes-quals.css`), the availability window at 410 (`19-availability.css`). 700 is above
   all of them today, so nothing is wrong now; but a later window raised to, say, 720 in another file would not fail
   this test. Fix: read every `src/ui/scheduler/*.css` (or name the files of every window that can stay open across a
   page change) when computing `floatTop`.
2. **FX4 leaves the keys on a hidden button.** On the late road `btn.current?.focus()` runs first (the pick looked like
   one that goes through), then the menu closes, so a keyboard user on a desktop with ☰ (D1641) is left focused on the
   closed menu's squadron button (or on the page, once the browser drops focus from a hidden element). The refusal-at-once
   road leaves the focus in the closed menu the same way, so this is not new to FX4 and the "Blocked:" note still names
   Retry. If wanted: on the late close, give the focus back to ☰ (the opener), as the menu's own Escape does.
3. **FX3's comment says the page is put back "as landThrough's first act is"**; on the no-question road the page is now
   put back twice (here and again inside `landThrough`). Harmless — no paint between — just a line that could go if the
   new block is ever folded into `landThrough`.

**Rulings:** none (a read).
