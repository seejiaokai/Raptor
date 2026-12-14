# Section 2, step U5 — "From other squadrons" with "View only", Outgoing and Incoming, shown once while searching: the brief for every reader of its finished code (chat 232, 2 Dec 26)

Given word for word to each reader (Astra, a fresh Opus, a fresh Fable, and the security reader — his D1411: what one
squadron's admin sees of another squadron's men; the security reader's own scope is in its own prompt, not here).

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

- **The page's order** (D2650, D2652; the contract `docs/ui-contracts.md` "The groups above the squadron headings"):
  top row, "Waiting for access", rule, "People · n", "▸ Archived · N", Outgoing, Incoming, "From other squadrons" with
  "▸ View only" inside it, a rule, the other squadrons folded, his home first.
- **Who stands in "From other squadrons"** (the brief's R3, N3 e; D2641, D2652 N3): a live man of another squadron who
  holds Plan of the page's squadron, and another squadron's master admin — named rows, A to Z; a man who holds View of it
  stands in "▸ View only", inside the block. Of another squadron's man the page shows his callsign, number, seat, CAT,
  role in words and his right here — never his sign-in (D2625, D2652 N3, D2730 Q9). The heading's count is the named and
  the "View only" men together.
- **One place (D3081):** a man with a posting out set stands only under Outgoing until its date, a man arriving only
  under Incoming, never in People as well; his row there is his full People row and opens as it, every control kept;
  People's count and "Showing n of m" leave him out, the two groups count him; ALL AVAIL, the Leave War and the schedule
  still count him until his date. A press on an Incoming row opens it there (D3082 — the half about a man arriving from
  another squadron is the Transfer step's, not built: Outgoing and Incoming hold the page's own men only).
- **Order inside Outgoing and Incoming** (D3083): by date, soonest first, A to Z within a date.
- **Shown once while searching** (R6, N13 d): a search finds a man once, in the one place he stands. A Plan or View
  holder's open row follows him into "From other squadrons" while a search is typed, his unsaved pick kept, and is open
  again under his squadron's fold once cleared (D3084).
- **A Filter tick that empties Outgoing, Incoming or "From other squadrons"** (D3085), with no search: the heading stays
  with its whole count and "Nobody matches." under it (a class of its own, never a second `#accNoMatch`); "Filter · 1"
  stays lit; "▸ View only" stays and opens to nothing.
- **One fold rule** (D3086; the brief's decision 5): Outgoing, Incoming and "From other squadrons" start open, "View
  only", Archived and the squadron folds closed; a heading he folded opens on a match while a search is typed and folds
  again on clearing; opening "View only" or an open row in it holds the block open.
- **The first line's gap** (D3004, D3006): whichever line stands first under the top row sits at the gap "Waiting for
  access" has.
- **One opened row a page; his own row opens nowhere** (D2730 Q6). The last admin who can sign in is never posted out
  until another admin can (D306).
- **The guard's block fact (R8a)** — the host's reading of the brief, shown to him: a Save or any press made after
  another admin's unseen change to that man's standing (in the block, in "View only", his place on People) is refused
  with the app's note and writes nothing; every refused press says the note.
- **The landing (R9):** a bell tap opens and rings the man where he stands now — the block for a Plan holder or master
  admin, the block and "View only" for a View holder, Outgoing or Incoming, else People, else his home's heading.
- **The day a posting lands:** at the page's next draw past midnight he leaves his group (contract "The day a posting
  lands").
- A search, a fold or a group hiding never refuses, notes or switches squadron (D2821, D2825 — KR not built).

The cast of the test world (`src/test-support/msq-world.ts`, `withThird()`): Saber master admin, home 142 · Hunter 142's
admin, Plan of 149, View of 150 · Ranger a 142 member, View of 149 and 150 · Kestrel 149's admin · Osprey a 149 member ·
Mako 150's admin.

## What to read

The change: `git diff 7d7abfa08..dcb20838b -- raptor-port/src` on branch `claude/msq-s2-u5-232`. **In an exported copy
with no history the same diff is `READ-U5.patch` at the copy's root.** The files whole where the diff touches them, and
their callers: `src/ui/usersfilter-model.ts` (`usersView`, `blockOf`, `placesOf`, `others`, `viewOnly`, `outgoing`,
`incoming`, `FOLD_PARENT`, `nobody`, `rules`), `src/ui/userslist-model.ts`, `src/ui/UsersPanel.tsx` (`FoldGroup`,
`OthersBlock`, `MovingGroups`, `blockAt`, the place keys, the judge, Escape, the landing), `src/leavewar/sync.ts`
(`postingAheadOf`, `postingPendingTag`), `src/ui/postout.css` (the U5 lines). Its tests: `src/ui/msq-s2-u5-model.test.ts`,
`src/ui/msq-s2-u5-page.test.tsx`, the re-pointed `src/ui/msq-s2-*` tests, `e2e/users-fit.spec.ts`, `e2e/onedoor.spec.ts`.
The contract: `docs/ui-contracts.md`, "The groups above the squadron headings". The build brief, for what was meant:
`docs/superpowers/briefs/2026-12-01-msq-s2-u5-brief.md` (its head sections win over its body, C1–C8 over decisions
1–9). The rulings page: `.claude/rules/decisions/people-accounts.md`; a ruling's full row:
`grep -h '^| D3081 |' .claude/decisions-full/*.md`.

## What is NOT a finding

- A problem that lives only in data already stored, where the code is right going forward (the store is demo data,
  cleared before the database step — D56).
- A scheduler who is not an admin (there is none — D785).
- Not built in U5, known: "Transfer to Sqn" and a man arriving from or leaving for another squadron (C5); the left
  column's jumps (U6); step KR's refusals and counts (D2825) — report what KR would change only as a note.
- A road that needs code typed into the browser's developer tools or a write straight into the browser's storage
  (D2955): what a person can do with the app's own controls stays a finding. Who may do what is the app's own roles; the
  database refuses nobody (D2956).
- Built on purpose, shown at his look: a press after another admin's unseen change refused with the note where two such
  cases used to save; Escape from a row in the block goes to the block's heading.
- Style, naming, tidiness — unless it hides a fault.

## Questions to press on (not a checklist — look wider)

Can a man ever stand in two places, or in none — on People and in Outgoing, in the block and on People, in the block and
under his home heading while searching — on any page, as any viewer, at any moment (a posting set, changed, undone,
landing; a right given, lowered, ended; archived, restored, deleted)? Does every count (People's, "Showing n of m", each
heading's, the block's with "View only" in it, each squadron fold's) agree with the rows it heads? Is the posting
reader the one source for the tag and the group everywhere either is drawn? Do the page's visibility check, the landings,
Escape, the press-time checks and the open-work judge read the same places the page draws — and can a Save from any copy
give or keep a right after an unseen change? Does an open row survive, close or move exactly as ruled when its man
changes place (searching, a fold, a tick, the day landing)? Does anything the page used to draw go missing where no
ruling says it should?

## How to hand back

Write each proof as a test file `src/ui/zz-<your-name>-proof-<n>.test.tsx` (or `.test.ts`) **in your own exported copy
only** (never in the branch's worktree), run it alone from that copy's `raptor-port/` (`npx vitest run <file>`; one test
file needs no lock; never `npm run build`, never the whole suite), keep its output. **If you cannot write or run files
where you are (a read-only copy), give each proof in your report as the whole text of its test file, ready to run, and
say it was not run.** Your final reply is the report: each finding with its severity, the failing test's name, text and
output, the cause (file and line) and the exact fix, step by step; then what you looked at and found sound (explicit
negatives); then what you could not check.
