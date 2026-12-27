# Section 2, step U6 — the jumps on Admin → Users, Admin's left column that stays put, the phone's pinned rows, and his answered leads D3097–D3101, D3303, D3128: the brief for every reader of its finished code (chat 235's night, 3 Dec 26)

**For the host:** sections 1 to 7 are given word for word to each of the four readers — GPT-6 Astra, a fresh blind Opus,
a fresh blind Fable (his standing call for the multi-squadron build's code reads, D2224) and the security reader (D1411).
**Section 8 is the security reader's own prompt and goes to it alone** — never into what the three code readers are
given (the order §4: a paragraph meant for one reader goes in that reader's own prompt). Each reader works in its own
exported copy of the commit the walk's fixes end on (`D:/cx/u6r-astra`, `D:/cx/u6r-opus`, `D:/cx/u6r-fable`,
`D:/cx/u6r-sec`, made by `docs/codex-guide.md` "Reading a commit that is not the branch head"), with `HANDOFF.md`'s U6
block, the evidence sheet `docs/handpass/2026-12-03-msq-s2-u6.md`, this brief, the walk's briefs, reports, scripts and
pictures, the scenario lists and every fix brief taken out; `READ-U6.patch` at each copy's root. Fill <the read commit>
before the brief leaves. Size each read to finish before its reader would compact.

## 1. Who you are and what you hand back

**You are a reader, not a builder.** You have seen no other reader's report and no walk; do not look for one. If a
handoff block is pasted into you after a compaction of your own, do not read it, and say so in your report. Change no
file of the repo. Find what is MISSING or WRONG in the finished code of this step — a claim counts only with a concrete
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

`git diff 532e7a9b8..<the read commit> -- raptor-port/src` on branch `claude/msq-s2-u6-232` — the S2 branch's tip at
U6's last merge (`532e7a9b8`) to U6's head; S2 has changed no file under `src` since. **In an exported copy with no
history the same diff is `READ-U6.patch` at the copy's root.** U6's commits that change `src`, oldest first:
`0c9eedb53` D3101 (the short row's Save compares his access with what it was when the row opened); `49c45727b` Pass A
(the jumps' model, additive); `ab6cdd9ae` (three comments reworded); `5b17b4a27` Pass B (the desktop: the column stays
put, the list on every Admin page, the top row stuck under the bar); `aecc0b9be` Pass C1 (the phone's row and its looks);
`92b1b6f0a` Pass C2 (the phone's pinned rows, the root's pad, the keys' lift); `b486c51f2` Pass C2 after the leak check
(the Filter panel's own room); `493523d20` D3097; `347209bca` D3100 + D3128; `48b74deff` D3099 + D3303; `154d074d5`
D3098; <the walk's fix commits, if any>.

The files, whole where the diff touches them, and their callers: `src/ui/UsersJumps.tsx` (new — the jumps part, its
hold, place, run and white; `useWide`, `usePinnedTop`), `src/ui/AdminPage.tsx` (the column from `CATS`, the Users card
and its empty place, `openUsers`, `onScreen`), `src/ui/UsersPanel.tsx` (the portal, `jumpFolds`, the landing's jump,
the D3101 `access` copy and the short row's Save, D3098's effect, D3099's line, the fold's incoming tag),
`src/ui/UsersFilter.tsx` (the panel's own room), `src/ui/usersfilter-model.ts` (`jumpsOf`, `phoneLook`, `litByPlace`,
`litJump`, `holdStands`, `landingJump`, `jumpFolds`, `STOP_GAP`, `todayCount`, `countToday`, the folds' counts),
`src/ui/squadrons-model.ts`, `src/ui/useraccess-model.ts`, `src/ui/kbscroll.ts` (`pinnedPad`, `lower`, the page
lift's ceiling), `src/ui/postout.css`, `src/ui/scheduler/15-admin-help.css`. Their tests: `src/ui/msq-s2-u6-model.test.ts`,
`msq-s2-u6-page.test.tsx`, `msq-s2-u6-d3101.test.tsx`, `kbscroll.test.ts`, the turned `msq-s2-rejudge2/3/4/5/10`,
`msq-s2-u5-model.test.ts`, `msq-s2-u5-page.test.tsx`, `msq-users-row.test.tsx`; `e2e/users-fit.spec.ts`. The contract:
`docs/ui-contracts.md`, "The jumps, Admin's left column and the pinned rows" and "The groups above the squadron
headings". What was meant: the build brief `docs/superpowers/briefs/2026-12-02-msq-s2-u6-brief.md` (its head "His
answers" wins over its body), Pass 0's report `…-u6-pass0-report.md` (§8 governs), the build report
`…-u6-build-report.md`. The rulings page `.claude/rules/decisions/people-accounts.md`; a ruling's full row:
`grep -h '^| D3101 |' .claude/decisions-full/*.md`.

## 3. The rule the code must keep (his rulings, from their full rows; the host's readings marked)

- **The jumps** (D2651; D2652 way A, N13 e–h): one each for People, Outgoing, Incoming and "From other squadrons" on the
  page, in its order — never for "Waiting for access", "View only", Archived or a squadron's fold; an empty Outgoing or
  Incoming has none. On a desktop under "Users" in Admin's left column; on a phone four buttons under the search, the
  fourth "Others". A jump's count is its heading's, whole, whatever a search or tick hides (N13 j); a search greys the
  jumps of groups it hides, none moves, appears or leaves (R9; D687).
- **The phone's looks** (D2730 Q2; D3302): equal shares; else each as wide as its words; else no counts; past that two
  rows of two, counts back where they fit; one to a row where half a row cannot hold "Outgoing" — chosen by measuring,
  never by a screen width.
- **A press** (the brief's R5–R7, the film; D2730 Q4; D3103): one press runs the page to its heading, opening a folded
  group first as his own press of the heading would (R6, the host's reading); it holds its jump lit until his next real
  scroll of the page (R7 point 2 — the hold's exact end is the host's reading: never ended by the run itself or by a
  press, tap or wheel that moves nothing; ended for good when a search hides its group; replaced by every newer press or
  landing, which supersedes the older one's unfinished white, fade and move of the keys); the heading turns white about a
  second once the run is at rest (120 ms, or 1.5 s at the latest — the host's reading); otherwise the lit jump is the
  place on the page, stepping on through the last groups over the last screenful (D3103); none lit while Users is not
  on his screen (R7 point 0). After a press by the keys the keys move to the heading reached; after a mouse or finger
  press they stay (R10, the host's reading).
- **What stays put** (D2652 way A; D3102; D3104; R3, R8): the column on every Admin page, scrolling inside itself only
  where taller than the room (the host's reading); the list under "Users" on every Admin page, none lit there, a press
  there opening Users then running; on a desktop the top row under the bar; on a phone the search row and the row of
  jumps; nothing pinned leaks (D1518, D1519); one stopping pad on the page's root, only while Admin → Users is on his
  screen, read by the run, a landing, the Add form, Tab, a cleared search and the keys' lift — which must change nothing
  on any page that carries no pad (Pass 0 §8 answer 5).
- **A jump opens no door** (D2821, D2825): it never refuses, notes, closes a row, drops an unsaved pick, writes, or makes
  an Undo step (R11).
- **His answered leads:** D3097 — the Plan line reads "Full access to <squadron>, every page, except making its admins,
  changing their sign-ins or who has Plan."; D3098 — a search cleared while a row is open scrolls to that row; D3099,
  D3303 — "People · 0" with nothing searched or ticked shows no line, its two column heads kept with no space under
  them; D3100, D3128 — Admin → Squadrons and another squadron's folded heading count as of today (a man leaving counts
  until his date, one arriving only from his post-in date), the fold still listing every name, a man arriving tagged
  with the app's own posting-in tag; **D3101 — "A Save on a person's row on Admin → Users stops, with the same note —
  '<callsign>'s row changed while it was open, so nothing was saved. Open it again.' — whenever another admin changed
  that man while the row was open, whatever else was pressed meanwhile (opening a fold such as ▸ 150 included): one
  admin never quietly undoes another's change to the same man."** (his words, card 66).
- **D3101 is the part of U6 that touches saved data and what one admin's Save may keep of another's change** — the
  two reads its kind needs (D1770, D790) are Astra's and the fresh Opus's of this brief; read it as such: every road a
  Save, a line press or any other writer on a row can take after that man's access changed since the row opened, the
  whole row and the short row, every place the short row stands (a squadron's fold, the block, "View only"), and every
  twin path (the order §5: a refusal turned into a block lists Save AND each line button, the whole row AND the short
  row, Undo AND Redo).

**Open readings to judge — supported / contradicted / his to decide; never part of the rule:** D3101's three (the
build report §1: "while the row was open" taken whole — a pick made after a change he saw, and a Save with nothing
picked, refused too; "his access" is every line, his role, his sign-in and whether it is on; his own Undo counts as a
change); D2730's open reading (not asked — one press finding several pieces of open work changed); the host's readings
of R3, R5, R6, R7, R8, R10 above; every builder's reading in `OUTSTANDING.md` `[MSQ-S2-U6-LEADS]` item 1. Ask also what
the code makes each ruled word in the rule above cover that no reading names.

## 4. What is NOT a finding

- A problem that lives only in data already stored, where the code is right going forward (D56): this app is
  pre-promulgation and its entire stored world is demo data cleared before the database step — no migration, no
  back-compat, no "an existing record would read wrongly". If the app would do it again to new data, report it.
- A road that needs code typed into the browser's developer tools or a write straight into its storage (D2955). What a
  person can do with the app's own controls stays a finding. Who may do what is the app's own roles; the database
  refuses nobody (D2956).
- A scheduler who is not an admin (there is none — D785).
- Anything for a screen reader — spoken names or words (D3162: the app is not built for screen readers).
- Not built in U6, known: the guard rail's step KR (D2825 — report what it would change only as a note), the Transfer
  step (U7), a "Display" entry in the column, U8's browser tests.
- Style and naming — unless it hides a fault; but see the tidiness note (§6).

## 5. Questions to press on (not a checklist — look wider)

Can a jump's count differ from its heading's, as any viewer on 142, 149 and 150? A jump for a group not on the page, or
none for one that is? A press that folds, closes a row, drops an unsaved change, writes anything or makes an Undo step?
The hold ended by the run itself, or by a press that moved nothing? An older jump's white, fade or move of the keys
arriving after a newer jump or landing; the white ending before the heading arrives, or two at once? The lit jump wrong
after a press, a landing, a search, a fold, a tick, an Undo, a squadron picked, the day passing; a heading stopped by a
press lighting another group; a hidden jump left lit; a jump lit or judged while Users is off the screen? The keys moved
after a mouse press? The list alive while another Admin page is open in any way but the ruled one, or on a phone? The
phone's "+ Add a person" narrower or moved? A second copy of the page's state; the page's rows drawn again by a scroll or
a lit change? Anything of the column's or the card's clipping that breaks Squadrons, Squadron config or Data? A reader of
`.adm-cat` or of the top row's box left broken? The root's pad left set after Users is left by any route (another Admin
page, another top page, the member view, Admin left, a sign-out, the window under 821px), so the keys' lift changes on
another page? The window's listeners doing anything while Users is hidden? The Filter panel's room wrong with the keys
up or at a page zoom? The as-of-today count read anywhere else that still counts the old way? And for D3101: can any
Save, line press or other writer on any copy of a row still give or keep a right after that man's access changed since
the row opened — and is the note said exactly once, the row closed, nothing written? **Absences asked for:** what the
pages need that is not there.

## 6. The tidiness note (D489)

At the end of your report, three questions of the CHANGED lines only, no size number, never `src/engine/`: a new
responsibility put into an already busy file; a feature-only branch put into a shared flow; a helper that already
exists. Filed for his ruling, never fixed in this read.

## 7. How to hand back

Write each proof as a test file `src/ui/zz-<your-name>-proof-<n>.test.tsx` (or `.test.ts`) **in your own exported copy
only** — never in the branch's worktree, never a test name under the app's source there — and run it alone from that
copy's `raptor-port/` (`npx vitest run <file>`; one test file needs no lock; never `npm run build`, never the whole
suite), keeping its output. **If you cannot write or run files where you are (a read-only copy), give each proof in your
report as the whole text of its test file, ready to run, and say it was not run; name any input you would have run.**
Your report goes to ONE file, outside the repo, until all four readers have reported:
`C:/Users/User/AppData/Local/Temp/claude/b21df8b6374888f8/66b87640-e353-4ab1-98f5-31928f9335da/scratchpad/u6-read/<astra|opus|fable|security>.md`
(Astra: its run's `-o` file at that path — a read-only run writes nothing else). It holds: each finding with its
severity, the failing test's name, text and output, the cause (file and line) and the exact fix, step by step; then
what you looked at and found sound (explicit negatives — "I checked X and found nothing"); then what you could not
check; then the tidiness note. Your final reply is one line naming that file.

— end of the shared brief —

## 8. The security reader's own prompt (D1411) — given to it alone, with sections 1–7

You are the security reader: a fresh Opus looking only for holes, narrow on purpose. Read first, as his D2956 asks:
`raptor-port/docs/data-model.md` §11 with its note of 8 Nov 26, `raptor-port/docs/how-we-work-when-needed.md` §The
platform and the database, `raptor-port/docs/handover-dataverse.md`. Then look at one thing: **whether anything U6
draws, or the Save it changed, can show or do more than the Users page itself would show or do for the person signed
in** —
- **the list in Admin's left column, drawn outside the panel that hides the Users page today:** Users shown and hidden;
  Squadrons, Squadron config and Data open; the member view switched on and back; Admin left and re-entered; a squadron
  picked in the top bar's menu while the list stands; a phone's first Admin screen; a phone turned; the window drawn
  across 821px — can it show a count, a jump or a lit state the Users page would not show that viewer at that moment,
  or open a fold the heading's own press would not?
- **for Kestrel, Hunter, Saber and Mako on 142, 149 and 150** — every jump's count equal to the heading that viewer is
  shown on that page, and nothing in the list, the phone's row or their counts telling one squadron's admin anything of
  another squadron's man beyond what that page's own headings and rows already show him (his callsign, number, seat,
  CAT, role in words and his right on this page — never his sign-in: D2625, D2652 N3, D2730 Q9);
- **the incoming tag in another squadron's fold (D3128) and the fold's as-of-today count:** that it shows the ruled tag
  and nothing more of that man (no sign-in, no where-from, no other squadron's page);
- **D3101's Save:** that after another admin's change to a man's access, no Save, line press or other writer on any copy
  of his row — the whole row, the short row in a squadron's fold, the block, "View only" — gives or keeps a right that
  change took or changed (his words: "one admin never quietly undoes another's change to the same man");
- **the root's pad and the keys' lift:** nothing of Admin → Users left acting on another page or another person's
  session (a sign-out and another sign-in in the same tab).
Through the app's own controls only (D2955); the database refuses nobody (D2956). Report what you tested and found
sound as explicit negatives, each with its proof file and its result; a hole only with its failing proof, cause and fix.
