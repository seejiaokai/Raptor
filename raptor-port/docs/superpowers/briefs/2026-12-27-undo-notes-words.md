*Approved as drawn, 27 Dec 26 (D4614).*

Words reviewed on high thinking, one read. I read the code and pressed or ran nothing. No file was changed.

# (a) Rules to code from

**A note is: first sentence + middle + where to change it + tail.** The grey arrow says the same without the tail.

**1. Compare** each thing he changed three ways: before his change, after it, today. Compare what he sees on screen, never record ids. For where a squadron is, compare the place that counts from tomorrow.

**2. First sentence**
- Everything is as he wants it (Undo: as before; Redo: as after): "Already undone." / "Already redone."
- Anything else: "Can’t undo that, because you’ve … on 149 since." / "Can’t redo that, because you’ve … on 149 since."
- The "…" goes by the later change. Take the first that is true:
  1. "added a squadron"
  2. "changed a place": a squadron moved, or a place's name or time zone
  3. "changed the roster": a callsign, or a person added, archived, posted out, restored or deleted
  4. "changed access": sign-in, role, View, Plan
- The words are the same if he has since undone that later change.

**3. Middle.** Take the first that fits:
1. The man is deleted: one sentence replaces the whole note, tail aside.
2. The man was archived since, and the change was sign-in, role, View or Plan: "Can’t undo that, …" + "Ranger is archived now." Do not compare.
3. The change moved more than one thing, including rights the app ended with it:
   - All back: only "Already undone." / "Already redone."
   - Otherwise: the plain "Check …" line in the table.
   - A new sign-in counts as one thing, and so does an added squadron. A squadron moved to a new place counts as two.
4. The change was View or Plan, and he is a master admin now: "Can’t undo that, …" + the master admin line. Check this before comparing, because his View and Plan are gone from the records.
5. One thing: its **still** words if his own change stands (for Redo: if it is still undone). Otherwise its **now** words, whether the thing is back or is something new.

**4. Where to change it**, only after **still** words. Undo: "Change it back on [page]." Redo: "Change it on [page]."
- Leave it out if that page's own check would refuse him.
- If the callsign he wants is taken, say "Ranger is taken on the roster now." instead.

**5. Tail**, only when pressed, and only if the very next press takes that change:
- "Press Undo again for your older change: a day note."
- "Press Redo again for your newer change: a day note."

**6. Names.** Use the callsign he has today. Never print a sign-in name.

**7. Member view**, lit or grey: "Switch back to the admin view to undo that." / "…to redo that."

**8. An ended Redo**
- Ended by an access change on another squadron: its note once, then on the grey arrow.
- Ended by a new change on the same squadron: only "Nothing to redo."

# (b) The table

X is the value that stands. Y is the value he wants.

| What he changed | Still | Now | Page |
|---|---|---|---|
| View or Plan | Ranger still has View of 149. / Ranger still has no View of 149. | Ranger has View of 149 now. / Hunter no longer has Plan of 149. | Admin → Users |
| Between View and Plan | Hunter still has only View of 149. / Hunter still has Plan of 149. | Hunter has only View of 149 now. / Hunter has Plan of 149 now. / Hunter no longer has View or Plan of 149. | Admin → Users |
| Role, master admin included | Ranger’s role is still Admin. | Ranger’s role is Member now. | Admin → Users |
| Sign-in given (or his request approved), suspended or enabled | Ranger can still sign in. / Ranger’s sign-in is still suspended. / Ranger still has no sign-in. | Ranger can sign in now. / Ranger’s sign-in is suspended now. | Admin → Users. Undo of a sign-in given: "Suspend him on Admin → Users." |
| Sign-in name | Ranger still has the new sign-in name. / Ranger still has his old sign-in name. | Ranger has his old sign-in name now. / …the new sign-in name now. / …another sign-in name now. | Admin → Users |
| Callsign | The callsign is still Comet, not Ranger. | The callsign is Ranger now. | Quals. If he is archived: Admin → Users |
| A squadron's place, before and after the move | 142’s place is still set to East base, not Home base. | 142’s place is set to Home base now. | Admin → Squadrons |
| A place's name | The place is still called Main base, not Home base. | The place is called Home base now. | Admin → Squadrons |
| A place's time zone | Home base’s time zone is still Darwin, not Perth. | Home base’s time zone is Perth now. | Admin → Squadrons |
| A squadron added | Undo: 150 is still set up, and can’t be removed now. Redo: 150 is still not set up. | 150 is set up now. | Undo: none. Redo: "Add it on Admin → Squadrons." |

| Special case | Words |
|---|---|
| Several things, a man | Check Hunter’s sign-in, role, View and Plan on Admin → Users. |
| Several things, a squadron or place | Check the squadron and its place on Admin → Squadrons. |
| He is a master admin now (View or Plan) | Hunter is a master admin now, with full access. |
| Archived since | Ranger is archived now. |
| Deleted | Ranger has been deleted — that change can’t be undone. / …can’t be redone. (The app's own sentence, with a full stop added.) |
| Callsign taken (the ordinary refusal) | Ranger is taken on the roster now, so this can’t be undone. / …so this can’t be redone. |
| A squadron's move whose day has begun, Undo (not ended by a change elsewhere; if it is, the ended note is used) | 142’s move to East base has already taken effect, so it can’t be undone. Change it back on Admin → Squadrons. |
| The same, Redo: he undid the move before midnight | The day for 142’s move to East base has already begun, so it can’t be redone. Change it on Admin → Squadrons. |
| Fallback, if access changes get no Undo at all: pressed once, and grey | Access, callsigns, squadrons and places can’t be undone here. Check them on Admin or Quals. |

**The approved notes come out word for word:**
- 1a: "Can’t undo that, because you’ve changed access on 149 since. Ranger still has View of 149. Change it back on Admin → Users. Press Undo again for your older change: a day note."
- 1b: "Already undone. Hunter no longer has Plan of 149. Press Undo again for your older change: a day note."
- 1c: the same as 1b, without the last sentence.

**A Redo in full:** "Can’t redo that, because you’ve changed access on 149 since. Ranger still has no View of 149. Change it on Admin → Users. Press Redo again for your newer change: a day note."

# (c) What I changed, and why
- **Two forms for each thing, not four cells.** Undo and Redo share them. "Again" is folded into "now". The approved-words file gives "Hunter has Plan of 149 again." as an example, not a drawn note; it becomes "…now".
- **Eight reasons became four.** Archiving, posting out, restoring, deleting and renaming are all "changed the roster".
- **"Even though you undid it" is dropped.** The sentence is true without it.
- **"If that’s wrong, change it…" is dropped.** By then his own change has been replaced, so nothing of it is left to put right.
- **Several things in one Save** had six rows and now have one plain line for each page. It names View and Plan, so a Plan the app ended with a role change is not missed.
- **A squadron's move** had separate words for before, after and tomorrow. "Set to" is true on all those days.
- **Roles** use the Role box's own names. "Still an admin" was unclear for a man made a master admin.
- **"Not Ranger" and "not Home base"** tell him what to type back.
- **The fallback** is one sentence, not four.
- **The word "now" is not added to the approved tail.** It would not stop his next Undo taking back his repair.

# The two facts in the code

**1. Does Restore turn the sign-in back on? Yes, so it counts as an access change.**
- The Restore button on Admin → Users always sends a post-in date. That route enables his sign-in, whatever suspended it (`restoreBody` in `leavewar/sync.ts`, `enableForRestore` in `state/accounts.ts`).
- Archive always leaves the sign-in suspended, so the record does change.
- Fable's report says the opposite. It also says the Restore was recorded under the posting's command, and only the call without a date does that. So it most likely tested the Leave War's "Undo post out", which enables only a sign-in the posting itself suspended.
- A man with no sign-in: no access change, unless he comes back under another callsign.
- Judging by the records gets all of these right. Test through the button's route, with the date.

**2. Is "Ranger is taken on the roster now, so this can’t be undone." right every time? Yes, for everything he can do today.**
- If he renames either man on this squadron, that rename is the next thing Undo takes back.
- If he renames on another squadron, that ends this change.
- Redo is the same, so use "redone" there. The function is already told the direction but ignores it.
- **One catch:** this refusal is said at every press, so without the old advice he is stuck and his older changes stay out of reach. Only archiving or deleting the other Ranger frees it, which is no advice to give. The code's own meaning of "said once" is "nothing he presses clears it", and this now fits. I recommend saying it once, with the tail. That is an exception to section 16 point 7, so it is the host's call.

# (d) To tell the owner
1. **The order matters after note 1a.** If he changes it back by hand first, his next Undo takes back that repair, and the Undo of what he did on 149 ends too.
2. **Some things have no way back once ended.** An added squadron stays, a new place stays on the list, and a sign-in he gave can only be suspended.
3. **One access change on 149 ends the Undo of his access changes on 142,** even if he undoes it at once. Archiving, posting out, restoring or deleting a man with a sign-in there counts too. The Redo notes are new to him.

FIND 1 | TODAY | Saber (master admin) ; Quals and Admin → Users on 142 ; rename Ranger to Comet, add a person called Ranger, press Undo: refused with "rename one of them first" at every press, and older changes cannot be reached; rename the new man as told, press Undo: it takes back that rename instead (read in the code, not pressed; the wrong advice was already found by Fable)
HIS TO DECIDE: whether the approved note 1a keeps its last sentence ("Press Undo again for your older change…") where there is something to change back by hand first; I recommend keeping it as approved.
