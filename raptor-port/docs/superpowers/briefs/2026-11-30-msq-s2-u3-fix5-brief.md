# U3's fix round 5 — the brief for one fresh Fable builder (chat 223, 30 Nov 26)

One LOW finding of the read of four on U3's fix round 4, found by two readers (a fresh Fable, a fresh Opus), each with
the same one-line fix, each having tried it on their own copy with `msq-s2-u3-page.test.tsx` 35/35 green. Worktree
`D:/wt/a223-u3` (local branch `a223-u3`, round 4 at `41fa7ce1a`). Yours by his D2233 (round 4's own rule, R4-2, not
carried to step 2). **Check first that you run on Fable** — say your model in your first line.

## The finding — the host re-ran both proofs on `41fa7ce1a`: `zz-fable-3-f4` 2 of 2 fail, `zz-opus-2-f4` 1 of 1 fails
Kestrel (149's admin) opens Hunter (142's admin, Plan of 149) on People, the keys in the row; Saber (master admin)
archives Hunter — or archives and deletes him — with nothing redrawn; Escape: the keys land on the folded "▸ 142"
heading, whose list (live men only) does not hold him. Should: the search box (step 3, any row of his still drawn,
first). Cause: `raptor-port/src/ui/UsersPanel.tsx escBackAt`, the `order` line — step 2 `under(homeOn(pid, todayIso()))`
has no "a group can hold him" guard, as step 4 now has.

## The fix (both readers')
1. After `man = P(pid)` add `const live = !!man && !man.archived && !man.deleted`.
2. In `order`, replace `...under(homeOn(pid, todayIso()))` with `...(live ? under(homeOn(pid, todayIso())) : [])`.
3. Leave step 1 (`place`) as it is.
4. The comment's step 2: "only for a man live today — an archived or deleted man stands under no heading".
5. A lasting test in `msq-s2-u3-page.test.tsx` under round 4's block (archived, and archived and deleted).

## How
- Red first: the proofs `…/briefs/2026-11-30-msq-s2-u3-fix4-read-proofs/zz-fable-3-f4.test.txt` and `zz-opus-2-f4.test.txt`
  into `src/ui/` as `.test.tsx`, see them fail, fix, see them pass, then the lasting test; delete the `zz-` files (and any
  `zz-fable-say.txt` a proof writes).
- Run, one file at a time: `msq-s2-u3-page`, `msq-s2-u3-model`, `msq-s2-u3-edit`, `msq-s2-rejudge10`, `escwindows`,
  `msq-guard-rollcall`, `msq-sqnlist-escape-over-input`, `oilkeysback`, `msq-squadrons-panel`, and the two source-text
  scans (`engine/inputs-readers`, `state/perms-scan`). **Type-check with `npx tsc -b` from `raptor-port`.**
- Work only in `D:/wt/a223-u3`. Do not commit, push, build, take the checks lock, or run the full suite. Do not touch the
  MAIN folder, `HANDOFF.md` or any record file. Nothing he sees changes; no new words.

## Hand back (your final message — a report file is refused)
What you changed, the tests seen failing then passing, every file changed, leads unfixed.
