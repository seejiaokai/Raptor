# His D2617 look — View-only Sched's face of a published day after the late cut-off changes (chat 220, 29 Nov 26)

**What was asked:** [READINGS-LAPSE-FIX] (d) — D2617 ("b as recommended", 26 Nov 26) rules that a changed late cut-off
moves the LATE marks at once on every day, published ones too: the mark is never part of what is signed, so nothing
reads pending, no sign-off falls and no amendment is needed. The one place never checked was View-only Sched's face of
a published day after the change.

**What kind of check:** a look at the app as it is on `main` (the merge of pull request 867), no code changed — so no
tier: had it found a fault, the bug check would have fired on the fix. One script, the app's own controls only, on a
frozen production build of `main` served inside the test browser.

**Result: it holds.** 12 checks passed, none failed; no error in the app's console.

## How it was done

`scripts/handpass/vol220-look.mjs` (v3; on `scripts/handpass/r3w-lib.mjs` and `r3w-a-lib.mjs`; the demo world read
first by `vol220-explore.mjs`). Run: `WALK_DIR=<frozen build> R3W_OUT=<pictures> node scripts/handpass/vol220-look.mjs`.

1. **The fixture, through the board:** Tuesday 14 Jul opened on the Scheduler Board from its day head, its four
   sign-offs chosen (Ace, Anvil, Basher, Bolt), **Publish day** pressed → the day published as ORIG, nothing pending.
   Its inputs as published, the cut-off as the demo opens it (14 days before the week, due 29 Jun): three late —
   Saint's dental appointment (changed 9 Jul), Quill's local leave (30 Jun), Wisp's OIL (2 Jul).
2. **The cut-off made later** — the Inputs calendar's gear, "weekday, weeks before", 1 week (due Wed 8 Jul), Save.
3. **The cut-off made earlier** — the same gear, 3 weeks (due Wed 24 Jun), Save.
4. **The member** — signed out, signed in as a member, View-only Sched; then the same at a phone's width (390).
5. **Put back** — signed in as the admin, the gear's "days before" set to 14 again, Save.

After each step: View-only Sched's Tuesday and Edit Schedule's Tuesday read as drawn — every LATE tag and its hover
words, the "pending" chip, the signed line, the version tag, "new once signed" — and the week's own pending count and
whether the day stays signed.

## What it showed

| Step | View-only Sched's LATE tags on Tue 14 Jul | Pending | Signed line, version | Edit Schedule |
|---|---|---|---|---|
| As published (14 days, due 29 Jun) | 3 — Dental appt, Local leave, OIL | 0 | Ace · Anvil · Basher · Bolt, ORIG | the same 3 |
| One week (due 8 Jul) | 1 — Dental appt; the leave's and the OIL's gone at once | 0 | unchanged, ORIG | the same 1; no "new once signed" |
| Three weeks (due 24 Jun) | 3 again, at once | 0 | unchanged, ORIG | the same 3 |
| The member, desktop and phone | the admin's 3 | 0 | unchanged, ORIG | — |
| Put back (14 days) | the first 3 | 0 | unchanged, ORIG | the same 3 |

The hover words follow the new deadline at once — e.g. at one week: "Late input — last changed 9 Jul, after the 8 Jul
deadline for its week of 13 Jul."

## The pictures (opened by the host)

`docs/img/handpass/2026-11-29-view-only-late-cutoff/`:
- `03-A-2wk-view-input-rows.png` — as published: three LATE tags. `03-A-2wk-view-head.png` — signed, ORIG.
- `06-B-1wk-view-input-rows.png` — after one week: only the dental appointment's tag; the leave and OIL rows unchanged
  otherwise. `06-B-1wk-view-head.png` — still signed by the four, ORIG, no pending chip.
- `07-B-1wk-edit-input-rows.png` — Edit Schedule shows the same.
- `09-C-3wk-view-input-rows.png` — after three weeks: three tags again.
- `12-D-member-3wk-phone-input-rows.png`, `12-D-member-3wk-phone-head.png` — the member on a phone: the three tags,
  "Original — as issued", signed, ORIG.
- `14-E-2wk-again-view-input-rows.png` — put back.

## Its own faults, fixed before the result counted

- **v1's one FAIL was the script's:** it switched the gear to the "weekday" shape before reading how it opened, so
  "put back to two weeks" set Wed 1 Jul, not the demo's 29 Jun (only two tags returned, rightly for that date). v2
  reads the shape first and restores "14 days before"; it then passed.
- **v2's close-up pictures** framed only the first tagged row, so a mark gone could not be seen gone; v3 frames the
  three rows by their words.

## Not covered

- The real iPhone (the phone step is Chromium at 390 wide) — the marks are the same drawing as the desktop's.
- The SANS calendar's own late cut-off (its gear, its own setting) — D2617 names "a changed late cut-off"; the SANS one
  is read by the same rule (`engine/inputs.ts` `isLateInput` with the input's own due date) but was not stepped here.
- Print and export of the published day.

Rulings: none this look · Walk: `docs/handpass/2026-11-29-view-only-late-cutoff.md` · 9 pictures kept · 2 surfaces
(View-only Sched, Edit Schedule) · 5 steps · MISSING: none
