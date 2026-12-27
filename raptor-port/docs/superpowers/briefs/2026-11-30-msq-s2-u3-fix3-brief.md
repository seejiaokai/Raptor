# U3's fix round 3 — the brief for one fresh Fable builder (chat 223, 30 Nov 26)

One LOW fault the read of four found in U3's fix round 2, in the worktree `D:/wt/a223-u3` (local branch `a223-u3`, round
2 at `32e4d7434`). Round 2 promised Escape never leaves the keys on nothing; this road is left open — yours by his D2233.
**Check first that you run on Fable** — say your model in your first line. You built neither round.

## Read first
- Round 2's brief and report: `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix2-brief.md`, `…-fix2-report.md`.
- The four reports on round 2: `…/briefs/2026-11-30-msq-s2-u3-fix2-read-{astra,fable,opus,security}.md` (Astra, Opus and
  security: no hole found); the proofs `…/briefs/2026-11-30-msq-s2-u3-fix2-read-proofs/*.txt` (each a `.test.tsx`).
- The design guide's keyboard rule on where focus returns (`raptor-port/docs/design-practices.md`, search "return").

## The fault — the host re-ran the proof on `32e4d7434` (log beside it): 1 failed, 3 passed
**R3-1 (LOW, Fable).** Kestrel (149's admin) opens Hunter's (142's admin, Plan of 149) row on People, the keys on its
Cancel; Hunter's Plan of 149 goes with nothing redrawn; Escape: the row closes, the next draw shows Hunter off People with
"▸ 142" folded, and the keys are on the page body. They should go to the nearest thing still on the page where he was
working: Hunter's row under 142 if it is drawn, else the "▸ 142" heading. Cause: `ui/UsersPanel.tsx escBackAt` — a People
key looks only on People (then any row of his), and the heading fallback serves only a key whose place is a squadron.
Fable's fix, its steps in the report: read the man from the key; `under(u)` = his row in that squadron's fold, else that
fold's heading; People key → his People row, else `under(his home today)`; squadron key → `under(place) ?? under(his
home today)`; last resort when no row and no heading is drawn (a squadron's only man gone unseen, so its heading went):
the search box `#accFind` (Fable's reading — weigh the Archived fold's button for an archived man; say which you chose
and why). Proof `zz-fable-1-f2` (its first test fails; its pin and two probes pass and must still pass).

## How
- Red first: the proof into `src/ui/`, see it fail, fix, see it pass; a lasting test in `msq-s2-u3-page.test.tsx` under
  round 2's R2-2 block, plus one for the last resort if you can reach it through the page's own presses in the test
  world; delete the `zz-` file.
- Run, one file at a time: `msq-s2-u3-page`, `msq-s2-u3-model`, `msq-s2-u3-edit`, `msq-s2-rejudge10`, `msq-s2-rejudge5`,
  every test file that names `useEscRow`, `keysBack` or `sheetfocus` (round 2's report lists them), and the two
  source-text scans (`engine/inputs-readers`, `state/perms-scan`). **Type-check your changed files with `npx tsc -b`
  from `raptor-port` before you hand back.**
- Work only in `D:/wt/a223-u3`. Do not commit, push, run `npm run build`, take the checks lock, or run the full suite. Do
  not touch the MAIN folder, `HANDOFF.md` or any record file. No new words a person reads; nothing he sees changes but
  where the keyboard ring lands.

## Hand back (your final message — a report file is refused)
The cause as found, what you changed, the tests seen failing then passing, your last-resort choice and why, every file
changed, anything a person will now see differently, leads unfixed.
