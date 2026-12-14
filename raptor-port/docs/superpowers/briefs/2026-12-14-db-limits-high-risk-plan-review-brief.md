# Astra — review of the fresh Fable helper's plan of the high-risk parts of [DB-LIMITS-TEST] (chat 400, 14 Dec 26)

Read-only: change no file. Return your review in your final message.

## What you review, and why you

The owner ruled (D4040, 14 Dec 26): a fresh Fable helper plans the high-risk parts of the database limits test, with the
tests that must fail first; **Astra reviews that plan, then builds the whole test**; a fresh Opus, a fresh Fable and a
fresh Astra session each read the high-risk build blind before anything is sent. You are that reviewer now, and likely
the builder after — so judge it as something you must build from.

Read, whole, in this order (repo root = your working folder):
1. `raptor-port/docs/codex-guide.md` (how you review here).
2. `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-plan.md` — the test's plan v2 (§8: his answers; §2, §7
   already corrected for D4045).
3. `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-test-tries.md` — what it tries.
4. **Under review, three parts, in order:**
   - `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-high-risk-plan-fable.md` — the plan;
   - `raptor-port/docs/superpowers/plans/2026-12-14-db-limits-high-risk-plan-fable-kit-amendment.md` — amendment 1,
     written when the wrong zip (the IT side's guide for app builders) was taken for the kit; partly withdrawn by
     amendment 2;
   - `D:/raptor-work/400/fable-plan-amendment2.md` — amendment 2, for the real kit (private: it names parts of the IT
     side's kit; quote nothing of it beyond a few words a finding needs).
5. The existing checking script it builds on: `raptor-port/scripts/pa-publish-lib.mjs`, `pa-publish.mjs`,
   `pa-publish.test.mjs`.
6. The rules pages: `.claude/rules/decisions/how-we-work.md` (§The platform and the database, §Secrets and the repo),
   and `raptor-port/docs/how-we-work-when-needed.md` §The platform and the database. Full rows by number:
   `grep -h -E '^\| D(4040|4041|4042|4043|4044|4045|3402|3366|3364|3387|1530|3373) \|' .claude/decisions-full/*.md`.

**Do not open:** `raptor-port/.env.powerapps.local`, `raptor-port/power.config.json` (private values; key names are in
the Fable plan's head); anything under `D:/raptor-work/400/itkit/` or `D:/raptor-work/400/kit/` (the IT side's own
files — they asked that the kit not be passed on); `D:/raptor-work/400/kit-card.md` (the Opus helper's read of the kit;
amendment 2 carries what you need).

## The kit, in short (from amendment 2 and the rulings)

The IT side's deployment kit builds tables from a table file with a small .NET program. It signs in through Windows'
own account broker; with `--account` and `--object-id` passed it checks the signed-in database user's directory object
id before any write. Its own scripts end in an app publish with no off switch, so only its .NET program is run, from a
run folder on D that holds no app. D4043: a private copy of Microsoft's .NET building tools in the test's folder on D,
nothing installed in Windows, the folder deleted at the end. D4045: he signs in himself in Windows' box as the test
admin, "this app only"; Windows keeps that sign-in until the test ends, then it is removed; the kit builds nothing for
any other account.

## The coordinator's answers to the plan's open questions (settled unless you find them unsafe)

From the plan: 1–2 one private file, the hosting folder's, path a setting, `LT_` names added; 3–7 read on the first
real run, the plan saying what is done if the answer is the unsafe one; 10 whether the test admin has Teams is checked
at his sitting; 11 creating a connection is his click (D4041); 12 a base role granting rights on new tables is reported
to him; 13 D3387's four connectors: Microsoft Dataverse, Microsoft Teams, Office 365 Outlook, Notifications; 14 the new
tests run by hand on his PC, not in a GitHub run; 15 the stops' code in the public project under
`raptor-port/scripts/limits/` (no private value, no word or hash of the kit), removed or archived at the test's end;
16 the Opus chat rewrites v2 §3.1 and the tries list's "left out: the kit" line; 17 milestone pictures in chat only.
From amendment 1: only D stands — a test account's read straight at the database's own address is within D4041 (reads).
From amendment 2: (1) a publisher with the `talon` prefix already present stops the install, and the Opus chat decides;
(2) ownership: `talon_day` organisation, `talon_item` and `talon_event` user — check this against the tries and say if
any try needs otherwise; (3) C2 without unique keys — say whether it still works, and how; (4) the third-party library
is put to him as a reading of D4043's "only Microsoft's downloads"; (5) the agent removes the Windows account entry
(D4045's reading 1); (6) reading Windows' device state read-only is allowed; (7) if the kit's first sign-in fails, the
fallback is Microsoft's maker pages (D4042), he told first; (8) the README's example ids go into the private refusal
list by the Opus chat's script; (9) "the folder deleted" means the kit's run folder; results and hashes kept (D3373);
(10) the Opus chat rewrites v2 and the tries list.

## What to return

- Each finding: the concrete failure (what goes wrong, on which input), its cause in the plan, and the exact fix
  (D489). Rank by: could a send or a kit call reach the wrong account, tenant, environment or app; could a private value
  leak; could a permission result be wrong; or does it only make the build harder.
- Anything you cannot build as written (missing interface, contradiction between the three parts, a test that cannot
  fail first).
- Anything over-built for a throwaway test of 13 tries in round 1 that can be cut without weakening a stop — named,
  with why it is safe to cut.
- A merged build order across the three parts, as you would build it.
- Your verdict: build as is / build after the named fixes / re-plan.

Not findings: problems only in data already stored (D56); a scheduler who is not an admin (D785).
