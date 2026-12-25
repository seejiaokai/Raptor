# Evidence sheet: a standby line that flies, in the Available crew strip and the crew list (26 Dec 26, pull request 1070)

[STANDBY-FLIES-STRIP-START] and [SC-PICKER-TYPED-B]. Chat 598, the night of 26 Dec 26.
- **The strip.** AVALON 19:00 to 07:00 with a brief typed at 15:00: its men were still offered for the 13:45 to 19:00 wave. They are now held from the earliest of rally, brief and START.
- **The crew list.** On a standby line with nobody on it yet, the list did not judge crew rest from the typed brief: the warning came only after the drop. The list now says it first, in the warning's own words.

**Tier: FULL, risk high: it changes what the crew-rest check tells him.** 1 money: no, OIL and the ALL AVAIL crowd proved unchanged. 2 published record: no. 3 saved data: no, it only reads. 4 shared drawer: yes, one crew list feeds the picker, the drag hover and the drop note. 5 new gesture: no. 6 new surface: no. 7 roles: no. 8 warnings: yes, the crew list beside them.

## The sizing step (D607)
1. **Type:** A, a rule inside one shared calculation, twice.
2. **What only a walk could find:** the strip, the picker and the warning disagreeing after real presses, on two sizes, after Undo, a reload, a second plan, a published day.
3. **What the ledger says:** walks of type A have found places that read the answer differently more than faults in the rule.
4. **The walk chosen:** two fresh Opuses in Claude's cloud, 26 steps joined from two blind lists: one the strip, one the crew list and what must not change. The rest-time cases by the hundred are carried by tests.

## The roll-call: does it read the typed brief or rally?
| Place | Answer |
|---|---|
| Available crew strip, each wave | yes |
| The strip's wave bands | must not: START alone, as drawn |
| Free all day, tasked, the crew list's fade | yes, as "flies" |
| Crew list, crew rest against yesterday | yes |
| Crew list, crew rest against tomorrow, first man on a line | MISSING, older: [REST-FIRST-CREW-HINT] |
| Crew list, a man busy between the brief and START | MISSING, older: filed |
| Crew list, SANS | must not (D2584) |
| Drag hover, drop note, green rings | the same body as the crew list |
| Warnings: crew rest, long day, "Busy before" | yes, as before |
| Warnings: part-day leave or medical between the brief and START | MISSING, older: filed |
| ALL AVAIL crowd | must not, pinned by a test: a jet's crew counts through its brief too, and D1045 treats this line like a jet |
| The man's own OIL | yes, as before |
| Insights' hours and count | yes, as before |

## The walks
**Walker A, the strip:** 14 of 14 steps pass, 186 checks, desktop 1536 and phone 402 (WebKit; finger drags in Chrome), 229 pictures, 14 minutes. B, R, both, cleared, refused ("TBC is not a time"), Undo and Redo to the ends, FLIES, CX, SC, BB, a retitled wave, an evening-before brief, two plans, a published day and its amendment, folded and open, then ten changes in any order.
**Walker B, the crew list:** 11 of 12 steps pass, 521 pictures, 36 minutes. The list says the warning's own words before the drop, by press, by drag and by a finger; a minute either side of the limit; across the week's end. **Must not change, and did not, beside `main` built at 9596a2275 and given the same presses:** the ALL AVAIL count of 45, its names, OIL Earn, the desk's own hours, 863 reasons on 24 flying seats. **The one FAIL is older, the same on `main`:** the next day's rest is not asked for the first man on a line ([REST-FIRST-CREW-HINT]).

**Seen, as built:** a man struck for two reasons shows the first only. A man already in breach that day is now struck on an empty standby line too, as he already was once somebody was seated.

| Picture, in `kept/2026-12-26-crew-strip/` | What it shows |
|---|---|
| `1-strip-b1500-desktop-everyday.png` | B 15:00: Havoc and Vandal in the 1st wave only; also the everyday picture |
| `2-strip-b1500-phone.png` | the same on a phone, the same names |
| `3-crew-list-says-it-first-desktop.png` | an empty SC line, B 09:00: Piston "not clear until 10:45", Saber 11:10, before anyone is seated |
| `4-crew-list-says-it-first-phone.png` | the same on an AVALON line, phone |
| `5-all-avail-still-counts-him.png` | unchanged: Vandal, in from 15:00, still one of the 45 at 15:30, as a jet's crew is through its brief |

The others: `D:/raptor-work/598/walks/crew-a/` and `crew-b/`, two weeks past merge live. The host opened seven of them.

## The tests
| Test | Proves |
|---|---|
| `src/engine/figures-standby-free.test.ts` | the strip from each of rally, brief and START; 6 of its 36 fail on the code before |
| `src/engine/scpickerrest.test.ts` | the list and the warning agree for the first man on an empty line; 6 of its 39 fail before |
| GitHub's full run on the pull request | the whole set, green on 512fef71cd |

**Expectations changed (D4503):** two cases in the first file: busy from START, now from the typed brief or rally (D1045). One in the second: no answer before the drop, now "crew rest — not clear until 12:30" (D2064).

## The reads
One fresh, blind Opus, the security read included: no fault in the change. It compared the crew list with the real warning on about 9,000 random days, and the strip with the engine's own hours on 3,000. Astra's two code seats and its scenario seat could not run (out of allowance until 27 Dec 26): owed, in [NO-ASTRA-LIST].

## Found beside it, older, filed as [CREW-LIST-STRIP-FINDS]
Seven small ones, the reader's two with failing tests.

**Walk:** 2 fresh Opus walkers in Claude's cloud, 26 steps, desktop and phone, 750 pictures; the strip, the crew list, the drag, the warning, the ALL AVAIL window, OIL Earn and the day's figures.
**Not checked:** a real iPhone; the live app beside it (the cloud cannot reach it: `main` was built there instead); a finger's drag in Safari's engine; two people at once; a day published under older Logic settings.
**Guide:** none needed: no route changed.
