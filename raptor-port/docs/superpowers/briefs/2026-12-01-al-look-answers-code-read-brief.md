You are a CODE READER of a small finished build in the RAPTOR repo (a flying-schedule app for a fighter squadron;
React/TypeScript in `raptor-port/`). You are fresh and blind: you did not write this code, another reader reads it
separately, and you must not look for their report or the walk's. READ ONLY — change no file except your one report file
named in your instructions. This reading copy has this round's builder notes, scenario lists, walk reports and evidence
sheet removed on purpose; do not look for them.

THE CHANGE — five commits on top of the [AL-LOOK] build (the new amendment look: amendments AL1, AL2 … marked by colour
and a line; a changed puck shows its amendment's number in its corner, an older one a small dot; emptied places keep a
mark). Read them by `git -C <copy> diff` is not possible (the copy has no history), so read the files named:
1. D3063 — `src/ui/scheduler/04-pucks-sections.css`: `button.ntx.inpedit[data-alc],button.ntx.inpedit[data-aln]{color:var(--alc)}`
   — a waiting late request's name on Edit Schedule takes its amendment's colour (with the dotted line from the general
   waiting rule), as View-only Sched already drew it.
2. D3060 — `src/ui/board-html.ts` (the late request pill) and `04-pucks-sections.css` `.sbi-ty[data-alc][data-alo]{color:var(--alc)}`
   — on the board, once a late request's amendment is older, its pill's words take that colour, no line, its own ground
   and edge kept; never while waiting or newest (D2981, D3013).
3. D3065 — `04-pucks-sections.css` `#eWeek .tg-miss[data-aln]:empty{…text-decoration-thickness:1.5px;text-underline-offset:0}`
   — an emptied time's waiting line inside its missing-time outline.
4. D3066 (with D3064) — `src/ui/html.ts` `alSaid` and every caller in `html.ts` and `src/ui/board-html.ts`; the `.alsr`
   hidden style in `src/ui/scheduler/01-logic.css`; the corner number's `content: attr(data-alc); content: attr(data-alc) / ""`
   (and `data-aln`) in `04-pucks-sections.css`; tests `src/ui/al-spoken.test.tsx`. A screen reader is to hear
   "<callsign>, changed in AL10" (newest or older — the number spoken though an older one draws a dot), "<callsign>,
   changed, waiting to go out as AL11", an emptied place "Empty, changed in AL10" — never naming the man taken off; only
   the mark drawn is spoken; no mark, no words; on Edit Schedule, View-only Sched (working draft, issued face, a look back)
   and the board.
5. The browser tests `e2e/amendbatch.spec.ts` and `e2e/og-tag-count.spec.ts` now expect the corner number's computed
   content `"1" / ""` (the number drawn, empty spoken text).

READ: the owner's rulings — `.claude/rules/decisions/scheduler.md` (search "AL-LOOK", "screen reader", "late request",
"emptied") and full rows by shell (`grep -h '^| D3066 |' .claude/decisions-full/*.md`; D3060–D3066, D2974, D2981, D3013,
D3019, D2853); `raptor-port/docs/ui-contracts.md` §Amendment marks on screen; `.claude/rules/raptor-executor.md`;
`raptor-port/docs/bug-check-order.md` §2b (WHAT IS NOT A FINDING: a problem living only in already-stored demo data, the
code already right going forward — D56; do not report one).

ASK WHAT IS MISSING, not only whether the lines are right: a place that draws a marked seat or an emptied place and does
not get the words (or gets them with no mark drawn); a page where the words would be spoken twice or wrong (a look back
speaking today's amendment, an older one spoken as waiting); anything else that reads a seat's text or counts its
children and now picks up the words (search, highlight, drag, copy, print, export, the crew list, history bubbles,
tests); a browser that does not understand `/ ""` losing the number; a style rule that now matches or misses because a
once-empty element has text; the pill rule's reach (working and read-only board, every request kind, a shared one); the
1.5px rule's reach (Edit Schedule only — should the board or View-only have it?). A scheduler is always an admin (D785).

Each finding: where (file and the function or rule), the concrete failure a person meets (state, steps, what is wrong on
screen or in the reader's ear), its cause, and the fix. Rank them. Then a TIDINESS note: three questions of the changed
lines (is anything repeated that one place could hold; is any name or comment misleading; is anything left that nothing
uses) — filed, not fixed. Begin with the line CODE-READ-<your name>.
