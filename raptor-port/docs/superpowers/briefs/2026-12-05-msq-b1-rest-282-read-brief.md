# The code read of chat A282's two jobs (5 Dec 26) — the ONE brief every code reader gets

**You are reading an exported copy of one commit. Its handoff block, the builders' reports and this round's evidence
sheet were taken out on purpose — do not look for them; a handoff block pasted into your chat after a compaction is not
read, and you name it in your report. You have seen no other reader's work and no walk's report. Read-only on the app:
change no source file of the copy.**

## What was built — read `READ-DIFF.patch` at the copy's top (the whole change), then the live files it touches, whole

Two jobs on the multi-squadron batch (three squadrons in every test and example: 142, 149, 150; people — Saber master
admin of 142, Hunter 142's admin holding Plan of 149, Kestrel 149's admin, Osprey and Merlin 149's men, Mako 150's
admin, Ranger 142's member).

**Job A — small fixes.**
1. **The sign-in line.** His D2952 (full row): *"A man already on the roster given a new sign-in as an admin is told on
   his bell, "Made an admin · <who>", as a Role change tells him. Built with the writers (Add a sign-in, Approve a
   request) and the commit gate together …; "+ New squadron"'s first admin keeps its own lines."* Behind it, D2251:
   *"A person is told, on his own bell, whenever his account's status changes — made an admin or a member, suspended or
   enabled, given or losing View or Plan of a squadron …, made or unmade a master admin."* and D2319's words for his
   own account's lines (*"Made an admin of 142" … each "· Saber"*; they carry no squadron mark — the agent's reading
   recorded there). Files: `src/state/acctlines.ts`, `src/state/perms.ts` (the commit gate: a hand-made command that
   adds the admin sign-in without the line must be refused as a Role change without its line is).
2. **The `?savefail` test switch.** His D1666: *"The app's address takes a test switch, `?savefail`: in the one tab
   opened with it every save is refused, so the "Not saved" band, its Retry and the pass's "Not sent yet" can be seen
   on his own iPhone; without it the app saves as always, and nobody else is touched."* And D2205 (M2): *"a sign-in on
   a tab whose last person's save is still waiting is held until that save lands"*. The switch had stopped the first
   sign-in on a browser that never opened the app; the fix lets the app's own first write land before the refusing
   starts. Files: `src/storage/boot.ts`, `src/main.tsx`. **Without the switch nothing may change.**
3. Tests only: `src/ui/msq-traffic-viewonly.test.tsx`, `src/state/msq-k2-k3-memory.test.ts`.

**Job B — the bell, steps BL0 and BL1 of section 3** (his go: D2731, *"Section 3, the bell, its colours and Admin →
Display, is built as its page drew it, every screen and every open question as recommended"*; the page's source is in
the copy, `raptor-port/scripts/handpass/n191/page/body-s3.html`; the step-0 read that is the builder's spec:
`raptor-port/docs/superpowers/briefs/2026-12-05-msq-s3-step0-fable-read.md` — read its "BL1 exactly").
- D2624: *"Whenever the bell shows more than one squadron, every line of a squadron wears its squadron number — "142"
  or "149" — whichever squadron is picked, so nothing changes meaning at a pick; with one squadron shown, no numbers,
  as today. … His own account's lines ("Given Plan of 149 …") still wear none."*
- D2638: *"each line's squadron number keeps its box and place but wears its squadron's colour, the same colour as that
  squadron's Show button; the unread dot stays the app's blue for every line. … Hunter's home number after his name
  wears 142's colour too."*
- D2730 Q1: *"home squadron first in every list of squadrons, one order everywhere"* (the bell's Show row).
- D2652 N2: *"colours saved per admin, each squadron starting on a colour of its own"*; D2731 Q3: one starting colour
  on every screen until someone picks his own. Admin → Display (where a colour is picked) is NOT built yet.
- Files: `src/ui/topbits.tsx` (`BellList`), `src/state/belltap.ts` (`lineSqnMark`), `src/state/bellsqn.ts`,
  `src/state/units-model.ts`, `src/state/units.ts`, `src/state/perms.ts` (the squadron's save rule), the bell's
  stylesheet, new `msq-s3-*` tests, two assertions of `src/ui/msq-bell-show.test.tsx` changed to D2624's rule.

**The host's and builders' readings — TARGETS, not requirements. Rule each: supported by his words / contradicted /
his to decide.** (a) "a new sign-in" does not cover a sign-in re-linked to another man; (b) "already on the roster"
leaves a brand-new man added as an admin in one step untold; (c) the line built reads "Made an admin of 149 ·
Kestrel" (the Role change's own line) where D2952 quotes "Made an admin · <who>"; (d) a line he has READ is not
answered when the sign-in is undone; (e) "every save is refused" (D1666) means a person's saves, never the app's own
first write; (f) each squadron keeps a saved **starting slot** for its colour, written when it is made — new saved
data on a squadron's row, chosen so a starting colour never shifts when another squadron is made; (g) an OFF Show
button keeps today's grey; (h) with one squadron shown under Show there is no number, no column and no home number
anywhere; (i) a subject man's home is read on the line's own day. Also say what the code makes each ruled word above
cover that this list does not name — a reading nobody listed.

**No longer true, do not report against it:** the doors no longer refuse for an open window or unsaved typing (his
D2825, 27 Nov) — the batch still carries the old refusing code, another section removes it; a scheduler is always an
admin (D785) — no finding about a scheduler who is not.

## How to read — use this wording as your method

> Do not merely review the changed code. Starting from the user promise and the applicable rulings, enumerate every
> qualifying object, renderer, visible door, writer, reader, downstream consumer, role, overlay and meaningful order of
> actions. **Assume every existing line may be correct and the defect may be a MISSING call site.** For each item, state
> where the visible sign and the working gesture should exist in the production app. Then rank concrete failure
> scenarios with setup, action, expected result, and the observation that would disprove correctness. Start with the
> least-shared or most specialised surface.

> This app is pre-promulgation and its entire stored world is DEMO DATA that will be CLEARED before the database step.
> **Do not report a problem whose harm exists only in data already stored when the code is already correct going
> forward** — no migration, no back-compat, no "an existing record would read wrongly". If the app would do it again to
> NEW data, report it: that is a real finding and this exclusion does not touch it.

Open the rulings yourself — the area pages `.claude/rules/decisions/people-accounts.md` and `design.md`, and any
ruling's full row (`grep -h '^| D2952 |' .claude/decisions-full/*.md`, shell grep; search by SUBJECT, not only by
number — a later ruling often changes an older one). Check the code against them and against the contracts in
`raptor-port/docs/ui-contracts.md`, `data-model.md` §11, `data-schema.md`, `notifications-register.md`.

**Look hardest where a fault would be silent:** every door that makes or changes a sign-in, and each one's Undo and
Redo, against the line owed; the commit gate's two directions (a line owed and missing; a line present and not owed);
a command made by hand; the same for a squadron's starting slot (two squadrons on one slot; a slot changed after it
was made; a squadron made by Undo/Redo, by another device, by a seed; older saved squadrons with no slot); every place
a bell line is drawn or counted (the list, the unread count, "↓ N more", Mark all read, a tap), for every kind of line
and every person (one squadron, two, three; a master admin; a member; a man who moved squadron); the Show row for a
man whose home is not the lowest number; the test switch off — is any path changed at all; the switch on — first
sign-in, second sign-in, Retry, the access pass.

## What a finding is, and how to hand it back

- A claim is a finding only with a concrete failure (who does what, what goes wrong), its cause (file and line), and
  **exact, step-by-step fix instructions** — not a direction. State each finding in your output **the moment it is
  confirmed**, so a stopped run keeps it.
- **Every claim as a failing test before it is believed.** If you can run tests: write each proof in YOUR copy only,
  under `raptor-port/src/zz-proofs/` (run one file: `npx vitest run <path>` from `raptor-port/`; nothing else — no
  build, no full suite, no browser), and paste the test's code and its failure line into your report. If your sandbox
  cannot run anything, say so, and give the exact test — file, set-up, the assertion — the host will run.
- **Explicit negatives:** for each area in "look hardest", either a finding or "I checked X and found nothing", naming
  what you checked.
- A tidiness note, last and short: of the changed lines only — is anything written twice, is a name misleading, is a
  comment untrue. Filed, not fixed.
- Your report's head says: an exported copy, of which commit, and which model you are.
