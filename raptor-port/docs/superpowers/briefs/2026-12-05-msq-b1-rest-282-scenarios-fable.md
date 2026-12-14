# Walk scenarios — chat A282's two jobs (Job A: the sign-in line, `?savefail`; Job B: the bell's BL0/BL1)

Designer: a fresh, blind Claude Fable (claude-fable-5-2), 5 Dec 26. Read only the exported copy `D:/rr/a282-fscen`
(one commit, "copy"). Nothing run, no file of the copy changed. I saw no builder's report, no reader's report and no
other designer's list.

**What I read:** `SCENARIO-BRIEF.md`; `READ-BRIEF.md` ("What was built", readings (a)–(i)); `READ-DIFF.patch` (every
source hunk, the tests' names, the contract hunks); `scripts/handpass/n191/page/body-s3.html` (the page's words); the
step-0 read, whole; the full rows D2624, D2638, D2952, D2319, D2202, D2251, D2730, D2652, D2731, D2198, D2321, D1666,
D2205; in `src`: `ui/topbits.tsx`, `ui/topstate.ts bellTap`, `state/notices.ts` (`noticeLive`, `lineUnit`,
`noticeAboutHim`, `noticeAge`), `state/belltap.ts`, `state/bellsqn.ts`, `state/sqncolour.ts`, `state/units*.ts`,
`state/acctlines.ts`, `storage/boot.ts`, `ui/UsersPanel.tsx` (the request form's notes), `state/accounts.ts` (seed
sign-ins), `ui/Login.tsx`, `ui/AccessScreen.tsx`, `ui/SaveStatus.tsx`, `ui/SquadronsPanel.tsx`; `docs/walk-scripts.md`
head and §7.

**Not covered / could not do:**
- **The approved drawings are not in the copy** (`docs/mock/2026-11-25-msq-pick-guard-q3/drawn/` does not exist there —
  a lean copy). I worked from the page's words, the step-0 read's "BL1 exactly" and the contract's description of
  e3d / e3h / e3d2. The walker must fetch them (`lean-copy.mjs get`) for scenario 36.
- **Reading (a), a sign-in re-linked to another man, has no door on screen.** Admin → Users only renames a sign-in or
  saves its role and access; nothing there moves a sign-in to another person. It cannot be walked; scenario 39 walks its
  nearest on-screen relative (the rename that "answers this request") and says so.
- The exact words of the Inputs, Leave War and Post out controls used only to MAKE lines of other kinds (scenario 30) I
  checked by search, not by reading each screen; `walk-scripts.md` says a brief's controls come from a passing host
  run — the host proves those few before the walkers start.

---

## 0. The world, and how it is made through the app's own controls

**At first boot (a browser that never opened the app; a built site keeps it in the browser's own storage — never
`?fresh=1`, which keeps nothing):** squadrons **142** and **149**, one place "Home base". Sign-ins (Username /
Password): `ad` / `a` Saber — admin of 142 and the ONLY master admin; `ad2` / `a2` Hunter — admin of 142, **no Plan of
149 yet**; `ad9` / `a9` Kestrel — admin of 149; `us` / `us` Ranger — member, 142; `us9` / `us9` Osprey — member, 149;
`outlaw`, `hex` — members, 142 (any password). **Merlin (149) is on the roster with no sign-in**, as are Harrier,
Condor, Falcon, Heron, Raven, Shrike, Gannet (149). **Mako and 150 do not exist.** A sign-in made on screen takes any
non-empty password; a name on no list goes to "Request access".

**W1 — two squadrons on one bell (Hunter).** Sign in `ad9` (Kestrel). Admin → Users (149). In "Find a callsign or
sign-in" type Hunter, open his row, in the group "Access to 149" press **Plan**, **Save**. (If Kestrel cannot reach
Hunter's row from 149's page, do it as Saber: pick 142, Hunter's row, "Access to 149" → Plan, Save — and note that the
line of scenario 23 then goes to Kestrel alone.)
**W2 — three squadrons.** Sign in `ad` (Saber). Admin → Squadrons → **+ New squadron**: "Squadron number" 150, "Place"
Home base, "First admin" **Kestrel · 149**, **Save**. Pick 150 at the top bar ("142 ▾" → "Schedules") → Admin → Users
→ **+ Add a person**: "Callsign/Name" Mako, "Initials" MK, Pilot, CAT B, "Sign-in (defence mail)" `mako`, "Role"
**Admin**, **Add person and sign-in**. Still on 150: Kestrel's row, "Access to 150" → **None**, Save. Pick 142:
Hunter's row, "Access to 150" → **View**, Save. This is the page's cast: *"Saber master admin, home 142 · Hunter 142's
admin, Plan of 149, View of 150 · Kestrel 149's admin · Mako 150's admin · Ranger a 142 member"*.
**W3 — a master admin's Show buttons.** Saber's bell starts with **142 on, 149 and 150 off** (D2198: *"every other
squadron's are off by default"*); Hunter's 149 starts **on** (D2202).

**Traps the walker must know (each from the code, not a guess):**
1. **A press on the bell does not always open the list.** A waiting access request of a squadron switched on takes the
   press first (it goes to Admin → Users with "1 waiting for access to 149"); then a new bug report (to Help); then an
   unanswered OIL question of his own. Clear those before any bell scenario, or the list never opens.
2. **The bell's button has a dot, no number.** The brief's "count" is "↓ N more" and the unread dots; RECORD if any
   number is ever drawn on the button.
3. **Undo is the signed-in person's own, and the list clears when he signs out** (D148). A scenario that needs the man
   to read his line BEFORE the admin's Undo cannot be done by sign-out / sign-in in one tab (scenario 7).
4. **A second tab does not redraw by itself** (nothing listens for another tab's save): reload it before reading it.
5. Two different browser profiles are two separate demo worlds; "the same on every screen" between two people is
   walked in **two windows of one profile** (scenario 28).
6. Colours are read from the screen as computed values (the number's `color`, the button's `color`), never by eye
   alone; then also by eye beside the drawing.

Sizes: **desktop 1536 wide; phone 402 wide with an iPhone's letters** (WebKit, Apple's font — the app loads no fonts).

---

## MUST scenarios

### Job A — the sign-in line

**1 · MUST · Admin → Users, "Give sign-in" as an admin; then that man's bell (desktop AND phone).**
Who: Kestrel (`ad9`), first-boot world.
Presses: Admin → Users → tap Merlin's row (sub-line "no sign-in") → "Sign-in (defence mail)" `merlin@mail` → "Role" →
**Admin** → **Give sign-in**. ☰ → Sign out. Sign in `merlin@mail` / any password. Press the bell. Tap the line.
EXPECTED:
- the passing note "Merlin can sign in now" — as today (the control is scenario 3's same press with Member).
- Merlin's bell is lit before he presses it, and its list holds ONE line about it, unread (D2251: *"A person is told,
  on his own bell, whenever his account's status changes — made an admin …"*; D2952: *"A man already on the roster
  given a new sign-in as an admin is told on his bell"*).
- **the line's words — RECORD exactly what it shows.** D2952 quotes *"Made an admin · <who>"*; the build writes the
  Role change's own line with the squadron in it (reading (c)). **The reading's case — shown to him:** picture of this
  line beside scenario 2's line.
- no number, no column, no Show row (Merlin's bell shows one squadron — D2624 *"with one squadron shown, no numbers,
  as today"*).
- the tap marks it read and opens nothing: prove on screen that no page changed and no window opened before pressing
  anything else (an own-account line's tap only marks it read — as today, the control is a tap on scenario 2's line).
- nobody else is told: Kestrel's own bell, Osprey's (`us9`) and Saber's (with 149 switched on) hold no new line about
  it. RECORD any that appears (unsourced either way for Saber: a Plan line is owed only for Plan, D2626).
- out of sight after the press: Merlin's row on 149's Users now reads as an admin; the top bar's ↶ Undo reads "Undo —
  giving a sign-in".
Phone: the same run at 402 — the panel is as wide as the screen; the whole second line is readable, nothing cut.

**2 · MUST · the control: the Role box makes a man an admin (what "as a Role change tells him" means).**
Who: Kestrel. Presses: Osprey's row → "Role" → **Admin** → **Save**. Sign out; sign in `us9` / `us9`; bell.
EXPECTED: one line, the words of D2319 for his own account (*"Made an admin of 142" … each "· Saber"* — here 149 and
Kestrel) — "as today". **Scenario 1's line and this one must agree letter for letter** but for the man's name and the
age (D2952: *"as a Role change tells him"*) — two places of the app that must agree.

**3 · MUST · the member twin: "Give sign-in" as a member tells nothing.**
Who: Kestrel. Presses: Harrier's row → `harrier@mail` → "Role" **Member** → **Give sign-in**. Sign in as him; bell.
Then Kestrel: Harrier's row → "Role" **Admin** → **Save**; Harrier's bell again.
EXPECTED: first, the bell is dark and its list reads "Nothing new" (D2952 says *"as an admin"*; D2251's list has no
"given a sign-in"). After the Role change: exactly ONE line, the Role change's — never two, never one dated at the
giving.

**4 · MUST · "Waiting for access" approved, linked to a man of the roster, as an admin; then his bell (desktop AND
phone).**
Who: a stranger, then Kestrel, then the man.
Presses: on the sign-in card Username `falcon@mail`, Password `x`, **Sign in** → the card "Request access": "Squadron"
149, "Displayed callsign/name" Falcon, "Initials", "Pilot, WSO or personnel", "CAT" → **Request access** → the pass
reads "Waiting for an admin" → Sign out. Sign in `ad9`: the bell is lit; press it. Under "Waiting for access" →
**Give access** → "Person": **On the roster** → "Callsign/Name" Falcon → "Role" **Admin** → **Give access**. Sign out;
sign in `falcon@mail`; bell.
EXPECTED:
- Kestrel's press on the bell goes to Admin → Users with the note "1 waiting for access to 149" — as today (control:
  the same request approved as Member, below).
- the form's note "He typed Falcon — Falcon is on the roster. Pick them if this is them." — as today.
- the note "falcon@mail can sign in now"; Falcon lands in the app, not on the pass.
- Falcon's bell: ONE unread line, the same words as scenario 1's, signed by the approver (D2952: *"Built with the
  writers (Add a sign-in, Approve a request)"*). Words: **RECORD exactly** (reading (c), as scenario 1).
- the member twin of this door: a second stranger approved **On the roster** as **Member** → his bell dark, "Nothing
  new".
- a typed callsign that is NOT the roster's spelling ("Falc"), the man picked by hand: the same one line.
Phone: both men's bells at 402.

**5 · MUST · Undo and Redo of "Give sign-in", the line never read.**
Who: Kestrel. Presses: give Heron an admin sign-in (as scenario 1). ↶ Undo. Try to sign in as `heron@mail` in a second
window of the same profile (reload it first). Back in Kestrel's window ↷ Redo. Sign out; sign in as Heron; bell.
EXPECTED: the Undo bubble reads "Undid: giving a sign-in"; Heron's row is back to "no sign-in"; `heron@mail` now meets
the "Request access" card (he has no sign-in — two places that must agree). After Redo: his row has the sign-in again
and his bell holds **exactly one** line, unread (the contract, data-model §11 Notice: *"an Undo takes the step's line
away by its verified replay"*; D2952: told once). Never two lines, never none.

**6 · MUST · Undo of the sign-in AFTER he has read his line (reading (d)).**
Who: Kestrel in window 1; the man in window 2 of the same profile (the Undo list dies at sign-out, trap 3).
Presses: window 1 — Kestrel gives Raven an admin sign-in. Window 2 — reload, sign in `raven@mail`, press the bell, tap
the line (read), sign out. Window 1 — ↶ Undo. Then ↷ Redo. Window 2 — reload, sign in as Raven, bell.
EXPECTED: **RECORD exactly what Raven's bell shows after the Redo** — the line there or not, read or unread, any
second line. **The reading's case — shown to him**, with the case on the other side: the Role-change control — Osprey
made an admin by the Role box, reads it, Kestrel presses ↶ Undo → Osprey's bell says the opposite ("Made a member ·
Kestrel", D2319; contract: *"writes the opposite line inside the restore where he had read it"*). Between the Undo and
the Redo Raven cannot sign in at all, so nothing can tell him — say that on the picture.
If the two-window shape gives a refusal of its own ("a saved record changed…"), RECORD the words and stop; it is then
a unit proof, not a walk.

**7 · MUST · Undo and Redo of "Give access" (the request door).**
Who: Kestrel, straight after scenario 4's approval (a fresh stranger, `shrike@mail` → Shrike, Admin).
Presses: ↶ Undo (its tooltip "Undo — giving access"). Look at "Waiting for access", the bell, Shrike's row. ↷ Redo.
Sign in as `shrike@mail`.
EXPECTED: after Undo the request waits again under "Waiting for access" and Shrike's row has no sign-in (the contract's
test: *"the request waits again"*); RECORD whether Kestrel's bell lights again for it. After Redo: sign-in back, the
request gone, and Shrike's bell holds exactly one line. Between: `shrike@mail` signing in — RECORD which card he meets
(the pass "Waiting for an admin" is what a waiting request owes).

**8 · MUST · a brand-new man added as an admin in one step (reading (b)).**
Who: Kestrel.
Presses: **+ Add a person** → "Callsign/Name" Viper, "Initials" VP, Pilot, CAT B, "Sign-in (defence mail)"
`viper@mail`, "Role" **Admin** → **Add person and sign-in**. Sign in as him; bell. Then the other door: a stranger
`talon@mail` asks for 149 → Kestrel **Give access** → **New person** → "Role" **Admin** → **Add person and give
access**; sign in as him; bell.
EXPECTED: notes "Viper added — viper@mail can sign in now" / "… added — talon@mail can sign in now" — as today.
**Each man's bell: RECORD exactly what it shows.** D2952 says *"already on the roster"*; D2251 says *"whenever his
account's status changes"*. **The reading's case — shown to him**, the other side being scenario 1 (a man of the
roster: told). Also: ↶ Undo is greyed for these, its tooltip "Adding, archiving or restoring a person, and a posting,
aren’t undone here — use Restore, Delete or the posting sheet’s own Undo. A delete is final." — as today.

**9 · MUST · who may give the admin sign-in, and whose name the line carries.**
Who: Hunter (W1), then Saber.
Presses: Hunter picks 149 → Admin → Users → Condor's row (no sign-in) → "Role". Then Saber, 149 picked → Condor's row →
`condor@mail`, **Admin**, **Give sign-in** → sign in as Condor.
EXPECTED: for Hunter "Admin" is greyed with "Only 149's own admins or a master admin can make an admin of 149."
(D2730 Q8: *"only a squadron's own admins or a master admin make a man its admin, no Plan holder"*); if he gives it as
Member, Condor's bell is dark. For Saber: Condor's line names **149** (Condor's own squadron, not Saber's 142) and
**Saber** — RECORD the words (reading (c)).

**10 · MUST · the new admin on a bell that shows two squadrons: his line wears no number.**
Who: after scenario 1, Saber picks 149 → Merlin's row → "Access to 142" → **Plan** → **Save**. Sign in as Merlin; bell.
EXPECTED: a Show row "Show 149 142" (home first, D2730 Q1); both on. His two own-account lines ("Made an admin…",
"Given Plan of 142: full access to 142 · Saber") wear **no number**, the column's place kept empty, their names
starting where a numbered line's name starts (D2624: *"His own account's lines … still wear none"*; D2319; the page:
*"Lines about his own account keep the number's place empty"*). If the list holds ONLY own-account lines: RECORD
whether a column is kept at all (the contract says none is drawn then — unsourced in his words).

### Job A — the `?savefail` address

**11 · MUST · a browser that has NEVER opened the app, with the switch (desktop AND phone 402).**
Who: nobody yet. A fresh profile. Address: the app's address with `?savefail`.
Presses: wait for the sign-in card; touch nothing for 10 seconds; Username `ad`, Password `a`, **Sign in**; once in,
touch nothing for 30 seconds; visit each top-bar page without changing anything.
EXPECTED: the card shows no "Not saved" band before anyone has done anything; the sign-in completes — never left at
"Signing in…", no line under the button (D1666: *"… so the "Not saved" band, its Retry and the pass's "Not sent yet"
can be seen on his own iPhone"* — he cannot see them if he cannot get in). **Once in, with no change made: RECORD
whether the band ever appears by itself** (signing in, a page opened, or the app's own later housekeeping saving
something) — reading (e), *"every save is refused"* against "a person's saves, never the app's own": **the reading's
case — shown to him**, the other side being scenario 12 (a person's change: refused).

**12 · MUST · the "Not saved" band and Retry after a change.**
Who: Saber, continuing 11.
Presses: one real change (Admin → Users → Osprey's row → "Role" Admin → Save). Read the top bar. Press **Retry**. Go to
three other pages. Reload the tab (the address still has `?savefail`). Sign in again.
EXPECTED: the top bar reads **"Not saved"** — "keep this page open" with **Retry** (D1666; the failed-save contract);
Retry leaves it there (D1666's recorded reading: *"Retry tries again and is refused again while the switch is on"*);
the band stands on every page. After the reload the change is gone (Osprey a member), the app opens as usual and the
sign-in works at once (D1666: *"reading what is saved still works"*).

**13 · MUST · a browser that HAS opened the app, then the switch.**
Who: Saber. Presses: open the plain address, sign in, make and keep one change, sign out, close. Open `?savefail`.
Sign in. Make a change. Retry.
EXPECTED: the kept change is there; sign-in at once; band and Retry as scenario 12. Nothing differs from 11–12 but
the world it opens on.

**14 · MUST · the access pass's "Not sent yet".**
Who: a stranger on `?savefail` (a fresh profile, then again on an opened-before one).
Presses: Username `nobody@mail`, Password `x`, **Sign in** → "Request access" card → fill it → **Request access**.
Press **Retry**. Then open the plain address in another window, sign in `ad9`, Admin → Users.
EXPECTED: the pass's mark and its first step both read **"Not sent yet"** (not "Waiting for an admin" / "Request
sent"), with the band and Retry on that screen; Retry changes nothing (D1666). In the plain window: "Nobody is waiting
for access." and Kestrel's bell dark (D1666: *"nobody else is touched"*).

**15 · MUST · signing out and in again under the switch — as it stands.**
Who: Saber on `?savefail`.
Presses: (a) sign in, change NOTHING, ☰ Sign out, sign in again. (b) sign in, make one change (band shows), Sign out,
**Sign in**. Then reload the link and sign in.
EXPECTED: (a) the second sign-in goes straight through. (b) **RECORD exactly**: the button "Signing in…" greyed and
the line under it — the code's words are "The last change has not saved yet — check the connection. Sign in waits
until it saves." (D2205 M2: *"a sign-in on a tab whose last person's save is still waiting is held until that save
lands"*) — and whether the band and Retry stand on the card. Under the switch that save never lands, so this card is
a dead end until the link is opened again: **the reading's case — shown to him** (the build pins it "as it stands";
the question is his). The reload must get him back in.

**16 · MUST · the same address WITHOUT the switch — nothing may differ from today.**
Who: every person of 11–15, on the plain address, on a fresh profile and on an opened-before one; the SAME presses.
Run beside it the build from before this change (the control), same presses.
EXPECTED: no band at any moment; every change kept after a reload; sign-out and sign-in immediate; the pass reads
"Waiting for an admin" / "Request sent"; and screen for screen the same as the control build (READ-BRIEF: *"Without
the switch nothing may change"*; D1666: *"without it the app saves as always"*). Also the address's near-misses:
`?savefailx` and `?nosavefail` must SAVE as plain; `?savefail=1` and `?x=1&savefail` must refuse — RECORD each.

### Job B — the bell

**17 · MUST · an admin of ONE squadron (Kestrel): the bell as it was.**
Who: Kestrel, after W1 done by Saber (so the Plan line is addressed to Kestrel).
Presses: bell. Tap the line.
EXPECTED: a line "Hunter <day> / Given Plan of 149 · Saber", **no Show row, no number, no column, and no "142" after
Hunter** — **RECORD exactly; reading (h), the reading's case — shown to him** (the page's "Not drawn": *"The bell with
one squadron shown: no numbers at all. It is today's bell"*; against it D2638's *"Hunter's home number after his name
wears 142's colour too"*, drawn only for a bell showing more than one). Other side: scenario 23. The tap opens 149's
Admin → Users at Hunter's row (D2730 Q4) — prove the row is the one in sight before pressing anything in it.

**18 · MUST · a member (Ranger, Osprey): the bell as it was, and its one kept mark.**
Who: Ranger (`us`), Osprey (`us9`), W2 world.
Set-up: Hunter adds a 142 input naming Ranger (Inputs → "New input"); Kestrel adds a 149 input naming Ranger (if the
149 form offers a 142 man — if it does not, RECORD that the case cannot be made on screen).
EXPECTED: no Show row, no column, no colour anywhere. The 142 line wears no number. The 149 line wears the **grey**
"149" **after its name** — as today (D2202: *"each line shows which squadron it is from"*; the contract keeps it
"never coloured"). **RECORD exactly — a reading held by the builder, shown to him.** The unread dot blue.

**19 · MUST · Hunter, two squadrons switched on: numbers, colours, the column.**
Who: Hunter (W1), with at least: one 142 line (Saber adds an input naming him), one 149 line that is not about him
(scenario 30's recipes), and his own account's line from W1.
Presses: bell. Read every line and the foot.
EXPECTED:
- foot: "Show" then **142**, **149** in that order, both switched on (D2202; D2730 Q1).
- every line that is not about his own account starts, after the unread dot and before the bold name, with its own
  squadron's number in a box (D2624: *"every line of a squadron wears its squadron number — "142" or "149""* — his
  home's too).
- 142's number and 142's Show button are one colour; 149's number and button one colour; the two colours differ
  (D2638: *"wears its squadron's colour, the same colour as that squadron's Show button"*); as the drawing: 142 orange,
  149 gold (D2638's sample; the contract's values `#F28C28`, `#D4AF37`).
- the unread dot is the app's blue on every line (D2638).
- his own account's line: no number, place kept, words aligned (as scenario 10).

**20 · MUST · Saber, the master admin: one → two → three switched on, and back.**
Who: Saber (W2), with lines of 142, 149 and 150 waiting (scenario 30's recipes; W2 itself leaves him several).
Presses, a picture after each: bell (start: 142 on) → press **149** → press **150** → press **149** off → press
**150** off → press **142** off → press **142** on.
EXPECTED:
- start: no number on any line, no column, no colour; 142's button the app's own switched-on look, 149 and 150 grey
  (D2624 *"with one squadron shown, no numbers, as today"*; D2198).
- 149 on: 149's kept lines appear at once and **every** line now wears its number — 142's too (D2624); buttons and
  numbers coloured as scenario 19.
- 150 on: three numbers, three colours, no two alike (D2652 N2: *"each squadron starting on a colour of its own"*).
- 149 off (two still on): 149's lines leave; the rest keep their numbers; 149's button goes **grey** — reading (g),
  **RECORD, shown to him** (step-0 question 4: A grey as today, B gold dimmed).
- 150 off (one on): no numbers, no column — and **RECORD whether 142's button keeps its orange.** The step-0 read's
  question 4 says *"142 stays orange"*; the contract as built says *"One squadron switched on: no colour anywhere"*.
  **The reading's case — shown to him**, both pictures.
- all off: RECORD the list (lines about himself must stay — as today), the foot, and whether the bell is lit.
- nothing here is an Undo step: ↶ Undo's tooltip is unchanged by the presses (BL0's pin, D2731 Q3d's "as pressing a
  Show button is not an Undo step today").

**21 · MUST · a squadron picked at the top bar changes nothing on the bell.**
Who: Saber, 142, 149, 150 switched on; then Hunter.
Presses: bell, picture; close; "142 ▾" → "Schedules" → 149; bell, picture; → 150; bell, picture; → 142.
EXPECTED: the three pictures are the same list — the same lines, order, numbers, colours, dots, Show row order and
"↓ N more" (D2624: *"whichever squadron is picked, so nothing changes meaning at a pick"*). The Show row does NOT
re-order to the picked squadron (home first is his home, D2730 Q1).

**22 · MUST · read against unread.**
Who: Hunter or Saber with numbers showing.
Presses: tap one numbered line (then come back and reopen the bell); **Mark all read**.
EXPECTED: a read line keeps its number AND its colour (the page: *"Once read: each number keeps its colour, so a read
line still says whose it is"*); only the dot and the unread look go; no dot ever takes a squadron's colour (D2638).
After "Mark all read" the bell's button goes dark and "Mark all read" leaves the foot while the Show row stays.

**23 · MUST · a named man's home number.**
Who: Saber with 142 and 149 on; set-up W1 done **by Kestrel** (so the Plan line reaches Saber).
Presses: bell.
EXPECTED: the line reads, in order: [149] **Hunter** [142] <day> / "Given Plan of 149 · Kestrel" — the first box in
149's colour, the box after the name in 142's (D2638: *"Hunter's home number after his name wears 142's colour
too"*; D2652 N1; the contract's example). The words under it carry no number of their own. Then Kestrel ends it
(Hunter's row, "Access to 149" → None, Save): the "Plan of 149 ended · Kestrel" line reads the same way.
Also RECORD (unsourced): Kestrel gives **Mako** Plan of 149 → on **Hunter's** bell the line "[149] Mako [150]" — a
home number of a squadron Hunter has no Show button for: which colour does "150" wear?

**24 · MUST · the Show row's order where home is not the lowest number.**
Who: Kestrel, after Saber gives him "Access to 142" → Plan (149 picked, Kestrel's row, Save). Then Mako given Plan of
142 and of 149.
EXPECTED: Kestrel's foot reads "Show **149 142**"; Mako's "Show **150 142 149**" (D2730 Q1: *"home squadron first in
every list of squadrons, one order everywhere"*; then by number). 149 is still gold and 142 still orange on Kestrel's
bell — a colour belongs to the squadron, not to the button's place (D2731 Q3: *"one starting colour on every
screen"*). Two places that must agree: the "Schedules" menu's order for the same man.

**25 · MUST · a new squadron's starting colour; the others' stay.**
Who: Saber. Before: picture of his bell with 142, 149 on (first-boot world + W1).
Presses: W2's "+ New squadron" 150 → bell, switch 150 on. Then **+ New squadron** "Squadron number" **145**, First
admin "Hunter · 142", Save → bell, switch 145 on. Sign in as Kestrel (150's first admin); bell.
EXPECTED: 150 arrives blue (D2638's sample *"142 orange, 149 gold, 150 blue"*); 142 and 149 exactly as before. 145
arrives on a fourth colour none of the others has, and **149's and 150's colours do not move** though 145 sorts
before them (D2652 N2 as the plan words it: *"a squadron made later arrives on a colour none of the others has"*).
Saber's Show row reads 142, 145, 149, 150. **The fourth colour itself he has not seen: a picture for him, no
expected value.** Kestrel's bell: "Given Plan of 150: full access to 150 · Saber" and **no** "Made an admin" line
(D2952: *""+ New squadron"'s first admin keeps its own lines"*).

**26 · MUST · Undo and Redo of making a squadron.**
Who: Saber, in the first-boot world + W1, straight after "+ New squadron" 150 with First admin "Hunter · 142" (so
150 is his newest step), 150 switched on under Show. No 150 line reaches Saber by that step alone (the first admin's
line is his own); to have one, run the Undo part a second time later in W2, where Mako has given Kestrel Plan of 150
— there the Undo is no longer Saber's newest step, so RECORD what ↶ Undo then offers instead.
Presses: ↶ Undo (tooltip "Undo — adding a squadron") → bell → ↷ Redo → bell. Then: ↶ Undo again, **+ New squadron**
151 → bell.
EXPECTED: after Undo 150 is gone from the Show row and the "Schedules" menu; 142 and 149 keep their colours; **RECORD
what becomes of a line that was 150's** (the code draws no number for a squadron no longer there — unsourced); if only
one squadron is left on, numbers go. After Redo 150 is back **blue** — the colour it had, not a new one — and the
others unmoved. After Undo + making 151: RECORD 151's colour (the lowest free start is blue); no two squadrons on
screen share a colour at any step (D2652 N2 *"no two alike"*).

**27 · MUST · a line about him from a squadron switched OFF, or one he has no button for.**
Who: Hunter (Plan of 149; View of 150, so no 150 button).
Set-up: Kestrel adds a 149 input naming Hunter; Mako adds a 150 input naming Hunter (if the forms offer him).
Presses: bell with 142+149 on; press 149 off; bell.
EXPECTED: both lines stay listed whatever is switched off — as today (the Show switch is *"never of a line about
him"*, BL0's pin). **With one squadron on: RECORD what the 149 line and the 150 line wear.** D2202 (amended, not
replaced, by D2624): *"each line shows which squadron it is from"*; before this build each wore a grey number after
its name; the build draws a man WITH a Show row no number at all when one is on (reading (h)). **The reading's case —
shown to him**; the other side is scenario 18 (Ranger keeps the grey mark). With two on: RECORD the 150 line's number
and colour (a squadron with no button on his row).

**28 · MUST · a reload, and a second person in a second window: the same colours on every screen.**
Who: Saber in window 1 (three on), Hunter in window 2 of the same profile; then both at 402.
Presses: reload each; open the bells side by side.
EXPECTED: after a reload each keeps his own Show choices (saved as his own — BL0's pin), his read marks and the same
colours. 142, 149 and 150 wear the same colour on Saber's bell, on Hunter's, on Kestrel's, on the desktop and on the
phone (D2731 Q3c: *"each squadron's starting colour is the same on every screen until someone picks his own"*).
Saber's switches do not move Hunter's (each bell his own, D227 via D2198).

**29 · MUST · the list measured — do the names start in one column?**
Who: Saber, three on, a list holding: a 142 line, a 149 line, a 150 line, an own-account line, a home-number line
(scenario 23), a line whose title wraps to two rows on the phone, a struck "taken back" line, read and unread ones.
Presses: bell, at 1536 and at 402 (WebKit). Measure, by script, the left edge of every bold name and of every number
box, and each box's width.
EXPECTED: every bold name starts at one left edge (to half a pixel), numbered or not; every number box is the same
width, its number centred; nothing stands before the box but the dot; 7px between box and name (the contract's
"BL1 exactly": *"the names start in one column (as wide as the widest number shown)"*; drawings e3d, e3h). A wrapped
title's second row: RECORD where it starts (under the name, or under the box). The age at the right is not pushed off
the line by the home-number box on the phone.

**30 · MUST · every KIND of line the app can put on a bell, with numbers showing — the table in §A below.**
Who: Hunter (142 + 149 on) and Saber (three on). One line of each kind is made through its own door (the host proves
each door's controls first):
input lines (New input naming him; another admin changes or deletes an input he filed) · the holiday's OIL line (a
working day made a public holiday on the Leave War with inputs on it) · his own leave decided, and taken back by the
decider's Undo · "Bidding open" and "Bidding closed" (the Leave War's "Open for bidding") · a man posted out today
(Post out) and its "Undo post out" · a posting that could not run · his SANS lines (a SANS posting) · his own
account's lines (Role, Suspend / Enable, View, Plan, Master admin) · a squadron's Plan line.
EXPECTED per kind: **RECORD the number it wears (or none), its colour, and its words**, against D2624's one sentence:
every line of a squadron wears that squadron's number; his own ACCOUNT's lines none. The sourced cells are in the
table; the unsourced ones — his own leave ("Your leave…"), his SANS lines (they carry no squadron of their own), a
bidding line — are RECORD, each read as its reader: **does the line, with a number in front of it, still tell that
person what is his and what is his squadron's?**

**31 · MUST · a tap on a line of each kind, with numbers showing.**
Who: Saber, three on, 142 picked. Presses: tap the 149 Plan line; back; tap a 149 input line; a posting line; his own
account line; a 142 line.
EXPECTED: each opens what it opens today (BL0's pin *"a line's tap"*): the Plan line enters 149 and opens its Admin →
Users at the man's row (D2730 Q4); an input line its window ("That input is gone" if deleted); the own-account line
only goes read. After a tap into 149: the top bar's picker reads 149 — and the bell, reopened, shows the same numbers
and colours as before (scenario 21). Prove what opened, on screen, before pressing anything inside it.

**32 · MUST · a long list: "↓ N more", a line brought into sight, the foot.**
Who: Saber, three on, at least 14 lines (Kestrel gives and ends Hunter's Plan of 149 several times; inputs naming
Saber). At 402: also six or more squadrons so the Show row is wider than the screen.
Presses: bell; read the foot; scroll the list slowly to its end; on the phone drag the Show row sideways; drag a
finger that starts on the foot.
EXPECTED: the foot holds the Show row, "↓ N more" and "Mark all read" together, as today; N counts the lines not
wholly in sight and falls to nothing at the end (as today); **a line scrolled into sight has its number, its colour
and the same column edge as the lines above** (measure two of them); the Show row is ONE row that slides sideways and
never wraps (D2321); the page behind never scrolls (D686). 30 lines at most — RECORD the 31st's fate only if reached.

**33 · MUST · "Mark all read", the bell's light and the Show switch together.**
Who: Saber: unread lines in 142 and in 149; 149 switched off.
Presses: bell → **Mark all read** → press 149 on → look → press 149 off → look at the bell's button.
EXPECTED: with 149 off its lines are neither listed nor marked read nor lighting the bell; switched on they are there
**still unread** and the bell lights; off again the bell goes dark (BL0's pins; the contract: *"a line switched off is
neither listed, counted, lighting the bell nor marked read; kept, it is back as he left it"*). The numbers come and go
with the count switched on, never with the read state.

**34 · MUST · a Plan given and ended while he watches: the bell gains and loses its Show row.**
Who: Kestrel, one squadron; Saber gives him Plan of 142 (scenario 24), later ends it.
Presses: Kestrel's bell before; after the Plan is given (reload); after it is ended (reload).
EXPECTED: before — today's bell. Given — a Show row "149 142", 142 **on** by default (D2202), numbers on every line,
his "Given Plan of 142…" line unnumbered. Ended — the row is gone, the numbers gone, 142's admin lines gone from his
bell (as today: a right ended takes its lines), his own "Plan of 142 ended · Saber" line there, unnumbered; a 142
line about HIM stays — RECORD its mark (he has no Show row now: the grey number after the name, as scenario 18).

**35 · MUST · every page the bell can be opened from.**
Who: Hunter, numbers showing. Presses: on each page of the top bar and the ☰ drawer (the schedule, Edit Schedule —
whose board has its OWN bell — Inputs, Leave War, the Tracker, Quals, Admin, Help), desktop and phone: bell, picture,
Escape.
EXPECTED: the same list, numbers, colours and foot from every page and from both bell buttons; the list opens under
the bell that was pressed (desktop) or as a screen-wide panel under the bar (phone); a press outside and Escape close
it. Two places that must agree.

**36 · MUST · beside the approved drawings.**
Who: the page's cast (W2), the drawings' own lists rebuilt as nearly as the app's doors allow.
Presses: bell at 1536 beside `e3d-d-both-crop.png`, `e3h-d-bell-crop.png`, `e3d2-d-both-read-crop.png`; at 402 (WebKit)
beside `e3d-p-both-crop.png`, `e3h-p-bell-crop.png`.
EXPECTED: the box's place, size and type, the three colours, the name column, the home number after "Hunter", the
empty place on own-account lines, the Show row — each as drawn (D2731: *"built as its page drew it"*; D1424 / D1494:
every difference over about 2px listed with marked pictures side by side). Every departure is named to him with its
picture: the OFF button's grey (never drawn), anything else found.

**37 · MUST · the plain-user round of the bell.**
Who: Hunter on the phone, then Saber on the desktop — an ordinary morning.
Presses: sign in; see the bell lit; open it; read down; switch 149 off and on; tap a line and deal with what it opens;
come back; "Mark all read"; close by a press outside, by Escape, by the bell itself; open it again ("Nothing new" when
empty — with the Show row still there); switch squadron at the top; sign out; sign in as another person on the same
tab and open his bell (nothing of Hunter's shows).
EXPECTED: every control that opens or closes does; every other place that shows the result agrees — the bell's light,
Admin's "N waiting for access", the squadron picker; nothing needs explaining. Sourced by each scenario above; this
round is for what falls between them.

**38 · MUST · the plain-user round of Admin → Users' sign-in rows.**
Who: Kestrel on the desktop, then on the phone.
Presses: "Find a callsign or sign-in"; open and Cancel a no-sign-in row; "What each role allows" opened and closed;
give a member sign-in; give an admin sign-in; rename a sign-in; change a Role and back; Suspend / Enable; answer one
request each way (On the roster, New person, Refuse); "+ Add a person" with and without a sign-in; Undo and Redo of
each that has one; read the row's sub-line, the People count and the bell after each.
EXPECTED: each door's note as today; **after each, the man's own bell (sign in as him) says exactly what D2251 lists
and nothing twice** — the two new lines of scenarios 1 and 4 among them; no other man's bell gains a line about a
sign-in.

---

## SHOULD scenarios

**39 · SHOULD · the doors D2952 does not name — RECORD each.**
(i) An archived man restored (▸ Archived → Restore), then "Give sign-in" as Admin on his row: is he "already on the
roster"? RECORD his bell. (ii) **The rename that answers a request** — the nearest thing on screen to reading (a):
a stranger asks as `kes-new@mail` typing Kestrel's callsign; Saber changes "Sign-in (defence mail)" on Kestrel's row to
that name, Save: Kestrel's bell — "as today", nothing (control: any rename). A true re-link to ANOTHER man has no
on-screen door: not walkable. (iii) A man given an admin sign-in, Suspended before he ever signs in, then Enabled:
RECORD the lines and their order when he first signs in (D2251: *"a suspended man reads it once enabled again"*).
(iv) "Role" on a no-sign-in row: "Master admin" is greyed (as today) — RECORD its reason line.

**40 · SHOULD · break tests, Admin → Users' sign-in doors.**
Double press on **Give sign-in**; a second press while the save is in flight (throttle the machine); Enter in the
field then the button; the row re-opened and "Give sign-in" pressed again with another name; browser Back and Forward
after the note; the same man given a sign-in in two windows of one profile (the second without a reload); "Give
access" double-pressed; a request approved in one window and refused in the other.
EXPECTED: one sign-in, **one line on his bell — never two** (D2952; the test's "once"); the second window is refused
in the app's own words (RECORD them) and writes no line.

**41 · SHOULD · break tests and side cases, `?savefail`.**
(i) Fresh profile: fill and press **Sign in** the instant the card appears (script it — within the first third of a
second): must not hang at "Signing in…"; RECORD. (ii) Reload during the very first boot, then again. (iii) Double
press on Retry; Retry twenty times. (iv) Two windows of one profile, one with the switch, one without: the plain one
saves and keeps after a reload (D1666: *"in the one tab opened with it"*). (v) Back from the plain address to the
`?savefail` one. (vi) Under the switch: the bell's "Mark all read" and a Show button — RECORD whether the band comes,
and after a reload that the lines are unread again and the switch back as saved. (vii) Under the switch, "Give
sign-in" as Admin: the row and the note — RECORD whether the screen claims "can sign in now" for a save that was
refused.

**42 · SHOULD · what takes the bell's press before the list, and the member view.**
Who: Saber. (i) A stranger asks for 149 while Saber's 149 is OFF: bell dark; switched ON: lit, and the press goes to
149's Admin → Users (as today — not changed by this build; a control). (ii) Osprey sends a bug report (Help → "Send
report"): RECORD Saber's bell with 149 on and off (the step-0 read's open question 3 — not built here; record only).
(iii) ☰ → "Switch to the member view" with two squadrons on: RECORD the Show row, the numbers and which lines remain
(admin lines hide in the member view today); "Back to the admin view" restores the list exactly.

**43 · SHOULD · zoom 125%, the pointer and the keyboard.**
Who: Saber, three on, on a desktop browser STARTED at 125% scaling (not an emulated picture scale), and at browser
zoom 125%.
EXPECTED: the column still one edge, boxes not clipped, the box's edge still drawn (a .6 edge at a fractional pixel),
the Show row on one row. Pointer over a line: the number still readable on the lifted row — blue is the weak one
(the contract gives 3.7 to 1 there, under the guide's 4.5: a picture for him, enlarged). Tab reaches each Show
button; the cyan ring shows on a coloured button; Space toggles; nothing glows (D887).

**44 · SHOULD · the clock past midnight with the bell open; a man who moves (reading (i)).**
Who: Saber, bell open, clock set to 23:58 and left running (the walk's clock rule). Set-up: Mako gives Kestrel Plan of
150 (line on Saber's bell: [150] **Kestrel** [149] …); Kestrel posted to 150 dated tomorrow (Post out → "To squadron").
Presses: watch the open list across 00:00; close and reopen; reload.
EXPECTED: ages turn to "yesterday" on a redraw (as today); the line's day stays its own day. **The home number after
Kestrel: RECORD before and after the move's day** — by the line's own day it stays "149"; by today it would go (his
home is now the line's squadron). **The reading's case — shown to him**, both pictures. Also RECORD Kestrel's own bell
across the move: his old squadron's lines leave (D2218), his Show row and its order follow his new home (D2730 Q1).

**45 · SHOULD · the colours he has not seen, long numbers, many squadrons.**
Who: Saber. Presses: make squadrons until eight exist; one of them numbered with 12 letters and digits (the longest
allowed); switch all on; bell at 402 and 1536.
EXPECTED: eight starts, no two alike, each number readable on its box — **pictures for him, no expected values** (the
step-0 read: *"show the first eight in BL1's look pictures"*). The 12-character number: RECORD the column's width,
what it does to every other line's name on the phone, and the Show row sliding (D2321).

**46 · SHOULD · break tests, the bell and Admin → Squadrons.**
(i) Double and rapid presses on one Show button (ten in two seconds): the button, the list and the saved choice agree
after a reload. (ii) A Show press while a save is in flight. (iii) Two windows, the same person: 149 off in one, the
other reloaded — agrees. (iv) Browser Back with the bell open. (v) **Two windows making squadrons:** window 1 (Saber)
makes 150, window 2 (a second master admin — make Hunter one: Hunter's row, "Role" → "Master admin", Save), not
reloaded, makes 151: after reloading both, RECORD the two colours — **no two alike** (D2652 N2) — and any refusal's
words. (vi) Window 1: make 150, ↶ Undo; window 2 makes 151; window 1 ↷ Redo: RECORD (the gate should refuse a second
squadron onto a held start; its words on screen must be plain). (vii) "+ New squadron" Save pressed twice.

---

## A. The bell — every state × every reading it shows

"Src" names the ruling or contract; "REC" = RECORD exactly, shown to him. Scenario numbers in brackets.

| State of the bell | Show row | Its order | Line's own number | Name column | Home number after a name | Number's colour | ON button | OFF button | Other-squadron grey mark | Unread dot |
|---|---|---|---|---|---|---|---|---|---|---|
| Member, one squadron (Ranger) [18] | none (as today) | — | none (D2624) | none | none | — | — | — | grey, after the name — REC (D2202 kept) | blue |
| Admin of one squadron (Kestrel) [17] | none | — | none | none | none — REC, reading (h) | — | — | — | grey, if a line of another squadron reaches him — REC | blue |
| Two possible, ONE on (Hunter, 149 off) [20, 27] | yes | home first (D2730 Q1) | none (D2624) | none | none | — | app's own look — REC (step-0 Q4 says "142 stays orange") | grey — REC, reading (g) | **none** — REC, reading (h) against D2202 [27] | blue |
| Two on (Hunter) [19] | yes | home first | every line of a squadron (D2624) | one column [29] | yes, his home's (D2638) [23] | the squadron's (D2638) | the same colour (D2638) | — | — (the number in front says it) | blue (D2638) |
| Master admin, start (142 on, others off) [20] | yes | home first, then by number | none | none | none | — | app's own look | grey | none — REC | blue |
| Three on (Saber) [20, 21] | yes | 142 · 149 · 150 | every line | one column | yes | three, no two alike (D2652 N2) | same as its number | grey when off — REC | — | blue |
| All switched off [20] | yes | — | REC | REC | REC | — | — | grey | REC | blue |
| Home not lowest (Kestrel + Plan of 142; Mako) [24] | yes | "149 142"; "150 142 149" (D2730 Q1) | every line | one column | yes | by squadron, not by place | same | grey | — | blue |
| Own-account line, numbers showing [10, 19] | — | — | **none**, place kept empty (D2624, D2319) | name aligned with the others | none | — | — | — | none | blue |
| List of own-account lines only, two on [10] | yes | — | none | REC: is a column kept? | — | — | coloured | — | — | blue |
| A read line [22] | — | — | kept | kept | kept | **kept** (the page, e3d2) | — | — | — | gone |
| Line of a squadron with no button, two on (Hunter, a 150 input naming him) [27] | — | — | REC | in the column | — | REC | — | — | — | blue |
| After a pick at the top bar [21] | unchanged | unchanged | unchanged (D2624) | unchanged | unchanged | unchanged | unchanged | unchanged | — | unchanged |
| A squadron un-made by Undo, its line still stored [26] | its button gone | — | REC | REC | REC | REC | — | — | — | REC |

**Kinds of line × what they wear with two or more on [30]:**

| Kind (who reads it) | Example words (the code's) | Number expected | Source |
|---|---|---|---|
| input he is named in / taken off | "<title> <day> / You were added · Saber" | its input's squadron | D2624 |
| input he filed, changed by another | "… / Remark changed · Kestrel" | its squadron; hidden when that squadron is off | D2624; as today |
| holiday's OIL line (admins) | "<holiday> <dates> / 2 inputs need an OIL answer · Saber" | its squadron | D2624 |
| his own leave decided / taken back | "Your leave <dates> / LL approved · Saber" | REC | unsourced — about him, yet a squadron's war |
| bidding open / closed | "Leave War 1 Apr – 30 Jun / Bidding open" | REC (its squadron by D2624) | D2624 |
| a man posted out / taken back / could not run (admins) | "<man> <day> / Posted out · archived, account suspended" | its squadron; REC whether a man of another home wears a home number (the build gives one only on Plan lines) | D2624; D2638 names Hunter only |
| his SANS lines | "You're SANS from Fri 17 Jul." | REC (they carry no squadron: the code reads his home) | unsourced |
| his own account | "Given Plan of 149: full access to 149 · Saber" | none, place empty | D2624, D2319 |
| a squadron's Plan line (its admins) | "Hunter <day> / Given Plan of 149 · Kestrel" | 149, and "142" after Hunter | D2624, D2638 |
| access request, bug report, his own OIL question | not lines — they take the bell's press | — | as today [42] |

## B. The brief's cover list — which scenario covers each

| Asked | Covered by |
|---|---|
| every state × every reading the bell shows | table A; 17–24, 27, 34 |
| a press's result and what is out of sight after it | 1, 5, 7 (rows, the other card, the Undo tooltip); 20, 21, 31, 33 |
| every page the bell can be opened from | 35 |
| a line moved into sight under "↓ N more" | 32 |
| a list measured — names in one column, phone and desktop, each kind of row | 29 (and 10, 32) |
| zoom 125% on a desktop | 43 |
| the clock past midnight with the bell open (a line's "own day") | 44 |
| a gesture as a person sees it | 32 (finger on the list, the foot, the sliding Show row), 37; the look on his iPhone below |
| every line of words read as its reader — does it tell him what is his | 1, 2, 4 (the new line), 30 (each kind), 15 (the held line) |
| what a press opens proved on screen before anything in it is pressed | 1, 17, 31, 4 (the bell → Users) |
| what only his real iPhone can show | list C below |
| plain-user round — the bell | 37 |
| plain-user round — Admin → Users' sign-in rows | 38 |
| break test per wired surface | 40 (Users), 41 (`?savefail`), 46 (bell, Squadrons) |
| readings (a)–(i) | (a) not walkable, 39 its nearest; (b) 8; (c) 1, 2, 4, 9; (d) 6; (e) 11, 12; (f) 25, 26, 46; (g) 20; (h) 17, 20, 27; (i) 44 |
| Not wanted (D2825 refusals, a non-admin scheduler, stored-only data) | none written |

## C. Looks only his real iPhone can give (named for him, not for a walker)

1. `?savefail` on his own iPhone — the whole point of D1666: the sign-in on a phone that has never opened the link,
   the band and Retry, the pass's "Not sent yet", and the held second sign-in (scenario 15).
2. The number boxes in Apple's own letters: do "142", "149", "150" make one column, and does the box crowd the name
   at 402 — a Windows measure may not hold.
3. The three colours on his screen in daylight — blue's number on its own tint is the faint one.
4. The Show row sliding under a finger with many squadrons, and a finger on the foot not moving the page.
5. A tap on a numbered line: no stray highlight on the coloured box.

## D. The three I think most likely to FAIL

1. **Scenario 27 — a line about him from a squadron switched off (or one he has no button for).** Before this build
   such a line wore a grey number after its name on every bell (D2202). The new rule gives a man with a Show row no
   number at all while one squadron is on, so Hunter, 149 switched off, reads a 149 input naming him with nothing
   saying it is 149's — and with two on, a 150 line wears a colour of a squadron he has no button for. D2624 amended
   D2202 for a bell showing more than one; nobody ruled the mark away for one.
2. **Scenario 29 — the column, measured, on the phone.** The column's width comes from numbers stacked unseen inside
   each line, never measured; the build itself says its real-browser check "is not yet written". A wrapped title, a
   struck title, the home-number box and the age at the right all meet it at 402 in Apple's letters, where nothing
   has yet looked.
3. **Scenarios 11 and 15 — `?savefail` after the first sign-in.** The fix lets only what the start itself queued
   land. Anything the app saves by itself afterwards (at sign-in, or its own housekeeping) is still refused, so the
   band may come with no change made — and from then the next sign-in on that page waits for good. It is pinned "as
   it stands", but on his iPhone it reads as the switch being broken again.

Runner-up: **scenario 20's step back to one squadron** — the step-0 read told him "142 stays orange"; the build takes
every colour away when one is on.
