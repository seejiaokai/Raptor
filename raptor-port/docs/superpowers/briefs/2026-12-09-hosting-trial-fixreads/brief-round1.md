# Code read — two small fixes on the hosting-trial branch (9 Dec 26)

You are a blind reader. Do NOT open HANDOFF.md, any evidence sheet, or any other reader's report; read only the code,
the tests, and the rule pages named below. Report what is MISSING or WRONG — a case the fix does not handle — not style.

## The change under review
The commit range `d61183d61..7414dc251` on branch `claude/m365-hosting-trial-264` (in an exported copy the same files at
their final state; the "before" is described here). Files:
- `raptor-port/src/state/docs.ts` and its new test `raptor-port/src/state/docs-failed-drawer.test.ts`
- `raptor-port/src/powerapps/refusals.ts`, `raptor-port/src/powerapps/vite-plugin.ts` and their tests
  `refusals.test.ts`, `vite-plugin.test.ts`

### Fix A — documents (saved data; high risk)
The app keeps attached photos and PDFs (a medical input's supporting document) in a per-browser drawer (IndexedDB,
`raptor-port/src/storage/docstore.ts`), behind an in-memory cache in `docs.ts`. `docBoot()` opens the drawer at start-up
(`raptor-port/src/boot.ts`); a drawer slow to open is waited for (`DrawerSlow`, its `late` promise). BEFORE: when the drawer
failed to open (at once, or after a slow opening that then failed), `durable` became null and a later `docAdd()` kept the
file in memory only, never written, and raised no warning — the file vanished after a reload, nobody told. AFTER: a flag
marks "a drawer was asked for but failed"; `docAdd` then calls the existing `onDurableError` callback (wired in boot.ts to
the existing grey note "Couldn't save that document: your browser storage may be full, so it may not be here after a
reload.") once per upload. `docBoot(null)` — memory-only on purpose (dev, tests, `?fresh=1`) — stays silent; every
`docBoot` resets the flag. No new words on screen are allowed (a new sentence needs a drawing and his approval first).

### Fix B — the Power Apps build's refusal count (diagnostics only, Power Apps build only)
`refusals.ts` counts the player's content-rule refusals (`securitypolicyviolation`) from app boot. BEFORE: refusals before
boot (the page head's own parts) were never counted. AFTER: the Power Apps build's page loads `assets/head-refusals.js` as
its first script (inserted after `<meta charset="UTF-8" />`; the build fails without that tag), which keeps early refusals
in `window.talonRefusalsEarly`; `installRefusalCount` folds them in and sets the list to null. The normal build must stay
byte-identical (`npm run check:powerapps-build` proves it; it passed).

## Questions to answer
1. Fix A: is there any path where a person attaches a file, it is not kept after a reload, and NO warning shows? Think of
   every order: upload during a slow opening that later fails; a drawer that opens late successfully; a second docBoot; a
   write (`put`) that rejects; several files on one input (`docFields`, `rowDocIds`); undo resurrecting an input; the Leave
   War's and Inputs' document doors. Is there any path where the warning shows but the file IS kept (a false alarm)?
2. Fix A: does the warning's existing wording mislead in the new case (the drawer never opened, rather than "storage may be
   full")? Say only whether a person would be misled and what they would do wrong — do not propose new words.
3. Fix B: can the early script or the fold break the Power Apps page or the normal build? Is anything kept that must not be
   (addresses of documents — the tally must count by rule and kind of address only, never the address)? Note the early
   list holds raw addresses until folded: is there a path where it is never folded and keeps growing?
4. Anything the tests claim but do not prove.

## What is NOT a finding (D56)
A problem that lives only in data already stored, where the code is right going forward, is not a finding — the whole
store is demo data, cleared before the database step. A finding is a concrete failure: the steps, what goes wrong, its
cause (file and function), the fix, and a test that would fail today.

## Rule pages that govern this area (read before judging)
`.claude/rules/decisions/inputs.md` (documents on inputs), `.claude/rules/decisions/design.md` §Saving ("Blocked:" note vs
"Not saved" band), `raptor-port/CLAUDE.md` §Architecture rules (the persistence funnel; "What actually persists").

## Report
Plain text, at most 900 words: each finding numbered — severity (high / medium / low), steps, what goes wrong, cause, fix,
the test that would fail today; then "Checked and found sound:" a short list; then anything you could not check.
