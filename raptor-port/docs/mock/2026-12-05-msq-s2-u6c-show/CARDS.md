# Cards 85–89 — Admin → Users, round 4 (5 Dec 26, an Opus 5.5 helper of chat 248)

The words exactly as `page-cards.json` puts them on the page (`page.html`, built by `page-build.mjs`), each card followed by a
"For the reviewer" note that stays off the page. Pictures: `PICTURES.md`.

v2, after the host's read (a fresh Fable read the first draft, cards 85–90): old 86 folded into 85's last line; old 87 is
now 86, the Filter tick only; old 89 is now 87; old 88 is now 88, a "shown" card; old 90 is now 89. Picture files keep their
first names (c87-*, c89-*, c90-* belong to cards 86, 87, 89 now) — `PICTURES.md` maps them.

## Left off the page, and why

- **F42** ("People · 0" with nothing under it in a list whose only men are moving): not a question. His D3303 (3 Dec) was ruled on this very case - "Mako, 150's admin and its only man, posting out on 4 Jan" - and D3166 lays the other squadron's list out "as its own page is". The walk saw exactly that (`E5-9-fold150-incoming-walkin.png`). The only-arriving case was not walked and follows mechanically from D3128 and D3166.
- **F48** (a man leaving one squadron who also holds access to another shows twice): not a question. The reading told to him with D2647 ("a man in two groups shows in both"), narrowed by D2652 N13 to once only while searching. The build does both; the counts add up (walker E E6).
- **F96** (the Post out sheet for "he's going to 149" offers only Overseas Sqn, Delete, SANS): not a question. His own words in D3164 (3 Dec): "No need for interim solution since no one is using the app yet and waiting for transfer to sqn button."
- **F64** settled, not asked (D3169 over D3098). **F67** (the "Users" entry keeps the search) dropped by the host as a builder's call told to him elsewhere. **F58 / H1** folded into 85's last line.

## 85. Another squadron’s list at the foot of Users: should it show where each leaving man is going, or only the date?

**Recommended: A, the date only.**

- **When:** Whenever an admin opens another squadron’s list at the foot of his Users while some of its men have a posting out still to come.
- **Example:** Mako (150’s admin) has no access to 142. At the foot of 150’s Users he opens “142”. Under Outgoing he sees Cinch (142’s pilot) “posting out 4 Jan · Overseas Sqn”, Ranger (142’s pilot) “posting out 20 Jan · SANS” and Piston (142’s pilot) “posting out 1 Feb · auto delete”.
- Your own example for this list, on 3 Dec, showed the date only: “posting out 16 Jul”.
- *Today, as built:* `c85-today-d.png` — Your PC, as built: Mako (150’s admin) sees where each of 142’s leaving men is going (ringed).
- **A (recommended)** — The date only, for everyone who opens another squadron’s list. “posting out 4 Jan”. Where he is going stays on his own squadron’s page.
  - *Picture:* `c85-a-d.png` — A, drawn: the same three men with the date only (ringed).
- **B** — As built: the date and where he is going, for everyone. The picture above.
- **C** — Where he is going only for an admin who has Plan or View of that squadron (and a master admin); the date only for everyone else.
- Whichever you pick, the list’s counts and order stay as they are; only the words on the tag change.
- Until you choose: as built, B.
- A man already past his date who stays with his squadron, such as one who became SANS, carries no mark in another squadron’s list, whichever you pick.

**For the reviewer** (off the page):

- Items: the walk's S1 (the fold's tag carries "· Overseas Sqn" where the 3 Dec drawing did not) and the security read's SEC-1 (the outcome shown to an admin with no right in that squadron) - one decision. Since the host's read it also carries, as its last line, the old card 86 (F58 with H1: a man past his date who stays - SANS-run, or a held last admin - carries no mark in another squadron's list).
- Sources: evidence sheet `docs/handpass/2026-12-04-msq-s2-u6c.md` §2 (D3166 and D3128 rows), §8 (E: S1, E1/E3/E4, E15), §14 (SEC-1); `docs/superpowers/briefs/2026-12-04-msq-s2-u6c-read-security.md` (SEC-1; C is its step 2, widened by the host to a master admin); walker E report; walker G report G11 / H1. His example "posting out 16 Jul": D3166 full row.
- Checked on the build of e5d20732a by `k-85.mjs`: Mako's account (`mako`) holds no grant in 142 or 149 (the `cards` world's grants read from the store); Cinch 4 Jan Overseas is the seed's; Ranger SANS 20 Jan 27 and Piston Delete 1 Feb 27 posted by Hunter's presses; the tags read "posting out 4 Jan · Overseas Sqn", "posting out 20 Jan · SANS", "posting out 1 Feb · auto delete". Ranger's row also reads "also views 150" (he holds View of 150 in the seed) - in the picture, not on the card.
- The last line rests on `k-86.mjs` (Condor SANS 5 Dec, the clock moved to 5 Dec: his own row "posted out 5 Dec · SANS", Hunter's fold row "Pilot · CAT OCU", no tag) and, for the held last admin, on walker G's old-build pictures H1-1 / H1-3 only. No picture of it on the page.
- Not checked: whether any other screen already tells an admin with no right in 142 where its men go (the security reader could not check Quals or Admin → Squadrons) - kept off the card.
- Pictures: c85-today-d.png (as built), c85-a-d.png (A drawn over the running page: each tag cut at " · "; the same place label as the today picture since v2).

## 86. Pressing Incoming from another Admin page with a Filter tick on: should the tick stay when it hides everyone there?

**Recommended: B, the ticks go.**

- **When:** An admin with a Filter tick on in Users goes to another Admin page, then presses People, Outgoing, Incoming or “From other squadrons” under Users. A few times a week.
- **Example:** Hunter (142’s admin) ticks “Pilots” in Users’ Filter, goes to Squadrons, then presses “Incoming”. 142’s one incoming man is a WSO: Basher (a WSO joining 142 on 14 Dec).
- **What he sees:** Users opens at Incoming with the tick still on (“Filter · 1”), and Incoming · 1 reads “Nobody matches.”
- You ruled on 3 Dec that pressing People, Outgoing, Incoming or “From other squadrons” from another Admin page clears the search. A tick was not part of that.
- *Today, as built:* `c87-tick-d.png` — Your PC, as built: Incoming pressed from Squadrons with “Pilots” ticked; the tick stays (ringed) and Incoming reads “Nobody matches.” (ringed).
- **A** — As built: the tick stays; he unticks it himself. The picture above.
- **B (recommended)** — The ticks go when they hide everyone in the group he pressed, as a bell tap already does for a man the ticks hide. Ticks that hide nobody there stay.
  - *Picture:* `c87-b-d.png` — B, drawn (the tick cleared by hand): Incoming shows Basher (a WSO joining 142 on 14 Dec), and “Filter” has no number (both ringed).
- Until you choose: as built, A.

**For the reviewer** (off the page):

- Item: F63 (a Filter tick, then a jump from another Admin page; settlement S4). The other half of the old card (F67, the "Users" entry keeps the search) is dropped by the host as a builder's call told to him elsewhere; F64 stays settled (D3169 later than D3098; built by the F-1 fix and re-walked).
- Sources: evidence sheet §2 D3169 row (SHOW HIM F63); walker F report F-5; scenarios S4. His 3 Dec ruling: D3169 full row. B's "as a bell tap already does for a man the ticks hide": D3005 / D3007 (a bell tap landing on a man a tick hides clears every tick) - not walked by me. B narrows that to the ticks that hide everyone in the pressed group (the host's wording).
- Checked on the build of e5d20732a by `k-87.mjs` (and walker F's own `f-s2.mjs` ONLY=f63,f67, re-run unchanged on that build): with "Pilots" ticked, Incoming pressed from Squadrons lands on Incoming, "Filter · 1", "Nobody matches."; with the tick cleared by hand, Incoming · 1 shows Basher "no sign-in · WSO · CAT IW · posting in 14 Dec" and the button reads "Filter". Basher's join date (14 Dec) is the seed's.
- Pictures: c87-tick-d.png (today, as built), c87-b-d.png (B drawn: a real screen - the tick cleared by hand and Incoming scrolled back into view - labelled "drawn").

## 87. A question card like “Delete Cobra?”: should a click elsewhere on the sheet close it?

**Recommended: A, close it.**

- **When:** An admin posting a man out picks Delete and presses Post out; the card “Delete …?” comes up and he changes his mind. Rare for this one; every question card in the app works the same way.
- **Example:** Hunter (142’s admin) posts Cobra (142’s pilot) out with Delete on 20 Jan. The card “Delete Cobra?” comes up. He clicks an empty part of the sheet, off the card.
- **What he sees:** The card stays up.
- Your rule of 4 Sep — a panel a tap opens closes on a tap outside it — points to A.
- *Today, as built:* `c89-today-d.png` — Your PC, as built: a click off the card (ringed); the card stays up (ringed).
- **A (recommended)** — A click anywhere off the card closes it, as a menu does. Nothing is deleted; Delete stays picked.
  - *Picture:* `c89-a-d.png` — A, drawn by pressing the card’s Cancel: the card gone, Delete still picked (ringed), nobody deleted.
- **B** — As built: the card stays up; its Cancel closes it.
- Whichever you pick applies to every question card of this kind in the app.
- Until you choose: as built, B.

**For the reviewer** (off the page):

- Item: [ASKCARD-TAP-OUTSIDE] (OUTSTANDING; walker D's D-card, reproduced by chat 246). Older than this change - every question card, main too.
- Sources: OUTSTANDING item (what closes the card: Cancel, Escape, another chip, a tap outside the whole sheet - kept off the card); evidence sheet §15 D-card row; his rule of 4 Sep 26, "a click-open popup closes on a click outside it" (raptor-port/CLAUDE.md, Standing UI rules) - the host's line says it points to A.
- Checked on e5d20732a: walker D's `d-s1b.mjs` re-run unchanged (the card stays up after a click on the sheet's blank right and its title; a click on the grid outside closes the sheet; store unchanged) and `k-89.mjs` (Cobra, Delete, 20 Jan 27: after the click on the blank part of the sheet the card is still up, Delete lit; after Cancel the card is gone, Delete lit, the sheet open, no note).
- The example uses a date ahead (20 Jan) so the card's words are not the known "On 4 Dec ... automatically" wording fault filed as [DELETE-TODAY-WORDS].
- Pictures: c89-today-d.png (as built), c89-a-d.png (A, drawn by pressing the card's Cancel - the state A's click would leave).

## 88. Shown, as promised on 3 Dec: picking another squadron on Users opens it at its top

- **When:** An admin who looks after more than one squadron is far down one squadron’s Users and picks another from the squadron button at the top left. Several times a week for such an admin.
- **Example:** Saber (master admin) is at the very foot of 142’s Users and picks 149.
- **What he sees:** 149’s Users opens at its top, with “People” lit under Users.
- *Picture:* `c88-a-d.png` — Your PC, as built: 149 picked from the squadron button (ringed); 149’s Users at its top, “People” lit (ringed).
- Nothing to decide. Say so if you would rather it opened somewhere else.

**For the reviewer** (off the page):

- Item: S5 - the builder's call (D3222: "The builder also looks at opening a picked squadron's Users at its top, not its end ... a builder's call, shown to him"). Card 75's taken-off line on the page promises "I will ... show you." A "shown" card since the host's read: no choices.
- Sources: evidence sheet §2 D3222 (75's A) row; walker F F75/F76; the fixes F-2 and P-F1 (§9) and N2 (§15). Walker F's `f-s4.mjs` ONLY=f75 re-run unchanged on e5d20732a: from 142's foot (y 3229) pick 149 → y 0, People lit.
- Checked by `k-88.mjs` on e5d20732a: Saber at 142's foot ("others" lit), picks 149 → y 0, "people" lit, the squadron button reading "149". The phone does the same since P-F1's fix (rewalk `P4-02-pick-149-rest.png`) - not said on the card.
- Picture: c88-a-d.png (cut from the window's left edge so the squadron button shows; the label under Admin's column). c88-b-d.png is no longer on the page.

## 89. A look on your iPhone: a finger on the “Delete …?” card must not pick SANS

- **When:** Next time you have the preview open on your iPhone. Two minutes.
- *Picture:* `c90-look-p.png` — Your iPhone’s size, on the practice set-up: the sheet of Forge (142’s pilot), the card up, where to put your finger (red circle), and what you should see after the tap.
- **Try:** On the Leave War, post a man out (any man, a date ahead, Overseas Sqn left picked). Tap one of his PO days: his sheet opens. Tap Delete: the card “Delete …?” comes up, covering SANS. Put your finger on the card’s words, where the red circle is in the picture.
- **You should see:** Delete stays picked and the card stays up. Press Cancel: the card goes, Overseas Sqn is lit again and SANS is not picked. (Before the fix, in the iPhone’s browser, that tap picked SANS and saved it.)
- Afterwards, “Undo post out” on his sheet puts him back.

**For the reviewer** (off the page):

- Item: the look card for P-F2 (WebKit: a finger on the armed card's words over SANS picked and saved SANS). Fixed red first ("the card answers a tap on its own words", `postout-date-delete.test.tsx`); WebKit re-checked 8 of 8 on c656af4e2 (§9) and again on e5d20732a by walker P's `p-probe3.mjs` re-run unchanged: WebKit and Chromium, four places each - Delete lit, card up, nothing under it picked.
- The host asked: does Cancel put Overseas Sqn back lit? Checked by `k-89p.mjs` (WebKit 402×874 ×3, touch, walker P's kit, on e5d20732a, the probe's road): his posting's sheet opened on "overseas"; Delete tapped → "delete" lit, card up; finger at the SANS chip's middle → "delete" lit, card up; the card's Cancel → "overseas" lit, card gone, the sheet still open, date 20 Dec. So yes.
- The steps follow the probe's own road: a man posted out by the one-day sheet, then a tap on one of his PO days opens his posting's sheet; Delete there raises the card at once. Not walked by me on his iPhone itself (only WebKit at its size) - the reason for the look. "Before the fix, in the iPhone's browser, that tap picked SANS": evidence sheet §15 P-F2.
- Picture: c90-look-p.png - walker P's `P1-7A-webkit-card-words.png` (after the tap at the SANS chip's middle, 112, 661) cut to the sheet, with the red circle and two caption lines drawn by `k-90.mjs`.
