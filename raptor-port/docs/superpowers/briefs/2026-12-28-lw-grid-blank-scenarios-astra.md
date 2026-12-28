“Scenario design brief: the FULL check of the Leave War grid's two faults (chat 642, 28 Dec 26)” — “At most 3,000 words.”

# 1. What the walk must cover

**Blind scenario design, high effort.** I read the named branch against main from the separate main project folder. I did not open the excluded material.

**Two important distinctions.** OIL opens over the page already showing. Closing it restores that page (D1503, D1506). And D2239 removed guest access. Someone waiting for access cannot reach Leave War. The view-only squadron menu offers only View-only Sched and Help (D2381). Test those boundaries without inventing a guest session.

**★ marks an addition or distinction missing from the host's list.**

| Road | Visible result and working gesture |
|---|---|
| Month strip | First day clear of frozen names, pressed month blue even at December's limit. After scrolling, first half-visible month, otherwise the largest visible part (D1477). |
| First visit, reload, View, New period | Earliest open date from today, otherwise today where covered, otherwise the chosen period's start. Creation shows its first day. Returning ordinarily keeps position (D1177, grid contract). |
| Approvals | Pending dates **and ★ Also since you last looked**, including withdrawn leave. Ring the right person and day above Back to Approvals. Back restores the list. ✕ ends the visit. ★ Another period's pending count also selects a period (D1231, D1254). |
| My leave | ★ Also another person's name, LVE figure, frozen copies and Balances name. Press the line or its dates, including another year's leave. Ring the first day. Deleted lines and people without rows have no such link (D1141, D1480). |
| Bell | Decisions, moves, deletions, replacements, added approved leave and ★ bidding changes and reversals. Reach the right period from inside or outside Leave War. Personal decisions ring the cell. No row opens the person's window (D1142, D1422). |
| Clashes | Phone instruction and desktop row. Choose the clash's period and open that person's ordinary day window. Inputs-owned leave opens its input. A missing row sends a bid to Approvals or approved leave to Inputs (D827, D1542). |
| Undo/Redo | Horizontal and vertical visibility independently, including another page or period. ★ Approvals has its own request landing, Balances stays put. Cover leave, awards, events, holidays, Required and day classes (D670, D672). |
| Manning | Red-days list jumps to a date. **Show › scrolls vertically** to Manning and dismisses the note (D1358). |
| ★ Other movement | Required editor's previous/next flying day, desktop Enter/Tab, bottom scrollbar, sideways swipe, edge drag, moving a selection or event, pinch and Ctrl+wheel. These can move the view without pressing a month. |
| ★ Other creation and return | Calendar's two missing-period offers, Edit Schedule and Board's Create the year period warning, Settings → Rearrange and Events → Move from another tab. Midnight moves today's marks without stealing a manually chosen view (D1266). |

**What must stay aligned.** Real and pinned dates, their frozen corner and year, regular and frozen names/LVE/group headings, CAT subgroups, Manning counters, Required/Available P and W, event cells and spanning events, roster days, half-day and stacked entries, month boundaries, bidding outlines and locks, selection and move outlines, landing ring and desktop scrollbar. Check the dates against every row, including rows appearing after the jump. The hidden grid must neither move the foreground page nor leave its scrollbar there.

**Closing windows.** Exercise every available ✕, Cancel, Back, Done, Save, Apply, Delete, confirming action and successful immediate filing separately.

- One-day family includes ★ ordinary bid, day's list, member remarks, closed-day note, Inputs-owned record, earned-leave award and posting forms. Also Selected days and its posting form.
- Person, Settings, Events, event editor, ★ event presets and event box, Manning explanation, counter creation/editing including Available, OIL tracker **and its Settings**.
- Required selection, rename and number pad, day panel, red-days list, Open for bidding, New period, both move banners, slim Approvals bar and Calendar.
- ★ Distinguish a replacement window, changed foot note, award editor, document viewer, date picker, discard question, OIL question and list. They can intercept the second press separately. Also exercise Grades over Balances, Legend, qualification and Available breakdown popovers, shades, floating Changes and passing notes. A window with no closing control gets its actual dismissal gesture.

**Readers after a write.** Grid, day window/list, day panel, My leave, person, Approvals and count, Balances and Days taken, Manning and red list, OIL tracker, Inputs list/calendar, SANS calendar, schedule's Unavailable list, crew availability and warnings, Board, bell and Changes. Check only the readers appropriate to that action. A jump alone must change no leave or award.

# 2. Ranked scenarios

**Common setup and evidence**

P = 402-wide touch Chromium **and** Playwright WebKit. D = 1536-wide Chromium. A = Saber (admin), M = Ranger (member). Start on Grid unless stated. Use independent browser sessions with fresh demo data. Make all additional records through controls. Change accounts by signing out and back in. Ordinary consecutive presses follow the visible result, roughly one second apart unless specified.

**F — fault 1 evidence.** Record continuously from before the press through at least two seconds after settling, longer through desktop filling. Capture actual painted frames and timestamp each animation frame's visible day headings, real occupied day cells, striped area, dates, lit month, row positions and scrolling. Inspect the first visible frame on return. A drawn destination subsequently losing days, showing stripes, sliding away or becoming untappable fails. Preserve individual frames around the loss, including gaps of 50 ms. Never wait for stripes to disappear before recording. Repeat the original return 40 times, including slowed runs.

**T — fault 2 evidence.** Record both press positions, pointer kind, browser-stamped down/lift, click count, arrival time, window disappearance, first paint, actual object beneath each position and everything opened or changed. Use real browser input, no intervening page reads. Capture within 100 ms of lift and settled. Normally lift each tap after 50 ms, second lift 200 ms after first. Repeat near 580 and 650 ms **relative to closing**, verifying measured times. Slow Chromium sixfold and retain natural-speed WebKit. Where a required timing was missed, mark unproved.

| Rank · fault | Setup and action | EXPECTED and disproof |
|---|---|---|
| 01 · 1 | A, P/D, create or use a 2027 period. Place own February 2027 LL, select 2026, My leave → that line. Repeat via Balances → name. | D1141. February 2027 and correct ring. F fails on unchanged year, January or no ring. |
| 02 · 2 | A, P/D, place LL, open it, double-press Move over another valid destination. Repeat offsets 16–30 px and lifts at 400–580 ms. Repeat event Move and Selected days Move. | D262 and guard plan. Only pickup. T fails on preview, landing, changed record or second window. |
| 03 · 2 | A, P plus 1024×768 touch Chromium, Open for bidding → ✕ twice, day underneath. Repeat with 580 ms gap while slowed. | Guard plan. T fails if that day opens, even briefly. |
| 04 · 1 | A, P, 2026 December → Approvals → View 2027 → Grid, then reverse. Alternate immediate return and three seconds idle. | D1177, grid contract. F, 40 returns, including early and late landings. Any loss after arrival fails. |
| 05 · 1 | A, P/D, press undrawn September, immediately Approvals as days land, return after three seconds. Repeat Balances, Inputs and back, then immediate return. | Grid keep-alive contract. F fails on January replacing September, first-return blank after a previously visible landing, or need to nudge. |
| 06 · 2 | A, P, open day panel from pinned date, ✕ twice. Slow once across closing, separately across first lift to click exceeding one second. | Guard plan. T fails if an early lift heard late opens anything. Prove both delays actually occurred. |
| 07 · 2 | A, P/D, make a counter near amber/red. Scroll below Manning and place leave worsening it. Press Show › twice, then repeat over different grid positions at 200, 430 and 480 ms. | D1358 and brief. Manning revealed, note gone, early twin does nothing, late deliberate press works. Record distant early press separately, see below. |
| 08 · 1 | A, P/D, place pending LL low in roster, select a different period in Approvals, immediately press its other-period count, then request dates, Back, dates again, ✕. Repeat New's withdrawn line. | D1231/D1254. F, ring for about six seconds, correct line/place restored. Fail on old landing winning, covered ring or wrong request. |
| 09 · 1 | A, P/D, post someone out in March, add another joining later. Jump March → September → March with groups open, folded, then reopened. Repeat with clearing leave beyond posting. | Roster/grid contract. F fails on stale people, wrong heading counts, displaced first day or mismatched frozen rows. |
| 10 · 1 | A, D, enter immediately after login, press undrawn December while year fills, January within 100 ms, then September. Repeat after idle pre-warming and after whole-year fill. | D1477. F, last press wins, year fills unaided, no return to an earlier anchor. |
| 11 · 1 | A, P/D, press drawn neighbour, undrawn opposite end, same month again, January and December. Zoom out first. Repeat at 2560 wide and native 125% desktop zoom. | D1477. F, blue pressed month until scrolling, legitimate end clamp, aligned widths and no wrong year. |
| 12 · 1 | A, P/D, edit bottom person's leave. Undo/Redo while wholly visible, half hidden left/right, under pinned dates, below foot panel, then a distant month and from Inputs. | D672. F and before/after coordinates. Only obscured axes move. Hidden, folded rows must cause no delayed jump on reopening. |
| 13 · 1 | A, P/D, repeat Undo/Redo for Required, event, holiday, award and day class. Repeat from Approvals after deciding, then Balances. | D670/D672, D1421 as narrowed. F, appropriate day or restored request, no hidden-grid displacement or unrelated page takeover. |
| 14 · 1 | M, P/D, make two future bids in different periods. A approves one, refuses other. M presses bell from first visit, inside Grid and over OIL. Leave and return within six seconds. | D1142. F, exact decision/day once, correct person, no repeated landing. Repeat bidding notice without demanding a personal ring. |
| 15 · 1 | A, P/D, place bid then publish conflicting weekend work through schedule. Open clash from another period. Repeat with leave filed on Inputs and a SANS person's bid after hiding SANS. | D827/D1542. F, correct day window, input or ringed Approvals line. Wrong person, period or empty destination fails. |
| 16 · 1 | A, P/D, create red Manning days far apart. Press one, scroll away and press same one again. Repeat another immediately. Step Required across a month using pad, then Enter on desktop. | Grid contract and Required editor. F, repeated date works, next flying day clear of names/pad. No unexpected bid window. |
| 17 · 1 | A, P/D, select periods over Approvals and Balances. Open OIL from each and Grid, close it. Repeat via personal OIL figure. Leave Balances for Inputs and return. | D1503/D1506. F, underlying page, search, zoom and place retained. Grid eventually lands on latest period. |
| 18 · 1 | A, P/D, create short period and cross-year period using View. Separately use Calendar's missing-period offers and a weekend-work warning in Edit Schedule and Board. Cancel, then create. | Creation contract. F, cancellation changes nothing, valid creation shows correct first day and bidding closed. |
| 19 · 1 | A, P/D, pick up entry, jump months, drag quickly and slowly to edges, cancel outside, repeat and land. Phone tap then Confirm. Repeat event and several entries. | D262. F, selection survives month press, intended destination alone changes, Undo restores. |
| 20 · 1 | A, P, pinch at top and mid-roster with drifting fingers, rotate 402×874 ↔ 874×402 during landing and while hidden. D Ctrl+wheel, leave before settling, return, scrub both ends. | Grid contract. F, day follows fingers, abandoned zoom dropped, no stale widths, bars or travelling marks. |
| 21 · 2 | A, P/D, run every closing window above over real days, names, CAT, group, event, Required and pinned dates. Repeat stationary, slightly displaced, alternating fingers, long first hold, pen where supported and mouse double-click. | Guard plan. T, exactly one intended result. Fail on extra opening, fold, write, selection or lost first action. |
| 22 · 2 | A, P/D, close on ✕. Repeat with second tap 31/33 px away, late same spot, slow release crossing expiry, mouse single, month, Undo and bell. Repeat Events ✕ above bell. | D1984, guard plan. T, nearby twin stopped, deliberate actions work. Bell opening is permitted. |
| 23 · 2 | A/M, P/D, close event or one-day window by grid tap, immediately tap same day. Separately Escape after typing a pad digit, scroll/resize event box away, touch again. | D1985, guard plan. T, intended next action works. Try actual focus after mouse press with Space, Enter, Tab and wheel at both ends. |
| 24 · 2 | A, P/D, two awards on one day. Edit two boxes, press same/other Edit, Move, Delete, period change or Logout. Answer each question twice quickly, including shade and ✕ where offered. | D3613, question-card contract. T, Keep editing preserves work, Discard does only chosen action. Ctrl+Z/Y/Shift+Z must not edit behind. Repeat after subject removed. |
| 25 · 1/2 | M, P/D, own future open, closed, past and approved days, another person's ordinary and Inputs-owned day. Cross midnight with page open, then reload. Separately request access and inspect view-only menu. | D1177/D1211/D1266/D2239/D2381. F/T, permitted windows only, refreshed dates, no stolen scroll, no guest grid. |

# 3. Plain-user round

**Thirty minutes each, A on phone and desktop, without the navigation guide.**

- **0–5 minutes.** Find Leave War. Read View, My leave, Legend, open dates and groups. Try every month, fold/unfold, scroll to both ends, zoom, change orientation or desktop width.
- **5–12.** File whole and half days, two halves and overlapping permitted kinds. Open each result, remarks, document, ⋯, posting choices, move, cancel, approve, refuse, delete and undo. Include single and dragged selections.
- **12–18.** Open Manning, each counter, Available working, Required editor and selection, day panel, red list and Show. Try Settings, groups, Rearrange, counter, Calendar, holidays, Events, presets and event movement.
- **18–24.** Approvals filters, dates, Back, ✕, decisions and note Undo. Balances search, Days taken, Grades, person and OIL tracker, Settings and award editor. Change period and return.
- **24–30.** Check every applicable downstream reader listed above. Reload and compare saved results. Sign in as the affected member for My leave and bell.

At each stop press every opening and closing control actually offered, reopen by each available route, read the words, inspect covered content, try the next ordinary action immediately. Log unfinished controls separately. Thirty minutes is no evidence of coverage by itself.

# 4. Lesson coverage

Numbers after arrows are scenario IDs.

| Lessons | Coverage |
|---|---|
| 1–5 | 1→08/21/25, 2→19/20, 3→all F/T, 4→12/16/21, 5→08/12/16 |
| 6–10 | 6–7→20 plus physical-phone evidence, 8→no new drawing, 9→09/11, 10→04/05/17 |
| 11–15 | 11→11, 12→17/21, 13→20, 14→16/23/24, 15→08/12/20 |
| 16–20 | 16→16/24 retry refused values, 17→09/20, 18→no print/download change, 19→21/24, 20→19–23 |
| 21–25 | 21→20–23 physical limitations, 22→all F/T, 23→15/21/25, 23b→11/21, 24→20/23, 25→plain round |
| 26–30 | 26→19/20, 27→08/21, 28→all P, 29→25, 30→all T |
| 31–35 | 31→11/17 with neighbouring heights and visible scrollbars, 32→07/25, 33→plain round, 34–35→23 |
| 36–41 | 36→23, 37→11/12/22, 38→16/23 with keyboard up, 39→09/17, 40→20, 41→16/23 |
| 42–45 | 42–43 concern changed stored-record guards, absent here. 44→03/06/22 against earlier double-tap expectations. 45→23 |
| 46–49 | 46→14, 47→12/20 using visible and layout edges, 48→09/25 across posting dates, 49→06/22 |
| 50–54 | 50/53 concern first-save history guards, absent here. 51→10/22, 52→11/20/23, 54→bounded F/T and demonstrate detection on earlier faulty build |
| 55–62 | 55–57→24, 58→no concurrent rights removal today, 59→21/24, 60→24, 61→all closing routes, 62→08/14/24 distinguish two subjects. Concurrent disappearance excluded. |

# 5. Suspected missing calls and negatives

**These are leads for the walker, not confirmed findings.**

- **01 — `Matrix.tsx`, `PersonWindow.tsx`, `personleave.ts`, `cellring.ts`.** The list reads every period. Its jump appears to ask for the date without first selecting its period. Compare the bell's handling of the same leave.
- **02 — `select.ts`, `Matrix.tsx`.** Move listens for clicks separately and uses its own 400 ms and 12 px limits. The grid guard may stop the ordinary day opening yet still allow Move to pick it. Inspect the actual destination and saved record.
- **07 — `Matrix.tsx`.** Show's 450 ms protection appears to swallow every grid click, including a distant deliberate tap. The brief promises quick taps elsewhere. **RECORD exactly what it says** and distinguish this existing difference from a new regression.
- **08 — `cellring.ts`, `Matrix.tsx`.** The ring landing looks for a heading that the grid appears to draw differently. Check the actual ring against pinned dates and every foot overlay, especially after zooming.

I checked day-panel arrows and found no separate grid jump to design for because they step the panel independently. I checked OIL and found no independent hidden-grid period picker. I excluded simultaneous users, cross-device changes, transfers, legacy-only damage, the filed late retry, pre-arrival stripes, fast-fling stripes and the accepted hard-pull behaviour.

**Rulings:** none this session.  
**Not checked:** No walk, build, test, helper or file change. Physical iPhone scrolling, keyboard, browser toolbar, bounce, pen behaviour and real slow-device timing remain unproved.