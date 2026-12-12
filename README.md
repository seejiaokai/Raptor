# RAPTOR

A flying-programme scheduler for a fighter squadron: a week of flying waves,
duty crews, simulator slots, ground events and personal inputs, with a
validation engine that flags crew-rest breaches, double bookings, missing
briefs and qualification problems, plus an amendment (AL) workflow for
publishing changes after a day has been signed off.

**Live:** the GitHub Pages site is GONE. The repo went private on 23 Sep 26 and Pages
cannot serve from a private repo on the free plan, so that URL is dead and the publish
job in the deploy workflow is switched off (the gates still run). The app is viewed on
**Vercel**, behind Vercel's own sign-in. To run it yourself, see *Running it* below.

A member is not view-only: they add, edit and delete their own personal
inputs and tick the qualifications they hold. Building the programme —
accepting an input into it, the Edit Schedule page, editing quals and
the rules — stays admin.

Demo data only. There is no server — the schedule lives in each browser's
own localStorage, and the login is a prototype gate, not security. The
accounts are hard-coded and the login is not a security boundary, so nothing here is protected
by signing in; the credentials are deliberately not printed — not on the
sign-in card (owner, 24 Aug 26) and, since 23 Sep 26, not here either. They
had also gone stale, which is how this was noticed: this file still named a
pair that stopped working a month ago.

## Running it

```
cd raptor-port
npm install
npm run dev
```

## Checks

All four must pass before anything merges. The deploy workflow runs them on
every pull request into `main` and again on the push that merges it, and
refuses to publish on a red result.

```
npm test                # unit + component suite
npm run build           # typecheck + production build
node reference/tfin.js  # the original app's 728 assertions
npm run test:e2e        # geometry in a real browser — builds and serves itself
```

The fourth is separate because jsdom has no layout engine: a puck that had
silently grown to 90px passes `npm test` all day. Two more — `npm run
probes:adapted` and `npm run perf` — need a `vite preview`; since 12 Dec 26
they also run on GitHub's machines on every pull request that changes code,
through `raptor-port/scripts/ci/probes-gate.mjs`, which serves the build itself.

## Layout

- `raptor-port/` — the React + TypeScript + Vite application.
- `raptor-port/reference/` — the original single-file app and its test
  suite, kept **read-only** as the behavioural spec for existing features.
- `raptor-port/CLAUDE.md` — working rules and an index to the detail docs.
- `raptor-port/docs/` — engine rules, UI contracts, and the probe sweep.
- `HANDOFF.md` — the one handoff: where things stand and what is next. Open work is `OUTSTANDING.md`; every file is
  in `raptor-port/docs/file-map.md`; the deploy traps are in `raptor-port/docs/gates-and-deploy.md` (24 Sep 26).
