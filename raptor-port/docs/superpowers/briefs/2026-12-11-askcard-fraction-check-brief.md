# The night of 11 Dec 26, job 1's bug check — the question card placed to the fraction of a pixel (chat 344's helper)

You are a fresh Opus helper running ONE job of an unattended overnight run for the owner (RAPTOR). The night's chat
(chat 344) coordinates. The owner is asleep: never wait on him. A choice truly his → write it in your report as a
question (the case, what the app does today, a recommended answer) and go on with the rest. You did NOT build this
change — so you may run its check; you never read its code for bugs yourself (the readers do).

## The change under check
Commit `88de0e171` on `claude/msq-s1-guard-340` (now under `b4bb5887e`, records only after it): `raptor-port/src/ui/AskCard.tsx`
— every question card ("Discard what you typed?" and every other card AskCard draws) is hung 9px from the control
pressed; it used to round its left, top and its own measured size to whole pixels, so where a control's edge falls on
a fraction of a pixel (GitHub's Linux fonts) it stood 9.5px away, or 9.3px when hung above. Now it keeps fractions,
sets left/top unrounded, and does not re-apply a position within 0.05px of the last. Tests: `raptor-port/e2e/msq-guard-discard.spec.ts`
(a new test forcing a half-pixel top-bar tab; the gap measure to 0.1px). The builder's run: that spec 63 passed;
`datecal`, `msq-guard-discard-leavewar`, `msq-guard-discard-rows` 52 passed / 11 skipped; 35 unit files 735 passed.

## Where
- Checkout `D:/raptor-work/chats/guard-323` (branch `claude/msq-s1-guard-340`, NO upstream; push ONLY by
  `git push origin HEAD:refs/heads/claude/msq-s1-guard-340`, alone in its own command — but the coordinator pushes
  unless this brief's fix step says otherwise; you commit, staged by name, never `git add -A`). Its
  `raptor-port/node_modules` is a JUNCTION to the main folder's: never `npm ci`, never delete through it. Use
  `git -C`, never `cd ..` above it. Never touch `HANDOFF.md`.
- Scratch, raw captures, walk pictures, reader reports: `D:/raptor-work/344/job1/` (never inside the checkout; only the
  few deciding pictures go to `raptor-port/docs/handpass/kept/2026-12-11-askcard-fraction/`, his D3374/D3391).
- Walk on a FROZEN build: export the commit to a folder under `D:/raptor-work/344/job1/` and build and serve it there
  (`raptor-port/docs/walk-scripts.md`, the order's §7.2), so the checkout stays free. Pick a port not in use (e.g. 4344).

## The method — the bug-check order, in full
Open `raptor-port/docs/bug-check-checklist.md` and do every step that applies, opening each section of
`raptor-port/docs/bug-check-order.md` it names, whole — never from memory. In particular:
1. **The tier** (§5, §2b): answer the eight questions in writing. The card is drawn by one component across many
   surfaces — treat "a shared drawer" as YES unless you can write why not; expect WALK.
2. **The evidence sheet** (§9) at `raptor-port/docs/handpass/2026-12-11-askcard-fraction.md`, laid down first.
3. **The roll-call** (§6, §2a): every place the app opens a question card through AskCard (search `src/` for its
   callers) — each a row, SHOW / USABLE / PAINTED, no blanks; its rows by kind of change (a floating surface; a part
   drawn inside another surface by a different owner; a part drawn in several copies).
4. **Scenarios:** designed by GPT-6 Astra and a fresh, blind Fable helper, each blind to the other (D2443); you combine
   the lists. Astra by the recipe in `raptor-port/docs/codex-guide.md` §"Reading a commit that is not the branch head"
   (an export of `b4bb5887e` with HANDOFF.md, this brief and any sheet blanked; `codex exec -m gpt-6-astra -c
   model_reasoning_effort=high -s read-only -C <copy> -o <report> "<prompt>" < /dev/null > <log> 2>&1`; check the log
   grows after ~90 s). The brief names the screens' job items/plans: the guard rail's (`[MSQ-PICK-GUARD]`, its plan and
   sheet `raptor-port/docs/handpass/2026-12-09-msq-guard-g1/README.md`) and `grep -h 'Look only:' .claude/decisions-full/*.md | grep -i card`.
5. **Size the walk** (§7.0, §2a, `raptor-port/docs/walk-ledger.md` §Before any walk), going through every §7.11 lesson.
6. **The walk:** one or two Sonnet 5.5 walkers (D3362; the night runs Medium, so two side by side is fine), each in its
   own world, driving the frozen build at his iPhone's 402 × 874 (WebKit, touch) and a desktop 1536 × 864 at 125%
   scaling (his PC's), plus at least one size where a control's edge falls on a half pixel. Every card the roll-call
   names that the walk can reach: hung 9px (to 0.1px) from its control, above or below as it should be, wholly on
   screen, text sharp in a close-up, Keep editing / Discard (or the card's own buttons) working; the plain-user round
   (§7.0a). You open every deciding picture yourself, cropped, and reproduce every finding before it counts.
7. **Gates:** the browser tests of every file that measures a question card, and the unit tests of AskCard's callers
   and the two source-scanning tests (`raptor-port/docs/gates-and-deploy.md`). A run of more than one browser file
   takes the checks lock (`node raptor-port/scripts/gatelock.mjs status`; another chat — 345, the hosting trial — may
   hold it: wait, never run alongside).
8. **The code reads** (§4): Astra's read of `88de0e171` is already running, started by the coordinator — its report
   will be at `D:/raptor-work/344/ax1-astra-report.md` (copy `D:/raptor-work/344/ax1`). Beside it, start a fresh,
   blind Opus reader and a fresh, blind Fable reader (the owner's standing call for every code read of the
   multi-squadron build), each given the same brief as Astra's (read it from the top of `D:/raptor-work/344/ax1-astra.log`
   — the text after "user"), on that copy, neither seeing any other report or the walk. Every claim written as a test
   that fails before it is believed; you reproduce every finding.
9. **Fix** what is real, red first (a failing test before the fix), in this checkout; commit; re-walk what the fix
   touched; the sheet's `Walk:` line (§9); the walk-ledger row.

## Stop and report
Your final message (never a file): the tier and its eight answers; the roll-call's count and any MISSING; the walk —
cases, pictures, findings, each reproduced or not; every reader's verdict and each finding's fix with its commit; every
gate's result with counts; the sheet's `Walk:` line; what is left; questions for him. Every reader's report saved under
`D:/raptor-work/344/job1/` (the coordinator moves them into the repo once all have reported).
