# [PLAN-BANNER-IN-USE] D3175 walk — walker W1 (4 Dec 26)

The frozen build served at http://localhost:4197/. Driven by `raptor-port/scripts/handpass/brw1-walk.mjs` (v6), with
`brw1-lib.mjs` over the host's recipe (`br-route.mjs` → `tf-walk-B-lib.mjs`) and the run file `brw1-run.sh <SIZE> [ONLY]
[suffix]`. Side probes: `brw1-rename.mjs` (the rename window's Done), `brw1-s6i.mjs` (the day-details window's version
chips), `brw1-cover.mjs` (what covers the Switch button on a phone), `brw1-keys.mjs` (the day's drop-down by keyboard).
Pictures: `raptor-port/docs/img/handpass/2026-12-04-banner-row/W1/<size>/` (432 in all).

**The cited runs:** D1536 (`W1/D1536/`, attempt 2; its two s7 pictures are superseded by `W1/D1536-only-s7/`), P402 (`W1/P402/`, v6),
P375 (`W1/P375/`, v6), D1024x576, D768x432, D2560x1440 (`s1,s5,s9,s4`), D1050x864 (`s9b`). **Not cited:** `W1/attempt1/`
(first D1536 run: a press on the day's "i" landed on the top bar's Logic link because the day head was under the sticky
bar, and the run stopped on a rename window left open — both the script's faults) and `W1/attempt1-P402-v4/` (a P402 run whose
checks were miscalibrated; see "The script's own checks" below).

Sizes: D = Chromium at a device scale of 1.25; P402 = 402×874 WebKit with touch; P375 = 375×812 WebKit with touch. Page zoom is
**stood in for, not done:** D1024x576 for 150% and D768x432 for 200% of a 1536×864 screen, both at a device scale of 1.25.
**Bridge-only** (the test bridge `window.setDayPreview(6,'d:<id>')`, as the brief allows): every saved-plan banner on Edit
Schedule and on the board — s7c, s9, s9b and the plans-selector eye. Every other write went through the app's own controls,
plan renames included (the plans menu's pencil → name box → Done; no `draftRename` was used).

## The script's own checks — corrected, so read the verdicts below, not the raw FAIL lines

- **The words check (s1-again P375, s9-edit and s9b at P402/P375).** The raw lines read `innerText`, which joins two sentences sitting on
  separate rows with no space ("read-only.Plan B"). They also read the whole bar's `textContent`, which joins a button's words to
  the text ("copyViewing"). I judged the words from the words element's own text and the pictures. In every banner they are exactly the brief's.
- **The eye check.** The first measure compared the eye with an estimate of the line box, so it read −2.6 px on WebKit. Measured
  against the first row of letters (`eyeVsInk`), it reads −0.5 to +0.5 px at every size. The pictures show the eye level with the first line.

## Verdicts

| ID | Size | Verdict | What the screen showed (words · rows measured) | Pictures |
|---|---|---|---|---|
| S1 admin, saved plan on View-only | D1536 | PASS | "Viewing **Plan A** — read-only. **Plan B** is the working copy." · 1 row, both sentences at one top; eye level (ink −0.1…0.5); no buttons; widest word gap 3.1 px = one space (3.2); no sideways scroll; bar 530 wide in a 552 day | D1536/s1-admin-D1536-1-admin-planA.png |
| S1 member | D1536 | PASS | the same words, "the working copy" (not "your"), 1 row | D1536/s1-member-D1536-1-member-planA.png |
| S1 Plan B picked → banner gone; Plan A again → back | D1536 | PASS (admin and member) | the banner gone, then back word for word; the Traffic window read "PLAN A ONE" while looking; afterwards Plan B was still the working copy | D1536/s1-D1536-1-admin-planB-gone.png, -2-admin-planA-again.png, -3-member-planB-gone.png, -4-member-planA-again.png |
| S1 admin and member | P402 | PASS | 1 row (sentences 157 + 151 px wide, in a 356 bar) | P402/s1-admin-P402-1-admin-planA.png, s1-member-P402-1-member-planA.png |
| S1 admin and member | P375 | PASS | 2 rows, breaking BETWEEN the sentences ("…— read-only." / "Plan B is the working copy."), ordinary line spacing (16.1 px), eye on row 1 | P375/s1-admin-P375-1-admin-planA.png, s1-member-P375-1-member-planA.png, s1-P375-2-admin-planA-again.png |
| S1 zoom stand-ins and the wide screen | D1024, D768, D2560 | PASS | 1 row at each | D1024x576/s1-admin-D1024-1-admin-planA.png, D768x432/…, D2560x1440/s1-admin-D2560-1-admin-planA.png |
| S2 long name on the plan looked at ("Wet weather backup") | D1536, P402, P375 | PASS | "Viewing **Wet weather backup** — read-only. **Plan B** is the working copy." D1536: 1 row. Phones: 2 rows, broken between the sentences; "backup —" together, the dash never starting a row | D1536/s2-D1536-1-wet-weather-backup.png, P402/s2-…, P375/s2-P375-1-wet-weather-backup.png |
| S2 **reading for him** | — | RECORDED | a renamed plan reads by its name alone ("Viewing Wet weather backup — read-only.") | the S2 pictures above |
| S2 desktop narrowed 1536 → 756 in steps of 60 | D | PASS | 1 row at all 14 widths. The day column stays 552 down to 756, so the first sentence never wraps on the desktop; the phones show the wrap | D1536/sweep-D1536-1-w1536.png … -14-w756.png |
| S3 long working plan ("Afternoon recovery plan") | D1536 / P402 / P375 | PASS | D1536: 1 row. Phones: the second sentence moved down whole ("Afternoon recovery plan is the working copy." on row 2) | D1536/s3-D1536-1-afternoon-recovery.png, P375/s3-P375-1-afternoon-recovery.png |
| S3 "Wet weather backup with tanker" | all | RECORDED + PASS | **the name box holds at most 24 characters** (its limit): it kept "Wet weather backup with " and saved "Wet weather backup with". Banner: D1536 1 row; phones: second sentence whole on row 2 | P375/s3-P375-2-wet-tanker.png, D1536/s3-D1536-2-wet-tanker.png |
| S4 26-letter word | all | RECORDED + PASS | saved "ABCDEFGHIJKLMNOPQRSTUVWX" (24). D1536: 2 rows, sentences whole. P402/P375: the first sentence is wider than the line, so it wraps inside itself: "Viewing" / "ABCDEFGHIJKLMNOPQRSTUVWX — read-only." — the dash stays on the name's row. Second sentence whole on row 3. No sideways scroll, nothing past the border, nothing over the eye | P375/s4-P375-1-unbreakable.png, P402/s4-…, D1536/s4-D1536-1-unbreakable.png |
| S4 "Wet & windy <backup>" | all | PASS | "&" and "<backup>" show literally; no gaps; sentences whole | P375/s4-P375-2-punctuation.png, D1536/s4-D1536-2-punctuation.png |
| S4 both names long (working plan "ZYXWVUTSRQPONMLKJIHGFEDC") | P375 / P402 / D | PASS | P375: "…<backup> — read-only." / "ZYXW…EDC is the" / "working copy." — the second sentence is wider than the line and wraps inside itself; nothing overflows | P375/s4-P375-3-punct-plus-unbreakable-working.png |
| S5 Working draft face, admin and member | D1536, P402, P375, D1024, D768, D2560 | PASS | "Viewing **Working draft** — not issued · the issued schedule is AL2"; no eye; no button; dashed border rgba(229,194,74,.55) (amber); "Working draft" amber bold, the rest grey 600. D: 1 row. P402: wraps as text, "is AL2" alone on row 2. P375: "schedule is AL2" on row 2. "— not issued" always on one row. The Traffic window read "DRAFT ONE" on the working face and "AL2 ONE" back on "AL2 — as issued", with the banner gone | D1536/s5-admin-D1536-1-admin-working.png, P402/s5-admin-P402-1-admin-working.png, P375/s5-admin-P375-1-admin-working.png, D1536/s5-D1536-1-admin-issued-back.png |
| S6 the version doors on View-only (published Monday), admin and member | D1536, P402, P375 | RECORDED | Pressed, each landing on its own control (checked at the press point): the head's AL2 chip, the Signed line's AL2 chip, the "Changed in" key's AL1 and AL2 — **none does anything** (no window, no banner). The day's "i" opens the day-details window, whose "AL VERSIONS" chips AL1 and AL2 also do nothing when pressed. The drop-down offers only "AL2 — as issued" and "Working draft — not issued". **No "Viewing the issued …" banner can be reached on View-only** | D1536/s6-D1536-1…10-*.png, P375/s6-P375-1…10-*.png, s6i-D1536/s6i-D1536-1-admin-window.png … -6-member-chip-AL21item.png |
| S6b Edit Schedule's look at AL1 does not follow to View-only | D1536, P402, P375 | PASS | On Edit Schedule: "← Back to live copy · Viewing the issued **AL1** — read-only. This is what was sent out; it never changes. · Load onto working copy" — D1536 1 row of words; phones 2 rows broken between sentences; eye level; held to the rules: PASS. View-only afterwards: no banner and no "Load onto" | D1536/s6b-D1536-1-edit-al1-look.png, -2-view-after-al1-look.png, P375/s6b-P375-1-edit-al1-look.png |
| S7 nothing to name (one tab) | D1536, P402, P375 | PASS | Looked at Plan A on View-only, made Plan A the working copy on Edit Schedule, came back: the look has cleared itself — the drop-down shows "Plan A ●", no banner, no empty strip | D1536-only-s7/s7-D1536-1-one-tab-after-switch.png, P375/s7-P375-1-one-tab-after-switch.png |
| S7 two tabs | D1536, P402, P375 | RECORDED | Before reload, tab 1 keeps its old banner ("…Plan B is the working copy."): two tabs never sync until reloaded. The reload asked for sign-in again; signed in, the look was gone, with no banner and no strip | D1536-only-s7/s7-D1536-2-two-tab-before-reload.png, -3-two-tab-after-reload.png |
| S7c (bridge) a look at the plan that IS the working copy | P375, D1536 | PASS on layout; RECORDED on words | Banner without the second sentence: "Viewing Wet weather backup — read-only. Switch to Wet weather backup to make it your working copy." — no gap and no empty row. It offers to switch to the plan that is already the working copy; the bridge alone reaches this | P375/s7-P375-4-bridge-look-at-live.png |
| S8 zoom stand-ins 150% / 200%, and 2560 | D1024x576, D768x432, D2560x1440 | PASS | Readable; sentences whole; no sideways scroll anywhere. At D768 the edit banner is one row with "← Back" beside the words. The AIRCREW tab overlaps the right end (lead L2) | D768x432/s9-edit-D768-1-bridge-planA.png, D1024x576/s5-admin-D1024-1-admin-working.png, D2560x1440/s1-admin-D2560-1-admin-planA.png |
| S9 plans menu switches at once | all | PASS | Picking Plan A in the plans menu made it the working copy at once; no look, no banner | D1536/s9-D1536-1-menu-pick-A-switches.png |
| S9 (bridge) saved-plan banner on Edit Schedule | D1536, P402, P375, D1024, D768, D2560 | PASS | "← Back to live copy · Viewing **Plan A** — read-only. **Plan B** is your working copy. Switch to **Plan A** to make it your working copy. · Switch to this plan" ("your", not "the"). Order: Back, eye, words, Switch. D1536: 2 rows (1+2, then 3). Phones: 3 rows, one sentence each, each whole; Back on a row above and Switch on a row below | D1536/s9-edit-D1536-1-bridge-planA.png, P375/s9-edit-P375-1-bridge-planA.png |
| S9 (bridge) Switch to this plan / Back | all | PASS | Switch: Plan A became the working copy, the banner went, note "Sunday is now "Plan A"." Fresh look, then Back: the banner went and Plan B stayed the working copy | D1536/s9-D1536-2-after-switch.png, -3-after-back.png |
| S9b (bridge) the board with "Wet weather backup" / "Night surge alternate" | P375, D1050, D1536, P402 | PASS | Board banner: sentence 1 / sentence 2 / sentence 3 wrapping inside itself ("Switch to Wet weather backup to make it" / "your working copy."). No word under a button (measured), neither button cut off, dash rule held. Back cleared it | P375/s9b-board-P375-1-board-longnames.png, D1050x864/s9b-board-D1050-1-board-longnames.png |
| Plain: plans-selector eye on the edit week | all | PASS | 11×11 px; its middle equals the name's middle (179.5 / 179.5 on phones, 273.5 / 273.5 on D1536) | P375/plain-P375-5-selector-eye.png |
| Plain: Signed and "Changed in" lines with the banner | all, admin and member | PASS | The banner sits below both lines and never overlaps them; the Signed line is unchanged. On the Working draft face the key line reads "AL1 AL2 AL3 WAITING" (the waiting amendment), as that face shows | P402/s5-admin-P402-1-admin-working.png, P375/plain-P375-4-member-signed-key-with-banner.png |
| Plain: the day's drop-down opened and closed 3 times, by keyboard too | D1536; phones only opened and closed | RECORDED | Opened and closed 3 times with no change. Keyboard: lead L3 | D1536/plain-D1536-1-admin-dropdown-after.png, keys-D1536/keys-1-focused.png, keys-2-after.png |

## Leads seen in passing (written "to check"; none is the banner's words or rows)

- **L1. The plans rename window sometimes needs two presses of Done.** Reproduced by `brw1-rename.mjs`: of 12 renames, each with
  one press of Done, the window stayed open 2 times at D1536 and 4 times at P402. Each time the press landed on the window's
  foot, not on Done. The new name was saved anyway; a second press closed the window. Cause, from the pictures: the new name
  goes in as Done is pressed, so the plan tabs above re-wrap (one row ↔ two), the window changes height and Done moves away
  from under the finger. Pictures: `W1/rename/rename-D1536-4-stuck.png`, `rename-P402-2-stuck.png` (and -7, -10, -11).
- **L2. On Edit Schedule the AIRCREW side tab covers the right end of a look banner.** Seen on Sunday on both phones and in the
  200% stand-in (D768). At P402, the last ~5% of "Switch to this plan" is under the tab (the press point there hits the tab);
  in D768 the last word "copy." and "plan" meet its edge. The button still works when pressed in its middle. The saved-plan
  banner there is bridge-only. The issued look ("Load onto working copy") is reachable for real on a right-hand day.
  Pictures: `W1/cover-P402/cover-P402-look-settled.png`, `P402/s9-edit-P402-1-bridge-planA.png`,
  `D768x432/s9-edit-D768-1-bridge-planA.png`.
- **L3. After a keyboard pick in View-only's day drop-down, the keys drop to the page.** The day redraws, so a second arrow
  key does nothing (focus is on the page). Also, while focused, the drop-down wears the browser's own ring, not the app's cyan
  ring. `W1/keys-D1536/keys-1-focused.png`, `keys-2-after.png`.
- **L4. The plan name box in the rename window draws in a serif font on WebKit** (the phone engine), sans-serif in Chromium.
  To check on his iPhone. `W1/rename/rename-P402-2-stuck.png`.
- **L5 (note).** Where the sentences sit on separate rows, text copied from the banner (and the page's own `innerText`) runs
  them together without a space ("read-only.Plan B"). On screen the words are right.

## Errors, reach, cost

- Console errors, page errors, HTTP ≥ 400: **none** in any cited run or probe.
- Not reached: on the phones the native drop-down cannot be driven by keyboard (WebKit headless), so the phones' keyboard
  part is not walked. The 150% and 200% zooms are stood in for by viewport size, not true browser zoom.
- My own token count: the harness does not show it to me.
