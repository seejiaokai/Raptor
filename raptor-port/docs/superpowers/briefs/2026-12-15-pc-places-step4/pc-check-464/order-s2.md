# Work order: build the PC-check harness from a design (chat 464, 17 Dec 26)

You write; you do not run. Do not run any script, test, npm or node command (the host runs the self-test after you).
Write only in D:/raptor-work/464/s2/ (create it). Everything else is read-only reference.

## The design you build
D:/raptor-work/chats/Raptor/objective-hopper-cf647f/raptor-port/docs/superpowers/briefs/2026-12-15-pc-places-step4/fable-464-harness-rethink.md
- a fresh designer's rethink after two failed read rounds. Read it whole. Build section 4 ("WORK ORDER FOR THE BUILDER")
exactly: 4.1 files, 4.2 the case skeleton, 4.3 the recorder, 4.4 every case, 4.5 the self-test, 4.6 corrections.
Build BOTH the lean and the full variants (the owner has not chosen yet; the same scripts serve both - the full-only
variants are: K4 close, K5 bash, the 14-minute expiry sleeper of proposal 3, D2, W3 b13/b0/c and the sn-cover launch,
L2's thirteen gap builds, F1(d) after three minutes). Section 1-3 and 5-6 explain why; follow them where they bind.

The plan the cases come from: same folder, pc-check-combined.md (section 0 lines 46-106; K 287-317; D/W 318-382;
L/O/F 383-452; Z1 453-465). The scheduler under check: raptor-port/scripts/ (gatelock.mjs, pc-record.mjs,
pc-places.mjs, pc-browser.mjs). The proven helpers to import unchanged: D:/raptor-work/460/pc/run/s/ (trial.mjs and the
stand-ins; a byte-identical copy is in D:/raptor-work/464/s/). At run time s2/ is copied to D:/raptor-work/460/pc/run/s2/
and run from D:/raptor-work/460/pc/run, so import "../s/trial.mjs" and launch stand-ins from "../s/".

## One addition to the design (the owner's ruling for this check: "screenshots and logs for every step")
Add k.shot(label) to case.mjs: an asynchronous full-screen picture of the desktop saved as
<attempt>/shots/<NN>-<label>.png, by a plain .ps1 file (System.Windows.Forms + System.Drawing CopyFromScreen,
-NoProfile -ExecutionPolicy Bypass -File, as trial.mjs ps1()). It never throws: a failed picture writes
"SHOT-FAILED <label> <reason>" and the case goes on. Call it in every case at its deciding moments: after each press or
close, at each status the JUDGE text names, and at the end of the body. Add a self-test step S7 that takes one picture.

## Rules (from the design, repeated because they matter most)
- Scripts act and record; they never compute PASS/FAULT about the scheduler. Gates only about the script's own
  preconditions; every gate and every await has a deadline.
- The recorder is a separate detached process; it never opens a file inside checks-lock/ or record/.
- Clean-up always runs and stops only what the case started, by verified pid plus creation time.
- Only the Windows plumbing in trial.mjs (env, run, inConsole, bg, ps1, kill) for launching. Do not use trial.mjs's
  until, census, exitOf or lastTick.
- No encoded loaders, no --import=data:, nothing in NODE_OPTIONS. Plain ASCII in matches (write "." for the long dash).
- About 1,200 lines in all; regular, small case files.

## Your final message
The file list with line counts; for each case the exact command (working folder D:/raptor-work/460/pc/run) and which
variants are lean and which full; the self-test command and what each of S1-S7 should print when it works; anything in
the design you could not build as written, and why.
