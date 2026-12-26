# Chat 441 — who may see and change what, written from his rulings alone

**Model:** Fable 5.2 (claude-fable-5-2). Read-only inside `D:/r441c`; no file changed.

**Blindness kept:** no code, test, walk script, evidence sheet, handoff, earlier review or git history opened.

**What I read**
- The People & accounts page whole; the OIL and Tracker pages whole.
- The scheduler, Leave War and Inputs pages by their who-may-do-what lines.
- The app-wide rules at the foot of How we work, and `how-we-work-when-needed.md` §Multi-squadron reads and one-offs.
- `data-model.md` §11 (long rows cut at about 2,500 characters), `handover-dataverse.md`, and four sections of `ui-contracts.md` (the Admin page, the role badge, the access screens, a member's inputs).
- The full rows of all 25 rulings the brief names, plus about 40 more I rely on, each followed to its newest "narrowed by".

**Limits of this read**
- `design.md` was not opened: no who-sees-a-control ruling pointed there.
- `feature-impact.md` and `OUTSTANDING.md` were only searched, not read through.
- Where I lean on §11's as-built wording and not on a ruling, the cell says so.

Names below (Saber the master admin; Hunter, a 142 admin with Plan of 149; Kestrel, a 149 admin; Ranger, a 142 member who moves to 149; Gannet, a 149 man) are the rulings' own examples. The walker swaps in the seeded people.

---

## 1. The table

**How to read a cell.** "own / other" means his home squadron (142) / the other squadron (149). E = may change, V = sees only, – = neither. A cell no ruling settles is marked **(reading)**.

**Four kinds are not columns, because one rule settles each:**
- **MVW (an admin in the member view).** At home he is exactly the ME column (D292). On another squadron a plain admin has "–". A Plan holder or master admin in the member view has exactly the VM column there: its View-only Sched and Help only (D2253, narrowed by D2381). The member-view part of D2381 is **(reading)**: its own row calls it the agent's. Where MVW differs, the row says so.
- **WA and OFF.** "–" on every row except the waiting screen (table 1j).
- **MV and MVA.** Table 1k.

### 1a. The Schedule

| # | Door | MA | AD | PL | VA | ME | VM | Rulings |
|---|---|---|---|---|---|---|---|---|
| S1 | View-only Sched: the week, the issued day, older versions, the Signed line | V / V | V / – | V / V | V / V | V / – | V / V | D3134, D95, D2191, D2381 |
| S2 | Medical inputs shown on it in full (kind, remarks, documents) | V / V | V / – | V / V | V / V | V / – | V / V | D211, D2387 |
| S3 | Change history (who changed what, medical in full) | V / V | V / – | V / V | V / V **(reading)** | V / – | V / V **(reading)** | D169, D338 |
| S4 | Edit Schedule and Scheduler Board: every working-copy change (pucks, times, rows, waves, traffic, notes, hide a warning, drop a LATE mark, saved plans) | E / E | E / – | E / E | E / – | – / – | – / – | D292, D2197, D2201, D2381, D1658 |
| S5 | Publish day, Publish AL, Unpublish, end-of-day version, load a version back | E / E | E / – | E / E | E / – | – / – | – / – | D2201, D3097, D45 |
| S6 | Write the four sign-off boxes (pick the names) | E / E | E / – | E / E | E / – | – / – | – / – | D212 |
| S7 | Be offered as a name in a box | own day's people by tick / in 149's SKED CK, PLANNED BY, APPROVED BY if he carries the Scheduler tick; never CUR CK | own / never | as MA | own / never | by tick, own only | own only | D2243 Q2, D2245 |
| S8 | Answer a day's OIL question (the one list, OIL Earn's taps) | E / E | E / – | E / E | E / – | only for an input he filed, at filing / – | same | D782, D762, D660 |
| S9 | Logic: read | V / V | V / – | V / V | V / – | V / – | V / – | D925, D2381 |
| S10 | Logic: change a setting | E / E | E / – | E / E | E / – | – / – | – / – | D2197, D2201 |
| S11 | Insights: read; choose a mission role | E / E | E / – | E / E | E / – **(reading)** | V / – | V / – **(reading)** | D518, D525, D530; §11 |

Notes:
- **S3.** D2387 lets a View holder see 149's medical inputs on its View-only Sched. No ruling says in so many words that 149's change history opens to him.
- **S11.** D2381 keeps "the bell, Insights and Logout at the top right, his own" with a view-only squadron picked. I read "his own" as his own squadron's Insights.
- **Out of scope:** the day lock and take-over (D2212, D1751) are database-step design, not built.

### 1b. Inputs (the Inputs, SANS and Medical tabs)

| # | Door | MA | AD | PL | VA | ME | VM | Rulings |
|---|---|---|---|---|---|---|---|---|
| I1 | See the squadron's inputs, medical ones in full with documents | V / V | V / – | V / V | V / – | V / – | V / – | D211, D2252, D2622 |
| I2 | His own input: file, change, delete, add or remove a document | E, filed in his primary | E | E, in 142 only | E | E | E | D1695, D2197, D2621 |
| I3 | Another man's leave or medical | E / E | E / – | E / E | E / – | – / – | – / – | D655 |
| I4 | Another man's duty or commitment | E / E | E / – | E / E | E / – | E only if he filed it, the members' switch on, and no scheduler has since put someone in; he may always take himself out / – | same | D655, D658, D763, D755 |
| I5 | SANS availability | E / E | E / – | E / E | E / – | own only, if SANS | same | D655, D2340 |
| I6 | The scheduler's marks on an input (cancel, red box, information only, Reject or Accept, → Ground, → Unavail, drop LATE) | E / E | E / – | E / E | E / – | – on his own too | – | D760, D1388, D1586 |
| I7 | Where a scheduler-moved input stands | E / E | E / – | E / E | E / – | – (times, dates, remarks, document, delete stay his) | – | D1388, D1398 |
| I8 | Close a pending upchit; the members-file-for-others switch; the Inputs date window | E / E | E / – | E / E | E / – | – | – | D2834; §11 `Setting` |
| I9 | "+ Input" with 149 picked | offers 149's men only, starts empty | no pick | as MA | no Inputs on 149 | – | – | D2628, D2621 |

### 1c. Quals

| # | Door | MA | AD | PL | VA | ME | VM | Rulings |
|---|---|---|---|---|---|---|---|---|
| Q1 | See the table | V / V | V / – | V / V | V / – | V / – | V / – | D2252 |
| Q2 | His own row: initials, flight, CAT, SXO, SANS, every qualification | E | E | E | E | E | E | D149 |
| Q3 | His own callsign, Management tick, Scheduler tick | E | E | E | E | V | V | D218, D1510, D1651 |
| Q4 | Another man's row; a rename; Edit quals (the columns) | E / E | E / – | E / E | E / – | – / – | – / – | D149, D2191 |

### 1d. The Leave War

| # | Door | MA | AD | PL | VA | ME | VM | Rulings |
|---|---|---|---|---|---|---|---|---|
| W1 | See the grid, every man's leave, balances and OIL tracker entries | V / V | V / – | V / V | V / – | V / – | V / – | D1242, D1008, D402, D2252 |
| W2 | His own bid: place, change, move, delete | E, in his primary | E | E, in 142 | E | E on a day open for bidding and not before today; on a closed day only delete or narrow a pending bid | same | D1177, D1211, D1225, D333 |
| W3 | His own approved leave | E | E | E | E | remarks and documents always; move, delete, re-type on an open day (it goes back to pending — not built yet, D2898) | same | D1354, D2898 |
| W4 | His own course or overseas duty on the war; Attach from ⋯ | E | E | E | E | E, own row, any date | same | D1318, D1326 |
| W5 | Another man's row: place, change, move, delete, set hours, an Other | E / E | E / – | E / E | E / – | V / – (cards read only, no icons) | same | D3029, D1338 |
| W6 | Approvals tab; Approve, Refuse, Approve all; Auto-approve | E / E | E / – | E / E | E / – | – / – (no tab) | – / – | D1254, D1147 |
| W7 | Open for bidding, + New period, ⚙ Settings, Events and holidays, Manning rows, Grades, Rearrange, "Lock for members" | E / E | E / – | E / E | E / – | – / – | – / – | D1177, D1499, D1220, D1229 |
| W8 | Balances: his own typed figures (never OIL) | E | E | E | E | E while unlocked; V once locked | same | D1203, D1209, D1220 |
| W9 | Balances: another man's figures; any man's grade | E / E | E / – | E / E | E / – | V / – | V / – | D1185, D1229 |
| W10 | Grant OIL, an award's Move or Delete, an OIL credit from the tracker | E / E | E / – | E / E | E / – | V own award (reason, who, days) / – | same | D79, D261, D3028 |
| W11 | Post out, Post in, "Undo post out" | E / E | E / – | E / E | E / – | – (never the man's) | – | D328, D2182 |

### 1e. The Tracker

| # | Door | MA | AD | PL | VA | ME | VM | Rulings |
|---|---|---|---|---|---|---|---|---|
| T1 | Everything: marks, charts, students, courses, Import, Export | E / E | E / – | E / E | E / – | E / – | E / – | D1014, D2395, D2252 |
| T2 | The flex settings (gear) | E / E | E / – | E / E | E / – | V or no icon **(reading, D1014's own)** / – | same | D1014 |

### 1f. The bell and Help

| # | Door | MA | AD | PL | VA | ME | VM | Rulings |
|---|---|---|---|---|---|---|---|---|
| B1 | His own lines; mark read | E own lines only | same | same | same | same | same | D227; §11 `NoticeSeen` |
| B2 | A squadron's admin lines (requests, postings, holiday OIL, Plan given or ended) | 142's on; others off until he switches them on **(reading in D2198)** | 142's / never | 142's / 149's on by default | 142's / never | – / – | – / – | D2198, D2202, D2191, D2194 |
| B3 | Show buttons; his colours on Admin → Display | E own only | no second squadron | E own only | one squadron | – | – | D2202, D2639 |
| B4 | Bug reports on Help: file one | E | E | E | E | E | E | D2623 |
| B5 | Bug reports: read | every report | his own, "Your reports" | his own | his own | his own | his own | D3329, D3342 |

### 1g. Admin → Users

Reaching the page at all: MA any squadron; AD own; PL own and 149; VA own only (no Admin on 149, D2381); ME and VM never (the page itself refuses, not only the hidden tab).

| # | Door | MA | AD | PL | VA | Rulings |
|---|---|---|---|---|---|---|
| U1 | See a squadron's people with sign-in mail, role, state | V / V | V / only callsign, number, seat, CAT and his access line to 142 | V / V | as AD | D2625, D2629 |
| U2 | His own row | – ("Your own row can't be opened") | – | – | – | D322 |
| U3 | A member's sign-in mail, Suspend, Enable | E / E | E / – | E / E | E / – | D2201, D2205 |
| U4 | Make a member an admin | E / E | E / – | E / – (greyed, one line) | E / – | D2192, D2730 Q8, D2806 |
| U5 | Make an admin a member | E / E | E / – | E / E — but he cannot Undo it on 149 | E / – | D2250, D3097, D2807 |
| U6 | An admin's sign-in mail | E / E | E / – | E / – (greyed) | E / – | D2998, D2910 |
| U7 | Enable, Restore, "Undo post out" of an admin (bringing one back) | E / E | E / – | E / E | E / – | D2903 |
| U8 | A master admin's account (role, sign-in, callsign, archive, suspend, move) | E | – | – | – | D2205, D2260, D2249 |
| U9 | Make or unmake a master admin | E | – | – | – | D2192, D2303 |
| U10 | Give or end View of the squadron in view | E / E | E (View of 142) / – | E / E (View of 149) | E / – | D2336, D2191 |
| U11 | Give, raise, lower or end Plan of a squadron | E / E | E (Plan of 142) / – | E (of 142) / – (never passes 149's on) | E / – | D2626 |
| U12 | Answer a waiting request (approve, decline, link) | E / E | E / – | E / E (cannot set "Admin" on 149's) | E / – | D2324, D2336, D2806 |
| U13 | "+ Add a person", with Home squadron | E / E | E / – | E / E (Admin greyed for 149) | E / – | D2806; §11 as built |
| U14 | Archive, Restore, Restore as, rename an archived man, Delete | E / E | E / – | E / E | E / – | D2201, D310 |
| U15 | Set a posting or a move for a man | E / E | E / – | E / E | E / – | D2160, D2249 |
| U16 | "+ New squadron"; Admin → Squadrons (colour; rename and delete not built) | E | – | – | – | D2191, D3331, D3609 |
| U17 | A place's time zone | E | E if 142 alone sits there | E where he is an admin of every squadron there | as AD | D2336, D2241 |
| U18 | Admin → Squadron config (day, wave and duty templates, default arrangement) | E / E | E / – | E / E | E / – | D2317, D2381 |
| U19 | Admin → Data (clear old data, "Clear edit history…") | E / E **(reading)** | E / – | E / E **(reading)** | E / – | D1752; §11 `EditLog` |

Notes:
- **U13.** Adding to any squadron the adder is an admin of is §11's as-built wording, not a quoted ruling.
- **U14 and U3 for a Plan holder acting on 149's own admins.** Suspending, archiving or deleting one who is not the last is nowhere forbidden, so I read it as allowed (gap G1).
- **U19.** No ruling says whose data the sweep clears with another squadron in view (gap G3).

### 1h. Undo and Redo — whose changes

| Rule | Everyone with access | Rulings |
|---|---|---|
| Steps back through his own changes only; the list clears at sign-out | E own / never another's | D148 |
| Reaches only the squadron in view; a step made on another waits, the greyed button saying why | as stated | D2593 |
| Someone else has since changed the very same thing | refused, naming who | D148 |
| Adding a person, archive, restore, delete, a posting | never an Undo step; the greyed button says why | D350 |
| An admin's own step, pressed in the member view | refused: "Switch back to the admin view to undo that." | §11 as built; D292 |
| A Plan holder's Undo that would make a 149 man an admin again | refused for good | D2807 |
| Undo putting leave back into an old squadron's war after his move | refused | D2243 Q3 |

### 1i. The squadron switcher ("Schedules")

| Kind | What the menu offers | Rulings |
|---|---|---|
| MA | every squadron, "Your squadron" or "Full access"; a pick moves every page | D2197, D2301 |
| PL | 142 "Your squadron", 149 "Full access"; a pick moves every page | D2201, D2301 |
| VA, VM | 149 "View only"; with it picked the top bar and ☰ offer only View-only Sched and Help; badge plain "View only", no switch | D2381, D2655 |
| AD, ME | no ▾ at all — one schedule | D2132 |
| MVW | a plain admin: no ▾; a PL or MA: the same list, each other squadron read only; the badge "View only" stays a button back | D2253, D3341 |

### 1j. Waiting, and accounts that are off

| Kind | Sees | May do | Rulings |
|---|---|---|---|
| WA, before asking | the Request access card, the squadron list to pick from; never whether a callsign is taken | send one request; Sign out | D204, D293, D2111; §11 |
| WA, after asking | only the waiting screen: what he asked, "Waiting for an admin"; no schedule, no button into it | Sign out | D2239 |
| OFF, suspended | cannot sign in | nothing; his View and Plan stay and are his again once enabled | D280, D2311 |
| OFF, archived or posted overseas | cannot sign in | nothing; View and Plan end; 149's admins are told of an ended Plan | D2311, D2808 |
| OFF, deleted | no account | nothing; never restored; his past stays where the past is shown | D287, D299, D350 |

### 1k. A man who moves 142 → 149 (MV), and an admin who moves (MVA)

| When | In 142 | In 149 | Rulings |
|---|---|---|---|
| The day before | Everything his kind has. MVA is still an admin with his Scheduler tick; his View and Plan of others hold. He cannot set or change his own move. | Only what a View or Plan he already holds gives. | D2249, D2243 Q4 |
| From the start of the move day | Nothing: no pick, no pages, no bell lines of 142 (they leave, read or not). MVA's admin rights and Scheduler tick end. Every View and Plan he held of any squadron ends. | A member, both MV and MVA. | D2147, D2203, D2218, D2243 Q4 |
| His open things | Listed read only on 142's list, with the line naming 149. A record closed before the move stays 142's. | His leave across the move, pending upchit, running Tracker course and inputs are his and 149's admins' to change; a master admin too. | D2847, D2899, D2834, D2842 |
| His old inputs | He still sees them where he is. | — | D2621 |
| Leave in 142's war for a day after the move | Nobody may put it there, master admins and Plan holders included. Removals are never refused. | — | D2243 Q3 |
| A day's OIL question on an input across the move | 142's admin for 142's days only | 149's admin for 149's days only | D2262 |
| A window open at midnight | the band or the refresh card; nothing saved in either squadron | — | D2243 Q7, D2405 |
| Who may set the move | an admin of the squadron he leaves (149 is never asked); never himself; a master admin only by a master admin | — | D2160, D2249 |
| Taking it back | the admin who made it, before its day only | — | D2265, D2136 |

---

## 2. What a checker must see for each cell

### The three cell classes — these hold on every row

**An E cell**
- SCREEN: the control is there and live.
- SAVED: after a reload, and after signing out and in, the change is still there; the change history has one line naming him; his Undo offers it.
- DISPLAYED: every place listed for the row shows it, to the people listed, and to nobody else.

**A V cell**
- SCREEN: the thing shows, with no pencil, no ✕, no drop target; or it is greyed with the ruled line under it.
- SAVED: try every route the screen gives — tap, double tap, long press, drag, keyboard, a bell line that lands there, the browser's Back from a page seen with more rights. After a reload nothing has changed, the history has no line, nobody's bell has a line, his Undo did not light.
- DISPLAYED: no other page, person or squadron shows a trace; a published day does not read "pending".

**A – cell**
- SCREEN: the tab is missing from the top bar and the ☰ menu. Forced onto the page (an old link, Back, a bell line), he gets the plain denial or lands on View-only Sched.
- LEAKS: nothing of it shows through another door — a count, a picker's list, a search result, a bell line, the change history.
- SAVED and DISPLAYED: as for V.

A road that needs code typed into the browser's developer tools is not a finding (D2955).

### Row by row — what is particular

**S1–S3 View-only Sched**
- SCREEN: the version selector opens older versions read only for everyone. The Signed line names the four, a name from another squadron as "Saber · 142".
- SAVED: nothing can be.
- DISPLAYED: a VA or VM sees 149's medical kind, remarks and document; he never sees 149's Inputs or Medical tab.

**S4–S5 Edit and publish**
- SCREEN: PL and MA on 149 read "· Admin". ME, VM and VA-on-149 have no Edit Schedule tab.
- SAVED: an E change to a published day leaves it "1 pending" and drops the four names until signed again (D45).
- DISPLAYED: 149's members see the issued face unchanged until the next AL. Nothing of 149 appears on 142's week, bell or OIL (D2622, D2194).

**S6–S7 Sign-offs**
- SCREEN: on 149's day the SKED CK, PLANNED BY and APPROVED BY lists show 149's day people first, then a ticked Plan holder and master admin. CUR CK shows 149's own only.
- SAVED: the name with the signer's squadron number of that schedule day.
- DISPLAYED: the Signed line on View-only Sched, the board and the edit week, to members too.

**S8 The OIL question**
- SCREEN: the list opens at the first sign-off press where an answer is open.
- SAVED: the answer and the change are one Undo step.
- DISPLAYED: the green OIL bar, the Leave War cell and the man's OIL figure move only once the day is published again (D2, D142). A refused or absent answer moves nobody's OIL.

**S9–S10 Logic**
- SCREEN: a member has no Edit.
- SAVED: an out-of-bounds value is refused with its note.
- DISPLAYED: unpublished days re-judge at once; a published day keeps its flags and OIL until its next amendment, reading pending where OIL would move (D1991).

**I1–I9 Inputs**
- SCREEN: on another man's row a member has no ✎ or ✕, but the paperclip opens.
- SAVED: a member's change of another's input, of a scheduler's mark, or of where a moved input stands leaves nothing.
- DISPLAYED: a permitted change shows on the Inputs list and calendar, the schedule row, the Leave War where it counts him out, the change history and the named man's bell — in his own squadron only.
- With 149 picked, a PL's own 142 inputs are not listed (D2621).

**Q1–Q4 Quals**
- SCREEN: a member's own Management and Scheduler cells and callsign are read only; every other row is read only.
- SAVED: a member's SANS tick counts from the day it is made (D2313).
- DISPLAYED: a rename shows on every puck and his account, while old history lines keep the old name (D1589).

**W1–W11 The Leave War**
- SCREEN: a member's tab row is Grid · Balances · OIL. His bid window has CSE · OD · an empty place · ⋯ holding Attach only; no Auto-approve; no Grant OIL.
- SAVED: his bid on a closed day, a past day or another row is refused; a balance box left open as the admin locks is refused at save.
- DISPLAYED: a decision puts one line on the member's bell naming the admin; the admin's Undo of a line already read leaves "… taken back". An award shows on the grid, the OIL tracker and his balance. Nothing shows in the other squadron's war.

**T1–T2 The Tracker**
- SCREEN: a member has the File menu.
- SAVED: his chart import replaces the chart for the whole squadron.
- DISPLAYED: the flex settings change only for an admin. A VA or VM never sees 149's Tracker; a PL's pick asks about unsaved chart edits first (D2637).

**B1–B5 The bell**
- SCREEN: a View holder's bell never carries 149's lines; a plain admin's never another squadron's.
- SAVED: marking read is his own record only.
- DISPLAYED: when a Plan ends, 149's lines leave his bell at once, read or not; lines about himself stay (D2310). Help's report list shows to a master admin alone.

**U1–U19 Admin → Users** — each refusal's words are in section 3.
- SCREEN: a greyed control always carries its one line saying who can.
- SAVED: a refused save leaves the row as it was after a reload. A Save pressed after the man's access changed elsewhere stops with "Cinch's row changed while it was open, so nothing was saved. Open it again." (D3101, D2730 Q13).
- DISPLAYED after a permitted change:
  - the man's own bell is told what changed and by whom (D2251);
  - Plan given or ended goes to every admin of that squadron (D2626, D2808);
  - the row's dots and line update;
  - his rights hold at his next sign-in — in this web build only on that browser, so name it, do not chase it (D4182).

**Undo** — pressed by a second admin, or on another squadron, the button is greyed with its reason, and the first admin's change stands after a reload.

**The switcher** — a refused pick shows no flash of the number; an allowed pick flashes it twice (D2620).

**WA** — on a phone and a desktop: only the card and Sign out; no top bar, no bell, no link into the app.

**OFF** — the sign-in is refused. An archived man's row sits in the Archived fold with how and when. A deleted man is in no list or picker, but his puck stays on days he flew.

---

## 3. The cross-cutting refusals

| Refusal | Rule | What the screen says | Rulings |
|---|---|---|---|
| The last admin | No step may leave a squadron with no admin able to sign in. Where it has an admin of its own, a Plan holder never counts for it. A posting waits whole; a transfer is refused at once. | "Kestrel is 149's last admin. Make another admin of 149 first." | D306, D2247, D2184 |
| — to a Plan holder | He cannot make the other admin himself. | "Kestrel is 149's last admin. Only 149's own admins or a master admin can make another." | D2806 |
| — a squadron with no admin of its own | | "Kestrel is 151's last admin. Only a master admin can make another." | D2816 |
| — a posting held by it | | "Kestrel is 149's last admin. The posting waits until 149 has another admin." | D306; §11 words |
| One's own account | Never opened or changed by himself. | "Your own row can't be opened" | D322 |
| Moving oneself | Nobody. | "You can't move yourself to another squadron — ask another admin" | D2249 |
| A master admin's account | Only a master admin changes it or moves him. Never made a member while he holds the mark. §11 adds: never deleted, a Delete posting by no one, an Overseas posting only by a master admin. | "Only a master admin can do that"; "Saber is a master admin — take that off first" | D2205, D2249, D2260 |
| Giving or ending Plan | The squadron's own admins or a master admin; never a Plan holder. | "Only 149's own admins or a master admin can give or end Plan of 149." (§11's built words; D2626's draft read "…can give Plan of 149.") | D2626 |
| Plan for a member | Admins only. | "Plan is for admins only." | D2306 |
| Access for a man with no sign-in | | "Give him a sign-in first to give access." | D2320 |
| Giving access one may not give | | "Only an admin of 149 can give access to 149." | D2336 |
| Making an admin | Own admins or a master admin, at every door. | "Only 149's own admins or a master admin can make an admin of 149." | D2806 |
| — its Undo by a Plan holder | Refused for good. | "…can make an admin of 149, so this can't be undone." | D2807 |
| A 149 admin's sign-in, to a Plan holder | Greyed, save refused. | "Only 149's own admins or a master admin can change a 149 admin's sign-in." | D2998 |
| Another squadron's man | | "He is 149's. Only an admin of 149 can change his account." | D2205 |
| Another squadron's request | | "He asked to join 149 — only an admin of 149 can answer it." | D2324 |
| Rights ending on a move day | View, Plan, admin rights and the Scheduler tick end at the day's start. | Band: "You are 149's from today. This can't be saved in 142's Leave War." | D2203, D2243 Q4, Q7 |
| — Undo into the old war | | "Ranger is 149's from Thu 16 Jul, so this can't go back into 142's Leave War." | D2243 Q3 |
| — his old record on 142's list | Read only. | "Ranger moved to 149 on Thu 16 Jul, so this input is 149's. It can be changed only on 149's page." | D2899, D2904 |
| — a half-typed "Add a person" | Closes. | "You are 150's from today, so Bandit was not added to 142." | D2826 |
| Rights changed without his press | The app stops under one card. | one Refresh button; "Refresh and sign in again" in this build | D2405, D2591 |
| A delete | Asks twice, names what goes, is never undone. | the tap-twice question | D287, D350 |

**The brief's own wording differs from the rulings here.** It says "Plan given only by a master admin". That was D2199 (18 Nov 26). D2626 (25 Nov 26) replaced it: the squadron's own admins give Plan too. A master admin alone gives it only where the squadron has no admin of its own.

---

## 4. Walk scenarios, ranked by consequence

📱 = needs an iPhone-size check as well as a desktop one.

### A wrong published record or wrong OIL

1. **Plan holder publishes 149's day.**
   - Who: Hunter, 149 picked. Steps: change a seat on a published 149 day, sign all four, Publish AL.
   - Expected: it goes out. The three scheduler boxes offer 149's day people, then Hunter if ticked; CUR CK never offers him. Signed line "Hunter · 142". 142's week untouched (D2201, D2245, D3337).
   - Fault: his name in CUR CK; no "· 142"; any change, pending mark or bell line on 142.
2. **View holder tries to change 149's schedule.** 📱
   - Who: a 142 admin with View of 149, then a 142 member with View. Steps: on 149's View-only Sched tap, long-press and drag pucks; open the changes window; press Back after having been on 142's Edit Schedule.
   - Expected: nothing changes, nothing pending, no history line (D2381).
   - Fault: any working-copy change, or Edit Schedule opening under 149's number.
3. **Member view while editing.** 📱
   - Who: a 142 admin on Edit Schedule with a puck picked up. Steps: tap the name badge; try to edit; press Undo.
   - Expected: lands on View-only Sched, puck put down, no Admin tab; Undo says "Switch back to the admin view to undo that." (D292).
   - Fault: an edit or an Undo going through as a member.
4. **Member forced onto Edit Schedule or Admin.**
   - Who: a member. Steps: an old link, Back, a bell line.
   - Expected: the denial; every press refused (D1658).
   - Fault: any saved change.
5. **Holiday on 149 by a Plan holder.**
   - Who: Hunter. Steps: make a published 149 working day a public holiday; answer some OIL questions, "Later" for the rest.
   - Expected: the form names 149's published days only. The line goes to 149's admins and Hunter, never to 142's. No man's OIL moves until the day is published again (D2195, D2, D2193).
   - Fault: 142's days, OIL or bells touched; OIL moving before republication.
6. **Hand-given OIL.** 📱
   - Who: a member, then an admin. Steps: the member opens his bid window and his own award; the admin grants an FO.
   - Expected: no Grant OIL for the member, his award read only; the admin's award shows on the grid, the tracker and the balance as "awarded" (D79, D261, D400).
   - Fault: a member creating, moving or deleting an award.
7. **Sign-off after an OIL answer is open.**
   - Who: an admin. Steps: press a sign-off box on a day with an unanswered input; press ✕.
   - Expected: ✕ signs nothing; the next press asks again (D2294, D2299).
   - Fault: a name recorded with the question skipped.
8. **A moved man's name in a past day's boxes.**
   - Who: a 142 admin, amending a 142 day from before Ranger's move.
   - Expected: the boxes offer that day's people, Ranger among them; the line keeps "· 142" (D2243 Q2, D3340).
   - Fault: his name vanishing from an issued day, or wearing 149.

### Another person's or squadron's data seen or changed

9. **Plain admin reaching for 149.**
   - Who: a 142 admin holding nothing. Steps: look for the ▾; open Admin → Users, the "149" heading, a 149 man's row.
   - Expected: no ▾. The row shows callsign, number, seat, CAT and his access line to 142 only — no mail, role, Suspend, Archive or Delete (D2625).
   - Fault: any 149 mail or control shown, or any change saved.
10. **View holder's menu.** 📱
    - Who: VA then VM, 149 picked. Steps: read the top bar and ☰; pick 142 again.
    - Expected: only View-only Sched and Help; badge plain "View only"; all pages back on 142 (D2381, D2655).
    - Fault: Inputs, Quals, Logic, Leave War, Tracker or Admin reachable under 149.
11. **Medical across squadrons.** 📱
    - Who: VM. Steps: open a 149 man's medical input on 149's View-only Sched; then try 149's Medical tab.
    - Expected: kind, remarks and document open; no Medical tab (D2387, D2252).
    - Fault: the tab opening, or the document hidden.
12. **Member and another man's input.** 📱
    - Who: a member. Steps: open another man's leave and medical; with the members' switch on, file a duty for two men, then an admin adds a third; try to change who is in it.
    - Expected: no ✎ or ✕ on the leave and medical; his filed duty is his until the admin adds someone; he can always take himself out (D655, D755).
    - Fault: leave or medical filed or changed for another; the filer still changing it for everyone after the scheduler stepped in.
13. **Member and the scheduler's marks.**
    - Who: a member whose input a scheduler moved to Unavailable. Steps: change where it goes; change its kind.
    - Expected: where it stands is locked with the built words; times, remarks and delete stay his (D1388, D1400).
    - Fault: the input moving back.
14. **Member on Quals.** 📱
    - Who: a member. Steps: tick his own CAT and a qual; try callsign, Management, Scheduler; try another row; tick his own SANS.
    - Expected: the first saved; the three refused; other rows read only; SANS counts from today (D149, D1651, D2313).
    - Fault: the Scheduler or Management tick saving, which would put him in the sign-off boxes.
15. **Member on the Leave War.** 📱
    - Who: a member. Steps: bid on an open day, a closed day, yesterday, another man's row; look for Approvals; edit Balances unlocked; keep a box open while the admin locks; save.
    - Expected: only the open-day bid and the unlocked own figure save; no Approvals tab; the late save refused (D1177, D1211, D1220).
    - Fault: any of the others saving.
16. **Plan holder decides 149's leave.**
    - Who: Hunter, 149 picked. Steps: approve a 149 bid; open his own My leave.
    - Expected: the 149 man's bell names Hunter; Hunter's own leave is 142's and not listed on 149 (D2201, D1695, D2621).
    - Fault: his own leave filed into 149, or the decision showing in 142's war.
17. **The Tracker.**
    - Who: a member, a VM, Hunter. Steps: the member imports a chart and opens the gear; the VM looks for 149's Tracker; Hunter picks 149 with unsaved chart edits.
    - Expected: import allowed, flex not his; none for the VM; Hunter is asked first (D1014, D2252, D2637).
    - Fault: 149's Tracker open to View.
18. **Bug reports and the bell.**
    - Who: a plain admin, then Saber. Steps: file a report; open Help; check Saber's bell with 149 switched off under Show.
    - Expected: the admin sees only "Your reports"; Saber sees all and is rung regardless (D3329, D3342).
    - Fault: an admin seeing others' reports.

### Accounts and rights

19. **Plan holder and 149's admins.**
    - Who: Hunter on 149's Admin → Users. Steps: make a member an admin; make a 149 admin a member, then Undo; change a 149 admin's mail.
    - Expected: Admin greyed with its line; the demotion saves and the Undo is refused for good with its words; the mail box greyed and a save refused (D2806, D2807, D2998).
    - Fault: any of the three going through.
20. **Passing Plan on.**
    - Who: Hunter, then Kestrel. Steps: Hunter tries to give a 142 admin Plan of 149 and to end another's; Kestrel gives it; try it on a member and on a man with no sign-in.
    - Expected: greyed for Hunter; given by Kestrel, with a line to every 149 admin and to the man; "Plan is for admins only."; "Give him a sign-in first to give access." (D2626, D2251, D2306, D2320).
    - Fault: Hunter's press saving; no bell lines.
21. **The last admin, by three people.**
    - Who: Kestrel's fellow admin, Hunter, Saber. Steps: each tries Member, Suspend, Archive, Delete and a posting on 149's last own admin.
    - Expected: refused in the three wordings of section 3; the posting waits whole and runs once another admin exists. Hunter's Plan never counts as 149's admin (D2247, D306).
    - Fault: any half-done step; the squadron left with nobody.
22. **Own row and a master admin's row.** 📱
    - Who: a plain admin, then a second master admin. Steps: tap his own row; open Saber's row; make Saber a member.
    - Expected: "Your own row can't be opened"; Saber's row not the admin's to change; on the redesigned row Member is itself taking master admin off, a master admin's alone (D322, D2205, D2303).
    - Fault: a member left carrying the master admin mark.
23. **Plan taken away while he works.**
    - Who: Hunter on 149 in one browser, Kestrel in the same browser after him (web build). Steps: Kestrel ends Hunter's Plan; Hunter returns.
    - Expected: 149's lines gone from his bell; the refresh card; nothing saved into 149; his Undo of 149 steps refused (D2310, D2405).
    - Fault: a save into 149 after the Plan ended. Across devices this cannot hold until the database step — name it, do not chase it (D4182).
24. **Made a member while holding Plan.**
    - Who: a 142 admin on Hunter's row. Steps: Role → Member; Undo.
    - Expected: Plan of 149 ends in the same change; 149's admins are not left without one; the Undo reads "Undid: Made a member, Plan of 149 ended · Hunter" only if the presser may give that Plan (D2250, D2402).
    - Fault: a member holding Plan.
25. **A request for 149.** 📱
    - Who: a new person, a 142 admin, Kestrel. Steps: ask for access naming 149; the 142 admin looks for it and types that mail onto a 142 man; Kestrel approves as a member.
    - Expected: the waiting screen only; the 142 admin sees no request and is refused "He asked to join 149 — only an admin of 149 can answer it."; Kestrel's and Hunter's bells ring (D2239, D2324, D216).
    - Fault: the waiting person seeing any schedule; 142 answering.
26. **Suspend, archive, restore.**
    - Who: a 142 admin on a man holding View of 149. Steps: Suspend, then Enable; Archive, then Restore.
    - Expected: suspended, he cannot sign in and View returns on Enable; archived, View and Plan are gone for good, 149's admins told where Plan ended; the "he's back — check his Quals and CAT" note (D2311, D2808, D284).
    - Fault: Plan coming back by itself after Restore.
27. **The 142 admin and a Plan-holder's mail.**
    - Who: a 142 admin. Steps: change Hunter's sign-in mail.
    - Expected: allowed, not greyed, 149 not told. He chose this knowing the risk (D2910).
    - Fault: only if it is refused.
28. **Delete.** 📱
    - Who: an admin. Steps: Delete a man; press Undo; add a new man with his callsign.
    - Expected: asked twice, naming what goes; Undo greyed with its reason; his puck stays on days flown; callsign free (D287, D350, D290).
    - Fault: an Undo bringing him back; his past days losing him.

### Undo, the pick and the move

29. **Two admins' Undo.**
    - Who: admin A then admin B on one day. Steps: A changes a seat; B changes another, then the same seat; A presses Undo.
    - Expected: A undoes only his own; on the same seat he is refused, naming B (D148).
    - Fault: B's change undone.
30. **Undo across squadrons.**
    - Who: Hunter. Steps: change something on 142; pick 149; press Undo.
    - Expected: greyed, saying his 142 changes are on 142's Undo; back on 142 the step is there (D2593).
    - Fault: a 142 change undone under 149's number.
31. **The pick with work open.** 📱
    - Who: Hunter. Steps: with a form of two filled boxes, pick 149; again with a "Not saved" change.
    - Expected: "Discard what you typed?" first; "Not saved" stops the pick until Retry (D3349, D2627).
    - Fault: a 142 form saving into 149.
32. **Midnight of a move.** 📱 Needs a seeded move.
    - Who: Ranger, with a Leave War window open in 142.
    - Expected: the band; nothing saved in either squadron; View and Plan of others gone; 142's lines off his bell (D2243, D2203, D2218).
    - Fault: a save into 142 after midnight.
33. **Leave across the move.** Needs a seeded move.
    - Who: 142's admin, 149's admin, Ranger.
    - Expected: 142's admin sees it read only with the line naming 149; 149's admin and Ranger change it; an Undo putting leave into 142 after the move is refused in its words (D2847, D2899, D2243 Q3).
    - Fault: the old admin changing it; the leave cut in two.
34. **An admin who moved.** Needs a seeded move.
    - Who: a 142 admin moved to 149.
    - Expected: a member in 149, no Admin tab, not offered in 142's later days' boxes; his own old Undo steps refused (D2147, D2249).
    - Fault: any admin right surviving in either squadron.
35. **Moving oneself, and a master admin.**
    - Who: an admin on his own posting; a plain admin on Saber's.
    - Expected: the two refusals of section 3 (D2249).
    - Fault: either saving.
36. **Admin → Data with 149 in view.**
    - Who: Hunter. Steps: clear old data.
    - Expected (reading): it clears the squadron in view only, and says which.
    - Fault: 142's history cleared from 149's page, or the reverse. Put to him either way — gap G3.

---

## 5. Clashes and gaps

### Rulings that disagree on a cell — the later wins

| # | The cell | Earlier | Later, which wins |
|---|---|---|---|
| C1 | Who gives Plan | D2199, 18 Nov 26: a master admin only (the brief still says this) | D2626, 25 Nov 26: the squadron's own admins or a master admin |
| C2 | A Plan holder making 149's admins | D2201's reading, 18 Nov 26, and D2626's "unchanged" aside, 25 Nov 26: he may | D2730 Q8 and D2806, 26 Nov 26, confirmed by D2816, 27 Nov 26: he may not |
| C3 | Logic for a View holder | D2191, 17 Nov 26, and D2252, 21 Nov 26: read only | D2381, 23 Nov 26: not offered |
| C4 | Member view on another squadron | D2253, 21 Nov 26: its Logic too, his own pages reachable | D2381, 23 Nov 26: View-only Sched and Help only — that row calls this part the agent's reading, so it is not yet his |
| C5 | Leave across a move | D2221, 19 Nov 26: each squadron's admin for its days; D2261, 22 Nov 26: the man or an admin of both | D2847, 27 Nov 26: the man, the new squadron's admins or a master admin |
| C6 | Help's line on reports | D959, 17 Oct 26: "The schedulers see every report." | D3329, 5 Dec 26: master admins only — the sentence is now untrue wherever it still shows |
| C7 | Who reads bug reports | D2628, 25 Nov 26: one list for every admin | D3329, 5 Dec 26 |
| C8 | A member's own Scheduler tick | D212's aside, 26 Sep 26: he may tick it | D1651, 5 Nov 26: an admin's alone |
| C9 | The Plan line's words | D2211, 19 Nov 26: "…its people and their sign-ins." | D3097, 2 Dec 26: "…except making its admins, changing their sign-ins or who has Plan." |
| C10 | Squadron config for a View holder | D2317, 22 Nov 26: greyed with a line | D2381, 23 Nov 26: he never reaches Admin there |
| C11 | A shared place's time zone | D2196: a master admin alone | D2241 and D2336, 20–22 Nov 26: an admin of every squadron there |
| C12 | A document on a group input | D211, 26 Sep 26: every member opens every document | D2781, 26 Nov 26: on a group input each paper only by its man and the admins — not built, so D211 still describes the app |

**Two written records lag the rulings:**
- **C5 in §11.** The permissions table still gives the D2261 rule ("an admin of every squadron it touches… until the Transfer batch rules who else"). Under D2847 the old squadron's admin should no longer change that leave. A table drawn from §11 will pass a cell his newest ruling fails.
- **§11's head, the IT side's assumption.** It still says "one business unit — one squadron, no cross-squadron rows" and "three roles". His D1695 is one database for many squadrons, and a master admin is a mark on an account. This matters for what the IT side is told at the database step, not for a walk.

**One asymmetry, not a clash.** A Plan holder may make a 149 admin a member (D2250, D3097) but can never make him an admin again, not even by Undo (D2807). A slip costs 149 an admin until its own admin or a master admin acts.

### Cells his rulings leave silent, that a real squadron day would hit

- **G1. A Plan holder removing 149's own admins.** Nothing forbids him suspending, archiving or deleting them one by one, down to the last. Only the last is guarded. I read it as allowed; it is the widest power a Plan holder has that no ruling names.
- **G2. A master admin's own account.** His own row cannot be opened and only a master admin changes a master admin. With one master admin nobody can ever change him. No ruling of his names a last-master-admin rule; D2260's reading only hints at one.
- **G3. Admin → Data with another squadron in view.** Whose history and old data does the clear take? Silent. It erases records.
- **G4. An open session after a right ends.** The handover says a change of access must stop the old rights at once, in every tab and device. D2405's refresh card covers the same browser; across devices it can only come with the database. This fault survives the move, so D4182 does not excuse it.
- **G5. Readings still open in the rows** (each marked "READING, OPEN, 30 Nov 26"):
  - D148 — an Undo that puts back a first admin's Plan;
  - D2626 — whether the member view hides a Plan line; whether View raised to Plan is told on the bell; a re-linked sign-in's lines;
  - D2806 — which Role boxes carry the greyed "Admin";
  - D2808 — six decisions on the "Plan ended" lines.
  - Each is a cell marked (reading) until he answers.
- **G6. A waiting person who picked the wrong squadron.** He asks once, and only that squadron's admins may answer. Nothing says how he gets to the right one.
- **G7. A member's own SANS tick.** He may tick it (D149). It changes whether his leave is tracked and who may file for him. Ruled, but no ruling weighs that consequence.
- **G8. Insights and the change history for a View holder.** Table rows S3 and S11 are readings.
- **G9. A View holder made a member.** D2250 ends Plan; nothing says View ends. I read that he keeps it, since members may hold View (D2381).
- **G10. No screen moves a man yet.** The Transfer step waits (D3164; D2249's row: "today no screen moves a person"). Every MV and MVA cell can be reached only from seeded data. The walk must say honestly which of scenarios 32–34 it pressed and which it only staged.
- **G11. Borrowing and detachments are not built.** D2622's one exception to "separate squadrons, separate views" does not exist yet, so every "–" for AD and ME on another squadron holds without exception today.

### Named, not chased (D4182, D56)

- The Logout's two presses with a Leave War window open (D4183).
- The sign-in card held for the last person's pending save (D2205 M2).
- The password box (D223).
- The shared computer's reload (D2322).
- "Refresh and sign in again" (D2591).
- A change of rights reaching only the same browser.
- Anything living only in stored demo data.
