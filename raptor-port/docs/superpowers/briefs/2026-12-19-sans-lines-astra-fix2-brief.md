# Astra - fix round 1 on the SANS bell lines (chat 478)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules - D4227). **Read-only. Change no file.** Return the
texts in your final message. Start no helpers. No Node with an encoded or inline loader. Work in this folder.

The five lines `.claude/rules/decisions/scheduler.md` 106-110 and row B13 of `raptor-port/docs/notifications-register.md` were read
blind by a fresh Astra and a fresh Fable. The host reproduced every point below; all are taken. The suggested words are a
suggestion: better them where you can, keep their meaning. Keep every live rule, add none. Each bullet at most 600 characters
with its citations, each read alone by search.

- **K1 (both, medium) line 107** - "Within the same stretch of SANS" is in no full row: D2560 gives no exception. It is a choice
  of the build, still open for him in `OUTSTANDING.md` [SANS-WORDS-LEFTOVERS] (13). Take it out; B13 keeps the app's behaviour.
- **K2 (both) line 106** - "affects a reminder he has read" is new wording and wrong: his date can move with the reminder unchanged and
  he is still told. D2391: only when something he filed was hidden or he had read the reminder (the one still showing).
- **K3 (Astra) line 107, the demo-week gap** - the reminder sees the week on screen and the saved weeks only; a week opened and left
  unsaved drops out again. Left as built (D2394, its Q8).
- **K4 (both) line 108** - the old line's "a flying AVALON or BB needs nothing" covered the crew list and the warning too. Say that SC
  MAIN, SC SPARE, BB and AVALON need no SANS availability, and never count, even a BB or AVALON that flies (D2576, D2578).
- **K5 (Astra) line 109** - the crew list's note is already drawn and approved (D2584 Q4): only the bell line is still to be drawn for
  him; the note is built with it.
- **K6 (Fable) line 110** - "tells only the other schedulers" can read as "and not the SANS man", whom register row B1 tells today. D2751:
  it tells the other schedulers, never the one who pressed Delete.
- **K7 (Fable) lines 106-108** - other lines and pages point to "the SANS reminder" by that name, and a search for it no longer finds
  the lines that define it. Use the name in each, and say in 107 that it is on his bell.
- **K8 (Fable) line 109** - "the standby crew list" is no list of the app's: it is the crew list's note, on SC MAIN, SC SPARE, BB and AVALON
  alike. The note's words have a long dash: "SANS — told on his bell".
- **K9 (Fable) line 107** - the "hidden" sentence belongs to the change line of 106, not to the reminder. Move it there if it fits, with
  the rulings that give it (D2394, Q6, and what changes D2394 as the document check asks); else leave it.
- **K10 (Fable) B13** - "a seat or box with no times typed yet still counts, the builder's reading, told to the host" became his
  ruling with D2568. Say so, nothing else changed.

## Return

**Part 1:** one fenced `text` block, the five new lines, exactly this form:

```
@@@ .claude/rules/decisions/scheduler.md | 5 | - When someone else changes his SANS posting or tick,
- five whole lines, in order
@@@ END
```

**Part 2:** K10 as a pair of fenced `text` blocks, OLD (copied exactly, once in the file) then NEW.

**Part 3:** one line per K: what changed, the source checked, anything you disagree with.
