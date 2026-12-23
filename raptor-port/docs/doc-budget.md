# What a session has to read before it can work — and the budget on it

**Owner, 21 Sep 26 (D14):** too much has to be read before any work starts, too much of it is his
words transcribed rather than the decision stated, and long context makes a model less reliable.
He is right. Measured that day: **1,830 lines loaded every session whatever the task**, plus
**2,228 more** read at session start. About four thousand lines before anything is done.

The repo already had ceilings — `HANDOFF.md` says inside itself that it must stay near 550 lines
and it had reached 961. **The ceilings were never wrong; nothing failed when they were breached.**
So this file adds the forcing function, not a new opinion.

**Owed (owner, D602, 6 Oct 26 — "why I am at 30% context the moment I start a new chat? Is it required? … we should not
cut down at the expense of losing the quality of work"):** an audit of what a new chat loads at its start —
`OUTSTANDING.md` `[START-CONTEXT-AUDIT]`, the job after the crew-rest fix. It measures first, brings him options, and
trims nothing before he rules; D68, D136, D138 and D141 are the test of every option.

## 1. Tiers, by how often a document must be READ

| Tier | What is in it | Budget |
|---|---|---|
| **0 — always loaded**, every session, no choice | `raptor-port/CLAUDE.md` (strictly: once any file under `raptor-port/` is opened — in practice every build session; a root-only chat has only the rule files, so `.claude/rules/shipping.md` and `doc-structure.md` carry what every chat needs), `.claude/rules/*.md` without `paths:` — incl. the general rulings `.claude/rules/decisions/how-we-work.md` | **No line target (D141, 24 Sep 26) — a ceiling per file is a TRIPWIRE (§4).** Index and live rules ONLY, and only what EVERY task needs: an area’s rules and architecture live in its area file (tier 2, D140). (The general rulings are read every session on purpose — D137.) |
| **1 — read at session start** | `HANDOFF.md`, `OUTSTANDING.md`, `DECISIONS.md` (the rulings map) | **No line target (D141) — a ceiling per file is a TRIPWIRE (§4).** OUTSTANDING is a backlog: priority list + one short block per LIVE item; anything done moves out. The priority list shows only what is really open, one line an item, grouped by area (D1024, 18 Oct 26). |
| **2 — read when working in that area** | `engine-rules.md`, `ui-contracts.md`, `feature-impact.md`, `bug-check-order.md`, `data-*.md`; and each area's rulings `.claude/rules/decisions/<area>.md`, which LOAD BY THEMSELVES when a file matching their `paths:` is read (D137) — and, since D140, carry that area’s settled decisions and architecture too — **one short line per ruling since D390 (28 Sep 26); each ruling's full row sits whole in `.claude/decisions-full/<area>.md`, never loaded, searched like an archive (never read whole) and opened before acting on a ruling's detail**; `docs/file-map.md`; `docs/gates-and-deploy.md` | No line budget (the rulings files: a ceiling each that RISES, never a trim — D136). Must be navigable: headed sections, no section over ~150 lines without sub-heads (the four long ones — `ui-contracts.md`, `engine-rules.md`, `feature-impact.md`, `performance.md` — were brought under it on 28 Sep 26, `[DOC-SUBHEADS]`, heading lines only; a change that grows a section past it adds a sub-head in the same change). |
| **3 — read only for that one task** | `docs/superpowers/specs/*`, `briefs/*`, review and scenario files | None. Never read unless the task names it. **Never linked from tier 0.** |
| **4 — archive** | `raptor-port/docs/guide-full.md` — the full text of the guide's one-line rules (D391, 28 Sep 26), opened at the heading a short form names, before acting on that rule's detail; `HANDOFF-ARCHIVE.md`, `OUTSTANDING-ARCHIVE.md`, `DECISIONS-ARCHIVE.md`, `raptor-port/docs/archive/` (finished documents and passages), superseded specs | None. Searched, never read. |

**The rule that makes tiering work: a tier-0 file may not contain a tier-2 explanation.** It carries
the decision in one line and a pointer. That is the whole job of an index.

**Trimmed again (D1554, 1 Nov 26 — "Yes as recommended"; it replaces D1262's hold below):** what a chat loads at its
start is cut where no job reads it — the every-chat rulings a later one restates in full archived, the screen-design
rulings moved to an area loaded only for screen work, the Codex guide shortened (filed as [START-LOAD-TRIM]) — never a
read a job needs (D68). After an hour away from a chat past about 30% full, the agent suggests a fresh chat from the handoff.

*As it stood:* **Not measured again after the Leave War's M1 (D1262, 22 Oct 26 — "dont need to trim it yet since we done a trim
recently"; it replaces D1261's measure): raised again only on his word.**

## 2. Record the DECISION, not the transcript

This is D14's substance, and it applies to every doc, every commit message and every report.

- **State the decision in one line.** Then the consequence, if it is not obvious. Then stop.
- **Quote him only where the exact words are load-bearing** — where a paraphrase could drift, or
  where his wording IS the specification. One quote per ruling, not three. Everywhere else: the
  decision, the date, and a pointer to where the full words live.
- **Never quote the same words in two files.** The second copy is the one that goes stale.
- **A reason earns its place only if it would change a future decision.** "Why" that merely
  explains what the code already says is padding; "why" that stops the next session undoing it is
  the most valuable line in the file.
- **This is not the plain-language rule's opposite.** That rule says never thin the reasoning, only
  the vocabulary. This one says do not say the same thing three times. Both can hold: say it once,
  fully, in ordinary words.
- **A summary never changes the meaning** (owner, D138, 24 Sep 26). Every rule, condition, exception, date and
  reason that could change a future decision survives a trim. When in doubt, MOVE the text whole to where it is
  read less often (an area file, an archive) rather than reword it; a condensed version is checked against the
  original for meaning by a model that did not write it, before it replaces it.
- **Before a rewrite's list goes to him, and before the rewrite goes to its readers, the writer makes three checks of
  its own** (the guides' tightening, 10 Nov
  26): every sentence cut or reworded keeps its qualifying words (where, only, unless, except, narrows) and its pointers
  into a passage that is leaving — condensing drops the short clause first, and "as built" never becomes a requirement;
  every rule corrected brings with it the lines that RELY on it — the steps that carry it out, the checklist that checks
  it, the brief that hands it on — found by what they do, not by its words; and a saving quoted to him is measured, the
  listed passages summed by a script and called a ceiling, any rewording's share labelled a guess.
- Check short and full forms both ways: separate verbs, joint duties, complete lists or clearly named examples,
  pointers by the first step needing them. Date activation by the actual event and cite the decision.
  Tell readers the citation checks, including narrowing rulings. Try proposed fixes against the document
  check in a permitted rehearsal before accepting them.
- Measure one real sample before scheduling a reduction. Classify the entire set by what must stay before
  quoting a saving. For test coverage, classify each full-row sentence as claim, limit, history or another
  subject. Match each claim to a specific test case, expanding generated titles.
- Scope scripted edits to one named block. Require one old match and no prior replacement there.
  Read back the changed lines, including adjacent numbers and dates.
- **The whole repo reads by relevance and keeps itself tidy** (owner, D140, 24 Sep 26 — *"read only what’s applicable for the job automatically and knows how to navigate … new info going into the repo will follow this structure automatically"*). A small general layer is read every session; each area’s context loads by itself; everything else is found through the map in `raptor-port/CLAUDE.md` §Where things live. Where each new fact goes, and when it leaves: `.claude/rules/doc-structure.md` (always loaded). It is woven into his workflow — the handoff between chats, parallel worktrees, the Claudex loop (D140 point 5).
- **No line targets — is it needed HERE, organised and clear?** (owner, D141, 24 Sep 26 — *"no hard line, more of like is this info needed etc and optimised"*). A block that the sessions reading this file do not need moves, whole, to where it is read less often (D138); a file is also judged on whether a reader can find things in it. The old fixed targets (500 / 400 / 600) are withdrawn.
- **Chat context saved into the repo is SUMMARISED, never dumped** (owner, D69, 23 Sep 26). When a
  long session persists its working context — a handoff, a context doc, a closing note — it writes
  the decisions, the state and the next step, not the conversation. The repo must not bloat.

## 3. Prune in its own pass — never inside a fix

**SUPERSEDED 23 Sep 26 (D29 rule 3, [DOCS-GUARD]):** this section used to say "prune on write" —
every edit leaves the file no longer than it found it. Pruning under the pressure of another change
is what destroyed two filed items on 22 Sep 26, so it is withdrawn. Now: **a change that touches
`raptor-port/src` never trims a document**; if a file is over budget the gate reports it as deferred.
Trimming is its own docs-only pass. In that pass: finished backlog items MOVE to
`OUTSTANDING-ARCHIVE.md` (never deleted); a ruling REPLACED by a later one, or restated in full by one (D971), moves WHOLE to
`DECISIONS-ARCHIVE.md`, marked (D136 — it is never cut to a pointer: that reversed the old "one-line
pointer" rule here); a "how it was found" story goes to the commit message, where history belongs.

Stale is worse than absent — the next session trusts it.

**What a new chat costs, measured, and the three rulings of 17 Oct 26 (D969–D974; `[CONTEXT-START-SIZE]`, the page `docs/superpowers/specs/2026-10-17-context-start-size.html`).** An empty chat measured 14% of the app's 880,000-token room and a build chat about 31% before any work, most of the difference the rulings files its first app file pulls in. Capitals cost about 1.8 times ordinary letters, so **the rulings' one-line rules, and the bold sentences they come from, are written in ordinary letters — the same words, capitals only where a name or a short form has them (D970)**; **a ruling a later ruling restates in full leaves the loaded list for the archive, as a replaced one does, one fresh reader checking each (D971 — it widens D136)**; used-up one-off permissions leave as the standing rule already said; and the gate's token figures are calibrated on the measured loads, not on letters (D969, §4); the job's commits reached `main` by a push-setting slip and stay there on his "Keep them" (D974). **The other places written in capitals for emphasis follow, as
a job of their own, by a cheaper model, checked by a fresh reader (D972 — `[CAPS-SWEEP]`; only the backlog, the screen rules and the engine rules, the archives left — D973).** Done 17 Oct 26: 551 lines, about 4,800 tokens, every changed line equal to the old in lower case; only runs of two or more capital words were turned (a lone capital word is left, as it may be a short form, a status or a label), and quoted words, code, backlog tags and the app's own capital phrases — those in `remarks-vocabulary.md` and in the app's text — were kept; a fresh Opus reader's five findings were fixed. **Measured again the same day, in the next chat:** an empty chat 13% (114,521), a build chat 22% (197,417) once its first app file is open — the scheduler's rulings about 35,000 tokens of it, at 91,777 bytes, under D611's mark for splitting them again (about 100,000) — so not split, his D976. **The job closed 7 Nov 26 (D1741):** its last point, E — his documents connector, about 0.3 points of a chat's room — stays his own setting; F was built as the skill-notes short form (D1740); cutting what a chat reads goes on as the rules diet (D1735).

**Measuring what a chat reads** is `node raptor-port/scripts/docsize.mjs --reads` — the gate's calibrated estimate,
fitted on the app's own measured loads, by layer and by job — never a stock tokenizer or a bytes-per-token guess, both
of which read about a third low (7 Nov 26); check it against one fresh measured load before a plan rests on the figure.
**A peek costs an area's whole load:** reading or editing a file on an area's `paths:` with the Read or Edit tool loads
that area's rulings, while a shell read (`sed`, `grep`) and an edit script load nothing — so for a few lines of a
reference document or note whose area the job does not touch, use those — never for a file under `raptor-port/src`,
`e2e` or the handpass scripts, and never to edit what that area's rulings govern (doc-structure.md: before planning or
editing in an area, open its file yourself; D68). Three lines of the ripple map cost about 45,000 tokens, twice
(7 Nov 26).

## 4. The gate

`npm run docsize` does two jobs ([DOCS-GUARD], 23 Sep 26 — Fable's attack on D29, owner D30):

- **The inventory.** Every filed backlog item must survive the change: it fails, by name, when an
  item is gone from both `OUTSTANDING.md` and `OUTSTANDING-ARCHIVE.md`, when an id is newly
  duplicated, when an archive line is removed, when an item moved to the archive arrived
  truncated, or when a body line is newly doubled. It runs in CI (`docs-guard.yml`, which exists
  because docs-only changes otherwise run no checks at all) and as a Stop hook at the end of every
  turn. A deliberate exception is declared in the commit: `Docs-guard-allow: [ID]` (the same value in the
  `DOCSGUARD_ALLOW` environment setting while `backlog-archive.mjs` runs before that commit exists). Where one item
  was filed on two branches, the later merge drops the older copy, leaves the kept copy's own lines untouched — a
  line is ADDED to it, never edited — and declares the dropped heading this way.
- **The ceilings — TRIPWIRES, not targets** (D141, 24 Sep 26). Each always-read file has a line ceiling; **each loaded
  rulings file a tripwire in UTF-8 bytes of the whole file** (D390, 28 Sep 26 — each ruling is one line, so a line count
  cannot see it grow; every area file must have one, and crossing it means split the area or raise it with its reason; How we work's is raised, unasked, only if making room first was not enough, D4502). Crossing it means "look at what in this file does not belong here and move it to its home" (`.claude/rules/doc-structure.md`) — never "cut to a number"; when what crossed it genuinely belongs, the ceiling RISES with its reason. **Over a ceiling inside a code change
  is reported and deferred, never failed** (How we work and its guide aside: D4502) — a code change is never where docs get trimmed (D29
  rule 3). Over a ceiling on a docs-only change fails, because that change is the trim pass.
- **The rulings.** No D-number may be lost or newly doubled across the rulings files (`DECISIONS.md`,
  `.claude/rules/decisions/`, `DECISIONS-ARCHIVE.md`; numbers may skip — parallel branches hold ranges,
  D78), every file a ruling names as its home must exist — and a NEW ruling's Markdown homes must mention its
  number (`[RULING-HOMES-AUDIT]`, 28 Sep 26; the frozen archives excepted) — and every ruling id in
  `scripts/rulecheck.mjs`'s map must still head an entry in a behaviour register. **A ruling's identity is its full
  row, wherever it sits; since D390 every live full row of an area still in short lines has exactly one short line** — the same area and date, at most
  350 characters, its " — changed by" tail naming exactly the rulings its full row's marks name — and a new row that
  changes an older one fails until the older one's full row is marked. **In an area converted to a page (D1735)** a
  ruling has no short line: every live ruling of it is cited on a statement of its page — a general ruling may be cited
  in an always-loaded rules file instead — a statement citing a ruling cites every live ruling marked as changing it,
  and none cites one archived as replaced; the gate checks each. One kind of ruling is owed no page line (D3241, D3243):
  a look-only design choice, its full row's last cell opening `Look only: [ITEM-ID]` — the gate requires that backlog
  item to name its number while the item is in the backlog, and a test to name it once the item has left. **The structure keeps
  itself (D137):** it fails if the map in `DECISIONS.md` disagrees with the files, if a row marked
  replaced or spent is still in an area file, if an archived row lacks its mark, or if a row is written
  in `DECISIONS.md` itself instead of its area's file.
- **Misfiling and the handoff's shape** (D140; `[HANDOFF-SHAPE-GUARD]`, 28 Sep 26). A document put where the structure
  has no place for it fails (`.claude/rules/doc-structure.md` §The check that keeps it lists them). So does `HANDOFF.md`
  losing its shape: a `## Now` block without its `<!-- /now -->`, a block outside `## Now`, or one of `## Now`,
  `## Next, in order`, `## Gate baseline` missing, doubled or out of order — the 25 Sep 26 span replace that ate a
  block's end, the whole order and the gate-counts heading passed this gate into `main` three commits running. A
  break the base already had is reported, not failed, so a branch is not failed for another's damage (in CI the
  base is `main`'s tip, not the fork point — a branch forked before a fix on `main` merges `main` in first, D78).

**Moving a finished item** is `node scripts/backlog-archive.mjs <ID> --homes <file>` (from the repo
root: `raptor-port/scripts/…`) — never a hand edit or a one-off script. It refuses a duplicate id,
refuses without a named home for the item's facts, moves the bytes unchanged, and puts both files
back if the inventory is not clean afterwards. **Retiring a ruling** is the same script with `--rulings`: it
moves every row marked replaced or spent to `DECISIONS-ARCHIVE.md` and rewrites the map from the files.

**Ceilings carry headroom; they are no longer a ratchet.** The old rule lowered a ceiling to the
file's new size after every trim, which left zero headroom, so every mandatory addition during a fix
tripped the gate — the squeeze behind the 22 Sep 26 destruction. That clause is withdrawn (D29 as
corrected). Moving a ceiling is a deliberate, argued edit with its reason in the commit, in a
commit that touches no `raptor-port/src` file (the gate checks this). Its self-test,
`scripts/docsize-selftest.mjs`, replays the destruction and must stay green.

## 5. Passages moved here from the always-loaded rule files (D1556, 2 Nov 26)

Moved whole, byte for byte, by `backlog-archive.mjs --move` (D138), each leaving a one-line pointer where it stood:
the unattended-runs bullet of `.claude/rules/doc-structure.md` "In his workflow", just below, and the last section of
`.claude/rules/record-decisions.md`, "Keeping the list whole, and read by relevance", after it. Paths inside them are
from the repo root.

### The unattended-runs bullet, from `.claude/rules/doc-structure.md` "In his workflow"

- **Unattended runs (D596, 5 Oct 26):** when he leaves a job to run while he is asleep or away, a question never stops
  the run. Search the rulings and the backlog first (D53) — a question a ruling already answers is never parked; technical
  choices are the agent's to make and explain. A choice that is truly his is parked in ONE list he can read in a minute —
  the question in the app's own words, a recommended answer, and exactly which finding or step waits on it (in a bug
  check: "Questions waiting for him", at the head of the evidence sheet's look-card section) — only that piece is left
  undone, and everything else carries on. One notification at the end or when truly blocked; nothing merges, nothing
  touches `main`. **And a full chat does not stop it (D667, 8 Oct 26 — "since I can't be there to help u hand off maybe u
  can self compact and continue working"):** with nobody there to start a fresh chat, the agent keeps `HANDOFF.md` and the
  backlog true at every commit, lets the chat compact, and carries on. (That it holds for every unattended run, not only that night's, is the agent's reading of his words.) **And the compaction is a SMART one (D766, 12 Oct 26 — "Smart compact be specific on what u need and dont need so that u dont waste context"):** the state is in the repo first, and the compaction is told exactly what the remaining work needs — the step in hand, the files it touches, the open faults, the questions parked for him — and what to drop.

## Keeping the list whole, and read by relevance (D136 + D137, 24 Sep 26)

**Owner:** *"If you archive an old ruling would it be lost and not read even tho it's applicable? … anything I change
you will have the context of the ruling."* An archived ruling a chat does not know about is one it will not look for.
So the list is **never shrunk by moving a live ruling out**: at a size budget the BUDGET rises. Only a ruling
**replaced by a later one** — or **restated in full by one, a fresh reader checking each pair (D971, 17 Oct 26)** — or a **one-off permission once spent**, leaves — to `DECISIONS-ARCHIVE.md`, marked,
never deleted, still searched before asking him anything.

**And the same day (D137):** *"general rules should be read each session or rules that are applicable should be
read, once we venture into things concerning other areas then that should be automatically read too … I don't want
to bloat the ai to context that doesn't matter."* So the rulings are **split by area**, one file each under
`.claude/rules/decisions/` — Tracker, Leave War, Scheduler & amendments, OIL, How we work (and, since 28 Sep 26, People &
accounts — D390; since 2 Oct 26, the IT flow guide; since 13 Oct 26, the Inputs pages — D802; since 1 Nov 26, Screen design — D1554) — every row keeping its date:
- **How we work loads in every session** (no `paths:`), its rules needed only at one moment aside, which stand in
  `raptor-port/docs/how-we-work-when-needed.md` and are opened by section (D4500); **each other area loads by itself** when a session READS a
  file matching its `paths:` — so work that strays into a second area picks that area up too. Choose paths
  generously: a ruling missed costs more than one loaded (D68). **Narrowing** a file's `paths:` is checked first, by
  its lines rather than its section names: list the jobs that lose it, find every line naming their areas or claiming
  "every screen", and for each rule stated nowhere those jobs still load, add a pointer on their side as a new line;
  then measure again (10 Nov 26: Leave War rulings stated only on the scheduler page).
- **A ruling spanning two areas** sits in the one it mostly governs; the other file's "Also read" line names it.
- **Filing is mechanical** (`DECISIONS.md`, steps 1–3): a row at the top of its area's table, the replaced or spent
  row marked, then `node raptor-port/scripts/backlog-archive.mjs --rulings` moves marked rows and rewrites the map.
  `docsize` — in CI and at the end of every turn — fails on a lost or doubled D-number, a map out of step, a marked
  row still live, or a row written in `DECISIONS.md` itself. A NEW area gets its own file, `paths:`, map row and byte
  tripwire (`RULING_BYTES` in `docsize.mjs`); the converter makes its full-text file.

**And as ONE LINE each (D390, 28 Sep 26 — his "Approve" to the slim-down).** An area file holds one short line per
ruling while the area is in this shape — its number, its date, the rule as it stands (in ordinary letters, capitals only where a name or a short form has
them — D970, 17 Oct 26), and a " — changed by D…" tail naming the later rulings that
changed it; **the full row lives whole in `.claude/decisions-full/<same name>`, never loaded by itself. Open a ruling's
full row before acting on its detail or putting a question to him about it** (`grep -h '^| D149 |'
.claude/decisions-full/*.md`, or Read that line). A mark on an older ruling (DECISIONS.md step 2) goes in its FULL row,
and its short line is rewritten to state the rule as it now stands. In a full row's home cell, "this file" or "this
row" means its area's rulings. A tripwire in bytes guards each area file: crossing it means split the area (`--move-rows`)
or raise it with its reason (How we work: make room first, D4502) — never trim a ruling. The design, its red teams and the merge story:
`raptor-port/docs/superpowers/plans/2026-09-28-rulings-slim-down-plan.md`.

**Or as a page, once an area converts (D1735, 7 Nov 26 — the rules diet).** The area file is marked
`<!-- shape: page -->` and states how the area works now — each rule once, the rulings behind it cited after it — with
no short lines; the full rows stay whole in `.claude/decisions-full/`, searched as before. Recording a ruling there
rewrites or adds the page's line instead of a short line (`DECISIONS.md`, the steps for a converted area); the gate's
checks are in §5. How we work is the first page (the diet's step 4).
