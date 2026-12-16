# Comprehensive Review (scheduled or fallback)

Cross-checks all OPEN observations against all skills, propagates
cross-cutting principles, and applies improvements that don't need user
input. Two modes:

- **Scheduled autonomous review (preferred):** a recurring task (e.g.
  Mon/Wed/Fri mornings) via the platform's scheduler. Runs without the user
  present and applies non-escalated observations autonomously.
- **In-session 7-day fallback:** pending at session start when BOTH are
  true: no scheduled review is registered (or none succeeded in 7+ days),
  AND `skill-observations/last-review-date.txt` contains `never` or a date
  more than 7 days old (a missing file is recreated with `never` — see
  Session Start steps 1 and 3; the file's value is authoritative, a date
  means a review actually ran). In an interactive session a pending
  fallback surfaces as a one-line offer and runs only if the user opts in
  (SKILL.md, Session Start step 3) — it never gates the user's task.

**Reachability — where does scheduled work actually run?** Scheduled mode
requires the scheduling agent's execution environment to read and write
the workspace folder. Persistence and execution context are independent
axes: knowing where the state lives is not enough — check whether the
scheduler runs somewhere that can reach it. Three regimes:

1. **Shared filesystem** (e.g. Cowork's mounted folder): scheduled mode
   works as described.
2. **Local-only filesystem with a cloud scheduler** (e.g. remote routines
   that run on hosted infrastructure): scheduled mode is physically broken
   — the remote agent cannot read `skill-observations/` or stage updates
   to `skill-updates/`. Do not register a routine. Recommend a recurring
   calendar reminder plus a manual "run the skill review" trigger in a
   local session, or syncing the observation log to storage the scheduler
   can reach (e.g. a git repository it can clone).
3. **Local-only filesystem with a local scheduler** (cron, Task Scheduler,
   a terminal-resident loop): works, but the user must keep the local
   agent runnable.

## Approval policy

**Interactive (user present):** always present observations grouped by
skill (number, title, one-sentence summary), flag judgment calls as "needs
your input", and wait for blanket or selective approval before applying.

**Scheduled autonomous (user absent):** apply non-escalated observations by
default — safety comes from the staging-plus-review pattern (nothing is
live until the user installs it). **Escalate without applying** when: (1)
the observation proposes a NEW skill (naming/scope/type/licence need the
user); (2) it removes or substantially restructures existing content; (3)
it self-flags uncertainty ("not sure if…", "worth discussing…"); (4) two
observations conflict. A scheduled run should still apply every
non-escalated item — a review that applies nothing is just a report
generator.

## Steps

**Step 0 — recommend scheduled setup (fallback mode only).** Ordering
guard: run Step 1's no-observations short-circuit FIRST — if there are no
OPEN observations and no outstanding principles, skip Step 0 entirely and
just update the timestamp. A brand-new install must never get a setup
prompt before it has done any work. Otherwise: check
`skill-observations/scheduled-review-decline.txt`: if under 30 days old and
the fallback isn't firing repeatedly, skip. Check for a registered
scheduled task (scheduler presence or
`skill-observations/scheduler-registered.txt`); if found, skip. Before
offering, check reachability (see the regimes above): if the platform's
scheduler runs where it cannot reach the workspace folder (regime 2), do
NOT offer registration — recommend the calendar-reminder-plus-manual-
trigger pattern instead, and skip the rest of this step. Otherwise
offer to set one up. Yes → register via the platform scheduler (Cowork:
`create-shortcut` / `set_scheduled_task`; terminal: cron), name it
`weekly-skill-review`, use the draft prompt at
`skill-observations/scheduled-task-draft.md` if present, then verify the
registration actually succeeded (the scheduler lists the task, or the
platform confirmed creation) BEFORE writing today's date to
`scheduler-registered.txt`. If registration fails or can't be verified, do
NOT write the marker — the marker would permanently suppress the fallback
while no review ever runs. Tell the user registration failed and leave the
fallback active. No → write today's date to
`scheduled-review-decline.txt` (suppresses for 30 days; repeated fallback
firings within the window re-surface the offer). No scheduler available in
this environment → skip silently.

**Step 1 — load.** Archive entries resolved in *previous* sessions (see
Archival on Write in SKILL.md). Read the observation log.

Build the work queue from the structural identifiers, not from a status
filter. The OPEN set is defined as: **status is literally OPEN, OR the
observation has no Status line at all.** Concretely:

1. Enumerate all `### Observation N:` headers first — this is the
   authoritative list of entries in the log.
   Include a number missing its colon or title. Report malformed headings
   and stop on ambiguous or repeated identifiers.
2. For each header, classify the entry's status by looking for a
   `**Status:**` line within its body. Treat a missing, blank, or any
   non-ACTIONED / non-DECLINED status as OPEN.
3. Never derive the work queue from a `grep '**Status:** OPEN'` alone.
   Derive it from the header list minus the resolved (ACTIONED /
   DECLINED) entries. A grep on an optional field silently drops every
   entry missing that field — the review then confidently reports a
   clean log while a backlog of untriaged observations is skipped.

**Reconciliation guard:** before proceeding, assert that
`count(### Observation headers) == count(status-classified entries)`.
If the counts differ, the delta is statusless entries — surface and
triage them (as OPEN) rather than proceeding as if the log were clean.
**The same guard holds for the output:** in a large review, one table — a
row per OPEN observation, a code per row (carried by a draft / already
written / filed / recommend closing / stays open) — whose set of numbers is
checked by machine to equal the set of OPEN headers, with no duplicate,
before the independent read and again before the install. The install reads
the table, so the statuses written into the log cannot drift from what was
approved.

Also read all active cross-cutting principles. If there are no OPEN
observations and no outstanding principles: report "no open observations
or outstanding principles", update the timestamp, and stop.

**Step 2 — inventory skills.** List all skills (system prompt
`<available_skills>` or the skills directory). Only user-owned custom
skills can be updated. Known read-only system skills: docx, pdf, xlsx,
pptx, skill-creator, schedule (grow this list when an update fails for
permissions). Observations targeting a system skill are NOT skipped — route
them to a complementary user-owned `{system-skill}-extras` skill containing
only the delta, creating it if needed and noting the pairing in
configuration.

**Step 3 — cross-check observations.** Evaluate every OPEN observation
against every skill — not just the skill named in its header; Principles
often generalise. Also search the project's own docs and rule files for each
lesson: sessions often fix a lesson where it hurt and leave its entry OPEN,
and a lesson already written there is closed as "already reflected", not
copied into a skill. Where skills are vendored or read-only, settle once —
and record where the next review will read it — where lessons land (fork with
a register of local changes, a companion skill, or project docs). Build skill
→ [relevant observations]. Interactive: present all of it and await approval.
Autonomous: apply the approval policy above and continue.

For parallel sorting, group by destination, one writer per file. Return
cross-file wording to the coordinator, who numbers shared additions once
and checks references. Put late notes in the coordinator's group and
reconcile again. Verify how each lesson is reached at the point of use.

**Step 4 — cross-check principles.** Flag every skill that doesn't yet
comply with each active cross-cutting principle.

**Step 5 — apply.** For each skill with approved/non-escalated items,
produce an updated SKILL.md: integrate insights into the sections where
they belong (never append an observations list at the bottom); preserve
structure, voice, and attribution; place new rules where they logically
live. Follow the editing rules in `references/skill-authoring.md` (live
file as base, staging, diff-before-overwrite).

**Step 6 — mark ACTIONED.** Update each applied observation's status:
`ACTIONED (YYYY-MM-DD) — Applied to [skill-name] (weekly review)`. The
date immediately after the status word is load-bearing: archival is gated
on it (entries archive only when it's before today), so a dateless mark
breaks the cross-session grace period. Do NOT archive same-session — the
next log write on a later day archives them.

**Step 7 — timestamp.** Write today's date to
`skill-observations/last-review-date.txt`.

**Step 8 — deliver and summarise.** Stage updated skills (see Delivery
below), then present:

```
## Weekly Skill Review Complete — [date]

Updated skills ([N] observations, [N] principles applied):

**[skill-name]** — [1-sentence change summary]; observations #[N], #[N]

### Observations Actioned
[numbers and titles]

### Skipped (needs manual review)
[items with reasons]
```

Wait for the user to acknowledge before other work.

**Where an independent reader reads the drafts before approval**, its brief
names the writer's own doubts as targets (the places most likely wrong),
asks for the exact replacement text of every finding, and lets the reader
write one file — its report. It asks the reader to RUN the drafts, not only
read them: apply a drafted rule to named real cases and show the result;
construct a case that passes every rule and is still wrong; tabulate what a
rule yields against what was actually done. A reader told where the author
is unsure, and asked for outputs, finds more than one asked whether the work
is good.

## Constraints

- Don't modify observation entries beyond their status field.
- Don't create new skills in a review — note candidates for the user to
  action via the skill-creator.
- Unsure how to integrate an observation → skip it and say so in the
  summary.
- Treat internal observations with the same rigour as open-source.

## Delivering updated skills

In a versioned project, stage approved files individually from the install
list, including records and cleanup. Inspect the staged list for unrelated
files before committing.

Save each updated skill to
`[workspace folder]/skill-updates/[date]/[skill-name]/` — the FULL skill
directory (SKILL.md plus references/, scripts/, assets/ where present),
never SKILL.md alone — and present it for review and installation. In
Cowork: via `present_files` and its upload button. In environments without
a presentation tool (e.g. Claude Code CLI): report the staged path and a
change summary in chat and let the user review and install from there.
Never write to the live skill directly, even where the skills directory is
writable — staging-only is a deliberate safety property of the review loop
(nothing goes live without the user's sign-off), not a filesystem
constraint. For any skill with
supporting files, zip the staged directory into a `.skill` bundle and
present the bundle; a bare SKILL.md install silently truncates a
multi-file skill. Pre-delivery gate (two items, run as the last step
before presenting): (1) grep the staged SKILL.md body for `references/`,
`scripts/`, `assets/` paths and fail the delivery if any referenced file
is missing from the staged set; (2) for multi-file skills, fail the
delivery if the artefact being presented is bare file links rather than
the `.skill` bundle. Sweep build artefacts (`__pycache__/`, `*.pyc`,
`.DS_Store`, `.~lock.*`) before zipping and read the archive listing back
after. When seeding staged
copies from the read-only mount, `chmod -R u+w` the staged path first —
the mount's read-only mode travels with the copy, for directories as
well as files. Do not edit skill files in place — nothing goes live
until the user installs it. **To rehearse a project check with the drafts in
place** (before the read, and again after the reader's fixes): commit the
drafts first, copy them over the live files, run the check, then restore ONLY
the live paths, by name, and delete only the files the drafts add — never a
whole-tree restore, which also returns the drafts to their last commit and
throws away every edit since. One list of live paths serves the rehearsal
and the install. **A draft is a diff against a moment:** record the base
(each live file's fingerprint, or the commit) when the drafts are made, and
have the install refuse a live file that changed since — rebase that draft
first. A file a project script keeps rewriting (a backlog, an index the
script regenerates) is never staged as a whole copy, which goes stale at
every write: stage only the addition — its text and where it goes — and
apply it at install. **Keep-two rule:** for any skill, keep only
the two most recent date directories under `skill-updates/`; delete
older ones.
