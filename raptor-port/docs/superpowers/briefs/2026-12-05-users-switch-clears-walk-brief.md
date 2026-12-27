# Walker's brief — the D3315 walk (Admin → Users: every change of the squadron in view clears the Filter's ticks and the search)

For one Opus walker per device (D: desktop, P: phone), each in its own browser worlds, on ONE served frozen build that
nobody rebuilds while you walk. Read `raptor-port/docs/walk-scripts.md` §3–§7 first. You run scripts the host wrote and
proved on the build before the change; you do not edit app code, you do not build, you do not run `npm test`.

**The build:** served at `SC_ORIGIN` (the host gives it: `http://localhost:4783`), folder `SC_DIST` (the host gives it).
Every script checks the page loads that build's bundle and stops otherwise.

**Run, from `raptor-port/`** (each command alone, its output to a file you then read; never two at once):
1. The worlds, once, before any walk (the host may have run it — then skip): `SC_ORIGIN=… SC_DIST=… SC_RUN=world node scripts/handpass/n278/sc-world.mjs`
2. Your device's three scripts, each with `SC_DEV=d` (walker D) or `SC_DEV=p` (walker P) and its own run name:
   `SC_ORIGIN=… SC_DIST=… SC_DEV=<d|p> SC_RUN=walk-a-<d|p> node scripts/handpass/n278/sc-walk-a.mjs`, then `sc-walk-b.mjs`
   (`SC_RUN=walk-b-<d|p>`), then `sc-walk-c.mjs` (`SC_RUN=walk-c-<d|p>`). Pictures go to
   `docs/img/handpass/2026-12-05-users-switch-clears/<run>/`; the rows to `.tmp/n278/rows-<run>.json`; the log to
   `.tmp/n278/log-<run>.txt`. `B9` waits 70 seconds by design (the clock run past midnight).
3. A step that stops on an error: re-run that step alone with `ONLY=<id>` (it writes to `<run>/only-<id>/`), at most twice;
   then report it NOT WALKED with the error.

**What you judge, and how:**
- Every ROW with an EXPECTED line is PASS or FAIL as the script prints it; you open the pictures behind every FAIL and
  every RECORD and say in words what each shows (the Filter button's words, the search box, the Showing line, the rows,
  the ring). A FAIL is read against walk-scripts.md §7 first — the script's world before the app.
- RECORD rows are the host's readings for him: describe what the screen shows, judge nothing.
- Open every phone `-tap` picture beside its settled one (D1281) and name any tint, see-through cell or shifted box only
  the pressed one shows.
- Your conclusion is a finding only once the host reproduces it.

**Known traps in the drivers** (from the host's own run, 5 Dec 26): on a phone the Users top row is `display: contents`
(the driver handles it); a man of another squadron stands in "From other squadrons" outside the groups' box — the driver's
`rowTap(…, 'any')`; Saber's bell shows 149's lines only after the world script pressed "149" under its Show row; a pick
with ANY row open is refused ("Blocked: save or cancel the open row, then pick 149.") — B6 expects that.

**Report** once, after every script and browser you started has stopped, to `D:/wt/a278-check/walk-<d|p>-report.md`:
a table — step id, verdict, what the picture shows, the picture file — then the NOT WALKED list with reasons, then the
errors the scripts saw. Hand back a five-line summary. Do not read any other walker's or reader's report.
