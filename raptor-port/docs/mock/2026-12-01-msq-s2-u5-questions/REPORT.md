# U5's questions 56–61: the drawings on the running app (chat 230, 1 Dec 26)

Drawn by a fresh helper, **Opus 5.5** (brief: chat 230's `u5-draw-brief.md`, scratchpad). Nothing in `src/` changed. No
commit, no push, no checks lock, no build. Saved here by the host (chat 230) from the helper's hand-back, word for word
below the line; the helper could not write the file itself. The host opened the deciding pictures (q56-rec, q58-rec/alt,
q59-rec/alt, q60-rec, q61-rec/alt) and cut the phone pictures for the questions page to the outlined part (`page/`,
2x; script: chat 230's scratchpad `tight.py`; the desktop crops copied as made).

---

**Who was signed in:** **Kestrel** (149's admin, sign-in ad9) on 149's Admin → Users for every picture except `q00`. The
folded empty block (`q00`) is on 142's page, signed in as **Saber** (master admin, home 142) with 142 picked. It is the
only page in this world with nobody from another squadron: 149's block always holds Saber, because he is a master admin
of 142.

## How it was made
- **The build:** the one already in `raptor-port/dist` (bundle `index-yuCbIPaE.js`, built 14:25), served on 4746. The
  branch's last commit ([MSQ-S2-FILTER-CLIPPED], 14:31) is newer than this build; no picture shows the Filter panel open,
  so that fix does not show either way.
- **The kit** was copied from chat 224's; the originals are untouched. `u5-lib.mjs`: the new bundle, `.tmp/u5-draw`, and
  the desktop at deviceScaleFactor 1.25. `u5-world.mjs`: the base world, unchanged (150 made, Mako added, Hunter Plan 149
  / View 150, Ranger View 149 / 150). `u5-draw-lib.mjs`.
- **Worlds, made only by presses** (`u5-stage.mjs`, Kestrel signed in):
  - `base2`: Kestrel gives Mako View of 149 (150's fold → Mako → View → Save, note "Saved"). The block then reads as
    s2-23 does: Hunter and Saber named, "View only · 2 people", "· 4".
  - `out3`: three postings through the Leave War's posting sheet (his cell today → more actions → Post out → outcome →
    the date picked on the sheet's own calendar): Raven, Overseas Sqn, 4 Jan ("On 4 Jan: archived."); Shrike, SANS, 11
    Jan; Merlin, auto delete, 18 Jan (the app asks twice). Heron archived by his row's Archive, then restored from
    "▸ Archived" with post-in Mon 14 Dec 26 ("Heron restored — he'll be asked to check his quals and CAT"). 149's People
    rows then wear the four amber tags exactly as s2-23 shows them.
  - `out2`: Raven and Shrike only.
  - `self`: Osprey SANS 11 Jan; Kestrel himself posting out 18 Jan with no outcome chosen. The sheet read "On 18 Jan: off
    the manpower, nothing else." and did not refuse, although he is the last admin.
- **Each picture** is a fresh context: real presses (a fold, a row, View, Filter ticks, a search set through the box's own
  input event); one drawing (`u5-build.mjs`); the kit's teal dashed ring (2px #0D9488); the listing, read back; the
  picture and its crop.
- **Sizes:** desktop Chromium 1536×864 at 1.25 (1920×1080). Phone WebKit 402×874, touch, 3x (1206×2622). Crops are
  full-page clips, so a tall region stays whole and the top bar stays out.
- **Re-run:** `u5-world.mjs` → `u5-stage.mjs` → `u5-draw.mjs [d|p|d,p] [q56,…,q00]`, from `raptor-port/`, with the build
  served on 4746. Read-only helpers: `u5-tree.mjs`, `u5-probe.mjs`, `u5-explore.mjs`. The drawing check: `u5-measure.py`.
  The staged worlds and logs are in `raptor-port/.tmp/u5-draw/` (untracked).

## The one drawing
- **Rows are clones of the man's own row on the page.** The group's face is his People row with parts removed: the dots,
  the role badge, the sign-in name and "no sign-in". His amber tag and "you" stay as the app drew them. A block row is his
  short row: People's for Hunter; his fold's for Saber, Ranger and Mako (the fold opened by a press, then folded again).
  The grey number is a clone of the page's own. An opened row in a group is a clone of the row the app opened.
- **Other cloned pieces:** the list (a shallow clone of People's list); "View only" (a clone of a squadron fold's pill);
  "Nobody matches." (a clone of People's own line, its id removed, so there is never a second `#accNoMatch`); q60's
  Showing line (a clone with its numbers changed).
- **Hidden with display:none:** Hunter's People row (R3: a Plan holder leaves People); in the search frames, every part
  with no match.
- **The one place a style is written:** the heading block, built exactly as the approved drawings built it (n191
  `draw-s2-lib.mjs` build()): a clone of People's `h4.adm-sub` holding a plain fold button; the fold mark 12px wide with
  6px after it; min-height 28; the group 24px below what is above it; the heading 2px above its list (0 when folded);
  R7's 18px gap when a heading stands first under the top row (q59). The app has no node for these, and the brief asks
  the gaps to match s2-23.

## The pictures (`q<n>-<rec|alt>-<d|p>[-crop].png`, listing `.txt`)
| File | What it shows | How it was made |
|---|---|---|
| q56-rec | Heron's row open under "▾ Incoming · 1"; his People row closed (both ringed) | opened in People by a press, the opened row cloned, then closed by a press |
| q56-alt | Heron open in People; his Incoming row plain and closed | press, then group drawn |
| q57-rec | "▾ Outgoing · 3": Raven, Shrike, Merlin (by date) | postings pressed, group drawn |
| q57-alt | the same three A to Z: Merlin, Raven, Shrike | as rec |
| q58-rec | "▾ Outgoing · 2": Osprey "Pilot · CAT A" with the SANS tag; Kestrel "Pilot · CAT IP" with his tag and "you"; no sign-in, dots or badge | postings pressed, rows drawn |
| q58-alt | the same two with their whole People face (sign-in, dots, MEMBER / ADMIN badge, "you"). On the phone, People rows carry "· Member" / "· Admin" as words, with no badge | as rec |
| q59-rec | "Hun" typed: only "▾ From other squadrons · 4", Hunter's row open there, View picked, Save and Cancel | "▸ 142" opened, Hunter pressed, View pressed and not saved, search set; the opened row cloned into the block |
| q59-rec2 | search cleared: Hunter's row open again in "▾ 142" with View picked. The app itself; that row is not drawn | real |
| q59-alt | "Hun" typed: the block alone, Hunter's block row closed; "▸ 142" hidden with his open row held out of sight | same presses as rec |
| q60-rec | "Pilots" ticked, no search: "Filter · 1" lit (ringed); "▾ Outgoing · 2" with "Nobody matches." under it; "▸ View only · 2 people" kept | ticks pressed, group drawn |
| q60-alt | the same, the heading with nothing under it | as rec |
| q61-rec | "Rav" typed: "▾ Outgoing · 3" open on Raven alone | search set, group drawn |
| q61-alt | "Rav" typed: "▸ Outgoing · 3" folded, heading and count shown | as rec |
| q00-empty-fold | 142's page: "▸ From other squadrons" folded, no count, its line hidden, above "▸ 149" and "▸ 150" | Saber on 142, heading drawn |

## Drawn on the running app: where the app differs from U5's brief or from s2-23
1. **The drawing check (D1494): nothing is off by more than about 2px.** Approved drawing vs this drawing, in CSS px.
   Desktop: heading band 54.0 vs 53.6; heading words +34.5 vs +34.4; row 50.0 vs 49.6; the tag's right end 280.5 / 262.5
   / 220.5 vs 280.8 / 263.2 / 220.8; the gap from People's last rule to Outgoing's rule 55.0 vs 55.2. Phone: heading band
   54.0 vs 54.0; row 46 vs 46; tag top +28 vs +28; tag 86.0–244.5 vs 86.3–245.7 (the 1.2px from a space the approved
   drawing typed before its tag; the clone keeps the app's own row, which has none). The folded heading: 70.0 in j6-fold
   vs 68.8 in q00. The search frame: the block heading's words stand about 7px nearer the top row than in s2-06, because
   R7 / D3004 (18px first-line gap) is later than that drawing. This stands.
2. **No jump buttons.** s2-23's left-column entries and the phone's jump buttons are U6's and are not drawn.
3. **Counts:** "▸ 142 · 61 people" and "▸ 150 · 1 person" (s2-23 shows 60 and 3 — a different world). "· 4" and "View
   only · 2 people" match only because Mako was given View of 149.
4. **q56: the opened Incoming row wears People's whole opened face** (dots, "no sign-in · WSO · CAT A", the tag, the
   editor). This follows the brief's "today's opened-row look, cloned" and R4's "opens his own row as People opens it —
   the whole row". The other reading, the group's short face with the editor under it, is not drawn.
5. **q59: the opened row in the block carries the grey "142"**, added to the clone; the app's opened fold row has none.
   The app's opened short row has an empty band of about 30px between his line and "149 None View Plan" — the app's own
   look; q59-rec2 shows it in the fold too. On the phone the opened card runs a few px wider than the group, again the
   app's own look.
6. **q59-rec2: "▾ 142" is not in the same picture as Hunter's row.** 22 rows stand between them. The `.txt` listing
   shows "▾ 142 · 61 people" above and his row open with "149:View".
7. **q61-rec: People shows Raven too.** This follows D2730 Q7 / R6 (a man who is leaving shows in People and in Outgoing
   while searching). The brief's "every other group hidden" read as every group with no match.
8. **q60: People's own "Nobody matches." was taken from the page while "Personnel" was ticked** (149 has none), then
   unticked. The page holds that line only while People is empty.
9. **Kestrel's own posting out was saved with no refusal.** D306 holds a last admin's posting only on its date.
10. **142 shows Torch with "posted out 13 Jan"**, a past posting in the demo data. R4 keeps "posted out" out of
    Outgoing, so 142 has no Outgoing; this is consistent.
11. **Console:** no console error, page error or failed request in any session.

## Anything the app showed that the brief does not expect
- On the phone, People rows give the role in words ("ad9 · Admin · Pilot · CAT IP") and put the tag on its own line. The
  group's shorter rows keep the tag on the seat line, as s2-23-p shows.
- 149's People list shows Hunter (142's admin, Plan of 149) as a short row today. Every picture hides him (R3).

## Redraw of 56 (transfer) — his ask, 1 Dec 26 ("Like the other sqn" → "Ok redraw")

His question on the first 56: does an admin need to give a sign-in to a man from another squadron? No — a transferred
man brings his sign-in (D2163), a man back from overseas has his account switched back on (Enable); Heron showed
"Give sign-in" only because the demo's Heron never had one. The card's words: an Opus draft from those facts, reviewed
and adjusted by a fresh Fable 5.2 (D2441). Saved by the host from the same helper's hand-back:
- **The man:** Viper, a 142 Pilot, CAT B, sign-in "viper", Member, with no access to 149. No 142 man with a sign-in lacked
  access to 149 (Saber is master admin, Hunter holds Plan 149, Ranger holds View 149), so he was added by presses as
  Saber on 142's Admin → Users, "+ Add a person" (`u5-stage-tr.mjs`).
- **The world:** base2 plus Viper. Heron is never restored, so nothing in 149 is outgoing and Heron is not in the scene.
  Kestrel is signed in on 149's Admin → Users.
- **His row:** the block's short row ("Viper", the grey "142", "Pilot · CAT B") plus the app's own amber tag "POSTING IN
  14 DEC", Heron's tag cloned from the out3 world. No new words.
- **q56t-rec-{d,p} (A):** his opened row, opened by a real press inside "▸ 142" and closed again after cloning: "149 None
  View Plan", None picked, Plan greyed, "Plan is for admins only." and Save / Cancel, under "▾ INCOMING · 1", ringed.
- **q56t-alt-{d,p} (B):** the same page with his Incoming row closed and plain, ringed. The old q56 files are kept.
- **Odd 1, the tag gap:** a block's short row has no gap and no rule for a tag, so the tag would touch "CAT B"; the
  clone's line takes the People line's spacing back. U5 will need a rule for this.
- **Odd 2:** 142's fold now counts 62 people (Viper added). Hunter stays hidden from People (R3). On the phone, the
  opened card is a few pixels wider than the group — the app's own look.
- Scripts: `u5-stage-tr.mjs`, `u5-draw-tr.mjs`; `u5-build.mjs` changed to clone the tag. Page v2 publishes these.


## Redraw under D3081 — his "one place", 1 Dec 26 (page v3; card 58 withdrawn)

Saved by the host from the same helper's hand-back (script `u5-draw-d3081.mjs`; `u5-build.mjs` gained a People-count
clone — the app's heading hidden, a copy with its number changed):
- **The rule drawn:** a man with a posting out set stands only under Outgoing, a man arriving only under Incoming, never
  in People as well; his row there is his full People row, cloned whole (sign-in or "no sign-in", both dots, badge,
  amber tag, "you"); People's count leaves him out; a search finds him once.
- **q57-rec1 / q57-alt1 (out3):** "People · 6" — Condor, Falcon, Gannet, Harrier, Kestrel, Osprey. Raven, Shrike, Merlin
  only under "▾ Outgoing · 3", by date (rec1) and A to Z (alt1); Heron, whose post-in date of 14 Dec is ahead, only under
  "▾ Incoming · 1" (Incoming too, his "One place" to "One place (Incoming too)"). The count is 6, not the 7 the ruling's
  example gave: that example counted only the three going out. Outgoing ringed.
- **q60-rec1 / q60-alt1 (out2, Pilots ticked):** "Filter · 1"; "People · 8"; "Showing 5 of 8" (the app's own line, its
  numbers changed from "6 of 11" to People alone: Hunter out by R3, the two leavers out). Pilots shown: Condor, Harrier,
  Kestrel, Merlin, Osprey. rec1 "▾ Outgoing · 2" with "Nobody matches." (People's own line, cloned); alt1 nothing under it.
- **q61-rec1 / q61-alt1 (out3, Outgoing folded by hand, then "Rav"):** People has no match, so it is not drawn at all —
  U4's search rule as built ("Nobody matches." only when nothing on the page matches; Raven matches under Outgoing).
  Outgoing stands first under the top row (R7's 18px). rec1 open on Raven's full row; alt1 "▸ Outgoing · 3" folded, the
  only thing under the top row.
- **Odd:** in alt1 the search shows no name until Outgoing is opened; the heading keeps its full count (3) while
  searching, as in the first drawing; on the phone a full row's amber tag takes a third line, as People's row does.
