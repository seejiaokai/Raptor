# Scenario design brief — D3401 card 135, Admin → Display's sliders take a finger across 44 (chat 317, 8 Dec 26)

You are one of two scenario designers, each blind to the other; neither of you built this change. This copy holds the
commit under check; the builder's handoff block and evidence sheet are left out on purpose. **Do not change any file.**
Write your whole answer to the report path your prompt names, and state each scenario as soon as you have it.

## What changed (the diff: `_review/change.patch`)

One stylesheet rule, `raptor-port/src/ui/scheduler/15-admin-help.css` (search `A FINGER CATCHES EACH SLIDER ACROSS 44`):
on a device with any touch pointer (`@media (any-pointer:coarse)`), Admin → Display's two sliders (Colour and Brightness,
`.dsp-range`, `raptor-port/src/ui/DisplayPanel.tsx`) grow from a 14-tall element to 44 tall, 15 above and below the
strip, negative margins giving the 30 back so nothing on the page moves; the 14-tall strip is now drawn by the slider's
track (`::-webkit-slider-runnable-track`), the handle pulled up 3 to stay centred, the keyboard's focus ring moved from
the element to the track. A mouse-only device is untouched. Test: `raptor-port/e2e/msq-s3-display-touch.spec.ts`.

## His ruling — read the full row, it wins over this brief

`grep -h '^| D3401 \|^| D3400 ' .claude/decisions-full/*.md`; the job item `### [MSQ-S3-BELL]` in `OUTSTANDING.md` (its
7 Dec 26 paragraph, card 135). In short (the host's summary — the row wins): "on a touch screen each slider takes a touch
across a 44-tall area, its look unchanged … nothing on screen changing, a finger landing just above or below the strip
catching it." It is a look-only choice (`Look only: [MSQ-S3-BELL]`).

Context: the Display page — `raptor-port/src/ui/DisplayPanel.tsx`, `raptor-port/src/state/sqncolour.ts` (the two sliders'
ranges), its tests `raptor-port/src/ui/msq-s3-display.test.tsx`; the first walk's sheet of the page,
`raptor-port/docs/handpass/2026-12-05-msq-s3-bl2.md` (its scenarios C1–C54 and §12: the phone strip measured 14px tall,
a drag starting 16 above it missed). The rulings pages: `.claude/rules/decisions/design.md` and
`.claude/rules/decisions/people-accounts.md` (Display's lines). Sign-in: `ad` / `a` (Saber, admin — Display is his,
his bell can show more than one squadron).

## What is asked of you

Design the **walk** — scenarios a person drives in the running app with a finger, a mouse and the keys — that would show
this change failing. Ask what is missing, not whether the CSS reads right: where a finger meant for something else (the
label above, the other slider, Save and Reset, the row's own button, the page's scroll) could now be caught by a slider;
where the look could have moved after all (either slider, the open card, its row, the preview beside or under it, at
phone sizes and the 1100 break, a long page scrolled); the keys (Tab onto each slider, the ring's look, arrows); a
tablet or a touch laptop (touch and mouse both); a quick flick, a short hold, a drag that wanders up or down off the
strip (the guide's lessons: `raptor-port/docs/bug-check-checklist.md`, the lessons list — 2, 3, 17, 20, 21, 22, 26, 27,
30). Safari on his iPhone is the real target; say what only his iPhone can show.

How the walk will run: the production build served locally, Playwright driving Chromium (touch by real touch events)
and WebKit (taps) at his iPhone's size (402×874 at 3) and a desktop's (1536×864), plus a tablet size.

For each scenario: **steps** by the app's own controls, the **EXPECTED** result and its **source** (the ruling, "as
before the change", or two places that must agree) — or "RECORD exactly what it shows" where you cannot name one — and
**why it could fail**. Rank them, most likely to find a fault first. Eight to fifteen is plenty.

**Not a finding (his D56):** a problem that lives only in data already stored, where the code is right going forward.
