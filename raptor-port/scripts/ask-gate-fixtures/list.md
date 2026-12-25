# A short copy of docs/cannot-happen-today.md, for the tests

## Part 1. What nobody can do today

| Name | Nobody can | Why, and where it is stated | Gives it away | Ends when |
|---|---|---|---|---|
| `others-change` | have another person's change arrive while they are signed in. **Can be met today:** one signs out, the other signs in | one browser holds the whole app | `another/other/second person's/admin's/man's change/edit`, `arrives while his/her list/undo` | [DB-STEP] |
| `man-moved` | move a man from one squadron to another | no screen does it (D2243, D2265) | `moves/moved to 149/142`, `becomes 149's/142's`, `moveman` | [XFER] |

## Part 2. What he has ruled that is not built yet

| Name | He has ruled | What the app does today | Ends when |
|---|---|---|---|
| `undo-inputs` | Undo and Redo reach only the squadron in view; the grey arrow says where his other steps wait, on a phone in a passing note, and there they are again once that squadron is picked (D2593, D4248) | a change to an input is offered to Undo whichever squadron is picked | [UNDO-REFRESH-ANSWERS] 2 (on `claude/msq-guard-496`) |

## The test that holds each line

| Name | Test file | Title |
|---|---|---|
| `others-change` | `src/here.test.ts` | `here` |
| `man-moved` | `src/here.test.ts` | `here` |
| `undo-inputs` | `src/here.test.ts` | `here` |
