# Code read — a fresh, blind Opus reader; read the exported copy D:/raptor-work/346/rc of commit 98a2d43b7 (scope .read/scope.patch, nine commits); started 11 Dec 26 by chat 346; its proof tests moved to reads/proofs/opus/ when it finished. Note: the three code readers shared one copy (a lapse of chat 346's set-up).

Report from "opus", the fresh blind code reader. I worked only inside D:/raptor-work/346/rc. No compaction happened, and no handoff block was pasted into my context.

I read the nine commits in .read/scope.patch, then the whole changed files: ui/changesmodel.ts, state/changelines.ts, engine/editlog.ts, state/docs.ts, ui/logout.ts, ui/toast.ts, ui/html.ts (dayStatHTML, dayInfoHTML), state/sched-commit.ts and engine/publish.ts (publish, Unpublish, sign-offs), undo/timeline.ts, command/commit.ts, storage/savewait.ts and ui/ChangesWindow.tsx. I also read the full rows for D3461, D3462, D118, D170, D3457, D3458, D3459 and D3463, the plan, and both OUTSTANDING items.

The existing tests pass: 106 across five suites, plus draft-count-after-undo at 12 of 12. I wrote five proof tests in raptor-port/src. Each fails today, which proves its finding:
- zz-proof-opus-1.test.tsx
- zz-proof-opus-2.test.tsx
- zz-proof-opus-3.test.ts
- zz-proof-opus-4.test.tsx
- zz-proof-opus-5.test.tsx

## Findings, most harmful first

### 1. The publish's sign-off fault (F4) comes back through the Unpublish button — HIGH. Proof 2.
- **Setup:** Saber, Edit Schedule, Fri 17, a day not yet published. He puts Hunter on a Common Programme row, signs all four boxes and publishes the day. Then he presses **Unpublish**, not Undo.
- **What happens:** the day is a draft again and its four boxes are empty (unpublishDay withdraws the Original and clears the sign-offs). The heading reads **"7 changes"**: the man, four sign-offs, the "Published — the Original" line and "The Original withdrawn".
- **What it should read:** "1 change", which is exactly what the same day reads after the publish is undone (the control test in proof 2 passes at 1).
- **Cause:** ui/changesmodel.ts netRows sets the day's netting point from the newest "Published — …" line. Commit 8 only stops using a publish that Undo took back. A publish withdrawn by Unpublish stays the netting point. So every line before it counts as written: the sign-offs signLine never reaches, and the man before the netting point. The publish line and the withdraw line each count as a change too.
- The same mistake applies on a published day whose latest amendment is withdrawn: the netting point stays at the withdrawn amendment's publish.
- **Fix:**
  1. In netRows, replace the single "newest publish" loop with a walk of ELOG.rows, oldest first, for each wanted date. Keep a stack of standing publish lines. A publish line whose step is not undone pushes `{ver, seq}`; `ver` is the text after "Published — ", with "the Original" read as "The Original".
  2. Add `isWithdrawLine = r => !r.key && r.sect === 'day' && /^(The Original|AL\d+) withdrawn$/.test(r.lbl)`. A withdraw line whose step is not undone pops the newest stacked entry with the same `ver`, and both lines are remembered as a pair.
  3. The cut for the date is the top of the stack's `seq`, or 0 if the stack is empty.
  4. In the `rows` filter, also drop both lines of each standing publish-and-withdraw pair. A publish that was then withdrawn is a thing put back (D3461).
  5. Make proof 2's first case expect 1. Add a test for a published day with AL1 withdrawn: the cut goes back to the Original's publish line.

### 2. "1 new" with its gold dot on a day where nothing changed — MEDIUM. Proof 3.
- **Setup:** Hex moves Bane from MET to SODB. Saber has not opened the changes window, and drags Bane back to MET himself.
- **What happens:** all 0, fresh 1. Saber's heading shows **"1 new"** with the gold dot, and the clock counts 1.
- **What it should show:** no count. D3461 says a move put back by hand leaves no count, and the writer's reading of D3462 is that only the ones that stand count as new.
- The same mechanism produces F3 (changesmodel.test "F3"): Saber has seen Hex's move, Hex puts it back by hand, and the heading reads "1 new" with the dot. D3462's own words say someone else's move put back by hand leaves "no '2 new', no gold dot". Nothing in the ruling conditions that on "never seen in between". F3 is Fable's reading of the plan; it was not told to him. **F3 is his to decide. The case where you put the change back yourself is a defect either way.**
- **Cause:** netLines works out `fresh` by netting only the lines new to you (`netRows(dates, undone, isNew)`). Your own put-back, or a first half you had already seen, drops out before the netting, so their half stands alone.
- **Fix:**
  1. In netRows, have each surviving row carry the rows it stands for: in the place loop, `swap.set(last, { ...last, from: first.from, _of: rs })`. The signed sign-off line carries `_of` the same way.
  2. In netLines, net once: `const rows = netRows(dates, undone, () => true)` and `const isNetNew = r => ((r as any)._of || [r]).some(isNew)`. Return `all: linesOf(rows, isNew)` and `fresh: linesOf(rows, isNetNew).filter(l => l.fresh)`.
  3. dayCounts, weekNew and ogSet then need no change.
  4. Make proof 3 expect fresh 0. Put F3 to him before changing its test.

### 3. A thing put back by hand, where the change has no place on the schedule, still counts on a draft day — MEDIUM. Proof 1.
- **Setup:** Saber cancels a Common Programme item (CX, "WX"), then restores it by hand.
- **What happens:** the heading reads **"2 changes"**.
- **What it should read:** nothing. D118, standing again under D3461: "a move 1, put back 0". D170: a draft day "counts changes like a published one", and a published day's pending would read 0 here.
- **Cause:** netRows nets only lines with a schedule place (`r.key`). Cancel and Restore lines are written with none (ui/board.ts cxCommit logAction).
- The same class covers:
  - a row added then deleted;
  - an input added then deleted;
  - an input's times typed and typed back (input lines carry `iid`, not `key`);
  - publish then withdraw (finding 1);
  - a man moved A → B → C by two drags, which counts 2 where D118 says a move counts 1.
- The plan's "Known limits kept" names some of these and says they go to his look. **Cancel and restore is not on that list. None of them may be reported ready for "merge live" until he has ruled on them, or they are fixed.**
- **Fix:**
  1. Add an optional saved field `pl` (a netting place) to ELogRow, LineAt and logAction, read back in elogLoad. Record it in docs/data-schema.md §Edit log.
  2. Write `pl` where such a change is made:
     - cxCommit: `{ pl: 'cx:' + ridKey(key, DAYS), from: cancel ? '' : 'cancelled', to: cancel ? 'cancelled' : '' }`;
     - changelines.ts input field lines: `pl: 'iu:' + iid + ':' + <field word>`, keeping their from/to;
     - row added / deleted lines: `pl: 'row:' + rid`, with from/to '' / 'present'.
  3. In netRows, group by `${r.date}|${r.key || r.pl}` and skip only lines with neither.
  4. After the place netting, for person-key rows still left on the same date, drop a lone "off" of man M when a lone "on" of man M is also left. That makes A → B → C one change.
  5. Proof 1 then expects 0.

### 4. A file that was kept is named "may be gone" — LOW-MEDIUM. Proof 4.
- **Setup:** one pick of two files. scan1.jpg's write is refused after 50 ms; photo2.jpg's write lands after 250 ms.
- **What happens:** the note reads "Couldn't save that document: scan1.jpg and photo2.jpg may be gone after a reload. Keep your own copies."
- **What it should read:** only scan1, i.e. "…it may be gone after a reload. Keep your own copy."
- **Cause:** in state/docs.ts docPick, onLost's late path names, and hushes, every upload of the pick still unconfirmed. The comment ("started in the same instant, so its own wait is up within moments") holds for the 3-second wait only, not for a quick refusal.
- **Fix:**
  1. In docAdd, give `fail` a reason: the timer calls `fail('late')`; `p.then(done, () => fail('refused'))`; the catch calls `fail('refused')`. Pass the reason to `tell(dr, why)`, and widen the onLost type.
  2. In docPick's onLost, run the peers loop only when `why === 'late'`. A refused file is said alone, together with the pick's refusals.
  3. Proof 4 then passes.

### 5. Two lost files with the same name are said as one file — LOW. Proof 5.
- **Setup:** two files both named "image.jpg" (a phone's photo library can name them alike), both not kept.
- **What happens:** "…it may be gone after a reload. Keep your own copy."
- **What it should say:** two files, as D3463's "two lost files said once" has it.
- **Cause:** docPick removes duplicate lost files by name: `lost.includes(rec.name)`, and the `names` Set.
- **Fix:**
  1. Remove duplicates by upload id, keeping `{id, name}` pairs, so the count is right ("copies").
  2. The wording for two equal names (for example "2 files named image.jpg") is new on-screen text. It needs an Opus draft, a fresh Fable review and his look (D2441, D1625) before it is built.

### 6. Readings nobody listed — his to decide
- **a. The window's own counts.** The changes window's "N changes this week" and the phone's slim bar "History on · N changes" count every line. After a change and its Undo they say "2 changes" while the heading shows none (ChangesWindow.tsx, at lines 185 and 202). D3461 rules on the heading only.
- **b. The kept room on the phone.** "As a day with no changes" covers the visible words only. On a phone, a day whose changes came back to nothing keeps a blank line where the count was (chgDayHasLines). A day that never changed has no such line, so the two headings differ in height. D3461 and D672 pull against each other here.
- **c. A warning already up when he signs out.** The code applies D3459 only to a warning raised after the sign-out press. A warning already on screen at the press is taken down at once (the sign-in rule [ACCOUNTS], clearToast), and the page reloads straight away.
- Also: the logout.ts comment's "about 4.2–7 s" is out of date. The joined note (about 140 characters) holds about 9.6 s, and the cap is 12 s.

## My ruling on the host's reading (commit 9: a box's lines count as the box stands now)

**Supported in its main part.** "Signed now = one change; cleared, or emptied by the Undo of a publish = nothing; re-signed by another man = one" follows D3461 (a thing put back counts nothing; a mixed day counts the ones that stand) and D118 / D170 (count like a published day).

**Contradicted in its premise.** "A day's boxes start empty after its newest publish" fails on the Unpublish door, because the withdrawn publish stays the netting point (finding 1). It also fails for parked plans: a publish does not spend a parked plan's sign-offs, and switching plans loads that plan's boxes without writing any sign-off line. The parked-plan case is harmless on a published day, where "N pending" shows instead.

**His to decide:** the sub-case where a sign-off the day's content has moved out from under reads empty and so counts nothing. After "sign CUR CK, then drop a man", the heading reads "1 change" for two acts. Whether a signature voided by a later change is "a thing put back" has not been put to him.

## Explicit negatives (checked, nothing found)
- **Sign-out's reload** (logout.ts reloadOnceRead): the wait for a note raised after the press; the reload owed again when a save starts waiting during the wait; no reload when someone has signed in; an immediate reload when no note is up. A note sent while the toast is in batch mode does not set the toast's end time; the document warning never goes through that batching, since it fires from a timer or a refusal.
- **The late warning's person check** (whoIsIn): it uses the account id; a refused write still stops being counted; the warning is said before the count is released.
- **docWarning's words** match D3463, and the bold lead stays "Couldn't save that document:".
- **Step tagging:**
  - the steps of a drag, a cancel line written just after its command, a sign-off and a publish are all tagged;
  - "elog.line" commands are projections, so they never overwrite TURN_STEP;
  - the command sequence number resets only in tests, so step ids cannot collide within one page life;
  - Redo un-marks its step; an abandoned redo stays undone;
  - step, rv and steps survive a reload (elogLoad);
  - an Undo is limited to the squadron in view, so its line lands with its change;
  - the legacy history.ts undo/redo is not wired to any control.
- **Sign-off line reading:** signLine matches its box names correctly (CUR CK, SKED CK, PLANNED BY, APPROVED BY), and handles "Sign-offs cleared".
- **The kept room** is unseen, unreadable to a screen reader and cannot be pressed (aria-hidden, visibility:hidden, no data-chgday).
- **Memo keys:** chgDayCounts and chgDayHasLines are cached on every history change.

## Tidiness note (filed, not fixed)
- **Repeated:**
  - the netting-point test `r.seq <= (cut.get(…) ?? 0)` appears in netRows and again in signLine;
  - chgDayHasLines repeats chgDayCounts' memo pattern;
  - docAdd computes `(opts && opts.onLost) || onDurableError` twice;
  - linesFor spreads the date Set for every row (`[...want].some`).
- **Named unclearly:**
  - `bare` vs `refused` in docPick (the unnamed vs the named refusals);
  - `EMPTY` is a function named like a constant;
  - `swap` is a map whose null means "drop";
  - `LINES` (a memo) and `rev` (in logReversed).
- **Comments out of step with the code:**
  - logout.ts says the note holds "about 4.2–7 s"; it can hold up to about 9.6–12 s;
  - the changesmodel.ts header still describes the counts as raw lines;
  - netRows' step-2 comment says "newest publish", which is now "newest not undone" (and, after finding 1, not withdrawn);
  - docPick's "its own wait is up within moments" is wrong for a refusal (finding 4);
  - draft-count-after-undo.test.tsx says "has two free rows" but checks for at least three;
  - "a line kept before these marks existed (demo data only, D56) counts as it always did" omits that lines kept outside any step today, such as projections, also count as written.

