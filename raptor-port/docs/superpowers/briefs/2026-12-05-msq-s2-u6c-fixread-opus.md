Claude Opus 5.5 (claude-opus-5-5) — fresh, blind reader of chat 248's fixes (commit c656af4e2, READ-FIX248.patch)

(Saved by the host, chat 248, from the reader's hand-back: its own write of this file was refused by the tool. Its proof
files stay in its copy, `D:/cx/u6c-fix-opus/raptor-port/src/ui/zz-fix-opus-proof-{1,2}.test.tsx`; proof 1's cases A and B
are ported, whole in substance, into `src/ui/msq-s2-u6c-cards.test.tsx` as "O-1 A" and "O-1 B".)

**Five-line summary**
1. F-1 (a, b) (`findByJump`) is sound: a different jump, a search of spaces only, and the box emptied by hand later all
   pass (proof file 2).
2. F-1 (c) (`slid`/`slideEvent`) has one finding, O-1: it holds only for the exact timing and event order its own test
   sets. Two other shapes fail in jsdom, the jump lit wrong — A: the slide's late events come more than 100 ms after the
   slide (a slow draw); B: the glide's first step comes before the slide's `scrollend`. Whether a real browser produces A
   or B is not checked.
3. F-2 (the top asked again on the next two frames) is sound on reading; no stale frame, no lasting yank.
4. Fable's F2 (`heldPart` read from the whole list) is sound, the visible-row case unchanged; a cost note: one more
   full-list build on every draw while a row is open.
5. Proof files: proof 1 (O-1: 2 fail, 1 control passes), proof 2 (negatives, 6 pass).

## Finding O-1 — F-1 (c) separates the slide's late events by a 100 ms wall clock and "the page has not moved", so the fault comes back on a slow draw or a different event order

The presses (the fix's own scenario): on Users, Kestrel opens a row whose name is under the pinned rows; the page slides
20 px (`nameInSight`); in the same frame he presses "Incoming".

- Shape A, a slow frame: the slide's late `scroll`/`scrollend` arrive more than 100 ms after the slide (the row-opening
  commit's passive effects, the jump click and its draw lie between; `openFold` → `setFolds` redraws the whole page).
  `slideEvent()` compares `Date.now() - slid.at` against `SLID_MS = 100`; past it, it clears `slid` and returns false.
  The slide's `scroll` is then counted as the run's own move, its `scrollend` puts the run at rest (`onEnd` → `toRest`),
  and the glide's next scroll is taken as his and ends the hold.
- Shape B, a different order: inside 100 ms, the glide's first step is reported before the slide's `scrollend`; that
  scroll finds `scrollY ≠ slid.y`, clears `slid` and marks the run moved; the slide's `scrollend` then rests the run; the
  next glide step ends the hold.

What he sees: the page glides to Incoming, but "Incoming" goes unlit and the jump is lit by place — the F86 fault.
What he should see: "Incoming" stays lit until his own scroll.

Cause (`src/ui/UsersJumps.tsx`): `slideEvent()` uses a wall-clock window plus an exact-position check (the comment says
"within a few frames" but it measures milliseconds); and `onEnd` rests any moved run on any `scrollend`, so any stray
`scrollend` that escapes the guard ends a run early.

Proof (run): `zz-fix-opus-proof-1.test.tsx` — PROOF A and PROOF B fail (`expected [ 'people' ] to deeply equal
[ 'incoming' ]`), the CONTROL (the fix's own order and timing) passes. Caveat: jsdom has no layout or scroll timing;
whether Chromium or WebKit produce A or B needs one real-browser try — Chromium with the CPU throttled ×4–6, the row
press and the jump press in one frame, as the F86 script did. The logic fault is real; whether it shows on screen is not
confirmed.

Fix, step by step:
1. Rest on arrival only: in `onEnd`, rest a pressed run only when its heading has arrived — `const el = r.key &&
   document.getElementById(JUMP_HEAD[r.key])`; `if (r.moved && (!el || !hasWay(el, now.current.row))) run.toRest(r)`.
   `hasWay` is false on the stopping line (±2 px) and at the page's end, so D3103 is kept. A landing run keeps today's
   rule. The slide's `scroll` counted as the run's move then only restarts the 120 ms clock, which is harmless.
2. Then `slid`: either 2b (recommended) remove it entirely, or 2a keep it but expire it by frames, not wall time — clear
   it on the second `nextFrame` after the slide, or on the first scroll at another place, and drop `SLID_MS`; choose 2a
   only if the walk shows the slide's own scroll matters for a hold already at rest.
3. Tests: add PROOF A and PROOF B beside the fix's F-1 (c) test.
4. Re-walk F86 c in Chromium, plain and throttled, and try WebKit once (WebKit has no `scrollend`, so only the 120 ms
   clock rests the run there).

## Explicit negatives (checked, found sound)

F-1 (a, b), run in proof file 2, all passing: a different jump (Incoming, Outgoing or People pressed from Squadrons, "rav"
typed, Raven's row open) — the search cleared, the only scroll the jump's heading; back on Users, "rav" typed and emptied by
hand still brings the row into view (D3098 kept); a search of spaces only sets no mark, one jump scroll, a later search
emptied by hand still brings the row.
F-1 (a, b), read: `clearFind` is called only from another Admin page (the phone's row passes none, drawn only on Users);
the mark is set only when `q` is non-empty, so `putFind('')` always changes `q` and the `[q, editing]` effect spends the
mark in that commit — no sequence leaves it set (a Filter tick, a bell landing, a second jump, the row closed or opened).
F-1 (c): a row opened with no jump still slides; his own wheel, finger or key always changes `scrollY`, so it is never
swallowed; `slid` is read only by the jumps' listeners after the `onUsers` check, one jumps part at a time, cleared on
unmount. Behaviour change, not a fault: a hold already at rest was ended by the slide's scroll before; now the slide
leaves it standing — closer to R7 (only his scroll ends a hold); worth naming in the evidence sheet.
F-2: the cleanup reads the live `f` and cancels whichever frame is pending (leaving Users within the two frames, a second
pick, a ring arriving one draw after the pick); a pick while another Admin page shows asks nothing later; with no glide
both frames find 0; the run was already dropped on the pick and the hold let go in the draw; no stylesheet sets
`scroll-behavior` on the root. Residual, negligible: a wheel within about 33 ms after a pick is put back to the top.
Fable's F2: with the row visible the part is the same; with a Filter tick hiding the row the part heading now closes it,
as `pressFold` does (D2654 E9h); a part whose every man the search hides is not drawn; the Archived fold's hold untouched.

## Not checked
The real browser's order and timing of the slide's scroll/scrollend against a smooth `scrollIntoView` begun in the same
frame (decides whether O-1 shows on screen); whether WebKit cancels a running smooth scroll on an instant `scrollTo`
(F-2's premise; the fix's figures are Chromium's). No walk, build or full suite: `msq-s2-u6c-cards.test.tsx` 24 passed;
proof 1: 2 failed, 1 control passed; proof 2: 6 passed.

## Tidiness (changed lines only; filed, not fixed)
1. A new responsibility in a busy file: `UsersJumps.tsx` gains a module-level mutable `slid`, written by the page's slide
   helper and read by the jumps' listeners — a hidden coupling through module state, with a wall-clock constant; if kept,
   it belongs with `runClock` or behind `now`. `UsersPanel.tsx`'s two additions are small and in place.
2. A feature-only branch in a shared flow: `slideEvent()` at the head of the shared `onScroll`/`onEnd`; `findByJump` a flag
   written in a callback handed to a child and spent in an unrelated effect — narrow, but special cases in shared paths.
3. A helper that already exists: the F-2 frames use raw `requestAnimationFrame` where `nextFrame`/`noFrame` exist (the
   D3098 effect beside it does too); `heldPart` rebuilds the whole list (`usersView(unit, today, '', NO_FILTER)`), not
   memoised, as `heldPlace` already does when the row is hidden — with a row open every draw, each keystroke in the open
   row included, builds the whole list once more, twice when the row is hidden; one shared `whole` would remove the
   duplicate — relevant to [APP-SPEED], not a correctness fault.
