# Security read — a fresh Opus reader, blind to the other readers; read the exported copy D:/raptor-work/346/rc of commit 98a2d43b7 (scope: .read/scope.patch, nine commits); started 11 Dec 26 by chat 346; its proof tests moved to reads/proofs/ when it finished.

Security read of the D3459 sign-out wait, the late document warning, and the per-person changes counts. I stayed inside D:/raptor-work/346/rc. No handoff block or walk report came into my context, and I had no compaction.

## Finding 1 (the one hole, medium): signing in during the new wait cancels sign-out's reload for good

**Setup.** A 142 admin attaches a photo whose save hangs or is refused. He signs out at once. A 149 member is at the same computer. The admin's squadron Tracker is already loaded on the page, which it is once anyone has opened the Tracker tab.

**Action.**
1. Sign-out ends the session. The document write still counts as a waiting save, so the reload is owed.
2. At 3 s (DOC_PUT_LIMIT_MS) the warning appears on the sign-in screen and the write stops counting.
3. `onSavesLanded` then calls `reloadOnceRead`. That sees the note still up and waits for the note's time on screen: about 6 s for the warning's words, up to 12 s with long file names.
4. The member signs in during that wait, through the ordinary sign-in form.

**What the wrong person gets.** When the timer fires, `SESSION` is set, so `reloadOnceRead` returns and never schedules again. The reload never comes while she is in. She works on a page that still holds the last person's squadron in memory. By the code's own account (tracker/storage.js `rebindStorageUnit` returns 'kept', and the comment in logout.ts) that means:
- 142's Tracker stays loaded for the life of the page: its course, chart, student and grade lists and its records. It is readable by a 149 member, with writes refused by the gate's 7f.
- Plus whatever else the sign-out reload exists to clear ("the other units' saved weeks and planning calendars kept this session, every screen's own memory").

This is the exact leak the batch-1 full check fixed with the reload.

**Why it is new or wider.**
- Before this change, with no save waiting, the reload came at once, with no gap at all. Now any note raised after `resetSession(null)` opens a gap. `zz-proof-security-1` shows it: a warning raised during `flushSaves`, nothing waiting, the next person signs in at 2 s, and there is no reload in 60 s. The old code gave `['flush','reload']` immediately.
- In the document case the gap used to end at 3 s, when the owed reload fired the moment the write was let go. It now runs about 3 s plus the note's time.
- `zz-proof-security-2` shows both sides with the real `docAdd`/`docBoot` path:
  - Sign-in at 5 s: no reload ever.
  - Control test: nobody signs in, and the reload comes after the note's time.

**Cause.**
- `raptor-port/src/ui/logout.ts` `reloadOnceRead`: the wait is spent on an un-reloaded page where the sign-in form works, and a sign-in during it drops the reload.
- Unlike the older owed path, there is nothing to protect here: no save is waiting, so reloading at sign-in loses nothing.
- The test "D3459: someone signing in while the warning is read is never signed out by it" pins the skip in place as intended behaviour.

**Fix steps.**
1. In logout.ts, keep the wait's timer in a module variable `NOTE_WAIT: ReturnType<typeof setTimeout> | null`:
   - Set it where `reloadOnceRead` calls `setTimeout`.
   - Clear it to null first thing inside the callback.
2. In logout.ts, export:
   - `reloadHeldForNote(): boolean`, returning `NOTE_WAIT != null && !SESSION && !saveWaiting()`.
   - `reloadNowForSignIn(): void`, which does `clearTimeout(NOTE_WAIT); NOTE_WAIT = null; reloadPage()`.
3. In `raptor-port/src/ui/Login.tsx` `submit`, before `signIn(...)`: `if (reloadHeldForNote()) { reloadNowForSignIn(); return }`.
   - The page reloads to a clean sign-in screen and the person signs in there. Their typed password is not carried; the browser's own password filler refills it.
   - The warning's reader has left (someone else is at the keyboard) and D3459 forbids showing it to them anyway, so cutting it short loses nothing. No new element appears on screen, so D3459's "nothing new on screen" holds.
4. Do not carry the sign-in across the reload in sessionStorage. A "verified" token there would be a way to sign in without a password.
5. Replace the test "someone signing in while the warning is read is never signed out by it" with these two:
   - (a) Sign-in pressed during the wait: the reload runs with nobody signed in, and `SESSION` stays null.
   - (b) The older owed path is unchanged: a save still waiting, someone signs in, no reload.
6. Optional, his call: the older owed path (a text save still failed) keeps its accepted gap. Name it to him as the one place the next person can still get the last squadron's Tracker.

**Stretching the wait.** Every note raised during the wait re-arms it, because the timer re-reads `toastLeftMs`. The sign-in form shows its errors inline rather than as notes, so a person at the sign-in screen cannot hold it open. Holding it only matters together with signing in, which Finding 1 already covers. A reload while someone is signed in never happens: `SESSION` is checked at every step, before every `reloadPage`.

## Explicit negatives

**Area 1, sign-out wait (apart from Finding 1).**
- A sign-in during the wait still goes through `resetSession`, which:
  - clears the note and its screen-reader copy (`clearToast` through the 'session' view reset), so the next person never reads the warning on their own screen;
  - clears the Undo list (`endUndoSession`, D148);
  - closes every open window (the 'session' reset list);
  - ends the Tracker's session and puts the unit back home.
- While nobody is in, there is nothing to undo or open, and pressing Undo does nothing.
- A file held only in memory stays openable only through a row the next person may already read: no permission is crossed.
- A failed save inherited through Retry predates this change and is unchanged by it.

**Area 2, late document warning (`docs.ts` `docAdd` and its "who is in" check).**
- Every path that can fire after the uploader leaves goes through `fail()`, which checks who is signed in now: the write-wait timer, a late refusal, and a failed pick write via `docPick`'s `onLost`. The note is said only when nobody is in, or when the same person is in.
- The immediate paths (drawer still opening, drawer failed) fire while the uploader is signed in.
- `docPick`'s late note names other files and refused files only from the same pick, and only once `fail()` has passed the who check.
- A note shown on the sign-in screen is cleared when the next person signs in.
- "Who" is `SESSION.user`: the account id, or `principal:<name>` for switched-off and waiting sign-ins. These are unique per sign-in, so a switched-off or pending person who signs in is also not shown it.
- The member view and a role change keep the same `user`, so the same person is still told.
- An account moved onto another person record keeps its `user`. Its holder is still told, but that is the same person at the keyboard, not a leak.
- The warning cannot appear more than about 3 s after the upload plus the note's own time.

**Area 3, changes counts.**
- Step ids are `<page life>.s<seq>`. The command number never resets within a page life, and the Undo list and fold map are cleared at every sign-in (`endUndoSession`). So one person's Undo line can only name their own steps, even when two people use one page without a reload.
- `TURN_STEP` is cleared at the end of each turn, so it cannot cross a sign-in.
- The new loop in `logReversed` matches only those step ids.
- "New to you" netting runs over the viewer's own new lines (`isNewToMe`, which reads only their own seen record). The memo key includes `me()`, so one person's seen marks cannot reveal, hide or change another's new counts.
- The netting and the undone set are the same shared truth for everyone, as D3462 intends.
- `chgDayHasLines` reveals nothing: no viewer filter applies to the changes window's lines, and the space it keeps is hidden.

**Hardening note (not a new hole).** Saved Undo and Redo lines are trusted for their `steps` whoever wrote them, and the history write guard (`perms.ts` `elogWriteProblem`) does not check a line's `pid` or `steps`. A line forged in the saved record could hide another person's standing change from the counts and the new-to-you dots. Before this change, a person with rights could already delete history lines outright, so this adds no new power.
- Cheap belt for the database step: in `changesmodel.ts` `undoneSteps`, map each step to the `pid` of its Undo line.
- In `netRows`, drop a line as undone only when `r.pid` equals that `pid` (D148: an Undo reverses only your own).

**Proof tests (in the copy, both pass):**
- `D:/raptor-work/346/rc/raptor-port/src/zz-proof-security-1.test.ts`
- `D:/raptor-work/346/rc/raptor-port/src/zz-proof-security-2.test.ts`
