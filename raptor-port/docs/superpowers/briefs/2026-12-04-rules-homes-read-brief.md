# Brief — a blind read of a change to how his rulings are recorded (chat 258, 4 Dec 26)

**This branch's block in `HANDOFF.md` has been taken out of your copy on purpose. Do not look for it.**

You are reading an exported copy of one commit of the branch `claude/rules-homes-255`. **Read only: change no file.**
Another reader is reading the same change; you will not see their report, and they will not see yours.

## What changed

`CHANGE.diff`, at the root of the copy, is the whole change against its parent branch: three scripts of the document
check (`raptor-port/scripts/docsize-rulings.mjs`, `docsize.mjs`, `backlog-archive.mjs`) and their self-test
(`docsize-selftest.mjs`); the head of `DECISIONS.md`; two rule files every chat loads
(`.claude/rules/record-decisions.md`, `.claude/rules/doc-structure.md`); pointers in
`raptor-port/docs/how-we-work-when-needed.md`, `raptor-port/docs/doc-budget.md` and the `[RULES-PAGES-TIGHTEN]` item of
`OUTSTANDING.md`; and a plan, `raptor-port/docs/superpowers/plans/2026-12-04-rules-homes-plan.md`.

## The source of truth

The owner's three rulings, in their full rows — open each whole, in the shell:
`grep -h '^| D3241 |' .claude/decisions-full/*.md` (then D3243, D3244; and D136, D971, D1941, D201, D29, D137 where you
need them). **The plan is the builder's claim: test it against the rows, do not trust it.**

## Read for two things

**A. The words** — the head of `DECISIONS.md`, the two rule files, the three pointers. For each changed passage:
1. Does it say what the three rulings mean — nothing added that he did not rule, nothing he ruled left out or weakened?
2. Did any OTHER rule that stood in the old wording lose meaning in the rewording? Compare old and new in the diff,
   line by line: every "if", "until", "still", every exception and scope.
3. Does it contradict another rule file, a working guide or a live ruling? Search before you say no.
4. Does it drop a safeguard, or add bulk a chat does not need?
Where the builder wrote "(the agent's reading …)", say whether that reading is sound or goes past his words.

**B. The check.** His D3243: "the document check moves, it does not go — it still fails a decision written nowhere a
builder will read". Find the way that is false:
- a concrete sequence of edits after which a live ruling is stated on no page, named in no backlog item still in
  `OUTSTANDING.md` and by no test, while `node raptor-port/scripts/docsize.mjs` still exits 0;
- or a legitimate recording the check now wrongly refuses;
- or an existing check weakened by this change — the homes check, the change marks, the map, the recorder
  (`backlog-archive.mjs --rulings`, its `--merge` and `--move-rows` paths), the item archiver
  (`backlog-archive.mjs <ID> --homes`);
- or any change of behaviour for a row WITHOUT the new mark.

## What a finding is

A concrete failure: the exact words or the exact steps that show it, its cause, and its fix in words exact enough to
apply. For the check, write each claim as a case in the style of `docsize-selftest.mjs` — its name, the edits, FAIL or
OK expected, the message it must print. You cannot run it; the host will run every one before it counts. No style notes.

**Not a finding:** a problem that lives only in data already stored (D56); anything about the lines of the rulings
pages under `.claude/rules/decisions/` — this part deliberately leaves every one of them as it is, for a later part;
the size limits raised in `docsize.mjs`.

## The report

Findings first, the most serious first — for each: where (the file and the quoted words), what is wrong, the failure
it causes, the fix. Then "Checked and sound": what you checked and found right, one line each. If nothing is wrong, say
so plainly.
