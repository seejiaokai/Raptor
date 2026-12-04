# Fable's review of the "Lock typed balances" words (round 8d)

Read: the design guide's §1, §1a, §1b; the full rows of D3260, D3261, D3262; the two earlier reviews (r8b, r8c); the
word list's lines for LVE, Official bal, INCL. CARRIED FWD / CARRIED and Lock for members; the lock contract's
"Locked by admin" wording. Seven keys kept, three changed.

## Final words, key by key

| Key | Final words | Result |
|---|---|---|
| btn | Lock typed balances | kept (his D3261) |
| btnPhone | Lock balances | kept, see reading 4 |
| cfFirst | Nothing locked yet. Type carried forward, or 0 if none. | changed |
| q | Lock LVE 24 (incl. 0 carried) and CCL 5? | kept |
| sub | Only an admin can change them after. | changed |
| yes | Lock | kept |
| no | Don't lock | changed |
| fixed | Locked. Only an admin can change it. | kept |
| rowLock | Lock for Ranger | kept |
| rowUnlock | Unlock for Ranger | kept |

## The changes

1. **cfFirst.** Swapped "Not" for "Nothing".
   Why: "Not locked yet" at the carried-forward box reads as "this box is not locked". The fact he needs is that the
   press locked nothing at all, CCL included. Same length. "yet" stays: it says a second press will work.

2. **sub.** Cut "Once locked," (said twice: the question one line above already says "Lock", and the button under it
   says it a third time). Added "after" at the end, which carries the "once" (the link is the draft's own, nothing new
   is claimed). 8 words become 7.

3. **no.** Swapped "Keep editing" for "Don't lock".
   Why: "Lock" / "Keep editing" is not a pair, the two buttons name different things. "Lock" / "Don't lock" is the same
   words turned round, and it is the shape the app's other questions already use ("Don't file", "Don't add"). "Editing"
   is also not this page's word: he types figures. A close call: "Keep editing" is friendlier and was the earlier
   review's pick, so it is his to take back if he prefers it.

## Kept, with the check made

- **q.** It names exactly what this press locks: each kind by the app's own name with its figure, and the 0 carried in
  brackets, which echo the page's own heading (INCL. CARRIED FWD, CARRIED on a phone). The brackets say what the word
  before covers, which the guide allows. Check in the picture that it still reads on one or two lines with all six
  kinds listed.
- **fixed.** One done thing, then the one fact. "it" is the box the tag hangs from.
- **rowLock / rowUnlock.** They pair with each other and with the switch "Lock for members", as r8c chose. Heard
  alone by a screen reader, "Lock for Ranger" does not say what is locked; "Lock Ranger's balances" would, at the cost
  of the pairing. Left as is, named here for the builder.
- **btnPhone.** Not measured: nobody has yet checked whether "Lock typed balances" fits the 402-wide bar beside two
  tabs and the search button. Measure the box before using the fallback (the guide's §1a test 1).

## Readings the words would settle (named, not settled)

1. **An empty carried forward stops every kind from locking.** cfFirst says so ("Nothing locked yet"); the brief
   gives it as how the app works, but I found no ruling of his for it (r8b's reading A). If CCL should lock anyway,
   the tag is wrong.
2. **"Only an admin can change them" (sub and fixed).** Two cases the words pass over: (a) by D3260 an admin can
   unlock him, and then he changes them himself, so strictly it is "until an admin unlocks you"; (b) whether his own
   lock holds while "Lock for members" is off (r8b's reading D), and whether an admin's unlock undoes his own lock or
   only the switch's (r8c's reading A). The words read true under "his lock always holds until an admin acts". Not his
   ruling yet.
3. **What the question lists.** Only the figures this press locks, and the carried figure even at 0 (r8b's B and C).
   Still readings.
4. **btnPhone drops "typed".** That is the word he chose the button for (it says empty boxes stay open). On a phone
   the question card's list then carries that fact alone. D3261 records "Lock balances" as the agent's reading, not
   his.
5. **The row padlock.** Three things D3262's row marks as the agent's readings, which the names take for granted:
   it shows only while "Lock for members" is on, only to an admin, and acts at one tap with Undo and no question.
   One more nobody has ruled: when the admin locks Ranger from the row, which line Ranger sees on tapping a box,
   "Locked. Only an admin can change it." or the switch's "Locked by admin".
