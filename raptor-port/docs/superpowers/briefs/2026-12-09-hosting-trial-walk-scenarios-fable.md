Model: Fable 5.2 (claude-fable-5-2), a fresh helper. No handoff block was pasted into my context; I read none. I opened only files inside D:/raptor-work/327/scen-copy and wrote or changed nothing.

Read: the brief; the plan whole; the baseline; the research's player sections (address, content rules, versions, storage, phones); the T2 design §3–§4; the [M365-HOSTING-TRIAL] item; full rows D3365, D3076, D3364, D3366, D3381–D3387, D3402, D1532, D1551, D1635, D223, D464 and the look-only rows; all of `src/powerapps/` (non-test), `main.tsx`, `App.tsx`, `logout.ts`, `pageload.tsx`, `pagedownload.ts`, `storage/boot.ts`, `docstore.ts` (part), `DocViewer.tsx`, `fileStore.js`, `export.ts`, `printpdf.ts`, `AccessScreen.tsx`, `accounts.ts` (sessionNow), `index.html`. Not read: `pa-publish*.mjs` beyond its header check, `people-accounts.md`, `walk-scripts.md` — say so if that matters.

## 1. The roll-call

| Thing | Where | This build |
|---|---|---|
| Sign-in card (name + password) | `Login.tsx` via `App.tsx` | MUST NOT show, ever (D3365, D223) |
| Start-up claw while Microsoft is asked | `index.html` `#bootclaw` | MUST show alone, no line (D3381) |
| "This account isn't on the list" | `PaGate.tsx` | MUST show for a third account; no button (D3383) |
| "Microsoft hasn't answered yet" + Retry / "Asking Microsoft…" | `PaGate.tsx` | MUST show after 10 s without an answer (D3386, T2 d) |
| "Your access is suspended" | `AccessScreen.tsx` | MUST show, words unchanged, "Signed in as us/ad", no Sign out (D3382) |
| "Request access" form and "Waiting for an admin" pass | `AccessScreen.tsx` | MUST NOT be reachable (no pending session is made) — confirm never seen |
| Top bar "Logout" | `Shell.tsx` `#logout` | MUST NOT show |
| Phone menu "Logout" row | `Drawer.tsx` `#drawerLogout` | MUST NOT show, no empty row left |
| Access screens' "Sign out" | `AccessScreen.tsx` `#accOut` | MUST NOT show |
| Tracker's Save / Discard / Stay on sign-out | `tracker/role.js` via `logOut` | never reached — RECORD what protects unsaved chart work instead |
| Words that tell a person to sign out: "You have been deleted by your posting out — please sign out" (bell + toast, `leavewar/sync.ts`) | Leave War posting | RECORD if reachable; names a button that is not there |
| Words "…can sign in now / again", "Sign-in suspended" dots | Admin → Users (`UsersPanel.tsx`) | RECORD — in the trial nobody else can get in |
| "Signed in as Saber · Admin", name badge, member-view switch | Shell, Drawer | MUST show as on Vercel |
| Failed-download card "Couldn't open the Leave War / the Tracker" + Retry | `pageload.tsx` | MUST show on a failed page file; Retry reloads with no fetch (T3 a) |
| Start-up failure pages: "could not load its data" (Retry), "has been updated" (Reload), "needs more room" (Retry) | `main.tsx` | RECORD if met; each reloads the frame |
| Reloads the app makes itself | `pageload.tsx`, `main.tsx` ×3, `signin.ts` (Retry when a session was lost) | each: sign-in must answer after it |
| Reloads that must be dead | `logout.ts` (both) | MUST NOT happen |
| Saving state: corner indicator, "Not saved" band + Retry, "Not kept" band | Shell, PaGate, AccessScreen, Tracker corner | "Not kept" MUST NOT show in a normal profile; MUST show where the browser refuses storage (D1901) |
| Document viewer: photo | `DocViewer.tsx` `<img>` from a data: address | MUST show (T3 d) |
| Document viewer: PDF | `<iframe>` from a data: address | RECORD (T3 d) |
| Tracker Export | `fileStore.js` plain download | MUST produce a file on Chrome/Edge (T3 c, D464) |
| Tracker Import | plain file box | MUST open and read a file |
| Schedule / Quals CSV export; Holidays CSV import; input attachments' file box | `export.ts`, `HolidaysPanel`, `InputWindow` | RECORD each |
| Print schedule | `printpdf.ts` hidden frame + `print()` | RECORD |
| "Leave site?" | `storage/boot.ts`, Tracker `core.js`, `App.jsx` | RECORD |
| Refusal tally | `window.talonRefusals` + one console line per kind | read on every page — see defect 1 |
| Test switches `?savefail ?nostore ?fresh ?kbdebug ?swdebug ?dragdbg` | read from the frame's own address only | not wired to the player's parameters — RECORD whether any arrives; else "not walked" |

## 2. Scenarios, most likely to fail first

Each: account · device. "Pic" = a picture settles it; "Meas" = needs a measurement.

**S01 — iPhone Safari: does anything survive a full close.** Saber · iPhone Safari (play link, `/play/e/…` form). Open; move one person on a day; attach a photo to an input; wait for the saved mark. Swipe Safari away fully; reopen the link. EXPECTED: RECORD (the research predicts Apple's browsers throw third-party storage away; plan T3 "tried and reported"). Also record whether a "Not kept" band showed before closing — if the data vanishes with no band, the app told him it was kept when it was not: a finding (D1901's promise). Pic, both moments.

**S02 — same in the Power Apps iPhone app.** Saber · iPhone, Power Apps app. As S01, closing the app from the app switcher; then again after only backgrounding it 10 minutes. RECORD; report apart from S01 (plan §2).

**S03 — a real Retry after a new version.** Saber · PC. Open the app; do NOT open the Tracker (on a desktop the Leave War downloads by itself about 2 s after the first idle moment, so "the Leave War for the first time" proves nothing on his PC — use the Tracker, or the Leave War only at phone width before any pause). Host pushes a version in which the Tracker's file really changed. Open the Tracker. RECORD first whether the old file still comes (then no card: note "old versions stay live", and how long). If the card shows: press Retry. EXPECTED (T3 a, D1635, T2 f): claw, the frame reloads, no password card, Saber is in, the Tracker opens by itself. DISPROOF: Microsoft's error page or a blank inside the frame (each push lands on a new dated path — the old path may be dead for a reload too); the card again in a loop; the week instead of the Tracker; a "not on the list"/"hasn't answered" page. Meas: count the reloads; which version is running after (add a visible difference to the pushed version, e.g. via a harmless Tracker word, removed after).

**S04 — the same with unsaved Tracker work and a week edit just made.** Saber · PC. As S03 but edit a chart first (unsaved) and move a person 1 s before Retry. EXPECTED: the week edit is there after the reload (the unload flush); for the chart, RECORD whether "Leave site?" came and what was lost. Pic + stored state after.

**S05 — PDF in the viewer.** Saber · PC. Attach a small PDF (under 1 MB) and a large one (5–7 MB) to two inputs; open each in the viewer. RECORD (T3 d). Prediction: blank frame (frames from data: are outside the player's default rule); if small shows and large does not, that is the browser's 2 MB address limit, a separate fact. Then reload and reopen each. Pic + the console's refusal line.

**S06 — photo in the viewer, reload, full close.** Saber · PC, normal (not private) profile. Attach a JPEG and a PNG near 8 MB and a small one; open each; step the pager. EXPECTED: each shows (T3 d). Reload the player page: still there. Close the whole browser, reopen: still there (plan §2). DISPROOF: "No document on file for this entry" after either — the documents' own store is separate from ordinary saves and can fail alone, silently. Pic.

**S07 — iPhone: tapping a small box zooms the page.** Ranger · iPhone, both apps. Tap a typing box in an input window and the Leave War sheet. EXPECTED: no zoom-in (D1567; the phone-size setting, T3 b). Prediction: it zooms — the setting is written into the app's own page, and a page inside a frame cannot set the phone's zoom. DISPROOF: the screen jumps larger; he cannot pinch back out. Pic after each tap (D1281).

**S08 — iPhone keyboard over the bottom boxes.** Ranger · iPhone, both apps. Open an input, tap the lowest box (remarks); type. EXPECTED: the box is scrolled clear of the keyboard (D1048). DISPROOF: box under the keyboard; the window's buttons unreachable; after the keyboard closes the page stays shifted. Pic with the keyboard up.

**S09 — iPhone downloads.** Saber · iPhone, both apps. Tracker → Export; schedule CSV. RECORD: does a file arrive, where, does it open with the right contents. Prediction: nothing happens inside the Power Apps app. If Export is dead there, his only backup of his charts (D464) has no door on the phone — a platform flag.

**S10 — print.** Saber · PC, then iPhone Safari. Press the schedule's print. RECORD: print dialog or nothing; if a dialog, whether the preview is the schedule (not Microsoft's page, not blank). Then Ctrl+P from the keyboard: RECORD what prints. Pic of the preview.

**S11 — storage refused by the browser.** Ranger · PC. Open the play link in a Chrome Incognito window and an Edge InPrivate window with default settings (third-party cookies blocked there); then in the normal profile with third-party cookies blocked in settings. EXPECTED where the browser refuses: the app still opens, "Not kept — this browser loses your work on a reload" on every page, the Tracker corner not saying saved (D1901); the Leave War and the Tracker still open. DISPROOF: blank app; claw forever; no band yet a reload loses the edit. Note: the 9 Dec first look was in private windows — say which this was. Pic.

**S12 — first check, PC normal profile.** Both · PC, built-in browser. Open; look for any band; make one edit; reload the player page; fully quit and reopen. EXPECTED: no "Not kept", edit kept both times (plan §2 first check). Meas if tools reach the frame: the stored keys exist under the app's own address.

**S13 — closing the player with unsaved Tracker work.** Saber · PC. Edit a chart, do not save; (a) close the tab; (b) press the browser's reload; (c) use Microsoft's sign-out in the header; (d) navigate back. RECORD for each: "Leave site?" or not; what is lost (T2 e — the app's own question is never reached here). Pic of any question; state after reopening.

**S14 — forms that save on submit.** Saber · PC. SANS settings, Inputs settings, the Tracker's flex settings: change a value, press Save; again with Enter. EXPECTED: as on Vercel today — saved, window closes. DISPROOF: nothing happens (a locked-down frame can refuse form submission; these three save through the form's submit). Pic + the value after reopening.

**S15 — a slow answer.** Ranger · PC, network throttled to slow (browser tools) or a tethered weak phone signal. Open the link. EXPECTED: claw only (D3381); after 10 s "Microsoft hasn't answered yet"; Retry reads "Asking Microsoft…" and cannot be pressed twice; once the answer comes, the app — never "isn't on the list", never the password card (T2 d, D3386). DISPROOF: "not on the list" for his own account; a blank page; the page swapping under him when a late answer lands without a press. Meas: time claw → page.

**S16 — no answer at all.** Either · PC. Copy the frame's own address (from the page source) and open it in a tab without the player. RECORD: Microsoft's error, or TALON's "hasn't answered yet" after 10 s; then Retry twice. EXPECTED if TALON loads: the Retry page each time, never the app, never the demo (T2 d; nobody gets in without the player's answer).

**S17 — a third Microsoft account.** Third account · PC. Needed: it is the only way to see "isn't on the list" with the real sign-in, and to see Microsoft's own wall. He makes a third user (free; a spare trial licence). (a) Not shared the app: open the link — RECORD Microsoft's page. (b) Shared with play access: EXPECTED "This account isn't on the list" with D3383's exact words, no button, no name or address shown, and Microsoft's sign-out reachable in the header as the page says. DISPROOF: the demo opens; a Retry button; the password card. Cheaper fallback if he will not make one: publish once with the member's id blanked — Ranger then gets the page; restore and republish.

**S18 — both accounts in one browser profile.** Both · PC, one profile. As Saber: Admin → Users, suspend Ranger's account; move a person. Sign out with Microsoft's header; sign in as the member; open the link. EXPECTED: "Your access is suspended", "Signed in as us", "Ask an admin to enable it when you're back.", no Sign out (D3382). Then sign back as Saber, enable Ranger, switch again. EXPECTED: Ranger in the app, seeing Saber's moved person (one browser = one demo world, D3365), Undo empty for Ranger (D148). DISPROOF: Ranger opens as Saber or keeps admin doors; a Sign out button; a stale Saber screen after the Microsoft switch without a reload — RECORD that last one exactly.

**S19 — two profiles stay apart.** Both · PC, two profiles. Saber publishes a day and edits a person; Ranger's profile: reload. EXPECTED: Ranger's week unchanged (T2 g). Then Ranger files an input; Saber reloads: not there. List for the report which two-person stories therefore wait (approvals, bell lines). Pic each side.

**S20 — Ranger's doors.** Ranger · PC and phone width. Sweep every page and the ☰ menu. EXPECTED: no Edit Schedule, no Admin, no Logout anywhere, own-row editing as a member on Vercel today (D3365; two surfaces agree — compare with the GitHub link signed in as `us`). Saber the same against `ad`; note results are the master's (T2 h). Pic per page.

**S21 — every reload, sign-in after each.** Saber · PC. Five times: browser reload of the player; reload while the claw is still up; reload with an input window open; duplicate the tab; reopen a closed tab. EXPECTED: claw → app, same person, each time; no second session, no flash of either gate page (T2 c, d). Meas: count gate-page flashes (video or rapid pictures).

**S22 — overnight.** Saber · PC, then iPhone. Leave the app open with an input window half-typed overnight. Morning: (a) keep typing and save; (b) open the Tracker for the first time; (c) reload. RECORD: Microsoft's own "sign in again" layer or not; whether the save lands; whether the frame's reload still works (its address may have expired); whose session it is. Plan §2 (iPhone: "an edit unsent").

**S23 — drag past the frame's edge.** Saber · PC. Drag a puck in Edit Schedule and release (a) over Microsoft's header, (b) outside the browser window; drag a Tracker ball the same; drag a Leave War bar. EXPECTED: as on Vercel — dropped or cancelled cleanly. DISPROOF: a ghost stuck to the pointer; the next click drops it somewhere; scrolling locked. Pic after release + one more click.

**S24 — Tracker Export then Import, PC.** Saber · PC, Chrome-family and Edge. Export: EXPECTED a `.json` in Downloads, the Tracker saying it downloaded (T3 c). Open the file: every chart is in it. Change a ball; Import that file: EXPECTED the plain file box opens, the change is undone. Cancel the box once: nothing changes, the button works again. DISPROOF: dead button; empty or zero-byte file (the file's address is let go at once after the click). Meas: file size and a chart name inside.

**S25 — CSV opened and read.** Saber · PC. Schedule export and Quals export. EXPECTED: file arrives; opened in Excel it shows this week's published days, names readable (plan T3 "contents read"). Holidays import: pick a CSV — the file box opens and rows arrive. DISPROOF: no file; blocked-download notice from the browser — picture it.

**S26 — refusal tally on every page.** Saber · PC. Visit every page, open every window type, the viewer (photo, PDF), print, exports, drag. Read the tally (or, if the frame cannot be reached, the console lines). EXPECTED: nothing beyond what S05/S10 already recorded. Each new kind is a platform flag (T3 sweep). Meas. See defect 1 — early refusals and counts are not readable as built.

**S27 — Microsoft's header and frame, PC at 125%.** Both · PC. RECORD with pictures: what the header shows (app name "Raptor" beside the app's "TALON"; an Edit/maker door for Saber the owner vs Ranger; settings, help, account menu); the room left; whether the app's fixed top bar, pinned grid headings, bottom sheets and full-screen windows (the board, the viewer) sit right and nothing hides under the header or leaves a second scroll bar. Compare a week screenshot with the GitHub link at the same window size.

**S28 — the header hidden.** Saber · PC. Add `?hideNavBar=true` to the play link. RECORD: does the header go, and is there then any way to sign out of Microsoft (the "not on the list" page tells people to use the top of the screen).

**S29 — parameters and deep links.** Saber · PC. Add `?savefail=1`, `?nostore`, `?fresh=1`, an unknown `?x=1`, and `#anything` to the play link. RECORD each: refused by the player, ignored, or acted on (plan §2: "read from the player's parameters … or listed as not walked" — the code reads only the frame's own address). If none arrives, the "Not saved" band, its Retry, and both Retry guards against a waiting save are NOT walked in the player — say so.

**S30 — keyboard before a click.** Saber · PC. Load; without clicking inside the app press Ctrl+Z, Esc, Tab, arrow keys; then click once inside and repeat with a window open. RECORD where the keys go; EXPECTED after a click: as on Vercel (Undo, Esc closes the top window only).

**S31 — iPhone gestures.** Ranger · iPhone, both apps. Pinch the week grid, the Leave War grid, the Tracker; pinch on a non-grid area; rotate with a window open and with the keyboard up; swipe from the left edge. EXPECTED: grids zoom by themselves, the page does not (D1567); rotation keeps the window usable. RECORD the edge swipe (it may leave the player with work unsaved). Pic right after each (D1281).

**S32 — iPhone: the two link forms and Microsoft's sign-in.** Both · iPhone. The `/play/e/…` link in Safari; the same link when the Power Apps app is installed; the app's own list. RECORD: which opens where; sign-in steps (Authenticator); time to the week; claw seen; bottom controls clear of the home bar; Microsoft's sign-out found in each.

**S33 — iPhone photo from the camera.** Ranger · iPhone, both apps. File an input for himself, attach → Take Photo and → Photo Library. RECORD: permission prompts, whether the photo attaches, shows in the viewer, and (with S01/S02) survives.

**S34 — start-up file fails.** Saber · PC, if request blocking is available. Block the sign-in's own file; reload. EXPECTED: "TALON could not load its data … Retry" — never a claw forever (main.tsx's note). Unblock; Retry: in. Else list as not walked.

**S35 — a push while he is mid-edit, then reload.** Saber · PC. Edit; host pushes; keep editing 2 minutes; reload the player. EXPECTED: the new version, every edit kept, demo not reseeded (the research: the app's address stays the same across pushes). RECORD any "new version" notice from Microsoft. DISPROOF: the demo back to fresh — then every publish wipes the testers' data.

**S36 — two tabs, one account.** Saber · PC. Two tabs of the player; edit in one; look and edit in the other. EXPECTED: as on Vercel today in two tabs (two surfaces agree). RECORD differences only.

**S37 — admin words that are untrue here.** Saber · PC. Admin → Users: add a person with a sign-in; suspend and enable one. RECORD the toasts ("… can sign in now") and dots; nothing to fix without his word — for the report's list of words that mislead inside Power Apps.

## 3. Platform questions (D1551)

1. Does the iPhone keep the app's saved data after a full close — Safari; the Power Apps app? (S01, S02)
2. After a new version, do old page files stay live, and for how long? (S03)
3. Does reloading only the frame work — after a push, and after a night? (S03, S22)
4. Does the note of the page to reopen survive the reload? (S03; on iPhone, repeat S03 there if S01 passes)
5. Does Microsoft answer who is signed in after every kind of reload? (S21)
6. Are frames, downloads, printing, form submission and "Leave site?" allowed by the frame's lock-down? (S05, S24–25, S10, S14, S13)
7. Do any parameters on the play link reach the app? (S29)
8. Can an app inside the player stop the iPhone's zoom-on-tap and learn the keyboard's height? (S07, S08)
9. Is the app's storage shared by every app of the environment and every account in one browser profile? (S18; and [DB-LIMITS-TEST]'s own prefix, plan §3)
10. Can the built-in browser's tools reach into the frame, and can the console of the frame be read? (first step; S26)
11. Does a private window or blocked third-party cookies turn every save into "Not kept"? (S11)
12. What does Microsoft's session expiry do to an open app? (S22)
13. Does a user without the app shared, or without a licence, meet Microsoft's wall before TALON? (S17 a)

## 4. Explicit negatives — nothing for the walk beyond the unit tests

- The digest match itself (GUID cleaning, braces, case, same account on both lines): pure, tested; the walk only needs S17/S18.
- The public bundle not stating ids; the normal build unchanged: gates, not a walk.
- The probe bridge absent: build-time; nothing to press.
- "Request access" / waiting pass: no pending session can be made here; S20's sweep confirms.
- The dead sign-out reloads: no button reaches them; S20 confirms no button.
- A session lost "by a route nobody foresaw" (Retry page that reloads): no hand route found.
- "TALON has been updated" and "needs more room" start-up pages: need a format change or a full store — not reachable in this walk; list as not tested.
- Inline scripts, outside addresses, workers, eval, browser `confirm()`/`alert()`: searched the source — none besides Retry's fetch (skipped in this build) and the moved head script.
- "Please sign out" after a posting-out delete: Saber is the last admin (locked) and Ranger cannot post; likely unreachable — report as a word left, not walked.
- A scheduler who is not an admin: out of scope (D785).

## 5. Defects visible in the code now

**Defect 1 — the refusal tally cannot do what the plan asks ("the walk reads it on every page").** Three gaps: (a) the listener starts inside `boot()`, after the page's own head — a refusal of the inline `<style>` (the claw), the moved head script, the icon or a preloaded file fires before it and is never counted; (b) only the FIRST refusal of each kind writes a console line, so if the tools cannot reach inside the frame (unknown, the brief says) no count is readable at all; (c) on the iPhone nothing is readable. Fix, Power Apps build only:
1. In `src/powerapps/vite-plugin.ts` `generateBundle`, after the inline scripts are moved, emit one more asset `assets/head-refusals.js` with this source: `window.talonRefusalsEarly=[];document.addEventListener('securitypolicyviolation',function(e){if(window.talonRefusalsEarly)window.talonRefusalsEarly.push([e.effectiveDirective||e.violatedDirective,e.blockedURI])})`, and insert `<script src="./assets/head-refusals.js"></script>` immediately after `<meta charset="UTF-8" />` in `page.source` (fail the build if that tag is not found).
2. In `src/powerapps/refusals.ts` `installRefusalCount`: after creating `tally`, read `window.talonRefusalsEarly`, add each pair through `refusalKind` into `tally`, then set `window.talonRefusalsEarly = null` (so the head listener stops storing addresses).
3. Change the console line to write on every refusal with its running count: `console.warn(\`[talon] the player refused: ${k} (${tally[k]})\`)`.
4. Tests: `vite-plugin.test.ts` — the tag is first in the head and the asset exists; `refusals.test.ts` — early pairs are folded and the count line repeats. Run `npm run check:powerapps-build` to prove the normal build's files unchanged.
5. For the iPhone: no fix proposed — say in the report the tally was not read there.
Failing check first: a test dispatching a `securitypolicyviolation` before `installRefusalCount()` and expecting it in the tally (red today).

**Defect 2 — the plan's forced Retry does not reach a failed download on his PC as written.** Not app code: on a desktop the Leave War is downloaded by itself about 2 s after the first idle moment (`Shell.tsx` pre-warm), so "a new version pushed, then the Leave War opened for the first time" opens a page already in memory. Fix in the walk, not the app: use the Tracker (S03), and make the pushed version really change that page's file.

**Predicted, to confirm before any fix (not yet defects):** Retry's frame-only reload after a push may land on a dead address (S03); PDFs blank (S05); zoom-on-tap and keyboard cover on the iPhone (S07, S08) — the phone-size setting and the keyboard reader both act on the app's own page, which inside a frame is not the phone's screen; print and form-submit saves if the frame is locked down (S10, S14). If S14 fails, the fix is exact and small — move each of the three saves from the form's submit to the Save button's click and an Enter key handler — but walk first.

**Promises no scenario of mine can reach:** the "Not saved" band with its Retry, and both guards that hold a reload while a save waits, inside the player (no switch arrives unless S29 shows one does); the T1 byte-for-byte proof and T0/T4 checks (gates and the script's own run, not the walk).