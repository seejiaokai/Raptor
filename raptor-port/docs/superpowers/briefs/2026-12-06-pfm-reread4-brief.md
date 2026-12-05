# [PAGES-FOLLOWS-MAIN] — the short re-read of D3367's build (pull request 910), chat 295, 6 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report; this exported copy has had the handoff, the evidence sheet and the earlier reads taken out. Read
only; change no file. Write your whole report to the file the host names, its first line naming your model and the
commit you read; your final message may be short.

## What was asked (his rulings — read their full rows first)

`grep -h '^| D3356 \|^| D3367 ' .claude/decisions-full/*.md` — in short: each GitHub link (the main link
https://seejiaokai.github.io/Raptor/ and each pull request's preview `…/Raptor/pr/<number>/`) keeps its own saved data
on his phone, all of them sharing one browser storage allowance (about 25 links' worth). **D3367: opening a preview
clears every OTHER preview's saved test data — never the main link's, never its own; a preview switched back to starts
again from the demo data; nothing asks GitHub whether a pull request has closed.** He looks on an iPhone (Safari,
WebKit) and a Windows PC (Chromium).

## What this read is — narrow

One commit replaced the earlier clean-up (which removed only previews whose pull request had closed, by reading a
closing note the workflow left at `pr/<n>/closed.txt`). Read **only its code changes** — `the-fix.diff` at the root of
this copy (`.github/workflows/pages.yml`, `raptor-port/scripts/pages-publish.mjs` and its test,
`raptor-port/src/storage/dataspace.ts`, `dataspace-boot.ts`, `dataspace.test.ts`):

1. **The clean-up** (`clearOtherSpaces`): a preview, 4 seconds after each start (a reload included), removes every key
   named `space:pr-<m>:…` and every documents drawer (`indexedDB` database `space:pr-<m>:…`) of every other preview, and
   leaves a mark `space-cleared:pr-<m>` for each preview it cleared.
2. **The mark** (`installDataSpace`): a preview still open in another tab when it is cleared keeps working and its
   later saves land again — a half store. So a preview that starts and finds its own mark throws away all its keys and
   its documents drawer (by its known name) BEFORE the app reads anything, removes the mark, and starts from the demo
   data.
3. **The workflow and the publish step:** the closing note, the reopen step, the `closed.txt` refusal and every
   pull-request lookup (`gh api …/pulls/…`) and `pull-requests: read` permission are gone; closing a pull request
   removes its folder whole.

## The questions

1. Can the clean-up or the mark ever remove the main link's data, a preview's OWN data while it is in use, or anything
   that is not a `pr-<number>` preview's? Look at the name matching (`pr-1` beside `pr-12`), the order of reading and
   removing keys, and Safari without `indexedDB.databases()`.
2. The mark, in every order of events: two tabs of the SAME preview; a preview cleared while open, then reloaded, then
   cleared again; the mark written while the store is full; a reload in the 4 seconds before the clean-up runs. Does a
   cleared preview always start again from the demo data, never from a half store, and never lose data it should keep?
   Does the drawer's delete always finish before the app opens the drawer (`src/storage/docstore.ts`)?
3. Does the new `space-cleared:` key ever reach the main link's own code — a loop over every key (the browser backend's
   load and legacy import, the Leave War's, the Tracker's) — or the app inside a preview?
4. The workflow: is anything still asking GitHub about a pull request? Does each job still do what its event says
   (publish, notes-only take-down, close), with no permission it no longer needs? Any script injection through `${{ }}`
   in a `run:` line?
5. Is any new test hollow — would it pass with its fix taken out?

## The rules of a finding

- A claim is a finding only with a concrete failure (the steps, the link, the browser), its cause (file and line) and its
  exact fix (D489). Write each as a failing test the host can run — whole, in your report, marked NOT RUN where you could
  not run it; the host reproduces every finding before it counts.
- **Not a finding (D56):** a problem that lives only in data already stored while the code is correct going forward —
  every store is demo data.
- **Not a finding — his choices:** a preview gone back to having lost its test data (the cost he accepted in D3367); a
  re-run by hand of an OLD workflow run putting an older preview build back, or taking a reopened one's preview down,
  until its next push (filed as [PFM-RERUN-OLD], previews only); the GitHub address being public (D3356); Vercel; a case
  that needs someone to push crafted files to the `gh-pages` branch by hand.
- End with a short tidiness note on the changed lines (D489): is anything not needed, said twice, or harder to read than
  it must be — filed, not fixed.
