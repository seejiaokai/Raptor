# Section 1 (the guard rail), step KR-3 — the pick and the view switch stop refusing for open work (chat A297, 5 Dec 26)

**You are a fresh Opus builder.** Working copy `C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e`
(this chat's own folder), local branch `claude/msq-s1-guard-6ae5e1` (no upstream), at `ed9fe4ee9` — the batch
(`claude/msq-b1-screens-135`, `c79d2895d`) already brought in. Build **KR-3**, red first. Commit nothing, push nothing,
never switch the branch — the orchestrator does all of that. Save your report to
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s1-kr3-report.md` and give it as your final reply.
`raptor-port/node_modules` is a junction to the main folder's: never delete through it.

## What KR is, and what KR-3 is
Read the plan: `raptor-port/docs/superpowers/plans/2026-11-27-msq-s1-kr-no-blocks-plan.md` — §0–§5, §7, §8, §11, §12's
head (his answers D2835–D2838 win over any line that differs), §13, §14, and §16's head and §16.2 (G1 — read only so
you leave room for it; **nothing of G1 is built in KR-3**). Then the reports of the steps already built, beside this
file: `2026-11-28-msq-s1-kr1a-report.md`, `2026-11-28-msq-s1-kr2-report.md` (its six readings — reading 3 is left to
you, below), and the KR-1b commit `c1cbf23e2`.

His D2825: the guard rail refuses nothing for open work — what is open closes at a door, with no note; "Not saved" still
stops a door (D2594). KR-1 built every closer and KR-2 the closing step, with no door calling them: `closeOpen(skip)`
(`ui/guard.ts`, its seam in `state/guard.ts`), `closeThenEnter(skip, stop, enter)` (`state/doorwait.ts`),
`trackerSwitchAskAtDoor` (`tracker/role.js`), the set `NO_BLOCK_DOORS` (`ui/guard.ts`, empty) that makes `guardAsk`
refuse only "Not saved" for a door in it, and the entry checker re-pointed for those doors (`src/testing/entry-checker.ts`).
`src/test-support/msq-guard-closeopen-kit.ts krDoor` is a door built from those pieces in the plan's order — "the shape
KR-3 gives the pick".

**KR-3 converts two doors, and only these two:**
- **the pick** (the bar's list and the ☰ menu's list): `state/pick.ts` — `pickFrom`, `afterAsk`, `enterPicked`;
  `enterSquadron(u, holdNow() === 'war', true)` kept as a belt (§5's table). The ☰ menu's early close before a question
  (`pickWillAsk`, the walk fault of 23 Nov) must still hold: read its tests first and keep them green.
- **the view switch, both ways** (the name badge and the ☰ menu): `state/store.ts` — `switchFrom`, `afterSwitchAsk`,
  `enterRoleView`; the window chip's `skip` = "left open" (no press reaches it, B16).

Each follows §5's order exactly: 1 a change at all → 2 Not saved refuses (the Retry note, nothing closed) → 3 a save
going, the one wait, then from 1 → 3b/4 the Tracker (`trackerSwitchAskAtDoor`) → 5 after Save or Discard, 1–3 again →
6 `closeOpen(skip)` → 7 a save the closing started: the same wait; Not saved → refused with the Retry note; a press
meanwhile drops it → 8 the entry. The three door names `'pick'`, `'toMember'`, `'toAdmin'` join `NO_BLOCK_DOORS`
(no KR-4 door uses any of the three; the bell, the page door, the card and the Undo stay out until KR-4). D2827 B on
the switch's row of §5's table is KR-6's — not built here. Rewrite the door comments that become untrue (the numbered
order above `pickSquadron` and `switchRoleView`, `pickRefused`'s, `pickWillAsk`'s) in the same change, and drop
`pick.ts`'s unused imports. Keep the doors' existing names, `GuardOpts` (`skip` and the rest travel with one press the
whole way — G1-2 will later add its answer to the same opts, so never replace them with a module flag), and the
existing waits; never a second wait beside `doorwait.ts`.

**KR-2's reading 3 is yours to settle:** the Tracker's windows behind its cover (the member view holding unsaved chart
edits) are not closed by `closeOpen`, because the `trk` row's `open()` reads false under `trackerCover()`. Decide
whether the switch back to the admin view needs them closed; whichever you choose, pin it by a test and give your
reason in the report, marked as your reading. If you close them, do it in the switch's own closing (the bridge's
`trackerCloseOpen()`), never by changing the `trk` row's `open()` (`ui/guard.ts trackerWindowUp`) — KR-4's doors still
refuse by it.

## Added after a fresh Fable's check of this brief (`2026-12-05-msq-s1-kr3-brief-fable-check.md`, F1–F8; each claim re-read by the orchestrator and found true)
- **F1 — the pick's third press:** Admin → Users' "Edit on 142 →" (`ui/UsersPanel.tsx editOnPress` → `pickSquadron(home)`)
  converts with the door — no line of `UsersPanel.tsx` changes. `ui/msq-s2-u3-edit.test.tsx` ~l.160 is re-pointed
  (through, the unsaved pick dropped, 142 in view, his whole row opened); ~l.169 (Not saved) and ~l.229 (the Tracker's
  Stay) stay. Name it for the walk's designers.
- **F2 — the menus move the keys before the door:** `ui/SquadronMenu.tsx pick` and `ui/Drawer.tsx pick` call
  `btn.current?.focus()` BEFORE `pickSquadron`, so a typed box is left outside the closing step (§5 6a) with
  `closingForDoor()` false — "A plan needs a name" would show. Both are yours to reorder — the door first, the keys
  back to the button after — and only that line; first read why the focus line is there (the keys returning to the
  menu's button for a keyboard user, the ☰ menu's early close) and keep that working. Keep the menu tests green
  (`msq-sqn-menu`, `msq-view-only-menu`, `topbar-pair`, `msq-pick-*`). Pin the ☰ list by a twin of D3's "a plan's name
  emptied" pressed by `drawerPick`, seen failing first.
- **F3 — KR-2's file goes stale, not red:** `test-support/msq-guard-closeopen-kit.ts noBlockClear()` empties the set in
  `ui/msq-guard-closeopen.test.tsx`'s `afterEach`. It must put the set back **as shipped**, never `clear()`; ~l.410
  ("empty as shipped") → "ships with the pick and the two switch doors, and no other"; ~l.413 and ~l.429 → re-pointed to
  a door still out (the bell's `'line'`). Report them as re-pointed though none turns red.
- **F5 — `askBeforeEntering` is shared:** `state/belltap.ts enterForLine` (KR-4's door) calls it. It stays exported and
  unchanged. The pick calls `trackerSwitchAskAtDoor` itself, behind today's `movesTrackerAway(u)` gate — `krDoor`
  leaves that gate out: do not copy that part. `pickRefused` and `pickWillAsk` keep their code. Pin by a test what a
  pick that does NOT move the Tracker does while a question stands (reached by the keys), marked as your reading.
- **F6 — §5's order pinned at both doors, new, seen failing first, for EACH door (the pick and the switch):** (a) a
  window with words open and chart edits unsaved → the Tracker's question; Stay → the window still open with its
  words; Discard → through, the window closed (this is B13's re-point); (b) for the switch to the member view: a
  template time focused → saved on 142, then the member view; that save failing → the Retry note (its words from the
  note's table), the admin view kept, the window closed; a pointer-down during the wait → no switch, nothing said.
- **F8 — B4b:** in `msq-guard-doors` (and the switch file's B4b, checked the same way) B4b stays **but for** its
  "<id> with an Input window open beside it: refused, and <id> still open" lines, which turn red and are re-pointed
  (both closed, through).
- **The red list, exactly:** after your change the drops file reads **41 taken off, 17 left on** (left on: D1's eight
  bell / page / Undo lines, D2's seven, D7, D8). A title you took off that still fails after your source change is a
  STOP and report — never put back on the list, never the test changed. A title left on that now PASSES (its
  `it.fails` goes red) is a STOP too: your change reached a KR-4 door.

## Tests, red first
1. **`src/ui/msq-guard-drops.test.tsx`:** take off `RED_UNTIL_KR4` every title whose door is the pick or the switch —
   D1's five door lines (the pick ×2, the switch ×3), D1's families "by the bar's list" / "by the ☰ menu's list (a
   phone)", D2's five pick/switch lines, D3, D4, D5, D6 (all four: their doors are the pick and the switch). **Leave on
   it** the bell line, the lit bell, the OIL tap, the SANS reminder, the holiday line, the page door, the Undo of
   "+ New squadron", row 13, D7 (the card) and D8 (the Undo) — KR-4's. Run the file before your source change: every
   title you took off must now FAIL (that is the red); give the count. Any that passes on the old code: name it.
   Keep the list's comment true (KR-4 empties it).
2. **The existing files, mapped line by line (§8.2):** `msq-guard-doors` (pick) B1/B2, B4, B11, B16, B30, B12/B13
   re-pointed; B3, B4b, the beat, B10, B19, B20, B21 stay. `msq-guard-doors-switch` B5, B11, B12/B13, B16, B30
   re-pointed; B4b, B10, B14, B15, B19, B20, B21, P11, row 5 stay. `msq-guard-g` G1's two refusal clauses re-pointed (the
   mode ended; the Quals words gone, 149's box empty). `msq-guard-note`: only the place tests whose door you converted,
   re-pointed to the Retry note (deleting the leads' words is KR-5's). `msq-guard-open`, `msq-guard-rollcall`, the K0
   census files and 205's lines (`msq-s2-rejudge3` ~l.202, ~301; `msq-s2-rejudge4` ~l.1056; `msq-s2-row` ~l.374): only
   the lines your two doors turn red. "Refused for a window, a row, a form" → re-pointed to "goes through, closed, no
   note", renamed; Not saved stays word for word; a pin of a change he did not make stays. **Every line that turns red
   is named in the report as re-pointed / deleted / stays — none unmapped. Never weaken a test to pass.**
3. **For G1, told not built:** his D3349 will later put "Discard what you typed?" in front of the closing when a form
   holds two or more boxes filled or changed. In your report, list each test you made pass or re-pointed whose open
   form holds two or more such boxes — G1-2 re-points those. Do not change a test's form to dodge this.

Seen failing by the patch method only (`git diff > <scratchpad>/kr3.patch`, `git checkout --` the source files, run,
`git apply`, compare) — **never `git stash`** (the stash list is shared with other chats).

## Off limits — stop and report if one seems to need a change
- KR-4's doors and their files: `state/belltap.ts`, `ui/topstate.ts`, `state/undo-wire.ts`, `undo/timeline.ts`, and
  in `state/store.ts` the landing (`landOwn`, `landAfterAsk`, `ownFirst`, `stepPage`) — only the switch's functions
  change there.
- The bell chat's files (chat A296, `claude/msq-s3-bell-next`): `state/perms.ts`, `ui/DisplayPanel.tsx`,
  `state/displaycolours.ts`, `state/sqncolour.ts`, `ui/topbits.tsx`, `ui/AdminPage.tsx`, `ui/icons.tsx`,
  `storage/keyowner.ts`, `storage/tables.ts`, the people-settings files.
- S2's files: `state/accounts.ts`, `state/notices.ts`, `state/acctlines.ts`, `state/units*.ts`,
  `ui/useraccess-model.ts`, `ui/UserAccess.tsx`, and in `ui/UsersPanel.tsx` anything but a guard line.
- `src/engine/` untouched. No word on screen added or changed. Nothing removed that KR-5 removes (§4's list stays).
- A comment line you add under `raptor-port/src` that gives a reading ("builder's reading", "until he answers"…)
  without `READING D<n>` fails `npm run docsize` — write what the rule is, citing its ruling.
- A road that needs code typed into the browser's developer tools is not a finding (his D2955).

## Checks (from `raptor-port/`)
- No census of refusal lines was ever written (F4), so run **every test file that presses either door**: the files
  from `grep -rlE "pickSquadron|switchRoleView\(|topPick|drawerPick|sqm-row|roleBadge|drawerRole|accEdEditOn|krDoor" src --include=*.test.*`
  plus `msq-guard msq-s2 accounts-ui msq-trk msq-night msq-bell`, with `--exclude "**/msq-guard-open.test.tsx"`,
  `--maxWorkers=4`, output to a scratchpad file, the exit code kept; read it once near its end, never polled. Run the
  same set on the old code first (the patch method) so a red you caused is told from one already there. `msq-guard-open.test.tsx` once at the
  end (~12 min). Report each file's pass / fail counts, and `msq-guard-drops`' expected failures before and after (58
  before; after = KR-4's titles only).
- `npm run lint:changed` — no new finding beyond the known complexity ones (name them).
- `npm run build` under the checks lock: `node scripts/gatelock.mjs status`; if free,
  `node scripts/gatelock.mjs exec "a297-guard — KR-3 build" -- npm run build`. Held: report NOT RUN; never wait in a loop.
  (The full unit suite is KR-4's, not yours.)
- `npm run docsize` passes.

Finish with the executor footer (Status / Changes / Checks / Open items), your readings each marked as yours (none is
his rule), and, for the walk's scenario designers, what only a browser can show.
