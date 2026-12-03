# New kinds of leave — a fresh Fable's design read (4 Dec 26)

Design only. No repo file was changed. Read first-hand: the Leave War rulings page (its first 219 lines; the rest not read), the full rows of D3200, D3201, D3202, D2885, D2746, D1489, D1203, D487, the war's code table (`raptor-port/src/leavewar/engine/codes.ts`), the weekend counting rule (`charge.ts`, its head), the Inputs type list (`engine/inputs.ts` INPUT_META, `engine/schema.ts` INPUT_TYPES), the two pictures, the backlog item [LW-LEAVE-KINDS], and a sweep of every short capital code in `src/leavewar`, `src/ui` and the two engine files. Not run: the app itself. Anything about how a member's window differs from the admin's in the picture is an assumption to check at the mock-up.

---

## 1. Short codes

**Codes already taken (found in the app):** LL, OL, OIL, CCL, FCL, PL, EL, CL · B, C, ATT B, ATT C, OML, HL, Upchit · CSE, OD, OTH, ATCH, TRG, MTG, PERS, APPT, DTY, EVT · FO, HO, PO · PH, OFF, NL, SC · SANS, DET (designed) · ORIG, EOD, AL1–AL7, OG · LVE · CX, NF, ND, GND, OFT, AMT, BB, FCP, RCP, CAT, IP, IR, IW, SXO, OCU · every month (MAR, MAY…) and weekday (WED…) as three letters. PCL was once in the code by mistake and was removed, so it is not reused.

**Recommended**

| Kind | Code | Alternatives | Why, and the clash check |
|---|---|---|---|
| Marriage | **MRL** | MGL · WDL | "ML" reads as medical leave. "MAR" is the March button on the war. "WED" is Wednesday. MRL is used nowhere and reads as "marriage leave". |
| Maternity | **MAT** | MATL (4 letters) · MTY | The word everyone already says. "ML" is medical. "MTL" is one letter from MTG (meeting). MAT is used nowhere. It does not end in L like FCL or CCL; the gain in being read at once is worth that. |
| Shared parental | **SPL** | SHP · SHPL | The usual short form. Not "SPAR" (reads as SPARE, the standby line). SPL is used nowhere. "PL" stays paternity, so SPL reads as its cousin, which is right. |
| No-pay maternity | **NPM** | NPL · MATN | Sits beside MAT as its pair. "UML" and "NML" are one letter from OML (medical). "NL" is an event preset. NPL would read as any no-pay leave, wider than he asked; keep it only if he wants one code for all no-pay leave later. |
| Adoption | **ADL** | ADP · ADOP | "AL" is the amendment tag and, outside, annual leave. ADL is used nowhere; it cannot be read as AL1 because an amendment tag always carries its number. |

All five are three letters, the same width as OIL, CCL and FCL, so a half-day box on a phone holds them as it holds those today. To confirm by eye at the mock-up, not by argument.

**EL and CCL** are not on his list but simply stay (technical call, told to him): they are built, have balances, and D3201 changes nothing about them. PL also stays though some read "PL" as another kind of leave elsewhere; he ruled it stays.

**QUESTION FOR HIM (Q1):** approve the five codes — MRL, MAT, SPL, NPM, ADL — or pick an alternative.

---

## 2. Where the new leave buttons go

The eight leave buttons fill a 4-by-2 block; the row under it (course, overseas duty, Grant OIL, ⋯) is full for an admin. Thirteen leave buttons would be three and a quarter rows.

**Option A — a third and fourth row of leave buttons.** Every kind one tap. But every bid window grows by one to two button rows for kinds used a few times a year; the war's windows are already tall on a phone; five buttons leave an uneven row. Not recommended.

**Option B — the common kinds stay; one "More" button opens the rest. Recommended.**
- The block stays 4 by 2, the same height, the buttons the same size (D487).
- The eighth place becomes **"More ▾"**. Embarkation leave (EL), the least used of today's eight, moves inside it. So: LL · OL · OIL · CCL / FCL · PL · CL · More ▾.
- "More ▾" opens a small menu in the app's plain-rows look (as the ⋯ menu): EL, MRL, MAT, NPM, SPL, ADL — each row led by its coloured box, as the grid draws it, then its name. The order is fixed and never changes by use, so a row never moves under the finger.
- A tap on a row does what a leave button does today: it places that leave for the days and the half picked. Two taps for a rare kind, one tap still for the seven common ones.
- When the day already holds one of these kinds, the More button itself lights and reads that code ("MAT ▾"), so the lit state is never hidden inside a menu.
- The same block is used in the several-people window, the one-day window and the agreed new day window's "+ Add" card, so it is designed once.
- It does not touch ⋯, which keeps Attach, Other, Post out, Post in (D2885). D2885 refused adding other input types to the war; these are kinds of leave, the war's own business. That is my reading, to be said to him.
- Cost: EL changes place once. If he would rather EL stayed, the fallback is **B2**: all eight stay and a slim "More leave ▾" line sits under them — one extra short row of height in every window.

**Option C — the rare kinds only on the Inputs page.** Nothing changes on the war's windows; the grid still shows them and counts them. It fits how these leaves really happen (nobody bids against others for maternity leave; a leave filed on the Inputs page lands approved, D1166). But D3201 names the war's windows, and the fastest way to place a leave of many weeks is a drag across the war's year grid. Not recommended; it is the cheapest, which is not a reason (D754).

**QUESTION FOR HIM (Q2):** B (EL moves into More), B2 (a slim extra line), or C — with pictures of each at his iPhone's size and a desktop's.

---

## 3. What a kind taken on trust shows

One idea runs through all of it: **a kind with no balance typed has nothing to warn about, so it shows only what was taken.**

| Place | A kind on trust (no balance typed) | The same kind once an admin types a balance |
|---|---|---|
| Leave buttons' "what's left" figure | The code alone. No figure, no dash, no amber. | The figure left, as LL shows today. |
| Below-zero warning | Never. There is no figure to go below. | As today: "Tap the same leave again to go ahead". |
| Balances page | Days taken this period, a plain figure; blank when none. Never "Not typed", never 0 in amber. An admin's tap on it offers a box to type a balance. | The balance box with what is left, and its pending tag, as CCL today. |
| Person window, "Balances" | Listed only if he has taken or has pending some: "MAT · 12 taken". A kind he never used is not listed, so the window stays short. | Listed with its figure, as today. |
| Days taken | Counted and shown like every kind. This is the admin's view D3200 asks for. | The same. |
| My leave, Approvals | Unchanged in shape: the kind's box, how long. No balance figure for it. | Unchanged. |
| 1 January | Nothing rolls over. Days taken starts again with the period, as today. | The typed figure stays as it stands, as CCL does (D1489). |

**How tracking is switched on (QUESTION FOR HIM, Q3b, small):** my lean is per person — typing a balance for that person and kind starts it; clearing the box stops it. These leaves concern one person at a time, so a squadron-wide switch would put an amber "Not typed" on fifty rows for one mother. The other choice is a switch per kind in Settings.

**Should the five built kinds (CCL, FCL, PL, EL, CL) follow the same rule? QUESTION FOR HIM (Q3a). My lean: yes.**
- They are the same sort of leave: what each person is owed differs, the app cannot know it (his own D1489), and the official form is the check.
- Today each untyped one reads "Not typed" in amber (D2746) and a dash on its button. Five amber columns across fifty people is noise that teaches people to stop seeing amber. LVE's "Not typed" is the one that matters, and it would stand out again.
- One rule for every kind but LVE and OIL is easier to learn and leaves fewer places for a fault.
- Nothing is lost: a person whose CCL figure is typed stays tracked exactly as today.
- Cost: it narrows D2746 ("every kind of leave" becomes "LVE, and any kind with a typed figure"). Both rulings would be named to him. LVE and OIL do not change at all.

---

## 4. Kinds that need special handling

1. **Whole days or halves too — technical call (told to him).** Every leave in the app takes whole day, AM or PM. The new kinds do the same. A half day of maternity leave is unlikely but harmless, and a special refusal would need new words, new tests and a new way to be wrong.

2. **Do weekends and public holidays count in "days taken"? QUESTION FOR HIM (Q4).** Today a weekend or holiday inside a leave costs nothing (his rule of 3 Sep 26), save a pilot's run of 15 days of LL or OL. For the kinds given in weeks (MAT, NPM, ADL, SPL) that would make the app's figure disagree with the official record, which counts the weeks straight through. My lean: those four count every calendar day; MRL counts as the other short kinds do. On trust, the only thing this changes is the "taken" figure the admin reads. Manning is not affected: a person on leave on a Saturday is already counted away.

3. **A leave of many weeks — technical calls.** It is one entry with one remark and one document, drawn as one joined bar. It can run past the end of a war's period and past 1 January; the Inputs page already takes any dates, and the war shows each period's part. These edges go on the walk list (section 6). The first stretch being continuous is not enforced: trust.

4. **Shared parental — nothing for the app to do (told to him).** Each parent's leave is his or her own entry. The other parent may be in another squadron or not in the app at all. How it comes off the other's maternity leave is the official form's business. No link between two people is built.

5. **No-pay maternity — no difference for the app (told to him).** The app knows nothing about pay. It is a separate kind only so the grid, the schedule and the admin's days-taken figure tell it apart from paid maternity.

6. **Who may take each — QUESTION FOR HIM (Q5). My lean: trust, no restriction.** The app holds no record of whether a person is a man or a woman (checked: none anywhere). Restricting MAT or PL would mean storing that for everyone, a new personal fact in the database, to stop a mistake the official form already stops. PL has no such restriction today.

7. **Can a person on these leaves still be planned on standby? QUESTION FOR HIM (Q6).** Today a person on local leave "is at home and reachable, so he may still stand by" (SC SPARE and the like), while overseas leave closes him to everything. My lean: MAT, NPM, ADL and SPL behave as overseas leave does — closed to everything, standby included; MRL as local leave. This is a rules-engine setting per kind, so it must be decided, not guessed.

8. **Everyone sees the code — a heads-up, one line to him.** The grid, the schedule's Unavailable list and the crew list show the kind to the whole squadron, as CL and PL already do. Adoption or no-pay leave may be something a person wants quiet. My lean: leave as built; a person who wants privacy files LL-style "Other" by agreement with the admin. Put to him only as a yes/no.

9. **Smaller technical calls (told, not asked):** these kinds wait for approval on the war like any bid and land approved from the Inputs page, as all leave does; each asks for its document as any leave does, never a hard stop (D1150); each breaks a pilot's 15-day LL/OL run, as "any other leave type" already does; none earns OIL; a changed one starts clean of its remark and document (D3037).

---

## 5. Every knock-on across the app

**The kind itself (the centre of the build).** Today the eight kinds are written out by hand in about sixteen source files, and the balance names are a fixed list of seven. Technical call: make a kind one row of one table — code, name, colour family, on trust or not, counts calendar days or working days, reachable for standby or not — read by every screen. Then a sixth new kind later is one row, not a build.

| Place | What changes |
|---|---|
| Grid colour | My lean: the five join the blue "other leave" family with CCL, FCL, PL, CL, EL; the letters tell them apart. No new colour: the palette is already crowded with the kinds and the seven amendment colours, and none may be pink (D1323). Shown to him in the picture; he may ask for a second shade for the weeks-long kinds. |
| Grid drawing | Nothing new: whole, half, two on a day, joined bar, stacked cards all work by kind. Every combination is pictured at both sizes (D1725). A bar of many weeks is the new sight to look at. |
| Legend (the war's) | Five lines added under other leave; the "More" button needs no line. Legend words drafted by Opus, adjusted by a fresh Fable. |
| Bid windows, new day window | Section 2. The agreed day window's "+ Add" card carries the same block. |
| Balances page, person window, My leave, Days taken, below-zero | Section 3. The Balances page must not grow five wide columns on a phone: figures only, blank when none. |
| Approvals | A line per request as today, its box in the kind's colour. A weeks-long request shows its length; "LVE Bal" stays empty for it, as for CCL. |
| Inputs page — Type list | Five names added under Leave. Technical trap: the engine's tests pin the position of the existing leave and medical kinds, so the new ones are added after them in the stored list, while the dropdown may show them in a sensible order. |
| Inputs page — legend, calendar, list | Colour key and "what this kind costs" sentence (one source, also read by the Logic page) gain the five. Calendar bars use the kind's colour. |
| An input's own window | Type dropdown shows the five; whole day / AM / PM as leave; Document asked as for leave. |
| The schedule | Automatic by being leave: under Unavailable, strikes him in the crew list with its reason ("MAT till 12 Mar"), "On leave + planned" warning if seated, one row for a group leave. To check, not to build. |
| Published days | Automatic: a leave filed, changed or deleted on a published day reads pending, the four sign-offs fall, the "till <date>" note is kept until the next amendment (D178, D189). On the walk list, because a long leave covers many published days at once. |
| Late mark | Leave is in its scope today; the new kinds follow. |
| Standby rule | Q6 above. |
| Manning, Available rows, SANS calendar's need | Automatic: all leave counts a person away, 1 or 0.5. A long leave lowers Available for months, which is the point. |
| OIL | Leave never earns. A person on these leaves is out of ALL AVAIL crowds. Nothing to build; one test each. |
| Bell lines, change history, delete list | The lines name the code and dates, so they work; each is read aloud with the new codes and a long date range ("Your MAT on Mon 4 Jan – Fri 23 Apr is approved.") and adjusted if it reads badly. Notifications register gains nothing new. |
| Post out / post in, transfer between squadrons | A leave after his post-out date draws striped and counts nobody, as today. On a transfer his leave and any typed balance go with him (D2136). Designed against the multi-squadron build as it lands. |
| CSV import and export of the war | The reader accepts only known codes; the five are added, and a round trip is tested. |
| 1 January | Only LVE rolls over. Nothing for the new kinds; a typed balance stays (D1489). |
| Tracker, Insights, Quals, Logic settings | Not touched, save the Logic page's one-line leave sentences. |
| Help / word list | `word-list.md` gains the five names and codes. |
| Database table list | `data-schema.md` and `data-model.md`: the per-person balance record becomes "one optional figure per kind" rather than seven fixed fields; a leave-kind reference table is listed for the IT side. No platform flag: nothing here is hard on Dataverse. |
| Other docs in the same change | `engine-rules.md` (input types), `ui-contracts.md` (the button block, Balances), `feature-impact.md`, `file-map.md`, the permissions table if Q3b adds an admin-only action. |

---

## 6. The game plan

**Now (nothing here waits for the multi-squadron work)**
1. **Questions page, round 1, with pictures on the real app** — in the order one answer shapes the next: Q1 the codes → Q2 where the buttons go → Q3a/Q3b what on-trust shows and whether the five built kinds follow. Each question says when it happens in real life, with one named example.
2. **Round 2:** Q4 calendar days or working days · Q5 who may take each · Q6 standby · the privacy heads-up · the colour picture.
3. **Mock-ups on the real app, iPhone and desktop:** the bid window with "More" open and closed; the new day window's Add card; the grid with a weeks-long bar, a half-day box of each new code, and two on one day; the Balances page and person window on trust and tracked; the Inputs Type list and legend; the schedule's Unavailable row and crew-list reason; an Approvals line.
4. **Words:** Opus drafts the kind names, Legend lines, the "what it costs" sentences and any bell line that reads badly; a different fresh Fable adjusts them (D2441); then to him.
5. **Record each answer as a ruling the moment he gives it**, then write the design note (a spec under the plans folder, linked from [LW-LEAVE-KINDS]) with the roll-call of every place a leave is drawn.
6. **Red-team the plan** before it waits: Astra and a fresh Opus, each blind; Fable too, since it is high risk.

**Must wait**
7. The build: after the multi-squadron work is live and with or after the new day window (D3202, D3027). Before starting, re-read the plan against what multi-squadron changed (transfers, borrowed people, each squadron's holiday list).

**The build, in order (one branch, one pull request)**
8. The kinds table and the counting rules first, tests written before the code; the original app's 728 checks stay green. This part touches balances: Fable builds or decides each step.
9. The war: grid, Legend, colour, CSV. Then the windows' button block. Then Balances, the person window and the on-trust rule.
10. The Inputs page and an input's window. Then the schedule is checked, not rebuilt.
11. Words in. The documents and the table list in the same change.

**The check — FULL (it touches leave balances and the published schedule)**
12. Roll-call first: every place a leave is drawn, each marked has it / must not / missing.
13. Walk scenarios designed by Astra and a fresh Fable, each blind, lists combined; Opus walks. Must include: every combination on a day at both sizes (D1725); a leave of many weeks across a period's end, across 1 January, across a post-out date and across a transfer; filed on the Inputs page over a pending bid; filed late on a published day (reads pending, sign-offs fall, clears on the next amendment); a half day beside another entry; typing a balance to start tracking, clearing it to stop, going below zero only when tracked; Undo and Redo of each; a CSV round trip; a pilot's 15-day run broken by a new kind; a person on MAT offered for standby (per Q6); the plain-user round of the war and the Inputs page.
14. GitHub's run green; code reads by Astra, a fresh blind Opus and a fresh Fable; every finding reproduced as a failing test before it counts; fixes; re-walk what the fixes touched; evidence sheet; his look; then live only on his "merge live".

---

## The questions for him, in one list

- **Q1** The five codes: MRL, MAT, SPL, NPM, ADL (lean: as listed).
- **Q2** Where the buttons go: B "More ▾" with EL inside (lean) · B2 a slim extra line · C Inputs page only.
- **Q3a** Do CCL, FCL, PL, EL and CL also go on trust unless a balance is typed (lean: yes)?
- **Q3b** Tracking starts per person by typing a figure (lean), or by a switch per kind for everyone?
- **Q4** Do the weeks-long kinds count every calendar day in days taken (lean: yes for MAT, NPM, ADL, SPL)?
- **Q5** Restrict who may take each, or trust (lean: trust; the app stores no such fact about a person)?
- **Q6** May a person on MAT, NPM, ADL or SPL still be planned on standby (lean: no, as overseas leave)?
- **Heads-up** Everyone sees the code on the grid and schedule, as with CL and PL today (lean: leave as is).
