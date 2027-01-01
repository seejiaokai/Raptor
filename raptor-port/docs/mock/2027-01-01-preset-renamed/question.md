# The question to him, 1 Jan 27 (chat 722, [EVENT-WINDOW-LEADS] 27, 28, 42, pull request 1122; D4856: the same fault after a Fable's redesign, so a simpler way)

Picture: `holiday-on-two-rows.png`, three screens of the real app on a phone, cut to the Event rows and marked.

**When it happens:** Saber (142's admin) has PH on Mon 16 to Fri 20 Nov. He opens Monday, presses "Edit presets", renames PH to "Holiday", and saves. Later he opens Monday again and makes it Mon to Fri.

**What goes wrong:** the rename makes every event that got "public holiday" from that preset stop being a public holiday, and nothing says so. Anyone with leave on those days loses a day of leave for each. Then the app sees Monday (a holiday) and Tuesday to Friday (not holidays) as two different events, and puts the holiday on a second row. No event is deleted, the amber line says so before Save, and Undo takes each step back.

**Question 1. When a preset is renamed or deleted, what should happen to the events already made with it?**

- **A (recommended). They stay what they were.** A public holiday stays a public holiday, still called PH on the grid. Nothing new to see or press. It cures both the two rows and the lost leave.
- **B. The app refuses.** A preset can't be renamed or deleted while an event uses it, and the app says why. The simplest to build, but PH is used every year, so you could never rename it. I'd show you the words first.
- **C. Leave it.** This job goes on as it is, and the fault stays on the list. It only happens after someone renames or deletes a preset.

**The nearest he has ruled:** D4744, D4831 and D4832: the app asks first when a preset's change *makes* a public holiday of a published day. None says what happens the other way, when a rename takes one away. Changing a preset's *kind* on purpose still changes its events, as today, whichever he picks.
