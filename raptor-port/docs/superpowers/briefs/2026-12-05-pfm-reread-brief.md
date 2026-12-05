# [PAGES-FOLLOWS-MAIN] — the narrow re-read of the fixes (pull request 910), chat 294, 5 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report; do not open `HANDOFF.md`'s blocks, `raptor-port/docs/handpass/`, `raptor-port/docs/img/handpass/`, any
`*-report.md` or any `raptor-port/docs/superpowers/briefs/2026-12-05-pfm-*` file other than this one. Read only; change
no file. Your final message is your whole report, its first line naming your model and the commit you read.

## What was asked (his rulings — read their full rows first)

`grep -h '^| D3353 \|^| D3355 \|^| D3356 ' .claude/decisions-full/*.md` — in short: the GitHub link
(https://seejiaokai.github.io/Raptor/) always shows `main`, rebuilt after every merge; every pull request that changes the
app gets its own preview link (`…/Raptor/pr/<number>/`); **each link keeps its own saved data** — a preview never reads or
changes the main link's saved data on his phone, nor another preview's; Vercel builds `main` only. He looks on an iPhone
(Safari, WebKit) and a Windows PC (Chromium).

## What this read is — narrow

An earlier full read found faults; one commit fixed them. Read **only that commit's code changes** and whether each fix
closes its fault without opening a new one. The changes (diff them against the commit before, in this repo's history
where you have it, or read the files whole):

- `.github/workflows/pages.yml`, `.github/workflows/deploy.yml`
- `raptor-port/scripts/pages-publish.mjs` and `pages-publish.test.mjs`
- `raptor-port/src/storage/dataspace.ts`, `dataspace-boot.ts`, `dataspace.test.ts`; the first lines of
  `raptor-port/src/main.tsx`

What each fix was meant to do:
1. **The main link's build.** A notes-only merge landing while an app merge's checks ran used to leave the main link on
   the build before it (a notes-only push starts no checks). Now one decision (`mainLinkGo` in `pages-publish.mjs`)
   publishes `main`'s newest commit when it is the checked commit, or when only notes came after the checked commit;
   never an older build than the one live, never an app change whose checks did not pass.
2. **A rebuild by hand** (the workflow started by hand) used to publish `main`'s tip unchecked. Now it takes the newest
   `main` commit whose checks passed, through the same decision.
3. **The preview guard** used to search the bundle for the build setting, which the build writes into every bundle
   whether or not the separation code is there. Now it requires the separation code's own words and the preview's own
   space name in the page's entry file.
4. **The closed-preview clean-up** (`pruneClosedSpaces`): a redirected answer no longer counts as "this preview is gone"
   (`servedAnswer`); only a definite "not found" removes a closed preview's data.
5. `main.tsx`'s first import (the separation, before anything else loads) is pinned by a test; the boot comment says why
   the built app's load order is safe.

## The questions

1. Does each fix close its fault — in every order of events (two merges close together, a notes-only and an app merge
   in either order, a failed check, a re-run, a rebuild by hand, a cancelled run)? Can the main link go backwards, stay
   behind for good, or publish an app change whose checks failed?
2. Can the guard in 3 refuse a correct preview, or pass a preview whose bundle lacks the separation?
3. The clean-up: can it now remove the wrong data — the main link's, its own, an open preview's — on any answer (a
   redirect, a 5xx, offline, a cached answer, a preview mid-republish, a phone with no network), or a name that is not
   `pr-<number>`? Can it slow or break the app's start?
4. The workflow's new lines: any script injection through `${{ }}` in a `run:` line, any new write permission a fork's
   pull request could use, any race between two publishes that loses files?
5. Is any new test hollow — would it pass with the fix taken out?

## The rules of a finding

- A claim is a finding only with a concrete failure (the steps, the link, the browser), its cause (file and line) and its
  exact fix (D489). Write each as a failing test the host can run — whole, in your report, marked NOT RUN where you could
  not run it; the host reproduces every finding before it counts.
- **Not a finding (D56):** a problem that lives only in data already stored while the code is correct going forward —
  every store is demo data.
- Not a finding: the GitHub address being public (D3356 narrows D343); Vercel's build allowance; whether the clean-up
  should run at all (that question is put to him separately) — but a clean-up that removes data it should not is one.
- End with a short tidiness note on the changed lines (D489): is anything not needed, said twice, or harder to read than
  it must be — filed, not fixed.
