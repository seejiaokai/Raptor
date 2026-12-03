# S2's card answers on Admin → Users (D3166, D3169, D3163) and the posting guard (D3164): the brief for every reader of the finished code (chat 244, 4 Dec 26)

**For the host:** sections 1 to 7 go word for word to each of the four readers — GPT-6 Astra, a fresh blind Opus, a
fresh blind Fable (saved records — high risk; and his standing call for the multi-squadron build's code reads, D2224)
and the security reader (D1411). **Section 8 is the security reader's own prompt and goes to it alone.** Each reader
works in its own exported copy of the read commit (`D:/cx/u6c-astra`, `D:/cx/u6c-opus`, `D:/cx/u6c-fable`,
`D:/cx/u6c-sec`, made by `docs/codex-guide.md` "Reading a commit that is not the branch head"), with `HANDOFF.md`'s
`claude/msq-s2-u6c-242` block, the evidence sheet `docs/handpass/2026-12-04-msq-s2-u6c.md`, the walk's briefs, reports,
scripts and pictures, the scenario lists and every fix brief taken out; `READ-U6C.patch` at each copy's root. Fill <the
read commit> before the brief leaves.

## 1. Who you are and what you hand back

**You are a reader, not a builder.** You have seen no other reader's report and no walk; do not look for one. If a
handoff block is pasted into you after a compaction of your own, do not read it, and say so in your report. Change no
file of the repo. Find what is MISSING or WRONG in the finished code of this change — a claim counts only with a concrete
failure, its cause and its fix (D489), and **each claim is written as a failing test before it is believed.** State each
finding in your output the moment it is confirmed, so a stopped run keeps what it found. First line of your report: the
model you run on (name and id).

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared
or most specialised surface.

## 2. The change

`git diff 401d7fc15..<the read commit> -- raptor-port/src` on branch `claude/msq-s2-u6c-242` (cut from S2
`claude/msq-s2-users-685735` at `401d7fc15`). **In an exported copy with no history the same diff is `READ-U6C.patch` at
the copy's root.** Its commits that change `src`, oldest first: `afbc75438` the posting guard (red first); `4addb09e4`
70 older test cases brought in line with the guard (none weakened, the builder says — check it); `0bdc8121a` the card
answers (merged in at `058bed492`); <the walk's fix commits, if any>.

The files, whole where the diff touches them, and their callers: `src/leavewar/ui/OutcomeChips.tsx` (the chips),
`src/leavewar/sync.ts` (`postOutProblem`, `postOut`, `setPostOut`, `takeBack`, the posting passes, `postingAheadOf`,
`postedOutStays`), `src/leavewar/ui/BidPicker.tsx` (the one-day sheet's Post out; `PostOutSheet`, the existing
posting's sheet — its armed Delete and its date question), `src/leavewar/ui/SelectSheet.tsx` (the drag window's Post
out), `src/leavewar/ui/Matrix.tsx` (`postOutOr`), `src/leavewar/ui/outcomewords.ts`, `src/leavewar/engine/people.ts`
(`poOutcome`), `src/state/notices.ts` (the posting bell lines), `src/ui/UsersPanel.tsx` (`SquadronParts`, `partOf`,
`partOpen`, `pressPart`, `landFold`, `putFind`, the pick's scroll to the top, `slideFor`, `ShortSub`'s tag),
`src/ui/UsersJumps.tsx` (`useNameInSight`, `nameInSight`, the press from another page, `clearFind`, the hold let go on
a pick), `src/ui/usersfilter-model.ts` (`movingOf`, `partsOf`, `FoldParts`, `usersView`'s folds, `todayCount`,
`foldIsOpen`), `src/ui/AdminPage.tsx` (`openUsers`). Their tests: `src/leavewar/ui/po-need-outcome.test.tsx`,
`src/leavewar/postout-outcomes.test.ts`, the turned tests of `4addb09e4`
(`docs/superpowers/briefs/2026-12-04-po-need-outcome-tests-report.md` lists them), `src/ui/msq-s2-u6c-cards.test.tsx`,
`msq-s2-u5-model.test.ts`, `msq-s2-u5-page.test.tsx`, `msq-s2-u6-model.test.ts`, `msq-s2-u6-page.test.tsx`. The
contracts: `docs/ui-contracts.md` (the Post out sheet's chips; the day a posting lands; "The groups above the squadron
headings"; "The jumps, Admin's left column and the pinned rows"), `docs/data-model.md` (`poOutcome`). The rulings pages
`.claude/rules/decisions/people-accounts.md` and `.claude/rules/decisions/leave-war.md`; a ruling's full row:
`grep -h '^| D3164 |' .claude/decisions-full/*.md`.

## 3. The rule the code must keep (his rulings, from their full rows; the host's readings marked)

- **D3164 (replaces D303):** "A man cannot be posted out with no choice picked: every Post out sheet always has one lit
  — it opens on Overseas Sqn, and tapping the lit one does not switch it off — and the app refuses a posting with none
  behind the scenes." On every sheet that posts a man out: the Leave War's, Admin → Users', the one-day sheet and the
  drag window. "Postings already stored that way are practice data, cleared before the database step (D56)." Ground crew
  have no SANS chip (D1709). Delete asks in a card at the chip, the date and the Post out button (D1626–D1628); a Delete
  posting's date brought to today or before asks first (D1102); the last admin able to sign in: the posting waits (D306);
  Undo post out is the posting's take-back, the top bar's Undo never (D321, D350). "Transfer to Sqn" not offered (D2659).
- **D3166 (narrows D3128):** "Opened, another squadron's list at the foot of Admin → Users is laid out as its own page
  is: People, then Outgoing over a man leaving on a date to come, then Incoming over one joining — each heading counting
  its rows, the Incoming row keeping its 'posting in <date>' tag; a list with nobody leaving or joining stays one list,
  no small headings." "Its heading still counts as of today (D3128): People plus those still to leave." Example: "149 · 9
  people" opens on People · 8, Outgoing · 1 (Harrier, "posting out 16 Jul"), Incoming · 1 (Heron, "posting in 14 Dec").
  The host's reading: each man under Outgoing wears the tag his own squadron's page draws (with its outcome, e.g.
  "posting out 16 Jul · Overseas Sqn"); the parts count whole while searching or ticking (D2652 N13 j); a tick that
  empties a part keeps its heading and "Nobody matches." (D3085); while searching only parts with a match (D2647).
- **D3169:** "On the other Admin pages the four jumps under Users can always be pressed, a search left typed in Users
  never greying them; a press opens Users at that group with the search cleared."
- **D3163:** "picking another squadron, the lit jump follows what is in view (75's A, as D3103 already rules); an opened
  row half under the search slides so his name shows (81's A)". The builder's call (to show him): a squadron picked
  while Users is on screen opens at its top, "People" lit — never where a landing came with the pick.
- **As built, not changed here:** D3167 (a Save on an open row stops with "changed while it was open" whenever the man's
  access changed while it was open, own Undo included), D3168 (on a row in another squadron's list only a change to his
  sign-in or access stops the Save), D3170 (four kept spacings) — now reachable from rows inside a fold's new parts.

**Open readings to judge — supported / contradicted / his to decide; never part of the rule:** the builder's call that
paths reading a posting stored with none are left as they are (D56) and the bell's "off the manpower" line kept for it;
the fold's tag with its outcome; whether a man whose date has passed but who stays (the last-admin hold, `postedOutStays`)
is counted in the fold's "People · n" while the heading leaves him out; the picked squadron opening at its top; whether a
jump pressed from another page should also let go of a Filter tick (D3169 names only the search); whether an armed
Delete left only by its card (not by its lit chip) is what D3164 means. Run `npm run readings` in your copy for the
open readings on the rulings named. Ask also what the code makes each ruled word above cover that no reading names.

## 4. What is NOT a finding

- A problem that lives only in data already stored, where the code is right going forward (D56): this app is
  pre-promulgation and its entire stored world is demo data cleared before the database step — a posting stored with no
  choice before this change is such data. If the app would do it again to new data, report it.
- A road that needs code typed into the browser's developer tools or a write straight into its storage (D2955). What a
  person can do with the app's own controls stays a finding. The database refuses nobody (D2956).
- A scheduler who is not an admin (there is none — D785).
- Anything for a screen reader (D3161, D3162).
- Not built here, known: a Post out on Admin → Users (no door there yet), the Transfer step (U7), the guard rail's KR
  (D2825 — a note only).
- Style and naming — unless it hides a fault; but see the tidiness note (§6).

## 5. Questions to press on (not a checklist — look wider)

Can any door — the one-day sheet, the drag window, the existing sheet, the pass that runs a posting on its date, an
Undo/Redo, a reload, a squadron switch, a second sheet opened while one is open — still save a posting with no outcome,
or show a sheet with none lit for NEW data? Is the chip's state carried from one man's sheet to the next (a ground
crewman opening on a SANS carried over, or on a remembered Delete)? Can an armed Delete now never be left on a phone, or
be confirmed by a tap that used to un-arm it? Does every caller of `postOutProblem` show its sentence, and does any
caller treat a non-null answer as something else? Did the 70 turned tests keep every claim they made, only the outcome
changed? In the fold: can People · n + Outgoing · n differ from the heading with nothing on screen saying why; can a man
show twice (a part and "From other squadrons"); can the open row, its unsaved pick, the bell's landing or Escape lose its
place now the fold has parts (`landFold`, `partOf`, `heldPart`); can a part's fold key clash with another key; does the
tag tell another squadron's admin anything more than his own page's rules allow? The jumps from another page: can
`clearFind` run when Users is not opened after all, drop an unsaved row, or clear a search in a way Users' own box would
not; is a jump still pressable for a group not on the page? The pick: can the scroll to the top fight a landing, a
jump's run, the slide, or fire on a page not shown? The slide: can it move the page when the row is fully in view, on a
landing, after the row closed, or by the wrong amount on a phone; can it read a stale row? **Absences asked for:** what
the pages need that is not there.

## 6. The tidiness note (D489)

At the end of your report, three questions of the CHANGED lines only, no size number, never `src/engine/`: a new
responsibility put into an already busy file; a feature-only branch put into a shared flow; a helper that already
exists. Filed for his ruling, never fixed in this read.

## 7. How to hand back

Write each proof as a test file `src/ui/zz-<your-name>-proof-<n>.test.tsx` (or under `src/leavewar/`) **in your own
exported copy only** — never in the branch's worktree — and run it alone from that copy's `raptor-port/` (`npx vitest run
<file>`; never `npm run build`, never the whole suite), keeping its output. **If you cannot write or run files where you
are (a read-only copy), give each proof in your report as the whole text of its test file, ready to run, and say it was
not run.** Your report goes to ONE file, outside the repo:
`C:/Users/User/AppData/Local/Temp/claude/s/004683232768/scratchpad/u6c-read/<astra|opus|fable|security>.md` (Astra: its
run's `-o` file at that path). It holds: each finding with its severity, the failing test's name, text and output, the
cause (file and line) and the exact fix, step by step; then what you looked at and found sound (explicit negatives);
then what you could not check; then the tidiness note. Your final reply is one line naming that file.

— end of the shared brief —

## 8. The security reader's own prompt (D1411) — given to it alone, with sections 1–7

You are the security reader: a fresh Opus looking only for holes, narrow on purpose. Read first, as his D2956 asks:
`raptor-port/docs/data-model.md` §11 with its note of 8 Nov 26, `raptor-port/docs/how-we-work-when-needed.md` §The
platform and the database, `raptor-port/docs/handover-dataverse.md`. Then look at one thing: **whether anything this
change draws or writes can show or do more than the person signed in may** —
- **another squadron's fold, now in three parts with each moving man's tag:** for Kestrel, Hunter, Saber, Mako and a
  member on 142, 149 and 150 — that the fold shows nothing of another squadron's man beyond his callsign, number, seat,
  CAT, role in words, his right on this page and the ruled tag (no sign-in, no where-to, no other squadron's page); and
  that a viewer with no right on that squadron learns nothing more than D3128 already showed him;
- **the posting writer's refusal and the chips:** that no person without the right can post a man out by any door, and
  that the guard adds no way round a refusal that stood before (a master posted by a plain admin; himself; the last
  admin);
- **the jumps pressed from another Admin page:** that a press cannot open Users, or a group, for someone who may not see
  it, nor clear a search in another person's session.
Through the app's own controls only (D2955); the database refuses nobody (D2956). Report what you tested and found sound
as explicit negatives, each with its proof file and its result; a hole only with its failing proof, cause and fix.
