# Brief — pictures of the real app for four questions to him ([BANNER-OLD-FINDS] L2, L3, L4, L6 — chat 271, 4 Dec 26)

You take PICTURES of the real running app for a questions page. You change no source file under `raptor-port/src`, and
you do not commit. Work in `C:/Users/User/projects/Raptor-bof271` (branch `claude/banner-old-finds-271`).

## Serve

`raptor-port/dist` is this branch's build. Serve it yourself: from `raptor-port`, `npx vite preview --port 4273
--strictPort` in the background (check 4273 is free first; another helper uses 4272 — leave it alone); stop it when
done. Read `raptor-port/docs/walk-scripts.md` before writing the script; borrow sign-in and fixture helpers from
`raptor-port/scripts/handpass/brw1-lib.mjs` / `brw2-lib.mjs` (sign in as the admin, as they do).

## Sizes

- PC: Chromium, viewport 1536×864, `deviceScaleFactor: 2` (sharp on his phone).
- iPhone: WebKit, 402×874, `isMobile`, `hasTouch`, `deviceScaleFactor: 3` or 2.

Every picture: cropped to what the question is about (a little context around it), the subject ringed in red (a 3px
red outline drawn by an injected overlay, not by changing the app's own elements), at most about 1200 px wide after
cropping. An "option A" picture is the real app with a SMALL injected style that shows the proposed look — write the
exact style you injected into the report, so the builder can copy it. Never inject anything in a "today" picture.

## The pictures (file names under `raptor-port/docs/mock/2026-12-04-banner-old-finds/img/`)

1. **L2 — the board's look banner inside the Live Checks scroll box (PC).** Board open on a published day with an
   unpublished edit and enough warnings that the Live Checks box scrolls; the look at its issued Original up, Load
   armed ("Discard 1 edit & load — confirm" / "Keep editing"). `l2-pc-today.png`: the warnings scrolled down a little so
   the banner is half out of sight at the box's top — ring where the banner is cut. `l2-pc-a.png`: the same scroll with
   the banner held at the top of the box while the warnings scroll under it (e.g. `position:sticky; top:0` on the
   board's `.dprev-bar` with a solid background and a stacking above the list — find what works), ringed.
   `l2-phone-today.png`: the phone board with the same look, to show where the banner sits there (top of the board, no
   inner scroll box) — ring the banner.
2. **L3 — the banner's buttons' keyboard ring (PC).** Edit Schedule's week, a look at an issued version, Load reached by
   Tab. `l3-pc-today.png`: the browser's own ring on "Load onto working copy", ringed (crop close, so the ring shows).
   `l3-pc-a.png`: the app's own cyan keyboard ring on it — find the cyan ring the board's menus and day chips wear under
   the keys (D1646 — search the stylesheets for `focus-visible` and the cyan colour) and apply the same rule to the
   banner's buttons.
3. **L4 — the phone's AIRCREW tab over the right end of Edit Schedule's rows (iPhone).** Edit Schedule's week on the
   phone, a day whose rows run to the right edge (and, if you can, the day's look banner with its right-hand button —
   a published day with an unpublished edit, look at its Original, Load armed); the parked AIRCREW side tab over their
   right ends. `l4-phone-today.png`: ring where the tab covers a row's end and the banner's button. `l4-phone-a.png`:
   the day leaving room on its right for the tab (e.g. a right padding on the week's day columns equal to the tab's
   width, phone only), ringed — say in the report how many pixels each row loses.
4. **L6 — View-only Sched's day drop-down (PC).** View-only Sched on a published day with an amendment, so its drop-down
   offers more than one choice. `l6-pc-today.png`: the drop-down reached by Tab, wearing the browser's own ring, ringed.
   `l6-pc-a.png`: the app's cyan keyboard ring on it (the same rule as picture 2). Also RECORD, in words: after picking
   another choice with the arrow keys, does the drop-down still hold the keys (press ↓ again — does it change)?

## What you write

- the script: `raptor-port/scripts/handpass/bof271-qpics.mjs`;
- the pictures above;
- a short report `raptor-port/docs/mock/2026-12-04-banner-old-finds/pictures.md`: each picture, what it shows in one
  plain line, the injected style for each "A", the pixels lost in L4's A, and L6's keyboard answer.

Open each picture yourself before you finish and check its subject is in it and ringed. End your answer with the
report's path and one line per picture.
