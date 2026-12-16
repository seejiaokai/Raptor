# [DB-LIMITS-TEST] plan v1 — the red team's brief (chat 398, 14 Dec 26)

The same brief to Astra and to a fresh Opus, each blind to the other (D3402: "its plan red-teamed by Astra and a fresh
Opus"). Read-only: change no file. Do not open anything under `D:/raptor-work/398-db-limits/` — another reader's work
is there.

## Read

- The plan: `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-plan.md` (whole).
- What it runs: `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-tries.md` (whole) — the designers' own
  lists beside it in `../briefs/2026-12-14-db-limits-test-list-*.md` if you need a try's detail.
- The rulings: `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database; the full rows by
  `grep -h '^| D<n> |' .claude/decisions-full/*.md` for D3402, D3455, D4027, D4033, D4034, D3366, D3364, D1749, D3387,
  D3941.
- The platform: `raptor-port/docs/superpowers/specs/2026-11-19-power-apps-code-apps-research.md`;
  `raptor-port/docs/superpowers/specs/2026-12-06-work-environment-look.md`; the hosting trial's plan
  `raptor-port/docs/superpowers/plans/2026-12-04-m365-hosting-trial.md`; the checking library the plan reuses,
  `raptor-port/scripts/pa-publish-lib.mjs` and `raptor-port/scripts/pa-publish.mjs`; the hosting trial's backlog item in
  `OUTSTANDING.md` ([M365-HOSTING-TRIAL], its 14 Dec 26 line: the environment is a Trial ending about 7 Jan 27).

## Find

1. **Anything that could touch his work account or work environment**, or put a private value (a tenant, an
   environment, an account's id, name or address) into the public project — the worst outcomes.
2. **A try in round 1 that this plan cannot actually run, or whose result would not mean what the plan says** — a wrong
   assumption about the code-app library, the player, Playwright in the player, `pac`, Power Automate, Teams, a Trial
   environment, or the licences.
3. **A gap that would let a pass prove nothing** — the admin role standing in for an ordinary user, one browser for
   two "people", a success message taken for a save, the test account not matching the IT side's restrictions (D1749).
4. **The order, the date and the effort:** can round 1 finish before the trial's last week; what breaks if it does not.
5. **Anything against the rulings named above**, including whom the plan has build what (its §8 Q1).

A claim is a finding only with a concrete failure, its cause and its exact fix (D489). Problems only in data already
stored are not findings (D56). Rank most serious first; say plainly where you are unsure and what would settle it.

**Your final message is your report** — the host saves it.
