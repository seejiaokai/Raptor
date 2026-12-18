# Fix report: a document attached after the drawer failed to open

Model: Fable 5.2 (claude-fable-5-2), a fresh helper. Nothing committed, pushed or switched.

Status: READY FOR INDEPENDENT REVIEW

## Files changed (two, as briefed)

- `raptor-port/src/state/docs.ts`
- `raptor-port/src/state/docs-failed-drawer.test.ts` (three cases added; the three existing cases and their assertions untouched)

## What changed in docs.ts, per step

1. **An explicit failed state.** New module variable `durableFailed` (boolean, starts false), with a comment saying why: after a failure `durable` is null exactly as in intentional memory-only, so this flag is the only thing telling the two apart. `docBoot` sets it to false on every call, before the `if (!store) return`, so `docBoot(null)` is always silent and a later boot never inherits an earlier drawer's failure.
2. **Set on both failures.**
   - Immediate: `if (!late) { durable = null; durableFailed = true; return }`
   - Late rejection of a slow opening: `() => { if (durable === store) { durable = null; durableFailed = true } }` — inside the existing `durable === store` guard, so a drawer replaced meanwhile marks nothing.
   - The slow-but-successful path is byte-for-byte as it was (`if (durable !== store) return; fill(r, false); onLate?.()`).
3. **docAdd warns once.** An `else if (durableFailed)` branch after the existing `if (durable) { … }` write-through: calls the existing `onDurableError` with `{ id, ...rec }` (the same DocRec shape the write-failure path passes), once per upload. No new words, no new callback; `boot.ts` not touched.
4. No other edits: no renames, refactors or tidying. `docs.test.ts` and `storage/docstore` not touched.

## Tests added to docs-failed-drawer.test.ts

- a slow drawer that opens late after all: the later upload is written to the drawer and no warning fires;
- a failed drawer followed by a new boot with a working drawer: the upload saves, no warning (the reset);
- a slow drawer replaced by `docBoot(null)` before it fails: its late failure does not mark the new state failed, no warning (the guard).

## Checks

Working directory: `D:\raptor-work\chats\Raptor\elegant-robinson-774e36\raptor-port`

- `npx vitest run src/state/docs-failed-drawer.test.ts src/state/docs.test.ts` — PASS: 2 files passed (2), 20 tests passed (20), 0 failed. All 6 cases in the failed-drawer file pass (the 3 original, of which 2 failed before the fix, plus 3 new). Raw output: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest.txt`
- `npx vitest run src/storage` — NOT RUN: the change does not touch docstore or anything under `src/storage`.
- Full suite, build, lint:changed — NOT RUN (as briefed).

## Unsure of / for the host to note

- **I did not watch the two original tests fail first-hand**; I took the brief's "2 fail today" as given and went straight to the fix. If the evidence sheet needs the before-run, stash the docs.ts change and rerun.
- **The warning's existing words** (wired in `boot.ts`, which I did not open) were written for a dropped write. They now also show when the drawer never opened. Worth one look that the words still read true in that case — a wording question, not changed here.
- **While a slow drawer is still opening** (neither opened nor failed), `docAdd` still calls `put` on it as before; if that drawer then fails for good, whether that earlier upload gets a warning depends on docstore's `put` rejecting. Not changed and not tested here — outside the reviewer's steps.
- `git status` shows other uncommitted changes that are not mine and that I left alone: `src/powerapps/refusals.test.ts`, `src/powerapps/refusals.ts`, `src/powerapps/vite-plugin.ts`.

Open items: none blocking. Readings: none.

---

# Round 2 — the never-answering drawer

(Written here in round 3: the round 2 append was refused by the shell guard and I did not notice before handing back, so until now this file held round 1 only. The round 2 hand-back message carried the same facts. Round 2 is committed by the host as ccf50bdf2.)

Model: Fable 5.2 (claude-fable-5-2), the same helper. Only the same two files touched; nothing committed by me.

## Test first — watched it fail

Four cases added to `raptor-port/src/state/docs-failed-drawer.test.ts`, group "a save the drawer never confirms" (fake timers, real ones put back after each case). Before any change to docs.ts:

- `npx vitest run src/state/docs-failed-drawer.test.ts` — 1 failed | 9 passed (10):
  `FAIL … > a save the drawer never confirms > warns once when the save is still unconfirmed after the limit`
  `AssertionError: the person is told it may not be kept: expected [] to deeply equal [ Array(1) ]`
- The other three new cases passed before the change too, as expected: they guard against overdoing it (put resolves at 1 s → silent and no timer left; put rejects after the limit warned → still one warning; put rejects at once → one warning, no timer).
- Raw output: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r2-before.txt`

## What changed in docs.ts

- Local constant `DOC_PUT_LIMIT_MS = 10_000`, its comment naming `storage/docstore.ts OPEN_LIMIT_MS` (checked: 10000) as the reason for its size. No import from src/storage.
- In `docAdd`'s write-through: `fail` warns at most once per upload; when `put` returns a promise a timer calls `fail` at the limit and is cleared the moment the put settles, either way; a rejection still warns. The listening changed from `p.catch(fail)` to `p.then(clear, clear-and-fail)`.

## Checks

- `npx vitest run src/state/docs.test.ts src/state/docs-failed-drawer.test.ts src/storage` — PASS: 17 files, 261 tests, 0 failed. Raw: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r2-after.txt`

## Notes

- A slow drawer that opens more than 10 s after an upload gives a cautious early warning though the file is kept (accepted by the brief).
- In the never-answering case the warning comes 10 s after the attach; a reload inside those 10 s is still untold.
- A put still pending when a later `docBoot` replaces the drawer keeps its timer and warns through whichever callback is current then (as the rejection path always did).

---

# Round 3

Model: Fable 5.2 (claude-fable-5-2), the same helper. Project files touched: only `raptor-port/src/state/docs.ts` and `raptor-port/src/state/docs-failed-drawer.test.ts`. Nothing committed. No new on-screen words.

Status: A — READY FOR INDEPENDENT REVIEW. B — REPRODUCED (the finding is real), nothing fixed, nothing added to the project.

## A — an earlier start-up's answer changed the drawer in use (fixed, red first)

### Tests first — watched them fail

Three cases added, group "an earlier drawer answering after a later one replaced it". Before any change to docs.ts, `npx vitest run src/state/docs-failed-drawer.test.ts` gave 2 failed | 11 passed (13):

1. The reviewer's sequence (docBoot(A) still opening; docBoot(B) healthy completes; A's opening rejects on the immediate path; docAdd):
   `FAIL … > an earlier drawer answering after a later one replaced it > its opening failing late leaves the new drawer in use: the upload is saved, no warning`
   `AssertionError: written to the drawer in use: expected [] to deeply equal [ Array(1) ]`
2. **A second fault of the same family, found while checking fill() as asked:** an earlier boot whose opening SUCCEEDS after it was replaced still put its files in the cache — the last line of docBoot, `fill(rows, true)`, had no guard at all (and it overwrites):
   `FAIL … > its opening succeeding late puts none of its files in memory`
   `AssertionError: expected { name: 'old.png', …(3) } to be null`
3. The `late` path (a slow drawer replaced, then opening late after all): passed before the change — CONFIRMED that the existing `durable !== store` guard covers it; neither the cache is filled nor the screens told. Kept as a pin.

Raw output: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r3-before.txt`

### The fix

- New module count `bootCount`; each `docBoot` takes `const boot = ++bootCount` (before the `if (!store) return`, so a `docBoot(null)` also ends an earlier boot).
- After the awaited `store.load()`, both ways out check `if (boot !== bootCount) return`: at the top of the `catch` (so a stale failure neither clears `durable` nor sets `durableFailed`, and a stale slow drawer attaches no late handlers), and before the final `fill(rows, true)`.
- Why a count and not `durable === store`: the same drawer object booted twice is still two boots; with the identity guard the first boot's failure would still knock out the second. The comment on `bootCount` says so.
- The two late handlers keep their `durable !== store` / `durable === store` guards exactly as they were (round 1's instruction). They are now only ever attached by a boot that was current when its load answered.

### Checks

Working directory: `D:\raptor-work\chats\Raptor\elegant-robinson-774e36\raptor-port`

- `npx vitest run src/state src/storage` — PASS: 195 files passed (195); 1993 tests passed, 1 expected fail (1994), 0 failed. The one "expected fail" is a test the suite itself marks as expected to fail; not mine, not in the document files. Raw: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r3-after.txt`
- `docs-failed-drawer.test.ts` now holds 13 cases, all green.
- Full suite, build, lint:changed, the running app — NOT RUN.

### Unsure of

- One narrow leftover, not changed: the late handlers still go by drawer identity. If the SAME drawer object is booted twice and the first boot had already gone down the slow path, its late answer is taken as the second boot's. The app boots one drawer once, so I left the handlers as instructed; moving them to the count is a one-line change each if a reader wants it.

## B — another refusal can hide the document warning (reproduced; NOT fixed)

Throwaway files, all in the scratch folder, none in the project:
- `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\round3b\b-repro.test.ts`
- `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\round3b\vitest.b.config.ts`
- output: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\round3b\b-output.txt`
- run from raptor-port: `npx vitest run --silent=false --reporter=verbose --config "C:/Users/User/AppData/Local/Temp/claude/s/210976006086/scratchpad/round3b/vitest.b.config.ts" b-repro.test.ts` — 4 passed (4).

It uses the real note (`ui/toast.ts`), the real Document control (`DocField`, rendered in jsdom as `docfield-open.test.tsx` does), the real document store with a drawer that fails to open, and the warning wired with boot.ts's words exactly. Files picked through the hidden file box in one selection.

### Result: PROVEN

Drawer failed, one selection of [valid photo, photo over 8 MB]:
- both notes are raised, in order: first "Couldn't save that document: your browser storage may be full, so it may not be here after a reload." then "That file is over 8 MB — attach a smaller photo or PDF";
- the valid photo IS attached (one chip);
- what is left on screen is only: **"That file is over 8 MB — attach a smaller photo or PDF"** (amber). The document warning was replaced in the same instant and is never seen. The person is told about the file that was refused and not about the file that was accepted and will be gone after a reload.

The other order, [photo over 8 MB, valid photo]: the reverse — only "Couldn't save that document: …" is left, and the over-8-MB refusal is the one never seen (so the person may think both were attached; less harmful, the chip count shows one).

Wider than this one pair: the note is one box whose words are replaced, so ANY note raised while the document warning is showing takes its place — a second refused file of any kind ("That file is not a photo or a PDF"), or whatever the window says next. And in round 2's case (a save unconfirmed after 10 s) the warning arrives 10 s later, by itself, and replaces whatever note is up then, or is replaced by the next.

### Would the existing toastBatch keep both? YES

Dispatching the same selection inside `HOOKS.toastBatch` (what wrapping the forEach would do) gives ONE note carrying both. Word for word:

- [valid photo, photo over 8 MB]:
  **"Couldn't save that document: your browser storage may be full, so it may not be here after a reload. · That file is over 8 MB — attach a smaller photo or PDF"**
  drawn as the grey refusal note: "Couldn't save that document:" in bold, everything after it — the over-8-MB sentence included — in the quieter words.
- [photo over 8 MB, valid photo]:
  **"That file is over 8 MB — attach a smaller photo or PDF · Couldn't save that document: your browser storage may be full, so it may not be here after a reload."**
  drawn as a plain AMBER note, no bold lead and no "no entry" sign — the batch gives the two kinds equal rank and the first said wins, so here the document warning loses its own look.

Things the host should weigh before this goes to him (it is a new combined line on screen, so his look first, as you said):
- the joined line reads as two sentences held by a dot, and its look depends on which file came first in the selection;
- the batch says a repeated note once, so three files that all fail to save give one "Couldn't save that document" with no count — it does not say which file or how many;
- wrapping the forEach only cures notes raised in that same instant. The 10 s late warning of round 2 is raised later, outside any batch, so it can still be replaced by, or replace, another note. A cure for that is a different design (a warning that stays, or a mark on the chip), not a batch;
- the words "your browser storage may be full" are not true for a drawer that never opened or never answered (raised in rounds 1 and 2; still his to look at).

## For the host, across the three rounds

- The fix was never looked at in the running app by me; the walk is the check.
- Round 2's section was missing from this file until now (see its first paragraph).
- A preview server is running, per the edit hook; none of this is visible in it without a drawer that fails, so I opened nothing there.

Open items: B is a real finding waiting for a design and his look. Readings: none.

---

# Round 4

Model: Fable 5.2 (claude-fable-5-2), the same helper. Nothing committed. No new on-screen words. Files touched, all on the allowed list:

- `raptor-port/src/state/docs.ts`
- `raptor-port/src/state/docs-failed-drawer.test.ts`
- `raptor-port/src/state/store.ts` (the one seed call)
- `raptor-port/src/storage/boot.ts`
- `raptor-port/src/storage/boot.test.ts`

Status: READY FOR INDEPENDENT REVIEW

## Counts, the named set

`npx vitest run src/state src/storage src/ui/docfield-open.test.tsx src/ui/batch2.test.tsx`, from raptor-port:

- BEFORE any round 4 change: 197 files passed; 2070 tests passed, 1 expected fail (2071), 0 failed.
- AFTER: 197 files passed; 2082 tests passed, 1 expected fail (2083), 0 failed.
- The 12 more are this round's new cases (11 in docs-failed-drawer.test.ts, 1 in boot.test.ts). The one "expected fail" is the suite's own, there before and after.
- Raw: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r4-baseline.txt`, `…\fable-docs-vitest-r4-before.txt` (the red run), `…\fable-docs-vitest-r4-after.txt`.

## Red first — all 12 new cases watched failing

`npx vitest run src/state/docs-failed-drawer.test.ts src/storage/boot.test.ts` before any source change: 12 failed | 28 passed (40). One failure line each:

(a)
1. "an upload while the drawer is still opening warns at once, before any wait" — `AssertionError: told at once: expected [] to deeply equal [ Array(1) ]`
2. "once the drawer has opened after all, a new upload is silent again" — `AssertionError: expected [] to deeply equal [ Array(1) ]` (the first upload, made while opening, was not told)
3. "counts the writes not yet confirmed, for the leave-page guard" — `TypeError: docWritesWaiting is not a function`
4. "a refused write stops counting too" — `TypeError: docWritesWaiting is not a function`
5. boot.test.ts "beforeunload prompts while a document write is not yet confirmed, and not once it has landed" — `AssertionError: expected "vi.fn()" to be called at least once`

(b)
6. "the same drawer started twice: the first start failing late does not take the drawer away" — `AssertionError: still written to the drawer: expected [] to deeply equal [ Array(1) ]`
7. "the same drawer started twice: the first start opening late fills nothing and tells no screen" — `AssertionError: expected { name: 'old.png', …(3) } to be null`

(c)
8. "a write still waiting when the app starts its drawer again never warns the new start, and leaves no wait" — `AssertionError: the old wait is gone: expected 1 to be +0`
9. "nor when the old write is refused afterwards" — `AssertionError: expected [ { …(5) } ] to deeply equal []` (the new start's callback was called)
10. "nor when the next start has no drawer at all" — `AssertionError: expected 1 to be +0` (a timer left)

(d)
11. "a quiet add (the demo seed) never warns, with the drawer failed or still opening; a person's upload still does" — `AssertionError: expected [ { …(5) } ] to deeply equal []`
12. "the app's first start seeds its demo certificates without a warning" — `AssertionError: expected [ { …(5) }, { …(5) }, { …(5) }, …(3) ] to deeply equal []` (the real `initStore()` on fresh data raised six or more warnings with a failed drawer — the reader's finding, reproduced through the app's own start)

## What changed, per finding

### (a) an upload while the drawer is still opening

- `docs.ts`: new mark `durableOpening` — set when start-up stopped waiting and attached the late handlers, cleared when that opening succeeds or fails, reset by every `docBoot`. While it stands, `docAdd` raises the existing warning at once for that upload (after queueing the write as before). The once-only guard from round 2 means the 10 s wait and a later refusal add nothing for the same upload. Once the drawer has opened, uploads are silent again.
- `docs.ts`: a count of the current boot's unconfirmed writes, read through new export `docWritesWaiting()`. Up when a put is made, down when it settles either way (a refused write was told; holding the page for it would hold it for ever).
- `storage/boot.ts` `guardUnload`: the same "are you sure?" is asked while `docWritesWaiting()` is above 0, beside the two text-save states it already asks for. Signature unchanged (main.tsx calls it as before); it imports the count from `state/docs` — a new value import from storage into state. `storage/docstore.ts` already imports that file's types, and `state/docs.ts` imports nothing, so there is no cycle.

### (b) the late handlers go by the boot's number

- Both late handlers now check the captured boot number against the current one before touching the drawer, the failed mark, the opening mark, the cache or `onLate`. The `durable === store` checks are gone from them — replaced, not added to, since the number covers every case the identity check did (the round 1 case "a slow drawer replaced before it fails" still passes). This also closes the leftover I named in round 3.

### (c) a write's warning belongs to its own boot

- `docAdd` captures the boot number and that boot's callback when the upload is made; its warning uses that callback and does nothing once a later boot has begun.
- `docBoot` clears every outstanding wait and zeroes the count, so nothing of an earlier boot is left ticking or holding the page. An old write that settles later takes nothing off the new boot's count.

### (d) the demo seed's adds are quiet

- `docAdd(file, opts?: { quiet?: boolean })`. A quiet add is stored and written through like any file, but never warns (failed, opening, refused, or unconfirmed), keeps no wait and is not counted for the leave-page guard. It still listens for a refusal, only so the refusal is not an unhandled one.
- `store.ts`: the one call becomes `seedDemoMedical(f => docAdd(f, { quiet: true }))`. `demoseed.ts` itself is unchanged. Every other caller of `docAdd` is unchanged and warns as before.

## One existing test's SET-UP changed — please read this

Round 2's group "a save the drawer never confirms" used a drawer whose opening never settles. By (a)(1) an upload behind such a drawer is now told at once, so that group's first case ("nothing before the limit, once at it") can no longer be true of that drawer. I changed only the group's helper: it now builds a drawer that OPENED and then stops answering its writes. No assertion in the group was changed, and all four still pass. The never-opening drawer — the walk's original case — is now held by the new case "warns at once, before any wait". This is an intended change of expected behaviour that traces to (a)(1); the helper's comment says so.

## Checks

Working directory: `D:\raptor-work\chats\Raptor\elegant-robinson-774e36\raptor-port`

- `npx vitest run src/state src/storage src/ui/docfield-open.test.tsx src/ui/batch2.test.tsx` — PASS, counts above.
- Full suite, `npm run build` (the real type check), `npm run lint:changed`, the running app — NOT RUN. The type check matters here more than in earlier rounds: `docAdd` gained a second argument and `storage/boot.ts` a new import. Vitest does not type-check, so the build is the host's to run.

## Unsure of / for the host to weigh

1. **A drawer that never answers now asks "Leave site?" on every leave, for the rest of that visit**, once a person has attached one file: the write never settles, so the count never returns to 0. That is true to the facts (the file is not saved) and is what (a)(2) asks for, but it is a prompt a desktop person will meet every time they close or reload the tab. A drawer that FAILED to open makes no write, so it never prompts (the person was told at the attach).
2. **The browser's prompt is the browser's own words** — no new words of ours — but it is a thing a person will newly see in this case. Flagging it in case it counts as something he should be shown first.
3. **An upload while opening is warned even when the drawer opens a moment later and the file is kept** — accepted by the brief; the words say "may not".
4. **"your browser storage may be full"** is still untrue for the opening, failed and never-answering cases (raised every round; his to look at).
5. **After a second `docBoot`, an earlier boot's unconfirmed upload is forgotten entirely**: no warning, no hold on the page. That is what (c) asks; the app boots its drawer once, so this is a guard, not a path people walk.
6. **The demo seed's write is still made** to a healthy drawer; only its noise is gone. With a failed drawer the demo's certificates live in memory for that visit, as before.
7. `docs/file-map.md`, `docs/data-schema.md` and the other records were not touched (not on my list): no file was added, but `docWritesWaiting` and the guard's new behaviour may want a line in `docs/gates-and-deploy.md` or `ui-contracts.md` — the host's call.
8. The report append: this file measured 14,446 bytes before this section was added; the size after is in my reply.

Open items: B of round 3 still waits for a design and his look. Readings: none.

---

# Round 5

Model: Fable 5.2 (claude-fable-5-2), the same helper. Nothing committed. No new on-screen words. Files touched, all on the allowed list:

- `raptor-port/src/state/docs.ts`
- `raptor-port/src/state/docs-failed-drawer.test.ts`
- `raptor-port/src/storage/savewait.ts`
- `raptor-port/src/storage/savewait.test.ts` — a NEW file (savewait had no test of its own). The file map lists no test files one by one that I could find, but it is a new file: the host should check `docs/file-map.md` wants a line.
- `storage/boot.ts` and `boot.test.ts`: not touched (not needed).

Status: READY FOR INDEPENDENT REVIEW

## Counts

`npx vitest run src/state src/storage src/ui/docfield-open.test.tsx src/ui/batch2.test.tsx`, from raptor-port:

- BEFORE (round 4's end, as committed): 197 files passed; 2082 tests passed, 1 expected fail (2083), 0 failed.
- AFTER: 198 files passed; 2090 tests passed, 1 expected fail (2091), 0 failed.
- The 8 more are this round's cases: 4 in docs-failed-drawer.test.ts, 4 in the new savewait.test.ts. Raw: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r5-after.txt`
- Also run after the fix, since they are the two users of `saveWaiting`: `src/ui/logout.test.ts` and `src/ui/pageload.test.tsx` — green (inside a 6-file run: 96 passed, 0 failed).
- `npm run build` (run under the PC lock, which it waited for behind another chat's check): PASS, exit 0, no type errors; only the build's usual size and import notes. Raw: `…\scratchpad\fable-docs-build-r5.txt`. The lock was released. NOTE: the build rewrote `dist`, and a preview server is running on this PC — if it serves this folder's `dist` it now serves this build.

## Red first — 7 of the 8 new cases watched failing

`npx vitest run src/state/docs-failed-drawer.test.ts src/storage/savewait.test.ts` before any source change: 7 failed | 25 passed (32). Raw: `…\scratchpad\fable-docs-vitest-r5-before.txt`

(1)
- "a write stops being counted once its wait has warned; a late landing takes nothing more off" — `AssertionError: expected [] to have a length of 1 but got +0`. Honest note: at that moment this failed one line early, because the test advances time by the limit's constant, which was not exported yet. Its own point — the count still 1 after the warning — is the reviewers' finding and is what the next case shows directly.
- "an upload behind a drawer still opening is told at once, so it is never counted" — `AssertionError: expected 3 to be +0` (three uploads, three counted, nothing ever taking one off).

(2)
- "true while the write is on its way, false once it has landed" — `AssertionError: a reload now would lose the file: expected false to be true`
- "false again once the person has been warned: a write that hangs never holds sign-out for ever" — `AssertionError: expected false to be true`
- "the sign-out's owed reload comes when the document write lands, with no text save to wake it" — `AssertionError: once, the moment nothing waits: expected +0 to be 1`
- "that owed reload still waits for a text save that has not landed" — passed before and after: a guard that the new listening does not reload over a failed text save.

(3)
- "the wait is three seconds: nothing a moment before, the warning at it" — `AssertionError: expected undefined to be 3000` (the constant was 10 000 and not exported).

(4)
- "an overtaken start still listens to its slow drawer: its later failure is not an unhandled one" — `AssertionError: expected [ Error: gone for good ] to deeply equal []`. This case has no hiding `late.catch`; it listens for the process's own unhandled-rejection event.

## What changed, per item

### 1) a warned write stops holding the page

- `docAdd`: each write now has one `done()` that gives up its wait and its place in the count together, once only (a `counted` flag). It runs when the write lands, when it is refused, and when the warning is raised — at the wait firing and in the told-at-once case. A write that lands after its warning takes nothing more off. An upload behind a drawer still opening is told at once, so it is neither counted nor waited for (no timer kept).
- So "Leave site?" is asked only while a write is unconfirmed AND the person has not yet been told — three seconds at most per upload.

### 2) sign-out and Retry wait for a document write

- `savewait.ts` `saveWaiting()` is also true while `docWritesWaiting() > 0`. `ui/logout.ts` and `ui/pageload.tsx` are unchanged.
- **One thing beyond the brief, which the brief made necessary:** sign-out, finding something waiting, leaves its reload "owed" and listens for the moment nothing waits (`onSavesLanded`). That listened to the text saver only. With a document write as the only thing waiting, no text save would ever come to wake it, and the owed reload would never happen — the next person to sign in on that page would then get the last person's squadron in memory, the very fault that owed reload exists to stop. So `docs.ts` gained `onDocWritesLanded(fn)` (called when the count returns to nothing, a new boot zeroing it included) and `onSavesLanded` listens to both. Two tests hold it: the reload comes when the document write lands; it still waits for a failed text save.
- Retry on a failed page: while a document write waits, Retry brings the card back instead of reloading, as it does for a text save; pressed again after the write lands (or three seconds), it reloads.

### 3) the wait is 3 s

- `DOC_PUT_LIMIT_MS = 3000`, now exported so tests use the constant. Its WHY comment is replaced with the brief's reasoning (a healthy 8 MB write lands in well under a second; a write held behind another tab on a phone, then a reload, is untold for the length of the wait; putting the input's window away takes longer than 3 s).
- No existing test pinned 10 s: they advance 60 s (past either limit) or 1 s (under either). None changed. One new case pins the limit by the constant.
- Not mine to edit, for the host: `docs/file-map.md`'s docs.ts row says "a write unconfirmed after 10 s" — now 3 s.

### 4) nothing unhandled

- The overtaken path in `docBoot`'s catch now attaches a do-nothing handler to the slow drawer's `late` before returning.

## Unsure of / for the host to weigh

1. **`onDocWritesLanded` and the change to `onSavesLanded`** are more than item 2's words asked for. I judged them required (without them the brief's own change opens a hole in sign-out). If you would rather not, the alternative is for sign-out to never wait on document writes — which is the fault item 2 reports.
2. **Three seconds is a guess about phones.** A healthy but slow phone writing an 8 MB photo behind other work could, rarely, take longer and be warned though the file is kept. The warning says "may not", so it errs the safe way.
3. **A reload in the first three seconds after an upload on an iPhone is still untold** if the write was going to fail — smaller than ten, not zero. Sign-out and Retry now wait for it; a plain pull-to-refresh or closing the tab does not and cannot.
4. **The told-at-once case fires the "landed" listeners** as its momentary count returns to nothing. Nothing waits at that point, so a listener asking "does anything wait?" gets a true answer; noted in case a reader trips on it.
5. "your browser storage may be full" is still untrue for several of these cases; round 3's B (one note hiding another) still waits for a design and his look. Neither touched.
6. Not run: the full suite, lint:changed, the running app. The fix was never looked at in the app by me in any round.

Open items: none blocking in this round. Readings: none.

---

# Round 6

Model: Fable 5.2 (claude-fable-5-2), the same helper. Nothing committed. No new on-screen words. Files touched: `raptor-port/src/state/docs.ts` (one function), `raptor-port/src/state/docs-failed-drawer.test.ts`, `raptor-port/src/storage/savewait.test.ts`.

Status: READY FOR INDEPENDENT REVIEW

## Counts

`npx vitest run src/state src/storage src/ui/docfield-open.test.tsx src/ui/batch2.test.tsx`, from raptor-port:

- BEFORE (round 5's end, as committed): 198 files passed; 2090 tests passed, 1 expected fail (2091), 0 failed.
- AFTER: 198 files passed; 2093 tests passed, 1 expected fail (2094), 0 failed.
- The 3 more: 2 new cases in savewait.test.ts (item 1), 1 new case in docs-failed-drawer.test.ts (item 2's late-rejection version). Raw: `C:\Users\User\AppData\Local\Temp\claude\s\210976006086\scratchpad\fable-docs-vitest-r6-after.txt`
- `npm run build` under the PC lock: PASS, exit 0, no type errors; lock released. Raw: `…\scratchpad\fable-docs-build-r6.txt`. As in round 5, it rewrote `dist`.

## 1) the warning is said before the reload it releases — fixed, red first

Two cases added to savewait.test.ts, through the real `onSavesLanded` (what sign-out's owed reload listens with), recording the order of the warning callback and the reload. Before the change, 2 failed | 33 passed:

- "a refused write is warned about BEFORE the owed reload it releases" — `AssertionError: expected [ 'reload', 'warned' ] to deeply equal [ 'warned', 'reload' ]`
- "and so is a write still unconfirmed at the limit" — `AssertionError: expected [ 'reload', 'warned' ] to deeply equal [ 'warned', 'reload' ]`

Raw: `…\scratchpad\fable-docs-vitest-r6-before.txt`

The fix, in `docAdd`'s `fail`: the warning is raised first, the write is released from the count after — at the wait firing, on a rejection, and in the told-at-once case alike (one function serves all three). The release sits in a `finally`, so if the warning callback itself threw, the write would still come off the count and not hold the page for good.

Not done, as instructed: making the warning survive the reload. As built, sign-out's reload now follows the warning by an instant, so on that path the note is raised and then the page reloads over it — the person may not have time to read it. That is Astra's second point and it is his question; this round only puts the two in the right order.

## 2) the test that did not test its name — corrected, and proven to bite

Astra was right: my round 5 case "a late landing takes nothing more off" kept both uploads' landing functions in one variable, so it landed the second write and never the first. It would have passed with the guard missing.

- Corrected: each upload's own landing function, kept in order. First upload times out (count 0, one warning); second starts (count 1); the FIRST lands → count stays 1; the second lands → 0; still one warning.
- Added the late-rejection version: the first refused after its warning → count stays 1 and it is not warned again; the second refused → 0 and it is warned (its own, once).
- Proof they bite: I temporarily removed the double-subtract guard (`if (!counted) return` in `docAdd`'s `done`) and ran the file — 2 failed | 27 passed, both corrected cases:
  `AssertionError: the first was already off: the second is still held: expected +0 to be 1` (each).
  Raw: `…\scratchpad\fable-docs-vitest-r6-guard-off.txt`
- The guard is RESTORED. The final diff of docs.ts for this round shows only the `fail` function changed; the guard line is as committed.

## Unsure of / for the host

1. Order only, on the sign-out path: warned, then reloaded at once (see item 1's last paragraph). Whether the warning should outlast the reload is with the owner.
2. While checking my other round 5 cases for the same shared-variable mistake: "the sign-out's owed reload comes when the document write lands" in savewait.test.ts also reuses one `landed` variable for two uploads, but there the first has already landed before the second starts, so each call lands the write it means to. Left as it is.
3. Not run: the full suite, lint:changed, the running app.

Open items: none blocking. Readings: none.
