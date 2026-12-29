# The Leave War grid goes blank for a moment on the way back from Approvals (28 Dec 26, chat 635)

Evidence for the backlog item [LW-APPROVALS-PHONE-FLAKE]. Found while mending a "flaky" test: the test is right, the app is not.

> **Corrected the same day by chat 642.** The cause is proved and is not Approvals: any jump to a month not drawn yet. The recordings below were made with the grid's scroll events held back, which no phone does; with them let through Chromium never showed the blank (0 of 100), Playwright's WebKit did (46 of 48 month presses, the roster folded). The account: `raptor-port/docs/handpass/2026-12-28-lw-grid-blank.md` §2.

**What a person does, on a phone:** the Leave War, Grid, a month far from the period's start; Approvals; another period picked in View and the first one picked back; OIL opened and closed; Grid.
**What he sees:** January's days, then the whole grid blank and striped ("not drawn yet") for about 0.05 to 0.3 seconds, then the days again. Nothing is lost and it ends right every time.

**How it was recorded:** the browser test "on a phone the grid shown again after Approvals draws the month in view by itself (his picture, 28 Oct 26)" (`raptor-port/e2e/leavewar.spec.ts`), its last two lines replaced by a recorder that writes down, at every frame for 7 seconds, how far the grid stands to the right, how many days and how many stripes are in view, and which months are drawn. GitHub's machines, Playwright's own image, the phone project, no retry.

| The app | Returns recorded | Went blank after showing its days | For how long | Ended whole |
|---|---|---|---|---|
| as it is on `main` | 40 | 37 | 70 to 303 ms, middle about 120 | 40 |
| its wake on being shown taken out (`kickFillRef.current()` under "SHOWN AGAIN" in `Matrix.tsx`) | 40 | 40 | 48 to 311 ms | 40 |

One recording, the app as it is (times from the press on Grid):

```
  12 ms  hidden still                       drawn: Jul to Dec 27
 351 ms  351 days in view, no stripe        drawn: Jan to Feb 27   (at the left end)
 945 ms  no day in view, 29 stripes         drawn: Oct 27 alone    <- blank
1248 ms  351 days in view, no stripe        drawn: Jan 27
1458 ms  351 days in view                   drawn: Jan to Feb 27, then a month at a time
```

**What it says of the cause (read from the recordings, not proved):** the grid is brought to the new period's first month as it is shown (the jump asked for while it was hidden, [LW-APPR-PERIOD-LANDING]). A moment later something draws the month he had left, October, in place of the months on screen, and the view-first step then draws January again. The leads are the two things that still know the old month: the reading of the view taken before the jump, and the month kept while the grid was hidden.

**The test itself:**
- It goes red when its look falls into the blank moment: 4 of 40 on `main`'s version, 6 of 40 with the page slowed three times. All its red runs on GitHub since 19 Nov 26 say the same, "drawn days in view: 0".
- A mend that waits for the days and the stripes together and then looks once more fails as often (5 and 10 of 40), so it was taken back. A wait past the blank moment would only hide it.
- It no longer holds what it was written for. With the wake taken out, all 40 returns still ended with every day drawn, since the jump draws the months by itself. The wake needs a test of its own: a return with no other period picked, the view on a far month.
