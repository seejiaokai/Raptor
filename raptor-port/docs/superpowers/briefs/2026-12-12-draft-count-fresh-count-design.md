# [DRAFT-COUNT-HANDOVER] — the fresh count's design (a fresh Fable 5.2, chat 365, 12 Dec 26; its report word for word)

## Fresh count design: "known state against now", per place, on the history lines (read-only work; nothing run, nothing edited)

### 1. Decision
Take Astra's "known state against now", widened from steps to every place, plus two parts of Opus's R7 fix (a saved place on lines that have none, and pairing a lone "off" with a lone "on" of the same man). Reject Opus's "net once, a row new if any line it stands for is new".

- **D3466:** Opus's design nets a seen change and its put-back to nothing, so it reads 0 where he ruled "1 new". It also marks a place new when any line under it is new, which is F17 itself. Known-state gives every D3466 case directly: each place has "the value you last knew" (after the last line on it that is yours or that you marked seen) and "the value now".
- **D170 / D118 / D3461 / D3462:** a place whose known value equals its value now counts nothing, whoever made the lines, by Undo or by hand. A move is one unit. A line is never new to its author, because your own line always updates your known value.
- **F17:** your own change over someone else's makes that place known = now, so no count and no tag. The seat the other person emptied still counts.
- **R7:** fixed by giving placeless lines a place (`pl`), not by a per-person field.

**Why not a per-person saved copy of each day** (compared with `dayPendingItemsIn`'s body — the most literal reading of D170):
- **Size:** `daySnap` is a whole day copy plus `fil` and `inp`; one per person per day would run to megabytes a week in the per-browser store.
- **Own changes:** it still needs your own changes patched into your copy on every edit, or your own edits read "new".
- **Explainability:** it can count things no window line explains (a ▲/▼ reorder writes no line), which breaks D3501's "the count opens the window on New to you".

The cost of my choice is in §7, Q5.

### 2. Saved fields
**Per person: nothing new.** `settings/seen:<pid>` = `{ units: { <unit>: { upto, extra } } }` stays as it is, written only by `changes.seen` in `state/changes.ts markSeen`. The day "as you last saw it" is derived from the cursor plus the history.

**On the history line (`ELogRow`, saved as `elog:<lineId>`), two optional fields:**
- `pl?: string` — the netting place of a line with no `key`.
- `pv?: [string, string]` — the place's value before and after, where `from`/`to` are words rather than state. Kept apart from `from`/`to` so `changesmodel.ts words()` and the window's text do not change (the words round is separate).

**Where written** (existing writers only, through `logAction`'s `LineAt` → `push` → `writeRow`; no new store, no new command):
- `state/changelines.ts inputLines`, in its one `base()`: field lines `pl: 'inp:'+iid+':'+<field>` (`from`/`to` already state); added / deleted `pl: 'inp:'+iid`, `pv ['', '1']` / `['1', '']`; one man added / taken out `pl: 'inp:'+iid+':p:'+pid`.
- `ui/board.ts` cancel / restore (line 774): `pl: 'cx:'+ridKey(key, DAYS)`, `pv ['', 'cx']` / `['cx', '']`.
- `ui/board.ts` structural adds and deletes (about 20 sites; route them through one helper): `pl: 'row:'+rid`, `pv ['', '1']` / `['1', '']`. Call `ensureRowIds(DAYS)` before reading a new row's rid; it may not exist yet at `logAction` time.
- Hidden-warning lines (`changelines.ts` 794): `pl: 'hide:'+<detail>`. Mission-role lines need no field (derive from `sub` + `fld`).
- Everything else (plan created, template applied, "sorted", Leave War, Quals, postings) stays unplaced: each is its own place and stands until its step is undone.

**Loader trap:** `engine/editlog.ts elogLoad` copies fields by name (it has explicit lines for `step`, `rv`, `steps`). `pl` and `pv` must be added there and to `LineAt` / `logAction`, or a reload silently changes the counts. Record both in `docs/data-schema.md` §Edit log and `docs/data-model.md`.

**When marked seen:** unchanged. The only action is "Mark all as seen" in `ChangesWindow.tsx` (line 322), marking the lines the window listed. D170 and D3466 both say "marked seen"; opening the window marks nothing.

**Cost:** about 30–60 bytes on perhaps a third of lines; under 100 KB at the 2,000-line cap. No growth per person.

**A day never marked:**
- An account with `seenFrom`: lines before it are known.
- A seeded account with no seen row: every other person's line is unknown, so the count is the net of others' standing changes in the kept history, not a count of lines.
- Nobody signed in as a person: 0.

### 3. The algorithm (replaces `netLines(...).fresh`; one pass a week)
```
known(r) = !isNewToMe(r)               // yours, no person, or marked seen / before seenFrom
norm(v)  = v === '—' ? '' : (v || '')

placesOf(r):                            // [placeId, from, to] per place the line changes
  r.key        -> [ date|key (+'|pub' if isPubSwitch(r)), elogVal from, elogVal to ]
  r.pl         -> [ (date| for cx:/row:/hide:) pl, pv ? pv : [from, to] ]
  signLine(r)  -> 'sg|date|role' -> name or ''; "Sign-offs cleared" -> all four -> ''
  publish line -> 'ver|date' prev -> ver, AND the four sg boxes -> '' (flag: quiet)
  withdraw     -> 'ver|date' ver -> prev (the stack netRows already keeps)
  mission role -> 'role|date|sub'
  else         -> 'l|lineId' : '' -> '1'

walk ELOG.rows oldest first, keeping byStep: Map<step, rows[]> and undone: Set<step>
  plain line r:  for each place: ev{from, to, known: known(r), row: r}
  rv line U:     for s of U.steps, if (undo && !undone.has(s)) || (redo && undone.has(s)):
                   for L of byStep(s) (reverse order for undo): each place of L:
                     ev{from: undo ? L.to : L.from, to: undo ? L.from : L.to, known: known(U), row: U}
                   toggle undone(s)
                 // a publish step's Undo or Redo: its four sg boxes go to '' again, never back to names

per place P with events e1..en:
  now = norm(en.to);  k = last i with e_i.known;  kn = k ? norm(e_k.to) : norm(e1.from)
  if P is a sign box:
      if en.known: not new               // a box emptied with no line never counts by itself
      now = signShown(di)[role] || ''    // what the box shows, as today
  if kn === now: not new
  else P is new: { from: kn, to: now, rep: en.row, of: rows of e_(k+1)..e_n }
      // every event after k is another person's unseen line, by construction

units for day d = new places whose `of` rows touch d (rowTouches):
  person-key place kn = M, now = '' : "off M";  kn = '', now = M : "on M";  kn = A, now = B : one replacement (D113)
  pair each lone "off M" with a lone "on M" of the same day -> ONE move, no adjacency or time test
      (A -> B -> C is 1; a swap stays 2, D109)
  every other new place = 1
fresh(d) = units.length;  weekNew = units over the week, a place once
```
- **No publish cut for "new".** Your known state runs straight across a publish. The cut stays only where the window still wants an "all" figure.
- **Heading (`ui/html.ts dayStatHTML`):** `dayShownPendCount(di) > 0` → "N pending", with the gold dot when `fresh(d) > 0` (D338 (2), unchanged); else `fresh(d) > 0` → "N new"; else `chgDayHasLines(di)` → the History button. The headings no longer read `all`, so stop computing it there.
- **OG tag (`ogSet`):** a person-key place that is new, with `now` a man, where the last "on" event is another person's.

**Red-first tests** (in `ui/changesmodel.test.ts` and `ui/draft-count-after-undo.test.tsx`):
- every row of §4;
- the invariant `fresh(d) > 0 ⇒ some line touching d is isNewToMe`;
- after `markSeen(weekRows())` every day reads 0;
- the same counts after `elogLoad`;
- parity on the ruled cases: the same edits on a published day give the same number from `dayPendingItems`.
- The four reproduced proofs (Astra 2 and 3, Opus 1 and 3) are in `D:/raptor-work/346/reads/proofs/`.

### 4. Cases (reader = Saber unless said; Hex is the other scheduler)
| Case | Expected for the reader |
|---|---|
| Hex moves Bane MET → SODB, never seen | 1 new |
| Saber marked it seen; Hex Undoes | 1 new |
| Saber marked it seen; Hex drags back by hand | 1 new (the same as Undo — R4, Fable F4) |
| Hex moves and Undoes, or drags back, never seen | nothing; History button |
| Hex moves; Saber drags back himself, seen or not (Opus 2) | nothing |
| Hex signs CUR CK, seen; Hex clears it (Astra 3) | 1 new |
| Hex signs and clears, never seen | nothing |
| Change seen, Undo seen, then Hex Redoes (Astra 2) | 1 new |
| Change seen; Undo and Redo both unseen | nothing |
| Three changes by Hex, one undone, unseen | 2 new |
| R7: Hex cancels and Un-cancels, unseen | nothing (cancel seen, then un-cancel: 1 new) |
| R7: row added then deleted; input added then deleted; times 08:00 → 09:00 → 08:00, unseen | nothing |
| R7: Hex moves a man A → B → C, unseen | 1 new |
| F17: Hex puts Tally in seat S (unseen); Saber replaces him with Viper | S not new, no tag; the seat Tally left still reads 1 new |
| Saber puts Viper on S; Hex replaces him with Tally | 1 new, tag on Tally |
| Member (Ranger) | the same rules, his own cursor; his own input edits never new to him |
| Seeded account that never marked | net of others' standing changes in the kept history |
| Account made later (`seenFrom`) | only what stands changed since then |
| Week change and back | the same counts; a leave across two weeks marked on one clears on both (D338 (5)) |
| Reload | the same counts (needs `pl`, `pv` in `elogLoad`) |
| Alternating: Saber P1, Hex P2, Saber P3, Hex changes P1 | Saber 2 new (P2, P1); Hex 1 new (P3). Saber marks → 0; Hex Undoes his P1 change → Saber 1 new |
| Published day: Hex takes a man off, unseen | "1 pending" with gold dot; after Saber marks, no dot |
| …then Hex puts him back | nothing pending; "1 new" |
| Hex publishes, unseen | 1 new for the publish, plus the content places that differ |
| Seen sign-off voided by another's content change | the content change counts; the box does not |

### 5. Window lines marked "new to you"
Unchanged: line by line (`isNewToMe`), every line staying (D3501, D338 (4)). That already marks the right line in each D3466 case (the Undo line, the Redo line, the clearing line, the drag-back), and never your own.

- "Mark all as seen" keeps marking every listed line that is new line by line. If it marked only the net ones, a superseded line would stay unseen for good and pin the cursor's `upto`, so `extra` would grow.
- Add `net: boolean` to `CLine` (true when the line is in some new place's `of`), for the words-and-numbers round to use or not.
- Consequence: a never-seen pair shows nothing in the heading, yet both lines still read NEW in the window. That is D3462's recorded reading; see Q3.

### 6. Risks
- **Speed:** today's `dayCounts` nets 7 days twice, each over the whole history. The new shape is one pass over `ELOG.rows` (up to 2,000) for the week, building one memo `{ byDay, week, ogSet, netLineIds }` behind the existing `memoKey()` (history place and length, `SEEN_VER`, week, person, `shownBoxes()`). `chgDayCounts`, `weekNew` and `ogSet` should read that one memo instead of three. Paint reads stay lookups. Make `extra` a Set in `isNewToMe` for the pass.
- **Silent loss:** the `elogLoad` field list (above) is the main one. The seen row does not change shape, so no migration and no second writer.
- **History cap (2,000) and the admin sweep:**
  - A seen line that ages out is safe: the place falls back to the first kept line's `from`.
  - An Undo line whose original lines aged out derives no event and reads "nothing new".
  - "Clear edit history" makes everything read nothing new, with no lines either.
- **"Now" is read from the history, not the live schedule** (except sign boxes). A change that writes no line is invisible to the count, as it is to the window. A writer that forgets `pl` fails safe: the line counts while unseen, as it does today.
- **Not verified, for the builder to check:**
  - whether every structural line's row has a rid at log time;
  - an Unpublish's effect on the stored sign boxes;
  - `docs/data-schema.md` and `docs/undo-contract.md` §0 were not opened.

### 7. Open points — his to rule, not decided here
- **Q1.** Your own change, later put back or changed by someone else: the design reads "1 new", since your own change counts as seen (D170 with D3466). His words cover only "a change you had seen". Recommend yes.
- **Q2.** F17's other half: Hex's unseen change that you overwrote drops out of your count with no acknowledgement, while the place he emptied still counts. Recommend as designed.
- **Q3.** The heading can say "1 new" while the window's New to you list shows more lines (never-seen pairs, superseded lines). Should that list and the window's own numbers follow the net count (`net`) or stay line by line? This belongs to the words-and-numbers round already planned (F8).
- **Q4.** A sign-off voided by a later content change counts nothing. Already on his look list; this design keeps it.
- **Q5.** Parity with pending where pending folds several records into one item: a request's row and its filing (D114); an input's edit and its re-landed row's cells (D178); a shared input's one line (D736). The history-based count can read 2 or 3 where pending reads 1. D170 says "counted like a published day's", but his ruled cases are only move, put-back and Undo. Either he accepts it as a known limit, or a fold by input is added. Test and show him one example first.
- **Q6.** A publish you have not seen counts as 1 new on a published day with nothing waiting, and changes made before it still count across it. Today's code counts such lines too, per line.
- **Still open from D3501:** whether View-only Sched's issued face shows the History button.
