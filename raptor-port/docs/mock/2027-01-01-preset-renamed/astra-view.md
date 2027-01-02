> What should happen to events when their preset is renamed? (chat 722, 1 Jan 27)

## 1. My pick

**A. Every saved event keeps its name, kind and letters until an admin deliberately changes that event.**

## 2. Why

You originally described presets as templates, and that is how I would expect them to work.  
Renaming a template should never cost someone a day of leave.  
B prevents that mistake, but a holiday from three years ago could stop you tidying your presets today.  
C lets an innocent rename change people's leave balances without warning.  
My worry with A is that correcting a mistake across many existing events becomes more work.

## 3. The strongest case against A

Suppose you entered 20 holidays for next year and then realised you had given their preset the wrong kind. Changing that preset once could correct all 20 today. With A, you would have to correct the events separately.

That is a genuine disadvantage. I would still choose A. Changing 20 existing events should be a deliberate action where you know which dates you are changing.

**I would apply A to changes of kind and letters too.** Otherwise, renaming PH would be safe, but changing its kind could still cost people leave.

## 4. For the builder

**First failing test:** Save PH on Monday to Friday using Repeat each day, with ordinary LL on Tuesday. Open Monday, rename PH to Holiday, leave the name box, then check Tuesday's balance **before pressing Save**. It must remain unchanged. Save Monday, reopen it, extend it across the week and reload. All five holidays must remain together on Event 1, with no amber warning and no duplicate.

The following are grounded in the code I read. The expected outcomes are my proposed tests, not results from running them.

| Trap | Starting state and presses | What the test must prove |
|---|---|---|
| Other years and rows | Put PH on several rows, including a merged bar and another year's Leave War. Rename through Settings → Events → Edit presets. | Every existing event survives in that squadron. Another squadron is untouched. |
| Lost letters | Save Off day with its standard OFF, and another with custom letters. Delete or rename its preset. | OFF stays OFF, rather than becoming OD. Custom letters stay intact. |
| Reset | Create a custom public-holiday preset, use it, then Reset to standard. Also try a standard preset whose kind was changed. | Both events retain their previous meanings and letters. |
| Reusing a name | Save a note called Polling Day. Rename PH to Polling Day. Later recreate PH as a working event. | The note stays a note. The original holidays remain holidays. |
| Mixed sources | Make Wednesday PH through Holidays, then repeat PH across the week through Leave War. Rename the preset. | Both lists still recognise the holiday. The week remains together without losing Wednesday's meaning. |
| An open event | Pick Off day, enter Edit presets, delete PH above it, press Done and Save. | The event saves as Off day. A separate existing fault can currently make this No Leave. |
| Genuine clashes | Extend a holiday over a genuinely different event, then try with every row occupied. | D4950 still protects both events. A full grid refuses the save. |
| Undo and earned leave | Rename, Undo, Redo and reload. Include a published holiday with earned OIL. | Each preset change is one reversible action. Leave charges, published OIL and holiday notifications remain unchanged. |

**The important design point:** Save the event's actual meaning and letters when it is made. Preserve existing events using their meaning immediately before a preset changes. A note must be able to remain a note even if someone later creates a matching preset.

Two earlier decisions need revisiting:

- **D4744, D4831 and D4832.** You approved warnings when a preset change creates public holidays on published days. Under my wider A, changing presets could no longer create those holidays. Those particular warnings become unnecessary. The warnings for actual holiday changes, moves and imports stay.
- **D645 and D4950 stay.** Short forms, editable presets and protection against overwriting another event all still make sense.

Some existing tests deliberately expect old events to follow preset changes. These would need an explicitly approved reversal, particularly `eventsheet-presets.test.tsx:218–223` and `eventshort.test.tsx:67–72`.

**Suspected risk requiring a test:** Saving the old letters separately could split a previously continuous event into several entries. `engine/eventlist.ts:37–40` compares the letters stored on each day, even when the letters displayed are identical. Check both the Events list and Holidays list before and after conversion.

## 5. Corrections to the brief

The main example is sound. Four qualifications matter.

- The rename takes effect when the name box loses focus. Monday temporarily loses its holiday status too, until its own Save restores it. `ui/EventSheet.tsx:301–305,366–372,496–500`.
- Losing PH does not always cost a day of leave. Weekends, another holiday on the same date and the pilot's 15-day charging rule affect the result. `engine/eventdefs.ts:184–188`, `engine/charge.ts:218–238`.
- OIL already earned from a published schedule does not disappear immediately. Republication determines the change. `sync.ts:2674–2694`.
- Event 2 is used only if it is free across every selected date. Otherwise another free row is used, or Save is refused. `state/store.ts:5129–5139`.

I found D643 in the decisions archive, superseded by D645. I read both in full.

## 6. What I did not check

I read the requested code and all eleven rulings, plus the relevant holiday, OIL and existing test logic. I used the exported copy. I did not encounter the other chat's recommendation, although the backlog mentions that A would also fix the OFF-to-OD problem.

**Rulings:** None new. This is my recommendation only.  
**Not checked:** No running app, pictures, tests, actual balances or saved-data conversion. No files changed and no helpers started.

My answer to the brief's last sentence is **yes — an event is what he made it until he changes it himself.**