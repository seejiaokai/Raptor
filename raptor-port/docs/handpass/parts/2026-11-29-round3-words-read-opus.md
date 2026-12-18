I read an exported copy of commit c893bf8d3 (D:/rc214a), read-only — a fresh, blind Opus reader. No handoff block was pasted into my context. I opened no other reader's report and nothing under the owner's projects folder. I ran no test and no build. Every claim below comes from reading the code.

# Round 3's sentences — the fresh Opus code read

Scope: CHANGE.diff (24 files), checked against the full rows of D2856, D2855, D2940, D2941, D2942, D2943, D2944, D2946, D2802, D2001 and D2615, plus D2424, D2427, D731 and D711 where they bear on it. I read the rule in `raptor-port/src/state/perms.ts` (mayChangeInput, filedForOther, filerOf, filerSwitchedOff, membersFileOn, pageUnit) and in `state/accounts.ts` (accountOfPid, adminNow, the sign-in gate).

Five findings. Two (1, 2) are the same untrue claim F1 fixed, left in the hover of the pucks in the same OIL window. One (3) is a refusal that names a person who may not do it. One (4) is a warning-list row that now contradicts itself. One (5) is a missed place for D2941's words.

---

## Finding 1 — OIL Earn: the hover on the pucks behind an ALL AVAIL input (or an input of several) still says "whoever filed this … answered No"

- **Setup:** A member, Ranger, files a Duty for ALL AVAIL on a weekend day. Nobody answers its OIL question. An admin answers **No** for it on the day's OIL list (D782).
- **Action:** The admin turns on OIL Earn and opens the ALL AVAIL window for that row. He rests the pointer on one of the men behind it.
- **What the screen says:**
  - The hint at the top of the window, the one F1 changed: "The OIL answer for this “…” is No, so by default nobody behind it earns. …"
  - The hover on each puck just below it: "**Hex — whoever filed this “…” answered No to OIL; tap to credit him anyway**".
  - So one window first names nobody, then says the filer answered, and the filer did not.
- **What it should say:** An OIL answer's words name nobody (D2802). F1's new words (D2856) were made for exactly this case: "untrue where an admin answered No on the day's OIL list".
  - The same branch also runs for a man in an input of several. `oilOffReason` returns `filerNo` for any input that is not his own.
- **Cause:** `raptor-port/src/ui/oilmode.ts:805`, the `filerNo` branch of `oilSeatHTML`. Comments that are now untrue: `oilmode.ts:266` and `:283`.
- **Fix, step by step:**
  1. Draft a replacement for line 805 that names nobody, in F1's shape. For example: "`${p.cs}` — the OIL answer for `${thing}` is No; tap to credit him anyway".
  2. These are new words a person reads. Per D2441 and D2611, Opus drafts them, a fresh Fable adjusts them, and his reading is put to him before they are built.
  3. Once he has approved them, replace the template at line 805 with those words.
  4. Rewrite the comments at `oilmode.ts:264-267` and `:283-285`: the answer is the input's one answer, and an admin may have given it on the day's OIL list (D2802).
  5. Add a failing test first, in `raptor-port/src/ui/oilplaceholderclaim.test.tsx`, next to the hint test that changed. Read the off puck's `title` in the ALL AVAIL window after `landed({ oil: NO })`. Expect it not to contain "whoever filed" and to contain "is No".

## Finding 2 — OIL Earn: a man's own input that an admin answered No says "Hex answered No"

- **Setup:** Hex files his own Duty for a weekend day and leaves the OIL question unanswered. The admin answers **No** for it on the day's OIL list. That list holds every unanswered input on the programme, a man's own included (`ui/oilday.ts`, header lines 6-14).
- **Action:** The admin turns on OIL Earn and rests the pointer on Hex's puck on that row.
- **What the screen says:** "**Hex answered No for this “…” — tap to put him on it anyway**".
- **What it should say:** The app keeps no record of who answered. An admin may have given this answer, so the words name nobody (D2802). This is the same fault as F1, on the puck for a man's own input.
- **Cause:** `raptor-port/src/ui/oilmode.ts:795`, the `declined` branch. The type comment at `oilmode.ts:256` ("the member answered No, which is his word") has been untrue since D2802.
- **Fix, step by step:**
  1. Draft words that name nobody. For example: "`${p.cs}` — the OIL answer for `${thing}` is No; tap to put him on it anyway".
  2. Opus drafts, a fresh Fable adjusts, and the words go to him before they are built (D2441, D2611).
  3. Replace line 795 with the approved words.
  4. Rewrite the comment at line 256.
  5. Add a failing test first: the owner's own input answered 0 by the day's-list save (`saveOilDay`), then the off puck's title. Expect "is No" and no "answered No".
- **Leave the `unasked` line (793) as it is.** "Hex has not answered … yet" is true: nobody has.

## Finding 3 — the shared refusal names the filer of an ALL AVAIL input, or of an input of several, even when he may not change it

The one-man line now leaves the filer out once he may not change it (`oneManRefusal`: the switch, the kind, his sign-in — D2944, Fable's M7). The shared sentence that every ALL AVAIL door uses still names him unconditionally. This change sends one more door to it: the chip move, `caldrag.ts:117`.

- **Setup:**
  - Ranger, a member, files a Meeting for ALL AVAIL while the members' switch is on (D700, D702).
  - An admin then turns the switch **off**. Or Ranger's account is suspended (on = false), or he is archived.
- **Action:** Outlaw, a member, opens that input from its chip on the Inputs calendar. Or, in the opened day, he presses Delete on its card. Or he moves it by any route that reaches `commitChipMove`.
- **What the screen says:**
  - The window's foot: "Only Ranger — who filed it — or an admin can change this for everyone."
  - Delete: "Only Ranger — who filed it — or an admin can delete this for everyone".
  - Move: "… can move this for everyone".
  - **Ranger may not do any of these.** With the switch off, `filedForOther('ranger', r, r)` is false (perms.ts:377-390). Suspended or archived, he cannot sign in (accounts.ts:817).
- **What it should say:** A refusal never names a person who may not do the thing. D2944 is his rule for the one-man form, "naming the filer only where he may change it". The one body this change added (`oneManRefusal`) already applies it. The shared body answers the same question for the same filer differently.
  - A member who is not the filer is told the filer can do it. The filer himself is told the true thing, the switch-off note (D731 (8)), because `filerSwitchedOff` asks only about the viewer.
- **Cause:** `raptor-port/src/ui/inputedit.tsx`, `sharedRefusal` (around line 2201): `const by = …; return \`Only ${PEOPLE[by].cs} — who filed it — or an admin can ${what}\``. It does not check that the filer may. It is reached from `InputWindow.tsx:1273`, `InputsCal.tsx:968` and `:983`, `inputedit.tsx:1361` and `:2147`, and `caldrag.ts:117` (newly reached for ALL AVAIL by this change).
- **This is not pre-existing data only:** new data does it the same way, so D56's exclusion does not apply. The body is older than this change. One door is new.
- **Fix, step by step:**
  1. In `inputedit.tsx`, lift `oneManRefusal`'s `signsIn` test to module scope as one helper. Better: one exported helper in `state/accounts.ts` that both bodies call, next to the gate at accounts.ts:817.
  2. In `sharedRefusal`, after the `filerSwitchedOff` and `filedWhole` returns, compute `by` as now. Then name him only when `signsIn(by) && filedForOther(String(by), r, r)` holds for the row that carries him, or when his account is an admin's (he is then "an admin").
  3. Otherwise return an admin-only sentence. For example: "Only an admin can `${what}`". **These are new words.** Draft them, have a fresh Fable adjust them, and put them to him first (D2441, D2611). Until he answers, nothing ships.
  4. Write the failing tests first, in `raptor-port/src/leavewar/groupwrite.test.ts` next to the D2944 cases. Ranger files for ALL AVAIL; `flipElsewhere(false)`; Outlaw. Expect `removeInput`'s words not to contain "Ranger". Repeat with `acct.on = false` and with `archived = true`. Then expect them back once restored.
  5. Do the same in `placeholderdoors.test.tsx`, for the Delete key on the ALL AVAIL card with a member filer and the switch off.

## Finding 4 — a brief warning's row now reads "Overlap …" in its heading and "Misses …" in its line

- **Setup:** A lecture sits inside a man's flight brief.
- **Action:** Open Edit Schedule's warning list (or the board's list), or the warnings under the day.
- **What the screen says:** One row reads "**Overlap flight brief** Hex — **Misses** VL BFM brief 08:00–09:00: LECTURE …".
  - The heading is WCODE, changed by this diff (`html.ts:1221`).
  - The line is the engine's message, unchanged (`validate.ts:218`, `:221`, `:225`, `:226`).
  - Before this change the row agreed with itself ("Misses" twice). Now one flag reads two ways in one row.
- **What it should say:**
  - D2424 says the mark must never say he "misses" it. D2427 gives the shape: "OPS BRIEF 15:30–16:30 overlaps VL BFM debrief 15:00–17:00". Those are drafted, Fable-adjusted and drawn first; they are not built, and are filed under [ALL-AVAIL-WINDOW-FLAGS] (OUTSTANDING.md:2989).
  - D2855's full row limits this round to "the Logic page's four check names, its key and a flagged puck's hover". So the line's words are not this round's to change.
  - The short line on `.claude/rules/decisions/scheduler.md:175` says "'overlap' replaces 'misses' everywhere". That claims more than D2855's row and is untrue of the app as built.
- **Cause:** `raptor-port/src/engine/validate.ts:218-226` (`noBriefSays`, `debriefSays`, `simBriefSays`, `simDebriefSays`) still say "Misses …", next to the new headings from `validate.ts:31`.
- **Fix, step by step:**
  1. Change no words in this round. D2427's four lines are drawn for him before they are built (D1625, D2441).
  2. Name this in the evidence sheet and in his look as a row that now reads two ways until [ALL-AVAIL-WINDOW-FLAGS] builds D2427, with a cropped picture of one such row.
  3. Rewrite `scheduler.md:175`'s "everywhere" to what D2855's row says: "on the Logic page's four check names, its key, the Legend, the warnings' headings and a flagged puck's hover". Add a pointer to D2427 for the line's own words. That is a rulings-page wording change, so it gets the two blind reads of a rewritten rule (D1738).
  4. Ask him whether he wants D2427 brought forward into this batch, so the row is one word.

## Finding 5 — a member's own OIL award reads "Given by an admin — only an admin can change it." on one card and "Awarded by hand by an admin." on the other

- **Setup:** An admin gives Hex a hand award on a Saturday.
- **Action, case 1:** Hex taps that Saturday in the Leave War on a day not open for him. The read-only "Your OIL award" card opens (`Matrix.tsx:4463-4470`, `AwardSheet`). Its "Where it came from" says "**Given by an admin — only an admin can change it.**"
- **Action, case 2:** On a day open for him, the bid sheet opens instead, and its "Where it came from" says "**Awarded by hand by an admin.**" (this change, `BidPicker.tsx:1186-1189`).
- **What it should say:** D2940: the OIL card's "Where it came from" line is one short sentence naming its source, "not a longer sentence about what to change". D2941 fixes the words for a hand award: "Awarded by hand by an admin."
  - The AwardSheet carries the same label, for the same source, with different words, plus a clause about who may change it.
  - **My reading, not his ruling:** "the OIL card" covers every card with that line. Put it to him before changing it (D2611).
- **Cause:** `raptor-port/src/leavewar/ui/BidPicker.tsx:1397` (`data-testid="award-note"`).
- **Fix, step by step:**
  1. Put the reading to him in one line, with a picture of each card (D2611, D853).
  2. On his yes, export `oilSourceLine` from BidPicker.tsx (or keep it module-level and call it). Replace line 1397's text with `{oilSourceLine(false, undefined)}`.
  3. Add a failing test first, in `raptor-port/src/leavewar/ui/creditdoor.test.tsx` beside the new hand-award case. Use a member viewer on a closed day with his own award, open `award-sheet`, and expect `award-note` to read "Awarded by hand by an admin."
  4. Search the tests for "Given by an admin" and update each pin.

---

## Explicit negatives — checked, nothing found

- **`keptByItems` against `hideKey`:** they use the same expression (`items`, filtered to non-empty, exactly 2), and `hideKey` now calls it. So the note, the hover and the key cannot drift apart.
  - Only two codes ever carry `items`: DOUBLE_BOOK (`validate.ts:907`, `:937`, `:1185`, `:1486`) and SHIFT_SOFT, "Overlaps standby" (`:915`; `:1066` only when the input has an id). No other producer in `engine/`, `ui/` or `state/` sets it.
  - When an item's key is empty, `clashItem` returns '' and the warning falls back to its words. The note then correctly says "It returns if the warning changes".
  - `view.warnMuteKey` rewrites addresses to ids but never changes the count.
  - The code that decides between the two forms (`shiftEvHard`) does not read times, so "even if their times change" holds.
  - INPUT_FLY ("Conflict with a request") has no items and keeps today's note, as D2855 E10 requires.
- **The ✕ hover (D2946):** there are only two places with a ✕ (`board.ts:547`, `html.ts:1225`, both `data-woff`), and both read `hideTitle(w)`. The hidden line's own title ("Hidden — it flags no puck and is not counted.") makes no claim about coming back. The words match his row exactly. The "on 2 items" reading stays open, as recorded.
- **The note after the ✕ (F5, D2943):** there is one toast (`interactions.ts:1927`) and it reads `hideNote(w)`. Both sentences match D2856 and D2943 exactly. No other place in `src/` still has "comes back if the situation changes" or "returns if" for a hide.
- **"Overlap" (D2615, D2855):** WCODE, CHIP_LABEL (a flagged puck's hover `html.ts:548`/`563`, and the Logic page's key `logic-html.ts:92`), the Legend `html.ts:464-467`, and the Logic page's names all read "Overlap …". No "misses flight/sim (de)brief" is left in `src/` outside the engine's message lines (Finding 4) and comments.
- **The Logic page's input line (D2942):** `logic-html.ts:186` matches the ruling word for word.
- **The OIL source line (D2940, D2941):**
  - `oilSourceLine` gives the three ruled sentences.
  - The bid sheet now shows the line for a hand award too.
  - The read-only Raptor sheet is handed only the app's own credit (`Matrix.tsx:4447`, `!award`), so its hard-coded `true` is right.
  - No "Earned off …" / "the OIL follows" is left in `src/`.
- **F1's hint (`oilmode.ts:322`):** it matches round 3's words. Its two neighbours in the same window are Findings 1 and 2.
- **`oneManRefusal` — names the filer only while the rule lets him:**
  - It calls the rule's own test, `filedForOther(x, r, r)`, with the same switch read (`membersFileOn`, the viewer's own squadron) that `mayChangeInput` uses when the filer signs in.
  - It checks both filer marks (`by`, `grpBy`).
  - It leaves out an admin account (already "an admin").
  - It leaves out a filer who cannot sign in: account off, archived or deleted, the same as the sign-in gate at `accounts.ts:817`.
  - A viewer who is refused is never named as the filer, because the same test refused him. An admin in the member view has an admin account and is left out.
  - I found no reachable case where it names someone who may not, or leaves out someone who may.
  - The man himself is always named, even when he cannot sign in. That is his own wording in D2944 ("otherwise 'Only Ace or an admin can …'"), so it is not a finding. Say so to him if he asks why Hex is named while archived.
- **Every one-man door uses that one body:** the window's foot (`InputWindow.tsx:1275`), the save (`inputedit.tsx:1363`), Delete (`inputedit.tsx:2150`), the calendar's Delete/Backspace key (`InputsCal.tsx:983`) and the chip move (`caldrag.ts:117`). Each sends ALL AVAIL / ALL to the shared sentence first. No "You can only …" / "Only a scheduler can move someone else's input" is left in `src/`.
- **`commitInput`'s shared refusal on a one-man input** (`inputedit.tsx:2376`): it is reached only from the schedule's row door (`reqdoor.ts`, a scheduler's) and from the window's Save, which a refused reader is not shown. No member reaches it, and a scheduler is an admin (D785).
- **Multi-squadron:** the switch is read on the viewer's own squadron. A filer who moved to another squadron is judged by the viewer's switch. That matches the rule as it reads today. It is dormant and not reachable from the screen while the Inputs page lists only the reader's own squadron. Not a finding.
- **Imports and build:** `leadOf` is no longer used in `InputsCal.tsx`, and its import was dropped. The new `state/accounts` import in `inputedit.tsx` makes no cycle (accounts imports nothing from `ui/`). `refwin.ts` patches both sides of the reference comparison the same way.
- **Reference docs:** no live document under `raptor-port/docs/` (outside archives, mock-ups, evidence and plans) still states an old sentence, apart from the tidiness item below.

## Tidiness note (D489) — filed, not fixed

1. **Duplicated, with one home elsewhere:** `oneManRefusal`'s `signsIn` (`inputedit.tsx:2214`) is a second copy of the sign-in gate at `state/accounts.ts:817` (`!a.on || !p || p.archived || p.deleted`). Finding 3 would need a third. One helper beside the gate would keep them from drifting. `keptByItems` and `hideKey` still each build the filtered item list (a small repeat, harmless).
2. **Names or comments now untrue:**
   - `oilmode.ts:256`, `:266`, `:283-285` say who answered (D2802).
   - `interactions.ts:1882-1884` says a hide is "keyed by the warning's CONTENT … so it comes back by itself when validate() next writes a different warning". That has been untrue for a two-item warning since D2001, and the note now says the opposite.
   - `warnhide.ts:6-8`, "A hide is tied to ONE warning, by what it says", is qualified only further down.
   - `sharedRefusal`'s header says "the window's foot has its own two sentences". The foot now calls `oneManRefusal`.
   - `docs/file-map.md:868` says WARNOFF is "keyed by … message content so it auto-re-arms when the situation changes".
   - `validate.ts:58-59` (the RANK comment) still says "no flight brief".
3. **Left with nothing using it:** the fallback at `InputWindow.tsx:1275`, `` : `Only ${who || 'its owner'} or an admin can change this.` ``, can no longer be reached. `readOnly` requires `r` (line 809), so the `r ?` branch always runs.
