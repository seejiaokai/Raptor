# Fresh, blind code read — three fix commits of [BANNER-OLD-FINDS] (chat 271, 4 Dec 26)

Reader: a fresh Opus that wrote none of this code and read no walk report, evidence sheet, HANDOFF.md, other reader's
report or bof271 brief folder. Read: the diff (`FIX-DIFF.patch`), and at head 37b0eefc6 in `Raptor-bof271/raptor-port`:
`src/ui/floatwin.ts`, `src/ui/Shell.tsx` (change listener), `src/ui/html.ts` (viewDayHTML, viewDraftSelHTML,
viewVerSelHTML, the day head), `src/ui/ViewWeek.tsx`, `src/ui/dayswap.ts` (swapDay), `src/ui/pan.ts` (weekScrollMax,
weekLanding, setWeekTail), `src/ui/weekglide.ts`, `src/state/view.ts` (scrollWeekToDay, weekFrontInset),
`src/ui/toast.ts`, `src/ui/DraftsModal.tsx`, `src/ui/board.ts` (switchDraft), `src/engine/drafts.ts` (rename, delete),
`src/state/sched-commit.ts` (schedWriteValue, schedStore), the CSS of both windows, the week and the banner; rulings
D3295, D3296, D3297 (full rows). Nothing was run: every claim below is from the code, and each needs a failing test
before it is believed (the brief's rule).

## Summary

| # | Commit | Severity | One line |
|---|---|---|---|
| F1 | 2 (D3297) | Medium | On View-only Sched an UNPUBLISHED day with plans has a different drop-down (`select.dver[data-dver]`); a keyboard pick on it still loses the keys — only the published day's drop-down was fixed. |
| F2 | 2 (D3297) | Low | The refocus also runs after a MOUSE or FINGER pick (`had` is true for those), which D3297 says are left as they are. |
| F3 | 2 (D3296) | Low, unverified | The fixed 12px assumes the week is as wide as the screen; in a desktop window narrowed to 820 or less with a classic page scroll bar, the strip's end now lies past Sunday's resting place, and the cross back to Sunday lands there and hops. |
| — | 1 (W6) | none | Does what it promises in every placement read. |
| — | 2 (D3295) | none | Does what it promises on the week and the board. |
| — | 3 (refusal note) | none | Does what it promises; the cases the brief named are walked through below. |

---

## F1 — D3297 kept the keys on a published day's drop-down only; an unpublished day's plans drop-down still loses them (Medium)

**What a person does.** Edit Schedule: Monday is NOT published; make an alternative plan on it ("+ Alt Plan"), so the
day has two plans. Go to View-only Sched. Tab to Monday's drop-down in its day head (it lists the day's plans: "This day
has alternate drafts — pick one to view"). Press ↓.

**What he sees.** The day redraws showing the other plan, read-only, under its "Viewing …" banner, but the keys are gone
(the focus falls to the page). A second ↓ scrolls the page instead of moving on — exactly the fault D3297 fixed for a
published day. The cyan ring the commit added does reach this drop-down (`#vWeek select.dver:focus-visible` matches
both kinds, `03-week.css:590`), so the drop-down wears the ring and then loses the keys on the first pick: the two
halves of D3297 disagree on this drop-down.

**Why it is in D3297's reach.** D3297 says "On View-only Sched the day's version drop-down keeps the keyboard after a
pick made by the keys". A View-only day head carries exactly one drop-down: a published day the issued/working one
(`viewVerSelHTML`, `data-vwork`), an unpublished day with plans the plans one (`viewDraftSelHTML`, `data-dver` —
`html.ts:498-500` hands over to it). The stylesheet names both "the view-only week's version picker" (`03-week.css:523`).
The brief's own description narrows it to `select[data-vwork]`; the ruling's words do not. If the host reads D3297 as
the published day only, this is not a finding — but then a person meets two drop-downs on one page that behave
differently under the keys, and the ring says otherwise.

**Cause.** `src/ui/Shell.tsx:184-191`, the `select[data-dver]` branch: `setDayPreview(...)`; `notify(); return` — no
refocus. The redraw replaces the select: `ViewWeek.tsx` swaps changed blocks (`dayswap.ts:112`, a changed string chunk is
`replaceWith`), and the head's markup changes (the `selected` option moves; on a plan preview the section's class and the
banner change too, which can replace the whole day, `dayswap.ts:107`). Either way the focused element leaves the DOM.
(`data-dver` is drawn only by `viewDraftSelHTML` today — the edit week has no select — so the branch is View-only's.)

**Fix.** Give the `data-dver` branch the same keep as the `data-vwork` one, scoped to the view week:

```ts
if (dv) {
  const v = dv.value
  const had = document.activeElement === dv && !!dv.closest('#vWeek'), key = dv.dataset.dver!
  setDayPreview(+key, v === 'live' ? null : v)
  notify()
  if (had) requestAnimationFrame(() => (document.querySelector(`#vWeek select[data-dver="${key}"]`) as HTMLElement | null)?.focus())
  return
}
```

(Better, one small helper both branches call, carrying F2's condition.) Red test first: the D3297 test's shape on an
unpublished day with two plans (`#vWeek select[data-dver="0"]`, ↓, `activeElement` is the redrawn drop-down, a second ↓
moves on).

---

## F2 — the refocus runs after a mouse or finger pick too; D3297 leaves those as they are (Low)

**Ruling.** D3297: "…after a pick made by the keys … A pick by mouse or finger is left as it is; the phone's own picker is
not in question."

**Cause.** `Shell.tsx:202-205`: `had = document.activeElement === vw`. A select picked by the mouse (desktop) or from
the phone's own picker is the focused element when its `change` fires, so `had` is true and the new drop-down is focused
a frame later in those cases too.

**What a person sees.**
- Desktop, mouse: before the commit the redraw dropped the focus after a mouse pick; now it stays on the drop-down. He
  picks "Working draft" with the mouse, then presses ↓ / Space / Page Down to read down the week: the day flips back to
  the issued schedule instead of the page scrolling. Small, and it is how an ordinary select behaves — but it is a change
  to the case the ruling left alone.
- iPhone (unverified): `change` fires from the native picker, the day redraws, and a frame later `focus()` lands on the
  new select. Whether iOS Safari reopens the picker or shows its form bar for a script focus outside a tap is not
  something the code settles; the desktop test cannot show it. Worth one look on the phone if F2 is not fixed.

**Fix.** Keep the keys only when the pick was made by the keys — at the moment of the change the drop-down matches
`:focus-visible` after a keyboard pick and not after a mouse or finger one (the same test the commit's ring rule rests
on):

```ts
const had = document.activeElement === vw && vw.matches(':focus-visible'), key = vw.dataset.vwork!
```

(and the same in F1's branch). Also pass `{ preventScroll: true }` to the `focus()` — the drop-down is already where it
was, and a script focus on a select half out of view would otherwise scroll the week sideways under a just-held scroll.
The comment's "(a mouse pick left the keys there too)" is then untrue either way — see the tidiness note.

---

## F3 — D3296's fixed 12px, in a narrow desktop window with a classic scroll bar (Low, unverified)

**The geometry the 12px rests on.** On ≤820px the Edit Schedule week has left padding 12, right padding 0
(`03-week.css:258`), a 12px gap, and days `calc(100vw - 24px)` wide (`09-week-responsive.css:94-95`), snapping at their
start. Sunday's snap point lies (week's visible width − day width) past the old scroll end, which is 24px when the week
is exactly 100vw wide; the `::after` adds the gap (12) + 12 = 24, so the new scroll end equals Sunday's snap exactly. On
a phone or tablet (floating scroll bars) this is right at every width — the arithmetic does not depend on the width.

**Where it breaks.** In a desktop browser window narrowed to 820 or less with a classic page scroll bar (Windows, about
17px), `100vw` still counts the bar, so the week is 17px narrower than 100vw: Sunday's snap was 7px past the old end,
and the new end is now about 17px PAST Sunday's snap. The cross back a week lands on `weekLanding(w,'sun')`, which on
≤820 is the scroll end (`pan.ts:60, 76`). So the arriving copy (`weekglide.ts:243-244`, built from the same `landed`)
shows Sunday about 17px cut off at the left, then Chromium re-snaps the real week to Sunday's start — a 17px hop as the
copies come off, the very shape [WEEK-SWIPE-CROSS] removed for Monday (`pan.ts:68-74`). Before the commit the end lay
short of the snap and nothing hopped. It needs an unusual window (narrow desktop, ≤820), so Low; and I could not run it.

**Fix (also makes the landing independent of the room's size).** Land Sunday on its own snap point on a phone layout, as
`mon` already does, clamped to the scroll end:

```ts
export function weekLanding(w: HTMLElement, at: 'mon' | 'sun'): number {
  if (window.innerWidth > 820) return at === 'sun' ? weekScrollMax(w) : 0
  const ds = w.querySelectorAll<HTMLElement>('.day:not(.peek)')
  const d = at === 'sun' ? ds[ds.length - 1] : ds[0]
  const r = d ? d.getBoundingClientRect() : null
  if (!r || !(r.width > 0)) return at === 'sun' ? weekScrollMax(w) : 0
  const off = r.left - w.getBoundingClientRect().left
  return Math.max(0, Math.min(weekScrollMax(w), Math.round(w.scrollLeft + off)))
}
```

Check against the existing glide unit test (`weekglide.test.ts:360-361`, the 2328 / "Sunday 12px in" figures are the
View-only week's and must not move) and the swipe e2e.

---

## Commit 1 (W6, `floatwin.ts` `place()`) — checked, no finding

- **The fault and the fix.** For a box with a size but `moved` unset, the branch writes `right:auto` and the size, clears
  `top`, and (before the fix) measured with `left` still empty if the last placement was the unplaced branch — so the
  window was measured at the containing block's left edge and `clearTop` tested the wrong rectangle. The new line writes
  `left` from `b.x` before `getBoundingClientRect()`, so the rectangle tested is the one the window will stand in. Right.
- **App-placed** (no box, or a box of the other layout): untouched branch. **Phone panel**: returns before. **Dragged**
  (`moved`), and **resized then dragged** (`moved` set by the drag, kept by the ResizeObserver's spread): the other
  branch, untouched. **Dragged then resized**: `moved` kept, untouched.
- **Wider than the screen / a narrowed browser.** `b.w > innerWidth` → the new line writes 0; the final line clamps with
  the MEASURED width (capped by `max-width: calc(100vw - 32px)`), so the window can end up to 32px right of where it was
  measured. I looked for a bar the final rectangle meets and the measured one misses: the measured rectangle still spans
  all but the last ~32px of the screen, and the board's bar and the preview bar both reach well left of that, so no
  missed bar. Not a fault — but see the tidiness note (two clamps where one would do).
- **ResizeObserver.** Writing `left` changes no size, so nothing is recorded; the cap rule is unchanged.

## Commit 2, D3295 (`.dprev-bar button:focus-visible`) — checked, no finding

- Specificity (0,2,1); no rule in the scheduler sheets sets an outline on `.dbeak`, `#sbWarn` or the board's buttons
  with a higher one (searched `:focus` and `:focus-visible` across `src/**/*.css`). It reaches the week's banner and the
  board's (`BOARD_BAR` is `#sbWarn .dprev-bar`), Back, Load, the confirm, Keep editing and Switch to this plan.
- The 2px ring at 2px offset sits inside the bar's 6px/10px padding, so the Live Checks box's scrolling cannot clip it.
- `:focus-visible` gives no ring after a click; a script focus moved onto the armed confirm after a mouse press follows
  the mouse modality, so no ring there either.
- `#vWeek select.dver:focus-visible` reaches both View-only drop-downs (see F1).

## Commit 2, D3296 (`#eWeek::after`) — checked; F3 above

- Desktop (≥821) is outside the media query; the desktop's own `.week::after` (`--week-tail`) is in a `min-width:821px`
  block, so the two never meet. View-only's week is untouched (id selector).
- No script counts the week's children by `lastElementChild`; a pseudo-element is not a child. The glide's copies carry
  the week's class but not its id, so they draw no spacer — they are one-card copies placed by `shift`, so they need
  none.
- Swipe forward from Sunday: the end now equals Sunday's snap on a phone, as the old end equalled Sunday's (clamped)
  resting place, so the end-of-strip reading the cross uses is unchanged in kind.
- The comment says "12px" of room; the room after Sunday is the gap plus the 12, 24px in all. True to D3296 ("a little
  room"); only the brief's "leaves 12px after Sunday" is loose.

## Commit 2, D3297 (`Shell.tsx`) — F1, F2 above; otherwise checked

- The redraw that removes the day's drop-down (a published day with no snapshot draws none): the query returns null and
  the `?.focus()` does nothing — the focus falls to the page as before; no throw.
- The redraw is flushed before the frame: the change comes from a native listener during a discrete event, so React's
  update and the week's effect run before `requestAnimationFrame`; the test confirms it.
- The `[data-dver]` branch: F1. The sign-off selects (`[data-sign]`) are untouched.

## Commit 3 (the rename window's refusal note) — checked, no finding

- **Order and words.** `commitName()` runs first inside the batch, so its refusal ('warn') is collected before the
  switch's note (plain) or the delete's ('ok'); the flush joins them with " · ", refusal first — what the commit
  promises. `switchDraft` raises exactly one note of its own (`board.ts:1881`); `draftSelect`, `afterSchedMutate` and the
  OIL put-back raise none, so nothing else joins in.
- **Kind.** The joined line takes the strongest kind, so with a refusal the whole line — "Monday is now "B"." included —
  is amber and holds for at least 4.2s. That is the batch's rule everywhere (a publish with an OIL warning reads the same
  way), not this commit's fault. A 'blocked' note cannot arise here (the window's buttons are greyed on the live plan,
  and `switchDraft`'s refusals return without a note).
- **Receipts.** `toastIsReceipt` is not called on these paths, so the "drop an 'ok' after a receipt" rule never fires; the
  delete's 'ok' note is said.
- **A rollback.** A rolled-back rename says "Couldn't save that — try again" (`sched-commit.ts:723`) and then the
  window's own refusal words — that pairing is the earlier code's, inert today ("never fires today"), and the batch now
  says both instead of the last: no new false statement. A rolled-back SWITCH: `switchDraft` writes through
  `afterSchedMutate`, whose epilogue is a command (`sched-commit.ts:879`) that says "Couldn't save that — try again"
  ('warn') on a rollback — and `switchDraft` then says "Monday is now "B"." regardless. Inside the batch that reads
  "Couldn't save that — try again · Monday is now "B"." — the second half untrue. Before the commit the success note
  replaced the failure, so only the untrue half was shown; the batch adds the true half and makes nothing worse. The
  untruth is `switchDraft`'s (it never reads the epilogue's result), pre-existing, and inert today (the comment at
  `sched-commit.ts:716-720`: a scheduler write never rolls back before the database step) — filed here for that step,
  not a finding of this commit.
- **Nested batch.** None is opened inside; one would be flattened into this one (`toast.ts`, `if(BATCH)return fn()`).
- **A throw inside.** It drops every collected note, the refusal included, where before the refusal had already been
  shown. Only a crash path (nothing on these paths throws by design), and a crash would leave the window half done
  anyway — noted, not a finding.
- **Select closing the window when the OIL list opens.** `close()` runs inside the batch; the flush follows in the same
  click handler, before React draws the list, exactly as the unbatched note did. Unchanged.
- **Undo.** The batch touches only the notes: the rename stays one command and one undo step, the switch another (the
  new e2e checks two Undos and two Redos).
- **The keyboard path.** Tab from the name box to Select commits the name on the blur, unbatched, so the refusal is shown
  by itself; Enter on Select then replaces it with the switch's note. That is two presses, with the refusal on screen
  between them — not this commit's case.
- **Delete after a GOOD rename.** `const name = t.name` reads the live plan object, which `draftRename` renamed in place
  (`drafts.ts:615`; the command layer snapshots as strings), so the note names the new name. Untested by the new e2e;
  fine by the code.

---

## Tidiness note (filed, not findings)

1. **Repeated:** `floatwin.ts` now clamps the resized-only window's left edge twice — once from `b.w` before measuring,
   once from the measured width after. Width does not depend on `left` or `top`, so one clamp from
   `n.getBoundingClientRect().width`, written before the measure, would serve both and make the measured rectangle and
   the final one the same in the narrowed-browser case too. In `Shell.tsx` the keep-the-keys block will want to be one
   helper if F1 is fixed.
2. **Misleading names:** `sayBoth` (DraftsModal comment, and cited by name in `engine/hooks.ts`) reads as a function a
   reader can search for; it is only a comment label. `had` (Shell) — `hadKeys` would say what it tests.
3. **Comments now untrue:** `Shell.tsx:201` "(a mouse pick left the keys there too)" — before this commit a mouse pick
   lost the keys like a keyboard one; after it, a mouse pick keeps them only because of this code (and F2 would remove
   that). `toast.ts`'s head comment ("Only the publish command opens one") and `main.tsx:34`'s ("only the publish
   command opens one") were already behind the input window and drag callers and are further behind now; `hooks.ts`'s
   new list is the current one.

REPORT WRITTEN
