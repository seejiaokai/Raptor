# `[BANNER-OLD-FINDS]` — the look banner's older faults: L1, L5, L8 fixed; L2, L3, L4, L6 and six drawing differences put to him; L7 for his iPhone — FULL, 4 Dec 26 (chat 271)

Branch `claude/banner-old-finds-271`, pull request 895. Builder: Opus (chat 271). Scenario designers: Astra and a fresh
Fable, blind to each other (`docs/superpowers/briefs/2026-12-04-bof271-scenario-brief.md`, `…-scenarios-astra.md`,
`…-scenarios-fable.md`).

## The eight answers and the tier

1. Money — NO: no OIL, no count of who is present; the changes are where the keys land, when a plan's new name is
   written, and where a window sits.
2. The published record — NO: Load's two presses and what it loads are unchanged; only the keys' place after a press.
3. Saved data — **YES**: the plans rename window now writes a new name as a button's press ENDS, from the button, where
   the box's blur wrote it as the press began (Astra's design report argued FULL on this; the host agrees — no written
   reason makes it NO).
4. A shared drawer — YES: `useFloatWin` places both the ALL AVAIL and the changes window.
5. A new gesture or mode — NO new control; the keyboard's existing presses keep their place.
6. A new surface — NO.
7. Roles — NO: the banner's buttons and the rename window are the admin's as before; nothing decides who sees what.
8. The warning list — NO.

**Tier: FULL** (first told to him as WALK; raised on Astra's point 3 before the walk — told in the chat).

## Roll-call — every place the app draws the things touched

| Thing / place | SHOW | USABLE | PAINTED there too |
|---|---|---|---|
| Look banner, Edit Schedule week (each day), PC | | | |
| Look banner, Edit Schedule week, iPhone | | | |
| Look banner, the board's side column, PC | | | |
| Look banner, the board, iPhone | | | |
| Look banner, View-only Sched | | | |
| Plans rename window from the week's pencil, PC / iPhone | | | |
| Plans rename window from the board's plans selector, PC / iPhone | | | |
| ALL AVAIL window over the board's look, PC | | | |
| Changes window over the board's look, PC | | | |
| Both windows on the phone (bottom panel) | | | |

## Sizing (the walk ledger, D607)

1. **Type:** C (where the keys land after a press — both orders, every state), E (a window's place over the board's
   banner), G (when a plan's new name is saved, and Undo of it).
2. **What only a walk could find:** the keys on the week's copy of a banner behind the open board; a window placed
   wrong after the banner is replaced then resized, or scrolled; the rename window on a real touch at ordinary speed;
   Delete or Select acting on the wrong plan after a rename in the same press; the phone's bottom panel disturbed.
3. **The ledger:** the D3272 walk of the same banner (types C and E, two Opus walkers, 4 Dec 26) found all eight of
   this item's faults in passing — by real touch at 402, a keyboard walk and a counted run of renames; the code read
   found L8. Walks of this type find by real input and order, not by measuring a still screen.
4. **The walk chosen:** one Opus walker (D2256 — Opus walks), the union of the two designers' must-walk scenarios with
   the host's changes (brief `docs/superpowers/briefs/2026-12-04-bof271-walk-brief.md`), plus the plain-user round;
   sizes his PC (Chromium, 1536×864 at a real 1.25 scale) and his iPhone (WebKit 402×874, touch). Carried by a test, not
   walked again: the job's tests at the end of `e2e/lookbanner.spec.ts` (Chromium, real controls — the grip by keys and by drag, Enter, Space,
   Shift+Tab, a mouse, a touch tap) — L8 for both windows, plain and armed, and the Live Checks scroll-back at 1536; L1
   on the week and the board; L5's Done, ✕ and the other tab at 1536 and 402. None of them changes the data directly
   except the fixture's set-up (publish, the unpublished edit, the two plans), each named "bridge" there.
5. **After the walk:** —

## The rulings that apply (checked against the running build)

- The look banner as version E (D3271, D3272, D3228, D3224): its words, rows and buttons — unchanged by this job; the
  drawing check's banner parts matched (its run of 4 Dec 26); re-checked by the walk's pictures.
- A window the app placed opens 8px below the board's bars and the preview bar (D1106, `[AVAILWIN-PREVIEW-BAR]`); a
  window only resized keeps his size and left edge, its top the app's (D1523); one he dragged keeps his place —
  `e2e/availwin.spec.ts`, `changeswin.spec.ts` and the new spec, green.
- The design guide's keyboard table (§2, his D544, D545, D550–D555, D597, D732, D807): a dangerous question starts on
  the SAFE answer — the armed pair's Keep editing; "when it closes, the keyboard goes back to the button that opened it"
  — Keep editing back to Load. **The backlog item's plan (keys on the confirm) was a builder's reading that clashed with
  this row; the guide's row is followed** (Fable's scenario design, H1; told to him in the closing report).
- The cyan ring shows for the keys only, never after a click (D1646) — the fix moves the keys only after a keyboard
  press; the ring's colour on the banner is question B2.
- The plans' name rules (empty and duplicate refused, Escape drops a half-typed name, 24 letters, one rename one undo
  step — `DraftsModal.tsx`'s own account, 15 Aug and 15 Sep 26) — unchanged; walked.

## Scenarios — the two designers' lists combined

## Orders walked

## Pictures

## Break tests

## Errors seen

## Not walked, and why

## The code reads

## Gates

## Findings and dispositions

## Questions put to him

## Walk line
