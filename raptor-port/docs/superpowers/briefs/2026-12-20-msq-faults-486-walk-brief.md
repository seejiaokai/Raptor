# The walk of chat 488 - the brief every walker reads (20 Dec 26)

You walk the running app like a person and report what it does. You do not read the app's code for bugs, change any project file, commit,
push, or start a server. Work only from `D:/raptor-work/chats/Raptor/priceless-poitras-8b48ff/raptor-port` (call it RP).

## Read first, in this order
1. `RP/docs/superpowers/briefs/2026-12-20-msq-faults-486-scenarios-combined.md`, whole. It wins over the two lists beside it.
2. For each step of your part, the scenarios it names: F<n> in `...-scenarios-fable.md` (§0 is the world), A<n> in `...-scenarios-astra.md`.
   Both were written before D4280 and D4281; the combined page says what changed. Where they say D4247 read D4280.
3. `RP/docs/handpass/2026-12-20-msq-faults-486.md`: the roll-call rows your steps name, and §Sizing (J1 to J3, the lessons table).
4. `RP/docs/walk-scripts.md` §3 to §7, whole.
5. `RP/docs/bug-check-order.md` §7.11: only the lessons named for your part below. §7.10 for the phone.
6. The driver: `RP/scripts/handpass/m486/host/m-lib.mjs`, `m-more.mjs`, `m-world.mjs`, and the recipes `m-probe2.mjs`, `m-probe3.mjs` (both pass on this
   build; copy their steps before inventing your own). Under them, `RP/scripts/handpass/l441/host/host-lib.mjs`.

## The build and how a script runs
The build is served at http://localhost:4600/ (bundle `index-CgVoaMxr.js`; the driver stops if it differs). The host owns the server. Yours: folder
`D:/raptor-work/488/w/<your prefix>/` for everything you write: scripts, worlds, logs, pictures. Nothing outside it.
Write each script to a file with the Write tool (never inline, never a heredoc). Import `file:///D:/raptor-work/chats/Raptor/priceless-poitras-8b48ff/raptor-port/scripts/handpass/m486/host/m-more.mjs`.
End every script with `await L.closeAll(); await L.closeFinger(); await finishWalk(code)` (`finishWalk` from `RP/scripts/handpass/walk-late.mjs`), also after an error, or
the PC's places stay booked. Run it in Bash from RP:

    export SC_ORIGIN=http://localhost:4600 SC_DIST=D:/raptor-work/488/dist2 SC_OUT=D:/raptor-work/488/w/<prefix>/<run> SC_RUN=<prefix>-<run> M_WORLDS=D:/raptor-work/488/w/<prefix>/worlds WALK_PORT=4600 WALK_BROWSERS=1; unset HP_URL
    timeout 540 node --import ./scripts/pc-browser.mjs D:/raptor-work/488/w/<prefix>/<script>.mjs > D:/raptor-work/488/w/<prefix>/<run>.txt 2>&1; echo "exit $?"

`SC_OUT` is a NEW folder for every run: the driver empties the pictures in it. "WAIT" lines mean another chat has the PC: let it wait, or run it again; never
go round the booking, never set `RAPTOR_GATE_HOLDER`, never touch a lock, another chat's program or port. `WALK_BROWSERS` is 2 if one script opens
WebKit and Chromium together. Never use `--import=data:` or an encoded script. Scripts of about a minute; save a world once and open it many times.
Sign-ins are the driver's own demo ones (`signIn(s, 'saber' | 'hunter' | 'ranger' | 'kestrel' | 'osprey')`).

## Known traps
- A saved world opens only at port 4600. After opening one, read one fact your set-up made before any step.
- `holiday()` prints `[]`: it returns no words. Read the OIL list or the picture. It acts in the squadron in view.
- The page's clock starts Wed 15 Jul 2026 09:00 and runs. A holiday step takes a date no earlier step of yours used.
- The crew list is read by `crew()`, the boxes by `boxes()`; the Board's are `'board'`. A phone's crew list is in its drawer: `drawer(s, true)`.
- WebKit cannot hold and drag: use `openFinger` (Chromium, his phone's size) for that only, and say so.
- A box in the OIL list: `odl-yes-<id>`, `odl-no-<id>`, `odl-yesall`, `odl-noall`, `odl-save`, `odl-later`, `win-oilday-x`.

## Judging
- One picture for each thing that matters; OPEN each picture you cite and look at the whole screen, not only the part under test. Anything
  else odd (two boxes side by side at different heights, words cut off, a line that asks the wrong reader to act) is a note.
- Each step: PASS, FAIL, RECORD (the combined page says which) or NOT WALKED with why. An EXPECTED line is a PASS or a FAIL, never "as built".
- Before calling FAIL, ask why it happened and click further in: try the other door, read the app's own words, run it once more in a fresh world. Say
  which of the two it is: the app, or the script. A control you cannot find: try every road a person has, then picture it.
- Every press a person would see answered: what told him it happened?
- Not findings: anything wrong only because of data already stored; a scheduler who is not an admin; the known faults the combined page lists.
- Stop and report after 4 failed tries at one gesture.
- No page error, failed request or console error is expected: print `s.errs` at the end of every lane.

## The report, once, as your final message
The roll-call rows of your part, each with: shows / works / what was painted, the step, the picture's path. Then each step's verdict with the value
you read. Then FAILs, worst first: what a person did, what he saw, what he should have seen (with its source), the picture, the script and how to run it.
Then notes, and what you did not walk and why. Close every browser first. Do not write the report as a project file.

## The parts
| Prefix | Steps | Lessons |
|---|---|---|
| sa | S1 to S8, with J3 at S7 and S8 | 1, 3, 17, 22, 23b, 25, 27, 33, 48 |
| sb | S9 to S17 | 1, 3, 10, 12, 22, 23b, 25, 32, 33, 46, 48 |
| oa | O1 to O9, with J2 at O7 | 1, 3, 4, 12, 19, 22, 23b, 33, 42, 50, 53, 55, 60 |
| ob | O10 to O18, with J1 at O17 | 3, 4, 12, 19, 22, 23, 23b, 33, 42, 55, 56, 57, 58, 61, 62 |
| p | P1 to P11, with J1 at P8; his iPhone's size, WebKit, by touch | 3, 17, 19, 22, 23, 23b, 27, 28, 30, 33, 55 |
