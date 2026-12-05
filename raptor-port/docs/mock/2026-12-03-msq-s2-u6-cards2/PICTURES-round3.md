# Pictures for cards 84, 80 (A) and 83 — 3 Dec 26

All the files are in `C:/Users/User/projects/Raptor-s238/raptor-port/docs/mock/2026-12-03-msq-s2-u6-cards2/` (branch `claude/msq-s2-users-685735`). Nothing is committed and nothing under `raptor-port/src` was touched. Every drawing script ran through `k-run.sh`, under the checks lock, and released it. The frozen build was `04d3d97a1` (`index-BiAznLCM.js`). I opened every picture listed below and checked that it shows what this report says.

Not mine: `page-build.mjs` in that folder was already modified in the worktree. I did not touch it.

## Card 84: another squadron's section laid out People / Outgoing / Incoming

**Script:** `k-84.mjs`. **Facts:** `c84.txt`.

**World and day:** world `cards`. The day is as it is (3 Dec 26). The clock was not moved.

**Set-up, by presses:**
- Kestrel (149's admin, `ad9`) posted Harrier (149's pilot) out of 149 on the Leave War's posting sheet, with nothing else picked, for 16 Jul 27. The sheet read "On 16 Jul: off the manpower, nothing else." This gives the man leaving on a date still to come. I chose Harrier and 16 Jul so this card matches card 76.
- The man arriving was already in the demo data: Heron (149's WSO), joining 149 on 14 Dec.

**149's own page as built, after the posting** (Kestrel signed in):
- "People · 8": Condor, Falcon, Gannet, Kestrel, Merlin, Osprey, Raven, Shrike.
- "▾ Outgoing · 1": Harrier, tagged "posting out 16 Jul".
- "▾ Incoming · 1": Heron, tagged "posting in 14 Dec".

**Who signed in for the pictures:** Hunter (142's admin, `ad2`), on 142's Admin → Users, with "149" opened at the foot. 142's own headings: People · 59, Outgoing · 1, Incoming · 1, From other squadrons · 1.

**How the desk pictures are taken:** each is the whole section in one picture. The section is taller than his PC's window, so it is a full-page capture cut to the section. The rings are placed on the page itself.

**Pictures:**
- **c84-asbuilt-d.png / c84-asbuilt-p.png** — "▾ 149 · 9 people" opened, as built: one list of ten names. Ringed: the heading, Harrier's row (untagged), and Heron's row (tagged "POSTING IN 14 DEC").
  - On the phone the page cannot scroll further, so the heading sits a little below the search band. All ten rows and "▸ 150 · 1 person" are in sight.
- **c84-a-d.png / c84-a-p.png** — the new way, drawn by script. The heading is unchanged: "▾ 149 · 9 people". Under it, in order:
  - "PEOPLE · 8" over the eight staying.
  - "▾ OUTGOING · 1" over Harrier, carrying "POSTING OUT 16 JUL".
  - "▾ INCOMING · 1" over Heron, carrying "POSTING IN 14 DEC".
  - The three sub-headings are ringed. The phone picture shows the whole section in one screen, with "▸ 150 · 1 person" below it.

**What is drawn, not built** (all in the app's own markup):
- 149's own page's People heading, used inside a copy of the app's own group frame so it gets a group's spacing.
- 149's own page's Outgoing and Incoming group frames and their "▾" headings.
- Harrier's tag, copied whole from his row on 149's own page.
- Heron's tag, swapped for the one on his Incoming row on 149's own page. It is the same tag, the same words.
- The fold's own rows were moved into these groups, not redrawn.

**A clash in the brief — please choose:** the brief asked for the arriving man "dated as the app dates an Incoming row on its own squadron page" and also "the 'Posting in' tag removed". On 149's own page, the Incoming row is dated by exactly that tag. So the main A pictures keep it, as the own page does. In case the other reading was meant, I also made:
- **c84-a2-d.png / c84-a2-p.png** — the same as A, but Heron's row has no tag ("WSO · CAT A" only).

**No section with nobody moving exists in this world.** The brief suggested 150, but 150's only man, Mako (its admin), stands under "Outgoing · 1" on 150's own page. His tag reads "posting out 4 Jan · Overseas Sqn" and its People reads 0. So 150 does not stay as it is today under the new way, and I did not put 150 "as today" under 149 in c84-a-d. Instead I made an extra:
- **c84-a150-d.png** — "▾ 150 · 1 person" drawn the new way: "PEOPLE · 0" with nobody under it, then "▾ OUTGOING · 1" over Mako with "POSTING OUT 4 JAN · OVERSEAS SQN". This shows what an empty People heading looks like.
- To show a section with nobody moving, one would have to be staged first: for example, a squadron whose men are all staying. I did not stage one.

**A man moving between 142 and 149: none exists in this world, so none is drawn.**
- 142's Outgoing is Cinch, "posting out 4 Jan · Overseas Sqn" — leaving for Overseas Sqn, not 149.
- 142's Incoming is Basher, "posting in 14 Dec" — returning to 142. He is in no other squadron's list.
- 149's Incoming is Heron, "posting in 14 Dec". He appears only in 149's list. On 142's page he shows only inside the "149" fold, never in 142's own groups.
- No name appears in both 142's list and 149's.
- 142's From other squadrons holds one person (View only), not a man moving.
- Transfer is not built, so a move from 142 to 149 could only be recorded as a posting out with nothing picked. I did not make one, because the brief said to draw it only if one exists.

## Card 80: choice A drawn, and the as-built phone picture

**Script:** `k-80a.mjs`. **Facts:** `c80a.txt`.

**World and day:** world `world` as laid, the same as the existing `c80-*-d.png`. The day is 3 Dec 26.

**Who signed in:** Hunter (`ad2`). No press was made but signing in and opening pages.

**The situation:** Torch (142's pilot) has stood posted out since 13 Jan with nothing else picked (demo data). As built, he is under People with the tag "posted out 13 Jan". The numbers as built: People · 61, the list under Users reads "People 61 / From other squadrons 0", and Squadrons reads "142 · 60 people".

**Pictures:**
- **c80-asbuilt-p.png** — his iPhone, as built. The jump row stays at the top and reads "People 61 | Others 0"; People is lit and ringed. Torch's row, under People with "POSTED OUT 13 JAN", is ringed. There is no Outgoing button.
- **c80-a-users-d.png** — his PC, A drawn:
  - The list under Users reads "People 60 / Outgoing 1 / From other squadrons 0". People and Outgoing are ringed together.
  - Outgoing is drawn lit, because the Outgoing group is the part of the page in view. On world `cards` the app lights the line that follows the view.
  - On the right is "▾ OUTGOING · 1" with Torch under it, keeping "POSTED OUT 13 JAN", ringed. Below it are "▾ From other squadrons" and the 149 and 150 folds.
  - The page's "People · 61" heading is drawn as "People · 60", but it sits 60 rows higher, so it is not in this picture. The People number in sight is the line under Users.
- **c80-a-users-p.png** — his iPhone, A drawn. The jump row reads "People 60 | Outgoing 1 | Others 0", with Outgoing lit; People and Outgoing are ringed. "▾ OUTGOING · 1" with Torch and his tag is ringed below.
- **c80-a-squadrons-d.png** — the same screen as `c80-squadrons-d.png`: Admin → Squadrons. The list under Users reads "People 60 / Outgoing 1 / From other squadrons 0", with no line lit, as on the as-built Squadrons screen. "People 60" is ringed, and so is "142 · Home base · 60 people". 149 reads 10 people and 150 reads 1 person.

**What is drawn, not built:**
- Torch's own row, moved by script into the app's own Outgoing group markup. That markup was read from 142's page on world `cards` (Cinch's group there) by the read-only `k-look.mjs` and saved to `.tmp/u6-cards2/look.json`; `k-80a.mjs` needs that file. The group is placed where the app places Outgoing: after People's list, before "From other squadrons".
- The People heading's 61 changed to 60.
- The Outgoing line under Users, and the Outgoing button on the phone, cloned from the app's own markup on world `cards`, with the count set to 1 and People's number to 60.
- The lit mark on Outgoing (Users pages only).

## Card 83: the two pictures remade

**Script:** `k-compose.mjs` v2. **Facts:** `c83.txt`. The file names are unchanged (overwritten).

- **c83-pc.png** — now one pair only: "The list under Users", the 2 Dec picture against the app as built. The Heron "posting in 14 Dec" pair is dropped. The as-built side has a teal dashed ring round the list and the Users box's foot, from just above "People 59" to the box's bottom; the built box is shorter and the list sits higher.
- **c83-phone.png** — two pairs:
  - "At the top: '+ Add a person' under the jump buttons": the as-built side is ringed round the gap under the jump buttons and the "+ Add a person" button.
  - "Scrolled: the search row under the top bar": the as-built side is ringed round the gap under the top bar and the search row.
  - The stray ring is removed. The 2 Dec picture on the left of the last pair carried its own ring round the jump buttons, drawn for its 2 Dec question. Its teal pixels, only in the strip round the jump row, are painted with the band's own colour round them, and nothing else in that picture changed. The left side now shows no ring.
- **How the rings are placed:** from the drawing check's own measure of each built part (`drawcheck/report.json`). Each pair is cut to the same place on both sides, with no measures written on the pictures.

## Scripts added (all in the cards folder)

- `k-84probe.mjs` and `k-look.mjs` — read only. They wrote `.tmp/u6-cards2/probe84-cards.json` and `look.json`.
- `k-84.mjs` — card 84.
- `k-80a.mjs` — card 80 A.
- `k-compose.mjs` — edited.
