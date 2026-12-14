# [DB-LIMITS-TEST] — the plan (v1, chat 398, 14 Dec 26) — for the red team before anything is built

What the test tries: `2026-12-14-db-limits-test-tries.md` (39 tries, designed blind by Astra and a fresh Fable, combined —
D3402). This plan says how it is run: where, by whom, with what, behind which safety stops, in what order, ending in
what. **Red team (D3402): Astra and a fresh Opus, each blind to the other, before anything is built.**

## 0. The rulings it serves

D3402 (the test: practice tables, one plain report, every unbuilt design checked against it, nothing to the IT side,
Opus builds, plan red-teamed), D3455 (the email check), D4027 (a third sign-in, a second ordinary person), D4033 (two
rounds, a short report after the first), D4034 (one test user's email made different from its sign-in name, by his
clicks), D1753 (short code `talon`), D1749 (the test account matched to the IT side's restrictions — no plug-ins, no
outside connectors), D3387 (connector rules: Dataverse, Teams, Office 365 Outlook, Notifications), D3364 and D3076 (his
work account and environment never touched), D3366 (the agent sends to his test account only after his one sign-in,
its script checking account and environment first), D56 (stored-data-only problems are not findings), D3373 (what the
chat makes lives in `D:/raptor-work/398-db-limits/`; deleted when done).

## 1. Where it runs — and the date that bounds it

- **His test account, environment "Raptor trial"** — the one the hosting trial uses: type **Trial** (not the Sandbox
  the hosting plan named: a Sandbox needs 1 GB of paid database room his account lacks), with Dataverse; the hosting
  trial's app ("Raptor", Version 6, 9 Dec) lives there too and is **not touched** by this test.
- **It ends about 7 Jan 27** (his look, 14 Dec 26). A standard trial can be extended once by 30 days from its last week
  (about 31 Dec → about 6 Feb 27); if it is subscription-based, its end follows the subscription instead (Microsoft
  Learn, "About trial environments"). **Round 1 is planned to finish before 31 Dec**; the extension is pressed by him in
  the last week, the agent reminding him; round 2 runs in the extension. If no extension appears, round 2 is cut to
  what fits and the cut named in the report.
- Licences there (his Billing look): Power Apps Premium 2 of 25 used, Microsoft 365 Business Basic 1 of 25 — the third
  account's licences are free seats (D4027).
- **Never his work account or work environment** (D3364). No name, id, address or tenant figure of his test account goes
  into the public project: results are written with every private value replaced by a word (the hosting trial's `mask`).

## 2. Who does what

| Who | Does |
|---|---|
| **He — one sitting, about 45 minutes, the agent naming every page and what it shows next** | (1) makes the third test user in the Microsoft 365 admin centre and gives it the Power Apps Premium and Microsoft 365 Business Basic licences; (2) gives that user an email different from its sign-in name (D4034) — a second address made primary; (3) signs in once in each of three browser profiles the agent opens (admin, member, third user) — the agent never sees or types a password; (4) approves, by his clicks, the one Teams connection the flow needs (M1). Later: about 30 minutes on his iPhone for the phone tries (G1, V1, M1), and the trial's extension in its last week. |
| **The agent (Opus, this job's chat)** | writes the practice solution, the scripts and the harness page; sends them to the test environment behind the safety stops (§4); runs every try; reads every result; writes the reports. Model choice: see §8 Q1. |
| **Readers** | this plan: Astra and a fresh Opus, blind (D3402). The safety stops' code (§4): a fresh, blind Opus — and Astra — before the first send, as any code that guards his accounts. The tries' results: the host reproduces every claimed limit before it enters the report. |

## 3. What gets built — all throwaway

1. **One practice solution, `talonlimits`** (an unmanaged solution, publisher prefix `talon`): the three tables of the
   combined list (`talon_day`, `talon_item`, `talon_event` — the columns both designers proposed, merged), a results
   table `talon_result` (one row per call: try id, account, step, start, end, milliseconds, success, the version
   returned, the error's shape), and four security roles (a copy of the IT side's described basic role; append-only on
   `talon_event`; own rows only on `talon_item`; none). Written as solution files in `D:/raptor-work/398-db-limits/`,
   imported with Microsoft's Power Platform CLI (`pac solution import`) under his test admin sign-in. Removed at the end
   by deleting the solution (or the environment lapsing). **Why a solution, not clicks:** one import, repeatable,
   deletable whole, and nothing made by hand that the report cannot describe.
2. **The harness — a small, separate code app, "Talon limits"**, built with Microsoft's code-app library, never Raptor
   itself and never the "Raptor" app's slot. One page: a list of tries, each a button that runs its steps through the
   library's generated services, and a log showing each call's whole reply, time and request count; every call also
   writes a `talon_result` row, so results outlive the browser. No network calls of its own (the player's default
   rules), no Raptor code. Its source in `D:/raptor-work/398-db-limits/harness/`, **outside the public project** (it
   carries the environment's ids in its own `power.config.json`); a copy without those files goes into the project at
   the end, beside the report, if the report needs to cite it.
3. **Seeding scripts** for the speed tries (V1): rows written through the harness as the test admin, in batches, their
   own time and request count recorded (Fable: a finding in itself).
4. **One Power Automate flow** for M1, inside the solution: "when a `talon_event` row of kind notice is added" → Teams
   "post a message in a chat" to the person named on the row. Its Teams connection approved by his clicks.

## 4. The safety stops — every send, every write

Reusing the hosting trial's checking library (`raptor-port/scripts/pa-publish-lib.mjs`, read blind four times in
December), a new script `limits-send.mjs` (in `D:/raptor-work/398-db-limits/`, not the project) does, before every
import, push or flow change, and again after it:

1. the private file read fresh (`raptor-port/.env.powerapps.local` in this copy): the test tenant, the test
   environment, the test admin's sign-in;
2. Microsoft's public sign-in discovery for the sign-in's domain names the same tenant;
3. the signed-in account asked twice, both `pa` and `pac` — his test admin, alone; the environment both tools point at
   is the private file's; the work tenant's domain refused outright;
4. only the `talonlimits` solution and the "Talon limits" app are ever named in a send — never "Raptor";
5. everything printed is masked.

Inside the harness: every write goes to a `talon_` table only (a fixed list in its code, checked at start), and the
page shows the environment's name and the signed-in account at the top of every screen — **the agent stops if either is
not the test one.** The browser profiles live in `D:/raptor-work/398-db-limits/profiles/`, outside the project, and are
deleted at the end (they hold sign-ins).

## 5. How the tries are run

- **Driving:** the agent drives the three signed-in browser profiles with Playwright (the project's walk tool) at the
  harness's play link — one script per try, starting the accounts' steps together for the races (C1, C2, K1) and
  reading each page's log and the `talon_result` rows after. Heavy runs book places as the walk rules say (the checks
  lock until [PC-PLACES] is live).
- **Every permission try runs as the member or the third user, never the admin** (both designers): the admin role passes
  every check.
- **Each claimed limit is reproduced** — run again, fresh — before it is written down (as a walk's findings are).
- **Phone tries** (G1's timings, V1 on the phone, M1's message): a short scripted list for him, each step saying what
  the screen shows next; his screenshots read by the agent.
- **What counts as a result:** a fresh read from the database after reopening, never a success message alone (Astra).

## 6. Round 1 — the 13 tries (D4033)

In this order, because each settles a route the next ones use:

| # | Try | Settles |
|---|---|---|
| 1 | G1 — the harness, base timings, the error shapes; does a save's reply carry the row's version | the measuring stick for everything after |
| 2 | C2 — two create the same thing at once; an id chosen by the app | whether "one winner" exists without server code |
| 3 | C1 — two saves of one record; is the older refused | whether "refuse a stale save" exists, or only "notice after" |
| 4 | C3 — one action writing several rows: all or nothing (deep insert; a Power Automate group; a started/finished record and repair) | how a publish, an Undo and a take-over can be saved |
| 5 | C4 — a reply that never arrives, then Retry | no OIL awarded twice, no bell line doubled |
| 6 | K1 — two take one free day at once | the "who is editing" mark: a column or a row of its own |
| 7 | P2 — can the database keep an issued version from change | how the published record is protected, and by whom |
| 8 | U2 — Undo of one action that changed several rows | how Undo is saved |
| 9 | W1 — what each account can do outside the app's screens | which permissions only the app holds |
| 10 | E1 — email or only the fixed ID; the different-email user | D3455's answer |
| 11 | T1 — the server's time with no server code; a date the same day everywhere | D2264's route |
| 12 | V1 — speed with two years of made-up rows, PC and iPhone | whether the screens' reads fit |
| 13 | M1 — one bell line → one Teams message on his iPhone | D2602's route |

Each try ends marked **works as today / works with a named workaround / not possible**, with three verdicts where an
edit can be lost — stopped before, noticed after, put right after (Astra). **Then the round-1 report to him (D4033):**
plain, one line per try, what it means for Raptor's features, each workaround named; and the list of feature designs
not yet built that a mark touches, each put to him with its mark before it is built (D3402 (7)).

**Effort:** the designers guessed about 20 hours (Astra) to 57 (Fable) for round 1, plus about 4 of set-up; most of it
the agent's, his about 1½ hours in all. Round 2 (the other 26 tries) after the report, a try round 1 made pointless
dropped and named.

## 7. What it ends in

- `raptor-port/docs/superpowers/specs/2026-12-xx-db-limits-report.md` — the one plain report (D3402), round 1's part
  first; each try's mark, figures, workaround and what it touches in the app; the questions it leaves for the IT side
  listed, **none sent** (D3402).
- The backlog item [DB-LIMITS-TEST] closed when round 2's report is in; every unbuilt design then checked against it.
- `D:/raptor-work/398-db-limits/` deleted once the report is merged (D3373) — the profiles first; the solution deleted
  from the test environment, or left to lapse with it.

## 8. Questions for him before the build (each with a recommendation)

- **Q1 — who builds.** D3402 (8 Dec) says Opus builds this test; his later D3941 (12 Dec, the two-week Model B trial)
  has Astra build the ordinary and medium-risk jobs, a fresh Opus reading. The later one wins where it covers the case
  (D90): the harness and scripts are a medium job, but they hold the safety stops for his accounts. **Recommended: Opus
  builds the safety stops (§4) and runs the tries; Astra builds the harness page and the practice solution; a fresh,
  blind Opus reads Astra's build.**
- **Q2 — the agent drives his three test accounts.** Running the tries means the agent clicks through the "Talon
  limits" app in browsers he has signed in to as his test admin, test member and third user — test accounts only,
  the safety stops above on every screen. D3366 covers only publishing. **Recommended: yes, test accounts only.**

## 9. Risks the red team should test

The pinned library may not expose what a try needs (then the try's mark is "not possible through the code-app library",
and whether the Web API would do it is noted, not built); `pac` may need its own sign-in, a second tool holding his
admin sign-in (checked as `pa` is); Playwright driving Microsoft's player may meet sign-in prompts that time out (he signs
in again, the run waits); Microsoft may refuse a Trial environment some feature a Sandbox has (named if met); a try may
leave rows that disturb the next (each try uses its own made-up names and clears its rows).
