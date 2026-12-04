# Walk scenarios for his D3224 and D3225 (chat 253, 5 Dec 26) — a brief for two blind designers

You are a fresh, blind scenario designer. You have seen no walk, no handoff and no other designer's list. Read only;
change no file of the repo. Do not open `HANDOFF.md`. Your job is to find what is MISSING — the cases a walk of the
running app must press to prove these two rulings hold everywhere — not to review whether the code looks right.

**The change:** commit `67db5e7e4` on `claude/msq-s2-u6d-252` (`git show 67db5e7e4 -- raptor-port/src`).

## The two rulings (his words are the rows; the agent's readings are marked)
- **D3224** — Admin → Users. Under "Users" in Admin's left column (desktop; a phone shows the row of four jumps only on
  Users itself) stand four jumps: People, Outgoing, Incoming, "From other squadrons". Pressed from ANOTHER Admin page
  (Squadrons, Display…), a jump opens Users at that group with the search cleared (his earlier D3169). New: **Filter ticks
  that hide everyone in the group pressed go** — as a bell tap already lets go of ticks that hide the man it lands on
  (D3007); **ticks that hide nobody there stay.** Agent's reading, to be shown to him: "everyone in the group" means the
  group would read "Nobody matches." under the ticks; ticks that hide only some of it stay; a group with nobody at all
  keeps them; on Users itself a jump press never touches the ticks. Built: `usersfilter-model.ts ticksHideGroup`,
  `UsersJumps.tsx` (press → `clearFind(key)`), `UsersPanel.tsx` (clearFind lets go of the ticks).
- **D3225** — every question card hanging from the control pressed ("Delete <name>?" on the Leave War posting sheets,
  "Delete this input for all N people?", "Take yourself out of this input?", "Open the other input and lose them?", the
  input window's ✕ "Close it and lose them?", the opened day's Delete-key question) **closes on a click or tap anywhere off
  it, as its Cancel** — nothing deleted or saved, the choice that raised it still picked; every such card alike. Agent's
  reading, to be shown to him: **a tap off the card that lands on another control closes the card only and presses
  nothing** (before: on the posting sheet another chip both closed the card and was pressed and saved). The keyboard is
  not a press off the card (Tab then Enter on another control still works). Built: `ui/AskCard.tsx useOffCard` (window
  capture listener on pointerdown; the rest of the press — up, touch end, mouse events, click — swallowed), `onCancel` on
  every AskCard, the ✕ card in `InputWindow.tsx`.

## What to hand back
1. A numbered list of walk scenarios, each: WHERE (page, device — his iPhone in Safari/WebKit and a desktop at 1536),
   the STATE to set up through the app's own controls, the PRESSES in order, and EXPECTED — what the person sees after
   each press, in the app's words. Mark each MUST or SHOULD.
2. For every place the card or the jumps appear, at least one scenario; both orders where order matters; the twin paths
   (a card in a window over the page, a card drawn into another window, a sheet that itself closes on a press outside,
   a drag or long press begun off the card, a scroll begun off it, a second finger, Escape, Undo after).
3. The cases you think the builder most likely got wrong, ranked, each with why.
Not a finding (do not design for it): problems that live only in stored demo data (D56); a scheduler who is not an admin
(D785); screen-reader behaviour (D3071). Keep it under about 60 scenarios.
