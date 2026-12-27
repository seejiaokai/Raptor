# Brief — build his questions page for round 15 of the Leave War's Approvals list (chat 399, 14 Dec 26)

You are a fresh Opus helper. You build a questions page with pictures made on the running app. You change no file in
the project's source; your own files go in `D:/raptor-work/399/page/` (create it). Your final message says what you
made, where, and anything you could not do — say it plainly; never present a picture as something it is not.

## What it is for
The owner (not technical; reads on his iPhone) must answer ten questions before round 15 is built. The plan is
`D:/raptor-work/399/plan15-d4036-revised.md` — read its §6 whole: it holds Q1–Q10, the scene, each question's
pictures and recommendation, and the list "decided by the builder, told to him, not asked". His design, in his own
words, is D4036: on Approvals a request approved or refused leaves the list at once, the lines below slide up, a tap
on a line that just moved is ignored for a split second, and a short note names who and what was decided, with Undo.

## His rules for this page — each is binding (open the full rows if unsure:
`grep -h '^| D4029 |' D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/.claude/decisions-full/*.md`, the shell)
- **Step by step (D4029):** every question shows what he presses, what he sees at each step, then what he would see
  under each choice — each step and each choice its own picture, the spot marked; as many pictures as the steps need.
- **When it happens (D2439):** each question first says, in one line, when it happens in real life — who is doing
  what, at what point, how often.
- **Layout (D3121, D2920):** each question shows its number on itself (Q1…Q10). A picture of how it is today above
  the choices where there is a today; then each choice in a box of its own, its letter and a one-line heading on top,
  its pictures inside it. The recommended choice says "Recommended" and why, in one line.
- **At the very top (D1237):** "What to look at now" — each question in one line with its recommendation and a link
  down to it. Then a short block "Already decided, just so you know" — the plan's builder decisions, one line each,
  in plain words.
- **Plain words (D2164, D3483, his plain-language rule):** what a person sees and what happens, an example each; no
  code names, no ruling numbers, no review codes; the app's own names for things (Approvals, Approve, Refuse,
  "Approve all", the grid, the slim bar's Back, Undo). Never refer to a picture by its number — say what it shows.
- **Every picture says what it is (D4035), in a caption line on the picture's box:** "Real app" (a screenshot of the
  app as it is), "Put together from real screenshots", or "Drawn on the real app" (the real app with the proposed
  change drawn into the page). A drawing that shows something not built is never labelled "Real app".
- **Pictures are made on the running app, never pasted together by hand** — read
  `D:/raptor-work/chats/Raptor/dazzling-thompson-eff239/.claude/skills/brainstorming/mockups-on-the-real-app.md` whole
  first and follow it (its method, its traps, how to show it). A proposal is drawn by changing the live page in the
  browser (Playwright), never by editing source. Phone pictures at his iPhone's size (402 wide; he uses an iPhone, so
  Apple's font may differ — say so once) and deviceScaleFactor 2; a desktop picture only where the question differs
  there.
- **Sharp on his phone:** the page is one HTML file with the pictures beside it (no composite sheet images); a tap on a
  picture opens it large in an overlay with a Close button, never the bare image.
- **Q4 moves (D991: smooth motion is part of quality):** Q4 carries a short recording (a few seconds, mp4 H.264 so his
  iPhone plays it; ffmpeg is on this PC) made on the running app with the slide drawn in: a decision, the lines
  sliding up, an ignored second tap, a tap a moment later taken, the twins "10 Feb AM" / "10 Feb PM", an Undo with the
  lines sliding down, and the same with reduced motion (no slide). Label it "Drawn on the real app". If you cannot
  make a recording, say so and give stills, saying they are stills.
- **The words people will read in the app** (the note's wording for Q2, the empty-card words for Q10): draft them
  yourself, short, as the app speaks elsewhere (search `raptor-port/src/leavewar` for its other notes and empty
  messages); a fresh Fable will review them after you. Mark them as proposals.
- **The scene for every question** — use the plan's: Saber (admin) on Approvals on his phone; Ranger's LL Thu 12 Feb,
  Blade's OL Mon 16 – Wed 18 Feb, Hex's LL Fri 20 Feb waiting. Use the people the demo data really has where these
  names do not exist, and say which. Set the scene up through the app itself (sign in as `ad` / `a`, place the bids)
  or by the method's own way of seeding; check every count and line on screen matches what the caption says.
- Each question is about one thing; nothing on the page depends on another answer except where the plan says so.

## Running the app
- Work in `D:/raptor-work/399/copy15` (the branch's code; its packages are a link to another folder — **never run
  `npm ci` or `npm install` there**: it would wipe the other folder's packages). Build there:
  `cd D:/raptor-work/399/copy15/raptor-port && npm run build`, then `npx vite preview --port 4399 --strictPort`
  (run it in the background; port 4399 is this chat's). Drive it at `http://localhost:4399/`.
- **Before the build**, check the checks lock is free: `C:/Users/User/.raptor-gates-lock` must not exist; if it does,
  wait and check every few minutes — never build alongside. Building needs no lock of its own.
- Stop your preview server when done, by its port only: PowerShell `Get-NetTCPConnection -LocalPort 4399` then
  `Stop-Process` on that owning process. Never stop any other process.
- Playwright: copy the browser fallback from `raptor-port/playwright.config.ts`
  (`existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {}`). Sign-in: `#luser` / `#lpass` /
  `#loginForm button[type=submit]`; the week is up when `#vWeek .day` shows.
- Write scripts with the file tools (Write), never typed into the shell with backslashes.

## Hand back
Your final message: the page's path (`D:/raptor-work/399/page/index.html`), the list of pictures with what each
shows and its label, the drafted words, which demo people stood in for the scene, and anything not done or not
checked. Do not publish the page; the chat publishes it after a fresh reader checks it.
