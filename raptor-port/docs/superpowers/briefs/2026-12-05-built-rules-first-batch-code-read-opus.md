# Blind read of the held-by-tests cases and the register check — Opus

Reader: Opus (claude-opus-5-5), a fresh, blind reader. I read an exported copy of commit 3d1f61330 (branch
claude/built-rules-first-batch-274) at D:/raptor-work/a279/read2, blind to the other reader and to the builders'
briefs, reports and proof logs (none were in the copy; I opened nothing outside it but my own scratch folder). No
handoff block was pasted into my context. I could run single unit-test files; every break below was made in the copy,
run alone, and put back (`git status --short` empty at the end).

(Findings are written in as I become sure of them; the ranked summary is at the end.)

## Findings

### F1 (HIGH) — the "one gesture, several formations" case passes for the wrong reason
File: `raptor-port/src/ui/mission-role-offer.test.tsx`, case
`D523 D529 D598 — one gesture that leaves several formations needing answers opens no question by itself, and each one’s Remarks still offers Choose mission role`.

- Set-up: a two-line wave template (ALPHA, BRAVO, both Mission `DS2`) added to Monday through the Board's add-wave
  menu, by pressing its `[data-wmtpl]` item.
- Why it is wrong: the only code that asks after a structural gesture is the `structural` click listener in
  `src/ui/mission-role-offer.ts` (around line 238–252), and it returns at once unless the click is inside
  `[data-ldel],[data-lac],[data-gline],[data-wmkind]`. A template item is `[data-wmtpl]` (board.ts ~2038), so the
  listener never even looks at this gesture. The "no question" the case sees comes from the gesture not being watched
  at all, not from the "several formations ask none" rule (`changedIdentities===1&&changed.length===1`).
- Proved by a break: in `src/ui/mission-role-offer.ts`, `if(changedIdentities===1&&changed.length===1){` →
  `if(changed.length>=1){` (any changed formation asks — the burst the rule forbids). The case still PASSES
  (`npx vitest run src/ui/mission-role-offer.test.tsx -t "one gesture that leaves several"` → 1 passed).
- So the case holds only "adding a wave from a template opens no question" — it would equally pass on an app that
  never asks after anything structural. The title's claim (one gesture leaving SEVERAL formations needing answers asks
  none) has no case that can fail.
- Fix, step by step:
  1. Add, in the same case or beside it, a positive control: the same route with ONE conditional line (a one-line
     template, Mission `DS2`). If that opens no question either (it will not, today — the template click is unwatched),
     the route cannot hold this claim; say so in the case's title ("adding a wave from a template opens no question by
     itself") and drop "several formations" from it.
  2. For the "several" rule itself, drive a gesture the listener watches (`[data-ldel]`, `[data-lac]`, `[data-gline]`,
     `[data-wmkind]`) that changes the mission context of two formations at once, and assert
     `document.querySelectorAll('.mission-role-question')` has length 0; then the same gesture changing one formation
     and assert length 1 (the agent's reading in D529 — mark it so in the title if kept). If no watched gesture can
     change two formations at once, record that the "no burst" rule is held only by the template route being unwatched,
     and put that to the host as an open point rather than a held claim.
  3. Re-run the break above: the case must fail with it.
- Seen in the app, not this change: a one-formation template add that leaves that formation needing an answer asks
  nothing, while the D529 reading says an edit that adds a formation's aircraft and leaves ONE formation needing an
  answer asks once. Whether a template add is "his own edit" is a reading for the host.

### F2 (MEDIUM) — the check reads "held" for tests that never run, or run inverted (Vitest forms)
File: `raptor-port/scripts/held-by-tests.mjs` (`SKIPS`, `ROOTS`, `declarations`, `findTitle`).
Proved with `findTitle` on these inputs (my probe, `D:/raptor-work/a279/read2-scratch/probe.mjs`); each reads `held`:
- `it.fails('counts the hours', () => {})` — runs, and PASSES only when its assertions fail. The repo already uses
  `it.fails` (five cases under `src/leavewar/` and `src/state/`), so turning a held case into `it.fails` keeps the
  title, keeps the run green and holds the opposite of the claim.
- `it.skipIf(true)('counts the hours', …)`, `it.runIf(false)(…)` — never run.
- `describe.skipIf(true)('g', () => { it('counts the hours', …) })`, `describe.runIf(false)(…)` — never run.
- `suite.skip('g', () => { it('counts the hours', …) })` — `suite` is Vitest's `describe`; not in `ROOTS`.
- `it('counts the hours', { skip: true }, () => {})` and `it('counts the hours', () => {}, { skip: true })` — Vitest's
  options object.
Fix: in `declarations`, treat as not-held any modifier in `skip|todo|fixme|fails|skipIf|runIf` (`fails` inverts the
case; `skipIf`/`runIf` cannot be judged statically — fail them: a held test may not be conditional); add `suite` to
`ROOTS` with `describe`'s behaviour; when the argument after the title is an object literal, look in it for a
`skip`/`todo`/`fails` key. Add each input above to `held-by-tests.test.mjs` expecting not-`held`.

### F3 (MEDIUM) — the check reads "held" for a Playwright test skipped from inside its body or its describe
Same file. Each reads `held` (probe):
- `test('counts the hours', async ({ page }) => { test.skip(true, 'no') })` — Playwright's conditional skip; also
  `test.skip()` with no arguments and `test.fixme()` inside the body.
- `test.describe('g', () => { test.skip(); test('counts the hours', …) })` — a describe-level skip.
- `test.skip(({ browserName }) => …, 'x')` at file level, and `test.describe.configure({ mode: 'skip' })`.
The repo's browser files use the body form today (`e2e/board-undo-land.spec.ts` four times,
`e2e/decidelook-leavewar.spec.ts` once), and the register may cite `e2e/*.spec.ts` titles (the new D520/D562/D599
cases are meant for it). A held browser case given `test.skip(page.viewportSize()!.width < 400, …)` would stop running
on the phone and still read held.
Fix: in `declarations`, record a call `test.skip(` / `test.fixme(` whose first argument is not a string as a body skip
at its token position; in `findTitle`, a test whose argument span contains one, or whose enclosing describe or file top
level holds one before it, or a `configure({ mode: 'skip' })`, is not held (fail a conditional one: "a held test may
not skip itself"). Add the inputs above as self-test cases.

### F4 (MEDIUM) — nothing fails if the check is unhooked from the document check
`raptor-port/scripts/docsize.mjs` (~line 1116) calls `checkRegister` inside `structure()`, which runs in every mode
(I checked: `structure()` runs before the `INVENTORY_ONLY` branch, so the end-of-turn run reaches it; GitHub's Docs
guard runs `docsize.mjs` plain). But nothing holds that call:
- `docsize-selftest.mjs` only copies `held-by-tests.mjs` into its throwaway repo and writes a header-only register
  (lines 69–70); no scenario has a register row, so deleting `...checkRegister(...)` from `structure()` leaves the
  self-test green.
- `held-by-tests.test.mjs` tests the function alone; its "the real register in the repository passes" holds nothing
  while the register has no rows (today it has none).
So "`npm run docsize` FAILS when a title the register names is gone or skipped" is held for the function, not for the
command. (Not run — the self-test builds git fixtures for minutes; from the files: `grep -n held
raptor-port/scripts/docsize-selftest.mjs` shows only lines 69–70.) Host to confirm: delete the call in a scratch copy
and run `node raptor-port/scripts/docsize-selftest.mjs` — I expect it still passes.
Fix: two docsize-selftest scenarios — the throwaway register with a row naming `src/x.test.ts` and title `gone`, and
`raptor-port/src/x.test.ts` holding `it('here', () => {})`: expect the gate to FAIL naming `held-by-tests.md`; the same
row citing `here`: expect a pass.

### F5 (LOW–MEDIUM) — "the formation is unanswered again" is asserted on the answer store, not on the formation
File: `raptor-port/src/ui/mission-role-interim-fixes.test.tsx`, case
`D525 — a chosen role ends when its mission changes: the formation is unanswered again`.
- Its claim-bearing assertion is that `readRole(roleTarget(0,f.rid!)!.id)` is undefined after the Mission becomes BFM.
  The new id is built from the new wording, so nothing is stored under it unless something writes there: close to
  always true.
- Proved by a break: in `src/state/mission-roles.ts` `roleReader()` (~line 45), when no record matches the id, fall
  back to a record of the same formation and day with its context swapped for the asked one (Insights keeps counting
  the old Red after the Mission changes — the claim false). The case still PASSES. (An older case in
  `src/state/mission-roles.test.ts`, "published A and pending B have independent immediate answers…", fails on that
  break, so the claim is held elsewhere — but not by this case.)
- Fix: after the Mission change add
  `const {computeInsights}=await import('../engine/insights');expect(computeInsights().flyers.find((p:any)=>p.id===f.aircraft[0]!.p)?.roleMix,'Insights: his sortie waits for an answer again').toMatchObject({red:0,blue:0,unresolved:1})`
  (check the crew id of Monday's first formation in the set-up), and keep the store assertion as a set-up.

### F6 (LOW) — titles built in a loop are cited by their raw template, which cannot tell the generated tests apart
`schedule-insights-menu.test.tsx`'s new `D558 — ${page}: the phone's More button is the ellipsis "⋯"` (two tests from
one line), and the e2e cases ending `— ${where}` inside `Held by tests — ${name}` describes (four tests each). The
check matches the raw text (by design), so dropping `'editsched'` from the loop's list drops a held test and still
reads `held`, and the register cannot cite "phone, Board" apart from "desktop, week". Fix: unroll these into literal
titles before they go into the register, or have `checkRegister` fail a cited title containing `${`.

### F7 (LOW) — a title with an escaped apostrophe must be cited with its backslash
`msq-b5-role-undo.test.ts`'s new case is written `'D521 D522 — blue/red tracking is each squadron\'s own: …'`. The
lexer keeps escapes as written, so citing the title as the runner shows it (`squadron's`) reads `missing` (probe2).
Fails safe, but a reader copying the title from a test report is refused. Fix: write the title with `’` as the other
new titles do, or decode `\'`, `\"`, `\\` before comparing.

### F8 (LOW) — a JSX closing tag can throw the bracket matching off and lift a test out of `describe.skip`
`lex()` treats `/` after `<` as opening a regular expression that runs to the next `/` or the line's end. Input
(probe2), reads `held`:

    describe.skip('g', () => {
      const el = <p><b>x</b>{on && (
        <i>y</i>
      )}</p>
      it('counts the hours', () => {})
    })

The `{` and `(` after `</b>` are swallowed; their closers end the describe early. Rare in these files (they render
`<App/>`). Fix: in the `/` branch, when the previous token is the punctuation `<`, do not open a regex; add the input
as a self-test expecting `skipped`.

### F9 (LOW) — register rows that cite a test in any other shape are passed over silently
`parseRegister` returns nothing (no error) for: a file cell with words after its span (`` `src/x.test.ts` (unit) ``),
a link (`[x](src/x.test.ts)`), the file in the first cell, or a row inside a blockquote. A row meant to cite a test
then holds nothing, and nobody is told. Fix: any register table row with a cell matching `TEST_PATH` whose second cell
is not exactly one code span → an error row.

### F10 (LOW) — `.only` elsewhere in a cited file stops the cited test running
`it.only('x', …)` anywhere in the file: the cited title reads `held` but does not run in a local run (CI refuses
`.only`). Fix: `findTitle` fails a file holding any `.only` declaration.

### F11 (LOW) — two cases hold their claim on the computation while the title speaks of the window
- `insights-mission-mix.test.ts` `D521 — tracking On against Off changes nothing in Insights but the split…` compares
  `computeInsights()` only; a renderer change hiding, say, the work-hours section when tracking is On would pass. Fix:
  also render `insightsHTML()` On and Off, remove the legend and flying-load rows, and compare the rest.
- `insights-published.test.tsx` `D478 — … with the Board open and on Inputs and Logic` compares `computeInsights()`
  only. Fix: compare `insightsHTML()` too on each page.

### F12 (LOW) — cases that lean on the demo data's present contents
`msq-b5-role-undo.test.ts` (149's first flyer `'fal9'`); `insights-mix.test.tsx` (the first four of
`Object.keys(PEOPLE)` are Ranger, Saber, Drifter, Ace; `'dj'` is Ace); `mission-role-offer.test.tsx` (`'hawk'`);
`insights-mission-mix.test.ts` (`on.flyers.length > 12` on the demo week); `e2e/insights.spec.ts` (Monday's wave 1
has two formations). A change to the demo people or Monday breaks them for a reason not their claim. Fix: set the
callsigns in the case, or read the expected names from `PEOPLE` there.

### F13 (LOW, wording) — `D521 D524 — the Logic switch, pressed again while editing, turns … Off`
Pressed once (tracking On from the set-up). Fix the title: "pressed while editing with tracking On, turns it Off".

## Breaks run (each in the copy, one at a time, file put back)
| Case | Break | Result |
|---|---|---|
| one gesture… several formations (offer) | mission-role-offer.ts `changedIdentities===1&&changed.length===1` → `changed.length>=1` | PASSED — F1 |
| Remarks box only, never Mission (interim) | mission-role-offer.ts `focusedTarget`: drop the `fr:`-only line | failed — holds |
| own Mission wording ends its question (interim) | mission-role-offer.ts `reconcileAsking`: `sameQuestion(open.target)` → `roleTarget(open.target.di,open.target.formationRid)` | failed — holds |
| D525 stored answer stops applying (engine) | mission-role.ts: drop `&& found.answer.context===context` | failed — holds |
| D525 chosen role ends… (interim) | mission-roles.ts `roleReader`: fall back to the formation's old answer | PASSED — F5 |

## Seen in the app, not part of this change
- A wave added from a template (`[data-wmtpl]`) is not watched by the structural listener, so even a template adding
  ONE formation that needs an answer asks nothing (see F1; whether that is "his own edit" is a reading).

## Claims of the 16 lines I believe no case holds
- Line 536, "either answer removes its space": cases check the question's element is gone after Red (Blue only
  indirectly); none measures that the next formation returns to where it stood. Suggest one browser case: note the next
  formation's top before the cue, open the question, press Blue, expect the top back within 1px; the same for Red.

## Explicit negatives, per file
- `insights-mission-mix.test.ts`: guards prove On and Off really differ; state restored by the afterEach. Only F11.
- `mission-role.test.ts`: D525 case proved by a break; no shared state.
- `rulesfirst-2-standby.test.ts`: each case asserts the exact (sorties, formations) pair a wrong BB / B-typed /
  hand-ticked count would change; state restored. Nothing found.
- `state/mission-roles.test.ts`: D527 snapshot is taken after the first answer, so a rewrite on correction is caught;
  D530 cases check sign-offs byte for byte and the pending count; the "Mission change waits" case answers the new
  wording Blue, so a working-copy count would differ. Nothing found.
- `state/msq-b5-role-undo.test.ts`: each direction checked (142 On → 149 Off; 149 On; 142 Off → 149 still On); unit put
  back by the afterEach. Only F7, F12.
- `ui/insights-leftovers.test.tsx`: the chip case starts from "no chip" and proves the Mission change saved. Nothing.
- `ui/insights-mix.test.tsx`: `loadRows` stops at the next heading (work-hours bars not counted); widths exact; order
  and tie both asserted. Only F12.
- `ui/insights-published.test.tsx`: set-up proves changes are waiting; Board day put back in `finally`; page reset by
  the beforeEach. Only F11.
- `ui/mission-role-interim-fixes.test.tsx`: week / Board day / sign-in endings also check the question does not come
  back; week stash and timeline restored in `finally`. Only F5.
- `ui/mission-role-offer.test.tsx`: Undo/Redo and other-person cases use real routes; templates reset in `finally`.
  F1, F13. The Logic wording case pins "Track Blue and Red sorties" against D524 with the comment the brief expects; I
  found no other case pinning the app where it differs from a page line.
- `ui/schedule-insights-menu.test.tsx`: reset by the beforeEach. Only F6.
- `e2e/insights.spec.ts` (not run): placement measured against the strip, the formation's sides and the next
  formation's top; Remarks uncovered by `elementFromPoint`; D562 proves the window scrolled and the cross kept its
  offset inside the head; D599 desktop proves Monday left the view. Robustness: `drawn()` takes the first
  `[data-bfld="fr:0.0.0.0"]` while `askOnMonday` needed `:visible` — a hidden copy first would make it fail, not pass.
- `held-by-tests.mjs`: comments, strings, describe titles, `re.test(`, `function test(`, CRLF, a byte-order mark,
  `it.each` tables and tagged templates, nested callbacks and a regex holding `{` all behave (probe); all 50 new titles
  read `held` against their files (probe2); its self-test: 19 pass.
- Wiring: `structure()` runs in every docsize mode; `docs-guard.yml` runs the self-test and docsize. Only F4.
- App files: no non-test file under `raptor-port/src` carries this work's markers (`A279`, `D3306`, `D3307`); with a
  one-commit copy I cannot diff against the parent, so a sign, not a proof.

## What I could not check — the host should run
Browser cases (no browser here). One break each, then `npx playwright test e2e/insights.spec.ts -g "<title part>"`:
- D520 placement: mission-role-offer.ts `at.after(node)` → `at.before(node)` — must fail on Board and week.
- D520 Remarks uncovered: `.mission-role-question{position:relative;top:-60px}` — must fail.
- D562: the Insights window's `.modal-head` made `position:static` — must fail at both short sizes.
- D599 week: call `resetMissionRoleOffer()` on the week's day step / swipe — must fail on phone and desktop.
- D535 Board day: stop the Board's day change from ending the question — must fail.
- F4: remove the `checkRegister` call in a scratch copy and run `node raptor-port/scripts/docsize-selftest.mjs`.

## Tidiness note (filed, not fixed)
1. Duplicated helpers: in `mission-role-interim-fixes.test.tsx`, `into` and `selectBox(null,…)` do the same; the
   thirteen-flyers set-up in `mission-role-offer.test.tsx` repeats `insights-mix.test.tsx`'s `flyers()`.
2. Longer than the claim: the D535 version case and the D599 phone swipe are long, but each step is set-up the claim
   needs.
3. Six months on: titles are clear, except "pressed again" (F13) and the `${page}` / `${where}` loop titles (F6).

## Summary, ranked
- HIGH 1: F1.
- MEDIUM 3: F2, F3, F4.
- LOW–MEDIUM 1: F5.
- LOW 8: F6–F13.
