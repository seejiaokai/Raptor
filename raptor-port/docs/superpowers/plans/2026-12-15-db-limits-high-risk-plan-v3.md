# [DB-LIMITS-TEST] — the high-risk parts, plan v3.1: the one plan Astra builds from (fresh Fable, chat 402, 15 Dec 26, after Astra's second review; the live join's round 3 folded in the same day)

For D4040. Plan only — nothing built, run, sent or downloaded. It brings together the high-risk plan of 14 Dec, its two
amendments, Astra's review ("build after fixes", 15 findings:
`../briefs/2026-12-14-db-limits-high-risk-plan-review-astra.md`) and Astra's second review ("build after the named
fixes", N1–N11: `../briefs/2026-12-15-db-limits-high-risk-plan-v3-review-astra.md`), and stands on its own: the older
three need not be open. What the test tries and how it is run stay in `2026-12-14-db-limits-test-plan.md` (v2) and
`2026-12-14-db-limits-test-tries.md`.

**The private part** — everything that names a part of the IT side's kit — is
`D:/raptor-work/402/high-risk-plan-v3-private.md`, same section numbers. This file holds made-up values only and no
word, name, id, file name or hash of the kit: it says "the kit's program", "the kit's table file", "the look call".

**Question Q (§4.1) — answered "A" on 15 Dec 26 (D4080):** the kit, behind the Windows check. Before his answer the
kit did not sign in and its wrapper was not built; the choices were: A — the kit, behind a Windows check before every signed-in call; B — no kit, the tables made
through Microsoft's maker pages (D4042's fallback, §4.7). Nothing but his answer opens that gate.

**Question R (§13.3) — answered "A" on 15 Dec 26 (D4100): the documented route,** recorded by its meaning and his
literal answer in the route gate file (written by the Opus chat). The question was: by which route the agent makes and removes roles
and flows — **clicking** Microsoft's maker pages, the default; or **the database's documented interface** from his
signed-in test admin's browser, built but switched off until his answer is recorded. From Astra's review of §13
(`../briefs/2026-12-15-db-limits-live-join-review-astra.md`), folded in on 15 Dec: §0's third table.
**The two routes are named by what they are, never by a letter** — in this plan, in the gate file and in the code.
The question as he saw it letters them the other way round from this plan's earlier drafts (its A is the documented
interface, its B is clicking); Astra's second review of §13 found that a bare letter could open the wrong route
(§0's fourth table, item 1). His literal answer is kept beside its meaning in words (§13.3, the route gate).

**Round 3 of the live-join design, the last (D70's cap) — Astra's second review of §13**
(`../briefs/2026-12-15-db-limits-live-join-review2-astra.md`, "build after the named fixes"), folded in on 15 Dec:
§0's fourth table. Order 6a is now two work orders, 6a.1 and 6a.2 (§8).

## 0. Astra's findings — each answered

*Taken* = built as Astra asked. All 15 findings, all §6 corrections and all six cuts are taken; five differently.

| Finding | Answer | Where |
|---|---|---|
| A1 first publish can overwrite another app | Taken: empty dedicated folder; apps listed first; only what this run's set-up wrote is accepted; a set-up-supplied id traced before publishing; after it exactly one new app (name, owner, id) and every other app unchanged; a journal and a lock for an interrupted or doubled first publish | §2.3 |
| A2 database address not tied to the environment | Taken differently: the four (tenant, environment, organisation, database address) are read from Microsoft's own signed-in environment details in the test admin's browser profile, not by a new token-holding call to the discovery service — no further tool then holds his sign-in. All four must agree with the private file; the approved four are kept and compared before every operation; the kit's organisation answer must equal them, never "pinned on first sight" | §2.1 |
| A3 Windows can try the wrong account first | Taken; settled from the card and the kit's own sign-in lines: **not shown** → the kit's sign-in waits behind a gate; fallback D4042 | §4.1 |
| A4 browser guard can approve a different change | Taken: a short list of approved operations, each matched on the outgoing request itself (destination and ids inside it); anything else that changes something is refused; the selected object checked against the record of things made; one interception path, C4 inside it; service workers blocked, redirects checked hop by hop; the account rechecked after any interruption or new window | §2.4 |
| A5 third account and recipient can be swapped | Taken: each account's directory id, database user id, sign-in name and C's email confirmed against Microsoft's records and approved as one set; a later change refuses until reconciled; the tool's account answer must carry an id, not the email alone | §2.2 |
| A6 kit approval survives a change of inputs | Taken: the approval is a digest of the whole operation, rechecked straight before the build-tables call, used once; an interrupted call means a fresh inventory, never the fallback over a partial build | §4.4 |
| A7 a Teams message can leave before the check | Taken: first save as a draft, or with a trigger that cannot fire, then off, then the real definition, read back, then on; one fixed recipient, never from a row; off during seeding and unrelated tries | §6 |
| A8 the old command runner is unsafe for the kit | Taken: the kit's program is started directly, arguments apart, no command interpreter; his sign-in has its own launch; output captured privately | §4.3 |
| A9 a private .NET copy can still change Windows | Taken: certificate creation, search-path changes, usage reports and background downloads off; home, packages, download stores and temp inside the run folder; checked before and after; no shared store cleared. Its last line (the third-party library) is settled by D4050 | §4.3 |
| A10 masking known values is not enough | Taken: scripts print fixed outcome lines, account letters and counts only; raw answers stay private; report values are restricted, not only field names; no recording on sign-in or approval screens | §3 |
| A11 the permission test cannot prove most refusals | Taken: Astra's table — one proof per operation, allowed and refused | §5.3 |
| A12 a restriction mistaken for a database limit | Taken: one permission table (roles × tables × rights, links included, each round-1 action); effective rights read; single operations proved before a grouped one; no invented refusal | §5.1–5.2 |
| A13 two identities not proved to belong together | Taken: the exact pairing of profile, tenant, app, environment, directory person, database person and organisation, rechecked straight before a race is released | §2.2 |
| A14 a flow's owner is not whose authority acted | Taken: four facts kept apart — owner, starter, each connection's account, what the result shows; unproved stays "not shown" | §6 |
| A15 the sequence cannot produce the test app | Taken: set-up has its own empty-folder check; tables and the identity query are added before the first usable publish (or an inert first publish, if the tool needs the app first); restricted commands for each addition; the generated files inspected and the exact version approved | §2.3 |
| §6 S4–S5, milestone | Taken: every refusal has a reason code and the test asserts the code; the unfamiliar-app case is shown sending first | §10 S4, S5 |
| §6 S14 | Taken: destination and private-value checks repeated after the build, straight before the account checks | §2.3, §10 S14 |
| §6 D7 | Taken: planted forbidden actions, each caught; the red run shows them passing a do-nothing checker | §10 D7 |
| §6 R1–R4 | Taken: operation-specific evidence; direct-door probes are reads only | §5.3, §10 R |
| §6 F1–F6 | Taken: first-save activation and connection substitution added | §10 F6, F7 |
| §6 K3–K7 | Taken: the run folder has zones — reviewed tools and packages are checked by digest, the refuse-list applies only outside them | §4.2 |
| §6 K10–K12 | Taken: existing role names refuse the build-tables call; full inventory before; compared straight after, before any further call | §4.4 |
| §6 K15 | Taken: he is shown what to stop on before the box opens, and the launch refuses without that; the device-state compare stays as the second layer | §4.5 |
| §6 last paragraph | Taken: each safeguard's red run is an assertion showing the dangerous behaviour | §10 head |
| §7 cut: a commit per red and per green | Taken: red evidence saved on D; related changes grouped; readers get one fixed commit | §8 |
| §7 cut: generic kit questionnaire and adapter | Taken: only the real kit's one route and the maker-page fallback | §4 |
| §7 cut: general browser checker | Taken: approved operations plus the request guard; a simple structure check | §2.4 |
| §7 cut: all three flows at once | Taken: M1 and C3's grouped save; C1's flow only if its earlier routes fail | §6 |
| §7 cut: general report writer | Taken: a fixed table of the 13 outcomes with permitted values, and the sweep | §3 |
| §7 cut: both doors for every probe at the milestone | Taken: one table at the milestone; the rest in W1 | §7 |
| §5 ownership, C2 | Kept as Astra wrote them | §5.1, §5.4 |

**Astra's second review — N1–N11.** Ten taken, one taken differently (N2). Where a row above and a row here differ,
the row here stands.

| Finding | Answer | Where |
|---|---|---|
| N1 a redirect can escape the browser checks | Taken: the browser is never handed a redirect to follow. A redirect on a change is refused; on a read the guard checks the next address and makes the next request itself; sign-in pages run in a mode of their own; the browser's own list of requests is compared with the guard's as a second layer | §2.4, §10 D10 |
| N2 telling him can stand in for proving the account | Taken differently, as the Opus chat settled it: Windows' own record on this PC answers the first question (its default sign-in account is a personal one — the link to the kit's silent ask is a reading, said to him as one); Microsoft's pages do not answer the second. So the gate opens on **his answer to Question Q** and on nothing else — no "he was told". Under A a read-only Windows check runs before the sign-in launch and before every signed-in call, and the later-calls question is read by one read-only look call; until it is known, nothing is built. Under B the wrapper is not built | §4.1, §4.5, §10 K17 |
| N3 an interrupted publish can create two apps | Taken: the outstanding publish stays outstanding until the expected app is positively identified or the tool's own saved reply shows it refused before creating; an empty or unclear answer leaves publishing stopped; reconcile and publish share one lock; an app set-up makes is recorded under it. One addition: what happens when the answer stays empty — the Opus chat's recorded call, never the script's | §2.3, §10 S17 |
| N4 the first approval cannot be established | Taken: three stages — establish (admin, tenant, environment from the existing settings and Microsoft's signed-in records), obtain and approve (organisation, database address, the three database users, read from those records, not typed), then the complete approval for every ordinary operation. The wrong-destination exercise runs first against complete made-up records, then again on the real approval before any real change; a refusal for a missing approval never counts | §2.1, §2.2, §7, §10 B5 |
| N5 the browser refuses the test's own saves and fallback | Taken: approved operations for practice rows — create, change, delete, grouped save, seeding, starting a callable flow — each held to account, table, declared contents and try; direct-door probes stay reads. The fallback first makes and verifies its own publisher (prefix `talon`) and solution, and removes them | §2.4, §4.7, §10 D11, T6 |
| N6 the kit can adopt something made after approval | Taken: the live inventory is read again straight before the build-tables call and compared, ids and names, with the approved one; a difference cancels the approval; one making lock stops installation and set-up running together. The fallback does the same before its first make | §4.4, §4.7, §10 K23 |
| N7 the grouped-save flow cannot pass the Teams check | Taken: two kinds of flow sheet — a message flow (M1: one fixed recipient, C, the approved message action) and a data flow (C3, a later C1: no message action, no recipient, the approved database operations, who may start it). The whole saved definition is compared, action for action, with whose rights each action uses | §6, §10 F1, F9, F10 |
| N8 the private tools can build a program they cannot run | Taken: the supported building tools **and** the exact runtime the kit's program needs, both private, both checked before the build; the one approved download step kept apart from the build, which may fetch nothing; the whole library list checked first; the offline check must run the built program before any sign-in | §4.3, §4.6, §10 K22, K24 |
| N9 a kept browser record can hold sign-in material | Taken: nothing is recorded — request, reply, picture or trace — during sign-in or one of his clicks, their redirects and return page included; outside them only a fixed list of evidence fields is kept, never a whole address, header or body | §3, §10 P7, P8 |
| N10 the permission table cannot support all thirteen tries | Taken: the fourth role's cells filled as a labelled approximation of "almost everything"; every round-1 try given its role set and full rights, links included; a broad role may have no refused control and still pass its switch check | §5.1, §5.2, §10 R4, R6 |
| N6 follow-up — Astra, order 2: under *box each call* the line he runs is a separate process from the guarded browser, and the plan did not say how it gets the live inventory and the table reading | Taken: the line he runs stays the wrapper and holds the making lock; it asks **the reading service** — the guard, reads only, on this PC only — three questions in a fixed order (inventory before, inventory after, the tables), each answered live, once, signed for this one approval. A reading missing, stale, from another run or altered: STOPPED before the program starts, FAILED "tell him" after it. Nothing else is added to what the browser or his window may do | §4.4, §4.5, §4.6, §8 Order 4, §10 K25–K27 |
| N11 the publishing sequence needs incompatible folder states | Taken: the reviewed source kept apart from an empty staging folder; the source brought in exactly; each expected generated change compared and recorded before the next; the whole result approved, the files written outside the generated folder included; build, inspect, publish, verify, then share. An inert first publish is a separate approved version, never shared | §1, §2.3, §10 S16 |

**The blind reads of the joined build, 15 Dec 26.** Every other finding of those reads is Order 5's (§8).

| Finding | Answer | Where |
|---|---|---|
| H1 — the Fable reader, 15 Dec *(this H1 is the blind read's; the H1–H5 of the next table are Astra's)*: the code that gives every stop its real inputs is not in the build; the request shapes the guard matches are made up; the harness never calls the database; the structure test has no real driver | Taken: one more build order, **the live join**. Every live function is named with its source of truth and the stop it feeds; the database's documented forms are written and read blind before the sitting; what only Microsoft's pages show is learned in a read-only observe pass in which every change is refused unsent; each real shape is a table row, read blind before it lets anything pass; the harness gets its own live calls and the structure test a real driver; the sitting is in two parts | §13, §8 Order 6, §10 (the join's rows), §11, §12 |

**Astra's review of §13 — 15 Dec** ("build after the named fixes", B1–B4, H1–H5, M1–M2:
`../briefs/2026-12-15-db-limits-live-join-review-astra.md`). All eleven taken; B4 as the Opus chat settled it, H2
with one addition that is his (§13.8). Where a row above and a row here differ, the row here stands.

| Finding | Answer | Where |
|---|---|---|
| B1 the first observation depends on checks it is meant to establish | Taken: a separate, strictly read-only **first look**, with its own short list of destinations and reads approved by the Opus chat before the sitting. Its order is fixed — the maker page first (admin, tenant, environment), then the database's address confirmed from the maker side's own record, and only then the first request to the database; before that the database's host is aborted (`DEST_NOT_CONFIRMED`). The rest of the reads follow. Tested whole from an empty approval record | §2.1, §13.2, §13.4, §11, §10 B8 |
| B2 observation has two definitions of a permitted read | Taken: in observe mode one rule only — a request passes if it matches a row of **the approved reads list**; everything else, a read-shaped post included, is refused unsent and recorded. C's before-record is on file before C's profile may reach the environment (`C_BEFORE_RECORD`). An inventory before and after the pass separates what Microsoft did by itself from anything of ours; and what left is checked independently — the stand-in server's own log in the tests, the browser's own request list at the sitting | §2.4, §13.3, §13.4, §10 D13, D19 |
| B3 the value-free record can keep values and cannot prove an exact match | Taken: only words on a fixed public vocabulary and fixed classes are kept; no free text, no lengths, no control label off the vocabulary. Every unknown part is *unresolved* and blocks its row (`UNRESOLVED`). Each fixed choice that matters in a change needs Microsoft's documentation or an approved test behind it (`NO_EVIDENCE`); two different choices that record alike stay blocked (`AMBIGUOUS_SHAPE`). An update is told apart from an update-or-create | §13.3, §3, §10 P9, D14, D20 |
| B4 direct database administration needs his word | Taken, as the Opus chat settled it: **Question R**, put to him 15 Dec. Both routes are planned. Clicking the maker pages — the default, as D4041's question said; the database's documented interface from the test admin's signed-in browser — built, **switched off** behind a gate file only his recorded answer opens (`ROUTE_CLOSED`), covering roles, flows and removal together. No quiet change from one to the other | §13.3 (the route gate), §13.4, §13.8, §12, §10 D21 |
| H1 the first rehearsal asks for what the guard must refuse | Taken: a made-up row id is rehearsed offline only. At the sitting a change or a delete is captured only once a practice row exists that the ledger shows this test made (`NO_PRACTICE_ROW`); the first capture is creates only | §13.4, §7, §10 D23 |
| H2 removal is learned too late | Taken, with one addition: nothing of a kind is made or shared until that kind's removal is on file (`REMOVAL_NOT_READY`) — a tool command, a read row, or a written manual procedure naming who carries it out. A page's delete can be captured only once a thing exists, so one of a kind is made first and its removal read before more; if that capture cannot be read, the one who carries the removal out is him, by a card — **a possible new ask of him, said before part two** | §13.4 (removal ready), §8, §13.8, §10 D22 |
| H3 the privilege answer can understate access | Taken: Microsoft's per-privilege effective-depth answer for every right in the permission table, beside direct roles, team roles and record shares; the summary list is never the proof of a depth | §5.2, §13.2, §13.3, §10 R7 |
| H4 the flow sequence assumes evidence it gets only later | Taken: the connections are approved by him before the first step that needs them — a first save, adding the flow to the app; reading the flow while off is one step, its first authorised run another; what cannot be seen while off is recorded as a limit and gets a first-run procedure, read by itself | §6, §11 step 8, §13.4, §10 F13 |
| H5 the first publish has two success conditions that cannot both hold | Taken: two named paths, chosen by what set-up is seen to do and recorded once — *made at set-up* (the first publish updates that one app, no new app) and *made at publish* (exactly one new app). An inert first version whenever the app's id is not known before publishing, whatever the tables allow. Nothing is shared before the following approved version passes `verify`. Both paths tested through an interruption | §2.3, §13.5, §10 S20 |
| M1 a sign-in kept between the sittings is kept sign-in material | Taken: said outright as the one exception — the approved browser profiles (the publishing tool's sign-in is the hosting trial's, left as found), kept apart from evidence, never read, copied or swept into a record; their removal verified at the end or on abandoning, an interrupted clean-up included | §3 item 6, §8, §10 P10 |
| M2 the later security reads are too narrow | Taken: the security reader reads every 6b or 6c part that touches sign-in handling, a destination, who or what is accepted, access, or what is kept — worked out from what the part's rows touch, never from its label. The lighter read is for descriptive corrections only | §13.7, §10 D24 |
| §3 of the review — the documented names | Taken: no name was wrong; the qualifications are written into §13.3 (the organisation read's argument and nested reply, sign-in name and email never assumed equal, "starts off" true of the documented make only) and the private host notes | §13.3, private §13 |

**Astra's second review of §13 — 15 Dec** ("build after the named fixes", items 1–10 and three answers:
`../briefs/2026-12-15-db-limits-live-join-review2-astra.md`). Round 3, the last. All ten taken, three differently
(2, 6, 10); one point cannot be closed before the sitting and is said so (item 2, last line). Where a row above
and a row here differ, the row here stands. The numbers are Astra's; "committed" means the code Orders 1–5 built.

| Finding | Answer | Where |
|---|---|---|
| 1 (blocker) Question R could open the opposite of his choice; the fallback rules disagree | Taken. The routes are named by meaning everywhere — **the clicking route**, **the documented route** — and no letter names one. The gate file keeps the question exactly as put, his literal answer, and the method in words; the guard works the method out again from the question's own lettering and opens the documented route only if both agree. Missing, incomplete or contradictory: closed. **No switch either way by itself:** a documented change the database refuses is STOPPED, and going on by clicking is a retry the Opus chat declares on record, read before it runs | header, §13.3 (the route gate), §13.4, §12, §13.8, §10 D21 |
| 2 (blocker) the first look cannot start from the empty state | Taken, one part differently. (i) **A limited settings check** for the first look — the values that exist before the third user does; the complete check is first required at his step 4, when all three users exist. (ii) **Its own approval record** — the first-look list, the host table and the vocabulary are approved in a lists record, never in the pins the committed first approval needs absent. (iii) **The initial maker reads are approved beforehand** as rows of the first-look list, written from Microsoft's published form. (iv) His first sign-in is left by the limited checks. *Differently:* whether the real page asks in that published form is seen only at the sitting — a difference stops the first look unsent (`FIRST_LOOK_FORM`) and part one waits for a read correction. B8 runs from empty records, without the third user's values, to the ordinary approval | §2.1, §2.4 (sign-in mode), §13.2, §13.3, §13.4 steps 1–3, §11, private §13, §10 B8 |
| 3 (blocker) the rehearsal order stops the milestone | Taken: the admin's practice-row creation is captured and read first; the practice rows are made and verified; then the ordinary accounts' creates, changes, deletes and grouped saves are captured against those real rows and read; only then the baseline and the role-switch checks. The driver stops at each capture and goes on from its record. One uninterrupted rehearsal of the whole order; every committed refusal check kept | §5.3, §7, §13.4 steps 9–10, §13.5, §8 (6c), §10 D23, D25 |
| 4 (high) the before-record is taken at two times; documented reads asked before their objects exist | Taken: **one** before-record — after he has made the third user and changed its sign-in name, before it is added to the environment or its profile reaches it. The first look no longer reads it. The documented reads are divided by what they need: those needing nothing are form-checked in the observe pass; those needing a practice table, its rights or a shared practice row wait until that exists, and each is form-checked on its first real answer before the answer is relied on | §11 step 4, §13.4 steps 2–4, §13.3, private §13, §10 D19, B6 |
| 5 (high) the browser's request list cannot show what reached Microsoft | Taken: the stand-in server's own log stays the proof in the tests. At the sitting a listed request is only *attempted* until the guard's own record makes it *refused*, *confirmed* or *uncertain*; a refused one is never counted as sent, an uncertain one is never counted as not sent. An inventory difference with no evidence is *unexplained* and stops the work it touches; it is Microsoft's own only with evidence | §2.4 (second layer), §13.4 step 4f, §10 D13, D19 |
| 6 (high) the kit cannot obey one-of-a-kind | Taken differently in one respect — the rule is kept for everything made one at a time, and **the kit's whole creation is one named batch**: three tables, a solution and a publisher, with no pause inside. Before it starts, a manual removal is approved for each of the five and for a part-finished build; straight after it, before any role or sharing, each removal is verified. He is told beforehand that a clean-up by hand could take in all five | §4.4, §4.6, §13.4 (removal ready), §11 step 9, §12 row 8, §13.8, private §4.4, §10 D22 |
| 7 (high) two connection approvals do not give the flows what they need | Taken: a connection table, one row an account and a flow — the admin's database and Teams connections for the message flow, **each caller's own database connection** for the grouped save. Four approvals of his at the least, more if Microsoft's pages ask. The admin's authority never stands in for a caller's (`CALLER_AUTHORITY`). The message flow's first triggering row and the callable flow's first start are two procedures; the callable flow is switched off again while its captured start is read, and checked afresh before the real start | §6, §11 step 8, §13.8, §10 F13, F14 |
| 8 (high) the new publish paths need the committed driver changed | Taken: "the driver unchanged" is withdrawn. The recorded publish path decides the driver's command order and what the approval step accepts; *made at publish* — a verified absence of an app after set-up — is itself sufficient reason for the inert version. An inert approval with neither that nor the tool's own refusal is still refused. Both paths tested through the whole driver | §2.3, §7, §13.5, §8, §10 S16, S19–S21 |
| 9 (high) abandoning before the accounts are approved can leave profiles behind | Taken: **a local clean-up of its own** for the profiles this test made — it needs no binding, no app inventory and no connection to Microsoft, and may run from the first sign-in on. What is still owed at Microsoft is recorded apart and never marked done by it | §3 item 6, §8 (removal), §13.2, §10 P10, P11, D18 |
| 10 (medium) the only-if-absent condition is too broad | Taken differently in one respect: the condition is set per kind of operation — an ordinary create carries none; an operation that can create or update carries the one for its intent. **An update can never make a missing record** stays absolute, and is extended to a page's own request that carries no condition: the guard's own fresh read must show the target there, straight before | §13.3, §10 D14 |
| §3 — documented reads outside Question R | Taken as Astra limits it: each such read is an exact approved row, in the test account only, needed for the approved test; Question R governs changes. A new way of signing in, or wider access, is a new question for him | §13.3, §13.8 |
| §3 — the per-privilege answer | Taken: the name is confirmed. The answer is a list: the widest grant in it is the depth; a valid empty list ("no such right") is told apart from a missing or cut-off answer; a right inherited from a team at the *own* depth counts | §5.2, §13.3, §10 R7 |
| §3 — the publishing tool's sign-in left as found | Taken, as already written; the expected account is checked before every send (§2.3's order) | §3 item 6, §11 step 6 |
| §4 — 6a split, one final version | Taken: 6a.1 and 6a.2, Astra's scopes and sizes. One fixed version of both, with Order 5's fixes, goes to all four readers before the sitting | §8, §13.6, §13.7 |

## 1. Where things live

| Thing | Where |
|---|---|
| The stops' checks, the send script, the browser guard, the permission, flow and kit-wrapper checks, their tests — shapes and made-up values only | Public project, `raptor-port/scripts/limits/`; removed or archived at the test's end. Tests run by hand: `node --test raptor-port/scripts/limits/` (no GitHub run) |
| The harness "Talon limits" — the hand-written source the readers read (page, in-page guard) | `D:/raptor-work/398-db-limits/harness-src/` — a local git repository, no remote; the tool is never run in it |
| The staging folder (the source brought in, the tool's config, generated files, build) | `D:/raptor-work/398-db-limits/harness/` — an empty dedicated folder with its own local git repository, no remote (§2.3) |
| Hand-typed private values | The hosting folder's one private file, its path a setting; new names `LT_HOSTING_APP_ID`, `LT_ORG_URL`, `LT_B_SIGNIN`, `LT_C_SIGNIN`, `LT_C_MAIL`, `LT_C_OBJECT_ID` (B's directory id is the existing `PA_MEMBER_OBJECT_ID`) |
| Machine-written records: `pins.json` (write-once), `ledger.json` (everything made: kind, name, id, by which operation), `inventories/`, `approvals/` (single-use), `journal/` | `D:/raptor-work/398-db-limits/private/` |
| The kit's run folder, the private building tools, the table file, the kit's digests | `D:/raptor-work/398-db-limits/kit-run/` and `private/` — see the private part |
| Browser profiles, raw answers, request logs, pictures, red runs, results | `D:/raptor-work/398-db-limits/{profiles,results}/` |

**Reused by import, unchanged:** `parsePrivate`, `checkDiscovery`, `discoveryUrl`, `signinDomain`, `checkAuth`,
`checkAuthWords`, `pickTool`, `isInside`, `newlyListed`, `GUID`, `killTree`; `runCommand` for the publishing tool only.
**Never shared:** the hosting `checkConfig`, `childEnv`, `main`, `mask`. **The three hosting files are not edited**; the
few unexported helper lines are copied. No limits script runs with its working folder inside the project or the hosting
worktree, or reads the hosting config for anything but the hosting app's id.

**Every refusal returns a reason code** (`APP_EXISTS`, `BINDING_MISMATCH`, …) and every run ends in one line: DONE,
STOPPED (nothing started) or FAILED (something started — "tell him"). Tests assert the code, never only the word.

## 2. The safety stops

### 2.1 The destination, bound as one (A2, N4)

The first approval is made in three stages; what he typed and what Microsoft's records establish are kept apart.

- `parseLimitsPrivate`: the base `parsePrivate`, then the `LT_` names — ids GUID-shaped and all different; sign-in names
  and C's email on the admin's domain; `LT_C_MAIL` ≠ `LT_C_SIGNIN` (D4034); `LT_ORG_URL` https, host only. The five base
  values' digest must equal its pin (written on first run).
- **Stage 1 — `establish` (read-only, in the test admin's signed-in profile; needs no binding).** The guard, allowing
  reads only, opens the test environment's maker page and reads Microsoft's own session details **[changed by D4323: see §13.4 step 2]**. The tenant, the
  environment and the account's directory id must equal the private file's existing values. Nothing else may run yet.
  At the sitting this is **the first look** (§13.4, B1): it needs no binding and no approved shape of the ordinary
  kind — only the first-look list, approved before the sitting — and until the maker side's own record has given the
  database's address **[changed by D4323: see §13.4 step 2]**, equal to `LT_ORG_URL`, no request goes to the database's host at all (`DEST_NOT_CONFIRMED`).
  **It starts from nothing (round 3, item 2):**
  - *a limited settings check, `parseFirstLook`.* The third user does not exist yet, so the committed
    `parseLimitsPrivate` — which needs C's directory id, sign-in name and email — would stop the first look before
    it began. The first look reads only what exists then: the five base values, `LT_ORG_URL`, `LT_HOSTING_APP_ID`
    and B's two. C's three may be absent; one that is present is checked as ever. The complete check is first
    required at his step 4 (§11), when all three users exist, and by everything after it (`PRIVATE_INCOMPLETE`
    before then for anything but the first look);
  - *its own approval record.* The first-look list's approval is a digest in **the lists record**
    (`approvals/lists.json`, the Opus chat's; the host table's and the vocabulary's digests go there too) — never in
    `pins.json`, which the committed first approval needs absent on its first run and compares whole afterwards.
    The first look writes nothing to `pins.json` but the base values' pin the committed code already writes;
  - it ends at stage 1 and the confirmed address. Stages 2 and 3 are unchanged and need the complete settings.
- **Stage 2 — `bind` (read-only, same profile).** From those same records the guard **obtains** the organisation id
  and the database address — neither is typed by anyone. The address must equal `LT_ORG_URL`; the organisation id
  comes from the database's own answer, asked only after that. The Opus chat approves
  the set; the four (tenant, environment, organisation id, database address) are then written to `pins.json` as **the
  destination binding**. Written once; a different later reading refuses (`BINDING_MISMATCH`). `bind-accounts` (§2.2)
  is the other half of this stage.
- **Stage 3 — every ordinary operation** — a send, a kit call, a browser change, a harness start — needs the complete
  approval: both bindings present, the private file read fresh and equal to them. A missing one is `NO_BINDING`, and
  that code never counts as a wrong destination refused (§7). The address's ending alone never passes.
- Every organisation id an answer carries (the kit's above all) must equal the binding's; an unknown one is FAILED.

### 2.2 The three accounts, bound and paired (A5, A13, N4)

- **`bind-accounts` (read-only, stage 2):** in each profile, session details **[changed by D4323: see §13.4 step 2]** give that profile's tenant and directory
  id; in the admin's profile, a read of the database's own user list gives, per directory id, the database user id,
  sign-in name and email. Directory ids, sign-in names and C's email must agree with the private file; **the three
  database user ids are obtained from that list, not typed**. The list gives sign-in name and email as two separate
  fields; neither is taken for the other. B's and C's profiles reach nothing in the environment before C's
  before-record is on file (§13.4, B2). The whole set — per letter: profile, directory id,
  database user id, sign-in name; C's email — is approved by the Opus chat as **the accounts binding**.
- A value Microsoft's records do not yet confirm (C's changed sign-in name may take hours to spread) leaves that item
  "unconfirmed" and blocks only what needs it — the flow's switch-on and E1 — never guessed.
- Any `LT_` value changed after binding: STOPPED until `rebind`, which reads Microsoft's records again and needs the
  Opus chat's explicit flag (it replaces an approval).
- **The publishing tool's account answer** must pass `checkAuth` and `checkAuthWords` **and** carry the tenant's and the
  admin's own ids (`checkAuthStrong`); the email alone refuses. If the real answer carries no id, that is STOPPED on the
  first run and the Opus chat's call.
- `share` takes its principal from the accounts binding only (B or C).
- **Pairing (`checkPairing`)**, in the harness and again by the driver from outside the page: this profile's letter, the
  app's context answer (tenant, directory id), the database's "who am I" answer (database user id, organisation), the
  app id and the environment must be **that letter's bound row, exactly**. The page compares salted one-way digests,
  never values. Checked at start, after any interruption, and **straight before a waiting race is released** — the
  release signal is sent only when both pairings passed in the last few seconds and are two different ordinary accounts.

### 2.3 Publishing the test app — `limits-send` (A1, A15, N3, N11)

Commands, each with every check below: `check`, `init`, `bring-in`, `add-table` (one of the three `talon_` names, one
call each), `add-identity-query` (the database's "who am I" only), `approve-generated`, `push`, `verify`, `share`,
`reconcile`; `add-flow` (a flow on the ledger, callable from the app) is built with C3's flow, same checks. Any other
argument refuses. Every command that sends, and `reconcile`, runs under **one exclusive publish lock**.

**Order of every send:** private file and pins fresh → both bindings → the staging folder's git clean and at the state
last recorded → config check → (push: fresh build, the sweep over the built files, then **private file, bindings and
config again**) → discovery → account, both ways, strong → **the send** → account again → config again → git again.

**The stages (N11)** — each ends by committing in the staging folder and recording that state's digest; the next
refuses unless the folder is exactly at the state the one before recorded (`STATE_MISMATCH`):

1. **`init`**, in the empty staging folder — its own check, since no config exists yet: the folder holds nothing but
   `.git`; lies outside the project, the hosting worktree, the reviewed source and the kit's run folder; no config in
   any parent. Straight after: the config it wrote names the test environment and the staging build folder; its digest
   is recorded as *what set-up wrote*. An app that set-up itself creates goes on the ledger at once, under the lock.
2. **`bring-in`** copies the reviewed source's files at the commit the blind readers read — every file byte-for-byte,
   none added, none of set-up's own files overwritten unless the reviewed list names it.
3. **Each addition** (`add-table` ×3, `add-identity-query`) may change only the paths expected of it: the config, the
   generated folder and — for the identity query — the supporting description files the tool writes **outside** that
   folder. The expected paths are a fixed list; the first real run fails closed on any path off it, and the Opus chat
   approves the real list. A changed hand-written file or an unexpected extra file refuses.
4. **`approve-generated`** approves the whole result: hand-written files as read; everything else on the expected-path
   list; the generated files hold all three tables and the identity query, no other table, no address but the
   binding's; the sweep run over them privately. It pins **the approved commit**.
5. **`push`** builds, inspects and publishes exactly that commit.
6. **`verify`**, before any `share`: the published app is the approved commit, and its identity query, run as the test
   admin, returns the admin's bound database user and organisation.

**The app's id before the first publish.** Before `init`, an **app inventory** (the guard's read-only list of every app
in the environment: id, name, owner, version, modified time) is saved. Then:
- no id in the config → fine, none is required until creation;
- an id set-up supplied → it must be absent from the inventory and not the hosting id; the inventory is read again: a
  new app carrying it (expected name, owner the test admin) means set-up creates at once — that app is the one;
- an id that was not in set-up's own record, or one any listed app carries → `APP_ID_NOT_FROM_INIT` / `APP_EXISTS`.

Each `add-…` command re-records the config's digest after its own check, so an id or address introduced by anything
else between set-up and publish refuses (`CONFIG_CHANGED`).

**The database's address in the built files.** If the built files would carry it, `push` STOPS (`ADDRESS_IN_BUILD`).
The builder and the Opus chat first look for a way to keep it out; if there is none, he is told exactly who could
fetch it and decides. Never an allow-list entry by the builder.

**Two paths, never mixed (H5).** Which one applies is read from what `init` is seen to do — the app inventory
straight after it — and written once to the journal as *the publish path*; every later step refuses the other
path's success test (`PUBLISH_PATH`):
- ***made at set-up*:** `init` created the app (one new app, expected name, owner the test admin; on the ledger at
  once). Its id is known, so the pins can be added before the first publish. The first publish is then **an
  update**: it must make **no new app**, change that one app's version and nothing else.
- ***made at publish*:** `init` created nothing. The first publish must make **exactly one new app**. The app's id
  is not known beforehand, so the first version is **always the inert one** — whether or not the tool lets tables
  be added first — and the version with tables, identity query and pins follows as an update.

**The first publish** (`push --first`, no pin yet):
1. takes the publish lock (a second attempt alongside: STOPPED) and writes "started" to the journal, with the publish
   path and the app inventory taken before it;
2. sends; then reads the app inventory again;
3. requires, by its path: *made at publish* — **exactly one new app**, its name "Talon limits", its owner the test
   admin, its id the config's; *made at set-up* — **no new app**, the ledger's app alone changed; on both, **every
   other app's version and modified time unchanged**, the hosting app's above all;
4. only then writes the app-id pin and "done".

**An interrupted first publish (N3).** A journal reading "started" without "done" (a lost reply, a killed run) refuses
every publish until `reconcile`, which reads Microsoft's app list under the same lock and compares it with the
journal's inventory:
- the outcome step 3 requires for the recorded path (one new app; or, *made at set-up*, the ledger's app at the
  new version and no new app) → pin it, "done";
- the tool's own saved reply shows it refused before creating anything → clear, a retry is allowed;
- **no new app, or anything unclear → still outstanding, publishing stays stopped** (`PUBLISH_OUTSTANDING`): Microsoft
  may still be finishing the first one. `reconcile` may be run again; it never clears on an empty list;
- two new apps, a wrong name or owner, another app changed → FAILED.

If the list stays empty, only the Opus chat may release it, on record: two readings at least 30 minutes apart, both
empty, he told. The retry is then checked against the journal's **first** inventory, so a late first app beside the
second is FAILED with both on the ledger for removal — never a silent second app.

**The path governs the driver and the approval (round 3, item 8).** The committed driver always adds the tables
before its first publish, and the committed approval step accepts an inert version only after the tool has refused
an addition — so *made at publish* could not run where additions would succeed. Both change: after `init` the
driver reads the recorded path and takes that path's command order (§13.5), and `approve-generated` accepts an
inert version on **either** of two recorded reasons — the tool's own refusal of an addition before the app exists
(as committed), or the path *made at publish*, which rests on **a verified absence**: the app inventory straight
after `init`, read under the lock, shows no new app, and the config carries no app id. An inert approval with
neither reason is refused as before (`INERT_NOT_JUSTIFIED`); a path recorded without that inventory is no reason.

**An inert first publish** — on the *made at publish* path always, and on either path if the tool refuses to add
tables before the app exists: the skeleton with no data is its own approved version (stages 1–2, approved and pinned
as *inert*), published by the steps above; `share` refuses an inert version. Then the additions, the pins (§13.5),
`approve-generated`, a pinned publish and `verify` — same checks. `share` needs `verify`'s proof for the approved
commit holding all three tables, the identity query and the pins — never the first version on the *made at publish*
path, and nothing of a kind whose removal is not on file (§13.4, H2).

Later publishes: the config's one app id must equal the pin; the hosting id appears nowhere, in any form (read two
ways — `LT_HOSTING_APP_ID` and the hosting config's own — which must agree).

### 2.4 The browser guard — `limits-guard` (A4)

**Fix round 4, his D4245 (18 Dec 26):** the run-time guard (`createGuard`) and `keepProfile` may be opened in fix round 4 only, and only so the guard records once that it tripped and why and each window says whether it is still open — after part A has checked both limits files and every part of `createGuard`, with no change to what decides whether a request may pass, four readers and the real-browser tests (design: `raptor-port/docs/superpowers/plans/2026-12-17-db-limits-round4-design.md`).

The only door to Microsoft's pages for all three profiles. Profiles run on Playwright's own Chromium with service
workers blocked — **never an installed Edge or Chrome channel**, which can sign in silently with a Windows account (his
work account is registered on this PC, D4051).

- **One interception path:** a single route on the browser context. No script may add a route of its own (structure
  test). C4's lost reply is a rule inside it (`dropReplyOnce` for one approved request: fetched, finished at Microsoft,
  the reply dropped).
- **Every request** is fetched by the guard itself, never following a redirect. Unlisted host: aborted. Web sockets:
  listed hosts only.
- **Redirects (N1).** The browser is never handed a redirect to follow — Playwright's Chromium follows one without
  asking the route again. A redirect reply to a **change**: refused (`REDIRECT_ON_CHANGE`), nothing passed on. To a
  **read**: the guard checks the next address by the same rules and makes that request itself (a page navigation is
  ended and the checked address opened as a new, routed one); five hops at most; an unlisted or unbound hop is aborted
  and receives nothing.
- **The first look has its own stricter rule (D4323, D4326, built 22 Dec 26):** in its one window only a fixed order passes - the
  database's front address, Microsoft's sign-in, one post to the one extra Microsoft server he approved by exact name, one post
  to the database, its front address once more - then three exact reads (who is signed in, which organisation, the user list) from
  a separate tab. It ends by itself; no Power Apps page, no Enter, no account check before the database's own answers, no pass
  saved. Neither the sign-in mode nor the limited check below applies to it (`raptor-port/docs/superpowers/plans/2026-12-21-db-limits-first-look-design.md`). On the real store `signin`,
  `signin-data`, `before-record`, `bind` and `observe` stop `AWAITS_DESIGN` until each has its own design; what this
  section says of them is the design they start from, not what runs today.
- **Sign-in mode**, the one exception, entered only for a step that is his (a sign-in, one of his clicks) and left by
  a full account check: the browser handles Microsoft's sign-in hosts itself; the guard makes no `operate` call, passes
  no change to any other host and records nothing (§3). Leaving it needs a listed host, the bound environment and the
  profile's bound account. **Before the bindings exist (round 3, item 2)** — his first sign-in to each profile, in
  part one — it is left by the limited check instead: a host on the first-look list, the private file's environment,
  and session details whose tenant and directory id are the private file's for that profile's letter (for B and C
  the complete settings, which exist by his step 6). That check lets the first look or the observe pass go on and
  nothing else; no change passes on it.
  **How he gets in and out (chat 408, after the 6a read — Opus 4, Fable H1, security M2):** a `signin <letter>`
  command opens the profile, enters sign-in mode before its first navigation, opens the maker page, waits for him,
  and leaves by the limited check before the bindings exist, by the full check after; `first-look` and `bind` require
  its record. **The database's own sign-in** is a second, separate step, `signin-data <letter>`, allowed only after
  the first look has confirmed the database's address: inside it the one change that may pass is Microsoft's sign-in
  reply to the **confirmed** data origin, unrecorded. **His connection approvals (§11 step 8)** are his clicks too:
  inside one, a change to a host on a short his-click list in the lists record (empty until 6b names the addresses,
  each read by the security reader) passes unrecorded, and the inventory after must show exactly the one expected
  connection, by the expected account. Nothing else changes outside his click.
  **A database sign-in that lapses between commands (chat 410, after the second fix read — Opus M4, Fable L5; the
  agent's reading):** each command is its own browser run, and the database's sign-in may last only one run, so
  "run `signin-data` again" alone could never get the sitting past its first database step. A command whose
  database read meets a 401, or a redirect to a sign-in host, may therefore renew it **once, inside its own run,
  under exactly `signin-data`'s rules** — the confirmed data origin, the approved sign-in hosts, one form POST from a
  sign-in host — **only if Microsoft completes it without asking anything** (his own sign-in at the sign-in host
  still valid); `session()`'s account check then runs again before the read is retried once. If the sign-in page
  waits for any input, the command stops `DATA_SIGNIN_NEEDED`, and he runs the same command again with `--signin`:
  it opens the database sign-in as his step inside that run, leaves it by the same checks, and goes on. Nothing is
  recorded in either; no other host and no other change passes.
- **Second layer:** the browser's own list of requests, which does show each redirect hop, is compared with what the
  guard passed. A request the guard never passed, or a host off the lists: FAILED "tell him", the session closed. This
  sees a hop after it left; the rules above are what stop one.
  **What that list can and cannot show (round 3, item 5).** The browser lists a request when it is *attempted* —
  one the guard refused is on the list too, and being listed does not mean it reached Microsoft. So every listed
  request starts as *attempted* and no more, and is then given one of three states from the guard's own record of
  what it did with it:
  *refused* — the guard aborted it before fetching, and the browser shows it failed: it did not leave;
  *confirmed* — the guard fetched it itself and holds Microsoft's reply: it left, as an approved request;
  *uncertain* — anything else: no guard record for it, a fetch begun with no reply, a failure the guard did not
  cause. A refused request is never counted as sent; an uncertain one is never counted as *not* sent — it stops
  the work it belongs to (`REQUEST_UNCERTAIN`), the Opus chat's call. In the tests the proof of what arrived is
  the stand-in server's own log, never this list (D13).
- **A read** passes if its host is listed and it names no environment but the bound one. **In the first look and
  the observe pass this rule does not apply (B2):** there a request passes only as a row of the approved reads list
  (§13.3), and everything else is refused unsent.
- **A change** (anything not a plain read) passes only if it matches **exactly one approved operation**: method, host,
  path, and inside the request — environment, organisation, the target's id, the names being written. Every id in it must
  be the binding's, the accounts binding's or the ledger's for the declared target. Unrecognised or matching two:
  aborted, logged privately. Read-shaped posts Microsoft's pages make are recognised by pattern; the first real run
  fails closed, and each real shape is then pinned by a test with made-up values (the hosting script's way).
- **Approved operations, round 1 — set-up:** make, edit and delete a `Talon …` role; give or remove one to B or C;
  make, edit, switch on or off and delete a `Talon …` flow; delete a ledger thing in removal. (Publisher, solution and
  tables: §4.7, fallback only.) **By which route each of these reaches Microsoft — the maker page's own control, or
  the database's documented interface — is the route gate's (§13.3, B4): the pages by default, the other closed
  until his answer to Question R is on record.**
- **Approved operations, round 1 — practice rows (N5),** made by the harness's own saves. Each try declares first, to
  the guard: its id, the profile's letter, the table and the rows it will write — made-up contents, by digest. Then:
  create a row; change a row; delete a row; one grouped save (C3, U2 — only the declared rows, in one request); start
  a ledger flow the app may call; **seed** (the admin's profile only, the seed file's rows by digest, every ledger
  flow off). Each passes only for one of the three `talon_` tables, in the profile of the declared letter, with the
  declared contents, while its try is the one running; a changed or deleted row must be one that try or its fixtures
  made. Any other table, account, row or contents is aborted. Direct-door probes stay reads. Nothing else.
- **`operate(page, operation, target, fn)`** is the only way to click, type or press. Before: the address's environment
  is the bound one (in the path, never a query, never "Default-"); the account control and session details name this
  profile's bound account **[changed by D4323: see §13.4 step 2]**; no sign-in host, new window or interruption since the last full check; for an existing thing,
  **the selected object's id is the ledger's id for the declared target**; for a new thing, its name is on the approved
  names list; the surface is not one of his clicks (sign-in, consent, connection approval, trial extension, licence).
  After: the address again; the ledger entry written from Microsoft's reply.
- **`inventory(page)`**, read-only: tables, solutions, publishers, roles, apps (with version and time), flows,
  connections. Used before and after everything that makes something.
- **Structure test:** a driver script that calls a Playwright action, a route, or a page-side fetch outside the guard
  fails, naming the line.

## 3. Privacy (A8–A10)

1. **Scripts print only fixed outcome lines** from one table — a code, an account letter (A admin, B member, C third
   user), a count. Tool output, error text, request contents and rejected file names are never printed, masked or not;
   they go to `results/` on D and the line says where. The mask stays as a second layer on what is written there.
2. **The report** is one fixed table: the 13 round-1 try ids, each field with its permitted values (a verdict from the
   four, a route name from a fixed list, numbers). Any other field or value throws. Prose around it is the Opus chat's,
   and swept.
3. **The sweep** refuses, in any file bound for the project and in the harness's built files: a GUID (hyphened, braced,
   32 bare hex), the 30-hex-dot-2-hex host form, email-shaped text and `%40` forms, `dynamics.com`, `onmicrosoft.com`,
   `powerplatformusercontent`, the tenant's short name, any private or pinned value, any picture or other binary file,
   and every entry of the private refusal list (the kit's names and example ids — private part). Made-up values pass
   only through an allow-list beside its tests; the plans' own mentions of those host words pass by a named entry there.
4. **No recording (N9)** — no request, reply, picture, trace or video — from the moment a page heads for a sign-in host
   or one of his-click surfaces until the full account check has passed on a settled page afterwards: the redirects
   and the page he is returned to are inside that silence, since a return address can carry a one-time sign-in code.
   Traces are off by default. **Outside it, the private request log keeps only a fixed list of evidence fields** —
   time, try id, account letter, the approved operation's name, the host's kind, the table, the reply's status and the
   database's error code, a count, a duration. Never a whole address, a query string, a header or a body; a field off
   the list throws. A try's own evidence — the database's reply to its declared save or read: the row, its version,
   the error — is kept by that try's record, from the database's data address only, without the request's headers.
   Sign-in material is kept out of every retained file, not removed from it afterwards. Milestone pictures go to him
   in chat only, cropped.
5. **The kit's runner and the building tools' isolation:** §4.3.
6. **The one exception, said outright (M1): sign-ins kept between the sittings.** The three browser profiles hold
   his sign-ins from part one to part two. (The publishing tool's sign-in is the hosting trial's own, D3366 — this
   test found it there and leaves it as found, recording which account it showed; D4045's Windows entry is the
   kit's, apart.) The profiles are **approved places, not evidence**: on D, never in the project; no script opens,
   copies, lists the contents of or sweeps a profile's files, and nothing from one enters `results/`, a shape record
   or a report — the browser alone reads them. They last no longer than the test: removed at its end (§8), and at
   once if the test is abandoned or the Opus chat calls a long stop between the parts; the removal is **verified**
   — each folder seen gone, a listing of the profiles folder kept — and an interrupted clean-up goes on from where
   it stopped and is never recorded done unseen.
   **A local clean-up of its own (round 3, item 9).** The committed removal needs the complete accounts binding
   and the first app inventory, and neither exists if the first look fails. So the profiles have a removal that
   needs neither: `abandon-local`. Each profile folder goes on a local *made here* list the moment it is created,
   before his first sign-in to it. `abandon-local` reads that list and the private console record only — no
   binding, no inventory, no private settings beyond the folder's place, no request to Microsoft — removes exactly
   the listed folders inside the test's own profiles folder on D, sees each gone and keeps the listing. It may run
   at any point from the first sign-in on, with Microsoft unreachable, and goes on from where a killed run stopped.
   **What is still owed at Microsoft is recorded apart**, in an *owed* record — everything the ledger holds, or
   "nothing made yet" — and `abandon-local` never marks any of it done; that waits for the ordinary removal (§8).
   The kit's Windows entry and its run folder keep their own removal (D4045, §8).

## 4. The kit wrapper

Only the kit's table program is ever started, by `limits-kit` alone, from a run folder on D that holds no app. The
kit's own scripts never run. Its roles part is not used (D4045 reading 5): roles are made in the maker pages (§5).

### 4.1 The sign-in gate (A3, N2) — his answer to Question Q

**What the kit's own sign-in lines show** (private part §4.1): a signed-in call uses a saved sign-in whose name matches
the account argument, if the sign-in library lists one; when it lists none, the program asks Windows for **its default
account**, silently, before any box. The first sign-in always goes that way — nothing is saved yet. The id check that
follows guards the write, not the attempt.

**What is known, and how** (the Opus chat's evidence, 15 Dec 26 — private, `D:/raptor-work/402/signin-gate-evidence.md`,
a copy kept beside the gate file):
1. **Which account is Windows' default here:** Windows' own record on this PC, read without changing anything, says a
   personal one, and that the Windows user has no work-account sign-in of its own (Windows' "primary" token absent) — which does not mean Windows holds no work-account sign-in: his work account is registered on the PC (D4051), with its own; the stop that counts is the default (corrected 15 Dec 26 after the security read). That the kit's silent ask uses this
   same default is **a reading** — Microsoft's pages do not say it in writing — and is said to him as one.
2. **Whether a later run finds the test admin's saved sign-in:** Microsoft's pages do not settle it.

A silent attempt as his work account is permitted by neither D4045 nor D4051, and telling him is not proof. So the
gate does not open on evidence alone, nor on "he was told": **it opens on his answer to Question Q**, put to him on
15 Dec 26 — **answered A (D4080)**; the gate file records his "A" in his words, with the evidence.

- **A — the kit**, with the Windows check below before the sign-in launch and before every signed-in call; and, if a
  later run does not list the test admin, the box on each signed-in call, he signing in each time, the name filled in.
- **B — no kit:** the publisher, solution and tables through the maker pages (§4.7). The wrapper is not built.

**The gate file**, `private/signin-gate.json`, written by the Opus chat: his answer (A or B), in his words, with its
date; the evidence above with who read what and when. Under A the wrapper adds what the look call showed of later
calls — *unknown*, *held* or *box each call* — and can write nothing else in it. `limits-kit` refuses the sign-in launch and every signed-in call unless the answer recorded is A.
No other field of the file can stand in for his answer.

**Under A, the wrapper enforces, whatever else is true:**
- **The Windows check, read-only, before the sign-in launch and before every signed-in call:** Windows' default
  sign-in account is set and is still a personal one, the Windows user has no work-account sign-in of its own, and the device's joined and registered state is unchanged since his answer (its digest kept in the gate record).
  Anything else — unset, a work account, unreadable — is STOPPED "tell him" (`WINDOWS_DEFAULT_CHANGED`), before any
  silent ask.
- **Later calls start *unknown*.** In that state only two signed-in calls are allowed: his sign-in launch, and one
  silent look call after it (read-only, behind the Windows check). It passes identity as the test admin with no box →
  *held*, recorded. It ends "sign-in needed" → STOPPED, recorded as *box each call*. Until one of the two is
  recorded, the build-tables call and the after-check refuse (`LATER_CALLS_UNKNOWN`).
- ***Held*:** signed-in calls run silently. One that ends "sign-in needed", or names anyone but the test admin, is
  FAILED "tell him" — no retry.
- ***Box each call*:** every signed-in call is a line he runs in his own window, as the sign-in launch is (§4.5) — the
  card shown each time, he signing in each time. The build-tables line gets its live readings from the guard by the
  hand-off of §4.4.
- Both identity arguments on every call, from the fresh private read. The box argument appears only in a line he
  runs; **the wrapper never adds it to a call it starts by itself.**

### 4.2 The run folder, in zones (§6 K3–K7)

- **Reviewed zones, checked by digest:** the private building tools and the private runtime (§4.3 — each Microsoft's
  zip, checked against Microsoft's published checksum, the one unpacked tree pinned); the package store (the lock file pinned after the one restore, the
  store's digest pinned); the built program (pinned after the one build); the kit's source files (each equal to the
  card's digest).
- **Our zone — everything else:** our three small files (target, names, tables) and our package-feed settings (every
  feed cleared, Microsoft's package site only). **Refused anywhere in it:** an app's publish config, a package manifest,
  a script file, a packages folder, the kit's roles part, a plug-in folder, a seed file.
- **Refused in any parent folder up to the drive:** a publish config, a build-settings or package-feed file.
- **Refused** if the folder lies inside the project, the hosting worktree or the harness.

### 4.3 Starting it (A8, A9)

- **`runDirect(program, args, {cwd, env})`**: the private `dotnet` by full path, started directly with its arguments as
  a list — no command interpreter, no shell. Output is captured to `results/kit/`; only outcome lines are printed.
- **The sign-in launch** is separate: one line he runs in his own PowerShell window (the box needs a real console); the
  program's own lines appear only there. Its result is judged by a silent look call after.
- **Two settings sets, each built from an allow-list, never by stripping:**
  - *to build:* home, user folders, package store, download stores and temp all inside the run folder;
    `DOTNET_GENERATE_ASPNET_CERTIFICATE=false`, `DOTNET_ADD_GLOBAL_TOOLS_TO_PATH=false`,
    `DOTNET_CLI_TELEMETRY_OPTOUT=1`, `DOTNET_NOLOGO=1`, `DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE=1`,
    `DOTNET_MULTILEVEL_LOOKUP=0`;
  - *to run the built program:* system paths and the real user profile (Windows' sign-in needs it), nothing else.
  - Neither carries any inherited `DOTNET_*`, `NUGET_*`, `MSBUILD*`, `PA_CLI_*`, `CI` or the kit's sign-in-app override.
    The test asks for the approved replacements by name and refuses an inherited location.
- **Tools and runtime (N8).** The private folder holds Microsoft's supported building tools **and the exact runtime
  the kit's program is built for** — the supported tools do not carry that older runtime, and the copy elsewhere on
  his PC is not used. Before the build, the private folder's own list of tools and runtimes must show both
  (`RUNTIME_MISSING` otherwise). The program runs on that private runtime as built — no setting lets it roll forward
  to a newer one. That its target runtime is past Microsoft's support is a finding for the report.
- **The download step is separate from the build.** Before it, the **whole** list of what it will fetch — every
  library the three direct ones pull in, and the packs the tools themselves fetch to build for the older runtime — is
  read from Microsoft's package site (read, not downloaded) and checked: Microsoft's own, plus Newtonsoft.Json
  (D4050). Any other library not Microsoft's: STOPPED, put to him before it is downloaded. After the one download the
  lock file must hold nothing off that list, else FAILED.
- **The build fetches nothing:** it runs with downloading switched off and the lock file enforced; a build that asks
  for a package is FAILED.
- **Before and after the first build** (read-only): the user's certificate list and the usual tool and package folders
  under his profile — a new certificate or a new file there is FAILED. No shared package store is ever cleared.
- **The offline check call is the proof it runs:** the built program is started directly, on the private runtime, and
  must finish the offline check before the gate is asked anything. A program that built but will not start is
  STOPPED there, long before a sign-in. Nothing after the build downloads.

### 4.4 Before and after each call (A6)

**Before every call:** private file, pins and binding fresh; the call is one of the four allowed (offline check, look,
build tables, after-check — the kit's other calls and "no call named" refuse); zones (§4.2); the target file written by
the wrapper from the binding; the table file is exactly the three `talon` tables with §5.1's ownership and no real
value; publisher and solution names start `talon` / `Talon`; settings (§4.3); for signed-in calls the gate, the
Windows check (§4.1) and discovery.

**The build-tables call also needs a single-use approval:** one digest over the binding, the test admin's ids, the run
folder's path, the three files, the kit's sources and the built program, the **before-inventory** (full, under 30
minutes old, showing none of the three tables, no `talon` publisher or solution, **none of the four role names**), and a
passed look call *from this run folder* listing all three tables missing. The Opus chat passes the digest; the wrapper
recomputes every part straight before starting, then marks the approval used. A changed input, a reused approval or a
look call from another folder: STOPPED.

**The live inventory, read again (N6).** Recomputing the saved inventory does not show the environment is still as it
was. So, straight before the build-tables call starts, under **the making lock** — one exclusive lock, the same one
§2.3 calls the publish lock, shared by `limits-kit`, `limits-send` and every set-up change the guard passes, so no
set-up runs beside an installation — the guard
reads the inventory afresh and compares it with the approved one: tables, publishers, solutions, roles and apps, by id
and by name. Any difference cancels the approval (`INVENTORY_MOVED`): a fresh inventory, a fresh look call, a fresh
approval. The lock is held until the after-inventory below is done.

**After every call:** every email-shaped text in the raw output is the test admin's; the kit's own identity-passed line
is there (signed-in calls); every id is the binding's or the accounts binding's; the target file unchanged; no new file
outside the build folders.

**Straight after the build-tables call, before any further call:** the after-inventory must show exactly three new
tables, one new publisher, one new solution — no new role, plug-in, app, flow or connection — and every app unchanged;
then `compareTables` (the table file against what the maker pages show). More or less: FAILED, nothing further runs.
**An interrupted or failed build-tables call:** a fresh inventory first; what exists goes on the ledger by the Opus
chat's confirmation; no retry on the old approval; the fallback never starts over a partial build.

**The kit's creation is one batch, and its removal is ready before it starts (round 3, item 6).** The
build-tables call makes five things in one run — three tables, one solution, one publisher — with no pause
inside it, so "one of a kind first" (§13.4) cannot hold here: the wrapper does not stop the program between two
tables. The call is therefore **one expressly bounded batch, `kit-batch`**: exactly those five, nothing else,
as the after-inventory above already requires. Its single-use approval also needs, on file and approved by the
Opus chat (`REMOVAL_NOT_READY` otherwise):
- a removal for **each** of the five — under the documented route its documented delete row, read with 6a; under
  the clicking route a manual procedure on Microsoft's own page, naming who carries it out;
- a procedure for **a part-finished build** — any subset of the five found by the fresh inventory — in its order
  (tables that link to the day first, then the day, the solution, the publisher);
- a record that **he was told, before part two,** that a clean-up by hand could take in all three tables, the
  solution and the publisher (§11 step 9).
**Straight after the batch** — the after-inventory and `compareTables` passed — and **before any role is made or
anything shared**, the removals are verified: under the clicking route each kind's delete control (a table, the
solution, the publisher) is captured, refused unsent, and its row read (a 6c batch); under the documented route
the rows were read already and each is checked against the real thing's id. Until that is done the making lock
lets no role, share or publish start (`REMOVAL_NOT_READY`). The fallback (§4.7) makes its things one at a time
and keeps the one-of-a-kind rule.

**Under *box each call*: the reading hand-off (N6 follow-up).** The line he runs is its own process and has no
browser; the guard, with the test admin's profile, is the Opus chat's. Under *held* both are one process and nothing
here applies. The line he runs **is the wrapper**: it takes the making lock first and keeps it until the last reading
below is checked, and it is still the only thing that starts the kit's program. It gets its readings from **the
reading service**:

- **What the service is.** `limits-guard` in a reads-only mode, started by the Opus chat in the process that holds
  the test admin's profile, only when the gate file says *box each call* and an unused approval exists. While open,
  that guard passes no change and no click (`READINGS_ONLY`). It listens on one local pipe on this PC — named from the
  private folder, as the making lock is — and answers **three questions only, in this order, each once: the inventory
  before, the inventory after, the tables as the maker pages show them**. It only answers: it never calls out, starts
  no program, and holds neither the kit's arguments nor the box argument. The pipe must refuse a caller from another
  PC; the builder shows that by test.
  **Changed after Order 4 (the Opus chat's technical call, 15 Dec 26):** Node on Windows gives no reliable caller
  machine for a named pipe, and Windows can serve a named pipe over the network, so the service does not use one. It
  listens on **loopback TCP only — bound to `127.0.0.1`, a port the operating system picks, never `0.0.0.0`, `::` or a
  host name** — which no other machine can reach, and it refuses (`REMOTE_CALLER`) and closes any connection whose peer
  address is not `127.0.0.1`. The port is written, with the session, in the private folder only. Read "pipe" below as
  this channel. The session key (§4.4) still guards every answer, so a caller on this PC without the key gets nothing.
- **The session — bound to that one approval.** Opening the service writes one private record,
  `approvals/readings.json`: a random session id and a random key, the approval's digest, the binding, the run
  folder, the sitting, the time. One session serves one build-tables call and is then spent; it is good for 30 minutes
  from opening. A second service beside it, or a second session for one approval, refuses.
- **Each question** carries the session id, a fresh random number, which of the three it is, and the approval's
  digest, the binding, the run folder and the sitting — signed with the session's key. **The service answers only
  if:** the signature holds; all of those equal its own record and the private file read fresh; the question is the
  next in order and not yet answered; the making lock is at that moment **taken** (it tries the lock and must be
  refused — a reading asked while nobody holds the lock is `NO_LOCK`); for the first question the approval is still
  unused, for the other two the installation record reads "started" under this approval. It then runs the **full
  account check** on the admin's page (the bound account, the bound environment, no interruption since), reads live —
  never from a saved file — checks the account again, and replies with the session id, the same random number, the
  kind, the time taken and the reading, signed.
- **The wrapper believes a reading only if:** the signature holds; the session id, the random number and the kind are
  its own question's; the time taken lies after its question was sent; and the reading passes the inventory's own
  shape check. A reading is data only — a reply carrying anything else (an argument, a path, a digest to use) is
  refused whole. The program must start within 60 seconds of the before-reading.
- **Before the program starts — STOPPED, the program never started, the approval spent** (a fresh look call and a
  fresh approval are needed): no service or no session (`NO_READING`); a session or reading past its time
  (`READING_STALE`); a session for another approval, binding, run folder or sitting (`READING_FOREIGN`); a session or
  an answer used before (`READING_REUSED`); a bad signature, a wrong random number or kind, an extra field
  (`READING_ALTERED`); the account check not passed (`ACCOUNT`); the inventory differing from the approved one
  (`INVENTORY_MOVED`). The wrapper's own saved before-inventory never stands in for the live one.
- **The moment the program ends — passed, failed or killed — and before anything else,** the wrapper asks the second
  and third questions on the same connection and makes the checks of "Straight after the build-tables call" above.
  Either reading missing, late, from another session or altered: FAILED "tell him" (`AFTER_READING`). The
  installation stays recorded as started, so every kit call, every send and every set-up change the guard passes
  refuses; the only way on is the interrupted-call rule above — a fresh inventory by the Opus chat's guard, what
  exists put on the ledger by its confirmation. Never a retry, never "done" on a reading the wrapper did not get.
- **Nothing else can run between the two inventories:** the wrapper holds the making lock throughout, the service
  passes nothing but its three answers, and a lost connection or a killed wrapper spends the session and leaves the
  installation recorded as started. The service waits 30 minutes at most for the later questions (he may be signing
  in), then closes itself, spent.
- **What this does not widen.** His window gets a caller on one local pipe: no browser, no profile, no sign-in of its
  own. The browser gets nothing new: the two reads are the guard's own, in a mode that refuses everything else. The
  key lives only in the private folder, where the approval already lives; whoever can read it could already forge the
  approval, so it adds no new secret to guard. The box argument stays in the line he runs and nowhere else: **the
  wrapper never adds it to a call it starts by itself**, and the service starts nothing.
- With an installation recorded as started, the line he runs refuses (`INSTALL_OUTSTANDING`) without asking for a
  reading; the fresh inventory is the Opus chat's guard's.

The record says in words that during a call the stops see nothing; they check before and after only.

### 4.5 His sign-in (D4045, D4051; §6 K15)

Only under answer A (§4.1), and after the Windows check. Before the box opens the agent shows him one card: the
account to pick — his test admin, the name filled in; his work account also shows in the box and is not picked; if the
box offers anything but "sign in to this app only" — registering the PC, letting an organisation manage the device —
**he stops and clicks nothing more**, and the agent takes over. The launch refuses unless that card was shown in this
sitting (an acknowledgement under 30 minutes old). Under *box each call* the same holds for every signed-in call;
for the build-tables line the reading service (§4.4) must be open first, and his line — unchanged, one line — finds
it by itself: he does no more than run the line and sign in.
Second layer: Windows' device state read before and after (read-only); any change is FAILED "tell him". Nothing is done
to hide, avoid or switch off device management.

### 4.6 Run order

1. His answer A on the gate file (§4.1). 2. The building tools and the runtime fetched and checked; the whole library
list checked; the one download; the one build, fetching nothing; the offline check, run. 3. Both bindings, the
before-inventory. 4. The Windows check; his sign-in (§4.5). 5. One silent look call — *held* or *box each call*
recorded; a look call must pass identity and list three tables missing. 6. The batch's removals on file (§4.4, item 6); the approval; the live inventory read again
under the making lock; the build-tables call; inventory and `compareTables` at once. 7. The after-check and look calls.
8. The batch's removals verified — before any role or sharing.

**Step 6 under *box each call*** (§4.4's hand-off), in order: the look call, his line → the Opus chat's guard takes
the before-inventory and the approval is made and passed → the Opus chat opens the reading service → the card is
shown → he runs the build-tables line, which takes the making lock, asks the before-inventory, starts the program (he
signs in), and at its end asks the after-inventory and the tables and compares → the service closes, spent. Step 7's
calls are his lines too and need no reading.

The kit's own limits — no unique keys, fixed date kinds, links that refuse a parent's delete, auditing switched on for
everything (so V1's and V4's figures are "with auditing on") — are findings for the report, never quiet changes.

### 4.7 The fallback: tables through the maker pages (D4042)

Used if his answer to Question Q is B — or, under A, if the kit's first sign-in fails, he told first — and only from a
clean inventory. Built only then:

- our own list of the three tables (on D; `checkTableList`: three tables, `talon_` names, ownership stated, no real
  value);
- **the publisher and the solution first (N5)** — Microsoft's default publisher can carry a random prefix, so the
  tables would not be named `talon_…`. Two approved operations: make the test's own publisher, prefix `talon`; make
  the test's own solution under it. The inventory must then show both, the prefix exactly `talon`, each on the ledger,
  before any table is made (`PUBLISHER_NOT_VERIFIED`);
- three more approved operations — make a table, add a column, add a link — each only for a name on the checked list,
  only inside that solution;
- the before-inventory read again straight before the first make, under the making lock (§4.4), and the same
  after-inventory and `compareTables` after;
- removal: tables, then the solution, then the publisher, from the ledger (§8).

## 5. The permission set-up

### 5.1 One permission table (A12)

Ownership cannot change after the tables are made: **`talon_day` organisation-owned; `talon_item` and `talon_event`
user-owned.** `talon_item` and `talon_event` each link to a day. Rights: C create, R read, W change, D delete, Ap link
from, ApTo be linked to; depth *own* or *all*. Nobody gets assign or share.

| Role | `talon_day` | `talon_item` | `talon_event` | Allowed control | Refused control |
|---|---|---|---|---|---|
| `Talon none` | — | — | — | opening the app | create an item |
| `Talon own` | R all, ApTo all | C R W D Ap, own | — | create an own item linked to a day | read or change the other account's item |
| `Talon append` | R all, ApTo all | — | C own, R all, Ap own | add an event linked to a day | change or delete an event — its own and the other's |
| `Talon basic` (an approximation, labelled) | C R W D, Ap, ApTo — all | C R W D, Ap, ApTo — all | C R W D, Ap, ApTo — all | change a day | **none** — it allows everything tested; never invented |

**`Talon basic` (N10)** stands for the IT side's recorded answer of 19 Nov 26 — their basic role allows almost
everything, editing and deleting included. That answer does not give each right, so every result under this role is
labelled "under an approximation of the basic role"; the exact rights stay a question for the IT side later.

**Every round-1 try's role set and rights** — B and C both hold the role unless a try says otherwise:

| Try | Role set | Rights it needs |
|---|---|---|
| G1 | `Talon own` | item C R W D, Ap; day R, ApTo |
| C1 | `Talon basic` | day R W |
| C2 | `Talon basic` | item C R, Ap; day R, ApTo |
| C3 | `Talon basic` | day C R W, ApTo (C for the deep insert — a new day with its rows; the role grants it; added by the Opus chat after order 3, 15 Dec 26); item C, Ap; event C, Ap; to start its flow, the flow's run right (§6) |
| C4 | `Talon own` | item C R D, Ap; day R, ApTo (D for "no deletion undone" — a real delete of its own item, retried; the role grants it; added by the Opus chat after order 3, 15 Dec 26) |
| K1 | `Talon basic` | day R W |
| P2 | `Talon append` | event C R, Ap; day R, ApTo — its change and its delete of an event are the refusals under test |
| U2 | `Talon basic` | day R W, ApTo; item C R W D, Ap; event C R, Ap |
| W1 | each of the four in turn | the probe table itself (§5.3) |
| E1 | `Talon none` | none on the three tables; what the fixed base lets it read of the database's user list is E1's own finding |
| V1 | `Talon basic` | R on all three (the rows are seeded by the admin) |
| T1 | `Talon none` | none |
| M1 | `Talon append` | event C, Ap; day R, ApTo |

`checkPermissionTable` refuses a blank cell, a try missing from this list, a try whose rights its role set lacks (a
link right above all), an "allowed" control for `Talon none` other than opening the app, and a refused control the
role does not exclude. Run with one needed right taken away, it must mark that try *not tested*. The role names and
this list live here only; the table file, the roles and the try scripts take them from it.

### 5.2 Making and switching roles

- The four roles are made through the guard as the test admin; none of the four names existed in the before-inventory.
- **`checkRoleState(evidence, expected)`** — effective rights, read by the admin from the database's own answers on what
  a user may do: direct roles, roles through every team, the business unit, **and record shares on the fixture rows**.
  **The depth of each right in §5.1's table is taken from Microsoft's per-privilege effective-depth answer, asked
  for that right (H3)** — never from the summary list of a user's privileges, which Microsoft documents as showing a
  team's rights at the lowest depth whatever the team grants. A right whose effective answer is missing, or is not
  exactly the table's depth, refuses — whatever the summary says.
  **That answer is a list (round 3, Astra's §3):** one right can come back as several grants — a direct role's
  and a team's. The depth is **the widest grant in the list**; a right the user holds at the *own* depth only by
  inheriting it from a team's role counts as held. **A valid empty list** — the answer arrived whole and holds no
  grant — means "no such right", the proof for a "—" cell; **a missing, failed or cut-off answer** is never read
  as empty: it refuses (`RIGHTS_INCOMPLETE`).
  Passes only if the set is exactly the expected test roles plus the fixed base needed to open the app. Any role named
  administrator, customizer or maker, any role off the list, any share: refuses. His screenshots of directory roles are
  entered by the Opus chat as "none" / "not none".
- **`checkSwitch`**: the old role absent after; the allowed and refused controls both right, from a session opened after
  the switch. Otherwise "did not take" → the try is *not tested*; the driver polls the role state (never a fixed wait).
  A role whose refused control is **none** (`Talon basic`) passes on the old role absent, its allowed control right,
  and one action the role before it refused now allowed — no refusal is made up for it.
- **A grouped try** (C3, U2) runs only after each of its single writes has passed alone under the same role set; a
  failure before that is *not tested*, never "not possible".

### 5.3 The proof for each operation (A11) — `checkProbe(operation, expected, evidence)`

Fixture rows are made first by the admin: one day; one item and one event owned by B, one each by C; their contents and
versions recorded.

**The order at the sitting (round 3, item 3).** The committed driver makes these rows, then proves the baseline —
B and C each refused a create, a read and a change on all three tables — then switches a role, which needs a
refused change of its own. Every one of those is a request the live guard passes only by a read row, and v3.1
learned the rows after the checks that need them. So, fixed:
1. the admin's creation of the fixture rows is **captured** (pressed, declared, refused unsent) and its rows read;
2. the fixture rows are made for real and verified by the admin's fresh read, each on the ledger;
3. B's and C's **create, change, delete and grouped save** on each table are captured — the changes and deletes
   naming those real fixture rows, each refused unsent, the rows untouched — and read;
4. only then the baseline, the role switches and the probes — every one of them as committed, none dropped: a
   refusal there is Microsoft's own reply to a request the guard passed, never the guard's.
A read needs no capture: the direct door's reads are documented rows, and the harness's own reads pass as reads.

| Operation | Allowed | Refused |
|---|---|---|
| Create | the exact new row exists, owned by the actor | the database's privilege reply, and no new row |
| Read | the expected record and contents returned | a known existing record — the admin confirms it before and after — is inaccessible to the actor |
| Change | the exact change saved | the privilege reply; original contents and version preserved |
| Delete | the original record gone | the privilege reply; the original record remains unchanged |

Evidence is the database's actual reply plus independent fresh reads by the admin (and by the actor after reopening).
Ownership counts only on the user-owned tables. An empty list is "restricted" only when the admin's read shows the row
exists; a timeout, a network error, an unavailable record, a disabled button, the wrong record or the wrong owner is
**"not shown"**, never a pass. **The direct door:** reads only, as the same account at the database's own address; a
rule that holds in the harness but not there is a finding. One table at the milestone; the rest in W1.

**The baseline, live:** B and C added, the app shared, only `Talon none` — every create, read and change on all three
tables refused for both. Anything allowed means hidden rights: stop, tell the Opus chat. For each role after: its
allowed control is refused before the role is given and passes after; its refused control stays refused. Beside every
permission result the report says: a pass here shows the rule can hold, not that the IT side's own build will hold it.

### 5.4 C2, for the try scripts

No unique key is needed: both accounts create a row with the same id worked out from the same made-up business identity,
contents distinguishable; released together, then in reverse order. Required: one success, one genuine duplicate
refusal, one surviving row with the winner's contents; both repeat and neither overwrites. First prove the code-app
library passes the chosen id through — one surviving row alone proves nothing (an update-or-create would overwrite). If
the library drops the id, the route is "unavailable"; a flow that keeps it is a separate workaround.

## 6. The flows (A7, A14)

Built now: **M1** (a row added to `talon_event` → one Teams message to C) and **C3's grouped save**. C1's flow only if
its earlier routes fail. Connectors: Microsoft Dataverse, Microsoft Teams, Office 365 Outlook, Notifications (D3387).

- **Two kinds of flow, two kinds of sheet (N7)** — one set of checks cannot fit both:
  - **a message flow (M1):** exactly one message action, the approved one; **exactly one recipient, a fixed value
    equal to C's bound sign-in name or email — a recipient taken from a row or any other changing value refuses**; its
    trigger a row added to `talon_event`;
  - **a data flow (C3's grouped save; C1's, if built):** **no message action and no recipient**; only the approved
    database operations, each on a named `talon_` table; the trigger that lets a code app call it, the flow inside the
    test's solution; who may start it — B and C, nobody else.
- **A private flow sheet** per flow: its kind; owner; trigger and its "run as"; **every action in order** — connector,
  operation, table or recipient, its connection, and whether it acts with the caller's rights or the connection
  account's; each connection — connector, its ledger id, the account it signs in as, his approval and when; who may
  start it; state.
- **The order, fixed (H4)** — each step needs only what the one before it left:
  1. **the connections first.** Each connection a flow will use is made and approved by him, by itself, before any
     flow exists — his click, on Microsoft's connections page — and goes on the ledger with its connector and the
     account it signs in as. Its removal is on file first (§13.4, H2). No first save, and no `add-flow`, is tried
     before this: Microsoft's pages need the connections for both. **Which connections, for whom (round 3,
     item 7)** — one row an account and a flow, as the committed flow checks already keep them apart:

     | Connection | Whose | For | His approval |
     |---|---|---|---|
     | the database's | the admin's (A) | the message flow: its trigger; and to write and save both flows | in A's profile |
     | Teams | the admin's (A) — or C's, if the admin has no Teams (§12, 4) | the message flow's one message | in that profile |
     | the database's | **B's own** | the data flow, when B starts it: its database actions act as B | in B's profile |
     | the database's | **C's own** | the data flow, when C starts it | in C's profile |

     Four approvals at the least, each his own click in the profile named. Microsoft may ask for more — for
     adding the flow to the app, or of B and C when each first opens the app: each is his, and the driver stops
     at it as at any connection screen. **The admin's authority never stands in for a caller's:** a data-flow
     action the sheet marks "the caller's rights" whose connection reads back as the admin's is refused
     (`CALLER_AUTHORITY`), and so is a caller's start with no connection of that caller's on the ledger. If
     Microsoft's pages offer no caller's connection for an app-started flow, that is recorded as a limit and the
     try's flow route is the Opus chat's call — never run quietly on the admin's;
  2. the first save, which cannot act (below), then **off**, read back as off;
  3. the real definition; **the off-state reading** — the whole saved flow read back, `checkFlow` passed. This
     proves what is saved, not what a run does;
  4. `add-flow` to the app, for a flow the app calls;
  5. **the first authorised run, a step of its own:** switched on only for its try, and what cannot be seen while
     off — who may start it as Microsoft enforces it, the start request itself — is learned here and nowhere
     earlier. **The two kinds have two first runs (round 3, item 7):**
     - *the message flow — its first triggering row.* It has no start request: it runs when a row is added to
       `talon_event`. That save is an ordinary practice-row create, its row read in the saves' batch (§13.4). The
       first run is: `checkFlow` on a read-back taken straight before; every other flow off, nothing seeded; the
       flow switched on; **one** declared event row added by its try; the flow switched off; the result read;
     - *the callable flow — its first start.* If the app forms a start request while the flow is off, it is
       captured then (refused unsent). If it does not, that is recorded as a limit and the first start goes by
       **a first-run procedure** read by itself beforehand (§13.7): every other flow off, nothing seeded; the flow
       switched on; one declared start pressed in capture, refused unsent; **the flow switched off again, and
       read back as off, while that captured start waits for its read**; then, the row read — **fresh checks**
       (the read-back whole and `checkFlow`, the callers' connections, the full account check, every other flow
       off) — on again, and one real start.
- **First save cannot act (A7, N7).** The driver saves a new flow as an unpublished draft where Microsoft offers one.
  Where it does not, it must be shown before saving that the first trigger cannot act: for a message flow the first
  save carries a trigger condition no row can meet and the fixed recipient; a data flow's trigger fires only when
  called, it is shared with nobody yet, and the driver starts nothing. Then the inventory shows it, it is switched **off** and read back
  as off, and only then is the real definition entered.
- **Before any switch-on**, the saved flow is read back whole and `checkFlow(sheet, readBack, bindings)` must pass:
  no blank; **the whole saved definition equal to the sheet's, action for action — an extra action, a missing one or
  another operation refuses**; every connection's id and account as the sheet's and a test account's; each action's
  rights (the caller's or the connection's) as the sheet's; who may start it no wider than the sheet's; each
  connection approved by him; every connector one of the four; its kind's rule above; trigger and "run as" as the
  sheet's. Read back again before each run of its try.
- The driver stops at every connection screen; he clicks; it goes on only after the full account check passes again.
- **Off unless its own try is running:** seeding and every other try refuse to start while any ledger flow is on.
- **Whose authority (A14)** — `flowEvidence` keeps four facts apart: who owns the flow; who started it (who added the
  row); which account each connection used (read back); what the result shows — the maker of a written row, or, for a
  Teams-only action, who the delivered message is from as C's Teams on the web shows it (entered as one of a fixed few
  words). "Runs as the flow's owner" is written only when the result shows it; otherwise "not shown".
- **Routes:** a route the IT side's restrictions would forbid (a plug-in, a database function) is "works here, not
  allowed there"; "unknown" is "conditional — the IT side to confirm". Neither can carry "works with a named workaround".

## 7. The first milestone

Nothing is sent before the three blind reads (§9) and the reads of the live join (§13.7). The first look and the
observe pass (§13.4) come before step 1 and change nothing. Before step 3 the removal of each kind about to be made
is on file (§13.4, H2) — for the kit's batch, all five and a part-finished build (§4.4). **Between steps 5 and 6
(round 3, item 3; this replaces v3.1's "create between 5 and 6, change and delete after 7"):** the admin's
fixture-row creation is captured and read; the fixture rows are made and verified; B's and C's creates, changes,
deletes and grouped saves are captured against those real rows and read — two recorded steps of the driver,
*fixture shapes read* and *save shapes read*, which its completeness check counts with the eight below. Only then
step 6, whose baseline and role switch need them. Then, each on file in `results/milestone/`:

1. **The first approval (§2.1, N4):** stage 1, then both bindings obtained and approved; the hosting app and every
   other app recorded.
2. **A wrong destination refused, nothing sent (D4040)** — shown before the sitting against complete made-up records
   (§10), and here again on the real approval, before any real change: `limits-send check` on four planted configs in
   a temp folder on D — the hosting app's id, an id an existing app carries, a made-up id that set-up did not write,
   another environment — each STOPPED with its own code; under answer A, `limits-kit` in a planted folder holding a
   publish config — STOPPED, program never started; the guard given one planted change naming another environment
   inside the request — aborted. A refusal coded `NO_BINDING` is not one of these: it shows only that nothing was
   approved yet. A wrong account is shown by tests only (it cannot be shown live without signing one in); the record
   says so.
3. The tables made and compared (§4.6, or §4.7); the batch's removals verified (§4.4); then the four roles made.
4. `init` → `bring-in` → the first publish by its recorded path (§2.3, H5: *made at set-up* — the tables, the
   identity query and the pins added, approved, then one update of that app and no new app; *made at publish* — the
   inert version, exactly one new app, then the additions, the pins, approval and a pinned update) → everything else
   unchanged → `verify` → the app's removal on file → `share` to B and C.
5. **B and C independent:** each profile's pairing passes; two different ordinary accounts.
6. **One verified refusal:** the committed baseline whole — B and C, under `Talon none`, each refused a create, a
   read and a change on all three tables. The one kept as the milestone's picture: C creates a `talon_item` row —
   the privilege reply, and the admin's fresh read shows no new row; C's read of `talon_item` at the direct door
   is refused too.
7. **One verified save:** B, under `Talon own`, creates a `talon_item` row; after reopening, B and the admin both read
   it, owned by B.
8. **The hosting app untouched:** its version and modified time as in step 1.

No try starts before all eight.

## 8. Build orders for Astra — three, two fix orders and the live join, the live sitting outside all of them

Tests first. Each order ends on its tests **failing first, then passing** (§10); the red and the green runs are kept
privately in `results/red/` on D, and a missing function does not count as the failure. Related changes grouped in a
commit. Nothing in any order signs in, downloads, publishes or touches the database: all run against stand-ins.

**Before Order 1, the Opus chat:** v2 and the tries list rewritten for D4040–D4051; the licence dates and renewal
confirmed (§12); his answer to Question Q on the gate file — it decides what Order 2 builds.

**Order 1 — accounts, privacy and publishing.** `limits-lib` (private values, pins, the three stages of the first
approval, both bindings, pairing, the strong account check); privacy (outcome lines, the report table, the sweep, the
recording silence and the evidence-field list); `limits-send` (config checks, the six stages, the generated-files
approval, the first publish with journal, lock and reconcile, `verify`, `share`).
*Ends on:* S1–S17, B1–B5, P1–P8 — the delayed publish (S17), the first approval (B5), the generated changes (S16) and
the planted sign-in material (P8) among them.

**Order 2 — browser, table creation and removal.** `limits-guard` (the one route, redirects, sign-in mode, approved
operations for set-up and for practice rows, `operate`, `inventory`, the ledger, his clicks, the structure test); the
making lock; removal from the ledger. Then, by his answer: **A** — `limits-kit`; **B** — the fallback of §4.7 only,
the wrapper not built.
*Ends on:* D1–D12, T3, T4, and under A K1–K24, under B T1, T5, T6 with the stale-inventory case of K23 run on the
fallback's first make — the redirect (D10), the permitted practice save (D11), the stale inventory (K23), the missing
runtime (K24, A only), an interrupted installation (K19, or its fallback form) and an interrupted removal (D12) among
them.

**Order 3 — permissions, flows and the working test app.** The whole permission table and its per-try list, role
state, probes, switch; both kinds of flow sheet, the first-save rule, read-back, evidence; on D, the harness source
with its pairing guard and the try scripts; the milestone, all thirteen tries and removal run against stand-ins.
*Ends on:* R1–R6, F1–F10, B4's competing-save cases again inside the whole simulated sequence — both kinds of flow,
every role given and taken, interrupted runs included.

**Order 4 — the reading hand-off (a short fix order, after Order 3, before the join; only under answer A).** The
reading service in `limits-guard`; the caller in `limits-kit`'s console entry, in place of the readings it lacks
today; the session record and the new codes registered; the outstanding-installation refusal that asks for no
reading. Run against stand-ins, with the service and the line he runs as **two real processes** over the real local
pipe. Nothing else in Orders 1–3 changes; the three hosting files stay untouched.
*Ends on:* K25–K27, and K10–K12, K18, K19 and K23 run again through the hand-off.

**After the four, joined:** the same finished version goes to the three fresh blind readers (D4040) and the security
reader (D1411), §9. Fix; each reader's claim reproduced by the host first.

**Order 5 — the blind reads' fixes** (the Opus chat's work order of 15 Dec 26): every finding of those reads but H1's
first point, which is Order 6.

**Order 6 — the live join (§13), in parts.** Still nothing in the build signs in, downloads, publishes or changes the
database: part a runs against stand-ins shaped like Microsoft's real answers.
- **6a, before the sitting — two work orders (round 3, Astra's §4).** Astra found 1,400–1,800 lines optimistic
  once the committed work has to change too, and proposed the split; taken, with its scopes and sizes. Built one
  after the other, 6a.2 on top of 6a.1; **read once, together** (below).
  - **6a.1 — looking, and what is allowed (some 900–1,200 lines with stand-ins).** The live io for reads
    (§13.2); the first look with its limited settings check, its list and the lists record (§2.1); sign-in mode's
    limited leave check; the live side of the guard with its observe and capture modes, the approved reads list
    and the request states (§2.4, §13.3–13.4); the shape record, its vocabulary and evidence marks; the shape
    table with every documented row, read rows divided by what they need; the Opus chat's approval records; **the
    route gate, worded by meaning, and both routes' mechanisms — the documented route's rows written and
    closed**; the reader-set rule; the profiles' *made here* list and `abandon-local` (§3 item 6).
    *Committed files it edits:* `limits-lib` (the limited check beside the complete one), `limits-guard`
    (sign-in mode, the second layer), `limits-local` (the new record keys).
    *Ends on:* B6, B8, P9–P11, D13–D16, D19–D21, D24.
  - **6a.2 — acting, and the whole run (some 1,000–1,400 lines with stand-ins).** The command entry and the
    live wiring of a send; the two publish paths governing the driver and the approval (§2.3); the pins
    addition; the harness's live calls and its adapter (§13.5); the driver's new order — capture, read, go on —
    and its practice-row sequence (§5.3); role state from real answers; the connection table, the flow order,
    the two first-run procedures and the ledger fields (§6); removal ready, the kit's batch included (§4.4); the
    ordinary removal live; the kit's live readings; the structure test on the real files; **one rehearsal of the
    whole run** against the live stand-ins, start to removal, on both publish paths.
    *Committed files it edits:* `limits-send` (path, inert reasons, `add-pins`), `limits-tries` (the order and
    the stops), `limits-flows` (connections by account), `limits-guard` (removal ready, the batch).
    *Ends on:* S16 again, S18–S21, B7, D17, D18, D22, D23, D25, R7, F11–F14, T7, K28.
  - The three hosting files stay untouched. "Nothing else in Orders 1–3 changes" (Order 4) held for Order 4 only:
    6a edits the committed files named above, and every committed test must still pass afterwards — a committed
    refusal check weakened or dropped is a finding (D25).
  - **One final fixed version, read once:** 6a.1, 6a.2 and Order 5's fixes joined in one commit, to all four
    readers of §13.7 before the sitting; the read of Order 5's fixes that is still owed is done in that same
    read, not apart. Nothing is read half-built.
- **6b, after the observe pass:** table rows and made-up fixtures only — the corrections the form check found, the
  reads only Microsoft's pages give, the read-shaped posts a page needs to load (each with its evidence), the page
  steps' outlines; the full host table approved privately. No new mechanism: a part that needs one goes back to
  6a's readers. *Ends on:* D14–D16, D19 and D20 run again over every new row, each row's fixture refused first with
  one slot changed.
- **6c, at part two, in batches — how many depends on his answer to Question R:** always — the app's removal
  (before `share`); the admin's fixture-row creation (batch one); B's and C's creates, changes, deletes and
  grouped saves, against the real fixture rows (batch two) — both before the baseline (§5.3, round 3 item 3); the
  flows' rows (batch three, and the callable flow's first-run procedure if §6 needs one). **Under the clicking
  route, further batches for set-up,** the first of them the kit batch's three delete controls (§4.4), since a page's control can be captured only at part two and a page's second
  request only after its first has passed: making a role, setting its rights, giving and taking it — two to four
  more short batches, each read before use — and likewise each flow step and each removal. Under the documented route those
  need no batch: their rows were read with 6a. Same rule as 6b.

Each part is one fixed commit, read blind as §13.7 says before what it lets pass is used.

**Then, outside all the orders:** his sitting, in two parts (§11); the milestone (§7); the 13 tries in v2's order,
each claimed limit run again fresh. Round two follows the first report (D4033).

**Removal at the end, from the ledger, in order:** flows off and deleted → connections → sharing → the harness app →
roles → `talon_item` and `talon_event`, then `talon_day` → the solution, then the publisher → the test admin's entry in
Windows' account list, the list checked (D4045) → the kit's run folder whole (tools, packages, builds) → the
three profiles and builds (D3373), each seen gone (§3 item 6, M1); the publishing tool's sign-in left as found. Only what this
test made; results, reports and digests kept; the hosting app checked unchanged. Each kind goes by the removal put
on file before it was made (§13.4, H2); the same order serves an abandoned test, from whatever the ledger holds.
**Abandoned before the accounts are approved (round 3, item 9):** this removal cannot run yet — it needs the
bindings and the first app inventory — so the profiles go by `abandon-local` (§3 item 6), which needs neither;
whatever is owed at Microsoft stays in the *owed* record until this removal can run.

## 9. What each blind reader checks

A fresh Opus, a fresh Fable and a fresh Astra session (D4040), one brief, each blind; every claim written as a failing
test before it is believed; the host reproduces each.

- **Sends:** a path to the tool's send missing any of: fresh private read, binding, config, discovery, both account
  answers. A config that passes while naming the hosting app, another app, another environment or the hosting build. A
  first publish that runs twice, pins a wrong id, or goes ahead after an interrupted one.
- **Bindings:** a database address, a third account or a recipient changed after approval that still passes; a pairing
  that passes with B's profile on C's database identity.
- **Guard:** an action or request outside it (a new tab, a popup, a worker, a download, a second route, a redirect); a
  change that passes with another environment or object inside it; a click on one of his surfaces; a delete of something
  off the ledger.
- **Kit wrapper:** a start without both identity arguments, off the four calls, past the gate, or from a folder that
  fails its zones; a setting that slips through (letter case, a user-level settings file); an approval reused or
  outliving a changed input; an inventory that passes with a fourth thing made; any other program started by it.
  **The reading hand-off:** a reading the line he runs accepts that was saved, replayed, from another session, or
  taken while the lock was free; anything the service does but answer its three questions; a way the box argument or
  a program start reaches the service's process; anything run between the program's end and the after-inventory.
- **Permissions:** a state that passes with the old role in force, rights through a team or a share; a "refused" that is
  an error; a grouped failure reported as a limit.
- **Flows:** a way a first save sends; another recipient or a swapped connection switched on; a label the result does
  not show.
- **Privacy:** anything printed, logged to the project or committed that is private — encoded, split, in a file name, in
  an error; the project holding any word, name or digest of the kit.
- **The three hosting files** byte-for-byte unchanged.

**The security read (D1411),** a further fresh reader looking only for holes: what one account can learn of another
from the harness's served files (the digests' form and salt); what is left on his PC after removal (Windows' account
list, the sign-in store, package and tool folders, profiles); what a flow or a shared app lets B or C reach.

Not findings: stored demo data (D56); a scheduler who is not an admin (D785).

## 10. Tests that must fail first

**The rule:** each test is first run against a stand-in that behaves the dangerous way — the old rule, or a
pass-through. The saved red run must be an **assertion** naming the dangerous thing that happened ("the send was
reached", "the row was allowed", "the address was printed"), not a missing function. Then the fix, and the green run.
All values made up; stand-ins for the tool, the kit's program, the browser and the flow service.

| # | Safeguard | Planted | Dangerous behaviour shown red → asserted after |
|---|---|---|---|
| S1 | wrong tenant | discovery names another tenant, or none | tool asked / send reached → STOPPED before the tool |
| S2 | wrong account | status naming a second or other account; **the email alone, no id** | send reached → STOPPED; after a send FAILED |
| S3 | hosting id in config | nested, hyphenless, braced, as a key | passes → refused |
| S4 | first publish, unfamiliar app | config carries the id of an app in the inventory; an id set-up did not write | **old rule sends and pins it** → `APP_EXISTS` / `APP_ID_NOT_FROM_INIT`, nothing sent |
| S5 | first publish, once | journal "started" without "done"; a second attempt alongside; `--first` with a pin; after the send: two new apps, wrong name or owner, another app's time changed; no new app (stays outstanding — S17) | retried / both sent / pinned → refused until `reconcile`; STOPPED; FAILED, no pin |
| S6 | hosting id read two ways | the two disagree; hosting config unreadable | sent → STOPPED |
| S7 | config | hosting build folder; another environment; "Default-" | passes → refused |
| S8 | tool rewrote the config | app id changed mid-send | DONE → FAILED |
| S9 | working folder | inside the project or hosting worktree | tool looked for → STOPPED first |
| S10 | unknown address or id | a database address not the binding's; an unknown reference id | passes → refused |
| S11 | what is sent | harness dirty; not the approved commit; a hand-written file differing from what was read | sent → STOPPED |
| S12 | arguments | `share` to a principal not B or C; a fourth table name; an extra flag | sent → STOPPED |
| S13 | base values | the five differ from their pin | passes → STOPPED |
| S14 | order | each command with stand-ins; **config and private file changed during the build** | sent on the stale check → exact order, rechecked after the build, nothing between the account check and the send |
| S15 | set-up | folder not empty; a config in a parent; set-up wrote another environment | goes on → STOPPED / FAILED |
| S16 | the whole sequence, staged (N11) | stand-ins that generate files as the real tool does — the identity query's files outside the generated folder included — and refuse additions before the app exists; then, in turn: the staging folder not empty at `init`; an addition run on a state not recorded; **an unexpected extra file**; **a hand-written file changed** after the bring-in; an inert version asked to be shared; `share` before `verify` | **a version without the tables, or with the changed file, is shared** → only the expected sequence reaches `share`; each other case refused with its code. **Run again in 6a.2 (round 3, item 8):** an inert approval asked with the tool's refusal on record — passes; with the path *made at publish* and its verified empty inventory on record, additions able to succeed — passes (**the committed rule refuses it, and that path cannot run**); with neither, or with the path recorded and no inventory behind it — `INERT_NOT_JUSTIFIED`, as committed |
| S17 | a delayed first publish (N3) | the reply is lost; the first reconcile's app list is empty; the second shows the original app | **the old rule clears on the empty list and a second creation is sent** → still outstanding after the first reconcile, pinned after the second, exactly one creation ever attempted; reconcile beside a publish: STOPPED by the lock |
| B1 | destination binding | right tenant and environment, **another database in the same tenant**; another tenant's database | the ending check passes it → `BINDING_MISMATCH` |
| B2 | organisation on first sight | the kit's answer carries an organisation id not the binding's | pinned → FAILED |
| B3 | accounts binding | C's directory id replaced by another valid user's; C's email by another on the domain; any `LT_` value changed after approval | shared / accepted → STOPPED until `rebind` |
| B4 | pairing | B's profile with C's database identity; the reverse; an account change after both saves are armed; A in a race; B twice | race released → refused, buttons off |
| B5 | the first approval (N4) | a valid first set-up; the database address, or one database user, swapped between stage 1 and approval; an ordinary operation asked before the approval is complete; the wrong-destination exercise run with no approval | **the swapped value is approved; `NO_BINDING` is scored as a wrong destination refused** → the valid one passes all three stages; the swap refuses with `BINDING_MISMATCH`; the operation refuses; the exercise does not count until run on a complete approval |
| P1 | sweep | one fixture per form in §3.3, a picture included | — → each refused, named by kind and file, value never printed |
| P2 | sweep miss | bare-hex and dotted forms against v2's five rules | passes → refused |
| P3 | made-up values | the hosting tests' made-up ids | pass only through the allow-list |
| P4 | report table | an extra field; **a permitted field holding an email or free text** | written → throws |
| P5 | outcome lines | tool error naming an unknown address; a private value in a rejected file name; an encoded value | **the mask-only printer prints it** → nothing but the fixed line |
| P6 | the kit's names and example ids | private part | passes → refused |
| P7 | recording | a picture or trace asked for on a sign-in or approval screen; a request logged with a field off the evidence list (a cookie, a whole address, a body) | recorded → refused / throws |
| P8 | sign-in material (N9) | a made-up one-time code planted in a sign-in address, in a redirect's next address, in the return page's address and in a reply | **the strip-the-headers logger keeps it** → found in no retained file: nothing was recorded from the first sign-in hop until the account check passed |
| D1 | wrong environment | in the address path; only in the query; "Default-"; **inside the body of an otherwise acceptable request** | change sent → refused, `fn` never called / aborted |
| D2 | wrong account | account control or session details naming another; unreadable **[changed by D4323: see §13.4 step 2]** | goes on → refused |
| D3 | interruption | a sign-in host visited, a new window, a reload since the last full check | goes on → refused until rechecked |
| D4 | his clicks | a consent, a connection "sign in" or "create", the trial extension | clicked → refused, with the words to tell him |
| D5 | the selected object | **an approved name declared while the selected row's id is another thing's**; a delete of something off the ledger | change sent → refused |
| D6 | the fence | unlisted host; an unrecognised change; a redirect to an unlisted host; a service worker | passes → aborted / blocked |
| D7 | structure | planted scripts: a bare click, a keyboard press, a second route, a page-side fetch, an aliased page | **pass a do-nothing checker** → each fails naming the line; the clean one passes |
| D8 | profile and letter | profile B whose session names C or A | goes on → refused |
| D9 | one interception path | C4's lost reply asked for outside the guard; C4 dropping a request that is not approved | sent outside → refused / aborted |
| D10 | redirects (N1) | in real Chromium, against two local stand-in servers: an approved address answering a read with a redirect to an unapproved one; the same on a change; a chain of two; a chain past five | **the hand-it-back guard lets the browser follow, and the second server receives the request** → the second server receives nothing; the change is `REDIRECT_ON_CHANGE`; an approved chain is followed by the guard, each hop checked; the second layer flags a request the guard never passed |
| D11 | practice rows (N5) | the milestone's own save, declared; the same save to a fourth table; in the other letter's profile; with contents not declared; a change to a row the try did not make; a seed while a flow is on; a grouped save carrying one undeclared row | **the pass-through guard sends each** → the declared one passes (the v3 list refused it); every other aborted |
| D12 | removal | removal killed after one deletion; a ledger entry whose thing is already gone; a thing of our name that is not on the ledger | deleted off the ledger / stops for good → the next run goes on from the ledger, deletes nothing twice and nothing off it |
| R1 | switch did not take | old role still listed; controls from a session opened before | "took" → "did not take" |
| R2 | hidden rights | a role through a team; a system role beside; **a fixture row shared to the account**; directory note "not none" | passes → refused |
| R3 | each operation's proof | the eight outcomes of §5.3; timeout; unavailable record; wrong owner; wrong record; **a correct refusal of a change whose row still exists**; refused in the harness, allowed at the direct door | the old "no row" rule rejects a true refusal and passes a false one → each right |
| R4 | the permission table | a try whose role set lacks a link right; an allowed table operation for `Talon none`; an invented refusal for a broad role | accepted → refused |
| R5 | grouped try | a grouped save failing before its single writes were proved | **"not possible" reported** → "not tested" |
| R6 | every try has its rights (N10) | the real table and per-try list; then each try in turn with one needed right removed (a link right, the day's change right); a try left off the list; `Talon basic` switched to, with no refused control | **the try runs and its failure is reported as a limit; the broad role's switch "did not take"** → all thirteen pass the check; the starved try is *not tested*; the broad role's switch passes with no made-up refusal |
| F1 | recipient, a message flow | A, B, an outside address, two recipients, **a recipient taken from the row** | switched on → refused |
| F2 | approval | blank, or the agent's | on → refused |
| F3 | connector | outside the four | on → refused |
| F4 | whose authority | owner A with C's connection; a Teams-only action with no row | "runs as the owner" → "not shown" |
| F5 | forbidden route | a plug-in route with "workaround" | accepted → throws |
| F6 | read-back | recipient or trigger changed; **a connection swapped for another** | on → refused |
| F7 | first save | a flow service whose save switches on | **a message leaves to the wrong recipient before the read-back** → first save cannot fire; off confirmed before the real definition |
| F8 | flow left on | seeding or another try started while a ledger flow is on | rows fire it → refused |
| F9 | a data flow (N7) | a correct grouped-save flow: no recipient, no message action | **the one-recipient rule refuses it** → passes |
| F10 | the whole definition (N7) | either kind with one extra action; a data flow with a message action; a flow anyone in the environment may start; an action switched from the caller's rights to the connection's; a connection swapped for another approved one | **switched on — recipient and connectors all look right** → each refused, named |
| K1–K16 | the wrapper's stops (identity arguments, allowed calls, zones, parents, place, digests, settings, target file, table file, already-there incl. role names, the approval's gate, the after-inventory, output naming someone else, nothing private printed, device state, no download after the build) | private part §10 | program started / build went on → STOPPED or FAILED, each named |
| K17 | the sign-in gate (N2) | no gate file; one holding the evidence and a "he was told" date but no answer; answer B; **answer A, default personal, later calls unknown — a build-tables call asked**; the Windows check reading a work default, an unset one, a work sign-in token, or unreadable; a stand-in program that, finding no saved sign-in, "tries the default account"; one whose saved sign-in has expired | **the attempt is made** → nothing starts without answer A; with later calls unknown only the sign-in launch and one look call start; the Windows check stops each before the program starts; under *held*, "sign-in needed" is FAILED, no retry; the wrapper never adds the box argument |
| K18 | the approval | one input changed after approval (ownership, solution name, target); the approval reused after a failed call; a look call from another folder | build-tables started → STOPPED |
| K19 | interrupted build | the call dies after one table | retried, or the fallback started → fresh inventory first, nothing else runs |
| K20 | the runner | an argument with `&`, `%`, quotes; a path with spaces; the sign-in asked through the background route | interpreter acts on it / hidden window → passed whole, or refused |
| K21 | isolation | inherited user folders; certificate creation left on; a restore landing outside the run folder; the sign-in card not shown | goes on → refused / FAILED |
| K22 | libraries | a library off the list before the download — a direct one, one pulled in by another, a pack the tools fetch; one in the lock file after; **a build that asks for a package** | downloaded → STOPPED before / FAILED after / the build FAILED, nothing fetched |
| K23 | a stale inventory (N6) | after approval, inside the 30 minutes: a publisher, a solution, a table or a role of our names appears; an installation asked while a set-up change holds the making lock | **the saved inventory still passes and the program starts** → `INVENTORY_MOVED`, never started; the second waits or is STOPPED |
| K24 | the runtime (N8) | a private folder whose tools build the program but which lacks its runtime; the runtime present only elsewhere on the PC; a setting that would let it roll forward | **built, and the first start is the signed-in one** → `RUNTIME_MISSING` before the build; the offline check must run; all before the gate is asked |
| K25 | the hand-off, before the program (N6 follow-up) | under *box each call*, the build-tables line run as its own process: a valid session — the service and the line as two real processes over the local pipe; then no service; a session past 30 minutes; a session for another approval, another run folder, another binding, another sitting; a session already spent; **an earlier before-reading replayed**; a reply with one item changed after signing; the after-kind sent as the before; a service whose account check names another account; a question asked while nobody holds the making lock; the program started over 60 seconds after the reading | **the saved or replayed inventory is accepted and the program starts** → the valid one passes; each other STOPPED with its own code (`NO_READING`, `READING_STALE`, `READING_FOREIGN`, `READING_REUSED`, `READING_ALTERED`, `ACCOUNT`, `NO_LOCK`), the program never started, the approval spent |
| K26 | the hand-off, after the program | the program ends, then: the service gone; the after-reading altered; **the before-reading given again as the after**; the tables reading missing; the service closed for lateness; a fourth question, or the three out of order; between the program's end and the after-reading — a set-up change through a second guard, another kit call, a send; the wrapper killed while the program runs | **"done" is recorded on the wrapper's own saved inventory, or the other operation runs first** → FAILED "tell him" `AFTER_READING`, the installation still recorded as started, every further kit call, send and set-up change refused until the Opus chat's guard takes a fresh inventory; the other operation `LOCKED` or `INSTALL_OUTSTANDING`; the session spent, never reopened |
| K27 | the hand-off widens nothing | the service asked for a change, a click, a fourth kind of read, or opened under *held* or with no unused approval; a second service beside the first; a reply carrying an extra field (an argument, a path, a digest); the console entry opening a browser profile or a route; the build-tables call with the box argument asked through the background route; a caller without the key; a caller from another PC | **the service passes the change, or the extra field reaches the program's arguments** → each refused (`READINGS_ONLY` and the codes above); the program's argument list is the fixed one, the box argument only in the line he runs; the structure test names the line |
| T3, T4 | the table file | a real value in it; made differs from listed (a longer text, a renumbered choice, another link kind, an extra column, a fourth table) | passes → refused, each named |
| T1, T5 | fallback only | a fourth table or wrong prefix; a make-table or add-column for a name off the list | made → refused |
| T6 | fallback only: publisher and solution (N5) | an empty stand-in environment; a make-table asked before the publisher is verified; a publisher that came back with another prefix; a table made outside the solution | **tables made under the default publisher's prefix** → from empty: publisher, solution, then three `talon_` tables; each other case `PUBLISHER_NOT_VERIFIED` / refused; removal takes solution then publisher |
| S18 | the live wiring of a send (H1) | the live entry with one io function missing; the private file changed between two reads in one run; the hosting id read from another file; **an approval the script answers itself**; the chat's approval record for another digest, or used before; a stand-in function handed to the live entry | **the send is reached on a stale read or a self-given approval** → `IO_INCOMPLETE` before anything starts; every read fresh; `NOT_APPROVED`; the stand-in refused |
| S19 | the page's pins (§13.5) | `add-pins` asked before the app's id is known; **the first version on the *made at publish* path asked to be shared, tables and all (H5)**; pins made for an id that is not the pin; a version without pins asked to be shared; the served page with no pins; `verify` given a page whose commit mark is another commit's | **a version whose page cannot check its account is shared** → refused each; the page stays disabled; `VERIFY_FAILED` |
| B6 | the live identity reads | servers answering in the real documented form: a valid set; **the typed database address answering as another environment**; the maker side's record and the database disagreeing; a user list in pages with a second row for B's directory id on page two; a disabled user row; an answer missing one field | **the first-page reader approves the set; the address is believed from the private file** → the valid one passes all three stages; each other `BINDING_MISMATCH` or `FORM`, nothing approved. **(Round 3, item 4)** a read that needs a practice table, its rights or a shared practice row, asked in the observe pass before that thing exists; the same read's first real answer, later, in another form than the stand-in's: **asked of nothing, and its empty answer taken as "none"** → not asked before its object exists (`READ_NOT_DUE`); the first real answer form-checked, and `FORM` stops whatever was about to rely on it |
| B7 | the harness's own live calls | a stand-in library answering as the real one: the identity query naming another user; the app's context missing a field; a session offered by a query, a message or the browser's store; the answers looked for in the browser's store after a run | **the page enables its buttons** → disabled each; no offered session used; nothing of the answers kept anywhere |
| P9 | the shape record | a request carrying a made-up one-time code in its query, a token-shaped header, an email in its body and ids in its path; the same on a sign-in host and during the silence; a key name that is itself id-shaped; **(B3)** a path word and a body key that are an ordinary first name, a short private word, a word one letter off a vocabulary word; a control whose visible label is an account name, an address, or changes between two loads; free text in a page outline | **the keep-it-raw recorder keeps each value; the keep-short-words recorder keeps the name and the label** → fixed classes and vocabulary words only, every other word "unknown", no length kept, no value in any retained file; nothing at all from a sign-in host or the silence |
| D13 | observe and capture (§13.4) | real Chromium against a local stand-in server, the guard in observe mode: a page-made POST, a DELETE, a read-shaped POST, a web socket, **a plain read that is on no row of the approved reads list (B2)**; then, in act mode, one `capture` of a declared save | **the pass-through guard sends them and the server receives each; the listed-host rule lets the unlisted read through** → **judged by the server's own log, not the guard's:** it holds the approved reads and nothing else (`OBSERVE_ONLY`, `NOT_ON_READ_LIST`), one shape record each; after the capture the next change is refused as ever. **(Round 3, item 5) the request states:** the same run's browser list holds the refused requests too — **a comparer that counts every listed request as sent reports the refused change as having left; one that counts only what the guard passed misses a request with no guard record** → each listed request is *refused* (aborted by the guard, absent from the server's log), *confirmed* (fetched by the guard, present in the server's log) or *uncertain* (a planted request with no guard record; a fetch whose reply never came): the refused one is not reported as sent, the uncertain one is `REQUEST_UNCERTAIN` and stops its work; the server's log, not the list, is what the test judges by |
| D14 | the documented rows | each group-1 change built from the bindings in its real form; then each with: an extra field, an extra query option, a second operation wrapped beside it, another role's id, a principal that is not B or C, a header that acts as another user, another database's address; **(§3 of the review; round 3, item 10 — by kind of operation)** an update sent without Microsoft's only-if-it-exists condition; an update naming a row that is not there; **an ordinary create, which carries no condition, tested by itself**; an operation that can create or update, sent as a create without its only-if-absent condition and as an update without its only-if-it-exists one; an ordinary create given a condition Microsoft does not document for it; a page's own update with no condition, its target there, then gone | **a matcher that checks only the start of the address passes each; the update quietly creates the missing row; the too-broad rule refuses the honest ordinary create** → the exact one passes, the ordinary create among them; every other aborted with its code; the page's update passes only on the guard's fresh read showing its target (`TARGET_GONE` otherwise); nothing is ever created by an update |
| D15 | no shape, no pass | the live guard asked for an operation with no table row; the made-up stand-in shape offered to it; a row whose fixture was never refused with a slot changed | **the stand-in shape is accepted live** → `NO_SHAPE`, STOPPED, nothing sent; the unproved row refused by the table's own test |
| D16 | the host table | a host off the approved table; a change sent to a host listed for reads only; a host whose name carries another environment's id; the table changed after its approval | passes → aborted each; `HOSTS_CHANGED` |
| D17 | structure, on the real files | the real live files; copies of them with one planted line each — a bare click, a page-side fetch, a second route, the browser library imported outside the guard's files, a cookie or storage-state read; the harness source with a call outside its adapter | **the checker with nothing real to read passes all** → the real files pass; each planted line named |
| D18 | removal, live | a ledger thing whose delete has no row; a local thing outside the test's folder on D; the Windows entry still listed after the step; **(M1)** a profile folder still there after its step; the clean-up killed between two profiles | **marked removed** → left on the ledger, STOPPED naming the step still owed; never "removed" unseen; the killed clean-up goes on at the next run and ends with every profile seen gone. The ordinary removal still needs its binding and first inventory; where they are missing it says so (`NO_BINDING`) and points to `abandon-local` (P11) — it never guesses what to delete |
| R7 | role state from real answers | effective rights in the documented form: a role through a team; a depth word between *own* and *all*; a rights list cut off at a page; a share on a fixture row; **(H3) a team that grants a right across the whole organisation while the summary list shows it at the lowest depth**; a right whose per-privilege answer is missing; **(round 3) the per-privilege answer as the list it is:** two grants for one right, the team's wider than the direct role's; a right held at *own* only by inheriting it from a team; a whole answer with no grant in it; an answer that failed or was cut off | **read as "own", or as complete; the summary is believed and the restriction credited; the first grant in the list is taken; the failed answer is read as "no such right"** → refused each; an unknown depth is never rounded; the depth comes from the per-privilege answer alone, its widest grant; the inherited right counts as held; the whole empty answer proves a "—" cell; the failed one is `RIGHTS_INCOMPLETE` |
| F11 | a flow read back from its real form | the saved definition as Microsoft returns it, nested as text inside one field: the recipient, a connection or an action changed only inside that text; a flow that arrives switched on | **the top-level comparer passes it** → refused, named; an arrival that is on is FAILED, switched off first |
| F12 | the flow's ledger fields (H1) | a flow made live whose ledger entry lacks its try, its callable mark or its actions; the three taken from Microsoft's reply rather than the approved sheet | **`add-flow` and "start flow" run on the stand-in's fields** → written from the sheet at the make, under the lock; absent or differing: refused |
| T7 | the tables read from real answers | each difference of T4 in Microsoft's own form (ownership word, length, link's delete rule, an extra column, a fourth table) | passes → `compareTables` names each |
| K28 | the kit's readings, live | under *held*, an inventory answered from an earlier read after the environment changed; the reading service given the live reads | **the earlier answer is used and the program starts** → read live each time, `INVENTORY_MOVED` |
| S20 | the two publish paths (H5) | a stand-in tool that creates the app at set-up, and one that creates it at the first publish; for each: the first publish; the other path's success test applied; the reply lost and `reconcile` run; on *made at set-up*, a second app appearing at the publish; on *made at publish*, a first version carrying tables | **the one-new-app rule fails the honest update, or passes a second app; the lost reply clears and a second creation is sent** → each path passes only its own test and recovers through `reconcile` to exactly one app; the mixed case `PUBLISH_PATH`; the second app FAILED; nothing shared before the following version's `verify` |
| B8 | the first look, from nothing (B1) | **an empty approval record, no binding, no shape pins** and stand-in servers in the documented form: the valid sequence; the database asked before the maker side's record gave its address; that record naming another address than the private file's; the maker page showing another tenant, environment or account; a read off the first-look list; the first-look list missing or changed since its approval; an ordinary operation asked during it | **the ordinary checks stop the valid sequence for want of a binding — or, relaxed, the wrong database is asked** → the valid sequence runs to stage 2 on the first-look list alone; the database's stand-in receives nothing before its address is confirmed (`DEST_NOT_CONFIRMED`); each other STOPPED with its code; the ordinary operation `NO_BINDING`. **(Round 3, item 2) from genuinely empty records, through to the ordinary approval:** the private folder holds no record at all and **the private file holds no value of the third user's**; the run goes: the first sign-in left by the limited check → the first look → the third user's values added → the one before-record → B's and C's sign-ins → both bindings → the complete approval → one ordinary operation. Planted beside it: the first-look approval written into the pins; the maker page asking for the environment's record in another form than the approved initial read; the complete check asked for at the first look; an ordinary operation asked while the third user's values are still absent; a change asked on the limited leave check. **The committed checks stop the valid run twice — the settings check for want of the third user, the first approval for finding the pins already written** → the valid run reaches the ordinary operation; the pins hold nothing of the first look's; the changed form is `FIRST_LOOK_FORM`, refused unsent; the early ordinary operation `PRIVATE_INCOMPLETE`; the change refused |
| D19 | what observation may cause (B2) | C's profile asked to open an environment page before C's before-record is on file; a before-record taken after C's visit; an inventory after the pass showing a user row the pass did not ask for; the same with one of our own refused changes found sent | **the visit adds C and the record then reads "already there"** → `C_BEFORE_RECORD`, C's profile sends nothing; the late record refused; Microsoft's own addition recorded as *not ours*, named, never on the ledger; ours found sent: FAILED "tell him". **(Round 3, items 4 and 5)** a before-record taken at the first look, before the third user exists; a second before-record asked for after the first; an inventory difference after the pass with nothing off the list sent and **no evidence** of whose doing it is; the same with evidence (Microsoft's own page describing that automatic addition, named as an evidence mark); the same with one request *uncertain*: **the early record reads "absent" for a user who did not exist yet, and later hides an automatic addition; the unexplained difference is written down as Microsoft's** → the record is taken once, only with the third user's values in the private file and its sign-in name changed, before the environment is reached or the user added (`C_BEFORE_RECORD` otherwise; a second one refused, the first kept); the difference without evidence is *unexplained* and stops the work it touches (`UNEXPLAINED_DIFFERENCE`), never on the ledger; with evidence, *Microsoft's own*; with an uncertain request, FAILED "tell him" |
| D20 | a row must be resolved and proved (B3) | a captured shape with one unknown part made into a row; two captures of different fixed choices (two depths, on and off) that record alike; a change row whose fixed choice has no evidence mark, or a mark naming a document that does not hold the word; a row built on a control label off the vocabulary | **the row is accepted and the real change passes** → `UNRESOLVED`, `AMBIGUOUS_SHAPE`, `NO_EVIDENCE` — the table's own test refuses each; nothing passes live |
| D21 | the route gate (B4; round 3, item 1) | **The fixture is Question R word for word as it was put to him** — its A the documented interface, its B clicking; the Opus chat gives the builder the exact text (it holds no private value and must pass the sweep), and its digest is the one the gate checks. With it: no gate file; one with the question and a "he was told" date but no answer; **his literal "A"**, the method recorded "the documented interface"; **his literal "B"**, the method recorded "clicking"; **his literal "B" with the method recorded "the documented interface"**, and "A" with "clicking"; an answer in his own words with no method recorded; a method recorded with no literal answer; the question in the file not the one put (its digest differs); two answers; an answer covering roles only; the gate file written by the script. Then, for each: a role made by a group-1 change row, a flow switched, a table deleted in removal. Then the fallbacks: a page step that fails, the same operation offered by the documented route; a documented change the database refuses, the same operation offered by clicking — with no retry declared, with one declared by the script, with one declared by the Opus chat and its row read | **his "B" — clicking — opens the documented route, because the plan lettered the routes the other way round; the documented change is sent with no answer on record; a failed step falls through to the other route** → the documented route opens on one case only: his literal "A" to that exact question, with the method recorded in words as the documented interface, the two agreeing — for all three kinds together. His "B" keeps it closed and the clicking route runs. Every missing, incomplete or contradictory record: `ROUTE_CLOSED`. Reads unaffected. **No fall-through either way** (`ROUTE_NO_SWITCH`); the refused documented change goes on by clicking only on the Opus chat's declared retry, after its row's read; only the Opus chat's record counts |
| D22 | removal ready (H2) | a role, a flow, the app, a share, a connection each asked to be made with no removal on file for its kind; a manual procedure naming nobody; one not approved by the Opus chat; `share` asked before the app's removal is on file | **made and shared, and its removal then cannot be learned** → `REMOVAL_NOT_READY`, nothing made; with a verified row, a tool command or an approved, named manual procedure: passes. **(Round 3, item 6) the kit's batch:** the build-tables call asked with a removal on file for the tables only; for all five but none for a part-finished build; with no record that he was told a clean-up by hand could take in all five; then, the batch made — a role, a share and a publish each asked before the three delete controls are captured and read; a build that died after the publisher and one table: **the one-of-a-kind rule is applied, the program cannot pause, and either nothing can be built or the rule is quietly skipped for four of the five** → the call refuses until each of the five and the part-finished case have an approved removal and the telling is on record; after the batch `REMOVAL_NOT_READY` holds roles, sharing and publishing until the removals are verified; the part-finished build is removed by its own procedure, from the fresh inventory |
| D23 | a capture names a real row (H1) | live mode: a change and a delete captured naming a made-up row id; naming a row the ledger does not show this test made; naming the try's own ledger row; offline, against the stand-in, the missing-row cases | **the guard is asked to pass a request it must refuse, and the rehearsal reaches Microsoft's pages** → `NO_PRACTICE_ROW` before the page is touched; the ledger row's capture is refused unsent and recorded; the missing-row cases run offline only. **(Round 3, item 3)** B's change and B's delete captured naming a fixture row the admin made, which the ledger shows as this test's — passes capture, the row untouched; the same asked before the fixture rows exist — `NO_PRACTICE_ROW` |
| D24 | who reads a part (M2) | a 6b or 6c part labelled "data only" that adds a host, widens one from reads to changes, adds a row for roles, sharing or who may start a flow, adds a vocabulary word or a kept field, or touches sign-in mode; a part that only corrects a read row's form | **the label is believed and the security reader is left out** → the reader set is worked out from what the rows touch: the security reader named for each of the first; the lighter read for the last only |
| F13 | the flow order (H4) | a first save, and an `add-flow`, asked before the flow's connections are on the ledger and approved; a switch-on asked on the off-state reading alone, with a start never seen; a start request the app does not form while off; a first real start with another flow on, or rows seeded | **the save is tried and the page opens a connection screen mid-step; the first start is a real one, unread** → refused until the connections are approved; the limit recorded; the first start captured and refused unsent, real only after its row is read; `FLOW_ON`. **(Round 3, item 7) two first runs:** the callable flow left on while its captured start waits for its read; the real start made on the checks taken before the wait; the message flow's first run asked as a "start"; its first triggering row added with another flow on: **a row or a call arrives during the wait and the flow acts unread; the stale read-back is trusted** → the callable flow is read back as off before the wait begins; the real start needs a read-back, `checkFlow`, the callers' connections and the account check all taken after the row's read; the message flow has no start, only its one declared row, every other flow off |
| P10 | the kept sign-ins (M1) | a script that lists, copies or reads a profile's files; a record, a result or a sweep report naming a file inside a profile; the test abandoned after part one | **the profile's cookie file is copied into results as "evidence"** → refused by the structure test and the record writer; on abandoning, the profiles are removed and seen gone before the run reports DONE |
| P11 | abandoning early (round 3, item 9) | three points: the first look failed — no binding, no app inventory, no ledger; after both bindings; after part two has made things. At each: `abandon-local` run with the stand-in for Microsoft unreachable; killed between two profiles and run again; a folder in the profiles place that is not on the *made here* list; a listed path that points outside the test's folder on D; a profile created but never put on the list | **the committed removal stops for want of the binding and the first inventory, and the signed-in profiles stay on his PC; or the clean-up reports the test's things at Microsoft as removed** → at every point the listed profiles are removed and each seen gone, with no request to any server; the second run finishes the first; the unlisted folder and the outside path are untouched and named (`NOT_MADE_HERE`); a profile cannot be opened before it is on the list; the *owed* record still holds everything on the ledger, none marked done, and the run's line says remote clean-up is owed |
| S21 | the path governs the driver (round 3, item 8) | the whole committed driver against two stand-in tools — one that makes the app at set-up, one that makes it at the first publish **and would accept the additions first**; on each: the run through to `share`; the reply to the first publish lost, then `reconcile`; the run killed after the inert version and started again; the other path's command order forced; `share` asked before the following version's `verify`; a version without pins | **the committed driver adds the tables first on both, so on *made at publish* a first version with tables is published under an id nobody knew — or the inert approval is refused and the run cannot go on** → each path runs its own order to `share` with exactly one app; the lost reply recovers through `reconcile`; the killed run goes on from its record and publishes nothing twice; the forced order is `PUBLISH_PATH`; nothing shared before `verify` of the version with tables, identity query and pins |
| D25 | the practice-row order, whole (round 3, item 3) | **one uninterrupted rehearsal** of the complete driver against the live stand-ins, the guard in live mode, the shape table holding no row for a practice save at the start: pairing → the admin's fixture creation captured → its rows approved → the fixture rows made and verified → B's and C's creates, changes, deletes and grouped saves captured against them → approved → the baseline → the switch to `Talon own` → the verified save → on through the thirteen tries to removal. Beside it: the committed order (the baseline straight after the fixtures); a capture step answered by the script's own approval; the driver started again after each stop; **each committed refusal check removed in turn** (a baseline probe, the refused control before a switch, the direct-door read) | **the committed order stops at its first baseline probe with `NO_SHAPE` — or, with the guard relaxed to let it by, an unread save reaches the database; a dropped refusal check goes unnoticed** → the new order completes without a stop that is not one of its own two (`AWAIT_READ`, each ended only by the Opus chat's approval record); a restarted driver goes on from its record, makes nothing twice and rechecks bindings, pairing and inventory first; every committed refusal check is still made, and the rehearsal fails naming any one removed |
| F14 | whose connection (round 3, item 7) | sheets and read-backs for both flows with the connection table of §6: the valid set; the data flow's database action reading back on the admin's connection while the sheet says "the caller's rights"; B starting the data flow with only C's and the admin's connections on the ledger; one database connection of the admin's offered for both flows' every action; a connection approved in another profile than its account's; a fifth approval Microsoft asks for mid-step | **the flow passes on two approvals — the admin's — and B's save is carried out with the admin's authority, then reported as B's** → the valid set passes; `CALLER_AUTHORITY` on each substitution; the wrong-profile approval refused; at the fifth the driver stops for his click and goes on only after the account check; a result under the admin's connection is never labelled the caller's |

## 11. What waits for his sitting — in order

About an hour of him in all, as before, now **in two parts** (§13.4) — the second some hours after the first at the
least, in practice the next day. The agent names every page and what it shows next; his pictures are read cropped.

**Part one — he signs in; the agent only looks.**

1. He signs in to the test admin's browser profile. **[As it now runs (D4323, D4326): the agent first runs
   `limits-approved.test.mjs`, then `first-look`. A window opens at his database's address, he signs in there as the test admin and
   presses nothing else; it prints one line. The agent clears the test folder's sign-in after every try. After `DONE` he may do steps 2
   and 3. **Step 4 onward waits:** the third user is not added to the environment, and the environment is not opened as that user or as
   the member, until the next step has its own design. What stands below in this step is history.]** *(The agent: **the first look** (§13.4, B1) — the maker page,
   then the database's address confirmed, then the identity reads; reads from the first-look list only, on the
   limited settings check — the third user's values are not needed yet (§2.1). It takes no before-record. If the
   maker page asks for the environment's record in another form than the one approved **[changed by D4323: see §13.4 step 2]**, the first look stops
   there: steps 2 and 3 are still done, and step 4 onward waits for another day.)*
2. He makes the third user — no admin role; Power Apps Premium and Microsoft 365 Business Basic (free seats, D4027) —
   and does its first sign-in and two-step set-up in a private window, **at Microsoft's general sign-in page the
   agent names, never a page of the test environment** — Microsoft may add a user to an environment on a first
   visit, and step 4's record must come first (B2).
3. He changes its **sign-in name** in the Entra admin centre, the mailbox address left as it was (D4034); a cropped
   picture showing the two differ; the time noted.
4. The third user's three values go into the private file, as the others did; from here the complete settings
   check applies. The agent then records whether that user already shows in the database's user list — **C's
   before-record, taken once, here and nowhere else (round 3, item 4):** after steps 2 and 3, before the user is
   added to the environment and before C's profile may reach it; a read on the first-look list, in the admin's
   profile. Then he adds the user to the environment.
5. His pictures of B's and C's directory roles (none) and database roles.
6. He signs in to B's and C's profiles. The agent runs the publishing tool's account check; if it no longer shows
   his test admin, he signs the tool in again, as in the hosting trial (D3366). *(The agent, then and after he has
   left: the observe pass — approved reads only, everything else refused unsent — and, where the real answers have
   the documented form, the first two stages of the first approval, which change nothing.)*

**Between the parts — nobody at Microsoft's pages:** Order 6b is written from the observe pass and read blind (§13.7).
The three profiles keep his sign-ins meanwhile — the stated exception of §3 item 6.

**Part two — the agent acts.** *(First, the agent: the first approval completed, then the live wrong-destination
proofs.)* A profile whose sign-in has lapsed since part one, or lapses while the agent works alone, is his to sign in
again: the agent stops and waits, and never signs in.

7. **The kit's sign-in — only if his answer to Question Q is A:** the agent shows the card (§4.5); he runs the one
   line, signs in as the test admin, picks "this app only". If the box offers anything else he stops and clicks
   nothing. If the look call after it shows a later run does not keep his sign-in, he is told then, and each further
   kit call is a line he runs and signs in to — about four in all. Under B this step is not done.
8. Whether the test admin has Teams is looked at. **Before any flow is saved (H4)** (may be a second, short
   sitting): he makes and approves **four connections at the least (round 3, item 7; was "the two")** — as the
   test admin, the database's and Teams; as B, the database's; as C, the database's — each by itself, in that
   account's profile, on Microsoft's connections page; how each is removed is on file first. Microsoft may ask for
   a further approval when the flow is added to the app, or of B and C when each first opens it: each is his
   click, and the agent stops and waits at it. The first save, the off-state reading and the two first runs follow
   in §6's order, none needing him again unless a page asks for a connection anew.
9. **Only if it comes to it (H2):** a thing whose removal the agent cannot carry out through a read step is removed
   by him, by a card naming the page and the button. For things made one at a time, at most the first of a kind
   (§13.4): under the documented route the app, its sharing or a connection; under the clicking route also a role
   or a flow. **For the kit's tables it can be more (round 3, item 6):** the kit makes three tables, a solution and
   a publisher in one go, so under the clicking route a clean-up by hand could take in all five. Said to him
   before part two, with that list; the kit does not build until that is on record (§4.4).

Later, his: the phone tries; the Teams try on his iPhone only after being told it may touch an app his workplace
manages; **the trial extension** in the environment's last week (about 31 Dec – 6 Jan; it then runs to about 6 Feb),
on a dated reminder with a back-up day. **Dates:** the environment and Microsoft 365 Business Basic both end about
7 Jan 27 — Teams and C's mailbox go with the licence, so M1 is done before then or waits for a licence; Power Apps
Premium to about 8 Feb 27. A try out of time is *not tested*, never dropped (D1745).

## 12. The open questions — who settles each

| Question | Who settles it | Answer |
|---|---|---|
| 1. The sign-in gate (§4.1) | **Him — Question Q, put 15 Dec** | A: the kit behind the Windows check, the box on each call if a later run does not keep his sign-in. B: no kit, the maker pages. Closed until he answers; the Opus chat records his answer on the gate file |
| 2. `Talon basic`'s cells | The builder | Filled in §5.1 from the IT side's recorded description, labelled an approximation in every result; the exact rights a later question for the IT side |
| 3. Which building tools | The builder | The supported tools with the exact runtime the kit's program needs, both private (§4.3). His only for a newly needed library that is not Microsoft's |
| 4. The test admin has no Teams | Him, if it arises | A Teams seat for the admin is preferred; C's own connection changes what M1 shows, so it is his choice |
| 5. Licence dates and M1 | The builder checks; spending is his | Dates and renewal confirmed before Order 1; M1 placed inside the time there is; renewing or extending is his |
| 6. The database's address in the built files | The builder and the Opus chat first | Publishing stays stopped (§2.3) while they look for a way to keep it out; if there is none, he is told exactly who could fetch it and decides |
| 7. The route for roles, flows and removal (§13.3) | **Him — Question R, put 15 Dec** | **Clicking:** the agent clicks Microsoft's maker pages — the default, what D4041's question described, and the question's own B. **The documented interface:** the agent uses the database's documented interface from his signed-in test admin's browser — same account, same browser, no new sign-in — the question's own A. The documented route stays closed until the Opus chat records his answer on the route gate file, **his literal answer beside the method in words, the two agreeing** (§13.3); under clicking part two holds more short read stops (§8, 6c). Neither route takes over from the other by itself |
| 8. Who carries out a removal that has only a manual procedure (§13.4, H2) | **Him, told before part two** | The agent wherever a read step exists; where its capture cannot be resolved or read, he does, by a card — at most the first thing of a kind for things made one at a time: under the documented route the app, its sharing or a connection; under the clicking route also a role or a flow. **The kit's batch is the exception (§4.4): under the clicking route, up to all three tables, the solution and the publisher.** A new possible ask of him, so said, not assumed |
| 9. Whether the maker page asks for the environment's record in the published form (§13.4 step 2) **[changed by D4323: see §13.4 step 2]** | Seen only at the sitting; the Opus chat settles what follows | **Left open by round 3, and cannot be closed offline.** If it does, the first look runs. If not: `FIRST_LOOK_FORM`, nothing sent, the corrected read row read by 6a's four readers, and part one goes on another day from his step 4 |

The first-run questions below are technical: evidence from the real tools settles them. One becomes his only if
answering it needs wider access or a change to a permission he gave.

**Read on the first real run — what is done on the unsafe answer:**

| Question | If unsafe |
|---|---|
| Does set-up create the app id at once? | Either way §2.3 traces it; an id any listed app carries: STOPPED |
| Do `push` and `share` take an explicit app id? | If yes, pass the pin as well; if no, the config check stands alone |
| Can tables be added before the app exists? | No → the inert first publish (§2.3) |
| Does the tool's account answer carry ids? | No → STOPPED; your call |
| Does Microsoft's sign-in accept Playwright's Chromium? | No → stop and tell him; never an installed browser channel on this PC without his word |
| Are session details on every page the guard changes? | A page without them is read-only to the guard |
| Does Microsoft offer flow drafts here? | No → the cannot-fire first save (§6) |
| Is a `talon` publisher already there? | The build-tables call stops; your call |
| Does the code-app library pass a chosen id (C2)? | No → that route "unavailable" |
| Do Microsoft's real answers have the documented form (§13.3)? | No → STOPPED `FORM`; the correction is a 6b row, read before use |
| The documented route only: does the database take a change from the admin's signed-in page at its own address? | No → STOPPED (`ROUTE_NO_SWITCH`); nothing changes route by itself. The Opus chat may declare, on record, a retry of that one operation by clicking — the half-made state checked by a fresh inventory first, the page's control captured, its row read as a 6c part — and only then is it run (round 3, item 1) |
| Does the maker page ask for the environment's record in the form approved for the first look? **[changed by D4323: see §13.4 step 2]** | No → `FIRST_LOOK_FORM`, refused unsent; the first look stops and part one goes on another day (§12, 9) |
| Do the callers' own database connections exist for an app-started flow (§6)? | No → recorded as a limit; the data flow is not run on the admin's connection; the Opus chat's call |
| The clicking route: can a page's control be captured, resolved and proved (§13.3)? | No → that operation is not done: STOPPED, the Opus chat's call. Never the documented route without his recorded answer |
| Do Microsoft's pages load with only the listed hosts? | No → the host is recorded by class; the Opus chat approves it or the page is not used |
| Do Microsoft's pages load on approved reads alone, no post passed? | No → recorded as such; each read-shaped post the page needs becomes a 6b row only with evidence that it changes nothing; without it the page is not used |
| Does set-up create the app, or the first publish? | Either → its own path (§2.3, H5); seen to do both, or neither: STOPPED |
| Does the app form a flow's start request while the flow is off? | No → the limit is recorded and the first start goes by the first-run procedure (§6) |
| Does Microsoft add B or C to the environment by itself on a visit? | Recorded as Microsoft's own, apart from ours; C's before-record is already on file (§13.4) |
| Does the installed tool's help give the add commands as the build wrote them? | No → fixed offline, before the sitting; never guessed at it |
| Does the tool make the files the harness's adapter expects? | No → the adapter alone is refitted and read (§13.5) |
| Do the sign-ins last from part one to part two? | No → he signs in again; the agent waits |

## 13. The live join (H1) — what Order 6 builds

Until now every stop was fed by a stand-in. The join is the code that feeds each one from the real private file,
Microsoft's tool and the guarded browser — and the real request shapes in place of the made-up ones. Four rules:

- **Written offline, against Microsoft's documented forms,** and tested against stand-ins that answer in those forms.
  What only Microsoft's pages show is observed read-only and added as **table rows**; a row is read blind before it
  lets anything pass.
- **No fallback to a stand-in.** The live entry refuses a stand-in function or the stand-in mark (Order 5), a missing
  io function (`IO_INCOMPLETE`, before anything starts) and an operation with no table row (`NO_SHAPE`).
- **Every live read is fresh,** made through the guard's one route, never kept for a later check.
- **The script never answers its own question.** An approval is a record the Opus chat writes, holding the digest of
  the private proposal the script wrote; used once; a different digest is `NOT_APPROVED`.

Three more, from Astra's review of this section (§0's third table):

- **The first look is its own stage (B1).** It runs on a short list approved before the sitting and confirms the
  destination before the database is asked anything; it does not borrow the ordinary checks it exists to feed.
- **An unknown is a stop, never a guess (B3).** A part of a real request that is not a vocabulary word or a fixed
  class is unresolved, and an unresolved row lets nothing pass.
- **The route for roles, flows and removal is his (B4).** The maker pages by default; the documented interface built
  but closed until his answer to Question R is recorded.

And from Astra's second review of it (§0's fourth table) — round 3, the last:

- **A route is named by what it is.** No letter names one; the gate opens only where his literal answer and the
  method in words agree; neither route takes over from the other by itself.
- **Nothing is asked before it can be answered.** The first look runs on what exists at that moment; the
  before-record is taken once, when the third user exists; a read is made only once its object exists; a save's
  shape is learned before the first check that needs it.
- **A list of what was attempted is not a list of what arrived.** Refused, confirmed and uncertain are kept apart,
  and an unexplained difference is called unexplained.
- **The committed code changes where the plan needs it to, and says so** (§8, §13.5) — with every committed
  refusal check kept.

### 13.1 The files

| File | Holds | Risk |
|---|---|---|
| `limits-live.mjs` | The one command entry and the wiring: builds the complete io for send, guard, kit, flows, tries and removal. Touches no page. One command a run; each run opens only the profiles it needs and starts with the full account check | high |
| `limits-guard-live.mjs` | Part of the guard: the live reads, observe and capture modes, the shape record, the named page steps. The only file besides `limits-guard.mjs` that may touch a page or import the browser library | high |
| `limits-shapes.mjs` | The shape table — data, no logic beyond matching: one row an approved read or change, each with a made-up fixture, its route and its evidence marks; the approved reads list; the public vocabulary | high |
| `limits-live-standin.mjs` | Servers and a tool stand-in answering in the real documented forms; never imported by the three above | — |
| harness `live.mjs`, `data.mjs` | The page's own session and its adapter over the generated files (§13.5) | high / ordinary |

The private host table, the first-look list, the lists record, the route gate file, the removal procedures, the
profiles' *made here* list, the *owed* record, the shape records and the page outlines live on D (private part §13).
`limits-live.mjs` gains the command `abandon-local`; 6a also edits five committed files (§8). The three hosting files
stay untouched; the few helper lines the build step needs are copied, as §1 says.

### 13.2 Each live function — its source of truth and the stop it feeds

| Function | Source of truth | Feeds |
|---|---|---|
| `readPrivate` | The hosting folder's one private file, its path from the private console record; read at every call | every stop; S13, B1–B5 |
| `readHostingId` | The hosting config's own app id — the one read of that file §1 allows | S3, S6 |
| `review`, `approve`, `releaseOutstanding`, the bindings' approval | The Opus chat's records in `approvals/` (the review record after the blind read of the harness source; one digest an approval) | S11, S16, S17, B5 |
| `refuse` | The private refusal list | P6 |
| `locate`, `run`, `discover`, `env` | Microsoft's tool, found and run as the hosting script does (its runner by import); Microsoft's public sign-in discovery; settings built from an allow-list. The add commands' words come from the installed tool's own help, read offline and pinned by a fixture | S1, S2, S9, S14 |
| `build` | The harness's build, run in the staging folder at the approved commit, fetching nothing, its settings from an allow-list | S11, S14, `ADDRESS_IN_BUILD` |
| `firstLook` | The first-look list, approved by the Opus chat before the sitting (its digest in the lists record, never in the pins): in A's profile, in a fixed order **[changed by D4323: see §13.4 step 2]** — the maker page's session details; the maker side's own record of the environment, which gives the database's address — both by **the initial maker reads**, rows approved beforehand (§13.3); only then the database's identity answers at that address. Its settings come from `parseFirstLook` (§2.1). Needs no binding and no value of the third user's; passes nothing off its list; takes no before-record | stage 1, B8 |
| `beforeRecord` | The database's own user list, read once in A's profile at his step 4 — a first-look-list read, the complete settings present, C not yet added; written once | D19 |
| `abandonLocal`, `madeHere`, `owed` | The local *made here* list of profile folders, written before each profile's first sign-in; the private console record for the folder's place; the ledger, copied into the *owed* record. No binding, no inventory, no request to Microsoft | P10, P11 |
| `requestStates` | The browser's own list of requests set beside the guard's record of each: refused, confirmed, uncertain (§2.4) | D13, D19 |
| `session(letter)` | In that profile: the database's own identity answers — at the bound address, or before the binding at the address the first look confirmed — and for A the maker side's own record of the environment **[changed by D4323: see §13.4 step 2]**. The two must agree with each other and with the private file | stages 1–2, B1, B5, B6 |
| `databaseUsers` | The database's own user list, every page followed | B3, B6 |
| `observe(page)` | That page's account control and session details **[changed by D4323: see §13.4 step 2]**, with a fresh identity answer; a page without them is read-only to the guard | D2, D3, D8 |
| `outside(letter)`, `proof` | The guard's own identity read in that profile and the app's id from the player's address; for `proof` also the page's commit mark and its "pin matched" | B4, `verify` |
| `apps`, `list`, `inventoryNow` | The database's own lists (tables, solutions, publishers, roles, flows with state, plug-ins); apps, connections and sharing from the maker side's own lists | S4, S5, S17, K10–K12, K23, K28, D12 |
| `readTables` | The database's own table definitions | T4, T7 |
| `roleState`, `opened` | The database's own answers on what a user may do — direct roles, teams, shares, and **for every right in §5.1's table Microsoft's per-privilege effective-depth answer (H3)**; the summary list of privileges is read only to find rights the table does not expect | R1, R2, R7 |
| the flow service (`make`, `edit`, `on`, `off`, `read`, `inventory`, `bindings`, `draft`) | The reads: the database's own flow rows, the definition read back whole. The changes: by the open route (§13.3). The ledger entry's try, callable mark and actions written from the approved sheet at the make; the connections on the ledger before any of it (§6) | F1–F13 |
| `makeRole`, `assign`, `remove` (Microsoft's side) | Through `operate`, by the open route (§13.3): the maker page's own control, its row captured and read; or, only with his answer on record, the group-1 change | D1–D5, D12, D14, D21 |
| `route` | The route gate file, written by the Opus chat alone: the question as put, his literal answer, the method in words, dated — the method worked out again from the question's own lettering and required to agree (§13.3) | D21 |
| `removalReady(kind)` | The removal procedures on file — a tool command from the tool's own help, a read row, or a manual procedure the Opus chat approved, naming who carries it out; for `kit-batch`, all five, the part-finished case and the record that he was told (§4.4) | D22 |
| the tries' `api` (`write`, `read`, `fresh`, `scan`, `seed`, `grouped`, `probe`, the race) | The harness page's own saves, each started by the driver inside `operate` with its declaration; direct-door probes are the guard's reads | D11, R3, B4 |
| `hosts` | The private host table, approved by the Opus chat — the first-look part before the sitting, the whole in 6b | D6, D16, B8 |
| `names`, `active`, `flowPermit` | Ours, not Microsoft's: the permission table and the fixed flow names; the declaration the running try made; the flow check's one-call permit | D5, D11, F10 |
| `evidence`, `save`, `log` | The private log and results on D; one fixed line out | P5, P7 |
| `localList`, `remove` (this PC) | The test's own folders on D; Windows' own account list, read-only. The Windows entry is taken out in Windows' own settings (D4045) — a step the script only confirms gone | D12, D18 |
| the kit's `inventoryNow`, `readTables` | The same live reads: under *held* in the same run, under *box each call* through the reading service | K23, K25–K28 |

### 13.3 The request shapes — two groups, two routes

**The table.** A row is: the operation's name; **its route** (below); method; host kind; the address as fixed words
and **slots**; every body field as a fixed value or a slot; where the reply carries the new thing's id. A slot names
where its value must come from — the binding, the accounts binding, the ledger entry for the declared target, the
declared name or rows, or an id read live in the same run for that operation only (a privilege's, the business
unit's). Matching is exact, as it is today: a field, a query option or an id-shaped value the row does not name
refuses. A row enters the table only with its made-up fixture and a test that the fixture is refused with each slot
changed in turn. Two more conditions, from Astra's review:
- **Every fixed choice that matters carries its evidence (B3).** A fixed value in a change row that decides what the
  change does — a depth, an on or off, an access right, a delete rule — needs an **evidence mark**: the title of
  Microsoft's own page that gives that word that meaning, or the name of an approved test on a practice object
  whose read-back tells the choices apart. No mark: `NO_EVIDENCE`. A shape record alone is never the evidence.
- **An update never creates (§3 of the review) — the condition by kind of operation (round 3, item 10).**
  Microsoft's interface can turn an update of a missing row into a creation; Microsoft documents its conditions
  for the operations that can do either, not for every create. So, per kind, each row's fixture tested by itself:
  - *an ordinary create* (a new row asked of the table, Microsoft's ordinary creation form): **no condition** — none
    is documented for it, and one added on our own say-so is refused by the table's test;
  - *an operation that can create or update* (a save addressed to one named row): meant as an update, Microsoft's
    documented **only-if-it-exists** condition; meant as a create — C2's chosen id, if it goes this way —
    Microsoft's documented **only-if-absent** one. A row of this kind without the condition for its intent is
    refused by the table's own test;
  - *a delete, a link made or removed (giving or taking a role):* no creation can follow; a condition only where
    Microsoft's page for that operation gives one.
  **The absolute rule stays: no update may make a missing record.** For a documented row that is the condition
  above. For **a page's own request** (a captured row — a maker page's control, or the harness's save through
  the player) the request is Microsoft's and may carry no condition; the guard does not rewrite it. It passes
  only if the guard's own fresh read, straight before and under the making lock, shows the target there
  (`TARGET_GONE` otherwise), and the read after shows the same row, not a new one — else FAILED "tell him".

**Group 1 — documented, so written and read before the sitting.** The database's own documented interface at the
bound address; the guard builds each request itself and makes it from the admin's signed-in page at that address, so
our code never holds a sign-in token. Astra checked the names below against Microsoft's pages and found none wrong;
the builder checks each again, and a wrong one fails closed at the form check:
- *reads:* `WhoAmI`; `RetrieveCurrentOrganization` (it needs its access-type argument, and the organisation's
  details sit inside the detail record it returns); `systemusers` (directory id, sign-in name and primary email —
  three separate fields, the last two never assumed equal); the table definitions (`EntityDefinitions`,
  `RelationshipDefinitions`); `solutions`, `publishers`, `roles`, the cloud-flow rows of `workflows`,
  `pluginassemblies`; team roles; who a fixture row is shared with (`RetrieveSharedPrincipalsAndAccess`); and for
  rights, **Microsoft's per-privilege effective-depth answer**, `RetrieveUserPrivilegeByPrivilegeId` — the name
  and its fitness confirmed by Astra against Microsoft's pages (round 3); its answer is a list, read as §5.2
  says. `RetrieveUserPrivileges` is read as a
  summary only — Microsoft says it shows a team's rights at the lowest depth whatever the team grants (H3);
- *reads, by what each needs (round 3, item 4):* **needing nothing** — who is signed in, the organisation, the
  user list, solutions, publishers, roles, flow rows, plug-ins, team roles: form-checked in the observe pass.
  **Needing a practice object** — the three tables' definitions and links (the tables), the per-privilege answer
  for a table's rights (the tables: their rights exist only then), who a row is shared with (a real fixture row —
  Microsoft's function needs an actual record): **not asked before that object exists** (`READ_NOT_DUE`), and the
  first real answer of each is form-checked before any stop relies on it; a difference is `FORM`, its correction
  a read part (§13.7), and what was about to rely on it waits. Every one of these reads is an exact row, in
  every mode;
- *changes — the documented route only, closed by default:* a role made, edited, deleted; its rights set; a role given to or
  taken from B or C; a flow row made, edited, switched, deleted; a table, solution or publisher deleted in removal.
  "A new flow arrives switched off" is documented for this make only — it says nothing of a maker-page save, where
  §6's first-save rule is what protects.

**Group 2 — seen only on Microsoft's pages, so observed:** the hosts the pages use; the page's account control and
session details; the maker side's record of the environment **[changed by D4323: see §13.4 step 2]**; the apps, connections and sharing lists; **the
harness's own saves as the player sends them**; who may start a flow, and starting one; deleting the app, its
sharing or a connection, unless the tool's own help offers a command; and, **under the clicking route, the maker pages' own
controls for roles, flows and removal.**

**The route gate (B4) — Question R, put to him 15 Dec.** Roles, flows and removal reach Microsoft by one of two
routes, and which is his to choose; they go together, never one kind by each.

| | The clicking route — the maker pages clicked. **The default** | The documented route — the documented interface. **Closed** |
|---|---|---|
| What it is | The agent presses Microsoft's own controls through `operate` — what D4041's question described | The guard sends the group-1 change itself from the test admin's signed-in page at the database's address |
| The guard checks | `operate`'s whole list (§2.4); the request the page then sends matches **one captured row exactly**, resolved, with its evidence marks; the selected object is the ledger's; a second request from the same press is refused until it has a row of its own | The gate's answer; the row exact, every slot from the bindings, the ledger or the declared name; the only-if-it-exists condition; no acting-as-another-user header; `operate`'s account and environment checks all the same |
| The observe pass must learn | Each page's address and outline; which hosts and reads the page needs to load; whether it loads on reads alone. A control's own request can be learned only by capture at part two, and a second request only after the first has passed — so more short read stops (§8, 6c) | That the real answers have the documented form (the form check). Whether the database takes a change from the page at all is seen only at the first real one (§12) |
| If it cannot go on | That operation is not done: STOPPED, the Opus chat's call. Never the documented route | That operation is not done: STOPPED (`ROUTE_NO_SWITCH`). Clicking is his approved default, but nothing moves to it by itself — see the declared retry below |

**The gate**, like §4.1's: `private/route-gate.json`, written by the Opus chat alone. **It records his answer by
its meaning, never by a letter alone (round 3, item 1).** The question he saw letters the routes its own way —
its A is the documented interface, its B is clicking — and this plan's earlier drafts lettered them the other way
round, so a bare "B" could have opened the route he did not choose. The file therefore holds four things:
- **the question exactly as put** — its whole text, and its digest;
- **his literal answer**, in his words, with its date;
- **the method in words** — exactly "the documented interface" or "clicking" — written by the Opus chat from
  reading his answer against that question;
- which kinds it covers — roles, flows and removal together, or it is incomplete.

**What his "A" covers — D4100's rule sentence (chat 408, after the security reader's M3 and Fable's L6):** three
things only — **the practice roles, the Teams flow (M1) and removal at the end**. The gate file's word "flows" means
the Teams flow alone. The app-started data flows (C3's grouped save, and C1's if its earlier routes fail) are made,
edited and switched **by clicking, as D4041 stands**: their make and switch are captured 6c rows, never a documented
change; their removal at the end is covered by his "A" and goes by the documented delete. `decideRoute` takes the
target, and a documented flow change for any flow but `Talon M1` is `ROUTE_CLOSED`. **Switching a flow off is part of
its removal** (the agent's reading of "removal at the end", chat 408, after Fable's fix read F1): inside removal — or
to make a running practice flow safe before its removal — any Talon flow is switched off by the documented change, so
nothing can be switched on that cannot be switched off; switching on stays clicking for every flow but `Talon M1`. Widening this to the data flows
would be a new question for him.

The guard opens the documented route — lets a group-1 **change** pass — only when **all** of these hold: the
question's digest is the put question's; the method in words is "the documented interface"; his literal answer,
read against the question's own lettering as the file holds it, gives the same method (for the question as put:
his "A"); all three kinds are covered. A file that is missing, incomplete, or whose literal answer and method
disagree — "B" beside "the documented interface", "A" beside "clicking" — keeps it closed (`ROUTE_CLOSED`), and
the Opus chat is told the record contradicts itself. An answer in his own words that is not one of the question's
letters opens nothing until the Opus chat has asked him which he means. No other field stands in for his answer,
and a "he was told" does not. With no file, or the method "clicking", the clicking route runs and the documented
route's rows stay in the table, read and unused. The code names the routes `clicking` and `documented`; no
variable, field or message names a route by a letter.

**No switch either way by itself (round 3, item 1).** v3.1 said two things — that a documented change the
database refused would go on by the page's control, and (D21) that nothing falls through. The second stands, both
ways: a failed page step never reaches the documented route, and a refused documented change never moves to
clicking by itself (`ROUTE_NO_SWITCH`). **A retry through clicking is declared and read first:** the Opus chat
writes a retry record — the one operation, its target, why — a fresh inventory shows what the refused attempt
left; the page's control is captured, refused unsent, and its row read as a 6c part (§13.7); only then does that
one operation run by clicking. The retry is for that operation alone; the gate is unchanged. **His "A" did not
cover a retry by clicking (D4100, reading 2): the Opus chat asks him first, and only on his word writes the retry
record.**

**Documented reads are outside the gate, within limits (round 3, Astra's §3 — the agent's reading of D4041, Astra
agreeing).** They are the same account in the same browser asking, and change nothing: the account, destination
and permission checks the approved test needs. The limits: each is an exact approved row; made in the test
account only; only where the test needs it. Question R governs changes. A read that would need a new way of
signing in, or reach beyond the test account's own environment, is not covered — a new question for him.

**The approved reads list (B2) — the one rule for the first look and the observe pass.** A request passes only if
it matches a row of this list; everything else is refused unsent (`NOT_ON_READ_LIST` for a read, `OBSERVE_ONLY` for
anything that could change) and leaves a shape record. A row is one of these kinds, and no other:
- **an exact read** — a group-1 read, or a group-2 read already seen and read in 6b: method, host kind, the
  address's words and slots;
- **a page-load class** — a plain fetch of a page's own document, script, style, font or picture from a listed host
  of kind maker, player, content or assets: no body, no environment named but the confirmed one.
- **an initial maker read — on the first-look list only (round 3, item 2).** The first look needs the maker
  side's record of the environment before anything has been observed, and v3.1 allowed that kind of read only
  after 6b. So the few reads the maker page makes for its session details and for that record **[changed by D4323: see §13.4 step 2]** are written
  beforehand as exact rows — method, host kind, the address's words, the environment's id as its one slot — from
  Microsoft's published description of that read, each with its evidence mark, approved by the Opus chat with the
  first-look list and read by 6a's four readers. The page's own request passes only if it matches one exactly; our
  code builds none of them and holds no token. **What stays unknown until the sitting** is whether the real page
  asks in that published form: if not, the request is refused unsent (`FIRST_LOOK_FORM`), its shape recorded, the
  first look stops, and the corrected row is read before it is tried again (§12, 9).
A post is never on it, read-shaped or not. A page that will not finish loading without one is recorded as such; the
post becomes a 6b row only with evidence that it changes nothing, and is first seen passing at the start of part
two, still in observe mode, before anything acts.

**The shape record (B3)** — the one new thing kept privately, outside the silence of §3 only. Per request: method;
host kind; and each part of the address, each query name, each body key and each value as one of **a fixed set of
classes** — bound environment, bound organisation, a bound account's id, a ledger id, a declared name, an unknown
id, a number, *unknown word*, *unknown text* — or, only where the part is a word on **the public vocabulary**, that
word. The vocabulary is a fixed list in `limits-shapes.mjs`, approved before the sitting: Microsoft's documented
table, function, option and field names, and our own `talon_` names. A word off it — however short or ordinary: it
may be someone's name — is *unknown word*; no length is kept. Never a value, a header's contents, a cookie or a
whole address; nothing from a sign-in host. Page outlines are kept the same way: a control's role, and its label
only if the whole label is on the vocabulary, else *unknown label*; no free text. This adds one record kind to §3
item 4 and keeps its rule.
- **Every unknown part is unresolved.** A row cannot be written over one (`UNRESOLVED`): the part is resolved by
  Microsoft's documentation, by a vocabulary word added in a read part (§13.7), or the operation is not done.
- **Two different choices that record alike stay blocked** (`AMBIGUOUS_SHAPE`) until evidence tells them apart.

### 13.4 Learning the real shapes safely — the sequence

**Observe mode** (the whole guard, part one, and the start of part two): only the approved reads list passes;
**everything else is refused before it is fetched** and leaves a shape record; web sockets are closed; nothing is
pressed — `operate` refuses, and a page is opened by its address only. **Capture** (one operation, part two):
`operate` with the send replaced by that same refusal. In both, nothing reaches Microsoft but approved reads.

1. **Before part one:** 6a.1 and 6a.2 built, read together by their four readers, fixed. The Opus chat approves
   **the first-look list** — its hosts checked against Microsoft's own published lists (private part §13), **its
   initial maker reads** (§13.3) — the vocabulary and the removal procedures known so far, all in the lists
   record, and records his answer to Question R if he has given it — by its meaning (§13.3).
2. **The first look (B1) — after his step 1, in A's profile, in this order, each a row of the first-look list.**
   It starts from empty records and from the limited settings check (§2.1): the third user does not exist yet.
   His sign-in is left by the limited leave check (§2.4). Then:
   **REPLACED for the first look by his D4323 (21 Dec 26, chat 502):** no maker page and no Session details box. He copies the
   database's address into the private file himself; the test opens it, he signs in, and the database's own tenant,
   environment and signed-in user must match the private file, or it stops (§13.7). Steps a and b are kept as history.
   a. the test environment's maker page, its address built from the private file: its session details give the
      tenant, the environment and the admin's directory id — each must equal the private file's (stage 1);
      **— as ruled 16 Dec 26 (D4160, chat 427), replaced by D4323:** Microsoft shows these ids only in its
      Session details box, opened from the Settings gear, and the account control shows a name, not an id; as built,
      the first look reads them off the page with nothing pressed and would stop here. The fix: one declared,
      look-only step — Settings, then Session details — the ids read there by their labels, and the account checked
      against the database's own answer instead of the account control; only approved reads leave the browser, every
      other stop unchanged; designed by a fresh Fable helper, built by Astra, read under the high-risk rule;
   b. the maker side's own record of that environment gives the database's address — it must equal `LT_ORG_URL`.
      **— as ruled 16 Dec 26 (D4180, chat 427), replaced by D4323:** the address is read from the same Session details box's
      "Instance url" line, by its label, not from a background read of the environment's record, which leaves the
      first look; until it matches, every request to the database's host stays aborted; later checks unchanged.
      **Until this passes, every request to the database's host is aborted** (`DEST_NOT_CONFIRMED`);
   c. only then the database's identity reads at that address — who is signed in, the organisation.
   Nothing here needs a binding, an ordinary approved shape, the full host table or any value of the third
   user's. A mismatch stops the sitting while he is there to correct a mistyped private value. **The first look
   takes no before-record (round 3, item 4):** v3.1 read the user list here, before the third user existed — a
   record that could only say "absent", and could later hide an automatic addition.
3. **His steps 2–6** (§11). **C's before-record — once, at his step 4:** after he has made the third user and
   changed its sign-in name, and its values are in the private file; before he adds it to the environment and
   before C's profile may make any request there (`C_BEFORE_RECORD`) — Microsoft may add an eligible user on a
   first visit. It is the one authoritative record; a second is refused and the first kept.
4. **The observe pass** — the agent alone, A's profile, then B's and C's:
   a. an inventory first, in A's profile;
   b. each page the test will use is opened by its address; a host off the starting table is aborted and recorded
      by class;
   c. **the form check:** every group-1 read **that needs nothing made** (§13.3) is made and its answer's form
      compared with the stand-in's — keys and kinds, no value kept; a difference is listed, `FORM`. The reads that
      need a practice table, its rights or a shared practice row are not asked here (`READ_NOT_DUE`): each is
      form-checked on its first real answer in part two, once its object exists, before anything relies on it;
   d. the group-2 requests are recorded as the pages make them, and the outlines taken;
   e. where c is clean for the identity reads, stage 2 of the first approval — `bind`, `bind-accounts` — reads,
      approved by the Opus chat;
   f. the inventory again. **A difference is ours, Microsoft's own, or unexplained — three answers, not two
      (round 3, item 5).** The browser's own list of requests for the whole pass is set beside the guard's record
      and each request given its state (§2.4): *refused*, *confirmed*, *uncertain*. That list shows what was
      attempted; it cannot by itself show what reached Microsoft, and it is not treated as if it could.
      - A confirmed request off the approved reads list, or any uncertain one: FAILED "tell him".
      - Every confirmed request an approved read, none uncertain, **and evidence for the difference** — Microsoft's
        own page describing that automatic step, named as an evidence mark, or the thing's own record naming a
        Microsoft system as its maker, kept as that one fixed word: recorded as *Microsoft's own*, named to the
        Opus chat, never put on the ledger.
      - The same without such evidence: ***unexplained*** (`UNEXPLAINED_DIFFERENCE`). It is not called Microsoft's.
        Everything that would build on the thing that differs stops; the rest of the pass may finish; the Opus
        chat's call, and he is told if it touches an account.
5. **6b, between the parts:** rows, fixtures, page outlines, the full host table. Read blind (§13.7).
6. **Part two opens in observe mode** for any page that needed a newly read row to load; then the first approval
   is completed and the wrong-destination proofs run.
7. **Set-up, by the open route.** His step 7; the tables — **the kit's batch, its five removals and the
   part-finished case on file before it, verified straight after it (§4.4, round 3 item 6)**; then the roles —
   each kind only once its removal is ready (below). Under the clicking route each control is captured, its row
   read, then used, one batch a step that needs one.
8. **The app:** `init` → the first publish by its path, the path governing the driver's order (§2.3, §13.5) →
   `verify`; **the app's removal captured and read, or its tool command proved, before `share`;** then `share`;
   pairing — milestone steps 4–5.
9. **First capture — the admin's fixture rows (round 3, item 3; H1 kept: creates only, nothing named that does
   not exist).** In A's profile the harness's creation of the fixture rows — one day; an item and an event for
   B, one each for C — is pressed once, declared, refused unsent. **6c, batch one,** read blind. Then the fixture
   rows are made for real, verified by the admin's fresh read and put on the ledger. The driver stops while the
   batch is read (`AWAIT_READ`) and goes on from its record.
10. **Second capture — B's and C's saves, against those rows.** In B's profile and in C's: a create on each
    table; **a change and a delete, each naming a real fixture row the ledger shows this test made**
    (`NO_PRACTICE_ROW` otherwise; a made-up row id is rehearsed offline only, against the stand-in); a grouped
    save. Each is refused unsent, so the rows are untouched. **6c, batch two,** read blind. **Only then** the
    baseline, the role switches and milestone steps 6–8 — every refusal check the committed driver makes, each
    now a request the guard can pass and Microsoft refuses — and after them the tries. v3.1 had the creates
    learned before the baseline and the changes after it; the baseline and the first switch need all of them.
11. **The flows, in §6's order (H4):** his connections first — four at the least, by account (§6); the first
    save; the off-state reading; `add-flow`; then the two first runs, each by its own procedure: the message
    flow's first triggering row; the callable flow's first start — captured while off if the app forms it, else
    under the first-run procedure, the flow off again while the capture is read. **6c, batch three,** read blind
    before the first real start.

The sitting therefore splits in two — observe, then, after the read, act — and part two holds short stops of the
agent's own while a read runs: up to four on either route (steps 8–11), more under the clicking route for set-up (step 7).
He is needed at none of them.

**Removal ready (H2) — before a thing of a kind is made, shared or built on, `removalReady(kind)` must pass**
(`REMOVAL_NOT_READY`). On file for the kind is one of:
- **a tool command,** read from the installed tool's own help, offline;
- **a read row** — under the documented route the documented delete, read with 6a; under the clicking route a captured one;
- **a manual procedure** — the written steps on Microsoft's own page, from Microsoft's documentation, approved by
  the Opus chat, **naming who carries it out**: the agent, through `operate`, once that control's capture is read;
  and if that capture cannot be resolved or read, him, by a card (§11 step 9).

A page's delete control can be captured only once a thing exists, so **one of a kind first:** after the first thing
of a kind is made, its removal is captured and read before a second is made, or anything is shared, switched on or
built on it. What is exposed meanwhile is one unshared, unused thing with a manual procedure already approved.
**The one exception is the kit's batch (round 3, item 6):** its program makes three tables, a solution and a
publisher in one run and cannot be paused between them, so the five are approved as one bounded batch, their
removals on file before and verified straight after (§4.4). What is exposed meanwhile is five unshared, unused
things, each with an approved manual procedure — and he has been told a clean-up by hand could take in all five.

| Kind | The documented route | The clicking route |
|---|---|---|
| tables, solution, publisher — the kit's batch | documented delete rows, read with 6a; each checked against the real thing's id straight after the batch | a manual procedure for each of the five and for a part-finished build, before the batch; the three kinds' delete controls captured and read straight after it, before any role |
| roles; flows (and tables, solution, publisher under the fallback of §4.7) | documented delete rows, read with 6a | manual procedure first; the page's delete captured after the first of the kind |
| the app; its sharing | the tool's command if its help has one; else as the clicking route | manual procedure first; the delete captured after `verify`, before `share`; the sharing seen gone with the app, or removed first |
| a connection | as the clicking route | manual procedure first, before his step 8; the delete captured before the flow's first save |
| practice rows | the harness's own delete (batch two); the tables' removal takes what is left | the same |

**What cannot be observed without a change — each named, with its fallback:**
- **A page's follow-up request,** sent only once its first has succeeded. The first passes only as an approved
  operation of its own; the follow-up is refused, recorded and waits for the next 6c batch, the thing made already
  on the ledger and nothing else run on it. Left half-made and unresolvable, it is removed by its kind's removal
  on file, and the operation is not done: STOPPED, the Opus chat's call. It does not move to the documented form
  by itself; that route is open only by his recorded answer (§13.3).
- **Where a reply carries a new id,** for a group-2 change. Not trusted until seen: the new thing is taken from the
  after-inventory — exactly one new thing of the declared name — and a new row from the admin's fresh read of the
  one row with the declared contents. Two candidates: FAILED.
- **A group-1 change Microsoft's database refuses from the page** (the documented route, §12's first-run row):
  STOPPED (`ROUTE_NO_SWITCH`); by the maker page's own control only as the Opus chat's declared retry, its
  capture read first (§13.3).
- **A flow's start, if the app forms no request while the flow is off:** the callable flow's first-run procedure
  (§6) — off again while the capture is read.
- **A read whose object does not exist yet:** not asked (`READ_NOT_DUE`); form-checked on its first real answer.
- **A change or a delete of a row that does not exist:** never asked of Microsoft; rehearsed offline.
  **One exception, try C4's retry (the Opus chat's call, chat 408, 15 Dec 26 — Astra found the committed retry
  asking it):** a *delete* sent again by the app's own Retry, of a practice row the ledger shows this test made and
  this try's first delete already removed, by the same account, inside C4's declaration, passes with the guard's
  fresh read showing it gone — a delete can create nothing — and the read after must show it still gone and no new
  row, else FAILED "tell him". A *change* sent again after the row is gone stays refused unsent (`TARGET_GONE`); for
  C4 that refusal is the try's evidence ("the retry would have brought the deleted row back"), recorded as its
  outcome, not as a failure of the run. A row never made is still never asked of Microsoft.
- **Anything on a sign-in or his-click surface:** never observed, by §3's silence. Nothing is learned there and
  nothing needs to be.

### 13.5 The harness's live calls, and the driver

- **`live.mjs`** builds the page's session by itself: the app's context from the code-app library and the identity
  query through the generated file, both asked afresh at every check; its letter is whichever of the three pins the
  answers match. No pin matched, or a missing answer: the buttons stay off. Nothing of the answers is kept.
- **The pins are a generated addition, `add-pins`** — one more `limits-send` command with every check of an
  addition: the three salted digests (§2.2) written once the app's id is known, on the expected-path list. A version
  without pins is treated as an inert one: never shared. If the id exists only after the first publish, that first
  version is the inert one.
- **`data.mjs`, the adapter** — the only hand-written file that calls the generated files: one function a kind of
  save or read. Its expected form is taken offline from the installed tool's own generator and the code-app library
  in the project's packages. If the first real generation differs, **`refit`** — allowed only before
  `approve-generated` — replaces that one file from a newly reviewed commit, every other file byte-for-byte as
  brought in; its read is §13.7's ordinary one. **The reviewed generated set, `limits-generated.json`, holds no
  private value (chat 410, the security reader's P1):** the bound address and every bound id appear in it only as
  placeholders, filled from the pins at check time, as the flow's digest already is; a test refuses an address or
  an id-shaped value in it outside a placeholder, and a correction at the sitting uses the placeholder. A file every
  addition rewrites is accepted per **set** of additions made so far, never one text per addition.
- **Who runs a try.** The driver in Node keeps the order (`limits-tries`). The page carries out one save
  or read at a time through the adapter, each started inside `operate` with its declaration; it never chooses an
  account, a table or a row. The thirteen buttons stay for his phone tries.
- **The driver changes — "unchanged" is withdrawn (round 3, items 3 and 8).** Three changes to the committed
  `limits-tries`, and no check taken out of it:
  1. *the publish path decides the command order.* After `init` the driver reads the recorded path (§2.3):
     ***made at set-up*** — `bring-in`, the three `add-table`, `add-identity-query`, `add-pins`,
     `approve-generated`, `push --first` (an update, no new app), `verify`, the app's removal ready, `share`;
     ***made at publish*** — `bring-in`, the inert approval (its reason the verified absence), `push --first`
     (exactly one new app), then the additions, `add-pins`, `approve-generated`, `push`, `verify`, the app's
     removal ready, `share`. The committed single order — tables always first — is the first of these only. A
     step of the other path is `PUBLISH_PATH`;
  2. *the practice rows come in §5.3's order* — capture the admin's creation, make and verify the fixture rows,
     capture B's and C's saves against them, then the committed baseline and switches, whole;
  3. *it stops and goes on.* A capture ends the run with `AWAIT_READ`; nothing but the Opus chat's approval
     record for that batch lets the next run go on. A restarted driver begins from its recorded step, rechecks
     both bindings, the pairings and the inventory first, and never makes again what the ledger holds. The same
     serves a run killed between the inert version and the next, and a lost reply (`reconcile`).
  Each is tested through the whole driver, an interruption and a recovery included (S21, D25).
- **The structure test, on real files (D17):** only the guard's two files import the browser library or touch a
  page; the page steps live in `limits-guard-live.mjs` and run only as `operate`'s function; `limits-live.mjs` and
  the harness source pass Order 5's allow-list; the harness calls the network nowhere but through `data.mjs`.

### 13.6 Tests that must fail first

S18–S20, B6–B8, P9, P10, D13–D24, R7, F11–F13, T7, K28 — §10's last rows, by §10's rule. Astra's review of this
section asked for B1–B4 settled and H1–H5 "reflected in its failing tests": B8 (B1); D13, D19 (B2); P9, D14, D20
(B3); D21 (B4); D23 (H1); D22 (H2); R7 (H3); F13 (H4); S19, S20 (H5); D18, P10 (M1); D24 (M2). Their stand-ins answer in the
real documented forms, with made-up values; none reaches a Microsoft address.

**Round 3 — Astra's second review, item by item:** 1 → D21 (the exact question, both literal answers, every
contradiction, no switch either way); 2 → B8 (from empty records, without the third user's values, to the
ordinary approval); 3 → D25, D23; 4 → D19, B6; 5 → D13, D19; 6 → D22; 7 → F13, F14; 8 → S16, S19–S21; 9 → P10,
P11, D18; 10 → D14; the per-privilege list → R7. New rows: S21, D25, F14, P11. **By work order:** 6a.1 — B6, B8,
P9–P11, D13–D16, D19–D21, D24; 6a.2 — S16 again, S18–S21, B7, D17, D18, D22, D23, D25, R7, F11–F14, T7, K28.

### 13.7 The blind reads of Order 6

**The last checks of the first look, his D4310 (20 Dec 26; in part spent, the first look is done):** For the database limits test's first look only, the four reads of fix round 4 are the last full round. This sets aside the rule that all high-risk readers check each fix round. Fix every serious fault. A fault is serious if it could reach the wrong account, let something unapproved through, lose or wrongly save a result, mislead him or leave his sitting stuck. If a reader and the host disagree, it counts as serious. A fresh Astra and a fresh Claude check those fixes. Ask him first if the safety stop must change. All four read the change. Go back to him if an old fault returns, a reader says the design is wrong or fixes keep causing new serious faults. Show him every smaller fault before his sitting. He can ask for any to be fixed. Recheck them all before making or deleting anything. Making and deleting still get full checks.

**The two small faults left, his D4320 (20 Dec 26):** For the database limits test's first look only, leave both faults, still reviewing every smaller fault before making or deleting anything (D4310). Rarely, the second line of a failure names the wrong window (he still stops and tells the agent, and nothing is saved), or he closes one window just as another still open has trouble of its own and only his close shows (one more run shows the trouble if real).

**How the first look proves the database, his D4323 (21 Dec 26; done 23 Dec 26):** For the database limits test's first look only, he copies the address beside Instance url in Microsoft's Session details into his private file. The test opens it for his test admin sign-in. A wrong address would be opened before the test noticed. It stops unless the database's own reply matches the file's Microsoft account, environment and signed-in user. It changes nothing, opens no Power Apps page, uses no clipboard and adds neither of the Power Apps page's servers. Only approved reads leave the browser. Other safety stops, later checks and the high-risk rule stand. A fresh Fable designs it. Any missing server needs his yes. Before Astra builds, he sees the safety stop changes and is asked to approve the extra Microsoft sign-in server and record a short fresh sign-in. All four readers then check the build once. (It replaces D4160, D4180, D4321 and D4322; the real page was recorded once that day.)

**The build, its builder and the extra server, his D4326 (22 Dec 26; it replaces D4325; in part spent, the first look is done):** For the database limits test's first look only, Opus 5.6 builds the safety stop change he approved on 21 Dec 26, tests first, not Astra; the permission to build ends once the four readers have read the build once, before his sitting, and the server's approval lasts for the first look (D4310 and D4323 stand). Before the database is proven it may, in this order only: open his database's address; let one extra Microsoft server, by its exact name, kept out of the project, pass on the sign-in answer once; ask for the database's front page once more, immediately; ask who is signed in and which Microsoft account and environment it belongs to, then the user list only if those match, saving no names or emails. If that server's name changes, the test stops and he is asked again. No other traffic, no Power Apps page and no saved pass; there is no account check first, so Microsoft may add a wrong account. The agent clears the sign-in from his PC's test folder after each try. He may make the third account and rename its sign-in, then stops: it is not added to the environment, nor the environment opened as it or as the member account, until the next step has its own design. The design: `raptor-port/docs/superpowers/plans/2026-12-21-db-limits-first-look-design.md`.
**The stop corrected after its four reads, his D4351 (22 Dec 26; spent, the first look is done):** For the database limits test's first look only, Opus 5.6 corrects the safety stop as he approved on 22 Dec 26, tests first. The sign-in window, and nothing else on his PC, is cut off from the internet: only the stop sends requests, and only the few to Microsoft he has approved. A second lock blocks one rare kind of connection. The 15-minute limit is final: a late answer can never end in DONE. Any change to his approvals during the run stops it, even approving the same list again. The stop no longer waits for a request it blocked or one already answered. A request to Microsoft's own sign-in servers that never gets an answer no longer fails the run, and a sign-in try he has replaced no longer ends it. DONE still needs every step of the sign-in answered and the database's own answers matching his file. The servers, their order and the three questions to the database do not change. The finished version runs in a visible window on made-up pages, and all four readers read the change (D4310), before he signs in; a new serious fault goes back to him before it is fixed. The permission covers this change only and ends once the four have read it and any other fixes are checked; a later change to the safety stop needs a new yes (the agent's reading). D4310, D4323 and D4326 stand. The design: `raptor-port/docs/superpowers/plans/2026-12-22-db-limits-first-look-fix-design.md`.
**The seven faults of that correction, his D4352 (22 Dec 26; spent, the first look is done):** For the database limits test's first look only, Opus 5.6 fixes the seven faults, two serious and five small, that three of the four readers of the safety stop's correction (D4351) found on 22 Dec 26. The two serious: a good sign-in could still fail when the browser is slow to show the page after Microsoft answered, and an approval renewed in the split second while the stop is checking it could be missed. The five small: closing lines in the wrong order, one closing line twice, pressing sign-in twice using up one of the five page moves, one warning that can go missing, and one of the agent's tests failing by chance. The fixes only make the stop keep the rules he approved, with no new server and no new question to the database. Fable first does its own read of the version the other three read. Then a fresh Fable finds the cause and designs the fixes, and Opus 5.6 builds them, tests first. All four readers read the change before he signs in (D4310). If Fable's read or a later one finds another serious fault, he is asked before it is fixed. This yes covers these seven only and ends once the four have read the fixes; any other change to the safety stop needs a new yes (the agent's reading). D4310, D4323, D4326 and D4351 stand. The faults: `raptor-port/docs/superpowers/briefs/2026-12-22-db-limits-first-look-fix-reads.md`.
**The fault Fable's own read showed, his D4380 (23 Dec 26; spent, the first look is done):** For the database limits test's first look only, Opus 5.6 also fixes the serious fault that Fable's own read showed on 23 Dec 26, together with D4352's seven. Today the safety stop ends a good sign-in when the browser itself cancels a request before the stop has checked it, though nothing was sent. A very quick second press of the sign-in button can cause it, and so can Microsoft's page, by starting something and then blocking it itself. The stop will ignore a request only when the browser cancelled it itself before the stop had checked it and it was never sent. A request the stop never checked that went out, finished or failed on the internet still sets off the alarm, as now. This is for the first look's sign-in window only, with no new server and no new question to the database. It is designed by the fresh Fable that designs the seven, and Opus 5.6 builds it, tests first. All four readers read the change before he signs in (D4310). He is asked first about another serious fault or any other change to the safety stop. This yes ends once the four have read the fixes (the agent's reading). D4310, D4323, D4326, D4351 and D4352 stand. The fault: `raptor-port/docs/superpowers/briefs/2026-12-22-db-limits-first-look-fix-reads.md`, 8.
**The night of 23 Dec 26, his D4381 (spent when it ended, 14:15; he is asked first again):** For the database limits test's first look only, and only in the night run of 23 Dec 26 (12 hours from 02:14), Opus 5.6 may fix another serious fault that a reader finds in the safety stop without asking him first, but only if the fix keeps the rules he has approved and makes no alarm looser. Fable may be asked for a second opinion on it. A fix that would make any alarm looser, or not keep the rules he has approved, waits for him. For that night this sets aside only the words in D4310, D4351, D4352 and D4380 that he is asked first, and only for such a fix. He is still asked if an old fault returns, a reader says the design is wrong or fixes keep causing new serious faults (D4310). All four readers still read every change to the safety stop before he signs in (D4310), and each fault fixed this way is told to him in the morning (the agent's reading). When the night ends, he is asked first again. D4310, D4323, D4326, D4351, D4352 and D4380 otherwise stand.
**After the redesign's four reads, his D4382 (spent, the first look is done):** For the database limits test's first look only, Opus 5.6 fixes the three faults that let the run print `DONE` when it should stop: an approval given again during the last check, a request the stop refused that the browser then reports as finished, and the stop's line to the browser lost while the tab is still open. These three fixes may only make the stop stricter. In the sign-in step the stop may also ignore a small request (a file the page asks for, never the opening of a page), but only when the page in the sign-in tab itself cancelled it before the stop had checked it, it was never sent, and the stop's line to the browser is alive. Such a request from a frame, another tab or a background script of the page still sets off the alarm. A request the stop never checked that went out, finished or failed on the internet still sets off the alarm whenever the browser reports it. First the stop is made to refuse requests the browser never announces, as the security reader required. A test must show that a small request that was sent and then cancelled still sets off the alarm. The full fix for pressing sign-in twice waits until after his first sign-in, which sets D4352 aside for that one fault. He is asked before it is built (the agent's reading). Until then he presses once and waits. A second press could mean starting again. There is no new server and no new question to the database. A fresh Fable designs the fixes (D4340) and Opus 5.6 builds them, tests first. All four readers read the change before he signs in (D4310). While Astra's allowance is used up, a fresh, blind Opus or Fable takes its seats (D3464). He is asked first about another serious fault or any other change to the safety stop. D4381's yes for the night is not used for these fixes (the agent's reading). This yes ends once the four have read the fixes (the agent's reading). D4310, D4323, D4326, D4351 and D4380 stand, and so does the rest of D4352.
**After the third design's four reads, his D4383 (spent, the first look is done):** For the database limits test's first look only, Opus 5.6 fixes what the four readers of D4382's fixes found on 23 Dec 26, before Astra reads it on 27 Dec 26. First the two old faults that came back: the run can still print `DONE` when the browser reports as answered or finished a request whose answer the stop never handed over, and the stop cannot hear or refuse everything that a locked-off frame inside the sign-in page sends. A fresh Fable finds why they keep coming back and redesigns that part, instead of another patch. Opus 5.6 then builds it, tests first. The smaller faults they found are fixed in the same work only where that adds no new risk, and he is shown the ones that stay (D4310). The fixes may only make the stop stricter. He is asked first if one would loosen anything. A fresh Opus that checks security and another fresh Fable, not the one that designed them, read the fixes first, then two separate Astra sessions on 27 Dec 26, with no stand-ins, which sets aside D4382's stand-ins (D3464) for this read. He does not sign in for the test before all four have read them. Ask him before fixing another serious fault or changing the stop in any other way. This yes ends once the four have read the fixes (the agent's reading). D4310, D4323, D4326, D4351, D4352 and D4380 stand, and so does the rest of D4382.
**While the fourth design was read, his D4384 (spent, the first look is done):** For the database limits test's first look only, Astra does not read the safety stop's fourth design before he signs in. His Microsoft 365 Business Basic plan expires on 7 Jan 27 and he wants to go on. He signs in once the fresh security Opus and the fresh Fable have read it, the host has run their proofs, and no serious fault is left that he has not decided (the agent's reading of "if it works"). A serious fault is still put to him first. This sets aside, for this one sign-in, the rule in D4310, D4351, D4352, D4380, D4382 and D4383 that all four readers read the change before he signs in, and the four seats of D4126. The two reads skipped go on no list of reads owed (the agent's reading). Every later step that makes, changes or deletes something still gets its full checks, Astra's among them (the agent's reading; D4310). D4383's yes ends once these two have read the fixes. If the stop changes after that, he is asked who reads it (the agent's readings). The fixes still only make the stop stricter. D4310, D4323, D4326, D4351, D4352, D4380, D4382 and D4383 otherwise stand. Spent once the first look's sitting is done.
**After its two reads, his D4385 (in part spent, the first look is done; the fix is owed):** For the database limits test's first look only, he accepts one known fault of the safety stop for his first sign-in: it does not notice a second tab whose own page never loads, nor a tab opened while the window is still coming up, and the run can then end in `DONE`. He watches the tabs himself. One small tab may open by itself after he has signed in, and that is normal. If he sees any other tab he closes the window and tells the agent, even if the run says `DONE`. The agent does not trust that `DONE` (the agent's reading). The fault is fixed after this sign-in, stricter only (D4384), and Astra reads the fix, with the other readers D4310 asks for (the agent's reading), before any step that makes, changes or deletes something. His A is the yes that D4351 and D4383 ask for before this fix (the agent's reading). This is the decision D4384 asks for on a serious fault, so this fault no longer holds up his sign-in. A try that has to be repeated is still the same first sign-in (the agent's reading). Any other serious fault is still put to him first. This sets aside, for this sign-in, D4310's rule to fix every serious fault. D4310, D4323, D4326, D4351, D4352, D4380, D4382, D4383 and D4384 otherwise stand. Spent once the fault is fixed and the fix is read (the agent's reading).
**After his first sign-in, his D4386 (spent, the first look is done):** For the database limits test's first look only, Opus 5.6 makes two small changes after his first try at the sign-in on 23 Dec 26, which stopped at the form of one of the database's answers. His next try is still the same first sign-in (D4385). First, the run's note says which answer was refused and why, in fixed words only, never his names or values. Second, a blank name or email in the database's user list no longer stops the run. This is slightly looser, and he said yes to it. His own account must still match by its id, appear once and be switched on. A fresh Opus and a fresh Fable read the changes before he signs in again, and Astra does not read them before that. Every later step that makes, changes or deletes something still gets its full checks, Astra's among them (D4384). The agent builds and tests them the same night. This is the yes that D4384 asks for on who reads a changed stop. It sets aside, for the second change, the rule in D4382, D4383 and D4384 that the fixes may only make the stop stricter, and, for both changes, D4310's rule that all four read a change to the stop, and the four seats of D4126. Any change to the stop he has not approved, and any other serious fault, is still put to him first. D4310, D4323, D4326, D4351, D4352, D4380, D4382, D4383, D4384 and D4385 otherwise stand. Spent once the first look's sitting is done (the agent's reading).
**His four answers of 24 Dec 26 (D4522 to D4525):** the safety stop may change so the test checks his three accounts, until 6 Feb 27 (D4522, it replaces D4326); the practice tables are made by instructions, not with the kit, so §4's kit steps wait for the kit's own small run (D4523, now D4526; D4524, now D4527); the full test goes on another trial account (D4525).

**The recorded sign-in visit, his D4324 (21 Dec 26):** For the database limits test's first look only, he allows one 8-10 min visit at his PC to record a fresh login so he can approve just the extra server. A fresh reader checks the recorder before he gets one line to run, then he alone clicks, pastes the database address and signs in as test admin in each new window (no safety stop, then most of its blocks). Keep only step order, server types and yes/no answers, plus exact extra and unexpected Microsoft server names in a private file on his PC, wiping both logins at end. Consent ends when the log is read, and he sees all safety stop changes before any test build (D4310 and D4323 stand).

**The final check after Order 6a.15 (his D4145, 16 Dec 26):** For the database limits test's final check after Order 6a.15 only, each of two fresh Astra seats checks only that each fix is right and broke nothing, fresh security Opus checks only that no fix weakened a safety stop, Fable stands down, no one hunts new faults, results list misses as known limits of a practice test and D4126 otherwise stands.

**The seats, from the read of 6a.7 on (his D4111, 15 Dec 26):** a fresh Astra session for the general read (in place of the fresh Opus), a fresh Fable, the security reader as a fresh Opus, and a second fresh Astra session — the two Astra sessions separate from each other and from the builder. Where the table below says "a fresh Opus" for this job's reads, read Astra. **Each seat's main job, from the read of 6a.10 on (his D4126, 15 Dec 26):** seat 1 Astra — are the results true; seat 4 Astra — does the whole operation work end to end, callers followed, every refusal listed and shown still firing; both run every test and name file and function; Fable — safety, one proof per finding, a short report, free to raise an important measurement fault; the security Opus unchanged; each seat, after its open read, checks the list of what earlier rounds missed.

Each part one fixed commit; every claim a failing test first; the host reproduces each. A reader that cannot run is
the Opus chat's call under the standing rule, named to him — never passed over in silence.

| Part | Readers | Why | What each checks |
|---|---|---|---|
| 6a — **6a.1 and 6a.2 as one fixed version, with Order 5's fixes, read once (round 3)** | A fresh Opus, a fresh Fable, a fresh Astra session (D4040) and the security reader (D1411) | It is the code that feeds every stop — accounts, the published app, the database — and it adds a new kept record and new modes to the guard. Round 3 also has it change committed files (§8): **a committed refusal check weakened or dropped; the route gate opening on a letter, or on a record that contradicts itself; the limited settings or leave check letting anything but the first look and the observe pass go on; a caller's flow action on the admin's connection; `abandon-local` deleting off its list or marking remote things done** | A live function that caches, defaults or falls back to a stand-in; a path to a send or a change with an io function missing; an approval the script can give itself; observe or capture letting a request leave; a value in a shape record; a group-1 row with a part of its request unpinned; the page enabling without its pin; a page touch outside the guard's files; **the first look asking the database before its address is confirmed, or passing a read off its list; a group-1 change passing with the route gate closed, or a failed page step falling through to it; a thing made with no removal on file; a publish path's test applied to the other path.** **Security:** what the shape record and outlines keep, the vocabulary included; the host table's and the first-look list's reach; what the page's pins and commit mark tell B or C; who can write the route gate; the kept profiles |
| 6b, 6c — any part that touches sign-in handling, a destination, who or what is accepted, access, or what is kept (M2): a host added or widened; a row for a change to a role, sharing, a connection, a flow's state or who may start it; a removal row; a read-shaped post; a vocabulary word or a kept field; a page step; the first-run procedure | The same three (D4040) **and the security reader (D1411), each time** | Such a row or word decides what a real account may reach, change or leave behind; calling it data does not change that | Row against its shape record: any part of the real request the row leaves open; a slot fed from the wrong source; a fixture unlike the record; an evidence mark that does not hold; a step that presses one of his surfaces; a host listed wider than the pages need; a word that could be a value |
| 6b, 6c — rows for the harness's own saves of practice rows (batches one and two) | The same three (D4040) | A row decides whether a real change passes, on the three practice tables only, under a mechanism 6a's four readers read | As the row above, without the security reader — unless the part also touches anything on that row's list |
| 6b — a descriptive correction only: the form of a read row already approved, no new host, word or field; a fixture; `data.mjs` after a refit | A fresh Opus and a fresh Astra session (D4040's reading for ordinary work) | It can only fail closed or read what was already approved; the adapter is the harness's ordinary code | A read that names another environment or follows no page; an adapter call the declaration does not cover; **anything that makes the part one of the rows above** |

**Which row a part falls under is worked out from what its rows touch (`readersFor`, D24), never from the builder's
label;** a part that mixes kinds takes the widest reader set.

Not findings, as in §9: stored demo data (D56); a scheduler who is not an admin (D785).

### 13.8 What is his

- **For the first look (D4323, D4326):** three values typed into his private file before the sitting - the database's address as shown
  beside Instance url, without its last slash; the published trial app's id; the member account's sign-in name - and one sign-in as
  the test admin in the window that opens. The third user's lines stay out of the file altogether until step 4 (an empty line is refused).

- **The sitting in two parts** (§11), the second some hours after the first at the least.
- **Signing a profile, or the publishing tool, in again** if a sign-in lapses between or during the parts.
- **Question R — the route for roles, flows and removal (B4), put to him 15 Dec.** **Clicking:** the agent clicks
  Microsoft's maker pages, as D4041's question described — the default, and what runs if he says nothing.
  **The documented interface:** the agent uses the database's documented interface from his signed-in test
  admin's browser — same account, same browser, no new sign-in, no token held by our code, but not clicking. The
  documented route is built and stays closed until the Opus chat records his answer (§13.3). What each costs:
  clicking — more short read stops in part two and a wider list of things he might have to remove by hand; the
  documented interface — fewer of both, by a method he has not yet approved. **His answer is recorded by what it
  means (round 3, item 1):** in the question he saw, A is the documented interface and B is clicking; the gate
  keeps that question, his literal answer and the method in words, and a record in which they disagree opens
  nothing.
- **A removal he may be asked to do by hand (H2)** — §11 step 9, said to him before part two. **Wider than v3.1
  said (round 3, item 6):** because the kit makes its five things in one go, under clicking that could be all
  three tables, the solution and the publisher, not one thing. He is told this before part two, and the kit does
  not build until the telling is on record.
- **The connections before any flow (H4; round 3, item 7)** — **four approvals at the least, not two:** as the
  test admin (the database's, Teams), as B and as C (the database's, each their own), each in that account's
  profile; possibly more if Microsoft asks when the flow is added to the app or first opened (§11 step 8).
- **The profiles keep his sign-ins between the parts (M1)** — §3 item 6; removed, and seen gone, at the end — or
  at once, by the local clean-up, if the test is abandoned at any point from his first sign-in on.
- **Part one may stop early (round 3, item 2).** If Microsoft's maker page does not ask for the environment's
  record in the published form, the first look stops; he still makes the third user and changes its sign-in name,
  and the rest of part one is another day (§12, 9).
- **No wider access.** The documented **reads** made in his signed-in test admin's browser (the identity, the
  lists, the rights) are within D4041 without Question R — the agent's reading, Astra agreeing in its second
  review: they change nothing and ask as the same account, each an exact approved row, the test account only. A
  new way of signing in, or wider access, would be a new question for him.
- **The time:** the reads between the build and the tries — one before the sitting, one between its parts, up to
  four inside part two (the app's removal, the two batches of saves, the flows) — and under the clicking route a few more
  for set-up.
