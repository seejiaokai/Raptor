# AGENTS.md — for Codex working in this repo

**Who does what now (D67, D590, D601).** Opus 5.6, in Claude Code, plans, builds and fixes at every risk (Model C, D4340); Codex is called as the REVIEWER (Astra the standing reviewer, D1770: code by risk, D4341; every walk's scenarios beside a fresh Opus, D4345; a plan's red team and a changed working guide, first of two, a fresh, blind Opus second and Sol 6.1 only on his call, D1760, D1761) and BUILDS only on his word, each time. The full arrangement, and how Codex reviews and builds: `raptor-port/docs/codex-guide.md` — read it before any review or build.

This file is a bridge: it holds no rules of its own beyond the short list below — it tells you which files carry them.
**Nothing in this repo loads by itself for you. Open what is named here, with your own reads, before you plan, review
or change anything.**

## Read first, every session, in this order

1. `HANDOFF.md` — where things stand; the newest block under `## Now` is the work in hand.
2. Every rule file Claude gets loaded in every chat — read each one whole:
   `.claude/rules/plain-language.md` · `.claude/rules/record-decisions.md` · `.claude/rules/bug-check.md` ·
   `.claude/rules/shipping.md` · `.claude/rules/doc-structure.md` · `.claude/rules/decisions/how-we-work.md`.
3. `raptor-port/CLAUDE.md` — the project guide and its map (§Where things live). Most of its rules are one line;
   the full text of each is a heading of `raptor-port/docs/guide-full.md` — search it, never read it whole.
4. Before planning, reviewing or changing anything in an AREA, that area's rulings file under `.claude/rules/decisions/`
   (`scheduler.md`, `inputs.md`, `leave-war.md`, `oil.md`, `tracker.md`, `people-accounts.md`, `it-flow-guide.md`) — the `paths:`
   at the top of each says which source files it governs. Before any build: `.claude/rules/raptor-executor.md`. Before any interface work — anything
   a person sees: `.claude/rules/ui-design.md` and `raptor-port/docs/design-practices.md` (D812), and the screen-design
   rulings, `.claude/rules/decisions/design.md` (D1554). Before changing or checking a screen, also that screen's job item
   in `OUTSTANDING.md`, its plan, and the full rows whose last cell opens `Look only: [<that item>]`
   (`grep -h 'Look only: \[' .claude/decisions-full/*.md`) — a look-only design choice is on no page (D3241, D3243).
5. A ruling there is ONE line — or, in a file converted to a page (marked `<!-- shape: page -->`; D1735, D1943, D1944, D1947), a statement with its rulings cited after it. Before acting on its detail
   or asking him about it, open its full row:
   `grep -h '^| D149 |' .claude/decisions-full/*.md`.
6. `OUTSTANDING.md` — the one backlog — before telling him anything is undecided, missing or unbuilt (D53).

## What Claude gets from its hooks — you do these by hand

- **Before a question or a drawing for him, look** (D4568, D4573): `node raptor-port/scripts/ask-gate.mjs look "<question>"`
  shows his nearest rulings and what nobody can do today, `near "<words>"` searches on, `row D<n>` opens one. Hold a
  fault the same way before you report or work on it: `today` prints the list. A Claude chat is stopped and shown it.
  A drawing, or a page that shows him a drawing or a question, also needs a list, in a comment at the end of the page's file: each ruling the look shows, marked follows, differs (the page says so) or does not touch this; its fresh reviewer checks it (D4594): `hold <each file to be sent>`. No page reaches him before a second, fresh helper has cleared that exact version (D4599). Your order from `astra-rules.mjs` holds the lines your report ends with.
- **Record his rulings the moment he makes them, BEFORE the work they imply** — the three steps at the head of
  `DECISIONS.md` (for a file converted to a page, the steps for a converted area just below them), then `node raptor-port/scripts/backlog-archive.mjs --rulings`. Ask yourself on EVERY message of his:
  is this a decision, a preference, a correction, a "leave it", a no? Every closing report carries a `Rulings:` line and a `Not checked:` line (D4301), and one on a job the program's print of it (`raptor-port/docs/bug-check-order.md` §9, D4643).
  **Take the next free number after checking the live rulings, the archived numbers and the ranges held by parallel
  branches.** A number named in `HANDOFF.md` is a hint to verify, never permission to reuse one.
- **Run the document check before you end any turn that changed a document:** `cd raptor-port && npm run docsize`.
  It must pass; read what it says rather than working around it.
- **A background command starts in the wrong folder** — move into `raptor-port/` by its full path inside the command.
- **Your working copy may be lean** (his D2290, D2292): a copy other than the main folder leaves out the old walk
  pictures. `node raptor-port/scripts/lean-copy.mjs status` says; `… get <walk folder>` fetches one walk's before you
  look at or write into it (`raptor-port/docs/gates-and-deploy.md` §Lean working copies).
- **Speak to him plainly** (`plain-language.md`): he is not technical. No file names, function names, log lines or
  commit ids in what he reads. Run its "check before you send" on every message.

## Hard limits

- **Never push to `main`, never merge a pull request, never open one for merging.** "Merge live" is his word alone,
  and it cannot be given for anything you built until Claude has read it (D67). Push BRANCHES freely. The GitHub preview
  link he looks at comes with the pull request, which Claude opens (`shipping.md`).
- **Branches:** each build job gets its own branch, `codex/<short-name>`, cut from `main` unless he names another
  base.
- **Heavy checks go to GitHub first, and his PC refuses the ones GitHub can run** (the full unit suite, several
  unit test files together, one slow unit test file, all browser tests, the gate set, Tracker smoke, speed check, the adapted probes, the document
  self-test), printing how to send them. If you cannot push from your
  sandbox, run a single short unit test file yourself; several on one version, a slow one or a heavy check you name in your
  report for the host. It is unsigned until you have read every answer the host gives back (D4851). Any other heavy check
  (several chosen browser files, one probe, several `node --test` files) runs from this checkout's `raptor-port/` through `node scripts/gatelock.mjs exec "<branch> — <what>" -- <command>`, several as one
  command. Never take the checks lock by hand. Every wait for the PC ends at 5 minutes: `PC BUSY — NOT RUN` means nothing
  ran, so do other work and ask again, never in a loop. A fanned-out walk books browser places and takes no lock
  (`raptor-port/docs/shipping-steps.md` §The checks, D3994, D4030, D4032, D4430).
- Never edit `.claude/hooks/`, `.claude/settings*.json`, `.claude/skills/`, a reviewer's brief after its run, or
  this file's limits to get a result accepted. Never weaken a test to pass. Giving a reason never excuses it. Restore any accidental loss.
  If a test now expects the opposite of before, say plainly in the
  closing report what it used to expect and what it expects now. Name his decision that allowed
  the change. If there is none, ask him before the change goes live (D4503). Never delete data or history.
- `reference/` is read-only; `src/engine/` bodies are verbatim ports — a change there is the behaviour change only.
- A change inside `raptor-port/src` never trims a document (D29; How we work and its guide aside, D4502).

## When you stop

**After a read-only review:** return the whole report and change no file; do not commit or push. The host that asked
records the result.

**After an authorised build or filing job:** rewrite ONLY your own block under `## Now` in `HANDOFF.md` (the shape is at
the head of that file): what you changed, on which branch, what was checked and how, every read owed to Claude, and what
is next. Commit and push the branch, following the shipping rules. The next Claude chat starts from that block.
