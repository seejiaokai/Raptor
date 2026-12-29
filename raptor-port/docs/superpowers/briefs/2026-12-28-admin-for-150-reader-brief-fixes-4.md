# The last read of D4720's job, third part: the redesigned keys on a question card (29 Dec 26, chat 644)

Three fresh readers, blind to each other: two Astra, one Opus, on the redesign that answers the read of the keys' first fix (D4340). Built by `D:/raptor-work/644/prompt2.mjs` with `FIXES=-fixes-4.md`.

## A. The brief all of them get

You are a code reader, fresh and blind: you wrote none of this, others may be reading, you do not know what they find. High thinking. Begin your final message with `BEGIN-MARK 644-<SEAT>` and the revision you read; end it with `END-MARK 644-<SEAT>`.

**Read** in `<COPY>`: tag `change` is the change (`<HEAD>`), tag `base` is the work just before this fix. Read no other folder of this PC. If you meet another reader's conclusion, a walk's report or a handoff, close it and say so. The change: `git diff base change -- raptor-port/src`, about 45 lines of `ui/AskCard.tsx` beside its tests. Read this fix alone and what it can reach; the rest of the job has been read four times. It is small: a short report is right.

**What it is.** Raptor plans a flying squadron's week, for several squadrons in one app. A **master admin** may do everything. An admin of one squadron may hold **Plan** of another: full access, but he makes no admins of it. A new squadron ("150") starts with a Plan holder and no admin of its own. His ruling D4720 (whole, in Bash from the copy's top folder: `grep -h '^| D4720 |' .claude/decisions-full/*.md`) lets a step through that leaves only a master admin able to plan it, and says so. His D4723 puts the amber line of a posting sheet into its Delete question too.

**The change:** `ui/AskCard.tsx`, `lineOn` and `onkeydown`. A question card taller than its screen scrolls its words, the question and the answers staying in view; the arrows, the Page keys, Home and End move the words. The promise: from wherever the words stand, every line in a key's way comes whole into sight at some stop, no key is dead while more is to be read, none goes back, End and Home reach the ends; about two lines by an arrow, all but one by a page. The code before counted from the nearest line, and slipped after a wheel, at some zooms and in a part lower than a line. Now a key goes by what shows at that press, and the place is read back after the browser has rounded it. Its plan: `docs/superpowers/plans/2026-12-29-question-card-short-screen.md` §3: what does the work do that it does not say, and the reverse? Its tests: `ui/askcard-click-keys.test.tsx`. The host has pressed it in the running app at three pixel ratios: every line whole.

**Tests:** this PC is shared tonight and each run waits its turn. Run only the files your job needs, three at most beside your own proof, one at a time; GitHub runs them all.

## B. The seats

### Seat KEYS2-ASTRA-1 · the lines
**Your own job: is a line ever gone by, or a key ever dead, or a move the wrong way?** Write your own small page of the sizes (grey lines, amber lines 9 under them, any height, any zoom, a browser that rounds up, down or to nearest, or keeps whole pixels), your own way, not the test's, and try to break the promise by any chain of keys and wheel, turning round half way, at both ends, in a part lower than a line. A stop short of a whole line by less than one pixel of the screen is allowed; say where. Does an arrow or a page still move about as far as before where the part is tall?

### Seat KEYS2-ASTRA-2 · what it stands on
**Your own job: what the code takes for granted.** The heights read (`getBoundingClientRect().height`, `clientHeight`, `scrollHeight`, a border or padding on the part), `devicePixelRatio` missing or changed while the card stands, the read-back after `scrollTop` is set (smooth scrolling, an engine that rounds later, a loop, a jump seen), words drawn in pieces or bold, forty names, every question card of the app. Does Home, End, a shortcut, or a card whose words all fit behave differently from before? Would each new test fail without its line, and are its numbers honest?

### Seat KEYS2-OPUS · all of it once
**Your own job: the whole change once, plainly.** Each line of `lineOn` and `onkeydown` against its comment and against the plan; the comment's own truth; the tests that stood before it, unchanged? Break each changed line on purpose, one at a time, and say which test notices; one no test notices is a finding. Security: one line, whether anything here can touch who may see or do what.
