Claude Opus 5.5. This is a blind read of an exported copy of commit adcde352e (claude/m365-hosting-trial-264). I read the files as they stand and ran nothing.

FINDINGS

1. MEDIUM. A file attached while the drawer is still opening is lost, with no warning, if the page is reloaded within 10 s.
Steps: the drawer is slow or never answers, so start-up gives up waiting after 10 s and carries on. The person attaches a file, saves the input, and reloads within 10 s, which is likely after an app that just sat 10 s on its loading screen.
What goes wrong: the input itself is saved through the text store and keeps its document id. The file write was still queued behind the opening, so the page unloads before it happens. After the reload the input shows "No document on file". No warning ever appeared, because the 10 s timer never fired.
Cause: `docAdd` in `state/docs.ts` keeps unconfirmed writes only as local timers. `guardUnload` in `storage/boot.ts` asks only the text-save system (`postman.status`) whether anything is unsaved, never the document drawer.
Fix: in `docs.ts`, keep a count of unconfirmed document writes: up in `docAdd`, down when the write succeeds or fails. Export it, and have `guardUnload` hold the page (beforeunload) while the count is above 0. iPhones ignore that prompt, so it is desktop only. The fuller fix also warns at once for an upload made while the opening is still pending.
Failing test: boot a drawer that never answers and call `docAdd`. Then fire `beforeunload` on a window wired with `guardUnload` and expect `defaultPrevented`. Today nothing exists to ask, so the test fails.

2. LOW. False alarm on the demo's first start-up.
Steps: a first visit, before anything is stored, where the drawer fails to open (or never answers) but ordinary browser storage works.
What goes wrong: `initStore` runs the demo seed, and `seedDemoMedical(docAdd)` in `state/demoseed.ts` / `state/store.ts` calls `docAdd` for 3 or more demo certificates. For a failed drawer the new failed mark raises "Couldn't save that document…" on the first screen. For a drawer that never answers, the same note appears 10 s after start-up. Either way the person attached nothing, and before this fix nothing showed. They may clear their storage or report a fault.
Cause: `docAdd` cannot tell a person's upload from a seed's.
Fix: give the seed a quiet path, for example `docAdd(file, { quiet: true })`, or a separate add that skips the warning.
Failing test: set `docBoot(broken(), cb)` and call `seedDemoMedical(docAdd)` on fresh inputs. Expect `cb` not to be called. Today it is called once per demo certificate.

3. LOW (only possible in tests; the real app boots once). Promise (3), "a boot's result never changes anything once a later boot has begun", is not kept in the slow-opening branch.
The late handlers in `docBoot` check `durable === store`, not `boot === bootCount`. The file's own comment says that comparison is wrong because "the same drawer booted twice is still two boots."
Steps: call `docBoot(A)` where A's first load rejects as slow (with a late result to come). Then call `docBoot(A)` again, and its second load resolves `[]`. Then the first late result rejects. `durable` becomes null and the failed mark is set, so a later upload is not written and does warn, although A is healthy. If the late result succeeds instead, the old boot fills the cache and calls the old screen-redraw callback.
Fix: capture `boot` in both late handlers and check `boot === bootCount`.
Failing test: exactly the steps above. Today it fails. The existing tests only replace the slow drawer with `null`.

4. LOW (Fix B, robustness). Two weaknesses in `assets/head-refusals.js`.
(a) It has a fixed name, while the moved inline scripts are named by a fingerprint of their content "so a changed script is a new file". A cached old copy could survive a republish and count under old names.
(b) The ' · ' separator is a literal non-ASCII character. An ordinary (non-module) script is decoded by the charset in its server response, if one is given, whereas the app's module scripts are always read as UTF-8. If the player served the file with another charset, the early counts would land under different names from `refusalKind` and never merge with the app's own counts.
Fix: name the file by a fingerprint of its content, and write the separator as `·`.
Test: assert that the early script's source is plain ASCII and that its file name contains the content fingerprint.
Aside, older code and not this change: neither counter looks at `e.disposition`, so a rule that only reports (and does not refuse) is counted as a refusal.

CHECKED AND FOUND SOUND
- A drawer that fails to open: at once, or slow then fails. With the real drawer, writes queued during a slow opening wait on the same opening and are refused with it, so each warns once. The failed mark is reset by every boot. `docBoot(null)` stays silent.
- Writes: a refused write warns once (the `told` flag). A write still unconfirmed after 10 s warns once, and a later refusal adds nothing. A write that succeeds clears its timer. A write that throws at once warns. A browser-closed connection (`transaction` throwing inside the promise) becomes a refusal and warns.
- Several files on one input each warn on their own. The only upload door is `DocField`, used by both Inputs and Leave War. Undo and `rowDocIds`/`docFields` are untouched, and the store stays add-only.
- Timers: none is left running after a write settles. A timer can fire after a later boot, but only in tests, and it then uses the later boot's warning callback.
- A drawer deleted by another tab drops writes silently. That is the accepted cost recorded in the code (his D3367), so not a finding.
- Fix B: the early script's kind rules match `refusalKind` character for character, including the directive fallback. It keeps no address. Its keys are limited to rule × kind, so it cannot grow without bound. It stops counting once the app's counter folds it in and sets it to null. Folding in and starting to listen happen in one synchronous step, so no refusal is counted twice or lost. If the script fails to load or is refused, the page still works (the app's counter only reads it when present). The Power Apps step runs only in `--mode powerapps` (vite.config.ts), and `installRefusalCount` runs only behind the same mode check.

WHAT THE TESTS CLAIM BUT DO NOT PROVE
- "Uploads during a slow opening that later fails warn": the stand-in drawer always reports a write as done, and no test with the real drawer covers that order.
- That start-up actually wires the warning for the failed-drawer case. Only the wiring that redraws screens is checked by text.
- Restarting with the same drawer (finding 3).
- That the early script stops counting once folded in, with the real script running: the fold-in test plants the early counts by hand.

WHAT I COULD NOT CHECK
- I could not run any test or build. `node_modules` is absent, so the check that the normal build is unchanged was not repeated; I took the brief's report that it passed.
- How the player serves the assets (charset, caching) and its content rules. That is why I can only call finding 4 possible.
- Whether the Power Apps trial runs the demo seed, which decides whether finding 2 can happen inside the player.
