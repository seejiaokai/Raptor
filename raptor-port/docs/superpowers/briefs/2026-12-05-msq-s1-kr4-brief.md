# Section 1 (the guard rail), step KR-4 — the bell, the page door, the OIL list's card, Undo and Redo stop refusing for open work; the last doors converted (chat A297, 5 Dec 26; finished by chat A300, 6 Dec 26)

**You are a fresh Opus builder.** Working copy `C:/Users/User/projects/Raptor/.claude/worktrees/msq-s3-bell-next-cfd085`,
local branch `claude/msq-s1-guard-6ae5e1` (no upstream), at `99a9606a2` (KR-3's one commit) or later — a later commit carries only records. Build
**KR-4**, red first. Commit nothing, push nothing, never switch the branch, never `git stash` (the stash list is shared
with other chats; the patch method only). Save your report to
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s1-kr4-report.md` and give it as your final reply.
`raptor-port/node_modules` is a junction to the main folder's: never delete through it.

## What to read first
The plan `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §0–§5 (§5's table: every KR-4
door's row), §7, §8, §11, §12's head (his D2835–D2838 win), §13, §14 (risk 7 above all), and §16's head and §16.2 (G1 —
read only so you leave room for it; **nothing of G1 is built in KR-4**). The reports beside this file:
`2026-11-28-msq-s1-kr2-report.md`, `2026-12-05-msq-s1-kr3-report.md` (KR-3 converted the pick and the switch — **its
shape is yours to follow**, its readings stand), and KR-3's brief and its Fable check
(`2026-12-05-msq-s1-kr3-brief{,-fable-check}.md`): the traps found there (a menu moving the keys before the door, a test
kit that empties `NO_BLOCK_DOORS`, a helper shared with a door not yet converted, the order pinned at each door, the
files that press a door outside the usual filter) apply to every KR-4 door — check each.

His D2825: the guard rail refuses nothing for open work — what is open closes at a door, with no note; "Not saved" still
stops a door (D2594). D2821: on Admin → Users within one squadron, another row or Give access opening drops the first
one's typing with no note.

## KR-4 converts the remaining doors (§5's table)
- **a bell line, the lit bell, the bell's OIL tap, his SANS reminder, a holiday's line:** `state/belltap.ts
  enterForLine` (its `closeShown()` becomes §5 steps 6–7; `askBeforeEntering` is now this door's alone — KR-3's pick
  calls `trackerSwitchAskAtDoor` itself), `openBellRequest`; `ui/topstate.ts openNotice`, `bellTap` (its `oilHit`
  branch, door `'bell'`) — comments only there, unless KR-3's report shows a line must move;
- **the page door, `ownSquadronFirst`, the landing's second ask:** `state/store.ts landOwn`, `landAfterAsk`, `ownFirst`
  (their `closeShown()` → 6–7 inside the landing);
- **the OIL list's card:** `ui/OilDayList.tsx openInput` (`skip: ['oilday']`): the list stays open and re-keys to the
  squadron entered (its picks reset) — as today, asserted;
- **an Undo / Redo:** row 21, `state/undo-wire.ts squadronRefusal` (one line: its `closeShown()` → `closeOpen()`), its
  hook synchronous — it runs §5 steps 2, 6 and the step, **not 3, 3b, 4 or 7** (§14 risk 7: filed for group B's Undo,
  D2636 — not yours); row 13, `store.ts stepPage` → `landOwn`, the full order through the landing.
  `undo/timeline.ts` is left alone (agreed with chat 205, and the bell chat A296 edits it).

Every door name these use (`'line'`, `'bell'`, `'card'`, the page door's, `'undo'`, `'redo'` — read the code for the
exact set) joins the doors that refuse only "Not saved"; then **`NO_BLOCK_DOORS` is removed** — `guardAsk` refuses only
"Not saved" for every door — and with it the checker's old branch (§7: the entry checker asks `whatIsOpen(skip)` at
every entry by his press; its second check, nothing opens behind a refusal, stays for Not saved; the allow-list stays).
Keep `GuardOpts` travelling with one press (G1-2 adds its answer there); never a second wait beside `doorwait.ts`.
`closeShown` stays if anything but these doors still calls it; KR-5 removes what is unused — not you. Rewrite the door
comments that become untrue in the same change.

## Tests, red first
1. **`src/ui/msq-guard-drops.test.tsx`:** take every remaining title off `RED_UNTIL_KR4` (17, as KR-3 left it — confirm
   the count) and remove the list, the `itKr` wrapper's `it.fails` branch and the list's comment (every test a plain
   `it`). Run the file before your source change: each must FAIL — give the count, name any that passes.
2. **The existing files, mapped line by line (§8.2):** `msq-guard-doors-bell` B6, B6b, B6c, B7, B8, B9, B11, B12/B13,
   B23, B25–B29, F2b, K7c re-pointed; B7b's entry, B10, B4b, B17, B20, B22 stay (B4b's "an Input window open beside it:
   refused" lines excepted, as KR-3 found). `msq-guard-doors-undo` B24, B23 re-pointed; K8c stays and gains typed work;
   the card's note block stays silent until Q1. `msq-guard-input-sqn`, `msq-guard-drawn-*`,
   `test-support/msq-guard-a10.ts`: the few refusal lines re-pointed. `msq-guard-open`: §8.2's row (A2, A6, A7, A12, A16,
   A17, A13, A4 re-pointed; A3, A5, A8, A9, A11, A14, A15 stay). `msq-guard-rollcall` R8 widened. `msq-guard-closeopen`
   and its kit: the set's tests go with the set — re-point each to "every door refuses only Not saved". The K0 census
   files and 205's lines: those your doors turn red. "Refused for a window, a row, a form" → re-pointed to "goes
   through, closed, no note", renamed; Not saved stays word for word; a pin of a change he did not make stays. **Every
   line that turns red is named as re-pointed / deleted / stays — none unmapped. Never weaken a test to pass.**
3. **§5's order pinned at each converted door, new, seen failing first** (KR-3's F6 shape): a window with words open and
   chart edits unsaved → the Tracker's question; Stay → the window still open with its words; Discard → through, the
   window closed; and at the landing (row 13) a save the closing started that fails → the Retry note, nothing entered,
   the window closed. Row 21: Logic's value typed → written to 151 (its own squadron), never 142 (§14 risk 7's check).
4. **For G1, told not built:** list each test you made pass or re-pointed whose open form holds two or more boxes
   filled or changed (his D3349) — G1-2 re-points those. Do not change a test's form to dodge this.

## Settled with the bell chat before this build (chat A300, 6 Dec 26)
- Chat 298 (the bell section, now chat 299) checked its branch against the batch base `c79d2895d`: it changes none of
  `state/belltap.ts`, `ui/topstate.ts`, `state/undo-wire.ts`, `state/store.ts`. Its app files are the off-limits list
  below plus `undo/timeline.ts` (the colour save's NOT_STEPS line). The bell's BL0/BL1 (`claude/msq-b1-rest-282`) is
  already in the batch and so in this branch's base — build on it as it stands.
- After KR-4 is in the batch the guard rail gives the live bell chat the word for D3360 + D3363 (his "125A": the view
  switch, a bell line, Undo and Redo drop the slide too) as ONE row in the guard table — never a line in `pick.ts` or
  `store.ts`. Not yours to build.
- KR-3 already re-pointed one `msq-guard-open` line: A7's "a person's window on his own Leave War, then a squadron he
  only views picked by the bar" (a pick). The rest of §8.2's `msq-guard-open` row is yours.

## Off limits — stop and report if one seems to need a change
- `undo/timeline.ts`. The bell chat's files (chat 299 now, `claude/msq-s3-bell-next`; told by chat A300 before this build): `state/perms.ts`,
  `ui/DisplayPanel.tsx`, `state/displaycolours.ts`, `state/sqncolour.ts`, `ui/topbits.tsx`, `ui/AdminPage.tsx`,
  `ui/icons.tsx`, `storage/keyowner.ts`, `storage/tables.ts`, the people-settings files.
- S2's files: `state/accounts.ts`, `state/notices.ts`, `state/acctlines.ts`, `state/units*.ts`,
  `ui/useraccess-model.ts`, `ui/UserAccess.tsx`, and in `ui/UsersPanel.tsx` anything but a guard line.
- `src/engine/` untouched. No word on screen added or changed. Nothing removed that KR-5 removes (§4's list stays).
- A comment line under `raptor-port/src` that gives a reading without `READING D<n>` fails `npm run docsize`.
- A road that needs code typed into the browser's developer tools is not a finding (his D2955).

## Checks (from `raptor-port/`, by its full path inside each command)
- While building: every test file that presses a KR-4 door — `grep -rlE "enterForLine|openBellRequest|openNotice|bellTap|ownSquadronFirst|stepPage|squadronRefusal|globalUndo|OilDayList|tapLine|bellOpen|holidayLine|sansReminder" src --include=*.test.*`
  plus `msq-guard msq-s2 accounts-ui msq-trk msq-night msq-bell`, with `--exclude "**/msq-guard-open.test.tsx"`,
  `--maxWorkers=4`; on the old code first, then yours.
- **The full unit suite under the checks lock**, then `npm run build` under it: `node scripts/gatelock.mjs status`; if
  free, `node scripts/gatelock.mjs exec "a300-guard — KR-4 full suite" -- npm test` (output to a scratchpad file, read
  once near its end) and `node scripts/gatelock.mjs exec "a300-guard — KR-4 build" -- npm run build`. Held: report NOT
  RUN; never wait in a loop. Any red outside your doors: compare with the same file on the old code before calling it
  yours or not.
- `npm run lint:changed` (name any finding); `npm run docsize` passes.

Finish with the executor footer (Status / Changes / Checks / Open items), your readings each marked as yours (none is
his rule), and, for the walk's scenario designers, what only a browser can show.
