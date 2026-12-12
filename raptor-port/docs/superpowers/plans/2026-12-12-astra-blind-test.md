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

**In short (12 Dec 26):** Astra 31.5, Opus's first builds 27.5 (8 vs 7.5, 7 vs 9, 9.5 vs 5, 7 vs 6). Of the three jobs
where a fault was found later in Opus's first build, Astra did not make it in two (jobs 3 and 4); in job 1 both builds
left it. Astra took 15–27 minutes a job; his Codex weekly allowance went 2% → 5% for all four. The key: job 1 A = Astra,
job 2 A = Opus, job 3 A = Astra, job 4 A = Astra. Every judge guessed the builders right from the code's style (60–85%),
and job 4's judge saw a folder name — the scores rest on measurements, but the test was not perfectly blind. Put to him
on https://claude.ai/artifact/SaqG34Ap7daFZSJQiNcHf7 (question 1: keep Model A, a two-week Model B trial on ordinary and
medium jobs — recommended — or switch now); its pictures kept in `raptor-port/docs/handpass/kept/2026-12-12-astra-blind-test/`.

*(filled in as each job finishes; the judges' full reports and pictures: `D:\raptor-work\363-astra-blind\judge\<job>\` until the copies are deleted)*

**Which comparison each score is:** every judge's score sets Astra's build beside Opus's FIRST build of the job — the
commit before any walk or reviewer fix (chat 361's request, 12 Dec 26). Beside the version that went live (the host's
reading of each job's history, not a judge's score): job 1 — what went live is better (it also drops the arrows' memory
after a jump, lights the front day in "Jump to a date", and rests a day in one place however it came, his "keep both");
job 2 — nothing was fixed after Opus's build, so live is the 9 against Astra's 7; job 3 — a tie on screen (live, with
the 8px fix, matches the old app everywhere, as Astra's does; Astra's guard stricter); job 4 — what went live is better
to use (the glide kept, its three faults fixed and its speed capped; Astra's lands with an abrupt snap). Astra's first
attempts beat Opus's first attempts, not yet the reviewed work; a trial measures whether the same reviews on Astra's
builds leave fewer faults, or the same, at less cost.

**Job 1 — Edit Schedule's right edge (A = Astra, B = Opus's first build; judged blind, 12 Dec 26).** Astra: 17½ min,
about 19 million tokens read (mostly cached) and 21,000 written; allowance 2% → 3%. The right edge is identical in both
(the same stylesheet change; every measurement the same at four widths, the phone unchanged, no browser sideways bar
even mid-slide). **Astra 8/10, Opus 7.5/10.** Astra did exactly what the order said: only a page switch lands the day
20px in. Opus moved the shared landing, so Undo, a warning's jump, "take me to this change", closing the Board and "Jump
to a date" land 20px in too — the judge scored that as beyond the order; he approved exactly that the same day (D2295,
his "keep both"), so against what he went on to want, Opus's build was the one he kept. Neither build caught the fault
found after (the next arrow press skipping days after a jump) — both left it as it was; neither caught "Jump to a date"
marking Monday on Edit Schedule. Opus's tests broader (seven, driving the real controls) but at a 1.0 scale with fixed
waits; Astra's tighter, at his 1.25. The judge guessed the builders right at about 70%.

**Job 3 — the Leave War style move (A = Astra, B = Opus's first build; 12 Dec 26).** Astra: 27 min, about 15 million
tokens read (mostly cached) and 33,000 written; allowance 3% → 5% (overlapping jobs 1, 2 and 4). **Astra 9.5/10, Opus
5/10.** The judge recorded every element's style in 41 states at two sizes on each build: Astra's matched the app as it
was in every one (zero differences — checked in the comparison file by the host); it wrapped the moved rules so they add
no weight, keeping every winner by construction, and added a stricter guard. Opus's first build had exactly the fault the
fresh Opus reader found in November: in the bid window on a day holding an OIL credit, each detail line lost 8px above it
(10px → 2px, the window 32px shorter), on a desktop and a phone. Two minor points the judge raised against Opus are
artefacts of the test and set aside by the host: its capture script was in the commit but outside the diff the judge
was given, and its comments carry the job's real date. The judge guessed the builders right at about 60–65%.

**Job 4 — the calendar wheels dragged by a mouse (A = Astra, B = Opus's first build; 12 Dec 26).** Astra: 18 min, about
13 million tokens read (mostly cached) and 21,000 written; allowance 4% → 5%. **Astra 7/10, Opus 6/10.** Both make the
wheels follow the mouse on three calendars and land on a whole month or year; the wheel, a phone's finger and a click
unchanged. Opus's first build added a glide after a quick flick — the nicer feel — and with it the very faults both
reviewers found in November (arrow keys or Enter during a glide acted on the year chosen before the flick, the list
jumping back up to 19 years; a finger did not stop a mouse glide; a quick small wobble on a click flung the list 3
years). Astra built no glide at all, so it made none of those faults (Opus's fix round kept the glide, fixed the three and
capped its speed); its landing is an abrupt one-frame snap, though, which the judge counted against the smooth-motion
ruling (D991), and a click with a 5–12px hand wobble no longer picks the row. Astra wrote unit tests as well as browser
tests; Opus browser tests only, none for the edge cases that failed. **Blindness broke for this job:** the "Before"
server had not started (another chat held its port; the judge saw a wrong app, served the right one itself, and in
listing the ports saw A's folder name); it scored after knowing A was Astra, and also guessed B from style at 85%.

**Job 2 — the Tracker export's name (A = Opus's first build, B = Astra; judged blind, 12 Dec 26).** Astra: 15 min, about
7.6 million tokens read (mostly cached) and 15,000 written; his Codex weekly allowance 3% → 4% (shared with job 1's
run). Both builds name every export by Singapore's day in all 18 cases (Singapore at 02:46, 07:59, 08:00, 23:59,
midnight, New Year; Los Angeles; Kiritimati; UTC), leave the file, Import and the screens untouched. **Opus 9/10,
Astra 7/10.** Astra's fault: on a browser that does not know Singapore's time zone, Export does nothing and says nothing
(no fallback, unlike the app's own "today"; checked in its code by the host) — rare, every current browser knows the
zone. Astra's tests set no time zone, so on a Singapore PC they would pass a wrong fix that used the device's own day
(the judge ran them against one: 0 failures on Singapore time, 3 on UTC); Opus's tests catch it on any machine.
Astra's tests covered more edges (the 08:00 line, New Year). The judge guessed which was which at about 60%.
