# Evidence sheet: the Leave War's month line, and no SANS choice for someone already SANS (23 Dec 26, pull request 1041, [LW-MONTH-EDGES] D3024, [SANS-CHIP-ON-SANS] D2163)

A thin cyan line runs down the grid where each month starts, over the dates and the rows alike, as he chose (D3024, version E). Post out no longer offers SANS to someone who is SANS already on the day chosen. The checks led to three more changes: the line and the green open-dates outline stay in place at every zoom; a SANS posting still waiting keeps its SANS when it is moved to a later date; a window about someone who has left the grid closes (D4422).

**Tier: WALK, risk medium.** 1 money: no. 2 published record: no. 3 saved data: no new kind, but what a posting saves was wrong for one case, so the saved posting was read back in every walk. 4 shared drawer: yes, the line is drawn in the grid and again in the pinned dates. 5 new gesture: no; one choice fewer on a row that exists. 6 new surface: no. 7 roles: no. 8 warnings: no. Medium and not low because the line hooks into the grid's scroll, pinch and month drawing.

## The sizing step (D607)
1. **Type:** D (a mark drawn in two places, each by its own code), E (it lies over cells, hover, picks and the outline), a small C (a choice left out by date at three doors).
2. **What only a walk could find:** the line in a month drawn late, after a jump, during and after a pinch and Ctrl+scroll, pinned and not, over leave, hover, a picked block and the outline, under the names, with a group folded and in Rearrange; the three posting doors for someone SANS, SANS from a later day, and not SANS, with the date moved across.
3. **The ledger:** all 10 walks led by type D up to 7 Oct 26 found a real fault; 4 of 10 led by E did.
4. **The walk chosen:** two fresh Opus 5.6 in Claude's cloud (D4370, D4365), 27 scenarios from two blind designers (Astra and a fresh Opus), at 1440 × 900 and 402 × 874; the second walker presses the saves and reads back what was saved. Exact looks and a real window at 125% kept for his PC.
5. **After it:** its row is in the ledger.

## The roll-call
| Place | Has it |
|---|---|
| The grid's rows, every group, the group headings and the Manning rows | yes, one line a month |
| The pinned date row | yes, its own mark, on the same day |
| A month drawn late, or reached by a month button | yes |
| 1 January at the start of a period | must not: it is the period's first day |
| Under the names, the balances and the corner | must not: hidden there |
| Balances, OIL, Approvals, Quals, the schedule | must not: no month grid of this kind; their pinch was walked unchanged |
| No SANS choice: one day's window, the dragged days' window, a posting's own window | yes, all three ask one function |
| A posting's own window while SANS is what it holds | keeps SANS lit: it is the posting being shown |

## The walks
| Walk | Commit | Scenarios | Result | Pictures |
|---|---|---|---|---|
| A, the line | `61724a470` | 15 of 15 | 2 faults | 466 |
| B, posting out | `61724a470` | 12 of 12 | 1 new fault, 2 older | 275 |
| C, the fixes | `04021588a` | 12 of 12 | 1 fault | 333 |
| On his PC, the last fix | `024cf3798` | the window closing, "+ SANS" on, an everyday round, a real window at 125% | no fault; not done on the phone: a tapped day's window, "+ SANS" on, the everyday round | 69 |

**What they found, and what became of it**
| Fault | Seen | Now |
|---|---|---|
| After any pinch or Ctrl+scroll the line and the green outline stood up to 74px too high or too low; the outline's part older | 3 of 3 | fixed; walk C measured 0.0px at every zoom from 0.42 to 1.4 |
| A waiting SANS posting moved to a later date lost its SANS | 20 of 20 | fixed; walk C, four dates by both doors, desktop and phone, read back after a reload |
| Ticked SANS on Quals with the window open and "+ SANS" off, the window still offered SANS and Post out was refused | 7 of 7 | fixed by closing the window (D4422); seen on his PC, tapped and dragged at 1440, dragged on the phone in WebKit: gone, nothing saved after a reload, none opens when the row comes back |
| Over a 1st closed to members the line is a little darker in the pinned dates | 1 kind | **left, known:** three tries, none clean |
| At one zoom, pinned, the line is a third of a pixel off the grid's | measured | accepted |

**Beside the approved drawing** (`docs/mock/2026-12-01-month-edges/img/m-E-*.png`): the same colour (39, 124, 145 in the drawing and on his PC), the same 2px, the same place, through the dates and every row. One older difference: the drawing keeps a dragged block lit while its window is up, the app does not ([LW-NIGHT1223-OLDER] 2).

Pictures that decided something, in `kept/2026-12-23-lw-month-line/`:
| Picture | What it shows |
|---|---|
| `1-everyday-desktop.png` | the everyday grid, 1440 wide, with the line |
| `2-everyday-phone.png` | the same at 402 |
| `3-fault-after-zoom.png` | the fault: after a zoom, line and outline out of place (the build before) |
| `4-fixed-after-zoom.png` | the fix at the same zoom |
| `5-fault-window-left-open.png` | the fault: Ace gone from the grid, the window naming "dj" and offering SANS |
| `6-fixed-window-closed.png` | the fix: back on the Leave War, no window |

All the others: `D:/raptor-work/find-your-way/walks/2026-12-23-lwline-a/`, `-b/`, `-c/` and `D:/raptor-work/find-your-way/lw/look3/`, two weeks past merge live.

## The tests, and what each proves
| Test | Proves |
|---|---|
| `e2e/monthline-leavewar.spec.ts` | in a real browser: a line on each first day and no other, no day box changed, the pinned row, the names, a zoom that changes and one that does not, one line under held fingers, the page left mid-zoom |
| `src/leavewar/ui/posting-already-sans.test.tsx` | the three doors by date; a waiting SANS posting moved and saved; a SANS choice withdrawn is never saved; the windows closing, and those that must stay |
| `src/leavewar/msq-warfix-held-window-words.test.tsx`, two titles | under the midnight band the window stays |

Each fix's tests were seen failing first (`lw/fix1/`, `lw/fix2/`), save the held-fingers one, proved by breaking the code. **No test live on `main` changed its expectation.** On this branch only, tests that hid SANS for a waiting SANS posting now expect it kept (D4303).

## The reads
| Seat | What it found | Alone |
|---|---|---|
| Astra (round 1) | a second posting replaces the first (older); a hidden SANS choice still submits; a duplicate callsign can come back (older, not reproduced); the line's top wrong after a zoom; placing during a pinch | the first four |
| Fresh Opus, with the security question (round 1) | the line painted most of the grid at each step; a waiting SANS posting cannot be moved; placing during a pinch | the first |
| Fresh Opus (round 2, the fixes) | SANS still offered with "+ SANS" off | no |
| Fable for Astra (round 2) | the same; a page left mid-pinch | the second |
| Fresh Opus (round 3) | words typed in the drag window dropped as it closes; an OIL tracker that reopens (older) | no |
| Fable for Astra (round 3) | the same two | no |
| Fresh Opus (the last change: typed words kept, `2b9427788`) | fixed; an older fault under the midnight band | yes |
| Fable for Astra (the last change) | fixed; nothing certain | no |

In round 3 both readers met the dropped words; the host chose to keep them, as the app does elsewhere (D1339), and the drag window's test failed on the old code first (GitHub, `lw/words-before-FAILED.txt`).

Astra ran out of allowance until 27 Dec 26, so a fresh, blind Fable took its seat in rounds 2 and 3 (D3464, D4341): nothing owed. SANS still being offered was a fix that fell short, so a fresh Fable found the cause and designed the closing window, and a fresh Opus built it (D4340). Tokens where known: Opus round 2 259k, round 3 331k; Fable round 2 271k, round 3 252k, the design 384k; the last builder 396k. Planner: the host, Opus 5.6. The zoom fault traces to the plan (the order named the pinch, not what the zoom does to the month buttons' height); the waiting SANS posting to the plan's reading of D2163.

**Speed** (built bundle, processor slowed four times, six pairs): the phone pinch's script 1,850 to 784 ms; nothing slower (`performance.md` §E).

## Found and filed, all older
[PO-SECOND-POSTING] (he ruled it the same morning, D4420), [LW-NIGHT1223-OLDER], [PINCH-PAGE-LEFT].

## Not walked, and why
- **The last change, typed words kept as the window closes, in the running app:** held by its two tests and two reads only.
- **On a phone, after the last fix:** a tapped day's window closing, and the everyday round; the desktop's and the drag window's were seen, and walk C did the phone's round one commit earlier.
- **A real two-finger pinch on an iPhone:** no test browser can make one in Safari. His look.
- **Dragging days by a finger in Safari:** the same; done by real touches in Chrome.
- **His guide's colour table** gains the cyan line in his daytime: a working guide.

## The gates
GitHub's full run: green on `024cf3798` and on `320bae84d`, which holds every code change. After it, records only.

Walk: docs/handpass/2026-12-23-lw-month-line.md · 1,143 pictures · 8 surfaces · 39 orders and the look on his PC · MISSING: fixed 3, left and filed 1
