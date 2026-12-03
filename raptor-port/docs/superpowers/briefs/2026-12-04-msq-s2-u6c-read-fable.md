Model: Fable 5.2 (claude-fable-5-2) — a fresh, blind reader. I saw no other reader's report, no walk, no handoff block.
Copy read: D:/cx/u6c-fable (commit 7a3b3e736), diff READ-U6C.patch. No file of the repo changed; proofs are new files `src/ui/zz-fable-proof-*.test.tsx` in that copy only.

# Findings (each written the moment it was confirmed)

## F1 — MEDIUM — A jump pressed on another Admin page, with a search typed AND a row open, asks two scrolls: the jump's, then (a frame later) one to the open row. Users does not stay "at that group" (D3169 against D3098)

**Scenario.** Kestrel on 149's Admin → Users types "rav", opens Raven's row (under Outgoing), goes to Squadrons, presses the jump "Incoming".
**Expected (D3169):** Users opens at Incoming, the search cleared.
**Observed:** the press clears the search (`clearFind` → `putFind('')`); the jump's run scrolls to the Incoming heading; then the page's own "a search cleared while a row is open brings that row into view" (D3098) fires on the next animation frame and asks `scrollIntoView({block:'nearest'})` of Raven's open row. In a browser the later call wins and cuts the jump's smooth scroll short: wherever the open row is not on the screen that shows Incoming, the page ends at the open row, not at the group pressed (and that scroll, not being the run's own, can end the jump's hold, so the lit jump goes by place). Before this change the two could never meet: a search could only be cleared from Users' own box.

**Failing test:** `D:/cx/u6c-fable/raptor-port/src/ui/zz-fable-proof-1.test.tsx` — "Users opens at Incoming and STAYS there: the only scroll asked is the jump's own". Output (kept whole in `D:/cx/u6c-fable/proof1.out`):

```
AssertionError: one scroll: to Incoming — never a second, to the open row, over the jump's run:
expected [ 'accInHead', 'row:rav9' ] to deeply equal [ 'accInHead' ]
 Test Files  1 failed (1)   Tests  1 failed (1)
```

(jsdom draws no layout: the test proves the second scroll is ASKED, after the jump's; that it moves the page in a browser is my reading of `scrollIntoView` — 'nearest' moves nothing only where the open row is already wholly in sight at the group. Worth one look in the running app.)

**Cause.** `src/ui/UsersPanel.tsx` — the effect under "A SEARCH CLEARED WHILE A ROW IS OPEN BRINGS THAT ROW INTO VIEW" (`qBefore`, about line 2499–2509): it runs on any change of `q` from something to nothing with a row open, and knows nothing of who cleared it. New caller since this change: `clearFind={() => putFind('')}` (about line 2706) from `UsersJumps.press` (`src/ui/UsersJumps.tsx` about line 403).

**Fix, step by step** (if the jump is to win — D3169's "opens Users at that group"; the other way round is his to choose, the two rulings meet here for the first time):
1. In `UsersPanel`, add `const jumpCleared = useRef(false)`.
2. Hand the jumps `clearFind={() => { jumpCleared.current = true; putFind('') }}`.
3. In the `qBefore` effect, after reading `was`: `const byJump = jumpCleared.current; jumpCleared.current = false; if (byJump) return` — placed before the `!was || q || !editing` test so the mark is always spent on the draw after the press (a press with no search typed changes no `q`; spend the mark there too, e.g. by clearing it in an effect with no deps or setting it only when `find` is non-empty).
4. Keep proof 1 as the test; add its mirror — the box emptied by hand with a row open still asks the row's scroll (D3098 unchanged).

## F2 — LOW — "Outgoing" / "Incoming" inside another squadron's fold, folded over an open row the search (or a tick) hides: the row is not closed and the fold he made is undone

**Scenario.** Kestrel posts Raven and Osprey out of 149. Hunter (142) opens 149's fold, opens Raven's row under "Outgoing · 2", types "osprey" (Raven hidden, his row held), presses "▾ Outgoing" to fold it, clears the search.
**Expected** — the page's one rule for a heading folded over the open row (D2654 E9h; `pressFold`: "the row closes whether or not the search shows it … the group he folded over it is not drawn open again the moment he clears the search"; the new code's own comment: "a press folding it over that row closes the row first, as pressFold does"): Raven's row closed, Outgoing still folded.
**Observed:** Raven's row still open, Outgoing drawn open again. The same press on "149 · n people" itself closes the row (the pin in the same file passes). With a Filter tick in place of the search the same: his tap `false` is written, then overridden the moment the tick comes off.

**Failing test:** `D:/cx/u6c-fable/raptor-port/src/ui/zz-fable-proof-2.test.tsx` — "the part's heading the same: the row closes, and the part stays folded once the search is cleared" (output kept in `D:/cx/u6c-fable/proof2.out`):

```
AssertionError: the row closed, his fold kept: expected [ 'rav9', 'true' ] to deeply equal [ null, 'false' ]
 Tests  1 failed | 1 passed (2)      (the pass is the pin: the squadron's own heading closes the row)
```

**Cause.** `src/ui/UsersPanel.tsx`, `heldPart` (about line 2474): `partOf(view, heldPlace, editing)` reads the part from `view` — the rows the search and ticks KEEP (`x[k].rows.includes(pid)`), while `heldPlace` beside it is deliberately read from the list with no search and no tick. A hidden open row therefore has no held part; `pressPart`'s `over` is false.

**Fix, step by step.**
1. Read the part from the whole list: `const heldPart = heldPlace && editing ? (partOf(rowPlace !== null ? view : usersView(unit, today, '', NO_FILTER), heldPlace, editing)[0] ?? null) : null` — or, simpler, make `partOf` not depend on the kept rows at all (a part is a fact of the man: `postingAheadOf(pid)?.dir` 'out' → Outgoing's key, 'in' → Incoming's, for a man of that fold's squadron), which `landFold` can share.
2. Nothing else: `partOpen` then holds the part open on whatever the search leaves in it, as the fold is held; `pressPart`'s `over` closes the row and writes his tap `false`, as `pressFold` does.
3. Keep proof 2's two cases (the pin and the part) as the tests; add the Filter-tick twin.

## Noted, not claimed as findings (no failing test of the app's code)

- **N1 — test cover lost when the 70 cases were turned (not a weakened assertion, a claim no longer made).** Five cases that proved "a posting that RAN, then given another choice, takes back what it made" used `none` as the other choice and are now refusal tests: `postout-outcomes.test.ts` PO9 ("takes the SANS tick back"), `postout-takeback.test.ts` ("another outcome on the same date: an unread line simply goes", "the admin who changed it … comes to him unread"), `sans-unfiled.test.ts` ("read, then … another outcome after it ran: one plain line"), and `sans-words-156` E now changes to an Overseas Sqn whose date is still to come. Nothing in the diff proves a ran SANS posting changed to Overseas Sqn or Delete ON its date. I ran it: `D:/cx/u6c-fable/raptor-port/src/leavewar/zz-fable-proof-3.test.ts` (`-t fable3`, 3 cases, all PASS — SANS ran → Overseas Sqn same date: tick lifted, archived; → Delete: gone; Overseas ahead → SANS today: SANS, not archived). The code is right; the suite no longer says so. Fix: add those three cases to `postout-outcomes.test.ts`, and the bell-line twin (the "now SANS" line taken back on a change to Overseas Sqn) to `postout-takeback.test.ts`.
- **N2 — the picked squadron's "opens at its top" is skipped for six seconds after any bell landing** (`UsersPanel.tsx` about line 2700: `|| ringPid` — the ring stays on six seconds, whoever makes the pick; when the ring ends the effect runs again with `was === unit` and never scrolls). A pick by hand inside those seconds leaves the page where it stood. Read from the code, not run. Fix if wanted: test the landing that came WITH the pick (the ring's `seq` new on this draw), not the ring being on.
- **N3 — on the existing posting's sheet the two "not that after all" taps now differ:** with Delete armed, another chip tapped SAVES that chip (pinned by the new test); with the date's "Delete … now?" waiting, another chip tapped only takes the question back (saves nothing), and the lit Delete chip does nothing in both. As built before for the second; said here because D3164 made the lit chip inert and the in-code note "(a chip tapped still does too)" (`BidPicker.tsx` about line 1532) is now true of an unlit chip only.

# The open readings (supported / contradicted / his to decide)

- **Paths reading a posting stored with none left as they are; the bell's "off the manpower" kept for it** — supported (D3164's own row: such postings are practice data, D56). The one new behaviour on that data is a refusal: moving such a posting's DATE on its sheet answers "Pick Overseas Sqn, Delete or SANS first." (the sheet shows it) — right going forward.
- **The fold's Outgoing tag with its outcome** ("posting out 4 Jan · Overseas Sqn", "· auto delete", "· SANS") — his to decide. D3166's example shows the date alone; D2625 limits another squadron's page to what identifies the man and that squadron's access line; D3128 allowed the arrival tag by name. The date is covered by D3166's words; the outcome word is the builder's addition.
- **A man whose date has passed but who stays, counted in "People · n" while the heading leaves him out** — only a posting stored with NONE can do this (`postedOutStays` is true for no other); a last admin held on an Overseas Sqn or Delete posting is counted by both. So it lives only in stored practice data: not a finding (D56). No new data can make the sum differ: People + Outgoing = the heading for every posting the door now accepts.
- **The picked squadron opening at its top** — supported as the builder's call D3163 names; see N2 for its one gap.
- **A jump pressed from another page letting go of a Filter tick** — not needed for the promise: a tick alone never greys a jump or takes its group off the page (the group stays with "Nobody matches."), so the press still lands on its heading. His to decide only as taste.
- **An armed Delete left only by its card** — supported: D3164 says the lit one tapped does not switch off; Cancel, Escape, another chip, the date box, Undo post out and leaving the Leave War all let go of it. No tap that used to un-arm now confirms.
- **What the ruled words are made to cover that no reading names:** "the search cleared" (D3169) is made to mean the page's whole clearing — his presses on headings during the search let go too, and (F1) D3098's scroll to the open row. "Each heading counting its rows" (D3166) is made to mean the whole count, not the rows a search or tick leaves — as the own page counts.

# Looked at and found sound

- **No door makes a posting with none.** `postOut` is the only caller of the store's `setPostOut` with a date (the other two clear a posting); it asks `postOutProblem` first; `false` (the old switch) reads as none and is refused. The three sheets all go through `Matrix.postOutOr`, which shows the sentence (one-day sheet: its error line; drag window: its note; existing sheet: its error line). No caller treats a non-null answer as anything but a refusal; `refusedAt` asks with 'delete'.
- **Every sheet opens with one lit.** The one-day sheet and the drag window start on Overseas Sqn and are made afresh for each man and day (keyed), so no SANS or Delete is carried to the next man or to a ground crewman; a ground crewman's sentence never names SANS.
- **The chips** send nothing for the lit one; no path sends 'none'.
- **The fold's parts:** counts are whole; People + Outgoing = heading (above); a man with a post-in and a posting out ahead stands under Incoming only; soonest-first order shared with the own page (`movingOf`); a squadron with nobody moving keeps one list; a tick that empties a part keeps its heading and "Nobody matches."; while searching only parts with a match; a man shown in "From other squadrons" by a search is not drawn again in the fold.
- **Keys and lookups:** a part's fold key (`u149>outgoing`) clashes with no squadron id, no U5 key and no `[data-group]` lookup (exact match); Escape's and the keys-back lookups (`.acc-list[data-unit]`) find the row in any of the three lists; the landing writes the part's key open with the fold's (`landFold`), and clears presses made during a search.
- **The jumps from another page:** `openUsers` cannot refuse, so the search is never cleared without Users opening; the clearing is the box's own (`putFind`); an open row survives it (not judged "left"); a group not on the page still has no jump; the phone has no jumps off Users.
- **The pick:** hold and run let go before a landing's own begin; no scroll while another Admin page shows.
- **The slide:** asked only by a press (`toggle`), once, only upward-hidden names, only while Users shows; a landing never sets it.
- **The turned tests:** no assertion loosened; each change is either the door's refusal asserted, the stored-data write made explicit, or 'none' replaced by a choice that runs nothing in that case — save the claims in N1.

# Could not check

- Real layout: the slide's amount on a phone, the scroll to the top against a landing, and F1's second scroll in a browser (jsdom has no layout).
- `npm run readings` printed nothing for these rulings within a minute in my copy; the readings above are from the full rows.
- The contracts in `docs/ui-contracts.md` and `docs/data-model.md` were not read against the code line by line.
- Only the three proof files were run; not the branch's own tests, the build or the suite (as briefed).

# Tidiness note (D489 — the changed lines only; filed, not fixed)

1. **A new responsibility in an already busy file:** `UsersPanel.tsx` (already excused as a giant component) gains `SquadronParts`, `partOf`, `heldPart`, `partOpen`, `pressPart`, `putFind`, the slide's ref and the pick's scroll. `UsersJumps.tsx` — the jumps' file — now also owns sliding an opened row (`useNameInSight`), which is the row's business, not a jump's.
2. **A feature-only branch in a shared flow:** `FoldGroup` takes a `unit` only for the fold's parts; `SquadronParts` builds a `PageGroup` with a made-up key (`sqn:<unit>`) to reuse it; the pick's `|| ringPid` test in the page's effect (N2).
3. **A helper that already exists:** `pressPart` repeats `pressFold`'s body line for line (one function taking the held key would do, and would have carried pressFold's "seen or not" — F2); `partOf` re-derives from kept rows what `movingOf` / `postingAheadOf` already answer; the open row is found by the same selector in three places (the slide, D3098's scroll, Escape).
