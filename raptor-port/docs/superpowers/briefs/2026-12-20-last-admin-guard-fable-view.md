<!-- Chat 486: the same Fable on his guard-rail idea for the last admin, 20 Dec 26, as handed back -->

**Recommendation: his guard rail, with the replacement made admin at once (G2). Keep the wait underneath as a hidden safety net.**

**Which is harder, which breeds more bugs**
- **Wait (W):** already built, nothing to add. But it leaves a man who is "gone" yet signed in with full rights, and that odd state has already caused faults (the crew lists, the count dispute).
- **Admin on the posting date (G1):** hardest and most bugs. The app has no "admin from a future date" today; a role always starts the day it is given. It needs a new saved pick, a place to see, change and cancel it, the app making him admin by itself on the day, and rules for a pick whose man leaves first.
- **Admin at once (G2):** middle. It reuses "make an admin", which exists. The two overlap until the date, which is what a real handover looks like.

**What must be built for G2**
- The Post out sheet asks "who takes over?" when he would be the last admin.
- The last-admin check must learn to read postings saved ahead. Today it does not. With two admins, where the first is posted out from the 17th, the second can then be made a member, suspended or posted out from the 20th, and nothing refuses.
- Once it reads them, every case you listed is refused at the moment it is tried, with a dated reason: the replacement posted out, moved, suspended, archived, deleted or made a member, the date moved earlier, or Undo of making him admin.
- Undoing the post out leaves an extra admin, which is harmless.
- Posted out from today works the same way, in one save.

**Cases the guard cannot settle by itself**
- **Nobody else has a sign-in:** the sheet must say "give someone a sign-in first".
- **A Plan holder from another squadron posts him out:** refused, since he may not make an admin there. A master admin may pick.
- **SANS posting:** no guard needed; his sign-in and admin role stay.
- **The only master admin:** as far as I read, a posting can archive him and leave no master admin. That is a separate question, tied to what a master admin is for.

**Why the wait stays**
After the database step a change can arrive from outside the app's screens. The wait costs nothing to keep and should never be seen in normal use.

**Cost and rulings**
- High-risk permissions work, with new words and a picker drawn first.
- The replacement has full rights early.
- It changes D306: the posting is refused until a replacement is picked, where today it is warned and then waits. D4247 then applies only to the safety-net case.

**His sentence reads three ways; ask him**
- (a) "replacement admin" was a slip for the outgoing admin, who can change his pick until the date. This fits either design.
- (b) Literally, the replacement can pass it on himself, so he already has the power. That is G2.
- (c) "And when the replacement becomes an admin" is him asking whether it is at once or on the date.

**Checked (read in the code, nothing pressed)**
- The last-admin check reads no postings.
- A role is always given from today.
- Role changes are inside Undo; postings are outside it.
- The Post out sheet only warns.
- A SANS posting leaves the account untouched.

**Not checked**
- Whether an admin can save his own posting.
- The bulk Post out sheet.
- The only-master case by pressing it.
- Database-step behaviour.
- Chat 486's unmerged work.
