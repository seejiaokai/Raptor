# The M365 hosting trial — the plan (chat 264, 4 Dec 26) — DRAFT, for its red team

**What it is (D1532, D3076):** Raptor as it is today — saving in the browser, no database — put inside Power Apps as a
code app on his own test account, so he can test Microsoft's sign-in, his iPhone and the Power Apps player himself.
About 1–2 days of work. Then [DB-LIMITS-TEST] (D3190) on the same environment. The database step stays at the end
(D473); nothing of Raptor's real table list is built here (D1749, D1571).

**Sources:** the move plan `2026-10-31-m365-move-plan.md` (points 6, 25, 31; §Platform flags), the research
`../specs/2026-11-19-power-apps-code-apps-research.md` (its commands, the player's default content rules, sign-in,
storage, phones), `OUTSTANDING.md` [M365-HOSTING-TRIAL], [CODE-APPS-RESEARCH], [DB-LIMITS-TEST].

## 0. His setup first (his to do, guided screen by screen)

1. A Microsoft 365 Business plan on a new work account of his own (Business Basic, monthly; two users — himself as
   admin, and one ordinary member for the non-admin test). Not his work environment (D3076's reading 1). Blocked
   4 Dec 26 on his card refusing Microsoft — his card admin to allow it.
2. Power Apps Premium for both users — the admin center's free trial first (30 days), bought only if the trial runs out
   before both tests are done (US$20 a user a month, paid yearly, before GST — Microsoft's price page, 4 Dec 26).
3. A **Sandbox** environment with Dataverse, region Asia (the target's region), in the Power Platform admin center —
   not a developer one (suspended from 15 Dec 26, deleted from 15 Jan 27 — the research).
4. On that environment: Managed Environments on; **Power Apps code apps** switched on (Settings → Product → Features);
   the content security policy left at Microsoft's default, to mirror the IT side's (research §The player's strict rules).
5. Once on his PC, in a terminal: `pa auth login` — it opens his browser and **he** signs in; the agent never sees or
   types a password. No service-principal key (chat 233 told him why).

**Not known until his account exists (said to him, never guessed):** whether a trial licence gives the tenant the 1 GB
of Dataverse room a Sandbox environment needs; if not, the fallback is a "Trial (subscription-based)" environment for
the hosting trial only, and the room question goes to [DB-LIMITS-TEST].

## 1. The build — one branch, `claude/m365-hosting-trial-262`, cut from `main`

**T1. A second build, the normal one unchanged.** `npm run build:powerapps` (Vite mode `powerapps`) adds Microsoft's
Vite add-on and client library, both pinned exact (`npm install --save-exact`; the research: an unpinned upgrade broke
apps). The plain `npm run build` — Vercel's, GitHub's, every walk's — produces the same bundle as before: proved by a
test that the default build imports nothing of `@microsoft/power-apps`, and by the full gates.
`power.config.json` (it holds his environment's id) is kept out of git (`.gitignore`, move plan point 6; D3076's
reading 4: no ids in the public project); a committed `power.config.example.json` shows its shape.

**T2. Sign-in by Microsoft in the Power Apps build only (move plan point 25, D223).** In that build the sign-in card
is not shown: the app asks the player who is signed in (`getContext().user`) and signs that person in as a Raptor
account. With no database there is no real link between a Microsoft account and a Raptor person, so the trial uses a
**short list in the build's settings** (not in the repo): his admin account → the demo admin (`ad`, Saber); his member
account → the demo member (`us`, Ranger). Anyone else, or no answer from the player within about 10 seconds (the
research: about 8 seconds on phones), gets a plain full-page message instead of the app, never a guess at a role.
The app's own Sign out is hidden in this build (signing out is Microsoft's). **High-risk step (who a person is
treated as):** a fresh Fable decides its detail and checks it (his rule of 21 Nov 26); the security read (D1411).
**Something new he sees (D1625):** the "not on the list" message — drawn first and put to him with its words, the
words drafted by Opus and adjusted by a fresh Fable (D2441).

**T3. The three things the player blocks by default (research §The player's strict rules).**
(a) Retry after a failed page download reads the build's file list with `fetch` — blocked. Fix in both builds: the
list built into the app itself, so nothing is fetched (it also removes a request on Vercel). Pinned by a test.
(b) The document viewer shows photos and PDFs from `blob:` addresses — blocked for pictures and frames. Pictures:
`data:` addresses (allowed). PDFs: no allowed way inside a frame is known — tried in the player, and what happens is
written in the report, with a platform flag (D1551) if it fails. No change to the Vercel build's viewer.
(c) Everything saved in the browser: on an iPhone the player's storage counts as "someone else's", which Safari may
clear. Not fixed in the trial — the database is its real fix — but tested and told to him plainly, since it decides
how he tests on his phone. Also tried: the exports (they download a file from inside a frame), the Tracker's file
open, keyboard shortcuts and drag inside the frame, deep links (the player serves only its own address).

**T4. Publish to his test environment.** `pa app init` (display name "Raptor"), `npm run build:powerapps`,
`pa app push`, `pa app share` with his member account. **Question for him (Q2 below):** the agent runs these on his
own test environment after he has signed in, or he runs each one himself from a ready line.

## 2. How it is checked (the bug-check order; tier FULL — sign-in and saved data)

- The roll-call: every place the sign-in, the sign-out and the three blocked things show, each *has it / must not /
  MISSING*.
- The normal gates on the branch: the default build unchanged; the new tests (T1's, T2's mapping and its fallback,
  T3 (a)'s).
- The walk, inside the player, on his PC in the built-in browser — he signs in there himself once — desktop size, and
  at phone size; every page opened, an edit made and the page reloaded, a Retry forced, a document shown, an export
  run. Scenarios: Astra and a fresh Fable, each blind (D2443). His own iPhone look last — the trial's point.
- Readers: the plan — Astra and a fresh Opus, blind (this draft's red team); the code — Astra and a fresh, blind Opus;
  the security read on T2; Fable on T2's detail.

## 3. What it ends in

One plain report for him: each part of the app inside Power Apps — works as today / works with a named change /
does not work — with pictures; every "does not work" added to the move plan's §Platform flags (D1551). The branch
merges on his "merge live" only (it touches the app's code), safe for Vercel because the normal build is unchanged.

## 4. Questions for him (each with a recommendation)

- **Q1 — who each test Microsoft account is in the app.** Recommend: his own admin account opens as the demo admin
  (Saber), his member account as the demo member (Ranger), so he can test both views; nobody else gets in.
- **Q2 — who runs the publish commands on his test environment.** Recommend: the agent, once he has signed in on his
  PC — each push only replaces the trial app on his own test account; he runs nothing by hand.
