I read the code and guide and opened every picture; I did not run the app.

## 1. THE BOX'S WORDS

**Keep as proposed:** "… changed while this window was open", "Was", "Now saved", "Yours", "Keep mine", "Use saved". They stay true whoever made the change, his own Undo included. "Use saved" picks up "Now saved". Person, Title, Start date, End date and Remarks all read right.

**Names that differ from the window's own labels (guide: one name for one thing):**

| OLD | NEW | Why |
|---|---|---|
| Kind changed… | **Type** changed… | the window's label is "Type" |
| Hours changed… | **Duration** changed… | the window says "Duration" |
| Fly / OFT / AMT changed… | **Availability** changed… | the window's label, and shorter on a phone |
| Documents changed… | **Document** changed… | the window's label |
| To changed… | **“To”** changed… | without quotes it does not read as a sentence |
| Goes to changed… | **“Goes to”** changed… | same |

With several changes, the small headings need no quotes.

**Values that fail once three lines sit together** (`fieldSay` in `D:/raptor-work/chats/Raptor/vigilant-blackburn-2ef967/raptor-port/src/ui/inputedit.tsx`, about line 2733). None is in the pictures, so fix them in the build:
- **Goes to:** "the programme" → "Ground Programme", the button's own words. A rejected input also prints "the programme" today, so "Was" and "Now saved" could match. Give it "Rejected by a scheduler", the window's own words.
- **Document:** only a count is printed. If each side adds one file, "Now saved" and "Yours" both say "1 document", and he cannot tell what he is choosing. Print the file names.
- **Till date:** "as its dates say" beside "shown" and "hidden" is unclear. NEW: "set by the dates".
- **Availability:** "F O" → "Fly, OFT", the words the window uses.

**Optional, the note when Save refuses.** OLD "Choose which to keep first — your change, or the one made while this window was open". NEW "Choose which to keep first: yours, or what is saved now". It matches the new box and drops the dash. It is an extra wording change, so if you take it, show it on the page.

## 2. THE DRAWING

No real faults.
- **D4346:** the two buttons are equal in width, fill the row, share the words' margins, keep their order and are no taller than today's. The dark-card part does not apply: this box sits in the form and hangs from no pressed control. Amber is the app's advisory colour.
- **Alignment and contrast:** the values line up in one column and long remarks wrap inside it. The grey labels are readable. The line between two changes is needed.
- **Watch in the build:** the one-change heading nearly fills the phone's width. Let it wrap to a second line, never cut it. His iPhone's font may differ from this one.

## 3. THE PAGE

It is one decision, and no choice is missing. What it says about today's box, the Edit Schedule gap and the refused Save matches the code and the pictures. I could not confirm "seldom" or the build sizes.

1. OLD: `"theirs" is really Saber's own Undo.`
   NEW: `"theirs" is really the Undo that Saber (142's admin) pressed.`
   Why: his rule is the role in brackets on every mention (D2833).
2. OLD: `On a desktop or a short phone screen, Save on Edit Schedule sits below the edge until you choose.`
   NEW: `On a desktop or a short phone screen, Save on Edit Schedule sits below the edge until you choose. With two changes the box is about twice as tall or more, so you scroll further to reach the rest.`
   Why: the two-change picture is about 2.5 times as tall, and the cost leaves that out.
3. OLD: `If two things changed, each has its own lines and its own two buttons.`
   NEW: `If two things changed, each has its own lines and its own two buttons, and you choose for each before you can save.`
   Why: Save refuses until every one is answered.
4. OLD: `Then the box goes away and you can press Save.`
   NEW: `Once you choose, the box goes away and you can press Save.`
   Why: "Then" follows two different buttons and can read as a third step.
5. Add to 4A, after the paragraph about two changes: `The box uses the window's own names, such as Type and Duration.`
   Why: the renames in section 1 are new words he would otherwise not be told about. Leave this out if you do not take them.

**Closing line: send it with these changes.** Page item 1 is a must. The section 1 names and values go into the build order and need no new picture.