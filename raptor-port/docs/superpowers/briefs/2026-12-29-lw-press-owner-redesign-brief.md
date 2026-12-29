# Whose click is it: the next round, if he says go (chat 648, 29 Dec 26)

## His iPhone's answer, and what to build now (29 Dec 26, afternoon; his choice: "fix the gap first")

**Measured on his own iPhone** (iOS 18.7, the test page opened inside the Claude app, not Safari itself; six double taps on the ✕, all six alike):

| | Rounds 1, 3, 5: page busy 0.4 s at the first press | Rounds 2, 4, 6: page busy 0.7 s after the window went |
|---|---|---|
| order heard | down ✕, up ✕, down ✕, up ✕, click ✕, window gone | down ✕, up ✕, click ✕, window gone, down day, up day |
| second press's stamp before it was heard | 296, 276, 268 ms | 632, 622, 616 ms |
| first click heard after its press's lift | 398, 389, 374 ms (stamped when heard) | 27, 26, 28 ms |
| second click | none | none |
| the click's name | kind `mouse`, number -1280703345, -1280703341, -1280703337 | kind `mouse`, number -1280703343, -1280703339, -1280703335 |
| its press's name | kind `touch`, THE SAME NUMBER | kind `touch`, THE SAME NUMBER |

So each touch has a number of its own and its click carries it, called a mouse's. `names()` in `src/ui/presses.ts` asks for number AND kind, and `byName` in `owner()` asks for a click of kind touch or pen: on his phone the number is thrown away and the guess is asked. The test browser of Safari's kind (number 1, always) does not show this.

**To build (the host's design, not yet built or read):** a click whose number is a waiting finger's or pen's is that press's, whatever kind the browser calls it. The guess stays for a click whose number no press had. It is no fourth mend of the guess: it takes the guess away where the browser says the answer.
- **Failing test first,** from the table: fingers -11 and -13, clicks of kind `mouse` with those numbers; the "0.7 s apart" and "50 px aside" cases below and the card's; and rounds 2, 4 and 6, where the second press never makes a click and must be given none.
- **Must stay:** a real mouse beside a finger; a number used again later; the test browser's number 1; a press the app ate or refused; a copy (`samePress`).
- **Look at every other place that asks a click's kind:** `ageOf` and the line after "passed over" in `presses.ts` (both use `names`); `ui/AskCard.tsx` about lines 171 and 274 (`pointerType` against the press's kind); `gridguard.ts`; `textedit.ts`.
- **Then:** `main` in first (1099 clashes, in notes alone), a fresh Astra and a fresh Opus on this change alone, the bug check sized by its order, GitHub's full check, his look, his "merge live". If the readers find the same fault again WHERE THE NUMBER IS GIVEN: stop, tell him (D4597).
- **What is left after it,** for browsers that give no number: the rest of this page, a job of its own, low; say so to him.

## The rest: the guess itself, only if it is taken up later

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
