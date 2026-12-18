# [PAGES-FOLLOWS-MAIN] — the third narrow re-read (pull request 910), chat 294, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report; do not open `HANDOFF.md`'s blocks, `raptor-port/docs/handpass/`, `raptor-port/docs/img/handpass/`, any
`*-report.md` or any `raptor-port/docs/superpowers/briefs/2026-12-05-pfm-*` file other than this one. Read only; change
no file. Your final message is your whole report, its first line naming your model and the commit you read.

## What was asked (his rulings — read their full rows first)

`grep -h '^| D3353 \|^| D3355 \|^| D3356 ' .claude/decisions-full/*.md` — in short: the GitHub link
(https://seejiaokai.github.io/Raptor/) always shows `main`, rebuilt after every merge; every pull request that changes the
app gets its own preview link (`…/Raptor/pr/<number>/`); **each link keeps its own saved data** — a preview never reads or
changes the main link's saved data on his phone, nor another preview's. He looks on an iPhone (Safari, WebKit) and a
Windows PC (Chromium).

## What this read is — narrow

Two commits, 8dab11df0 and cb216f853, fixed what the last reads found. Read **only their code changes**
(`git diff e2ce6a71e 33e8c601f -- .github raptor-port/scripts/pages-publish.mjs raptor-port/scripts/pages-publish.test.mjs raptor-port/src`,
or `the-fix.diff` at the root of an exported copy) and whether each fix closes its fault without opening a new one:

1. **The closed-preview clean-up** (`src/storage/dataspace.ts` `pruneClosedSpaces`, `dataspace-boot.ts`): a preview, a
   few seconds after it starts, removes the saved data of OTHER previews whose pull request has closed — known only by
   the closing job's note `pr/<n>/closed.txt` reading `pull request closed`, served plainly. Now each answer is acted on
   the moment it comes (never held behind a slower one), and a check is given up after 8 seconds.
2. **The workflow** (`.github/workflows/pages.yml`): every change to a preview's folder first asks GitHub the pull
   request's state now — the closing note only while it is closed; a publish or a notes-only take-down only while it is
   open and at this run's push; a reopen takes the note down first, only while open at this push; a failed lookup
   changes nothing. The jobs name the read permissions they use.
3. **The publish step** (`scripts/pages-publish.mjs`): a build carrying its own `closed.txt` is refused; on the main
   link, a tree id counts only when it is a real 40-character id (a failed lookup prints GitHub's error text).
4. **The tests:** several now run the workflow's own step lines in bash with a stand-in `gh` (and `node`).

## The questions

1. Can the clean-up now remove the wrong data — the main link's, its own, an open preview's — or act on an answer
   late? Does the 8-second give-up work on Safari (iPhone) and Chromium, and does a given-up check remove nothing?
2. Can any step now leave a preview wrong for good — a closed pull request with no note, an open one with a note, an
   older build over a newer one — in any order of events, re-run, cancelled run, failed lookup, a push refused and
   retried? Does a skipped step ever make the job report success while the preview is stale in a way nobody sees?
3. Do the permissions given let each lookup succeed, and does any step gain more than it needs?
4. The main link's decision: any way left to publish an app change whose checks did not pass, go backwards, or stay
   behind for good?
5. Any script injection through `${{ }}` in a `run:` line, or a race that loses files? Is any new test hollow — would
   it pass with its fix taken out?

## The rules of a finding

- A claim is a finding only with a concrete failure (the steps, the link, the browser), its cause (file and line) and its
  exact fix (D489). Write each as a failing test the host can run — whole, in your report, marked NOT RUN where you could
  not run it; the host reproduces every finding before it counts.
- **Not a finding (D56):** a problem that lives only in data already stored while the code is correct going forward —
  every store is demo data; previews closed before this work have no note, and their data staying is not a finding.
- Not a finding: the GitHub address being public (D3356 narrows D343); Vercel's build allowance; whether the clean-up
  should run at all (that question is put to him separately); a case that needs someone to push crafted files to the
  `gh-pages` branch by hand (only the workflow writes it).
- End with a short tidiness note on the changed lines (D489): is anything not needed, said twice, or harder to read than
  it must be — filed, not fixed.
