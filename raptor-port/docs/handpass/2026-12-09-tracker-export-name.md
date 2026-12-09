# Evidence sheet — the Tracker export's file name takes the squadron's day (chat 329, the night of 9 Dec 26)

Branch `claude/tracker-export-date-329`, pull request 934, commit 2e3b8d595 (backlog [TRACKER-EXPORT-NAME-DATE]).

Before the fix, File → Export offered `OCU-syllabus-<date>.json` with `<date>` cut from the save's world-clock time. A save before 08:00 in Singapore was named the day before; his own export at 02:46 on 9 Dec was offered "…2026-12-08.json".

Now the name takes the Singapore calendar date of the save. This matches the Tracker's own "today" (D374's reading). Where the browser lacks the Singapore zone, it falls back to the device's date. `savedAt` inside the file is unchanged (`src/tracker/app/fileFormat.js`, one caller: File → Export).

## The eight answers and the tier
1. Money: NO.
2. The published record: NO.
3. Saved data: NO. Nothing stored changes; only the name the save window offers.
4. A shared drawer: NO.
5. A new gesture or mode: NO.
6. A new surface: NO. No new words on screen.
7. Roles: NO. Everyone exports, D121.
8. The warning list: NO.

**Tier: LOOK**, with a short walk of the one control in two browser engines (the night's plan).

## Roll-call — where the app draws the thing (the export's offered name)

| Surface | Offers the name? | Gesture usable? | What else is painted there |
|---|---|---|---|
| Tracker → File → Export, Chromium (the browser's own save window) | YES, walked C1–C4 and P1 | YES | the Export dialog stays open after a cancelled save (P1-b), as before the fix |
| Tracker → File → Export, WebKit (a download) | YES, walked W1 and W2 | YES | the file opens as JSON with `savedAt` |
| Tracker → File → Import | NO. It must not: it reads a file, whatever its name (Astra's read: Import does not rely on the name) | YES, opened and closed in P1 | — |
| Any other export (the schedule CSVs, the Leave War CSV) | NO. Each has its own name builder; none is touched | — | — |

## The five sizing lines (§7.0)
- **Type:** A, one rule inside one name-making function with one caller.
- **Size:** one Sonnet walker, one control, six fixed clocks across the Singapore day line and the year end, two engines, two device zones, plus a plain-user round.
- **Why:** the name is shown only in the browser's save window or a download, so the walk reads it there. Chromium's save window would open a Windows window, so it was stood in for: the name it was offered was recorded and the save cancelled, as a person pressing Cancel would.
- **The everything-day:** not this change's.
- **Cost:** one walker, about 7 minutes.

## Orders walked

| Run | Engine, device zone | Clock (Singapore) | Name offered | Result |
|---|---|---|---|---|
| C1 | Chromium, Singapore | 9 Dec 07:30 | OCU-syllabus-2026-12-09.json | PASS |
| C1 | Chromium, Los Angeles | 9 Dec 07:30 | OCU-syllabus-2026-12-09.json | PASS |
| C2 | Chromium, Singapore | 9 Dec 09:00 | OCU-syllabus-2026-12-09.json | PASS |
| C3 | Chromium, Singapore | 31 Dec 23:59 | OCU-syllabus-2026-12-31.json | PASS |
| C4 | Chromium, Singapore | 1 Jan 2027 00:30 | OCU-syllabus-2027-01-01.json | PASS |
| W1 | WebKit, Singapore | 9 Dec 07:30 | OCU-syllabus-2026-12-09.json, JSON with `savedAt` 2026-12-08T23:30:03Z | PASS |
| W1 | WebKit, Los Angeles | 9 Dec 07:30 | OCU-syllabus-2026-12-09.json | PASS |
| W2 | WebKit, Singapore | 9 Dec 09:00 | OCU-syllabus-2026-12-09.json, `savedAt` 2026-12-09T01:00:03Z | PASS |
| P1 | Chromium, Singapore | the real clock | OCU-syllabus-2026-12-09.json. Then File → Import opened and closed by Escape; the chart still drew 210 balls | PASS |

## Cases carried by a test
`fileFormat.test.ts` covers Singapore, Los Angeles (behind world time), Kiritimati (ahead of Singapore), and a file with no date. `file-transfer-boundary.test.ts` covers File → Export end to end. All failed first ("…2026-12-08.json" against "…2026-12-09.json").

## Pictures
Kept: `docs/handpass/kept/2026-12-09-tracker-export-name/`. The rest stay in the chat's folder on D, `D:\raptor-work\329\walks\2026-12-09-j4-export-name\` (D3374).
- `C1-menu.png`: File open, Import and Export, Chromium, a device in Los Angeles. Opened by the host.
- `P1-after-cancel.png`: the Export dialog after a cancelled save. Opened by the host.

## Errors seen
None: no console error, page error or 4xx response in any run.

## NOT walked, and why
- **Chromium's real save window:** it opens a Windows window, so it was stood in for. His own export on 9 Dec showed that window offers the name; that run was named the day before, which is what this job fixes.
- **His iPhone:** the export there is his look. **Done 9 Dec 26 ~11:30:** "Yeah the export works on my phone", on this pull request's preview.

## The reads
- Astra, blind, on an exported copy (`D:\raptor-work\329\reads\astra-j4.md`): no finding. Checked under world time, Singapore, Los Angeles and Kiritimati, at Singapore midnight, the year end, the leap day and an explicit offset.
- A fresh, blind Opus (`opus-j4.md`): no finding.
- Tidiness, filed: the date formatting now sits twice in the Tracker (beside `isoToday`).

## What the walk and reads found, and each disposition
Nothing to fix. The Export dialog staying open after a cancelled save is how it behaved before the fix. It is not this change's, and not a fault: the person can export again or press Cancel.

## Gates
- On his PC (the builder): Tracker units 591/591, the touched tests 46/46, `npm run build` OK, code check no new finding, Tracker browser suite 472/0.
- GitHub's run on pull request 934: read in the morning report.

Walk: `raptor-port/docs/handpass/2026-12-09-tracker-export-name.md` · 21 pictures · 2 surfaces (File → Export in two engines; File → Import opened) · 9 orders · MISSING: none (Chromium's real save window and his iPhone are his look).
