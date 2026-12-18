# Brief — a narrow code read of three fix commits of [BANNER-OLD-FINDS] (chat 271, 4 Dec 26)

You are a fresh, blind CODE READER. You did not write this code. Read no file whose name holds `read` or `READ`, no walk
report (`docs/handpass/*banner-old-finds*`), no evidence sheet, not `HANDOFF.md`, and nothing under
`docs/superpowers/briefs/2026-12-04-bof271-*`. Change no file.

The diff to read: `C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271b/FIX-DIFF.patch` (three
commits, `raptor-port/src` and `raptor-port/e2e` only). The whole source at that head is in
`C:/Users/User/projects/Raptor-bof271/raptor-port/` — open any source file you need for context.

## What each commit promises

1. **W6 (`src/ui/floatwin.ts`, `useFloatWin`'s `place()`).** A floating window (ALL AVAIL, the changes window) that the
   person only RESIZED by its corner keeps his size and left edge, its top the app's (ruling D1523), and must clear the
   Scheduler Board's look banner like an app-placed one. The fault: on its first resized-only placement its `left` was
   still empty (and `right` 'auto'), so it was measured at the screen's left edge, missed the banner (which sits in the
   board's side column) and stood over its buttons. Now the left edge is set before it is measured.
2. **D3295, D3296, D3297 (`src/ui/scheduler/03-week.css`, `09-week-responsive.css`, `src/ui/Shell.tsx`).** D3295: the
   look banner's buttons (`.dprev-bar button`) wear the app's cyan ring under the keys (`:focus-visible`), never after a
   click. D3296: on a phone (≤820px) the week (`#eWeek`, a scroll-snapped row of day columns) leaves 12px after Sunday,
   so Sunday rests clear of the AIRCREW tab parked on the right edge, no day narrower. D3297: on View-only Sched
   (`#vWeek`), a day's drop-down (`select[data-vwork]`, class `dver`) keeps the keys after a keyboard pick — the
   change redraws the week, so the redrawn drop-down is focused again, only when the old one held the keys — and wears
   the cyan ring under the keys.
3. **The rename window's refusal note (`src/ui/DraftsModal.tsx`, comment in `src/engine/hooks.ts`).** Each button of the
   plans rename window commits the typed name as its press ends. A refused name (empty, or another plan's) says why in a
   toast — but Select and Delete plan then say their own toast, and the toast is one line whose text is replaced, so the
   refusal vanished in the same click. Now Select's and Delete's whole click handler runs inside `HOOKS.toastBatch`
   (`src/ui/toast.ts`), which says every toast of the press as one line in order. Unchanged: one rename is one undo
   step, the switch another; Done, ✕ and a tab say nothing of their own.

Rulings to open (the shell): `grep -h '^| D1523 |' C:/Users/User/projects/Raptor-bof271/.claude/decisions-full/*.md`,
and D1106, D3295, D3296, D3297. The design guide's keyboard table: `raptor-port/docs/design-practices.md` §2.

## What to look for

Does each commit do what it promises, in every case its code reaches — and does it break anything near it? For 1: other
placements (dragged, app-placed, the phone panel, a window resized then dragged), a window wider than the screen. For 2:
other `select` changes in that handler (`[data-dver]`), a redraw that removes the day, the ring on other surfaces, the
12px on a desktop or a tablet, the swipe's snap and the week's "next week" swipe. For 3: what `toastBatch` does with a
note's kind (warn/ok), its rule dropping an "ok" note (receipts), a rollback note ("That did not save") joined with a
success, a nested batch (switchDraft's own notes), an exception thrown inside the batch, Select closing the window when
the OIL list opens.

Every claim: a concrete failure — the steps a person takes, what they see, the cause in the code (file and line), and an
exact fix. No style comments except, at the end, a short tidiness note (three questions of the changed lines: is
anything repeated, is any name misleading, is any comment now untrue) — filed, not a finding.

Write your whole report to `C:/Users/User/AppData/Local/Temp/claude/s/899989157101/scratchpad/bof271b/FIX-READ-opus.md`
and end with "REPORT WRITTEN".
