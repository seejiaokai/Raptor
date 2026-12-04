# Pair check: D3278 (old) -> D3279 (new)

Read: both full rows in `.claude/decisions-full/`, `.claude/rules/decisions/scheduler.md` lines 469 and 474, OUTSTANDING.md [AL-MARK-GAPS] (line 169).

## Verdict: D3278 can be archived — NO as the rows stand; YES once the three short additions below go into D3279's row

None of the gaps changes the rule's behaviour. But D3279 says its open reading is "Carried over whole from D3278", and it is not quite whole. Two other things D3278 stated are not said in D3279 at all.

## Point by point

- **Bold rule: changed lines wear their amendment's colour and underline, an edited line included** — carried, word for word.
- **Bold rule: removed line keeps its place, with the deleted mark, then the older dot, until filled** — deliberately changed (point 2). Not checked.
- **Bold rule: "on every page and look showing it, a look back marking its version's changes as newest, a draft or plan none"** — carried. D3279's bold line drops the look-back clause, but its point (3) states it in full: "a look back on Edit Schedule marking that version's own changes as the newest (D2970)".
- **(1) An edited line counts as changed, its new words coloured, never as removed and added** — carried, word for word.
- **(2)** — deliberately changed. That change also covers:
  - the move from "solid while newest, dotted while waiting, then the older dot" to "hollow while waiting, filled once out, newest or older alike";
  - the move from "a later amendment putting a line in that place replaces it" to "nothing fills a dot's place";
  - dropping the tie to every other emptied place on the day (D2975, D3018, D3061).
  
  All three are part of his "build G". Nothing lost outside the deliberate change.
- **(3) The same marks wherever the window opens** — carried. Edit Schedule (its typing boxes), the working Scheduler Board, View-only Sched (issued and working-draft faces), the Edit Schedule look back (D2970) and the board look back showing the word, not a button (D3014) are all there. D3278's "so no window there" is dropped, but "not a button" already means there is no window to open. This is a clear restatement.
- **(4) No marks on a draft day or a saved plan** — carried. "As everywhere on the schedule" was only a reason, not a requirement.
- **(5) Nothing new is saved; each line's amendment is worked out from the versions the day already keeps** — carried, word for word.
- **"The same colours, underline and deleted mark the amendment look already uses (D3016, D3018), nothing new invented"** — partly LOST.
  - The deleted mark (D3018) is gone on purpose with point 2.
  - The dot is a new mark, on his own idea.
  - What still holds is that the colours and the underline are the amendment look's own, D3016 (the mouse's shading and thin line) included, and that nothing else new is invented. D3279 only implies this through "that amendment's colour and underline" and never cites D3016.
- **Its purpose, his: so a person sees which line changed, not only that Traffic did** — LOST. D3279 does not state it anywhere.
- **Look-only note (Edit Schedule's typing list: a removed line's row has no box and no ✕)** — carried in its new form. D3279's look-only note ends "no box and no ✕" for the dot and the read list's thin row. The kept row it applied to is gone, by the deliberate change.
- **"Where it lives" cell** — carried. It names the scheduler page's two amendment-look lines, the same plan and [AL-MARK-GAPS], and adds the chat 277 build files. The "Checked against today" part is updated for the dot, which is correct.
- **READING, OPEN** — compared clause by clause:
  - The swap [A, B] to [B, A]: "its old place kept" becomes "a dot where its old place was". This is the dot change only. Carried.
  - "A line edited to another line's words reads as one changed line, and so does one of two equal lines edited" — carried.
  - One of two equal lines removed: "keeps one place after the line left" becomes "puts its dot after the line left". This is the dot change only. Carried.
  - "The other: a different stated convention of his, or saving which box held each line (against point 5)" — carried. "Nothing new saved" is dropped, but it is the same as point 5.
  - Built as the first, in the same engine file — carried. "Not asked" becomes "asked", as card C. That is a real change of state, correctly recorded.
  - **LOST: the tie-break the code read fixed.** D3278 says: "(the fresh Opus code read's F1, fixed 4 Dec 26: of the longest runs of unchanged lines, the one leaving the fewest lines added or removed)". This is the convention that decides which line the marks treat as edited, and which as added or removed. The built code still follows it: the comments in the engine's traffic-marks file, at lines 20–21 and 38–43, say so.
  - **LOST: where the open question came from.** D3278 names it as "(Astra F4, chat 268's plan red team)". This is only a record of who raised it, but D3279 claims to carry the reading over whole.

## Exact words to add to D3279's row

1. In the rule, after point (5), before "The look page's questions A …":
   > The colours and underline are those the amendment look already uses — the mouse's shading and thin line stay on changed words (D3016) — the dot, his idea, the only new mark. Its purpose, his: so a person sees which line changed, not only that Traffic did.
2. In the READING, OPEN, after "and so does one of two equal lines edited":
   > (the fresh Opus code read's F1, fixed 4 Dec 26: of the longest runs of unchanged lines, the one leaving the fewest lines added or removed)
3. In the READING, OPEN, after "(against point 5)" or at the head of the reading:
   > (Astra F4, chat 268's plan red team)

## The two scheduler page lines, citing D3279 alone

- **Line 469**, "a changed Traffic marks the wave's Traffic word and each changed line inside it": everything still holds with D3279 alone. Its bold rule and point (1) state it.
- **Line 474**, "changed Traffic is marked on every page, and each changed line inside it, a look back showing the word, not a button": everything still holds with D3279 alone. Point (3) states every page and the board's look back showing the word.

So both lines say everything they say now if they cite only D3279 (beside D2976 and D3014, which stay).

Side notes, outside the question:

- **The scheduler page could mislead about removed lines.** Neither line says a removed line is a dot. The same line 469 opens with "an emptied place keeps a mark — dotted, solid, then the older dot". A reader could take that to cover a removed traffic line, which D3279 now treats differently. Consider a short clause in line 474, such as "a removed line a dot in the gap it left".
- **D3278 is still cited alone in places that will be stale once it is archived** (the D201 clean-up):
  - the header comments of `raptor-port/src/engine/trafficmarks.ts` and `raptor-port/src/engine/trafficmarks.test.ts`;
  - `raptor-port/src/ui/traffic-marks.test.tsx` line 2;
  - `raptor-port/src/ui/Modals.tsx` lines 209 and 265;
  - the plan's header, its rule section and its look-only note (`raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md`, lines 1, 7, 11–12 and 14). Its look-only note still describes the kept row.
- **The backlog item still says the old look-only choice is held by a test.** [AL-MARK-GAPS] says the D3278 look-only choice ("keeps its bullet, no box, no ✕") is held by the traffic-marks test M1, naming D3278. That choice is now replaced.
