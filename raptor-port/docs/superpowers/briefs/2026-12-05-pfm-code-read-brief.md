# [PAGES-FOLLOWS-MAIN] — the code read of the finished build (pull request 910), chat 293, 5 Dec 26

You are a fresh, blind reader of FINISHED code. You did not write it, and you have seen no walk report and no other
reader's report; do not open `HANDOFF.md`'s blocks, `raptor-port/docs/handpass/`, `raptor-port/docs/img/handpass/` or any
`*-report.md`. Read only; change no file. Your final message is your whole report, its first line naming your model and
the commit you read.

## What was asked (his rulings — read their full rows first)

`grep -h '^| D3353 \|^| D3355 \|^| D3356 ' .claude/decisions-full/*.md` — in short: the GitHub link
(https://seejiaokai.github.io/Raptor/) always shows `main`, rebuilt after every merge; every pull request that changes the
app gets its own preview link under the same address (`…/Raptor/pr/<number>/`); **each link keeps its own saved data** —
a preview never reads or changes the main link's saved data on his phone, nor another preview's; Vercel builds `main`
only. The owner looks on an iPhone (Safari, WebKit) and a Windows PC (Chromium).

## What to read, whole

- `raptor-port/src/storage/dataspace.ts`, `raptor-port/src/storage/dataspace-boot.ts`, the first lines of
  `raptor-port/src/main.tsx`, `raptor-port/src/storage/dataspace.test.ts`
- `.github/workflows/pages.yml`, `raptor-port/scripts/pages-publish.mjs` and its test
- `raptor-port/scripts/vercel-ignore.mjs` and its test, `vercel.json`, the change to `.github/workflows/docs-guard.yml`
- For context, as needed: `raptor-port/src/storage/` (boot.ts, browser.ts, docstore.ts — how the app saves),
  `raptor-port/docs/data-schema.md` (what is stored), and every place the app touches the browser's stores: search
  `localStorage`, `sessionStorage`, `indexedDB`, `caches`, `document.cookie`, `BroadcastChannel`, `serviceWorker`,
  `addEventListener('storage'` across `raptor-port/src/` (the Leave War `src/leavewar/` and the Tracker `src/tracker/`
  included).
- The rules that govern these files: `.claude/rules/raptor-executor.md`, `.claude/rules/decisions/scheduler.md`
  (storage), `raptor-port/CLAUDE.md` §Architecture rules (the persistence funnel, what persists).

## The questions

1. **Can any saved data cross between links?** Any store, key, database, cache, tab-storage note or event a module reads
   or writes that the separation does not cover — including a reference to the real store taken before the separation
   is installed, a module that loads first, a worker, a `storage` event from another link, a sign-in or a failed-download
   reopen note kept in tab storage, the documents drawer, the Tracker's own doorway, the Leave War's.
2. **Can the main link's data change at all because of this build?** On the main build (no space set) nothing must be
   installed; on a preview, nothing must write, clear, migrate or remove a key without its `space:` name.
3. **The closed-preview clean-up** (`pruneClosedSpaces`, run a few seconds after a preview starts): can it remove the
   wrong data — the main link's, its own, a still-open preview's, anything on a failed or odd answer (a redirect, a 5xx,
   an offline phone, GitHub Pages' own caching, a preview mid-republish), or a name that is not `pr-<number>`? Can it
   slow or break the app's start?
4. **The workflow:** can a preview's publish change the main link's files or another preview's; can the main link move
   back to an older commit or publish a commit whose checks failed; can two publishes at once lose each other's files;
   is the close/notes-only take-down safe; can a pull request from a fork, or a crafted branch or title, run anything
   with the repo's write token (script injection through `${{ }}` in `run:` lines included); is a preview refused unless
   its bundle carries its own space?
5. **Vercel:** with `git.deploymentEnabled` and the ignore script, does `main` still deploy, and do branches not?
6. **Correctness of the separated store** (`SpaceStorage`, `spaceIndexedDB`): length / key(i) / clear() semantics, the
   cached key list going stale (another tab of the same link, of another link, the same tab writing), anything a caller
   in the app relies on that the view does not give (`Object.keys(localStorage)`, `for…in`, `localStorage[k]` property
   access, `JSON.stringify(localStorage)`, iteration) — search the app for those patterns.

## The rules of a finding

- A claim is a finding only with a concrete failure (the steps, the link, the browser), its cause (file and line) and
  its exact fix (D489). Write each as a failing test the host can run — whole, in your report, marked NOT RUN where you
  could not run it; the host reproduces every finding before it counts.
- **Not a finding (D56):** a problem that lives only in data already stored while the code is correct going forward —
  every store is demo data. Data a preview stored before this build is gone on purpose.
- Not a finding: the GitHub address being public (his D3356 narrows D343); Vercel's build allowance itself.
- End with a short tidiness note on the changed lines (D489): three questions — is anything there not needed, is
  anything said twice, is anything harder to read than it must be — filed, not fixed.
