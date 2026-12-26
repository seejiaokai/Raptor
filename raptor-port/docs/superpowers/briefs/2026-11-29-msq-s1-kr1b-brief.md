# Section 1 (the guard rail), step KR-1b — Admin → Users' four closers, no door calling them (chat A215, 29 Nov 26)

**You are a fresh Opus builder.** Working copy `C:/Users/User/projects/Raptor/.claude/worktrees/msq-s4-walk-c1b6e5`,
local branch `a215-s1` (= `claude/msq-s1-guard-6ae5e1`), with the batch brought in after D2826 at `<D2826 MERGE — the
orchestrator fills this in before you start>`. Build **KR-1b**, red first. Commit nothing, push nothing — the
orchestrator does. Save your report to `raptor-port/docs/superpowers/briefs/2026-11-29-msq-s1-kr1b-report.md` and give
it as your final reply.

## What KR is, and what KR-1b is
Read the plan: `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §0–§3, §7, §8, §10, §11,
§12's head (his answers D2835–D2838 win over any line that differs). His D2825: the guard rail refuses nothing for open
work; what is open closes at a door, no note; "Not saved" still stops a door (D2594). His D2821: on Admin → Users, within
one squadron, another row or Give access opening drops the first one's typing with no note. KR-1 builds **every closer,
with no door calling it yet** — nothing a person sees changes in this step. KR-1a (A211, `613f60be8`…`df9f606d9`; its
brief and report beside this file) built every closer but Admin → Users' four. **KR-1b builds those four:**
- `ui/UsersPanel.tsx` — the `userrow` / `archrow` reports in `useRowReports`, the `giveaccess` report and the
  `addperson` report move from `useGuardWork` to **`useGuardOpen(id, open, close)`** (`ui/guard.ts`, KR-1a), handing:
  `userrow`, `archrow` → `closeRow` (from `pressPaths`); `giveaccess` → `closeGive` (from `pressPaths`, the one
  `Waiting` gets as `onClose`); `addperson` → `shutAdd`. **Each is called with NO argument** — `closeRow()` and
  `closeGive()` bare take the silent path (the `found === true` branch is the judge's, never the guard's); each lets go,
  says nothing, writes nothing (205's answer, 27 Nov; A217 keeps them so under D2826, pinned by its own test).
- **"Open" counts, changed or not** (the plan §3's last paragraph; 205's answer): the report's `open` is "the row / Give
  access / the add form is open", and `counts` follows `open` (the default) — an opened, unchanged row closes silently at
  a door, so the judge never raises its "…changed while it was open…" note. **No refusal is added by this.** Today's
  `useGuardWork` second arguments (`work === 'user'`, `giveDiffers(...)`, `addFormDiffers(...)`) are "changed" — read
  every reader of the old meaning first (`ui/guard.ts` `workOn` and its readers, `test-support/msq-guard-testkit.ts`,
  `msq-guard-open.test.tsx`, `msq-s2-rejudge5`, `-rejudge10`, `-rejudge11`): if only tests read "changed", say which lines
  now differ and why (D2825) and re-point them; if any app code (205's judge) reads it, STOP and report — the
  orchestrator settles it with A217 (the plan §10's open point).
- `useGuardSection('users', …)` **stays** until KR-5, as `useGuardSection('squadrons')` did in KR-1a (the plan §4 removes
  both together; §10's "removed" is read as KR-5's — the orchestrator's reading, KR-1a's precedent).
- **R10** (`ui/msq-guard-rollcall.test.ts`): its "owed by KR-1b" list of the four goes — R10 must now pass with every
  `window` / `row` row carrying a closer, and fail if one lacks it. R1 reads `useGuardOpen`; widen any census line that
  names UsersPanel's old `useGuardWork` calls.

## Tests, red first
Each of the four closers alone shuts its row and writes nothing it does not write today — added to
`src/ui/msq-guard-closers.test.tsx` beside KR-1a's families (its kit `src/test-support/msq-guard-closers-kit.ts`): open a
user row (typed and untyped), an archived row, a Give access (typed and untyped), the add form (typed and untyped); call
the row's guard `close` alone; the row / form is shut, no note on screen, every store unchanged (people, accounts, the
bell's lines, the change history), and the typing gone when it reopens. And one that each `open` counts while unchanged.
Seen failing by the patch method (`git diff > file`, `git checkout --` the sources, run, `git apply`, compare) — never
`git stash`. List by name every new test that passes on the old code.
The 58 failing-first door tests (`src/ui/msq-guard-drops.test.tsx`) stay red in KR-1b (no door calls a closer yet) —
report their count before and after; it must not grow.

## Off limits
Only the guard lines of `ui/UsersPanel.tsx` change (the four reports, nothing in the judge, `pressPaths`, the closers'
bodies or any wording). Nothing in `ui/topstate.ts`, `state/undo-wire.ts`, `undo/timeline.ts`, `state/accounts.ts`,
`state/perms.ts`, `state/notices.ts`, `state/acctlines.ts`, `state/units*.ts`, `ui/useraccess-model.ts`,
`ui/UserAccess.tsx` — A217's (S2) files; if one seems to need a change, STOP and report. No word on screen added or
changed. `src/engine/` untouched. Readings: a comment line you add under `raptor-port/src` that gives a reading
("builder's reading", "until he answers"…) without `READING D<n>` fails `npm run docsize` — write what the rule is, citing
its ruling. A road that needs code typed into the browser's developer tools is not a finding (his D2955).

## Checks (from `raptor-port/`)
- Your files and every guard and S2 test file (`npx vitest run msq-guard msq-s2 accounts-ui`), `--maxWorkers=4`, output
  to a scratchpad file, exit code kept; `msq-guard-open.test.tsx` once at the end (~12 min).
- `npm run lint:changed` — no new finding beyond `ui/UsersPanel.tsx`'s known complexity ones (name them).
- `npm run build` under the checks lock: `node scripts/gatelock.mjs status`; if free
  `node scripts/gatelock.mjs exec "a215-s1 — KR-1b build" -- npm run build`. Held: NOT RUN, never a wait in a loop.
- `npm run docsize` passes.
- `raptor-port/node_modules` may be a junction — never delete through it.

Finish with the executor footer (Status / Changes / Checks / Open items) and, for the walk's scenario designers, what
only a browser can show.
