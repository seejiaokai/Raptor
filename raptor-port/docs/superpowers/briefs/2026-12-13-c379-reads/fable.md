# Blind code read — a fresh Fable 5.2, on the blind copy D:/raptor-work/379/rc (3260c6e86), chat 379, 13 Dec 26; saved word for word from its hand-back. Blindness: it saw the branch's newest commit title (naming F1, F2) in its session's git context — it says so itself; its finding 2 is that subject

BLIND CODE READ — `[DRAFT-COUNT-HANDOVER]`, copy at 3260c6e86 — reader: fable

**Blindness note (please weigh it).** No handoff block was pasted and I opened nothing outside `D:/raptor-work/379/rc`. But the session's automatic git context showed me the real branch's recent commit titles, one of which names "F1 … (an Undo across two days that are not neighbours)" and "F2 found (pre-existing)". My finding 2 below is that same subject. I reached it from the code (the Undo writer's "one line per run of neighbouring days" against the count's "already undone: skip"), and proved it myself, but I cannot call that one fully blind. Findings 1 and 3 owe nothing to it.

Proof tests, all red, in the copy: `raptor-port/src/zz-proof-fable-1.test.ts`, `-2`, `-3` (run: `npx vitest run src/zz-proof-fable-N.test.ts`).

---

## Findings, most harmful first

### 1. An input's OIL answer changed between two part-answers by someone else reads NOTHING new (regression against main) — proof 3, through the real writer
- **Setup → action:** Ranger's Duty input covers Tue–Wed, OIL answered "Tue earns, Wed does not". Hex changes it to "Tue does not, Wed earns". Saber has not seen it.
- **Shows:** no "N new", no gold dot, on either day (History button only). **Should show:** "1 new" on both days (one changed input, D3956).
- **Cause:** `state/changelines.ts inputLines` writes the OIL line with `from`/`to` = `oilWords(...)`, and both sides are the words "earns part OIL"; it carries no `pv`. `ui/changesmodel.ts newPlaces` reads the place `inp:<id>:oil` as `from === to` and drops it. The proof prints the real line: `from:"earns part OIL", to:"earns part OIL"`, dated Tue–Wed, count 0. The documents line was given a `pv` for exactly this reason; the others were not.
- **Same class, same cause (words that can coincide while the line is still written):** `dates` (`spanWords` has no year — a year corrected reads "14 Jul → 14 Jul"), `filed` (`filOf` maps an overseas duty's empty mark to 'u'/'g', so '' → 'u' can read "under Unavailable" both sides), `title` (line written on the stored title, words are the shown label).
- **Fix, step by step (`state/changelines.ts inputLines`):**
  1. OIL line: add `pv: [JSON.stringify(b.oil ?? null), JSON.stringify(a.oil ?? null)]`.
  2. Dates line: add `pv: [sb ? sb.date + '/' + sb.end : '', sa ? sa.date + '/' + sa.end : '']`.
  3. Filed line: add `pv: [String(b.acc || ''), String(accNow(a) || '')]`.
  4. Title line: add `pv: [String(titleOf(b.type, b.title) ?? ''), String(titleOf(a.type, a.title) ?? '')]`.
  5. Red-first test: drive `changeLinesFor` as proof 3 does, one case per line above, expecting 1 new; plus one guard test that every line written with a `pl` has `(pv || [from, to])` whose two sides differ.
- **Main:** counted the line while unseen (1 new). New with this build.

### 2. An Undo (or Redo) of one step whose days are not neighbours leaves a "1 new" that its own day cannot clear, or shows nothing on the second day — proof 1, two cases
- **Cause:** `state/changelines.ts logReversed` writes one Undo line per run of neighbouring days, each carrying the same `rv` + `steps`. `changesmodel.ts newPlaces` plays the step back on the first line, then skips the second (`if (un === undone.has(s)) continue`). Every event belongs to the first line.
- **Case A (dated places):** Hex moves a man Tue → Thu in one step; Saber marks it seen; Hex Undoes. Tue and Thu each read "1 new" (right). Saber opens Thursday's window and presses "Mark all as seen" (it marks the lines that day lists — `ChangesWindow.tsx`). **Shows:** Thursday still "1 new", its New-to-you tab empty, the button greyed. **Should:** nothing. It clears only by marking Tuesday or the week.
- **Case B (an input, undated place):** Hex moves Ranger's dentist from Tue to Thu (seen), then Undoes. **Shows:** Tue "1 new", Thu nothing. **Should:** 1 on both (the forward dates line counted on both).
- **Fix (`changesmodel.ts newPlaces`, the `if (r.rv)` block):**
  1. Before the loop: `let lastRv: { sig: string; evs: { p: Place; ev: Place['evs'][number]; quiet: boolean }[] } | null = null`. Set `lastRv = null` on every non-`rv` line.
  2. In the `rv` block compute `sig = r.rv + '|' + (r.steps || []).join(',') + '|' + (r.pid || r.who)`. When a step is played, build each event as an object, push it, and record `{ p: op.place, ev, quiet: !!op.quiet }` in a local `made`.
  3. After the steps loop: if anything was played, `lastRv = { sig, evs: made }`. Otherwise, if `lastRv && lastRv.sig === sig` (a sibling line of the same Undo), for each recorded `{ p, ev, quiet }`: if `p.date` — when `rowTouches(r, p.date) && !rowTouches(ev.row, p.date)` set `ev.row = r; ev.known = quiet ? true : known`; if `!p.date` — `p.evs.push({ to: ev.to, known: quiet ? true : known, row: r })` (so `of` covers both lines' days, and marking either clears it).
  4. Tests: proof 1's two cases, the same with a Redo, and the existing invariant in `changes-fresh.test.ts` (a day reads new only where a line on it is new).
- **Main:** different in kind — main never read an Undo line's seen state. New with this build.

### 3. A day note added, typed in and removed by someone else, never seen, reads "1 new" — proof 2
- **Should:** nothing (D3462; the model's own "a row that is gone takes what was changed on it with it"). A ground row does net to nothing (the proof's control passes).
- **Cause:** a note's key is positional (`dn:<day>.<i>`, `engine/rowids.ts NONROW`). `ui/board.ts` ndel → `shiftKeys` → `engine/editlog.ts elogRemap` turns the typed line's key into `''`. A keyless line with no `pl` is "its own place" in `newPlaces` and counts while unseen.
- **Fix:**
  1. `engine/editlog.ts`: add `export function elogKeyGone(key: string, date: string | null, pl: string)` — for each row with `r.key === key && r.date === date`: `r.pl = pl; r.pv = [from, to]` with '—' read as ''; `writeRow(r)`. Defer it exactly as `elogRemap` does.
  2. `ui/board.ts` ndel: before the splice, `if (note && note.rid) elogKeyGone('dn:' + di + '.' + ni, dateOfDi(di), 'note:' + note.rid)`.
  3. `ui/changesmodel.ts`: `DATED_PL = /^(row|cx|hide|note):/`. Nothing else: `dropped()` already drops a `pl` whose parts hold a gone row id, and an Undo of the delete brings the words back as their own place.
  4. Red-first test through the real door (add note, type, remove; expect 0), and "note seen, typed unseen, removed unseen" = 1.
  5. File for later: store note lines by the note's stable id from the start.
- **Main:** worse (3 new). Not a regression; the build's promise not reaching notes.

### 4. Lower confidence, from reading the stylesheet only — needs a browser look
On Edit Schedule, a day under a look at a version is drawn with no Templates button (`dayHTMLBody`, `ed` false, `vsel` true). `29-day-head-places.css` makes the second line only where Templates exists (`.day-head:has(.dhbtn)::before` on a PC, `::after` on a phone) and moves the count to the buttons line only there (`:has(.dhbtn) .dpend{order:23}`). So that day's heading looks one line shorter than its neighbours and its "N pending" sits in another spot — against D3498 (one height, one spot). D3498's row says a look back was "not checked". **Fix if confirmed:** key those three rules on `.dh-ed` instead of `:has(.dhbtn)`. Main: the old heading also changed height by state; the ruling is new.

### 5. Pre-existing, outside the patch, harms new data — file it
`elogRemap` applies a note delete's renumbering to every kept line whose key starts `dn:<day index>.` — other weeks' lines for the same weekday included (their keys carry no date). Deleting a note this Tuesday drops or shifts the keys of other weeks' Tuesday note lines, so their places and counts go wrong. Also an Undo of a note delete never restores the dropped or shifted keys. Same on main.

---

## Readings ruled

Listed ones:
- **(a)** D3957 "not looked at since" = until "Mark all as seen": **supported by the code** (only `markSeen` moves it); **his to decide**.
- **(b)** D3956 widened (all lines of one input 1; filed-with-people 1; a known input's people 1 each, other changes 1 more): **supported**; his to decide.
- **(c)** seat → input, or input → input, the same day pairs as one move: **supported** (`unitsOf` pairs by day and callsign text); his to decide.
- **(d)** a new row and cells typed on it count apart: **supported**.
- **(e)** ⓘ panel shows pending with no gold dot: **supported** (`dayInfoHTML`).
- **(f)** sign-off compared by callsign, a rename reads 1 new: **supported** (`signedName` against `boxNow`).
- Unplaced lines (Leave War, Quals, postings, "sorted", templates, plans, OIL switches): **supported**, each its own place.
- D3964 (gold dot stays), D3960 (panel's hidden room goes), D3494 (answered by D3498): code agrees. D3957's "changes before the publish still count across it": code does this; marked the agent's reading in the row; his to decide.

Readings nobody listed (each his to decide):
1. **Each sign-off box signed by someone else counts 1** — four sign-offs read "4 new" on a draft day, though "N pending" never counts a sign-off (D170: "counted as a published day's pending is").
2. **An Unpublish by someone else counts "1 new"**, as a publish does.
3. A sign-off you had seen, re-signed unseen, then emptied by a content change counts 1 for the box as well as the content (the design said the box does not count).
4. Lines that are not the schedule's (a Quals or roster change dated that day) raise that day's "N new" and its History button on the schedule's heading.
5. The 4-part `oilWords` reading in finding 1: "new" compares what a line says in words unless a `pv` is given.

---

## Explicit negatives (checked, nothing found)
- D3466 / D3462 / D3954 / D3955 cases in `newPlaces`: seen-then-put-back by Undo and by hand, never seen, own put-back, own change over another's, A → B → C, swap, replacement.
- Row places: every add and delete site in `ui/board.ts` goes through `logRow` with the right parent chain; captured before the splice; a removed wave, line or block takes what is under it; cancel / restore.
- No missed structural writer: every `markStructuralAdd` / `markDeletion` site either uses `logRow` or is an input's row (the input's own line). `addLine` writes no line but only test probes call it.
- Input lines: `pl` on every `inputLines` line; war decisions skip `inputLines`, so no double count; `elogLoad`, `LineAt`, `logAction` all carry `pl` / `pv`.
- Publish / withdraw / Undo of a publish; Unpublish clears the stored boxes, so the quiet box events hold.
- Memo keys (`freshMemo`, OG places, `chgDayHasLines`); OG tag by row-anchored key and day; published day wears none.
- Surfaces: Edit Schedule, View-only (issued face, Working draft, draft day), Board (live and look), ⓘ panel, window's day dots, admin's clock — all read the one memo; no second counter left. No script reaches into the changed heading markup.
- "To sign" / "To publish": whenever the tag is due the line of amendments is drawn; never on an issued face or a look.
- View-only PC "N pending" moved to the line of amendments: a look with a count cannot occur on View-only, so it is never lost.

## Tidiness note (filed, not fixed)
- **Repeated:** two netting engines side by side (`netRows` for the old "all", `newPlaces` for "new"), each with its own publish stack, undone-steps set and sign-box cache; `chgDayCounts` / `MEMO` / `dayCounts().all` now serve tests only; `cc = { fresh }` is a leftover wrapper.
- **Named unclearly:** `pl` / `pv`; `at` means three things (a `LineAt`, changelines' helper, `newPlaces`' place-maker); `set` is a function in `newPlaces` and a list in `unitsOf`; `here` / `man`; `dp-key` / `dp-head`.
- **Comments out of step:** `changesmodel.ts` header and the block above `netRows` still describe "new" as the net of lines new to you; the long memo comment sits above `FRESH` but describes the old chip memo; `html.ts` chip comment and line ~1899 still list "N changes"; `interactions.ts` ~1088 likewise; `ChangesWindow.tsx` lines ~21 and ~181 still say "N changes" for the bar that now says "entries"; `nysMarkHTML`'s older comment still quotes "Not yet signed".
