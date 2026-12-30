# RAPTOR — 142 Flying Programme (React app)

A flying-schedule planner for a fighter squadron: a week of flying waves,
duty crews, sims, ground events and personal inputs, with a validation
engine that flags crew-rest breaches, double bookings, missing briefs and
qualification problems, plus an amendment (AL) workflow for publishing
changes after a day is signed off. No server — per-browser localStorage.

This file is the index. It holds the rules that apply to every task and
routes to where the detail lives; don't duplicate that detail back here.
Each area's own rules — its rulings, its settled decisions, its architecture — load by themselves
when a file of that area is opened (`../.claude/rules/decisions/`); how a change ships
(`../.claude/rules/shipping.md`) and where each new fact goes (`../.claude/rules/doc-structure.md`)
load in every chat. Map: §Where things live, at the end.
**Most rules here are one line** (D390, letter case D4066). Each short form ends by naming its heading in `docs/guide-full.md`. Search for it and open it before acting on a rule's detail or asking him about it. Never load the whole file.

## How to work here

**Write his rulings down at the moment he says them** (21 Sep 26, D4058): in its area's rulings file before the work, where it belongs, not where you work, its home made to carry it; sweep for misses at the first closing point, then only newer messages; closing reports carry `Rulings:` (`../.claude/rules/record-decisions.md`) · full text: docs/guide-full.md §Write his rulings down at the moment

**The newest owner instruction wins** (owner, 17 Sep 26; D90): where two rules conflict, follow the later-dated one and say which you followed and which you set aside; an undated rule loses to a dated one; if the newer one does not clearly cover the case, ask; fix the stale text in the same change · full text: docs/guide-full.md §The newest owner instruction wins

**Flag what the new platform cannot do** (owner, 31 Oct 26 — D1551): when he asks for a feature, or one is designed, say at once if it cannot be done — or only differently, or with a paid licence or the IT side — in a Power Apps code app on Dataverse (D1532, D1536), so he can skip it; unsure, say so and how you will find out. The running list: `docs/superpowers/plans/2026-10-31-m365-move-plan.md` §Platform flags.

**Reach 95% confidence before building.** If the request could reasonably
mean two different things, or a choice would materially change the result,
ask follow-up questions until it wouldn't. Small, unambiguous asks clear
that bar on their own — don't manufacture questions for them. During an unattended run (D596): leave only the work
that needs his choice undone, park the choice in the run's one list, carry on with the rest — never guess his answer.

**Standing order — weigh the whole ecosystem** (owner, 28 Aug 26): on every feature change, before building and before done, reason how it lands across the app (`docs/feature-impact.md`); tell him the ripples, risks and assumptions, ask where a question is genuinely his — the technical how stays yours; in doubt, a one-line heads-up with your call · full text: docs/guide-full.md §Weigh the whole ecosystem

**Standing order — sweep the rules, then hand-test against them** (owner, 20 Sep 26; now inside the bug-check order): on every build, find every ruling that applies, list them for him, check the running build against each (§7.0), pass or fail, and flag at once a new ruling that contradicts or narrows an existing one — name both, say which is newer · full text: docs/guide-full.md §Sweep the rules, then hand-test against them

**Do everything the chosen size of check requires.** Read `docs/bug-check-order.md` by its checklist (21 Sep 26, D4064). A code review plus green tests is not a bug check. WALK and FULL: a walk of the running app, a sheet with pictures; the roll-call first for FULL, and WALK with a shared drawer. No `Walk:` line, no "ready for merge live" · full text: docs/guide-full.md §The bug-check standing order

**The two instruments, both standing:** a per-feature behaviour register (one plain line per ruling, with its id) and `npm run rulecheck` (fails on a ruling no test names, outside the baseline) — run both; the rules-first sweep (`docs/superpowers/briefs/rules-first-red-team.md`) is the third standing review · full text: docs/guide-full.md §The two instruments

**`/brainstorming` is for a big or unclear job** (D4390), and the risk test below still decides whether that job gets a written spec and plan: for small, clear asks, ask the questions, then build · full text: docs/guide-full.md §Brainstorming is the heavy path

**Match the process to the risk** (7 Aug 26, D4054): MEDIUM default (wide visual too): build, a reviewer, report, no spec or plan; LIGHT, cosmetics: build, gates; HEAVY only for silent faults (saved data, roles, engine, parity, perf): spec, plan, tests, final reviews; mid-build review and fix only after hard-to-undo steps; say why, time it, batch · full text: docs/guide-full.md §Match the process to the risk

- **The owner is non-technical** (6–10 Aug 26): what he reads is plain, complete and short — no raw output, what it means for him first, the app's own names; vocabulary, not depth — never hide a limitation; technical decisions are yours to make and explain, product direction stays his (`../.claude/rules/plain-language.md`, every session) · full text: docs/guide-full.md §The owner is non-technical
- **Shipping** — follow `../.claude/rules/shipping.md` (loaded in every chat) for when his "merge live" is needed and what "done" means — live on the GitHub link, Vercel brought up to date (D143, D3356, D4063). The Pages-era wording (10 Aug – 2 Sep 26) moved 24 Sep 26, whole, to `docs/archive/raptor-claude-md-2026-09-24.md`.
- **Models — Model C (D4340, D4341): Opus 5.6 plans, builds and fixes; a fresh Fable when a fix fails once or a design is wrong; code readers by risk, Astra always one, never the writer; plans and guides: Astra, then a fresh Opus (D1760, D1761).** Walks: a fresh Opus until he says Sonnet (D4365). Sonnet: checks, chores · full text: docs/guide-full.md §Models
- **Always hand him the preview link** (24 Aug 26; GitHub's since D3356, Vercel's only when he asks) — now in `../.claude/rules/shipping.md`; this wording, with its superseded auto-merge clause, moved 24 Sep 26, whole, to `docs/archive/raptor-claude-md-2026-09-24.md`.
- **Delegate frugally, by judgment.** Host plans, builds, reads diffs. A fresh Opus walks until he says Sonnet (D4365). Sonnet 5.6: checks, doc chores and small, fully specified fixes, each read by Opus (D588, D3472); never reads code for bugs. Others inherit Opus or name Fable (D4340). No Haiku. Exact specs in; diffs and conclusions back. · full text: docs/guide-full.md §Delegate frugally
- **Token discipline:** send a long run to a file, keep its exit code, read the file; never read `reference/` or any file over ~300 lines whole — grep it or read a slice; while iterating run only the affected test file, the full gate set when built and on the final files, quick checks between (where: D1086, D4701, D4851); prefer a fresh session per task · full text: docs/guide-full.md §Token discipline

**The rules-engine robustness doctrine** (owner, 21 Aug 26): an engine change is ~95% sure to break nothing, tested and walked every time through his five gotcha families — people not following the format, missing input, user errors, deletions and edits from another page, sync between copies; prefer a `VCONF` + `RULE_SPEC` setting to a fixed number · full text: docs/guide-full.md §The rules-engine robustness doctrine

**Task-observer activation** (owner, 15 Aug 26; D969, D1740): the start hook gives the skill-notes short form (`../.claude/skills/task-observer/SHORT-FORM.md`) — a session it did not reach reads that file; the full skill only for a review, a skill's creation or edit, its setup, or a case it misses; the log: `../.claude/skill-observations/log.md` · full text: docs/guide-full.md §Task-observer activation

## Product bar & ideation (owner, 7 Aug 26)

Distilled from the owner's product-standards brief; this section is the
standard — the full brief is deliberately not kept. Autonomy is unchanged:
the confidence rule above still decides when to ask. For when his "merge
live" is needed, follow `../.claude/rules/shipping.md` (2 Sep 26, D4063).

- **Ideate before building non-trivial UX:** restate the problem behind the ask, offer 2–3 directions with a case, rough effort and a recommendation, and let him pick (small unambiguous asks go straight to building); a visual direction gets a picture first — a throwaway comp in the app's own stylesheet, at phone and desktop widths · full text: docs/guide-full.md §Ideate before building non-trivial UX
- **Recommend the right design, not the easy one** (owner, 11 Oct 26 — D754): judge a direction by whether it is intuitive, fits the workflow, behaves the same everywhere and leaves fewer places for a bug — never by how little it changes or how close it stays to the app as built; tell him its cost and which earlier rulings it changes, and let him decide.
- **Challenge a risky ask in a sentence or two**: the underlying user
  problem, any unnecessary complexity, a simpler alternative, a wrong
  assumption — then build what the owner decides, without relitigating.
- **The bar is production, not prototype.** Clear hierarchy and primary
  actions; spacing, type and colour consistent with scheduler.css's
  measured contracts; responsive at phone and desktop (both gated in e2e);
  accessible — labels, contrast, keyboard reach; real empty, loading, error
  and confirmation states on every new surface. No placeholder behaviour
  presented as working.
- **UI quality is a standing decision axis on every change** (owner, 12 Aug 26): on a phone easy to view, spacious, smooth, reachable; on a desktop using the width; weigh it when choosing a shape, say how the choice serves it, and report UI faults and openings seen while driving the build — as options · full text: docs/guide-full.md §UI quality is a decision axis on every change
- **UI copy reads production, never prototype** (owner, 25 Aug 26): no "session-only", "demo", "no server yet" or "controls will land here" caveats on screen — every label written as the database-era user will read it, the prototype truths kept as code comments beside the control (and in HANDOFF); helper text that explains what a control does stays · full text: docs/guide-full.md §UI copy reads production
- **Verified vs assumed, always distinguished.** "Checked" means read or
  run first-hand this session; anything else is stated as an assumption.

**Scoping any new work weighs four axes** (owner, 7 Aug 26), each grounded
in what this repo actually has rather than a generic checklist:

- **Performance & scalability:** read `docs/performance.md` Part 1 before any layout, interface, design or rendering change and run its checklist; DOM ceilings (`probes/perf-port.cjs`) rise only by an argued edit; timing budgets are never gated; every write through the mutation funnel, storage through its one route — no state outside those two · full text: docs/guide-full.md §Performance and scalability
- **User experience.** The bar above, plus the standing proof: the
  live-view pass in §Build & verify is the UX check — drive the built
  bundle, screenshot, and look, before calling anything done.
- **Security:** no secrets in the repo; each user-entered string escaped at the builder; role checks at the page, the write path and the command gate, all asking one module, `src/state/perms.ts`, changed together with `docs/data-model.md` §11 (D200); the sign-in is not security (the links are public, D3356), so nothing sensitive goes in the demo data · full text: docs/guide-full.md §Security
- **Future development & DevOps:** ship through the gated pipeline only — all seven gates in CI, none PC-only (D3500); nothing deploys red; comments say why; each fact to its one home in the same PR (`../.claude/rules/doc-structure.md`); deploy and gate traps written in `docs/gates-and-deploy.md` · full text: docs/guide-full.md §Future development and DevOps

## Build & verify

Run from `raptor-port/`, not the repo root. Five of the seven gates are below, and the adapted probes and the speed check are named after them; which run on his PC and which on GitHub, and when, is `../.claude/rules/shipping.md` §The checks (D1086):

> **Chats run on the Windows desktop** (owner, 17 Sep 26), his phone a remote control. Heavy checks go to GitHub first; live walks may run in Claude's cloud (D4424), finished desktop walk scripts on GitHub (D3993). The container paths below are legacy, kept for their traps, not instructions · full text: docs/guide-full.md §The Windows desktop, and what runs elsewhere

> **A backgrounded command starts in the folder the chat started in:** move into `raptor-port/` by its full path inside it (`cd "<repo>/raptor-port" && …`), or a bare `npm` fails at once and can still exit 0; a hook refuses one that would run elsewhere ([BG-CWD-GUARD], D162) · full text: docs/guide-full.md §A background command starts in the chat's starting folder


```
npm test                    # Vitest — must stay green
npm run build               # typecheck + build
node reference/tfin.js      # the original's assertions — must stay 728/0
npm run test:e2e            # geometry in a real browser — builds & serves itself
npm run smoke:tracker       # the Tracker tab's vendored 345-check browser suite — builds & serves itself
```

`test:e2e` is a gate of its own because jsdom has no layout engine: a puck that
had silently grown to 90px passes `npm test` all day. It runs in CI too.

**Stand up the live view for any UI-visible task, every session** (owner, 6 Aug 26): `npm run build && npx vite preview --port 4173`, driven at `http://localhost:4173/` (never `/Raptor/`), by a short Playwright script that signs in, screenshots the element and looks at it, watching console errors, 4xx and page errors — before saying it works · full text: docs/guide-full.md §Stand up the live view

UI-visible work also needs the wider browser path:
`probes/run.cjs <name> port`, `npm run probes:adapted` (the six adapted
probes), `npm run perf` (the DOM ceilings and two behavioural checks, with
the reference-vs-port timings printed alongside) — all against that same
preview.
A fresh checkout needs `npm ci` first.
**Stop a stray preview server by its port, never by a command-line pattern:** on Windows `Get-NetTCPConnection -LocalPort 4173` → `Stop-Process` (`:4179` for the smoke suite's); a `pkill -f` / `pgrep -f … | xargs kill` inside a compound command matches and kills the caller's own shell · full text: docs/guide-full.md §Stop a stray preview server by its port
**A new Playwright script uses the repo's own browser fallback, never a hard-coded path:** copy `existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}` from `playwright.config.ts`; in the container only, never run `npx playwright install` · full text: docs/guide-full.md §A new Playwright script uses the repo's browser fallback
Sign in as `ad`/`a` (admin, Saber) or `us`/`us` (member, Ranger — not view-only: edits their own Inputs and Quals row); both are seeded accounts on Admin → Users (D166), and an admin-added account takes any password; the username is lowercased, the passwords compared exactly; never print them on the sign-in card · full text: docs/guide-full.md §Signing in for a walk
Login is `#luser` / `#lpass` / `#loginForm button[type=submit]`, same
as `e2e/app.ts`, and `#vWeek .day` is the "week is up" signal. Watch console
errors, page errors and 4xx responses on the way through; screenshot the
element in question and look at it.

**The deployed-site check, the container-only launch recipe, Pages publishing and the two deploy channels** (7 Aug – 17 Sep 26) — overtaken by D59 (Pages gone), D89 (checks on his PC) and D143 ("done" = live on Vercel); moved 24 Sep 26, whole, to `docs/archive/raptor-claude-md-2026-09-24.md`. What is live now: `../.claude/rules/shipping.md` (loaded in every chat) and `docs/gates-and-deploy.md` (GitHub Pages back since D3356: its "The GitHub links").

## Architecture rules (apply to nearly every task)

**New modules follow the one command layer, never a fourth store-pattern** (owner, 16 Sep 26). A new app, tab or module writes through the shared layer over stable ids. Never give it the combination of its own store, storage seam and undo. Raise this at design time (`docs/architecture-direction.md`). · full text: docs/guide-full.md §New modules follow the one command layer

**The store.** `notify()` bumps a version; components subscribe via
`useVersion()` (useSyncExternalStore) and re-read the singletons.
`state/view.ts` holds UI state the engine reads (CURPAGE, SBDAY, ARM,
selection) as module `let`s with same-module setters — ESM can't
reassign across modules. `WARN`/`REST`/`EVD` are reassigned by every
`validate()`: always re-read, never cache.

**The slot-key grammar** — everything addresses through it, the day index first after the prefix (`keyDay()` depends on it); every row carries a hidden `rid` (`engine/rowids.ts`), never printed, and the amendment book resolves rows by it, not by position; a copy strips ids (`stripRowIds`), a parked draft keeps them · full text: docs/guide-full.md §The slot-key grammar and row ids

- Flying seat `di.gi.li.ai.seat` (no prefix) — day, wave, formation,
  aircraft, seat `p` (FCP) or `w` (RCP).
- Duty `d:di.dwi.ri` · Sim `s:di.kind.ri` · Ground `g:di.ri` ·
  Programme `a:di.ri` · `.+` appends · `.xN` is overflow `row.more[N]`.
- `iu:<iid>` — an Unavailable row's person-reassign arm/drop target. The
  input's own id, no day component (one input can cover several loaded
  days, and none is more "its" day than another); addresses `INPUTS`, not a
  schedule row, so it never runs through `slotVal`/`setSlotVal`/`fillSlot` —
  `reassignInput` (`ui/inputedit.tsx`) is its one write path. One man's row of an input
  that holds several is `iu:<iid>~<person>` — one parser, `engine/keys.ts iuParts` (D755, D737).
- Text keys: `dn:` day note · scheduler notes `pn:` programme, `dtn:` duties,
  `sn:` sims, `gn:` ground · `ap:` programme · `wl:`
  wave label · `ff:` formation · `fr:` flight remarks · `it:` in-times ·
  `dl:/dr:` duty · `sr:` sim · `gr:` ground · `st:` stores ·
  `ar:/at:` area/area-time · `tr:` traffic.

**Person identity is a stable hidden id** (14 Sep 26): every crew reference stores the PEOPLE key, never the callsign (`whoId`) — a rename moves nothing; sim `who` alone stays free text; the one add (Admin → Users, D217) refuses a callsign on the roster; an archived man's is free (D286, D295); a deleted man's flown days point at him (D290, D297) · full text: docs/guide-full.md §Person identity is a stable hidden id

**The mutation funnel — bypassing it is always a bug.** All schedule
writes go through `slotVal`/`setSlotVal`/`fillSlot`/`txtGet`/`txtSet` →
`noteChange(key)` → `afterSchedMutate()`. A write that skips it is
never re-validated, never persisted, wears no amendment mark and leaves no
edit-log entry — yet it still shows in the next AL, as an unmarked, unexplained
change, because `publish.ts` derives eligibility, the panel counts and the stored
diff from the canonical `dayDelta`, never from the pending marks (17 Sep 26). Deletes renumber the live key space first, then
call `markDeletion(di, kind)`: its inert `del:di.seq.kind` tombstone reaches
the AL without re-marking the address now occupied by a shifted row. On an
already-published day, compare the removed structure with the current issued
snapshot and its remapped draft-add identity first: add, reorder, then delete
before the AL is a net no-op, not a removal. The bare
`markEdit()` after it remains only the render/history epilogue.

**The persistence funnel — a write that ends anywhere else is lost on reload**
(owner, 8 Sep 26). Every mutation of
`DAYS`/`SCHED`/`INPUTS`/`PEOPLE`/`PLAN` must end in **`HOOKS.histPush`** (never
the raw `histPush`), undo/redo, `loadWeek`, or an explicit `persistPeople()`.
**A change to a week, a request, a person, the planning calendar or the
Leave War is saved only by the command it runs in** (30 Sep 26) — its rows are written from that command's
changes (`[DB-READINESS]` group A, phases 1–3; `docs/undo-contract.md` §0): an in-place
mutation outside every command is not saved, whatever `histPush` it ends in. Anything else is silently
unsaved after a reload — no error, no clue, the edit just isn't there next time. Leave War: whatever it owns about a person beyond
the projection goes in a persisted record laid back on by `setPeople`.

**What actually persists** (verified 17 Sep 26): on a built site nearly everything survives a reload; memory-only is the dev server, tests, `?fresh=1` or storage that cannot be touched; session-only by design: undo/redo and the view state (the change history is kept — D338). An older "session-only" sentence is stale — fix it · full text: docs/guide-full.md §What actually persists

**React owns chrome, strings own density.** The dense surfaces (week,
board, palette) are built by verbatim HTML-string builders and swapped via
innerHTML with string-diffing — that is what preserves scroll, carets and
the phone perf budget. Don't convert them to components.

**The Leave War tab is a second app with a second store** — its own store and storage seam, what it persists, the one absence record and the four seams that cross the boundary, only those four. See `../.claude/rules/seams/leave-war.md` §Architecture. It loads with any Leave War file and every file where the Leave War meets the rest of the app.

**The Tracker tab is a third app with a third store** — its own store and storage doorway, a file format separate from the store, stable ids and three seams. A member has the same access as an admin except for changing flex settings (D1014). No standalone export (D1538). See `../.claude/rules/seams/tracker.md` §Architecture. It loads with any Tracker file and every file where the Tracker meets the rest of the app.

## Coding conventions

- **`src/engine/` bodies are verbatim ports.** Compressed one-line style,
  semicolons, `:any` annotations — leave it alone. A diff there should be
  the behaviour change and nothing else; no tidying, no reformatting.
- **`src/ui/` and `src/state/` are ordinary TS/React**: 2-space indent, no
  semicolons, single quotes.
- **Comments explain why**, in prose, above the code — often the bug they
  fix. That density is the house style; match it.
- **`scheduler.css` carries measured contracts, not preferences.**
- **New and changed code follows React Doctor's rules** (owner D1534, 31 Oct 26): before a push `npm run lint:changed` reports no new finding; a finding is fixed, or kept with its reason in a disable comment on the line above it — never by changing `doctor.config.json`; `npm run lint` runs the whole check the kit's way. The same check runs by itself (D1539): the pull request's `code check`, and a Stop hook that shows the count at a turn's end (`docs/gates-and-deploy.md` §Now).
- **Every bug fix lands with a test that pins it**; new features get new
  tests. Never weaken a failing assertion — understand it.
- **Keep the records true in the same PR — each fact in its one home** (D140, `../.claude/rules/doc-structure.md`): a file change edits `docs/file-map.md`; open work in `../OUTSTANDING.md`, where things stand in `../HANDOFF.md` `## Now`; a passage not needed moves whole to `docs/archive/` (D138, D141); a code change never trims documents (D29, D4502) · full text: docs/guide-full.md §Keep the records true in the same PR
- **Keep `docs/feature-impact.md` true in the same PR** (owner, 12 Aug 26 — the
  walk itself is the 28 Aug standing order at the top of this file, which holds
  the surface list, the flows and the drift-seams): a feature that adds a
  surface, a flow, or a new drift-seam adds a line there.
- **Keep the table list true in the same PR** (owner, D473, 1 Oct 26 — the database comes at the end): a change that adds or
  alters something the app saves updates `docs/data-schema.md` (what is stored) and `docs/data-model.md` (the table it
  becomes) in that change — the table format handed to the IT side at the end is written from them. A new text box
  whose words are saved has a longest length, stated in `docs/data-model.md`; a name too long is refused with the reason, never cut (D226). What a feature needs set up at Microsoft (a job, a right, a connection) is one line under [DB-STEP] (the agent's readings of D4770).

## Stable decisions (do not relitigate)

Each entry is a tripwire: the decision is settled — don't rebuild, re-propose or
re-litigate it. Where a reference doc holds the full story, the line keeps the
decision + a pointer. Owner + date establish authority; keep them.

### Pipeline & repo invariants
- **Push a branch freely; ask before `main`** (D60) and **never push while a PR's checks run** (D151) — moved 24 Sep 26 to `../.claude/rules/shipping.md`, loaded in every chat.
- **Do not watch PRs** (15 Aug 26) — moved 24 Sep 26 to `../.claude/rules/shipping.md` §Pull requests, loaded in every chat.
- `reference/` is **read-only** — the spec for existing behaviour. New features go
  beyond it but must not break it.
- The engine's original **generator is deleted** (git history keeps it). Never
  recreate or rerun it — the engine is ordinary source now; regenerating clobbers
  real work.
- Keep `src/probe-bridge.ts` in sync when adding engine API.
- **Product invariants** (owner, 7 Aug 26 unless noted): a published day keeps the Logic settings it went out
  with — the brief lead it printed (D186), every setting its checks read (D2005) and its OIL's three values (D592,
  D2044); a changed setting reaches it from its next amendment, reading pending at once only where it would change
  the brief the day printed or that day's OIL or its worked times; once anything waits on the day, its working copy
  is checked by today's settings (D2013), and Insights' work hours follow today's (D482); the old "no rule
  versioning" is set aside (D2005) · no
  two-person approval · no "publish all days" · OIL is LL-equivalent · sim notes
  single-line · pucks never wrap · login page stays simple · the talon logo stays
  · a clicked warning lights its crew in the warning colours, never selection blue
  (blue is the puck-click selection only) · **no My Programme page** (don't re-propose it —
  if he asks for it back, the tested implementation is in git history) · **no unit designation
  anywhere** (owner, 23 Sep 26): the bare squadron number is fine, but never paired with the squadron
  abbreviation, and the service abbreviation never at all — not in a title, a print header, an export, a comment
  or a doc (D58); the squadron — and he himself, where a document describes him — is "a fighter squadron" / "a
  fighter squadron scheduler", and the aircraft the bare "F-15" (D63); the Tracker's
  syllabus data is left out of these sweeps (D62), its event box's hint reading the bare type (D64).
- **No Edit-mode toggle** (owner, 9 Aug 26). Being on Edit
  Schedule is edit mode; View-only Sched is read-only. `HOOKS.editMode()` =
  `canEditSched() && CURPAGE==='editsched'` — don't add a third term.

### Standing UI / design rules
- **A click-open popup closes on a click outside it** (owner, 4 Sep 26): any panel, menu or palette a tap opens dismisses on an outside pointer-down, a press on it or its toggle counting as inside (worked example: the ⚙ colour palette, `SettingsSheet.tsx`) · full text: docs/guide-full.md §A click-open popup closes on a click outside it
- **A control the user taps repeatedly must not move under them** (owner, 2 Sep 26): its screen position stays fixed whatever the content it changes does (`RangePicker` pads every month to six rows; pin: `rangepicker.test.tsx`) · full text: docs/guide-full.md §A control tapped repeatedly must not move
- **The highlight menus read apart from their chips** (owner, 25 Aug 26): `.hl-gtab` is a solid raised control, `.fchip` stays flatter and fills blue only when picked; don't flatten the tabs back to the chip recipe, and don't restyle the bare `.hl-grp` — History reuses it (`scheduler.css`, `ui/hlchips.tsx`) · full text: docs/guide-full.md §The highlight menus read apart from their chips

### Moved to the area files
Each group loads with its area's files under `../.claude/rules/decisions/` (D140). Before planning in an area, open its
area file first (`../.claude/rules/doc-structure.md`). `docs/guide-full.md` keeps the full old sub-heading names
so existing pointers in code comments and specs still lead to them.
- Nine groups under §Settled before this list in `scheduler.md` for the late-input mark, Board behaviour, Waves & duties, Drag-reordering, Time format, Week navigation, Inputs & Admin and render/drag performance, and in `leave-war.md` for roster & display and grid performance. · full text: docs/guide-full.md §The groups moved to the area files

## Where things live

| Need | Go to |
|---|---|
| **The implementation-role policy** (approved-spec discipline, verification without self-approval, review integrity, the closing report) — auto-loads via `paths:` whenever `raptor-port/src`, `e2e`, `probes` or `scripts` are touched, so it is live during any build | `../.claude/rules/raptor-executor.md` |
| **The plain-language rules, in force every session** (unscoped, so they load before any project file is read — this file's §How to work here, with its full text in `docs/guide-full.md`, stays the source of truth and the why) | `../.claude/rules/plain-language.md` |
| **Every ruling the owner has made, and the file that carries each one** — one file per area, filed the moment he rules, before the work it implies; How we work loads every session, each other area when its files are read (D137) — and each area file carries that area's settled decisions and architecture too (D140; the Leave War's and the Tracker's architecture since 7 Nov 26 in `../.claude/rules/seams/`) | `../DECISIONS.md` (the map) → `../.claude/rules/decisions/` (one short line per ruling since D390 — or, once an area converts, a page of how it works now, its file marked `<!-- shape: page -->` — D1735, D1943, D1944, D1947) and their full rows `../.claude/decisions-full/` (searched, never loaded — open one before acting on a ruling's detail), replaced ones `../DECISIONS-ARCHIVE.md`; the rule `../.claude/rules/record-decisions.md` |
| **The full text of this guide's one-line rules** (D390) — searched, never loaded. Each short form here names its heading there, and the document check pairs the two | `docs/guide-full.md` |
| **What kind of walk a change needs, and what past walks found** (D607) — the sizing step Opus writes before any walker starts, the types of change, one row per walk; read before starting a walk, add a row after one | `docs/walk-ledger.md` |
| **Built rules that left a rulings page because tests hold them whole** (D3306, D3380, D3393) — each line as it stood, each claim with its test, file and assertion. Search before changing or checking a screen. Never load the whole register. The document check fails a test title it names that is gone or skipped | `docs/held-by-tests.md` |
| **What nobody can do in the app today, and what he has ruled that is not built yet** (D4568, D4573) — handed to every helper as it starts, and what a question to him is held against; `node raptor-port/scripts/ask-gate.mjs look "<question>"` shows his nearest rulings before a question or a drawing, `near "<words>"` searches every branch's | `docs/cannot-happen-today.md` |
| **How a walk script, a walker's brief and a break-test list are written, and what each trap has cost** — read before writing one; every walker's brief names it | `docs/walk-scripts.md` |
| **Where to click — the common tasks, by area, on a desktop and a phone** (D4634) — read your area's part before finding or reaching anything in the app; never for a walk's plain-user round; written by a script, every route pressed on GitHub's run | `docs/find-your-way.md` |
| **The app's words — the name on screen, what it means, its name in the code** (D491) — searched when writing to him or briefing a reviewer, never loaded in every chat; a term settled in a planning round is added the moment it is settled | `docs/word-list.md` |
| **How to draw a proposed change on the running app** (a mock-up of a screen that exists) — read before making one | `../.claude/skills/brainstorming/mockups-on-the-real-app.md` |
| **The one design guide for interface work** (D812) — his rulings that bound design, then words, keyboard, layout, colour, motion, polish and how a look is reported; loads itself with any interface file (`../.claude/rules/ui-design.md`); read before designing, wording or reviewing anything a person sees — by section, as `ui-design.md` names (D1735) | `docs/design-practices.md`; the design skill's own record of the app — what it is and who it is for, from his answers (D820) — `docs/PRODUCT.md` |
| **How to bug-check — the standing order** (the tiers, the roll-call, the walk, the evidence sheet, and which jobs to spend Fable/Codex on). Read before any bug check, by its checklist (D1735) | `docs/bug-check-order.md`; its checklist `docs/bug-check-checklist.md`; the two proposals it was merged from are `docs/superpowers/briefs/2026-09-21-bugcheck-method-fable.md` and `…-codex.md` |
| Validation, VCONF, publishing/AL, auth, history | `docs/engine-rules.md` |
| **What is stored, every record's fields, the three storage seams** (read before the shared-database step) | `docs/data-schema.md` |
| **The designed data model for the database step** (entities, ids, Person ↔ Enrolment ↔ Attempt, migration recipe — the technical team's document) | `docs/data-model.md`; the scheduler's declared record types `src/engine/schema.ts` (pinned to the seeds by `schema.test.ts`) |
| **The Dataverse handover** — the technical expert designs the tables himself (owner, 10 Sep 26); this is what he reads, what we need from him, the non-negotiables, and what we do on our side (stable ids first, then one adapter to his tables — never pre-built) | `docs/handover-dataverse.md` |
| **The architecture direction** — modular apps on a common data source: what the recommendation means here (a modular monolith front end, one backend, one database, an API contract per module, feature flags), the target shape, the order of work, the practices to hold to (read before any backend / server / API work, and before proposing to split a module out) | `docs/architecture-direction.md` |
| **The command layer & undo contract** — the one front door for how the app records change: the change stream (envelopes, causal closures, revisions), the per-store `write()` seam, and the checklist a new module or a new undo feature must satisfy so it plugs into the one shared structure instead of a fourth store-pattern (read before designing any new module that writes data, or any new undo capability — per-person / whole-import / global undo, the database) | `docs/undo-contract.md` |
| **Storage: the whiteboard, postman, backends, boot gate** | `src/storage/` — the one route to a backend (whiteboard → postman → Memory/Browser backend); `src/state/persist.ts` hydrates/persists live scheduler state. **The persistence rule itself now lives in §Architecture rules ("The persistence funnel") — read it there.** **Medical documents (photos/PDFs) are too big for that text seam, so they get their own per-browser drawer** — IndexedDB `raptor-docs` (`src/storage/docstore.ts`), wired by `docBoot` from `main.tsx` on the browser backend only; `state/docs`' in-memory map is the sync read path, `docAdd` writes through, `docBoot` hydrates it at boot (8 Sep 26). What is stored: `docs/data-schema.md`. |
| Rendering, drag & drop, text editing, AL marks | `docs/ui-contracts.md` |
| **Which surfaces a feature touches + how one edit flows** — read by section, its head says how (D1735) | `docs/feature-impact.md` |
| **Where things stand and what is next — the one handoff** (a block per chat under `## Now`; a new chat reads it first). Since 24 Sep 26 (D140) it holds current state only | `../HANDOFF.md` |
| **Open work — the one backlog** (the priority list first; a finished item leaves for its archive by script) | `../OUTSTANDING.md` (finished: `../OUTSTANDING-ARCHIVE.md`, searched) |
| **Every source file and what it does** — edit it in the same change that adds, removes or renames a file | `docs/file-map.md` |
| **How the gates and the deploy mislead; the checks on his PC** — read before trusting or re-running a red check | `docs/gates-and-deploy.md` |
| **How a change ships** — the branch loop, "merge live", what "done" means (always loaded, the short form — D2460) | `../.claude/rules/shipping.md` |
| **The general rulings read when needed** (D2460, D4500) — recording or changing a ruling, the rules diet, the platform and the database, overnight runs, compaction, the design jobs, mock-ups and question pages, readers and checks, walks and his PC, secrets and the repo, the multi-squadron reads and one-offs, the order of work. Open each section at the moment the list at the top of How we work names | `docs/how-we-work-when-needed.md` |
| **The shipping steps** — the four merge steps, what "only notes" covers, merging jobs as one, the checks lock, where the preview link is: read by section, at the moment the short form names | `docs/shipping-steps.md` |
| **Where each kind of new fact goes, and when it leaves** (always loaded; D140, D141) | `../.claude/rules/doc-structure.md`; the policy and tiers `docs/doc-budget.md` |
| The history — how each past thing was found, fixed and shipped | `../HANDOFF-ARCHIVE.md` (a frozen snapshot as of 4 Sep 26; search it, never read it whole, never append to it); finished documents and passages moved out since, each unchanged: `docs/archive/` (its `README.md` lists them); then `git log` |
| Probe → reference → port results | `docs/probe-sweep.md` |
| **Every typed remark that switches a rule on** — the seed of the user guide; keep it true as rules are added | `docs/remarks-vocabulary.md` |
| **Every notification the app sends or should send** (D1151) — who is told, when, the words, what a tap opens, built / ruled / proposed; the agent adds a line whenever work shows a place that needs one and names it in its closing report | `docs/notifications-register.md` |
| Skill-improvement observations captured during sessions (the one log, committed) | `../.claude/skill-observations/log.md` |
| What changed recently | `git log --oneline` (not duplicated here) |
| Last session's leftovers | the chat's own block under `## Now` in `../HANDOFF.md` |
| The rules engine | `src/engine/` — `validate.ts` is the heart |
| Store / UI state / undo | `src/state/` |
| Components + HTML builders | `src/ui/` |
| **The Leave War tab** (vendored app — engine, store, UI, tests) | `src/leavewar/` — its own store and `leavewar:` storage keys. Architecture and full map in `../.claude/rules/seams/leave-war.md` §The project guide's map row. Rulings in `../.claude/rules/decisions/leave-war.md` |
| **The Tracker tab** (vendored OCU progress tracker — syllabus flow charts, marks, pace) | `src/tracker/` — plain JS/JSX, its own store and storage doorway. Architecture and full map in `../.claude/rules/seams/tracker.md` §The project guide's map row. How the Tracker works now in `../.claude/rules/decisions/tracker.md` (D1735) |
