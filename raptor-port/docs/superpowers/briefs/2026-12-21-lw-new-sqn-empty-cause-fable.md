<!-- Chat 488: a fresh Fable (high) on the cause of O-F1 ([LW-NEW-SQN-EMPTY]), 21 Dec 26, as handed back; its probes in D:/raptor-work/488/w/fable/ -->

## O-F1 ([LW-NEW-SQN-EMPTY]) — cause found and proved; nothing is saved wrong; work order below

**In one line:** leaving the Leave War for another page on a desktop throws the grid's sideways place back (15 Jul → 9 Feb in the walk) for every squadron. A new squadron reads "empty" only because all its people were posted in today, so none has a row in February.

---

### 1. Root cause

**The state that goes wrong** is the grid's sideways scroll position (the browser's, on `.mx-wrap`). No store state is wrong.

**Where it is lost** — `src/leavewar/ui/Matrix.tsx`, in the redraw made when the page is left:
1. The on-screen listener's on → off branch shrinks the drawn months to three around the month in view (`setColWin(small)`). A left placeholder cell mounts in every row at the width last written (`phWRef`), which is `0px` when the whole year was drawn. The right one is `0px` too.
2. Something reads a box before the grid's own layout effect sizes them (`applyPlaceholders`, inside `remeasure`):
   - **Manning rows open:** `FlyRows`' layout effect (`onWiden` → `onArchiveChange`) runs first, being a child's. It calls `remeasureRef.current()`, which is a no-op at that moment, then `repinRef.current()`, which calls `getBoundingClientRect`.
   - **Manning rows folded:** the grid's own earlier effect `useLayoutEffect(() => { if (hbar) syncHbar() }, [hbar])` reads `scrollWidth`. The leave's resize kick has just switched the bottom scroll bar on, because the dozing page still measures as if on screen.
3. That read lays the table out three months wide. The browser clamps `scrollLeft` (4780 → 953) for good. The placeholders are sized a moment later, and the months under 953 are February's.

**Why a seeded squadron "escapes"** — it does not. 149 loses the same place (15 Jul → 9 Feb). Its ten seeded people have no post-in date, so their rows ride every month and only the lost place shows. A man posted in on 15 Jul has no row before July (`ui/rowinwindow.ts`, the late-joiner rule of 19 Aug 26, as designed). In 150 that is everyone.

**Proof in the browser** (all in `D:/raptor-work/488/w/fable/`):

| Probe | What it shows |
|---|---|
| `p1.txt` | 149: 4780 → 953 on leaving, with no script writing the scroll. 150 pressed back to JUL: both rows return, no reload. |
| `p2.txt` | Manning open: the first read after the shrink is `getBoundingClientRect` from the Required rows' effect; both placeholders `0px`, 92 dates drawn, page dozing. |
| `p2f.txt`, `p6.txt` | Manning folded: the place is still lost; the first read is `scrollWidth` from the `[hbar]` effect. |
| `p3.txt` | Kite added to 149 today: 11 rows on the first visit, 10 on the second, his gone, back when JUL is pressed. |

**The failing test:** `D:/raptor-work/chats/Raptor/priceless-poitras-8b48ff/raptor-port/src/leavewar/msq-new-sqn-second-visit.test.tsx` (new, uncommitted). On the branch it is **3 failed, 2 passed**, as intended:
- **Red, Manning open:** leaving reads a box while the left placeholder is `0px`.
- **Red, Manning folded:** the same, with the bottom scroll bar switched on by the leave.
- **Red, on return:** as the year fills in again, each month drawn on the left is read at the last window's width first (`5430px then 4530px`, and so on).
- **Green, twice:** the late-joiner rule, which must stay as it is.

jsdom cannot clamp a scroll, so the test pins the order of events ("no box is read between a placeholder's mounting and its sizing"). The place itself needs a browser test (section 6).

### 2. Saved wrong, or only drawn wrong?

**Only drawn.** The grid stands on other months than he left; nothing in the store or storage changes.

- **Edit while empty:** an event added on 150's empty grid was saved on the date under the pointer (9 Feb), in 150's war only. It survived a reload, and 149 and 142 were untouched on that date (`p3.txt`, part B/D). After the reload 150's man was back on his row.
- **A Required figure, and a bid by another door:** not run. Neither reads the scroll, so I expect the same, but that is argued.
- **Human risk:** he may act on February believing it is July. The dates and the lit month button do say February.
- **A squadron from an earlier session, reloaded:** the same. 149 is exactly that, and the cause is in neither the session nor the squadron. Not run for 150 itself after a reload followed by leave and return.
- **First person added after the first visit:** worse. If the grid was thrown back earlier, the squadron's first look is already empty (`p1.txt` "150 first": 0 rows; `p3.txt` B).
- **Approvals, Balances, OIL:** not affected (`p3.txt` C, pictures in `p3/`). Balances lists the man, since it reads the whole period. The OIL tracker lists him. Approvals has no rows by month.
- **Phone:** not affected. A phone does not shrink on leave: JUL before and after, 49 rows (`p4.txt`).
- **Derived, not run:** left from December, the shrink keeps one month and the grid would come back on January.

### 3. Since when; is it on main?

I ran the new test against exported copies of three versions (no build):

| Version | Manning open | On return (fill) | Manning folded |
|---|---|---|---|
| `origin/main` | passes | passes | **fails** |
| `2a167fdd2c~1` | passes | not run | **fails** |
| `2a167fdd2c` | **fails** | not run | **fails** |
| this branch | **fails** | **fails** | **fails** |

- **Manning open (the walk's case):** introduced by `2a167fdd2c`, 13 Dec 26, fix round 11 of the Undo landing. It blanks the re-measure during a redraw (`remeasureRef.current = () => {}` in the layout effect's cleanup) to cure a crash at a period change. Before it, the Required rows' call ran `applyPlaceholders` first. **Not on main**, and not this job's own change.
- **Manning folded:** older, and **on main** by the jsdom test. Its browser proof is on this branch only (`p6`, `p2f`); I could not run main in a browser. It also needs the page he goes to to push the dozing grid across the screen's foot.
- **Why the gate missed it:** the browser test at `e2e/leavewar.spec.ts:7662` checks the kept place at `scrollLeft = 600`, too near the left end for the three-month table to clamp.

### 4. Siblings

Same root: a box read before the placeholders are sized, in any redraw that changes the drawn months.

- **Proved harmful:** leaving for another page on a desktop, Manning open or folded.
- **Proved present, harmless here:** every fill step on return reads the placeholder too wide for a moment, which clamps nothing.
- **Not reproduced:** a month pruned behind the view at the year's end on a phone with the Manning rows open would leave the table too narrow. In `p4.txt` no prune happened within 4 s at December.
- **Not tested:** a far jump, the "view comes first" replace, a period change. Each is followed by its own landing jump, which measures from where the grid stands.
- **Proved not hit:** the war's own tabs (Balances, Approvals, the OIL tracker) and a pick of another squadron (`p5.txt`). On those tabs the grid is `display:none`, so nothing is laid out.
- **Different root, same look:** by design, pressing JAN in a new squadron shows an empty grid with no word why. Whether an empty month should say so is the owner's product question, with a mock-up first. Not part of this fix.

### 5. Guard rail or patch?

- **The true rail** is to give each placeholder cell its width from the render itself, so a cell can never be in the DOM unsized. Cost: five files on the measured speed path (`Matrix`, `MatrixRows`, `CountRows`, `EventRows`, `FlyRows`), two writers of one style, and the speed gates re-measured. Not worth it for this fix.
- **Recommended:** a rail inside the one file. One function, "size the placeholders for the months drawn now", is called at the two moments a box can first be read: a child's re-measure call and the grid's first layout effect. Each line is forced by a red test, and the change is four lines.
- **Rejected:** sizing only when a cell mounts (the fill test stays red); remembering the day and jumping back on return (hides the cause, adds a scroll write); undoing round 11's line (brings its crash back and leaves the folded case).

### 6. Work order for the builder

**File:** `src/leavewar/ui/Matrix.tsx` only. It touches none of the files `claude/msq-guard-496` is changing, and that branch has no change of its own in `Matrix.tsx` or `e2e/leavewar.spec.ts`.

**The change, in words:**
1. Add a ref near the top of `Matrix`, before its first `useLayoutEffect` (today the `selRef` one). It holds this render's "size the placeholders" function.
2. Write it during render, straight after `applyPlaceholders` is defined: `sizePhRef.current = applyPlaceholders`. Use the same practice and lint-disable comment as `measureBidBoxRef.current = measureBidBox`.
3. In `onArchiveChange`, call it before `remeasureRef.current()`.
4. Make it the grid's first layout effect, with no deps: `useLayoutEffect(() => { sizePhRef.current() })`. It is arithmetic over at most twelve months and writes nothing unless a width changed.

The exact diff I tried is `D:/raptor-work/488/w/fable/proposed-change.diff`:
```
+  const sizePhRef = useRef<() => void>(() => {})
+  useLayoutEffect(() => { sizePhRef.current() })      // before the selRef effect
+    sizePhRef.current()                                // in onArchiveChange, before remeasureRef.current()
+  sizePhRef.current = applyPlaceholders                // after applyPlaceholders
```

**What I ran on a copy with this change** (outside the project, one file at a time):
- The new test: 5 of 5 pass.
- Line 3 alone leaves the folded test red. Line 4 alone leaves the open and fill tests red. So both are needed.
- `matrix`, `monthstrip`, `rowwindow`, `pinframe`, `frozencols` and `leavewarpage` tests pass.
- `src/ui/msq-guard-discard-warswitch.test.tsx` (round 11's own tests): 134 of 134 on the second run. The first run had one 20 s timeout ("Undo of the selected period leaves the survivor writable") in a 599 s run on the shared PC. That test passes alone in 6.7 s with the change and 5.9 s without.

**Tests, red first:**
1. `src/leavewar/msq-new-sqn-second-visit.test.tsx` — already written, 3 red. Keep its two green late-joiner tests.
2. New desktop tests in `e2e/leavewar.spec.ts`, beside the one at 7662. Use the `lw-desktop` project and skip on `lw-phone`.
   - Press `month-JUL`, note the first date at the frozen edge and the lit month, go to Inputs, come back: the same date (±2px) and JUL lit.
   - The same from `month-DEC`.
   - Each with the Manning rows open and folded (`counts-toggle`).
   - See each red before the fix. The folded case depends on the next page's height; if it will not go red at the test's window size, say so rather than drop it.
3. The walk's symptom, as a browser test or the re-walk of `D:/raptor-work/488/w/host/h-150.mjs`: squadron 150's two rows are still there on the second visit.

**Must not change:**
- `ui/rowinwindow.ts` and the late-joiner rule.
- Round 11's `remeasureRef.current = () => {}` cleanup. Its "D2158 — View can return directly from a new two-month period to the current year" must stay green.
- The shrink on leave and `HIDDEN_MONTHS`.
- Where the widths live: inline on the cells. No CSS variable, no state, no style prop. Read `docs/performance.md` §C and §E first.
- `phHook`.
- No new `scrollLeft` write anywhere.

**Records in the same change:** add the new test to `docs/file-map.md`, and add a sentence to `docs/ui-contracts.md` §The Leave War grid draws a window of months.

---

### What I did not check
- Main in a real browser (no main build is served, and I did not sign in to the public site). Main's folded-rows fault rests on the jsdom test and on identical code.
- The browser tests of section 6 and the fix in a built app. Nothing was built.
- The full unit suite and the speed gates with the change; only the files named above.
- The phone prune at the year's end beyond one try, a far jump during the fill, and a period change.
- A Required figure typed, or a bid by another door, while the grid is empty.
- How far back the folded-rows variant goes on main.
- `people-accounts.md` was not opened; the fault is not in accounts or squadrons. Of `leave-war.md` I used the grid-speed lines and "from the Grid, the Grid where he was" ([LW-RETURN-KEEPS-SEARCH], D3610, D3318). I opened no full rows, and did not open `docs/performance.md`.

### State left behind
- **In the project:** only the new test file, uncommitted. It is red by design, so a full unit run fails until the fix lands. Nothing committed, no stash. The walk library added `log-fable-*.txt` under the already-untracked `raptor-port/scripts/.tmp/l441-host/`.
- **In `D:/raptor-work/488/w/fable/`:** the probes `p1`–`p6` and `p2f` (`.mjs`, `.txt`, pictures), `run.sh`, the test outputs `t-*.txt`, `proposed-change.diff`, and four exported source copies `exp-*`. Their links to the project's installed packages are removed (package count 96 before and after), so the copies are safe to delete.
- The served build on 4600 was only driven, never started, stopped or built.
