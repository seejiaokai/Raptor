This is an exported copy of commit 8cb57dbda of branch claude/m365-hosting-trial-264, made for a blind read; HANDOFF.md
and this round's walk briefs are removed on purpose. Do NOT open HANDOFF.md, any evidence sheet or any other reader's report.

# Code read — two fixes on the hosting-trial branch, final state (9 Dec 26)

Report what is MISSING or WRONG — a case the code does not handle — not style.

## The change under review
Files (compare with the commit before the night's work, `d61183d61`, if your tools can; in an exported copy, read them
as they stand — the "before" is described here):
- `raptor-port/src/state/docs.ts`, test `raptor-port/src/state/docs-failed-drawer.test.ts`
- `raptor-port/src/powerapps/refusals.ts`, `raptor-port/src/powerapps/vite-plugin.ts`, tests `refusals.test.ts`,
  `vite-plugin.test.ts`

### Fix A — documents (saved data; high risk)
Attached photos and PDFs (a medical input's supporting document) live in a per-browser drawer (IndexedDB,
`raptor-port/src/storage/docstore.ts`) behind an in-memory cache in `docs.ts`; `docBoot()` opens it at start-up
(`raptor-port/src/boot.ts`); a drawer slow to open is waited for 10 s, then start-up goes on (`DrawerSlow`, its `late`
promise) and saves made meanwhile wait for it. BEFORE: if the drawer failed to open (at once, or after a slow opening that
then failed), or never answered at all, a file attached afterwards was shown for the session, never written, and no
warning was raised — gone after a reload, nobody told. AFTER: (1) a mark "a drawer was asked for but failed", reset by
every boot, makes `docAdd` raise the existing warning callback once per upload; (2) every write still unconfirmed after
10 s raises the same warning once (a write that later fails does not warn twice; one that later lands says nothing more);
(3) a boot's result never changes the drawer, the mark or the cache once a later boot has begun. `docBoot(null)` —
memory-only on purpose (dev, tests, `?fresh=1`) — stays silent. The warning is the existing grey note "Couldn't save that
document: your browser storage may be full, so it may not be here after a reload." No new words may appear on screen.

KNOWN, NOT A FINDING (already put to the owner with a picture): in one selection of several files, a later note (e.g. a
file over 8 MB refused) replaces the document warning in the single note box (`ui/toast.ts`), so it can go unseen.

### Fix B — the Power Apps build's refusal count (diagnostics only, Power Apps build only)
The count of the player's content-rule refusals (`securitypolicyviolation`) started only at app boot. AFTER: the Power Apps
page's first script, `assets/head-refusals.js` (inserted after `<meta charset="UTF-8" />`; the build fails without that
tag), counts early refusals by rule and kind of address — the same names as `refusalKind` — keeping no address, in
`window.talonRefusalsEarly`; `installRefusalCount` folds the counts in and sets it to null. The normal build must stay
byte-identical (`npm run check:powerapps-build`, passed).

## Questions
1. Fix A: any path where a person attaches a file, it is not kept after a reload, and NO warning ever shows (apart from
   the KNOWN case)? Every order: uploads during a slow opening that later succeeds, fails or never answers; two boots;
   rejected writes; several files on one input (`docFields`, `rowDocIds`); undo resurrecting an input; the Inputs and
   Leave War document doors; a reload within the 10 s. Any false alarm a person would act on wrongly?
2. Fix A: timers — any left running, firing after a boot changed, or firing for a file already safely written?
3. Fix B: can the early script break the Power Apps page, disagree with `refusalKind`, keep an address, or grow without
   bound? Can the normal build change?
4. Anything the tests claim but do not prove.

## Not a finding (D56)
A problem living only in data already stored, where the code is right going forward, is not a finding (the whole store
is demo data). A finding is a concrete failure: steps, what goes wrong, cause (file, function), fix, and a test that fails today.

## Rule pages (read before judging)
`.claude/rules/decisions/inputs.md` (documents), `.claude/rules/decisions/design.md` §Saving, `raptor-port/CLAUDE.md`
§Architecture rules (the persistence funnel; "What actually persists").

## Report
Plain text, at most 900 words: findings numbered — severity, steps, what goes wrong, cause, fix, a failing test; then
"Checked and found sound:"; then what you could not check. The first line names your model and says you read an exported
copy of commit 8cb57dbda.

## Since the description above (the final state, commit 8cb57dbda — read THIS state)
Fix A now also: an upload made while the drawer is still opening (start-up stopped waiting; the opening neither succeeded
nor failed) warns at once; unconfirmed document writes are counted (`docWritesWaiting()`) and `guardUnload` in
`raptor-port/src/storage/boot.ts` holds the page (the browser's own "Leave site?" prompt, which it already uses for
unsaved text) while any is waiting; a boot's late results and its pending writes' warnings belong to that boot only (a
boot number); the demo seed's adds (`docAdd(file, { quiet: true })`, `raptor-port/src/state/store.ts`) never warn.
Fix B now also: `head-refusals-<hash>.js` is named by a hash of its words and is plain ASCII.
Read the final state of these files too: `raptor-port/src/storage/boot.ts` and `boot.test.ts`, `raptor-port/src/state/store.ts`.
The commit you are reading is 8cb57dbda (ignore the "adcde352e" named above).
