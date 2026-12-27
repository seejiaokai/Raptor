# Fix round 1 of chat A282's two jobs — the builder's report

- **Who:** Claude Fable 5.2, a fresh helper. I did not write the code under repair and saw no walk report.
- **Branch:** `claude/msq-b1-rest-282-fix1`, cut from `claude/msq-b1-rest-282` at `6dfe14a3e`. Pushed; never merged.
- **What it answers:** the four blind reads filed beside this report (`…-read-opus.md`, `…-read-fable.md`,
  `…-read-astra.md`, `…-read-security.md`).
- **How each fix was made:** the reader's own proof test copied into `raptor-port/src` under a proper name, run on the
  code before the fix and seen failing, then the fix, then the same file green. One commit a fix.
- **Checks I ran:** single test files only, `npx tsc -b`, `npm run lint:changed`. No build, no full suite, no browser
  test, no walk — the checks lock was not mine. Nothing here was looked at in a browser.

```
Status: READY FOR INDEPENDENT REVIEW
Changes: seven commits, listed at the foot; the files under each fix below
Checks: raptor-port/ — npx tsc -b PASS; each test file below run alone PASS; npm run lint:changed — see §Checks
Open items: three questions for him (§Questions); two things found and pinned, not fixed (§Found, not fixed)
Readings: one met and left as built (the Fable reader's B2); one new, pinned and put to him (question 1)
```

## The seven fixes

### 1. A line from another squadron keeps the grey number it had — DONE

- **Readers:** the Opus reader's finding 1; the Fable reader's B1.
- **Rulings:** D2202 ("each line shows which squadron it is from"); D2624 ("with one squadron shown, no numbers, as
  today").
- **The fault:** a line about a man himself stays on his bell whatever Show says. Hunter (home 142, Plan of 149) or
  Saber with 149 switched off still lists a 149 input he is named in. Tonight's build drew it with no squadron number
  at all, exactly like a 142 line. Before tonight it wore a grey "149" after its name, and Ranger, who has no Show
  row, still got it.
- **The cause:** `state/belltap.ts lineOtherSqn` asked how many squadrons the Show ROW has, and gave nothing to
  anyone with a row. `ui/topbits.tsx bellMarks` handed it the whole row.
- **The fix:** it now asks the squadrons switched ON. With one on, or none:
  - a line whose squadron is not his home wears the grey number after its name — the same box, the same place, grey,
    as the code before the bell work drew it (`git show fece2be44:raptor-port/src/state/belltap.ts`, `lineSqnMark`);
  - the lines of the one squadron shown wear none (D2624) — as tonight's build, unchanged;
  - no column, no colour.
- **Not touched:** anything with two or more squadrons switched on.
- **Files:** `src/state/belltap.ts`, `src/ui/topbits.tsx`, `docs/ui-contracts.md`, `docs/file-map.md`.
- **Tests:** new file `src/ui/msq-s3-bell-othersqn.test.tsx`, 10 tests, all green now. On the code before the fix 6
  failed and 4 passed:

| Test | Seen failing before the fix |
|---|---|
| (Opus proof) Hunter, 149 switched off under Show: a 149 line about him … says which squadron it is from | `AssertionError: the 149 line wears 149 somewhere: expected [] to include '149'` |
| (Fable proof) Saber, master admin, 149 off as it starts: named in a 149 input | `AssertionError: the 149 line still says which squadron it is from: expected null to be '149'` |
| (Fable proof) Hunter, Plan of 149, switches 149 off | `AssertionError: expected null to be '149'` |
| the mark is the one it was — plain grey box after the name, before the day; no column, no colour — Hunter, Saber, Ranger | `AssertionError: hunter: expected null to be '149'` |
| Saber, 142 alone switched on, named in a 150 input: "150" | `AssertionError: expected null to be '150'` |
| Hunter switches both off: the 149 line says "149", his home's none | `AssertionError: expected null to be '149'` |
| (Fable proof) control — Ranger, no Show row | passed before and after |
| Hunter, both on: the 149 line in the column, coloured, nothing after the name | passed before and after (unchanged drawing) |
| Hunter, 149 alone on: 149's own lines wear no number | passed before and after (D2624) |
| pin (as it stands): Hunter, 149 alone on — a 142 line about him has no number | passed before and after — question 1 |

- **A test of tonight's corrected, with the ruling:** `src/ui/msq-s3-bell.test.tsx`, the test that read "…while a man
  WITH a Show row and one squadron switched on reads no number at all, a line about himself from the other squadron
  included (D2624)". It expected that line bare. D2624 does not say that — it says "as today", and today's bell marked
  that line (D2202). It now expects the grey "149" after the name, no column, no colour. The correction is written
  above the test. The file's 14 tests are green.

### 2. A squadron's row always carries its starting slot — DONE

- **Readers:** the Opus reader's finding 2; the security reader's two wording gaps (§4 of his read).
- **Rulings:** D2652 N2 b; D2731 Q3c.
- **The fault:** the save rule checked a slot only where one was written. A NEW squadron's row with none was saved and
  read the lowest free slot — a reading that moves when a lower slot frees. With 152 written slotless beside 151
  (slot 4), Saber's Undo of his own "+ New squadron" 151 was refused every time.
- **The fix** (`state/perms.ts unitRowViolation`), for whoever writes:
  - a NEW squadron's row with no slot is refused — "a new squadron with no starting slot";
  - a squadron standing with a slot KEPT keeps it written: a command that takes it off is refused — "a squadron's
    starting slot taken off its row". This is the twin road to the same slotless row; I proved it failing the same way
    before closing it. One exception: an Undo or Redo the timeline vouches for, putting back the very row a step
    recorded;
  - a row saved before slots were kept has none and may stay so. It is never refused for it and never shifts.
- **Files:** `src/state/perms.ts`, `src/state/units-model.ts` (the comment that argues why a slot never shifts, now
  true), `docs/data-model.md` (the `Unit` table and §11), `docs/data-schema.md`, `docs/file-map.md`.
- **The documents now say what the code does:** the cap of 9,999; a slot is required on every squadron made from
  5 Dec 26 and refused without; absent only on a row saved before that day.
- **Tests:** new file `src/state/msq-s3-slot-required.test.ts`, 15 tests, all green now. Before the fix 6 failed:

| Test | Seen failing before the fix |
|---|---|
| (Opus proof) a squadron made elsewhere with NO slot — Saber's Undo of 151 | `AssertionError: undo said: {"ok":false,"reason":"That couldn’t be completed just now."} -- Saber's Undo of his own "+ New squadron" took 151 away: expected { id: 'umrldi1s0zt5euj', …(3) } to be undefined` |
| a master admin's hand-made command: refused in the rule's words | `AssertionError: expected true to be false` (it was saved) |
| another device's change: refused the same | `AssertionError: expected true to be false` |
| the twin road: 152's kept slot taken off elsewhere — Saber's Undo of 151 goes through | the same Undo line as the proof: `undo said: {"ok":false,"reason":"That couldn’t be completed just now."} …` |
| by hand: 150's slot taken off is refused | `AssertionError: expected true to be false` |
| a seeded 142's row first written by hand with NO slot: refused | `AssertionError: expected true to be false` |

- **The twin paths I checked, each with its test** (all in that file unless named):

| Path | What the rule asks | Test |
|---|---|---|
| "+ New squadron" through the door | the door writes the lowest free slot on the row | "made (slot 4) → Undo → Redo → Undo again" |
| Undo of "+ New squadron" | the row goes; the rule is not asked of a row taken away | the same test; and the Opus proof (both cases) |
| Redo of "+ New squadron" | the row comes back as recorded, with its slot — passes | the same test; "two made, the first undone last … both redone" |
| Undo and Redo with an older slotless row standing | neither is refused; the older row stays on its slot | "'+ New squadron' after it takes the slot above; its Undo and Redo go through" |
| A master admin's hand-made command | the same rule | "a master admin's hand-made command: refused …; (control) … with a free slot is saved" |
| Another device's change | the same rule — it is judged by the same gate | "another device's change: refused the same; (control) with a free slot it lands" |
| A squadron made by a seed (142, 149) | the seeds hold 1 and 2 in memory; a first stored write of that row must keep its slot | "142's row first written by hand with NO slot: refused"; "(control) … WITH its slot 1: saved" |
| A shared store's first boot | not a command — the rule is never asked; it writes slot 1 all the same | a pin added to `src/boot.test.ts` (27 green): the stored row equals `{ id: 'u142', num: '142', kind: 'sqn', slot: 1 }` |
| A row saved before tonight with no slot | reads its slot by the one fixed rule | "it reads its slot by the one fixed rule" |
| … rewritten with still no slot | never refused | "its row rewritten with still no slot (its number corrected by hand): saved" |
| … given the slot it reads, then that step undone | saved; the Undo puts the row back and is not refused | "the slot it reads written onto it by hand: saved; that step's Undo …" |
| … given another slot | refused (a standing squadron's slot never moves) | "another slot than the one it reads written onto it: refused" |

- **Tests of tonight's corrected, with the reason:**
  - `src/state/msq-s3-slots.test.ts` — "(control — the rows other tests make) a hand-made squadron with no slot still
    saves …" now expects a refusal (the Opus read's step 2). Renamed "a hand-made squadron with NO slot: refused,
    nothing saved — and the door's next squadron takes slot 4".
  - the same file, inside "a made squadron's slot changed by hand …" — it expected the slot TAKEN OFF 150's row to be
    saved. It now expects a refusal and the slot still on the row. Both corrections are written above the lines. 17
    green.
  - `src/state/reshape-piece-c-doors.test.ts` — its two hand-made squadrons now write slot 3 (a free one), so each
    still tests what it is about (a squadron with no admin; its control). 20 green.

### 3. A clash already stored blocks no later "+ New squadron" — DONE

- **Reader:** the Opus reader's finding 3.
- **The fault:** the rule (`state/units-model.ts slotBreach`) refused on ANY two squadrons kept on one slot after a
  command, not only a pair the command put there.
- **The fix:** a pair is a breach only where the two were not BOTH kept on that slot before the command. A third
  squadron written onto the clashing slot is still refused. The rule already had both sides, so it takes no new
  argument and `perms.ts` is unchanged but for its comment. (The read suggested "the ids this command writes"; that
  would still have blamed a command that only corrects the number of one of the two — tested.)
- **Files:** `src/state/units-model.ts`, `src/state/perms.ts` (comment), `docs/data-model.md` §11, `docs/file-map.md`.
- **Tests:** new file `src/state/msq-s3-slot-clash.test.ts`, 9 tests, all green now. Before the fix 5 failed:

| Test | Seen failing before the fix |
|---|---|
| (Opus proof) pure rule: a duplicate already in the store is blamed on a command that only adds a squadron on a free slot | `AssertionError: expected 'two squadrons on one starting slot (u…' to be null` |
| a squadron taken away beside the stored clash, or one of the two rewritten with its slot kept | `AssertionError: 153 taken away: expected 'two squadrons on one starting slot (u…' to be null` |
| the other half is untouched: a standing squadron's read slot still may not change | `AssertionError: expected 'two squadrons on one starting slot (u…' to match /starting slot changed/` |
| end to end: "+ New squadron" 153 is saved; its Undo and Redo go through | `AssertionError: 153 made: {"ok":false,"message":"This change could not be saved."}: expected false to be true` |
| one of the clashing two rewritten by hand, its slot kept | `AssertionError: {"ok":false,"reason":"invalid","message":"member-writes-own: two squadrons on one starting slot (umrldi1s0yq5q4q, uzz152)"}: expected false to be true` |

- **The twin paths, each with its test:** "+ New squadron" beside the clash, its Undo, its Redo (one test); a
  clashing row's number corrected by hand; a third squadron by hand onto the slot — refused; the clash mended by hand
  (the later one given the slot it reads) — saved; and one pin, next.
- **Pinned as it stands, for the database step (not changed):** with a clash stored, the Undo of the EARLIER clashing
  squadron's own "+ New squadron" is refused. Taking it away would hand its slot to the later one, whose colour would
  then change on every bell — the rule's other half. It cannot happen today: no command stores a clash. On a shared
  store the guard is the squadron table's unique slot column.

### 4. No two starting slots, one colour — DONE

- **Reader:** Astra's finding 2. **Ruling:** D2652 N2 b ("no two alike").
- **The fault:** a slot past the three drawn colours took a stepped hue; near hues round to one colour. Measured on
  the code as built: slots 15 and 312 were both `#BF7EED` (the first pair), and the 9,996 stepped slots made only 688
  different colours.
- **The fix** (`state/sqncolour.ts`): a slot's colour is the first of its candidates no lower slot has — its own hue
  at the lightness it had, then that hue lighter a step at a time, then the next hue steps the same way. Always worked
  out in slot order, so it does not depend on which slot is asked first. Over 1 to 9,999 the most ever needed is two
  further hue steps; the search is bounded at 64.
- **Slots 1 to 8 are unchanged** — `src/state/msq-s3-startcolours.test.ts` is untouched and green (3). In fact every
  slot below 312 keeps the colour it had; a colour changes only where a lower slot already had it.
- **Files:** `src/state/sqncolour.ts`, `docs/ui-contracts.md`, `docs/data-model.md`, `docs/file-map.md`.
- **Tests:** new file `src/state/msq-s3-startcolours-unique.test.ts`, 7 tests, all green now. Before the fix 3 of
  these failed:

| Test | Seen failing before the fix |
|---|---|
| (Astra's proof, first run here) every admitted starting slot has its own final RGB colour — slots 1 to 1,224 | `AssertionError: slots 15 and 312 both produce #BF7EED: expected true to be false` |
| the whole range, 1 to 9999: 9999 different colours | `AssertionError: expected 'slots 15 and 312 both produce #BF7EED' to be ''` |
| the first pair that clashed: the lower keeps its colour, the higher takes another | `AssertionError: expected '#BF7EED' not to be '#BF7EED'` |

  The other four passed before and after: the first eight by value; every stepped colour 4.5 to 1 or better on its
  box over the whole range; the same colours asked last-first in a fresh copy of the module (it passes before the fix
  too — the old rule had no order to depend on; it is there to hold the new one); a slot that is not one reads as the
  first.
- **Astra's read had not been run** (his sandbox was read-only). His predicted failure was right; the first clashing
  pair is 15 and 312, not the two he named.

### 5. A new sign-in carrying the master admin mark — DONE (small, inside the shared body)

- **Reader:** the Fable reader's A1. **Rulings:** D2251 ("… made or unmade a master admin" is told); D2952; D2319
  (the words).
- **The fault:** a new sign-in of a man already on the roster is read against "a member's" — but only the role was
  reset. Written with the master mark (no screen does; a master admin's hand-made `account.master` or
  `account.access`), it read as a member who already held the mark: saved, and he was told only "Made an admin of
  149".
- **The fix:** `state/acctlines.ts newSignInWas` drops the mark, and what rides with it, from the member's reading.
  The writer then writes "Made a master admin: full access to every squadron" — the line's ruled words, unchanged —
  beside "Made an admin of 149", and the gate owes both.
- **Files:** `src/state/acctlines.ts`, `docs/data-model.md` §11 (the `Notice` row), `docs/file-map.md`.
- **Tests:** new file `src/state/msq-signin-master-told.test.ts`, 10 tests, all green now. Before the fix 5 of the 9
  then written failed:

| Test | Seen failing before the fix |
|---|---|
| (Fable proof) Saber's hand-made `account.master` gives Merlin a NEW sign-in carrying the master mark … | `Error: expect(received).toSatisfy()` — "saved, a master admin, and never told so" |
| (Fable proof) the same by `account.access` | the same |
| (b) the "Made an admin of 149" line alone, the mark untold: refused | `AssertionError: expected true to be false` (it was saved) |
| (c) written through the doors' own writer: he reads both lines | `AssertionError: expected [ 'Made an admin of 149 · Saber' ] to deeply equal [ 'Made a master admin · Saber', …(1) ]` |
| the body: an admin's with the mark is read as a member's with no mark | `AssertionError: expected { id: 'a1', name: 'm', …(7) } to deeply equal { id: 'a1', name: 'm', …(3) }` |

  Passed before and after: the reader's control (the mark on an EXISTING sign-in with no line is refused); (a) no line
  at all is refused; the body's two unchanged cases. **Written after the fix, not seen failing:** "that step's Undo
  takes the sign-in and both unread lines away; its Redo puts all three back".
- **A slip of mine, corrected before the commit:** test (c) first expected "Made a master admin · Saber". The ruled
  words are "Made a master admin: full access to every squadron · Saber". The test now holds those; no word was
  changed in the app.

### 6. A new member sign-in given a right in the same command — DONE (one line of the writer)

- **Reader:** the Fable reader's A2 (the Opus reader names the same disagreement).
- **The fault:** the writer skipped every new sign-in the shared body handed back unchanged, before comparing
  anything. The gate reads that same row over the rows before the command and owes every right given with it. So the
  command was refused whole for a line the writer never wrote.
- **The fix:** `tellAccess` no longer skips it; it makes the gate's own comparison. A bare new sign-in of that kind
  differs in nothing and still tells nothing, so every door that exists writes what it wrote before.
- **Files:** `src/state/acctlines.ts`, `docs/file-map.md`.
- **Tests:** new file `src/state/msq-signin-right-told.test.ts`, 6 tests, all green now. Before the fix:

| Test | Seen failing before the fix |
|---|---|
| (Fable proof) as a MEMBER: saved, and he reads "Given View of 142 · Saber" | `AssertionError: expected { saved: false, …(2) } to deeply equal { saved: true, said: '', …(1) }` |
| its Undo and Redo (as first written, one test for the member) | `AssertionError: expected false to be true` — the command itself was refused |

  Passed before and after: the reader's ADMIN control; the gate still refusing the same rows with no line written; a
  bare member sign-in by hand through the writer and by the door "Add a sign-in" — saved, nobody told.
- **The twin paths:** refused without the line (test); its Undo (test); its Redo — see "Found, not fixed" 1; an admin
  sign-in with a right (the reader's control); a brand-new man made in the same command with a right — **not tested**:
  no door does it and a hand-made one needs a new person's whole set of rows. By reading, the writer's comparison and
  the gate's are now the same expression for him too.
- **Also re-run green:** `src/state/msq-signin-admin-told.test.ts` (23), `src/state/msq-s2-u2fix9-gate.test.ts` (39).

### 7. Untrue comments and words — DONE (no behaviour changes)

| Where | What it said | Now |
|---|---|---|
| `src/state/sqncolour.ts`, `GOLDEN` and the header | "the step that never lands twice on one hue"; "so no two slots ever land on one hue" | the step comes round every 30,000 steps, and near hues round to one colour long before; what keeps colours apart is the new rule |
| `src/state/belltap.ts`, over `lineSqn` | "One switched on: no number of either kind", as his rule | for the line's own number it is his rule (D2624); for a named man's HOME number it is the build's reading of the section's page — his D2654 E6 reads the other way; left as built, put to him |
| `docs/ui-contracts.md` | "the next two bullets are the rule as built" | three bullets, named; the same reading marked as a reading in the bell's bullet |
| `src/state/units-model.ts` | "no door makes a slotless row" | corrected with fix 2 — and now true for every command |
| `src/state/perms.ts`, the slot rule | "for anyone, a master admin's hand-made command … too" | true since fix 2 |
| `src/state/acctlines.ts newSignInWas` | "the two cannot disagree"; "a right given with it owes what it did before"; "the same sign-in as a member's" | corrected with fixes 5 and 6 |
| `src/ui/msq-s3-bell.test.tsx` | a pin crediting D2624 with what it does not say | corrected with fix 1 |

Not touched, because the reads filed them as tidiness, not as untrue: `lineSqnMark` having no caller in the app; the
two things named `SqnMark` in `topbits.tsx`; the colour recipe written twice in the stylesheet; a test that is always
true (`!id.startsWith(UNITPLACE_PFX)` — I kept the same form in the one line I added, to match its neighbours); one
sentence written in four places.

## What changes on screen — for the walkers

1. **The bell, one Show button switched on, or none.** A line from a squadron other than his home that still reaches
   him wears the grey squadron number after its name again — small grey box, straight after the bold name, before the
   date. No number column, no colour.
   - Hunter (home 142, Plan of 149): press "149" off under Show. A 149 input he is named in stays listed and says
     "149".
   - Saber as he starts (142 on, 149 and 150 off): a 149 or 150 input he is named in says "149" or "150".
   - Ranger (no Show row): as before — still "149".
   - With both of Hunter's switched off: the same grey "149".
2. **Unchanged, to confirm:** with two or more switched on, every line as tonight's build drew it. With 149 alone
   switched on, 149's own lines have no number.
3. **Nothing else can be seen.** Fixes 2, 3, 5 and 6 are refusals and lines of commands no screen sends. Fix 4 changes
   no colour below the 312th squadron ever made.

## Questions for him, in plain words

1. **Hunter switches 142 — his own squadron — off, and leaves only 149 on.** A 142 input that names him is still
   listed, among 149's lines, and it has no squadron number. Before tonight it had none either, but then every 149
   line said "149", so the two could be told apart; now neither says anything. Should that 142 line say "142" (grey,
   after the name)? I left it as it stands and pinned it. Nothing of his says a home line wears a number on a bell
   showing one squadron. (How often: only when a man with a Show row switches his own squadron off.)
2. **Not built, parked as the brief says:** the Fable reader's B2 (Hunter's home number after his name on Kestrel's
   one-squadron bell — two of his rulings disagree); Astra's finding 1 (a read line not answered when the sign-in is
   undone — no approved words); an off Show button's look; the last switched-on button's colour.

## Found, not fixed — for the host to file

1. **The Redo of "a new sign-in and a right, in one command" leaves the right out.** Undo takes the sign-in, the
   right and the line away. Redo puts the sign-in and the line back, but not the right: a restore puts a right back
   only where its account stands at that moment (`perms.ts restoreLeavesOut`, rule 2), and the account is itself being
   put back by the same Redo. So his bell would say "Given View of 142" and he would hold no View. It is the same for
   the ADMIN sign-in road that already saved before this round. No screen gives a sign-in and a right in one command,
   so nobody can reach it today. Pinned for both roles in `src/state/msq-signin-right-told.test.ts`. Whoever builds
   the first door that does both must settle it.
2. **With a slot clash stored, the Undo of the earlier clashing squadron is refused** — fix 3's pin, above. For the
   database step.

## Checks

- `npx tsc -b`, from `raptor-port/`: PASS (exit 0), after the last source change.
- `npm run lint:changed`, from `raptor-port/`: PASS (exit 0) — "Code check: no new finding (20575 changed files read
  against origin/main)". Run with every source change of the round in place.
- **NOT RUN:** the build, the full unit suite, any browser test, any walk (the checks lock was not mine); and
  `npm run docsize` — it was not on the list of commands I was allowed. This round adds to `docs/file-map.md`,
  `docs/ui-contracts.md`, `docs/data-model.md` and `docs/data-schema.md`, so the host should run it before the pull
  request's checks do.
- Each file below run alone, `npx vitest run <path>` from `raptor-port/`, at commit `d5f808458` (the last that changes
  source). 35 files, 556 tests, all green:

| File | Tests |
|---|---|
| `src/ui/msq-s3-bell-othersqn.test.tsx` (new, fix 1) | 10 passed |
| `src/ui/msq-s3-bell.test.tsx` (one pin corrected, fix 1) | 14 passed |
| `src/ui/msq-s3-colours.test.tsx` | 17 passed |
| `src/ui/msq-s3-asis.test.tsx` | 13 passed |
| `src/ui/msq-s3-asis-later.test.tsx` | 10 passed |
| `src/state/msq-s3-slot-required.test.ts` (new, fix 2) | 15 passed |
| `src/state/msq-s3-slot-clash.test.ts` (new, fix 3) | 9 passed |
| `src/state/msq-s3-slots.test.ts` (two pins corrected, fix 2) | 17 passed |
| `src/state/msq-s3-startcolours-unique.test.ts` (new, fix 4) | 7 passed |
| `src/state/msq-s3-startcolours.test.ts` (untouched) | 3 passed |
| `src/ui/msq-bell-show.test.tsx` | 6 passed |
| `src/ui/msq-bell-tap.test.ts` | 12 passed |
| `src/leavewar/msq-bell-audience.test.ts` | 8 passed |
| `src/leavewar/msq-bell-rights.test.ts` | 14 passed |
| `src/tracker/msq-bell-input-ask.test.tsx` | 3 passed |
| `src/tracker/msq-bell-recheck-after-ask.test.tsx` | 5 passed |
| `src/state/units.test.ts` | 22 passed |
| `src/state/units-model-dated.test.ts` | 12 passed |
| `src/state/units-place.test.ts` | 12 passed |
| `src/state/units-roster.test.ts` | 5 passed |
| `src/state/units-sqn-fixread.test.ts` | 14 passed |
| `src/state/units-sqn-fixread2.test.ts` | 34 passed |
| `src/state/units-sqn-fixread16.test.ts` | 7 passed |
| `src/state/units-sqn-guard.test.ts` | 17 passed |
| `src/state/units-switch.test.ts` | 8 passed |
| `src/state/perms.test.ts` | 104 passed |
| `src/state/perms-scan.test.ts` | 2 passed |
| `src/engine/inputs-readers.test.ts` | 7 passed |
| `src/state/msq-signin-admin-told.test.ts` | 23 passed |
| `src/state/msq-signin-master-told.test.ts` (new, fix 5) | 10 passed |
| `src/state/msq-signin-right-told.test.ts` (new, fix 6) | 6 passed |
| `src/state/reshape-piece-c-doors.test.ts` (its hand-made squadrons write a slot, fix 2) | 20 passed |
| `src/boot.test.ts` (one pin added, fix 2) | 27 passed |
| `src/ui/msq-s2-asis.test.tsx` (reads `lineSqnMark`) | 24 passed |
| `src/state/msq-s2-u2fix9-gate.test.ts` | 39 passed |

## The commits

| Commit | Fix |
|---|---|
| `25b2765d0` | 1 — the grey number a line from another squadron wore |
| `fa5321677` | 2 — a squadron's row always carries its starting slot |
| `6c087339e` | 3 — a clash already stored is blamed on no later command |
| `f33b0c768` | 4 — no two starting slots, one colour |
| `82effbeb7` | 5 — a new sign-in carrying the master admin mark |
| `467f09b9a` | 6 — a new member sign-in given a right in the same command |
| `d5f808458` | 7 — untrue comments and words |
| (this file's commit) | the report |
