# [RULES-PAGES-TIGHTEN] — what rewording can and cannot cut (chat 274, 4 Dec 26)

His D3000: Fable rewords the scheduler's, the Leave War's and People & accounts' rulings pages concisely — the same
rules in fewer words, none dropped or changed in meaning, every ruling still cited. This is the measure taken before any
reader was called, and the question it raised for him. Branch `claude/rules-pages-tighten-274`, cut from `main` at
e9c81160d.

## 1. What was done

- The scheduler's page (`.claude/rules/decisions/scheduler.md`, 139,077 bytes, 440 bullets) was read whole, line by
  line, as an editor: for each line, the shortest wording that keeps every rule, condition, exception, number, on-screen
  word, status (built / not built / live) and reading mark.
- The rewording is on the branch as a TRIAL — read by nobody yet, not for merging as it stands. 83 lines changed:
  81 reworded, one taken out (the delete list's notes line, D710, which the line above it already states and cites),
  and the "Settled before this list" section's group names ("The late-input mark:", "Board behaviour:", …) turned from
  a prefix on each of its 38 lines into eight small headings.
- Every reworded line was checked by script against its old line: the same rulings cited in the same order, the same
  quoted on-screen words, the same numbers, the same file names and backlog item names, none over 600 characters, none
  longer than before. `npm run docsize` passes on the trial page.

## 2. The measure

| | bytes | share |
|---|---|---|
| The scheduler's page before | 139,077 | |
| After the trial rewording | 137,947 | |
| **Saved by wording alone** | **1,130** | **0.8%** |

The page is already tightly worded: each raise of its size limit came with a trim by the chat that raised it, so there
is little left that is only words. A first sample of the Leave War's page reads the same; People & accounts' sits five
bytes under its limit.

Where the scheduler's page's size is (bytes, by section):

| Section | bytes | share |
|---|---|---|
| Built, stated here: their tests hold only part | 56,915 | 41% |
| Not built yet (mostly the two-squadron design) | 23,971 | 17% |
| Settled — leave as they are | 17,832 | 13% |
| The standing rules by screen (eleven sections) | 34,808 | 25% |
| Head, the held-by-tests line, other areas | 5,551 | 4% |

The Leave War's page: 55,087 of 109,503 bytes (50%) is its "Built, stated here: their tests hold only part" section.

In the scheduler's built section, 130 of its 180 lines (38,359 bytes) cite only rulings that a test file already names
— named, but (by the section's own heading) guarded only in part. By his D1944 and D1941 such a line leaves the page
for the "Built, held by tests" line once a test holds it whole. That, not wording, is where a real cut is.

## 3. The question put to him (4 Dec 26), and the recommendation

- **A (recommended):** stop the rewording; open instead a job that takes the built rules area by area, reads each line
  against the tests that name it, and sorts it — already guarded whole (its line leaves now), needs these test cases
  (written, then it leaves), or cannot be guarded by a test (stays). Each step read by Astra and a fresh Opus and live
  on his "merge live", as any rules-diet step.
- **B:** carry on as asked — all three pages reworded, each read twice and merged on his word, for about 1% a page.
- **C:** both.

The other two parts the backlog item files — the look-only lines for work not yet built moved to their job notes
(D3241, D3243), and the chains of changed rulings restated (D3244) — are not in this chat's opening line and stay
filed; under D3243's narrower test the first is smaller than the 9,800 characters measured before it.

## 4. His answer — "A" (4 Dec 26), his D3306

The rewording stops and nothing of the trial merges: the trial page was taken back off the branch the same hour (it is
in the branch's history, commit b88e166b9, should a line of it ever be wanted). D3306 replaces the rewording ruling,
D3000: each built rule on a page is sorted against the tests that name it, and its line leaves once a test holds it
whole; the plan is put to him before the job starts. The pilot and the plan follow in their own files, linked from the
backlog item.
