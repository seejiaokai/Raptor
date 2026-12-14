# The question card redesigned — directions drawn on the real app (his D3361, 5 Dec 26; chat A297)

**You are a fresh Fable designer** (his rule of 21 Nov 26: a tough screen-design job is Fable's). Design and draw;
you build nothing in the app's source, commit nothing, push nothing, never switch the branch, never `git stash`.
Working copy `C:/Users/User/projects/Raptor/.claude/worktrees/al-traffic-lines-bug-check-ec060e` (branch
`claude/msq-s1-guard-6ae5e1`); another builder is working in the same folder on the app's guard code — touch no file
under `raptor-port/src` and never run `npm run build` (it writes the shared `dist` another chat's tests use).

## What he asked
He looked at the "Discard what you typed?" card drawn on the real app
(`raptor-port/docs/mock/2026-12-05-g1-discard-card/03-wordsB-phone-crop.png`, `05-keeptyping-*`) and asked whether its
colours were the agent's choice — "not something more dark and cool design?" — and whether it could be redesigned. Told
that the card is the app's own question card, used by several questions, he ruled (D3361): **"i want it everywhere but
i wanna see your design first"** — one new look for every card that hangs from a pressed control, drawn first. Read
D3361's full row: `grep -h '^| D3361 |' .claude/decisions-full/*.md`.

The card today: `raptor-port/src/ui/AskCard.tsx`, `raptor-port/src/ui/scheduler/27-ask-card.css` (and the Leave War's
copy in `src/leavewar/ui/Sheet.tsx`, `bidpicker.css`). Where cards are used: D1626, D1627 (the input window's "Close it
and lose them?", "Open the other input and lose them?", "Delete this input for all N people?", "Take yourself out of
this input?", the Delete key's card, the Leave War posting's delete) and G1's discard card (drawn, not built).

## What you make
**Two or three directions**, each a whole, named idea with a clear point of view — his words "dark and cool" lean one
way; at least one direction answers that lean boldly, and at least one stays closest to the app's look made cleaner
(his D821: "raptor style design but cleaner look like apple, intuitive"). Each direction drawn on the real app:
1. **G1's discard card at a pick** — "Add a person" half typed on Admin → Users, the squadron menu open, 149 pressed,
   the card hanging under the pressed row (the scene of `raptor-port/docs/mock/2026-12-05-g1-discard-card/draw.cjs` —
   reuse its staging; its README names the build requirements: the card inside the menu's own wrapper, above its layer);
   the words as card 119's recommended B: "Discard what you typed?" on the first line, the form's name ("Add a person")
   on the lighter second line; buttons Discard and Keep typing.
2. **A card that is built today** — the input window's "Close it and lose them?" at its ✕, reached through the app's
   own controls (open an input, type, press ✕).
Each at **his iPhone's 402 × 874 (WebKit, touch, 3x)** and **a desktop at 1536 × 864** (his PC runs at 125%: also one
desktop picture with the browser started at 125% scaling, `owner-pc-display` note). Beside each, **today's** picture of
the same scene, cropped the same. A cropped picture of the card and its pressed control for each, plus the whole screen.
Restyle by ONE named transform on the page (injected CSS on the card's own classes) — never redraw the app's markup by
hand; any new part cloned from a real neighbour and named.

## What bounds the design (his rulings win over any taste — read each before drawing)
- `raptor-port/docs/design-practices.md`: the head, §0, §2, §4, §5, §6, §8 and **§9 his design lessons, whole**.
- `.claude/rules/decisions/design.md` (the screen-design page) — above all: a question hangs from the control pressed
  (D1626, D1627); it closes on a click off it, as its Cancel (D3225, D3286); **no mark glows** — no own-colour shadow or
  halo, a dark shadow under a card is depth (D887, D1614); one mark one look; the keyboard's cyan focus ring (D1646).
- Button sizes do not change without his word (D487) — a direction that changes them says so plainly on the page as a
  question, never silently. Discard stays the app's danger look in meaning (red = destructive); the main answer is the
  safe one (Keep typing / Keep).
- Pucks never wrap; the dense screens stay dense; never at a cost of speed (no blur heavier than the app already uses
  on a phone — `raptor-port/docs/performance.md` Part 1 if you use a backdrop blur; say its cost).
- The design skill: read `.claude/skills/impeccable/SKILL.md`, then its `reference/new-work.md` (Operate mode) and,
  before drawing, `reference/craft-floor.md`. Its taste works on top of his rulings, never against them.
- The method: `.claude/skills/brainstorming/mockups-on-the-real-app.md`, whole — its traps are real (a crop on a scrolled
  page: `getBoundingClientRect` and Playwright's `clip` are both screen-relative — do not add the scroll).

## Serving the app without touching `dist`
`cd` into `raptor-port` by its full path inside each command. Build into your own folder, under the checks lock:
`node scripts/gatelock.mjs status`; if free,
`node scripts/gatelock.mjs exec "a297 — question card drawing build" -- npx vite build --outDir C:/Users/User/AppData/Local/Temp/claude/s/681377631057/scratchpad/qcard-dist`
(held: wait for it to be free by checking again a few minutes later — never start a build alongside). Serve with
`npx vite preview --outDir C:/Users/User/AppData/Local/Temp/claude/s/681377631057/scratchpad/qcard-dist --port 4793 --strictPort`
(check the port is free first; stop it by its port when done). Sign in as `ad` / `a` (Saber, admin). A new Playwright
script uses the repo's browser fallback (`existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}` from
`playwright.config.ts`). Write each Bash script with the Write tool and run the file (a typed script with a backslash is
refused here).

## Where things go
Pictures, the script and a `README.md` in a NEW folder `raptor-port/docs/mock/2026-12-05-qcard-redesign/` (names like
`A-discard-phone.png`, `A-discard-phone-crop.png`, `today-close-desktop-crop.png`). The README: each direction's name,
its idea in two plain sentences, exactly what changes (surface, edge, radius, type, button layout, motion if any — with
the numbers), what it costs (speed, a ruling it would set aside, a button size), the keyboard set (Escape = the safe
answer, Tab stays inside, focus visible), and **your recommendation with its reason**. Open every picture you made
before you report, and say which you opened. Save your report to
`raptor-port/docs/superpowers/briefs/2026-12-05-qcard-redesign-draw-report.md` and give it as your final reply.
