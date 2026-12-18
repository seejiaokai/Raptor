# [LOOK-CLOSE-KEYS] — Astra's work order, the Model B trial's first build (chat 374, 12 Dec 26)

**Why this job:** his D3941 (12 Dec 26, "ok B") starts the two-week Model B trial — Astra builds the ordinary and
medium-risk jobs, a Claude chat running each. On 12 Dec 26 he picked this fault as the trial's first Astra build
("Yes, prepare it", chat 374; a choice of job, not a standing ruling). Astra starts only once the rules loader is
live ([ASTRA-RULES-LOADER], his D3942). The loader (chat 373, as it told chat 374 on 12 Dec 26) appends the rules
pages whole under "## The rules for this job"; §3 below stays as a note of what they should be, and the chat running
the build checks the loader's list against it. **The loader is live (pull request 956, 12 Dec 26).** Before the
build: bring `main` into the branch, then follow `raptor-port/docs/codex-guide.md` "When you build", its first two
bullets (list the pages, search the rulings and add what applies, make the order and start Astra in the background from
the working folder, check afterwards with `--against`), and open the trial's tally sheet
`raptor-port/docs/superpowers/plans/2026-12-12-model-b-trial-tally.md` "Who writes what, and when" — it takes the usage
figures at the job's start. The full order: §1–§5 saved alone as `order.md`, `order.md` and `full.md` kept OUTSIDE the
working folder (under `D:/raptor-work/<chat>/`), then `node raptor-port/scripts/astra-rules.mjs --order <order.md>
--out <full.md> --item LOOK-CLOSE-KEYS raptor-port/src/ui/interactions.ts raptor-port/e2e/lookbanner.spec.ts
raptor-port/src/ui/scheduler/03-week.css` (the stylesheet for his D3990; add any further file the build will touch).
After the build: `node raptor-port/scripts/astra-rules.mjs --against "<full.md>"` — exit 3 means the build touched
something the order's rules did not cover. (Chat 373's message to chat 374, 12 Dec 26.)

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
  a mock-up shown to him first — D1625). The one visible change, his D3990 (12 Dec 26, "Ok A" to question LK1, its
  pictures on https://claude.ai/artifact/NZ6DD3YJ2dnWtKKSqjemqP — look only): under the keys the week's plans selector
  wears the app's cyan keyboard ring, as the board's does (D1646), never the browser's white one, and never after a
  click or a tap. Build it in `src/ui/scheduler/03-week.css` the way the board's rule is written
  (`src/ui/scheduler/10-board-history.css`, the `#schedBoard … .planselbtn:focus-visible` line: `outline:2px solid
  var(--accent);outline-offset:2px`), `:focus-visible` only, with a browser test naming D3990 that reads the selector's
  outline colour after a keyboard landing on the week, and none after a click.
- A mouse or finger press of any of the four, and every other press of the banner, behave exactly as today — the L1
  behaviour (Load arms → keys on Keep editing; Keep editing → keys back on Load) included.
- What each press does to the schedule — the load, the switch, the sentences it says, the history step — is untouched.
- No other file but `interactions.ts`, the test file and `src/ui/scheduler/03-week.css` (for D3990 only), unless the change cannot be made without one — then say which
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

Designed 12 Dec 26 before the build by a fresh, blind Fable (F) and a fresh, blind Opus (O), each blind to the other
(reports whole: `D:/raptor-work/372/scenarios/fable.md`, `opus.md`; brief `brief.md`). Combined by chat 374; where both
named a case it is one line, marked F+O. Every press a real key, reached by Tab or Shift+Tab (a script's `.focus()`
scrolls first — §7.11 lesson 28). "Lands" = which control holds the keys AND which surface it is on, read when the note
shows and again about 1 s later, with a picture cropped to the selector and its ring. Sources: GUIDE = the design guide
§2 row; PROMISE = §1; MAIN = as on `main` today.

**The roll-call (both agree):** the four buttons are drawn by two renderers only — the week (`html.ts`, the pvBar, Edit
Schedule only) and the board (`SchedBoard.tsx`, a passive effect, a moment after the week); one handler, `routeClick`;
the landing place, the plans selector, one builder (`html.ts planSelectorHTML`) in two homes — the week's day head and
the board's sign strip (`board.ts`). View-only Sched and the next-week peek draw none of the four (must not apply: nothing
to press; D3297 already keeps the keys on View-only's drop-down). The plans menu's own rows ("tap to return to your live
working copy", a plan, a version) already put the keys back on the selector by the keys (`board.ts popMenu`, D1646) —
the yardstick, which the fix must not break or double.

Scenarios, highest risk first:
1. **The landing holds (F+O).** Board, each of the four: the keys on the board's selector at once AND 1 s later — the
   board redraws its sign strip a moment after the press, so a landing on the old selector can be lost. Again on a
   slowed machine (CPU throttled 4–6×; L1's retry is five frames) (O). PROMISE.
2. **That day, not Monday (F+O).** Two days each in a look (Wednesday and Thursday, or Monday and Tuesday); close
   Thursday's by the keys: the keys on Thursday's selector, the other day's look still up; then on the board opened on
   Thursday. PROMISE ("that day's selector").
3. **An older version with nothing to discard, one press (F+O)** — the half of (b) the red tests do not cover: a day
   published twice (Original, AL1), nothing waiting, look at the Original, Enter on Load: it loads at once ("… is back to
   the Original …"), the keys on the selector, week and board. PROMISE; the load MAIN (walk row F-K9).
4. **A load or switch that opens the OIL list (F+O)** (`ui/oilputback.ts`; setup as `e2e/oil-uncancel-load.spec.ts`
   "D818"): the keys must stay in the window that opened, never on the selector behind it; then close the window by
   Later, Save and Escape — RECORD where the keys go each time. GUIDE ("Tab goes round inside it"); popMenu's "unless what
   the pick opened has taken them".
5. **Space as well as Enter (F+O)**, each of the four, each surface: the same landing; no menu opened, the page not
   scrolled (Space acts on release). PROMISE.
6. **One press opens no menu; held keys (F+O).** After one press `.wavemenu` is absent; a fresh Enter or ↓ on the
   selector then opens it on its first item (D1646, MAIN). Held Enter (several key-downs, one up) on each of the four:
   the look closes once, nothing loads or switches twice, one Undo step for a switch, none for Back; RECORD whether the
   repeat opens the plans menu on the selector — if it does, every further repeat picks nothing (sheetfocus `menuKeys`),
   the day's plan unchanged (check the current plan before and after). Held Space: acts once.
7. **The ring on the selector (F+O).** Board: the app's cyan ring (D1646, D1771). Week: the same cyan ring, his D3990
   (12 Dec 26, "Ok A" to question LK1) — today the browser's white one; a click or a tap shows none. Pictured beside
   his approved picture (the page above).
8. **Mouse and finger left as they are (F+O)** — every one of the four, not only Back (the red tests cover Back): no keys
   and no ring on the selector after a click; at phone size a tap the same; and Tab to Back, then a mouse click on it: no
   keys given (a key pressed first must not decide a later click — D3297's precedent) (O). PROMISE; D3295, D3297.
9. **The next Tab and Shift+Tab (F+O)** after a landing, each surface: the stops on the same day of the same surface —
   on the board, never the week behind it, never the top bar or the page's top; RECORD the stops. PROMISE.
10. **Arm, then Back; arm, Keep editing, then Back (F+O):** the keys land on the selector; L1's landings (Keep editing,
    then Load) unchanged; reopening the look from the selector shows Load not armed. MAIN, L1's tests.
11. **The round trip by keys only, three times (F+O):** selector → menu → a version or plan → Tab to Back → Enter →
    selector; never the mouse; RECORD the Tabs from the selector to Back on the board. D1646; PROMISE.
12. **The selector out of sight (F+O):** the week scrolled so the day head is under the top bar, or the day partly past
    the right edge; the board scrolled. RECORD whether the view moves (a day brought to the front rests 20px in, D2295)
    and that the selector with its ring is never under a bar (GUIDE: nothing that takes the keys hidden under a bar).
13. **Other sizes (F+O):** the board at 1000×700, its side column at its 320 floor, a real browser window started at 125%
    (§7.11 lesson 31); the phone size with a keyboard (week and board) — RECORD where the keys land and that nothing
    opens by itself.
14. **A press that does not close the look (F+O):** a read-only (protected) week; "That plan is no longer available";
    "That version is no longer available" — RECORD where the keys go; a fix acting only on success may drop them.
15. **Undo right after a keyboard close (F):** one step back each, then Redo; RECORD where the keys are after Undo
    redraws the day.
16. **View-only Sched (F):** a look changed there gives no control the keys or a ring the person did not press.

Explicit negatives (both): no third renderer of the four buttons; Escape closes no look (not a fifth key, not in scope);
members never reach the edit banner; "Load onto working copy" is never drawn on a saved plan.
