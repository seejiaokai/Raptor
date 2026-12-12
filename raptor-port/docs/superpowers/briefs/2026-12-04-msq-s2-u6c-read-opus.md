Model: Claude Opus 5.5 (claude-opus-5-5) — fresh, blind Opus reader. Worked only in D:/cx/u6c-opus (commit 7a3b3e736 export). No handoff block was pasted into me; I saw no walk report and no other reader's report.

# Findings (each written as a failing test first; stated as confirmed)

## F1 — MEDIUM — D3169's press from another Admin page lands on the open row, not at the pressed group

**Test:** `src/ui/zz-opus-proof-1.test.tsx` — "Users opens at the pressed group: the LAST scroll asked is to its heading, never to the open row". Run alone from D:/cx/u6c-opus/raptor-port: **FAILS** —
`AssertionError: the last scroll is the jump's heading: expected 'row:rav9' to be 'accOtherHead'` (the jump's scroll to "From other squadrons" IS asked — `runs` contains `accOtherHead` — and is then followed by a scroll to Raven's open row).

**Setup → action:** Kestrel on 149 opens Raven's row (under Outgoing), types "rav" in the search (Raven still shown), presses Admin → Squadrons, then presses the "From other squadrons" jump in the left column.
**Expected (D3169):** "a press opens Users at that group with the search cleared" — Users shown at "From other squadrons", that jump lit.
**Observed:** the search is cleared and the jump's run asks its scroll to the heading, then on the next frame the page is scrolled to the open row.

**Cause:** the new `clearFind` (UsersJumps.tsx `press`, `if (!p.onUsers) { p.clearFind?.(); … }` → UsersPanel.tsx `putFind('')`) clears the search in the same batch as `openUsers`. The older D3098 effect in UsersPanel.tsx (the `qBefore` effect, "A SEARCH CLEARED WHILE A ROW IS OPEN BRINGS THAT ROW INTO VIEW", ~line 2496–2508) sees `was` non-empty, `q` empty, `editing` set, and on the next animation frame calls `scrollIntoView({ block: 'nearest' })` on the open row. That runs after the jump's `el.scrollIntoView({ block: 'start', behavior: 'smooth' | 'auto' })` (UsersJumps' ask effect). In a real browser the instant 'nearest' scroll also cancels the smooth run in flight; the jump stays held/lit ("From other squadrons") while the screen shows the open row elsewhere — the lit jump no longer matches what is in view. The D3098 effect was written for the search box emptied on Users itself; the new clearing road was never kept out of it (a missing call-site guard).

**Fix (step by step):**
1. In UsersPanel.tsx add `const findByJump = useRef(false)`.
2. Pass `clearFind={() => { findByJump.current = true; putFind('') }}` to the desktop `UsersJumps` (the only one that can press from another page).
3. In the `qBefore` effect, after `qBefore.current = q`: `const byJump = findByJump.current; findByJump.current = false; if (!was || q || !editing || byJump) return`.
   (Alternative of equal effect: run the D3098 scroll only when Users was on his screen at the draw before the clear — keep a ref of the previous `shown` and return when it was false.)
4. Keep the proof test; it passes once the row's scroll is no longer asked after the jump's.

**Rulings clash for the host to name:** D3098 (2 Dec 26, "a cleared search scrolls to an open row") and D3169 (3 Dec 26, "a press opens Users at that group with any search cleared") meet on this road; the later ruling (D3169) wins, so the D3098 scroll belongs to the search box emptied on Users itself only.

No other finding reached a failing test. (One run note: jsdom prints "Not implemented: Window's scrollBy()" from the new slide when a row is pressed open in the proof; harmless, the test stubs nothing there.)

# Open readings — my judgement

- **Postings already stored with none left reading as before (D56), the bell's "off the manpower" line kept** — SUPPORTED. D3164's own row says stored ones are practice data cleared before the database step; I found no door that makes a new one (below).
- **The fold's tag carrying the outcome ("posting out 4 Jan · Overseas Sqn", "· SANS", "· auto delete")** — HIS TO DECIDE, leaning contradicted. D3166's own example gives Harrier's tag as "posting out 16 Jul" with no outcome word, and D2625 kept another squadron's men's posting tag off rows on another squadron's page; "laid out as its own page is" supports the heading and place, not clearly the outcome. With the outcome, any squadron's admin reads that a 149 man is to be auto-deleted or made SANS. If he says no outcome: in ShortSub, when `inFold`, word the out tag as `posting out <date>` only (date from `postingAheadOf`), keeping the in tag as is.
- **A man past his date who stays (postedOutStays) counted in "People · n" while the heading leaves him out** — SUPPORTED as D56 only: `postedOutStays` is true only for a posting with no outcome (or none recorded), which no door can now make; a last-admin hold keeps his outcome, so he is in People AND in the heading (they agree). For new data People · n + Outgoing · n always equals the heading.
- **The picked squadron opening at its top** — SUPPORTED (D3222 names it the builder's call); guarded to Users on screen and no landing.
- **A jump pressed from another page letting go of a Filter tick** — SUPPORTED as search only: with no search typed no group is ever greyed by a tick (`shows` ignores ticks unless searching), so clearing the search alone makes every jump live, as D3169 asks.
- **An armed Delete left only by its card (not its lit chip)** — SUPPORTED: the armed Delete IS the lit chip, and D3164 says tapping the lit one does not switch it off; the card's Cancel and Escape remain, and another chip un-arms and saves that chip (tested in po.test.tsx).
- **What a ruled word covers that no reading names:** D3164's "every Post out sheet always has one lit" — an existing posting stored with none opens with no chip lit (PostOutSheet `outcome ?? 'none'`); D56 practice data, so not a finding, but it is the one sheet where the words are not literally kept.

# Looked at and found sound (explicit negatives)

- Every posting door reaches `postOutProblem` before a write: one-day sheet, drag window, existing posting's sheet (chips and date box) all go through Matrix `postOutOr` → `postOutProblem` → `postOut` → `postOutProblem` again; `false` maps to 'none' and is refused in both. No other caller of `postOut`/`setPostOut` writes a posting with none (`setPostOut(id, null)` clears only; `stintClosed`/Archive write Overseas Sqn; Restore clears the outcome with `to` null). Each caller shows the sentence (`err`, `postErr`, `sel-note`); `refusedAt` asks with 'delete' only, so the new 'none' branch never masks its meaning.
- No chip state carries from one man to the next: BidPicker is keyed by person and day, SelectSheet by its block, PostOutSheet is modal (the grid behind cannot be tapped) and holds no outcome of its own.
- Ground crew: the chips' `noSans` (war `pers`) and the writer's `isGroundCrew` agree (the projection sets `pers` for every GND seat); the new refusal sentence names only Overseas Sqn or Delete for him.
- The 70 turned tests (read in the patch): each 'none' through the door became either a store write of practice data (the case is about reading a stored one) or another outcome whose date is still to come (the case is about something else); the cases whose subject WAS the no-choice posting now assert the refusal and that nothing changed (posting, SANS tick, bell lines). I found none that dropped an assertion about something still in force. postout-outcomes and po-need-outcome run green here (34 tests).
- The fold's parts: rows never twice inside a fold; while searching only parts with a match, counts whole; a tick emptying a part keeps its heading and "Nobody matches."; "People · 0" draws nothing under it; part keys `u…>outgoing` cannot clash with a squadron id or U5's keys; Escape's row lookup finds a row in any part (each part list carries `data-unit`); the bell's landing opens the fold and the part he stands in (`landFold` → `partOf`); a part holding the open row is held open and folding it closes the row first.
- The jumps: a jump not on the page is not drawn and not pressable; `openUsers` cannot fail, so `clearFind` never clears a search for a Users that does not open; clearing the search keeps an open row open (checked in proof 1's premise) and no unsaved row is dropped; a squadron pick drops the hold and the run, a landing that comes with a pick keeps its own.
- The slide: fires once, only for a row a press opened (`toggle` sets it after `openWork` succeeded), only while Users is on screen, never on a landing, nothing when the name is in sight; archived rows carry the same classes so they slide too.
- The pick's scroll to the top: only while Users is shown, not with a landing, not on another Admin page.

# Could not check

- Real-browser timing of the slide against the browser's own scroll anchoring (jsdom has no layout); the walk's pictures would show it.
- Escape from a row whose part stood open only because it held the row (he had folded that part, then the man moved into it by another admin's posting while his row was open): the keys would go to the squadron's own heading ("149 · 9 people"), not the nearer "▸ Outgoing · 1" heading (`escBackAt` → `under(unit)` knows nothing of parts). I could not build that road in a test without changing the signed-in admin mid-row (which closes the row), so it is not reported as a finding; low stakes either way.

# Tidiness note (D489) — filed for his ruling, not fixed

1. **A new responsibility in an already busy file:** yes — UsersPanel.tsx (already under a giant-component waiver) takes the whole of the fold's parts (`SquadronParts`, `partOf`, `partKey`, `heldPart`, `partOpen`, `pressPart`), the search-clearing road (`putFind`), the pick's scroll and the slide's trigger. The parts would sit naturally in their own small file beside `FoldGroup`.
2. **A feature-only branch in a shared flow:** `landFold` gains a fold-parts branch, and `FoldGroup` gains a `unit` prop used only by the fold's parts — both small and named.
3. **A helper that already exists:** `pressPart` is `pressFold` with the held key swapped (same closing and the same `setFolds` write) — one function taking `(at, open, held)` would serve both; `SquadronParts`' People block re-states `FoldGroup`'s "Nobody matches." rule for a heading that does not fold.
