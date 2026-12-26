# U5 re-walk after fix rounds 1 and 2 (a fresh Opus 5.5, frozen build of 9df141d5d; its final reply, saved by the host, 2 Dec 26)

Model: Opus 5.5 (claude-opus-5-5)

**Setup.** I served the frozen build `D:/wt/u5-dist-9df141d5d` on port 4785 with `vite preview --strictPort`. The bundle check confirmed `index-BgsJKOC5.js` on every world. I stopped the server at the end and port 4785 is free. I did not build anything, take the checks lock, commit or push, and I edited no app or test file.

I made fresh base worlds through the app's own presses on this build: desktop and phone `world`, plus `pu` and `fourout` on desktop and `pu` on phone. The U01 reads matched the scenario list on every page:
- 150's block went from 2 to 1 after Kestrel's None.
- 149 reads People · 10 and From other squadrons · 3.

Desktop runs on Chromium at 1536×864, scale 1.25. Phone runs on WebKit at 402 wide, scale 3, with touch; each phone tap is pictured as `<name>-tap.png` right after the lift, then settled. A day passing is a stand-in: the test browser's own clock is fast-forwarded to 00:00:01 of 3 Dec 26 (Singapore), which fires the app's midnight timer, and the page is brought to the front. Item 3 instead sets the clock with nothing fired. A note is read by polling `#toastEl` by id every 50 ms. That reader is proven: it caught "Refused nova@mail" in item 3 and "Hunter's row changed…" in U31-7.

Pictures are in `D:/wt/a232-u5/raptor-port/docs/img/handpass/2026-12-02-msq-s2-u5/rw/d/` and `…/rw/p/` (251 in all, under the names below). Logs are in `D:/wt/a232-u5/raptor-port/.tmp/n232-rw/`.

## 1. First line's gap with a squadron heading first (fix 1) — PASS, both sizes
- **Kestrel on 149 types `outlaw`:** "▾ 142 · 61 people" stands first at 18px (desktop and phone). Pictures `I1-d-149-outlaw.png`, `I1-p-149-outlaw.png`, and U39's `U39-149-outlaw.png` (d) and `U39/U39-8-outlaw.png` (p).
- **Saber on 142 types `rav`:** "▾ 149 · 10 people" first at 18px (desktop and phone). Pictures `I1-d-142-rav.png`, `I1-p-142-rav.png`.
- **With no search (RECORD), the same at both sizes and on both pages:**
  - "Waiting for access" sits 18px under the top row.
  - The rule's box to the first squadron fold's box is **14px**: the fold's own 12px margin plus the rule.
  - Fold to fold is **12px**.
  - After clearing the search the same figures came back. The fix's CSS only applies when People's list is empty and no rule stands above, so this gap is untouched. Pictures `I1-{d,p}-{149,142}-nosearch.png` and `-cleared.png`.
- **U39's whole table re-run.** Every first line is at 18px at both sizes: Waiting, People (osprey, saber on 142, mako on 150, outlaw as an own man on 142), the block for hun and rang, Pilots ticked + hun, Outgoing (rav), Incoming (heron), Archived (merlin), "Nobody matches." (149, 142, 150), and "▾ 142 · 61 people".
- **U39's RECORD rows:**
  - Add form open + hun, desktop: the form sits 10px under the top row, the rule 18px under the form, the block 24px under the rule.
  - Add form open + hun, phone: the rule is 18px under the form, the block 24px under the rule.
  - Request waiting + hun: Waiting at 18px, rule to block 24px (both sizes).
  - The groups with no search: each 24px below what is above it; headings 28px tall, folded too.

## 2. A row put away by his search follows its own man (fix A)
- **(a) PASS, desktop and phone.** Set-up: Osprey out from 3 Dec, no outcome; his row opened under Outgoing; sign-in changed to `osp9x`; `zzqq` typed ("Nobody matches."); midnight.
  - After clearing: his row is open on People reading "POSTED OUT 3 DEC", `osp9x` kept, no note, Outgoing gone, People · 10.
  - Pictures `I2a-{d,p}-1…6` (`-6-cleared`).
- **(b) RECORD, both sizes: a person cannot reach this road in one tab.**
  - **As briefed** (row open on People, typed, `zzqq`, posted out SANS 4 Jan on the Leave War, back, cleared): the row comes back closed, the typing gone, no note. Osprey is correctly under Outgoing. Pictures `I2b-{d,p}-1…5`.
  - **The posting is not the cause.** Controls with nothing posted, desktop: leaving Admin → Users for the Leave War and coming back closes an open row and clears the search, silently, with or without `zzqq` (`P2b-c1-*`, `P2b-c2-*`). On the phone the Users section itself is closed on return.
  - **The other roads:**
    - The top bar's Undo is greyed on Admin → Users. Its words: "Adding, archiving or restoring a person, and a posting, aren't undone here — use Restore, Delete or the posting sheet's own Undo…" (`P2b-c4-1-zzqq.png`).
    - Posting from a second tab of the same browser: tab 1 never learns of it. Cleared, the row is open on People with `osp9x`, Osprey still drawn on People (`P2b-c3-1…4`). Tabs share no live data; sign-in is per tab (tab 2 started signed out).
  - So the only same-tab road that moves an own man under a hidden row is midnight, walked in (a) and (c).
  - **Lead, to check (not a finding):** leaving Admin → Users for another page drops an open row's typing with no note. D2825 rules exactly that for a squadron pick or a member-view switch; I did not find a ruling naming a page change.
- **(c) PASS, desktop and phone.** Heron archived, restored with a post-in of 3 Dec; his row opened under Incoming; `wkheron@mail` typed in the sign-in box; `zzqq`; midnight. After clearing: open on People, no tag, typing kept, no note, Incoming gone. Pictures `I2c-{d,p}-1…5`.

## 3. Another control's press after the day moved (fix B), desktop — PASS
Set-up:
- Nova's request was made on the sign-in screen.
- Osprey out from 3 Dec; his row opened under Outgoing with `osp9x`.
- The page clock was set to 00:00:01 3 Dec with nothing fired. The page had not redrawn: Osprey was still under "▾ Outgoing · 1", People · 9.

Pressing Refuse:
- No confirm card. The note "Refused nova@mail" shows and the line reads "Nobody is waiting for access.".
- Osprey's row is open on People ("POSTED OUT 3 DEC"), `osp9x` kept, no Osprey note, Outgoing gone, People · 10.
- Pictures `I3-d-2-before-clock.png`, `I3-d-3-clock-set-nothing-redrawn.png`, `I3-d-4-after-refuse.png`, `I3-d-5-after-refuse-viewport.png`.

## 4. Nothing loosened for another squadron's man
U31 steps 1–8 were re-run with the first walk's script, desktop:
- **U31-1 PASS.** Open on People, Role Admin kept, no note, Outgoing gone; after Cancel and reopen the Role is Member.
- **U31-2 PASS.** Shrike's typing kept; his line reads "posted out 3 Dec · SANS".
- **U31-3, with the note.** Raven's row closes with "Raven's row changed while it was open, so nothing was saved. Open it again."; "▸ Archived · 1"; his archived row reads "Archived 3 Dec 26 by his posting (Overseas Sqn)".
- **U31-4, silent.** Walkone closes with no note, is gone from every list, and his sign-in lands on "Request access… You're not on the squadron's list yet".
- **U31-5 PASS.** Heron's row is open on People, no tag, typing kept, no note.
- **U31-6 RECORD.** Clock set, nothing fired: Save refused with "Osprey's row changed…", nothing written (badge still Member).
- **U31-7, with the note.** "Hunter's row changed while it was open…"; block "· 2" (Saber only); "▸ 142 · 60 people".
- **U31-7's bell, opened by its own button** (`rw-u31-7bell.mjs`): "Hunter · Thu 3 Dec · Plan of 149 ended: posted out overseas". Picture `U31-7-bell-open.png`.
- **U31-8a and 8b PASS.**
- Pictures `U31-*`.

**Kestrel with Hunter's block row open while Saber takes his Plan — RECORD, and a lead to check:**
- Kestrel opened Hunter's row in "From other squadrons" and picked View.
- In a second tab of the same browser, Saber on 142 set Hunter's 149 to None and saved ("Saved"). After a reload of that tab, Hunter's 149 reads None.
- **(A) Kestrel's tab brought to the front:** unchanged (block · 3, Hunter's row open). Save pressed → "Saved", no note.
- After Kestrel's reload, Hunter is under "View only · 2 people" with **View of 149**. Kestrel's View, chosen on a screen that never learned of Saber's None, was written over it.
- R8a's refusal is never reached because tab 1 never re-reads the stored data. This is the same no-sync-between-tabs as item 2(b).
- The result is a right Kestrel is entitled to give, so it is not shown to be a loosening. I did not check whether his Save writes back only Hunter or his tab's whole copy over Saber's other changes.
- Pictures `I4b-a-1…7` (`-7-kestrel-viewonly-hunter-open.png`).
- **(B) Kestrel's tab reloaded instead:** the reload signed him out. Signed in again: block · 2 (Saber), "View only · 1 person" (Ranger), Hunter gone from 149's page. Pictures `I4b-b-1…4`.

## 5. Plain-user round — PASS, both sizes (pu world, Kestrel on 149)
- Each group heading pressed twice, and each opened and closed again: Outgoing, Incoming, the block, View only, Archived.
- A row opened and Cancelled in each place: People (Condor), Outgoing (Raven), Incoming (Heron), block (Hunter), View only (Ranger), Archived (Merlin). Each Cancel closed the row with no note.
- "+ Add a person" then Cancel: the form opens and closes.
- Filter → Pilots (4 on People) → Clear: no ticks left.
- `hun` typed shows Hunter only; cleared.
- The page read before and after: the same 24 lines, none moved or lost.
- Pictures `I5-d-*` and `I5-p-*` (phone with a `-tap` picture for each tap).

## Errors
No console errors, page errors or 4xx in any run, at either size. One script of mine stopped on its own press: c4 tried to click the greyed Undo. That was my script, not the app.

**Walk:** 251 pictures · 5 items walked (1–5; item 2 at both sizes, item 3 desktop, item 4 desktop) · 0 open findings. Two leads to check, neither a finding:
- (i) Leaving Admin → Users for another page drops an open row's typing silently.
- (ii) Two tabs of one browser don't see each other's changes: Kestrel's stale Save gave Hunter View of 149 after Saber's None.

## Scripts
All in `D:/wt/a232-u5/raptor-port/scripts/handpass/n232/rw/`.
- **Copies of the first walk's scripts**, pointed at port 4785, `index-BgsJKOC5.js`, `rw/{d,p}` and `.tmp/n232-rw/{d,p}` by `rw-fix.mjs`: `e-lib.mjs`, `e-more.mjs`, `e-world.mjs`, `e-stage.mjs` (`pu,fourout`), `e-day.mjs` (`u31`), `e-u39.mjs` (`u39`), `q-lib.mjs`, `q-world.mjs`, `q-stage.mjs` (`pu`), `q-u39.mjs`.
- **New:**
  - `rw-item1.mjs` — item 1, both sizes.
  - `rw-item23.mjs` — `d2a,d2b,d2c,p2a,p2b,p2c,d3`.
  - `rw-probe2b.mjs` — `c1,c2,c3,c4`.
  - `rw-item4b.mjs` — `a,b`.
  - `rw-u31-7bell.mjs`.
  - `rw-item5.mjs` — `d,p`.
- Run each from `raptor-port/` with the server up on 4785. `grep "HP_SHOTS =\|LW_OUT ="` prints nothing: the folders are set by the libraries' own lines.
