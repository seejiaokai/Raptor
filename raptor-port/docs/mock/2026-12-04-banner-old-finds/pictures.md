# [BANNER-OLD-FINDS] — pictures of the real app for questions L2, L3, L4, L6 (chat 271, 4 Dec 26)

Taken by `raptor-port/scripts/handpass/bof271-qpics.mjs` (brief: `docs/superpowers/briefs/2026-12-04-bof271-question-pictures-brief.md`)
on this branch's build (`dist`, bundle `index-Dh1T7nv5.js`, served on port 4273 and checked to be that bundle) — L2, L3
and L6. The L4 pair was retaken on the host's second ask on the rebuilt `dist` (bundle `index-Cl-izWRK.js`, built 17:27,
the two code-check fixes; nothing of the banner's or the week's styles changed between them). PC: Chromium
1536×864 at 2×. iPhone: WebKit 402×874 at 3×, touch. The world: the demo week, signed in as the admin; Monday
published as the Original, changed and published as AL1, then one more change left unpublished ("1 pending"). Every
step went through the app's own controls. The red ring is an overlay laid on top; a "today" picture has nothing else
added. Each "A" picture adds only the style written under it.

## L2 — the board's look banner inside the Live Checks box

- `img/l2-pc-today.png` — the board on Monday, looking at the issued Original with Load armed ("Discard 1 edit & load —
  confirm" / "Keep editing"); the Live Checks box (17 issues) scrolled down 64px by the mouse wheel, so the banner's top
  half — "← Back to live copy" and "Viewing the issued Original" — has gone up out of sight; ringed where it is cut.
- `img/l2-pc-a.png` — the same scroll, the banner held at the top of the box with the warnings passing under it; ringed.
  Style injected:
  `#sbWarn>.dprev-bar{position:sticky;top:-10px;z-index:3;background:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),var(--panel);box-shadow:0 0 0 10px var(--panel)}`
  — `top:-10px` undoes the box's 10px top padding so the bar meets the box's top edge (measured: bar top 106 = box top
  106); the bar's own see-through black is laid on the side column's solid colour so nothing shows through; the 10px
  spread in the panel colour hides warnings passing in the bar's 10px side margins.
- `img/l2-phone-today.png` — the phone's board with the same look armed: the banner sits at the top of the board under
  the Signed / Original row, above the "17 issues" fold — no inner scroll box there; ringed.

## L3 — the banner's buttons under the keys (Edit Schedule's week, PC)

- `img/l3-pc-today.png` — Monday looking at the issued Original; "Load onto working copy" reached by Tab from "← Back to
  live copy", wearing the browser's own ring (a thin white/black ring hugging the button); ringed.
- `img/l3-pc-a.png` — the same, wearing the app's cyan keyboard ring instead. Style injected (the board's own D1646 /
  D1771 rule, 10-board-history.css, applied to the banner's buttons):
  `.dprev-bar button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`
  (measured on Load: solid rgb(59,198,232), 2px, offset 2px). The selector covers every banner button on both the week
  and the board (Back, Load, Switch to this plan, the armed pair).

## L4 — the parked AIRCREW tab over the right end of Edit Schedule's day (iPhone) — SUNDAY (retaken on the host's ask)

Why Sunday: every other day stops with its left edge at the screen's left (Monday: 0–378px), but Sunday is the week's
last day and the strip runs out of room, so it stops flush against the RIGHT edge (24–402px) — the parked tab
(373–403px, 30×418, centred on the screen) then lies over its right ends. Sunday was reached as a person does: the top
bar's calendar ("Jump to a date") → 19 Jul (Monday first by the same calendar, to show the strip's two ends). The
fixture, all by the app's own controls: Sunday published as it stands (the Original), then a flying wave added on the
Scheduler Board (+ Wave → Flying wave — the demo Sunday has no flying wave, so no Traffic line to change) as the one
unpublished change; then the plans selector → Original, and Load tapped → armed. No test bridge was needed.

- `img/l4-phone-today.png` — Sunday flush right, looking at its Original with Load armed. Ringed: the tab, and
  "Keep editing" — it runs 294–380px, so its last 7px (the end of "editing" and its edge) are under the tab. Every
  section of the day (the banner, Common programme, "No flying — ground day.", Duties, Unavailable) runs to about 391px (the day itself to 402px),
  so all their right ends are under the tab; the day's words end before it here (a ground day's rows are short).
- `img/l4-phone-a.png` — the same, with room added at the end of the week's sideways scroll so Sunday stops where
  Monday does (left edge at the screen's left, 0–378px). Ringed: "Keep editing", now whole, and the clear strip between
  the day's contents and the tab. Style injected (phone only):
  `@media (max-width:820px){#eWeek::after{content:'';flex:0 0 12px;pointer-events:none}}`
  — one more flex item after Sunday: 12px plus the strip's own 12px gap = the 24px Sunday lacked (scroll end 2328 →
  2352px; the calendar's jump then lands Sunday at 0). This is the phone's twin of the desktop's own end-of-week spacer
  (`.week::after`, 09-week-responsive.css). **A row loses 0px** (every section's width the same before and after,
  measured); the banner's buttons end at 356px, 17px clear of the tab; no control or word of Sunday under it.
  **Monday is as it was** (reached by the calendar with the style: still 0–378px, same section widths).
  What stays under the tab, on Sunday now exactly as on Monday today: the last ~5px of the day's own outline (378 vs
  373) and of its section frames (up to 377px) — frames only, no words or controls. Clearing those too would need the
  day narrower by about 8–10px on every day, Monday included (each row losing that much) — not pictured.
  Not walked: a real finger swipe to Sunday (WebKit's driver cannot drive the browser's sideways scroll); the app's
  phone end-of-week reading is the scroll's end (scrollWidth − clientWidth), which with the room is Sunday-at-the-front,
  so the swipe across to the next week should still start from Sunday — to check in a walk.

## L6 — View-only Sched's day drop-down under the keys (PC)

- `img/l6-pc-today.png` — Monday on View-only Sched (published, AL1, one unpublished change): the drop-down reads "AL1 —
  as issued" (its two choices: "AL1 — as issued", "Working draft — not issued"), reached by Tab from the Legend, wearing
  the browser's own white ring; ringed.
- `img/l6-pc-a.png` — the same drop-down wearing the app's cyan keyboard ring. Style injected:
  `#vWeek select.dver:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`
  (measured: solid rgb(59,198,232), 2px, offset 2px).
- **The keys, recorded:** with the drop-down holding the keys on "AL1 — as issued", ↓ picked "Working draft — not
  issued" and the day redrew to the working draft ("Viewing Working draft — not issued · the issued schedule is AL1") —
  and **the keys were then on nothing** (the page itself, not the drop-down). ↓ again changed nothing (it would not
  have anyway: Working draft is the last choice), so ↑ was pressed as the fair test: it changed nothing either — the
  drop-down stayed on Working draft. So one arrow press works, and after it the drop-down no longer holds the keys;
  a keyboard user must Tab back to it to change it again.
