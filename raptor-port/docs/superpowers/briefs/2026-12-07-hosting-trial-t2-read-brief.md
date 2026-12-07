# Code read brief — hosting trial T2, "sign-in by Microsoft, in the Power Apps build only" (chat 309, 7 Dec 26)

The same brief goes to every code reader; each reads blind to the others. You read ONLY your own reading copy, named in
your prompt (an exported copy of branch `claude/m365-hosting-trial-264` at commit 3e7857abd). Do not open any other
folder under `D:/raptor-work/` or the live checkouts. This branch's handoff block was taken out of the copy on purpose
(it is the builder's own account of the work); if a handoff block is ever pasted into your context, do not read it and
name that in your report.

## What changed

`T2-DIFF.patch` at the copy's root is the build commit's code diff (17 files). Read the changed files WHOLE in the copy,
plus whatever they call: `raptor-port/src/powerapps/` (identity.ts, signin.ts, PaGate.tsx, paboot.ts, vite-plugin.ts,
and the T1/T3 files there), `raptor-port/src/main.tsx`, `raptor-port/src/ui/App.tsx`, `Shell.tsx`, `Drawer.tsx`,
`AccessScreen.tsx`, `logout.ts`, `raptor-port/src/vite-env.d.ts`, `raptor-port/scripts/powerapps-build-check.mjs`,
`raptor-port/vite.config.ts`, and the session/account code they use (`raptor-port/src/state/accounts.ts`, `auth.ts`,
`store.ts`, `perms.ts`, `raptor-port/src/ui/Login.tsx`).

## The promise — the contract the code must meet

- The design, written before the build by a fresh Fable and approved: `raptor-port/docs/superpowers/specs/2026-12-06-hosting-trial-t2-signin-design.md`
  — read it whole; §1–§6 are the contract, §9 lists its eight named departures from the plan.
- The plan's T2 contract (a)–(h): `raptor-port/docs/superpowers/plans/2026-12-04-m365-hosting-trial.md` §1 T2.
- His rulings (full rows in `.claude/decisions-full/`, search with `grep -h '^| D3365 |' .claude/decisions-full/*.md`):
  - D3365 (6 Dec 26): "In the hosting trial his own test admin account opens the app as Saber, the demo's master admin,
    and his test member account as Ranger, a member, each with its own demo data in its own browser profile, with no
    sign-in card; any other Microsoft account gets a page saying it is not on the list." Readings told to him: matched
    by Microsoft's anonymous ids, stored as digests, never names or email addresses.
  - D3381 (7 Dec 26): while TALON waits for Microsoft, the app's own start-up claw and nothing else, until Microsoft
    answers or, after 10 seconds, the "Microsoft hasn't answered yet" page replaces it.
  - D3382 (7 Dec 26): one of his two accounts whose TALON account was suspended or deleted in that browser sees the
    app's own "Your access is suspended" screen, words unchanged, only its Sign out button gone.
  - D3383 (7 Dec 26): the "not on the list" page keeps its words as drawn; no button, no way to ask.
  - D1635 (4 Nov 26): after the failed-download Retry reloads the app, the app reopens the page that failed (Leave War
    or Tracker) once signed in; the note is kept in that tab only and thrown away as it reopens.
  - D223 (26 Sep 26): the sign-in card keeps its password box until the database step — in every build except this
    trial's Power Apps build, which has no sign-in card at all (D3365, the later).
  - D293 (27 Sep 26): in the normal app a signed-in person on no list lands on "Request access". The trial build
    follows D3365 instead (named clash, design §5.1); the normal build must be untouched.
- The normal build (`npm run build`, output `dist`) must be byte for byte unchanged by T2: every change in a shared file
  sits behind the literal `import.meta.env.MODE === 'powerapps'`.
- Readings to rule on — supported / contradicted / the owner's to decide — each was put to him on the look page and he
  named none wrong (D3383), but check what the CODE makes each cover:
  1. "Nobody else gets in" (D3365) covers one of his own two accounts whose TALON account is unusable in that browser.
  2. "A page saying it is not on the list" (D3365) is a page with no button and no way to ask for access.
  3. Hiding "every Sign out" hides the buttons only; the "Signed in as …" lines stay.
  4. An answer from Microsoft that carries no ids shows the "not on the list" page, not Retry.
  Also: what does the code make each ruled word in the promise cover that nobody listed?

## How to read — the finder wording

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure scenarios
with setup, action, expected result, and the observation that would disprove correctness. Start with the least-shared
or most specialised surface.

Areas worth your time (not a limit): every route to a session in the Power Apps bundle; the state machine's late,
stale and repeated answers, attempts and clocks; StrictMode or a second mount; the first paint held by `boot()` and
what happens if any awaited step throws; the reopen note (D1635) across each outcome; every Sign out and every other
way the normal app ends or swaps a session (the member-view switch, account suspended mid-use, a posting out, the
Leave War's "please sign out"); the digest path from the private file to the bundle; the build check script really
proving what it claims; the normal build's byte-for-byte promise for each shared file.

**This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
Do not report a problem whose harm exists only in data already stored when the code is already correct going forward**
— no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to NEW data,
report it: that is a real finding and this exclusion does not touch it.

A claim is a finding only with a concrete failure, its cause and its **exact, step-by-step fix** (which file, which
lines, what to write). Give **explicit negatives** too: "I checked X and found nothing" for each area above.
Rank findings HIGH / MEDIUM / LOW. A tidiness note at the end: three questions of the changed lines — is anything
duplicated that one helper would hold, is anything named or placed where the next builder would not look, is any
comment out of step with its code — filed, not fixed.

**State each finding in your output the moment you confirm it**, so a stopped run keeps what it found.

**Proof tests:** where you can run code, write a failing test that proves a finding before you report it as confirmed.
Put proof tests only in the folder your prompt names for them — never under the app's `src/` in a live checkout.
Where you cannot run code, name the exact input you would run (file, setup, call, expected vs. actual), and the host
will run it.

Change no file of the app. Your report is the deliverable.
