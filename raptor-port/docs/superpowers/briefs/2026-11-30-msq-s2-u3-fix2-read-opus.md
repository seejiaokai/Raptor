Model: Opus 5.5 (claude-opus-5-5), the fresh Opus reader of the read of four on U3's fix round 2.

**No hole found.** I found no claim in fix round 2 that survives a test, and none in U3 as a whole that round 2 opens or leaves open, within what I read.

**What I read.** The brief whole; `READ-U3-FIX2.patch` whole; the finished code in my copy around every changed line:
- `raptor-port/src/ui/UsersPanel.tsx`: PageAt, SeenAt and stillListed (about lines 1420–1484); the one judge, useOpenWorkJudged, including when `seen`/`at` is held again or carried (1526–1602); the checks at a press, otherAtPress (1666–1676); openPlace, foldOpen, escRowAt and escBackAt (1898–1939); the page's draw, rowPlace, heldPlace, listedNow, toggle, pressFold and the useEscRow call (1990–2197); the markup of People, Archived and the folds (2255–2305).
- `raptor-port/src/ui/sheetfocus.ts`: keysBack and useEscRow.
- `raptor-port/src/ui/usersfilter-model.ts`: usersView and keeps.
- `raptor-port/src/ui/userslist-model.ts`: listOf, foldsOf and hasUsersRow.

**Explicit negatives — R2-1 (a row put away while its man's People standing changes either way).**
1. **The check is now symmetric** (`seen.at.people === onPeople(v, pid)`) and cannot fire falsely when nothing changed. `at.people` is always taken from the same search and ticks as `at.q`/`at.filt`, at toggle (line 2161–2162) and at the judge's `see` (line 1556 with `j.now.people = rowOnPeople`). stillListed rebuilds the view from exactly those. So with the data unchanged the two sides are equal.
   - Only a real change flips it: a Plan given or taken, a dated grant or posting reaching today, a restore.
   - Each of those already closes, or should close, silently.
2. **The two copies of a Plan holder always agree in visibility,** so his People copy can never be hidden while his fold copy shows.
   - The search matches planners and other squadrons' men by callsign only (`matches(pid, false)`).
   - The ticks run the same `keeps()` on People and on the folds, the "Plans 149" Role tick included.
   - So `people` cannot disagree with whether the row is listed.
3. **Every way of putting the row away carries `at` and is asked on each draw:** the search, a tick, or leaving Users (`shown` false) — line 1556, `was.at` carried while not drawn. A row that left the list by its own write has `at` null, so it is not asked (as before).
4. **The other kinds of standing change are already guarded elsewhere:**
   - posted in, or carried to another fold: the `place` check;
   - archived or deleted: the judge;
   - a View given or taken under a short row: the pick follows the held line, or is let go when it equals it (pickNowHeld). No Save then reaches a higher right than he picked.
   - The press on a screen not yet redrawn (listedNow) was already symmetric.
5. **The other piece of open work is judged the same way at a press:** otherAtPress's `still` calls the same stillListed, so a press beside a put-away row closes it silently by the same rule.

**Explicit negatives — R2-2 (where the keys go after Escape).**
1. **The row's place is worked out afresh on every draw** (`rowPlace = openPlace(...)`), so a regrouping while open re-keys the row:
   - carried from People to "142", the key becomes `u142|pid`;
   - carried under 150, it becomes `u150|pid`;
   - posted in, it becomes `|pid`.

   escBackAt therefore always looks under the fold the row was last drawn in. It never picks his other copy: a man stands in only one fold, and the lookup is scoped to `[data-testid="acc-folds"]`, even though People's list also carries a `data-unit`.
2. **For People and Archived rows the result is byte-identical to round 1** (`escRowAt(key)?.querySelector('.acc-tap')`).
3. **Admin → Squadrons passes no `back`,** so its expression is unchanged.
4. **The heading's selector finds the heading button first** (`button[data-fold]`; the list carries `data-unit` only), so focus lands on something that can hold it.
5. **No fold is opened to keep focus:** keysBack only focuses, and foldOpen depends only on the held place, the taps and the search.
6. **Escape with focus elsewhere** (on the heading, or on his People copy) leaves focus where it is, because keysBack returns when focus is still on a live element.
7. **"Never to nothing":** a fold's heading is drawn for every squadron with anyone live, and closing a row changes no data. A heading cannot vanish in the same draw as Escape by the page's own controls.

**Probes I wrote and ran** (one file at a time, from `raptor-port`). File: `D:\rr\s2-223u3f2-opus\raptor-port\src\ui\zz-opus-1.test.tsx`. Both pass on the finished code, so both are negatives, not findings.
1. **R2-1 by his own Undo.** Kestrel (149's admin) ends Hunter's (142's admin) Plan of 149. He opens Hunter's row under "▾ 142", picks View, and puts it away with the search "zzzz". His Undo gives the Plan back. He clears the search. Result: the row comes back closed, the Plan stands, no note. Printed: 1 file passed, 2 tests passed.
2. **R2-2 after a put-away.** Kestrel finds Ranger (142's member), which opens "▾ 142". He opens Ranger's row there, hides it with a search, clears the search (still open, per decision 3), and presses Escape on Cancel. Result: the row closes, 142 folds back as he left it, the keys land on the 142 heading.

**Regression runs on the finished copy** (none failed; I did not run the full suite and did not build):
- `msq-s2-u3-page.test.tsx`: 28 passed.
- `msq-s2-rejudge10.test.tsx`: 27 passed.
- `msq-s2-rejudge5.test.tsx` (§33, the first test of a row put away while its man left the list): 83 passed.

**Noted, not findings:**
- (a) A short row ON screen, under "▾ 142", whose man is given Plan while it is drawn, keeps its View pick (R5, carried). A Save then lowers a Plan the redrawn row does show. That was settled as built in earlier rounds; round 2 does not touch it.
- (b) useEscRow's `closing` ref is set only by the Escape close itself, which always closes. I found no road to a stale key being handed to a later Cancel or Save close.
- (c) The Archived fold does not stand open for its open row the way an other-squadron fold does, so clearing a search can put an archived row away. That is older than U3 and outside this round.

Rulings: none this session (a reader's run; nothing recorded).