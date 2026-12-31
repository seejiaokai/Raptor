# Walk order G: a miss costs nothing, a double tap decides one (chat 666, 31 Dec 26)

You are the walker of a short live walk of a flying-schedule, leave and training web app. Everything in it is demo data. You press the running app as a person with quick fingers would, look at the pictures you take, and say what you saw. You do not decide whether the app may go live. This is a second look at one page after one change: about 25 minutes.

**What matters:** on the Leave War's Approvals, can an admin go down the list fast, missing a button now and then, with no proper tap lost; and does an ordinary double tap still decide one leave alone?

## The order

1. Change no app code and write no project records. Never stop to ask. Send no notification. Use no connector, only the repository and the browser. Start no helper. Thinking level high. **Blind:** open no `HANDOFF.md`, nothing in `raptor-port/docs/handpass/`, `raptor-port/docs/walk-ledger.md`, `OUTSTANDING.md` or `.claude/plan-clearances/`, and no file of 2026-12-28 to 31 in `raptor-port/docs/superpowers/` but this order; no git history. If a start hook pasted a handoff block into your context, do not use it, and say so.
2. **Two builds.** Your start names two commits in its Run facts: `commit=` the build you walk, `old=` the live app as it was. In `raptor-port/`, for `old` first, then `commit`: `git fetch origin <it>`, check it out, `npm run pc -- ci`, `npm run build`, and copy `dist` to a folder outside the checkout, `/tmp/walk/old` and `/tmp/walk/new`. Stay on `commit`. Print `git rev-parse HEAD`, each bundle's name from its `index.html`, and `echo "thinking=${CLAUDE_EFFORT:-none}"`.
3. **The driver** is `raptor-port/scripts/handpass/land-walk-lib.mjs`, over `press-walk-lib.mjs` beside it: read both whole first. `open({build:'new'})` is the build you walk, `open({build:'main'})` the live app as it was: **every fault you find is tried on both and named NEW or OLD.** Run from `raptor-port/`: `PW_NEW=/tmp/walk/new PW_OLD=/tmp/walk/old PW_CHROME=/usr/bin/google-chrome node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <your script>`. Your scripts are files, in `/tmp/walk/scripts`, importing the driver by its full path; no encoded or `data:` loader. End each with `await done(browser, 0)`. For WebKit: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
4. Do the ten ordinary minutes first, finding your own way. After it you may read `raptor-port/docs/walk-scripts.md` §3 to §5 (the traps; these before your first script), and `raptor-port/docs/find-your-way.md` §Before any route and §The Leave War and OIL. Code: only to find a control's test id. A result is never read from the code.
5. One wait in a step, 4 minutes at most, then a look. A run that may pass 4 minutes goes in the background. Make each script finish in about a minute, at most 4 browsers at once. Close every browser from inside its script, never `kill -9`.
6. The driver keeps the clock at UTC+08:00. `open({at:'2026-12-30T10:00:00'})` sets the app's day and leaves its clock running; never freeze it. Print the date the app shows.

## Who, and what things are called

Saber signs in as `ad`, the admin; Ranger as `us`, a member (`open({who})` types the passwords; never print one). P = phone, 402 × 874, touch. D = desktop, 1536 × 864 at 125%, mouse. Only Chromium gives real fingers with their own times (`tap`, `twice`, `drag`) and can be slowed (`slow: 6`). `open({names: 'iphone'})` names each touch as an iPhone does.

## How to walk

- **Press, never plant.** No writing to storage, no call into the app's code, no forced state, no script that scrolls for him. Press by the place on the screen. A state you cannot reach by pressing: NOT DONE, and how far you got.
- **Prove each press** with `trace`: which finger, when it went down, when it was heard, what it met. "Nothing happened" needs that proof too.
- **Saved** means read again after a reload, on the grid and on the Inputs page: the person, the day, the kind.
- One picture for each result that matters, one of everything you call a fault. Open them.
- **On Approvals a line waits.** As the page opens, as another list comes and after anything that moves a line but a scroll of the hand, that line ignores a press for about half a second (0.35 s from tap to tap where one line's own Approve or Refuse brought it up [D4891]). Where a step says nothing of haste, let the list stand 1 s before the first press.
- Three failed tries at one gesture: stop, NOT DONE, go on.
- **EXPECTED** is what should happen, with its source in brackets; the answer is PASS or FAIL, with what you measured. **RECORD** means write exactly what happens, no pass or fail.
- What the test browser cannot show (a real iPhone): say so, never guess.

## The promise

**A tap on the Approvals page itself that decided nothing blocks no spot, so a miss is never why the next tap is ignored** [D4892]. After a line is decided by its own Approve or Refuse, the lines that move up ignore a tap for only about 0.35 s, from tap to tap, and never before their slide is over [D4891]; a double tap decides one leave alone [D4891, D4062]. For about half a second after any window is closed over Approvals, a tap at that same spot is ignored, so a double tap on its closing button decides no leave [D4795].

**Chosen on purpose, so RECORD, never FAIL:** with the bell's list or the squadron list open, a tap just beside it on the Approvals page closes it, and a quick second tap there may decide the leave under it, which Undo brings back [D4892]. A slow double tap, more than 0.35 s from tap to tap, decides the next leave too [D4891]. With the "Pick dates…" calendar up, a tap on a line's Approve only closes it. A tap on a line hidden under the note at the foot meets the note.

## The scenarios

**A run** = presses each BEGUN at its own time and held 0.09 s, as a thumb is. After each: who is left on the list, in order; what the note says; what is SAVED. Make a list longer than the screen first: Ranger given single days of LL on every other day of June and July 2026 on the grid, Auto-approve off, or any quicker way by pressing.

**Ten ordinary minutes, Saber, P then D:** an admin with fourteen requests to clear as fast as feels natural: approve some, refuse some, miss a button now and then, change your mind with Undo, open the bell, a man's window, go on. Did any press do nothing? Did any do more than you meant?

**G1. A miss, then a proper tap** (P by fingers, also with `names: 'iphone'`; D by the mouse). The top line's Approve; 0.15 s later a tap at that same place, on the bare list as the lines slide up; 0.5 s after the FIRST, a proper tap on the Approve now there. Again with the miss at 0.25 s; again on Refuse; again Approve, miss, Refuse. Three times each, all on the top line, the list at its top and longer than the screen. EXPECTED: two leaves, the first and the next; the proper tap never lost [D4892, D4891]. Try the first of these on the live build too, and say how it differs.

**G2. A miss at rest** (P, D). The list at rest 1 s. A tap in the gap between a line's Approve and Refuse, then 0.2 s later that line's Approve; a tap on the strip of column headings just above the first line, then 0.2 s later its Refuse; a tap on a line's bare part beside its button, then 0.2 s later the button. EXPECTED: the first tap decides nothing, or, where the browser hands a finger's tap to the nearest button, that one leave; the second counts whenever the first decided nothing [D4892]. Prove by `trace` what each met.

**G3. A double tap** (P, `names: 'iphone'`, D by a true double click; P also with `slow: 6`). Two presses 0.15, 0.2 and 0.3 s apart on the top Approve, each on a fresh line, and the same on Refuse. Then the two presses 14 px above a lower line's Refuse, on the bare part of the line above it, 0.2 s apart, the second 14 px higher than the first (fingers; send the touch with a radius of 16 px if the driver allows). EXPECTED: never more than one leave decided [D4891].

**G4. A window's ✕** (P by fingers, D by a true double click). A man's window or My leave opened over Approvals so that its ✕ lies over a line's Approve or Refuse (drag the window by its bar if it does not), and left open for 1 s before the first press on its ✕ [D4790]; the ✕ pressed twice 0.2 s apart; and, on a fresh try, a second press 0.8 s after the first. EXPECTED: at 0.2 s the window closes and nobody is decided; at 0.8 s that one leave [D4795].

**G5. The bell's list** (P). The bell opened over Approvals; a tap just beside its list, on bare page near a line's button, closes it; 0.2 s later a tap at that place on the button. RECORD what is decided, and that the note names it. If a leave was decided, press the note's Undo within 6 seconds of it, with no other press and no reload between; read what is saved only after that. EXPECTED: that one leave back and waiting, nothing else changed [D4062].

**G6. Read again** (P). One browser, no reload before the end: a run of four approvals 0.45 s apart with one miss among them, two refusals, one double tap, one Undo (the note's, within 6 seconds of the decision it names), all on the top line, the list at its top and longer than the screen. The miss and the double tap's second press are meant to decide nothing. Who waits, and each man's days on the grid and on Inputs, before and after a reload. EXPECTED: only what was pressed is changed, and all of it is.

## The report

Push to a new branch `claude/cloud-walk-666-landings-g1` (never another), no pull request, never `main`: a folder `raptor-port/docs/handpass/cloud-walk/` with `report.md`, `steps.txt` (what each script printed), your scripts and EVERY picture. The repository is public: before the push look through the report, the steps and the pictures for personal details, tokens, environment values (the `thinking=` line is fine) or place names. Push what you have after every third scenario too, so nothing is lost if you are stopped.

The report, at most 1,100 words, its text your final message too: the commit, both bundles, the date the app showed, the browser versions, no model name, the `thinking=` line, start and end times. Then a table, one row a scenario: PASS / FAIL / NOT DONE / RECORD, the size, how many times, what was measured, its deciding picture's file name. Each fault: what he does, press by press; what he sees and what it costs him; how many times of how many; NEW or OLD (tried on the old build); its script and picture. What the ordinary minutes met, wanted or not. What you did not check, and what only a real iPhone can show. How many pictures, page errors seen, the branch, and a last line "END: <done> of <planned>".
