# Astra - split one line the document check refuses (chat 478)

**Your model and effort:** GPT-6.3 Astra, reasoning effort high (rules - D4227). **Read-only. Change no file.** Return the
text in your final message. Start no helpers. No Node with an encoded or inline loader. Work in this folder.

Your E block text for the SANS reminder is now `.claude/rules/decisions/scheduler.md` line 108 (starts `- His SANS reminder
counts only`). The document check refuses it twice: 722 characters, at most 600 a bullet; and it states D2394 without
citing D2560, which changes it. Write it as two bullets, each under 600 characters with its citations:

- the first, what the reminder counts, as built: every point up to and including "even a BB or AVALON that flies";
- the second, the bell line still to build and the crew list's note.

Each is met alone by search, so each names the SANS man and says which bell line it is about; the second says plainly that it is
not built and is drawn for him first. Move each citation to the bullet it governs (a ruling may sit on both), add D2560 where it
belongs, drop none that still governs a point. Where a full row cited beside D2394 changes it, cite both (the check reads
the marks in the full rows, `.claude/decisions-full/scheduler.md`). Keep every point, add none.

## Return

One fenced `text` block, exactly this form, then one or two lines of what you checked:

```
@@@ .claude/rules/decisions/scheduler.md | 1 | - His SANS reminder counts only
- the first bullet, whole
- the second bullet, whole
@@@ END
```
