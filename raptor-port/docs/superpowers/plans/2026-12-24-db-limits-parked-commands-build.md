# The parked commands: the build order — [DB-LIMITS-TEST] (chat 565, 24 Dec 26)

**Version 3, on paper; checked by a fresh Opus, its nine small points and the three sentences taken in (its report: `D:/raptor-work/565/reads/out/build-check.md`). Nothing is built before his yes to the design's one question (D4310).** By a fresh Opus, from the design and the points at its head. Version 2 was read by a fresh Opus and a fresh Fable, both blind (the Fable in Astra's seat, D3464): the right shape, serious gaps in how the held base values and the last stretch were ordered. The host's decisions on both reads: `D:/raptor-work/565/build-decisions.md`; the reports: `D:/raptor-work/565/reads/out/build-opus.md`, `build-fable.md`. This version follows them whole, but for two the writer showed to be wrong against the code: the marks of the refused `first-look` are not read, and the last stretch reads his marks once itself, before `proofHosts` holds them to the start. His private folder holds a base pin (seen by file name, 24 Dec).

---

## Part B: the build order, parts 1 to 4

**Rules.** Tests first, in part order. All paths are in `raptor-port/scripts/limits/`. "Point n" is a point at the design's head; "section n" is a section of the design. Section 7 holds both tables, section 6 the typed values and the endings. A **look** is a run of `bind` (letter A), `signin B` or `signin C` under his mark. Everything the first look does in memory stays byte for byte: lines, note, questions, sentence.

**His mark is written only after all four readers have read parts 0 to 4 and the change is in this branch's folder,** just before the sitting. The host takes it back by hand once `signin B` and `signin C` have both said `DONE` on the binding on file (point 16); the program itself knows only `until`. The branch does not go to `main` before the job is done.

### Approved entries

| Part | `limits-guard-live.mjs` | `limits-guard.mjs` |
|---|---|---|
| 0 (in) | none | `createGuard` / `attach` |
| 1 | `readPolicy` | none |
| 2 | **new** `import ./limits-local.mjs`; `proofHosts` | **new** `mayLook` |
| 3 | `readPolicy` | `createGuard` / `leave` |
| 4 | `browserSource` | none |

- The import goes straight after the `limits-shapes.mjs` one; `mayLook` straight after `browserMay`, nothing below it.
- Any other entry changing means stop, `structure` above all.

### Shapes used throughout
- **His mark**, `lists.looks`: `{by:'owner',date,until,words:{bind:['A'],signin:['B','C']},firstLook,relay,again?}`. The last two digests are those of the approvals on file. Any other key refuses. `until` is at most 6 Feb 27, 23:59:59.999 Singapore time (D4522). An `again` later than now refuses.
- **`again` counts** when the mark carries one and no binding is on file, or the binding's `saved` is earlier.
- **`look`** is one record, `{word,letter,cell,again,saved}`, made by `command` and handed on whole. `cell` is `none`, `fits` or `other`; `again` is whether it counts; `saved` is the binding's moment.
- **The binding** is today's form plus `saved` and `people` (rows, switched on, fingerprint). User ids and organisation are in lower case, the rest in his file's spelling. `C.email` is null unless it is his file's.
- **Time:** `Date.now()`, and `new Date(Date.now())` for a moment, never `io.now` or a bare `new Date()`. New tests fix the clock before 6 Feb 27; on the real clock they go red after that day.

### Part 1: name the right question
- **Touches:** `readPolicy.database`: name the question before its limit is tested, with `late` or `pages`.
- **Tests, and red today:** the reads' time runs out before the second question; a 22nd page of the list. The note blames the previous question, with `answer`.
- **Unchanged:** the code `FORM`; nothing is sent.
- **Check:** the first-look, fix, verdict and `limits-approved` files.

### Part 2: the hold, the mark, the table, the words

**Build in this order.**
1. **The hold,** `limits-lib.mjs`: a private `WeakMap` keyed by the store, because a run has two `io` objects over one store.
   - `holdBase(store,values)` sets the base fingerprint of those values and returns a release that removes only its own hold.
   - While held, `firstSettings` compares his file with the hold (`BASE_CHANGED` if it differs) and writes nothing.
   - `fresh` is untouched.
   - `export { validate, base }`, their texts unchanged, `base` imported under another name. The formula is never written twice.
2. **`limits-local.mjs`:** `madeKinds(store)`, today's owed list without the binding line and without what is only on his PC (the sign-in folders, the tools folder, the Windows sign-in entry): "made" means made at Microsoft (point 21), also used by `abandonLocal`; `lookMark(marks,look,now)`.
3. **`limits-privacy.mjs`:** the code `ALREADY_MADE`.
4. **`proofHosts(io,look,letter)`:**
   - Today's checks first, then the mark.
   - The answer also holds the mark, binding, real base pin and made list.
   - `looks` joins the marks compared at the last reading, or one taken back during the check passes.
   - Without a look on the real store: `NOT_APPROVED`.
5. **`mayLook(word,letter,facts)`:** pure; calls the named facts in rule order and returns the first code.
6. **`cellOf(values,binding)`,** `limits-live.mjs`: `validate` in a `try`. Malformed, or without a valid `saved` or `people`, is `other`. Never use `current(io)`: it refuses on the old pin.
7. **The front of `command`,** in this order:
   - The eight parked words, store unread: `signin-data`, `observe`, `before-record`, `readings`, `send`, `kit`, `round`, `remove`.
   - `first-look` on the real store: a wrong form is `ARGUMENTS`, otherwise `NOT_APPROVED`.
   - For `bind` and `signin` only: `store.get?.('lists')`. On the real store, or with a `looks` mark present, valid or not, it is a look; otherwise the old code runs.
   - The look's form (`ARGUMENTS`), then `mayLook`.

**The facts.**
- Rule 4 reads his file **once** and keeps the values.
- Rule 5 uses those values: the pin equals their fingerprint, or, for `bind` only, `again` counts. Then it sets the hold from the same values. No pin on file is `BASE_CHANGED` unless `again` counts for `bind`.
- Rule 6 runs `proofHosts` under the hold.
- Rule 7, for `signin`: no binding `NO_BINDING`; another cell, or `again` counting, `BINDING_MISMATCH`.

**The release.** One outer `try … finally` in `command`, from before `mayLook` to the very end; its `finally` is only `release?.()`, a local name.

Until parts 3 and 4, an allowed look ends `AWAITS_DESIGN` before any window.

**Traps.**
- `proofHosts` reads his marks last. Read everything new before that.
- Thirteen test files cut `command` out of the source, with few names supplied. Every new name stays inside the look branch, `finally` included. Take `mayLook` from the dynamic import.
- `const parked=` stays the cuts' anchor, with `!store.disk||` first in its check. Put new functions **above** it: a new `export` between `const personalSteps=` and `// 6b records` breaks a cut.
- The checker wants the text `liveIO(diskInputs(store),profiles)`. Call `diskInputs(store)` separately for the facts.
- The checker refuses `Object.keys(mark)`, `words[word]` and `labels[kind]` in `limits-local.mjs`. Take fields apart with `...rest` and test `rest` by its fingerprint (`Object.keys(rest)` is refused too); use a `Map` for the labels.
- In `limits-live.mjs`, never bind these names: `made user rows own pages item rights response steps current labels entity prior`.
- `limits-guard.mjs` may export functions only (6a9).

**Tests, and red today.**
- `mayLook`, rule by rule and cell by cell. Absent.
- The same **through `command`**: every refusing cell opens no window and saves nothing. No such cells.
- Each wrong field of the mark; a future `again`. Ignored.
- `proofHosts` differs when the mark, binding or made list changes. Same answer.
- The same for the base pin, under the hold. Absent today; after step 1 alone, the same answer.
- The refusal without a look on the real store. A made-up store stops at `HOSTS_CHANGED` first, so its `disk` turns true only after `hostKind`'s two readings of it. No refusal today.
- The hold: his file changed under it is refused; `base` is never written; another store is not held; a release removes only its own hold. Absent.
- After a refusal at rule 6, at rule 7, `AWAITS_DESIGN` and a throw, `firstSettings` refuses a changed file again.
- His file changed between rule 5 and rule 6 is refused.
- `holdBase` has one caller, in `command`.
- `ALREADY_MADE` prints as itself. `FAILED INTERNAL`.

**Existing tests that turn:**
- R2, R3 and R3b, as section 8 says. R2's harness gains `lookMark` and `mayLook`.
- 6a9 names `mayLook`.
- In "V6 the binding…", only the `parked` line: `bind` is no longer in it.

**Check:** the whole limits folder, through the PC's lock.

### Part 3: `bind`

**Touches.**
- `visit` and `proveFirst`: `look` after `flags`; the run's letter in place of `A`; `op` stays `prove`. `proveFirst`'s first `proofHosts` answer returns through `visit`, with the proposed binding and the note's words.
- A look path beside `proveDatabase`; `lookVerdict`, pure, above `const parked=`. It is asked for row 2 before the list, then for the rest.
- `readPolicy`: keeps `look`; the questions allowed (three for `bind`, one for `signin`, others `NOT_ON_READ_LIST`); the note.
- `leave`: any look, whatever its word, may be left with a binding on file (the tables' words come later).
- `tellOwner(letter,look)`, passed as a closure, since `signPage` hands on only the letter.
- `limits-local.mjs`: `base` leaves the write-once list.
- `command`'s ending, and the printer.

**The verdict** goes account by account: A's row then name, B's, then C's. `elsewhere` stands beside `absent` or `name` when the file's name sits on another row. With a binding that fits and no `again`: another organisation is `ORGANISATION A`; then user ids; then people; then, if only C's email changed, it saves anew.

**The note:** one state per letter, the failing reason in its place (`A enabled B name elsewhere C absent`); the email word; `saved` or `compared`.
- List words: rows up `added`, down `gone`; switched on up `enabled`, down `disabled`; both equal, `other`. They also stand when an older binding is replaced.
- Its moment goes on looks only: three tests compare the first look's whole note.
- `signin`'s note carries `look.saved`.
- `saved` means "about to save": the note comes first.

**The last stretch.** It sits in `finally`, after `close(true)`, only with no refusal and no failed closing, with **no `await`**:
1. The stop's word, from the window's handle **kept before the closing**. Afterwards `profileAt` gives nothing.
2. One reading of his marks, the binding, the pin and his file.
3. `proofHosts` against the start's answer. Nothing of his is read after it.
4. Decided from step 2:
   - the cell, `again` and `saved` are those in `look`;
   - the real pin equals the held one, or `again` counts.
   - Otherwise `FIRST_LOOK_CHANGED`, nothing saved. Any refusal or error in steps 2 and 3 is that code too. An email-only change stays in its cell and saves.
5. The base pin, if it changes.
6. The binding.

A raw store error in 5 or 6 becomes `PRIVATE`. If 6 fails after 5, `again` still counts: `signin` stays shut and the next `bind` mends it. `signin` runs steps 1 to 4 only.

This protects within one program. Between two consoles, what protects is the sealed window's folder, which one browser at a time should hold (not tested), and the save coming after the closing.

**The printer.** `command` has three `first-look` conditions; extend each to looks:
- `close`'s late-trip rule;
- the printer's "reason first";
- its one line for one failed closing.

The printer cannot tell a look from the old `bind` by its word, so put a flag in the completion record. A trip or failed closing in a good run is thrown as the look's own stop: the first as the error, others in `later`, nothing in `completions`. Drop a second entry with the same `cause` before throwing; a test: a trip while closing, in a window that will not close. Otherwise `DONE` prints first.

**His sentences** (drafted by one Opus, reviewed and settled by another, D4345). Each begins "A window has opened on your database's address." and ends as today, from "If Microsoft refuses a try". Between:
- *Admin:* "Sign in there as the test admin only. Signing in there as the member or the third account could add that account to the test environment."
- *B:* "Sign in there as the member only."
- *C:* "Sign in there as the third account only."

**Tests, and red today.**
- `lookVerdict`, row by row, with the malformed binding, other organisation and email-only rows. Absent.
- Whole runs, `bind` not open today:
  - before he adds C; saving; comparing; replacing, with the list words in the note.
  - email-only: `DONE`, saved.
  - a corrected admin name with `again`: `DONE`, new pin and binding on file, and the next `bind` needs no `again`. Without `again`: `BASE_CHANGED`.
- Section 6's first table, one run a row, and what is on file after: the note, `lookAddress` emptied, the folder's own records; binding and pin only on `DONE`.
- Section 6's second table, one run a row, and a pin saved without its binding. Today a trip while closing prints `DONE`, then `FAILED`.
- `again` taken back between `mayLook` and `proveFirst`; his file or the pin changed during a look: stopped, nothing saved.
- After every one of these endings, `firstSettings` refuses a changed file again.
- Two runs at once, with **two store objects over one record**: the later never writes over the earlier.
- `base` replaced on a real `privateStore` in a temporary folder. `NOT_APPROVED` today.
- `leave` with a binding on file: a look passes, the first look refuses. Today both refuse.
- `signin`'s half of `readPolicy`, no browser: one question allowed, two refused; the note's moment.
- `bind` in a real browser on stand-in servers, a binding already on file; one window a run.
- Writers counted: two for the binding (the rest of "V6 the binding…" turns here), three lines for `base`.

**The list.** New files call `part(n,run)`, so the old ten and their count stand. New rows get a table of their own.
- The run's harness gains the new names.
- The new rows and checks are section 8, item 2. The note rule needs its own form for looks: `OK` may stand beside another line only in the cases of section 6's second table.
  - "The time limits pass" needs its own rule for looks: `proofHosts` now reads the clock too.
- Time one run before choosing how many files.

**Unchanged:** `validate`, `approveSet`, `openProfile`, `browserMay`, `hostKind`, `signPage`, `finishSign`, `proveNote`.

**Check:** the window files alone; the whole folder; then take out each new check in turn, and a named test must go red.

### Part 4: `signin B`, `signin C`
- **Touches:** `browserSource`'s `context` and `profileIO`: skip `beforeRequired` for a proving window only. `lookVerdict`'s sign-in rows. Open the word.
- **Tests, and red today** (a visit for B or C ends `C_BEFORE_RECORD`):
  - B and C in a real browser: the order, then exactly one question; one window.
  - No binding, one of other settings, or `again` counting: no window. Already green from part 2; kept as a control, as is the last line here.
  - Another user, another organisation: the right letter on the line, in the note and on a trip.
  - Both runs in the list; neither writes the binding or the pin.
  - No open word reaches `session`, `databaseUsers` or `beforeRecord`.
- **Unchanged:** every other window of B or C still asks `beforeRequired`.
- **Check:** the whole folder, twice clean. The host compares the renewed entries with the table above. Then the four readers, parts 0 to 4 as one change; every brief names the hold as a loosened shared check (point 18).

### Stop and ask when
- an approved entry outside the table changes;
- a test not named here goes red, or an expected answer would have to change;
- a run lands in no row or cell;
- a good run needs another server, a Power Apps page, a fourth question, or a wait inside the last stretch;
- another new code seems needed;
- a fix fails once;
- anything needs his private file, the test's own folder or a real sign-in.

---

## As built (chats 574 and 576, 24 Dec 26): parts 1 to 4, and what the builder settled

For the four readers. Each is the builder's own decision where the order was silent.
1. **An old build folder counts as "made".** Point 21 names what is only on his PC: the sign-in folders, the tools folder and the Windows sign-in entry. The practice app's build is not in that list, so it still shuts the looks. Stricter, and it cannot exist before the accounts are bound.
2. **A malformed binding, or one with no saving moment, lets `again` count.** Otherwise a corrected admin name beside such a binding could never be put right.
3. **The kept base values are replaced, not refused, if the same store is held twice.** Only the newest hold's own release ends it. One program types one command, so it is a test's case.
4. **The outer `try … finally` stands round the whole rest of `command`,** whose lines keep their old indentation, so that the change shows only what changed. The checker ties `liveIO` and the kit's runner to the function named `command`, so its body could not move into a second function.
5. **The names in his mark's `words`** may be fewer than the design's, never others: the host can take one back by itself.
6. **Built in part 3:** the formula of a binding's settings is exported beside `validate` and `base`, not written twice; and an id of his file that is the database's own id for something else (a mistyped hosting app) ends `BINDING_MISMATCH A`, the note's last word `user`, saving nothing. The design's table had no row for it: without one, the saved binding would never fit his file again.

7. **A refusal that the browser would not take** is kept with what the closing finds, whenever in the run it was. A first look prints `DONE`, then `FAILED INTERNAL`. A look prints `FAILED INTERNAL` alone beside a note that says `OK`, and saves nothing: the second table's result for a window that will not close. It costs him one more run, never a wrong record.
8. **A change of his file while the window is open** can end `BINDING_MISMATCH A` with no word in the note, as in the first look. A real mismatch always has its words beside it.
9. **The list for the looks** is a file of its own (`limits-looks-list.test.mjs`): the first look's 50 events and six that only a look has, after every reading of the five runs of the sitting, in 23 part files. His marks are read last of all. For the pin, the binding and what is made, the last moment that counts is that file's own last reading, a few readings earlier, with no wait between.
10. **What each new check is for was tried:** every one of them was taken out in turn, in memory only, and a named test went red. The first try showed one that no test held (the place is judged before the list of users is asked for), and it has its test now (Z7a).

Approved entries renewed: `readPolicy` (parts 1 and 3), `proofHosts`, `createGuard / leave`, `browserSource`, the import of `limits-local.mjs` (new), `mayLook` (new). None outside the table changed. Tests that turned: those the order names. **Two more had their cut moved, not what they expect,** because they read the program's text by its shape: `astra1-fix6read-412` (the end of `command` now has the outer `finally`) and K2 of `limits-first-look-kinds` (its table now ends at `mayLook`, not at `createGuard`). The order had not named them; D4303 wants them told.

**In part 3** the first of those two also got the name `look` (none) handed in, because the command's closing piece, which it runs by itself, now names it. "V6 the binding is written in one place" now expects two places, as the order says: the old command, and a look's last act. It also counts the three lines that write `base`. No other existing test was changed; the first look's list lends its made-up run to the looks, its fifty rows as they were.

**Mended after the last two readers of the fixes** (chat 592, 25 Dec 26). Whether his word `again` still counts is asked twice in a run, both times with the moment of the start: a clock that only moved on stopped a good `bind` after his sign-in. `proveFirst` holds its first `proofHosts` answer to the one that the table was given, for the two words of the practice tables too: a change in between stops the run before a window opens. A binding whose people's fingerprint is a list, not text, is of other settings.
