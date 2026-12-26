# Scenario design — the bell section's BL3 and BL4 (chat A283, 5 Dec 26)

**For:** Astra and a fresh, blind Fable designer, each blind to the other (D2443). You design the walk's scenarios; you
do not read or review code for faults, and you do not build. Neither of you sees the other's list, and no other
reader's report exists yet. A handoff block pasted into your context after a compaction is not read; if that happens,
name it in your report.

## What is being built (branch `claude/msq-s3-bell-next`, on top of the multi-squadron batch)

The plan: `raptor-port/docs/superpowers/plans/2026-11-25-msq-pick-guard-build1.md` §19.6, §19.7, §19.8 and §21.3
(BL3, BL4). The step-0 read `raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md` F9–F12 WINS
where it differs from the plan, and his later rulings win over both. The job item: `OUTSTANDING.md` [MSQ-S3-BELL]
(search `### [MSQ-S3-BELL]`). The area rules: `.claude/rules/decisions/people-accounts.md` (a page) and its full rows
`.claude/decisions-full/people-accounts.md`; open a ruling's full row by `grep -h '^| D3329 |' .claude/decisions-full/*.md`.
Look-only rows for this screen: `grep -h 'Look only: \[MSQ-S3-BELL\]' .claude/decisions-full/*.md` (D3327) — a
look-only choice is a scenario too.

**BL3 — the badge, the sign-off boxes, the Signed line.**
1. The name badge (top bar) and the ☰ menu's "Signed in as" line, on a squadron the person can only VIEW: "Hunter ·
   View only" (a member: "Ranger · View only"), plain words, not a button; the ☰ menu has no "Switch to the member
   view" line there. Where he holds Plan, "Admin", as on his own squadron. (D2628 C7 as narrowed by D2655 D10.)
2. The sign-off boxes (CUR CK, SKED CK, PLANNED BY, APPROVED BY on Edit Schedule): a name from another squadron reads
   "Hunter · 142" — plain letters and the app's dot, in the list's option and in the closed box — the browser's own
   list kept, no app-drawn drop-down, no colour (D2655 D12, D2646, D2638). Who is offered does not change.
3. The published day's Signed line: a day signed by a man of another squadron reads "Saber · 142"; the number is his
   squadron ON THE DAY HE SIGNED, kept with the published day, so a later move never changes an old day; an amendment
   the same (D3337, which answers D2731 Q7; the drawing `raptor-port/docs/mock/2026-12-05-s3-signed-line/card-T.md`).
   A man of the day's own squadron stays plain. The Signed line shows on View-only Sched, the board and the edit week.

**BL4 — bug reports saved, for master admins only (D3329, D3338; D2623, D2628 C5 as narrowed; D2731 Q5, Q6).**
- Today a report lives only in the open page and is lost at Logout. After: a saved record, one collection for the
  whole app, kept past Logout, its squadron the one in view when it was sent.
- Only a master admin sees Help's bug-report list, every squadron's, newest first, each report's title line wearing its
  squadron's grey number (D3329, D2731 Q6). A squadron's own admin no longer sees the list or is rung.
- A new report rings every master admin's bell — always, even for a squadron he has switched off under Show (D3329).
- Each master admin's own look at Help puts out only his own bell (D2731 Q5).
- Filing or seeing a report is never an Undo step (plan §19.6 point 3).
- The gate (plan §19.6, the security reader's three gaps): a report is filed only as oneself; stamped only with one's
  home or a squadron one may view or plan that day (any for a master admin); a category the form does not offer or a
  text over its limit is refused; nobody edits or deletes one; a "seen" is written only by its own master admin.
- The host's reading (a question, not a requirement): whatever the filer sees of his own sent reports today, he keeps.

## What to produce

Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
least-shared or most specialised surface.

This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
**Do not report a problem whose harm exists only in data already stored when the code is already correct going
forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
NEW data, report it. A scheduler is always an admin (D785): no scenario sets up a scheduler who is not one. No
screen-reader scenario (D3071, D3162).

Each scenario: an id (S1, S2 …), who (callsign and role in brackets: Saber (142's master admin), Hunter (142's admin,
Plan of 149, View of 150), Kestrel (149's admin), Osprey (149's member), Ranger (142's member) — check the demo's
people in `raptor-port/src` seeds if you need others), on a phone or a desktop, the steps by the app's own controls,
the EXPECTED line with its source (a ruling number, a plan line, or "RECORD exactly what it says" where no ruling
settles it), and the observation that would disprove it. Rank them, most likely to find a fault first. Cover:
Logout and sign-in again; reloads; Undo straight after; two master admins; a squadron switched off under Show; the
phone; a person moved between squadrons after signing; an amendment of a signed day; the list's option against the
closed box; a member's view of Help. Give explicit negatives ("I considered X; nothing to walk because …").

Write your whole report to the file your prompt names. Keep it to the scenarios: about 25–40, ranked.
