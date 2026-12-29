# Whose click is it: the next round, if he says go (chat 648, 29 Dec 26)

**Wait for two things:** what his iPhone says (the page of six double taps: does `click` carry the finger's own number?), and his word. If his iPhone names its clicks, `owner()`'s guess is asked only by made-up clicks, and this may be closed as it stands.

**What it is:** `raptor-port/src/ui/presses.ts`, `owner()`: which press made a click the browser puts no name to. Why it matters: a click that finds no press is refused by nobody, so it may answer a question card that came up under the finger.

**What was tried, and how each failed:** three mends of a line each (every one broke on the next order of taps); then a fresh Fable's redesign, three steps that never mix (whose it can be; which are still owed a click, by time alone; which fits). Its test of 11,342 orders passes, but leaves out ("BEHIND") the very orders its second step cuts: a newer press that does not fit cuts off an older one that does.

**So, by D4597:** a fresh Opus and a fresh Astra, both on extra thinking, each design it blind to the other; the host picks, Opus builds. If that fails too: stop, and tell him.

**A thought for both, not a design:** the harm comes only where a click is matched to nothing or to the wrong press. Ask first whether the guess is needed at all: could a click with no sure owner be refused wherever something has just come up under it, and let through everywhere else?

## The tests that must pass (seen failing by the host on `c5e5b063b3`)

In `src/ui/presses.test.ts`, under "of several that wait near an unnamed click":

```ts
it('0.7 s apart on a busy page, the second 4 px aside', () => { tap(3, 10); clock += 700; tap(4, 14); expect([click(10), click(14)]).toEqual([3, 4]) })
it('0.7 s apart, two places 20 px apart', () => { tap(3, 10); clock += 700; tap(4, 30); expect([click(10), click(30)]).toEqual([3, 4]) })
it('three quick taps, the middle one 50 px aside, the last two heard late', () => {
  tap(3, 10); const t = clock; clock = t + 1000; tap(4, 60, { made: t + 300 }); tap(5, 10, { made: t + 600 })
  expect([click(10), click(60), click(10)]).toEqual([3, 4, 5])
})
```

In `src/ui/askcard-second-down-first.test.tsx`, with `Asks`: two taps on `del` at 100 and 104, 0.7 s apart, then the clicks at 100 (`del`) and 104 (`yes`), none named: the log stays `['ask']` (today `['ask', 'deleted']`).

**Astra's order, new with the redesign too, NOT yet seen by the host** (`D:/raptor-work/648/read/astra8-report.md`): the OIL question on Inputs → List, "Save" over an input's row; "Save" tapped twice while it is greyed out (0.4 s apart, the second 12 px aside), "Yes" chosen by the keyboard, then "Save" tapped twice: it saves once, and the second tap opens the row behind. A greyed button hears a press and makes no click, so two presses wait for ever. To add to `msq-input-answers-double-tap.test.tsx`; its cure: a press lifted on a button that is greyed out is told to the record as one that makes no click.

## The every-order test, made harder

"BEHIND" must leave out only taps a click truly cannot tell apart: the same target, and both within 2 px of the click. Two buttons 20 px apart, and a middle tap elsewhere, join the set. And one such pair must excuse only its own click, never the whole sequence (both readers).

## The reader's own cure (tried only by its reader, on a probe; not built)

Let the run end at the newest press that fits best, and walk it back over all the presses kept, not only those still in question. It put all 384 orders right and made none worse.
