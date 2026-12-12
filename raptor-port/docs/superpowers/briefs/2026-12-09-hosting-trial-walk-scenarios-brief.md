# The hosting trial's walk — scenario design brief (chat 327, 9 Dec 26)

You are one of two scenario designers for a walk of the running app (the bug-check order §4, rank 1; his D2443). The
other designer is a different model; neither of you sees the other's list until both exist. You read an EXPORTED COPY
of the branch `claude/m365-hosting-trial-264` at commit b347c9171 — this folder. Its `HANDOFF.md` block for this branch
and the other readers' reports have been taken out on purpose; a line saying so stands in their place. If a handoff
block is pasted into your context after a compaction, do not read it, and say so in your report. You change no file.

## What is under test
Raptor (a flying-schedule app for a fighter squadron, React, saving in the browser — no server) built as a **Power Apps
code app** and published to the owner's own Microsoft 365 TEST tenant — not his work one (D3076, D3364). It runs inside
Microsoft's Power Apps player (an iframe at apps.powerapps.com), signs people in through Microsoft (no password card),
and still saves in the browser as today. The normal build (Vercel, GitHub Pages) must stay byte-for-byte unchanged.

The plan, which is the promise: `raptor-port/docs/superpowers/plans/2026-12-04-m365-hosting-trial.md` — read it whole,
§1 T0–T4 and §2 above all. How his account was actually set up on 9 Dec 26, and the first publish:
`raptor-port/docs/superpowers/specs/2026-12-09-hosting-trial-baseline.md`. The backlog item: `OUTSTANDING.md`
[M365-HOSTING-TRIAL] (grep it). The research: `raptor-port/docs/superpowers/specs/2026-11-19-power-apps-code-apps-research.md`.

The code: `git diff` is not available against main in this copy; the branch's own work is in `raptor-port/src/powerapps/`
(sign-in: `signin.ts`, `PaGate.tsx`, `identity*.ts`, `sdk.ts`, `paboot.ts`, `refusals.ts`, `vite-plugin.ts`) and in
`src/main.tsx`, `src/ui/App.tsx`, `AccessScreen.tsx`, `Drawer.tsx`, `Shell.tsx`, `logout.ts`, `pageload.tsx` (Retry),
`DocViewer.tsx`, `src/tracker/app/fileStore.js` (Export/Import fallback), `src/state/accounts.ts`, `vite.config.ts`,
`index.html`, and the publishing script `raptor-port/scripts/pa-publish.mjs` + `pa-publish-lib.mjs`. Each changed place
carries comments naming its plan point.

The rulings it rests on — open each FULL row before relying on it: `grep -h '^| D3365 |' .claude/decisions-full/*.md`
(likewise D3076, D3364, D3366, D3383, D3384, D3385, D3386, D3387, D3402, D1532, D1551, D1635, D223, D464, D1411, D2443),
and the look-only rows: `grep -h 'Look only: \[M365-HOSTING-TRIAL\]' .claude/decisions-full/*.md`. The people and
sign-in area: `.claude/rules/decisions/people-accounts.md`. How a walk script is written: `raptor-port/docs/walk-scripts.md`.
The general rules: `.claude/rules/decisions/how-we-work.md`.

## The facts of the set-up (9 Dec 26) — the walk works inside these
- Two test accounts: his admin (opens as **Saber**, the demo's master admin) and a member (opens as **Ranger**), D3365.
  Both opened the app on 9 Dec: Saber in an Edge private window, Ranger in a Chrome private window; week drawn, no
  password card, Ranger without Edit Schedule or Admin. Nothing else was tried.
- The environment is an ordinary **Trial** environment (29 days), Managed, code apps on, a data policy allowing only
  Microsoft Dataverse, Teams, Office 365 Outlook and Notifications (D3387) — the app uses no connector.
- The walk runs on **his Windows PC** (display at 125%), driven by the agent in the Claude desktop app's built-in
  browser (Chromium); **he signs in himself** — the agent never types a password; one browser profile per account. It
  is NOT known yet whether the browser tools reach inside the player's frame — if not, the walk runs by pictures and
  screen positions. A new version can be pushed during the walk by the publishing script (that is how a real Retry is
  forced). **His iPhone look comes last**, by him: the Power Apps app and Safari, reported apart.
- No Power Automate flows, no database tables, no connectors in this trial.

## Your job
> Do not merely review the changed code. Starting from the user promise and the applicable
> rulings, enumerate every qualifying object, renderer, visible door, writer, reader, downstream
> consumer, role, overlay and meaningful order of actions. **Assume every existing line may be
> correct and the defect may be a MISSING call site.** For each item, state where the visible sign
> and the working gesture should exist in the production app. Then rank concrete failure scenarios
> with setup, action, expected result, and the observation that would disprove correctness. Start
> with the least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before
> the database step. **Do not report a problem whose harm exists only in data already stored when
> the code is already correct going forward** — no migration, no back-compat, no "an existing
> record would read wrongly". If the app would do it again to NEW data, report it: that is a real
> finding and this exclusion does not touch it.

Think about what only the real player, the real Microsoft sign-in, a real second account, a real reload, a real new
version and a real iPhone can show — the unit tests already cover the code paths one at a time. Cover at least: whether
saving works at all inside the frame (a "Not kept" anywhere), an edit, a photo and a PDF each surviving a reload and a
full close and reopen; every way the app reloads itself, and the sign-in answering after each; a slow or absent answer
from Microsoft; the two accounts' worlds staying apart; every Sign out the app draws being hidden in this build and what
a person does instead; the Retry after a failed page download (a new version pushed while the app is open, then the
Leave War or the Tracker opened for the first time); the Tracker's Export and Import; the document viewer; printing;
downloads (a CSV opened and read); deep links; the "Leave site?" question; drag; the phone's keyboard, zoom, rotation;
the session left open overnight then used; the refusal count the build keeps; and what Microsoft's own header and
player add around the app. Also anything the plan promises that no scenario of yours would reach.

## What to hand back
1. **The roll-call:** every place the app draws a sign-in, an access screen, a Sign out, a Retry, a reload, a saving
   state, the document viewer, the Tracker's Export/Import — one line each, where it is, and whether in this build it
   must show, must not show, or is to be RECORDED.
2. **Scenarios, ranked most-likely-to-fail first, at most 40.** Each: an id; the account (Saber / Ranger / both / a
   third Microsoft account if you think one is needed — say why); the device (his PC / his iPhone, which app); setup;
   the action as the person does it, step by step; EXPECTED and its SOURCE — a ruling (its D-number), a plan line, "as
   on Vercel today", or two surfaces that must agree. Where there is no source, or the source is an open reading, write
   "RECORD exactly what it shows" instead of an expectation. Then the observation that would disprove correctness, and
   whether a picture can settle it or it needs a measurement (a reload count, a stored key, a console line).
3. **Platform questions** the walk should answer as facts for the move (his D1551): one line each, with the scenario
   that answers it.
4. **Explicit negatives:** what you looked at and found nothing to test beyond the unit tests, one line each.
5. **Any defect you can already see in the code**, with exact, step-by-step fix instructions — not a direction.

Write plainly. No more than about 4,000 words in all.
