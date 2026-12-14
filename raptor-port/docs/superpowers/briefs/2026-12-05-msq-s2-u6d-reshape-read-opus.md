Opus 5.5 (claude-opus-5-5) — read an exported copy of commit f5daa150a (D:/rr/u6d-266b-opus), blind: no walk, handoff or other reader's report seen.

# The reshape's code read — the press off a question card (his D3225), as built

**Verdict: one finding, low harm. Apart from it, the code is the plan.** The changed part of `src/ui/AskCard.tsx` matches the plan's §2 code line for line, as §9 changed it. The 96 card tests pass on the copy as exported. My file, `raptor-port/src/ui/askcard-read-opus.test.tsx`, adds 4 cases: 1 fails (the finding below) and 3 are probes that pass (negatives).

## Finding F1 (low): the Menu key held long enough to repeat loses its own menu during a swallow

- **The presses (Chromium on Windows):** a press off the card whose let-go never comes, which is the case rule 1 exists for (or any press off the card still held, or within 400 ms of its let-go). Then the keyboard's Menu key is held past the key-repeat delay (about half a second) and let go, on another control.
- **What he sees:** the control's own right-click menu does not open (here, the seat's). Nothing else happens.
- **What he should see:** rule 1 says "the one context menu that follows the keyboard's own menu key going down … passes". The menu should open.
- **The cause:** `key` runs `menuKey = !e.repeat && (…)`. On Windows the Menu key sends key-down, then its repeats while held, then key-up, then the menu (the plan's §4: the menu comes after the key-up). Each repeat sets the note back to false, so the menu that follows is eaten. The plan's §2 wording says "any OTHER key-down" clears the note. A repeat of the menu key itself is not another key, yet the code clears it. §9's change, "first key-downs only", was meant to stop a repeat from SETTING the note again. It also made a repeat CLEAR it.
- **Not a real-browser measure:** jsdom sends no real key repeat. That Windows repeats the Menu key while it is held, and sends the menu only after the key-up, rests on §4's measure of the order plus ordinary Windows key repeat. I could not measure it from this sandbox. In WebKit (Playwright's) the keyboard opens no menu at all, so nothing changes there.
- **Harm:** small. One keyboard menu fails to open, once. No press goes through and nothing is saved or cleared. This is the harmless side, as §5.3 says of other keyboard menus. But §5.3 names "any other way a keyboard might open one", and this is the named key itself. So I report it, and it is the host's call whether §5.3 covers it.
- **The fix, step by step:**
  1. In `swallowRest`'s `key`, ignore a repeat of the menu key itself, so it leaves the note as it is:
     `const key = (e: KeyboardEvent) => { if (e.repeat && (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) return; menuKey = !e.repeat && (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) }`
  2. Any other key-down, the menu it allows, and any eaten event still clear the note.
  3. The host's §9 case still holds: Shift+F10 held and repeating after its own menu has passed leaves the note false, so a finger's menu after it is still eaten.
  - Tried in the copy: all 7 card test files, **100 of 100** (the 96, plus my 4). Then the file was put back byte for byte (`cmp` identical).
- **The failing test:** `raptor-port/src/ui/askcard-read-opus.test.tsx`, "the let-go never comes; the Menu key HELD (repeating) then let go: its menu on another control still opens":

```
 FAIL  |raptor| src/ui/askcard-read-opus.test.tsx > rule 1 — the keyboard's own menu passes > the let-go never comes; the Menu key HELD (repeating) then let go: its menu on another control still opens
AssertionError: expected [] to deeply equal [ 'seat-menu' ]
- Expected
+ Received
- [
-   "seat-menu",
- ]
+ []
 ❯ src/ui/askcard-read-opus.test.tsx:67:17
 Test Files  1 failed (1)
      Tests  1 failed | 3 passed (4)
```

## Looked at and found sound (one line each)

**Q1, is the code the plan:**
- Rule 1: a click or auxclick with `detail` 0 passes. The menu passes only when the note is set and the button is not 2. Key-ups are not heard. Any eaten event clears the note. Matches, apart from F1.
- Rule 2: only the press's own pointer id's let-go starts the 400 ms end, and only its own pointercancel ends it at once. No click ends it, and another pointer's let-go is eaten but ends nothing. Matches.
- Rule 3: a primary pointerdown ends the swallow and is not eaten; a non-primary one is eaten (both the stop and the refusal). Matches.
- Rule 4: the tracker keeps x, y, end, kind and button. `live` is set by down, up and click, and cleared by a zero-delay timer, by a key-down and by a click with detail 0. The card reads it in `useLayoutEffect`. The twin test checks the same kind of pointer, the same button, 400 ms and 24 px. Matches.
- `swallowRest` now runs before the twin check, so the twin path and the cancel path both swallow, as before. Equivalent.

**Q2, every shape:**
- Mouse, finger, pen: the probe "pen press with its barrel-button menu at the down, then a quick pen tap" passes, and the tap is an ordinary press.
- Right and middle buttons are pinned. Two buttons on one mouse (O-R2) is pinned.
- A second finger lifted first, or last after the tail: the probe passes, and the first finger's click never reaches the seat.
- Keys repeating through a press: pinned by O-B and Astra 1.
- A press taken for a scroll (its pointercancel) ends the swallow at once. Refusing the pointerdown does not stop a touch scroll.
- Two cards up: a press off both closes both, each in turn. A press on one closes the other only. The twin of one cannot be taken by the other, because the other-card test comes first.
- A card raised through the store from a plain window listener: the probe passes under React 19's scheduling. A discrete event's update commits in the microtask after the listener, before the zero-delay timer.

**Q3, cases that worked on 3d994e76d:**
- The input window's ✕ card: still armed in the commit that draws it.
- ✕ raised by Escape: no raising press, because the key-down clears it.
- ✕ raised by a click: the twin applies.
- The swap question cancelled by a press off it brings the ✕ question back up (escAsk is still set; this is old behaviour). That ✕ card then takes the press off the swap card as its raiser. The only effect is one near press within 400 ms eaten with the card left up: the harmless side of §5.2.
- Moving from `useEffect` to `useLayoutEffect` changes only the order among window listeners. A stop on the window never silences other listeners on the window itself, so no other window listener loses a press it got before.
- The tail now lasting past the click only changes what happens with two devices at once, and only toward eating: one device always sends a new pointerdown first.

**Q4, state outliving its moment or fooled:**
- `restOff`: an older swallow's late timer finds itself replaced and returns. Its listeners and timer are already gone.
- `timer` is set once per swallow.
- `menuKey`: only F1. It also survives an eaten second finger's DOWN (the `down` listener does not clear it). But the touchstart a real browser sends straight after is eaten by `eat` and clears it; the probe passes. Not reachable without touch events.
- `live` and its timer: re-armed by each of the press's own events and cleared by keys. Not a proof of cause (§5.2, decided). Input tasks can run ahead of timers in Chromium. Only a key-down can come in between, and it clears `live`.
- `raiser` is kept by reference, so the let-go of a card raised at the down still stamps it.
- `twinChecked`: only the first press off the card is tested.

## What I could not check

- Real key repeat and the Menu key's exact order when held (F1 rests on §4 plus ordinary Windows repeat).
- Whether a real Windows touchscreen's long-press menu carries the right button.
- Whether Chromium sends a pointercancel, or a later lone pointerup, after a mouse press is lost to a window switch. That would decide whether the next mouse press there is ever a chord with no pointerdown.
- Real double-tap timing on an iPhone.
- jsdom has no layout, no real touch, no double-click and no context menu of its own. Every case above is sent by hand.

## Outside the brief's change, noted only (old behaviour, two devices)

- A pointer held since before the card (say a mouse dragging a calendar range) has its let-go eaten by a swallow that a finger started. The window-level "let-go ends the drag" listeners (DateCal, caldrag, calpick, InputsCal) then never hear it. This is old behaviour, and the same family as §5.1 and the plan's Astra 1 case. Not this change.

## Tidiness note (changed lines only; filed, not fixed)

1. **A new responsibility in a busy file?** No new one. The page-wide press tracker was already in this file, beside the similar tracker in `ui/lastpress.ts` (already filed with `[ASKCARD-TAP-OUTSIDE]`).
2. **A feature-only branch in a shared flow?** No.
3. **A helper that already exists?** The menu-key test `e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)` would appear twice with F1's fix. A small named check would keep the two in step.

Rulings: none this session (a read).
