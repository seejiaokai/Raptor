# U3's fix round 1 — the brief for one fresh Fable builder (chat 223, 30 Nov 26)

You fix S2 step U3 (Admin → Users across squadrons) in the worktree `D:/wt/a223-u3` (local branch `a223-u3`). You did
not build U3. Fault A is a come-back of the ninth read's security F1 (a Save that reaches a right the screen did not
show), so it is yours to fix by his D2233; B–E ride with it. **Check first that you run on Fable** — say your model in
your first line.

## Read first
- U3's brief `raptor-port/docs/superpowers/briefs/2026-11-28-msq-s2-u3-brief.md` — **its head's decisions 1–14 win over
  its body**; U3's build report `…/2026-11-30-msq-s2-u3-build-report.md`.
- The four readers' reports `…/2026-11-30-msq-s2-u3-read-{fable,opus,astra,security}.md` and their proofs
  `…/2026-11-30-msq-s2-u3-read-proofs/*.txt` (each a `.test.tsx` saved as text).
- The two walk reports `…/2026-11-30-msq-s2-u3-walk-{d,p}-report.md` (F1 and F-L1 below come from them).
- `.claude/rules/decisions/people-accounts.md`, `.claude/rules/decisions/design.md`; full rows by the shell's grep
  (`grep -h -E '^\| D(2626|2629|2635|2647|2652|2654|2730|2821|2907|2955|2956) \|' .claude/decisions-full/*.md`).
- Not findings, never build for them: D2955 (a road needing code typed into the browser's developer tools), D56 (harm
  only in data already stored), D785 (a scheduler who is not an admin), [MSQ-S2-U1-READS-LEFT] (f) (a row a draw has
  regrouped on screen keeps its pick), the squadron number's flash after a pick (the core's step K11, not built).

## The faults — every one reproduced by the host on the U3 tip `d0b5df424`
**A (HIGH — Fable F1 = Opus 1, one root).** A Plan holder (Hunter, 142's admin, Plan of 149) stands on People and,
since decision 1, under "▸ 142". His row opened UNDER the fold escapes both guards that close or refuse a row whose
Plan was taken unseen: `listedNow` and `stillListed` in `ui/UsersPanel.tsx` compare only the open row's place, and the
fold's place does not move when his Plan goes. Two cases: (a) the row put away and brought back is reopened with the
pick kept (Opus proof 1 — must be: brought back closed, nothing given); (b) Save with nothing redrawn writes View
(Fable proof 1, Opus proof 2 — must be: refused, nothing written, the note, as when opened on People). Two fixes are
offered — Fable's (`rowOnPeople`, judged at the press) and Opus's (`people` held in `PageAt`/`ListAt`, judged at both
guards and by `useOpenWorkJudged`). **Opus's covers case (a) as well; Fable's only (b). Build the one that makes all
three proofs pass** (likely Opus's shape, or Fable's plus the `stillListed` half), and keep the side effect both name
on the safe side (a man GIVEN Plan unseen under the fold is refused too). Proofs: `zz-fable-1`, `zz-opus-1`, `zz-opus-2`.

**B (walker D's F1, the host confirmed it in `docs/img/handpass/2026-11-30-msq-s2-u3/d/U01-5-no-role-word-hunter.png`).**
On a desktop the short rows show no role words ("· admin", "· master admin, full access"): `src/ui/postout.css`
l.98 `#page-admin .od-rw{display:none}` (shown only ≤820px). The approved drawings (`u6-d-folded-crop`,
`s2-16-d-admin-opened-crop` — find them under `raptor-port/docs/` by name) show them on a desktop. Also the uneven gap
before "· also plans 149" (walker D's L3). Show them on the desktop as the drawings do, the gap even; check where else
`.od-rw` is drawn on `#page-admin` (Posting in/out's rows share the class?) and do not change those unless the drawing
says so — name what you found.

**C (P2 — Astra 1 = walkers' F-L1).** Kestrel searches "Ran", opens Ranger's short row under 142, picks None
unsaved; a further search "Osp" draws "▸ 142" closed and hides the still-open changed row — against decision 3 (the
group holding the open row stays drawn open whatever the search does). Astra's fix in its report: work out the
retained editor's placement without search or filter, use it to keep the group open and to close the row as Cancel
when that heading is pressed. Proof `zz-astra-1` (two tests).

**D (P2 — Astra 2).** The Filter's CAT choices leave out the page's own archived men, yet the same ticks filter the
Archived fold. Add the page's own archived men to the CAT population — **never another squadron's archived men**
(R6). Proof `zz-astra-2`.

**E (P3 — Astra 3).** Escape on a Plan holder's row opened under his home's fold returns focus to his People copy.
Focus goes back to the copy that was opened. Proof `zz-astra-3`.

## How
- **Red first, every fault:** copy each proof from `…-read-proofs/<name>.test.txt` into `src/ui/<name>.test.tsx`, see it
  fail, fix, see it pass; then turn each into a lasting test in U3's own files (`src/ui/msq-s2-u3-page.test.tsx` or
  `-edit.test.tsx`, A beside `msq-s2-rejudge10` §60's case) and delete the `zz-` files. B gets a test too (a jsdom style
  check or a computed-style read, whichever the project already uses for `.od-rw`).
- Run, one file at a time: the new and changed test files; `msq-s2-rejudge10`, `msq-s2-rejudge5`, `msq-s2-u3-model`,
  `msq-s2-u3-page`, `msq-s2-u3-edit`, every test file that names `UsersPanel`, `usersfilter-model` or `.od-rw`; and the two
  tests that scan source text (`raptor-port/docs/gates-and-deploy.md` names them).
- Work only in `D:/wt/a223-u3`. **Do not commit, push, build (`npm run build`), take the checks lock, or run the full
  unit suite** — the host does those. Do not touch the MAIN folder, `HANDOFF.md`, or any record file.
- Words: no new sentence a person reads, unless a fault cannot be fixed without one — then stop and say so.

## Hand back (your final message — a report file is refused)
Per fault: the cause as you found it, what you changed (file and function), the tests seen failing first and then
passing, and anything you chose between (A's two fixes). Every file you changed. Anything a person will now see
differently. Anything you met that is not one of A–E, as a lead, unfixed.
