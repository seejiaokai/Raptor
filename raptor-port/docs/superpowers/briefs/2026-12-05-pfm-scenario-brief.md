# Scenario design brief — [PAGES-FOLLOWS-MAIN] (chat 292, 5 Dec 26)

You are one of two scenario designers, each blind to the other; neither of you built this change. This copy holds the
commit under check; the builder's notes are left out on purpose. **Do not change any file.** Write your whole answer to
the report path your prompt names, and state each scenario in your output as soon as you have it.

## What changed (the diff: `_review/change.patch`, against `main` at 45ccae7e7)

1. **Each GitHub link keeps its own saved data.** `raptor-port/src/storage/dataspace.ts` and `dataspace-boot.ts` (the
   first import of `raptor-port/src/main.tsx`). In a build made with `VITE_DATA_SPACE=pr-<n>` (a preview), the app's
   localStorage, sessionStorage and indexedDB are replaced, before any other module runs, by views that read, write,
   count, list and clear only keys / databases named `space:pr-<n>:…`. With no setting (the main GitHub link, Vercel,
   local builds, tests) nothing is installed. Tests: `dataspace.test.ts`.
2. **Publishing to the GitHub link.** `.github/workflows/pages.yml` runs `raptor-port/scripts/pages-publish.mjs`: the main
   link (https://seejiaokai.github.io/Raptor/, the `gh-pages` branch root) is rebuilt from `main` after main's own
   checks pass; each same-repository pull request gets https://seejiaokai.github.io/Raptor/pr/<number>/, rebuilt on each
   push, taken down when it closes. Tests: `pages-publish.test.mjs`.
3. **Vercel builds `main` only** — `raptor-port/scripts/vercel-ignore.mjs`.
4. Records: his D3356 and the shipping rule's lines (`.claude/rules/shipping.md`).

## His rulings it rests on — read the full rows, they win over this brief

`grep -h '^| D3356 \|^| D3353 \|^| D3355 ' .claude/decisions-full/how-we-work.md`, and the job item
`### [PAGES-FOLLOWS-MAIN]` in `OUTSTANDING.md`. In short (the host's summary — the rows win): every link sent to him is
GitHub's; each built job gets its own preview link; on his "merge live" the main GitHub link shows it; **each link keeps
its own saved data** (D3356); Vercel builds `main` only (D3355).

## What the app saves (where to look for ways a preview could still reach the main link's data)

`raptor-port/docs/data-schema.md` (what is stored), `raptor-port/src/storage/` (browser.ts — the main store; docstore.ts —
documents in indexedDB; boot.ts — which store is chosen, `?fresh=1`, `?nostore`, `?savefail`), the Leave War's
`raptor-port/src/leavewar/state/storage.ts`, the Tracker's `raptor-port/src/tracker/storage.js` and `app/core.js`, the view
choices kept per browser (panel widths, `ui/board.ts`; the page reopened after a failed download, `ui/pagedownload.ts`,
sessionStorage). Sign-in: `ad` / `a` (admin) and `us` / `us` (member) on a fresh store.

## What is asked of you

Design the **walk** — scenarios a person drives in the running app with its own controls, and a few for the publish
step — that would show the change failing. Ask what is missing, not whether the code reads right: which way a preview
link could still see, change or wipe the main link's saved data (or another preview's), or the main link behave
differently from before; what a person does in one browser that moves between the two links (the same tab, two tabs,
a reload, signing out, a failed save, a document added, the Leave War, the Tracker, Undo, a page left open while the
other link writes); and what in the publish flow could take the main link or another preview down.

How the walk will run (so you can design for it): the production build served locally, the main build at `/Raptor/`
and two preview builds at `/Raptor/pr/1/` and `/Raptor/pr/2/` on ONE local address (one browser store, as on his phone),
driven by Playwright in Chromium and WebKit at his iPhone's size and a desktop's; plus this pull request's own live
preview on GitHub once its workflow publishes it.

For each scenario: **steps** by the app's own controls, the **EXPECTED** result and its **source** (a ruling, a
contract line, "as on `main` today", or two places that must agree) — or "RECORD exactly what it shows" where you
cannot name one — and **why it could fail**. Rank them, most likely to find a fault first. Twelve to twenty is plenty.

**Not a finding (his D56):** a problem that lives only in data already stored, where the code is right going forward —
the whole store is demo data, cleared before the database step. A brand-new preview opening on the demo data (not the
main link's data) is the intended behaviour.
