# The parked commands: the build order — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

By a fresh Opus, from the design and the 17 points at its head (**P** is a point's number); the host confirmed its first item in the code and took both items in as points 18 and 19. **Not read yet by the two readers an important plan needs (D4340); nothing is built before that and before his yes (D4310).**

---

## Part B: build order, parts 1 to 4

### Two things for the host first

**1. P4 leaves a gap that stops the build.** The base pin now changes only at the end of `bind`. But `proofHosts`, `hostKind`, `readPolicy` and `sameSettings` all call `firstSettings`, which throws `BASE_CHANGED` while the old pin stands. So a corrected admin name with `again` could never open a window. `firstSettings` also writes a missing pin itself, even in a run that is then refused.

*My settlement, in `limits-lib.mjs` (no approved entry):*
- A private `WeakMap` keyed by the store holds the base fingerprint fixed at the start of a look. It must be keyed by the store because `liveReads` and `liveIO` use two different `io` objects.
- While it is set, `firstSettings` compares his file with that fingerprint and writes nothing.
- `command` sets it once rule 5 passes, and clears it in `finally`.
- `proofHosts` holds the real pin in its answer, so a pin changed during the run still stops it.

This loosens a shared check, so please put it in the design and in the readers' brief.

**2. The note is written before the save (section 6).** So `saved` in a note means "about to save". Only the binding on file proves it. The agent reads `saved` or `compared` only beside a `DONE`.

### P11: every approved entry, by part

| Part | `limits-guard-live.mjs` | `limits-guard.mjs` |
|---|---|---|
| 0 (in) | none | `createGuard` / `attach` |
| 1 | `readPolicy` | none |
| 2 | **new** `import ./limits-local.mjs`; `proofHosts` | **new** `mayLook` |
| 3 | `readPolicy` | `createGuard` / `leave` |
| 4 | `browserSource` | none |

Six entries are renewed or added in parts 1 to 4. I tried both new lines in memory against the real checker: it refuses only those lines, and the general lists pass them.

- Put the import straight after the `limits-shapes.mjs` one, and `mayLook` straight after `browserMay` with nothing below it. Otherwise a neighbour's entry changes.
- `structure`, `signPage`, `finishSign`, `proveNote`, `hostKind`, `beforeRequired` and every other import stay as they are.

### Choices settled
- **`limits-local.mjs`** gains `madeKinds(store)` and `lookMark(marks,look,now)`; the one new import serves both. Use a `Map` for the labels: the checker refuses today's `labels[kind]` in that file.
- **His mark:** `{by:'owner',date,until,words:{bind:['A'],signin:['B','C']},firstLook,relay,again?}`, the last two digests being those of the approvals on file. Another key refuses. `until` is at most 7 Jan 27, 23:59:59.999 Singapore time. An `again` later than now refuses (P2).
- **Clock:** `Date.now()`, which the list test fakes.
- **`mayLook(word,letter,facts)`** is pure. `facts` are named functions, called in rule order. Export a function only (6a9).
- **`signin`:** no binding is `NO_BINDING`; `again` counting is `BINDING_MISMATCH` (P3); a changed base value is `BASE_CHANGED`.
- **Something made during a run** is `FIRST_LOOK_CHANGED`; before it, `ALREADY_MADE`.
- **`lookVerdict`**, exported from `limits-live.mjs`, is pure. It is called for row 2 before the list is asked, then for the rest.
- **Binding:** user ids and organisation in lower case, the rest in his file's spelling.
- **Note:** one state per letter, the failing reason in its place: `A enabled B name elsewhere C absent`. Then the email word, then `saved` or `compared`. For the list: row count up `added`, down `gone`; switched-on count up `enabled`, down `disabled`; both equal, `other`.
- **The note's moment** goes on new looks only: three tests compare the first look's whole note. For `signin`, `readPolicy` takes the binding's `saved` when it is made, so nothing is read after the last check.

### Part 1: O2
- **Touches:** `readPolicy.database`.
- **Tests first:** the reads' time runs out before the second question; a 22nd page of the list. Red: the note blames the previous question, with `answer`.
- **Unchanged:** the code stays `FORM`; nothing is sent.
- **Check:** the first-look, fix, verdict and `limits-approved` files.

### Part 2: mark, table, words
- **Touches:** the two helpers; `abandonLocal` (uses `madeKinds`); `proofHosts(io,look,letter)`; `mayLook`; `ALREADY_MADE` in `limits-privacy.mjs`; the front of `command`.
- **Order in `command`:** the eight parked words, store unread; the form; `first-look` on the real store, `NOT_APPROVED`; the marks, read once; `mayLook`.
- **Until parts 3 and 4,** an allowed look ends `AWAITS_DESIGN`, never in the old code.
- **Tests first:**
  - `mayLook`, rule by rule and cell by cell. Red: absent.
  - Every wrong field of the mark; a future `again`. Red: ignored.
  - `proofHosts` differs when the mark, binding, base pin or made list changes. Red: same answer.
  - `ALREADY_MADE` prints as itself. Red: `FAILED INTERNAL`.
  - R2, R3, R3b turned; the parked words open nothing.
- **Traps:**
  - `proofHosts` reads the marks last; read everything new before that, or V6's control fails.
  - Its present checks come first: R8 expects `HOSTS_CHANGED`.
  - P12: take `mayLook` from the dynamic import, inside the branch for the real store or a present mark. Tests that cut `command` out know no new name.
- **Byte for byte:** `abandon-local`'s lines and order; the old steps in memory.
- **Check:** the whole limits folder, through the PC's lock.

### Part 3: `bind`
- **Touches:**
  - `visit` and `proveFirst`: a `look` argument after `flags`; the run's letter for the fixed `A`; `op` stays `prove`.
  - A look path beside `proveDatabase`; `lookVerdict`.
  - `readPolicy` (look, allowed questions, note); `leave` (P10).
  - `tellOwner(letter,look)`, passed as a closure, since `signPage` hands on the letter only.
  - `firstSettings` as above; `base` off the write-once list.
  - `command` and its printer.
- **The last stretch,** after the closing in `finally`, only with no refusal and no failed closing, and with no `await` inside:
  1. The stop's word.
  2. `proofHosts` compared with the start.
  3. "None, fits or anew" decided again (P5). If it differs from the note, `FIRST_LOOK_CHANGED`.
  4. The base pin, if it changes.
  5. The binding.

  A raw store error in 4 or 5 becomes `PRIVATE` (P6).
- **If 4 succeeds and 5 fails,** the new pin stands beside the old binding. `again` still counts, so the next `bind` mends it and `signin` stays shut. Give this its own test.
- **Printer trap:** today a trip while closing prints `DONE`, then `FAILED`. A look throws that trip as its own stop, further ones in `later`, nothing in `command.completions`. A look already refused prints its reason first, as the first look does.
- **Tests first:**
  - `lookVerdict`, row by row, in P7's order, with P8's rows: malformed binding, organisation differs, only C's email changed. Red: absent.
  - Section 6's first table, one run a row, and what is on file after: the note, `lookAddress` emptied, the window's folder records; the binding and pin only on `DONE`.
  - Section 6's second table, one run a row. Red: `DONE`, then `FAILED`.
  - Two runs at once: the later cannot write over the earlier.
  - Replacing an older binding names the difference in the note (P2).
  - `again` counts once; a corrected base value opens with it and is `BASE_CHANGED` without.
  - Writers counted: two for the binding, three lines for `base` (P13).
  - The list: `part(n,run)` in new files, so the old ten and their count stand. Time one run before choosing how many files.
- **Byte for byte:** the first look in memory (lines, note fields, questions, sentence); `validate`; `approveSet`; `openProfile`; `browserMay`.
- **Check:** the window files alone; the whole folder; then take out each new check in turn, and a named test must go red.

### Part 4: `signin B`, `signin C`
- **Touches:** `browserSource`'s `context` and `profileIO` (skip `beforeRequired` for a proving window only); `lookVerdict`'s sign-in rows; the one-question list; `tellOwner`'s two sentences.
- **Tests first:**
  - B and C in a real browser on stand-in servers: the order, then exactly one question. Red: `C_BEFORE_RECORD`.
  - The other two questions, asked in B's window, are refused unsent: `NOT_ON_READ_LIST`.
  - No binding, one of other settings, or `again` counting: no window.
  - The note carries the binding's `saved` moment.
  - Another user or organisation: the right letter on the line, in the note and on a trip.
  - Both runs in the list; neither ever writes the binding or the pin.
  - O1: no open word reaches `session`, `databaseUsers` or `beforeRecord`.
- **Unchanged:** every other window of B or C still asks `beforeRequired` (P14).
- **Check:** the whole folder, twice clean. The host compares the renewed entries with the table above. Then the four readers, parts 0 to 4 as one change.

### Stop and ask when
- an approved entry not in the table changes, `structure` above all;
- a test section 8 does not name goes red, or an expected answer would have to change;
- a run lands in no row or cell;
- a good run needs another server, a Power Apps page, a fourth question, or a wait inside the last stretch;
- another new code seems needed;
- a fix fails once;
- anything needs his private file, the test's own folder or a real sign-in.

**Not the builder's:** the approval script (P15), taking back the mark (P16) and the look at the private folder (P17) are the host's.

**Checked for this version:** the design's head, the check report, the code again, and the checker on four planted texts in memory (no file changed, no browser). The base-pin gap comes from reading the code; I did not run it. The Microsoft pages line is as I sent it before; none was opened again.
