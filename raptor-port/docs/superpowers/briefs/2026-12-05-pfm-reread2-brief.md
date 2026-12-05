# [PAGES-FOLLOWS-MAIN] — the second narrow re-read (pull request 910), chat 294, 6 Dec 26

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

One commit, e2ce6a71e, fixed what an earlier read found. Read **only that commit's code changes**
(`git diff e2ce6a71e~1 e2ce6a71e -- .github raptor-port/scripts raptor-port/src`, or `the-fix.diff` at the root of an
exported copy) and whether each fix closes its fault without opening a new one:

1. **The closed-preview clean-up** (`src/storage/dataspace.ts` `closedAnswer`, `pruneClosedSpaces`;
   `dataspace-boot.ts`): a preview, a few seconds after it starts, removes the saved data of OTHER previews whose pull
   request has closed. Before: any plain "not found" for the other preview's page counted as closed — but an open pull
   request whose change turns notes-only has its preview taken down too (`pages.yml`, the preview job's notes-only
   branch, `--remove`), so its saved work was erased. Now: the closing job (`remove-preview`, `--close`) leaves one note,
   `pr/<n>/closed.txt` reading `pull request closed`; only that note, served plainly, removes anything.
2. **The closing job** now fetches every file the publish step imports (it fetched only one and would stop at once).
3. **The main link:** a main-link run whose own commit says "no" asks again with the newest `main` commit whose checks
   passed (an older check's re-run could replace a waiting app merge's run in the queue); a code file renamed into a
   notes path counts as code (the old name is read too); the same contents (git's tree id) as the checked commit
   publishes `main`'s newest when only notes changed and changed back.

## The questions

1. The clean-up: can it now remove the wrong data — the main link's, its own, an open preview's (one never closed, one
   turned notes-only, one closed and reopened and rebuilt, one mid-republish) — or fail to remove a closed one's? Any
   answer that wrongly reads as closed (a cached answer, the site's own 404 page, a redirect, a service worker, Pages
   serving an old copy, a crafted file)? Can it slow or break the app's start?
2. Can a reopened pull request's preview keep its closing note beside its new build, or a closed one lose its note
   (a later main-link publish, another preview's publish, a notes-only take-down racing the close)?
3. The main link's decision and its workflow lines: can it now publish an app change whose checks did not pass, go
   backwards, or stay behind for good? Any `set -e` / failed `gh api` path that now stops a run that should publish,
   or publishes on a failed lookup?
4. Any script injection through `${{ }}` in a `run:` line, any new write permission, any race that loses files?
5. Is any new test hollow — would it pass with its fix taken out?

## The rules of a finding

- A claim is a finding only with a concrete failure (the steps, the link, the browser), its cause (file and line) and its
  exact fix (D489). Write each as a failing test the host can run — whole, in your report, marked NOT RUN where you could
  not run it; the host reproduces every finding before it counts.
- **Not a finding (D56):** a problem that lives only in data already stored while the code is correct going forward —
  every store is demo data; previews closed before this commit have no note, and their data staying is not a finding.
- Not a finding: the GitHub address being public (D3356 narrows D343); Vercel's build allowance; whether the clean-up
  should run at all (that question is put to him separately) — but a clean-up that removes data it should not is one.
- End with a short tidiness note on the changed lines (D489): is anything not needed, said twice, or harder to read than
  it must be — filed, not fixed.
