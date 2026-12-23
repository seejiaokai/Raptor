# U6's re-walk of fix rounds 2 and 3 — the walker's report (3 Dec 26)

Model: Opus 5.5 (claude-opus-5-5). A fresh walker; I fixed nothing.

**The frozen build:** `D:/wt/u6-dist-04d3d97a1`, bundle `index-BiAznLCM.js` — built once from `04d3d97a1` on
`claude/msq-s2-u6-232` under the checks lock (taken, built, copied, released at once). Every script checked the bundle's
name on every load. The build is served inside each test browser (the walkers' libraries, `serveDist`), so no port was
held. **Controls:** Astra 6, Astra 7 and Opus 3 were also walked on the build before fix round 3, `D:/wt/u6-dist-145ec180d`
(`index-BT9mj3Kn.js`), to show the walk tells the two apart.
**Browsers:** his PC — Chromium started at device scale 1.25, 1536×730 (and 1024 and 820 wide; the reproducers 1536×460);
his iPhone — WebKit 402×874 ×3, touch (on its side 874×402 in the reproducers); walker Q's page-zoom stand-in at 150% and
200%; the 375×667 phone at 100/150/200% (leak instrument, `q-s4`). Every browser drew Arial (the page names Inter Tight,
not on this PC): every fit is Arial's, not Apple's.
**Stand-ins, named:** the keys are the stand-in keyboard (window.visualViewport replaced) — it proves the app's handling,
never his keys; a drag is the browser's own scroll; Astra 6's "iPhone measure" plays his iPhone's visible-top measure by
giving every element's box less the pan. No clock moved. No data written but by the app's own controls.
**Worlds:** `jump142` and `world` (the masters `D:/wt/u6-worlds-c0e4c9cf6/`), laid by `layWorld`, checked whole on load.
**Console:** no console error, page error or failed request on any road — 53 runs, every `errs` line empty; the leak
instrument's nine sizes 0 errors.

## Step 1 — the plain-user round (D1557, D1281)

**Phone (his iPhone, Hunter, jump142) — all PASS** (`rw-pu-phone.mjs`, 2nd run; the 1st run's FAILs were the instrument's:
the leak grid counted the page's own gutter beside the pinned rows, and "+ Add a person" and "‹ Users" were pressed off
screen — on the phone neither is pinned; both fixed in v2 and re-run, the 1st run's pictures overwritten).
| # | What | Result | Pictures |
|---|---|---|---|
| 1 | Admin's first screen: Users, Squadrons, Squadron config, Data; no jumps | PASS | `PUp-01-admin-first.png` |
| 2 | Users: People 59 lit, Outgoing 1, Incoming 1, Others 1; the stopping line 150 | PASS | `PUp-02-users-tap.png`, `PUp-02-users.png` |
| 3 | Mid-list (1500): the pinned rows stuck (search + jumps, foot 131), leak grid 2,200 points — none on the list | PASS | `PUp-03-mid-list.png` (opened) |
| 4 | Scrolled to the foot: lit by place people → others, never two, never none | PASS | `PUp-04-foot.png` |
| 5 | Each jump tapped from the foot: People to the line (149.5/150); Outgoing, Incoming, Others lit, the page at its end | PASS ×5 | `PUp-05-jump-*-tap.png`, `PUp-05-jump-*.png` |
| 6–7 | Dash's row opened at 600 (page unmoved), closed | PASS | `PUp-06-row-open-Dash*.png`, `PUp-07-row-close-Dash*.png` |
| 8–9 | "cinc" typed mid-list: Cinch alone under Outgoing, the rest grey, page to 0 (RECORD); emptied by the keys: four jumps back, People lit | PASS | `PUp-08-*.png`, `PUp-09-*.png` |
| 10–13 | Filter opened mid-list (panel 101–400 in a 874 screen), Pilots ticked ("Filter · 1", Showing 33 of 59), unticked, closed — page held at 400 throughout | PASS | `PUp-10…13-*.png` |
| 14–15 | "+ Add a person" from the top: the form 217–529; Cancel closes it | PASS | `PUp-14-add-open*.png`, `PUp-15-add-cancel*.png` |
| 16 | At the foot: pinned rows, leak grid 0 | PASS | `PUp-16-foot-pinned.png` |
| 17 | "‹ Users" back to Admin's first screen (4 entries, no jumps) | PASS | `PUp-17-back*.png` |

**PC (Chromium 1.25, 1536×730, Hunter, jump142) — all PASS** (`rw-pu-pc.mjs`):
| # | What | Result | Pictures |
|---|---|---|---|
| 1 | Users from the column: four jumps under Users, People lit | PASS | `PUd-01-users.png` |
| 2 | Mid-list: the stuck top row and the column — leak grid 2,065 points over the band and 1,008 over the column, none on the list | PASS | `PUd-02-mid-list.png` |
| 3 | The wheel to the foot: people → outgoing → others by place | PASS | `PUd-03-foot.png` |
| 4 | Each jump pressed at its place: People at the line (126.5/126.2), the others lit at the page's end, the keys on the page (body) | PASS ×5 | `PUd-04-jump-*.png` |
| 5–6 | Forge's row opened at 900 in place, closed | PASS | `PUd-05-row-open-Forge.png`, `PUd-06-row-closed.png` |
| 7–8 | "cinc" in the stuck box; emptied by the keys — four live jumps | PASS | `PUd-07-search-cinc.png`, `PUd-08-search-cleared.png` |
| 9–12 | Filter mid-list (page held 1200), WSOs on (no jump held: "From other squadrons" lit by place as the page shortened — RECORD), off, closed | PASS | `PUd-09…12-*.png` |
| 13 | "+ Add a person" from 1500: the page to 0, the keys in Callsign (fix round 1 F6) | PASS (the script's own word is FAIL: it looked for a box id `accAddName`; the keys were in `accAddCs`, the Callsign box — its guess, not the app) | `PUd-13-add-open.png` |
| 14–17 | Cancel; leak grid at the foot 0; Squadrons — the jumps still listed under Users; back to Users, People lit | PASS | `PUd-14…17-*.png` |

## Step 2 — fix round 2's five, each on its device (the walkers' reproducers, `rw-repro.sh`; pictures `rewalk/repro/`)
| Fault | Reproducer, device | What it shows on the frozen build | Result |
|---|---|---|---|
| **F-P1** pinned search tapped mid-list, keys up | `p-s3` X1r, his iPhone | 1500 → 1500 and 2200 → 2200, 0 moved, the rows where they stood (Outlaw 147); control: an open row's box lifted 24 as built | PASS (`X1r-1500-1-before.png` and `X1r-1500-3-keys-up.png` opened: the same rows, the box ringed) |
| | `p-s12`, on its side | 0 moved at 1500 and 2400 | PASS |
| | `q-s4` J44, 375 phone, iP150, 375 at 200% | the pinned search box 0 moved at all three; every other box lifted as before | PASS |
| **F-P2** "Incoming" held, a Filter tick at the foot | `p-s11`, `p-s10`, his iPhone | Pilots (2848 → 1633) and Personnel (→ 198): "Incoming" lit on every frame; not held — "From other squadrons" by place | PASS (`J19-r-WSOs-held.png` opened) |
| **F-E1** 1536×460, Tab to "Squadrons" | `e-j29r`, `e-j29p`, his PC | "Squadrons" ends 322.0, the clip 326.0 — the ring 0.8 inside; two ring pixels painted under it as under "Data" | PASS (`J29p-h460-Squadrons.png` opened: ring whole) |
| **F-E2** the first Admin screen at 820, widened to 1024 | `e-j32d`, `e-j32e`, his PC | both roads: People lit, the pad 103.2 + 61, People's heading 172.5 on the line 172.2; at the foot "From other squadrons"; no row under the band. `e-j32d`'s own verdict word is FAIL on both roads, the control included, as on fix round 2's build — it compares the heading with the top row's foot + 8, not with the line | PASS (`J32d-first-screen-then-1024-0.png` opened) |
| | `rw-narrow` (new — lesson 40's other way): 1024, "Incoming" held, drawn to 820, back to 1024 | at 820 the phone's row of four, one lit ("Others" — the hold dropped across the crossing, the host's settlement 3: RECORD), pad 48.8 + 93; back at 1024 one lit, pad 103.2 + 61, People pressed → 172.5 / 172.2 | PASS (`NW-1…4-*.png`) |
| **F-Q1** a Filter tick taken off mid-list, the taller pinned looks | `q-r1`, his iPhone and the 375 phone at 100/150% | "Clear all": 448 → 448 (iP150), 106 → 106 (iP), 600 → 600 (SE150), the 375 at 100% held, twice each | PASS (`R1-iP150-1-c-clear.png` opened) |
| | `q-r2` | the chip untaken: 448 → 448, 600 → 600; "zzqq" typed and emptied: held. Its "Showing line's Clear" road was not exercised: the script's tap fell off screen (the line had scrolled above, −38 and −189) — the same on fix round 2's re-run; the instrument's, not the app | PASS (2 of 3 roads) |
| | `fix2-q1-probe`, five sizes both ways | 0 moved at every size (200%: 776 held) | PASS |

## Step 3 — fix round 3's walkable ones
| Finding | Presses | What showed | Result | Pictures |
|---|---|---|---|---|
| **Astra 3** a posting out with no outcome | Staged by presses (`rw-a3.mjs`, his iPhone, world `world`): Hunter (142's admin) on the Leave War, Nomad's 3 Dec cell → More → Post out, no outcome chip pressed, first day away **today** (3 Dec), Confirm — "On 3 Dec: off the manpower, nothing else." Then Admin → Squadrons, Users; then Saber (master admin) on 149's Users | 142 on Squadrons **60 → 59**; 149's folded "▸ 142 · 59 people"; Nomad still listed in People on 142, tagged "POSTED OUT 3 DEC" | **PASS** | `A3-none-1-sheet.png`, `A3-none-1-posted.png`, `A3-none-0-before-squadrons.png`, `A3-none-2-after-squadrons.png` (opened), `A3-none-2-after-nomad-row.png` (opened), `A3-none-3-149-fold.png` (opened) |
| | Control, the same posting to SANS | 142 stays 60, fold "142 · 60"; Nomad tagged "posted out 3 Dec · SANS" — still counted (D283; fixer B's "Left") | PASS (as built) | `A3-sans-*.png` |
| | RECORD | 142's own Users heading reads "People · 61" before and after both postings while Squadrons reads 60 / 59 — the heading counts the listed rows; I did not judge this, it predates fix round 3 | RECORD | `A3-none-2-after-nomad-row.png` |
| **Astra 6** Filter panel's foot, the keys up and the screen panned | `rw-a6.mjs`, WebKit at iP / iP150 / iP200, mid-list (1500), the search box tapped, stand-in keys (336 / zoom), stand-in pan 0, 31, 120, in WebKit's own measure and in his iPhone's visible-top measure; Filter tapped | **Frozen build:** in all 12 cases the panel's foot stands above the keys; where the panel is taller than its room (150% and 200%, both measures) it stops **8 above the keys** and scrolls inside itself. At 100% the panel (297 tall) fits anyway — not exercised there. **Old build:** the layout measure passes, the visible-top measure fails in all four cases — the foot 21 to 112 **under** the keys | **PASS** (old build FAIL ×4 — the walk tells them apart) | `A6-*.png`; `old-145ec180d/A6old-*.png`; `A6-iP200-visible-pan31.png` beside its old twin opened: frozen ends above, old runs on |
| **Astra 7** a wheel or key that moves nothing during a run | `rw-a7.mjs`, his PC, page at its foot (3229 = its end), "Incoming" pressed at its place (its heading below the line — the run moves nothing), 40ms later: the wheel down; End; Page Down; five wheel notches; control — the wheel up | **Frozen build:** wheel, End, Page Down, five notches — "Incoming" lit on every frame for 2s, the white came and went, 0 scrolls, the keys on the page. Control: the page moved 150 up → the place decides ("From other squadrons"), no white | **PASS** (old build: the four "moves nothing" cases FAIL — Incoming → From other squadrons, no white; control passes) | `A7-wheel.png` (opened), `A7-end.png`, `A7-pgdn.png`, `A7-wheel2.png`, `A7-control.png`; `old-145ec180d/A7old-*.png` |
| **Opus 3** a bell landing, Users left and re-entered within 6s | `rw-o3.mjs`, his iPhone. Staged by presses (walker P's "block" recipe — jump142's bell is empty for Saber, "Nothing new"): world `world`, Saber gives Kestrel Plan of 142, Save; Hunter signs in, bell → "Kestrel · Given Plan of 142 · Saber" → Users at 2715, "Others" lit, Kestrel ringed. Then the page to its top by the browser's scroll, "‹ Users" → Admin's first screen (4 entries), Users again at 3.9s | **Frozen build:** People lit, the page at 0 and held 600ms later | **PASS** (old build: "Others" lit again at 3.4s — the landing taken again) | `O3-back-2-land-tap.png`, `O3-back-2-land.png`, `O3-back-4-users-again-tap.png`, `O3-back-4-users-again.png` (opened), `O3-back-5-settled.png`; `old-145ec180d/O3old-back-*.png` |
| | Second road tried: the menu's Admin entry | It does not leave Users (the same page stays, Kestrel ringed) — so it is not a road to Admin's first screen. The script's word is FAIL for this road on both builds; it is the road's, not a fault: **NOT REACHED** | NOT REACHED | `O3-menu-3-menu-admin.png` (opened) |
| | RECORD | After re-entry on the frozen build Kestrel's row still carries its ring mark (off screen, 3283) while the 6s run — the page and the lit jump are not taken; I did not judge the mark | RECORD | — |

**Not walkable (said so):** Astra 1 and Astra 2 (another admin's change under an open row — two admins at once cannot be
made in one tab; trap 8); Fable F3 (the run's clocks only — carried by the page tests). Lesson 48's third kind, a **held**
posting (date come, not run), was not staged: it needs a squadron's last admin posted out, and `world`'s 142 has two
admins (Saber, Hunter) — NOT REACHED; fixer B's report says a held posting still counts.

## Step 4 — fix round 1's six still hold (walker D's reproducers, his PC)
| Reproducer | What it shows on the frozen build | Result |
|---|---|---|
| `d-j20s` | mid-list, People held, Incoming held at the end — 0px at each space | PASS — line for line as on fix round 2's build |
| `d-j20t` | a space: 1500 held, no scroll asked; "q": the page to 0 (the list's own height, 730) | PASS — same |
| `d-j20u` | three spaces 1500 held; "an" ends at 0 on a page with nothing to scroll | PASS — same |
| `d-j40r` | Tab from "Data" to the search, Filter, "+ Add a person" — 1500 at each; Shift+Tab up from the first row under the band moves ~52 a row | PASS — same |
| `d-j36c` | Quill pressed 7px under the band's foot — opens nothing, page 1800 unmoved (the row's own foot padding, as recorded) | PASS — same |
| `d-j08b` | Page Up at 300 and 600ms: others → people, no white, keys on the page; at rest → People; arrows in the empty search leave Incoming lit | PASS — verdicts the same; only the mid-scroll place the key caught differs (1847 / 1701), as fix round 2 recorded |
| `d-j16r` | Incoming and Outgoing, top and mid-list: keys on the page, no ring, nothing folded across Space, Space | PASS — same |
| `fix1-f6r` | three times 1500 → 0, row foot 172.4, form 182.4, "USERS" at 76, keys in Callsign | PASS — same |

## Step 5 — leaks and console
- **The build's own leak instrument** (`rw-leak.mjs` — Pass C2's `pc2-leak.mjs` copied whole, only its paths changed),
  nine sizes: his iPhone at 100/150/200%, the 375 phone at 100/150/200%, his PC at 1.25, 1.875, 2.5: **leak 0** at rest,
  mid-list and with the Filter open mid-list at every size (427 to 1,365 points each); the Filter panel's last tick and
  "Clear all" reached at every size; the fill meets the head with no overlap; errors 0. Pictures `rewalk/leak/` (36).
- My own grids: phone mid-list and foot 0 of 2,200; PC mid-list and foot 0 of 2,065 over the band and 0 of 1,008 over the
  column. The points beside the pinned part fall on the page's own gutter (no row reaches it) — named, not a leak.
- Console: none on any road (53 runs).

## Lessons 34–49 against this walk
34 (a stuck part and real keys): `d-j20s/t/u`, `d-j40r`, `d-j36c` re-run — PASS. 35, 36 (keys where the app's presses leave
them; Space after a real press): `d-j08b`, `d-j16r`, Astra 7's End and Page Down with the keys where the press left them —
PASS. 37 (a measure against the ruling's words): F6 — y 0, "back to its top" — PASS. 38 (each pinned control with the keys
up): F-P1 at five looks — PASS. 39 (every list-remaking control mid-list at each zoom): F-Q1 tick, untick, "Clear all",
search — PASS; the Showing line's Clear not exercised (instrument). 40 (width both ways, from the first screen): `e-j32d`
and `rw-narrow` — PASS. 41 (rings at the scroll edge in a short window): F-E1 at 460 — PASS. 42–44 (D3101's guard): not
walkable (two admins). 45 (an input that moves nothing, and one that does): Astra 7 — PASS both. 46 (leave and re-enter
inside the ring): Opus 3 — PASS. 47 (both measures): Astra 6 — PASS both. 48 (a day past each posting kind): no outcome
PASS, SANS as built, held NOT REACHED. 49 (clocks): not walkable here (page tests).

## Faults found
**None.** Every FAIL word in the raw output is accounted for above as the instrument's (the PC Add box's id, `e-j32d`'s
own comparison, the menu road that does not leave Users, the 1st phone run's gutter and off-screen presses).

## Scripts (`raptor-port/scripts/handpass/n235/rewalk/`)
`rw-repro.sh` (the reproducers' re-run), `rw-util.mjs` (the leak grid), `rw-pu-phone.mjs`, `rw-pu-pc.mjs`, `rw-a3.mjs`,
`rw-a6.mjs`, `rw-a7.mjs`, `rw-o3.mjs`, `rw-narrow.mjs`, `rw-leak.mjs`. Raw logs and facts: `D:/cx/u6-rewalk-raw/`
(and `raptor-port/.tmp/n235-{d,e,p,q}/rw-*`).

**Walk:** 366 pictures (`docs/img/handpass/2026-12-03-msq-s2-u6/rewalk/`: 109 of my own roads, 192 the reproducers'
under `repro/`, 29 the old-build controls under `old-145ec180d/`, 36 the leak instrument's under `leak/`) · 5 steps, 2
plain-user rounds, 5 + 6 reproduced faults, 4 fix-round-3 findings walked (3 not walkable) · open findings: 0.
