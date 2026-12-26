SECURITY READER — D2826 ("Add a person" half typed at his own midnight move), blind read of the finished code in D:/rr/s2-218read-security

RESULT: no hole found.

I could not find any way, using only the app's own controls, for "Add" to put a man on a squadron other than the one the form was opened on. I also found none for adding anyone after the admin's right there has gone. And I found no way for the note to reach the wrong person. Following his D2955, a road that needs a change landing under him by hand (another session's write in the same tab, with nothing redrawn) is not a finding. The one such road I tried is recorded below as a remark only.

Read first, as point 3 of the brief asks (his D2956): the database step's platform section in the how-we-work guide, the data model's §11 and its 8 Nov 26 note, and the handover's §1–§2. Who may do what is decided by the app's own roles, inside the app. The database refuses nobody.

PROOF TESTS (run on this copy, one file each)
- The builder's test file for this change: 25 of 25 pass on this copy.
- My probes, all passing: C:/Users/User/AppData/Roaming/Claude/side-session-notes/local_5c1974eb-2398-4d3c-90ed-b7568f74a62b/a218/d2826read/security/zz-sec-d2826.test.tsx. Its run is zz-sec-d2826.run.txt and the observed values are in probe-log.txt, both in the same folder.
  - S1: Saber, a master admin, on 149 by a pick, with Bandit typed. His master mark is taken away under him with nothing redrawn, so his page would now read 142. He presses Add. The add is sent for 149 only and the door refuses it ("Only an admin can add someone"). Bandit is added nowhere. Before this change the press read the page's squadron again at that moment, so the same press would have made Bandit 142's. This change closes that.
  - S2: Hunter gets the D2826 note once. He signs out and Ranger signs in on the same browser. The note is cleared (made invisible) and not said again.
  - S5: Hunter on 149 by his Plan, with Bandit typed, picks 142. The leave guard holds the pick while the typed form counts, and nothing is sent. A hand-forced switch to the member view is refused by the test set-up's guard checker for the same reason.
  - S6: an honest add by a Plan holder on 149, after a plain midnight and a redraw, goes through: to 149, posted in on the new day (16 Jul).

EXPLICIT NEGATIVES (each place I pressed and found nothing)
1. Which squadron the add goes to: the press always names the squadron the form was opened on, never the page's squadron read again. The door then checks today's live right to add there (newHomeProblem → adminOfUnit), and the commit gate checks the new man's home again (homeUnitViolation). Any draw where the page's squadron, the squadron in view, the person signed in or his admin right there has changed closes the form, so it cannot be pressed. At a press with nothing redrawn the screen still shows the squadron the form was opened on.
2. His right gone with nothing redrawn — his Plan lowered (the builder's (d) test), the master mark taken (S1), his own move (tests 1–4): the press is refused. A move closes the form with the note and sends nothing; any other loss of right lets the door refuse in its own words, the form left as typed.
3. Quals' "+ Add person": an entry is taken only when no form is open. It is taken inside the page's one write per draw, so it cannot reopen a form closed on the same draw. Nothing opens without an admin right on the page's squadron, and a lapsed session opens nothing.
4. Escape, Cancel, the phone's back arrow and another Admin card:
   - Escape and Cancel only let the form go, with no note and no write (the builder's pin).
   - The phone back arrow and another Admin card only hide the page. It goes on judging while hidden.
   - The app has no browser-history back.
5. The note:
   - It is said once and holds only the squadron numbers and the callsign as typed.
   - It is never said where the signed-in person or his account changed, because that check comes before the move check.
   - It is never said for his own closes.
   - When the page goes, it is said only while he is still an admin in force, so it is silent after sign-out and in the member view.
   - It is cleared at every sign-in and sign-out, and Logout reloads the page anyway.
6. The Post in date: an unset box is worked out from today at each draw and sent as drawn. After a plain midnight with nothing redrawn the press is refused. With no callsign typed it falls to the door, which refuses a person without a callsign, so a stale date is never written.
7. Three pieces of open work at once: one batch, the pressed piece's words first, then the row, Give access and the add form, each once. Refuse on the waiting list now judges all three.
8. shutAdd, closeRow and closeGive called with no argument only let go their own piece of work: silent, nothing written, the rest left as it was (the builder's pin).
9. No new way to write: the door is the same function. It already took a squadron argument; passing it brings in the stricter "admin of that squadron" check and the same gate as before.

REMARK — not a finding (D2955 sets it aside, and it is older than this change)
- S3: another admin suspends Hunter's account in another session in the same tab, nothing is redrawn, and Hunter presses Add. Bandit is added. The door trusts the session's role until the app's next redraw turns the session off.
- No app control reaches this. Every write redraws first, and a posting at midnight runs only at the app's wake. Before this change the same press went straight to the door too.
- But the new comment above the press function (pressAdd in UsersPanel.tsx) says a lapsed session gets "the door's own refusal". That is not true today. The comment should be corrected, or a "session still his" check added before the door, if it matters before the database step.

SUMMARY
- No hole found. No findings.
- Remark, comment only, low: pressAdd's comment claims a lapsed session is refused by the door. It is not, on a road only hand-made code can take.