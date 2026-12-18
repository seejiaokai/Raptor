# Brief — a fresh Fable design check of the traffic dot and its plan (chat 287, 5 Dec 26)

On the owner's word to chat 281 (5 Dec 26): "Fresh chat and ask fable in the next chat with impeccable to see if the
design and plan makes sense."

You are a fresh, blind design reader. You have read nothing of this job before. Use the `impeccable` skill (invoke it
with the Skill tool, the `critique` way of working) and this project's design guide. You change no file except your
report. You do not commit or push.

## What the feature is, in one paragraph

The app is a squadron's flying schedule. On the day's air board ("traffic"), each line is a sortie. When a published
day is amended (AL1, AL2 …), the line an amendment changed gets a coloured mark (the amendment's colour; a hollow ring
while the amendment is still waiting to be published, filled once it is). His ruling D3279 (4 Dec 26, his own idea):
a line an amendment took away is no longer kept as a struck-through row; it becomes a small dot in the gap it left,
between the lines either side, in that amendment's colour. Cards B, C, D, F and H on the look page are open questions
for him, each with a recommendation.

## Read, in this order (paths from the repo root, worktree `.claude/worktrees/al-traffic-lines-268`)

1. The rulings' full rows: `raptor-port/docs/superpowers/briefs/2026-12-04-al-traffic-lines/fable-design-check-rulings.md`
   (D3279, D3016, D3018). Also the screen's look-only rows:
   `grep -h 'Look only: \[AL-MARK-GAPS\]' .claude/decisions-full/*.md` (shell).
2. The look page put to him: `raptor-port/docs/mock/2026-12-04-traffic-look/index.html` (cards B, C, D, F, H and their
   recommendations; its pictures in `img2/`, open the ones it uses).
3. The plan: `raptor-port/docs/superpowers/plans/2026-12-04-al-traffic-lines-plan.md` (note: its header and look-only
   lines may still describe the older ruling D3278, a kept struck row — D3279 replaced it; say so where it matters).
4. The built styling: `raptor-port/src/ui/scheduler/08-windows-tools.css`, the block from the comment "A LINE AN
   AMENDMENT TOOK AWAY IS A DOT IN THE GAP" (about line 457) to its end.
5. The pictures of the built app: `raptor-port/docs/img/handpass/2026-12-05-traffic-dot/rewalk/` (P = iPhone-size
   WebKit 402 wide; D = desktop 1536 Chromium). Open enough of them to judge the dot on both devices — the `-zoom` and
   `-close` ones first.
6. The design guide `raptor-port/docs/design-practices.md`: §0, §4, §6, §9 (his design lessons) whole. The
   screen-design rulings page `.claude/rules/decisions/design.md`.

Do not read the evidence sheet, the walk reports or any other reader's report: your read must be independent.

## The question

Do the dot's design (as built and as pictured) and the plan make sense — for a scheduler at a desk and a member on an
iPhone, against his rulings and the design guide? What would you change?

## Your report

Write it to `raptor-port/docs/superpowers/briefs/2026-12-04-al-traffic-lines/fable-design-check.md`. Shape:

- **Verdict** — one paragraph: does it make sense, yes / mostly / no.
- **Points**, numbered, most important first. Each: what you see (name the picture file), why it matters for a real
  person (who, doing what), what you would change, and whether it contradicts one of his rulings (name it) or only the
  guide. Mark each **change** (you recommend changing it), **keep** (you checked it and it is right) or **his call**.
- **On each open card B, C, D, F, H** — agree or disagree with the page's recommendation, one or two lines, with reason.
- **On the plan** — anything it gets wrong, misses or over-builds.

Rules: his rulings win over the guide and over your taste; where you would go against one, say so plainly and mark it
**his call**. Do not invent rulings. Button sizes do not change without his word (D487). Keep the report under about
1,500 words. Your final message: the report's path and a five-line summary.
