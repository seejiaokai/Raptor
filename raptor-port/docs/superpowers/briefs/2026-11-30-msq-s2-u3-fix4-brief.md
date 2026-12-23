# U3's fix round 4 — the brief for one fresh Fable builder (chat 223, 30 Nov 26)

The read of four on U3's fix round 3 found the same promise broken a third time in one function: `escBackAt` in
`raptor-port/src/ui/UsersPanel.tsx` (where the keyboard goes after Escape closes a row on Admin → Users) still has roads
that end on nothing or on the wrong place. Worktree `D:/wt/a223-u3` (local branch `a223-u3`, round 3 at `fc3ef65da`).
Yours by his D2233. **Check first that you run on Fable** — say your model in your first line. You built no earlier
round.

**This round is a reshape, not a patch (his D2404, D2238: remove where the faults come from):** one exit, so no road can
skip the last resorts. The function works out a list of candidates in order and returns the first one drawn on the page;
every key — People, a squadron's fold, the Archived fold — goes through the same tail; the search box `#accFind` is always
last, so the answer is never nothing.

## Read first
- Round 3's brief and report: `raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u3-fix3-brief.md`, `…-fix3-report.md`;
  round 2's (`…-fix2-brief.md`, `…-fix2-report.md`) for R2-2.
- The four reports on round 3: `…/briefs/2026-11-30-msq-s2-u3-fix3-read-{astra,fable,opus,security}.md` (security: no
  hole); proofs `…/briefs/2026-11-30-msq-s2-u3-fix3-read-proofs/*.txt`, host logs beside them.
- The design guide's keyboard rule on where focus returns (`raptor-port/docs/design-practices.md`, search "return").

## The faults — every proof re-run by the host on `fc3ef65da` and failing
- **R4-1 (LOW — Fable 1 = Opus 1 = Astra-1).** Kestrel (149's admin) opens an archived man's row in the Archived fold
  (Merlin or Osprey), the keys inside it; another admin deletes that man, nothing redrawn; Escape: the keys on the page
  body. Should: the Archived fold's button where it still stands (other archived men), else the search box. Cause: the
  Archived-fold key returns before the round-3 chain. Proofs `zz-fable-1-f3` (two cases), `zz-opus-1-f3`, `zz-astra-1-f3`
  (its first test).
- **R4-2 (LOW — Astra-2).** Merlin archived (so the Archived fold stands); Kestrel opens Osprey's People row; Osprey is
  archived and deleted unseen; Escape: the keys go to the Archived fold, which does not hold him (Enter would open other
  men's archived records). Should: the search box. The Archived fold's button is a candidate only for a man who is
  archived, NOT deleted, and of the page's own squadron. Proof `zz-astra-1-f3` (its second test).

## Must still hold (the earlier rounds' tests, unchanged): the exact row where drawn; for a fold that folds back with
the row, that fold's heading (R2-2); a People row whose man left People unseen → his row under his home's fold, else that
heading (R3-1); never another copy of the man while a row or heading of his place stands; no fold opened, nothing he sees
changes, no new words. Weigh Fable's note in its round-3 report (a man moved between two other squadrons unseen: old
squadron's heading vs where he is now drawn) — keep round 3's order unless the reshape makes the better order free; say
which.

## How
- Red first: the proofs into `src/ui/`, see them fail, reshape, see them pass; lasting tests in `msq-s2-u3-page.test.tsx`
  under round 3's block (R4-1 both cases, R4-2); delete the `zz-` files.
- Run, one file at a time: `msq-s2-u3-page`, `msq-s2-u3-model`, `msq-s2-u3-edit`, `msq-s2-rejudge10`, `msq-s2-rejudge5`,
  `escwindows`, `msq-guard-rollcall`, `msq-sqnlist-escape-over-input`, `oilkeysback`, `msq-s2-d2826`, `msq-s2-row`,
  `msq-squadrons-panel`, `msq-users-filter`, and the two source-text scans (`engine/inputs-readers`, `state/perms-scan`).
  **Type-check with `npx tsc -b` from `raptor-port` before you hand back.**
- Work only in `D:/wt/a223-u3`. Do not commit, push, run `npm run build`, take the checks lock, or run the full suite. Do
  not touch the MAIN folder, `HANDOFF.md` or any record file.

## Hand back (your final message — a report file is refused)
The shape you built (the candidate order for each kind of key), the tests seen failing then passing, every file changed,
anything a person will now see differently, leads unfixed.
