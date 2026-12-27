# The better "N pending": finished, read, ready to switch on (chat 604, 26 Dec 26)

[DRAFT-COUNT-HANDOVER]. Branch `claude/better-pending-604-ff48b5`, cut from `claude/draft-count-handover-360`; it reaches `main` only through pull request 965. The switch stays OFF here; chat 601 turns it on. The split: `raptor-port/docs/superpowers/briefs/2026-12-26-release-b/README.md`.

## The eight questions and the tier

| Question | Answer |
|---|---|
| 1 Money | NO: what a day earns is not worked out here; the OIL line keeps its one entry |
| 2 The published record | YES: the number an amendment stores (`units`, `uv: 2`) |
| 3 Saved data | YES: the same stored number |
| 4 A shared drawer | YES: one count drawn in eight places, below |
| 5 A new gesture | NO |
| 6 A new surface | NO |
| 7 Roles | NO: who sees "To go out" is unchanged |
| 8 The warning list | NO: how a kept warning is counted changes, not what it says or when it is raised |

**FULL.** This sheet covers the count itself. The full check of the joined app (scenarios by Astra and a fresh Opus, the cloud walk) is chat 601's, once this branch is in 965.

## The roll-call: every place that shows the number

| Surface | Shows it | Same number as the list | Walked here |
|---|---|---|---|
| The day's heading, Edit Schedule, PC and phone | has it | yes, one function (`dayShownPendCount`) | PC: every case. The phone's heading: no |
| The day details panel (ⓘ) | has it | yes, the same | every case |
| "To go out": its tab, its heading, its lines | has it | it is the list | every case, PC and phone |
| The amendment's stored number | has it (`units`) | yes, the list's length at the press | every case: published, the number read back. By the app's own function, not the button |
| The Scheduler Board's heading | has it | yes, the same as the day's heading | D4205's cases |
| The sign-off line | has it | yes, the same | no: tests only (`pendprint.test.tsx` `everywhere`) |
| The Amendments panel, "All changes" by day | has it | yes, the list's length | the panel: seen agreeing in the own-hours picture (Wed, 2 changes); "All changes": by reading |
| "Discard N edits", the plan-switch message | must not match: they say what a load would lose, not what waits (D4165) | its own count, tested against the list | no: tests only |
| The live schedule, a member's page, an older version | must not: nothing waits there (D109) | none drawn | no: tests only |

## The five sizing lines

1. **What changes:** arithmetic and words behind one switch; no control moves.
2. **Only a walk can find:** a place that keeps the old number, a line that runs out of its box, an act on a real control that the made-up days do not make.
3. **Carried by tests:** the arithmetic (thousands of made-up days against a separate count), the switch-off safeguards, the stored comparison.
4. **Chosen:** the host's scripts on his PC, switch on and off, PC (1440) and phone (402): the five everyday cases, one person's own hours on a shared leave, D4205's nine cases.
5. **Not here:** the whole-app walk, chat 601's.

## What was built

- **What a published day prints, change by change** (D4205, D4208), by a fresh Opus on high: `engine/faceparts.ts`, `publish.ts dayFaceItems`, `pendlist.ts ofFace`. The one stored entry the four signatures bind to does not move. Commit c4da09b1e4.
- **One person's own hours on a shared leave** (D4540), by a fresh Opus on extra thinking (D4551): c4e4c09f72. An input with parts that is deleted and filed again is known by its people, not by its first person.
- **The lines' words**, reviewed by a fresh Opus that wrote none (D4345): efbba599cc. Two headings put back to the drawing: c0f58ecb9b.

## The lines against his approved drawings (DR1 to DR7, D4295)

| Line | Drawn | Built |
|---|---|---|
| A flight's times | "VL BFM · Times", three rows | the same |
| A titled meeting's time | "Planning", "Start 07:00 → 07:30" | was "Ranger · Dentist"; now "Dentist" |
| Someone joins a meeting | "Planning", "Pike added" | was "Pike · Planning", "added"; now as drawn |
| A replacement | "Pike replaces Ranger" | the same |
| In-time lines, their order | DR3 wave, order | the same |
| One mark, several, posted out | DR5 cat-out, sxo, posted | the same |
| The brief setting | DR5 brief-by, brief-long | the same; over five flights are shortened (the drawings show only 5 and 12) |
| A kept warning | "… · appeared / cleared / changed" | the same |

**Where it departs, each on purpose:** a shared meeting's changed time keeps "· 3 people" and their names under it, by his D663 (the drawing's meeting shows none). Leave and an untitled input keep the person in front ("Ranger · LL"): the kind alone would not say whose.

## The walk

The host's scripts, `D:/raptor-work/604/build/` (`runwalk.sh on|off <script> <case>`), pictures in `shots/` there. The fixture is made by the app's own functions; each change is pressed on the real control.

| D4205's cases | Today's count | The new count | What was pressed |
|---|---|---|---|
| 1 one CAT | 1 | 1 | Quals, Edit |
| 2 CAT and SXO | 1 | 1 | Quals |
| 3 two people | 1 | 2 | Quals |
| 4 posted out, his CAT too | 1 | 1 | Quals; Admin, Archive |
| 5 the brief setting, four flights | 1 | 1 | Logic |
| 6 a warning appears, with the CAT that raised it | 1 | 2 | Quals |
| 7 a warning clears, the same | 1 | 2 | Quals |
| 8 a warning reworded, the same | 1 | 2 | Quals |
| 9 three published days | 1 each | 1 each | Quals |

Each: the day's heading, the details panel, "To go out", its lines, PC and phone, the amendment's stored number, nothing waiting once it is out, no page error. 9 of 9 on both builds. A kept warning never moves by an edit on the day itself, only by something outside it (a CAT, SANS, a setting), so 6 to 8 are the drawing's own act.

| The everyday cases, on 4368f89d33 | Today's count | The new count |
|---|---|---|
| A slipped flight | 3 | 1 |
| A meeting's time and remark | 1 | 2 |
| Its only person replaced, and a later start | 1 | 2 |
| The same with others staying | 3 | 2 |
| Two In-time lines | 1 | 2 |
| Rebel's own hours on a shared LL; then put on a meeting too | 1; 2 | 1; 2 |

12 of 12 runs as asked. A brief change over eight flights: one line, "and 5 more", opened by the keyboard to all eight; the Board's heading agrees.

**Again on af870c52f4, after the readers' fixes, the new count only (the fixes do not touch today's):** D4205's nine cases and the eight flights, the two everyday cases with people, own hours: 13 of 13 as asked. New: two trainees with no instructor, one made CAT D on Quals: 2, "Gambit · CAT, OCU → D" and "OCU with no IP … · changed".

**Not pressed here, tests only:** a leave with someone's own hours deleted and filed again; a crowd's change beside a remark; a titled input under Unavailable re-timed. Chat 601's walk of the joined app can take them.

## The reads

On 4368f89d33, all blind, on high, one brief: `D:/raptor-work/604/read-brief.md`.

- **Who reads, his word in this chat, 26 Dec 26, about 23:25:** *"we can remove 1 fable and use 1 astra instead of fable now."* Two Fables had been started in Astra's seats, since he had told chat 602 to ask him before any Astra run. So: **one Astra** on the arithmetic (his yes for this one read; any other needs a new one), **one Fable** on the printed day and the lines, **one Opus** on signatures, stored numbers, the switch off and security. The other Fable was stopped about 10 minutes in, before any report.
- **Then, about 23:45, his word here:** *"u can use astra like whatt 601 is using"* (601: one Astra read of the finished count, after the readers' fixes). The agent's reading, told to him: the read running goes on, and one more after the fixes, run once between the two chats, by 601 on the joined code.
- **Astra** (`raptor-port/docs/superpowers/briefs/2026-12-26-release-b/read-1-astra.md`; its tests, run by the host: `D:/raptor-work/604/proof/zz-a1-1..3.test.ts`):

| Find | Switch | Reproduced | What a person meets | Where it goes |
|---|---|---|---|---|
| 1 Two shared leaves, each with someone on his own hours, both deleted and filed again with people swapped between them: 5 for 4, by hidden ids. Or one such leave beside an ordinary one, the new leave's first person changed: 4 for 3 | ON | yes, 2 of its 4 cases | one too many; nothing hidden; rare | left: by the reading of D4567 (kept by D4585) a rare edit one or two out is one line on the backlog and starts no redesign. 601 files it. The question put to him in this chat about it is withdrawn |
| 2 Someone leaves an ALL AVAIL crowd for a reason of its own, and a remark of his meeting is edited too: 2 for 3, the crowd's change rides on the remark | ON and OFF (in the live app) | yes, both | one change not said | fixed, switch ON only (`publish.ts` `crowdMovers`): a person's change of crowd rides on an input only where that input moved him: whether it holds him, its kind, filing, marks or hours, the hours meeting the crowd's. Seven cases in `unitswitch-words.test.tsx`, four of them failing before. OFF stays as it is, and leaves with the switch |
| 3 A meeting filed again the same, but flagged red, beside someone's own part: counted, the line says only "changed" | ON | yes | a line that does not say what changed | fixed (`penditems.ts` `inputItems`): the flag is said from the two rows; its test failed before |

- **Fable** (`raptor-port/docs/superpowers/briefs/2026-12-26-release-b/read-2-fable.md`), 4368f89d33, both finds with the switch ON only and both reproduced:

| Find | What a person meets | Where it went |
|---|---|---|
| 1 "OCU with no IP" kept for two trainees; one's CAT becomes D: 3 for 2, the same warning "appeared" and "cleared" (D4205, 8) | one too many, and two lines that read as contradicting | fixed (`faceparts.ts` `warnings`): on its own row, with somebody the same, it is one warning, "changed". One test that expected two warnings when a person joined now expects one: D4205's eighth case |
| 2 Two people's own "Dentist" under Unavailable, both re-timed: two lines headed only "Dentist" | which is whose is not said | fixed (`pendlist.ts` `inputLine`): the title stands alone only on the programme, as DR3 draws it |
| 3 to 9 Seven planted breaks no test caught | nothing: gaps in the tests | six tests added or widened in `pendprint.test.tsx` and `faceparts.test.ts` |
| Left: a warning hidden as the day went out and cleared since counts 1 | one change for a line nobody saw; the same with the switch off | a rare one-out, nothing hidden: a backlog line (D4567's reading), sent to 601 |

- **Opus**, with the security read (`raptor-port/docs/superpowers/briefs/2026-12-26-release-b/read-3-opus.md`), 4368f89d33. Signatures, stored numbers, the turn from off to on and security: right. Switch off beside the code of before on 2,100 made-up days: identical.

| Find | Switch | What a person meets | Where it went |
|---|---|---|---|
| 1 Four safeguard tests with the old headings; one compared two empty lists | none | nothing | mended before its report came; the empty comparison now fails if it is empty |
| 2 Two people's "Dentist", both on the programme the same day: two lines headed only "Dentist" | ON | which is whose is not said | reproduced and fixed (`pendlist.ts` `twinOnDay`): the title stands alone only while it is the only one of its name on the programme that day |
| 3 A person whose only tie to a published day is a request taken off before it went out: his CAT changed reads 1 pending and drops the four names | ON and OFF, in the live app | one change nobody can see on the day | reproduced (`D:/raptor-work/604/proof/zz-op3.test.tsx`), left: it changes what is stored and signed over, a job of its own for the backlog, sent to 601. Rare, one too many, nothing hidden (D4567's reading) |
| 4 A rename beside another printed change: no test | none | nothing | the test was added with the Fable's |

- **The fixes themselves are read by chat 601's last read** of the joined app (two Astras, one Opus), not by a round of their own here: the same code, once.
- **GitHub's run on 4368f89d33 (51966688938): red, every unit failure an old heading, no number wrong.** Eight tests in `unitswitch.test.ts`, `ownparts.test.ts` and `inputcount.test.ts` still expected "Ranger · Dentist" and "Hex · LL / added". They now expect "Dentist" and "LL / Hex added", the drawings he approved (DR3, D4295); the numbers they ask for are untouched. The host had not rerun those files after changing the headings. One browser part also red: `monthline-leavewar.spec.ts:183` on the phone, a Leave War page this branch does not touch, green on `main` and on 965 with the same Leave War code: read again on the next run.

## Tests, breaks and gates

- `unitswitch.test.ts` (the switch-off safeguards) 122 of 122, rerun by the host. `pendprint` 57, `faceparts` 9, `unitswitch-words` 78, `-lines` 31, `-doors` 28.
- Break: the old single entry put back, 27 of `pendprint`'s 56 fail and its 29 safeguards pass.
- Wording expectations changed, none a number: the two headings (D4295) and the reviewed words (D4345).
- **On the last code, 4db0c37713, by the host:** `unitswitch` 122, `ownparts` 136, `pendprint` 62, `unitswitch-words` 88, `-lines` 31, `-doors` 28, `inputcount` 72, `faceparts` 11, the guards on reading inputs and people 3, 7, 3 and 16; types and style clean. (`unitswitch`, `ownparts`, `-lines`, `-doors`, `inputcount` ran just before the look-up by id, which moves no answer; GitHub's run on this commit runs them again.)
- **One number a test expected did change:** a kept warning that a person joins or leaves on the same row was two, "cleared" and "appeared", and is now one, "changed": D4205's eighth case.
- GitHub on af870c52f4 (51971454624): `code check` red for a style finding, `unit (raptor 5/6)` for a read of the whole inputs list; both mended in 4db0c37713.

## Not checked

- **The readers' fixes have had no reader of their own yet.** Chat 601's last read takes them, joined and switched on.
- **Not pressed on the screen, tests only:** a leave with someone's own hours deleted and filed again; a crowd's change beside a remark; two "Dentist" on one day. They are in the orders of 601's walkers.
- **Not opened on a real iPhone:** the phone was a 402-wide window on this PC. The phone's day heading and the sign-off line were not pressed.
- **The amendment was published by the app's own function**, not by pressing Publish AL1.
- **Left as known limits, one too many, nothing hidden:** two shared leaves with own hours deleted and filed again with people swapped; a warning hidden as the day went out and cleared since; a request taken off before the day went out (the last two are in the live app today).
