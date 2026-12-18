# Round 8 (E1–E3, "Save and lock") — a fresh Fable's review of the design and the logic

⚠️ DEGRADED: single-context (I am the one reviewer asked for; no second helper was started, and the design skill's
detector ran in its fallback mode). Read-only: nothing in the repo was changed.

## Verdict in four lines

- The drawn design does what his words say for the simple case: type, one button, a question, then fixed, other kinds
  still open. The question card, its safe answer as the lit button and the plain read-only figures follow the app.
- It is **not ready to be answered as it stands**. Choice A of E1 quietly settles four things he has not been asked,
  one of which **contradicts a ruling of his** (who types the new CCL/FCL/PL/EL/CL figures each 1 January).
- Two things the page defers "to the build" (leaving the page with figures not saved; his person window) are part of
  whether A is the right answer at all, and one of them is a way round the lock if it is built late.
- The page itself breaks four of his rules for a question page (no picture of today, choices without their own
  pictures, review codes in the text, two numbering systems on the pictures), and pictures 1, 5 and 6 disagree.

## What was and was not checked

| Thing | Checked? |
|---|---|
| `questions.html`, whole, in source | Yes |
| All 14 `img/r8-*.png` (the 11 the page shows and the 3 it does not: d-s0, d-s3, d-s4 — d-s4 not opened) | 13 of 14 opened and looked at |
| `draw-round8.mjs`, `words-r8.json` | Yes, whole |
| The page opened in a browser, its tap-to-zoom, its copy button | **No** — read in source only |
| The Balances page as built: the bar, the lock switch, who may type (`balanceProblem`), `setTypedBalance`, the tag's CSS | Yes, the parts named |
| The running app | **No** — nothing was run |
| The member's Undo test (`m5a-gate.test.ts`) and how Undo treats a step it cannot take back (`undo/timeline.ts`, D350's list) | Read; **not** traced far enough to say whether Undo can step past such a step — see L9 |
| Rulings: §Balances and leave grades whole; full rows D1203, D1220, D1242, D1247, D1479, D1488, D1489, D1490, D1492, D2746, D3200, D3205, D3206, D3256–D3258, D148, D350; `design.md` whole; how-we-work §Showing him, asking him | Yes |
| The plan §0 and §8 | Yes |
| The design guide: head, §0, §2, §3, §8 whole; §1 only the parts on questions, buttons and saving; §1a, §1b **not** read whole; §9 read for the lessons that bear on this (77, 68, 59, 53, 47, 45, 32, 28, 20, 2), not every line | Partly — said plainly |
| His iPhone's wider letters, the narrowest phone, the phone on its side | **No** |
| The design skill's detector | Ran in fallback mode: one finding, a false alarm (the zoom overlay's empty picture slot) |

---

## Part 1 — LOGIC. Holes a member or an admin would hit (most important first)

### L1. Each 1 January: his own ruling says the member types his new CCL, FCL, PL, EL and CL. A would stop him. (E1, choice A — not on the card)
- **As drawn:** once Ranger saves CCL 5 it is fixed for good; only an admin changes it.
- **Why it is a problem:** his ruling of 28 Oct (D1489): on 1 Jan only LVE rolls over by itself; the other five are
  "typed from the official leave app, by an admin or by the member on his own row while unlocked", because each
  person's yearly amount differs. Under A every tracked figure of those five kinds, for every person, falls to the
  admins each January — about five boxes a person, and the admin does not have the figures (they are in each member's
  own official leave app). The card's example even says "he never needs to type it again", which is true only of LVE.
- **Put to him (a card of its own, E4):** "On 1 Jan, who types the new CCL, FCL, PL, EL and CL figures?" Example: Ranger
  saved CCL 5 in February 2027; on 1 Jan 2028 his official app shows 6. A (recommended): on 1 Jan those five boxes
  open again for the member, once, and are fixed again when he saves — LVE stays fixed, the app rolls it. B: admins
  type them all. Whichever he picks narrows D1489 and must be recorded as doing so.

### L2. Leaving the page with figures typed and not saved — deferred, but it decides whether A works (E1, the grey line under the choices)
- **As drawn:** nothing. The page says it will be "put to you with the build".
- **Why it is a problem:** today every box saves as he leaves it; under A a member on a phone types 24, sees 24 in the
  box, taps the War tab — and it is gone, silently. That is the first thing a real member will do. War bal also stays
  empty and the grid still reads "Not typed" beside his name while his box shows 24, so two places disagree.
- **Fix, and draw it now:** the app's own pattern exists — the input window's "Close it and lose them?" card. Leaving
  the Balances tab, switching to Days taken, opening another page or closing the tab with figures not saved raises
  "Leave without saving LVE 24 and CCL 5?" at the control pressed: "Stay" (lit) / "Leave". A reload cannot be asked;
  say on the card that a reload loses them. This is a picture inside choice A, not a later question.

### L3. His person window — deferred, and a way round the lock (E1, the grey line)
- **As drawn:** only the Balances page. The window "with the build".
- **Why it is a problem:** a member types the same figures in his person window today, and there each box saves as he
  leaves it. If the window keeps that while the page gets the button, he can change a "fixed" figure there. And a
  member is far more likely to be in his own window on a phone than on a 50-row page that scrolls sideways.
- **Fix:** (a) the rule is one rule in one place — the app refuses a member's change to a figure already typed, whoever
  asks (page, window, Undo, Redo), tested the way the lock is tested today; (b) draw the window's own button now, on
  his iPhone, inside choice A. If the window is where most members will do this, the picture he judges A by should be
  the window.

### L4. "A figure Saber typed for him is fixed for him too" is a new decision hidden in A's text (E1, choice A, third sentence)
- **As drawn:** no picture, no example.
- **Why it is a problem:** his words cover a figure the member keyed in himself ("once they key in for that leave they
  can't change it"). That an admin's figure also shuts the member's box is the builder's reading. It may well be what
  he wants, but it has a real effect: if Saber types everyone's LVE at the start, no member ever gets a box for LVE,
  and "Lock for members" then matters only for boxes nobody has typed.
- **Fix:** mark it as a reading on the card with its example ("Saber typed Ranger's CCL as 5 last week. Ranger opens the
  page: CCL shows 5 with no box."), a picture, and one line on what "Lock for members" still does. Also say what the
  older LVE figures do: by D3258 an opening figure from before TALON counts as typed, so those members never get an
  LVE box either.

### L5. A wrong figure after saving: "needs an admin" understates it — the admin does not know the right figure, and cannot hand the box back (E1 A's cost; E3 A's cost)
- **As drawn:** "A wrong figure needs an admin after he saves."
- **Why it is a problem:** the figure lives in the member's own official leave app. The admin must ask him for it and
  type it for him. For CCL to CL the admin could empty the box (D3206) and the member types again — but the card does
  not say an emptied box opens again for the member, and for LVE the box can never be emptied (the plan), so there is
  no way to hand LVE back at all.
- **Put to him (inside E1 or as E5):** "How does an admin let a member type again?" A (recommended): emptying a
  CCL–CL box opens it again for him; for LVE the admin types the right figure himself. B: a small "Let him type again"
  on the admin's row for that person, LVE included. State the answer in A's cost line either way.

### L6. The carried-forward box is saved with LVE without being named (pictures 2, 4, 5)
- **As drawn:** he types LVE 24; carried forward fills with 0; the question reads "Save and lock LVE 24 and CCL 5?";
  after saving, carried forward is fixed at 0.
- **Why it is a problem:** carried forward decides what he loses on 1 Jan (whatever is left of it is gone) and which
  days come off first. A member who never noticed the second box has fixed 0 there, and only an admin can change it.
- **Fix:** the question names it — "LVE 24 (0 carried forward)"; and say on the card that the two LVE boxes are saved
  together. Better still for him to rule: the carried-forward box starts empty and must be typed before LVE can be
  saved, rather than assumed 0.

### L7. The button's rest state disagrees between pictures (pictures 1, 5, 6)
- **As drawn:** picture 1: nothing typed, button greyed on the bar. Pictures 5 and 6: nothing typed, FCL/PL/EL/CL still
  open, and **no button at all**.
- **Why it is a problem:** he cannot tell which he is approving, and the builder will guess.
- **Fix:** one rule, drawn in all three: the button stands greyed whenever the member has any open box and the admin's
  lock is off; it is gone when he has none or the lock is on. Redraw 5 and 6 with the greyed button.

### L8. The admin's own typing — the page now has two ways of saving and the card does not say so (E1)
- **As drawn:** nothing about an admin.
- **Why it is a problem:** schedulers are admins and have rows of their own. Presumably an admin's boxes still save as
  he leaves them and can be changed at will. Then the same page saves two ways depending on who is signed in. That may
  be right (the admin is the fixer), but it is his to know.
- **Fix:** one line in A: "For an admin nothing changes: his boxes save as today and he may change any figure."

### L9. E3: what "Undo is greyed for his save" does to everything he did before it (E3, choice A)
- **As drawn:** "Undo works as today for everything else."
- **Why it may be a problem:** Undo steps back in order. If the save is his latest change and cannot be undone, the
  button is greyed — so a bid he placed two minutes earlier may be out of reach until he makes another change. I did
  not trace whether Undo steps past such a step today; the builder must, and the card must say which.
- **Also on a phone:** picture 6 shows the words on a desktop hover. Members are on phones, where there is no hover.
  Draw how he reads the reason on his iPhone, or A's promise "and says why" is not kept for most members.
- **E3 B's cost is understated too:** "until he signs out" — once the app is in Power Apps there is no sign-in of its
  own (the speed ruling's note), so "until he signs out" may mean something else by then. Say so.

### L10. Two people at once (E1 — not on the card)
- **Case:** Ranger has CCL 5 typed, not saved. Saber types Ranger's CCL as 6. Ranger presses Save and lock.
- **Fix to state:** the save of that figure is refused at its box in the app's "Blocked:" note, naming who ("Blocked:
  Saber typed CCL 6."), the others still saved. And the existing case: the admin switches "Lock for members" on while
  he has figures typed — refused with "Locked by admin", as today.

### L11. Smaller points the build needs an answer to (tell him, do not ask)
- **Enter in a box** saves today. Under A it must only leave the box, never save. A bad figure (17.3) is still refused
  at the box as he leaves it, so the button never lights over a figure that cannot be saved.
- **Six or more figures at once** (after the new kinds, up to eleven boxes): "Save and lock LVE 24, CCL 5, FCL 3, PL 2,
  EL 4 and CL 1?" will not fit a phone card as a sentence. His lesson 20: several things, each on its own line, flush
  left. Draw the long case.
- **A member typing a figure starts tracking that kind for himself** (D3206's reading) and under A only an admin can
  stop it. Fine, but it is now permanent; one line in A.
- **No bell to the admin** when a member saves (a balance change is a history line only, D1492). Probably right; say it.

### What the design gets right against his words
"Key in the balances they know and save" — yes. "Once saved they can't edit" — yes. "Other leaves later" — yes
(picture 6). "Only the admin can" — yes. Q10 (may a member empty a box) does fall away under A.

---

## Part 2 — DESIGN and the QUESTIONS PAGE

### Weight 1 — it misleads

**D1. E1 is four decisions in one card.** Save by a button rather than as he leaves the box; fixed after saving; an
admin's figure fixed for him too (L4); and, unsaid, 1 January (L1). His rule is one decision a question. *Change:* E1
keeps the first two (they are his idea, one thing). L4 becomes a marked reading with a picture inside A. L1 and L5 are
cards of their own.

**D2. No picture of today's fact above the choices; choices without their own pictures (all three cards).** His rule
(D3121): a picture of today above the boxes, each choice a box with its own pictures inside. E1: "Today" is a sentence;
seven pictures of A stand above both boxes; B has none. E2: no today (fair), A has a desktop picture only while B has
both. E3: no picture of today's Undo, B has none. *Change:* E1 — one picture of today (Ranger's row with boxes, no
button), then A's pictures inside A's box, today's picture again inside B. E2 — add the phone picture to A (it exists:
`r8-p-s1.png`). E3 — a picture of today's Undo lit after a typed figure, inside B.

**D3. Two numbering systems on E1's pictures.** The captions run "1." to "7."; the yellow marks inside run (1) to (5),
with (1), (2) and (3) repeated. "2. … (2), the button lit (1)". He has already said he cannot follow pictures by
number. *Change:* drop the caption numbers (the caption sits under its picture) or letter the marks.

**D4. Pictures 3 and 6: the yellow mark and the tag sit over the wrong things.** In picture 3 the dashed mark runs from
Ranger's name across OIL to CCL (it also wrapped the LVE line that had scrolled under the name column), so it reads as
marking his whole row. In picture 6 the same, and the "Saved. Only an admin can change it." tag hangs to the left over
the pinned name column and covers Saber's name below — "nothing sits over what it is about", and it departs from the
built rule that this tag hangs from its own box's left edge (D1670; the script forces it to the right). *Change:* mark
only the CCL box and its line; hang the tag from the box's left edge as built, and check it on the last column at
phone width.

**D5. "Not saved yet" is a near twin of the failed-save words.** His rulings keep "Not saved" for the amber band of a
save that failed ("never 'Not saved', the band's alone", D1667), and "Not sent yet" is that band's amber too. A member
who has met the band will read "Not saved yet" as something having gone wrong. *Change:* either name the clash to him
and let him keep it, or change the line. Two candidates for the words pass: mark the box itself (the picked cyan edge)
with no words, the lit button doing the telling; or "Press Save and lock". My pick: the edge, no words — fewer words,
and it cannot be misread.

### Weight 2 — inconsistent or cluttered

**D6. Review codes and record words in what he reads (D2164).** "with a fresh Fable's words", "Fable recommends the
same words there", "Q10 falls away", "Q10 comes back", "(Q3) … (Q11)", "L1 A … L12 B". *Change:* say the thing: "A
member never empties a box, so that earlier question is no longer needed." Drop "Fable". The "Answered before" list
should leave the page (D1363: a questions page shows only what is open).

**D7. E2 and E3 each "only matter if E1 is A".** His rule: no question that depends on another's answer. *Change:* my
call would be to keep E2 on the page (it is his own question, about words already in every picture) but move E3 to
the round after E1 is answered, together with L1 and L5. If the host keeps all three, say at the top: "If E1 is B,
ignore E2 and E3."

**D8. E2 A's cost reads "None found". There is one.** "Lock" now means two things on the same page: the member's
"Save and lock" and the admin's "Lock for members" / "Locked by admin" with its padlock. The card raises exactly this
against B and not against A. *Change:* A's cost: "'Lock' is also the admin's word on this page; the saved figures show
no padlock, so the two are told apart." Still recommend A. Also note that B's phone form, "Lock balances", is the
host's shortening, not his words — and is the very name his first lock switch had (D1220).

**D9. "Not saved yet" is drawn outside its row.** On a desktop it sits on the line between Ranger's row and Saber's;
on a phone it starts left of its box, wider than the box, at about 10px. *Change:* if the words stay, they fit inside
the row under the box at the box's width, or the row's height is shown to him as changing (a working row never grows
without his word).

**D10. The button is on the page's bar, though it acts on one row.** The guide's §3 says one item's controls belong on
its row. On this page I would still keep it on the bar — a member has no other button there, it stays in view while
the row scrolls sideways, and it is where "Locked by admin" already stands for him — but that is a departure and
should be named in one line on the card, not left for him to find. Check too: on a phone, when the search line is
open, the button must stay.

**D11. The saved tag borrows the "Blocked:" note's look without its word or sign.** A new kind of note. Either it is a
refusal ("Blocked: saved. Only an admin can change it.") or it is named to him as a new quiet note. I would keep it
as drawn and name it.

### Weight 3 — polish

- **The greyed Undo's words:** "A saved balance isn't undone here. Ask an admin to change it." — "here" has nothing to
  point at. "A saved balance can't be undone. Ask an admin to change it."
- **The question's words** are good: it names the figures and what it costs. "Keep typing" as the lit, safe answer
  matches the app's other question cards (Cancel lit beside Delete). Keep.
- **E1's "When":** good — who, when, how often. Add one sentence for the wrong-figure case so he judges A with it.
- **The reply line and "Look at now"** are right and plain.
- **Not checked, must be before he sees it built:** the button's words inside its edge with his iPhone's wider letters
  at the narrowest phone (lesson 59), and the phone on its side.

### Delete candidates
None found on the drawn screens beyond D5's line. The question's second line ("After this, only an admin can change
them.") is a cost of a press and stays.

### Considered and left
- The safe answer lit in the question card — matches the app.
- Saved figures drawn as plain figures with no padlock — right; the padlock is the admin's lock.
- Recommending A on E1, A on E2, A on E3 — each follows from his words, once L1–L6 are answered. If Undo were allowed
  (E3 B), the guide would say drop the "sure?" card, since Undo beats a question; that is one more reason for A.

---

## The design skill's scores (Nielsen's ten, the drawn design, 0–4)

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 2 | War bal and the grid disagree with the box until saved; "Not saved yet" reads as a failure (D5) |
| 2 | Match with the real world | 3 | "Save and lock" is plain; "lock" has two meanings (D8) |
| 3 | User control and freedom | 1 | No way back after saving, none for the admin to hand LVE back (L5); leaving the page loses work silently (L2) |
| 4 | Consistency and standards | 2 | Two ways of saving on one page (L8); window not drawn (L3); tag off its built place (D4) |
| 5 | Error prevention | 3 | The question names the figures; carried forward unnamed (L6) |
| 6 | Recognition, not recall | 3 | Figures shown in the question; fine |
| 7 | Flexibility and efficiency | 2 | Every January falls to the admins (L1) |
| 8 | Minimalist design | 3 | One button, one line; a permanently greyed button most of the year (L7) |
| 9 | Error recovery | 1 | "Ask an admin" who does not have the figure (L5); no reason readable on a phone (L9) |
| 10 | Help | 3 | Needs none once L2 is drawn |
| | **Total** | **23/40** | Workable idea; recovery and the yearly case are the gaps |

Questions skipped: this is a read for the host, who decides what goes to the owner.

## What I would change before he answers, in order
1. Add the 1 January card (L1) and the "how does an admin let him type again" card (L5).
2. Draw leaving-the-page (L2) and the person window (L3) inside E1's choice A.
3. Mark the admin's-figure sentence as a reading with its picture (L4); name carried forward in the question (L6).
4. Make pictures 1, 5 and 6 agree (L7); fix the marks and the tag in 3 and 6 (D4); one numbering (D3).
5. A picture of today on each card, each choice with its own pictures (D2).
6. Take the codes and "Fable" out of the text (D6); correct E2 A's cost (D8); decide "Not saved yet" (D5).
7. Move E3 to the next round with the two new cards, or say plainly when to ignore it (D7), and settle L9 first.
