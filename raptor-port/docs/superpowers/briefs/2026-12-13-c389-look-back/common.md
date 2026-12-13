# The Astra look-back — a read of today's code (chat 389, 13 Dec 26; his D3968)

**You are reading an exported copy of commit d4cf3f72b** (branch `claude/msq-s1-guard-340`, the multi-squadron work that
is about to go live), in a folder of its own. It is read-only: change no file. `HANDOFF.md` and the folders of earlier
readers' and walkers' reports were removed from this copy on purpose — do not look for them; this read is independent.
Read `raptor-port/docs/codex-guide.md` §When you review first.

## Why this read

The owner's rule: past high-risk work is read again by you, on the code as it stands today, because some earlier reads of
it were stopped before they finished. You are not checking one change: you are checking whether, today, the app does
what his rules say in the area below — in every path that reaches it (each screen, each button, each keyboard way in,
Undo / Redo, a phone and a desktop, after a sign-in and after a reload).

## The app, in a few lines

A squadron's planning app. Its parts: the Schedule (weeks and days; a day is published, and changed after that only by
an amendment; the working copy; signing), Inputs, the Leave War (planning leave), OIL (earned leave — time off banked,
never pay or money), the Tracker, and Admin (Users, Quals, Display). Several squadrons share one app. The people: a
master admin (the master admin switch), a squadron's admin (a scheduler is always an admin), a member, a guest, a person
waiting for access, and a man posted from one squadron to another. An admin may also hold Plan or View of another
squadron.

## What counts as a finding

- **A finding is a concrete failure:** what a person does, step by step (the screen and the control pressed, or the
  command run), what the app does, what his rule says it must do (name the ruling number from the rules pages below),
  the cause (file and function) and the exact fix. Add the test that fails today and would pass after the fix — say what
  it sets up, does and expects.
- **Not a finding:** a problem that lives only in data already stored, when the code is right going forward (D56); a
  scheduler who is not an admin — every scheduler is an admin (D785); tidiness or style; anything outside this read's
  area unless it breaks this area's rules.
- If the rules pages and a code comment disagree, the rules pages win.
- The rules engine (`raptor-port/src/engine/`) is the original app's, kept word for word: a fault there still counts —
  say that it is in the engine.

## Your report — in your final message

1. Findings, most harm first, each as above, numbered.
2. Leads you could not settle — what you suspect and what would settle it.
3. In a few lines, what you checked and found right, so the owner knows what this read covered.

Write in plain words about what the app does. The rules pages for this area follow the focus below.
