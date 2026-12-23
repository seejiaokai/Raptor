<!-- The bell section’s step 0 (his D2728): a fresh Fable’s read of the plan’s §21.3 against his answers and the later rulings: the builder’s spec for BL0 to BL5. Where the plan and this report differ, this report wins. -->
<!-- Copied byte for byte below this head by chat A282, 5 Dec 26. -->

# Step 0 — the bell section (§21.3) read against his answers and later rulings

Fresh Fable read, 5 Dec 26, on `claude/msq-b1-rest-282` at f919dece0. No file in the checkout changed, nothing run.
Read: plan §21 head, §21.3, §21.5, §19.5–§19.8, §19.13, the §8/§10/§17/§23 rows for V21–V43; the full rows D2731,
D2728, D2623, D2624, D2638–D2640, D2646, D2649, D2652, D2628, D2630, D2730, D2655, D2654 (E9), D2825–D2827, D2996,
D3131, D3120, D2947, D3071, D3162, D2906, D161, D2198, D2202, D2319, D2321, D2835; the page source `body-s3.html`
(and `body-s2.html` Q1); the drawings e3d, e3h, e3g, e8; today's code. Not verified: the s1 branch beyond
`ui/guard.ts` / `state/guard.ts`; no test was run; `origin/claude/sel-jump-239` shows no change yet to the sign-off
builder (checked by diff stat only).

## Verdict by step

| Step | Waits met? | Holds | Verdict |
|---|---|---|---|
| BL0 | K0 met (`withThird()` in `test-support/msq-world.ts`) | none | Ready |
| BL1 | K6 in the batch (refusing form); two-number Plan line drawn (e3d) and the line carries its subject (`sqplan.who`, U2 in batch) | "shows" = Show switched on: answered (D2654 E9i; the page's Q2 and "Not drawn"). Show order: answered (D2730 Q1) | Ready, with F1–F5 folded |
| BL2 | finding 3 met (`AdminPage.tsx CATS` is the list U6 draws from) | Q1, Q2, Q3a–d answered (D2731). Q4 set aside by D2825. Open: F7 (Reset at the press or on Save), F6 (confirm), F3 (how a start is kept) | Ready except its guard piece and Reset |
| BL3 | K5 in batch | D10 answered (D2655). D12 → Q7 answered, but "drawn before it is built" is still owed (F9) | Badge ready; signed line waits on its drawing |
| BL4 | U2 in batch | "whose look" answered (D2731 Q5); Q6 grey. Open: F10 | Ready except one case |
| BL5 | lock | — | after the rest |

## Findings

**F1 — BL1's cell still holds the Show order. Answered.**
Plan (§21.3 BL1): *"'home squadron first' holds the Show row's order — as today until he answers (§19.3)"*; `bellsqn.ts`
only "if the Show row's order changes".
His answer: D2730 Q1 *"home squadron first in every list of squadrons, one order everywhere"*; section 2's page named
it: "Mako sees 150 first in … the bell's Show buttons, the Display page's list". Code: `units-model.ts squadronOrder`
exists; `bellsqn.ts bellSquadrons` still sorts by number alone.
Replace with: *"BL1 re-points `bellSquadrons` to `squadronOrder` with his home that day (D2730 Q1); Display's list
calls the same (BL2). Test (no V-number in the plan — name it V21b): a man whose home is not the lowest number —
Kestrel given Plan of 142 — reads "149 · 142". `msq-bell-show.test.tsx`'s "by number" stays true for Saber (home
142)."*

**F2 — BL1 cannot draw a colour without the starting colours, which the plan holds under BL2.**
Plan: BL2's holds list *"how a starting colour is worked out"*; V41 is a BL2 test. BL1: *"in its squadron's colour"*.
His answer: D2731 Q3c — "each squadron's starting colour is the same on every screen until someone picks his own";
D2652 N2b "each squadron starting on a colour of its own".
Replace with: *"BL1 builds the one reader `colourOf(pid, unit)` — his saved colour (BL2; none yet) else the
squadron's start — and the starts' half of V41. BL2 adds the saved half. The reader takes an override map, so BL2's
preview draws the same list."*

**F3 — "worked out from the squadron itself" cannot keep "no two alike".**
Plan §19.13: *"a starting colour is worked out from the squadron itself"*; *"a squadron made later arrives on a colour
none of the others has"*; starts 142 orange, 149 gold, 150 blue.
Code: a squadron row is `{ id, num, kind }`, its id random, no made-order kept. A colour worked from the number
alone cannot promise two differ; one ranked by number shifts 149's and 150's colours the day 145 is made.
Replace with (the builder's technical call, told to the coordinator — it adds files off the bell's list): *"each
squadron keeps a starting slot, written when it is made (the next unused slot; the demo's 142 slot 1 orange #F28C28,
149 slot 2 gold #D4AF37, the third made slot 3 blue #3B82F6 — the drawing's values); slots past the palette step the
hue so none repeats. Files: `state/units-model.ts`, `state/units.ts addUnit`, the unit gate, `data-model.md`."* The
fourth and later starts are a look he has not seen: show the first eight in BL1's look pictures (D1625), no question.

**F4 — two existing tests pin the rule D2624 replaced; the plan's file list omits them.**
`ui/msq-bell-show.test.tsx`: *"149's line shows at once, marked "149"; 142's stays unmarked"* and *"Hunter … 149's
line marked"*. D2624: "every line of a squadron wears its squadron number … his home's lines now wear "142" too".
Replace §21.3's files with: *"… and `ui/msq-bell-show.test.tsx` — the two assertions changed to D2624's rule, each
naming D2624 and D2638 (a rule changed, not a test weakened)."*

**F5 — an off Show button's look was never shown.** Every drawing has all buttons on; the drawing script paints an
off button dim in its colour (.35 edge, .06 fill) but no picture shows it. Plan: *"the Show buttons' colours"*, no
more. A reading either way. **Left out per §21's rule:** an off button keeps today's grey; only an on button wears
the colour. Put in BL1's look (question 4 below); does not hold BL1.

**F6 — every refusal in this section is dead (D2825); the row stays, the lead goes.**
Plan §19.13: *"a colour changed and not saved counts for the guard … the pick or the view switch refused under a lead
of its own, a draft: "Blocked: save or reset your squadron colours, then pick 149.""*; §21.3: *"`ui/guard.ts` and
`ui/guardnote.ts` — a row and a lead for Display, on his word"*; V43 *"the guard's row as he answers"*; §23 "Words
this fold drafted". D2731 Q4: *"Blocked: save your colour change or slide it back, then pick 149."*
Later: D2825 (27 Nov) — *"The guard rail refuses nothing for an open window or work not saved … what is open closes
and anything half-typed is dropped, with no note … Still standing: "Not saved" … stops them until Retry"*.
Replace with: *"A slid colour not saved refuses nothing: a pick, the view switch or another squadron's bell line goes
through; the opened sliders close and the slide is dropped, no note; the colour stays as last saved. A colour Save
that failed is "Not saved" and stops them until Retry (D2594). No lead, no words; `guardnote.ts` untouched. Display
has one row in `ui/guard.ts` with its own `close`, for the scans (§3.4) and `closeOpen` — appended after S1's KR-4 is
in the batch (HEAD has no `closeOpen`; at S1's tip `NO_BLOCK_DOORS` is still empty — the doors still refuse on both). V43: slid, not saved, pick
149 → goes through, 149 still gold, no note."*
Not settled by D2825's words: nothing about refusing. But D2731 Q4 was his own answer on this very case a day
earlier, and neither D2731's row nor the People & accounts line (86, 207) is marked narrowed (D201 — the
coordinator's record fix). Question 2 confirms it. §19.7's "rows 3 and 4 … not a change" stands. §21's J2 (V4c,
V11b "refusals") is the Users section's, dead by D2821 — the coordinator's.

**F7 — Reset: at the press, or on Save? Open.** The words review (26 Nov, §5 item 4) asked it; the draw report's
answer is marked "my reading, which is not ruled". Q3a says only *"149 goes back to the colour it started on,
gold"*. Holds BL2's Reset (question 1).

**F8 — the Display words are his page's and reviewed.** "Display", "Squadron colours" (card line and heading), "How
each squadron looks on your bell. Only you see your colours.", "Colour", "Brightness", "Save", "Reset", "Preview":
all on the round-6 pictures, each "Kept" by the fresh Fable review (`2026-11-26-msq-sections-words-review.md` §3).
`words-s3.mjs`'s "owed a fresh Fable review" is stale. D161 says the old Display idea (fold defaults) is put to him
"when Admin … [is] next touched": name it in BL2's report; D2640 builds no second section.

**F9 — §19.8 is behind his Q7, in content, files, checks and builder.**
Plan: *"To check before the build, and told to him: … whether the published day then carries the number; and how his
iPhone's VoiceOver says the dot"*; *"It must not touch: `engine/publish.ts signPeople`"*; V28 *"a signed box keeps
showing the name it was signed with"*; "Who: Opus, high".
His answer: D2731 Q7 — the published day's signed line reads "Hunter · 142", *"a change to the published record"*;
the page: "Drawn before it is built … the extra careful check". D3071, D3162: no screen-reader work or check.
Code: the closed box prints `PEOPLE[v].cs` (the `.v` span), not the option's text; a version freezes four callsign
strings (`publish.ts signNames`, read at lines 514 and 1497); only `signedLineHTML` draws them (no print does).
Replace with: *"The list's option and the closed box read "Hunter · 142" (`ui/html.ts`). At publish the frozen name
is kept with its number as words — "Hunter · 142" — for a signer whose home that day is not the day's squadron
(`engine/publish.ts signNames`, the behaviour change only; `signPeople` untouched); the Signed line prints it on
View-only Sched, the board and the edit week; versions published before keep "Hunter". Held: the Signed line drawn
for him first, phone at 375 (names only, four names) and desktop, then built. VoiceOver check struck (D3071, D3162).
Builder: Fable (published record — D2255); FULL tier. V28 adds: publish 149's day signed by Hunter → Signed line
"Hunter · 142"; an amendment the same; Hunter moved since → still "· 142"."*
Later rulings on the same boxes: D3131 (phone two by two, "PLANNED", "APPROVED") is not built here and
`sel-jump-239` will change the same builder — message that chat before BL3 (shipping §checks). D3120 changes nothing.

**F10 — V23's "Saber: lit" meets D2198 and the built rule for access requests.**
Plan V23: Osprey (149) sends a report … *"Saber: lit"*. D2628 C5: "its bell rings only that squadron's admins and a
master admin". But D2198: a master admin's other squadrons are "off by default", and `belltap.ts bellRequests`
lights the bell only for squadrons switched on. Saber's 149 starts off. The page's Q5 example ("Kestrel's bell
lights, and so does Saber's") is drawn with all three on. Not settled for off: question 3; until answered that one
case of V23 is left out, V23 run with 149 on.

**F11 — §19.6's hold is answered.** Plan: *"Until he answers: … one look still puts every admin's bell out, and V24
and the per-admin "seen" records are left out."* D2731 Q5: each admin's own look. Replace: *"Answered (D2731 Q5):
V24 and the per-admin "seen" records are built. Numbers grey (Q6)."* Builder Fable for BL4 too (saved records, a
permission); §21.3's "Who: Opus, high" stands for BL0–BL2, BL5.

**F12 — small slips.** §19.5 "after the line's first word" → after the name ("Squadron Day" is two words). Line
numbers stale: `Drawer.tsx` 130, `html.ts` 2820–2831, `publish.ts signPeople` 1887. §19.13 "where the Show buttons
keep an admin's choice was not read": it is `settings/bellsqn:<pid>`, command `bell.squadrons`, gate
`perms.ts bellSqnRowViolation`, in `NOT_STEPS` and `SETTINGS_ROW_PREFIXES` — the colours copy that shape exactly.
One reading left as told, not asked: in the member view on 150 the ☰ menu also drops "Back to the admin view"
(`mayViewAsMember()` false) — the page says only "Switch to the member view". Previews: GitHub, not Vercel (D2906);
the gh-pages link is shared.

## BL1 exactly (built first)

When numbers show: his Show row has more than one squadron switched on (`bellSquadrons(pid)` filtered by
`bellShows`). Otherwise today's bell: no number, no column, no home number (the page: "no numbers at all. It is
today's bell") — so Kestrel, 149's own admin, reads "Hunter / Given Plan of 149" with no "142"; never drawn, built
as the page says, named in the report.

- **The number:** every listed line that is not about his own account wears its own squadron's number
  (`lineUnit(n)`; his home's too, whichever squadron is picked), in today's box (`.bl-sqn` size and type), moved to
  the very start of the title row, after the unread dot, before the bold name; the names start in one column (as
  wide as the widest number shown).
- **Its colour** (e3d): the number and the box's edge the squadron's colour (edge at .6), the fill that colour at
  .16; kept when the line is read. The unread dot stays the app's blue.
- **His own account's lines** (`isAcctNotice`: "Given Plan of 149: full access to 149 · Saber"): the column's place
  empty, words starting where the others' do (e3h).
- **A name's home number:** on a line that carries a subject man (today `sqplan.who`; U7's line later) whose home is
  another squadron than the line's, his home number in the same box straight after his name, in his home's colour:
  "[149] **Hunter** [142] Wed 25 Nov / Given Plan of 149 · Kestrel". `BellList` works it out; the writer adds no
  number. Builder's call to state: the home is read on the line's own day.
- **Show buttons:** home first, then by number (F1); an on button in its squadron's colour by the same recipe, an
  off one today's grey (F5); one sliding row (D2321); the cyan keyboard ring kept.
- **Colours before Display exists:** the starts only (F2, F3) — 142 orange, 149 gold, the third blue; the same for
  everyone on every device.
- **Phone and desktop:** the same drawing (e3d-p, e3d-d); checked beside both.
- **Stays (BL0's pins):** what lights the bell, a line's tap, "Mark all read", "↓ N more", a Show press saved as his
  own and no Undo step, no Show row under two squadrons, every line's words, the dot's blue.

Tests: **V21** Saber, Show 142/149/150 on — each line its own number, the same with 142, 149 or 150 picked; his own
account's line none, words aligned; Hunter 142 and 149, no line of 150. **V22** one switched on — no number, no
column; Saber none until he switches a second on. **V21b** the Show order (F1). **V38** each number and its Show
button one colour; dot blue; a read line keeps it; "Hunter 142" in a 149 line wears 142's; one shown — no colour.
**V41 (starts)** three squadrons three colours, a fourth a fourth, the same on two sessions. J1 is the
coordinator's. The e2e (left edges in one column, both sizes) is BL5's.
Files: `ui/topbits.tsx`, `state/belltap.ts` (`lineSqnMark` only), `state/bellsqn.ts`, `ui/scheduler/02-shell.css`,
a new small colour reader, F3's unit files, `ui/msq-bell-show.test.tsx` (F4), new `src/ui/msq-s3-bell.test.tsx`
and `msq-s3-colours.test.tsx`; records: `ui-contracts.md` §the grey squadron mark, `notifications-register.md`,
`file-map.md`. Where it meets the guard rail: nowhere in drawing; S1's KR-4 reworks `enterForLine` /
`openBellRequest` in the same file — different functions, the second to land merges; no BL1 test may assert a
refusal.

## Questions that are his

1. **(holds BL2's Reset)** Hunter saved 149 green last week. Today he opens 149 on Display and presses Reset.
   A (recommended): 149 is gold again at that press, on his bell at once — one press does what the word says, and
   nothing is left half done. B: the sliders and the preview go to gold, and it is kept only when he presses Save.
2. **(holds BL2's unsaved-colour piece; a confirmation)** On 26 Nov you answered that a colour slid and not saved
   blocks a squadron pick. On 27 Nov you ruled that nothing blocks a pick any more. So: Hunter slides 149 towards
   green, does not press Save, and picks 149 at the top. A (recommended, the later rule): the pick goes through, no
   note, and 149 is still gold. B: Display alone keeps its block.
3. **(holds one case of BL4)** Saber, master admin, has 149 switched off under Show. Osprey, a 149 member, sends a
   bug report. A (recommended): Saber's bell stays dark, as it does for a 149 access request while 149 is off; the
   report is in Help's list whenever he opens it. B: a new report lights a master admin's bell whatever Show says.
4. **(does not hold BL1 — shown in its look)** Hunter switches 149 off under Show. A (recommended, built meanwhile):
   the 149 button turns grey as today, 142 stays orange — on and off read apart at a glance. B: 149 stays gold,
   dimmed.

Owed, not a question: the Signed line's drawing with "Hunter · 142" (F9), before BL3's published-record piece.
