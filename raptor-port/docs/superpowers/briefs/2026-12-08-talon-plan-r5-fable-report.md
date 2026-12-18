# Revision 5 of the talon plan — the fresh Fable's report (chat 308, night of 7–8 Dec 26)

A fresh Fable helper (his D3421) folded the scripts' read (`2026-12-07-talon-plan-read-r5-scripts-opus.md`) into
Revision 5. Its file tool was refused a report file, so the host saved its closing message here, the wording
unchanged but for this head and the host's check at the foot. Work folder: `D:/raptor-work/308/talon-r5-fable/`.

## Its summary

1. Plan is Revision 5, 1,554 → 1,764 lines; `npm run docsize` OK.
2. Appendices A–D equal the files in `D:/raptor-work/308/talon-r5-fable/` byte for byte; D unchanged, 28 tabs.
3. **Finding 1 is not applied as the reader wrote it.** The reader's first line (roots widened to the walk folder)
   breaks step 3.4: on `main` 16 of its own 90 added pictures lose their only reason on the new history. Replaced;
   the reader's second line is taken as written.
4. New figures: `main` 8,358 → **8,485** kept (909 MB, +127, +9 MB); all branches 10,171 → **10,423** paths (+252);
   talon still about 2.4 GB. None of revision 4's kept pictures is lost.
5. The reader's +90 / +196 reproduced exactly, and all are inside the +127 / +252; the extra 37 / 56 come from the
   new form 4.
6. Step 3.4 simulated on all 111 refs with the final script: same ids and paths in every keep file, no reason lost,
   no new "named but absent" line.
7. A → B → C on a copy of the reader's made-up project: **ALL PASS**; also on a second made-up project with the
   read's own cases and a stale branch.
8. B's guard refuses a non-bare repo and a bare repo outside `D:/raptor-work/`, nothing run. Two refusals added,
   because the reader's guard would have accepted backup 1 itself.
9. C's fifth argument fails on a wrong branch list (one too many, one missing) and also when the list is not given.
10. The empty stale file gives every branch: 110 of 110 on backup 1.

## Three departures from the reader's fix

1. **Form 4 roots (finding 1).** Both reader lines applied first reproduced its figures (`main` 8,448, all branches
   10,367, both lists byte-identical to the reader's — `readerfix/`). The reader's own 3.4 simulation, run on that
   script (the reader had simulated only revision 4's): on `main` 16 pictures lose their only reason, 10 of them
   the `week-drag-edge-pan/rewalk` and `scrollbar` pictures. Cause: the script counts a folder as named only while
   it still holds a picture; the sheet names `…/walk/`, the filter empties it, so the walk stops being a root. The
   pictures would still be in talon, but `keep-main.tsv` differs by id and path, so 3.4 would have stopped
   rehearsal 2 even with finding 2's fix. The change: the roots are the top walk folder of anything the file names
   (a picture, a folder, a pattern, a dead name), decided from the text and the walk folders' names only — seven
   small edits in A (`mentioned` → `walks`). Cost: 37 more kept on `main` than the reader's fix, 56 with the
   branches, none fewer (`added-over-readerfix-main.txt`; 20 of the 37 are `2026-12-05-traffic-dot`).
2. **B's guard (finding 4).** Backup 1 is a bare repository under `D:/raptor-work/`, so the reader's check would
   have let the filter rewrite it. B now also refuses a path with `backup` in it and a repository whose `origin` is
   on GitHub; follows junctions to the real path; requires the top folder of the bare repository; checks everything
   before any `chdir`, and only under `__main__`.
3. **Decode line (finding 6).** The reader's line decodes a run of `%XX` whole or not at all, so `%20` beside a code
   that does not decode would stop being decoded; the new one falls back to one code at a time.
   And: C fails when the fifth argument is missing; the reader left it optional.

## Each finding and where it landed

| # | Change | Where in the plan |
|---|---|---|
| 1 | Form 4 as above, plus the quoted-name match | Appendix A; §The keep list (story rule, form 4, measured paragraph and table, by-reason lines, new examples line); facts row; "For him" (8,400 → 8,500); rule d and e figures; 1.5 (44 → 43); risk 1; "Not determined" |
| 2 | 3.4 compares id and path only (`cut -f1,2 … \| cmp -`); changed reasons listed and read, a reason lost is a stop; "no new named-but-absent line" stays | Step 3.4; "How step 3 proves it"; rehearsal 2's 3.4 row |
| 3 | Live list made at the end of 1.4 (step numbers kept); the reader's line; count checked each run; a made-up stale unmerged branch in rehearsal 2 | Steps 1.2, 1.4, 0.2; rehearsal table (one row reworded, one new) |
| 4 | B takes the mirror's path as its second argument and refuses anything else | Appendix B; step 2.4, the only place B is invoked; 0.2; rehearsal table (two rows); risk 4 |
| 5 | "Plain `python` — no `-I` here", and why | Step 2.4 |
| 6 | Runs of `%XX` decoded together; form 3 still reads a link up to `#`, and the whole link too when it ends in a picture kind | Appendix A; forms intro and form 3 |
| 7 | "The day's list — `R/day/…`, or `R/day2/…` if the hand read made one" | Step 2.3 |
| 8 | C's fifth argument | Appendix C; step 3.1, the only C invocation; 0.2; rehearsal table; "How step 3 proves it" |
| 9 | One plain line: old merges show without the "Verified" mark, nothing lost | "For him"; risk 6 |
| 10 | Covered by 1: the four `Edit Schedule-phone-…` pictures are kept, 4 of 4 | Fold-in lines |

Finding 6, judged safe: on backup 1 the decode and `#` changes alter no keep list at all; on the made-up project a
page's `x%E2%9C%95y.png` link is kept where revision 4 dropped it.

## Figures

| | Revision 4 | Reader's fix, reproduced | Revision 5 |
|---|---|---|---|
| Kept on `main` | 8,358 / 900 MB | 8,448 / 907 MB | **8,485 / 909 MB** |
| Dropped on `main` | 92,828 | 92,738 | 92,701 |
| Paths, `main` + 110 branches | 10,171 | 10,367 | **10,423** |
| Biggest branch tip | 9,128 / 971 MB | — | 9,380 / 993 MB |
| Every version of a kept path | 9,339 / 1,008 MB | — | 9,491 / 1,020 MB |
| "Named but absent" on `main` | 588 | 588 | 588 |

## What was run (all in Git Bash from the work folder; backup 1 only read)

- `make-r5.mjs` builds the four files from revision 4's (`r4/`), each edit by an anchor found exactly once.
- A on `main`: exit 0, 8,485 kept (`out-main.json`). `run-all.sh`: A on `main` and the 110 live branches, exit 0,
  about 4 minutes, 10,423 paths.
- `after-all.sh`: the comparisons; the 3.4 simulation on 111 refs (190 lines gained a reason, none lost); B's rule
  alone drops exactly what A dropped on `main`, the biggest branch and the oldest; C against rehearsal 1's copy with
  five arguments fails it as it must (V1, V2, V4, 44 V5 lines), V0, V3 and the live-list check pass.
- `e2e.sh` on a copy of the reader's made-up project: A exit 0; B exit 0 started from inside a non-bare repository
  with the mirror as its argument, that repository untouched; C ALL PASS; C's negatives each fail; B refused, exit 1,
  "nothing was run", references unchanged, for a non-bare repo, a bare repo in the scratchpad, one named as a
  backup, one with a GitHub origin, a folder inside a bare repo, a missing folder, one argument only.
- `e2e2.sh` on a second made-up project (a sheet naming `…/walk/` then a `rewalk/` picture, a quoted name with a
  space, `%E2%9C%95` and `%23` links, a stale unmerged branch): revision 5 keeps the three pictures revision 4
  dropped; 1.2's line leaves the stale branch off, and with revision 4's line A stops; B exit 0, C ALL PASS.
- `stale-line.sh` on backup 1: an empty stale file gives 110 of 110 (also one empty line); one unmerged branch made
  stale gives 109; a merged one 110; a name that is only the start of others 110.
- `neg.sh`: C's two stray-file cases fail and run through; A with an extra-keep line matching nothing exits 1 with
  no folder made, and a re-run into a folder holding a list is refused.

## Not proven (its words)

- Revision 5's scripts have had no reader, and form 4 is wider than what the reader measured.
- B has never run on the real history; the 3.4 result is a simulation, not the filter. Both are rehearsal 2's.
- C's stray-file cases were re-tried on the made-up project, not on rehearsal 1's copy.
- Beyond the brief it reworded risks 1, 4 and 6 and two "Not determined" bullets, and added one on whether form 4
  as widened keeps too much.

## The host's check (chat 308, 8 Dec 26)

- The four appendices cut from the plan by the host's own script and compared with the work folder's files:
  byte-identical, 28 tabs in the hand-kept list (`D:/raptor-work/308/host-check/`).
- A run by the host on backup 1's `main`: exit 0, 101,186 pictures, **8,485 kept, 909.4 MB**, 92,701 dropped, its
  list byte-identical to the helper's; every one of revision 4's 8,358 still on it (+127); the blocker's example
  (`week-drag-edge-pan/rewalk/w1-one-day.png`) kept. Across all branches nothing of revision 4's 10,171 lost.
- B's guard asked about the real folders, the filter not started: backup 1 refused ("a backup, by its name"), the
  main folder refused ("not under D:/raptor-work/"), this chat's working copy refused ("not a bare repository"),
  rehearsal 1's throwaway mirror accepted.
- Steps 2.3, 2.4, 3.1 and 3.4 read in the plan: as the table above says.
