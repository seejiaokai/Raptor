# Section 2, step U4 — the one search over every group of Admin → Users, the page's order, "People" not folding, "Nobody matches." alone: the brief for every reader of its finished code (chat 226, 1 Dec 26)

Given word for word to each reader (Astra, a fresh Opus, a fresh Fable, and the security reader — his D1411: what one
squadron's admin sees of another squadron's men).

**You are a reader, not a builder.** You have seen no other reader's report and no walk; do not look for one. If a
handoff block is pasted into you after a compaction of your own, do not read it, and say so in your report. Change no
file of the repo. Find what is MISSING or WRONG in the finished code of this step — a claim counts only with a concrete
failure, its cause and its fix, and **each claim is written as a failing test before it is believed.** State each
finding in your output the moment it is confirmed, so a stopped run keeps what it found.

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared
or most specialised surface.

## The rule the code must keep (his rulings, in plain words; each from its full row)

- **While a search is typed on Admin → Users, a group with no matching man is not drawn** — its heading, rows, column
  heads and rule (D2647). A group that shows keeps its whole count ("People · 10", "▸ 142 · 38 people", "Archived · 3").
- **The page's order** (D2650, D2652 N13): the top row (search · Filter · "+ Add a person", the Add form under it when
  open); "Waiting for access"; a rule; "People · n" with its Showing line and list; "▸ Archived · N"; a rule; the other
  squadrons folded, his home first, then by number. **"People" is a plain heading — it never folds** (N13 k). Exactly two
  rules: one under Waiting whenever Waiting is drawn; one above the folds when a fold is drawn and something other than
  the top row stands above it — never a rule first, never two in a row, never a rule alone (the brief's R1; the host's
  reading of the drawings).
- **One matcher decides every match** (D2730 Q9): a man not on the page's squadron's roster that day is found by his
  callsign only; the page's own men by callsign or sign-in. A group's "has a match" is the very list it would draw when
  open — never a second test, count or flag computed apart from those rows: a heading that appears or vanishes on a
  sign-in would give away what Q9 hides.
- **"Waiting for access" is never filtered by the search**: every request stays in full with Give access and Refuse,
  whatever is typed; a search that matches nobody shows "Nobody matches." under the requests (D2992).
- **The Archived fold, while a search is typed, shows only when an archived man matches, open on him; with no search it
  stays as today** (D2993). His choice of the fold is kept across a search: open or shut as he left it before the
  search when it is cleared (the brief's R3a — the orchestrator's reading).
- **With a Filter tick on and a search typed that leaves People with nobody, People's heading, its "Showing n of m ·
  Clear" line and its "Nobody matches." go with it; "Filter · 1" stays lit; with no search typed, a tick that empties
  People keeps those lines, as today** (D2994).
- **An open "+ Add a person" form is never closed or emptied by a search**: it stays as typed, and the page under it
  hides its empty groups as it does with the form shut ("Nobody matches." alone when nothing matches); clearing brings
  the page back, the form untouched (D2995).
- **"Nobody matches."** stands alone under the top row (and under the Add form and the requests where those show) when no
  group has a match — one line, no heading, no column heads, no rule; with no search typed, People keeps its own in-list
  "Nobody matches." under its column heads (the brief's R4, D2994).
- **Folds and the search**: a fold that holds a match opens on its matches; his press on a heading during a search folds
  it until the search changes; a group that matches but that he folded stays drawn and never makes "Nobody matches."
  appear; cleared, every group comes back, each as he left it before the search (U3's folds; the brief's R3).
- **The open row** (the brief's decision 3, the orchestrator's reading): a group holding his open row is never folded by
  the search; a group with no match hides while a search is typed, its rows held as a row his own search hides is today —
  what he typed kept, still counted as open work, back on clearing; no note appears.
- **Landings clear the search first** (R9): the bell's ring landing, "Edit on 142 →", the Plan-line fold landing — so no
  group is hidden over the ringed row.
- **The guard**: a search, a fold and a group hiding change neither the squadron nor the view: no refusal, no note
  (D2821, D2825).
- Rows inside a group stay A to Z (D322). No new words: "Nobody matches.", "People · n", "Nobody is waiting for access.",
  "Archived · N" are the app's existing ones.

The cast of the test world (`src/test-support/msq-world.ts`, `withThird()`): Saber master admin, home 142 · Hunter 142's
admin, Plan of 149, View of 150 · Ranger a 142 member, View of 149 and 150 · Kestrel 149's admin · Osprey a 149 member ·
Mako 150's admin.

## What to read

The change: `git diff 3428ea02c..912195acf -- raptor-port/src` on branch `claude/msq-s2-u4-225` (the batch was brought in
after, at `cce35111a`; U4's own code is that diff). **In an exported copy with no history the same diff is
`READ-U4.patch` at the copy's root.** The files whole where the diff touches them, and their callers:
`src/ui/usersfilter-model.ts` (`usersView`, its fifth argument `{ waiting, folds, held }`, `order`, `nobody`, `rules`,
`groups`), `src/ui/UsersPanel.tsx` (what draws from `order`; `FoldChoices['archived']`; `PageAt` / `ListAt` and `arch`;
`hisOwnAsBefore`, `stillListed`, `landWrites`, `foldOpen`, `archOpenNow`, `rowInView`, `useRingLanding`, the "Edit on"
landing; the page-level `#accNoMatch`; the Waiting heading's id), `src/ui/userslist-model.ts` (`usersListOf`, `matches`),
`src/ui/postout.css` (the U4 lines). Its tests: `src/ui/msq-s2-u4-model.test.ts`, `src/ui/msq-s2-page.test.tsx`,
`src/ui/msq-s2-u3-page.test.tsx`, `src/ui/onedoor-users.test.tsx`. The build brief, for what was meant:
`raptor-port/docs/superpowers/briefs/2026-11-30-msq-s2-u4-brief.md` (its head sections win over its body; §3, §4). The
rulings page: `.claude/rules/decisions/people-accounts.md`; a ruling's full row:
`grep -h '^| D2992 |' .claude/decisions-full/*.md`.

## What is NOT a finding

- A problem that lives only in data already stored, where the code is right going forward (the store is demo data, cleared
  before the database step).
- A scheduler who is not an admin (there is none).
- Not built in U4, known: the three folding headings Outgoing, Incoming, "From other squadrons", and "shown once while
  searching" (a Plan holder on People and in his home's fold) — both U5's; the jumps (U6); step KR's refusals and counts
  (D2825) — report what KR would change only as a note.
- A road that needs code typed into the browser's developer tools or a write straight into the browser's storage (D2955):
  filed for the database step's design of access. What a person can do with the app's own controls stays a finding.
- The "Showing n of m" figures under a search (lead 3 of `[MSQ-S2-U3-LEADS]`, built by U3, filed).
- Style, naming, tidiness — unless it hides a fault.

## Questions to press on (not a checklist — look wider)

Can any state of the page draw a group, a rule, a heading, column heads or "Nobody matches." the rule above says it must
not — or leave out one it must draw — across every combination of a search typed, a tick on, someone waiting, an archived
man (matching or not), the Add form open, a fold he pressed during the search, a row he holds open? Is every group's
"has a match" the same list it draws, or can a count, a flag or a second filter disagree with the rows — and can any of
them read a sign-in of a man off the page's own roster (on 142's, 149's and 150's page; as a master admin, a squadron's
own admin, a Plan holder)? Do the page's visibility check, the landings, the press-time checks and the open-work judge
read the same groups the page draws? Does clearing the search bring every fold back as he left it — the Archived fold's
two layers included — and does any landing leave a group hidden over its ringed row? Can a group hidden by the search
drop, save or lose his open row's typing, or raise a note? Does anything the page used to draw (People's in-list "Nobody
matches.", the Showing line, Waiting's empty line, the Archived fold with no search) now go missing where no ruling says
it should?

## How to hand back

Write each proof as a test file `src/ui/zz-<your-name>-proof-<n>.test.tsx` (or `.test.ts`) **in your own exported copy
only** (never in the branch's worktree), run it alone from that copy's `raptor-port/` (`npx vitest run <file>`; one test
file needs no lock; never `npm run build`, never the whole suite), keep its output. **If you cannot write or run files
where you are (a read-only copy), give each proof in your report as the whole text of its test file, ready to run, and
say it was not run.** Your final reply is the report: each finding with its severity, the failing test's name, text and
output, the cause (file and line) and the exact fix, step by step; then what you looked at and found sound (explicit
negatives); then what you could not check.
