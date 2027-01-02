# The question to him, 1 Jan 27 (chat 725, [EVENT-WINDOW-LEADS] 45 and 57, pull request 1122; D4856: the same fault after a Fable's redesign, so a simpler way)

The page: https://claude.ai/artifact/5XwJXTQhi1NbKxsybdYo5M, version 1798806781-f719, kept here (`index.html`, `img/`). Cleared by a fresh Opus as P-0963e251. The same question and its three choices stood in the chat's message.

**Question 1. When an old PH and a new PH stand on next-door days, may the app treat them as two events?**

**HE ANSWERED A, 1 Jan 27, about 20:50, to chat 725, whole: *"As recommended"*.** Recorded as D4971.

## All he was told of A
- "Yes, as two events." The Events list shows a line for each, so he opens and changes one at a time. The new PH made Work: only its own day changes, the old one stays a public holiday.
- A new PH laid over an old one (Mon 16 to Fri 20 over Wed 18) goes on the Event 2 row, the amber line saying so first. "This changes one thing I told you on 31 December: that a PH already on one of those days stays one event with the new one. With A, an old PH and a new PH stay two."
- The cost: such a holiday can show as two lines, or on two rows. To make it one again, he deletes the old one and makes the new one longer. "The same happens with a PH where you picked the kind under "Other…" and also typed its "On grid" letters yourself." A day with PH on two rows still counts as one public holiday.
- In a trial copy, the five ways the checker had found left the old holiday as it was each time. The cause: the app joined two events that look the same, one standing on its own, the other following the new preset.

## What he did not take
- **B:** no new preset may use the name of events made earlier. Told: "Holiday" could not be changed back to PH but by Undo, and "Reset to standard" would be refused too.
- **C:** keep them as one event; a fresh Astra designs a third fix.

## For whoever builds A
1. `alone.mts` here is the trial's exact text: an event stands on its own where a kind AND letters are written on it. Two days, or an event and the bar or repeat laid over it, are one only where both stand on their own or neither does, beside the same name, and the same kind and letters as shown. Four places: `engine/eventlist.ts sameDay`, `state/store.ts eventPlan` (the same event on that row; and its name compared without capitals), `sync.ts holidaysIn`.
2. The redesign of the Save stays (`../../superpowers/briefs/2027-01-01-preset-keep-redesign-fable.md`).
3. Failing tests first, from the sheet's T1 to T6 (`../../handpass/2027-01-01-event-over-event.md` §7, "HELD A THIRD TIME").
4. It holds for every preset, not PH alone, and for a day's word and a merged bar alike.
