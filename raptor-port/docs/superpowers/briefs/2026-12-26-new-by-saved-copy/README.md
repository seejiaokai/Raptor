# "New" by a saved copy of the day as you last saw it: a trial, not built (chat 600, 26 Dec 26)

[DRAFT-COUNT-HANDOVER]. His questions, 26 Dec 26: whether "new" can compare with what you saw before ("someone create a line then delete it. logically it should show nothing new"), and "Fable what do u think should be the way forward? remove new entirely?". A fresh Fable answered from two trials (`fable.md`, word for word); the trials and their tests are beside it as `.txt`, written against 9540e93caa, the app's code unchanged. Nothing here is a ruling. His own rulings on it: D4163 (compare, as "pending" does), D4161 (one shared record, no personal copies), D4162 (never slow), D4297, D4207 (dropping "new" switches the new "pending" on alone), D4567, D4580.

**The idea:** keep each person's copy of the day as they last knew it, refreshed at "Mark as seen" and, box by box, by their own saves, Undo and Redo; "new" is the "pending" comparison run against it. "N new" as tried in D4580 kept no copy and worked it out from the history's words, which is why it failed.

**Run again by the host, the same evening:** the 22 worked cases and the 18 of the other trial (counting the list's lines) all pass. Random sessions of the host's own seeds (5000 on, 6000 on):

| Kind of session | Readings | Hidden | Falsely new |
|---|---|---|---|
| The schedule's own boxes | 7,896 | 0 | 0 |
| Meetings, inputs and plans | 8,967 | 80 | 7 |

Fable's own figures: 21,900 with 1 hidden, and 12,453 with 88 hidden and 21 falsely new. A passing random test does not mean nothing was hidden: it writes the tally and passes; read `FABLE-COPY`.

**The three gaps, each needing a rule and a cure before any build:**
1. A meeting moved to another day: the copy stays with the old day. Shown by "GAP 2": Hunter adds a remark to Saber's meeting, Saber moves the meeting without having looked, and his remark is never new to her. It could happen on an ordinary day (the host's view).
2. A day with several plans: one copy is not enough.
3. An item someone else added, which you typed on without marking it, then deleted by them: nothing, where D3954 wants 1. Fable calls it rare; the host would not count on that, since the last try fell to a case of the same kind (your own work taken away by someone else).

**Not tried:** the copy saved and loaded again, speed at real size, withdrawals, OIL and warning lines, members, the week's number, the running app.

**Met on the way, not worked on:** a meeting's "filed" line stays on the day it was filed for after the meeting moves (D4079, ruled, not built).

## His own idea, tried on 26 Dec 26 (chat 606): the copy taken when you leave the day

Report: `chat-606-when-you-leave.md`; the sums, `chat-606-tally.txt`; the trial's files, `zz-idea*`. In short: right on the schedule's own boxes, plans and publishing (nothing hidden or false in 27,886 readings), wrong on meetings changed from another page (1,200 hidden, 2,249 false in 20,691); it takes in what others change while the day is open, and a glance clears it, against his D170. Nothing of it is in the release, and D4585 stands. The one choice that is his, a glance clears it or it stays until marked, chat 606 put to him. Answered 26 Dec 26: B, it stays until marked (D4586).
