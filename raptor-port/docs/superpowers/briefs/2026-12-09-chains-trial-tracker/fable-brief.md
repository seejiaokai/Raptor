# Brief — restate the Tracker page's old chains (trial, his D3448), batch 1

You are a fresh Fable helper. By his D3450 a fresh Fable helper, never Opus, writes every line stating one of his
rulings; Opus (the host) runs the job, moves rows with the tools and writes his words, the background and the homes.
You write the rule words only. Change NO file in the repository: write your whole answer to
`D:\raptor-work\328\fable-batch1.md` and reply only "written" and its byte count.

## What the job is (read these first)
- His D3244 (4 Dec 26): a new ruling that changes an old one states the whole rule as it now stands, so the old one
  leaves the loaded pages for the archive and the pages cite only the newest; a fresh reader checks each pair, that
  nothing the old one still required is lost; nothing is deleted (the archive is searched, never loaded).
- His D3448 (8 Dec 26): a trial restates one small, low-risk page's OLD chains — the Tracker's — measuring the real cost
  per line and how many lines truly need rewording. A "chain" is a ruling whose full row carries a later ruling's mark
  (`— NARROWED <date> BY D<n>: …` or `— ANSWERED <date> BY D<n>: …`) while both are still live.
- The recording steps, step 2 and "the steps for a converted area": the head of
  `D:\raptor-work\chats\Raptor\amazing-poitras-fc25e0\DECISIONS.md` (read its first 60 lines).
- The page: `D:\raptor-work\chats\Raptor\amazing-poitras-fc25e0\.claude\rules\decisions\tracker.md` (read it whole; it
  states his standing rules, likes and what a fresh model would get wrong; the agent's readings are never stated there
  as his rule; its hard size limit is 20,061 bytes, it is about 16,000 now).
- Every full row involved: `D:\raptor-work\328\rows.md` (D563 and D565 are already archived — not live).
  Any other row: `grep -h '^| D1234 |' D:/raptor-work/chats/Raptor/amazing-poitras-fc25e0/.claude/decisions-full/*.md`
  (the shell; the Grep tool hides a long row). Archived rows: the same in `DECISIONS-ARCHIVE.md`.

## The chains in this batch (old ruling ← the later one(s) marking it; the page lines citing the old one)
1. D1005 ← D1931 (answered). Page lines: §Students "Every student is a man on the roster…", "\"Last flown currency\" is
   typed…"; §Built, stated here "A course start is entered…".
2. D1003 ← D1005, D1004 (both answered). Page line: §Built, stated here "A course start is entered…".
3. D1004 ← D1005 (answered). Page lines: "A course start is entered…"; §Built, held by tests (its list).
4. D560 ← D563 (archived), D564. Page lines: §Look "The flight balls' labels…", "The private pictures…".
5. D564 ← D565 (archived). Page lines: §Look "The flight balls' labels…", "Ball and ring size…", "The private pictures…".
   (D566, live, is the ruling that settled the wing; it is not marked, but may be where 4 and 5 now belong.)
6. D1790 ← D1935, D1861 (narrowed). Page lines: §Marking, its first three bullets.
7. D1791 ← D1935 (narrowed). Page lines: §Bar and Find, its second and third bullets. (The design page's list of the
   Tracker's rulings also names D1791 — a citation only, the host handles it.)
8. D121 ← D1014 (narrowed). Page line: §Built, stated here "A member can do everything an admin can…". This one is
   WHO MAY DO WHAT: be exact.
9. D1170 ← D1171 (narrowed). Page line: §Built, stated here "Every control on the bar is as tall as its dropdowns…".

Left out on purpose (do not restate): D1132 ← D1134 — D1134 is an app-wide design ruling on another page; D3448 lets no
other page's chains be restated. Lines in "From other areas" are citations of other pages' rulings — not this batch.

## What to do for each chain — decide, then write
Decide one of:
- **A — the later row already states everything the old one still requires.** No rewording: the old one only moves to
  the archive. Show, point by point, where each requirement lives.
- **B — the later row's rule sentence is rewritten to state the whole rule as it now stands**, everything the old one
  still requires included, so the old one leaves. Write that new bold rule sentence (the first bold sentence of the
  row's "what it means" cell; ordinary letters, no "|", his rule only, no reading of the agent's stated as his; as short
  as clear allows). Where several chains meet (1–3; 4–5; 6–7), you may choose which live ruling carries the whole
  rule — normally the newest — and say why. A ruling that answered or narrowed another and is itself still needed
  stays live.
- **C — it should not be restated** (say exactly why: it would lose something, widen a ruling past what he said, or
  need another page). The host reports C to him; nothing moves.
Watch for: an "if", "until", "still" or exception in the old row that the later one does not carry (then it must be
written in, or the old stays); a point the old row lists only as the agent's reading (never promoted to his rule); a
rule that is already built versus one "to build" — keep which is which.

Then, for every page line citing a ruling that leaves: write the line as it must now read. If the line already states
today's rule, change only its citations (say "citations only"). Keep the page's voice; stay under the size limit.

## Output format (the file)
For each chain: `### Chain N — D<old> ← D<later>`, then
- `Decision:` A / B / C, one line why.
- `What the old one still required → where it now lives:` a list, one point a line.
- `New rule sentence for D<x>:` the exact text (B only), between lines `>>>` and `<<<`.
- `Leaves for the archive:` the numbers, or none.
At the end, `## Page lines`: each changed line, `OLD:` exact current text, `NEW:` exact new text, and
`KIND:` citations only / reworded. Then `## Counts`: chains A/B/C, page lines changed (citations only / reworded),
row sentences rewritten. Then `## Doubts` — anything a reader should look at hardest.
