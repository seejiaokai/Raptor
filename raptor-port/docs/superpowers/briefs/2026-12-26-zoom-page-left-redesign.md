# [PINCH-PAGE-LEFT] — the redesign (a fresh Fable, 26 Dec 26, for chat 598)

The first fix failed once (D4340): this is the cause as measured and the whole cure. An Opus builds it.
Branch `claude/zoom-page-left-598` at `727d6f35cd`; the folder `D:/raptor-work/598/zoom` is left as found.
The trial that proved it is two patches that apply cleanly on that commit (`git apply` from the repo root):

- `D:/raptor-work/598/work/zoom-redesign-src.patch` — the cure, 2 source files (shown whole in §4)
- `D:/raptor-work/598/work/zoom-redesign-tests.patch` — its tests, 2 test files

Probes, logs and pictures: `D:/raptor-work/598/work/zoom-design/`.

## 1. The cause, measured

Set-up: the first fix's build, a desktop 1440 × 900, the grid on November with the whole year drawn, the page 420 down.
One Ctrl+scroll notch in (the grid stretched 1.27125 times), View-only Sched pressed in the same go
(`cause.mjs`, logs `cause-fix1/out.json`, `cause-fix1-swallow/out.json`).

| What | Measured |
|---|---|
| The `resize` the Leave War sends as it is left (`LeaveWarPage.tsx`, the clean-up) | arrived 235 ms after the notch, the page already dozing, the grid's table still carrying `scale(1.27125)`: the press of a tab is one long task, so the notches' 0.18 s wait cannot run out before it |
| November, read at that moment | 944.8 wide for 743.2 |
| What then stood in for January–September (the months a desktop stops drawing when the grid is left) | 8,679.2 wide. Their own widths add to 6,827.3, and 6,827.3 × 1.27125 = 8,679.2 |
| The grid's sideways place | unchanged (7,307), so the view was over August there and then, on the hidden page |
| Back on the Leave War | 26 Aug in the middle for 9 Nov |
| The same run with that one `resize` withheld while the grid was stretched, nothing else changed | stood in at 6,827.3; back on 9 Nov, at the same pixel |

So the builder's reading is right, and it is now measured, with one correction to its last step: nothing needs "clearing".
`Matrix.tsx` keeps each month's measured width by leave period and zoom (`monthPxRef`, filled by `measureStripGeo`, which the
window's `resize` runs). It measured every month through the stretch. The old code then wrote a new zoom, which starts that
store afresh; the first fix writes none, so the stretched widths stayed, and the months dropped on leaving stood in at them.

A second hole in the first fix, on a phone (`phone.mjs`, `phone-fix1.log`): two fingers held, Quals pressed, and the fingers
**move on**. The zoom was still alive on the hidden page, so each move ran the page's own scroll (D1288) on the page he had
gone to: Quals stood 38 px down, and stayed there after the lift. The first fix's test never moved the fingers after the press.

Both come from one thing: **the first fix lets the unfinished zoom live on after its page is hidden, and only refuses to lay it
out at the end.** Until then the grid is still stretched and the zoom still acts.

## 2. The design

**The rule, with one owner (`ui/pinchzoom.ts`):** a zoom that has not been laid out ends the moment its grid stops being
what is on screen, and it is dropped — he comes back to the grid as it was before that zoom.

**How it is told:** a page kept in the background says so itself. `wirePinch` returns its clean-up as before, now with
`drop()` on it. The Leave War's grid calls it from the one word it already hears when it is hidden
(`state/screen.ts`, `subLwScreen` — the same word that already ends a move, D262). That word is sent for another page
(`lwLeft()`) and for Approvals or Balances taking the grid's place (`setLwOnScreen(false)`), so both roads are one.

**The order, at the moment the grid is hidden:**

1. The page change is committed; the Shell puts the window at the new page's top (as today).
2. The leave's word reaches the grid, **before** the leave's `resize`. `drop()` then, in this order:
   - the zoom is forgotten: the notches' wait, further finger moves and the lift all find nothing;
   - the stretch comes off everything it was on (the grid, the pinned date row's copy, the names' copy, the held month
     buttons, the pinned cells, the month lines and the outline), the wait is cancelled;
   - the grid is told the zoom is over, as at any lift (`onEnd`: the pinned date row and the month lines and outline go back
     to their ordinary care);
   - **the zoom value is not written** — it stays what it was, so the kept month widths stay valid;
   - **nothing is scrolled**: not the grid sideways (a stretch never moves it), not the window (it is the next page's);
   - the page's keeper is told where the page's own scroll stood before the zoom (`onLeft` → `setLwBeforeZoomY`, the first
     fix's, kept): the zoom had moved it as it ran (D1288) and that was noted as "where he was".
3. Only then the desktop's shrink of the drawn months and the leave's `resize` run — on a grid at rest. From here the leave
   is an ordinary leave, which is the point: nothing after it needs to know there was a zoom.
4. On return the page goes back to the noted place once, and everything else is the ordinary return.

**The late-comer:** where the page was changed by something other than a press (the app's own change of page), React runs the
leave's effects a task later, and the notches' wait can run out first. `finish()` then finds its page hidden by itself
(`isDrawn`, the first fix's) and calls the same `drop()`. One function, two callers; a page that is taken down (Quals, the
board, the OIL tab, Balances) drops in the clean-up as it always has.

**Each case asked for:**

| Case | What happens |
|---|---|
| Ctrl+scroll, another tab within 0.2 s | dropped at the leave; that page at its top; the grid back as left |
| Fingers still down, a tab pressed | dropped at the leave, not at the lift; fingers that move on or lift do nothing (the Leave War refuses a new pinch while hidden, `canStart`) |
| Back at once, inside the 0.2 s | still dropped: nothing is laid out late. (The first fix would lay it out or not by a race.) |
| Back late | the same |
| Approvals or Balances in the grid's place | the same road (`setLwOnScreen(false)`) |
| Ordinary zooming | unchanged: `finish()` on a page that is showing does what it did, line for line |

**A month or period button within the 0.2 s — not cured.** Measured on main's build, the first fix and the trial alike
(`month:-120:MAR`): the press is lost — the grid stays on November at the new zoom and NOV stays lit. The jump measures a
stretched grid, and the zoom's lift then brings the old day back under the pointer. This design gives the road (the jump
would end the zoom first, through the same `drop`), but it is not free: `drop()` would have to put the page's own scroll back
itself when its page is still showing (today it only tells the keeper), and someone must choose between dropping that zoom
and laying it out first (laying out needs React's `flushSync`, which a jump made from an effect cannot use). About 15 lines
and two tests. Left out; FIND 1.

**Considered and left out**
- *Laying the zoom out instead of dropping it.* The page is already hidden when the grid learns of it: nothing can be
  measured or scrolled there. It would mean carrying the zoom over to the return — more state than this rare fault earns.
- *A guard so that months are never measured through a stretch.* With the drop ahead of the leave's measure no road to it is
  left that I can find: a zoom that is laid out at a new value starts the kept widths afresh, and a zoom at its limit
  stretches nothing.
- *Skipping the keeper's note by not listening to scrolls during a zoom.* The lift often has no scroll left to send
  (D1288), so the keeper would miss the real place of an ordinary zoom.

**Is it worth it?** Yes. Over the first fix the cure is 8 lines in the grid and a 5-line function in the pinch.

## 3. What of the first fix stays, and what goes

| Part | Stays or goes |
|---|---|
| `isDrawn()` in `pinchzoom.ts` | stays, now the late-comer's check inside `finish()` |
| The block in `finish()` that returned on a hidden page | goes: it becomes a call of `drop()` |
| `onLeft` in `PinchOpts`; `Matrix.tsx` `onLeft: setLwBeforeZoomY` | stay |
| `state/screen.ts` `setLwBeforeZoomY` / `takeLwBeforeZoomY`; the two takes in `LeaveWarPage.tsx` | stay, unchanged |
| The four unit tests | stay, unchanged, pass |
| The three browser tests | stay; one line of the phone test now expects the opposite (below) |
| `ui-contracts.md`'s paragraph and its "NOT YET TRUE" note; the commit marked NOT READY | rewritten (§5) |

**The one line that now expects the opposite (D4503 — say it in the closing report).** The phone browser test, written for the
first fix and never on main, checked after the tab press that the zoom was "still on the other page, the fingers down"
(expected true). It now expects it over at that moment (false), then moves the fingers and expects Quals still at its top.
No ruling of his is behind either line: the old one described how the first fix worked, and that working is the fault.
What the test checks in the end — Quals at its top, the grid back as left — is unchanged. That the pinch was under way
when the tab was pressed is still checked, one line earlier.

## 4. The exact changes (the trial, as it passed)

`raptor-port/src/ui/pinchzoom.ts`

```diff
+/** What `wirePinch` returns: the clean-up, and on it `drop` — for a page kept in the background, which calls it the moment
+ *  it is hidden ([PINCH-PAGE-LEFT]). */
+export type PinchOff = (() => void) & { drop: () => void }
+
 /** Wire a pinch on `opts.surface`. Returns the clean-up. */
-export function wirePinch(opts: PinchOpts): () => void {
+export function wirePinch(opts: PinchOpts): PinchOff {
@@
-  const finish = () => {
+  /* A ZOOM NOT YET LAID OUT IS DROPPED, in one place ([PINCH-PAGE-LEFT], 26 Dec 26 — …): the stretch comes off and that is
+     all — no zoom written, nothing scrolled, and the page told where its own scroll stood before it (`onLeft`). … */
+  const drop = () => {
     const l = live; live = null
     if (!l) return
     unstretch(l)
+    if (l.edge) opts.onLeft?.(l.edge.y0)
+  }
+  const finish = () => {
+    if (!live) return
     const t = opts.target()
+    /* left in the middle of it, and nobody has said so yet: … */
+    if (t && !isDrawn(t)) { drop(); return }
+    const l = live; live = null
+    unstretch(l)
     if (!t) return
-    /* THE PAGE WAS LEFT IN THE MIDDLE OF IT … */
-    if (!isDrawn(t)) { if (l.edge) opts.onLeft?.(l.edge.y0); return }
     const z1 = clamp(l.z0 * l.k, l.lo, max)
@@
-  return () => {
+  const off = () => {
     opts.wheel?.removeEventListener('wheel', onWheel)
-    if (live) { unstretch(live); live = null }
+    if (live) { unstretch(live); live = null }   // (taken down: nobody is left to tell where its page stood — no `onLeft`)
@@
     s.removeEventListener('gesturechange', gesture as any)
   }
+  return Object.assign(off, { drop })
 }
```

`raptor-port/src/leavewar/ui/Matrix.tsx` (the pinch's effect)

```diff
-    return wirePinch({
+    const pinch = wirePinch({
@@
     })
+    /* THE GRID HIDDEN IN THE MIDDLE OF A ZOOM ([PINCH-PAGE-LEFT], 26 Dec 26 — …): the zoom is dropped there and then, as a
+       move is (above, D262). This word comes before the leave's own `resize` (LeaveWarPage.tsx), which measures every month … */
+    const unsub = subLwScreen(() => { if (!isLwOnScreen()) pinch.drop() })
+    return () => { unsub(); pinch() }
   }, [])
```

The comments are whole in the patch. The other four callers of `wirePinch` (`QualsPage`, `SchedBoard`, `OilTracker`,
`BalancesPage`) return what it gives as their clean-up and need no change. `LeaveWarPage.tsx` and `state/screen.ts` are not
touched.

Two things the builder must keep as they are in the patch:
- the clean-up does **not** call `onLeft` (a grid taken down mid-zoom would leave a note for a page that no longer has that
  place); a unit test pins it;
- in `finish()` a missing target still only takes the stretch off, as on main; only a target that is there but hidden drops.

## 5. Tests to add (all in the tests patch, all run)

Unit, `src/ui/pinchzoom.test.ts`, three new, in the describe "its page is left before it is laid out":
1. two fingers, the page hidden with them still down: the stretch is off at once, `onLeft` gets where the page stood (300),
   further moves stretch and scroll nothing, the lift lays nothing out;
2. a Ctrl+scroll, the page hidden before its wait runs out: the same, and the wait finds nothing; a second `drop()` does nothing;
3. a page taken down in the middle of a zoom leaves no word of where it stood.

Browser, `e2e/pinchzoom.spec.ts`, describe "the Leave War left in the middle of a zoom":
4. the phone test changed as said in §3 (the fingers move on after the press);
5. new — left by a tab: no `resize` reaches the grid while it is stretched, and what stands in for January–September is as
   wide as those months were (within 1 px). This is the cause itself, pinned;
6. new — back on the Leave War in the very next task, before the 0.2 s are up: dropped all the same;
7. new — the Balances page, a pinch out.

Run on the first fix's source, tests 1, 2, 4, 5 and 6 fail and the November test still fails; with the cure all pass (§6).

`docs/ui-contracts.md`, the paragraph of the first fix, to read (a rule line: Opus writes it, a fresh Opus checks it):

> - **Left in the middle of a zoom, the zoom is dropped** ([PINCH-PAGE-LEFT], 26 Dec 26). A Ctrl+scroll is laid out a moment
>   after its last notch and a pinch at its lift. If the grid is hidden before then — another page, or Approvals or Balances
>   in its place — the zoom ends there and then: `Matrix.tsx` hears it from `state/screen.ts` (`subLwScreen`, the word that
>   also ends a move) and calls `drop()` on its pinch (`ui/pinchzoom.ts`). The stretch comes off, no zoom is written, nothing
>   is scrolled, and fingers still down find no zoom. The drop comes before the leave's own `resize` (`LeaveWarPage.tsx`),
>   so no month is measured through a stretch (measured: left stretched, January to September stood in 1.27 times too wide
>   and the grid came back at August for November). `finish()` drops the same way where its wait or the lift reaches a
>   hidden page first; it asks whether the page is hidden (`isDrawn`), never the grid's size: a dozing grid keeps the boxes
>   it last had. He comes back to the zoom, the days and the place on the page he had before it. The page's place needs its
>   own note, as the zoom scrolls the page while it runs (D1288): `onLeft` → `state/screen.ts setLwBeforeZoomY`, taken once by
>   the return. Quals, the Scheduler Board, the OIL tab and Balances are taken down when left, which ends their zoom.
>   Pins: `src/ui/pinchzoom.test.ts`, `e2e/pinchzoom.spec.ts` "the Leave War left in the middle of a zoom".

## 6. What was run, and what it gave

All on this PC, the trial applied to `727d6f35cd`. "Same" means: the zoom, the page's place, the day in the middle and its
pixel, the pinned date row, the month lines and the outline all as before, nothing stretched, no `resize` while stretched,
and the picture of the screen pixel for pixel the one an ordinary leave and return gives at that size.

| Check | Result |
|---|---|
| `npm run build` (the type check) | passed |
| `npx vitest run src/ui/pinchzoom.test.ts` | 36 of 36 (the first fix's four unchanged, three new) |
| The same file on the first fix's source | tests 1 and 2 fail ("drop is not a function"), 3 passes |
| Browser, "the Leave War left in the middle of a zoom" | 6 of 6 (the first fix's three, one line changed, and three new) |
| The same six on the first fix's source | 4 fail (November: back at 28 Aug for 11 Nov; a `resize` on a stretched grid; the phone; back at once), 2 pass (Approvals, Balances) |
| Browser, the whole of `e2e/pinchzoom.spec.ts` | 22 of 22 |
| Browser, `e2e/monthline-leavewar.spec.ts`, phone and desktop | 15 passed, 7 skipped by the file's own rules |
| Browser, `e2e/leavewar.spec.ts`, the tests named zoom, pinch or Ctrl, phone and desktop | 26 passed, 14 skipped by the file's own rules |
| `npm run lint:changed`, `npm run rulecheck` | no new finding; OK |
| Probe `cause.mjs`, the trial, 1440 × 900 | the leave's `resize` finds the grid at rest; stands in at 6,827.3; back on 9 Nov at the same pixel |
| Probe `desk.mjs`, November, 420 down, **1100 × 800** and **1536 × 864**: three tabs, Approvals in and out, Balances in and out, back at once in and out, a real wheel and a real press twice | 11 of 11 same at each width, 0 pixels differ |
| The same at 1440 × 900 for a tab, and for the app's own change of page (not a press) in and out | same |
| Probe `phone.mjs`, 402 × 874, November, 420 down, fingers held then moved on then lifted: Quals pinch out, Quals pinch in, Approvals, Balances | 4 of 4: over at the leave, the other page at its top throughout, the grid back with 0 pixels differing |
| Ordinary zooming, one notch in and one out, the trial against the first fix's build, 1440 × 900 | the same readings, 0 pixels differ |

Left unrun: the full unit suite and the full browser suite (GitHub's, on the pull request).

## 7. What could break

- **The grid is told "the zoom is over" inside the leave's own effects**, not from a timer as before. What `onEnd` runs
  there (re-pin the date row, owe the month lines a placing) is what an ordinary leave's `resize` already runs on a hidden
  page; no error was logged in any run. If a later change makes `onEnd` write React state that must not be set during an
  effect, this is where it would show.
- **A new page kept in the background** (not taken down when left) that uses `wirePinch` must do what the grid does: call
  `drop()` when hidden and refuse a start while hidden (`canStart`). If it forgets, `finish()` still drops at the end, which
  is the first fix's behaviour: the page gone to is safe at a wheel zoom, but its own measures and fingers that move on are not.
- **The note of the page's place** lives until the next return to the grid. It did not outlive a sign-in when tried
  (`signout.mjs`: a zoom left, Logout, sign in, the Leave War opens at its top).
- **The OIL tab or the "Open for bidding" page opened over the grid inside the 0.2 s**: the grid is still drawn behind it,
  so its zoom is laid out there as on main. Not walked.

## 8. Not checked

- A real iPhone, and Safari's engine: the test browser is Chromium, its fingers made over CDP.
- A true third finger on a tab: the test browser makes no press for one, so the tab was pressed by the page's own click.
- A trackpad's pinch on a real laptop (it reaches the app as the same Ctrl+scroll).
- His PC's display at 125%, started so: the probes ran at 100%.
- Which of the two callers dropped in the "app's own change of page" run (both end the same; the unit tests hold each).
- The Tracker's own pinch, which is separate code and dozes too.
- The scenario designers' lists and the walk: not seen, by design.

## 9. Seen on the way

- At 1440 × 900 an ordinary leave and return, with no zoom at all, redraws the pinned date row a fraction of a pixel off:
  3,429 pixels of its lettering differ from before, nothing reads wrong (`trial1-1440x900/plain-crop.png`). At 1100 and
  1536 wide it was pixel for pixel. Not this job's; FIND 3.
