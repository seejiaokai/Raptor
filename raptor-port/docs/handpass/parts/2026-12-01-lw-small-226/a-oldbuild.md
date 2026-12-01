WALKER A FOLLOW-UP — the old build on port 4227. Both behaviours are on the old build too, so neither comes from tonight's change.

The served bundle is assets/index-DqXSy5nh.js, which matches the only index script in C:/Users/User/projects/Raptor-lwday/raptor-port/dist/assets. I did not touch port 4226, and every script and browser I started is closed (none still running).

All pictures are under raptor-port/docs/img/handpass/2026-12-01-lw-small-226/a/mid-old/.

**1. Does the ringed date heading stay on Tue 1 Dec after midnight with no reload? YES, on the old build too (desktop).**
- The clock was set to Wed 2 Dec 00:00:20 with the page open. 65 seconds later the ring was still on Tue 01. After a further 10 minutes on the page's clock, with Grid pressed again, it was still on Tue 01.
- After a reload on Wed 2 Dec the ring moved to Wed 02 — the same as on the new build.
- Pictures:
  - A10-desktop-07-before-midnight.png
  - A10-desktop-08-after-midnight-grid.png
  - A10-desktop-09-after-midnight-10min.png
  - A10-desktop-12-after-reload-wed2.png
- I used the same set-hours LL, 09:00–13:00 on Tue 1 Dec, because the Inputs form files it the same way on the old build.
- Two expected differences, not faults:
  - The old build counts that leave as a whole day: Days taken LL went from 5 to 6, and the script's half-day check failed on that.
  - The old build's period list puts "+ New period" last, and the script's list check failed on that.
- No page errors.

**2. Does a press on the empty page outside an Inputs window leave it open? YES, on the old build too (desktop).**
- Saber filed an ordinary whole-day LL for Ranger on Thu 3 Dec and opened it again from its line on the Inputs list. A press on the empty page at 30,432 left the window open.
- Pictures:
  - oldwin-02-inwin-open.png
  - oldwin-03-after-press-outside.png

The new script for this follow-up is raptor-port/scripts/handpass/lws226-a-oldwin.mjs. The A10 run used the existing lws226-a-midnight.mjs with the port set to 4227.