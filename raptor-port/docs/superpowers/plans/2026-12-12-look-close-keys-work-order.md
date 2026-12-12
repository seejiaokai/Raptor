# [LOOK-CLOSE-KEYS] — Astra's work order, the Model B trial's first build (chat 374, 12 Dec 26)

**Why this job:** his D3941 (12 Dec 26, "ok B") starts the two-week Model B trial — Astra builds the ordinary and
medium-risk jobs, a Claude chat running each. On 12 Dec 26 he picked this fault as the trial's first Astra build
("Yes, prepare it", chat 374; a choice of job, not a standing ruling). Astra starts only once the rules loader is
live ([ASTRA-RULES-LOADER], his D3942). The loader (chat 373, as it told chat 374 on 12 Dec 26) appends the rules
pages whole under "## The rules for this job"; §3 below stays as a note of what they should be, and the chat running
the build checks the loader's list against it. The full order: §1–§5 saved alone as `order.md`, then
`node raptor-port/scripts/astra-rules.mjs --order order.md --out full.md --item LOOK-CLOSE-KEYS
raptor-port/src/ui/interactions.ts raptor-port/e2e/lookbanner.spec.ts` (add any further file the build will touch, the
week's stylesheet among them if §1's ring point stands).

**Branch:** `claude/tracker-export-name-372` (chat 374's; named before the Tracker job turned out live — the build may
go on a fresh branch from `main` instead, carrying this file and the red test with it).

## 1. The job — the order Astra is given (everything below this heading, §1–§5)

On Edit Schedule's week (desktop) and on the Scheduler Board, a look at a published day's older version or a saved
plan shows the look banner. Four KEYBOARD presses close that look:

- (a) Enter or Space on the armed confirm "Discard N edits & load — confirm";
- (b) Enter or Space on "Load onto working copy" when there is nothing to discard — it closes at once (the "already at"
  path, or an older version with nothing to discard, which loads in one press);
- (c) Enter or Space on "← Back to live copy";
- (d) Enter or Space on a saved plan's "Switch to this plan".

**Today** the banner is removed with the button that held the keys, so the keys fall to the page: nothing is focused
and the next Tab starts at the top of the page. **Required:** after each of the four, the keys go to that day's
plans/versions selector — the button `[data-planmenu="<day>"]` — on the surface pressed (the week stays drawn behind
the open board, so the same day's selector exists twice: pressed on the board, the board's; pressed on the week, the
week's). A mouse or finger press is left exactly as it is today (a click has `e.detail > 0`; a keyboard press of a
button arrives as a click with `e.detail === 0`).

**The rule:** the design guide (`raptor-port/docs/design-practices.md` §2, keyboard table, row "A window, sheet or
question"): "when it closes, the keyboard goes back to the button that opened it (or the nearest sensible place if
that is gone)". The plans selector is what opened the look.

**Where:** `raptor-port/src/ui/interactions.ts` — the `data-golive` branch (Back to live copy), the "already at" path and
the load after the confirm (the `data-restore` branch), and the `data-draftgo` branch (Switch to this plan). The
existing helper `keysBackOnBanner(pressed, sel)` (same file, above `jumpToWarn`'s reverse) already keeps the keys on the
banner while it is redrawn — the earlier fix, [BANNER-OLD-FINDS] L1 — on the surface pressed, retrying over a few frames
because the board draws its banner a moment after the week. It looks only inside `.dprev-bar`; the selector is not in
the banner. The code reader who found this fault suggested: let the helper search outside the banner (a third argument,
keeping the surface filter and the frame retry), and in each of the four branches, after its `notify()`, call it with
`[data-planmenu="${di}"]` when `e.detail === 0`; work out which surface was pressed before `notify()` redraws. You may
find a better shape — keep it as small.

## 2. The proof — already written, failing

`raptor-port/e2e/lookbanner.spec.ts`, the block headed `[LOOK-CLOSE-KEYS]`: ten browser tests — the four presses by
the keys on each surface (8, failing today: the keys land on nothing), and a mouse press of Back on each surface
(2, passing: left as it is). Run from `raptor-port/`:

    E2E_PORT=<a free port> npx playwright test e2e/lookbanner.spec.ts -g "LOOK-CLOSE-KEYS"

All ten must pass, and the rest of that file must still pass (`-g "L1"` above all — the earlier fix's tests). Do not
change the tests' expectations; if one is wrong, say so and why, and stop. Add a test only for a case you find that
they miss (for example Space as well as Enter, or (b)'s older-version path), in the same block.

## 3. The rules that apply — Codex loads none by itself

The rules loader appends the pages themselves after this order. For this job's two files it should carry:
`.claude/rules/decisions/how-we-work.md`, `.claude/rules/decisions/design.md`, `.claude/rules/decisions/scheduler.md`,
`.claude/rules/raptor-executor.md` and `.claude/rules/ui-design.md` (the loader chat's list, 12 Dec 26).
`raptor-port/CLAUDE.md` is read at Astra's start through `AGENTS.md` — its house style: `src/ui/` is ordinary TS/React,
2-space indent, no semicolons, single quotes; comments explain WHY, in prose, above the code.
- The rulings this change must keep: D1646 and D1771 (design.md — the keyboard's ring is the app's cyan focus ring, the
  plans selector wears it under the keys); D3295 (the banner's buttons wear the cyan ring under the keys, never after a
  click) and D3297 (a keyboard pick keeps the keys, a mouse pick is left as it is) — both look only, in
  [BANNER-OLD-FINDS]; D3228 and D3271 (the banner's words and buttons, his version E — unchanged by this job).
- No open reading stands on these rulings (`npm run readings`, 12 Dec 26).

## 4. What must not change

- Nothing a person sees, save where the keys land: no new button, words, mark or layout (a new visible thing would need
  a mock-up shown to him first — D1625).
- A mouse or finger press of any of the four, and every other press of the banner, behave exactly as today — the L1
  behaviour (Load arms → keys on Keep editing; Keep editing → keys back on Load) included.
- What each press does to the schedule — the load, the switch, the sentences it says, the history step — is untouched.
- No other file but `interactions.ts` and the test file, unless the change cannot be made without one — then say which
  and why. Another chat's branch (`claude/msq-b1-screens-135`) changes the top of `interactions.ts` (its imports) and its
  Leave War period button; keep clear of both, so the later merge is easy.
- Do not commit, push, or touch `main`; the Claude chat running the job does that after its read.

## 5. Checks Astra runs before handing back

From `raptor-port/`: `npx tsc -b`; the browser tests in §2 (the whole `e2e/lookbanner.spec.ts`); `interactions.ts` has
no unit test file of its own, so the unit tests that drive the banner's presses: `npx vitest run src/ui/draftsui
src/ui/reqonerow-app src/ui/board.test`; `npm run lint:changed`. Report each command and PASS / FAIL / NOT RUN, and the closing footer of `raptor-executor.md`.

## 6. For the Claude chat running the job (not part of Astra's order)

- **Tier: WALK** (the bug-check order §5, asked 12 Dec 26 by chat 374). Money, published record, saved data, roles, the
  warning list: no — only where the keys land changes; nothing is stored, published or warned. A new gesture, a new
  surface: no — no control is added. A shared drawer: counted YES, the careful answer — the same helper serves the
  week's and the board's banner, the day's selector is drawn on both, and the cyan ring must paint on each. So: the
  scenarios (below), the roll-call, a walk of both surfaces at his PC's size (keyboard only — on a phone a tap is
  unchanged, pictured once each), a break test per surface, the evidence sheet with its `Walk:` line.
- **Scenarios:** Astra builds, so it cannot design them; a fresh, blind Fable and a fresh, blind Opus designed them,
  each blind to the other, on 12 Dec 26, before the build (the brief and both reports: `D:/raptor-work/372/scenarios/`;
  the combined list: §7 below, once both are in).
- **Reads:** a fresh, blind Opus reads Astra's finished code (his D3941); Astra never reads its own build. No security
  read (sign-in and permissions untouched).
- **Order:** loader live → Astra builds (time, tokens and his Codex allowance before and after recorded for the trial's
  tally) → the chat runs §2's tests itself → pull request into `main` → roll-call, sizing (§7.0), walk → the fresh Opus
  read → fixes, re-walk → GitHub green → evidence sheet → his look, the GitHub preview link → his "merge live".
- **Time, roughly:** Astra's build 15–30 minutes (the blind test's were 15–27); the walk and read about 1–1½ hours.

## 7. The combined scenario list

(Filled in by chat 374 once both designers have reported.)
