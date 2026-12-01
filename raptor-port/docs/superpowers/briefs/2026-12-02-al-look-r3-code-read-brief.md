You are a CODE READER of a small finished build in the RAPTOR repo (a flying-schedule app for a fighter squadron;
React/TypeScript in `raptor-port/`). You are fresh and blind: you did not write this code, another reader reads it
separately, and you must not look for their report or the walk's. READ ONLY — change no file except your one report file
named in your instructions. This reading copy has this round's builder notes, scenario lists, walk reports and evidence
sheet removed on purpose; do not look for them.

THE CHANGE — three changes on top of the [AL-LOOK] build (the new amendment look: amendments AL1, AL2 … marked by colour
and a line under the changed words — dotted while a change waits to go out, solid once it is the day's newest amendment,
no line once an older one; an emptied box keeps a mark where its words were, a small dot once older). Read the files
named (the copy has no history):
1. His D3068 — `src/ui/scheduler/14-input-editors.css`: a request's name is a button (`.inpedit`) — on Edit Schedule's
   Unavailable and Personal Inputs rows `button.ntx.inpedit`, on the working Scheduler Board `button.sbi-ty.inpedit`.
   Before: the 10 Aug click hint underlined every name under the mouse (an older amendment's name, drawn with no line,
   then showed a solid line in its colour and read as the newest), and the board's hover rule set
   `text-decoration:none` (a waiting request lost its dotted line). Now the click underline is only on an Edit Schedule
   name no amendment marks (`.inpedit:not(.sbi-ty):not([data-alc]):not([data-aln]):hover`), and the board's hover only
   brightens (`button.sbi-ty.inpedit:hover{filter:brightness(1.3)}`), setting no line. The ruling: "a changed request's
   amendment line — solid, dotted or none — stays exactly as it is while the mouse is over its name, on Edit Schedule
   and the Scheduler Board, so a mark never changes its meaning; a request no amendment marks keeps its click
   underline." Not D3016's (the shading and thin cyan line under a typing box, which stay).
2. His D3069 — `src/ui/scheduler/04-pucks-sections.css`: `#eWeek [contenteditable]:empty:is([data-alc],[data-aln]){text-decoration-thickness:1.5px}`,
   placed after the `#eWeek .tg-miss[data-aln]:empty` rule (D3065). The ruling: "on Edit Schedule the dotted or solid
   line under every emptied box — an erased remark, a cleared area, emptied stores and the rest — is 1.5px thick, as an
   emptied time's is (D3065) and as the Scheduler Board and View-only Sched already draw it." Every typing box: the
   `.txed` boxes drawn by `ted()` in `src/ui/html.ts`, and the ones drawn by builders of their own — `.areacell`,
   `.timecell`, `.blknote.ed`, `.itline`, `.bombs`.
3. A fix of the same round — `src/ui/scheduler/12-schedule-editing.css`, the rule after the cancelled item's strike
   (`.cx :is(.ntx,.t,…):is([data-aln],[data-alc]:not([data-alo]))`): a cancelled (CX) item's red strike through its
   words is a text-decoration, and so is the amendment's line under them, so while a cancel waited to go out (and while
   it was the newest amendment) the line took the strike's place. The strike is now drawn as a 1px red background band
   through the words in those two states; once the amendment is older the line goes and the decoration strike returns.
4. Tests: the last three tests of `e2e/amendbatch.spec.ts` ("the mouse over a changed request…", "Edit Schedule: an
   erased remark's line is 1.5px…", "a cancelled item keeps its red strike…").

READ: the owner's rulings — `.claude/rules/decisions/scheduler.md` (search "AL-LOOK", "late request", "emptied",
"mouse") and full rows by shell (`grep -h '^| D3069 |' .claude/decisions-full/*.md`; D3068, D3069, D3065, D3063, D3060,
D3018, D3016, D3013, D2981, D2975); `raptor-port/docs/ui-contracts.md` §Amendment marks on screen; the marks' other
rules in `04-pucks-sections.css`; `.claude/rules/raptor-executor.md`; `raptor-port/docs/bug-check-order.md` §2b (WHAT IS
NOT A FINDING: a problem living only in already-stored demo data, the code already right going forward — D56; do not
report one). Out of scope, never a finding: anything a screen reader says (his D3071: no screen-reader work); colour
blindness; a scheduler who is not an admin (D785).

ASK WHAT IS MISSING, not only whether the lines are right: a place that draws a request's name, or another button that
opens something, that still changes or loses a mark under the mouse, on a keyboard focus or a phone tap (Edit Schedule,
the working and read-only board, View-only Sched, a look back at an older version, the OIL Earn view); a marked name
the `:not(...)` misses or an unmarked one it wrongly takes the hint from (a marked name with `data-alo`, `data-alp`, a
cancelled one with its strike); the board's brightening and the line's colour; an emptied box on Edit Schedule the
1.5px rule misses or one it should not take (a box that only looks empty — a hint, a `<br>` left by the browser, a
whitespace text node, a child element; a box whose key changed for another reason and was never filled; changed words
that keep 1px); the order of the rules and anything else in the stylesheets of equal or higher weight that sets the
same line on those boxes; whether `:empty`, `:is()` and the thickness draw alike in Chromium and WebKit; the strike band
— every cancelled element the decoration strike reaches that the band misses (or the reverse), an element whose own
background image the band would replace, the band's place on a name broken over two lines or a box of another height,
a page or the board where a cancelled item is drawn by other classes; the tests —
do they prove what the rulings say through the real route, or only by setting attributes.

Each finding: where (file and the rule or function), the concrete failure a person meets (state, steps, what is wrong
on screen), its cause, and the fix — written as a failing test first where you can. Rank them. Then a TIDINESS note:
three questions of the changed lines (is anything repeated that one place could hold; is any name or comment
misleading; is anything left that nothing uses) — filed, not fixed. Begin with the line CODE-READ-<your name>.
