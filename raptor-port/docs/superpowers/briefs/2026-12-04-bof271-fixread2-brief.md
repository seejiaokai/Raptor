# Brief — a narrow code read of one fix commit (chat 271, 4 Dec 26)

You are a fresh, blind CODE READER. You did not write this code. Read no file whose name holds `read` or `READ` (other
than this brief), no walk report (`docs/handpass/*banner-old-finds*`), no evidence sheet, not `HANDOFF.md`, nothing under
`docs/superpowers/briefs/2026-12-04-bof271-*`. Change no file.

The diff: `C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271b/FIX2-DIFF.patch` (one commit). The
whole source at that head: `C:/Users/User/projects/Raptor-bof271/raptor-port/`. Its logic change is in
`src/ui/Shell.tsx` (the document `change` listener's `keysBack`, and two capture listeners); the other source changes are
comments only — say if any comment is untrue.

## The promise (his ruling D3297 — `grep -h '^| D3297 |' C:/Users/User/projects/Raptor-bof271/.claude/decisions-full/*.md`)

On View-only Sched (`#vWeek`) each day's head carries one drop-down: on a published day the issued / working one
(`select[data-vwork]`), on a day not yet published that has plans the plans one (`select[data-dver]`). A pick made BY THE
KEYS redraws the day and the drop-down with it; the keys must land on the new drop-down so a second arrow moves on. A pick
by mouse or finger is left as it was before D3297 — the keys are NOT put back. Which input made the pick is read as the
last press before it: a `keydown` (capture, on the document) sets it to the keys, a `pointerdown` (capture) to a pointer.
Chromium's `:focus-visible` was tried first and counts a clicked drop-down as the keys'.

## What to look for

Every way a person picks in these drop-downs — keys (arrows, Alt+Down then Enter, typing a letter), mouse, a finger on a
phone (iOS's own picker: does WebKit send `pointerdown`? what if a key was the last press before a finger pick?), a pick
right after Tab from elsewhere, the edit page (`#eWeek`, which must be unaffected), a `data-dver` select anywhere else.
Whether the capture listeners can be stopped or never fire (another handler's `stopPropagation` in capture? a keydown
inside an input, a shortcut), what happens when the redraw does NOT replace the select, `preventScroll`, the cleanup.

Every claim: a concrete failure — what a person does, what they see, the cause (file and line), an exact fix. Then a short
tidiness note (repeated, misleading names, untrue comments) — filed, not findings.

Write your report to `C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271b/FIX2-READ-opus.md`, ending
"REPORT WRITTEN".
