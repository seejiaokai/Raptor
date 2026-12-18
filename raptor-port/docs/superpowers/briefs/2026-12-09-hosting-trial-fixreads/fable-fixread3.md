Model: Fable 5.2 (claude-fable-5-2). I read an exported copy of commit 8cb57dbda. Nothing was run (no node_modules); every finding below is from reading, and each "failing test" is one I wrote out, not one I ran.

FINDINGS

1. LOW-MEDIUM — a write that is never confirmed holds the page for the rest of the session.
Steps: desktop; the drawer never finishes opening (or opens and one write hangs). Attach one file. The warning shows (at once, or at 10 s). Carry on working; later reload or close the tab.
What goes wrong: the browser's "Leave site?" is asked on every reload or close from then on, although the person was already told and nothing they can do will save the file. With a drawer that never opens, every further upload adds to the count; nothing ever takes one off.
Cause: `raptor-port/src/state/docs.ts`, `docAdd` — `writesWaiting` drops only in `settled`; the 10 s wait calls `fail()` but leaves the write counted. The comment there says a refused write must not hold the page "for ever"; a never-answered one does exactly that.
Fix: stop counting a write once its warning has been raised (at the wait firing, and for the told-at-once case), with a flag so a late `settled` does not take it off twice.
Failing test: `docBoot` with an opened drawer whose `put` never settles; `docAdd`; advance 10 s; expect `docWritesWaiting()` to be 0 — today 1. Same with the still-opening drawer: after the at-once warning plus 10 s, today 1.

2. LOW — the app's own reloads do not ask about a document write; on an iPhone the file can go with nothing said.
Steps: iPhone (no "Leave site?"). Drawer opened normally. Attach a large photo, save the input, sign out (or press Retry on a failed page download) before the write is confirmed and inside the 10 s.
What goes wrong: the page reloads; the 10 s wait dies with it; the input is kept, the file is not, no warning. The at-once warning covers only a drawer still opening, not an open drawer with a slow or hung write.
Cause: `raptor-port/src/storage/savewait.ts` `saveWaiting()` reads the postman only; `ui/logout.ts` and `ui/pageload.tsx` reload on it. `guardUnload` was taught about `docWritesWaiting()`, these two were not.
Fix: `saveWaiting()` (or both callers) also true while `docWritesWaiting()` is non-zero — after finding 1 is fixed, or sign-out would be held for ever.
Failing test: opened drawer, `put` pending; `docAdd`; `logOut()` with the reload seam — expect the reload not called; today it is called.

3. LOW (Fix B, diagnostics) — a kind first refused early never gets its console line.
Steps: Power Apps build; the head refuses, say, an inline style twice before the app starts.
What goes wrong: `installRefusalCount` folds `{kind: 2}` in; the listener warns only when `tally[k] === 1`, which is now never true. The file's header promises one console line the first time each kind is seen; the tally itself is right.
Cause: `raptor-port/src/powerapps/refusals.ts`, the fold loop.
Fix: `console.warn` once per folded key.
Failing test: set `talonRefusalsEarly = {'style-src-elem · inline': 2}`, spy `console.warn`, install — expect one call naming it; today none.

4. TESTS THAT CLAIM MORE THAN THEY PROVE
a. `scripts/powerapps-build-check.mjs` looks for `assets/head-[0-9a-f]{8}.js` only. It never checks that the built Power Apps page loads `head-refusals-<hash>.js`, that the file is in the output, or that it is the first script. Only the string function is unit-tested; the built page is unproven.
b. Every drawer in `docs-failed-drawer.test.ts` is hand-made. No test joins the real `idbDocStore` to `docs.ts`: that a save queued behind a slow opening lands when it opens, or is refused when it fails, rests on reading `docstore.ts`.
c. The early-script agreement test uses seven samples. Not covered: a non-web scheme with an address (`wss://…`, `chrome-extension://…`), bare `eval`, an unparsable word (`wasm-eval` gives "other"), and `effectiveDirective` empty with `violatedDirective` set (the helper sets both the same).
d. `docBoot`'s catch returns for an overtaken boot before attaching anything to `late`; a `late` that then fails is an unhandled rejection. The tests hide it with their own `late.catch(() => {})`. Tests only — the app boots once.

CHECKED AND FOUND SOUND
- The app calls `docBoot` once (`boot.ts`, awaited before any screen); the only upload door is `DocField` in `ui/InputWindow.tsx` (the Inputs and Leave War doors both use it); the only other `docAdd` is the demo seed, quiet.
- Drawer failed at once, or slow then failed: each upload warns once. Still opening: warns at once; a later failure or the 10 s wait adds nothing. Opens late: later uploads silent, queued ones land, the count falls.
- Rejected write: warns once, timer cleared, count falls. A synchronous throw warns once. A dead connection (the transaction call throws) rejects and warns.
- Several files on one input: each `docAdd` warns for itself. Undo: the store is append-only and each file is written at attach, so a restored input finds its file.
- No upload is possible in start-up's own 10 s wait (no screen yet).
- Timers: cleared on settle and on a new boot; none fires for a written file; the told-at-once upload's timer fires once and does nothing.
- Two boots: old results, warnings and counts are dropped by boot number as described; an old boot's refused write is silent by design, and unreachable in the app.
- Demo seed: never warns, never counted.
- Fix B: the kind test in the early script matches `refusalKind` word for word, same fallbacks, same separator (written as an escape, plain ASCII). It keeps only rule and kind; keys are bounded by rules times schemes. It cannot throw. The fold and the null are synchronous, so no double count. The plugin is wired for the Power Apps mode only (`vite.config.ts`); the file name cannot clash with the moved script's.

NOT A FINDING, NOTED
- A drawer deleted by another preview's clean-up drops writes silently — the accepted cost already stated in `docstore.ts`.
- While the drawer is still opening, the at-once warning is a false alarm if it then opens; the words say "may not", so nobody is misled into a wrong action beyond re-attaching.

COULD NOT CHECK
- Anything running: the tests, the build check, the byte-identical normal build.
- The diff against d61183d61.
- Real browser behaviour: IndexedDB inside the Power Apps player, iOS killing the connection in the background, whether the grey note shows above the open input window.
