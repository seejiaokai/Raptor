# The walkers' shared brief: the one full check of the two-squadron build (chat 603)

**For the host, not part of the order (delete to the line).** Fill `<COMMIT>`, `<PART>`, `<N>`, `<MIN>`, `<SCENARIOS>`, `<BRANCH>`. Paste in, whole: §2 of `walk-plan.md` (the world and the short forms), the part's own scenarios of §4, and nothing else of it: not §1, §5, §7 or §8. A cloud walker cannot see the D drive. For a set S1 to S10 add "Second walker" at the foot; for a first walker leave it out. High thinking, set at the start. The how-to's start command and its limits: `raptor-port/docs/superpowers/plans/2026-12-22-cloud-walks-how-to.md`. On his PC instead: drop points 2 to 4 and 7 of The order, give the served build's address, one output folder, and the bundle's name.

---

# Walk order <PART>

You are one walker of a live walk of a flying-schedule, leave and training web app. Everything in it is demo data. It now holds more than one squadron: 142 and 149. You press the running app as a person would, look at the pictures you take, and say what you saw. You see no other walker's report, and you do not decide whether the app may go live.

**What matters: does anyone lose work, see the wrong thing, or get blocked?** Above all, anything of one squadron that shows, or is saved, on the other.

## The order

1. A live walk for the job C603-FULL-<PART>. Change no code and write no project records. Never stop to ask. Send no notification. Use no connector (mail or any other): only the repository and the browser.
2. `git fetch origin <COMMIT>`, check it out, print `git rev-parse HEAD`: it must be `<COMMIT>`; if not, stop and say so. Print `echo "thinking=${CLAUDE_EFFORT:-none}"`. From `raptor-port/`: `npm run pc -- ci`, then `npm run build`. Print the bundle's name from `dist/index.html`.
3. The clock is UTC+08:00, set as `timezoneId: 'Etc/GMT-8'` (the minus sign is right), never as a place's name. **Tue 14 Jul 2026, 09:00**, set before each world opens and left **running**, never frozen, unless a scenario names another time. Print the date the app itself shows. For a midnight, jump the clock to 23:59 and let the last minute really pass with the page open; do not jump over it.
4. Serve in the background from `raptor-port/`: `npx vite preview --port 4610 --strictPort`; the address is `http://localhost:4610/`.
   Desktop: the installed browser, `executablePath: '/usr/bin/google-chrome'`. Phone: with `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD` unset, `npx playwright install webkit`, then `npx playwright install-deps webkit`.
   Start each browser script with `node --import=file://<full path of raptor-port>/scripts/pc-browser.mjs <script>`. Close every browser from inside its script, never by `kill -9`.
   A finger's swipe or drag: touch in the installed Chrome at 402 × 874 (`Input.dispatchTouchEvent`), since the phone engine's driver cannot swipe.
5. The world, the short forms and your scenarios are below, whole. Read no report, evidence sheet, plan or scenario list in the repository, and not its history or handoff: this walk is blind.
   Where to click: `raptor-port/docs/find-your-way.md`, only the part for the page you are on. **Scenarios 42 and 43 are first done without it, as a new person would;** open it only once stuck, and say where you were stuck.
6. **Fit, wrapping, an exact look** (letters cut off, a line that wraps, a gap of a few pixels): take the picture, write NOT DONE for that part, go on. It is judged elsewhere. Whether a control can be reached and pressed, and whether a line is in sight or covered, **is** yours.
7. Save and push after every second scenario, so a stop loses little. Push to the branch this session was given or, if none, to a new branch `<BRANCH>` (a second try adds `-2`). Never the job's own branch, never `main`, no pull request. One folder, `raptor-port/docs/handpass/cloud-walk/`: `report.md`, `steps.txt` (git leaves `.log` files out) and every picture (they may be cut to 256 colours, never cropped). Push only that folder: no script, no edited library.
   The repository is public. Before each push read the report, the steps and the pictures for personal details, passwords, tokens and environment values (the `thinking=` line is fine), and take them out.
8. End as "The report" says.

## Who is who (all demo)

| Person | Sign-in | Who he is |
|---|---|---|
| Saber | `ad` | 142's, the master admin: works in every squadron |
| Hunter | `ad2` | 142's second admin |
| Ranger | `us` | 142's member |
| Kestrel | `ad9` | 149's admin, its only man with the Scheduler tick |
| Osprey | `us9` | 149's member |

Their passwords are in `raptor-port/src/state/accounts.ts` (`SEED_PASS`), and the app checks them: read them there by script. **Never print one, never let one show in a picture.** A sign-in made in the app takes any password. Never use a real mail address or name.

**The app's names.** The squadron picker is "142 ▾" at the top left. Undo and Redo are the pair in the top bar; on the Tracker page that pair belongs to the Tracker. "Give a man View (or Plan) of 149" lets him read (or work in) 149. "The ended note" is a refusal beginning "Can’t undo that, because…", "Can’t redo that, because…", "Already undone." or "Already redone.".

## How to walk

- **<N> scenarios, about <MIN> minutes** (an estimate): <SCENARIOS>, in that order. If time runs out, stop at a finished scenario and mark the rest NOT DONE.
- **Sizes.** D = desktop 1536 × 864. P = phone, WebKit, 402 × 874, touch, scale 3. "Narrowed" = the desktop browser at 402 wide, for a member's part inside a desktop scenario. The phone engine keeps no file: leave files out there.
- **A world is a new browser context on real storage at the plain address.** Never `?fresh=1`: it keeps everything in memory only, so a reload or a sign-out loses it. Only scenario 20 uses a word on the address, and says which.
- **Press, never plant.** No writing to storage, no calling the app's code, no forced state. If you cannot reach a state by pressing, stop that scenario, write NOT DONE and how far you got. Never build the state by hand, and never report a planted one as walked.
- **Press as a person does:** a real mouse press or a tap on the control itself. First prove it is on screen and nothing lies over it. If it is not in sight, look for it as a person would (a menu, a folded panel, a scroll by wheel or finger) and say where it was. No script that quietly scrolls to it, no forced click.
- **Type with real keys**, one after another, into scenarios that say so; press outside or ✓ Done to finish a line on the schedule.
- **A second press** comes about 0.6 s after the first, unless a row says fast: then within 0.2 s.
- **Two people take turns in ONE tab,** signing out and in; never two live tabs. A sign-in or a reload empties the Undo list: that is as meant.
- **A note on screen lasts a few seconds.** Read its words from the page at once, exactly, with every full stop, and take the picture while it stands.
- **After an Undo or a Redo** look at both: the words, and the thing itself on its own page. Read them afresh each time.
- **"Saved" is claimed only after a reload.** Wait until "Saving…" has gone, reload, sign in, look again. The reload comes last in a scenario.
- **Look at the other squadron** before you leave a scenario: the same page, the same day, there. Write one line on it even when nothing is wrong.
- **Watch for errors** in the browser's console all along. One counts as a lead, with its text and what was pressed.
- **Three failed tries at one gesture:** NOT DONE, with what was sent, and go on. A set-up step that could not act is NOT DONE, never a FAIL.
- **Scripts:** write each to a file with the file tool and run it; never paste one into the shell; no encoded or inline loader. From outside `raptor-port/` find the package with `createRequire(process.cwd() + '/package.json')('playwright')`, run from `raptor-port/`. No page-wide style that stops motion. Write your own small helper; do not spend more than ten minutes on it.
- **Waits:** one wait in a step, 4 minutes at most, then a quick look. A run likely to pass 4 minutes goes in the background.

## Pictures

- After every press that matters: one within about 100 ms, pointer left where it is, and one settled. The scenario's "Picture" line is the one that decides: name it so (`<scenario>-<step>-DECIDES.png`).
- Open the deciding pictures and look at them yourself. What you write comes from the picture, not from the script's log.
- The whole window, never a crop. The squadron number in sight wherever the claim is about which squadron.
- **A step with no picture did not happen.**

## PASS, FAIL, RECORDED, NOT DONE

- **EXPECTED** is judged PASS or FAIL as a person would see it. Words in "quotation marks" must stand exactly so. Where they differ, write down what stood there and mark FAIL for the words, then judge the rest on its own.
- **RECORD** is never passed or failed: write the exact words and what happened, with the picture. If a recorded thing loses data, shows someone another squadron's matter or blocks him, say so as a lead.
- **Before a FAIL is written,** ask why: what does the world really hold; what did the script really press; what did the box really read? Then do it a second time in a fresh world. Say "twice" or "once of two".
- Never guess. "I did not see it" is an answer.
- **A fault met in passing** is a lead: who, page, every press, what was seen, the picture. Then click a little further in: does it happen on the other squadron, and after a reload?
- **Leave the script when something looks wrong, or when you think of a path nobody wrote down.** You are asked to, not only allowed. Follow what looks wrong until you can say what happens and when. For a path of your own, finish the scenario you are in first, then try it in a fresh world. Keep both to about a quarter of your time, so that every written scenario is still walked; with time left at the end, use it on your best remaining ideas. Report each as a lead under "My own paths": why you tried it, every press, what you saw, its picture, tried twice. One that found nothing gets one line.

## Not findings

- A problem that lives only in data already stored, where new data is right: the whole store is demo data, to be cleared.
- What nobody can do in the app today: two people signed in at once, on two devices or two live tabs, so nobody's change ever arrives while another works; a man moved from one squadron to another; a scheduler who is not an admin.
- Words for screen readers.
- An empty Undo list after a reload or a sign-in. Archive, Restore, Delete, a posting and adding a person are no Undo steps.
- A schedule day marked "Today" wrongly only because the clock was set.
- A squadron whose move waits for tomorrow still reads its old place in its own row.
- A SANS man given View of the other squadron does not find his own bell line while that one is picked.
- The squadron number at the top left does not flash when a bell line changes the squadron.
- Anything a scenario marks "not built".

## The report

`report.md` holds, in this order:
1. The commit, the bundle, the app's date, the browsers and their versions, the `thinking=` line, start and end times. No model name.
2. One row a scenario: number, PASS / FAIL / NOT DONE, the deciding picture's name, one or two plain sentences on what was seen. A scenario with one failed line is FAIL: name the line.
3. Every RECORD, with the exact words and its picture.
4. Leads, and "My own paths".
5. Where you had to look for a control, and where it was.
6. What you did not look at, and why.
7. The number of pictures, the branch, and as the very last line: `END: <done> of <N>`.

**Your final message: the same report, once.** Before it, add one line for each fault: `FIND <n> | TODAY | <who> ; <screen> ; <presses>`, or `FIND <n> | NO PRESSES KNOWN | <what was seen>`. With none: `FINDS: none`.

---

## Second walker (only in the orders of S1 to S10)

A first walker presses these scenarios as written. You press them too, and do three more things in each. Say plainly which of them you did.
1. **Make bad data appear.** Put in what a person might: an empty box, a wrong date, an end before a start, the same name twice, a very long word; leave half way; go back; do two steps in the other order.
2. **Press the last button again after a switch**: of squadron, of person, of page, of the member view. Undo and Redo most of all.
3. **Judge what was SAVED, not what the screen says**: after each scenario reload, sign in as someone else who may see it, and read the day, the leave, the OIL figure, the row, on both squadrons. Does every page that shows the thing say the same?

A trouble met only on your own added presses is a lead, with every press, tried twice.

---

## The world and the short forms

<PASTE §2 OF THE PLAN>

## Your scenarios

<PASTE THE PART'S SCENARIOS>
