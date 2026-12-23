Claude Opus 5.5 (claude-opus-5-5) — fresh, blind reader; I read an exported copy of commit `726729628` (folder D:/rr/u6d-270o), the change `READ-TWOFIX.patch` (= `git diff f5daa150a 726729628 -- raptor-port/src`).

Baseline: `npx vitest run src/ui/askcard` in the copy — 7 files, **101 of 101 passed**.

# Findings — 1

## F1 — fix 2 dropped the let-go listener's "primary only" filter: a second finger that is given the raising press's recycled pointer id renews that press's let-go, so a later tap is taken for the double-tap's second half (eaten, the card left up)

**Rests on a real browser's behaviour that jsdom cannot show:** a browser recycling a retired `pointerId` for a later, non-primary touch. The Pointer Events spec allows it ("MAY recycle previously retired values"); Android's own touch ids are lowest-free and reused; Playwright's WebKit gave every tap id 0 (the plan's §4). Whether his iPhone's WebKit or any browser he uses recycles touch ids this way I could not check — Chromium on desktop and Android numbers touches upward and never reuses them, so there it cannot happen. Low severity: the cost is one card left up when it should have gone as Cancel, nothing pressed or saved — but it is a regression of exactly the fault fix 2 closes ("another pointer renews the let-go"), by another door, and the fix is one condition.

**The presses (a phone):** finger A presses Delete — a card raised at the press's down (the brief's "a card raised at the press's down"). While A is held, finger B lands elsewhere (not primary — A is). A lifts: its let-go is stamped, correctly. B still held, finger C lands and lifts a second later — not primary (B is down), and the browser gives it A's retired id. B lifts. He taps Delete's spot again.
**What he sees:** the tap does nothing; the card stays up.
**What he should see:** the card goes (its Cancel) — that tap came a second after A's let-go; it is not the second half of A's double-tap.
**Cause:** `AskCard.tsx`, the page-wide tracker's `pointerup` listener: on `f5daa150a` it read `if (e.isPrimary !== false) ended()`; on `726729628` it reads `if (lastPress && e.pointerId === lastPress.id) { lastPress.end = performance.now(); hear(lastPress) }` — the id test replaced the primary test instead of joining it. C's up matches A's id, re-stamps the raiser's `end` (the raiser is the same `lastPress` object — no primary press has come since A), and the twin test in `useOffCard` (`performance.now() - raiser.end < DOUBLE_MS`, same kind, same button, within 24 px) then swallows the new tap as A's second half.
**The fix, step by step:**
1. In the tracker's `pointerup` listener, keep both tests: `if (lastPress && e.isPrimary !== false && e.pointerId === lastPress.id) { … }`.
2. Nothing else changes: a press's own pointer keeps its primary status for its whole life, so its own up still stamps `end`. I applied exactly this to a copy (`src/ui/twofix-opus-fixedAskCard.tsx`) and ran all seven card test files plus my file against it: **110 of 110 passed**, F1 included.
3. Keep F1's test as the pin.

**The failing test:** `D:/rr/u6d-270o/raptor-port/src/ui/twofix-opus-read.test.tsx`, describe "F1 — …". Run: `npx vitest run src/ui/twofix-opus-read.test.tsx` — 1 failed, 8 passed:

```
 ❯ |raptor| src/ui/twofix-opus-read.test.tsx (9 tests | 1 failed) 113ms
     × finger A raises the card at its down, finger B joins, A lifts, finger C (B still held) lands and lifts a second later reusing A's id, B lifts, a new tap at A's spot: the card goes 63ms

AssertionError: expected [ true, [ 'raise' ] ] to deeply equal [ false, [ 'raise', 'cancel' ] ]
- Expected
+ Received
  [
-   false,
+   true,
    [
      "raise",
-     "cancel",
    ],
  ]
 ❯ src/ui/twofix-opus-read.test.tsx:84:25
```

**That it is a regression (Q2):** the same test against `f5daa150a`'s code (`src/ui/twofix-opus-oldAskCard.tsx` — `AskCard.tsx` with the patch's `AskCard.tsx` hunks reversed; test copy `src/ui/twofix-opus-on-f5daa150a.test.tsx`) **passes**.

# Explicit negatives — against the brief's questions

## Question 1 — does each fix do what it says, in every shape?
- Fix 1, the Menu key held and repeating before its menu comes: the menu passes (the patch's own `askcard-read-opus` case; I read it and it pins this).
- Fix 1, Shift+F10 held after its menu came (menu at the down, then repeats), then a right-click's menu: the right-click's menu eaten — repeats do not re-arm the note (my probe; and the existing host's case "3").
- Fix 1, a DIFFERENT key's repeat between the Menu key's down and its menu: the menu still passes (my probe; on `f5daa150a` this probe failed — the repeat cleared the note — so fix 1 widens correctly).
- Fix 1, the Menu key's repeat after another key's down: the menu is eaten, because the last first-down was not the menu key — the rule's stated harmless side, not a fault (my probe).
- Fix 1, a Menu key pressed before the swallow began and released during it (Windows' menu at the key-up): its menu is eaten — the same on `f5daa150a`, harmless side, covered by boundary §5.3 ("known only by its key just before it"). Reasoned, not tested.
- Fix 2, a finger tap whose click comes a turn after its up, card raised at that click: the card takes the press as its raiser, the second tap at once leaves it up, the tap after closes it (my probe, fake timers).
- Fix 2, a mouse: the existing GUARD cases (raised at the click, at the down) pass unedited.
- Fix 2, a pen raised at its click, its double-tap: card stays up (my probe).
- Fix 2, a non-primary finger's up with a different id: renews nothing (my probe; it FAILED on `f5daa150a` — the old click/primary-up stamping — so fix 2 closes it). With a recycled id it does renew: F1.
- Fix 2, a primary press whose up never comes (cancelled), then a click with a count raising a card: no raiser, so a near press closes the card — the safe side (my probe; on `f5daa150a` the click stamped `end` and the card stayed up).
- Fix 2, a new primary press by another pointer: replaces `lastPress` with a new object; the raiser is held by reference, so nothing of the new pointer touches it (read, and the patch's A2 case).
- Fix 2, a click with no pointer up before it (O-R2's left click inside a held right press; any synthetic click): with `end` still null the click makes nothing live, so a card it raises has no raiser — the safe side. The app's own code dispatches no synthetic clicks (searched `src`, tests aside).

## Question 2 — did either change break what worked on `f5daa150a`?
- The patch edits no existing test — only adds (the A2 case, the new file). All 101 card tests pass; with the input window's ✕ card's own test files (`inpwin-unsaved-goes`, `inputskeys`, `msq-sqnlist-escape-over-input`, `batch2`) 11 files, 214 of 214 passed.
- "One double-click is one press": for a mouse (existing guards), a finger (my probes — raised at the down with the second tap on a new id; raised at a late click) and a pen (my probe) — all hold.
- A card raised at the press's down, up or click: down and click tested; up reasoned — the up's own listener stamps `end` and makes it live in the same handler, before React's.
- The input window's ✕ card (`useOffCard`'s other caller) reads the same tracker the same way; it is raised by the ✕'s click or the Escape key — neither path changed in meaning.
- The one break found: F1 (needs a browser that recycles touch ids).

## Question 3 — can the changed state outlive its moment or be fooled?
- `menuKey`: lives only inside one swallow, reset at each new one; a repeat no longer touches it; cleared by the menu it allows, any first key-down, and any eaten event. The only lingering case is §5.3's (a menu key whose menu never comes) — a decided boundary, the code as it says.
- `lastPress.id`: set once at the primary down, never changed; the raiser is a separate object from any later press. Fooled only by id recycling — F1.
- `end`: stamped only by its own pointer's up; can no longer be stamped by a click or by another pointer of a different id. Fooled only by F1.
- `live`: a click now re-lives only a press already let go; cleared by its zero-delay timer and any key, unchanged. A different pointer's click re-living an already-let-go press is §5.2's "live is timing" boundary; it cannot move `end`, so its window cannot grow.

# What I could not check
- Real browsers: whether his iPhone's WebKit (or any browser in use) recycles a retired touch pointer id for a later non-primary touch — F1 rests on it. jsdom has no layout and sends no real touch, double-click or context menu; every case here replays events in the order the plan's §4 measured.
- The Windows Menu key's real order when another key is pressed between its down and up (does its menu still come?) — the probe follows the plan's rule, not a measured order.
- A press whose let-go never comes at all in a real browser (no `pointercancel` either) — modelled with `pointercancel`.
- No walk was run; this is a code read with tests.

# Outside the brief
- None found.

# Tidiness note (the changed lines only; filed, not fixed)
- The tracker's `pointerup` listener is now a single long line doing three things (match, stamp, re-live); with F1's extra condition it would read better as a small named function, as `ended` was.
- The `click` listener's `else` branch now carries a different duty (re-live only, never stamp) on the same line as the keyboard-click test; the comment carries it — fine, but a reader must read the comment to see why click and up differ.
- No new helper duplicated; the page-wide tracker beside `ui/lastpress.ts`'s is the already-filed note, unchanged by this patch.

# Files I added to the copy (none committed)
- `raptor-port/src/ui/twofix-opus-read.test.tsx` — F1 (fails) and 8 probes (pass).
- `raptor-port/src/ui/twofix-opus-oldAskCard.tsx` + `twofix-opus-on-f5daa150a.test.tsx` — `f5daa150a`'s card code and my file run against it (F1 passes there; three probes fail there, showing what the fixes changed).
- `raptor-port/src/ui/twofix-opus-fixedAskCard.tsx` + `twofix-opus-with-fix.test.tsx` + `twofix-opus-withfix-askcard-*.test.tsx` — the one-condition fix and the card suite run against it: 110 of 110.
