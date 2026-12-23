# G1 second fix round — blind code read (fresh Fable)

I read an **exported copy of `73697db78`** (`D:/raptor-work/325/rc3`), blind: no other reader's report, no builder's
brief or report, no scenario list. No handoff block was pasted into my context and there was no compaction. The copy is
left exactly as found (`git status` clean; my two proof tests were copied in, run, and deleted). Proof tests are in
`D:/raptor-work/325/reads3/fable-scratch/`.

**Verdict: two confirmed findings, both in item 7 (the war switch), both medium-low; nothing found in the other fifteen.**
Neither writes OIL or into the wrong squadron. Both lose typed work in "Selected days" against his rule.

What I read whole: `G1-DIFF.patch`; `ui/AskCard.tsx`, `ui/DiscardCard.tsx`, `ui/discard.ts`, `ui/discard-names.ts`,
`state/guard.ts`, `leavewar/ui/sheetask.ts`, `leavewar/ui/CreditForm.tsx`, `ui/logout.ts`, `state/pick.ts`; the G1 half of
`ui/guard.ts` (the rows table, the counts, `formsAtRisk`, the installed ask, `closeNamedForm`, `closeAsADoor`), of
`leavewar/ui/Sheet.tsx` (lines 440–767), of `leavewar/ui/OilTracker.tsx` (236–300, 400–620, 750–1023), and the touched
parts of `EventSheet.tsx`, `Chrome.tsx`, `sync.ts openWarAt`, `InputsPage.tsx`, `SquadronsPanel.tsx`, `HolidaysPanel.tsx`,
`DaysWindow.tsx`, `pops.ts`, `sheetfocus.ts useEscRow`, `tracker/role.js`, `tracker/app/core.js handleUndoKey`. Rulings
opened as full rows: D3349, D3613, D3413, D3436, D3442, D3446, D3492, D2825, D2594, D2627, D1626, D2176, D642, D641, and
the three "Discard what you typed?" lines of the People & accounts page.

---

## Finding F1 — item 7: one press, two cards; the first Discard is spent before the second is answered (CONFIRMED, run)

**Where:** `raptor-port/src/leavewar/sync.ts` `openWarAt` (the new lines after `go`, about 1826–1838) with
`raptor-port/src/leavewar/ui/sheetask.ts` `askWarSwitch` (44–52), meeting the page door `raptor-port/src/state/store.ts`
`setPage` (line 314, `askDiscardAt(o, 'page')`).

**What a person sees and loses.** A scheduler has "Selected days" open on the Leave War with a half day and remarks typed
(two boxes). He goes to Admin (the panel is kept across the page change — D3442 reading 8 — so nothing is asked), opens
"Add a person" and types a callsign and initials. He taps a bell line about the other leave period of his own squadron.
- Card 1: "Discard what you typed? — Selected days". He presses Discard. **"Selected days" is closed at once.**
- Card 2 then appears for the same press: "Discard what you typed? — Add a person". He presses Keep editing.
- Result: still on Admin, still JAN – DEC 26, "Add a person" as typed, the bell line unread — but his "Selected days"
  typing is gone, for a press that never went through.

**Against:** D3436 148 A ("One press, one question"), D3413 144 A (one card naming every form; Discard closes every open
form), D3349 (Keep editing leaves him where he was, the form as it stood). This is the brief's own worry for item 7 —
not the war half switched, but the forms half discarded.

**Cause.** `askWarSwitch` asks about the Leave War windows alone and, on Discard, closes them (`closeAsADoor(() =>
closeNamedForm('lwsheet'))`) **before** calling `enter`, whose `setPage('leavewar', …)` then asks its own question about
the forms the page change loses. Two asks, in sequence, the first one's closing already done.

**Proof:** `fable-scratch/fable-proof-twocards.test.tsx` — fails at `73697db78` with
`one press asked twice: expected 'Add a person' to be null`; its log lines: `first card: Selected days` →
`second card: Add a person | panel now: false | page: admin | war: y2026` → after Keep editing
`page admin war y2026 panel false … add form Bandit unread true`.

**Fix, step by step.**
1. In `ui/guard.ts`, export the ids a page change loses: `export const pageLostIds = (): string[] => GUARD_ROWS.filter(r => r.form?.page).map(r => r.id)`.
2. In `sheetask.ts askWarSwitch`, add a last parameter `alsoPage = false`; ask
   `askDiscardAt(pass, alsoPage ? ['lwsheet', ...pageLostIds()] : ['lwsheet'], at ?? undefined)`. Everything else as it is:
   on Discard close the Leave War windows as a door does, then `go({ ...pass, discard: [...(pass.discard ?? []), ...a.named] })`.
   Because `a.named` now carries the page's forms too, the page door's own ask (`askDiscardAt(o, 'page')`) finds them
   answered and asks nothing; its closing closes them.
3. In `openWarAt`, pass `alsoPage` as `CURPAGE !== 'leavewar'` (the variable `there` is already computed: pass `!there`).
4. Important: when the war does **not** differ but the page does, nothing changes (the page door asks alone, as today).
5. Test, failing first: the proof test above, asserting one card whose grey line reads "Add a person · Selected days"
   (the order `frontFirst`/`GUARD_ORDER` gives), Keep editing → both forms as typed; and Discard → the Leave War on
   JAN – DEC 27, both forms gone, the line read.

---

## Finding F2 — item 7, a missing call site: a new period created over "Selected days" switches the war, nothing asked (CONFIRMED, run)

**Where:** `raptor-port/src/leavewar/ui/WarSheet.tsx` line 72 (`if (made) { selectWar(made.period.id); focusDay(start) }`).
Same shape, read but **not run**: `raptor-port/src/ui/interactions.ts` line 1923 (`showPeriodOf(...)` then
`setPage('leavewar')` — the schedule's "Create the period") and `raptor-port/src/leavewar/ui/ApprovalsPage.tsx` line 468
(the "elsewhere" button, `onClick={() => selectWar(e.warId)}`).

**What a person sees and loses.** "Selected days" open with a half day and remarks typed. He opens the New-period window
(the Period list's "+ New period", or the Calendar's "Add a leave period for …") and presses Create. The app snaps to
the new period (his rule of 2 Sep 26) — and "Selected days" goes with its two boxes, no card.

**Against:** the round's own reading for item 7 (a press on the page that puts another war on screen asks first, as the
Period picker and a clash line now do) and D3349. The fix guarded three of the roads to `selectWar`; these were left.
The panel is dropped by `Matrix.tsx` line 655 (`useEffect(() => { setSel(null) … }, [openSig, period.id, histEpoch])`)
whoever changes `period.id`.

**Proof:** `fable-scratch/fable-proof-newwar.test.tsx` — fails at `73697db78` with
`two typed boxes lost with nothing asked`; log: `war now war-2028-01-01-2028-12-31 card false panel false`.

**Fix, step by step** (the New-period window is itself a Leave War window with boxes, so it must not be named or closed
by the question it raises):
1. `WarSheet.tsx create`, on `'created'`: do not select at once. First close this window, committed —
   `flushSync(() => onClose())` — so it has left the list of open Leave War windows.
2. Then `askWarSwitch(true, document.querySelector('[data-testid="war-picker"]'), () => { selectWar(made.period.id); focusDay(start) })`.
   No other window with two boxes: it goes at once, exactly as today. "Selected days" with two boxes: the card at the
   Period list; Keep editing — the period is made (it is in the list) and the screen stays on the war in view, the panel
   as typed; Discard — the panel closed, the new period on screen.
   **This is a reading for him** (that Create still creates when he answers Keep editing): mark it READING, as items 7,
   8 and 15 are marked.
3. `interactions.ts` ~1923: wrap the two lines the same way —
   `askWarSwitch(true, mkp, pass => { showPeriodOf(`${yr}-01-01`); setPage('leavewar', pass); notify() })` — with
   `alsoPage` true once F1's parameter exists, so it is one card.
4. `ApprovalsPage.tsx` 468: `onClick={ev => askWarSwitch(true, ev.currentTarget, () => selectWar(e.warId))}`.
   **For the host to run first:** whether "Selected days" can still be up with the Approvals page shown — open the panel
   with two boxes, press the Approvals tab (`Chrome.tsx` line 164 does not close it by reading), and look for
   `[data-testid="select-sheet"]`. If the panel is gone by then, this line needs nothing.
5. Tests, failing first: the proof test turned round (a card, "Selected days"; Keep editing keeps the panel and the war in
   view; Discard lands on the new period); one box → no card, as today.

**The same family, already marked open and not a finding:** a new drag across other days (READING D642). Two more
droppers of the panel sit beside it and belong to that same question when he rules, so I name them only:
`Matrix.tsx` 3850 (a drag along an event row) and 3854 (a drag along a request row), each `setSel(null)` with nothing
asked; and line 655's `openSig` (opening or closing days under the panel from the "Open for bidding" window).

---

## The brief's four questions, item by item — explicit negatives

**1. A new way to lose typed work, or to write into the wrong squadron, man or OIL record?** Only F1 and F2 above.

- **Item 13 (the double-tap eater) — checked, nothing found.** `eatAnswerTwin` arms only when the answer's own click is
  still being heard for a pointer press that has let go (`live === lastPress`, `end !== null`), so an answer by Enter,
  Space, Escape, a press off the card, a programmatic `.click()` or `pressAgain` (all `detail` 0 or `end` null) arms
  nothing. Once armed it eats one press only: same kind of pointer, same button, within 24 px of where the answer went
  down, within 500 ms of its let-go. Any other press ends it and goes through untouched; any key ends it; the timer ends
  it. A second control more than 24 px away is never eaten. Another card that arrives under the finger (the Tracker's
  question after Logout's Discard, a second "Discard…" card) is protected by `stopImmediatePropagation`, since its own
  press-off listener is added later — I checked the listener order. The one cost: a deliberate second press on the very
  same spot inside half a second is dropped and must be made again — nothing is lost by it. Not covered by a unit test
  (see question 4).
- **Item 14 (the undo-key block) — checked, nothing found.** Armed and removed with the standing card (`[s]`), so it ends
  at Keep editing, Discard, a stale card and a sign-out; a replacing card re-arms it. It stops only Ctrl/Cmd + Z or Y
  without Alt (AltGr typing is untouched); `e.key` is read only after the modifier test, so a keyless autofill event
  cannot throw. The Tracker's own Ctrl+Z is bound on the document, later than this window listener, and already stands
  down under a card. Typing in the form after Keep editing is not touched. **One claim I could not check:** the comment
  says an undo started "another way (a menu, an iPhone's shake) is refused as it begins" through `beforeinput`. Whether
  Safari lets that event be refused is not something this copy can show; it needs one look on his iPhone (shake with
  the card standing). Filed as a walk step, not a finding.
- **Item 2 (the kept credit draft) — checked, nothing found.** `CreditForm` holds no copy of the men: `grantTo(ids, …)`
  reads the men picked at the moment of Save, and the HO default half is worked out from them on every draw. A man taken
  off is not credited. A drag only adds men (`onSelect` unions). The last man's own name asks at two boxes by mouse and
  by Enter/Space; Discard takes him off by the held click, never by `shut`. Not a finding, a note: the bar's last refusal
  sentence (`err`) now outlives a change of the men, where the old remount cleared it — it clears when the amount is
  edited.
- **Item 7 beyond F1/F2 — checked.** Keep editing never runs `go`, so the war is never half switched; the Period list is a
  controlled `<select>` and shows the war still on screen (pinned). A line in the war already on screen asks nothing.
- **Item 10 — checked, nothing found.** The new loop runs only when the card was asked and answered Discard; Keep editing
  returns before it. It closes each form by its row's quiet closer inside the closing mode; Leave War windows close by
  their own close (what they keep is kept); the Tracker's windows by `trackerCloseOpen`, never its unsaved-edits
  question, which is asked after.
- **Item 16 — checked, nothing found.** Only `setDaysWin(<a date>)` counts an ask; the closers and the stale-window reset
  pass `null` and count nothing, so the month never moves by itself. `DaysBody` stays keyed by the squadron alone, so no
  form is rebuilt at the move.
- **Item 1 — checked, nothing found.** The editor closes during the draw once the page's squadron differs from the one
  it opened on, and Save refuses on its own; the only opener stamps the squadron.
- **Items 3, 4, 5, 6 — checked, nothing found.** Enter on an award is one path with the click (no focusable child inside
  an entry, so `preventDefault` swallows nothing else). `pressAgain` never presses anything that has left the page.
  With the click heard on the tracker's window, a drag's trailing click (swallowed on the document) never reaches it.
  All three ways out and a door name the forms by one rule.

**2. Does each fix do what it claims, at every road?** Yes for 1–6 and 8–16 by reading, and for items 2–7 by run
(`msq-guard-discard-oil.test.tsx` 59 of 59, `msq-guard-discard-warswitch.test.tsx` 12 of 12, both run here). Item 7 does
not hold at the roads in F1 and F2. Items 13 and 14 I could only read (browser tests).

**3. Does any door now ask where it must not?** Checked, nothing found: one box stays quiet at every new ask (each goes
through the row's own threshold, `countAsks`); the presets' "Done" and every Cancel call the bare close; "+ New
squadron"'s Cancel never asks (pinned); the credit bar picked alone folds quietly; a Logout that asks nothing closes
nothing more than before; "Calendar…" again asks nothing. Search and filter boxes are untouched by this round.

**4. The tests.** Each new unit test I read asserts its premise before the press (the card standing, the draft typed,
the month moved, the squadron moved). Three older tests were re-pointed, each with its ruling or reading named: the Leave
War head-✕ roll-call (22 → 23, the presets' "‹" now the guarded close — D3413 140 A, the coordinator's reading), the
"slide of the list" test (the label corrected from D2175 to D2176, marked the builder's reading), and the Squadrons
opener roll-call line (item 15). None was loosened. **Gap to note:** items 13 and 14 are held only by the browser tests
in `e2e/msq-guard-discard.spec.ts` (double tap at 150 ms, a control tap, a deliberate tap at 900 ms; the four key
chords, focus in the box, undo working again after Keep editing) — no unit test pins `eatAnswerTwin`'s rules (another
kind of pointer, another button, more than 24 px away, a key in between), though `AskCard`'s older twin rules each have
one. I could not run browser tests here; the host's run of that spec is the evidence for both items.

---

## Tidiness note (filed, not fixed)

1. **Is anything now said twice?** `OilTracker.tsx`'s click handler still tests "a press outside the window" (`sheet &&
   !sheet.contains(t) …`) although, heard on the window itself since item 5, such a click can no longer reach it — dead
   in practice. And the test "the only man left, two boxes" is written twice (the click handler's `nameFold`, the name's
   key handler).
2. **Is anything doing two jobs?** `askWarSwitch` both asks and closes, which is what lets it run ahead of the page
   door's own ask (F1); the roads to `selectWar` are guarded one by one rather than at one place (F2).
3. **Would a new reader be misled?** `DiscardCard.tsx`'s note that an iPhone's shake "is refused as it begins" states as
   fact what has not been seen on his iPhone; `CreditForm.tsx`'s head still says "its draft state resets with the people
   it is for (the caller keys it)", which item 2 made untrue for the tracker.
