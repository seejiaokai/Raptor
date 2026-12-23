# A waiting browser test can jam the PC — [PC-PLACES-JAM] (chat 528, 23 Dec 26), not fixed

Where: `raptor-port/scripts/pc-browser.mjs`, `pc-places.mjs`, `gatelock.mjs` (`[PC-PLACES]`, D4020, D4021, D4030, D4032), by the route of pull request 1036. The first half is filed at the end of
`[CLOUD-WALKS-2]` in `OUTSTANDING.md` on the unmerged branch `claude/cloud-walk-scores`; the jam: `OUTSTANDING.md` [PC-PLACES-JAM].

What happened:
- 01:40: `node --import=file:///C:/Users/User/projects/Raptor/raptor-port/scripts/pc-browser.mjs --test raptor-port/scripts/limits/security-read-408.test.mjs`. Its browser test has a 12-second limit.
- The place came after about 72 seconds (a heavy check was running). The test had timed out. The browser opened all the same, 01:41:37, and nothing closed it: the test sets up its clean-up only after the launch returns. `node --test` never ended; the place stayed booked and refreshed.
- 01:45: the next heavy check took the lock and waited for that browser until chat 528 stopped its own run, 02:06. Other chats queued behind it. `gatelock.mjs status` said "waiting: drain (1 min)" all along.
- After the stop, the dead booking still blocked until its 15-minute expiry.

What a fix must do:
1. A failing test first, no real browser: a launch whose wait outlasts its test's limit leaves no browser open and no place booked.
2. Book the place before the first test starts, or give the launch up with a plain error after a short wait and never open a browser after that. Weigh freeing a booking at once when its process is provably gone (id and start time), never a live one.
3. `status` gives the true length of a drain wait and names the booking it waits for.
4. `raptor-port/docs/shipping-steps.md`, "One `node --test` file that could open a browser", brought into line.
