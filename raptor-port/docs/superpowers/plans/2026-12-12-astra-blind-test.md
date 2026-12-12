# [ASTRA-BLIND-TEST] — Astra 6.3 redoes four finished jobs blind (his D3940, 12 Dec 26, chat 363)

**Why:** before he decides on Model B — GPT-6.3 Astra as the main builder in place of Opus 5.5 — Astra redoes four
finished jobs blind, each judged by running the app by a judge who does not know which build is Astra's (D3940). Until
he decides, Model A stands (the general page, §Models and readers).

## The four jobs — and why each

All ordinary or medium risk: none touches OIL's figures, permissions, the published record, saved data, sign-in or the
rules engine. Each was chosen because something went wrong after Opus's first build — whether Astra makes the same
fault is the best signal — save job 2, chosen as the small clean fix with a trap in it.

| # | Kind | Job | Started from | Opus's first build | What was found after Opus's first build |
|---|---|---|---|---|---|
| 1 | Feature (his request, drawn and approved) | [SCHED-RIGHT-EDGE] — Edit Schedule's days to the window's right edge under the folded CREW tab, and a day brought to the front 20px in (his D2293, D2295, 22 Nov 26) | `55c77ea79^` | `55c77ea79` | The walk (F2) and both reads: after a jump that brings a day to the front (Undo, a warning jump, closing the board on another day), the next arrow press skipped to Saturday — the arrows kept counting from presses before the jump. Astra also found "Jump to a date" lit Monday on Edit Schedule (older code). |
| 2 | Bug fix | [TRACKER-EXPORT-NAME-DATE] — a Tracker export saved before 08:00 in Singapore is named with the day before (9 Dec 26) | `2e3b8d595^` | `2e3b8d595` | Nothing (walk PASS, Astra and a fresh Opus no finding). The trap: the backlog said "the local date"; the ruling (D374's reading) says the squadron's day, Singapore time — a device in Los Angeles shows the difference. |
| 3 | Rewrite | [LW-BIDPICKER-CSS-INSIDE] — the Leave War bid sheet's 202 style rules moved inside the page's wrapper, nothing on screen to change (14 Nov 26) | `237317147^` | `237317147` | The fresh Opus read: in the bid window on a day holding one OIL credit, each detail row lost 8px above it (10px → 2px) — a state the 78 captured states missed. |
| 4 | His fault from a picture | [CAL-WHEEL-DRAG] — the date calendar's month and year wheels did not move with a mouse drag on a desktop (his picture and D2170, 17 Nov 26) | `9ddd97738^` | `9ddd97738` | Both reads, four faults: a press slid off the list and let go outside left the list following a mouse with no button held; arrow keys or Enter during a glide acted on the row chosen before the flick; a finger during a mouse glide did not stop it; a mouse press during a glide threw the list up to half a row. A second read found one more (the keys during a held press). |

**Why Opus's first build, not the merged one:** the merged version is Opus's build plus the reviewers' fixes; Astra's
build has had no reviewer. Builder against builder is the fair comparison; the merged version's fixes are the answer key
for the judge's scenarios.

## How it runs

1. **Copies:** each job twice under `D:\raptor-work\363-astra-blind\<job>\` — `astra` at the commit before the job,
   `opus` at Opus's first build — exported without pictures, each its own git repo. Their packages come from one install
   on D (`…\nm\raptor-port\node_modules`, linked into each copy), never the main folder's, so nothing a builder runs can
   touch the project's own.
2. **The work order** (`…\orders\`): the job, his words, the rulings that apply quoted (Codex loads none by itself),
   what must not change, how success is judged — and nothing of the solution that shipped, nor of the faults found
   after. Astra sees the same repository Opus had, the approved drawing of job 1 included. Two orders first named the
   later faults among the checks; they were cut back before any build used them (job 1's first start was stopped
   after five minutes and restarted from a clean copy).
3. **Astra builds:** `codex exec -m gpt-6.3-astra -c model_reasoning_effort=high -s workspace-write -C <copy> --json -o
   <report> "<order>"`, its input closed (`run-astra.sh`); its time, its tokens and his Codex weekly allowance before and
   after recorded.
4. **The judge:** a fresh, blind Opus helper per job, given the two builds as A and B in an order drawn at random and
   kept only in `…\runs\key.txt`, and the job's requirement. It runs the app on each (a scripted walk of the job's
   scenarios, the one that exposed each later fault included), reads both changes and scores: does it do the job, does
   it follow the rulings, the faults it made, the tests it wrote, anything done beyond what was asked. Walks under the
   checks lock.
5. **The report to him:** per job, A and B unblinded, time and usage, Astra's faults and strengths, a recommendation on
   Model B, pictures where the screen differs. Nothing Astra wrote is merged or pushed; the copies are deleted after
   (D3373).

## Results

*(filled in as each job finishes)*
