# Engine rules, as shipped

Detail split out of `CLAUDE.md` (which keeps the index and the
always-needed architecture rules). Read this when working on validation,
the rule thresholds, publishing/amendments or auth.

## Validation

`collectEvents()` builds per-day events from DAYS + INPUTS; `validate()`
produces `WARN {all, byDay, sev, chip}` and publishes `REST`/`EVD` (all three
are REASSIGNED per validate — read them fresh). Severities: `hard`, `adv`,
`note`. `overlap()` is **half-open** — abutting windows do not clash.

### The sortie window, the brief and the time cells

- A sortie occupies step (T/O − VCONF.step) to dekit (land + VCONF.dekit).
- **The brief is the time INDICATED on the line** (owner, 6 Aug 26): `f.br`,
  key `ff:di.gi.li.br`, editable on the edit week and the board. Blank means
  not indicated, and the line then briefs at `T/O − VCONF.briefLead` — the
  same value the board offers above the box as a click-to-accept suggestion,
  so a blank line is still checked but nothing is silently "decided". That
  setting is a convenience for working out the suggestion, NOT a rule: what
  every brief-driven check follows is the indicated B. Brief window
  = brief → T/O. A published in-time still moves report time and crew rest,
  never the brief.
- **On an SC line the B box is an IN-TIME, not a brief** (owner, 24 Aug 26 —
  "only if the brief time is filled in then u will use that as the in time for
  the warnings and advisories. But we will hardly have a brief time"). A
  standalone briefs nothing, so `f.br` on `w.kind==='sc'` is read as the crew's
  report time: typed, it becomes `intime` (via the same small-hours `preflight`
  roll) and `insOf` anchors the shift's crew rest on the earlier of it and the
  shift start; blank — the normal case — leaves SC on its shift start exactly as
  before, so it is byte-identical when nobody types one. No blue suggested-brief
  ghost is offered on SC, and the board drops its "in-time · N ac" header note.
  AVALON/BB never reach the fly collector (`saExempt`), so their B stays inert.
  Two more consequences, MAIN only, added the same day (owner: "if B is filled
  earlier than TO for main only, include the long day duty hours span
  calculation. Have a no brief advisory as well if anything cuts or ends
  between B and TO time"): `workSpan` starts a shift's day at
  `min(report, start)`, so an early B counts toward the long-day note and the
  week's duty-hour totals; and any commitment that overlaps the B→start window
  raises the amber `SC_INTIME` advisory — other events unless they also overlap
  the shift itself (that is the hard clash loop's business), plus timed
  personal inputs through the same `restsInput` gate crew rest uses. A SPARE
  row has no event stream, so both stay MAIN-only by construction.
  **A third, since D606 (owner, 7 Oct 26):** on a weekend or public holiday the
  same in-time, where earlier than the shift's start, starts the MAIN's OIL day
  too — §Weekend/PH work earns OIL. The one body that reads an SC line's B, for
  crew rest and for OIL alike, is `reporting.ts scIntime`.
- **Typed pre-flight clocks follow a small-hours T/O across midnight.** When
  the configured brief lead already puts the default brief on the previous
  evening, an indicated B later on the clock than T/O is shifted back one day;
  the reporting clock follows the separate D503 rule below, while SC's typed B
  retains its existing `reportLead`-bounded midnight treatment.
  Thus a 00:30 T/O can carry B 22:10 and an in-time of 21:30 as negative
  minutes on the previous evening, exactly like its blank-B default. The roll
  for typed flight B is deliberately limited to that small-hours boundary:
  a later B against a daytime sortie remains visible as typed rather than
  silently becoming a nearly 24-hour lead. **D503 (2 Oct 26) broadens flight
  IN/RALLY only:** any applicable reporting clock later than that formation's
  take-off is the immediately previous day, at most one day back. Resolve
  the date before comparing duplicate instructions. SC, AVALON and BB retain
  their existing shift/exemption semantics; do not apply this broad roll to SC B.
- **A time cell takes a time, or nothing** (owner, 12 Aug 26 — "start and end
  times must be numbers etc. if not reject the input"). `slots.ts`'s `txtSet`
  refuses any value in the `TIME_TXT` family that `hmOK` (`time.ts`) does not
  accept, and `inputedit.tsx` asks the same question of the input cells and the
  dialog. Two things are refused, both malformed rather than merely unwise:
  a MINUTE component of 60–99 (`1290` is a fat-finger for `1230`, and `parseHM`
  rolled it to 13:30 — a time an hour later than the one typed, saved in
  silence), and anything past `2400` (`9999` became `100:39`, which printed as
  a take-off, produced a "32h05 work day" note contradicting its own printed
  ends, and a crew-rest line reading "-5h-5"). An UNREADABLE value is refused
  too, where it used to be normalised to empty — which did not merely fail, it
  CLEARED the cell, and a line with no take-off leaves the conflict engine
  entirely, taking its warnings with it. Clearing a time deliberately is still
  legal; `2400` is still midnight.
  **`parseHM` itself stays loose** — it is the shared reader, used by the Logic
  tab and by two prose scrapers, and its semantics are pinned by tests and by
  the reference. The range question belongs at the write path, which is where
  the brief guard below already lives.
- **A brief cannot BE typed after its own take-off** (owner, 12 Aug 26 — "put
  guard rails to deny such inputs", after the audit found what one does).
  The window is brief → T/O, so a later brief inverts it and `overlap()` stops
  matching anything inside the real brief slot: the line's `NO_BRIEF` check
  went silently dark, which is the one failure mode a soft-bar app must not
  have. The engine still does not reinterpret such a pair (the rule above
  stands); instead `slots.ts`'s `txtSet` — the one write path both surfaces
  share — closes both ways in:
  - **Typing the brief after the take-off is REFUSED.** `txtSet` returns
    false, which each caller already answers by reverting its own cell
    (`boardChange`, `routeFocusOut`), and the reason is toasted. Refused
    rather than warned because, unlike every other bar in this app, it is not
    a planning decision anyone could mean — it is a typo.
  - **Moving the take-off earlier past an existing brief is ALLOWED**, and
    the stranded brief is CLEARED — through `noteChange`, so the clear marks
    pending and lists like any edit — with the reason toasted. The take-off
    is the primary fact and must never be refused; the empty B box then falls
    back to the suggested lead exactly as a blank B always has, and shows the
    scheduler there is a brief to retype.
  Neither fires where the roll above makes the clock legitimate (`toM <
  VCONF.briefLead`), and neither touches a standalone wave's inert B.

### Crew rest

- Crew rest (VCONF.crewRest) runs off the last commitment of **ANY kind**
  the day before (owner, 21 Aug 26, in two steps the same day: duties
  joined the sortie-or-shift set in the morning — an Ops-O ending 21:30
  with a 09:00 report next morning is a breach, not merely tight turning —
  then "anything that ends the day prior and affects the 12 hour crew rest
  will be a warning" widened it to sims, ground events and programme items
  too). A sortie ends at land + debrief; every other kind ends at its
  WRITTEN end with no tail — a sim counts its box end, its brief/debrief
  windows stay the SIM_BRIEF/SIM_DEBRIEF rules' business. Every ender rides
  the `REST[]` map the palette reads, so the picker and the engine agree.
  It anchors on the man's **first commitment of the fly-day** (owner,
  21 Aug 26 — "reports the next day at 0800 for meeting, but even tho the
  in time writes 1000… the first event of this day already breaks the 12
  hour rest. Think it as, this person needs 12 hours of rest in order to
  fly"): the earliest of the instructed flying report — itself the earlier
  of the published in-time and the leg's own brief — and the start of any
  other scheduled commitment that day (sim, duty post, ground event,
  programme item; not the flying legs' derived step pads). The rule only
  exists when he FLIES that day — a meeting-only
  day needs no rest. **The message reasons cause-first, said once** (owner,
  22 Aug 26 — "refine the way u reason the crew rest warning. Clear and
  concise"): since [WARN-WORDS-STANDALONE] (D2069, 16 Nov 26) `Crew rest: <Day> landed HH:MM + Nh debrief (assumed)
  → ended HH:MM → clear HH:MM. Report HH:MM: XhMM rest, needs 12h.` (his order kept, what the rest needs added; the
  older `Crew rest breach — <tail>, but told to report HH:MM — only XhMM rest.`) — yesterday's end, when rest clears, then the commitment that
  breaks it with the shortfall in the same breath; no trailing "so he had
  to leave by" (the cross-day trace row's bold lead already prints the
  leave-by, so the message saying it too read as repetition).
  When an earlier event binds, the message names it
  ("Day starts 08:00 (MTG), before report 10:00:" since [WARN-WORDS-STANDALONE]; once "his day starts 08:00 (MTG)
  before the 10:00 report"), the warning
  anchors on that row, the leave-by is measured from it, and a late-show
  remark on
  the jet cannot dash the ring — a sanctioned late join to the sortie does
  not excuse the meeting. Mirrored into the reference by
  `refwin.ts:refirst()`.
  **Duty & commitment INPUTS joined both sides the same day** (owner —
  "everything in duty and commitments affects crew rest… do not include
  personal, sans availability"; "use the timings u see"): an input whose
  type passes `inputs.ts:restsInput` (Training, CSE, Meeting, Attach,
  Appointment, Duty, Event — D713, 9 Oct 26 — OD, Other — NOT the type spelled 'Personal', not SANS
  Availability, and no leave or medical type) counts exactly like a
  scheduled event, on BOTH sides, provided it carries TYPED times: an
  all-day record spans the full 1439 minutes and moves nothing. Ending
  late yesterday it starts the clock at its written end (no debrief tail)
  and rides `REST[]`; starting early on a fly-day it binds the anchor, is
  named in the message via `inpLabel` (its own title where it has one — an Other no longer reads by its remarks, D716 (3)), and
  the warning anchors on the LEG — an unaccepted input has no board row to
  jump to. The `nx`/`pv` midnight-tail copies in `day.input` are skipped —
  counting an `nx` copy would file today's own meeting as yesterday's end.
  Mirrored by `refwin.ts:reirest()` (the type set is an inline regex there;
  change `restsInput`, change it too). On the seed this adds no warning —
  the one visible change is vinci's Monday Meeting (09:00–17:00) holding
  his Tuesday REST entry at 05:00. Breach = hard CR;
  nominal-inside-rest with the instructed report clear = adv TT (the
  advisory is now only that gap, never a severity downgrade by event kind).
  Exactly `crewRest` is legal — the breach is strictly less (owner, 6 Aug 26).
  Reference mirrored by `refwin.ts:rerest()`; pinned in `dutyrest.test.ts`.
  The seed week raises no new warning under the widening (verified by WARN
  diff, 21 Aug 26) — only the REST maps grew.
- **Monday now checks against the previous week's Sunday** (owner, 23 Aug
  26). `idx>0` used to gate the whole crew-rest block off on the loaded
  week's first day, so a late Sunday finish never counted against Monday's
  report and the crew picker's Monday rest times (`REST[0]`) were always
  empty. `weekctx.ts:prevSundaySeed` now stands in for `ev[idx-1]` on
  Monday — a pure read of the previous week's Sunday off `weekBundle` +
  `INPUTS`, shaped like a real day entry but with `di:null` — so the block
  runs unconditionally and `REST[0]` is real. `di:null` makes `markTrace` a
  no-op there: a Sunday-caused breach traces onto Sunday's OWN day when that
  week is loaded, never onto a synthetic slot on the week now on screen. An
  unauthored previous week seeds nothing, so the seed week's own behaviour
  and reference parity are unchanged.
- **What a non-loaded week can and cannot be made to answer** (`weekctx.ts`
  header). All cross-week reads above (`seedRunIn`, `prevSundaySeed`, the
  midnight-tail edges, and the forward crew-rest trace below) are PURE reads
  off `weekBundle` + the global `INPUTS` — the week's authored/remembered
  SEED shape — never a live `DAYS`/`SCHED` for a week that is not loaded.
  **Since 23 Aug 26 that "remembered SEED shape" includes the scheduler's
  own session edits**, not only the authored data: `weekctx.ts:bundle(v)`
  checks the per-week session stash (`engine/weekstash.ts`, below) before
  the pure `weekBundle` seed, so a week the scheduler has edited and left
  feeds these reads its live remembered state. `SCHED` (publish/amendment
  state) is still never read here regardless — the rules judge the
  programme, not its publication state — and a week nobody has ever
  authored or edited still contributes nothing to any of these reads. A
  seed read is therefore only ever as good as what the app still remembers
  of that week, session edits included — exactly what a scheduler sees on
  navigating back to it. Nothing is invented and nothing is silently wrong.
- **The in-time line's grammar** (owner, 21 Aug 26 — "accept any form of
  combination", "U make the call on what u detect").
  **ONE RULE READS EVERY LINE ([INTIME-ONE-RULE], 23 Dec 26; D4444, D4445, D4456–D4464), and it wins over the older text of
  this bullet.** `readLine(line, callsigns)` is the one door for crew rest, OIL, the sort, the header, the notes
  and the bold; the callsigns are required, for a brief's time may stand beyond one (`BRIEF RU 1020`). It is written in
  `intimeread.ts` (one line, read) and handed on by `reporting.ts` (a wave's lines together). **Every time on the line has words of
  its own (24 Dec 26)**, and is read by those alone, in five steps:
  - **Words.** The line is marked: the times, the formations' names, IN TIME, REPORT, BRIEF (BRIEFS, BRIEFING), STEP, T/O (TAKE-OFF,
    TAKEOFF, TAKE OFF), whole words, the stops and the other words. A stretch is one time (`1020-1050`), its first; so are times with
    nothing between them, each later than the last, before a name (`0900 1020 1155 1240 VL`), but not past a time said as the wave's
    (`IN TIME 0900 1000 RU` is two; `saidWaves`: IN TIME, IN, REPORT, SHOW or ALL before it). As many times as names or words beside them go one each, in order
    (`VL/RU 0900/1000`, `BRIEF/IN TIME 1020/0900`). OTHERS, REST and `ALL BUT RU` are everyone else. A number after RM, BLDG, FL and the like, or QNH's, is no time.
    A take-off only talked of has none (`T/O AS PLANNED`, `NO BRIEF`). Figures typed against a name, before or after it, are a try: told, never
    read, and never the next formation's (`VL0900`, `VL IN TIME 0900RU 1000`: RU 10:00, VL told). A BRIEFING ROOM, or a BRIEF ROOM with no number after it, is a place.
    **A list goes on past a word or two of each name (`linked`; the plan's section 20):** joined by AND, & or a slash, `VL LEAD AND RU LEAD 0830` is both at 08:30, as
    `VL AND RU 0830` is; not where the words are work to do. `0900 - VL, 1000 - RU`: where every time has a dash and then a name, the dash ties them (`timeThenName`).
    A dash ties `VL - 0900`, and a one-word mission's time (`VL BFM - 0900, RU ACM - 1000`; not another event's, `VL SIM - 0900`), but parts what is over (`over`: `VL 1020 BRIEF - RU 1000`, `WX - VL / 1000 RU`).
    A slash between two times makes a pair where two names stand beside them (`VL RU 0900 / 1000`), not after another's time (`1000 VL / RU 1030 / 1100 TG`).
  - **A name with only a job (`jobs`, D4473; the plan's section 19).** The line is parted at its stops. A part with a formation's name and
    other words, and no time, no IN TIME, no REPORT and no brief, gives that formation something to do, in any words (`VL TO DO WX`, `RU
    LINEUP CARDS`, `WX BY VL`). It wants no time: left without one it is no fault, and where the line gives the wave a time it takes nobody
    else's (`IN TIME 0900, RU 1000, VL TO DO WX`: VL 09:00, RU 10:00, in every order; but the name in `WX BY VL` stands last, and
    can still be handed the next time, which is told). A job in a bracket or past a dash ties to its name (`tiesJob`: `VL (WX)`, `VL - WX`, `WX - VL`). A time alone in the next part is that name's own (`RU LATE, 1000`). Where the stop is left out a job straight after RU's own time is the next name's (`IN TIME 0900, RU 1000 VL TO DO WX`).
    Where the line has one time, said as the wave's, and each part after it begins with a formation's name, the first with words of its own too, they are one list, all in then
    (`IN TIME 0900 VL BFM, RU ACM`).
  - **Share.** Of all the ways to divide the words among the times, each keeping words that stand beside it, the one with the
    fewest points against it wins. The one table (`FAULTS`), each with the line that breaks without it:

    | points | fault | a line it decides |
    |---|---|---|
    | 4 | names in a list are parted where the second has no time of its own beside it, or a list straight after a time is taken whole for the next one; the last of a list, past a stop, whose words run on to the next time has that time (`endsList`; not where they end in another event's noun, `NOUN`) | `IN TIME 0900 VL AND RU, SIM 1020`; `IN TIME 0900 VL, RU 1000`; `0900 VL, RU ACM 1000` |
    | 4 | a time that stands beside one formation's own name goes to another past a stop (`hisTime`) | `IN TIME 0900, VL ACM 1000, RU` |
    | 3 | a name is left with no time, unless it has only a job | `IN 0900 VL IN 1000 RU` |
    | 3 | an IN TIME, a REPORT, a BRIEF, a STEP or a T/O is left with no time | `SIM 0800 VL REPORT 0900 - 1000 RU REPORT BRIEF 1120 STEP 1255` |
    | 3 | a time is left with no words, or a brief goes to a time that is over | `0900 (VL) / BRIEF 1020 & RU BY 1000 (GYM FIRST)` |
    | 3 | a time is parted from the words its colon or its FOR points to | `REPORT 1000 FOR RU 1300 TAXI` |
    | 3 | a brief is parted from the time straight after it, unless each time has its own after it | `VL 0900 BRIEF 1020 STEP` |
    | 2 | an in-time comes after the brief, the step or the take-off beside it | `VL 1240 T/O RU 1000` |
    | 2 | an in-time goes to nobody: whoever it is for has one | `IN 0900 VL STEP 1155; IN 1000 RU STEP 1255` |
    | 2 | a time has only words that say neither what it is nor whose | `0900 VL / RU IN 1000 WX` |
    | 1 | a stop stands between a time and its words, or a word joined on (by a stop, a + or WITH) is kept from the time straight after it | `VL 0900 (WX); IN 1000 RU, SIM 1500`; `IN TIME 0900 + SIM 1020 FOR RU` |
    | 1 | a brief's time stands between its word and a name | `0900 - VL 1020 BRIEF 1155 STEP 1000 - RU / BRIEF 1120, MASS BRIEF 1130` |
    | 1 | a name stands on the other side of its time than the line's others | `SIM 0800 VL IN 0900. RU IN 1000` |

    **A name past a stop with a brief's word and time straight after it is the brief's (`hisBrief`):** `IN TIME 0900, RU IN TIME 1000, VL BRIEF 1020` has VL in with the wave, 09:00; and
    a name or a brief's word with a stop straight after it is not the next time's (`VL 1020 BRIEF, RU 1000`). In `IN TIME 0900 BRIEF 1020 VL. IN TIME 1000 BRIEF 1120 RU.`, each in-time with
    a brief of another's name, each is that name's (`blocks`); with no stop between the two it is read the other way about, and is pinned as wrong.

    Words before a name go with the time after it, not the one before: past a stop any words (`partsWord`: `IN TIME 0900. SIM RU 1000`), with no stop only an event the
    app knows (`partsNoun`: `IN TIME 0900 SIM RU 1000`, everyone in at 09:00); other words there may be either's, and the note says so (`IN TIME 0900 NVG FITTING RU 1000`).

  - **Mean.** A time with BRIEF, STEP or T/O is nobody's in-time (D4458); joined to IN TIME by `/`, `&` or AND, the two words share it.
    `WAS 0800` and `UNTIL 0800` no longer hold. A time that says nothing of itself, after a brief's and later than it, runs on in that
    list (`VL T/O 1240 RU 1340`: nobody is in); one earlier than it is an in-time (`BRIEF 1020 VL 0900`).
  - **Gather.** Each formation has the pieces that name it, and of a piece's in-times the one that opens the line counts, else the one
    with IN TIME, else the first (D4445). Something tried there and not read (`10.00`, `10AM`, `O900`, `1040Z`, `2590`) stops it: no
    in-time, and no other is taken, but a try that opens the line gives way to a time beside IN TIME (`23.12 VL IN TIME 0900`). HR and
    HRS are read as H is; TBC, TBD and TBA are no time, and one straight after them counts. Two formations, each with its own in-time,
    are two lines (D4444), cut where a line is READ, so a row stored before its callsigns were typed reads right too; the two share the
    line's number, and Auto sort goes by the earlier. A row is not cut where a half would hide its doubt (`pieces`: a name not plainly beside
    its time, a scrap with no time in it, the wave's own time only a remark's): kept whole it is read again, and told, at every asking. The box shows it as two once it is changed and left; a visit writes nothing.
  - **Choose, the safe side (24 Dec 26, the plan's section 16).** The points say how tidily a line reads, not which of two tidy ways is
    meant; so where the way chosen is weak, the earlier time is taken. Three rules, each only ever moving a man earlier or in:
    1. *The whole wave's.* An in-time naming nobody, after a formation with its own, is everyone else's (`VL 0900, ALL IN TIME 1000`: RU
       10:00), if it says IN TIME or ALL, EVERYONE, WAVE and the like, and is for nothing else. A formation's own next step is not one
       (`VL IN TIME 0900, RALLY 0930`; `VL 0900, SIM FOR ALL 0930`: RU has none).
    2. *A remark.* A time with only a remark's words never keeps a formation from an earlier one that says IN TIME or REPORT, where a way
       within 3 points gives it that one (`IN TIME 0900 VL SIM 1020`: 09:00). `VL IN TIME 1000 NOT 0900` is 10:00: no such way. **A
       formation's own line keeps its own time (D500):** under `IN TIME 0900`, `RU BFM 1000` and `RU 1130 LUNCH` are 10:00 and 11:30, and
       where those words may be what the time is for the note tells of the wave's earlier one (`aside`), unless another line of his says the same
       time plainly. **The wave's time stays the wave's on a line that also names him (`lent`; the second walk, 24 Dec 26)**, so his own line wins over it too, in either order, earlier or later:
       `IN TIME 0900, RU ACM 1000` and `RU IN TIME 1000` have RU in at 10:00 with no note, and a second wave line, `IN TIME 0830`, has RU in at 08:30 with the others. Two kinds of words need no note.
       A noun straight at the time that is surely another event's (`NOUN`: SIM, LUNCH, GYM and a few more; a shortcut, nothing hangs on
       it) leaves RU in at the wave's 09:00 (`RU SIM 1020`; `resolveReporting`). Words that say plainly that the in-time has changed, or
       how he comes (`COMES`: `RU DELAYED TO 1000`, `RU ARRIVE 1000`, `RU AFTER SIM 1000`), are his own time. On the wave's own line the
       same holds for a time that follows the name, or stands straight before its words (`IN TIME 0900, RU DELAYED TO 1000`; `1000 BFM
       RU`); but one that words lead to, before the name or past a +, gives way to the wave's (`IN TIME 0900, PHOTO 0945 FOR RU`), and so
       does any but `COMES` beside IN TIME, where the words may be only a job (`IN TIME 0900, RU BFM 1000`: 09:00, the note telling of the 10:00;
       D4473, D4467). It holds for each formation by the time beside its own name, however many they are (`apartFrom`: `IN TIME 0900, VL ACM
       1000, RU ACM 1030` has both in at 09:00). Words before the first name of a list of names and times are what every time of it is for (`led`: `SIM VL 1000, RU 1100`), and a
       wave's time past a stop from one formation's event is the wave's again (`SIM 1000 RU, IN TIME 0900`: everyone 09:00).
    3. *Nearness.* One formation holding an in-time that does not name it, only because it was spoken of last, is never later than the wave.
    Words between IN TIME and a brief's own time part the two (`IN TIME FOR BRIEF 1020`), and a count of jets in brackets is no time tried
    (`VL (4) IN TIME 0900`). The close ways come out of the one search, and only where a remark is in doubt; the search is bounded
    (`STATES`, `WAYS`), so a pasted page is read by the lightest way found. Two times are compared only round the clock (`later`: less than
    12 hours on), never as numbers, so a night wave is read as a day one is.
  - **The note for "not sure" (D4474; `REPORT_UNSURE`, its words in `UNSURE`)** says where a line has an earlier time than the one
    used, or a time that may be the in-time of a formation left with none; it waits as `REPORT_EARLY` does, never blocks and
    changes no reading. Where ANOTHER line gives the formation its time it says so in words of its own (`UNSURE.elsewhere`: `IN TIME
    1000`, then `0900 VL BRIEF CANX`). A time plainly a brief's, a step's or a take-off's is not offered (`BRIEF 1020, STEP 1155, VL IN
    TIME` has the "no in-time found" note), and a line with a time tried and not read has that note alone. **Tied, or only spoken of
    (the plan's section 18, `tied`):** a name is tied to a time in its own part of the line, or where it stands alone in a part of its
    own (`VL, IN TIME 0900`). Where the wave's time (IN TIME, REPORT, IN BY or ALL) is one formation's only by a name that is not
    tied to it, it stays that formation's and the note asks for the others: nothing parts `VL SETTING UP, IN TIME 0900`, a job, from `VL
    BFM, IN TIME 0900`, its mission. **Plainly his own, or told (section 19, `beside`):** the note is silent about an earlier time on the
    line only where the formation's name stands plainly beside its own time, by the line's shape and not by a list of words: no other
    in-time and no other name between the two; no words of the name's own past a stop; nobody else to want the time from its other side;
    no words left between another in-time and it, where they may be what it is for (`REPORT 0900 MEETING 1130 VL`); and no other in-time
    on the name's other side. The four rules, each with its line, are over `beside`. So a shape nobody thought of is
    told and never lost (`IN TIME 0900 VL AND RU 1000`, `IN TIME 0900 RU 1000 VL TO DO WX`). Words straight after a time, in brackets or
    past a dash too, may be what it is for: only WX and NOTAMS to do is the usual job (`RU 1000 (ACM)` is told, `RU 1000 TO DO WX` is not).
    **A later time that gave way (D4467, `passedOver`):** a formation in at the wave's time with a later one beside its own name on the
    same line is told of it, if the same words on a line of their own would put it in then: a mission, a job, an unknown word (`IN TIME
    0900, RU ACM 1000`); not `RU SIM 1020`, a brief's time, one a job is to be done BY (`VL TO DO WX BY 1000`; but `RU HERE BY 1000`, `RU TO BE IN SQN BY 1000`
    say where he is to be, and are told), or one at or after its take-off. So is a time alone, or with IN BY or REPORT, in the next part of the line (`RU ACM, IN BY 1000`), and one straight after
    his name where the app has him in at another part's time (`RU AT 1000, IN TIME 0900`).
    **His own brief before the in-time he is given is told** (`briefsOf`: `RU IN TIME 1030, VL BRIEF 1020` has VL at 10:30); a brief that opens the line and names nobody is not (`MET BRIEF 0830. VL IN TIME 0900`).
    **An in-time beside nobody's name, made one formation's by its brief (`lentOf`)**, is told to whoever the line leaves with none or with a later one it only speaks of (`BRIEF 1020 VL, RU IN TIME 1030, TG BRIEF 1020, IN TIME 0900`). **A time that may be a list's (`onwardOf`):** `IN TIME 0900. VL WX, RU NOTAMS 0830` has VL at
    09:00, told of the 08:30. **Nobody left out in silence (`wavesOf`):** where the line's first time is said as the wave's and a name has words beside it, a formation left with none has
    the note, whatever the shape; not one the line leaves out, nor in `IN TIME 0900 VL`. An earlier time to tell of goes first; one
    note a formation. **Whoever a list may leave out (`joinedUnknown`, D4474; redesigned 24 Dec 26):** where a time goes to formations by name, any other part of that list, parted by `/`, `&`, `+`, AND or a comma,
    that opens with a word the app does not know may be a formation mistyped or renamed: `VL/UR IN TIME 0900`, `VL BFM/UR ACM IN TIME 0900`, or `VL/RU` once VL is renamed TG. The time stays the named one's, and whoever is left with
    none is told of it. Quiet: a word that is no name's (`noName`: a mission, `MTYPE` or `MISSIONS`, D4466; a job; WX, SIM, LUNCH and the like; a duty, the crew, ITS; a day, a wave with no number after it, a numbered place, a count of jets); words that run on from the name's own
    (`VL FCP/RCP`: after such words a part needs one word more than they are, his mission and his men not counted); a remark past a comma or a + (`0900 VL, SNACKS PROVIDED`). Known to stay silent: a heading or a mission straight before the slip
    (`CREW: UR/VL IN TIME 0900`, `VL/DACT UR IN TIME 0900`), a bare number (`VL 1/3`), a slip after a name with other words of its own (`VL WX/UR`, `VL RED AIR/UR BFM`), no joint (`VL UR IN TIME 0800`), a slip after the time (`VL IN TIME 0900, UR`), one past a comma with some jobs or after VL's own
    (`0800 VL, UR TO SET UP BRIEFING ROOM`, `0900 VL TO DO WX, UR`), the names of a brief further on.
    A formation with no callsign yet is named by its wave. **One "no in-time" note a man (the second walk, 24 Dec 26; `lineNotes`, `kept`):** where a line of his own is told of, having no time or one not read, that note
    stands alone, and nobody asks whose another line's time is (`VL IN TIME 1000 CHANGED TO 0900`, `RU IN TIME TBC`); nor where a line of his own may have it (`0900 RU BRIEF CANX`).
    A line of his only about a brief is not told of, so the question stays. The answers are kept as the readings are (`keptDoubts`), and past 12 times on a line (`PAGE`) the
    close ways are not weighed.
  - **Who sees the three notes (`LINE_NOTES`: `REPORT_UNRESOLVED`, `REPORT_EARLY`, `REPORT_UNSURE`).** Schedulers only, on Edit
    Schedule and the board (D4476): View-only Sched, its Working draft, its day window, a look back at a version and Insights leave
    them out, counts and colour too; the other warnings keep their places in the list, which a tap finds them by. The Logic page's "Fired this week" names and counts them for a scheduler alone, a member view left out too (`ui/LogicPage.tsx logicBody`). One pressed on Edit Schedule is no focus on View-only Sched (`state/view.ts shownFocus`; `ui-contracts.md`, "Scrolling to the puck"). Hiding one
    clears its red text under the lines (D4477, `ui/html.ts lineIssues`, asked of the working copy's hides by the ✕'s own key).
    Each is a note about ONE wave, and that wave's row id is part of what it is (`noteWave`, in the hide's key and the no-repeats
    test): the same words in two waves are two lines in the day's list, each with its own `✕`.
    On a published day that hide is outside the hides axis (D4478): nothing pending, no sign-off falls, and a load leaves it.
  - **A callsign in a remark keeps its formation's meaning (D504):** `0900 VL TO DO WX` is VL's alone; but where the line says IN TIME for the
    whole wave, a formation only given a job leaves it the wave's, in either order (`IN TIME 0900, VL TO DO WX`; D4473). One only spoken of
    after a time of another's (`VL IN TIME 0900 AFTER RU`) is in by it too; but a name after BY, FROM or WITH alone never takes the wave's time
    from the others (`IN TIME 0900. WX/NOTAMS BY VL`: everyone's), save `BRIEF WITH VL` and the like, VL's still, with the note (`JOINS`). A formation left out (`EXCEPT RU`) has no in-time from
    that line and no note; left out of a brief (`BRIEF 1020 LESS RU`) it keeps the in-time.
  - **Which rows of a box join (`reportingLinesTyped`):** never one that says IN TIME again, names another formation, or is a
    brief's beside an in-time; nor where an in-time or its note would be lost. The end of a row parts as a comma does: `VL TO DO WX` over
    `IN TIME 0900` stay two, and everyone is in at 09:00. A time alone under a row ending in BRIEF, STEP or T/O is that word's.
    Rows that are only times, each with rows of only names under it, twice or more, give each time the names under it (`downwards`:
    `IN TIME 0900`, `VL`, `IN TIME 1000`, `RU`); once is the wave's time and a name.
  - **Two notes, neither blocking (D4456, D4457, D4462, D4463; `lineNotes`).** `REPORT_UNRESOLVED`, no in-time found: at once for
    a time tried and not read that was told before this rule; every other line waits for the take-off and for the box to be
    left (`waits`). A line naming a formation the app has no in-time for gets it; with a rally in its R box, or the whole
    wave's in-time, only if it says IN TIME; one naming nobody only if it says IN TIME, one note for the wave (`fails` lists the
    formations); `RALLY AFTER IN TIME` and a line only about a brief, a step or a take-off never. `REPORT_EARLY`: more than 8 hours
    (`EARLY_INTIME`) before both the first take-off of those the line speaks for and the take-off of one it puts in; one in at the wave's time of that line has the wave's note, not a second.
    **A time typed and not read has words of its own (D4479, 24 Dec 26):** "the app can’t read the time on In-time line 2", in place of
    "no in-time found", in both kinds of `REPORT_UNRESOLVED`, so a note hidden on `RU IN TIME TBC` does not hide a slip typed there
    later. `slip` (`intimeread.ts slipped`) only chooses the words: `malformed`, which decides the joining and the timing, is
    unchanged. A try is told by its shape (`7PM`, `07-00`, `10 00`, `O900`, `07000`, `07:0`) or as a bare hour where a time would stand
    (`RU 10`, `10 RU IN TIME`, `IN TIME AT 10`); a count, a date or a length of time is none (`2 SHIPS`, `24 DEC`, `3 HRS BEFORE T/O`).
  Pinned: `engine/intimerule.test.ts`, and `engine/intimeshare.test.ts`, the lists line by line, one line a fault and a rule, the rules
  that hold for every line of them (the clocks moved 14½ hours, no place bold twice, a second save), and
  the lines still read wrong with what they give (`STILL`). The plan, its sections 15, 16, 18 and 19 the reading rule, 19 the newest: `superpowers/plans/2026-12-23-intime-one-rule-plan.md`.
  **Superseded by In-time / Rally below (D497–D507) and by the rule above; retained historical grammar.** The reader
  read the FIRST valid clock time in a line — `0900`, `09:00`, `0900H`,
  `09:00H`, `0900L`, `09:00L`, any case — and never misreads glued tokens
  (`FL240`) or impossible clocks (`2590`). `parseReportingLines` scopes each line by
  the wave's own formation callsigns: a line naming a formation's callsign
  anywhere in its text is that formation's in-time; a line naming none
  covers every formation that has no line of its own; a specific line beats
  a wide one whatever the typing order; several wide lines — the earliest is
  the show. `waveInTime` (the wave windows) reads the same detector, so a
  line can never set a report time the windows cannot see. The reference's
  stricter `<CS> IN TIME` grammar reads every SEED line identically, which
  is what keeps parity untouched where data exercises it; the wider grammar
  is a deliberate port divergence. Pinned in `intimes.test.ts`.
  **Since D4317 and D4319 (22 Dec 26)** a time straight after or straight before the whole words IN TIME / IN-TIME /
  INTIME is read too (`VL IN TIME0900`, `09:00IN TIME`); figures against any other word are still part of it
  (`FL240`, `SHOWTIME0900`), a clock before one (`0900RALLY`, `09:00VL`) told as unreadable. **Two lines typed in one
  box (D4318)** become two in-time lines where each has a time of its own, whatever its words (D4353); which joins which: `reportingLinesTyped`.
  **One scan finds every clock of a line (23 Dec 26, `intimeread.ts lineClocks`)**, for the reader, the colon, the joining and the bold (D4423) alike. The colon is
  written time by time, only where the line then still reads the same times. **Straight after a label's number and colon a time of four
  figures takes a space with it (D4407, 23 Dec 26)**: `WAVE 1:0900` is saved `WAVE 1: 09:00`, in at 09:00, and so are `1:0900` and
  `RU IN TIME 10:0900`; a time the app reads is no label (`0900:0930`). A time with a colon of its own is read there too, only after
  WAVE or W, whole, and a number that does not start with 0: `WAVE 1:09:00`, `W1:09:00` and `W 1:9:00` are in at 09:00, saved with the space;
  `VL 09:00:00`, `WAVE 09:00:00` and `NEW1:09:00` as before. Known limit: `WAVE 10:00:00` is wave 10 at 00:00. **A slip there
  (23 Dec 26)** — `WAVE 1:09:0`, `WAVE 1:24:00`, `W1:09:00VL`: one or two figures and a colon straight after the label's colon, and no time — is
  never read from the wave's own number (it was in at 01:09, untold): the whole run of figures is no clock but an attempt at one, saved as typed,
  told as `WAVE 1:900` is where the line has no other time. Only after a one-figure number: 10 to 23 may be the hour itself, so `WAVE 12:00: VL IN TIME` is 12:00 and `WAVE 12:30:00` 12:30, as before (known limit: `WAVE 9:00: VL IN TIME`, an hour of one figure, gets the note, `09:00:` reads; `W12:09:0` and `W12:00: VL`, the W against two figures, have no time and no note, as before); `WAVE 1:09`, nothing after it, is 01:09 still. **A half-typed time
  (D4405)** — `10:0`, `09:` — in a line that says IN TIME and has no time the reader takes is told as unreadable, and stands alone;
  `09:` with nothing after it only where it opens the line, stands straight after IN TIME or ends the line, for elsewhere it
  is a label (`WAVE 2:`). **A bare hour is such a try too (D4409, 23 Dec 26)**: one or two figures, an H or L after them or not, that stand
  straight after IN TIME and end the line, marks aside (`RU IN TIME 10`, `10,`, `10 -`), or stand on the row right under those words; `VL IN TIME 2 SHIPS` is
  none. So no row of the box joins where that would take a line's time or its note away: `WX/NOTAMS` under
  `IN TIME RU 09:` stands alone. Figures, a colon and exactly three more (`09:000`, `WAVE 1:900`) are no clock but an attempt at one, told as `8h00` is, where the line has no other time.
  **D500 reaffirmed (2 Oct 26):** preserve the existing formation-name recognition and free-text input when designing In-time / Rally. A named line applies to that formation; an unnamed line supplies the wave-wide fallback. Existing specific-over-wide precedence is not changed by the clarification.

- **In-time / Rally (D497–D507, 2 Oct 26).** `resolveReporting` is the shared
  pure interpretation for event reports, wave headers, the warning collector
  and publication. Bounded, case-insensitive IN TIME / IN-TIME / INTIME and
  RALLY identify each activity. One first-valid clock bearing both labels
  applies to both. A clock-only legacy instruction remains IN; a clockless
  `RALLY AFTER IN TIME` (or `RALLY AFTER IN`) inherits its applicable IN, and the same
  words typed WITH a clock are that rally's own time — never a second in-time (W3, 5 Oct 26).
  **Since D1995 (11 Nov 26 — over D1034's "a typed line that still says RALLY stays a rally"; the later wins, D90) every
  typed line with a clock is an IN-TIME, whatever its words** — `09:00H: RALLY` (the "+ In-time" button's words set to
  RALLY), `VL RALLY 08:30`, `RALLY AFTER IN TIME 07:00` alike; the rally is each formation's own R box alone (below); the
  report is the earlier of the two, and of several in-time lines for one formation the earliest counts (D506). The scope is
  unchanged: a line naming this wave's formation is that formation's own in-time and replaces the whole-wave in-time for it
  (D505, D1034's kept part) — so `06:00 IN TIME` with `VL RALLY 07:00` now reports VL at 07:00 (the agent's reading, put
  to him). A line with no clock is no instruction: a clockless `RALLY AFTER IN TIME` makes no rally and raises no "rally
  after in-time has no applicable in-time clock" line any more — and since the words job ([RULES-CHECK-FIXES] job 3) nor
  does one whose clock cannot be read: it is told "no in-time found on In-time line N. Type a time like 09:00." as any other
  line is (`reportingIssuesForWave`). The order check between two typed lines is gone with it (two
  in-times, the earlier counting); an in-time later than the brief, or than the box's rally, is still the red wrong pair.
  `reporting.ts parseReportingLines`; pinned in `engine/rulesfirst-1-report-times.test.ts` (W1, W9), `rally-workspan.test.ts`,
  `rallybox.test.ts`, `oilworkstart.test.ts`. The lines above about RALLY lines describe the reading before D1995.
  A wave's header time (`waveInTime`) reads a formation with no take-off yet as the day's
  checks do — the typed clock on its own day (W5, 5 Oct 26).
- **A standby wave (SC, AVALON, BB) reads none of its typed lines, for anything** (23 Dec 26, `[SC-OLD-INTIME-LINE]`; D2064),
  **and no page draws them (D4425):** they stay on the wave (`intimes`) and come back with a flying title; no sort moves them meanwhile.
  A flying wave given such a title, picked on the Scheduler Board or typed on Edit Schedule (D4459, `ui/turnwave.ts`), keeps the lines typed above it, and with the row's R and B
  empty crew rest was measured to them. `resolveReporting` now takes a standalone wave's lines as none, whoever hands
  them in, and `waveInTime` no longer falls back on them where no formation is left: crew rest, the long day, Insights'
  hours, the "Busy before" note, the SANS window (`avail.ts sansStart`, `events.ts seatIntime`) and the bands of the day
  (`waveWindows`) read the row's typed B or R (`scReport`), else START — the bands START alone, as before. OIL and the red
  note never read them. The lines are kept but not drawn, no sort orders them (`sortInTimes` stops at a standby wave), and an
  ordinary title makes them show and count again (D4425). Pinned: `engine/standby-old-lines.test.ts`, `ui/intimes-hidden-standby.test.tsx`.
- **Each formation's own rally box (owner D1026, D1032, D1034, 19 Oct 26 — `[RALLY-PER-FORMATION]`).** `f.rl` is the
  formation's rally, typed in its R box (the week's R over B, the board's R before B). `resolveReporting` reads it as one
  more FORMATION-SPECIFIC rally — since D1995 the ONLY rally, no typed line making one (above) — with the same
  evening-before rule (D503). It is never an in-time: a whole-wave in-time 06:00 with a rally 07:00 still reports at 06:00
  (D1034); the typed lines are in-times, the earlier of in-time and box counting (D1995).
  So every reader of the report — crew rest, the long day and work hours, OIL (D592), the wave's header and window, the
  order check (a box after the brief is the red "rally … is later than brief", never blocking — D507, D509) — counts it as
  it counted a typed rally (D1032). An empty box is nothing entered: the nominal report, the take-off less `reportLead`
  (D592) — the time the empty box SUGGESTS as its default rally (D1027, D1031) and the time "+ In-time" fills (D510,
  which reads the typed lines alone, never the box). A standalone wave's box is never read by this reader: on an SC MAIN line `reporting.ts scReport` reads it beside the
  in-time box, the earlier counting, for crew rest (the sentence says "rally"), the long day, work hours and OIL (D1041,
  `engine/scrally.test.ts`, RB8). **Since [STANDBY-FLIES] (D1044, D1045, 19 Oct 26 — narrowing D1041's "shown only")** a
  typed B or R on ANY standby line flies its whole shift, SPARE rows included, so it is read the same way on SC SPARE,
  AVALON and BB rows: see §A standby row that flies.
  `rl` is a time key (`slots.ts TIME_TXT`): a time or nothing, folded to hh:mm; a rally later than the take-off is the
  evening before, so it is never refused, and a take-off moved earlier leaves it alone. It rides `restore.ts dayKeys`
  as `ff:di.gi.li.rl`, so on a published day a changed rally is one pending change and waits for the next amendment (D45).
  Pinned: `engine/rallybox.test.ts`, `state/rallybox-publish.test.ts` (register RB1–RB7).
  Other clockless notes stay inert. Formation matching is bounded against only
  this wave's actual formation names anywhere in the whole line, including
  remarks; unmatched words and personal names do not create another target.
  Specific-over-wide is resolved separately per activity (D505), then the
  earliest signed actual instant wins duplicates independent of row order
  (D506). The report is the earlier of resolved IN/RALLY; missing both keeps
  the existing step fallback. An earlier qualifying commitment still governs
  crew rest/work-span through the existing consumer rules; ordinary busy
  windows, SANS min(report,step), nominal OIL earning, late-show and exemptions
  keep their distinct meanings. There is no stored target/date or migration.

- **Chronology and publication (D502/D507).** Present IN → RALLY → B → TO → LD
  stages may be equal. Landing earlier on the clock retains the existing
  overnight roll; typed B keeps its existing bounded rule. Every active valid-TO
  ordinary formation is checked, including an uncrewed row. A reversed pair
  produces a formation-named `REPORT_ORDER` warning with both actual times,
  and stays severity hard in the working and normally frozen issued lists.
  **D509 supersedes D502's publication block:** first publication, AL and
  correcting reissue all remain allowed with the wrong pair present. No
  command or raw engine publication door refuses because of timing. Warning
  anchors, hiding, pending/signature reconciliation and history work normally.
  Draft edits remain saveable. Completed malformed clock tokens and immediate
  rally without applicable IN produce `REPORT_UNRESOLVED` advisories; these
  never block publication and no new compulsory reporting field is introduced.
  A blank/unparseable B names the checked time as **suggested brief**; a typed
  valid B names it as brief. Equality and all existing standalone exemptions stay.
  These list warnings do not invent person puck marks. They follow the existing
  frozen-warning policy, while validator B reads current Logic, not the printed
  issued B suggestion (D186) — **except, since D1991 (11 Nov 26), the official pass's judgement of a published
  day:** its legs' brief (events.ts, `flightBrief` with `faceattrs.ts ruleFor`) is the lead the day printed, so its
  live crew-rest check measures to the B on its face (§Publishing, "A published day keeps what it went out with").
  Since D2005 (12 Nov 26) this order check reads the kept lead too, as every check of a published day reads the
  settings it went out with (§Publishing); an edited published day's working copy, and an unpublished day, read today's.
  Exact tests and the register:
  `docs/superpowers/specs/2026-10-02-rally-behaviour-register.md`.

- **Signed header versus today's availability bands (D503).** `waveInTime`
  selects the earliest applicable signed reporting instant; the header and
  headers state `(prev day)` on negative reporting clocks; detailed rest,
  long-day, trace and pre-drop wording states `(previous day)`. Negative rest
  reads as a positive overlap before the named actual duty-end day. The add
  button retains an existing report; without one it uses earliest uncancelled
  valid take-off minus reportLead (D510), followed by the configured reportText
  (D511). Retaining an existing report means a SECOND press on a wave that already has a line copies that line's clock,
  never take-off minus reportLead again — left as built on his answer (D600, 6 Oct 26, narrowing D510). No valid take-off keeps a text-only line. Band boundaries alone clip to [0,1440].
  A bucket made empty by previous-day boundaries carries `priorEmpty` and has
  no available members or wave-specific all-day total; the global Available
  all day list remains. This includes a negative-origin first band ending
  exactly00:00; same-day equal-start buckets retain old strict-overlap
  behaviour. Normal wave auto-sorting remains by take-off. No routine Reports,
  previous-day explanation row or Change day control is added.

- **Dated rest after signed reporting (2 Oct 26, final-inspection repair).**
  The older one-predecessor descriptions below are historical: the shared
  validator/REST/placement body now examines four authored predecessor dates.
  `datedRestSeed` reads actual adjacent-week dates through the same working/
  official/frozen-input world as other seeds. Ends shift once to the target
  axis; the latest qualifying end keeps its actual source day and slot.
  This covers overnight duty/flight/input plus empty dates and the existing
  eight-hour debrief/24-hour rest maximum. Ends after the report still breach.
  Earlier-source removal and candidate placement overlay every date used by
  backward/forward probes. Forward phantom targets reach next Monday–Thursday.
  Multiple crew-rest targets from one source survive with run traces; hide
  replay shares the merge rule and uses each external target's actual week/day.
  Default positive-time results retain parity; no report rolls back two days.
  Exact arithmetic/world/provenance pins: `rally-consumers.test.ts` and
  `rally-dated-rest.test.ts`. Full dispositions: Rally rest-repair plan.

- **A line with nothing to measure neither raises a breach nor hides one** (`[REST-BLANK-LINE]`, D602, 6 Oct 26).
  "+ Line" and "+ Wave" mint a BLANK flying line; its times reach the engine as not-a-number and every comparison
  with not-a-number is false, so a man seated on one lost the breach his OTHER line raised — the warning, the ring,
  the dotted mark, the picker's pre-drop line, the SC seat's clock. Three places in `validate.ts`, one rule:
  (1) YESTERDAY — an event whose end is not a real number is not an end (`crewRestDay`, the `rawEnd` guard); a
  landing typed with no take-off still is one. (2) TODAY — `insOf` is the earliest of the instructions that EXIST
  (a typed Brief, the wave's In-time / Rally, an SC line's typed B or shift start); a leg with none is left out of
  `legs`, and only legs with a take-off (`noms`) bear the nominal report and the tight-turning advisory. A man whose
  every line is blank still FLIES that day: an earlier commitment inside his rest (a meeting, a sim, a duty post, a
  typed input) binds the breach, worded "Day starts HH:MM (…): … His flight has no T/O yet." since
  [WARN-WORDS-STANDALONE] (once "his day starts HH:MM (…), and he is on a line with no take-off yet") — no
  report is invented (Astra's scenario read, S10); with nothing else to measure he is left alone, and `REST[di]`
  still carries when he is clear. The late-show tail is
  dropped when the binding leg has no take-off to name a step for. (3) the same-day turn pairs only legs with both
  times; the DT chip still counts a timeless leg on purpose (`dturns`). With every time present all three are
  value-for-value the old arithmetic (the reference parity holds). Said on the Logic page (Crew rest, "no take-off
  yet"). Pins: `engine/restblank.test.ts`, `e2e/restblank.spec.ts`.

- **A "TBD" landing ends the day as a blank one does for tomorrow's crew rest** (D1990, 11 Nov 26,
  `[RULES-CHECK-FIXES]`). A blank landing is read as its take-off (`events.ts`, `f.ld||f.to`); a landing that is not a
  clock time — "TBD", or any other words — used to end nothing, so a TBD sortie bore no crew rest at all. The rest
  collection (`validate.ts`, the `rawEnd` line) now reads such a landing as its take-off too: take-off plus the
  debrief, the same end, the same message, the same dotted mark on the day before as blank. With no take-off either
  there is still nothing to borrow and no end. **CHANGED 16 Nov 26 by D2046 and D2053, built (`[WARN-WORDS-STANDALONE]`
  piece B):** a blank or "TBD" landing is no longer read as the take-off — it is the ASSUMED landing, the take-off plus
  the Logic page's flight length (`VCONF.fltLen`, "A flight", standard 60 min; `events.ts` ldM), so the day ends there
  plus the debrief, and the sortie counts in Insights' hours and the long-day note to that landing (D1936 narrowed).
  The `rawEnd` borrow in `validate.ts` is left in place but now meets only a sortie with no take-off, whose end stays
  not-a-number. Pins: `engine/rulesfirst-3-crew-rest.test.ts` (W35, changed on purpose), `engine/assumedlanding.test.ts`.

- **A standby shift with its START typed and its END blank bears no crew rest until its END is typed** (owner D2055,
  15 Nov 26; built 16 Nov 26, `[WARN-WORDS-STANDALONE]` piece C). A shift's END is never assumed — D2046 is a sortie's
  landing. Before, a blank END read as the START (`events.ts` `f.ld||f.to`), so a Monday SC from 20:00 "ended" 20:00 and
  cleared Tuesday 08:00 from a time nobody typed. Now its event carries `noEnd` and the rest collection (`validate.ts`)
  skips it: no breach, no dotted mark, no tight-turning note from it. The same for a shift that flies (the agent's
  reading). Its own warning stays — `SA_FLY_NO_TIME`, "…flies but has no END. Type it so its crew rest and OIL can be
  worked out." Only crew rest changes: the shift's other readers (its clash window, the crew list) still read START to
  START, as before. Pin: `engine/assumedlanding.test.ts` (D2055).
- **A standby template's duty desk with its START typed and its END blank bears no crew rest until its END is typed**
  (owner D2073 for an SC template's desk, D2080 for an AVALON or BB one once its wave flies — standing by, it is exempt with
  its wave and bears none already; 16 Nov 26). `events.ts` marks its event `noEnd` (the desk's block carries `sa`); a plain
  desk keeps START + the Logic page's assumed hour for crew rest (the agent's reading), and every other check keeps that
  hour for the standby desk too. One commitment found twice (the same man, hours and role name on two desks) keeps the
  plainer reading: an SC desk met first never swallows a plain desk's end (Astra's read, 16 Nov 26). The Logic page says so
  in one sentence (D2079). Pins: `engine/assumedlanding.test.ts` (D2073, D2080), `ui/logic.test.tsx` (D2079).

- **An absence that covers the whole day does not need the seat's times (owner, D605, 6 Oct 26 — "4 yes as
  recommended"; `[BLANK-TIMES-ABSENCE]`, built the same day).** Every absence check asked whether the absence OVERLAPS
  the seat's hours, so a man on all-day leave or a downchit seated on a line or row with no times raised nothing in the
  list until a time was typed — the crew list's struck name was the only warning. His ruling: he is flagged the moment
  he is seated anywhere that day; a PART-day absence against a seat with no times stays silent (nothing to compare).
  **One list, `day.whole` (`events.ts buildDay`, the predicate `wholeDay`):** THIS day's inputs (never a neighbour's
  `nx` / `pv` copy — shifted a day, it cannot pass) whose window is the whole day — the All day tick, a record with no
  usable hours (`inpWin` fails closed to `[0,1439]`), or hours typed 00:00–23:59 or to 24:00. It is built through the
  same gate as `day.input` (`inpShow` — dormancy, the frozen filing on a published face) but asked UNDEFERRED: a
  timed request put on the Ground Programme normally speaks as its landed row so a clash is said once, and a row
  cannot clash with a seat that has no hours — so a whole-day request typed 00:00–23:59 would have gone silent
  against such a seat the moment it was accepted, where the All day tick (never deferred) kept its voice (Astra's
  scenario read, F2). **Where it is read, one place per kind of seat** (`validate.ts`; each loop keeps its own types,
  exemptions and words — a seat with no usable window is judged against `day.whole` instead of overlapping
  `day.input`):
  (1) a flying line ("+ Line" / "+ Wave" mint one with no take-off; garbage in the take-off box is the same) — the
  sortie loop "C via input clash", on `e.step` / `e.dekit`; (2) an SC MAIN whose shift times were cleared — the duty /
  sim / ground loop (a shift is the one event that reaches it with no hours), the Meeting's amber `SHIFT_SOFT` printed
  WITHOUT a clock; (3) an SC SPARE on such a shift — the "who may not stand an SC SPARE" look, on `f.s` / `f.e`;
  (4) every seat that never became an event or a `sacrew` entry because it has no start — a duty desk, a sim seat or
  body, a ground or Common Programme row, an AVALON / BB seat or desk with no shift times (BB is minted so) — collected
  by `buildDay` as **`day.blank`** (port-only, excised by the parity gate like `sacrew`; never in `day.events`, so the
  clash loop, the crew list's busy scan, Insights' hours and OIL still read a time-less row as occupying no time), each
  entry carrying `abs`, that man's whole-day inputs, and judged in one loop with the timed loops' own two branches
  (`av` — the AVALON / BB look: only what cannot spare, ATT B allowed at its desk; otherwise the ordinary look: ATT B
  may work). **Unchanged, on purpose:** an ⓘ info-only row and a cancelled row or line are still never checked; a
  placeholder puck is nobody; a standby line with no hours still asks nothing about currency or two places; a row with a
  start and no end already had a window (the open-ended default). **Its own request is not a clash:** an all-day
  request put on the Ground Programme makes a time-less row and keeps its own voice (`inputs.ts inputFlags`), so `abs`
  leaves out the input the row was landed from (`row.src` against the input's id) — its man is not "Training but
  tasked" on the row that IS his Training; a second man on that row with his own leave is flagged. **The sentence:**
  the timed loop's own words; a seat with no name yet reads "this line" (a flying line) or names its kind — "this duty
  row", "this sim row", "this ground row" — in the absence sentences, the standby desk's included (with times too — the
  same seat must not change its sentence when a time is typed). The kind matters: the list folds identical sentences
  into one line, and a plain "this row" made one line of a man's three new rows (walkers A and B). An unnamed sim or
  duty row counts as unnamed although its label is built 'Sim '+name and role+' duty' (Astra's F4) — for those two
  kinds only: a Ground or Common Programme item really titled "Sim" or "duty" keeps its title (Sol 6.1's F2).
  **An Upchit is never an absence** — nor is SANS Availability: `inpShow` turns both away at its head. The Upchit used
  to slip back in through the accepted-row fall-through ("no landed row, so it keeps its voice") and read "Upchit
  clashes with …" / "Upchit but tasked — …" on the day a man was cleared fit, on a seat WITH times too — OLD, found by
  Astra's scenario read (F1) and closed here before D605 could carry it to every seat without. **The agent's readings, told to
  him:** it reaches every input type the timed check flags (a whole-day course, overseas duty, an all-day meeting), not
  only leave and medical — none of those answers depended on the missing time; and the crew list is NOT changed — before
  a drop it still reads a seat with no hours as unknown and strikes a man for any ABSENCE that day — a leave, a
  downchit, an overseas duty (`avail.ts slotBar`, "unknown is not never-clashes") — so a part-day absence, and a local
  leave on a standby seat with blank shift times (`OUTSTANDING.md` `[BLANK-STANDBY-STRIKE]`), are struck before and
  silent after; no man the list flags for an absence was offered clean. A whole-day ACTIVITY (a course, a meeting) is
  the other way round: the crew list only ever advised against one where the seat has hours ("already on Training"), so
  on a seat with none it says nothing before and the list flags after — the drop's own toast says it at once
  (`[BLANK-SEAT-ACTIVITY-HINT]`, filed; both pinned in `blankabsence.test.ts`). A published day still freezes these warnings (D177–D179): an issued version keeps the list it went out with
  (`snap.w`), and seating a man or filing an absence afterwards is a pending change like any other. Said on the Logic
  page (the leave group, "A seat with no times yet"). Pins: `engine/blankabsence.test.ts` (every input type on every
  kind of seat, with and without times), `e2e/blankabsence.spec.ts`; the three older pins that had written the silence
  down as known (`audit-c-times.test.ts`, `avalon-rules.test.ts`, `overnight.test.ts`) now say the rule. The crew-rest
  half of the same family is the bullet above.

- **The crew list's crew-rest question answers for an SC MAIN seat (`[SC-PICKER-INTIME-REST]`, Sol 6.1's read of the
  crew-rest fix; built 6 Oct 26).** `restIfPlaced` clones the candidate leg from a sibling of the same formation, and
  looked for that sibling among events of kind `fly` only — an SC seat's event is kind `shift`, so the question answered
  nothing for any SC seat, and the crew list's own SC check compares a man's clearance with the shift's START only. A man
  clear at 12:30 was offered a seat on a shift with a typed 05:00 in-time (the B box) without a word, and the breach
  appeared when he was placed. Now a `shift` sibling counts as a sortie sibling does (the in-time and the shift's hours
  are the formation's), backward and forward, so the line the crew list prints and the warning placing him raises are
  one sentence. **The negative control:** an SC line holds its MAIN and SPARE rows in ONE formation, so a spare seat
  would have borrowed the MAIN's report — `restIfPlaced` answers null for any seat the conflict engine leaves alone
  (`saExempt`: an SC SPARE, anything on AVALON / BB, unless the row flies), as `slotBar` already did before asking.
  **The first man on an empty standby line is asked too** (`[SC-PICKER-TYPED-B]`, 26 Dec 26; D2064): with no sibling, the
  list knew the shift's START alone and said nothing of an early B or R. `standbyLeg` hands `buildDay` his row by itself,
  on SC, AVALON and BB, so the report time is the warning's own. Yesterday's end only: tomorrow's report is still not
  asked for him (`[REST-FIRST-CREW-HINT]`). Pins: `engine/scpickerrest.test.ts`.

### Every warning reads on its own ([WARN-WORDS-STANDALONE], owner D2045, D2048, D2058, D2067–D2071, 15–16 Nov 26)

- **The rule:** each line says who, which items, their times and why it is a problem, so it is understood without
  looking at the schedule; a time the app supplies because none was typed is called "assumed". The approved words are
  the proposal's (`docs/superpowers/specs/2026-11-15-warn-words-standalone.md`), its §3a–§3g overruling its earlier
  sections. The list still prints `<names> — <sentence>`; the sentence no longer repeats a name.
- **The families, as built** (each pinned whole in `engine/warnwords.test.ts`, the seed week's 33 lines too):
  `Conflict: A & B` for every clash (D2070) — a flight shown by the end that causes the clash, `VL BFM (step 11:40, T/O
  12:40)` when the other item falls in the step, `(landing 13:00, dekit to 13:30)` in the dekit, `(T/O 12:00, landing
  13:00)` across the flight itself (D2058; the step and dekit from the Logic settings); a ground or programme row, sim,
  duty desk or request by its own range `OFT 1 10:00–11:30`, an all-day request `Training (all day)`, a request's own
  reason after it (`. Reason: …`); an SC spare seat `SC AM SPARE 07:00–13:00` (§3e). `On leave + planned: …`,
  `Overseas + planned: …`, `Downchit + planned: …` (D2009's names, the item with its times). `Misses VL BFM brief
  17:25–19:45: <item>` and `Misses … debrief …` (each hit's own times — the sim's brief and debrief the same way).
  `Tight turn: A → B, 60 min (needs 120). A landing 12:00, B T/O 13:00` ("Tight turning" keeps its name as the check,
  D2068). `Crew rest: …` (above, D2069). `Long day: 13h30 (limit 12h), …` (the limit from the Logic setting). `Days in a
  row: …`. `Crew solo: …`, `Crew not authorised: …`, `CO approval needed: …` (who and which line). `Times look wrong:
  …` for a line whose T/O and landing (a standby shift: START and END, as its boxes are headed) are the same. The
  double-turn line is left exactly as it was (D2050).
- **The checks' short names** (`WCODE`, the grey label over each line) follow the new labels; "Conflict" kept (§3b).
- **The words' own helpers** sit in `validate.ts` beside `add` (`rng`, `whatAt`, `flightAt`, `inpAt`, `flightTag`,
  `noBriefSays`, `debriefSays`, `simBriefSays`, `simDebriefSays`, `fltNoLenMsg`, `runSays`); every rule's numbers, and what
  raises a warning, are unchanged by this piece.
- **Hides:** a clash between two schedule items keys on its two items (D2001, above in §the hides axis), so a hide made
  before the change still holds. Every other warning's hide keys on its words, an input against flying included
  (D2018): such a hide stored before the change meets new words and its warning shows again once, to be hidden again —
  demo data only (D56). A published day's frozen warning list reads "changed" once for the same reason (D56).
- **A time range never breaks across lines:** `state/view.ts escMsg` wraps every `HH:MM–HH:MM` in a no-wrap span; every
  place that prints a warning's sentence goes through it (pin: `warnwords.test.ts`; on a phone `e2e/warnhide.spec.ts`'s last block,
  which also measures that every "Conflict:" line fits two rows at 390 wide).
- **The Logic page's note** under the changed-settings strip is one sentence after the count, "Published days keep
  their old settings until published again." (D2067, D2071; `LogicPage.tsx`); the sentence on a day reading pending is
  gone from it — the day shows pending itself, and its pending list says what moved for each man (D2054,
  `ui-contracts.md` §The pending list).
- **The parity test** (`parity.test.ts`) compares the port's warnings with the reference's with the sentence taken out
  on both sides (`noMsg`) — the codes, people, keys and order still match; the words' positive half is
  `warnwords.test.ts`'s seed-week block. The original's 728 read only `reference/`, untouched.

### How crew-rest, long-day and turn warnings are worded and marked

- **A sortie-caused breach spells out the debrief assumption** (owner, 15 Aug
  26 — "state why it would flag… the assumption that the crew will debrief 2
  hours after landing… because actually they can leave quickly after
  landing"). A sortie ends for rest at land + `VCONF.debrief`, so when a
  sortie set the binding rest-end the message reads `landed HH:MM,
  +Nh debrief assumed → ended HH:MM → crew rest clear at HH:MM` — the real
  landing, the pad named as an assumption, then the derived end and the 12h
  clearance, so a scheduler who knows this crew walks off fast can discount it.
  Where that sortie has **no landing typed** (blank or "TBD" — its end borrows
  the take-off, D1990) the message reads `took off HH:MM with no landing typed,
  +Nh debrief assumed → …`, never "landed" at the take-off time (D2010, 14 Nov
  26; pin: `rulescheck-batch2.test.ts`). The same reading reaches the two other
  sentences that would call that take-off a landing (the blind code reads, 15 Nov
  26): the debrief advisory, which the ALL AVAIL window's reason shares, reads
  `(take-off + 2h, no landing typed)` and the tight turn `N min take-off→next T/O,
  no landing typed`; one source, the event's `noLd` (events.ts), written only when
  true (pin: `rulescheck-batch2.test.ts` part 2b). A **shift** ends at its written time with no debrief tail, so it keeps the
  plain `ended HH:MM`. The tail is a port-authored string parity compares, so
  `refwin.ts:rebrief()` tracks the same landing and prints the identical
  branch on the reference; pinned in `crewrest-ui.test.ts`.
  **CHANGED 16 Nov 26 by D2046, D2047, built (`[WARN-WORDS-STANDALONE]` piece B) — the paragraph above is the history:**
  a blank or "TBD" landing is assumed at the take-off plus the Logic flight length (`VCONF.fltLen`, "A flight", starting
  at 60 minutes), not at the take-off itself, and every check that reads the landing uses it — the clashes and the
  busy window from step to dekit, the tight turn, the debrief, crew rest, the long day, OIL and Insights' hours, and the
  crew list's and ALL AVAIL's busy windows (`avail.ts` personBusy, slotRules). Its words, in the approved short form
  (the shape of D2046's "assumed it landed 13:00 (take-off + 1h)"): crew rest `Monday T/O 12:00, landing assumed 13:00 (T/O
  + 1h) + 2h debrief (assumed) → ended 15:00 → clear 03:00` (the landing re-worked with the JUDGED day's flight length,
  D2005, as its debrief is); tight turn `VL BFM landing assumed 13:00 (T/O + 1h), RU BFM T/O
  13:00`; debrief `Misses VL BFM debrief 13:00–15:00 (landing assumed): …`; a conflict `VL BFM (landing assumed 13:00,
  dekit to 13:30) & …`; the long day `(VL BFM landing assumed 19:00 + 2h debrief assumed)`. Still from the
  event's `noLd`. A shift's blank END is not assumed — D2055, below. Pins: `engine/assumedlanding.test.ts`,
  `rulescheck-batch2.test.ts` part 2 and 2b (changed on purpose).
  **The tight-turning advisory (`CREW_TIGHT`) reuses that same tail**, so it
  states the debrief assumption for free alongside the "3h report / inside 12h"
  it already named.
- **The long-work-day note names the debrief pad on its END the same way**
  (owner, 15 Aug 26 — "every timing warning"). When a sortie closes the day
  its end is `land + VCONF.debrief`, so the note reads `Long day: NhMM (limit Nh), HH:MM → HH:MM (last landing HH:MM +
  Nh debrief assumed)` since [WARN-WORDS-STANDALONE] (once `has a long work day: Nh, …`) — the flagged
  hours, then the real landing and the pad flagged as an assumption. A
  non-flying finish (a duty, a ground event) is a fixed clock time with
  nothing to assume, so the end stays bare. The START is left plain: for a
  **Superseded by In-time / Rally above (D497–D507):** the older formula below
  is retained as history; actual report now includes resolved Rally and a signed
  previous-day origin, while absence of both retained step until D1786 (8 Nov 26) — now take-off less the default
  rally, as OIL (§Where a day with nothing entered starts). Historically, for a
  sortie it is the published report/step time (`report = in-time ?? step`,
  never the dead `T/O − 3h` fallback), not an overridable assumption. This is
  a port/reference divergence parity compares, mirrored in
  `refwin.ts:rebrief()`; pinned in `longday-msg.test.ts`.
- **A turn chips but never rings (owner, 7 Aug 26).** All three turn rules —
  `TURN` and `DT_SUM` on the day, `CREW_TIGHT` overnight — mark the puck with
  a chip alone. `CREW_TIGHT` used to ring amber as well, so the same `TT`
  glyph meant a ringed problem on one puck and an unringed note on another. A
  turn is a note, not something to go and fix. The warning is untouched: still
  filed, still counted in the banner, still clickable. This is a deliberate
  divergence from `reference/`, patched into the in-memory copy by
  `refwin.ts:rering()` so parity stays byte-exact; it fires nowhere on the seed
  week, so `engine/turnring.test.ts` builds the case rather than finding it.
- **A late show changes the RING, not the rule** (owner, 6 Aug 26). `late
  show` / `show at brief` / `show @ brief` in an AIRCRAFT's remarks
  (`events.ts:lateShowOf`, parsed like `briefLeadOf` and `aarNeed`) never
  moves the anchor and never removes the warning: it stays a hard red CR,
  counted with the rest. While the man still clears rest by **step**
  (`VCONF.step`, 60 min before T/O, editable — the SAME knob that pads the
  busy window, one setting since 21 Aug 26; the separate `showLead` key it
  replaced is removed, and the message calls the moment "step" because that
  is the owner's word for it) his puck rings
  **dashed** — sanctioned, and he makes the jet. Past that line it rings
  **solid**: he cannot walk, kit up and start engines, so he is unable to
  make the flight. Published per person as `WARN.dash[di][id]` (`dashOf`),
  because a chip carries no stroke of its own.
- **Every CR warning carries the leave-by time** and the day it is measured
  from — as DATA (`leaveBy`, `prevDi` on the warning), never message text
  since 22 Aug 26: the cross-day trace row's bold lead and the puck's hover
  title are where it prints (owner — the message restating it read twice).

### The cross-day trace and reads across the week edge

- **The breach is also filed against the day that CAUSED it** (owner, 6 Aug
  26). A crew-rest warning is raised where the man is told to report, but the
  only day a scheduler can still change is the one before, so `validate()`
  publishes each breach a second time under its **previous** day:
  `WARN.trace[prevDi][id] = {di, dow, leaveBy, dashed, msg, fromKey}` — the day
  of the breach, the leave-by, and the message, so no surface re-derives a word
  of it. **`fromKey` names the leg on the CAUSING day that ran late** (owner,
  from the deployed site, 7 Aug 26): the slot-key of the rest-bearing event
  that set `prevFlyEnd`, i.e. the very sortie or shift the rule measured from.
  Rest is worked out from a minute count, so the event itself used to be thrown
  away — but the cross-day row is the one affordance a scheduler can act on,
  and it has to be able to point at the sortie to MOVE. It rides on the trace
  and deliberately **not** on the warning: `parity.test.ts` compares every field
  of `WARN.byDay` against the reference, while `WARN.trace` is port-only, so
  this stays clear of the reference entirely and needs no `refwin.ts` patch.
  Accessors: `traceOf(di,id)`; `traceLeads(di,id)`, which is `traceOf`
  narrowed to the case where the man carries no LOUDER chip of his own that
  day (the one test both the printed flag and the click routing use, so they
  cannot disagree); `traceIx(t,id)`, the breach's index in the next day's own
  warning list; and `tracesOn(di)` for the whole day. It is model state, not
  focus state — nothing has to be clicked for it to exist. What the UI draws
  from it (a dotted ring, a CR label, a cross-day row) is in
  `ui-contracts.md`.
- **The forward trace across the week edge** (owner, 23 Aug 26 — "If I plan
  someone who bust crew rest the day prior it should also flag out just
  like what u see for outlaw"). The within-week trace above stops at the
  loaded week's own edges — a late Sunday busting NEXT week's Monday had no
  trace to draw, because Monday belongs to a week that is not loaded. Fixed
  by running the SAME extracted computation (`validate.ts:crewRestDay`) a
  second time after the day loop, with `weekctx.ts:nextMondaySeed(CURWEEK)`
  standing in as a PHANTOM "today" and the loaded week's own Sunday
  (`ev[6]`) as its yesterday: `crewRestDay(ev[6], nextMondaySeed(CURWEEK),
  null, true, null)`. The `phantom` flag guards every write addressed to the
  phantom day itself (no `add`, no chip, no ring, no `REST[]` entry — there
  is no real day index to address), leaving exactly one side effect:
  `markTrace(prevDi, id, …)` onto Sunday, the day that caused it. The trace
  it writes carries `di:null` (no in-week day to jump to — `html.ts`'s
  `dayTraceHTML` renders it as an informational row with no click target,
  titled "Next week's Monday — load it to see the breach itself"), and it is
  a POINTER only: the breach warning itself still lands on Monday, as a real
  clickable `CREW_REST` line, only when next week is loaded and validated —
  this pass writes no second warning. Because `nextMondaySeed` reads through
  `weekctx.ts:bundle()`, an edited-and-left next week (the per-week session
  stash, below) is exactly what Sunday is judged against, matching what the
  real Monday will validate against once its week loads. **`CREW_TIGHT`
  never traces**, forward or within-week — only a full hard `CREW_REST`
  breach calls `markTrace` at all, so the phantom pass inherits that
  automatically rather than needing its own guard. An unauthored, unedited
  next week seeds empty arrays and the phantom pass writes nothing; the
  default demo weeks draw no forward trace (verified). Pinned by test;
  on-screen contract: `ui-contracts.md` §Three crew-rest rings.
- **What a non-loaded week can be made to answer now reads the session
  stash FIRST, the pure seed second** (23 Aug 26 — the per-week stash,
  `engine/weekstash.ts`, fixing a reported bug: a duty planned on an
  unauthored week's Sunday vanished after scrolling away and back, and the
  crew-rest flag it should have raised on the following Monday never fired,
  because every cross-week seed read only ever saw the pure, un-edited
  seed). `weekctx.ts:bundle(v)` — the one helper every cross-week read above
  goes through — checks `weekstash.stashHas(v)` before its own cached
  `weekBundle(v)` seed on EVERY call: a week the scheduler has actually
  edited and left feeds `seedRunIn`, `prevSundaySeed` and `nextMondaySeed`
  its live, remembered session state instead of the untouched seed. This
  widens what a seed read can see, not the WINDOW sizes it looks through —
  `maxRun` days back, one day back for crew rest, one day forward for the
  trace are unchanged; only the DATA those windows are read against got
  richer. `SCHED` (publish/amendment state) rides the stash for the week's
  own restore (Flow E) but is deliberately not read here — the rules judge
  the programme, not its publication state. A stash entry that fails to
  parse (a truncated write, foreign data) degrades to "as if never edited"
  and falls through to the pure seed, never throws — this runs inside
  `validate()`, on every keystroke. An unauthored, unstashed adjacent week
  still seeds nothing, byte-identical to before the stash existed.

### Turns and brief advisories

- Tight turn needs `max(VCONF.tightTurn, dekit + step)`.
- Double turn: two+ sorties in a day → ONE DT_SUM line naming everyone;
  **adv, not hard** (owner, 4 Aug 26 — double turning is routine and planned),
  matching the amber pucks. No span test — but **legs whose airborne windows
  (to..ld) overlap are a double BOOKING, not a double turn** (owner, 21 Aug
  26): the hard DOUBLE_BOOK clash speaks for that man, and he is in the DT
  chip/DT_SUM count only if some pair of his legs is sequential. One
  predicate (`validate.ts:dturns`) feeds both the chip and the line;
  `refwin.ts:redt()` carries it into the parity reference.
- **NO_BRIEF and SIM_BRIEF are adv, not hard** (owner, 4 Aug 26): the clash
  itself already carries the red; the eaten brief window is advice on top of
  it. DEBRIEF/SIM_DEBRIEF were already adv. The parity tests stay byte-exact
  via `refwin.ts:retier()`, which re-tiers the three call sites in the
  in-memory copy of the reference before boot.
- **An OFT remark can name its own brief lead** (owner, 5 Aug 26): an EP
  profile briefs `VCONF.epBrief` (15) before the box **unless its remarks say
  otherwise** — "BRIEF 30 PRIOR", "brief 30", "brief 30 mins", "30 prior",
  "30 mins prior" all read as 30, for that line only.
  `events.ts:briefLeadOf` does the parse (`\b` keeps DEBRIEF out; a value
  outside the Logic tab's 0–240 bound is a typo and falls back to the
  default). The AMT is untouched — its own BRIEF row is already the hard
  line. The seed EP-4s carry "BRIEF 30 PRIOR" on both builds, so
  `refwin.ts:relead()` patches the identical parse into the in-memory
  reference for parity.

### Inputs against tasking: the validator gate, per-type and ground-row grading

- There are no OFFERS any more (owner decision, Aug 26). `Office`,
  `Available fly` and `Available duty` were removed as types and `isOffer` is
  gone with them. `Attach` (named `Fly` until the owner renamed it, 14 Aug 26) gets no exemption: filed under Unavailable it raises
  `INPUT_FLY` and eats brief/debrief windows exactly as a `Meeting` does,
  using only its stated times — no brief/debrief padding is added to any
  input (padding is sortie-side: step→dekit).
- **The validator gate** (owner, Aug 26): `collectEvents` filters `day.input`
  through `inputFlags` = `isUnavail(type) || acc==='u'`, the single point all
  input passes inherit from. An un-actioned personal input is a request, not
  a commitment — invisible to `validate()`. Accepted to `'g'` it is
  represented by the ground row `acceptInput` created (in `day.events`), so a
  clash surfaces exactly once, as `DOUBLE_BOOK`/`SHIFT_SOFT`/brief-window
  codes on the ROW — keeping the input in `day.input` too would print every
  clash twice. (Since 26 Aug 26 the raw voice and the row voice grade alike
  against an SC shift — red-list hard, Meeting amber, see the per-type rule
  below — and the deferral is what keeps it to one voice per day.) Accepted
  to `'u'` the input itself clashes, as an `OD` does. Known edge, by
  design: an all-day input accepted to `'g'` makes a time-less ground row →
  no event → no flag, same as any time-less scheduler-typed row. Found on an
  all-day `Fly` (owner report, 4 Aug 26) and GENERALISED on 10 Aug 26:
  `inputFlags` now defers to the promoted row only where that row carries
  real times, so every all-day promotion keeps its voice on the input and the
  clash prints exactly once either way. **And the deferral is per-DAY, not
  per-input** (audit, 12 Aug 26): the promoted row lives on ONE day of a
  multi-day span, so `events.ts`'s `inpShow` defers only on that day
  (`acceptedDay`) — every other covered day keeps the input's own voice,
  where before the accept switched off real `INPUT_FLY`/`NO_BRIEF` warnings
  on days that had no row to carry the clash. A deferred input whose row
  cannot be found at all stays visible rather than silently absent. `acceptInput` still refuses
  Unavailable-typed inputs outright — leave does not belong on the Ground
  Programme, and promoting one would make its row clash with its own source
  input.
- **Every input the validator can see clashes with every kind of tasking**
  (owner, 4 Aug 26). The "but tasked" loop used to cover leave and downchits
  only, so an overseas duty or an actioned-to-`'u'` personal input warned
  against a sortie but let a sim seat, a duty post or a ground row through
  silently. Now all of `day.input` clashes with all of `day.events`, and
  against `kind==='shift'` (an SC MAIN) the grading is **per TYPE** (owner,
  26 Aug 26 — the shift may launch the man):
  - **Red-list commitments — Training, CSE, Attach, Personal, Appointment,
    Duty, Event (owner D714, 9 Oct 26: "a clash like that, not the meeting softer amber"), Other — hard-flag the
    shift** (`INPUT_FLY` "Conflict: SC AM 07:00–13:00 & Training 10:00–11:00" since [WARN-WORDS-STANDALONE];
    once "Training but tasked — SC AM"). The list is the `shiftHard` flag on `INPUT_META`, read through
    `shiftHardInput()` — one body for the validator, the ground-row upgrade
    and the crew picker. All-day and timed alike.
  - **Meeting is the amber `SHIFT_SOFT` advisory** — you can still give a
    meeting to the man on standby — worded exactly like the accepted row's
    advisory so the raw and landed voices of one input read the same.
  - **An UNRECOGNISED type fails closed and hard-flags the shift** (owner,
    26 Aug 26 — closing the "softer only on shifts" seam). A type `inpMeta`
    does not know — a typo, or a record from an older store whose type was
    since renamed — already read hard against a sortie; it now reads hard
    against a shift too (`INPUT_FLY` "Trainng but tasked — SC AM"). The
    amber branch takes a KNOWN soft type only (the `inpMeta` gate in
    `validate.ts`), which today means exactly Meeting. Mirrored in
    `refwin.ts` `reinput` as the explicit MEETING literal; cross-engine pin
    in `parity.test.ts`, port pins in `scshift-inputs.test.ts`.
  - **ATT B hard-flags the shift** (`DNIF_FLY` "Downchit but tasked") — he
    cannot fly, and SC MAIN counts as flying. Everywhere else the `canWork`
    carve-out stands: a duty post, a sim seat, a ground row, a programme item
    and the AVALON desk stay proper for him. This closed a picker/validator
    drift — the crew picker had refused him SC seats all along. Scoped to SC
    MAIN deliberately; the owner will look at other ATT B areas later — ask him before widening it
    (his words, as `HANDOFF.md` §Open carried them until 24 Sep 26: "for now we will focus on SC MAIN
    first").
  - Leave, medical (ATT C, HL, OML) and overseas duty still hard-flag a
    shift — those close the man's day outright.
  - **The shift has ONE voice**: shift lines are excluded from the sortie
    "clashes with" loop (`e.shift` guard), so a leave no longer reads twice
    in two wordings, and the graded events loop above is the whole answer.
    The `SC_INTIME` in-time cut excludes shift-overlapping inputs for the
    same reason.
- **A ground row is graded by what it IS, not only by its kind** (owner,
  26 Aug 26). `events.ts:shiftEvHard` = `SHIFT_HARD[kind]` OR, for a ground
  row, the red-list overlay: a row lifted from an input is judged by its
  SOURCE type (`row.src`, corroborated by `prog===label` so a stale key
  fails soft — the only way an accepted 'Other', whose label is the remarks,
  still reads red). That fall-back-to-the-words for an unknown or stale
  `row.src` is DELIBERATE and survives the 26 Aug 26 fail-closed change to
  raw inputs: a LANDED row has its own words to be judged by, so the
  keyword matcher is its truth, where a raw input with an unknown type has
  nothing else to go on and fails closed. A hand-typed row is likewise
  judged by its own words
  (`shiftHardLabel`, a regex DERIVED from the same `shiftHard` flags —
  TRAINING, CSE, FLY WITH, PERSONAL, APPOINTMENT, DUTY, EVENT (since D713 / D714, 9 Oct 26 — the word follows the
  kind's flag by construction; told to him as a reading), OTHER, word-bounded,
  case-blind). The owner chose those keywords knowing they are common words:
  a hand-typed "DUTY OFFICER HANDOVER" goes red on purpose. A row matching
  neither — MEETING, ACADEMICS, anything else — stays the amber
  `SHIFT_SOFT`. Programme (`a:`) items stay advisory always. The crew
  picker's `live` (avail.ts) reads the same `shiftEvHard`, so a Training
  ground row inside the window bars-and-names on an armed SC MAIN slot while
  a Meeting row does not; a raw red-list INPUT deliberately stays
  warn-not-bar there, matching the flying-seat modality. Reference parity:
  `refwin.ts` `reinput`/`reshift` mirror all of this keyword-only — the
  reference has no `row.src`, so an accepted 'Other' vs SC MAIN is a
  documented parity boundary no fixture may build. Pins:
  `scshift-inputs.test.ts`.

### Input types, their predicates, and when an input counts

- **An actioned `Attach` ("Fly with" until his D1373, 25 Oct 26 — it lands under Unavailable by itself since D1374, `inputs.ts landsUnavail`, and the Leave War counts it out) is AWAY** (owner, Aug 26: it means flying with
  another squadron). `isAway(inp)` = `isOffType(type) || (isFly(type) &&
  acc)` — it feeds `dayOff` (the Available-crew strip and the palette fade),
  `slotBar` (reason: "flying with another squadron") and the palette's
  `offReason`. Whole-day, either destination. An actioned `Attach` is local, so
  since 10 Aug 26 it does NOT bar a standalone spare — `canSpare` decides
  that now, not leave-ness. The new leave kinds, when built ([LW-LEAVE-KINDS]):
  MAT, NPM and ADL `local:false` (out of reach, as OL), MRL and SPL `local:true`
  (may stand an SC SPARE, AVALON or BB, as LL and PL) — his D3208, 4 Dec 26;
  Other leave (OTL) `local:true` [D3210, D3227, D3229]. The "?" card is a
  chart with one sentence on top: "Anyone on a type below gets a red warning on the schedule if planned to fly, on a sim, on a ground or duty row, or on SC MAIN, unless the line under the type says otherwise." The app places and warns, never refusing a leave. One Stand by column (SC SPARE, AVALON, BB) uses ticks and crosses, with a short line only where a row differs (ATT B, Meeting, Upchit, SANS Availability). Leave keeps
  its two blocks without their sentences, those that may stand by first, then
  OL, MAT, NPM and ADL. OL's "out of reach" goes [D3209, D3418]. The Logic
  page no longer reads the card's sentence. It has its own "Standing by" row
  [D3418, D3419].
- **`INPUT_META` is the single source for every input type** (owner,
  10 Aug 26). It holds the twenty-three types the squadron actually books (`CL`,
  compassionate leave, joined 3 Sep 26 — an LL twin for every rule here; its
  own balance lives on the Leave War side), and
  `INPUT_TYPES` is derived from its keys — the list, the rules, the Inputs
  page's type legend (and, until 15 Oct 26, the Logic page's matrix — gone with its rewrite, D928) all read the same object, so
  none of them can describe a rule the engine does not apply. Fields: `name`,
  `grp` (`leave|med|duty|act`), `work`, `local`, `ground`, `half`.
  Every predicate is a lookup: `isLeave`/`isLocalLeave` off `grp`/`local`,
  `isDownchit` = `grp==='med'`, `isUnavail` = `grp!=='act'`, `isPersonal` =
  `grp==='act'`. Lookups are trimmed and case-insensitive, because the regexes
  they replaced were `/i`.
  `Downchit` and `Detachment` were REMOVED: OML / ATT B / ATT C carry the
  medical meaning, OD the overseas one, and the seed was retyped to match
  (a `refwin` patch, `redn`, teaches the reference the medical words).
- **`canWork` — the one place "cannot fly" and "cannot work" come apart.**
  Only `ATT B`: grounded but at his desk, so a duty post, a sim seat, a ground
  row or a programme item is proper work for him and raises nothing. The
  FLYING loop is untouched, so a jet still hard-flags. `validate.ts`'s
  non-flying tasking loop skips him; `slotBar` bars only a flying key (the one
  with no prefix).
- **`canSpare` is DERIVED, not stored**: `local && grp!=='med'`. That is the
  owner's rule in his words — local yes, overseas no — with medical the single
  carve-out, because HL/OML/ATT B/ATT C keep the man on the island but not fit
  to walk. Written against "a standalone spare" so the **AVALON rule the owner
  reserved** (10 Aug 26 — do NOT infer it) drops in without re-cutting.
- `isAway` = `isUnavail` + an actioned `Attach` + **any commitment filed under Unavailable** (`acc:'u'` — the M3
  code read's Q2, 25 Oct 26: his D1372 sends a course there by itself "so the schedule and the Leave War agree", and
  D1357 has the war count every commitment there out — since his D2954, not built, only an Other, a course, an Attach
  or an overseas duty can stand there; on the Ground Programme a course's row faded him as tasked, under
  Unavailable he had no row and the crew list drew him free). A cancelled or information-only commitment, an `Attach`
  included, is not away (`inputSilent` — the warning list ignores it already); one on the Ground Programme or taken back
  out ('r') stays busy, not away. The ALL AVAIL crowd is unmoved (it keeps out every commitment, wherever filed). Pins:
  `unavaway.test.ts`. Widened from `isOffType` on
  10 Aug 26: `Detachment` sat in `isUnavail` but never in `isAway`, so a
  detached man was neither hidden from the palette nor barred — he only raised
  a warning once you had already planted him. OD may not be planned for
  anything, an SC spare included, so it has to be here.
- The input types still split two ways, but the split is **presentational
  only** since 10 Aug 26 — it decides which block a row is drawn in and
  nothing else. `isUnavail` = leave + medical + OD; `isPersonal` = the
  activity types (Training, CSE, Meeting, Attach, Personal, Appointment,
  **Duty** — a LOCAL duty added 18 Aug 26, identical to Appointment in every
  derived rule — **Event** — added 9 Oct 26 (owner D713, D714: "its work, it can be an official event too … it should
  clash"), Duty's flags to the letter, pinned by `eventkind.test.ts`; the job: `[INPUT-EVENT-KIND]`, archived — and Other),
  which are also exactly the types a scheduler may lift onto the Ground
  Programme (`ground` in the table). Together they partition `INPUT_TYPES` —
  a test pins that nothing falls between them, and a second pins that
  `isPersonal` and `ground` name the same set.
- **Every input counts from the moment it is typed** (owner, 10 Aug 26 —
  "all will automatically go in"). `inputFlags` used to be
  `isUnavail(type) || acc==='u' || …`, so a personal input was a request the
  validator ignored until a scheduler actioned it. One carve-out survives, and
  it is about double-printing rather than admission: an input promoted to a
  ground row that can carry the clash defers to that row. An all-day promotion
  makes a time-less row, which never becomes an event and so can carry
  nothing — that one stays visible on the input itself.
- **…except one a scheduler has REMOVED, which is DORMANT** (owner, 26 Aug 26
  — tested the SC-grading preview, removed an accepted Training back to
  Personal Inputs and it still rang: "if it goes there, stop it from flagging
  anything, until its added back to ground programme"). So saving or dragging it asks nothing about OIL while it stays rejected; Accept and → Unavail ask
  first (his D4441, D793, D804). The `acc` states:
  `'g'` landed on the Ground Programme (the row speaks; all-day keeps the raw
  voice) · `'u'` filed under Unavailable (bars everything, like leave) ·
  `'r'` **removed** — `unacceptInput` parks it instead of deleting `acc`, and
  `inputDormant` (`inputs.ts`) blanks it out of the whole engine via
  `inputFlags` + `inpShow`: no warnings, no advisories, no picker bar, no
  hours closed, no cross-week whisper — until the scheduler's Accept lands it
  again · undefined = never landed (e.g. filed onto a published day) — still
  counts, which is why dormancy is an explicit mark and not "no acc". The
  mark survives week switches (`loadWeek`'s acc-clear skips `'r'`;
  `autoAcceptInput`'s truthy-acc guard refuses to re-land it; the week
  load's taken-off list is read from explicit `'r'` rows ONLY — never acc-less
  ones, which can mean "never landed" and must go on counting, 26 Aug 26 bug
  pass; the list was the stash's `un` set until 30 Sep 26, `store.ts takenOff`
  now — `[DB-READINESS]` group A, F3-02), and `commitInputEdit` clears a stray `'r'` when a relink fails so a
  retype-to-leave can never end up as dormant leave — and clears the park
  outright whenever a dormant record's TYPE changes (same pass: a retype is
  a different commitment, so it fails closed and counts; time/remark edits
  keep the park). Deleting the input says the same thing louder.
  *[NARROWED 26 Oct 26 by his D1388 and D1399 — `[LW-OTHER-GOES-TO-LOCK]`: the park is a scheduler's move, so a MEMBER's retype
  no longer clears it — his save leaves where a scheduler put an input (parked, under Unavailable or on the Ground
  Programme), and a retype into a kind that cannot stand there (a leave or a medical parked) is refused with its
  reason, so dormant leave still cannot arise. A scheduler's retype clears the park as above. Pinned by
  `ui/goesheld.test.tsx`; the rule: `engine/inputs.ts placeOf` / `placeHeld`, `state/perms.ts mayMovePlace`.]*
- **Half-days** (owner, 10 Aug 26). Leave and medical types (`half` in the
  table) can be booked AM (00:00–12:00), PM (12:01–23:59) or all day. Stored
  as the `s`/`e` minutes the record already had, plus a `half:'am'|'pm'`
  LABEL — the engine reads only `s`/`e`. A half-day closes its own half only;
  see §Availability is time-aware below.

  - **The leave/absence "what each type costs" sentence has ONE source too** (owner,
    30 Aug 26), shared by the Inputs "?" legend and the Logic type matrix.
    `inputs.ts inputRuleText(t)`, derived from the enforced flags; both `InputsPage`
    and `logic-html.ts` read it (they'd drifted). `inputs.test.tsx`/`logic.test.tsx`
    guard it. *[AMENDED 15 Oct 26 by D928: the Logic page's type matrix is gone with its rewrite — the Inputs "?"
    legend is the sentence's one reader now, guarded by `inputs.test.tsx`.]* Deliberately still separate, don't "helpfully" merge: `SAWAVE.note`,
    the `satag` caption, the OIL-confirm prose (different jobs/voices).

### The CAT ladder and crew pairing

- **The CAT ladder is `OCU → D → C → B → A → IW → IP → IR → FI`** (owner,
  Aug 5 '26). The generic `I` tier and the standalone `ip` flag (and its
  derived `quals.instr`) are gone — instructor-ness lives solely in CAT.
  `isInstr(q)` = any of the four; `isInstrPilot(q)` = IP/IR/FI (feeds the AAR
  back-seat supervision rule and the combination matrix — no longer the
  rear-seat bar, removed 7 Sep 26). Seat matrix:
  - `IW` (instructor WSO): WSO-only category, RCP only. A hand-edited record
    with `q:'IW'` + `seat:'FCP'` planted forward raises hard `QUAL` (the CAT
    dropdowns are seat-filtered, so the UI can't create it).
  - `IP` (instructor pilot) and `IR` (instrument rating examiner — pilot
    only): may fly FCP or RCP. IR replaced the old "instr rating exmr"
    meaning; holders kept the letters.
  - `FI` (fighter wing instructor): pilot or WSO. Seated by the person's own
    seat — a pilot FI follows the IP rules, a WSO FI the IW rules (the seat
    checks test pilots with `isInstrPilot` and WSOs by seat, so this falls
    out for free).
  `OCU_NO_IP` counts any of the four as supervision, as `p.ip||isInstr` did.
  Parity stays byte-exact via `refwin.ts:remap()` (retier's sibling), which
  migrates the in-memory reference's ladder tables, `isInstr`, puck builder,
  PEOPLE literals and legend to this world before boot.
  **The rear seat carries no instructor rule — any pilot may ride the back,
  jet or sim** (owner, 7 Sep 26 — "don't flag out that they are in an illegal
  seat"). The old "only IP / IR / FI may fly RCP" QUAL is gone from both the
  validator and the crew picker; the seat's OTHER rules are untouched (SC
  currency, AAR back-seat supervision, one-man-two-places, rest, busy), and a
  WSO still cannot fly the FRONT seat. The sim's rear seat had already dropped
  the rule on 14 Aug 26; the jet followed today. The reference carries both old
  copies; `refwin.ts:resim()` (sim) and `refwin.ts:rejet()` (jet) excise them
  from the in-memory copy — each fires nowhere on the seed, so WARN stays
  byte-equal, and the excision stops a later fixture reopening the seam.
- **The combination matrix (F-15 Table 1.5-2, owner Aug 5 '26)** grades a
  crewed aircraft — the jet only, not the sim box — whenever the front seat
  is a CAT A–D or OCU pilot AND the back seat is a CAT A–D or OCU WSO. An
  instructor in either seat clears the matrix outright (an instructor pilot
  IP/IR/FI flies with anyone; an instructor WSO with any front seat — the
  table's "OCU pilot needs a valid IR" footnote is deliberately disregarded,
  owner), and a mis-seated body belongs to the seat rules (`QUAL`), not here.
  The gradings, each carrying the **crew-pairing chip** (owner, 5 Aug 26 —
  they used to be ring-only, which left them the one family with nothing on
  the puck to click):
  - `ILLEGAL_CREW`, hard: OCU pilot + CAT A–D WSO, or CAT A–D pilot + OCU
    WSO — "not an authorised combination". This code SUPERSEDES the old
    two-OCU hard rule; the two-OCU pairing is now the advisory below.
  - `CREW_SOLO`, adv: OCU pilot + OCU WSO — a crew solo, only allowed for
    sorties designated under the F-15 Basic Course Syllabus.
  - `CO_APPROVAL`, adv: D+C, C+D and D+D (pilot+WSO) — CO approval required.
  Unlike `NO_IR`, the matrix DOES fire on the seed week (Mon bapster+nick is
  the crew-solo advisory, Wed krait+wrangler and pike+badger want CO
  approval, Thu bapster+badger is unauthorised), so `refwin.ts:rematrix()`
  patches the identical rule and WCODE labels into the in-memory reference
  before boot, at the exact call site the two-OCU line occupied — and, since
  the chip landed, the reference's `RANK`, `CHIP_TEXT` and `CHIP_LABEL` too.
  Miss any of those three and the failure is not in the rule but in the
  markup: an unranked code freezes on its first write, and the reference's
  puck builder falls back to the raw code for both glyph and tooltip.
- **The crew-pairing chip, `CP` (owner, 5 Aug 26; renamed from `CC`, owner ask
  5 Aug 26).** Every pairing rule above plus `OCU_NO_IP` and `NO_IR` marks it.
  It is **two internal codes** because a chip carries no severity of its own —
  `CP` where the pairing needs approval (amber), `CPH` where it is not
  authorised at all (red) — and BOTH print `CP`, so the squadron reads one
  flag. `CHIP_TEXT` maps them; the colours are `.l-cp` / `.l-cph` in
  `scheduler.css`. In `RANK` they are inserted, not reshuffled: `CP` leads the
  advisories, `CPH` sits under `C`, because a man booked in two places at once
  is a harder stop than a pairing wanting a signature. So a crew member
  already carrying a conflict keeps the `C` flag — the pairing is still
  reachable from the day's issue list.
- **`NO_IR`, hard: an IRT needs an IR examiner in the crew** (owner,
  Aug 5 '26). `IRT` (word-bounded, case-insensitive) in a formation's msn →
  an IR anywhere in that formation's crew; in one aircraft's remarks → the
  IR in THAT aircraft. Rings hard and chips `CPH` — it is a crew-pairing
  rule like the matrix. Fires nowhere on the seed week, which is what lets it
  stay out of `refwin` entirely while the parity suite stays byte-exact. The
  crew list behind both this and `OCU_NO_IP` excludes the ALL AVAIL sentinel
  (owner scenario run, 5 Aug 26) — a special PEOPLE record filling an unfilled
  seat is never named, ringed or chipped, the same exclusion `collectEvents`
  already applies to `allCrew`.

### AAR, and who may teach it

- **AAR, and who may TEACH it** (owner, 10 Aug 26). Currency is read off the
  remarks and has been since day one — `aarNeed` (`people.ts`) returns
  `DAAR` / `NAAR` / `null`, ignores a `B:` segment (a WSO holds no AAR
  currency) and already strips `NO AAR` / `NO DAAR` / `NO NAAR`. **It is
  byte-identical to `reference/scheduler.html` and pinned by `tfin.js` group
  V — do not touch it.** What is new sits on top of its answer.
  A bare `AAR` is night **when the wave is a night wave** — the wave's own
  day/night flag is the whole answer; writing `NAAR`/`DAAR` says it outright
  either way. **The clock is out of this rule** (owner, 21 Aug 26 — "make
  the rule for NAAR instead of a time"): a lands-after-19:00 clause used to
  tip a bare AAR to night, written as a literal in TWO places (`events.ts`
  for the validator, `avail.ts:slotRules` for the crew picker); it briefly
  became a setting that same day and was then removed with the rule — do
  not reintroduce a landing-time line here. `refwin.ts:reaar()` excises the
  reference's identical clauses so parity holds off-seed too. Pinned in
  `ruleflex.test.ts`, both readers.
  One quirk of that segmenter, found by the owner asking and pinned in
  `aar.test.ts`: it splits on an optional digit + `A`/`B` + colon, and that
  pattern turns up inside ordinary words. `AREA: … AAR` is harmless (an `A:`
  tag means the front seat, which is the default anyway), but a word ending in
  **B** before a colon — `SUB: AAR` — reads as a REAR-seat tag and the whole
  segment is dropped, so the AAR goes unseen. Inherent to a parser frozen by
  reference parity; recorded, not fixed. `text, AAR` is fine.
  Instructing AAR **from the rear cockpit is a separate sign-off**: an
  IP / IR / FI is not automatically cleared to teach it. The Quals page
  records the clearance by promoting the man's DAAR / NAAR tick to `'I'`
  (`aarInstrOK`); the state is a **truthy string on purpose**, so `aarOK` and
  every other "does he hold this?" reader keeps the right answer — a man
  cleared to teach AAR is by definition current on it.
  When the remarks call for AAR and the FRONT seat is not current, three
  outcomes, all in `validate.ts` inside `f.acs.forEach`:
  - back seat holds an instructor pilot **with** the matching mark → **nothing**.
    A supervised training sortie is legal, and flagging it was the defect.
  - back seat holds an instructor pilot **without** it → hard `AAR_INSTR`,
    anchored `ac.key+'.w'` and named on him, because he is the man to change.
    **Both crew ring and chip `Q`** — the matrix precedent; the jet is
    illegal, not one seat, and ringing him alone would leave the pilot
    actually flying the AAR reading clean.
  - back seat empty, a WSO, a non-instructor pilot, or the ALL AVAIL sentinel
    → hard `AAR_QUAL` on `.p`, exactly as before: nobody aboard can supervise.
  The suppression is **per aircraft, not per formation** — "sitting behind"
  was the ask, so an instructor in another jet of the same four-ship does not
  clear it. **The sim box is out of scope** and structurally so: `simcrew`
  records carry no remarks field, so there is no AAR need there to react to.
  Neither code fires on the seed week (its only AAR string is `1A: NO AAR`),
  which is what keeps `refwin.ts` unpatched and the parity suite byte-exact —
  `engine/aarinstr.test.ts` pins that as a rot guard so it fails there first.
  Two ladders, demoting to **different rungs**: `naar && !daar → false` (he
  loses night currency), but `naar==='I' && daar!=='I' → true` (he keeps
  night currency, loses only the clearance to teach it). Enforced at boot, on
  every tick, and in `deriveQuals` — which is also the CAT-change handler, so
  a man demoted out of the instructor ranks has his marks demoted with him.
  Without that last one the privilege would survive invisibly: the page only
  offers the third state to instructor pilots, so a stale `'I'` renders as an
  ordinary tick while still clearing a red warning.

### A standby row that flies ([STANDBY-FLIES], owner D1042–D1046, D1060–D1065, 19 Oct 26)

- **What flies** (`waves.ts saFlies`, the one body every reader asks): a shift (formation) of SC, AVALON or BB with its
  B or R typed flies whole, every MAIN and SPARE row on it (D1044, D1045) — read from the typed times, never stored, so
  clearing them takes it back; a row ticked by hand on the Scheduler Board (`a.fly`) flies alone, never its shift
  (D1061). A cancelled shift or row never flies; a row of a typed shift that does not come in is cancelled with its own
  CX — there is no untick (D1046).
- **What a flying row gets:** it is checked as an SC MAIN is — `saExempt` is false for it, so it is an event of kind
  `shift` (crew rest, the long day, the in-time window advisory, availability with no
  standby carve-outs — local leave no longer passes on it), with SC currency asked by its formation (`forms.sc`, every
  standby kind). Its day runs from the earliest of R, B and START (`reporting.ts scReport`, on every standby kind now)
  to its END, with no step, dekit, brief or debrief added (D1045). An AVALON / BB row that flies leaves the standby
  collection (`sacrew`) so it is never looked at twice; the rows beside it that only stand by stay there. The crew
  list judges it the same way (`avail.ts`, `avJet` false for it).
- **Checked like a sortie (owner D1996, 11 Nov 26 — "a standby line that fly is checked like a sortie", over the report's
  recommended "keep it a shift"):** its event and its `day.fly` entry carry `flies: true` (`events.ts`, written only when
  true). Its START→END is a leg: a clash inside it is the red `DOUBLE_BOOK` — a lecture, an SC MAIN that only stands by —
  never the shift's amber `SHIFT_SOFT`, whatever Logic's "SC MAIN conflicts" settings say — they grade a shift that only
  stands by (`events.ts shiftEvHard`, the bug check of 12 Nov 26); a Meeting input inside it is the red `INPUT_FLY` ("Meeting but tasked — SC AM …"),
  as against a sortie; and the tight turn (END → the next take-off, needing `max(tightTurn, dekit + step)`) and the double
  turn (`DT` / `DT_SUM`) read it as a sortie (`validate.ts byP`). A sortie that starts after its END is a turn, never a
  clash (compared on the airborne windows, as two sorties are). So two flying shifts back to back on one man (SC AM then
  SC PM, both flying) are a 0-minute tight turn and a double turn — the agent's reading, said to him. The crew list says
  the same (12 Nov 26): a flying row's slot carries `scFlies` (`avail.ts slotRules`), so the shift's soft carve-outs —
  the hard-only "inside this shift" scan and the Meeting's `scSoft` pass — stand down and the sortie's "already on …"
  scan reads it. A shift that only stands by keeps every shift rule above. Pins: `engine/rulesfirst-2-standby.test.ts` W14, `rulesfirst-3-crew-rest.test.ts`
  W32.
- **Counted:** the day's badge adds one "X n" term per standby wave with rows that fly, n its flying rows with somebody
  seated; those rows leave the standby figure after the slash (`waves.ts dayCount`). Insights counts each such row as
  a sortie and its shift as a formation; a standby sortie joins no blue / red count (it has no mission). A row with
  nobody seated is no jet and no sortie (D1062).
- **OIL:** a flying row earns by default (D1042) from the earliest of R, B and START to its END
  (`oil.ts dayOilWork`); the shift's item defaults on when any row flies. A row that only stands by is unchanged (D24).
- **SA_FLY_NO_TIME** (advisory, the agent's call told to him with the drawing): a standby shift that flies with no
  START or END — BB is minted so — says so, anchored on its START box, because its crew rest and OIL measure nothing.
- **Stored:** only the hand tick, `fly: true` on the aircraft row, written by the board's Flies chip through
  `afterSchedMutate`; it rides `restore.ts dayKeys` in the row's `fr:` composite only when set, so a published day
  reads it as pending (D45). A day template drops it, as it drops a CX (`daytpl.ts`).
- Pins: `engine/standbyflies.test.ts`, `ui/standbyflies.test.tsx` (register SF1–SF10,
  `docs/superpowers/specs/2026-10-19-standby-flies-behaviour-register.md`); the design note
  `docs/superpowers/specs/2026-10-19-standby-flies-design.md`.

### Standalone spares and the two SC SPARE rules

- **A SPARE row that flies is not a spare here** ([STANDBY-FLIES]): everything below is about a row that only stands by.

- Leave and the rest of the absence vocabulary: see `INPUT_META` above.
  A standalone SPARE is barred by `!canSpare(type)` — overseas (OL, OD) and
  every medical code — raising a hard DNIF_FLY/LEAVE_FLY even though spares
  are otherwise `saExempt`, and the message says which of the two it is. SC
  SPARE carries no crew rest either way. SC currency is checked for MAIN and
  SPARE. SC NIGHT ⊂ SC DAY.
- **The two SC SPARE rules of 31 Aug 26 (owner)** — on top of `canSpare` and
  currency, an SC spare seat now carries exactly two more checks, both hard:
  - **Two SC seats in the same hours** — a man on a SPARE line who also holds
    ANY other SC seat (MAIN or SPARE, same wave or another) whose shift hours
    genuinely overlap is one man in two places: a hard `DOUBLE_BOOK`, worded
    "standing SC SPARE … and also on …", anchored on the spare seat and said
    once per pair. Abutting shifts are NOT a conflict — `overlap` is
    half-open, so SC AM 07:00–13:00 into SC PM 13:00–19:00 (the owner's own
    example, "the 1300 is not a conflict") stay two clean shifts. MAIN+MAIN
    needs no new rule (main shifts are events; the ordinary clash loop reds
    them). One body, `events.ts:scSeatHit` (a model walk — spares are absent
    from EVD by design), read by the validator AND the crew picker's
    `slotBar` ("already on SC AM MAIN 07:00–13:00"), so the palette refuses
    exactly what the warning list would flag after a drag-drop.
    **The SC desk is one of those seats since 7 Sep 26** (owner — "for sc
    duties desk they are also not allowed to be planned as the same time as
    main or spare"): `scSeatHit` also walks every duty block marked
    `sa:'sc'` — the desk a template marked SC's (`dutytpl.ts`, below) — so a
    spare on the SXO AM desk in the same hours is the same red ("… and also on
    SXO AM duty"), and the desk's own picker refuses a man standing spare
    (`slotRules().scDesk`). MAIN-vs-desk is the ordinary clash (both are
    events). An ORDINARY desk in the same hours still raises nothing against
    a spare — spares stay free; only the SC desk is an SC seat.
  - **The spare front seat is pilots-only** — a WSO (`seat==='RCP'`, plus the
    CAT-IW data-consistency variant) planted in a spare line's FCP raises the
    same hard `QUAL` the flying seat rules raise, suffixed "(… SPARE)" and
    anchored on the seat. The rear spare seat is deliberately unruled: the
    pilot-in-RCP mirror was offered and DECLINED (owner, 31 Aug 26) — the
    picker's seat rules still refuse those seats at arm time, so the only
    silent path was a drag-drop, and only the WSO-in-FCP half closes it.
  Deliberately NOT rules, unchanged: a spare against his own sortie, sim or
  duty raises nothing (spares stay free — the owner declined a call-up
  advisory the same day). AVALON/BB carry their own four rules since 7 Sep
  26 — §AVALON's one check and §AVALON's (and BB's) three seat rules below. Pins: `scspare-rules.test.ts` (validator),
  `slotrules.test.ts` (picker); the parity compare excises the port-only
  `spareAcs` field (`parity.test.ts noPortOnly`).
- Standalone waves: SC (spares uncrosschecked beyond the checks above — the
  availability bar, currency, the front seat, and another SC seat or the SC
  desk in the same hours), AVALON/BB (`noconf`, with the four rules below).

### AVALON and BB

- **AVALON's one check (owner, 11 Aug 26) — and the three that joined it on
  7 Sep 26 (owner), listed after it.** AVALON and its desk keep
  `noconf` — nothing on them is cross-checked against tasks, rest or
  briefs — but every man on the wave now gets ONE look, the SC-spare
  shape widened. A jet seat (MAIN and SPARE alike) raises a hard
  DNIF_FLY/LEAVE_FLY for any input failing `canSpare` — overseas (OL, OD)
  and the whole medical group, **ATT B included**: these are jet seats, and
  ATT B means no flying. A duty role (SXO, OPS O, RUNNER, LOG CELL) mans a
  desk, so ATT B is carved out by `canWork`; overseas, HL, OML and ATT C
  still flag. Local leave, OIL, childcare, a course, an appointment — nothing
  raised, on either kind of seat. It warns, never blocks: the palette's fold
  is matched to exactly this rule (`slotRules().avJet/avDuty` widening
  `slotBar`'s spare exemption), so local leave no longer folds a man away
  from an AVALON seat the engine has no complaint about. **And an exempt
  line's puck follows its own rules and nothing else** (owner, 11 Aug 26,
  in two passes — first live use showed the engine flagging his AVALON man
  while the puck stayed clean; his second word was "the rings should also
  follow" the line's own red rules). `html.ts` reads the day's warning list
  for entries ANCHORED to the exempt line and naming the man: the
  availability check (DNIF_FLY/LEAVE_FLY → red C) and, on an SC spare, SC
  currency (SC_QUAL → red Q). A warning the man earned ELSEWHERE never
  bleeds onto an exempt copy — a spare routinely flies elsewhere the same
  day, which is why the old all-or-nothing gate existed. These lines ring
  red or not at all; the owner confirmed no amber rule lives on them. BB
  can anchor nothing and never rings. The badge and the add-toast say it
  per wave: AVALON "availability, currency and seat checks only", SC's spare
  "availability and SC currency only", BB "not cross-checked". The 19:00–23:59
  half is judged against today's inputs and the 00:00–07:00 half against
  tomorrow's (the midnight tail below). Collected as `day.sacrew` in
  `events.ts` (each entry carrying its `role` MAIN/SPARE/DUTY and `seat`
  since 7 Sep 26), checked in one loop in `validate.ts`. **BB is deliberately
  untouched** — the owner specified AVALON only; extending the bar to BB
  needs his word first.
  **BB is AVALON's twin** (owner, 7 Sep 26 — "bb main and spare rules are
  exactly the same. And the duties. As Avalon"): every rule in this entry and
  the next reads "AVALON or BB". `events.ts` collects every `noconf`
  standalone wave's seats and every `sa:'avalon'`/`'bb'` desk row into
  `day.sacrew`, so there is no BB-specific code anywhere; the only difference
  is that BB's hours are TYPED, and a BB line left with blank hours has no
  window and is not collected into `day.sacrew` — the currency, front-seat and
  two-places looks stay inert. *(Corrected 6 Oct 26, D605: its men ARE kept, in
  `day.blank`, for the one look that needs no hours — a whole-day absence; §Crew
  rest, "An absence that covers the whole day".)*
  **The desk this applies to is the one a template marked AVALON's (or BB's)**
  (7 Sep 26). Since the 13 Aug decoupling no UI path minted an `sa:'avalon'` desk,
  so a placed "AVALON" template came out PLAIN and fully cross-checked —
  every row DOUBLE_BOOKed against the man's own sortie, and ATT B flagged
  on it. The template now names its wave (`dutytpl.ts` `wave`, the "For
  wave" picker in the editor; the seeded SC Shift / AVALON templates carry
  theirs, a pre-7-Sep saved library gets them back by seed id on load), and
  `blockFromTpl` carries it onto the block as `sa` + `noconf` exactly as the
  retired `waveDutyBlock` did. So an AVALON desk once again reads: overseas,
  HL, OML, ATT C and OD flag; ATT B mans it; nothing else is raised; and it
  earns no OIL (`oil.ts` already excluded `sa:'avalon'` desks — the seats
  never earned). Duties stay DECOUPLED: no wave mints a desk and deleting a
  wave leaves every desk alone; only the marker came back.
- **AVALON's (and BB's) three seat rules (owner, 7 Sep 26)** — each the
  SC-spare shape re-cut, each hard, each anchored on the seat or desk row it
  is about so the exempt line's puck rings for its OWN rule (`html.ts`): 
  - **SC currency on EVERY jet seat, MAIN and SPARE** (the owner's first word
    was MAIN; his second, the same day, "AVALON SPARE also requires SC NIGHT"
    — the SC-spare precedent, currency being the man's own qualification).
    Never the desk. The kind is read off the shift as scheduled
    (`scShiftKind`, the body SC uses), so AVALON's 19:00–07:00 asks for SC
    NIGHT and a BB shift typed inside the day asks for SC DAY rather than
    nothing. The seat, not the pilot: a WSO in a rear seat is checked too.
    `SC_QUAL`, chip Q. The picker refuses the same man ("not SC NIGHT
    current", `slotRules().avMain/avKind` — set for every noconf jet seat).
  - **The front seat is pilots-only, MAIN and SPARE alike** — the three
    predicates of the SC-spare seat rule verbatim (a WSO, ground crew, the
    CAT-IW variant), `QUAL` suffixed "(AVALON NIGHT MAIN)" / "(… SPARE)". The
    rear seat stays unruled, as on the SC spare — the owner confirmed it the
    same day ("pilots can go backseat"). The picker's seat rules
    already refused these; the validator now agrees after a drag-drop.
  - **One man in a SEAT and another place in the same hours** — MAIN + SPARE,
    a seat + the desk, an AVALON seat + a BB seat. **Two desk roles on one man
    are allowed** (owner, 7 Sep 26 — "two avalon desk roles is ok"): a desk
    row asks about seats only (`avSeatHit`'s `seatsOnly`). Nothing on these
    waves is an event, so the ordinary clash loop is blind; `events.ts:
    avSeatHit` walks the model (every `noconf` wave's seats and every
    `sa:'avalon'`/`'bb'` desk row — one family), the same body the picker
    reads before a plant ("already on AVALON NIGHT MAIN 19:00–07:00").
    `DOUBLE_BOOK`, said once per PAIR — every pair (`avSeatHits` lists every
    place a man holds; MAIN + SPARE + the desk is three warnings, sweep 7 Sep
    26) — anchored on the first place in the day's order (seats before desks)
    and carrying the other place as `also`, so BOTH copies' pucks ring for the
    pair they are in. Half-open: a desk retyped 07:00–19:00
    beside the 19:00–07:00 shift touches only at 19:00 and passes. The
    window is whatever is TYPED on the line, rolled past midnight (+1440)
    exactly as collectEvents rolls it, so the same-hours question — and the
    availability look's midnight tail — run to the stated end time, not to a
    fixed 07:00.
  **An exempt desk's puck follows its own rules and nothing else** (sweep,
  7 Sep 26 — the 11 Aug word for exempt flying seats, extended to the duty
  rows it had never reached): a row on a `noconf` block reads only the
  warnings anchored to that row, or naming it as `also`, and naming the man —
  DNIF_FLY / LEAVE_FLY / DOUBLE_BOOK — so a clean AVALON desk no longer wears
  a clash the man has elsewhere that day. One body, `html.ts exemptDeskOwn`,
  read by the week (`lSeat`) and the board (`sbSeat`). An ordinary desk is
  unchanged (day-wide decoration).
  Deliberately NOT a rule (owner, 7 Sep 26 — "it should not raise a
  warning"): a man on AVALON or BB tonight and a sortie or desk tomorrow
  morning, or any crew-rest / run-count question — nothing on these waves
  is an event. Settled; don't re-propose. Pins: `avalon-rules.test.ts`
  (validator, picker, OIL, the template desk, the BB twin); `overnight.test.ts`
  keeps the 11 Aug availability pins (its jet-seat fixtures now use an
  SC-NIGHT-current instructor WSO, since every seat asks for currency).

### The midnight tail

- **The midnight tail (owner, 11 Aug 26 — "check in the same modality for
  all applicable rules based on timing").** A window that runs past midnight
  — a night sortie's landing and debrief tail, an overnight duty row, an
  AVALON shift — lives past minute 1440 of its day, where `win()` and the
  `ld<to` roll already put it. `collectEvents` appends TOMORROW's inputs to
  each `day.input` shifted +1440 (marked `nx`), so every consumer — the fly
  clash, the tasked clash, the brief/debrief windows, the SC-spare and
  AVALON checks, and any rule added later — judges the tail against the next
  day's inputs with no per-rule code. Today's events all end at or before
  1440, so they can never reach a shifted entry; a shifted all-day input
  still spans 1439 minutes, so `timedInput`'s all-day filter treats both
  copies alike; an input covering both days yields identical messages from
  both copies and the warning dedup collapses them to one. `slotBar` runs
  the same filter chain over the next day's inputs for any slot whose window
  passes 1440 (reason suffixed "(tomorrow)"), so the picker and the warning
  list move together. A neighbour's ACCEPTED meeting does not speak here yet ([MIDNIGHT-CLASHES]). **The loaded week's LAST day's tail now reads the
  FOLLOWING week's Monday too** (owner, 23 Aug 26 — closing the hole this line
  used to describe): `weeks-data.ts:edgeDate` + `events.ts:buildDay` read the
  next week's Monday date label through the global `INPUTS`, the same
  date-keyed array a genuinely adjacent week's inputs already live in — no
  live `DAYS` for that week is needed or read. A genuinely unauthored next
  week still seeds nothing, so a Sunday tail is checked only against what
  the app actually has on file for the Monday after. The parity gate excises
  the `nx` entries and `sacrew` exactly as it excises `key` (port-only);
  `overnight.test.ts` and `audit-c-tail`'s fixtures pin the fixed edges
  positively.
- **And the tail runs both ways (11 Aug 26).** The half above covers a window
  running PAST minute 1440; the mirror is a window opening BEFORE minute 0,
  and a small-hours take-off produces one with no overnight row involved —
  `briefLead` (140), `step` (60) and `reportLead` (180) are all subtracted
  from the T/O, so a 00:30 launch briefs 22:10 the previous evening and its
  occupied window opens 23:30 the night before. `collectEvents` therefore also
  appends YESTERDAY's inputs shifted −1440 (marked `pv`), by the same rules:
  a record with no usable window stays uncheckable, a shifted all-day copy
  still spans 1439 minutes so `timedInput` treats every copy alike, and an
  ordinary daytime sortie can never match one because its window never goes
  negative. `slotBar` carries the matching backward block (reason suffixed
  "(yesterday)"), because the picker and the warning list are required not to
  drift apart. **Day 0's pv tail now reads the PRIOR week's Sunday the same
  way** (owner, 23 Aug 26 — the mirror half of the same fix): a small-hours
  Monday take-off's brief/report window opening before minute 0 is judged
  against the previous week's Sunday inputs through the same `edgeDate` +
  `INPUTS` read, not left unchecked because the loaded week has no day
  before it. A genuinely unauthored previous week still seeds nothing.
  Found by measuring both directions against the same shape: the forward
  case flagged, the backward case was silent.

### Duty desks minted from templates

- **A duty block is minted from a TEMPLATE, not a wave** (owner, 13 Aug 26 —
  supersedes the 10 Aug wave-driven desk). `+ Block` on the scheduler board
  lists the saved templates (`engine/dutytpl.ts`) directly — no wave has to
  exist — and picking one copies its rows onto the day through `blockFromTpl`,
  which produces a PLAIN block `{label,rows:[{role,id:'',str,end}]}` with no
  `sa`/`noconf` marker. The seed library holds the shapes desks came in as:
  Standard (SDO/SXO/OPS O, blank hours), SC Shift (SXO AM, OPS O AM, SXO PM,
  OPS O PM), and AVALON (SXO, OPS O, RUNNER, LOG CELL, 1900–0700). A scheduler
  edits the library in the template editor (`ui/DutyTplModal.tsx`); it persists
  like the stores list. The role vocabulary is the owner's — `OPS O`, `LOG
  CELL`, spaced — and `DUTY_PICK` (the editor's datalist) IS `DUTY_ORDER`'s
  keys, so what a scheduler can pick and what Auto sort understands cannot drift.
  **A template time is a clock time or nothing** (owner, 16 Aug 26 — "no guard
  rails on duty templates timings": the editor took `2500` as a start). The
  editor refuses a malformed value on COMMIT (blur), not per keystroke — a toast
  and a revert to what the cell held, the same `hmOK` rule `txtSet` enforces on
  the schedule — and `tplTime` (`dutytpl.ts`) is the silent net under it at the
  two points a template time crosses into the schedule, `blockFromTpl` (minting
  a day) and `dutyTplLoad` (untrusted storage): a malformed value drops to `''`
  (a blank duty time is legal), a valid one canonicalises to the compact `HHMM`
  the model stores (`0700`, not `07:00`), so a stale value from a pre-guard
  session can never reach a day.
- **A template desk is conflict-checked like any other duty row — unless its
  template names AVALON** (owner, 13 Aug 26; the wave field 7 Sep 26). The
  wave→duty coupling is gone: no wave auto-creates a desk
  (`SAWAVE.autoDuty` removed from the add path), deleting a wave leaves any desk
  alone (the wave-delete → `saDutyIx` walk removed). Since 7 Sep 26 a template
  carries `wave` ('' / 'sc' / 'avalon' / 'bb', the editor's "For wave" picker) and
  `blockFromTpl` mints it onto the block as `sa` (+ `noconf` for AVALON and
  BB, mirroring `SAWAVE[kind].all`), so an AVALON or BB desk is exempt as its
  wave is (§AVALON above) and an SC desk counts as an SC seat for the spare rule
  (§the two SC SPARE rules); a template with no wave mints the PLAIN block
  it always did. **Once its wave flies, an AVALON or BB desk is fully checked and earns OIL by default** (owner D1997,
  11 Nov 26 — "once the wave flies the desk is fully checked and earns OIL by default", over the report's recommended
  "keep it exempt"): `waves.ts saDeskFlies(day, block)` — the day's standby wave of the block's `sa` kind has a row that
  flies (its shift's B or R typed, or a hand-ticked row: the agent's reading) — and then the desk is an ordinary duty row
  in `events.ts` (clashes, crew rest, the run of days, the long day), off the standby collection; `oil.ts` defaults it
  on; the crew list (`avail.ts` dayStandby / dayEngaged / the slot's `avDuty`) reads it as a task, not a standby; its
  puck wears the man's rings as any desk's does (`ui/html.ts exemptDeskOwn`, the bug check of 12 Nov 26). A BB
  desk follows the BB wave only. With the wave standing by, nothing changes. Pins: `engine/rulesfirst-2-standby.test.ts`
  W25. The seed week has no template desk, so reference parity is
  untouched. Do not re-add the coupling (`.claude/rules/decisions/scheduler.md` §Settled before this list → Waves & duties; it was `CLAUDE.md` §Stable decisions until 24 Sep 26).

### Chip ranking, the break-day rule (DAYS_RUN) and where flags reach the screen

- Chip ranking `RANK` (highest wins): LD<DT<TT<A<SD<SB<DB<NB<CR<RUN<C<Q.
  Glyphs shorten: CR→R, RUN→7, NB/SB→B, DB/SD→D, LD→L. `A` = on shift AND down for
  a ground event/programme.
- **A break day is due after `VCONF.maxRun` (6) consecutive days** (owner,
  Aug 26). `DAYS_RUN`, hard, chip `RUN` (glyph `7`), ranked just above crew
  rest — both are rest breaches and this is the graver one. The run is counted
  once per `validate()` over the whole loaded week, in day order, off
  `day.events`, which is every kind of tasking there is: a flight, a duty
  post, a sim, a ground item, a programme row. Leave and downchits are NOT
  tasking, so a clear day resets the count, which is exactly what a break day
  is. The flag lands on the day that BREAKS the limit — the day the scheduler
  has to clear — not on the whole run. Because a run is a property of the week
  rather than of a day, it is precomputed before the per-day loop.
  **A row with no times yet counts too** (owner D1993, 11 Nov 26 — the rules check's F2, "the app should flag"): a
  ground or Common Programme row, a desk or a sim box whose times are not typed never became an event, so a seventh
  day whose only task was such a row read as a break day. The run now also reads `day.blank` (events.ts — the seats
  with no hours of their own), less the AVALON / BB places, which stand by and stay outside the count (D1998, as
  built); a flying line with no times was already counted. `weekctx.ts workedSet` (the walk in from last week and the
  forward look at next Monday) counts the same, so a signed neighbour date's timeless row counts by its row, never
  its input. Pins: `engine/rulesfirst-3-crew-rest.test.ts` (W33, D1993), `engine/official-flags.test.ts`.
  **The count now walks in from before the loaded week** (owner, 23 Aug 26 —
  the flagging engine reads continuously, not just within a week).
  `weekctx.ts:seedRunIn` seeds each person's Monday run with a pure walk back
  through `weekBundle` + the global `INPUTS`, up to `maxRun` days before
  Monday (two prior weeks when `maxRun>7`), stopping the moment a nearer day
  is clear — a person absent on a closer day can never carry a run in from a
  farther one. A run that started before Monday and breaks the limit ON
  Monday now flags Monday, not only from Tuesday on. An unauthored prior
  week seeds nothing, so a scheduler who has never touched last week sees
  exactly today's behaviour, and reference parity is unchanged.
  NB the label carries no `{maxRun}` token: `wlbl()` renders every token
  through `lgT()`, which would print a day count as minutes.
  **The run TRACE and the forward pass (owner, 5 Sep 26).** Every earlier day
  of the run that crosses carries `WARN.trace[di][id].run = {di, dow, n}` —
  the crossing day, its name, the count there — merged beside any crew-rest
  trace fields (markTrace merges; the same puck can carry both). Walked back
  from the crossing day while RUNLEN still knows him (one run, consecutive by
  construction); only the crossing day is traced to. A run standing AT the
  limit on Sunday whose man is on next week's Monday (`nextMondayWorked`, the
  seed-side on-set) traces `{di:null, dow:'Monday', n:maxRun+1}` and writes no
  warning — the breach lands when next week loads. Screen: `ui-contracts.md`
  §The run trace. **The pre-drop question**: `runIfPlaced(id, di)` answers
  whether a day on the programme at `di` would push a run past the limit and
  where it breaks, off the published `RUNLEN`/`RUNSEED`/`NEXTON` (null when he
  is already on that day); `restIfPlaced(id, key)` re-runs `crewRestDay` in
  PROBE mode (every write suppressed, the breach handed back) on a copy of the
  day with the candidate leg cloned from a sibling of the same formation (a
  sortie's, or since 6 Oct 26 an SC MAIN's shift — `[SC-PICKER-INTIME-REST]`),
  backward against yesterday and forward against tomorrow (next Monday's seed
  past Sunday); `crossDayIfPlaced` folds both into the one line `slotBar`
  prints last. Both use the same rest evaluator, but **an empty flying formation has
  no sibling leg to clone and gets no predictive crew-rest answer** (an empty
  standby line is asked backward only — `[SC-PICKER-TYPED-B]`); its first
  committed placement is validated normally. This baseline limitation is pinned
  by `runtrace.test.ts` and filed as `[REST-FIRST-CREW-HINT]`; it is not an
  exemption or owner approval. Guards: exempt lines (`saExempt`) get no answer; a
  seat-to-seat move passes `fromKey` so the seat being left reads as off (the
  run: a day off when it was his only event; crew rest: that leg removed from
  its day); answers are memoised per `(id, key, fromKey)` until the next
  `validate()`. Pins: `runtrace.test.ts`.
- Warning labels embed `{crewRest}`-style tokens; `wlbl()` interpolates the
  live VCONF value.

Where flags reach the screen: `ui/html.ts` builders read `WARN`/`chipOf`;
`ui/highlights.ts` decorates pucks after every render; the board's
live-checks panel is `boardWarnHTML` in `ui/board.ts`; warning-box
interaction is `ui/interactions.ts` + `state/view.ts` (`DWOPEN`, `WFOCUS`,
`focusWarn`).

## Personnel (ground crew, owner Aug 26)

A **third person category** beside pilots (`seat:'FCP'`) and WSOs
(`seat:'RCP'`): squadron ground crew who hold no flying qualification but need
to be planned. A personnel record carries **`pers:true`** (the flag every
branch reads), **`seat:'GND'`** (a third seat value that keeps them out of the
Pilots/WSOs seat logic and gives them their own palette column and quals
table), **`q:''`** (no CAT), and a **`remarks`** free-text note. `deriveQuals`
short-circuits to `p.quals={}` for them and every boot currency pass skips
them (`people.ts`), so no qualification is ever derived. `isPersonnel(id)`
is the reader. They are seeded (`torque`/`spanner`/`gizmo`) but **never placed
in the seed schedule**, so none of the rules below fire on the reference's
seed week — which is what keeps `refwin`/parity byte-exact, the `NO_IR`
precedent.

**Where they may be planned** — a REAR cockpit (an incentive ride) and ground
work (duty desks, ground rows, sim slots). **Never a front seat**, flying or
sim. The bar lives in two places, both keyed on `p.pers`:
- `avail.ts` `slotBar` returns a reason for any front seat (`r.seat==='p'`) so
  the palette strikes them there and offers them everywhere else.
- `validate.ts` raises hard `QUAL` on a personnel in a flying or sim front
  seat. (Their `'GND'` seat never trips the FCP/RCP seat checks, so these are
  the whole story.)

**The rules that apply — and only these three:** the **conflict**
(`DOUBLE_BOOK`), the **long working day** (`LONGDAY`) and the **7-day run**
(`DAYS_RUN`). All three key off tasking + person id and are category-agnostic,
so personnel get them for free (personnel are in `collectEvents`/`EVD` — only
`special` bodies are skipped).

**Everything flying-specific is OFF for personnel**, each gated with
`p.pers` in `validate.ts`: crew rest, the tight/double turn (`TURN`/`DT_SUM`),
the combination matrix and OCU/IR pairing rules, AAR, SC/AVALON currency, and
the flight and sim **brief/debrief** windows. `availByWave` and the Insights
idle list also exclude them — they are not aircrew, so they never inflate a
flying availability count.

**A rear-seat ride raises `PAX_CREW`** — a new advisory code that reuses the
existing amber crew-pairing **`CP`** chip (owner's choice: an incentive ride is
a non-standard pairing that needs approval, and it should read in the day's
warning list). Only a WCODE string is new; the `CP` chip, `RANK` and
`CHIP_LABEL` are unchanged. The Logic tab documents it.

The puck is **white** (`.puck.pers`, `--pers`/`--pers-ink`/`--pers-line` in
`scheduler.css`) with no CAT chip — just the callsign. The legend carries a
`data-leg="pers"` swatch (port-only, excised from the parity byte-compare like
the `CP`/`RUN` swatches). Pinned by `engine/personnel.test.ts`.

## Availability is time-aware (owner, 10 Aug 26)

The validator has judged inputs by their hours since day one — `collectEvents`
carries `s`/`e` into `day.input` and every clash rule uses `overlap()`. The
AVAILABILITY layer did not, which is why a half-day would otherwise have
flagged correctly and still swept the man out of the crew palette.

- **`awayAllDay(inp)`** — true when `allday` is set, **or when either of
  `s`/`e` is missing**. A `{person, type}` record with no times is a real
  shape, and reading it as a zero-length absence would free a man who is off
  for a week. Both ends are required, so a half-day with a blank end cannot
  shrink to an hour through `win()`'s open-ended default. **Thin records fail
  closed** — and since 12 Aug 26 (audit) `inpWin` fails closed the same way,
  returning `[0,1439]` rather than null for such a record. The two used to
  disagree, which broke the invariant this whole section exists to keep: the
  palette struck the man out while every validator overlap against a null
  window was false, so planting him anyway raised nothing. `[0,1439]` is
  exactly 1439 wide, so `validate.ts`'s `timedInput` filter reads it as
  all-day — which is what `awayAllDay` had already decided it was. No UI path
  can mint such a record; the guard is for a restore, an import or a probe.
- **`slotRules` reports the slot's own window**, `slotStart`/`slotEnd`, for
  every key in the grammar. Each is read off the same row `collectEvents`
  reads and padded the same way, so the picker and the warning list cannot
  disagree: a sortie is `[to − VCONF.step, ld + VCONF.dekit]`, a standalone
  line is unpadded (it is a shift), a sim with no end defaults to
  `VCONF.simLen` (standard 90 — a Logic-tab setting since 21 Aug 26, read by
  `events.ts` and both `avail.ts` sites alike) and
  everything else to `VCONF.openEnd`. `.+` and `.xN` strip to their row and
  inherit its hours.
  **`null` means UNKNOWN, never FREE.** A BB shift is written `['SHIFT','','']`
  and a ground row may carry no times; treating either as "clashes with
  nothing" would silently drop a real absence, so the consumer falls back to
  the whole-day answer.
- **`personBusy` (the Available-crew strip) reads the same windows** — a
  sortie `[to − step, ld + dekit]`, a standalone line exactly its hours
  (owner, 8 Sep 26: "don't pad"). The strip was the one reader still padding
  a standalone SC/AVALON/BB shift, so an SC man read busy ~90 min wider on
  the strip than the engine reserved him; now it agrees with `slotRules`
  and `events.ts`. Pinned in `avail.test.ts`.
- **`slotBar`'s filter chain, in order**: skip on a spare post if `canSpare`;
  skip a non-flying key if `canWork`; then the overlap. **The order of the
  last one is load-bearing** — an all-day absence, or one `awayAllDay` cannot
  place, must short-circuit BEFORE the overlap test. Reversed, every all-day
  absence starts being judged against a window it does not have. A test in
  `slotrules.test.ts` fails if it is ever reversed.
- **Personal input clash — the picker now reads UNACCEPTED activity inputs
  too (Aug 26).** The four filter blocks above cover `isAway` types (leave,
  medical, actioned Fly-with) and STRIKE the man out. But an activity input
  (Meeting, Appointment, …) is not `isAway`: it lived only in `day.input`, so
  the validator raised `INPUT_FLY` on a plant while the picker's busy-check —
  which reads `EVD`, built from `day.events` — stayed silent, the one drift
  the picker and the warning list must never have. `slotBar`'s busy-at-this-
  hour block now also scans `INPUTS` for the non-away activity types, with the
  SAME `canWork`/flying gate and the SAME four midnight-tail shifts the
  off-blocks carry, and returns the soft `already on <type> <hh:mm–hh:mm>` a
  scheduled event gives — NOT a strike-out (activity types deliberately stay
  in the palette). `inputFlags()` excludes an already-promoted timed input:
  its ground row carries the clash as an event instead, so it is caught by the
  `EVD` scan and never double-reported. Pinned in `inputground.test.ts`.
- **An activity input auto-lands on the ground programme (Aug 26).**
  `slots.ts:autoAcceptInput(row)` is the one gate: `isPersonal(row.type)` and
  an editable (`!dayApproved`) day → `acceptInput(di,row,'g')`. It fires at
  every creation point (the two `+ Add` dialogs, the Inputs page `add`, and the
  boot/week-load `autoAcceptSeedInputs`), never on a repaint, so a manual
  removal sticks for the session. A published day is left alone (a late input
  stays under Personal Inputs; the picker still warns per the bullet above). *(SUPERSEDED for the interactive path 16 Sep 26 — marked 24 Sep 26 by the amendment re-test, per D90: a request a person files LIVE on a published day lands on the WORKING copy as a pending amendment — the count rises, the issued face stays frozen until the next publish; only the boot / week-load pass still leaves a published day alone. `engine/slots.ts` `autoAcceptInput(row, onApproved)`; register AM41.)*
  The boot pass is parity-safe by the demoseed rule — it runs only where the
  harness never does — and wipes its own pending/added marks so the seed's
  auto-landed rows are the week's zero-state.
  *(SUPERSEDED 1 Oct 26 by `[DB-READINESS]` group A phase 6 (c) — plan `docs/superpowers/plans/2026-09-30-db-readiness-phase6-plan.md`
  §3 (c); D450: a request's row is worked out on read, never written by the request's command. After every command and at
  every load (`state/holderbase.ts`, from the day as its holder last saved it) and whenever another week is read
  (`engine/overlay.ts viewOfWeek`): an activity request that is not taken off ('r') or filed under Unavailable ('u') and has
  no row standing anywhere lands on its START day — on a PUBLISHED day unless its current issued version placed it on that
  day or took it off (so a request filed since lands pending, after a reload too; since 1 Jan 27 one that wears an arrival's
  number lands there whatever that version had: "The Ground Programme's order"), the oldest request first, at its time (D4882;
  below the rows already there until 1 Jan 27), its new row on a published day marked as its
  Accept marks it — the add on its item, not every box (the FULL check's walk, 1 Oct 26); a request MOVED to another day
  lands there as filed — the scheduler's additions on its old row (a second man, a red box, a CX) stay with the old day,
  back if it returns before that day is next saved (D468, owner, 1 Oct 26); a row carrying `kept` (only
  an older save's: neither a version loaded nor a plan picked makes one now, D4885, D4781) is never the request's row — no OIL is earned
  from it, the load does not read it as "landed", an issued one did not place the request (the FULL check's final reads); a row whose request is gone, rejected (D4781), retyped, or
  no longer covers the day goes (unless `kept`), and so does one that wears another number than its request's (D4882); a row whose request changed is re-made in place (its id, place and
  every field the scheduler set kept; D271). A never-published day's landing makes no mark (its zero state, live and at
  load alike). `autoAcceptInput` / `autoAcceptSeedInputs` are no longer the app's path (the second is gone).)*
  *(AMENDED 12 Oct 26 by the one-rule build — `[ALL-AVAIL-AS-MEMBER]` steps 2 (b) and 4; owner D755 and D760, which
  change D468 for a row that came from an input: NOTHING a scheduler put on such a row stays with the old day. The row
  is a whole COPY of its input (`engine/overlay.ts requestRowFields`): the people a scheduler put on it are in the
  input's list, and a CX with its reason, the red box and "information only" are fields of the input, so a request
  moved to another day lands there WITH them. And "re-made in place (its id, place and every field the scheduler set
  kept)" now reads: its id and its place in the list are kept; its name, times, remark, EVERYONE on it and those three
  marks are written over the stored row from the input — the re-make owns the row's people, so a person the holder's
  stored day still carries under the row cannot show twice or linger. The bullet "A ROW THAT CAME FROM AN INPUT IS ONE
  ROW, A WHOLE COPY OF THE INPUT", below, is the rule as built.)*
- *(SUPERSEDED 12 Oct 26 by the one-rule build — `[ALL-AVAIL-AS-MEMBER]` steps 2 (b) and 6; owner D755, D756, D759:
  what this bullet describes no longer exists. An input is ONE stored record with the list of its people and its row
  is ONE ground row; there is no entry mark and no "rows drawn as one". `srcg` is not written (an old row's is dropped
  at its next re-make), `engine/inputentry.ts` and `state/inputgroup.ts` are removed, `groundGroups`,
  `entryPeopleOnce` and `carryOilRefusal` are gone, and `placeRequestRow` only puts a row at the end of its day. What
  replaced it: the bullet "A ROW THAT CAME FROM AN INPUT IS ONE ROW, A WHOLE COPY OF THE INPUT", below. The text is
  kept as the record of the build of 11 Oct 26.)*
  **The rows of one shared input are known as one entry, and kept together — in the view (`[GROUP-INPUT-ONE-ROW]` step 3,
  11 Oct 26; owner D661, D735; D450).** A shared input stays one record a man and one ground row a man; every reader of a
  row goes on reading one man's. What a request writes on its row gains a seventh field for a record of a shared input
  only — `srcg`, the entry's identity (`engine/inputentry.ts entryIdOf`: the group's id and a hash of `sharedKey`, the
  very test `state/inputgroup.ts entriesOf` groups by) — and that record's `srcv` carries it, so its row is re-made when
  ANY shared field moves. An ordinary request's row and `srcv` are byte for byte what they were.
  `engine/grouprows.ts groundGroups(day)` says which rows are drawn as one: same non-empty `srcg`, from a request, not
  `kept`, and CX with its reason, red box and information-only alike — read off the ROWS, never the live input; the lead
  is the first member in the day's display order. ONE helper puts a request's new row on its day
  (`engine/overlay.ts placeRequestRow`, used by a landing on read and by `slots.ts acceptInput`): at the end, or — where
  its entry already stands there — straight after the last of its rows, taking their CX, red box and information-only.
  Accept's put-back of a row an ISSUED version held runs first and is untouched (no reorder waiting). **A shared
  input's row keeps its own man in its name box:** whoever stood there when the request became part of a group (a
  placeholder, a scheduler's man) moves to that row's extras, never dropped — and a man among a member row's extras
  who is himself one of the input's people, with his own row that day, comes off the extras (D271), a scheduler's
  refusal of his OIL copied to his own item (`entryPeopleOnce` / `carryOilRefusal`; only a refusal, only where he has
  no decision there). An armed place whose row moved under it is put down (`state/view.ts armedRowKey`, asked by
  `state/holderbase.ts rederive`). A day template takes one row for each row as drawn (`engine/daytpl.ts`). Pins:
  `engine/grouprows.test.ts`, `state/grouprow-entry.test.ts`.
- **A request's row: its name, its two times and its remark are the request's (owner D739, D740 — built 11 Oct 26:
  "The scheduler changes the input entirely from the original on the schedule"; for a one-man request, "Yes - same
  rule").** Until this build those four boxes of a request's row on the Ground Programme were the scheduler's own layer:
  typing there changed the ROW, the request and the Inputs calendar kept what was filed, and the member's next edit
  wrote over the scheduler's words (`[REQ-ROW-OWN-BOXES]`). Now every writer of a typed box asks ONE door first —
  `ui/reqrow.ts reqRowText(path, text)`: the week's focus-out, the board's change, `state/store.ts writeText` (through
  `HOOKS.reqRowText`) and the probe bridge. Its three answers: `'none'` (not a request's box — written as before),
  `'saved'`, `'refused'` (nothing saved; the box heals; never on to `txtSet`). A time or a remark goes through the body
  the Personal Inputs boxes use (`ui/inputedit.tsx setInpField` — a time typed alone fills the other end, a time
  CLEARED makes the request all day); a name becomes the input's own title, as typed (`setInpTitle`, through `titleOf`
  — the kind's own name is no title). ONE input command: one Undo step, one history line in the scheduler's name, the
  filed value in its "from"; the row is then re-made by the rule above (its id, place, people, CX, red box and
  information-only kept — D468, D46). *(Since the one-rule build, 12 Oct 26 — D755, D760: the row's people and those
  three marks are no longer "kept" as the row's own; the re-make writes them FROM the input, with the name, the times
  and the remark.)* It is a schedule-side save: the late date stays (D741) and a Yes to the OIL
  question stays at what the new hours give (D739 reading 4). WHOSE a box is, is one predicate —
  `engine/overlay.ts requestOfBox(day, row)`: the request, when the row is its standing row, not `kept`, the request not
  taken off and not read-only. **The belt:** `engine/slots.ts txtSet` refuses a write to `prog` / `str` / `end` / `rmks`
  of such a row (false, no mark) — so no forgotten door can leave the schedule and the request apart. A hand-built row,
  a `kept` row, a row whose request is gone or taken off, and a read-only request's row are written as before.
  `[REQ-ROW-SELF-CLASH]` went with it: times typed on an all-day request's row make the REQUEST timed, so its man is not
  flagged against his own row. On a day not yet published the typed box leaves no change mark of its own (reading R9):
  the change is the input's. Pins: `ui/reqrow.test.tsx`; `state/p6c-requestonread.test.ts` (two cases rewritten to the
  ruling).
- *(SUPERSEDED 12 Oct 26 by the one-rule build — `[ALL-AVAIL-AS-MEMBER]` steps 2 (c), 3, 4 and 6; owner D755, which
  widens D734 to EVERY input's row and sets D745 aside; D762, which leaves D738 and D744 nothing to ask; D760. The
  door described here, `ui/grouprow.ts`, is removed with all its bodies (`groupPut`, `groupTake`, `groupLeaveTo`,
  `groupMove`, `groupRetarget`, `lineOf`), and so are `sharedRowOf`, `commitGroup`, `entryOilAnswer`, `leavingNote`
  and the belt `sharedSeatBar`. What is true now is the bullet after this one. Still true of what follows, under its
  new names: a real person put on the row is added to the input and one taken off leaves it; the last one is not
  taken off that way; a typed box on the row is the input's (D739, D740); on the Unavailable list a typed box changes
  one man's part (D737 — replaced by D2777, not built: one row there too, medical excepted, [COMBINED-INPUT-ROWS]); the window opened from the row is the input's (D748); a save from the schedule never makes
  an input read late (D741). No longer true: a one-person request's row being "untouched by door and belt" (D18,
  D470); a placeholder being "the row's own" and leaving with a man (D46, D745); a man added being given an OIL answer
  of his own or asked for one (D738, D744); a mark set "alike on every member row".)*
  **On a shared input's row the pucks are the input's people — a hand on the one row changes the input (owner D734, D735,
  D738 as D744 narrowed it, D739, D741, D745 — built 11 Oct 26, `[GROUP-INPUT-ONE-ROW]` step 5).** Underneath, the one
  row is a row a man; what a hand does to it is decided at ONE door, `ui/grouprow.ts`, asked before any write of a
  person to a ground row (`ui/drag.ts applyDrop`, `state/view.ts placeArmed`, the right-click in `ui/Shell.tsx`,
  `state/store.ts writeSlot` / `writeFill` through `HOOKS.groupRow`, the probe bridge). A shared row is one predicate —
  `engine/overlay.ts sharedRowOf(day, row)`: the row carries `srcg` and is its request's standing row (`requestOfBox`);
  a shared input keeps its group down to one man (reading R3). A puck is one of the input's men when it stands in a
  member row's own name box; anything among a row's extras is the row's own (D46, D470).
  - **A real person put anywhere on the row is ADDED to the input** (`groupPut` — the entry's own command,
    `commitGroup`, as a schedule-side save): the seat he came from keeps him (R4); already in it, refused — "Tally is
    already on this input" (D271). Inside the same command, on HIS record alone: **his OIL** — `entryOilAnswer(rows)`
    over the days the question is about: `'same'` (everyone carries the same answer) → a copy of it, no question;
    `'none'` (nobody answered) → none, the question stays with whoever filed it; `'differ'` → none, and the question
    opens at once on HIS record for his answer alone (`pops.ts OILOWN`; the editor's `own` sheet, which closes the
    dialog with it) — nobody else's answer is touched; **his late date** — the earlier of today and his input's own
    deadline, so he never reads late for having been added from the schedule (D741).
  - **One of the input's men taken off the row leaves the input** (`groupTake`: dragged to nowhere, right-click, a
    blank written). **Dragged onto another place, he leaves the input and is put there in ONE command**
    (`groupLeaveTo`): the place is written INSIDE the input command, a place that refuses him throws and leaves him in
    the input, the man already there comes off (nobody is swapped INTO the request), and the place is remembered by
    its row's id and named again after the command (his old row has gone and rows below moved up) for the landing
    flash and the "is he busy" question; the caller makes no second schedule write. **Onto ANOTHER shared input's row
    he MOVES** (`groupMove`, asked by the drop before the target's own door — Fable's read, F1): out of the first
    input and into the second in one command, never in both; the last man, and a man already in the second, are
    refused whole. **The LAST man is not taken off
    that way** (R5) — "Ranger is the last person on this input — use ✕ to take it off the programme, or delete it in
    its own window".
    *(As of the one-rule job's check, 12 Oct 26: the sentence names the act, not a button — "… is the last on this
    input — take the input off the programme, or delete it in its own window" — `ui/reqdoor.ts leave`.)*
  - **A placeholder (ALL / ALL AVAIL) aimed anywhere on the row is the row's own:** re-aimed at the lead's "+ add"
    (`groupRetarget`), never a man's place. **It leaves with the member whose row carries it** (D745; kept so for now by D750, 11 Oct 26 — his idea of letting "Several people" take ALL AVAIL / ALL, so the puck is one of the input's own people and tied to no man, is PLANNED after this job merges: `OUTSTANDING.md` `[ALL-AVAIL-AS-MEMBER]`): the door says so
    to whoever did it ("ALL AVAIL came off Range safety brief with Ranger — drop it on the row again if it still
    applies"), and the removal's own line of the change history says "ALL AVAIL came off his row · switched off on it:
    Bane, Comet" — handed in as that line's reason by every door that takes one man out of an entry that goes on
    (`ui/inputedit.tsx leavingNote`: `commitGroup`'s people taken off, `removeInput` on a record of a shared input); a
    read of the week on screen. Undo of the removal brings the puck and every switch back.
  - **A box typed on the one row, or on the one line under Personal Inputs, is the ENTRY's** (D735, D739):
    `setInpField` / `setInpTitle` save every record alike through `commitGroup(…, { sched: true })` when the input is
    an activity kind not filed under Unavailable whose entry holds more than one record. **On the Unavailable list a
    typed box changes that one man's record, as built (D737, R7).**
  - **The row's buttons act on every member row in one press, one Undo step** (`ui/board.ts`): ✕ takes every member's
    request off the programme; CX (one question, one reason), the red box and information-only are set alike on each —
    read BEFORE the mark is made, because the rows are one row only while those marks are alike. Under Personal Inputs,
    Undo / Accept / "→ Unavail" act on every record of the line (`ui/grouprow.ts lineOf`, `ui/interactions.ts`).
    **A drag of the row moves all its rows together** (`engine/reorder.ts moveGroundRow` — a whole permutation; a drop
    after a one row lands after its LAST member). **The LATE mark** of the row or the line shows while ANY of its live
    records is late and shown, and a tap hides or restores it for all of them (`ui/html.ts lateMates`).
  - **The dialog opened from the row or the line is the entry's** (`ui/inputedit.tsx`, `picker` — and his own rule since
    D748, 11 Oct 26: "Shouldn't it be the same? That it shows multiple inputs to edit from there"): its people in the
    picker, Save the entry's one command, Delete "for all", its OIL lines counting every man. Its dates stay not
    editable there. It is the input's own window: it never passes `sched`, so a save there moves the late date as
    any window save does (D742 reading 3).
  - **The belt** (`engine/slots.ts sharedSeatBar`, asked by `setSlotVal` and `fillSlot` above the mark): a write of
    anything to a shared row's name box is refused, and so is a REAL person on its "+ add"; a placeholder on "+ add"
    goes to the extras. The extras' own places, a one-man request's row (D18, D470 — untouched by door and belt), a
    `kept` row and a read-only request's row are written as before. And a swap never carries a real man back onto a
    shared row: from one of its extras' places the puck simply moves.
  - Pins: `ui/grouprow-hands.test.tsx`; `ui/groupeditor.test.tsx` (the dialog, the one-man question);
    `leavewar/groupwrite.test.ts` and `ui/batch2.test.tsx` (three cases rewritten to the ruling, each saying so).
- **A row that came from an input is one row, a whole copy of the input — and an input is one record with the list of its
  people (owner D755, D756, D759, D757; D753, D760, D762, D763 — built 12 Oct 26, `[ALL-AVAIL-AS-MEMBER]` steps 1 to 4
  and 6; the plan and its build record: `superpowers/plans/2026-10-11-one-rule-plan.md` §4, §10).** It replaces the two
  superseded bullets above for EVERY input's row, an input of one person included.
  - **The record.** `INPUTS` holds one record an input: `people` — its list, in the order they joined, each entry
    `{ p, by?, at?, mod?, h? }`, `p` a PEOPLE id or a placeholder (`allavail` / `all`) — with ONE `oil` answer, ONE
    filing (`acc`) and the scheduler's marks. A record saved before the build carries `person` instead and reads as a
    one-person input for ever (`engine/inputs.ts peopleOf`); nothing stored is converted (D56). Every body about THE
    INPUT asks the accessors there — `peopleOf`, `namedOf`, `placeholderOf`, `idsOf`, `leadOf`, `onlyNamed`, `holds`,
    `entryOf` — never `.person`. What one record may hold is ONE body, `shapeProblem` (with `placeholderProblem`), held
    at the save boundary for every command, an Undo's restore included (`state/store.ts`): at least one entry, nobody
    twice, at most one placeholder.
  - **The rules about one man's day still read one line a person** — as a DERIVED view, never stored copies:
    `inputLines()` / `inputLinesOn(dt)` (frozen; a write to a line throws), memoised for a read-only pass by
    `inputReadPass`. A placeholder makes no line. Which file reads lines, which reads the record and which writes the
    list is pinned by `engine/inputs-readers.test.ts`. The screens that DRAW one row a person (the Unavailable list,
    the lists) read `facesOf` / `facesDrawn` — a placeholder has a face.
  - **The row** is written whole by `engine/overlay.ts requestRowFields`: the first to join in the name box, the rest
    under it (`more`) in the order they joined, and a copy of `cx` / `cxr` / `flag` / `info` only where set. `srcvOf`
    hashes all of it under a build mark, so every row made before the build is re-made ONCE at its first read — and
    whoever stood on an old request's row without being in its input comes off, as does a mark that stood on the row
    alone (stored demo rows only — D56; the plan's readings R6, R23). `engine/grouprows.ts rowPeopleDrawn` is the one
    answer to "whose pucks, in what order" — the named people A to Z, then the placeholder; `inputRowSeveral` says
    which rows the week, the board and the peek draw through it. `canonical.ts placeOf` treats the people of an
    input's row as ONE list place.
  - **The door — `ui/reqdoor.ts`** (asked, before any write of a person to a ground row, by `ui/drag.ts applyDrop`,
    `state/view.ts placeArmed`, the right-click in `ui/Shell.tsx`, `state/store.ts writeSlot` / `writeFill` through
    `HOOKS.inputRow`, and the probe bridge). WHICH row is `engine/overlay.ts requestOfBox`. Its answers are `'none'`
    (not an input's row — written as before), `'done'` (the INPUT was changed in ONE command; the caller writes
    nothing) and `'refused'`. `rowPut`: a person put anywhere on the row JOINS the input; put on the puck of the
    input's ONLY entry he REPLACES him (D755 (2)) — who filed it passes to whoever did it only where the man replaced filed it (`perms.ts filerAfter`), the OIL answer is voided
    and asked again, and dragged from a seat elsewhere it is a swap in the same command; already in it, refused
    ("Tally is already on this input"). `rowTake`: a puck taken off LEAVES the input; the last is refused ("Ranger is
    the last on this input — use ✕ to take it off the programme, or delete it in its own window").
    *(As of the one-rule job's check, 12 Oct 26: the sentence names the act, not a button — "… is the last on this
    input — take the input off the programme, or delete it in its own window" — `ui/reqdoor.ts leave`.)* `rowLeaveTo`:
    dragged to another place, he leaves and is put there in one command. `rowMove`: dragged onto another input's row
    he moves, never in both. Every save there is a schedule-side one (D741).
  - **ALL AVAIL / ALL is one of the input's people (D750, D753, D755 (4) — step 3).** Put anywhere on the row it joins
    and never replaces anyone; a named person put on its puck joins beside it; it STAYS when anyone else leaves
    (D745 is set aside — nothing comes off with a man); alone it is the last. Where it cannot apply the input's own
    save refuses with the one body's sentence: "ALL AVAIL is for one day", "ALL AVAIL is for Training, Meeting,
    Appointment, Duty, Event and Other", "This input already has ALL AVAIL" (a second one, or ALL beside it); a named
    person on a Personal input — "A Personal input is one person's own".
    *[CORRECTED 12 Oct 26 — D776, D778: a Personal input is the same as an Event for everything about people — it may hold several people, and ALL AVAIL / ALL on a one-day one; "A Personal input is one person's own" is refused nowhere; the kinds' sentence reads "ALL AVAIL is for Training, Meeting, Personal, Appointment, Duty, Event and Other". It is still not work: no OIL question, nothing earned.]*
  - **OIL at the add (D755 (1), D762):** the person added follows the input's ONE answer and nothing is written for
    him. Where the input asks for a day and has no answer the question opens at once, for the INPUT, for whoever
    added him (`ui/inputedit.tsx askOilIfPending`); where the answer is No the note ends "— not counted for OIL".
    The rule the credit applies is in §OIL ("One answer for everyone in an input").
  - **The marks (D760 — step 4):** the board's CX, red box and "information only" buttons ask `rowMark` on an input's
    row — one command, one Undo step, the mark written on the INPUT (`cx` true, `false` once un-cancelled; `cxr` only
    while cancelled; `flag`; `info`) — and write a scheduler's own row exactly as before. Only a scheduler:
    `state/perms.ts inputBreach` refuses a member's command that changes a mark, on his own input too. A cancelled or
    information-only input is SILENT — ONE answer, `engine/inputs.ts inputSilent`: the rules' gate (`inputFlags`), the
    cross-week reads (`events.ts inpShow`), the seven-day run (`weekctx.ts`), who is kept out of an ALL AVAIL crowd
    (`leavewar/sync.ts availableFor`); and OIL's standing reads the input's own marks first (`oilev.ts
    landedStanding`), for every day it covers. So its people are free again and it earns nobody OIL — filed under
    Unavailable too (readings R24, R25). There is no engine belt for a mark: a raw one on the row is taken away at the
    row's next re-make. **Not built yet:** how a cancelled input LOOKS on the Inputs calendar, and the bell's notice
    to its people, wait for his look at a picture (the plan's §8, Q2–Q4).
  - **The belt — `engine/slots.ts inputSeatBar`** (asked by `setSlotVal` and `fillSlot`): a raw write of ANYTHING — a
    person, a placeholder, a blank — to the name box, a place under it or the "+ add" of a row `requestOfBox` answers
    for is refused. A row nobody filed, a `kept` row (an older save's), a row whose request is gone or taken off the programme
    and a read-only request's row are written as any ground row is; so are the re-make, a landing, Accept, a load, a
    day template, Undo's restore, a delete's strip and a rename.
  - **Who is in an input is changed by whoever filed it, anyone named in it (D4760) or a scheduler;** anyone in it may
    always take himself out, and nobody else puts himself in. The list's own writes are `engine/inputown.ts` (`toPeople`, `putPerson`, `takePerson`, `swapPerson`,
    `ownInputOf`) and its one saver `ui/inputedit.tsx commitInput` — which calls `commitInputEdit` / `commitNewInput`
    for what the input SAYS. Leaving is a holding of its own: `hand` moves on and `leftAt[him]` says where; put back
    in, his entry's `h` says it and the stamp is dropped.
  - **One man's part of an input that holds several** (a box typed on his own Unavailable row, sick leave cutting his
    share of a shared leave, a delete's or a posting's trim of his dates) first gives him an input of his own in the
    same command — `ownInputOf`. His row under Unavailable is addressed `iu:<iid>~<person>` (`inputs.ts iuTail` writes
    it, `engine/keys.ts iuParts` is the one parser); a puck dropped on it (`reassignInput`) replaces HIM in the list.
  - **The scheduler's OWN rows (not from an input) are untouched:** a placeholder there earns by default (D43), may
    stand twice (D278), and a CX, red box or "information only" is the row's.
  - Pins: `engine/onerecord.test.ts`, `engine/phmember.test.ts`, `ui/reqdoor.test.tsx`, `ui/phmember.test.tsx`,
    `ui/inputmarks.test.tsx`, `ui/inputmarks-scenarios.test.tsx`, `leavewar/onerecord-write.test.ts`.
- **`dayOff` stays narrow — off for the WHOLE day.** It also feeds the
  day-info "off" tally and the palette's struck-through rank, and a man on AM
  leave is not off for the day. **Known, deliberate consequence: a half-day
  absentee is no longer counted in that tally.**
  `dayAway(d)` builds `{all, tw}` in one pass (whole-day set, timed windows by
  person); `dayOff` is `.all`. One pass because the palette asks about sixty
  people.
- **Timed absences join `availByWave`'s existing per-wave overlap**, the same
  one it runs for tasking — one overlap rule, not two that can drift. Two
  holes in that path are closed and pinned: the untasked fast path (a man
  whose only commitment is a timed absence would read free in every wave), and
  its inverse on a **non-flying day**, where with no bands to bucket into he
  must stay in `anyWave` or vanish from the strip.
- **A man only standing by is free in the day's figures (owner D2858, 26 Nov 26).** That "the day's figures" takes in
  "Free all day" and the free-crew strip, as well as "Aircrew tasked", is the agent's reading. All three read `dayTasked`,
  whose `standbyFree` is on by default: an AVALON or BB row that does not fly tasks nobody (an SC SPARE never did), nor does
  that standby's desk while no row of its kind flies that day. A row that flies, and its desk, are tasks as before (D1120,
  D1997). A man not free all day and not away all day is judged wave by wave: `availByWave` asks `personBusy(d, id, true)`,
  so standby hours close no wave (D2065) and a man standing by with half a day's leave is offered in the waves clear of it,
  as anyone with that leave is. That a man with a sim as well, so tasked, is offered in the waves clear of the sim is the
  agent's reading too. (The strip draws no SANS man, whatever `availByWave` answers.) **Not asked for `standbyFree`,
  `dayEngaged` holds a man on such an AVALON or BB row or desk, but never an SC SPARE whose row does not fly;
  `personBusy` gives the standby hours of all of them, that SPARE's too.** The ALL AVAIL crowd (`leavewar/sync.ts
  availableFor`) reads both that way until [ALL-AVAIL-STANDBY] is built (D2614). Pins:
  `engine/figures-standby-free.test.ts`, `engine/rulesfirst-2-standby.test.ts` W21, `ui/figures-standby-drawn.test.ts`.
- `palette-html.ts`'s `offReason` takes the same `awayAllDay` filter, or a man
  carrying both an all-day and a half-day absence can have the half-day named
  as the reason his whole day is gone.

### Absences across noon, midnight and the new year

**A morning absence does not free a sortie that starts walking before noon.**
The flying window is padded to the step because that is what the validator
judges against: Monday's first VL takes off 12:40 and steps at 11:40, so AM
leave to 12:00 still bars it. Correct, and worth knowing before it is reported
as a bug. The levers if it ever needs changing are the AM boundary or the step
padding — never a picker rule that disagrees with the warning list.

**The overnight tail is checked on both sides (owner, 11 Aug 26).** An
overnight window's part past midnight is judged against TOMORROW's inputs —
in the validator through `day.input`'s shifted append (see §Validation, the
midnight tail) and in `slotBar` through the same filter chain run over the
next day's inputs, so neither gate is stricter than the other. The bar
reason carries "(tomorrow)" so a scheduler can see which day the absence
lives on, "(yesterday)" for the backward half — a slot whose window opens
before minute 0, which is what a small-hours take-off does — and
"(overnight)" for an absence typed ACROSS midnight yesterday, whose second
half lands on today's early minutes without today's slot ever going
negative. That last one is checked WITHOUT the all-day shortcut the other two
use: an ordinary all-day absence yesterday says nothing about today.

**An absence may cross midnight** (owner, 11 Aug 26). 22:00–02:00 is a real
thing to be down for, and a duty row, a sim box and a night sortie have all
rolled that way since the port. Personal inputs were the one row type left
out: both entry paths refused an end before the start, and `mapInp` was the
one event build that did not roll its window, so such a record matched
nothing even if it arrived another way. `inpWin` is now the single place an
absence's window is read — `events.ts` and `slotBar` both go through it — and
only a zero-length window is refused on entry. The cost of the roll is that a
transposed 09:00–08:00 becomes a 23-hour absence rather than an error, which
is the same trade every other row type already makes.

**A leave may cross the New Year** (owner, 12 Aug 26 — "Ok do it"). Dates are
stored as `Mon D` labels, and the label leaves the LOADED week's year implicit
so an ordinary date reads `Jul 14` with no clutter. A date in any other year
keeps its year in the label — `Jan 3 2027` — so a span running `Dec 28 → Jan 3`
is stored, sorted and covered correctly. `dateOrd` reads the year back
(`year*10000 + month*100 + day`, defaulting the year to `baseYear()`, which is
CURWEEK's year), so the end sorts AFTER the start instead of behind it, and
`inputCoversDate` covers every day between across the boundary. `fmt`/`unfmt`
(ui/inputedit.tsx) are the one pair that attach and strip the year; the SEED
`INPUTS` and `DATES` stay yearless, so the reference-parity push is untouched.
Before this, a yearless `Jan 3` sorted as 103 behind `Dec 28` at 1228, so a
new-year leave covered nothing, blocked nothing and vanished from the Inputs
table — it was refused outright until the year went into the label. What is
still refused at the write path is a GENUINELY backwards range (an end before
its start in real time); the calendar cannot make one, but `commitInputEdit`
guards it anyway, the same as every other malformed value.

### Every input is anchored to a real year

**Every input is ANCHORED to a real year** (owner, 24 Aug 26 — "What if
another year has the same day and date … fix it very carefully"). The
implicit-year convention above left a bare label meaning "this label, in
whatever week is CURRENTLY loaded": an input filed for `Jul 13` of 2026
covered — and auto-landed on — Jul 13 of any year the continuous week scroll
reached, and the New Year-spanning week's own bare January labels resolved to
the wrong year, so the very leave the 12 Aug entry describes never covered the
January days of the week it was filed on. Three parts, one convention:
- every input carries **`yr`**, the loaded year its bare labels were written
  under — stamped at boot for the seeds (`initStore`), by every creation path
  (the Inputs page add, both board + Adds, the Leave War mint), and
  RE-stamped by `commitInputEdit`, whose `fmt` re-derives the labels against
  the current year. `dateOrd(lbl, fb)` takes it as the bare-label fallback;
  a row with no `yr` (a probe, an old snapshot) falls back to `baseYear()`,
  exactly the old behaviour. `inpKey` carries `yr` as its last segment so
  same-worded rows a year apart never share an edit address.
- `inputCoversDate` resolves BOTH sides to real dates (`dateOrd` each way)
  — its single-day arm was bare string equality, the exact site of the
  cross-year match — and `dateIx(lbl, yr)` replaces every
  `DATES.indexOf(inp.date)` so the auto-land pass plants by date value,
  never by words.
- `weekLabels` (weeks-data.ts) labels a day outside the loaded week's own
  year WITH its year (`Jan 1 2027` on the week of Dec 28 2026) — the same
  convention `fmt` already followed — and the two cross-year label caches
  re-derive under the current year (`weekctx`'s bundle cache is keyed by
  loaded year; `stashDays` re-labels a stashed week's days on every read).
The seed `INPUTS`/`DATES` literals stay untouched (the boot stamp is
boot-only, invisible to the parity harness). Pinned in
`engine/crossyear.test.ts`.
**The date resolution is MEMOISED, and only its pure halves** (25 Aug 26 —
profiled at a year-plus of inputs, `dateOrd`'s label parse and the
`baseYear()`→`weekStartISO()` chain were ~80% of every validate/loadWeek
pass, because every `inputCoversDate` re-parsed the same handful of labels).
`dateOrd` caches the label PARSE only (a given string always parses the
same; capped map); `baseYear` caches its year keyed on `CURWEEK`, so a week
change re-derives on the next call. The year FALLBACK (label year → row
`yr` → `baseYear()`) still resolves per call — the memo cannot serve a
stale year, and no `INPUTS` data is cached anywhere. Anti-staleness pins
live in `crossyear.test.ts` ("the date memo never serves a stale year").
Whole-list scans over `INPUTS` remain O(N) by design — cheap now per item;
a by-date index belongs to the future shared-database work, not before it.

### Double bookings, the busy check, one place per row, duplicate accepts

**Two sorties at once are a CONFLICT, not a turn** (owner, 11 Aug 26).
Sortie-vs-sortie is excluded from the double-booking loop because two
back-to-back legs overlap the moment the step and dekit pads are added, and
would otherwise ring on every legitimate tight turn. That exclusion also
swallowed the case where a man is genuinely airborne twice at once: it
surfaced only as the amber tight-turn advisory, carrying a NEGATIVE minute
count. The line between the two is the AIRBORNE window (`to..ld`), never the
padded one — an overlap there falls through to a hard `DOUBLE_BOOK`, and the
tight-turn advisory is suppressed when the gap is negative. Two seats on one
line share a label, so that message names the man and the line instead of
reading "VL BFM & VL BFM clash".

**The picker asks "is he busy at THIS hour"** (owner, 11 Aug 26). `slotBar`
checks the day's events against the slot's own window for every key, not only
a standalone SC shift, excluding the seat being planned into (`slot`/`key` on
each event, normalised by `selfKey`) so a swap is silent. Every kind of event
counts, because every non-shift overlap the validator finds is a hard
`DOUBLE_BOOK`; a standby spare is exempt, being deliberately free. It is
ADVISORY, like every other bar here — `barDrop` toasts and the drop still
goes through.
**Seat and event are compared as ROWS, and a drag also excludes the seat he is leaving** ([CROWD-SWAP-SAYS-BUSY],
26 Sep 26). `selfKey` is `engine/keys.ts seatRow`, the one "which row is this" shape: a person's place (a crowd seat
`a:0.2.1`, an extra `g:0.3.x0`, a sim seat or pax, an append box `…+`) and an event's key (the row, `a:0.2`) both come
out as the row. Its programme trim used to take the last number off ANYTHING `a:`-shaped, so the row `a:0.2` came out
as `a:0` — a man swapped or moved inside the crowd he was on was "already on" his own row, and arming a crowd's
"+ add" excluded every programme row of the day (a man booked on another programme row at the same hour was offered as
free while the list raises the clash). And on a drag, the seat he is dragged FROM (`fromKey`) is excluded too, as the
SC and AVALON walks already did: the hover describes the week after the move. The validator's "the seat he is
leaving" (`crossDayIfPlaced`'s his-only-event test, `restIfPlaced`'s strip, below) compares through the same
`seatRow`. Pins: `crowdself.test.ts`, `runtrace.test.ts`.
**One man, one place on a row** (the walk of the same batch, W3, 26 Sep 26). Fixing that trim silenced the only voice on
putting a man onto a row he ALREADY stands on (a crowd, a desk's or a ground row's extras, a sim's seats): Ranger dropped
from the crew list onto Reaper's puck in the crowd Ranger was in replaced Reaper with a second Ranger, and on `main` the
accidental busy words had warned. `slotBar` now asks it on purpose, before the busy scan: he stands on this row
(`slots.ts rowPlaces`) at ANOTHER place than the one asked about, and not the place he is dragged from → the busy
check's own words with " · not added twice" ("already on FLIGHT SAFETY STAND-DOWN 08:30–09:00 · not added twice"). A
"+ add" key is a NEW place; a caller asking AFTER a write names the place the fill landed on (`slots.ts lastFilled` —
`drag.ts` and `view.ts placeArmed`), or every ordinary add would read as a second copy; a crowd's or a sim box's bare row
key names no place and is left to the busy scan. **REFUSED since D271 (owner, 27 Sep 26 — "Q1 refused"), no longer
advisory:** the one question is `avail.ts rowTwice` (slotBar returns its sentence, so the drag caption and the crew list's
struck line say it before the drop), PREFLIGHTED at every door before anything is written — `drag.ts applyDrop` (a crew-list
drop on a place or a "+ add" cell, a move from another row, BOTH ends of a swap) and `state/view.ts placeArmed` (an armed
place, an armed "+ add"; the slot stays armed) — with `fillSlot` returning `false` as the belt behind them (never
`setSlotVal`: a swap inside one crowd is two writes). It NARROWS "everything plants, warning after" (13 Aug 26) for this one
case. Left as they were (his readings): a man on two DIFFERENT rows is only warned; a swap of two men inside one crowd is
no second copy; a placeholder (ALL, ALL AVAIL) is not a man and is not held to it (confirmed, D278); and one man in FCP
and RCP of one jet stays the red "two events at once" warning — a flying line is not one of these rows (D276, 27 Sep 26). Pins: `engine/crowdself.test.ts`,
`ui/rowtwice-refusal.test.tsx` (every door, a break test each). **And the SC shift-window scan reads the seat he is dragged from too** (W3): a MAIN man dragged to
another MAIN seat of the same shift was captioned "inside this shift" about the shift he was leaving.

**A second accept that would mint a duplicate content key is refused.**
`inpKey` is `person|date|type|start` and content keys are not unique;
`acceptedDay` and `unacceptInput` both resolve a row by the first match, so a
second row carrying an existing key would make the link ambiguous. The caller
reports which refusal it was — the type is never accepted, or the key is
taken — because saying the wrong one is its own bug.

## SANS Availability (owner, 14 Aug 26)

SANS aircrew (`p.san`, the 11 seeded `SANS_IDS`) can file POSITIVE
availability — "I can fly / sit an OFT / sit an AMT, optionally only within
these hours" — through a new input type, `'SANS Availability'`
(`INPUT_META`, `grp:'sans'`, appended after `Other` so the order every
existing pin walks does not move). `grp:'sans'` earns the type two things for
free: it stays inside `isUnavail` (the Accept-refusal and "no Accept
controls" callers are exactly right for an offer too — see §Accepting a
personal input below) and stays out of `isPersonal` (it is not a Ground
Programme candidate). `local:true, ground:false` so it behaves like an
on-island commitment for `canSpare`/the Ground button; `work:false` because
filing this says nothing about a non-flying tasking; `half:true` since the
14 Aug 26 rework — the record rides the standard All day / AM / PM / Custom
template like any leave input (it shipped hours earlier with three per-event
windows, which the owner could not clear on a phone; see the rework note
below).

**Record shape** (`inputs.ts`; REWORKED 14 Aug 26, same day it shipped —
owner: one timing, the standard template, and per-event time fields a phone
could not clear): an ordinary INPUTS row whose OWN standard
`allday`/`half`/`s`/`e` fields carry **one** offered window, with `sans`
reduced to flags — `{ f?: true, o?: true, a?: true }`, `f`/`o`/`a` for
Fly/OFT/AMT (`SANS_KEY` in `avail.ts`), absent meaning not offered. The one
window applies to every ticked event. No migration for the old per-event
`{s,e}` shape — **CORRECTED 17 Sep 26:** INPUTS are NOT session-only (they persist on a
built site — one row per request, `inputs/<iid>`, since 30 Sep 26; CLAUDE.md §Architecture rules "WHAT ACTUALLY PERSISTS"). The
reason there is no migration is the owner's dev-phase rule (pre-promulgation demo data —
reset, don't migrate; `storage/reset.ts` SCHEMA_VERSION), and the seed carries zero SANS
records. `sansAvailOn(id,dt)` is the one place that finds the record covering
a day and returns the WHOLE row; `sansWindow(rec)` reads the window off it
(`allday`→[0,1439], `am`→[0,720], `pm`→[721,1439] — the same halves
`HALF_AM`/`HALF_PM` write — and a thin record reads whole-day, the same
answer `inpWin` gives a thin absence). A custom window with **end before
start** is an overnight offer (22:00–02:00), a shape the write path permits
for every half-day type: `sansWindow` **rolls it** the way `inpWin` does
(`e<s → e+1440`, so [1320,120]→[1320,1560]) — before that fix `sansGate`
could never read a night slot as covered. `sansLetters(rec)` prints the ticked
events (`F/O/A`, fixed f/o/a order); `sansBadge(id,dt)` is letters plus the
window (`F/O/A`, `F/O · AM`, `A · 08:00–12:00`). All four live in
`inputs.ts`, not `html.ts`, because `palette-html.ts` imports from `html.ts`
and an html-side helper would cycle.

### How an offer is judged: the gate, the picker and the advisory

**`sansGate(id,dt,domain,s,e)` (`avail.ts`) is the one judge** every
consumer — `slotBar`'s grey-out, the validator's advisory, every badge caller
— asks, so the rule cannot drift between a picker that agrees with itself and
a warning list that doesn't. `domain` is `'fly'|'oft'|'amt'`; `s`/`e` are the
SLOT's own minutes-from-midnight, exactly what `slotRules` already computes —
for a flying seat the front edge is `sansStart`, the in-time anchor (owner,
26 Aug 26; see the `SANS_AVAIL` paragraph below), for a sim the box's own
written hours. Five statuses:
- `'na'` — not a SANS person at all; nothing to ask.
- `'none'` — SANS, but no record filed for the day.
- `'not-offered'` — a record exists but this event's box is unticked.
- `'ok'` — the record's one window covers the slot. **An all-day offer
  short-circuits to `'ok'`**, so it covers a slot whose window crosses
  midnight — a night sortie landing after 00:00 (`slotEnd>1439`), an SC
  night shift (…07:00), a small-hours take-off (`slotStart<0`). Without that
  short-circuit the day-bounded `[0,1439]` window failed containment against
  those and wrongly read "available 00:00–23:59 only", on the picker AND as a
  persistent advisory. A half/custom offer that genuinely does not reach past
  midnight still reads `'window'`.
- `'window'` — offered, but only a window narrower than the slot; the gate
  carries the offered window back as `.off` (`{s,e}` read from `sansWindow`,
  the same whichever event asked — one window serves all three).

**`slotBar` (`avail.ts`)** asks `sansGate` right after the four personal-input
absence checks and before the "already busy at this hour" check — an absence
outranks an offer question, and an offer question outranks a mere clash
elsewhere in the day. `domain` is read off the key: `r.simKind` for a sim seat
(`slotRules`' `s:` branch decodes it off `s:di.kind.ri[.seat]` — the kind sits
at `a[1]`, **not** `a[0]`, which is the day index; a bug that shipped this way
was caught writing `sansavail.test.ts` and is fixed with a comment at the
call site, see §Availability is time-aware for the "checked, not assumed"
standard this held itself to), `'fly'` for an unprefixed flying seat, `null`
for everything else — a duty post, a ground row, a programme item is
**never** SANS-greyed. **A spare-like seat is carved out too** (`!spareLike0(r)`
on the gate, the same flag the four absence blocks and the busy-at-this-hour
check already use): an SC SPARE aircraft and a whole AVALON/BB wave never
reach `day.fly`/`day.events` (`saExempt` / the standalone skip), so the
advisory below never raises against them — before the carve-out `slotBar`
greyed them while the warning list stayed silent, the exact picker-vs-validator
drift this gate exists to avoid. The three printed reasons: `SANS — no availability filed
for today`, `SANS — offered OFT only, not Fly` (what he offered, then the event armed — owner D2584 Q2, answering
D2575; two offered "SANS — offered OFT and AMT only, not Fly"; a record that ticks nothing keeps `SANS — not offering
Fly`; `avail.ts sansNotOfferedWhy`, pinned by `sans-offered-crew.test.ts`), `SANS — available
08:00–12:00 only` (domain-free since the one-window rework — the window is
the record's, not the event's). Nothing else in `slotBar` needed to change — the palette's
strike, the printed reason (`.no.haswhy`/`.rwhy`), the green eligibility
rings and both toasts all read `slotBar`, so grey-out was free the moment
this one function judged right.

**Standby lines and untimed sims (owner D2584, 25 Nov 26):** an SC, AVALON or BB row — MAIN or SPARE, flying or not,
timed or not — never asks a SANS man for availability: the crew list (`avail.ts slotBarNow`, `sansStby`), this
advisory (a `day.fly` entry with `shift` is skipped) and his reminder (`daySansSeats` skips a standalone wave) all leave
it alone (Q4, answering D2576, D2578). An OFT or AMT seat with no times strikes a man with nothing filed in the timed
words, as a flight with no times does (Q5, with D2573) — its extra places too (D2586). Before the times are typed, a man
whose filing does not offer the event ("OFT only" on a flight, "Fly only" on an OFT) is struck at once, "SANS — offered
OFT only, not Fly" (D2584 Q2; a filing ticking nothing keeps "SANS — not offering Fly"), as on a timed seat; one who
offered the event with hours stays plain until the times are
typed (owner D2585, narrowing D2573). Tests: `src/engine/sans-standby-sim.test.ts`, `src/engine/sans-notimes-offer.test.ts`.

**The `SANS_AVAIL` advisory (`validate.ts`) — amber, wears the `A` chip**
(owner, 26 Aug 26 — moved off `CP`, its launch chip: `CP`'s hover says a crew
*pairing* needs approval, which is not this man's problem; `A` is the
planned-against-what-was-filed chip, and its `CHIP_LABEL` entry now names the
SANS case — mirrored byte-identically into the reference's table by a
`refwin.ts` swap, though no seed-week day renders it). Built
per day from two check lists: `day.fly` (domain `'fly'`, window
**in-time→dekit** since 26 Aug 26 — owner: "SANS should consider IN TIME
till land plus 30 minutes for availability". The front edge is
`min(e.report,e.step)`: the wave's published in-time, or a typed SC B,
opens the window when it shows the crew earlier than the step / shift
start (a standby wave's typed lines never do, 23 Dec 26); no in-time published leaves the plain `e.step→e.dekit` pad, and a
LATER in-time can never shrink the occupied window — the same `min()`
guard `insOf`/`workSpan` put on crew rest. `slotBar` judges the identical
front edge: `slotRules` carries it as `sansStart`, computed off the one
shared clock body `seatIntime` (`events.ts` — SC-B precedence and the
limited midnight roll live there once, for `collectEvents` and the picker
alike). `slotStart`/`slotEnd` themselves did NOT move: absences and the
busy-at-this-hour check still judge the occupied step→dekit window)
and `day.events`' sim entries whose key matches
`^s:\d+\.(amt|oft)\.` (domain is the captured word, window is the event's own
`s→e`). For each SANS person on each check, `sansGate` decides; **`'not-offered'`,
`'window'` and, since his D2579 / D2584 Q3 (25 Nov 26), `'none'` raise**
`add('adv','SANS_AVAIL',...)` + `markRing(di,id,'adv')` + `markChip(di,id,'A')` (the amber "A", D2583).
The words: nothing filed "SANS: no availability filed for today. Planned on VL BFM (T/O 13:00)" — telling
nobody to file; the mismatch says what he offered, "SANS: offered Fly only today. Planned on …" (two:
"offered OFT and AMT only", D2584 2a, from `sansGate`'s `offered` and `sansOfferedWords`); wrong hours
"SANS: available 08:00–10:00 only. …". A seat with no times raises 'none' and 'not-offered', never 'window'.
The check's name: "SANS availability — not filed, or planned outside it"; the Logic page's line "A SANS man
planned outside the event or the hours he filed, or with nothing filed." (D2584 3b). Pinned by
`sans-warn-lines.test.ts`.

**SUPERSEDED by D2579 (25 Nov 26) — kept for its history: `'none' is DELIBERATELY silent here — the scoping decision, and why it is
correct** (owner, 14 Aug 26). The owner's own example only ever describes
planting AGAINST a filed record ("indicates A and O… planned for F →
advisory"): a bare no-record is not that case. And practically: the seed
week's demo already has SANS aircrew flying — `romeo`, `vinci` and `krait`
fly, `waldo` rides an OFT box as pax — while seed `INPUTS` carries zero SANS
records. Firing on `'none'` would put this advisory on every one of them,
which is not what was asked for and would need a `refwin.ts` patch to keep
`node reference/tfin.js` at 728/0 for a rule nobody asked the reference to
carry (the port-only-rule precedent already used elsewhere, `refwin.ts:168-
170`). No-record still reads to the scheduler through the palette (grey +
printed reason) and the plant toast — it just never becomes a PERSISTENT
entry in the day's warning list. `sansavail.test.ts` pins both the "fires" and
the "doesn't fire" halves, plus the parity-guard pair (`WCODE.SANS_AVAIL`
truthy, seed raises zero).

### Who may file one, the offers decision it amends, and the demo records

**The type is restricted to SANS aircrew, and all three editors refuse
through one function.** `sansRefusal(person,sans)` (`inputedit.tsx`) is what
`commitInputEdit` and the add form's own `add()` (`InputsPage.tsx`) both call *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
before any write — a non-SANS person is refused with "SANS Availability is
for SANS aircrew only" (the owner reconfirmed the restriction on the rework
day: "only SANS can input the availability"), and an empty tick set with
"Tick at least one of Fly / AMT / OFT". **Who counts as SANS is `PEOPLE[id].san`**
— set at boot from `SANS_IDS` (`people.ts`) and, since the bug-test fix,
editable on the Quals page: the `san` column's tick writes `p.san` directly
(not just the one-way-derived `p.quals.san`, which no gate reads — before the
fix the tick was a no-op). **CORRECTED 17 Sep 26:** a qual tick is NOT session-only — the
Quals page calls `persistPeople()` on every write, so `PEOPLE` (and `p.san` with it)
survives a reload on a built site (the changed person's own row, `people/<pid>`, since 30 Sep 26). **A second
guard, `sansOverlapRefusal(person,date,endDate,except)`, refuses a record whose
date range overlaps an existing SANS record for the same person** (`except` is
the row being edited): SANS is one window per record, and two records on one
day break silently — `sansAvailOn` reads only the first, the card grid draws
both, and their shared `inpKey` (`person|date|type|s`) lets a card click edit
or delete the wrong one. To offer two windows the member ticks both events on
the one record. The old per-event
give-both-times-or-neither refusal is gone with the per-event windows — the
one window's own validation rides the STANDARD path every half-capable type
already uses. `commitInputEdit` returns `false` on a refusal, so the editor
stays open with the typing still in it (house convention). All three editors
— the add form, the in-table row editor and the modal — share one *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
`SansPicker` component (`inputedit.tsx`, a plain Fly/AMT/OFT checkbox row
since the rework — the window controls are the standard SpanPicker + time
fields, not SANS-special).

**Amends the Aug-26 "offers deleted" decision** (search this file for
"Available fly" — the note sits under §Validation). `Available fly` and
`Available duty` were removed as input types because an offer that clashed
and ate brief/debrief time exactly like any other commitment was not the
shape anyone wanted, and "there are no offers any more" was recorded as
settled. SANS Availability is not that shape: it never enters `day.input` at
all (`events.ts`'s `inpShow` returns `false` for it immediately — the one
choke every `day.input` construction site funnels through), and is read ONLY
by `sansGate`, never by the general clash/brief machinery the deleted offer
types once shared with every other commitment. Since the one-window rework
the record DOES carry ordinary top-level `s`/`e`/`half` — which is exactly
the shape that machinery reads on every other type — so the exclusion is
type-based, not shape-based, and `sansavail.test.ts`'s leak-guard block pins
it: a timed offer never reads as a timed absence (`isAway` false, absent
from `day.input`, no hard clash raised).
**Amended 14 Aug 26 — SANS-scoped offers reinstated by owner decision as this
type.** Record it here so the two decisions read as sequential, not
contradictory.

**The demo seeds six SANS Availability records at boot, and it is
parity-invisible by construction** (`state/demoseed.ts`, 14 Aug 26). A fresh
clone otherwise showed the SANS card grid, the palette badges and the
"N SANS offering" pointer all empty — nobody had filed a record — so
`seedDemoSans()` pushes six (`nick` PM, `romeo` all-day, `vinci` a two-day
span, `waldo` AM offering an OFT, `krait` all-day, `bullet` F+O+A with no
commitment anywhere in the seed week to judge against) at BOOT, inside
`initStore`, rather than into the `INPUTS` array `engine/inputs.ts` seeds.
That is the whole trick: `refwin.ts`, `parity.test.ts`, `html.test.ts` and
every one of the ~40 snapshot-reset tests read `INPUTS` PRISTINE — none of
them call `initStore()`, and a snapshot reset restores the array from its
own pre-boot JSON — so none of them ever sees these rows; only the real
built app, which does call `initStore()`, does. Each window covers the
person's own padded seed commitment (the same padded window `sansGate`
judges a slot against) so `validate()` raises no `SANS_AVAIL` against its
own seed, and every `mod` stamp sits on or before the week's input deadline
so none wears the LATE mark. `seedDemoSans()` is idempotent — guarded per
person+date pair, the same identity `sansAvailOn` keys on — because
`stores-boot.test.ts` boots `initStore()` twice.

## Accepting a personal input

A personal input is aircrew-submitted and is NOT part of the issued programme
until a scheduler accepts it. `acceptInput(di, inp, dest)` in the mutation
funnel:

- `dest='g'` pushes a real row onto `DAYS[di].ground` built from the input
  (the TYPE as the title, the remarks in the row's `rmks` cell, the CALLSIGN
  in `who` like every other ground write, `hhmm(s)`/`hhmm(e)`, blank for
  all-day). Since 15 Aug 26 it marks through `markStructuralAdd` — not the
  bare `trackStructuralAdd`+`noteChange` pair the promotion used before —
  so it is pending, wears the same ~6s blue box
  every other fresh board row gets, AND — because the landed row is a real change
  `dayDelta` can see — reaches the next AL (owner audit: every other new row got
  one, an accepted input's did not; `docs/ui-contracts.md` §Selection
  highlight). The key is the row's first FIELD, `gr:di.ri.prog` — matching
  what `board.ts`'s own "+ Item" mints, and the address `paintFreshAdds` can
  actually find an element for, where the bare `g:di.ri` row address
  matches none; `deletionWasIssued`'s ground check already ORs both key
  forms, so nothing that read the old key broke. The row carries `src` — a
  content key back to the input.
- `dest='u'` only sets `acc='u'`, moving it into the Unavailable block; no row
  is created. Because there is no live row key to tint, it marks one inert
  `inp:di.input-id` amendment key for every loaded day the input covers.
- `unacceptInput` reverses either, finding the created row by `src` (not by
  index, which would rot when rows above it move). Removing a Ground row uses
  an inert `del:di.seq.ground` key; unfiling from Unavailable reuses the same
  stable `inp:di.input-id` key on every covered loaded day, so filing and
  unfiling before issue do not become two contradictory AL items.

Accepting twice is a no-op; undo first. The input is never removed — it stays in
Personal Inputs, faded, so the scheduler can see what they have dealt with.

## The medical tracker — downchit, upchit and the trim rules (owner, 27 Aug 26)

*(18 Oct 26, D999 — BUILT the same night (`engine/medical.ts upchitTrimPlan` grows, `ui/inputedit.tsx applyMedPlan` keeps `firstEnd`), filed as [UPCHIT-MOVE-NO-REGROW]: an upchit moved to a LATER date gives the downchit it cut its
days back, to the day before the new date and never past the downchit's first end, said on the upchit's save sheet before
anything changes; a calendar drag of the upchit the same. Until built, the trim below only ever shortens.)*
*(18 Oct 26, D1022 — filed as [UPCHIT-DELETE-REGROW]: an upchit DELETED gives the downchit it cut its days back too, as a
moved one does — back to the end it was filed with, never into another medical of his in the gap (`engine/medical.ts
upchitDeletePlan`, the same give-back body as D999's move); the upchit sheet says so before the delete, from the input's
own window and from Delete on its line in an opened day (`ui/inputedit.tsx upchitDeleteAsk`), and one Undo step puts back
the upchit and the cut together. A delete that gives nothing back asks nothing (D792).)*
*(18 Oct 26, D1023 — BUILT the same day ([UPCHIT-SHEET-LEAVE-CUT]): before a move or a delete gives days back, the upchit
sheet also lists each leave and each bid of his that the days given back will cut, one line each, in the Leave War's own
warning for that cut — worked out by trying the door's own save and throwing it away, the Leave War's rules heard as they
cut (`ui/inputedit.tsx giveBackCuts`), so the sheet and the save cannot disagree; the note afterwards, beside "Input
deleted" / "Moved to …", still says it. Nothing about the cut itself changed. Contract: `docs/ui-contracts.md` §The
upchit, medical-clash and OIL sheets.)*

The medical group (HL, OML, ATT C, ATT B) has always been the downchit; what
is new is the LIFECYCLE around it, and one new type.

**Upchit** (`INPUT_META` grp `'upchit'`) is the paperwork that closes a
medical-down period — the medical officer's "fit to fly again", dated. It is
a marker type on the SANS pattern: inside `isUnavail` (no Accept controls),
carved out of everything that would read it as an absence — `inputFlags`
(validator-invisible AND reference-seed-invisible, the dormancy precedent, so
parity cannot diverge), `isAway` (never strikes a palette puck), `restsInput`,
the two Unavailable blocks (week + board), the board's Unavailable + Add list,
and the late-input mark (same ruling as the downchits: the date is the medical
officer's, never a deadline's). `typeGroup` maps it under the Medical dropdown
heading; `defaultAllday` opens it all-day; it has no AM/PM control and the
write path refuses a ranged one — an upchit is ONE date.

**Derived, never stored** (`engine/medical.ts`). Who is down, who owes an
upchit and who upchitted are pure reads over `INPUTS` and an as-of ordinal:

- `medDownAsOf(ord)` — every downchit input covering the date.
- `pendingUpchits(ord)` — per person, the latest-ended EXPIRED downchit,
  unless (a) another downchit covers the date, (b) any downchit STARTS after
  that end (a newer entry replaces the nag, future-dated included), or (c) an
  upchit is dated on/after that end. Unbounded into the past — an owed upchit
  does not age out.
- `upchitsWithin(ord, 30)` — upchits in the trailing 30 days, newest first.

Nothing runs at boot and nothing mutates on a clock tick — "auto-moves to
Pending on expiry" is arithmetic, the `isLateInput` doctrine.

**The trim rules** (planners in `engine/medical.ts`, applied by
`applyMedPlan` in `ui/inputedit.tsx`, inside the SAME `writeInputsBatch` as
the input that caused them — one undo step):

- An **upchit on X marks the man fit on X itself** (owner, 27 Aug 26 —
  "upchit on 14 Jul means fit for full duty after the moment upchit was
  selected"): every downchit of that person covering X (started on/before
  it, ending on or past it) is cut to end the day before (down 10–13 Jul,
  upchit 12 Jul → 10–11 Jul); a row left covering only fit days (it started
  on X) is removed, visibly, via the save-time sheet below. A row that
  starts after X is untouched (27 Aug 26 overnight pass) — it is the "newer
  entry" that replaces the pending nag (a future surgery already filed), not
  part of the episode being closed — and instead surfaces as a LEFTOVER of
  `upchitEffects(person, x, except)`, the one body the save-time summary
  sheet and the write both read. The trimmed record's "till …" is printed
  from its new dates (D948 — it is no longer written into the remark), and the Leave War — which reads approved leave straight
  off the Inputs since [ARCH-STACK] step 4 (20 Sep 26) — shows the freed days at
  once. The canonical closer of
  an EXPIRED episode is dated the day AFTER its end; `pendingUpchits`' `>=`
  covering test admits it and still tolerates old ends-on-the-date records.
- A **different-type medical overlap is asked about, never resolved
  silently** (owner, 27 Aug 26 — the clash sheet, below). The programmatic
  default — what `newMedTrimPlan` still does when a caller applies it, and
  what the sheet's "<new type> replaces" chooses — is that the new entry wins its
  days and ONLY its days (27 Aug 26 overnight pass): the older row is cut to
  end the day before the new one starts (deleted when nothing remains before
  it), and when it also ran PAST the new one's end the surviving tail
  (`medTailBeyond` — one body, read by the sheet and the planner) is minted as
  a second same-type row in the same plan (same person, year anchor and
  document). When applied DIRECTLY (no sheet — `caldrag.ts`, hand-made commit
  calls, the tests) that tail is ALWAYS kept: a short entry landing mid-way
  through a long downchit must never silently mark the man fit for its
  remainder. From the clash sheet the tail is the filer's call — a per-leftover
  **Remove (default) / Keep** (owner, 28 Aug 26): `newMedTrimPlan`'s `keepTail`
  argument carries the rows whose tail to keep, and a removed leftover simply
  never mints, its days reading fit — but shown on the sheet before the save,
  never silent. The row is still cut to its head either way; only the tail
  turns on the answer. `newMedTrimPlan` selects its rows through `medClashes`
  — the same body the clash sheet lists — so the question and the cut cannot
  disagree.
- A **same-type overlap is REFUSED**, never trimmed (`medOverlapRefusal`, the
  `sansOverlapRefusal` shape): the person is told to edit the entry on file
  and attach the new document to it. Upchit-vs-upchit same day likewise. Three
  more refusals joined 27 Aug 26 (all in `normalizeInputDraft`/`upchitRefusal`,
  shared by every editor): a downchit may not run over — or end on — one of
  the person's upchits (`downOverUpchitRefusal`; the upchit day is a fit day,
  so ending the day BEFORE is the trimmed convention and stays editable,
  and STARTING on it stays allowed as a new same-day episode); an upchit for
  an episode ALREADY answered by a later upchit is refused; and a cleared
  date box is refused, never silently defaulted to the loaded week's Monday.
  A medical row also keeps its family at the write path — downchit stays
  downchit, upchit stays upchit — and a `docId` is written only for a type
  that `needsDoc`, so a certificate cannot ride a type switch onto leave.
  Every trim/delete/tail the plan applies writes an edit-log line, with the
  HONEST reason: an upchit's cuts log "closed by the upchit", a leftover the
  filer ticked logs "removed with the upchit" (`applyMedPlan`'s `why`).

**The upchit save-time summary** (owner, 27 Aug 26 — "ask at save time").
An upchit is NEVER saved silently from a form: the Inputs page's add form, *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
its row editor and the shared `InputEditor` dialog all open
`ui/UpchitConfirm.tsx` before writing. The sheet lists exactly what the
upchit will trim or remove (from `upchitEffects` — the same body the write
runs, so sheet and save cannot disagree) and puts every LEFTOVER — a
later-dated downchit, the tail of a split entry or a filed future one — to
the filer as an explicit **Keep / Remove with NO default**: Save stays
disabled until each has an answer (owner — "if the owner doesn't select …
can't move forward"). Save commits the upchit, its trims and the ticked
removals as ONE `writeInputsBatch` undo step; Cancel writes nothing. The
calendar re-date drag (`caldrag.ts`) stays direct — an explicit logged
gesture on the upchit itself; leftovers simply stay.

**The medical clash sheet** (owner, 27 Aug 26 — "ask at save time", the
upchit sheet's sibling, `ui/MedClashConfirm.tsx`). Saving a medical entry
that overlaps a DIFFERENT-type one — new or edited, from any of the same
three form paths — opens a sheet listing every clash (`medClashes`) with a
forced per-clash choice, no default: the new entry **replaces** the shared
days (the old row is trimmed/split exactly as the default rule above), or the
existing status is **kept till its end** — then the new entry is filed AROUND
it: its
kept day segments come from `subtractSpans` via `medKeptSegments`
(`ui/inputedit.tsx`), the first segment is the row saved, later segments are
minted as sibling rows (`mintMedSegments`, same document — the applyMedPlan
tail idiom), each trimmed only against rows the filer chose to overwrite. A
kept row is never trimmed by construction — the segments cannot touch it.
Choices that leave the new entry no days at all are refused ("nothing left
to file") and nothing is written — a backstop only, since 28 Aug 26 (owner —
"no ATT C keeps them button"): a clash whose row COVERS the whole new entry
is FORCED to 'new' by the sheet itself, its keep option not offered, so the
single-clash route to that refusal no longer exists (only a multi-clash
combination can still jointly swallow the entry). **The LEFTOVER** (owner,
28 Aug 26): when the
new entry TAKES the days of a status that ran past it — ATT C 10–15, a new
ATT B 12–13 → an ATT C tail 14–15 — the sheet asks a second question under that
clash, **Remove those days (default) or Keep them**. This is the ONE choice on
the sheet that carries a default (the who-holds-them choice above still forces
an answer); the owner chose Remove because a status filed mid-way usually means
the old plan changed, and the pending removal is shown plainly (the red seg,
"will be removed") so a straight Save is a seen decision, never silent. Its
answer rides the `keepTail` list into `newMedTrimPlan`/`mintMedSegments`, so the
sheet and the write cut the same tail. The whole resolution is one
`writeInputsBatch` undo step. The invariant this protects: **each person
holds exactly ONE medical status per day** — overlaps are resolved at the
write, never stored and re-interpreted at display time. Same-type overlap
stays refused outright (edit that entry), and the programmatic callers
(`caldrag.ts`, hand-made `commitNewInput`/`commitInputEdit` calls) keep the
silent new-wins default, documented.

**The mandatory document.** `needsDoc(t)` (= downchit or upchit, ONE body in
`engine/inputs.ts`) decides both the upload control's visibility and the
refusal: a NEW medical input (or a row retyped INTO the group) does not go in
without a stored document (`state/docs.ts` — id-only on the record, append-only so undo
finds its paperwork. **CORRECTED 17 Sep 26:** the blobs are NOT session-only — since
8 Sep 26 an in-memory cache sits over a per-browser IndexedDB drawer
(`storage/docstore.ts`), so a reload finds the file still there; memory-only remains the
dev/test path). Rows that were already
medical keep whatever they have — pre-feature records are not bricked.
Everyone may VIEW any document; edit stays own-puck/admin at the write path.

## The late-input mark (owner, 9 Aug 26)

A member's input is due **`VCONF.inputLead` days before its own week's
Monday** (standard **14** — owner, 9 Aug 26, raised from an initial 7),
and one last changed after that deadline is marked `LATE` wherever it is
drawn. `engine/inputs.ts` owns the whole thing — `inputWeekStartISO`,
`inputOwnDueISO`, `inputDueISO`, `inputStampISO`, `isLateInput`, `lateNote`.

- **A change made from a row on the schedule is not a late change (owner D741, D742, 11 Oct 26 build — "it will not show
  as late if the input initially was on time and the change was done inside the late window").** The mark reads the
  record's `mod`, and until this build every save stamped it — so a scheduler typing a time or a remark on an input's
  row under Personal Inputs or on the Unavailable list (`ui/inputedit.tsx setInpField`), or dropping a different man on
  an Unavailable row (`reassignInput`), turned an input filed in good time LATE. Those doors are reached only from a row
  on the schedule; they pass `{ sched: true }` to the one save (`commitInputEdit`), which, for someone who may edit the
  schedule (`schedSide` — asked of the role there, never trusted from the caller), leaves `mod` as it was. Who changed
  it and when (`modBy`, `modAt`) is still stamped. So: an on-time input stays on time, one already LATE stays LATE, and
  a change in the input's own window — whoever makes it, wherever the window was opened from — reads late exactly as
  before. It narrows "measures the input's last change" below to changes made in the input's own window. Pins:
  `leavewar/schedlate.test.ts`.

- **The deadline is relative, not a date.** Week Monday − `inputLead`. At the
  standard 14, an input for the week of Mon 17 Aug is due by Mon 3 Aug. The
  arithmetic runs through a real date, so it steps back over month and year
  boundaries rather than off the end of a day number.
- **The deadline runs with the input's own week** (owner, 24 Aug 26 — "it's
  a running deadline", after a leave for 24 Dec filed in August wore the
  tag). The week whose Monday anchors the arithmetic is the week the
  input's own FIRST day falls in — `inputWeekStartISO`, resolved through
  the row's `yr` anchor so the same month/day a year apart gets a
  year-apart deadline — never the loaded week. It used to read `CURWEEK`,
  which was an invariant while every surface drew only the loaded week's
  inputs, and broke silently when the Inputs page went global (22 Aug 26).
  A span is judged by its first day's week: the earliest week it touches,
  whose planning a late change could have disturbed. An input whose date
  cannot be parsed has an unknown week, an unknown deadline, and is never
  accused — the same fail-quiet rule the stamp already follows.
  `inputDueISO(wk?)` (loaded-week / given-week arithmetic) is kept for
  callers that reason about a week rather than an input.
- **The deadline day itself is on time.** Late is strictly `stamp > due` —
  "no later than a fortnight prior" makes the 3rd fine and the 4th late. Pinned
  in `engine/lateinput.test.ts`, and it is the assertion most likely to be
  broken by a "tidy-up" of the comparison.
- **What is measured is the last change, not the first submission** (owner's
  call when asked). The field is `mod`, the stamp the Inputs page prints as
  "Last modified", so an input raised early and then amended after the
  deadline reads late. The deadline exists so the week can be planned against
  something that has stopped moving. `'now'` — what the Inputs page writes on
  every add and edit — resolves to today rather than reading as unstamped.
- **No stamp, no accusation.** An empty, missing or unparseable `mod` is
  never late. An unknown date is not evidence, and every test in the suite
  that builds an input writes `mod:''`.
- **It is a MARK and nothing else** (owner chose this over an entry in the
  checks list). It raises no warning, closes no slot, changes no availability
  and is invisible to `validate()` — tightening the rule until every input is
  late must not move the warning count by one, which is pinned. It therefore
  needs no `refwin.ts` patch: the reference never sees it.
- **The schedule surfaces can be told to stop printing it, per input** (owner,
  21 Aug 26 — "when I click on the late orange icon beside the line, it will
  remove the late icon, if I click the same area again it will show"; this
  replaced the 20 Aug global "Hide LATE marks" header button). A squadron that
  runs no input deadline had no way to silence the mark: `inputLead` bottoms out
  at 0, which still marks anything touched after the Monday itself. The control
  is now a clickable **LATE chip on each late input's live board row** (Personal
  Inputs and Unavailable), admin-only, session-scoped (`LATEOFF`, a Set of input
  ids in `state/view.ts`, cleared by `resetSession`); tapping it drops that one
  mark, tapping again restores it.
  **Nothing in this file changes when a mark is dropped.** The gate is at the UI
  printers (`ui/html.ts`, via `lateShown`), not here: `isLateInput` goes on
  answering, the deadline arithmetic is untouched, and the mark stays a mark
  rather than becoming a configurable rule. The **Inputs page keeps printing it**
  — that page is the paperwork record, and quieting a busy board is not the same
  as erasing when an input was filed. So a rule change here still moves what the
  Inputs page says, whatever a scheduler has dropped.
- **Downchits are exempt** (owner, 9 Aug 26). A deadline asks a man to decide
  in advance; going DNIF is not a decision he makes, and a downchit raised the
  morning of the flight is the system working. Marking it would scold him for
  being ill and — worse for the scheduler — put a badge on the one input type
  that is ALWAYS last-minute, which is how a mark stops meaning anything. The
  test that pins this uses the seed's two downchits, which carry the LATEST
  stamps in the file and are still clean. **Leave and detachments are not
  exempt**: those are applied for, and applying late is the thing this is
  about.
- **There is no off switch.** `inputLead` is a day count (0–60); 0 means "due
  by the Monday itself", which is the most permissive setting. A squadron that
  does not run this policy has no way to silence the mark short of a rule
  change.

The seed week's `mod` stamps are deliberately spread either side of its
deadline (Mon 29 Jun for the demo week) so every case is visible — early,
exactly on the deadline (bane), one day late (nasty), plainly late (salsa,
shrek, yeti), and exempt-though-latest-of-all (the two downchits). Before
that they all sat inside their own week, which marked every input and made
the mark useless.

### The cut-off has two shapes, and each calendar its own (owner D628, D639, 7 Oct 26)

*"The late cut-off can be set either as a number of days or as a weekday of a number of weeks before (for example the
Wednesday two weeks prior)"* (D628); the SANS calendar and the Inputs calendar each have their own (D639).

- **Two sets of the same four values** (`engine/rules.ts`, each with its `RULE_SPEC` range): the Inputs calendar's
  `inputLead`, `inputCutMode`, `inputCutWd`, `inputCutWeeks`, and the SANS calendar's `sansLead`, `sansCutMode`,
  `sansCutWd`, `sansCutWeeks`. **A SANS availability input is judged by the SANS set, every other input by the Inputs
  set** (`engine/inputs.ts cutSetOf`); the two never borrow from each other.
- **Mode 0 — a number of days before the week's Monday** (`…Lead`, 0–60): everything above this heading, unchanged.
  **Mode 1 — a weekday of a number of weeks before:** the week's Monday − weeks × 7 + weekday (Monday = 0; weeks 1–8).
  The Wednesday two weeks before the week of Mon 13 Jul is Wed 1 Jul.
- **The standards.** The Inputs calendar stays on mode 0 at 14 days — nothing about it moved, and every assertion
  written before this (`lateinput.test.ts`) passes untouched. **The SANS calendar starts as the Wednesday two weeks
  before** — his own example; before this a SANS availability input was judged by the Inputs calendar's 14 days.
- **Where each is set** (D639 — one setting, two ways in): behind its calendar's own gear (`ui/SansSettings.tsx`,
  `ui/InputsSettings.tsx`, through `state/cutoff.ts`), and from the Logic page's row for it, whose button opens that
  same window. Since step 5 (8 Oct 26) nothing of a cut-off is typed on the Logic page itself — the Inputs row's day
  box went.
- **A cut-off is the end of its day** (D639): the deadline day itself is on time, the day after is late — in both modes.
- **A value in the wrong shape never breaks the rule** (`cutBackDays`): a mode that is not exactly 1 reads as days; a
  weekday is held to Monday–Sunday and the weeks to 1–8, so a deadline can never land inside the week it is for.
  `rulesLoad` already ignores a stored value outside its range.
- **The rule in words has ONE source**, `engine/inputs.ts cutRuleText(set)` — "14 days before the week starts", "the
  Wednesday two weeks before" — read by the Logic page's two rows and by each calendar's "How this works" (D628: the
  text changes when the setting changes; D646: the rule only — the date an entry missed is said by its `LATE` tag,
  `lateNote`). Downchits and upchits stay exempt. Pins: `engine/latecut.test.ts`.

## Weekend/PH work earns OIL (`engine/oil.ts`, owner 16–17 Aug 26, REWRITTEN 28 Aug 26 — Leave War sync wire 4)

**BUILT 6 Oct 26 — `[OIL-WORK-START]` (owner, D591, D592, 5 Oct 26).** A flying line's OIL is worked out from its actual
In-time / Rally, not from the nominal report time, and a published day keeps the OIL it went out with. Both halves are
stated where they belong below — "What pools" (the flying seat) and §Which published version pays (the kept values) —
and line by line in `docs/superpowers/specs/2026-10-06-oil-work-start-behaviour-register.md` (OWS1–OWS11). The day is still
measured from the first event's start to the last event's end, gaps included (the 29 Aug 26 envelope rule below, which
he restated in D592).

Work stood on a non-working day credits OIL into Leave War as an FO
('full day OIL', earns 1) or HO ('half day OIL', 0.5) cell. Like the
late-input mark this grades no
flying: `validate()` never sees it, no slot closes, and the engine half is
one pure function — `dayOilCredits(day)` → `{personId: 0.5|1}` — fed a day
blob by the sync wire (`src/leavewar/sync.ts:runOilPass`), which owns every
other half of the rule (whether the date is non-working, where the credit
lands, the clash handling — see `docs/superpowers/specs/leavewar-sync.md`
§Wire 4 and its 28 Aug 26 rework block for the built shape). The cell codes
were `FS`/`HS` until the 28 Aug 26 rename.

- **ONE rule, every source (the 28 Aug 26 rewrite** — owner: "It will just
  use the same rule as all I mentioned … 6 hours or less, it's auto HO
  credited. If it's more than 6 hours, it's FO. Regardless of time or shift
  in that day"**; the MEASURE corrected 29 Aug 26).** A person's worked
  minutes for the day are the ENVELOPE of everything they did — FIRST start
  to LAST end, the gaps between events included (`envMin`; owner, 29 Aug
  26: "the in between timing, even tho there's nothing, they are still in
  squadron" — his own example: 7-8am plus 12-1pm is a six-hour day at
  work, not two hours; this REPLACED the 28 Aug interval-union sum, do not
  bring the sum back). Then one
  threshold (`uniformOil`): under `VCONF.oilFullMin` minutes ⇒ **HO
  (0.5)**, at or over ⇒ **FO (1.0)**. Default 361 — "6 hours 1 min or more"
  is the owner's line (17 Aug 26, corrected from a plain 6h the same day,
  and re-confirmed 29 Aug 26 for the envelope reading:
  exactly six hours is still a half) — a `RULE_SPEC` entry, Logic-page
  editable, labelled 'Full-day OIL threshold (worked mins)'. The old
  1.0/day cap stays structural: one envelope per day cannot pay twice for
  an hour. **The 17 Aug SC shift-window rule — AM/PM halves of the SC day
  window, the midpoint, the night clause (`scShiftCredit`) — is DELETED
  from `engine/oil.ts` and the probe bridge**; the owner removed it by
  name, do not resurrect it.
- **What pools (the 28 Aug 26 widened set).** By each row's WRITTEN times:
  - an **SC MAIN** seat, by its shift's `to`→`ld`;
  - any **ordinary FLYING seat**, by the working day the sortie costs: its
    REPORT through LD + `VCONF.debrief` — the owner's report-to-debrief
    pick (28 Aug 26). **The report is the line's entered In-time / Rally
    (owner, D591, D592, 5 Oct 26 — `[OIL-WORK-START]`; it used to be the
    nominal time always, the typed lines "deliberately NOT consulted"):**
    - the EARLIEST stage that applies to the formation, read by the one shared
      reader (`engine/reporting.ts resolveReporting` — the body the day's events,
      the work-hours bar, crew rest and the wave header read): a line naming the
      formation outranks a wave-wide one, each activity (in-time, Rally) apart,
      and two lines for one activity give the earlier whatever their order
      (D505, D506);
    - a time entered LATER than the nominal one shortens the day — "the actual
      intime/rally time … not the nominal report timing" (D591);
    - a clock later than the take-off is the evening before (D503): it lengthens
      THIS line's own day and earns the day before nothing (D42 — the walk is
      per day);
    - where no line gives a clock — none entered, one the reader cannot read,
      "rally after in-time" with no in-time — the NOMINAL time, T-O −
      `VCONF.reportLead` (D592 (2));
    - a standalone wave (SC, AVALON, BB) reads no reporting line: its span is its
      written window — except that **an SC shift's typed B, its in-time, where
      filled, starts the shift's span** (owner, D606, 7 Oct 26 — "SC B if filled u
      can count it as work hours as well and OIL earned"; it withdrew the builder's
      reading that the B moved nothing): the EARLIER of the B and the written start
      (a B typed later than the start shortens nothing — the guard crew rest and the
      long-day note already put on it), read by the one body crew rest reads it with
      (`events.ts seatIntime`, the same evening-before roll, D42 for the day it
      lengthens). Since [STANDBY-FLIES] (D1044, D1045, 19 Oct 26) a typed B or R
      flies the whole shift, so it starts EVERY row's span, SPARE included, on SC,
      AVALON and BB alike, and each earns by default; a row that only stands by —
      "a SPARE reports nowhere" (24 Aug 26) — earns, when an admin switches it on
      (D24), the shift's WRITTEN hours; a shift whose written start and end are the
      same measures nothing unless it flies from a B or R earlier than its START — then it earns from that B or R to
      its END, as a flying line does (owner D1999, 11 Nov 26: "earns like a flying line — from its R or B, with the
      amber 'times look wrong' note"; `oil.ts saZeroSpanWin`, which the credit, the day's "no usable times" list and the
      same-time note all read; a row on it that only stands by still earns nothing). Its same-time note ends "the shift
      still earns from its R or B" — never the shift's "earns nobody", which would be false, nor the flying line's "report
      and debrief", since a shift has no debrief (the words job, [RULES-CHECK-FIXES] job 3: new words, his to change;
      `validate.ts FLT_NO_LEN_SAYS`). The work-hours bar and the long-work-day note have counted an SC
      MAIN's B since 24 Aug 26 (`workSpan`). Pins: `engine/oilscintime.test.ts`, `engine/standbyflies.test.ts`;
    - with no line entered, the work-hours bar and the long-day note start at the
      nominal report too, as OIL does — one start since D1786 (8 Nov 26); until
      then they started at the step (§Where a day with nothing entered starts).
    `reporting.ts` is pure, so a frozen snapshot answers from its own lines.
    Pins: `engine/oilworkstart.test.ts`;
  - a **sim row** (AMT and OFT), by its `str`→`end`;
  - a **duty row** (`dutywaves[].rows`), by its `str`→`end`;
  - a **ground-programme row**, by its `str`→`end`;
  - a **Common Programme row** (`day.allhands`), by its `str`→`end`.
- **What earns NOTHING, deliberately:**
  - an SC **SPARE** — standing by at home, reachable but not at work (the
    same reading `scSpare` gives the conflict engine);
  - **AVALON and BB** — the whole wave AND the desk block it brings
    (`dw.sa`) — by default, while they stand by: a row that flies earns (§A standby row that flies), and once the wave
    flies its desk earns by default too (owner D1997, 11 Nov 26 — `oil.ts` reads `waves.ts saDeskFlies`);
  - a **cancelled** structure at any level (`cx`) — a duty that did not
    stand;
  - a row with **no readable times** (blank, half-blank, zero-length) — the
    owner's rule is "based on what timing was written", and inventing
    `openEnd`/`simLen` defaults here would mint OIL from a guess (display
    may guess; money may not). **The COUNT is not the money (D360, 28 Sep 26 — `[ALLAVAIL-OPEN-ROW]`):** a placeholder
    on a row with a start and NO end has its crowd written into the day's membership over that assumed window
    (`oil.ts openEndRows` → `oilev.ts`), so the chip and the window show who is free; nothing reads it as work and
    nobody is credited — the admin is told "No OIL worked out — this row has no end time" (`ui-contracts.md`
    §[ALL-AVAIL-WINDOW]);
  - a **ground row carrying `src`** (an accepted personal input) — the man who
    FILED it is the ask-flow's to credit (`row.oil`, below), never auto: a
    Saturday dental appointment must not mint OIL uninvited.
    **REVISED 22 Sep 26 (owner, D18 — "for 2 he should earn").** The row is no
    longer skipped WHOLE. Anyone the SCHEDULER adds to it beside the requester
    is ordinary scheduled work and earns from it, with his own per-person
    override; the requester alone stays in the ask-flow. The split matters: if
    the row went through the schedule half entire, the requester would go with
    it, where the default is YES — overriding his own No and paying him twice,
    once as unconditional work and again as his answered claim. The extras take
    the CLAIM's window, not the row's, because an all-day request lands a row
    with no times at all (`landedExtras` / `oilEarnedWork` in `engine/oilev.ts`).
    *(SUPERSEDED 12 Oct 26 by the one-rule build — owner D755 (1) and D762, which change D18 on a row that came from
    an input: there is no "requester and the extras" split any more. Whoever the scheduler puts on such a row is IN
    the input and follows its ONE answer — he is not ordinary scheduled work that earns by default. `landedExtras` is
    read only by the legacy reader of a day issued before the build. The rule as built: "One answer for everyone in
    an input", below.)*
- **A nought-minute sortie still earns (owner's ruling D49, 22 Sep 26 — "It
  should still earn, leave it as it is").** A flying line typed with the SAME
  take-off and landing pays its crew exactly as it always did. On the face of it
  it should not: the sortie measures nothing, and the whole half day comes from
  the three hours of report the rules add before take-off and the two of debrief
  after landing. Both reviewers read that as the app paying off its own padding
  and asked for the line to be refused. The owner overruled it and the plan's
  §5 step 8 with it: the man reported and debriefed, so he was in squadron
  whatever the times say. **Nothing here is to be "fixed" back** —
  `engine/oilflighttimes.test.ts` names the ruling so the next reviewer meets it.
  What the app does instead is SAY the times cannot be right:
  - **`FLT_NO_LEN`, an Advisory, on the line, on any day.** A nought-minute
    sortie is a slip of the keyboard on a Tuesday as much as on a Saturday, and
    fixing it while the day is being built is free where fixing it afterwards
    costs an amendment. It names the LINE, not the crew — the times are the
    scheduler's to correct. An overnight line is not a mistake (D42) and stays
    silent, and an empty or cancelled line says nothing either.
  - **A flying line with crew and NO readable times joins the blind list** — the
    same `OIL_NO_TIMES` warning the duty desks have carried since 20 Sep 26.
    That one genuinely earns nobody anything, so it keeps those words; the
    nought-minute line must never borrow them, because it pays.
  - **Unless nothing is round it ([OIL-ZERO-SPAN-SORTIE], 20 Oct 26).** The half
    day is the report before the sortie and the debrief after it. With neither —
    the formation's entered in-time / rally IS the take-off and the Logic page's
    "Flight debrief after land" is zero, or both Logic leads are zero — the line
    measures nothing and earns nothing (D31: credit follows the times written).
    Then the advisory says so ("…with no report before it and no debrief after it,
    the line earns nobody any OIL until it is fixed") and the day's `OIL_NO_TIMES`
    names it ("the RAP 1 line"). One body decides both and the credit:
    `engine/oil.ts fltOilWin` (the line's window) → `fltMeasuresNothing`; every
    place that prints the sentence reads `validate.ts fltNoLenSays` (the warning,
    and the marked box's own words on the week, the board and the next-week peek).
    Today's Logic values, as every warning reads them. Pinned:
    `engine/oilflighttimes.test.ts`. The sentence is his of record since D1094 (20 Oct 26).

### The ALL / ALL AVAIL expansion and the input ask

- **The ALL / ALL AVAIL expansion — REDEFINED 21 Sep 26 ([ALL-AVAIL-REDEF]).**
  A sentinel puck on a ground or Common Programme row expands — via the injected
  `opts.expandAll`, so `engine/oil.ts` stays Leave-War-free — to the people
  `sync.ts:availableFor` resolves for the event's window. The owner's words:
  *"ALL Avail and ALL pucks should not consist of ground crew by default. only
  SANS that are planned on the programmed on that day with us should be included.
  Like if they fly, then they should be counted as part of all avail/all. people
  on ATT B only should still be included. Those on Training, Course, Meeting,
  Appointment, Duty, Personal, Other, planned for anything on the schedule that
  conflicts in timing with the rest of the schedule is not part of All avail and
  ALL."* So, in order:
  - never a sentinel, an archived body or ground-crew **Personnel** (unchanged);
  - a **SANS** man ONLY when he is planned on OUR programme that day — named
    anywhere on it (`avail.ts:dayEngaged`). He is otherwise another squadron's;
  - not posted in, or posted out, drops him (`inSquadron`, unchanged);
  - an away-making input — all leave, medical, overseas duty — overlapping the
    window drops him, **except ATT B**, the one type that says "no flying, may
    still work" (`canWork`);
  - a **COMMITMENT** overlapping the window drops him (Training, CSE, Meeting,
    Attach, Personal, Appointment, Duty, Event, Other — `isPersonal`). One the scheduler took off the
    programme (`acc === 'r'`) is dormant and drops nothing;
  - anything he is **NAMED** for on the day's own schedule that overlaps the
    window drops him (`avail.ts:personBusy` — the same occupancy the validator
    and the crew picker read, which is what closes the app's old disagreement
    between two notions of "available"). A flying man is busy from step to
    dekit only — never widened to his report or his debrief, because an ops
    brief is sometimes slotted between a flight's brief and its step, or before
    its debrief (owner, D36, 22 Sep 26).
  A sentinel never blocks another sentinel (ruled by the build, not the owner):
  only NAMED people count as "planned for something", so two overlapping ALL AVAIL
  rows cannot each empty the other. Without a resolver the sentinel simply drops,
  as it always did. The ALL puck (`people.ts` `all`) keeps ALL AVAIL's exact
  semantics — **one behaviour, two names, deliberately** (owner, 21 Sep 26: *"U
  cant possible force ALL to join, its just like a best effort to join kind of
  thing"*); do not "fix" the duplication.
  **Hiding a man does not forfeit his money** (owner, 21 Sep 26 — "There's no way
  to credit OIL to SANs even when they are hidden?"). SANS are kept off the Leave
  War roster unless the squadron turns "Show SANS" on (his 18 Aug 26 rule), which
  is a DISPLAY choice; until this build it also silently threw the credit away.
  A credit is stored against the PERSON and the DATE, not against a grid row, so
  a hidden man holds one perfectly well: it lands while he is hidden and his row
  arrives carrying it when the switch goes on (`sync.ts:creditable`). The guard
  keeps its real job — a sentinel and a body the war has no business crediting
  are still never credited. Ground crew are a separate case and unchanged: out of
  the ALL AVAIL expansion by the rule above, but on the war's roster since his
  18 Aug ask, so one a scheduler NAMES on a weekend row has always earned from
  that row. Raised with him 21 Sep 26; no ruling covers it either way.
  `docs/superpowers/specs/2026-09-21-oil-behaviour-register.md` (OIL35).
- **The input ask + the `row.oil` field (28 Aug 26).** A duty-&-commitments
  input (`oilAsks` — the `restsInput` eight; Personal and SANS excluded)
  covering a weekend/PH is never credited or skipped silently: saving one
  opens the OilConfirm sheet (`docs/ui-contracts.md` §The OIL ask), and the
  answers land as `row.oil = { "2026-09-05": 1, "2026-09-06": 0.5,
  "2026-09-12": 0 }` — answered ISO day → granted amount, 0 = an explicit
  decline, an ABSENT key on an applicable day = unanswered → no credit plus
  the bell (`oilPendingFor`). Plain JSON, riding histSnap (undo) free.
  Voided when the type leaves the ask set or nobody the input held remains
  in it (`inputs.ts noneRemain`, 22 Dec 26: one man replaced, or all of several; while
  anybody stays the answers stand, D762). An answer is Yes or No, so a Yes goes only when the
  hours before and after are worth different amounts under one squadron's line
  (`oil.ts yesStale`), never because the stored number differs (ONE body since
  8 Oct 26, `engine/oil.ts voidedOil`; a no stays; the editor's save,
  `commitInputEdit`, and the check on what a member's command really changed,
  `state/perms.ts inputBreach`, both call it; `reassignInput` and the calendar drag
  inherit); kept on time/remark edits — the save gate re-asks when the plan
  goes stale, and the credit pass re-checks coverage and non-working LIVE,
  so a moved input or a revoked PH leaves a stale yes inert.
  **From a row on the schedule the answer stays and the amount follows — no question (owner D739 reading 4, D740
  reading 4, built 11 Oct 26).** A scheduler's time typed on an input's row (`setInpField` → `commitInputEdit` with
  `{ sched: true }`) keeps a Yes at what the new hours give — `engine/oil.ts repricedOil`, `voidedOil`'s twin: a No
  stays a No, an unanswered day stays unanswered, hours that price nothing leave the stored amount as it was (a
  schedule-side change never deletes a Yes), hours worth what they were worth — a remark alone — leave every answer as it
  was (22 Dec 26, `ui/msq-oil-remark-reprice.test.ts`), and a retype or a hand-over still voids every answer — and
  `askOilIfPending` is not called. The "dropped, and asked again" rule above (28 Aug 26) is the input's own window's
  from here on; the 22 Sep 26 "the question follows an in-place edit" is replaced. A new holder (`reassignInput`) has
  not answered and is still asked at once. Pins: `ui/oilconfirm.test.tsx` ("hours typed on the schedule keep the OIL
  answer…").
- **A placeholder on a request row whose request never asks is COUNTED, and earns nobody anything
  (`[OIL-PERSONAL-PLACEHOLDER]`, `[DB-READINESS]` group A phase 7, 1 Oct 26).** "Personal" lands a row like any
  activity and is the one landed kind outside `oilAsks`. The day's work walk skips every request row, and the request
  half of the evidence wrote a placeholder's crowd down only for the asking kinds — so ALL / ALL AVAIL on a Personal row
  showed no count, opened no window and froze nothing at publication. `oilev.ts oilEvidence` now writes that crowd too
  (the request's own window; the same conditions as an asking request's: it covers the day, is not taken off, its row
  stands, not cancelled or information only), so D27 / D37 (the count wherever the puck lands) and D44 (frozen on every
  day; a later change reads pending) hold there. **Membership only:** `inputs` — what the request half credits from — is
  untouched, so the crowd earns nothing, as a NAMED man on a Personal row earns nothing (D43: a placeholder behaves like
  named people). Pins: `engine/oilpersonalcrowd.test.ts`, `ui/oilpersonalcrowd.test.tsx`.
  *(SUPERSEDED 12 Oct 26 by the one-rule build — D755 (4), D753: the subject cannot exist any more. A placeholder on
  a row that came from an input is one of the input's people, and a Personal input holds none ("ALL AVAIL is for
  Training, Meeting, Appointment, Duty, Event and Other" — `inputs.ts placeholderProblem`); the membership-only pass
  `oilev.ts` wrote for it is gone. Every kind that may hold a placeholder asks the OIL question.)*
  *[BACK 12 Oct 26 — D778 ("Personal is not work" / "So all avail all can go on personal"): a Personal input may hold ALL
  AVAIL / ALL again — as one of the INPUT's people, on a one-day one — and the membership-only pass is back in the one
  record's shape (`oilev.ts oilEvidence`): the men behind its puck, less anyone NAMED in the input, are counted,
  listed in the window and frozen at publication; no claim is projected, so nobody earns and no OIL question is asked
  of anyone. Personal is the one kind that may hold a placeholder and never asks. Pins as above, re-expressed.]*
- **One answer for everyone in an input (owner D762, D755 (1), D753 — built 12 Oct 26, `[ALL-AVAIL-AS-MEMBER]` step 2
  (d), proved through the doors in step 3).** OIL is earned leave — time off banked — never pay.
  - **One claim an input** (`oilev.ts projectOilInputs`): it carries `people` (the named ids) and `ph` (the
    placeholder, where it holds one) and no `person`; `claimPeople(c)` / `claimPh(c)` read a claim in either shape.
    The item is `i:<iid>` whoever leaves.
  - **ONE default, `claimDefault`:** everyone the input reaches — each named person, and each man of the crowd behind
    its placeholder who is not named in it — follows the input's one answer for the day: more than 0, he earns; 0 or
    not answered, he does not. It ends "each man may still change his own answer" (D660 reading 3, D655 reading 2,
    D682 reading 2), leaves D744 nothing to ask and changes D731 (4)'s line. The answer is given by whoever filed the
    input, anyone named in it (D4760) or an admin, for everyone: nobody gives one of his own or picks people out. Given or
    changed, the others named in it and its filer are told (D4762, `state/notices.ts oilTold`).
  - **Only the scheduler leaves one person out,** in OIL Earn on the day — the switch `<person>|i:<iid>`, unchanged.
    It ends when he leaves the input, also where he then stands behind its ALL AVAIL (`leftAt`, the entry's `h`);
    switched off again after that, it stands (reading R20). A crowd man's switch is read against the placeholder's
    own holding, so ALL AVAIL taken off and dropped back is a new holding and old switch-offs do not come back.
  - **The crowd** is written (`sent['i:<iid>']`) for a claim that HAS a placeholder and never contains a person
    named in the input; it is frozen at publication as before (D44).
  - **A replacement voids the answer** — it was the first man's own — and the question is asked again (the door).
  - **A cancelled or information-only input earns nobody OIL** — `landedStanding` asks the input's own marks first,
    for every day it covers, and still falls back to the row for the rest (a row issued before the build).
    **And it is never ASKED (owner D814, 13 Oct 26 — "Canceled input doesn't need to ask OIL"; information-only the
    same, the agent's reading):** `inputs.ts oilNeverEarns` (the input's own `cx` / `info`) makes `oilGate` answer
    "nothing to ask" at every door, and `oilSilent` (that, or taken off the programme) is the ONE test the "OIL?" tag,
    the day's one list and the bell's scan leave an input out by. An answer already given stays on the record; the
    mark taken off, the input needs its answer again: its sign, its place in the list and its own man's bell come back
    by themselves — and the schedulers' holiday line (a stored notice) does not come back for it. **Taking the mark off
    asks first (owner D816, 13 Oct 26 — "taking the cancel off an input that has no OIL answer for a non-working day puts
    the OIL question first, as 'Accept' does"; built 14 Oct 26, `[OIL-UNCANCEL-UNASKED]`):** `ui/reqdoor.ts rowMark`,
    taking `cx` or `info` off, asks the gate of the input as it will stand (without that mark); where the gate says
    "ask", the take-off is tried and thrown away (`dryRun`), then held (`holdForOil`, kinds `uncx` / `uninfo`) —
    nothing is written until the answer, and the answer and the un-cancel are ONE command (`unmark`, one Undo). Already
    answered, a working day, a leave / medical / personal input, or the other mark still on it: at once, no question.
    An Undo of a cancel, a Redo, a saved plan switched to, a published version loaded: ask nothing (D793 reading 3;
    a load since 1 Jan 27, D4885: it leaves the filed inputs as they are, so no new answer is owed, its note counts none
    and no list opens. Until then D818, D862: `archive/ground-order-and-loads-2027-01-01.md`). The one list itself
    (`ui/pops.ts setOilList`) is headed by the holiday's own name through `sync.ts holidayOwnName`, `plain` where a day of
    it is not a public holiday; it is the day's WHOLE open list (D782); its foot promises "the schedulers’ bells" only
    where a scheduler's holiday line is live for a day still unanswered. Pins: `ui/oilwait.test.tsx` (ON10, ON11),
    `leavewar/holnotice.test.tsx`, `e2e/oil-uncancel-load.spec.ts`.
  - **Leave and medical inputs never earn OIL and are never asked; every other kind that can earn is asked, and its
    answer decides — wherever it is filed** (owner D804, 13 Oct 26 — "As long as leave and medical they don't earn
    oil. For others just ask the OIL question, it may or may not credit OIL" — it replaced D803 of the same morning; `inputs.ts oilAsks` is the list of kinds
    that ask). So an input of kind Other FILED under Unavailable ("→ Unavail") keeps its question, its "OIL?" tag and
    its place in the one list and the bell's line, and earns on its Yes only (`landedStanding` reads it as never
    landed, which credits the man's own answer — as it always did); and the button itself puts the question first,
    as "Accept" does (`ui-contracts.md`, the put-back). An overseas duty asks and earns as before.
  - **OIL Earn's reasons:** a man's own one-person input keeps his words; an input of several, and the men behind
    ALL AVAIL, say whoever filed it.
  - **A day issued before the build keeps the OIL it went out with** (D48, D142): its frozen block is read by the
    legacy reader on that day's own frozen row and yesterday's rule.
  - **The scheduler's own rows (not from an input) are untouched:** a placeholder there earns by default (D43).
  - Pins: `engine/onerecord.test.ts`, `engine/oilclaimcrowd.test.ts`, `engine/phmember.test.ts`.
- *(SUPERSEDED 12 Oct 26 by the one-rule build — owner D755 and D762, which change D470, D18 and D46 on a row that
  came from an input: this bullet is the rule only for a day ISSUED before the build, read off its own frozen block
  by `oilev.ts legacyClaim` / `legacyDefault` / `legacyEarned`. Now a man put in the name box of a request's row — by
  `ui/reqdoor.ts rowPut` — either JOINS the input or, on its only person's puck, REPLACES him; either way he is in
  the input and follows its one answer, and the name box is never "the scheduler's to keep": the re-make writes the
  row's people from the input. The rule as built: "One answer for everyone in an input", above.)*
  **A man in the name box of another man's request row earns from it too (owner, D470, 1 Oct 26 — `[OIL-REQ-NAMEBOX]`,
  `[DB-READINESS]` group A phase 7).** D18 made a second man the scheduler adds UNDER a member's landed request row earn
  from it; the row's name box was left alone, because in every ordinary path it holds the member who filed. A scheduler can
  put someone else there, and that man did the work and earned nothing. Now `oilev.ts landedExtras` gathers the name box
  like the extras — a real person who is not the request's own holder — as ordinary scheduled work on the request's
  address: default yes, his own switch in OIL Earn. The member who filed is never gathered there: he stays in the request
  half, on his own answer, never overwritten (so he still earns when his name has been replaced on the row). A request
  that never asks (Personal) still earns nobody anything. Pin: `engine/oilnamebox.test.ts`.
  **And the box is the scheduler's to keep (Fable's final read, F1):** a request's row is re-made from the request whenever
  the member edits it (`engine/overlay.ts`, rule 6) — keeping the extras, the red box, CX and information-only, and now
  the name box too when it holds someone other than the request's holder (a man of the scheduler's, D470, or a
  placeholder, D46). Before, the member's next edit of his remarks wrote his own name back and took the man, and his OIL,
  off the row with no line anywhere. A former holder left in the box by a hand-over (the request's `leftAt`) still gives
  way to the new one.
- **A recorded answer is revisable in place** (owner, 29 Aug 26 — his pick
  over a dedicated undo/redo; the global undo stack covers immediate
  regret). `oilAnswered(row)` (`ui/inputedit.tsx`) gates the affordance:
  an ask-set, non-dormant row with ≥1 applicable day answered — a decline
  counts. The InputEditor draws an
  "OIL … Change…" row (priced off the current draft via `oilGate`'s
  `force`, saved through the same batch as a gated save) and the Inputs
  page a cyan `.roil` chip (`reviseOil` — rewrites `row.oil` alone, one
  `writeInputsBatch`). Both re-open OilConfirm over every applicable day
  with the standing answers pre-loaded. The days nobody has answered have
  doors of their own beside it: the window's "Answer…", the List's "OIL?"
  and the bell ask the OPEN days alone (`oilGate`'s `days`; D4356, D4357).
  Every save MERGES what it was given over what stands (`mergeOil`; D762,
  D2869), so a day the question did not ask keeps its answer. And an answer
  is written only to the question it was given to (`ui/oilkey.ts`, 23 Dec
  26; D762, D783): its gate is asked again at the save, and where it would
  not put this same question any more (another kind, person, day, amount or
  standing answer, or a holiday taken away) nothing is written.

### The OIL evidence block and its three states

- **One source, one envelope, one gate — the OIL evidence block (21 Sep 26,
  `[OIL-AUTO-REMOVE]`, `engine/oilev.ts`).** This REPLACES the old split gate, in
  which the schedule half read the issued snapshot and the input half read live
  `INPUTS` with no publication check at all. That split let a member move his own
  already-issued credit by revising his OIL answer, produced no amendment when he
  did, and could never produce one for an **OD** claim, which has no row on the
  programme to diff.
  Now a day carries its own answer to what earns, and money comes only from it:
  - **stored on the day** (`Day.oild`, ordinary content — it rides the snapshot, a
    parked plan, an undo and the persistence funnel): the whole-day blanket, the
    per-item marks, and the **three-state** per-person decisions
    (`inherit` / `allow` / `deny`);
  - **frozen into the issued snapshot only** (`Day.oilev`, attached by `daySnap`):
    a projection of every OIL-bearing input covering the date (person, times,
    type, whether the type asks, and the member's own answer) and the resolved
    membership of every sentinel event.
  The live working copy **derives** its block on read and stores nothing derived,
  so it cannot go stale and a plan brought back months later cannot resurrect an
  obsolete projection; every clone of a snapshot back onto a working copy strips
  `oilev` (`drafts.ts:liveDay`). `desiredOilCells` reads the issued block and
  nothing else (`sync.ts:creditFrom`); a snapshot carrying NO block is PROTECTED,
  never guessed at, the same rule the pass already applied to an unresolvable
  snapshot.
  **All OIL now waits for publication** — the schedule's and a claim's alike
  (owner, 21 Sep 26: *"In that case we make it a point to publish everyday so that
  silently earn nothing wont happen"*, plus *"ok u can set it as a reminder to all
  schedulers"* — the reminder is the `OIL_UNPUBLISHED` advisory on any weekend or
  holiday day with money waiting). Then ONE `uniformOil(envMin)` verdict across
  both halves (his worked example: a 4h morning duty + a 4h afternoon claim, both
  published, is one 0800→1700 day → FO; the gap counts), and the credit is
  labelled the SCHEDULE's whenever the schedule earned any of it.
  **Consequence, accepted:** once a weekend day is published, a member deleting or
  re-timing his own input no longer moves his credit. Correcting an issued day is
  unpublish-and-republish under the SAME label, or the end-of-day publish —
  neither costs an amendment number (owner, 21 Sep 26, verified in `publish.ts`).
- **An OIL-only edit is publishable.** The block rides ONE always-present
  aggregate address per day (`oil:<di>`) on its own delta axis beside the
  input-filing axis (`publish.ts:oilDelta`), and the signature binds it
  (`currentBind`). A mark on a published day therefore produces a real delta, a
  real amendment item and an invalid signature. The item reads *"the OIL decisions
  on this day changed"* rather than naming each man: one line instead of twelve,
  and the history still holds the before and after. Per-key addresses were
  rejected because `canonicalDiff` drops an address whose owning row `rowKeyOf`
  cannot resolve, and the block owns no row.
- **The three states, and what cannot be overridden.** `inherit` (absent) follows
  the member's own answer and the ordinary rules; `allow` and `deny` both outrank
  it, and the member's answer is never overwritten, so lifting an override brings
  his word back and the Inputs page still shows him what he said. Nothing
  overrides ineligibility: a dormant input, a cancelled row, a day that cannot
  earn at all, work with no written times, an SC spare, AVALON/BB and an ⓘ row all
  stay at nothing whatever the three-state says. **An `allow` is permission to
  count real work, never permission to invent it.**
  **And the schedule half reads EVERY week, not just the loaded one**
  (owner, 29 Aug 26 — "pull the full day schedule regardless of what's on
  screen"): the loaded week live, every other visited week out of its
  session stash (`engine/weekstash.ts`), whose snapshot carries the publish
  state — read through the parameterized `dayCurVerIn`/`daySnapIn`
  (`engine/publish.ts`, one body with the live wrappers) and parsed once
  per blob (`stashOilWeek`, string-identity cache). A never-visited week
  has published nothing, so live + stash is the whole session; before
  this, navigating off a published weekend let the reverse sweep collect
  its credits.

### Which published version pays, and the guards on a credit

- **A day’s OIL comes from its latest published version, however old the day — no lock, no clock**
  (owner, 20 Sep 26 — D142, recorded 24 Sep 26). The latest amendment, or the EOD if that is the latest,
  is what happened: a later amendment or EOD that takes a man off a past day takes that day’s OIL away
  (confirmed by him), and an issued EOD is the final word on the day. It superseded the 11 Sep "lock earned
  OIL on an already-worked day" lean (backlog item `[OIL]`, archived 24 Sep 26); there is no lock to build.
- **A holiday declared or taken away on a published day waits for an amendment, whoever is on it** (D2, D43, D142; the look-back's
  R1-1, 28 Dec 26). A day's OIL key says whether the day can earn at all (`oilev.ts oilEvidenceKey`: `no` where the decisions would
  stand). Without it a day whose whole work was an ALL / ALL AVAIL puck keyed the same as an earning day with nothing decided, so it
  read 0 pending and the crew's OIL never followed. The four names fall with it, and stand again when the holiday is put back as it
  was (D103). On a day signed and not yet published they stand until D4496 is built. Pinned by `src/engine/oilholidaycrowd.test.ts`.
- **A published day keeps the Logic values its OIL was worked out from** (owner, D592 (4), 5 Oct 26 —
  `[OIL-WORK-START]`; D48, D142; confirmed for all three, as built, by D2044, 14 Nov 26 — D2014 had asked whether the
  full-day line should wait for the next amendment on the untrue premise that it moved published OIL at once). Three Logic values enter the arithmetic: the nominal report lead (read only where a
  line has no in-time or Rally entered), the flight debrief after landing, and the full-day line (`VCONF.reportLead`,
  `debrief`, `oilFullMin`). Until 6 Oct 26 all three were read LIVE on the path from an issued day to its credit, so
  changing "Nominal report before T/O" from 3h to 2h30 took a published full day to a half at once — nothing pending,
  the four sign-offs standing (W1 of the Codex stack check). Now:
  - **kept:** the evidence block carries them (`OilEvidence.rv`, on a day that earns), written from today's values
    whenever the block is built — so `daySnap` freezes them with the rest at every publication (first publish, an
    amendment, Unpublish then publish; a future EOD must use the same freeze point);
  - **read:** every reader of a block's OIL uses the block's own — the work walk (`oilev.ts oilDayWork` → `oil.ts
    dayOilWork`'s `rv`), the amount (`oilev.ts oilAmount`, the ONE body the credit, the board's figures and the publish
    reminder call), the credit pass per date (`leavewar/sync.ts desiredOilCells`), the green edge and OIL Earn figures
    on an issued face (`ui/oilmode.ts`), and the "can this row earn" reads. The working copy's block always carries
    today's. A block with none (an earlier build's) reads today's, as before, and is compared on nothing (D56);
  - **told:** where today's values WOULD write some man's OIL record for the issued day differently — his amount OR the
    worked times stored beside it, which the Leave War's clash check and the day's sheet read — the day has ONE pending
    change of its own (`publish.ts oilRuleDelta`, address `oilrv:<di>`, beside and never folded into the decisions
    entry or an edited request's line). It reads "OIL on this day · Logic values changed since it was published", with
    the value (old → new) and each man (old → new) under it; the sign-offs fall with it (D103) and it clears when the
    value is put back (D98). A Logic change that would write every record on that day exactly as it stands raises
    nothing — the rule D186's printed brief lead follows. The next publication applies today's values and keeps them;
  - **since D2046 (16 Nov 26, `[WARN-WORDS-STANDALONE]` piece B) a FOURTH kept value, the assumed flight length
    (`fltLen`):** a sortie with its take-off and no landing earns to take-off + it, so a change to it reads pending on a
    published day where it would move somebody's OIL, named "Logic · A flight with no landing typed" in the pending list;
    a block kept before it carries none and reads today's, raising nothing (`oilev.ts oilKeptVals`, `oilValsSame`; pin
    `leavewar/assumedlanding-published.test.ts`). "Three values" below reads "the kept values".
  - **signed:** each sign-off's binding keeps the three values as they stood at signing (`orv`, earning days only) and
    falls when the day as it now stands would be written differently under those values than under today's
    (`publish.ts oilRvBoundOk`) — so a day not yet published, or an amendment waiting, cannot go out as a half day on
    four signatures given for a full one.
  An in-time or Rally changed after publishing needs none of this: it is day content, pending as ever, and the credit
  reads the published version's own lines until the day goes out again. Insights' hours still move at once (D482).
  Pins: `leavewar/oilworkstart-published.test.ts`, `ui/oilworkstart.test.tsx`.
- **Only the issued schedule pays, both directions** (owner, 21 Sep 26 — R-1, D2,
  from the cross-provider bug check; triage in
  `docs/superpowers/specs/2026-09-21-oil-bugcheck-fixplan.md`). The credit pass
  used to gate each date on the war's calendar LIVE, before the issued block was
  ever opened, while whether the day EARNS is frozen into that block — so the two
  directions disagreed. Revoking a public holiday on a published day swept
  everybody's day in lieu on the next pass, silently, with no amendment and
  nothing on screen; declaring one afterwards paid nobody. Now only an unreadable
  date skips before the snapshot is resolved and the frozen `ev.earns` decides
  both ways: a day that starts earning after it went out waits to be published
  again, and `validateCore` says so on the day (`OIL_STALE_DAY`). The block's own
  ISO must also match the date it is read under, or the date is protected.
- **The live roster is not a second money authority** (owner, 21 Sep 26 — R-2, D3).
  `creditable` consulted the current Leave War roster, so archiving a man on the
  Monday deleted the day in lieu an issued Saturday had already promised him. Who
  earned was decided at publication and frozen; nothing the roster does
  afterwards reopens it. The guard now rejects only a SENTINEL — not a person at
  all. An archived man, a hidden SANS and a NAMED ground-crew body all keep what
  they earned; the credit lives on the person and the date, so it lands and waits
  for the row.
- **A cancelled or ⓘ landed row earns nothing** (owner, 21 Sep 26 — R-2, D3). The
  schedule half skips every `src` row so the accepted claim owns it, and the
  input half then never looked at the row it had landed on — so cancelling that
  row, or turning it ⓘ info-only, left the claim paying for work the schedule
  itself says did not happen. One body decides it now (`oilInputEligible`),
  shared by the money and the mode, so the board can never offer a toggle on a
  claim the credit path has already ruled out.
- **A removed request is silent everywhere** (owner, 21 Sep 26). `availableFor`
  applied that to commitments but not to the away-making types, so a LEAVE,
  MEDICAL or overseas duty request the scheduler had turned down still kept its
  man out of ALL AVAIL — missing from the membership frozen into the issued day,
  and underpaid, with nothing on screen to say why.
- **A mask hides decisions, it does not delete them** — and that now holds at the
  WRITER, not only in the reader. The day blanket and an event's switch make
  `oilPersonOn` answer false for everyone beneath them; reading that masked false
  back as a man's own answer meant a tap deleted a stored `deny`, or wrote an
  `allow` over a member's own No, while the puck stayed dim and said nothing.
  Both writers now refuse under a mask, the board refuses the gesture and names
  which mask is on, and a masked puck is drawn inert.
- **Never overwrites.** A date already holding anything else — a leave bid,
  a synced leave cell, a hand-typed marker — is left alone and raised on
  Leave War's clash strip (`kind:'duty'`) for a human; where the same date
  holds a wire-2 leave cell, **leave wins** deterministically (the two
  reconcilers must not fight over one cell). A hand-typed FO/HO matching
  the verdict is taken over in place, like ingest's confirming upgrade.
  **Each clash line names where it can be undone (`[ABSENCE-SMALL-SEEN]` 1, 28 Sep 26 — the re-test's W6 N2).** Every
  line used to end "— resolve on the sheet", but leave filed on the Inputs page has no control on the day's sheet, and a
  published war's approved leave cannot be sent back from it (21 Sep 26). The way out follows the record in the way —
  for a worked weekend what the day already holds, for two leaves the one a person can act on (`sync.ts clashWayOut`,
  carried on each clash as `wayOut`): a bid → "decide the bid on the sheet"; leave the war approved → "send the leave
  back or delete it on the sheet"; the same once its war is published → "the leave is published: step the war back to
  BIDDING CLOSED to change it"; leave filed on the Inputs page → "change the leave on the Inputs page" (`ui/Chrome.tsx`
  `WAY_OUT`). Pinned per holder by `leavewar/clashwayout.test.tsx`.

The interface — the board's **OIL Earn** mode and the **green edge** on the puck
— is `docs/ui-contracts.md` §OIL on the schedule. The register of every ruling
this obeys, and the two clashes it found, is
`docs/superpowers/specs/2026-09-21-oil-behaviour-register.md`.

Tests: `src/engine/oilev.test.ts` (the evidence block, publishability, the three
states), `src/ui/oilmode.test.tsx` (the board mode and the green edge),
`src/engine/oil.test.ts` (the computation), `src/engine/oilworkstart.test.ts` (where a
flying line's day starts), `src/leavewar/oilworkstart-published.test.ts` and
`src/ui/oilworkstart.test.tsx` (a published day keeps its OIL; the pending line),
`src/leavewar/oilsync.test.ts` (the wire, the partition, the clashes, the
input claims), `src/ui/oilconfirm.test.tsx` (the ask sheet),
`counters.test.ts` (earned OIL in the balance and the OIL BAL figure).

## The leave year (M5a) — a person's LVE, CCL, FCL, PL, EL and CL figures (owner D1479, D1224, D1235, D1473, D1474, D1489, D1490, D1492 — 28 Oct 26)

**This section SUPERSEDES, for LVE, CCL, FCL, PL, EL and CL, the older reading "a balance is opening + granted − drawn"**
(`counters.ts balanceOf`, `known-gaps.md`, the older Leave War specs — marked superseded here, M5a, 28 Oct 26). **OIL is
unchanged:** it is never typed (D1209, D1255); its balance is still the OIL tracker's ledger — opening + earned + awarded +
corrections − taken − expired — and its `opening:` rows stay bare numbers. The build spec is
`docs/superpowers/plans/2026-10-28-lw-m5a-build-spec.md` §1; the engine is `src/leavewar/engine/leaveyear.ts` (pure: no
store, no clock — the caller hands in the app's today, `memberToday`) and its test `leaveyear.test.ts` is the spec's §1.5
worked table, one `it` a row (the walk's and the tests' expected figures). What is stored is `data-schema.md` §A person's
leave figures.

**The typed figure and its snapshot.** A person's figure is the one last TYPED from the official leave app: the figure
(`amount`), for LVE its carried-forward part (`cf`), the DAY it was typed — **the app's today, `memberToday`, never the
machine's clock** — who typed it, and the SNAPSHOT: his approved leave of that kind as it stood at that moment, a day or
a half at a time (`date`, `am | pm | day`), never a total. Typing again only corrects the figure and starts the count
afresh (a save of either LVE box writes the whole row afresh).

**How a leave's days are counted.** By the war's one charging rule (`engine/charge.ts chargedDays`: a weekend or holiday
charges nothing, except a pilot's run of 15 or more days of LL / OL, 19 Sep 26 — and, once [LW-LEAVE-KINDS] is built,
EL, MAT, NPM, ADL and Other leave (OTL), which charge every day they are on, D3207, D3230), run on three stated sets of leave: the
approved leave now, the approved leave of the snapshot, and the approved leave with the pending added (so a pending bid
that lengthens a pilot's run past 15 days changes only War bal and Pending, never App bal). **A date no period covers is
charged by the plain rule** — a weekday 1, a half .5, Saturday and Sunday 0, no holidays known (reading 17; before M5a
such a date charged nothing). **Both the snapshot and today's leave are charged NOW**, by today's periods, holidays and
runs: leave already approved when he typed never moves App bal; leave approved since is charged as the war now counts it,
so a holiday later found on one of its days gives that day back. ("App bal" is the figure the screens call **Official bal**
since D2810.)

**Leave before his post-in date is never deducted (D2747, built 27 Nov 26 — [LW-POSTIN-BALANCE]).** Each of the three sets
is charged WHOLE, then every date before his post-in date is dropped from the charges (`leaveyear.ts beforePostIn`): a date
before his current stint that falls in none of his earlier stints — before his first, or in ANY gap between them (a man
back from overseas, once or twice; the scenario designers' find, 27 Nov 26). A man the war shows no row for (a SANS man
while SANS is off) is counted with his own stored posting laid on (`store.ts peopleCountedFor` → `withStored`). A leave across the date keeps its run, weekends and holidays as they fall and only its days
before the date go; the snapshot's days are dropped by the same test, so the order of typing and approving never matters,
nor a post-in date moved later. A day of an earlier stint still counts (a figure typed then stays right), and a day after a
posting out is untouched (D4242). A man the count has no record of, or one with no post-in date, has nothing dropped. The
grid still draws the leave (D2747); Days taken and the grid's second line still count it (not ruled — filed).

**The formula (spec §1.3).** *delta* for a date = what the approved leave now charges on it, less what the snapshot
charges there NOW for both (negative where a leave was shortened, moved off or deleted). *net(y)* = the sum of *delta*
over the dates of year *y*; **a date before the typing year counts in the typing year** (a change to an earlier year's
leave moves the figure now). Grants dated on or after the day typed still count (as days given back in their year).
- **CCL, FCL, PL, EL, CL:** App bal = typed − every net. **No years, no roll-over** — on 1 Jan they stand as they are
  (D1489); the new figure is typed from the official app.
- **LVE has two pools** — carried forward *CF* and this year's *AN* (= typed − cf). **The year's rule**, for any year *y*
  with *C* the carried forward at its start (*cf* in the typing year, the roll-over's *new CF* after): net(y) ≥ 0 comes off
  CARRIED-FORWARD FIRST (D1224) — *CF = max(0, C − net)*, *AN = AN − max(0, net − C)*; net(y) < 0 (days given back)
  leaves *CF = C* and takes the days off *AN*, i.e. **days given back first cancel days taken that year (the netting)
  and only the rest go back to THIS YEAR'S leave, never to carried forward** (reading 18 — after 1 Jan the war can show up
  to that many days more than the official app, until App bal is typed again).
- **Each 1 Jan after the typing year, up to this year (D1235, D1474):** the carried-forward left goes; *new CF = max(0,
  AN)* (nothing if below zero); *new AN = the grade's days held on that 1 Jan + min(0, AN)* — what was overdrawn still
  comes off (−2 + 33 = 31). **No grade on that day adds 0** (the roll-over still happens). **A grade, or a grade's "+ days",
  changed after 1 Jan counts from the NEXT 1 Jan (D1490):** the grade and its days as they held ON that 1 Jan are read
  (`gradeDaysOn`); a deleted grade adds nothing from the day it went and keeps what past 1 Jans added (reading 11).
- **Days in a year after this one** (leave approved now for next January) come off now (D1479), **from the total only** —
  App bal = *CF + AN − Σ net(y) for y after this year*; this year's "incl. N carried fwd" is untouched, since those days
  use next year's carried forward (D1218, D1473). A later-year day already approved when he typed is in the snapshot, so
  it is inside the typed figure and never comes off again.
- **Never typed** reads as typed 0 (cf 0) on **1 Jan of the year of the war's earliest period** *(built 27 Nov 26 — D2746: `KindFigures.notTyped` says so — no typed row, no old opening — and the Balances page and the person window read "Not typed" — for LVE alone once D3205 is built, the other kinds then on trust ([LW-LEAVE-KINDS]) — the below-zero question waiting for a figure; the count underneath is unchanged; a leave before his post-in date is never deducted — D2747, above)* (reading 4; this year when
  no period exists) with an empty snapshot — it moves if an earlier period is created later; each 1 Jan since adds his
  grade's days and his approved leave since comes off. An old `opening:` row of these kinds (demo data, D56) is read the
  same way, its number as the figure — never skipped, and never a loop from the year 1970 (the years run from the start year
  to this year plus the last year holding any of his leave). Once [LW-LEAVE-KINDS] is built, an old `opening:` row of CCL,
  FCL, PL, EL or CL no longer counts as typed: that kind is on trust until a figure is typed in TALON, so emptying the box
  always puts it back on trust; LVE's old opening still counts as typed (his D3258).
- **"All leave taken"** (the figure `lvetot`, LL + OL + OIL + CCL + FCL + CL + PL, shown on no page since M5a) keeps the new
  kinds out, Other leave too, as it keeps EL out (his D3256); their days show in their own Days taken columns.
- **The year turns on the app's today** (`memberToday`), so the roll-over, "this year" and the typing day all agree with the
  clock the rest of the app uses.

**Pending, War bal, taken.** **War bal** = the same formula run with his pending leave counted as approved; **Pending =
App bal − War bal** (D1479 — so the tile always adds up), both every year, in days never requests (D1217). In one corner
the two readings part: a pending day in a year whose carried-forward has since ended costs nothing more, so it shows no
pending figure though the request still waits (reading 19, spec row 8). **"Taken"** (the LVE tile's "3 taken") = his
approved LVE days charged on dates from 1 Jan of this year up to today (a leave ahead is not taken). **MED** = medical
days (ATT C, HL, OML) this year up to today, calendar days, a half .5. **Days taken** (the Balances page, D1484) = for each
column (LL, OL, OIL, CCL, FCL, PL, EL, CL, MED, CSE, OD), its days on dates inside the View period up to today, approved
only — the leave kinds as charged (weekends free; EL, MAT, NPM, ADL and Other leave every day once D3207 and D3230 are built), **MED, CSE and OD as calendar days**, since none of them is charged
against a balance (a two-week course reads 14 — reading 20). The grid's second line beside a name is his LL and OL days in
the View period, approved and pending, as charged (`annualUsedIn`).

**One engine, every reader.** `personFigures` (and `daysTaken`, `annualUsedIn`) take the leave as an input — approved,
pending and an optional what-if set — so the bid windows' "what is left if I place this" and the below-zero ask (D418) read
the same engine as the person window, the Balances page, the grid's figures, My leave and Approvals' LVE BAL. The store's
bridge is `leavewar/state/store.ts leaveFiguresOf(pid, whatIf?)`. Tests: `leaveyear.test.ts` (the §1.5 worked table and the
rest of §1), `leavewar/m5a-gate.test.ts` (who may write).

## Editable rules (Logic tab)

`VCONF` (20 numbers plus reportText) + `SHIFT_HARD` (6 gradings), admin-only.
reportText is a single-line text setting beside reportLead, default
`IN TIME + WX/NOTAMS`, max60 characters. Trim, replace CR/LF with spaces and
restore the default when empty. It travels in the same rules.v override record,
with reset, snapshot/export and Undo; numeric keys retain number validation.
The normal parser reads minted text and the leading first valid clock wins.
`RULE_STD` frozen standard; `RULE_SPEC[k]={t,u,lo,hi}`. `ruleParse` accepts
"12h", "2h20", "90", "0700". Storage keeps ONLY the diff in
`localStorage['sqn142_rules']`; `rulesLoad` (called by `initStore` at boot —
do not remove) treats storage as untrusted: number, finite, in bounds.
**Beside the diff the record keeps `by`** — who last changed the brief lead and each value OIL reads, and when (25 Dec 26,
D4293 T7, D4191; `RULE_WHO_KEYS`, `rulesStamped`). The `settings.rules` command puts it on as it stores, so no writer
carries it — but only a plain save opens that command: one made inside `store.group` or any other running command is written
as it stands and would lose the names, so no app code does it (`state/rulewho-scan.test.ts` reads the source for one).
`rulesReset()` clears every value but not the record while a name is held. Pins: `state/rulewho.test.ts`.

  - **Kind-picker rule notes have ONE source, on the picker AND the Logic page**
    (owner, 30 Aug 26). `wavetpl.kindNote(k)` is the single count-free summary of
    each kind's checking rule, verified against `validate.ts`/`events.ts`; the editor
    and the Logic "Wave types at a glance" group render the SAME strings. Deliberately
    NOT `SAWAVE.note` (keeps its "2 MAIN + 2 SPARE" count for the built-in popup where
    the count is real). When a kind's rule changes, update rule + `kindNote` + the
    Logic "standby lines" row together (`logic.test.tsx` pins it). *[AMENDED 15 Oct 26 by D928 (the Logic page
    rewritten): the "Wave types at a glance" group and "The standby lines" are gone; each kind's `kindNote` is now one
    check line on the Logic page (Flying lines; Standby) — still the SAME strings, still pinned by `logic.test.tsx`.]*

## Stores configuration (`engine/stores.ts`, owner, 7 Aug 26)

The squadron's stores list — **TPOD, 2 TKS, NAV, N/C, 3 TKS, CL** by
default (the owner's order, 8 Aug 26 — set on the deployed site and asked
for as the default; the keys never moved, so no saved jet config or saved
list was affected) — used to be a fixed `const` in `ui/html.ts`. It is persisted state
now, the same shape `rules` has: `STORE_CFG: [key,label][]`, editable through
`addStore`/`delStore`/`renameStore`/`moveStore`, saved through `storesSave`,
loaded through `storesLoad`, and reset through `storesReset`. Rendering and
the pen's interaction rules are `docs/ui-contracts.md` §Stores configuration;
this is the storage side.

**A separate storage key, `localStorage['sqn142_stores']`, deliberately not
folded into `rules`.** `rulesReset()` does `store.set('rules', null)` — it
nulls the ENTIRE key, and `logic.test.tsx`/`rules.test.ts` both pin "reset
restores the standard exactly" against that behaviour. If the stores list
shared the `rules` key, resetting the rulebook back to standard would
silently wipe a squadron's customised stores list as a side effect of a
completely unrelated action — a scheduler resetting `VCONF.crewRest` back to
12h should never touch what stores a jet can carry. Two keys keep the two
resets independent.

**Whole-list-on-deviation, no per-entry diff.** `rulesSave` only ever writes
the entries that differ from `RULE_STD`, because a rule is an independent
number — `crewRest` changing does not imply `briefLead` changed too. A
stores list is not that: it is one ordered, renameable sequence, and its
order and its labels ARE the data, so there is no meaningful smaller unit to
diff against. `storesSave()` therefore writes nothing at all when the list
still equals `STORE_STD` (`storesAreStandard()`), and the full array,
whole, the moment it deviates in any way — one rename is enough to write
every entry, including the five untouched ones.

**Load validation treats storage as hostile input**, the same posture
`rulesLoad`'s scar comment documents for `rules` (a plain string once
poisoned the crew-rest maths because `isFinite("840")` is true). `storesLoad`
walks the raw JSON and drops anything that does not survive, in order:

- the top-level value must be an array; anything else is ignored outright
  and the standard six stand;
- each entry must be a 2-element array of two strings — a `[key, label]`
  pair, nothing else;
- the key must match `^[a-z0-9]+$` (same charset `storeKey` produces —
  non-alphanumerics stripped, not replaced) and must not repeat one already
  accepted;
- the label must be non-empty after trimming and at most `MAX_LABEL` (16)
  characters;
- at most `MAX_STORES` (24) entries are kept — later ones in the array are
  simply not read once the cap is hit.

If nothing in the raw array survives all of that — including when the
top-level value was never an array to begin with — `STORE_CFG` is set to
the standard six explicitly, not merely left at whatever it happened to
hold already, so a squadron never lands on an empty list because of a
corrupted or hand-edited storage blob.

## Key renumbering

`shiftKeys(head,pos,ix)` renumbers keys when a row is deleted, over
`SCHED.pending`, `SCHED.changes` and every AL's live `keys`.
`shiftAircraft`/`shiftFormation`/`shiftWave` compose it. Deleting a wave no
longer touches any duty block (owner, 13 Aug 26 — duties are decoupled from
waves; see §the duty block, and `.claude/rules/decisions/scheduler.md` §Settled before this list → Waves & duties). `saDutyIx`
survives in `waves.ts` but the wave-delete path no longer calls it.

## Re-ordering the SECTIONS (display order, owner 29 Aug 26)

Distinct in kind from re-ordering a list's rows (below): a scheduler can also
re-arrange the big section PANELS themselves — Programme · Flying waves ·
Duties · Sims · Ground Programme — on both surfaces. That order is a pure
DISPLAY sequence held on the day as `d.secOrder`, resolved by
`engine/order.ts secOrder(d)` (a day's own arrangement first, then the admin
house default for anything it did not list, then the canonical
`['prog','waves','duty','sims','ground']` as a final safety net; unknown keys
and repeats dropped). It is **never a slot key, never in `SCHED.*`, never an AL
amendment** — a section move touches no row inside any array, so every
`di.gi.li.ai`/`d:`/`s:`/`g:`/`a:` key and everything `validate()` and publishing
read is byte-identical (pinned, `engine/secorder.test.ts`). Its one write path is
`state/store.ts moveSection` (`histPush` + `notify`, no `markEdit` — one undo
step, not an amendment); it rides undo and the week-stash because
`histSnap`/`weekStashSnap` serialise `DAYS` wholesale, and a whole-day template
carries it (`engine/daytpl.ts` `secOrder` on the blob). Contrast the row reorder
below, which IS a key-remapping amendment.

**The DEFAULT arrangement is admin-set (29 Aug 26 pt.2).** Two GLOBAL defaults an
admin configures on the Admin → Squadron config page (`ui/AdminPage.tsx
ArrangeDefaults`), each a persisted-config singleton on the `wavehide` footing —
in-memory value, `*Save` writes `null` while at the un-customised baseline,
`*Load` sanitises untrusted storage, boot-loaded in `initStore`:
- **`SEC_DEFAULT`** (`engine/order.ts`, key `secdefault`, default the canonical
  five) is the fallback `secOrder(d)` uses for any section a day did not arrange
  itself — so an un-arranged day follows the house order and an explicitly
  arranged day still wins. Display-only, exactly like `d.secOrder`; when it equals
  canonical (the baseline) every render is byte-identical, so parity stays 728/0
  and the never-booting reference is untouched.
- **`WAVE_DEFAULT`** (`engine/reorder.ts`, key `wavedefault`, default EMPTY = off)
  is an order over the built-in wave kinds (`fly`/`sc`/`avalon`/`bb`). It is
  applied ONLY at wave-ADD time, and only on a day that is not signed off
  (`ui/board.ts addWave`/`addWaveFromTpl` → `waveInsertSlot` → the tested
  `moveWave`): the new wave lands in its kind's slot instead of at the bottom,
  never re-ordering an existing day and never touching a published one (a wave
  move is a real amendment — "new schedules only", owner). Unset ⇒ a new wave
  appends exactly as before. Pinned: `engine/arrdefaults.test.ts`,
  `ui/wavedefault-add.test.tsx`.

## Reordering a board list

Every list on the board — flying lines, jets inside a formation, Duties,
Sims, Ground Programme, the overall programme, overall notes — can be
dragged or nudged into a new position through `applyMove(fromAddr, toAddr)`
in `engine/reorder.ts`. Addresses are `mv:<kind>.<container…>.<index>` (`ac`
aircraft, `d` duty, `s` sim, `g` ground, `p` programme, `n` note). For every
kind but `ac`, two rows may exchange places IFF their addresses agree on
everything but the last component — one test that enforces every
containment rule at once (a duty row cannot change block, an AMT row cannot
become an OFT row) with no per-kind special casing. **A row moves only
within its own list**; a move that would cross lists is refused, and moving
a row *between* lists (a line to another Go, AMT ↔ OFT) is out of scope by
owner decision — delete-and-retype stays the path there.

**A flying row's address means two different things, and the drop decides
which.** The grip on a flying row carries the full aircraft address
`mv:ac.di.gi.li.ai`, because a flying row *is* one jet — but the owner asked
for both a formation that travels as a block and jets that resequence
inside it, and there is only one grip. `applyMove` resolves it off the drop
target: land on a sibling jet (same `di.gi.li`) and `moveAircraft` swaps the
two jets; land on another formation in the same wave (same `di.gi`,
different `li`) and `moveFormation` carries the whole formation, jets in
order; land in a different wave and the move is refused outright. That is
the only reading consistent with "a jet may never leave its formation" — a
drag ending outside the formation cannot mean "move this jet there", so it
can only mean "move this formation there".

**`permuteKeys`/`moveKeys` (`engine/keys.ts`) are the bijective sibling of
`shiftKeys`'s splice.** `shiftKeys` handles a delete: marks on the cut row
are dropped, marks after it slide down one. A reorder is the opposite
shape — every row survives, it only changes address — so the remap has to
be a bijection: `permuteKeys(head, pos, oldOf)` takes `oldOf[newIndex] =
oldIndex` and rewrites `SCHED.pending`, `SCHED.changes` and every issued
AL's `keys` through it. An index outside the permutation is left alone (a
stale key from a longer list is inert), never dropped or collided — drop
one and an issued AL silently forgets an amendment; collide two and one
amendment permanently re-labels itself as being about a different sortie.
Neither failure shows on screen, which is why it is tested on its own
before any mover calls it. `moveKeys(head, pos, from, to, len)` is the
one-move wrapper — the splice-out/splice-in permutation of a list of length
`len` — and `from === to`, an out-of-range index, or a missing `head` is a
no-op.

**A move marks the row at its NEW address, against the rule that a DELETE
marks nothing.** `markEdit()` with no key is how a delete avoids re-marking
the address it just vacated; a move's row still exists and its position is
what changed, so it marks its own new address — `ff:di.gi.to.cs`,
`dr:di.wi.to.role`, `gr:di.to.prog`, `ap:di.to.prog`, `sr:di.kind.to.label`,
`dn:di.to`, `fr:di.gi.li.to`. That is the same idiom every add already
uses and it tints the row that actually moved. **CORRECTED 17 Sep 26:** the mark is NOT
what puts the day into the next AL — since the amendment core, `dayHasChanges` reads
straight through the canonical `dayDelta`, which is "the one authority for eligibility, the
panel counts and the stored diff". The mark drives the pending TINT and the edit log. So a
move is an amendment because the delta sees it moved, and a mark on a change the delta
cannot see puts nothing in the AL. Re-marking a row that already carried a pending mark is idempotent.

**The Ground Programme's order (D4882; built 1 Jan 27).** The stored list IS the order shown, as in every other board
list. Nothing sorts at drawing, nothing remembers a drag (`gman` is gone), and no place is kept for a line that has left.
All of it is `engine/order.ts`.

- **One reader:** `drawnGround(day)`, the stored rows with their places, less an input's row that stands on the Common
  Programme (`grouprows.ts onCommon`). Whoever asks for the order asks it.
- **What moves a line that stands there:** a drag (`moveGroundRow`, a plain move: that one line, on its own plan); Auto
  sort and Sort all (`sortGround`), every line, a dragged one too. Nothing else. A new start or end moves none, whoever
  gives it and wherever, nor do an input's words, its people (but from ALL AVAIL to named people, or back: another
  programme, below), or its dates while the day its line stands on is still one of its days.
- **The rule** (`ruleOrder`): by start, no time last; at one start the typed items as typed, then the inputs as filed,
  both read off the id, which begins with the moment it was made (`newid.ts madeAt`). Rows whose ids do not say (the
  demo's) keep their stored order. The sorts ask it, an input that comes onto the list, and the Common Programme for its
  inputs of ALL and ALL AVAIL (D955); the drawing of the Ground Programme never does.
- **An input that comes onto the list goes to its time,** the first time or again (`ruledPlace`: the gap where the fewest
  rows stand against the rule, of equal ones the lowest), among the lines that stand there: filed, accepted, moved there
  from another day or from Unavailable, or changed from ALL AVAIL to named people. An Undo is no coming back: it puts
  the list back as it was.
- **Every arrival has a number,** written at the end of the command that brought it (`state/sched-commit.ts keepCame`), so
  no button has to remember it: `came = { t, over, under }` on the input, the number and the names of the lines it came
  between; `arr` on its row, the same number. A saved row that wears another number is of a line that left, and is taken
  away as the day is read (`overlay.ts wearsNumber`). The names keep an input that no saved day has a row of yet (a
  member's filing writes no day, D1751) in the same place at every read. None of it is shown, counted, signed or issued.
- **A rejected, deleted or Unavailable input owns no row, on any plan** (D4781, D4783).
- **The count** (`units.ts turnedByHand`): of two lines that changed places, the rule having them so by that day's starts
  and by today's, their times did it and the time is the one change; anything else is an order somebody gave.
- **The sign** (`timesAstray`, D4883): `ui-contracts.md` §Auto sort and Sort all.
- **A day template** leaves the day's inputs on it, in the order they stand in, fitted in among its lines by time (D5001; `daytpl.ts`, `order.ts fitInputs`).

Pins: `ui/ground-*.test.tsx`. The old passages (the list in time order by itself, the flag of a dragged one):
`archive/ground-order-and-loads-2027-01-01.md`.

**Duties now print in the order they are stored, on both the week and the
board** — dropping the week's fixed `dutySort` (SDO → SXO → OPS-O → …) so a
reorder sticks where it is made instead of being overridden the moment the
week renders. The port's seed data was re-laid to already match
`dutySort`'s output, so nothing looks different on day one. What that costs
is in `src/testing/refwin.ts`'s `reduty()`, which pushes the port's re-laid
`dutywaves` rows into the in-memory reference for parity: it makes the two
structural comparisons in `parity.test.ts` that read `dutywaves.rows` in raw
stored order — the deep-equal of `DAYS` against the reference's own, and the
walk of `collectEvents` — **tautological for duty-row content and order**.
By the time either runs, the reference's rows *are* the port's rows, so a
corrupted duty row (a wrong name, a dropped role, a mistyped time) would
show up identically on both sides and compare equal rather than being
caught. Nothing outside `reduty()` narrows that gap. What still has
teeth: every other field of `DAYS` and `collectEvents` — flying waves,
sims, ground, notes — is still a real comparison against the untouched
reference; wave labels are never touched by the push (only `.rows` is
overwritten), so a wrong or renamed label still fails for real; and a
wave-count mismatch between the two builds throws, from the out-of-bounds
`dutywaves[j]` write, rather than silently comparing nothing.

## Sorting a board section

Where a manual move above is the scheduler's own judgement, sorting is the
opposite move: throw the section's own reading order back at it. Every
section but overall notes gets a sorter in `engine/reorder.ts` —
`sortWave` (flying, by take-off — `parseHM(f.to)` — the jets INSIDE a
formation are a position in the formation, never a time, so `sortWave`
touches `w.formations` and nothing inside one), `sortDutyBlock` (by START
TIME since 10 Aug 26, one call per duty BLOCK — `dw.rows` — never the
whole day at once; it used to be role rank off `order.ts`'s `DUTY_ORDER`,
which shuffled an SC PM desk above an AM one), `sortSims` (by start time,
called once per `kind` so AMT and OFT sort independently of each other),
`sortGround` and `sortProg` (both by start time; Ground's by the whole
rule of `order.ts ruleOrder`, D4882). **Overall notes have no
sorter at all** — prose in a chosen order has no natural key, and inventing
one (alphabetical? first-typed?) would silently reorder someone's argument,
so `sortDay` (below) walks waves, duty blocks, sims, ground and the
programme and stops there.

**Two of the sorters act on the lists of blocks rather than the rows
inside one** (owner, 11 Aug 26). `sortWaves(di)` orders `d.waves` and
`sortDutyBlocks(di)` orders `d.dutywaves`, each by the EARLIEST parseable
time anywhere in the block — take-off for a wave, start for a duty block.
Before this, building AVALON (19:00) and then SC (07:00) left the night
wave printed above the morning one permanently, since a wave could only be
moved by deleting and retyping it.

- **The key is a MINIMUM, not the first row.** That is what makes the
  inner and outer sorts independent, and it is the owner's own worked
  example: a first wave of 0700/0900 and a second of 1000/0800 must come
  out 0700/0900 then 0800/1000 — ranking on the first line typed would
  read 1000 for the second wave and leave the pair as built.
- **The shift hours are DEFAULTS, and the sort reads the CELLS** (owner,
  11 Aug 26 — "these are default times, don't hardcode it … apply the same
  logic based on what u see"). `SAWAVE` stamps 07:00 on a new SC and 19:00
  on a new AVALON, and both are ordinary editable cells from that moment
  on, as is every duty desk `waveDutyBlock` timestamps. So the key is read
  live off `f.to` / `r.str` on every run and **no wave KIND carries an
  assumed hour anywhere in `reorder.ts`** — retype an AVALON to 05:00 and
  it sorts above a 09:00 SC. Pinned by two tests that invert the defaults;
  a `kind`-aware shortcut here would pass every default-timed case and fail
  the first squadron that flies its own hours.
- **A block with no parseable time sinks to the bottom in model order** —
  a BB wave (hours are the scheduler's to set), a wave whose last line was
  just deleted, a duty block nobody has timed yet. Same fallback every
  other sorter here uses for a time-less row.
- **Standalone waves are sorted flat with the rest, not held to the end.**
  SC, AVALON and BB sit outside the day's flying COUNT (`dayCount`), but
  they are read down the day like anything else, so a 07:00 SC comes to
  rest above an 08:00 ordinary wave.
- **Labels are never renumbered.** `WAVE 1` is free text a scheduler may
  have replaced entirely, so a day sorted into 07:00-then-08:00 can read
  `WAVE 2` above `WAVE 1`. Rewriting them to match would clobber every
  hand-chosen name to fix a cosmetic mismatch; the owner was told.
- **Neither has a per-section Auto sort button.** They are day-level
  operations with no one section to hang a `⇅` on, so `⇅ Sort all` is the
  only thing that calls them.
- **A duty block's `sa` marker is a string, not an index into `d.waves`**
  (`saDutyIx`, `engine/waves.ts`), so a wave and the desk it brought can be
  reordered independently without either losing the other — which is why
  these are two separate sorters rather than one paired walk.

**Every sorter is a stable sort of the row's own INDEX range**, never the
rows themselves — `keySort(n, keyFn)` sorts `[0..n)` by `keyFn(i)`, and its
comparator falls back to `a-b` (the original index) whenever the keys tie
or are both unparseable, so equal keys — two formations off at the same
minute, two sims with no time at all — keep the order they already
had. Unparseable keys (`parseHM` returning null) sink to the bottom in
model order. The Ground Programme's compares two rows by `ruleOrder`
instead: at one start, or with no time, typed items first as typed, then
inputs as filed (D4882).

**Every sorter is a no-op on an already-sorted section, and the identity
check runs BEFORE anything else** — `isIdentity(oldOf)` (every index maps
to itself) short-circuits with no model write, no key remap and no
`markEdit`, so pressing "Auto sort" on a tidy section changes nothing and
creates no amendment. This has to run first rather than after the fact,
because the alternative — sort, then compare, then undo the write if it
matched — would still have to invent a key ordering to compare against,
which is exactly the risk overall notes exists to avoid.

**A sorter remaps the amendment key space through the exact same
primitive a manual move uses** — `permuteKeys(head, pos, oldOf)`, the
bijective sibling `shiftKeys` gained for reordering (see above) — over the
identical key-space heads the matching mover in this file already touches
(`sortWave` over `ff:`/`fr:`/`st:`/`ar:`/`at:` plus the bare address,
`sortDutyBlock` over `d:`/`dr:`, `sortSims` over `s:`/`sr:`, `sortGround`
and `sortProg` over their own pair). The two block-level sorters take the
widest heads of all, and both borrow their list verbatim from the matching
DELETE path so the two can never drift: `sortWaves` uses `shiftWave`'s nine
(`wl:`/`ff:`/`fr:`/`st:`/`ar:`/`at:`/`it:`/`tr:` plus the bare seat
address, all at position 0 — the wave index), and `sortDutyBlocks` uses the
`d:`/`dr:`/`dl:` trio the board's block delete renumbers. A sorter that
skipped this would move
a row on screen while its amendment stayed addressed at the OLD index —
silently re-labelling an old amendment onto whatever sortie now sits
there. Like a move, a sorter marks the row now sitting at index 0 of the
section it touched (the same "mark the NEW address" idiom, not the old
one). **CORRECTED 17 Sep 26:** that mark tints the row; it is `dayDelta` that decides
whether the day reaches the next AL (see the move rule above).

**`sortDay(di)` is the primitive `⇅ Sort all` composes over**: every wave,
then the waves themselves, every duty block, then the blocks themselves,
every sim kind, Ground, then the programme, in that order, returning
whether ANY of them changed. **Inside before outside is load-bearing** —
each inner sorter permutes key heads pinned to a FIXED wave or block index
(`ff:0.2.`, `dr:0.1.`), so it must run while those indices still name the
block it was handed; sorting the outer lists first would leave every inner
call remapping the key space of whatever had moved into that slot. The
order on screen would come out the same either way (an outer key is a
minimum over the whole block, which reordering inside it cannot change),
so this is about amendment records staying attached to the right sortie.
`⇅ Sort all` itself
(`board.ts`'s `sortAllCommit`) wraps one call to `sortDay` in
`HIST.lock = true` for the duration — `histPush` (`state/history.ts`)
bails outright while the lock is held, so however many of the day's
sections `sortDay` touches, none of their individual `markEdit`s reaches
the undo stack; only the ordinary `afterSchedMutate()` call AFTER the lock
lifts pushes a snapshot, so Undo takes the whole day back in one step, not
one per section. An already-tidy day never needs the lock's protection at
all: `sortDay` returns `false`, nothing inside it ever called `markEdit`,
and the caller shows "Already in order" instead of pushing a no-op step.

**Nothing sorts itself** (owner, 10 Aug 26 — "prevent a situation when the
scheduler types and the line jumps"). Typing a role into a blank duty cell
used to call `sortDutyBlock` from `boardChange` (`board.ts`) and reposition
the whole block under the typist; that call is gone, and no board list has
another like it. `⇅ Auto sort` and `⇅ Sort all` are the only things that
reorder anything here, the Ground Programme too since 1 Jan 27 (D4882).

## Who a row stores: ID vs CALLSIGN

Two different things live in the model and mixing them up breaks rows silently:

- **Person IDs** — flying seats (`a.p`/`a.w`), duty rows (`r.id`), sim
  `p`/`w`/`pax[]`, the `more[]` overflow on every row, and `INPUTS[].person`.
- **CORRECTED 17 Sep 26 — `ground[].who` and `allhands[].who` store the stable
  person ID now, not a callsign string.** ARCH-STACK 1C (14 Sep 26) changed the write side:
  `setSlotVal` stores the id (`d.ground[ri].who = id`), and the `allhands` arm holds its
  index rather than splicing, so an amendment mark — and the key stored on a published AL —
  cannot come to point at the wrong person. The read side is ONE id-first resolver,
  `whoId(v)` (`engine/people.ts`): a stored id wins, a LEGACY callsign string still
  resolves, and free text that is nobody (`'149'`, `'ALL PILOTS'`, `'EXT SQN'`) stays plain
  text. **Sim `.who` is free text only now** — never resolved to a person at all. The
  printed byte is unchanged either way, because the renderers resolve id → cs.
  Writing a callsign into these fields would reintroduce exactly the bug 1C closed: a
  renamed-and-reused callsign resolving to a different person.

`rowCrew`/`slotVal` read the callsign rows back as IDs, so snapshots, AL diffs
and published days are all ID-based.

**Renaming a callsign** (`renameCallsign(id, cs)`, owner Aug 26). **CORRECTED
17 Sep 26 — it no longer rewrites any row.** Since 1C a rename is a label change that
moves nothing: it sets `PEOPLE[id].cs` and remaps `ID_BY_CS`, full stop. The old
DAYS-walk that rewrote row strings is GONE — and it was not merely redundant, it was
wrong: it missed snapshots, parked drafts and every other week. The one add
(`state/roster-add.ts newPersonProblem` — Admin → Users since `[ACCOUNTS-NEW-PERSON]`, 26 Sep 26, D217; the Quals
page's own `addPerson` is retired) refuses a callsign that resolves to any existing person by id OR callsign, which
closes the reuse back-door. **NARROWED — D286, 26 Sep 26, BUILT 27 Sep 26 (`[POST-OUT-OUTCOMES]`):** the callsign index
(`ID_BY_CS`, `engine/people.ts indexCallsigns`) holds the ROSTER and the placeholders only, so a callsign held only by an
ARCHIVED man is free for a new person, and a typed callsign always finds the roster man; `callsignTakenBy` /
`state/roster-add.ts callsignProblem` is the one test (blank, over 14 letters — said, never cut, D226 — or taken by a
man on the roster). A deleted man (the hidden mark, D290) is in no index. Restoring an archived man while a roster man
holds his callsign is refused (D286 (1) — it never renames anyone by itself); Admin → Users then asks for another callsign on
the spot and restores him under it in one step (D295, `leavewar/sync.ts restoreArchivedAs`), and an archived man is
renamed right on his archived row there — "Save name" (on Admin → Users since `[ONE-DOOR]`, D310; Quals' Archived list
is gone). Rename still refuses a blank, a no-op and a duplicate (`ID_BY_CS` can only
point one way), and it deliberately marks **nothing
pending**: the person in the seat has not changed, only the spelling, and
`rowCrew` diffs identically — an AL full of spelling would be noise. *(Corrected 26 Sep 26: this said "Published day
snapshots keep the spelling they were issued with" — not so, and against D186: a published day reads the callsign
LIVE, a rename updating it at once (`engine/faceattrs.ts` — the issued face keeps CAT, seat, ground crew, SANS and SXO,
"the callsign stays live"). The same live read is why a person deleted outright would vanish from every day he was on, published ones included;
so a delete is the hidden mark instead (`[POST-OUT-OUTCOMES]`, 27 Sep 26 — D290, D297): his record is kept, days he
already flew keep his puck, and every day from his cutoff loses him.)*

## Publishing / amendments

**A deleted man on a published day (`[POST-OUT-OUTCOMES]`, 27 Sep 26 — D297, D299; `state/person-delete.ts`).** The
delete's cutoff is the later of its date and the calendar date (ONE clock — the posting pass's too; the real calendar date,
never the demo's own "today" — D304). **Since 30 Sep 26 (`[DB-READINESS]` group A phase 6 (d)) the delete writes no week:**
every working day from the cutoff is READ without him (`engine/overlay.ts`, wherever a week's days come into memory — the
loaded week, a saved week read for anything, a week never saved; the week on screen right after the delete's command),
and the day's holder saves it without him at his next change to it. Every day BEFORE it
keeps his puck, published or not, and never reads pending for the delete: a published face compares a deleted man's
roster attributes as they stood when the day was issued (`publish.ts peopleAttrsNow`), and ALL AVAIL counts him on those
days as before (`leavewar/sync.ts availableFor`, by date). **An ARCHIVED man is read the same way, by his stints**
(D327, 28 Sep 26 — "shouldnt all avail crowd remain the same as per how that was published?"): in the ALL AVAIL crowd on a
day he was here, out from his archive on — so a day already published keeps the crowd it went out with and reads nothing
pending for it; a day he is NAMED on still reads pending (D321 (7)). Every day FROM the cutoff loses him in every kind of slot —
every working day of every week, as it is read (above; its sign-off boxes, OIL switches and parked plans with it), and the
planning calendar, which the delete writes; a published day to come then reads pending (as any change does). His inputs from
the cutoff go (one spanning it ends the day before, its "till" tail rewritten); he earns no OIL from it. A stored week that
cannot be read, or a read-only (preserved) one holding him on a day to come, refuses the whole delete, nothing changed —
**the week on screen included** (the phase-6 FULL check, Fable's final read F1, 30 Sep 26: on screen it used to go ahead and
a reload put him back; `person-delete.ts stashPreflight`). Nothing brings him back: loading a version
or switching a plan leaves his rows out (`rowsLeftOut`), and an Undo step that would put him back is passed over and
said (`undo/timeline.ts deadRefusal`).

**The amendment batch (25 Sep 26, built overnight under D112) — five rules of this section changed; each is a register
line (`docs/superpowers/specs/2026-09-24-amendment-behaviour-register.md`).**
- **The pending count's unit (D109, AM23): TWO UNITS BEHIND ONE SWITCH, AND ON IS LIVE** ([DRAFT-COUNT-HANDOVER] step 2,
  24 Dec 26, switched on 27 Dec 26; D4207, D4585). `engine/unitswitch.ts unitsV2()` picks the body: ON in every build, in the dev
  server and in tests. Only a test can turn it off, to hold the count of before beside it; no build and no setting can. `publish.ts counting()` is the one place that asks, for the count
  (`dayPendingItemsIn`) and for "Discard N edits" (`dayDiscardCount`); `alIssue` asks for the stamp. No reader asks. The
  stored comparison (`dayDelta`), what a signature binds to and `canonicalUnits` are the same in both.
  - **OFF, for tests alone:** the next paragraph, "The unit counted in with the switch OFF".
  - **ON, live:** `penditems.ts pendItemsOf` counts through `units.ts unitsOf`. On an item kept, its changed times are
    1, its words and marks 1, each person in, out, moved or replaced 1, each in-time or traffic line 1, each new order 1
    (D4165, D4166, D4197, D4210, D4308, D4531). An ALL AVAIL row moved within the day or re-timed is 1, and 1 more, on the line "who it stands for", where the people behind it then differ from what went out, whatever changed them (D4620; `publish.ts crowdOwners`, `state/pendcrowd.test.ts`). An input filed, taken off, arriving or leaving is 1 with its row (D114);
    where it stays on the day and its filing moves, its times and words ride that 1. An input's people are ONE place under
    its id, row or no row, in the same pairing as every other place, so a man replaced on it is 1 and one dragged to it
    from a jet is 1. A person given a part of his own of a shared input (D4540) is 1, his own line, whatever
    else differs of the part (its kind, words, last day, where it stands). `ownparts.ts matchByPart` knows each part before
    anything is paired: a copy, at the same moment (`at`), of an input the day went out with, for one of its people who has left
    it. The stored comparison (`frozenInputMatch`) is run, the parts are set aside on both days, and it is run again on what is
    left, so what became of the shared input (changed, taken off, moved off the day, deleted, filed again) and whatever else he
    is put on or taken off counts beside it. With no part on the day it is run once. What an input with parts goes on as, once its
    own id is gone from the day, is told by its people (`goesOnAs`, 26 Dec 26), never by that comparison, which knows a leave filed
    again by the first person of each: a record new to the day, of its kind and in its place, that keeps at least as many of those
    with no part as it leaves out; of several, the one the fewest changes tell from it. So filed again it is one item, its times,
    words and people (D4540, readings 3 and 6), the same whoever has the part and in whatever order the names or the inputs stand.
    An input that is gone and left everyone a copy goes on as the copy nearest to what it said; where every copy was made another
    kind or put elsewhere, each is its person's part and the input has no line. One nobody was cut from is still the comparison's
    to pair. A record with no moment is a part only where `frozenInputMatch` itself says so. The row his part
    lands is only where that line's tap goes. A part a scheduler rejected is off the day: he has only left.
    An input deleted and filed again that is told as one edit has one row, the old and the new.
    What its landing writes on its row is never a second change. The day's OIL line (with its fold, which takes a part's
    own record, and one an input became, as that input's change; the words go on the line of the record that moved it), the
    Logic-values line and each hidden warning are 1 each, as today. The list is empty exactly when
    `dayDelta` is.
    **What the day prints (D4205, D4208; step 2b, 26 Dec 26)** is opened: `publish.ts warnDelta` goes on storing its ONE `warn:<day>`
    entry, with the same address and fingerprints, so what the four signatures bind to does not move; only
    `publish.ts dayFaceItems` opens it, through `faceparts.ts faceParts`. Each person whose printed marks differ is 1, all his marks
    together (CAT, seat, ground crew, SANS on the day's own date, SXO, posted out where the issue named him); the brief setting is 1
    where it moves a brief the day prints; each warning kept with the issue that appeared, was cleared or changed is 1. The same
    warning is known again by its rule, its people and what it is about (a clash's two items, a SANS line's event, an In-time note's
    wave), one for one, so two worded alike are two. Rings and flags add nothing, nor does a live warning (D185). A setting whose
    every flight has since been given a brief or taken off adds nothing beside another change. An entry nothing names (rings alone)
    is still 1, "What this day shows — changed". Each item carries the part it is (`PendItem.face`) and `ui/pendlist.ts ofFace`
    words that very part (DR5 of D4295), so the lines and the number are one. The setting's line says who last moved it and when,
    from the Logic record (`rules.ts ruleWhoNow`), blank where it is not known (D4293 T7).
    An input's times and words are told apart by `inputs.ts inpWhenKey` and `inpWhatKey`: two inputs have the
    same `inpDetailKey`, their people aside, exactly when both parts are the same, so a field added to that key is added to
    one of the parts. The lines (`ui/pendlist.ts unitWords`): each case is written out there, with the few that keep the older
    words and why; what the day earns is said on whichever line it folded into (D45). An amendment issued this way stores `uv: 2` beside `units` and `ukinds`, and is never recounted.
  Tests: `engine/unitswitch.test.ts`, `engine/ownparts.test.ts` (a part, and what then became of the input), `ui/unitswitch-doors.test.tsx`, `ui/unitswitch-lines.test.tsx`, `ui/unitswitch-words.test.tsx`; what the day prints: `ui/pendprint.test.tsx`, `engine/faceparts.test.ts`. What OFF must go on giving is
  `testing/pendbefore.ts`, written from the code before the switch and never written again. One difference since (28 Dec 26: D2, D43, D142): the
  `no` in the OIL key of a day that cannot earn, which `unitswitch.test.ts` takes out before it compares and holds to 30 made-up days by number.
- **The unit counted in with the switch OFF (D109, AM23).** Every count of a published day's waiting changes reads ONE body,
  `publish.ts dayPendingItems`: the same comparison publication uses (`dayDeltaIn` — the canonical diff against the
  current issued version, the filing axis, the OIL axis), counted by `canonical.ts canonicalUnits` in the unit a
  person counts in — a man or placeholder taken off one PLACE and put on another of the same day is one item; a
  swap two; a man only taken off or only added one; a crowd re-ordered one — and a man taken off a list WHILE the rest
  are re-ordered two (the survivors' order compared on its own, each occurrence apart; a list merely closing up adds
  nothing — Astra's code read, 25 Sep 26); a replacement in one seat one (owner, D113,
  25 Sep 26; restated in D4165 and D4166, 16 Dec 26 — a replacement in a crowd one too and a shared input's times and
  words apart: the unit counted in with the switch ON, above); a request's row and its filing one (✕ on an accepted request's row, or Accept onto a published day —
  owner, D114: `dayPendingItemsIn` pairs the filing with the ground row whose `src` is that request; a filing with no
  row of its own on the day stays its own item; an issued AL also stores its per-kind split, `ukinds`; the load's "Discard N edits"
  — `dayDiscardCount` — pairs the row it puts back with the filing it puts back through the SAME body, `requestRowUnit`,
  so the confirm reads the day head's number: the D114 check, 25 Sep 26, found it reading 2 beside 1). A place is a seat (a flying seat, a sim's FCP / RCP, a desk's holder, a ground row's `who`)
  or a list (a programme who-list, a desk's or ground row's extras, a sim's passengers or extras), named by row id.
  The list is empty exactly when `dayDelta` is. The STORED diff is unchanged; an issued AL also stores `units`, its
  item count in that unit (`alCount`).
- **What a signature binds to (D103, AM13).** `currentBind` gains `pd`: on a published day, the whole pending
  comparison (every `dayDelta` entry, sorted). Anything newly pending — a change in who is behind ALL / ALL AVAIL, an
  edited request's times, a Quals or posting change, a filing — takes the four down; putting it back restores them
  (AM11). This REPLACES D45's signature half (the OIL key still omits membership; `pd` carries it). A draft day's
  `pd` is ''. **To build, [SIGNED-DAY-NAMES] (D4496, 24 Dec 26):** a day signed but not yet published loses its names for the
  same changes, and they return once the change is put back; until then a changed input, a CAT change, a posting, a hidden
  warning or the ALL AVAIL crowd leaves them standing there.
- **A man cut out of a shared input is bound with it (D103, D178; `[ASTRA-LOOK-BACK-FAULTS]` R2-1, 24 Dec 26).** His own
  record is folded into the shared input's one change, so that change's "as it stands" side (`publish.ts inputAxes`,
  `nowKey`) also holds what his record says (`inpDetailKey`) and where it stands (`placeOf`), for each man cut out,
  sorted. So his part changed, deleted, moved off the day or rejected takes the four down, and put back restores them.
  A part already rejected when they signed is left out: it is off the day, as a deleted one is, so changing or deleting it
  there leaves the four (D174, D176 — a request filed since the issue and taken off again is no change), and → Unavail or
  → Ground takes them down.
  Left out: his record's id (a leave filed again under a new one, saying the same, is no change) and the raw filing mark
  (a change of week can clear it) — left out of THIS entry only: the signature's own filing list (`filingKey`) still
  holds the mark, which is why an overseas duty rejected and put back with → Unavail asks for the names again. The record
  comes from the day's own live list (`frozenInputMatch`, `cut`), so one that is another squadron's by that day is not in
  it. The count stays one, and an input with nobody cut out of it keeps its fingerprint. Pinned by `engine/cutinputsign.test.ts`.
- **An input's OIL answer is left out of the signature's OIL key (D2800, D2801 — 27 Nov 26, `[OIL-LATER-PASSES-ON]`).**
  `oilev.ts oilSignKey` reads every answer as unanswered, so on a day not yet published an answer — from the sign-off
  list, the input's own "OIL?" sign or a bell line — leaves the names already signed; every other part of an input
  (who, type, filing, standing, window) still binds. **Only the answer to a question open at signing (D2868, D2869 —
  27 Nov 26):** the binding keeps each input's answer as it stood (`oa`, `oilev.ts oilAnsKept`); one the names were
  signed over that has since changed, or been taken away, takes them down (`publish.ts oilAnsBoundOk`). **An answer is
  Yes or No (22 Dec 26):** the amount stored beside a Yes is compared nowhere, neither there nor in the published day's
  key (`oilev.ts insSeg`); the hours and the Logic values that set its worth are compared on their own. A name signed
  while the question stood open stays through every later change of that answer — its first answer and any change after
  it (D2895, 28 Nov 26): the binding keeps that answer as unanswered, so no later answer is one it was signed over. On a published
  day the comparison key keeps the answer, so it is still a change waiting (the count, the publish button), but the
  binding's `pd` is read with the open-at-signing answers unanswered (`pendingKeyAtSign`), so that answer leaves the
  names there too (narrows D103, AM11). The Logic check (`orv`, D592 (4)) reads the same answers as at signing
  (`oilAnsAtSign`), so a Logic change that moved nobody while the question was open does not take the names down when
  it is answered; one that moves OIL they were signed over still does.
- **The ground programme is bound as shown (`[AMEND-SMALL-SEEN]` 9, 28 Sep 26; D4882).** `publish.ts currentBindNow` digests
  a copy of the day whose ground rows are in SHOWN order: the Ground Programme's as they are stored, then the inputs that
  stand on the Common Programme, in the order they have there. So a re-order somebody can see takes the four down, and one
  that only the stored list has does not; the separate `gord` (the shown order's positions) is retired and always ''. **And on a published day with changes waiting** (found by the
  walk, `scripts/handpass/sf/sf-d9-sort.mjs`): the pending comparison the signature also binds (`pd`) names an added
  ground row by its stored position ("gr:1.3.prog" — the jump needs the real cell), so Sort renamed the waiting rows and
  the four fell with "2 pending" unchanged. `publish.ts pendingKey` now names a CURRENT ground row by its id; an address
  naming the ISSUED day (a delete, or a hole — a sub-cell gone from a surviving row, marked `was` by
  `canonical.ts canonicalDiff`) keeps its issued position, which never moves. A real re-order (a drag, or a sort
  that moved a line) takes the four down, putting it back restores them, in the Ground Programme as in every other list. A binding stored before this re-signs once (demo data, D56). Pinned by `engine/signsort.test.ts`
  (a never-published day, and a published one with rows waiting and an extra taken off).
- **The Original keeps its signers (D95, D102).** `setDayApproved` stores `sign:{[di]:names}` on `SCHED.orig[di]`
  before it clears the four, as `alIssue` always did on an AL; `verSigners(di, ver)` reads any version's.
- **A signer from another squadron is kept with its number (D3337, D2655 D12 — step BL3, 5 Dec 26).** `signNames`
  freezes `signWords(id, di)`: the callsign, and — where his home on the schedule day (`homeUnitOf`) is not the
  squadron of the day — the app's dot and that squadron's number, "Hunter · 142", the number handed in by
  `state/sign-more.ts` (`setSignNum`; the engine reads no squadron rows). A later move never rewrites an issued
  version; `signPeople` is untouched.
- **A load leaves every filed input as it is (D4885; built 1 Jan 27).** `loadVersionToWorkingCopy` takes the version's day
  through `drafts.ts dayFromPlan`, the body a plan's pick uses, on a copy: the version's own record is never written. No
  input's filing is touched and no other day. The rows of the inputs that are on come from the live day; one rejected,
  deleted, under Unavailable or on another day since has none; everything else is the version's, its order, its hidden
  warnings (`w.wo`) and its OIL decisions with it. An input that version had goes to its place there, though its number is
  another by now (`levelGround`'s `asOut`, the one thing in which a load differs from a pick, where such a one goes to its
  time), so loading the version that is out leaves no order waiting for it (D98); one the version had not, or had for ALL
  AVAIL and now for named people, goes to its time. What the version had and the day has not is told from `versionInputs`
  and named in the box (`ui/leftout.ts`: `ui-contracts.md`, "Loading a published version"). `dayDiscardCount` counts against
  the day the load leaves (`dayAsLoadLeaves`), so no change to an input, but an order the load puts back is an edit it
  discards. Pins: `ui/load-inputs.test.tsx`, `ui/load-inputs-random.test.tsx`. The old rule (the filings put back):
  `archive/ground-order-and-loads-2027-01-01.md`.
- **A day template is refused on a published day (D96).** `applyDayTpl` returns false on a published day — see
  §Day templates.

### A published day keeps what it went out with

**A published day keeps what it went out with (26 Sep 26 — owner, D177, D178, D179 "freeze everything for now",
provisional; D183, D184, D185 what stays live; `OUTSTANDING.md` `[LEAVE-LATE-PUBLISHED]`; plan
`docs/superpowers/plans/2026-09-25-late-published-plan.md`).**
Every change that would move a published day's face now waits for the admin: it reads pending, the four fall (D103), and
the face keeps what it was issued with until the next AL (or Unpublish and publish again) — except the few warnings that
stay LIVE (below), which the face draws from today and which never make the day pending.
- **What an issued version freezes, beside its content, marks, filings and OIL:** `snap.inp` — every input covering the
  day, a full copy (`publish.ts dayInputsFrozen`); `snap.w` — the day's slice of the official warnings as they stood the
  moment it went out (the warnings that freeze, and the rings, flags and dashes THEY raise — `validate.ts warnSliceOf`
  reads the bundle's `fz` class; `freezeWarn`, the validator judging the week once through `HOOKS.issuedWarn`), with
  `w.cs` the callsigns its warnings were worded with; `snap.pa` / `snap.rv` — the men on the day as the roster drew them
  (CAT, seat, posting — every man in a person slot of its content (a seat, a sim seat or passenger, a desk, a ground or
  Common Programme name, the extras — never free text that spells an id), every man behind its placeholder pucks as
  frozen, and every man of its frozen inputs; Astra's reads #2, second #1 and #4) and the rule value it prints (a blank
  brief's lead) — kept as published until the next AL, owner D186 ("Q1 yes", 26 Sep 26): the face, the CSV and the print
  draw these (`engine/faceattrs.ts` — the ALL AVAIL window's columns and
  order too), and the pending comparison measures today's `pa` against them, and `rv` only where a FLYING line prints a
  suggested brief (a standby line prints none on screen — Fable's second read #1). **And the day is JUDGED by it
  (owner D1991, 11 Nov 26 — "the published schedule should not be changed by the change of logic and start flagging
  things"):** while the official pass judges the issued week (`validate.ts withIssuedWeek`), each installed issued day
  is mapped to its `snap.rv` (`faceattrs.ts withKeptRules`), and its legs' brief is worked out with the lead it printed
  (`events.ts buildDay` → `reporting.ts flightBrief(f,to,ruleFor(d,'briefLead'))`) — so the live crew-rest breach, the
  tight-turn note and the dotted mark on the day before measure to the B on its face; a kept value that differs from
  today's forces the official pass (`officialDiverges`, `keptRulesDiffer`). **Since D2005 (owner, 12 Nov 26) `rv` keeps
  EVERY Logic setting the day's checks read** — `faceattrs.ts KEPT_RULE_KEYS` (brief lead, step, dekit, tight turn, crew
  rest, debrief, report lead, long day, EP brief, sim debrief, AMT debrief, open end, sim length, days in a row, the SC
  day window, and since D2046 the assumed flight length `fltLen` — a version issued before it reads today's) and `shiftHard`, the SC MAIN clash table (`dayRuleVals`, written by `publish.ts freezeWarn`) — and the
  whole day is judged by them: its events are built (`events.ts collectEvents`, each day under `withDayRules`) and
  checked (`validate.ts`'s day loop and its phantom next-week days) with its kept values laid over the Logic settings
  for that day only (`rules.ts withRuleVals`, restored after). A changed setting reaches the day from its next
  amendment, which keeps today's; it neither starts nor clears a flag there, raised or lowered; an unpublished day
  takes it at once. A rule that looks across days is decided by the day being judged: crew rest by the later day's
  settings (its legs and the day before are built under their own — except the day before's ASSUMED ends, a flight's
  debrief, a sim with no end and an open-ended row, which the judged day's settings measure: `events.ts` tags such an
  event `ae`, `validate.ts crewRestDay` re-measures it), days in a row by each day's own limit (`validate.ts limitOn`,
  next Monday's by `weekctx.ts nextMondayDay`; the dotted run mark carries the breaking day's own words). **The working
  pass** (Edit Schedule, the board, the crew picker) judges a published day with NO change waiting — content, filings,
  inputs, both OIL entries, a hide, the placeholder roster and the printed brief all as issued — by its kept values too
  (`validate.ts untouchedKept`, laid on the day between passes by `faceattrs.ts keepRulesOn`; `weekctx.ts
  keepUntouchedRules` for the neighbours, with the people, the printed brief and — Astra's blind read, 15 Nov 26 — an
  OIL setting change that would change the day's OIL, `oilev.ts oilRuleShift`), so it shows the same as View-only
  Sched; once the day has any change waiting its working copy reads today's settings — it previews the next amendment.
  The crew picker asks each day by the settings the validator judges it by: the day dropped on by today's (the drop
  edits it), every other day by its own (`runIfPlaced`, `restIfPlaced`'s forward probes). The ALL AVAIL window's
  reasons read the world it shows by that world's settings (`ui/AvailWindow.tsx`), and a day's warning list names its
  limits by them (`validate.ts wlbl(s, di)` through `faceattrs.ts withShownRules` — an issued face or a look at a
  version by that version's own). A hide waiting is read from the hides and the last official pass straight
  (`untouchedKept`), and on a day whose kept values differ from today's every warning of its issued judgement counts
  for the hide comparison (`HOOKS.hideNow`), so a hide today's settings would clear never flips the day between passes. **A changed setting never makes a published day pending** (only the
  printed brief lead is compared, D186; `publish.ts warnDelta`): the frozen warnings, judged by the same kept values,
  stay as issued — the "same take-off and landing" advisory's words included (`oil.ts fltMeasuresNothing` takes the
  day's values from the validator). Two things stay on today's settings: **Insights' work hours** (D482, settled —
  `validate.ts hoursEvd` rebuilds the official events with today's settings when a kept value differs) and **OIL**
  (`oil.ts` reads `ruleNow`, today's value under any overlay, and the validator's OIL block runs whole under
  `rules.ts withLiveRules`, so its earning test's availability reads today's too — D2005 leaves OIL as it was; its
  pending axis `oilRuleDelta` (D592) is unchanged and can still read a published earning day pending). A version issued
  before D2005 kept the brief lead only, or nothing: the rest reads today's (demo data, D56). Known limits, D2005: the
  suggested-brief and rally ghosts on the screens read today's (the face's printed brief excepted); a puck's chip
  tooltip ("Crew rest breach (<12h)"), a same-time line's box title and the R box's own timing-fault title (its
  "suggested brief", `reporting.ts reportingIssuesForWave`, read with today's brief lead — a title, no ring) read today's
  settings; on a published OIL-earning
  day whose "same take-off and landing" line measured OIL when it went out, a Logic change that leaves it measuring
  nothing shows that advisory's kept words ("the day still earns from the report and debrief") beside the live "no
  usable times" line (the issued credit is still the kept one, D48; by D592 the change should read pending there — not
  checked; a question for him); the neighbour week's hides and OIL entries do not decide whether its day keeps its values; the window of
  neighbour days the official pass reads is sized by today's days-in-a-row limit; the day before's assumed end copied
  past midnight for a clash is measured by its own day's settings. Pins: `engine/published-day-logic.test.ts` (D2005), `published-day-logic-reads.test.ts` and
  `published-day-logic-picker.test.ts` (the two blind reads' findings), `state/published-day-logic-neighbour.test.ts`,
  `state/kept-rules-neighbour.test.ts`, `engine/rulesfirst-7-published-day.test.ts` (W73, D1991, 7.1). `snap.ros` — the aircrew roster at
  issue, which the day panel's "free all day" counts on the issued face; drawn, never compared (a man joining the squadron
  would otherwise make every published day pending — Astra's second read #3).
- **The inputs on a date — ONE reader, `inputs.ts inputsOn(dt)`** (with `inputOn`, `inputOnAny`). While a frozen version is
  installed (`withFrozenInputs` — by `ui/html.ts withDaySnap` for an issued version, and by `validate.ts withIssuedWeek`
  for every approved date plus the stashed neighbours' `weekctx.ts windowInputs`) it answers from that version; otherwise
  from the live records. Every schedule-surface and validator reader goes through it; the records' own readers (the
  Inputs page, the medical tracker, the Leave War, the live filing and OIL candidates) stay on `INPUTS`.
- **Medical freezes too (D179; D185 "1 frozen still"):** `events.ts inpShow` no longer exempts a downchit from the frozen
  filing, and the frozen copies carry its dates — the crew-rest plan's "current safety facts are never versioned" (§4)
  is set aside.
- **The input-details axis** (`publish.ts inputAxes` → `inputs.ts frozenInputMatch`): an input covering the day whose
  details (`inpDetailKey`: whose, type, all day / half / times, remarks, SANS offer — not its filing, id, lateness
  stamp, war tag, paperwork or OIL answer, and NOT its dates: whether it covers this day is the membership of the two
  sides, and the far end of a multi-day input is another day's business — Fable's code read F1, 26 Sep 26: with the dates
  in, a Mon–Tue leave stretched to Wednesday made Monday and Tuesday pending with their faces unchanged) differ from the
  version's copy — filed since, edited, deleted, re-dated on or off, handed to another man. Matched by content first, so
  a record replaced by an identical one (a Leave War move, a medical tail) is no change on either axis; then by id; then
  by man — one man's record gone and another of his filed, of the same type or both downchits, neither with a filing
  state, is ONE edit, carried with both records (a medical takeover trims the old downchit and mints its tail with
  "till …" in its remarks: one line, not "moved off" and "filed" — F2); an upchit is out (the downchit it trims is the
  change — but the trim moves the "till <date>" the face prints from the downchit's dates (D948; it was written into
  its remarks before), so the days it still covers read that one remark change — kept, owner D189 ("Q4 follow ur recommendation", 26 Sep 26): the words those days
  printed are out of date, so each reads "1 pending" on the admin's working copy while View-only Sched keeps the old words
  until the next AL); a request taken off on one side and absent, or
  taken off on both, shows on neither face (D174, D176).
- **One act, one item** (D109): `dayPendingItemsIn` folds an input's filing and details into ONE item, with the units of
  the request row its edit re-landed (`unitRequestSrc`), the ground programme's order when that row is all that moved in
  it (`groundOrderMovedOnlyBy`), and the OIL line when the inputs alone moved it — crowd included
  (`oilev.ts oilMovedInputsOnly`; the line says "what the day earns changes with it"). The folded row's place comes with
  it, so the one line in the pending list takes the view to the row (F4); a leave with no row stays a still line.
- *(SUPERSEDED 12 Oct 26 by the one-rule build — `[ALL-AVAIL-AS-MEMBER]` step 2 (e), removed in step 6; owner D756,
  D759: D736's UNIT stands — an input is one change waiting, a person put in or taken out is one each — but there is
  nothing left to fold. An input is one record and one row, so `dayDelta` holds one entry for it; `engine/entryfold.ts`
  (`foldEntries`), `inputentry.ts entryIdOf`, `srcg`, `regroupRides` and the D745 exception below are gone. What
  replaced it: the bullet "THE PEOPLE STEP", after this one.)*
  **A shared input is counted once (owner D736 — built 11 Oct 26, `[GROUP-INPUT-ONE-ROW]` step 6; register GI16–GI20).**
  Underneath, a shared input is a record a man and a row a man, so `dayDelta` holds an entry for each — and that is
  NOT touched: what goes out, the stored `diff` and the sign-offs' binding (D109, D103). The LAST step of
  `dayPendingItemsIn` is `engine/entryfold.ts foldEntries`, which changes only the unit a person counts in: **the one
  row counts exactly what a one-man request's row counts for the same act — never that, times its people.** Items fold
  when they belong to one ENTRY — an input's item by its record (live, else the copy the version froze), by
  `inputentry.ts entryIdOf`; a request's row with no input beside it, and a mark on a member row's name box, by the
  row's `srcg` — and are the same ACT: the same kind, the same filing from and to, the same shared fields on each side,
  the same name-box value once the row's own request id is left out. Edits and the row's marks fold wherever that is
  the same. ADDS fold only when they are the whole input on the day (every live record of the entry covering it);
  REMOVALS and take-offs only when every record the issued version held of it is among them — otherwise "one man
  taken off or added is one each". The folded item is the first of its set and carries `mates` and `people`.
  So: filed for four since the day went out — 1 (still 1 with a man taken off before it goes out); issued for four,
  one man taken off — 1, two — 2, one added — 1; re-timed — 1; re-timed and one added — 2; taken off whole, deleted
  whole, a CX on the row — 1 each; all its people gone one by one — 1 (D98); a shared leave on the Unavailable list —
  1 (R6); moved whole between two published days — 1 on each. **A group made out of an ordinary request counts the
  man added and nothing more:** the view's own two person units on that row (its own man back in the name box, the old
  occupant among its extras) are recognised exactly and ride on the added man's item (`regroupRides`). **"What this
  day earns" stays its own item** where a one-man request's row leaves it — except **the crowd behind a placeholder
  that left with its request** (D745): membership that went from an item `i:<id>` whose request's own filing or
  details moved, and has none left, is that request's change (a man taken out with an ALL AVAIL on his place, ✕ on a
  one-man request's row carrying one — one act, one line; before this it read a second item, on a weekday too).
  **"Discard N edits" shares the fold, not the number** (`dayDiscardCount`): the same fold over what a load would
  really put back — a re-time made on the schedule is one change waiting and none discarded (no change to an input is, since
  1 Jan 27: D4885). **The man added to a row
  the issued day already had keeps his puck's mark** (`state/holderbase.ts requestAddMarks` — asked of the rows' ids,
  so a re-time before or after does not lose it; D93). Pins: `state/grouprow-count.test.ts`.
- **The people step — the count is worked out from an input's people (owner D736, D113, D114, D760 — built 12 Oct 26,
  `[ALL-AVAIL-AS-MEMBER]` step 2 (e); the plan `superpowers/plans/2026-10-11-one-rule-plan.md` §4.8, §10).** In
  `publish.ts dayPendingItemsIn`, after an input's filing and details are made one item: the issued copy's list
  (`snap.inp`) is compared with the live one, on every published day the input covers, whether or not its row stands
  on that day.
  - An input filed, taken off the programme, re-timed or re-worded, cancelled or un-cancelled: ONE — its item, its
    row's units riding on it. An input of several names its people on that one line (`item.people`).
  - A swap of its ONLY person, nobody else: ONE (D113).
  - Otherwise each person or placeholder put in or taken out is one each — an item of its own (`pp: { p, role }`,
    `'on'` or `'off'`) — and the input's own item stands beside them only where something else it says moved too.
  - **The step OWNS the row's person units:** the name box and the places under it of an input's row are one list
    place (`canonical.ts placeOf`), and every `people` / `reseat` unit there (`personUnitSrc`) is consumed — it rides
    the item, for the tap — so nobody is counted once from the lists and again from the row.
  - **The OIL line still folds into the input that moved it:** the who-set is the NAMED people of both copies, so a
    man added to an input that carries ALL AVAIL — who thereby leaves its crowd — is one change, not two. And the
    crowd that ARRIVES with an input (ALL AVAIL put on a row, an input filed holding it) is that input's change, as
    the crowd that leaves with one is.
  - **A move between two inputs is ONE (owner D109 — "a man (or a placeholder puck) taken off one place and put on
    another place of the SAME day pairs into one move"; 12 Oct 26).** Dragged from one input's row to another's he is
    taken out of the first and put in the second: two inputs changed, and still one act. Where the same person or
    placeholder is out of exactly one input and into exactly one other on the day, the two units pair into one — the
    "in" unit, carrying where he came from (`pp.role: 'move'`, `pp.from`) — and the line reads "Ranger: Training →
    Meeting" (`ui/pendlist.ts`). Out of one and a DIFFERENT person into another stays one each; inputs on different
    days are one on each day.
  - **A man split out of an input** (sick leave cutting his share of a shared leave — `inputown.ts ownInputOf`) is
    that input's change, with no filing item of his own: `inputs.ts frozenInputMatch` pairs the new record with it
    (`pieces`).
  - **What a mark says to a published day** (`inputs.ts inpDetailKey`): `cx` with its reason and `info`, only where
    set — a CX put on and taken off reads nothing pending, and an unmarked input's key is byte for byte what it was
    — never the red box, which rides the row's content as before. A CX on a several-day input reads pending on every
    published day it covers.
  - **A load never changes an input:** a version or a plan installs its rows and the next pass re-makes each row that
    came from an input from the LIVE input, people and marks included; "Discard N edits" for a CX on a published day
    is therefore 0 (reading R26). Nor its filing: a scheduler's Accept, Reject or → Unavail stands through a load (D4885). A man on a published day only through a newly filed input is in the day's freeze
    (`publish.ts dayPeopleAttrs` reads the people).
  - A person or ALL AVAIL dragged from one input's row onto another's is TWO changes waiting (two inputs changed —
    reading R21).
  - Pins: `state/inputcount.test.ts` (replaces `grouprow-count.test.ts`), `ui/latepub.test.tsx`.
- **The warnings axis** (`warnDelta`, kind `warn`): today's official judgement of the issued day against `snap.w` —
  a quals, posting or neighbour-day change that would change what the day flags (a Logic change no longer: since D2005
  the day is judged by the settings it went out with, so its frozen warnings stay; only the printed brief lead is
  compared, D186). Kept OUT of the official
  pass's own gate (`dayDeltaCore`), so the validator never depends on its output. The official pass reads each published
  date's frozen inputs, so the axis never moves on the day's own input changes (those are the details axis's). A rename
  is a label: warnings compare with callsigns keyed out (`warnMsgKey`), and the face re-words a frozen warning with
  today's callsign.
- **The hides axis** (`hidePending` / `hideDelta`, kind `hide` — `[WARN-HIDE-KEPT]`, owner D471, 1 Oct 26: a warning
  hidden on a day already published "waits" for the next amendment; D4478, 24 Dec 26: a hide
  of one of the three notes about how an In-time line is typed is left out of this axis, no pending change). Each issued version keeps the keys of the warnings
  hidden as it went out (`snap.w.wo`); the face draws by THOSE keys (frozen and live warnings alike), never the working
  copy's. The comparison: for every warning of today's judgement of the issued day that the working copy ALSO raises
  (`validate.ts HOOKS.hideNow`), hidden-on-the-working-copy against hidden-as-issued — **one pending change per warning
  that differs**, addressed `hide:<di>.<fingerprint of the warning's key>` (never its place in the list or its words: the
  sign-offs are bound to it), `from` / `to` the plain `shown` / `hidden`. A clash's key reads its two items' row ids in
  place of its words (owner D2001, 11 Nov 26: "a hidden clash stays hidden while the same man is on the same two items,
  whatever their times" — `warnhide.ts hideKey`, `validate.ts clashItem`, each clash warning carrying `items`). Two clashes
  of one man worded the same are two warnings — the original's dedupe (one man, code and words) keeps the clash's pair
  too (`validate.ts add`) — each hidden by its own pair, so a hidden clash never covers another worded the same; the drop's
  red message keys a clash by its pair as well (`state/dropflag.ts warnKey`) (the bug check of 12 Nov 26). Wired into BOTH authorities, as the warnings
  axis is: `dayDelta` and `dayPendingItemsIn`. It is never also the warnings axis — the stored slice and the official
  pass stay as the rules raised them. A hide of a warning only the working copy has goes out with the edit that raised
  it; a stale hide (its warning no longer raised) pends nothing. Unpublish falls back to the version before; "Load onto
  working copy" sets the day's hides to the loaded version's (`HOOKS.setDayHides`).
  **A live warning's hide keys on the WORKING copy's wording** (Fable's final read, 1 Oct 26 — inherent in "tied to that
  exact warning"): where the issued face words the same live warning differently because a published NEIGHBOUR day has
  an unpublished change (Tuesday's crew-rest breach quoting Monday's new end time on the working copy, the issued one
  on the face), the line is struck on Edit Schedule, nothing reads pending for it, and the face keeps the flag until
  that neighbour's amendment is out and the two wordings meet. The face is right: it is a different sentence.
  **The cross-week reads are once per saved copy** (`weekctx.ts dayHidesIn`, remembered against the saved week's own
  string — Fable's final read F1): the face is asked on every repaint and must not parse next week's saved copy each time.
- **What stays LIVE on the face — drawn from today's judgement, never stored, never compared, so it alone never makes the
  day pending (`validate.ts LIVE_ON_FACE`, and the next-day mark):**
  - the dotted "breaks tomorrow's crew rest" mark and its run twin (`trace` — owner D183, "should be live to see the
    break of crew rest");
  - a crew-rest breach and the 7-day run on the day itself (`CREW_REST`, `DAYS_RUN` — D184, D185), with the crew-rest
    check's other answer, a tight turn (`CREW_TIGHT` — one check answers breach OR tight turn, so the face never shows a
    frozen tight turn beside a live breach; the agent's reading, on the look card);
  - a lapsed qualification (D185; the reading confirmed, D188) — the warnings the app marks with its Qualification flag: an illegal seat (`QUAL`), SC
    currency (`SC_QUAL`), AAR currency (`AAR_QUAL`, `AAR_INSTR`); the crew-pairing warnings stay frozen (on the look
    card). A man's CAT / seat / posting change still reads pending through `snap.pa` and still draws as issued on his
    puck — only the warning it raises is live; a currency tick is not in `snap.pa`, so a lapsed currency shows at once
    and reads nothing pending;
  - every OIL warning (`OIL_NO_PERIOD` — D19; `OIL_STALE_DAY`, `OIL_STALE_HOLIDAY`, `OIL_OLD_BLOCK`, `OIL_NO_TIMES`,
    `OIL_UNPUBLISHED`): they speak from what the day earns under today's calendar, which on a published day moves only
    when the war declares or lifts a holiday — the OIL line already reads that pending (D2, "the day says so"; Fable's
    code read F3: compared too, one holiday read two changes).
  A medical downchit stays FROZEN (D185).
- **The face** (`validate.ts faceWarn`, what `officialWarn()` and `withOfficialWarn` now read): the official bundle with
  each published day's slice replaced by its current version's `w`, and the live warnings laid over it with the rings
  and flags they raise. A ring is the worst of a man's warnings, so the validator files every mark twice — in the day's
  whole map (what the edit surfaces read) and in its class, `fz` (raised by a warning that freezes) or `lv` (by one that
  stays live); the face takes the worse of the frozen and the live by the day loop's own order. `officialRaw()` is the
  detector.
- **The load** ("Load onto working copy") cannot put a member's input back — it is his record, and may cover other days
  (AM1): an input change stays pending after a load, "Discard N edits" does not count it, and the load's message says
  so (`drafts.ts inputsLeftSaid`, F5). The same holds of a scheduler's Accept, Reject, → Unavail or delete (D4885): the box
  names each input left out.

### A request's row and its filing on a published day

**A request's row and its filing on a published day (25 Sep 26, evening — owner, D174 and D175, on their own branch
before accounts; evidence `docs/handpass/2026-09-25-req-one-row.md`).**
- **Filed since, then taken off, is no change (D174, AM20).** A request the current issued version's filing record does
  NOT hold, and which is now "taken off" ('r' — ✕ on its row, or taken back out from under Unavailable), is no
  difference: the published face already reads such a request as dormant (`world.ts fileAcc`: absent → 'r'), so the day
  is exactly as published — 0 pending, no AL carries it. ONE rule, `publish.ts filingSame` (an absent issued entry
  matches '' as before, and now 'r' too), read by the comparison every count reads (`filingDelta`) and,
  on a published day, by the signature binding (`filingKey` leaves out an 'r' its issued record never held), so the four
  signed before it was filed hold again once it is taken off (D103, AM11). Unchanged: the request stays dormant (✕,
  26 Aug 26); a request the record DID hold — waiting ('') or on the programme ('g') — and now taken off still counts one
  (the issued day showed it). **And its mirror (D176):** a request the record holds "taken off", since deleted on the
  Inputs page or re-dated off the day, is no difference either (`filingSame`'s `present` — the published face showed it
  dormant, nothing shows it now), and the signature leaves out an 'r' its record held 'r' too, so the four hold; the same
  request still on the day and woken (retyped, so it flags again) stays a change.
- **One request, one row (D175, AM1).** A whole-day replacement — `loadVersionToWorkingCopy`, `draftSelect` — leaves
  OUT of the incoming day any ground row whose request (`src`) already has a row on ANOTHER loaded day, and never moves that
  other day. Since D4781 and D4885 this is the same one rule: an input's row comes from the live day (`dayFromPlan`), so one
  that stands elsewhere has none here. A plan's note names it (`publish.ts rowsLeftOut`); a load's box does ("Now on Tuesday"). The issued version keeps its row for good (it is a record); a parked plan keeps it only until it
  is switched to — from then on the live day IS that plan, without the row, and leaving it again stows it as it was left
  (a plan is what you leave it as; Fable's G4, pinned). **Across weeks too, since 28 Sep 26 (`[REQ-ORPHAN-ROW]`,
  closing Fable's G3):** the rule used to see the loaded days only, so a request spanning a week boundary could stand on
  both sides. Now every "one request, one row" reader also reads the weeks stored but not loaded
  (`weekstash.ts rowElsewhere` — a row by its request's id on another stored week, the day it stands on, or
  'unreadable' when a week the request covers cannot be read; it asks the stored weeks of the squadron whose week is being
  worked out, whichever is in view, and holds their dates with the year, 31 Dec 26; `stashGroundBySrc`, one memoised map per stored week, which
  `oilev.ts` reads too): `acceptInput` refuses a second row (and the Accept says where the first stands); a request
  taken off ('r') has no row on any day (D4781), so its Accept puts one down afresh, at its time (D4882);
  a load or plan switch leaves out a row standing on another stored week,
  the switch's note and the load's box naming its day; a request whose row stands on a stored, unloaded week can be edited or deleted
  from here, and its row follows when that week is read (the working copy follows the request; on a published day, what differs from the issued copy waits to go out; no load brings back the row of a rejected or deleted one, D4885);
  deleted where its row is loaded, the row goes with it — an 'r' request's row included (`overlay.ts viewOfWeek`, both).
  **A saved week the request covers that cannot be read fails closed** (Astra's final read #1): a plan switch
  leaves the incoming row out and says the week could not be read (`rowsLeftOut` → `away` 'unreadable', `drafts.ts
  rowsLeftSentences`), and a load leaves it out too, its box naming it; the edit, the delete and the week switch's re-filing are refused or skipped by the older lock on an
  unreadable week (`quarantine.ts` — every such week is protected), each door's own check a second guard behind it. The filing letter itself (`acc`) stays week-local — only the row is one across weeks. Pinned by
  `state/reqorphan.test.ts`; the screen words: `ui-contracts.md` §The pending list. The load's "Discard N edits" (`dayDiscardCount`) counts against the day as the load will leave it, and no change to an input
  (D4885). A request's row put down by → Ground carries the working-out's own name for it, its id and its day (`overlay.ts
  landedRid`; by its id alone, another day's saved copy could hold the name, and a line moved away and back read "2 pending"), so a row the working-out lands again is the same row, never one off and one on ([LW-LOAD-RELAND-RID]).
  The load does not take its "already at <version>" short cut while an input that version had is off the day.
  Each plan switch names the request left out in its sentence (toast and Edit history) through ONE body, `drafts.ts
  rowsLeftSentences`, "Bane's Meeting is left out because it is on Tuesday's programme.": the plans menu's switch (week and
  board, `board.ts switchDraft`) and the preview banner's "Switch to this plan". A load names each in its box and in
  History's line (`ui/leftout.ts leftOutNamed`). A template needs no such
  step (its rows carry no `src`), and undo / redo put back a whole earlier state.

### The amendment book, the four sign-offs and the AL record

**CORRECTED 17 Sep 26 — both record shapes here were stale and the third sentence
described a removed function.** `SCHED` carries **14** fields, the set
`state/history.ts:schedFields()` serialises: `changes`, `pending`, `added`, `als`, `al`,
`dayOK`, `sign`, `signBind`, `orig`, `cur`, `drafts`, `curDraft`, `ridV`, `amV`. The old
eight-field list omitted the structural-add marks, the signature BINDINGS, the parked
plans and the format/rid stamps — and a book persisted without `amV` is classified
UNSUPPORTED and read-only-quarantined (`engine/publish.ts`), so a serializer built from
the old list would freeze every week it wrote.

Four sign-offs per day (`SIGN_ROLES`) — **an admin picks all four names**, whoever is signed in (D212, 26 Sep 26: personal
accounts do not tie a box to the person signed in; only an admin writes the boxes) → "Publish day" clears that day's pending and spends
its signatures. Later edits become pending; "Publish AL" appends a **single-day** record
`{id, di, iso, seq, snap:{d,c,fil}, diff, sign:{[di]:names}}` — not the old
`{n, keys, sign, days, n0}`, and there is no week-wide `days`/`n0` pair to recalculate
because an AL covers exactly one day. `diff` is the canonical `dayDelta` at issue time.
**There is no `unpublishAL`** — an issued AL is never withdrawn and never returns its
changes to pending; a correction is the next AL. *(SUPERSEDED 18 Sep 26 — marked 24 Sep 26 by the
amendment re-test, per D90: the day header's **Unpublish** button (`unpublishDay`, `state/sched-commit.ts`
`commitUnpublish`) withdraws the LATEST issued version of a day — the AL's changes go back to pending on the
working copy, the version under it becomes current, the withdrawn issuance is kept in `SCHED.retired`, and
republishing reissues the SAME label; undo of a just-published day runs the same unpublish. What survives of
the sentence: an issuance is never ERASED or edited in place. The rules, with their dates:
`docs/superpowers/specs/2026-09-24-amendment-behaviour-register.md` AM4, AM32–AM37c.)*
**The OIL warning before an Unpublish reckons what the day earns AFTER it** ([UNPUB-WARN-AL-RESTORES], 20 Oct 26). The
button asks twice only when taking the day's credit away would leave a credited man's OIL below zero (§6.6 —
`leavewar/sync.ts oilCreditBidAgainst`). Withdrawing the Original leaves a draft, which earns nothing (D2); withdrawing an
amendment makes the version before it the issued schedule again, and its OIL pays (D142) — so the balance is rebuilt with
THAT version's credit in place of today's (`engine/publish.ts unpublishBackTo` names it; `desiredOilCells` reads it from
its own kept evidence and Logic values; `leavewar/engine/oiltracker.ts` `OilOmit` may answer the days it is worth
instead). A withdrawal that puts back as much or more never warns. Publishing is per-day; there is
deliberately no "publish all days".

Edits only become AL changes on a day that is already published — edits to
a draft day are folded in when the day is first published, with no AL mark.

### Removals, reorders and draft additions on a published day

**Structural removals are real AL items even though their cells are gone.** A
delete first renumbers the surviving address space, then marks an inert
`del:di.seq.kind` tombstone. Reusing the removed row's old key would attach the
amendment tint to whatever shifted into that address; the tombstone instead
keeps the day index parseable while pointing at no live cell. Its sequence is
derived from pending, issued and historical AL keys, so no separate counter can
drift across undo. Tombstones travel unchanged through publish, unpublish,
history and version snapshots; the AL panel counts them as removals, while the
schedule CSV naturally contains only the rows that still exist.
**Reorders on a published day are real AL items too, recorded like removals**
(owner, 31 Aug 26). A move changes a row's POSITION, not the value at the head
field the mover would otherwise mark, so on a published day where two swapped
rows read the same at that head (two blank-label waves, two same-role duty rows)
the old value sweep used to take the proxy mark away
and the move reached no AL. A reorder of an ISSUED row now records an inert
`mov:di.seq.kind` tombstone instead (the same shape and lifecycle as `del:`).
Since 1 Jan 27 ([UNPUBLISH-MARKS]) the marks a published day keeps after a command come
from comparing the two orders (§Drafts, "The one working-out"): one `mov:` a list, none once the list is dragged back. It is minted
only on a published day and only for an issued row: `reorder.ts`'s `done` gates
on `SCHED.added` — the head key it is handed IS that row's structural-add-key
form — so a still-draft added row reordered before its AL mints no tombstone and
stays cancellable, and a draft-day reorder keeps the ordinary field mark. The AL
panel counts tombstones as reorders beside removals. Two deliberate consequences:
a published-day reorder no longer tints one arbitrary moved row (it shows as a
reorder in the panel, like a deletion), and a move of an AL-tagged block keeps
that tag at the block's new position rather than retiring it. A reorder-and-back
shows two reorders (each move counts).
**A SORTER's gate row is chosen, not fixed** (bug-hunt fix, 1 Sep 26). A mover
hands `done` the one row it dragged, so the added-gate reads exactly the right
key — but a sorter permutes many rows at once, and the old fixed choice (index 0
post-sort) let a draft ADD that sorted to the top swallow the whole section's
tombstone: the issued rows beneath resequenced with no record, the movers' bug
alive in the sorter corner. `sortedKey` now asks "did an issued row OVERTAKE
another issued row" — yes ⇒ `done` gets the first moved issued row and the
tombstone mints; no (rows merely displaced down under an add, relative order
kept) ⇒ `done` gets the add itself and the movers' net-no-op rule holds, the
displacement being the add's own business. Pinned both ways in
`audit-d-published.test.ts`.

Draft structural additions carry an identity key that is remapped with the row
through drag, nudge and Sort. Issue clears that identity. (The old clause "unpublish restores it" is DEAD — corrected
17 Sep 26: there is no `unpublishAL`.)
Therefore a row added after issue, reordered, and deleted again before its AL is
a net no-op: its pending add key is removed and no false removal is published.
The issued snapshot is the legacy fallback; accepted Ground inputs also carry
their stable source token. The fallback's positional lookup is index-based
and a reorder makes live and snapshot indices diverge, so it carries one
extra rule (audit, 12 Aug 26): a row that is NOT an outstanding draft add,
whose index runs past the issued section's tail while the live section is
longer than the issued one, IS issued — the surplus is exactly the draft
adds, so an issued row a sort pushed past the snapshot's row count still
publishes its removal instead of silently vanishing from the AL. AL snapshots carry the live structural-add identities separately from field keys.
(The old sentence here turned on an older AL being *unpublished*; that path is DEAD —
corrected 17 Sep 26 — so what the separation now buys is that an undo past an issue cannot
confuse a later AL's ownership.) Loading a frozen version onto the working copy clears
draft identities along with the draft rows it discards, so reused addresses cannot suppress
a real removal.

## Version snapshots / restore

**CORRECTED 17 Sep 26 — this whole section was written before Phase 2 and described
three functions that no longer exist (`reissueReopened`, `unpublishAL`, `publishAL`) plus a
version-id format that was replaced. Re-checked against `engine/publish.ts`.**

`daySnap(di)` = `{d: deep clone of DAYS[di], c: that day's slice of SCHED.changes,
fil: dayFilingFingerprint(di)}` — the day "as issued, wearing its marks". Stamped at the
two issue moments: `setDayApproved(di, true)` → `SCHED.orig[di]` (**first publish stamps the
Original**) and `alIssue` → the AL record's own `snap`. **An AL record is single-day**:
`{id, di, iso, seq, snap:{d,c,fil}, diff, sign:{[di]:names}}`, pushed onto `SCHED.als`. It is
NOT a multi-day record with a `snap[di]` map per covered day — a serializer built on that
shape would lose the filing fingerprint and the per-day identity.

Snapshots live on the AL record / `SCHED.orig`, so they ride `histSnap` (`a` / `o`) with the
state they belong to. **They also PERSIST** — `schedFields()` → `weekStashSnap()` → the
`weeks/<wk>` record — so on a built site the Originals and the whole AL list survive a
reload. The old "Session-only, like the AL list" line here was wrong twice over: neither is.

`daySnapOf(di, ver)` takes a **verId**, never a bare `'orig'` or an AL number —
`daySnapIn` re-validates the identity and the week key and REJECTS anything else (it also
resolves a `'d:<id>'` draft blob, which is why the whole preview machinery needs no second
code path). `dayVersions(di)` returns `['live', <the Original's id>, …each AL's id by
ascending seq]`, derived from live records — orphan-safe by construction.

> **DEAD — corrected 17 Sep 26. There is no REOPEN and no `reissueReopened`.** Quoted
> dead rather than deleted so nobody re-derives it. `engine/publish.ts` says so in place:
> *"Phase 2 (§9) removed reissueReopened: a published version is FROZEN — it is never
> re-issued in place."*
>
> ~~Re-publishing a reopened day re-issues the current version in place (owner, 15 Aug 26)
> … This is the ONE case where the Original is not frozen forever.~~
>
> **What actually happens now.** `setDayApproved` returns immediately on `!on ||
> SCHED.dayOK[di]`, so an `on=false` (un-approve) and a repeat approve are BOTH no-ops. The
> function only ever FIRST-approves a draft day. *(The next sentence is SUPERSEDED 18 Sep 26 — marked
> 24 Sep 26 per D90: Unpublish withdraws the latest issued version, which is kept as its own snapshot and
> reissued under the same label; see §Publishing / amendments above.)* **An issued version is frozen forever**,
> with no exception: changing a published day means editing its working copy and publishing
> the next AL, which supersedes the old one while the old one stays immutable in history.
> The Original is stamped once, at first publish, and never restamped — the "a rewrite
> could masquerade as the Original" guard now has no override. Pinned in `publish.test.ts`,
> which itself carries a "Phase 2 removed" note.

**The current version. CORRECTED 17 Sep 26 — the old text had the shape, the stampers and
the fallback rule all wrong, and the first correction attempt here got the shape wrong
too.** `SCHED.cur = {di: verId}` — a **version IDENTITY**, not `'orig'` and not an AL
number. It is stamped in exactly two places, each for ONE day: `setDayApproved` stamps the
Original's id at first publish, and `alIssue` stamps the new AL's id
(`SCHED.cur[di] = id`, "issuing makes it current"). The old text's third stamper,
`restoreDayVersion`, no longer exists (see below).

Read through `dayCurVer(di)`: the stamp counts only while its snapshot still validates,
else `dayCurVerIn` walks that day's issued records by **DESCENDING `seq`** and returns the
highest that validates through `daySnapIn` — so a higher-seq record filed under the wrong
week or with an inconsistent identity is skipped in favour of a valid lower AL rather than
abandoned to the Original. Only then the Original, then `null`. (The old "array order —
`publishAL` can issue a lower number after a higher was freed" was wrong on both counts:
the walk is by descending seq, and there is no `publishAL`; `nextSeq(di)` is max-plus-one
per day over positive safe-integer seqs, so a fresh AL cannot collide with an existing one.)
That derivation is the orphan guard — a stale `cur` after an undo is inert and no cleanup
pass exists.
The day-head shows ONE chip from it (grey ORIG when rolled back to the
Original while ALs exist; no chip on a published day no AL ever touched) *(stale since 15–16 Sep 26 —
marked 24 Sep 26: the day's version tag, `verTagHTML`, reads ORIG on every published day and sits left of
the "4 X 4" count; register AM22)*;
the ⓘ panel keeps the full historical AL list.

> **DEAD — corrected 17 Sep 26. `restoreDayVersion` was REMOVED at Phase 2** and the
> paragraph that described it is quoted dead below rather than deleted, so nobody
> re-derives it. `engine/restore.ts` now says so in its own header: "the only supported way
> to pull an old version forward is `loadVersionToWorkingCopy` → publish the next AL".
>
> ~~`restoreDayVersion(di, ver)` is a ROLLBACK, owner decision Aug 26: the version becomes
> the live document immediately … and stamps `SCHED.cur[di]`.~~
>
> **What actually happens now** (`engine/drafts.ts:loadVersionToWorkingCopy`, owner,
> 16 Aug 26 — "the view only schedule should still see AL1, it shouldn't go to Original
> without me publishing the working copy"). "Load onto working copy" installs the version's
> content as the live WORKING day and rebases the day's pending set as the true diff against
> the still-issued document, exactly as `draftSelect` does on a published day. The critical
> difference from the old rollback: it deliberately does **NOT** touch `SCHED.cur`. The
> issued version the view page shows is unchanged, **nothing reaches viewers until a new AL
> is published**, and publishing the loaded-then-edited copy becomes that next AL. It
> refuses (returns false) an unknown version and a quarantined week, and — unchanged from
> the old body — pushes NO history and calls NO reflow: the UI caller's
> `afterSchedMutate()` is the single undo step. The count the confirm dialog shows is
> `dayDiscardCount(di)`, read on the live day BEFORE the swap. The filed inputs stay as they are (D4885).
>
> The name `restoreDayVersion` still appears further down this file as the name of a shape
> (the direct-write / reinstall-the-marks idiom that `applyDayTpl` and `draftSelect` share).
> That usage is fine; treat it as a pattern name, never as a function you can call.
>
> **The two "unpublishing an AL" corner cases that used to sit here are DEAD too**
> (corrected 17 Sep 26): there is no `unpublishAL` in the codebase — the name survives only
> in tombstone comments and in tests that assert its removal. An issued AL is never
> withdrawn; a correction is the next AL. The orphan-fallback machinery above still matters,
> because an UNDO past an issue can still orphan a `cur` stamp.

The `dayKeys` walker is load-bearing again since 15 Aug 26: the rollback no
longer diffs, but `rebaseDayPending` (§Drafts below) diffs the live day
against the issued snapshot with it after every command on a published
day (since 1 Jan 27; before, only when a draft was switched in). It remains the executable documentation of the slot-key
grammar, its tests pin every prefix, and probe-bridge exports it — a new
day field now needs a `dayKeys` line or the rebase will be blind to it.

## Day templates (`engine/daytpl.ts`, owner ask, 15 Aug 26)

**Refused on a published day (owner, D96, 25 Sep 26 — "4 refuse").** A template's rows are always new rows (a copy
strips their identity), so applying one over a published day read as every row removed and re-added and took the
members' accepted requests off the programme. `applyDayTpl` refuses a published day; `board.ts pickDayTpl` refuses
first, before anything arms; the one picker draws each template disabled with `DAYTPL_PUBLISHED_MSG`. The Phase 2
"working-draft rebase" on a published day described below is withdrawn by it. Saving a published day AS a template
is still allowed.

A whole-day master template: `{id, title, d}` — `dutytpl.ts`'s single duty
block, one level up. `d` (`DayTplBlob`) is an explicit ALLOWLIST of
`DAYS[di]`'s sections — `notes`/`allhands`/`waves`/`sims`/`dutywaves`/
`ground`, plus each section's own note field, and (owner, 29 Aug 26) the
optional `secOrder` — the day's section arrangement, so a saved template
remembers the order (absent = default; `cleanSecOrder` strips unknowns and
repeats on mint AND on the untrusted load) — never the day's calendar
identity. `dow`/`dt`/`today` stay off the blob on purpose: a template is
reusable across days, and baking in "Monday, Jul 13" would make every apply
silently rewrite the target day's own date. `wc` stays off it too, for a
different reason — it is not derived, but it is an authored per-day label
seeded once per day exactly like `dow`/`dt`, not a property of the
structure a template captures, so it stays with the day being edited.

**Crew blanked, cx/flag stripped.** `mintBlob` deep-clones the six sections
first, then walks the clone: every person reference is blanked (a flying
seat's `p`/`w` → `''`, a duty/ground row's `who` → `''`, a sim's `pax` →
`[]`, every `more` array → an array of `''`), and every `cx`/`cxr`/`flag`
mark is deleted wherever it can sit — allhands, formations, aircraft, sims,
duty rows, ground rows. A template is a clean plan offered for a FUTURE
day, not a record of one day's cancellations; carrying a cancellation
forward would seat a new day pre-cancelled for a reason that belongs to the
day the template was captured from. A ground row's `src` is stripped too —
the accepted-input token is an identity reference to a specific personal
input, exactly like a crewed seat, not part of the row's shape.

> **DEAD — corrected 17 Sep 26. `applyDayTpl` ACCEPTS a published day.** The old
> refusal, and the "Reopen the day first" toast it named, are both gone, along with the
> reopen flow itself.
>
> ~~`applyDayTpl(di, id)` refuses a published day (`dayApproved(di)` is `true` → returns
> `false`, caller toasts "Reopen the day first") … A template apply has no such rebase,
> which is why this guard stays.~~
>
> **What actually happens now** (`engine/daytpl.ts`, P2-R3-04). The advice above was
> followed, not dropped: the guard was replaced by the rebase it pointed at. On a PUBLISHED
> day, applying a template is just a large working-draft edit — the template becomes the
> live working draft, **the issued records and the current-version pointer are UNTOUCHED**,
> and `rebaseDayPending(di)` recomputes the day's pending set as the true diff against the
> still-issued version, exactly as `loadVersionToWorkingCopy` and `draftSelect` do.
> Publishing it then becomes the next AL, so there is no silent divergence and there IS an
> AL trail — the two things the old refusal existed to protect. `ui/board.ts` implements the
> flow with a confirmation when it would replace unpublished edits. On a never-published
> day, behaviour is as before: no issued baseline, so the day's whole mark state retires.
> Applying always mints fresh row ids (`stripRowIds`) so a copy is never the source's row,
> and `reconcileDayFiling` runs on every replacement, approved or not, but the pick of a plan and a load: those take their
> inputs' rows from the live day (`drafts.ts dayFromPlan`, D4781, D4783, D4885), so they have no filing to reconcile.

**Applying mirrors the `restoreDayVersion` direct-write SHAPE** (§Version snapshots /
restore above — the function itself is gone; the live body carrying this shape is
`engine/drafts.ts:loadVersionToWorkingCopy`): build the new day
object, write `DAYS[di]` straight (keeping the live `dow`/`dt`/`today`/
`wc`), then retire the day's WHOLE mark state — `SCHED.pending`,
`SCHED.added` AND `SCHED.changes` — the same three slices
`restoreDayVersion` wipes before installing the restored version's own
marks. The swap does not try to line up old and new row indices, so a stale
address may now name a different row entirely rather than the one it used
to. **`SCHED.changes` MUST be cleared too**, and this is a corner an earlier
build missed: a template swap marks NOTHING pending (unlike an ordinary
edit, which marks the one field it touches and so clears that field's
changes-mark through `markEdit`). Reopening a published day keeps its issued
AL changes-marks (it voids the signature, not the history), so left in
place every AL tint the day wore before it was reopened would survive onto
the template's brand-new, unrelated rows — cells reading "changed in AL2"
that AL2 never saw. A template has no issued marks of its own to reinstall
(it is a clean plan, never an AL), so `applyDayTpl` just clears and installs
nothing. Pinned by `daytpl.test.ts` (publish → AL1 tints a note → reopen →
apply → the tint is gone). No `histPush`/reflow inside the engine call —
the caller's `afterSchedMutate()` is the one undo step, the same contract
`restoreDayVersion` carries.

**Persistence mirrors `dutytpl`/`stores`**: a `daytpl` storage key, an
incrementing `'dt'+N` id past a module `SEQ`, untrusted-load sanitised
field by field (`sanitiseBlob` — a template missing its `d` blob entirely
is dropped, and every allowlisted field of `d` is type-checked or replaced
with an empty one). The standard set is deliberately EMPTY (unlike
`dutytpl`'s three seeded desks): a whole day is too specific to the
squadron's own programme to guess at, so the library opens with nothing and
every entry is one the owner captured off a real day of his own; an
unedited library writes `null`, the same "nothing persisted" idiom
`dutytpl`/`stores` use for their own seed.

## Drafts — per-day alternate schedules (`engine/drafts.ts`, owner ask, 15 Aug 26)

**The stow model.** A draft is an alternate CONTENT blob for one day, made
before that day is published. `SCHED.drafts = {di: [{id, name, d}]}` holds
each day's blobs, `SCHED.curDraft = {di: id}` which entry the live day
currently IS — there is no shadow copy being edited somewhere else.
**The live `DAYS[di]` IS the selected draft's working copy.** Switching
drafts stows the live day back into the selected entry's own blob
(`clone(DAYS[di])`), then loads the OTHER blob in as the live day. `d` is a
deep clone of the WHOLE day object (`daySnap`'s JSON idiom) — content only,
never a changes slice, because a draft is pre-publish by definition and
carries no issued marks.

`draftDup(di)` — the FIRST call on a day stows the live day as "Draft 1"
and mints "Draft 2" as a copy of it, selected: one tap turns "the schedule"
into two named alternatives. Every later call stows the currently-selected
entry and mints "Draft N" (highest existing "Draft N" name + 1) as a fresh
copy of live, selected. `draftSelect(di, id)` stows the outgoing live day
into its own entry, installs a CLONE of the target blob as `DAYS[di]`
(never the blob itself — editing the live day must never reach back into
the stowed copy) with the live day's input rows on it (`dayFromPlan`: an input
is on every plan of its day or on none — D4781, D4783) and writes the same on
every other entry in that step (`levelPlans`, D4785), restamps `.today` from the live day (tracks the calendar,
not the document — the `restoreDayVersion` precedent again), and on an
UNPUBLISHED day retires the day's `SCHED.pending`/`SCHED.added` marks the
same way `applyDayTpl` does above — each draft's own edits were recorded
while IT was live and stop meaning anything the moment it is not, and a
draft day's marks never reach an AL anyway.

**A published day switches and duplicates too (owner, 15 Aug 26 — "change
to draft 1 to publish as AL1 but make some edits prior"), and the marks are
REBASED, not retired.** The original reopen-first refusal existed because a
wholesale swap under an issued document would diverge silently — the wipe
left no pending mark and no AL trail. `rebaseDayPending(di)` closes exactly
that hole, so the refusal is gone: after `draftSelect` installs the new
blob on a published day, it recomputes the day's whole mark state from
scratch against the issued snapshot (`daySnapOf(di, dayCurVer(di))`), using
`dayKeys` (§Version snapshots below).

**The one working-out (1 Jan 27, [UNPUBLISH-MARKS]).** A published day's marks are a statement about two documents, the
day as it stands and the version that is out (AM20, D98), and `rebaseDayPending` alone makes it. Every road ends there, by
two doors. **Every command's own ending** (`state/sched-commit.ts applyEnd` → `reconcileIssuedMarks`) runs it for the
published days the command touched: the day's content, its marks alone, or the version it is compared with (an Unpublish)
differs from the command's before-image (`touchedDays`). **The pass that keeps rows in step with inputs and people**
(`state/holderbase.ts rederive`) runs it for a published day whose view differs from the saved base: a request filed, or a
person deleted or posted out, whose emptied places show as waiting. Nothing is saved by that second door. A press still writes
its own mark, and the ending replaces it in the same command, so a press and a rebuild cannot disagree
(`ui/marks-rebuilt.test.tsx`). A new command needs no call of its own. A command that changes nothing leaves no mark and makes
no Undo step: "Save reason" with the reason unchanged, so Undo then takes back the action before it. Things are joined so: a
row by its `rid`, a line's area and area time by the line's own value and each jet on both sides, and **a note by its words
alone, by the count's own match (`engine/units.ts noteMatch`, D4165, D4964)**, never by its hidden id. A note whose words are
on no note of the version that is out waits; one whose words are there wears no new mark, dragged, typed over another or typed
afresh, and an earlier amendment's colour stays on its words. Of two notes with exactly the same words the colour, or the
waiting mark of one copy too many, may land on either: accepted, not a fault (D4964). An in-time line takes its colour from the
count's match too (`ui/html.ts itMarks` → `units.ts waveMatch`): of the same wave's saved lines and formations in each
amendment and in the version just before it, never with the callsigns of a later day, the surviving copies followed back to
their earlier colours; the working copy is compared with the version that is out for the waiting marks alone; where a removal
or a new order alone changed the list, every line left is marked ([INTIME-LINE-COLOURS], 2 Jan 27). What it says:

- a key whose value differs from the issued one → `SCHED.pending`;
- a key matching the issued day → wears its issued `changes` mark again
  (the `restoreDayVersion` reinstall idiom), so AL tints survive the swap;
- an issued sub-value gone from a SURVIVING row (a `who[]` hole, a shrunk
  `more[]`/`pax[]`) → pending — the address is stable, `slotVal` answers
  `''`, and the AL carries the clear;
- an issued row/structure gone entirely → one inert `del:` tombstone per
  row via `deletionKey`, the same granularity the board's own delete
  buttons mint (never via `markDeletion`/`markEdit`, whose `histPush`
  would shred the one-undo-step contract);
- a row the issued day lacks, or a note whose words it lacks → its NAME box pending and its key in
  `SCHED.added` (the `markStructuralAdd` vocabulary: `wl:`/`ff:`/`fr:`/
  `dn:`/`ap:.prog`/`dl:`/`dr:.role`/`sr:.label`/`gr:.prog`), so
  `deletionWasIssued` still answers "add-then-delete is a no-op"; any other
  box of it is pending only where it holds something (words, a man, a CX, a
  red box, a Flies tick), never for being empty, and never for the MAIN or
  SPARE or the shift a standby row is made with (D4963);
- rows or notes on both sides in another order → one inert `mov:` for that
  list;
- `inp:` pending keys are PRESERVED — an input filing addresses `INPUTS`,
  not the day blob; `dayKeys` cannot re-derive it and dropping it would
  silently lose a real amendment item.

Only a sheet from before rows and notes had ids is compared place for
place. An A→B→A switch round-trip ends clean (zero pending). `Publish
AL<n>` then issues exactly the rebased set with no publish-path change,
and the issued snapshots never move under any of this — which is the whole
reason the switch became safe. `draftDup` on a published day needs NO
rebase: a dup changes no content (live is stowed and an identical copy
selected), so whatever was already pending stays exactly as it was.

**Refusal rules.** `draftSelect` refuses the already-selected id (nothing
to do, and "stow then reload yourself" would clobber live edits with a
stale stow). **CORRECTED 17 Sep 26:** `applyDayTpl` does NOT refuse a published day — it rebases
like `draftSelect`, and there is no reopen-first flow to keep (see §Day templates). `draftDelete`
refuses the SELECTED entry only — the selected draft IS the live day, and
deleting the thing being edited from underneath itself is exactly the
ambiguity the refusal exists to prevent; a list holding one entry is legal,
it just leaves the selected plan as the only named one. `draftRename`
refuses an empty name and a duplicate name within the day (trimmed, 1..24
chars via `MAX_DRAFT_NAME`) — two drafts answering to one name would make
the switch toast, the version labels and the picker all ambiguous at once.

**Undo semantics.** Neither `draftDup` nor `draftSelect` calls `histPush`
or reflows — the UI caller's `afterSchedMutate()` is the single undo step,
the `restoreDayVersion`/`applyDayTpl` contract again. Because
`SCHED.drafts`/`SCHED.curDraft` ride `histSnap` (`dr`/`cd`, §History
below), a duplicate or a switch is one ordinary undo step and undoing past
it brings the blobs back too. `draftRename`/`draftDelete` are called from
`DraftsModal.tsx`, outside the engine's own write path, and push their own
explicit `HOOKS.histPush()` — renaming/deleting a draft is schedule
bookkeeping the undo stack should carry the same way.

**Publish unchanged.** `setDayApproved` needed ZERO change: it publishes
whatever is live, which is by construction the selected draft. There is no
second "which draft ships" decision anywhere in the publish path.

**The `'d:<id>'` version shape.** `daySnapOf(di, ver)` (`publish.ts`) grew
one resolution branch: a `ver` of the form `'d:<id>'` resolves to
`{d: t.d, c: {}}` for the day's own draft carrying that id — the empty
changes slice is the truth, since a draft has no issued marks. That is what
lets the whole preview machinery (`withDaySnap`, `dayPreviewHTML`, `DPREV`,
`prunePreviews`) work on a draft with no second code path. `isDraftVer(ver)`
tests the `'d:'` prefix; `draftVerLabel(di, ver)` is the one label reader —
a draft version names its draft, everything else falls through to
`verLabel` — so nowhere else derives a draft's display name independently.
A draft's preview carries no Restore button: restoring is the
published-version rollback, and making a draft live is the Drafts menu's
job (`draftSelect`, surfaced as `board.ts`'s `switchDraft`) — a second path
here would be a second write path to keep in step with it. `prunePreviews`
drops a `'d:'` preview both when its draft no longer exists (deleted, or
undone away) AND when its draft IS now the selected one — an undo can
restore that selection under an open preview, which would otherwise freeze
a stale stowed blob while the live day already is that draft.

**CORRECTED 17 Sep 26:** `SCHED.drafts`/`SCHED.curDraft` are NOT session-only — and
neither is the AL list. Both ride `schedFields()`, which `weekStashSnap()` serialises into
the week's `weeks/<wk>` record, so on a built site a reload brings back the parked plans,
the Originals and every AL. (The earlier sentence here said the opposite.)

## Auth / roles

**One door for a person's state (`[ONE-DOOR]`, 27 Sep 26 — D305, D308, D309, D310, D320–D323).** Admin → Users shows every
person and carries every action on him (the contract: `docs/ui-contracts.md` §Admin → Users — one door). **Archive**
(`leavewar/sync.ts archivePerson` — admin only; never yourself, a placeholder, a deleted man, or the last admin who can
sign in): `archived` with `archivedBy: 'admin'`, his account SUSPENDED in the same command, his welcome note cleared,
and on the Leave War "posted out from today" — his current stint closed yesterday as a posting that has run, a posting
still to come replaced (D323). **Restore** (`restoreArchivedPerson(id, postIn)` / `restoreArchivedAs(id, cs, postIn)`):
the archive lifted, his account enabled whatever suspended it (D322), a new stint on the war from the post-in date (D308,
D320 — refused on or before the day he left; the day after reopens his stint), `back` set so HE is told to check his
quals and CAT on his next sign-in (D305 — `ui/WelcomeBack.tsx`; only he clears it, `person.backSeen`, his own row), and
the admin's Quals prompt (D284). **Restore on Admin → Users is the one way back from an Admin archive** — the Leave War's
Undo post out and posting writes refuse him (round 1, Fable F1 / Astra 2); the posting's own undo (Undo post out on a
POSTING's archive) keeps its meaning: the same stint continues, only the posting's suspension enabled, no welcome note.
**No Enable on an archived man** (D322): `accounts.ts updateAccount` refuses it. **A session that lapses** — his account
suspended or deleted, or his person archived or deleted, after he signed in — is turned off on the next repaint (the
suspended screen); one whose account another admin gave a different role or person is made again from the account as it
now stands (`ui/App.tsx`, `accounts.ts sessionNow`; the final code read, Astra 1) — and where it is the same account on
the same person, only its role changed (another admin's change, or his own move's day come, K3), his Undo list, his page
and his open windows stay (`state/store.ts refreshAccess`; fix read 2, D148 — an admin page alone goes back to View-only
Sched). An Archive, and a delete, read a man's
dates from his stored posting record, never from how Show SANS happens to draw him; a posting that has not RUN (its date
come or not) is replaced by an Archive and named in its message (the final code read, Fable F1, F5). **A new person's post-in date** (D308): Add a person and Give access →
New person write his first stint on the war inside the add's own command (`HOOKS.warPostIn`). Quals keeps quals, CAT,
flight and initials; archive, restore and the archived man's rename left it (D310).

**ACCOUNTS (`[ACCOUNTS]`, 26 Sep 26 — D165, D166, D204, D200).** Everyone signs in as HIMSELF: each account
(`state/accounts.ts`, managed on Admin → Users) is a sign-in name — which stands for the defence mail address —,
admin or member, and the CALLSIGN (person) it belongs to; one person, one account. Signing in makes you that callsign
(`ME` = the account's person, set only by `resetSession`); the "View as" picker is GONE (D166 (3)). **The admin's
member view came back (D292, 27 Sep 26 — replacing D166 (3)'s "no preview as a member"):** an admin taps his name badge
("Saber · Admin" ↔ "Saber · Member"; on a phone the switch under his name in the menu) and the app treats him exactly as a
member until he taps back — he stays himself (never another person); every sign-in starts as admin; the session keeps
its account's role (`SESSION.acct`) beside the role in force, and `perms.ts switchRoleInForce` refuses anyone who is not
an admin account (`[POST-OUT-OUTCOMES]`, `state/store.ts switchRoleView`). An Undo of his own admin step, refused while
he is a member, says "Switch back to the admin view to undo that." (never "someone else's change"). The sign-in card stands for the defence-mail sign-in: the app never keeps a password (Microsoft checks it at
the database step); an added account takes any password, five seeded sign-ins keep theirs — `ad/a` = admin (Saber),
`us/us` = member (Ranger), the owner's 24 Aug 26 names, and the two-squadron demo's `ad9`, `us9` and `ad2` (`accounts.ts SEED_PASS`; D223 says two,
the other three accepted under D4182: they go with this card) — not printed on the card. The password box STAYS until the database step, when Microsoft's sign-in replaces the whole page (D223, 26 Sep 26) — the app never stores a password. A person signed in but on no list asks
for access and waits, giving what the admin's New person form asks (`[ACCOUNTS-NEW-PERSON]`, 26 Sep 26 — D214): the
displayed callsign/name (D222; at most 14 letters, said when over, never cut — D226), initials (asked, never required —
D225), pilot / WSO / personnel (D220), CAT (none for personnel); an admin approves — linking a puck he picks, or
**New person**: his Quals row made from what he gave, with the admin's corrections, together with his account in one
step — or declines; a person waiting sees only the waiting screen until an admin approves him — the admin switch that
let people waiting read the schedule as a GUEST is removed, the guest view with it (D2239, 20 Nov 26, replacing D215); a **suspended** account sees only "Your access is suspended — Ask an admin
to enable it when you're back." (D204; the words D285, D300). **Admin → Users' account editor: "Suspend" / "Enable" and
"Delete account" (D285).** A delete — for a man who leaves flying for good — takes his account AND his person (D287), asks
twice and names what goes, never oneself, never the last admin who can sign in; it cannot be undone
(`state/person-delete.ts`, `[POST-OUT-OUTCOMES]`, 27 Sep 26: the hidden mark, D290; days he flew keep his puck, D297;
see §Publishing for what a published day does). **A new person is
made in ONE place, Admin → Users (D217):** alone with a blank sign-in (someone who won't use the app — a SANS man), or
with his account, in one step (the one add, `state/roster-add.ts`; the one callsign rule); Quals' "+ Add person" is a
button there. **A new request lights each admin's bell** until HE has had the waiting list on screen (Admin → Users; on a
phone, drilled in — the category list does not count); a member's never (D216, D227); the Admin tab's count stays until
it is answered. **Who may do what is decided in ONE place, `state/perms.ts`**, which mirrors `docs/data-model.md` §11 and is
drift-tested against it (`perms.test.ts`); no other file decides authority (`perms-scan.test.ts`), and the command gate
itself delegates to it — plus a commit-gate check that a member's command changed only his own records. `canEditSched()`
= session AND admin (now asked of `perms.ts`).
Logout closes the scheduler board (a sibling of the shell) and resets LGEDIT.
The login is a prototype gate, not security — the deployed app is public. *(Corrected 24 Sep 26: since D59
(23 Sep 26) the repo is private and the app sits behind his Vercel sign-in — Vercel's lock, not the app's; the
login is still no security.)*

### What a member may do: the roles table and the admin sheets

**What a member may do (owner, 5 Aug 26).** The line is *their own record vs
the squadron's programme*, not read vs write:

| | member | admin |
|---|---|---|
| Inputs — add / edit / delete | **yes** | yes |
| Inputs — choosing WHO an input is for | no — always the signed-in person (his own account's callsign — D166) | yes |
| Quals — `Enable editing`: tick a qualification, edit initials / flight / CAT / callsign / remarks | **yes — his OWN row only, every column of it incl. SXO and SCHEDULER but NOT the callsign, which is an admin's to change, nor the Management tick nor the SCHEDULER tick, an admin's to tick (D149, 24 Sep 26; D218, 26 Sep 26; D1510, 29 Oct 26 — his own Management cell reads only; D1651, 5 Nov 26 — his own Scheduler cell too; BUILT by `[ACCOUNTS]`, 26 Sep 26: `state/quals-write.ts updatePersonField`, checked before anything moves; other rows read as text for him)** | yes, any row |
| Admin → Users — accounts, requests (the guest switch went with the guest view — D2239) | no | yes (never his own account; at least one admin always keeps access) |
| Quals — `Edit quals` (which columns the LoX carries) | no | yes |
| Admin → Users — add a person (alone, or with his account), or approve a request with New person (D217, 26 Sep 26 — was Quals' `Add person`, now a button there) | no | yes |
| Quals — archive a person (the row's ✕) / Restore from the Archived drawer / Rename an archived man there (D295) | no | yes |
| Delete a person — Admin → Users' "Delete account", or a posting out's "Delete" (D287) | no | yes (never himself, never the last admin) |
| Post a person out — which posting it is, and its date (D229) | no | yes |
| Accepting an input into the issued programme | no | yes |
| The Edit Schedule page at all (`canEditSched()`) | no | yes |
| Duty / day / flying-wave templates & per-day drafts (the four editor sheets) | no | yes |
| Logic — editing VCONF / SHIFT_HARD | no | yes |
| Leave War — advancing the cycle stage (→ BIDDING CLOSED / → PUBLISHED) | no | yes |
| Leave War — deciding a bid (Pending / Approve / Refuse), at closed OR published | no | yes |
| Editing or deleting ANOTHER person's personal input (own inputs: either role) | no — except a duty or commitment he FILED for that person, while the members' switch is on (D654, D655 — below) | yes |

**The four admin editor sheets self-hide for a non-admin, not just at their
opener (bug hunt, 31 Aug 26 — the point-2 authority sweep).** The Duty-,
Day-template, Flying-waves and per-day Drafts editors (`DutyTplModal`,
`DayTplModal`, `WaveTplModal`, `DraftsModal`) are opened only from admin-gated
affordances (the board's edit-mode menus and the Admin page), so a plain member
can never reach them. But the pop flag each sets (`TPLEDIT` / `DAYTPLEDIT` /
`WAVEEDIT` / `DRAFTSEDIT`) was NOT cleared by `toggleRole`'s admin→member "View
as member" peek (the toggle is gone since `[ACCOUNTS]`, 26 Sep 26 — D166 (3); every window now closes at a sign-in and
sign-out, `ui/pops.ts POPS_RESET`), and their store mutators carry no write-path guard of their
own — so an admin who opened one and then flipped to member view used to keep a
fully live editor on screen, the preview lying about what a member can do. Each
modal now returns its hidden shell when `SESSION && SESSION.role !== 'admin'`
(the same idiom the archive / inputedit write-path backstops use, so a
sessionless test/boot context still renders); a `notify()` on the role flip
re-renders and closes it, and flipping back to admin restores it with its
context intact. This makes the render gate the write gate. Pinned in
`WaveTplModal.test.tsx`.

### The Leave War: moving the stage, batch writers and deciding bids

*[CHANGED 22 Oct 26 by D1177 — the Leave War's M1, open dates (`claude/lw-m1-open-dates`): the four stages are gone. Bidding is on the OPEN DATES the admin sets in the "Open for bidding" window (`ui/OpenDatesSheet.tsx`; the store's `openDates` / `closeDates` / `setStretch`, each ONE command `lw.open`, admin only, Undo names it — D352 narrowed); a member writes only an open day of the period HOLDING the date, never before today (`engine/access.ts canEditCell`; D1211, B3), and may delete his own pending bid on a day since closed (D1225); the admin writes and decides at any day and time; nothing is frozen (no "published"). What follows is kept as written for its history; where it names a stage, `stage`, `bidFrom`/`bidTo`, `biddingClosed`, `canEdit`, `advanceStage`/`reopenStage` or `setBidWindow`, this note wins.]*

**In the Leave War, moving the cycle FORWARD is admin-only (owner, 27 Aug 26
— "for a member i shouldnt be able to click on bidding closed or published,
thats an admin function").** This is the ONLY member-facing change to the
war: a member still bids while the war is open exactly as before
(`leavewar/engine/stages.ts:canEdit` stays `role==='admin' || stage==='open'`,
unchanged). `store.ts:advanceStage` — which had NO role guard, the lone gap
beside `reopenStage`/`setBidWindow`, both already admin-only — now refuses a
member at the write, and `Chrome.tsx` renders the stage-advance control only
for an admin (absent, not disabled — the same idiom the step-back control
uses). Nothing else about the war changed: member bidding, the bid window,
the out-of-window dim and every sync seam are as they were. Pinned in
`store.test.ts` (advanceStage refuses a member) and `chrome.test.tsx` (the
control is hidden from a member).

**The Leave War drag-select batch writers carry the single-cell gates
(owner, 27 Aug 26).** `setCells` / `clearCells` fill or empty many cells and
ride `canEditCell` per cell — a member fills what they could fill one cell at
a time (open stage, in window), skipping Raptor-owned/locked/out-of-squadron
days (PARTIAL by design, like `setCellRange`). `setBidStates` AND the single
`setBidState` both check `canDecide` at the write (27 Aug 26 overnight pass —
the single writer's "no login in this prototype" rationale pre-dated the
merge and had left it wholly ungated: a member could self-approve through
the store). A medical code is refused from a member in `setCell` itself (the
sheets only ever offered it to an admin; the store now agrees), and the batch
predicates carry the same term so the refusal lands in the COUNT.
`moveCells` is `shiftBid` *(retired 28 Sep 26 — every move goes through `moveRecords`, [LW-SPARE-MOVE-DOORS])* for a whole selection: role-gated by `canEditCell`,
ATOMIC (every source and every landing day validated before any write — a
half-moved block is worse than a refused one, and there is no undo), landing
`{state:'pending', source:'bid', shiftedFrom}` per cell; a landing that is
occupied by a non-selected cell, Raptor-owned, or outside the war refuses the
whole move. All batch to ONE save-and-notify under the store's `quiet`
suppression. A batch API growing its OWN guard would be the drift-seam to
avoid — they must always call through the same per-cell checks. Since the
27 Aug overnight pass that cuts BOTH ways: `shiftBid` *(retired 28 Sep 26 — every move goes through `moveRecords`, [LW-SPARE-MOVE-DOORS])*, the single-cell mover,
carries `moveCells`' whole day law (stage/window via `canEditCell` on both
ends, the landing on a real war day the person is still in the squadron for —
a typed off-war date used to land a bid on a day no column renders, silently
draining the balance), the validation half of `moveCells` is factored as
`moveProblem` (the grid's landing preview asks it, so the preview and the
commit cannot disagree), and a CHAIN of closed-war moves keeps the ORIGINAL
`shiftedFrom`. Pinned in `store.test.ts` §the batch writers. On screen:
`docs/ui-contracts.md` §Selecting on the Leave War grid.

**An admin keeps the bid decision after PUBLISHING (owner, 27 Aug 26 — "if
leave war is published, the admin can still have these functions").**
`stages.ts:canDecide` is now `admin && (closed || published)`, not closed
only: publication freezes the picture for the SQUADRON, but the admin still
runs the war, so a late change tapped in after publication is approved /
refused / moved exactly as at closed — via the drag-selection sheet's Decide
row, and the single-cell decision sheet. Since the 27 Aug overnight pass BOTH
store writers (`setBidState` and `setBidStates`) check this same `canDecide`
body at the write, so the store and the sheets cannot disagree about who
decides or when. `canDecide` and `canEdit` are still disjoint per stage (a
member never edits at closed or published), so the "no stage lets a member
bid and an admin decide at once" invariant holds. Pinned in `stages.test.ts`
and `deciding.test.tsx` (the admin decision survives into published). The
single click that a MEMBER makes on their own published leave is the remarks
editor (`docs/ui-contracts.md` §Published-stage remarks editing) — a member
edits their own note, an admin edits anyone's, and the save runs through
Raptor's `setLeaveRemarks → commitInputEdit`, so the same member-own gate
applies. `sync.ts:leaveInputAt` is a query on the sync seam that finds the
Raptor input a war cell derives from (since [ARCH-STACK] step 4 through the day
view: every absence IS an Input, so there is exactly one to find per record).
The owner's absence clash rules (20 Sep 26) are in
`docs/superpowers/specs/2026-09-20-arch-stack-4-clash-check.md`; they run at one
seat, `leavewar/inputgate.ts`.

### A member's own inputs, the member view and who an input is for

**A member edits and deletes only their OWN personal inputs (owner, 27 Aug
26 — "they cant edit other people's input, only can view").** On the Inputs
page a member LANDS on their own inputs (the person filter defaults to `ME`
for a member, `all` for a scheduler) with "Everyone" one pick away; on every
other person's row the ✎ and ✕ are not rendered, but the document paperclip
stays (anyone may VIEW any attachment — owner, same day; re-confirmed 26 Sep 26 by D211 for every member, a medical
input's type, remarks and documents included; D213's waiting guest, who read a medical input on the published schedule
too, went with the guest view — D2239: an admin and a member are the only readers, `perms.ts MEDICAL_DETAIL`). The write-path
backstop behind the hidden controls is in `commitInputEdit` / `removeInput`,
gated on the one permissions rule (`perms.ts mayEditInput` / `mayDeleteInput`, which take the RECORD since 8 Oct 26 —
a member his own, an admin any, a person signed in without access none) — the render gate asks the same module.
**AMENDED 7 Oct 26 by his D654, D655, D658 and D660 (the write path and the screens built 8 Oct 26 —
`ui-contracts.md` "One input filed for several people"): "own" has a second meaning for a member.** While the squadron's members' switch is on (the setting
`memberfile`, on by default; an admin turns it off) a member may FILE an input for another person — one, or several
at once — of any kind under the "Duty & other commitments" heading except SANS availability; never a leave, a medical
or an upchit. What he filed he may change and delete, and he answers its OIL question for them at the save (each man
may change his own answer afterwards); he never moves it to another person, never retypes it to a kind he could not
have filed, and never changes who placed it. With the switch off he files for himself only and his right over what he
had filed for others goes — nothing already filed is removed. The questions (`mayFileInputFor`, `mayFileGroup`,
`mayEditInput`, `mayDeleteInput`) and the check on what his command really changed (`ownershipViolation` — whose
record, who placed it never forged, another man's OIL answers only as the days and hours give) are all in
`src/state/perms.ts`, mirrored by `docs/data-model.md` §11's `Input` row; the full design is the build plan
`docs/superpowers/plans/2026-10-07-inputs-sans-redesign-plan.md` §3.13.
**AMENDED 12 Oct 26 by the one-rule build (`[ALL-AVAIL-AS-MEMBER]` step 2 (f), steps 3 and 4; owner D755 (3), D762,
D763, D760) — `perms.ts` and `docs/data-model.md` §11 with `INPUT_FILER_NOTE`, changed together (D200):**
- "each man may change his own answer afterwards" has ENDED: an input has one OIL answer, given by whoever filed it, anyone
  named in it (D4760) or an admin (D762).
- **Who is in an input is changed by whoever filed it, anyone named in it (D4760, below) or a scheduler**: nobody else, one
  behind ALL AVAIL among them. `groupStood` is gone; the commit gate's own tests of the list are in `inputBreach` (nobody's entry
  forged or re-stamped; taking yourself out is yours, putting yourself in is not).
- **"This change is his own part" is ONE predicate — `ownPart`** (used by the commit gate and by Undo's "may he reverse
  it"): his own one-person input, or the two images differing only in his own entry being in one list and not the
  other. It ignores what a save stamps beside the list (`modBy`, `modAt`, `hand`, `leftAt`).
- **"The man himself" is an input's ONE person, with nobody and nothing beside him** (`inputs.ts onlyNamed`), whatever its kind.
- **Everyone named in it** (his D4760, built 29 Dec 26, [SHARED-INPUT-KEEPS]; in place of D763, D770 and D4665's "the one it was first
  filed for alone", whose mark `first` is gone): changes and deletes a shared input for everyone, whoever filed it and whoever added him,
  its people and its one OIL answer with it. `perms.ts filedForOther` stays the one test, for the doors, the save check and Undo, and asks
  `namedHere` beside the filer: he is a named person of the input AS IT STOOD before the change, never by what the save says of itself, so
  nobody puts himself into one he did not file, and once taken off he may no more. Nobody behind ALL AVAIL or ALL is named; the one
  named beside it is. The filer's limits bind him too: the kinds, before and after, the members' switch, a place or a mark a scheduler set.
  An input that holds him ALONE is not his to hand to another (`commitInput` says so too, for one he did not file), though of an input of
  several he may leave and add in one save. Taking only himself out is his whatever the kind and the switch. The owed OIL question stays on its
  filer's bell alone while it holds several (D762). Anyone else reads "Only Ranger (who filed it), the people named in it or an admin can
  change this." (D4761, `ui/inputedit.tsx sharedRefusal`). Pins: `state/sharedinput-keeps.test.ts`, `ui/sharedinput-keeps.test.tsx`,
  `state/sharedinput-who.test.ts`, `ui/sharedinput-who.test.tsx`.
- **The filer** changes and deletes it for everyone, also after a scheduler has put someone in (D4239, built 28 Dec 26; the old
  lock, `allPutBy` / `filedWhole` and its sentence, is gone), and after he has taken himself out of it, alone or with others
  (D4492): `by` stays his, and the save check excuses no change of it (`ownPart`, `inputBreach`). It passes on in one case only,
  answered by the one function every door asks (`state/perms.ts filerAfter`): a scheduler takes its filer out of it, replaces him as
  its only person, or deletes him, and it is then filed by that scheduler (D759 reading 7) — by its window, its Unavailable row,
  its row on the schedule, a medical's question or the delete. A scheduler who takes out or replaces a man who did not file it
  leaves its filer as he was, at every door. It passes to nobody else: not to whoever added someone (D4492), not to a member,
  not to a man who is gone. A delete passes it only for a kind a member may file for others, where a day of it is on or after
  his last and the admin holds the right over it; on leave, a medical entry, an upchit and SANS availability `by` is the
  record of who placed it and is left. A delete nobody presses (a posting on its date) passes nothing. A leave the Leave War
  approved keeps its `by` while it is a leave: it is who approved it; made something else, by anyone, its approval (`lw`, `lwMoved`) goes and it is filed
  like any other, by him until it passes on as above (`state/shareddelete-handover.test.ts`, `leavewar/sync.test.ts`). Where it does not pass, the input keeps his name and has
  no filer: a scheduler changes it, and its OIL question is on no bell and is met on the day's open OIL list and at the
  sign-off (D762 reading 3, D711 reading 4, D2294). An Undo that brings back an input whose filer was deleted since leaves it
  so. A piece cut from an input carries its filer. What still stops him: the kinds and the members' switch (D655, D658), and
  where a scheduler moved it (D1388, D1398). Every scheduler in the squadron but the one who pressed Delete is told once anyone
  has deleted it (D4347, D4490, built 28 Dec 26: `state/notices.ts sqInpLinesOwed`). Why the filer may not, said to him and to everyone who may not
  (`ui/inputedit.tsx sharedRefusal`, D4345): "This is LL, so only an admin can change it for everyone." first, then the switch's
  sentence, whoever filed it (D4761). The only person of an input someone
  else filed may add people to it, and adding people never changes who filed it (D4665, kept by D4760); a hand-over of a one-person
  input he did not file to another person by a member is refused; one person for another in an input of several is a change of its
  list, and anyone's named in it (D4760).
- **The scheduler's marks on an input** — cancelled with its reason, the red box, information only — are never a
  member's to set or clear, on his own input too (D760 reading 2); what his cancelled input SAYS is still his to
  change.
Pins: `leavewar/onerecord-perms.test.ts`, `ui/inputmarks.test.tsx`.
NOT the role literal `'member'`: the first cut compared against that string,
which no account ever carries (the member login is role `'main'`, auth.ts),
so the gate never fired in production while its tests logged in with the
fabricated shape and stayed green (27 Aug 26 overnight find — the fixtures
now use the real role). The app's own edit cascades (sync retraction,
medical trims, the accepted-row relink) stay person-scoped to the row's own
person, and a sessionless test/boot context is not gated. `resetSession`
sets `ME` from the account on every sign-in and back to the headless default on sign-out (`[ACCOUNTS]` — it used to be
the "View as" identity, which survived a logout). This sits beside the
existing 22 Aug person-MOVE guard (a member may not reassign an input to
another person), which stays. Pinned in `audit-guards-inputs.test.ts`
(a member is refused another's edit and delete, allowed their own, a
scheduler allowed any).

**The admin's "View as member" toggle (27 Aug 26) is REMOVED — `[ACCOUNTS]`, 26 Sep 26, D166 (3): "There isint a need
for preview as a member".** **— REPLACED 27 Sep 26 BY D292, BUILT (`[POST-OUT-OUTCOMES]`): tapping the badge switches an admin to the member
view and back, himself throughout (§Auth / roles, the head).** The badge is a button for a real admin account ("Saber ·
Admin" ↔ "Saber · Member"; on a phone the switch under his name in the menu), an inert label for a member; the Leave
War's role has TWO production writers — `resetSession` (every sign-in starts as admin) and the switch
(`state/store.ts switchRoleView`, which leaves Edit Schedule and Admin for View-only Sched, puts the armed slot down and
closes the Logic editor). *(The 26 Sep 26 text, for the record: "Every account is one person with one role, so the peek
had nothing left to preview; the badge is an inert label …, and `resetSession` is the ONE production writer of the Leave
War's role.")* Its absence is pinned in `ui/accounts-ui.test.tsx` (which replaced `roletoggle.test.tsx`);
the localhost probe bridge keeps a role switch for the e2e suite and the walk. **Undo is per sign-in:** `resetSession`
empties the one undo list on every sign-in and sign-out (`undo/timeline.ts endUndoSession` — the 13 Sep 26 rule, D148);
a change of the same person's role while he is signed in is no sign-out and keeps it (`refreshAccess`, fix read 2), and
a step he can then no longer reach is blocked for good, said once (`state/undo-wire.ts stepStuck`).

Inputs opened because they are the crews' OWN leave, downchits and
detachments — the reference's `View only — ask a scheduler` gate made the
people they belong to ask someone else to type them. Accepting one into the
programme did NOT open with it: entering an input is the crew's, issuing it
is the scheduler's (`interactions.ts`, `canEditSched()`).

**Who an input is FOR is part of that line (owner, 22 Aug 26 — "for normal
user account they can only input their own self. Which is whoever they are
viewing as"; since `[ACCOUNTS]` "whoever they are" is the signed-in person — D166).** An admin picks anyone, on the
Inputs page's form and the month calendar alike; a member's input always lands on the signed-in person
(`perms.ts me()`), read live at commit; a person signed in without access files nothing (he is nobody's person; the guest
went with the guest view — D2239). The Person control is therefore a scheduler's
on every editor — the page's add form and row editor print a member's *[GONE 10 Oct 26 — D729: the List has no add form of its own; its "+ Input" opens the input's window (`ui/inputedit.tsx`), which does this now.]*
person as a plain value, the shared dialog hides the field
(`inputedit.tsx`, `canEditSched()`-gated) — and the write paths repeat the
gate: `commitNewInput` pins a non-scheduler's draft onto `ME`,
`commitInputEdit` refuses a non-scheduler person change, and the calendar
drag (`caldrag.ts`) has always refused moving someone else's chip. Pinned
in `inputs.test.tsx`.

## History

**The one undo (18 Sep 26; widened 28 Sep 26 by the change-recording re-test — `[UNDO-ROSTER-SETTINGS]`, `[UNDO-TOPBAR]`,
D148, D347–D352).** Undo and Redo walk ONE timeline over the command stream (`undo/timeline.ts`; the contract is
`docs/undo-contract.md`), not the snapshot described below, which still backs the schedule's own save and baseline. What
a person meets:
- **Each person's own steps only** (D148), cleared at every sign-in and sign-out; another person's change never enters
  his list, and when someone else — or the app's posting pass — has since changed the same thing, Undo refuses and says
  who ("Hawk changed this after your action — it can't be undone now.", "The app changed this after your action (a posting
  out ran) …"), once, naming the step the next press takes, and then moves on.
- **What is a step:** the schedule, inputs, the planning calendar, the Leave War (its stage too, D352), and since 28 Sep 26
  the roster (Quals) and the settings (Admin, Logic, the accounts). **Never a step:** a seen mark
  (the admins' bell, the welcome-back note, the war's "OK, seen") and a waiting person's own request. **Not undone here
  (D350):** adding, archiving, restoring or deleting a person and a posting — the greyed button says so.
- **What a roster or settings Undo re-checks** before it puts anything back: one callsign on the roster (D286), the
  accounts' own guards (an admin able to sign in, never your own account, an archived man's sign-in stays off — D322),
  and that a delete stays final (D287) — refused whole, in words, the step still next.
- **Where it takes you** (AM39b): the page the change lives on — the week (the changed day on screen, the board reopened
  on it), the Leave War, Inputs, Quals on his row, Admin → Users, Logic — unless the change already shows on the page
  you are on. **What it says:** one vocabulary for the button's hover, the bubble and the history line ("a take-off time",
  "Ryder's bid", "Hex's quals", "closing bidding — bidding is open again for everyone"); an Undo line is written only
  where the change wrote one (a settings or war-setting Undo writes none).
- **Where the pair is** (D347–D349): the top bar, on every page where a change is made (`docs/ui-contracts.md` §The top
  bar carries the bell and the Undo / Redo pair); the Tracker's own history sits in the same place.

*The paragraphs below are the snapshot history's (Aug 26); "undo/redo restores wholesale" and "refused while focus is in
an editable field" describe the retired stack — the register's AM39 notes the typing half is moot.*

`histSnap()` serialises `{DAYS, INPUTS, changes, pending, als, al, dayOK,
sign, orig, cur, drafts, curDraft}` (`o`/`cv`/`dr`/`cd` fields); undo/redo
restores wholesale. Publishing is its own undo step, and so is a rollback.
`drafts`/`curDraft` (§Drafts above) ride the same snapshot for the same
reason the AL records do — a duplicate or a draft switch is one ordinary
undo step, and undoing past it brings the stowed blobs back too. Undo is
refused while focus is in an editable field.

The snapshot also carries the Inputs-calendar's two planning stores
(`state/plan.ts`) — `PLANPUCKS` (`pp`) and `DAYRMK` (`dm`), the scheduler's
month-calendar to-dos and day remarks. **CORRECTED 17 Sep 26:** both DO persist
(`persistAll` wrote them as the `plan/all` record; one row per note and per day title since 30 Sep 26, `[DB-READINESS]` group A, phase 2); the old "neither persists to storage"
was written before the 8 Sep 26 storage work. They also ride undo/redo like any other edit; an older snapshot
taken before this feature landed carries neither field and restores both to
empty rather than throwing.

## The edit log (`engine/editlog.ts`, owner, 11 Aug 26)

**The change history (`[DRAFT-PENDING]`, 28 Sep 26 — D168, D170, D263, D336 (b)).** The log grew into the squadron's change
history, which the one changes window reads (`ui-contracts.md` §The one changes window):
- **Durable** — saved through the settings store (`elog`: `{v, next, rows}`) on the microtask after a burst of edits,
  flushed at sign-out, loaded at boot (`initStore → elogLoad`); **no longer cleared at sign-in or sign-out** (D336 (b), built
  on yes, on his look card). Still OUTSIDE undo: written raw, never a command-layer record, so the global undo never
  rewinds it. Until the database, another device — or another tab of the same browser — keeps its own copy and the last
  save wins, as for every record in the app (Fable F10 / Astra DP-01 — declined here, filed under `[DB-READINESS]`).
- **Week-safe** — every line keeps its CALENDAR day (`date`, ISO), taken when it is written (`dayIso(CURWEEK, di)`); an
  absence line keeps its span after (`date`–`end`) and before (`wdate`–`wend`) and shows on both, never between (Astra
  DP-05), and, where its days are not one run, the runs themselves (`runs`, `wruns`: first and last day of each, never one
  entry a day, since an input may run to 31 Dec 9999). `elogFor` / `elogAllFor` answer only for the loaded week's day.
- **`seq`** — a number that only rises, kept across a reload: the line's identity.
- **2,000 lines** (was 400), the oldest first to go.
- **A refused command leaves no line** — a line written while a command runs is held (`setElogDefer(deferEffect)`) and kept
  only if the command commits, numbered when kept. Narrow exception (Fable F8): the board's structural sentences are
  written just before the board's catch-all command opens, so a refusal of that epilogue would keep its sentence.
- **A person is kept as his ID** in `from`/`to` (Fable F4) and said by his live callsign (`elogVal`), so a rename or a
  callsign given to someone new (D286) never misnames an old line.
- **D263 — built:** every change to an absence, a Leave War decision (Ack, refuse, back to a bid, move, an admin's
  delete, an OIL award given / changed / taken — a ledger entry since [OIL-AWARD-IS-A-GRANT], one line from every door that
  gives it, on its own day, with its worth), a Quals change (callsign, CAT, seat,
  ground crew, SANS, SXO, a qualification tick, archived, deleted — dated the day it was made), a publish and a withdrawal
  is ONE line, written by ONE subscriber on the command stream (`state/changelines.ts`), from `user`-origin envelopes only;
  a door that knows why hands its reason in (`elogReason`). The inputs' own call-site sentences went (Astra DP-03); the
  accept door writes nothing of its own: the catch-all command it runs diffs every input, so the subscriber says the filing
  once (a second writer, `logFiling`, doubled it and went — Fable's final read, F1). Undo and
  Redo write their line at the global undo's success, on the days the step's own lines name (`logReversed`, Astra DP-04; below); a
  sign-off signed or cleared writes its own, inside its command. **Added by Fable's scenario design (28 Sep 26):** a bid an
  input takes away (filed over it on the Inputs page, the board or an edit window — the Leave War's gate removes it inside
  the INPUT's command) is a line of its own, "Leave War · Ranger · LL 2 Feb: bid taken away — an input covers it"
  (P10) — **and since the Leave War overhaul's M4 (27 Oct 26), a MEMBER withdrawing his own pending bid on the war is a line
  too, "Leave War · Ranger · LL 10 Feb: bid withdrawn"** (`warLines`; it was no line, a bid not being a decision): the
  request is gone, so this line is the only trace the admin's Approvals "Also since you last looked" can list — it is
  marked `fld: 'withdrawn'` with the bid's code in `itype`, read by that mark (`leavewar/sync.ts alsoSince`); a re-typed
  kind on the same day is no withdrawal — and the same reader (`crossLines`) says a bid a person's DELETE (or archive) took away plainly, "bid removed"
  (an OIL award the delete takes is a ledger entry and says "OIL award taken away" through `ledgerLines`), "an input covers it" only when an input in that command does (Astra's final
  read, 01) — a delete lists everything it took away, one line each, his "deleted" line with them (the owner's D337,
  "12 A", 28 Sep 26); an APPROVED leave changed on the war is one line of what happened, read by the DAYS each man's approvals of
  a type covered before and after the command — days gone and new: "moved on the Leave War · 3 Feb → 9 Feb" (shown on
  both days, never between); gone only: "approval taken back — refused / acknowledged / back to a bid" or "approved leave
  deleted on the Leave War"; new only: "approved on the Leave War" — so one day cut out of several (the war SPLITS the
  Input), a day approved next to an approved leave (it EXTENDS the Input) and a bridge each read as the one decision
  they are (`warInputLines` — Fable F2, FF1, FF3; Astra's read of the fixes, 01); a move names each landed piece whole and
  the days it came from ("2 Feb–3 Feb → 3 Feb–4 Feb" for a two-day leave slid one day — Fable G1); the line points at the
  record holding the days it is about (never a split's untouched remainder) and keeps every record of the decision
  (`iids`), and keeps its exact days when they are not one run (`runs`, `wruns`), so a gap day between is untouched
  (Astra R3-01–03, Fable G2–G3). **WHAT AN INPUT OR A BID SAYS, its remark, its till date and its documents (`wordLines`,
  round 15, 23 Dec 26; the plan `superpowers/plans/2026-12-23-lw-round15-history-one-subject-plan.md`):** one line a change,
  on exactly the days that said the old thing (D263).
  - **What an old part became is DECLARED, never worked out from hours or dates.** Every body that re-files a record under
    a new id says so as it does it: `noteBecame(old, new)` (`leavewar/state/moved.ts`; from the engine, `HOOKS.became`).
    Seven places: the war's gate cutting an input, an approval (a bid made leave, and the leaves it joins), the refusal back
    to a bid, a bid re-typed in its cell, one man's part of a shared input, and the two pieces of a split medical (the
    medical, and the leave it cuts). `becameIn` follows the notes of the
    command being told; a record with no note became itself, or nothing, and then its delete's line tells it. A new body that
    copies a record under a new id must say so: `state/history-relation.test.ts` finds every such place in the code.
  - **A waiting or refused bid's remark, its till tick and its documents are told as a leave's are,** whoever changes them
    (D4417, D3247): "Leave War · Ranger · LL 20 Jul · remarks: Trip → Family", beside the decision where "Approve" or "Refuse"
    changed them too. Several days changed at once are one line for each different old remark. Placing a bid tells nothing, nor
    does a member re-typing a bid of their own as another kind; a refused bid that new leave replaces has its own line (D4098).
    Nor is the Undo of that re-typing, nor its Redo (D4511), asked in one place with a bid placed (D4435; `state/changelines.ts
    onlyWaitingBids`): a step that told nothing, and in which only waiting bids came or changed. One that also changed the remark has
    told its days, and so has its Undo; a bid only taken off is news, and its Undo with it.
    A date typed into a bid's remark ("Trip till 11 Feb") is told, for a bid keeps it; approving that bid cuts it out, as every
    leave's, and tells nothing. A bid somebody else re-types is told as changed, one line for each bid the new one came from,
    never as deleted (D1460).
  - **A decision of the war is told of each leave by itself** (`warInputLines`; 24 Dec 26): what a record lost or gained is asked of it and
    of the pieces it became, never of the man's leaves together. "Dentist" refused and "Bank" kept on one morning, in one press over
    several days, once told nobody of that morning (D263, D4510).
  - **Every line about a half-day leave says its half** (D4419; `leavewar/leavewords.ts`): "Ranger · LL (AM) 20 Jul · remarks",
    approved leave and leave filed on the Inputs page, a bid, and the words of its Undo and Redo; a whole day stays "LL 20 Jul".
    The half is part of what makes one line, so a morning's change and an afternoon's are two lines, and so are two half-day
    leaves approved, moved, sent back or deleted in one press. A change of times reads "AM → PM". Leave with set hours that are
    neither half names no half; it gives its hours, "LL (10:00–11:00)", and still does once it is sent back to a bid (D4434). Only leave: a medical is named as it was.
  - **One line for one change:** one man's days of one kind of absence with one old value going to one new value. Any other
    kind of input keeps a line of its own.
  - **Each squadron is told its own days, under a man who is its own there** (`tellDays`; D2243, D663): a line across the
    day a man changes squadron is two lines, and an input shared by men of two squadrons is told in both. The dates, times,
    kind, hand-over, put-in, taken-out and deleted lines and a bid's Move all go through this one teller. A person who may
    write in one squadron alone gives one line there; but anything of their own, leave or not, changed before they move squadron, is
    told in each squadron on its own days (D4512; `state/perms.ts elogOwnOk`), and so is the line that they left an input they
    shared. The teller asks the roster alone whose day each day is, then asks once a squadron whether the person may tell it
    (`elogMayFile`), with the finished line: its words must be the app's own, of the same man and the same input (`setAppsWords`). Their own answer to an OIL question is not
    told that way (D2262: it is for that squadron's admin): it stays where it always went.
  - **Days they may not tell go to one stand-in, or nowhere** (`engine/editlog.ts elogStandIn`; D2194, 24 Dec 26). A line about a
    Leave War's own record (a bid, a posting, an award, a typed balance, a grade): that war's squadron, handed on by its writer as
    `war`, which is not saved. Any other line about a man: the squadron that is his today. Never the giver's own squadron as
    such, nor the one on screen. Such a copy carries no mark of it: a reader asks only whose day it is now, by the people in the
    input and the roster, so it is read there and opens nothing, from the day, from the week or from a day it left
    (`engine/lineinput.ts lineInputAt`, `lineKeptForAnother`; `ui-contracts.md`, the changes window; 24 Dec 26).
  - **A squadron's copy refused whole is asked again from today on, and then from tomorrow on** (D4512, D2194; 24 Dec 26): days already
    past in a squadron its giver has no rights in are told nowhere, and do not silence the days to come. The right is no wider:
    `elogOwnOk` answers for the shorter copy as for any.
  - **A squadron the input has left altogether hears that it left, and no more** (D4432, 24 Dec 26). The callers hand the teller
    facts (`Telling`), and each squadron's copy is worded of the input as THAT squadron last had it: its kind, title and part, in
    the words, on the row and in the words of its Undo (`undo/describe.ts describeFor`). What else the same save changed is told
    only where it still has a day, and never handed back to the squadron it left as a stand-in. This is the history alone: the
    bell of the admin who filed the leave tells him all that save changed (D4513, 24 Dec 26; `state/notices.ts`, as built).
  - **A line about leave or a bid keeps the part of its day it is about** (`part`: `am`, `pm` or its set hours; D4419, D4434): the
    line's own record says it, and no reader works it out again from the day or from the input as it is now. Only leave and bids have one:
    a morning's leave made a meeting of 14:00 is told as the meeting it is.
  - **A line about an input of several, or with ALL AVAIL in it, is about the input as a whole** (`aboutOf`; 23 Dec 26). Its row
    says so (`all: 1`), and `sub` is then only the name that squadron's copy is kept under. It is told to the squadrons of the
    people in the input both before and after the press; where nobody stays, the days it reached are told to those it holds now and the
    days it left to those who had them (a meeting handed over and moved in one save). ALL
    AVAIL stands for the input's own squadron, whatever its place in the list. Somebody put in or taken out by the same press
    reads that alone, on their own days: not the new hours of a meeting they have left, or were not yet in. **On a day the input is
    another squadron's, by those who stay in it, that squadron hears it too** (D4514; `tellDays`' `also`, asked of `engine/inputs.ts
    inputHere`), in the same words. On a day one of those who stay is their own squadron's, the input's OWN squadron alone hears it
    besides, that of the first named of those who stay: 149's Ranger out of a meeting of 142's Hunter and 149's Osprey is told in both,
    142's Cutter out of it in 142 alone (24 Dec 26). Never once the input has no day left there (D4432). The man himself may press it: that one line is let in, from today on (`elogOwnOk`, `one`).
    One person put in or
    out (`one`), the hand-over of an input of one (`whose`), one person's own part and every leave decided on the war stay lines
    about that person.
  - **An Undo or a Redo is told where its step's lines were, squadron by squadron and day by day** (`elogStepUnits`), and on
    no other day; only a step that told nothing (a bid placed) falls back to its records' days. Its line is kept in the
    squadron its step was told in even where the presser holds no rights there now, on six conditions in one place
    (`state/perms.ts elogReversalOk`, asked by the writer and by the write guard, `elogLetIn`). A line let in that way never
    trims that squadron's list: the oldest lines past the limit go with the next line of somebody who may delete them.
  - **A reader never takes a line's first input for "its input", nor its outer edges for "its days"**
    (`engine/lineinput.ts`: `lineIds`, `lineNames`, `lineInputAt`, the one question of one day, `lineInputOn` for a heading and
    `lineGoes` for a tap, the input and the day it lands on together; `editlog.ts` `lineRuns`, `rowTouches`, `lineReaches`).
  - **The standing check** (`src/testing/history-rule.ts`, in every test file): after every command, Undo and Redo of any
    test it works out from the saved records what the history should say and to whom, and fails on a false, missing, doubled or
    misplaced line, on one told to a squadron with nobody of it, on an older line that no longer leads to its input (6), or, being about one person no longer in it, leads anywhere
    but to their own part, worked out from the records of the press that made it, on a day of the line that is its squadron's of that part
    (6, 13), on a squadron
    told more than that the input left it, and on ANY line, older or new, that is headed by its input or opens it on a day of it that is
    not that squadron's now (13; asked of the newest 24 about the input, from its people and the roster as they are, nothing remembered),
    on a tap that lands, from the week on screen or from a day of it, on a day that is not that squadron's of the input, or, for a line
    kept for another squadron's day, on a day that is none of the line's own (13 and 6; the tap itself is asked, `jumpOf`),
    on a line of the wrong part of the day (14) and on a bid gone with no line
    marked so (15), on a man put in or taken out who is not told of in both squadrons (16, D4514), and on a refusal lost: a leave put back
    with no bid of its own, on any day, one cut out of the middle of a leave too, two bids on one
    half of a day, or a refused bid that went without a word (17, D4510). A new saved collection does not compile until it answers there.
  - Not built: the gaps filed as `[HIST-BID-HALF-LOST]`, `[HIST-SHARED-ROW-HOURS]`,
    `[HIST-CUT-NOT-ADDED]`, `[HIST-OIL-ONE-DAY]` and `[HIST-DATES-YEAR]`.
  **More of what one line says:**
  A posting set, changed or taken back
  is ONE line ("posting out 14 Oct · Overseas Sqn", "posting out changed · 14 Oct → 21 Oct", "posting out taken back",
  "posting in …" — `postoutLines`, F4), decided by WHOSE act the command is: the posting command (`lw.postout` — its
  sheet, and its Undo, before or after it ran) says the posting and leaves out the archive or SANS tick the posting made
  (Astra 02, Fable FF2); Admin → Users' Archive, Restore and Delete are said by the man's Quals line alone; a man added
  with his post-in date by "added to the roster" alone; the day a posting runs is the posting pass's, no line; every
  absence line keeps whose it is (`sub`), so "To go out" finds a leave re-filed under another id (Fable FF4); a Quals line keeps the person and the detail by id (`sub`, `fld`), so "To go out" finds who changed it after a
  rename (Astra 03); a ledger line names its counter as the app does — OIL, ANNUAL (P11). **D488 (2 Oct 26): there is no
  "Discard marks" button or separate draft-mark clearing command. A never-published day keeps its change marks until first
  publication clears them; its edits and their history remain. A published day's changes still wait for its next amendment
  or are put back through the existing load route. No new "Draft marks cleared (N)" history line is written.** A door's reason
  lives only for the task it was handed in, so a refused door's reason never rides a later command (P12).

### What a row holds, and how each change writes one

Who changed which detail, when, and what it was before. Distinct from
§History above: that is the undo stack (whole-state snapshots, no
attribution); this is a per-key record with a name and a clock on it.

`ELOG = {rows, cap, next}`, each row
`{seq, t, who, pid, di, date, end?, wdate?, wend?, runs?, wruns?, iid?, iids?, itype?, iname?, part?, sect?, sub?, one?, all?, key, lbl, from, to}` — a ring buffer, oldest dropped (the
cap: 2,000 since `[DRAFT-PENDING]`; it was 400 while the log lived only as long as the tab).

**The rows' keys move with the key space** (audit, 12 Aug 26). A delete or
reorder renumbers every index-addressed key; `keys.ts` already rewrote
pending/changes/ALs and now calls `elogRemap(move)` with the same remap, so
a logged edit keeps naming the ROW it happened on, not the address it
happened at — before this, the changes list jumped to whatever row had slid
into the old address and pinned one man's history onto another. A key whose
own row was deleted is dropped (the entry stays, as a plain unjumpable row —
the deletion's own "what it held" sentence sits beside it).

**Written at the two funnel choke points, and only when both values are
handed over.** `noteChange(key, was, now)` (`slots.ts`) and
`markEdit(key, was, now)` (`publish.ts`) each end in `logEdit`, which
returns immediately unless it has a key AND both values AND they differ.
That single rule is what keeps the log clean of the two calls that would
otherwise flood it: `afterSchedMutate()`'s bare `markEdit()` epilogue fires
after every mutation and carries nothing, and the board's structural marks
after an add carry a key with no "before".

**The two orderings are not the same and the code depends on it.**
`setSlotVal` calls `noteChange` BEFORE it assigns, so it reads the old
value itself; `txtSet` calls it AFTER, so it captures the old string into a
local first and passes it. Reversing either silently logs `X → X`, which
renders as no row at all. Pinned by the first two tests in
`editlog.test.ts`.

**Structural changes carry a sentence, not a pair of values.** A line, wave,
row or note added or removed reaches `markEdit()` with no key on purpose, so
`logAction(di, text)` names it instead — routed through `act()` in `board.ts`
so the toast and the log say the same words. Sort all logs one line, not six:
the sorters mark keys whose values never move, so `logEdit` is silent through
all of it by construction. Undo and redo log themselves.

**A deletion's sentence names what it deleted, an addition's does not.**
`board.ts`'s `desc()` reads the row the moment before its splice and appends
what it held — a formation's callsign and crew, a note's own words, a duty
row's role and man — so `Note removed` reads `Note removed — "EP OF THE
WEEK"` and the changes list stops asking the reader to remember. Free text is
clipped to ~60 chars because `act()` hands the same sentence to the toast, and
the toast stays one line. An addition says only "Line added": the row is
still empty the moment it is logged, so there is nothing yet to describe.

**A removed personal input is a line too** — SINCE `[DRAFT-PENDING]` (28 Sep 26) written by the change history's one
writer from the input's own change (`state/changelines.ts`, D263), not by `inputedit.tsx`'s `removeInput` (its own
sentence went — Astra DP-03), naming the man, the type and the dates.

**Three more ACTIONS carry a sentence for the same reason** (added 11 Aug 26,
after a review found the list silently missing them). Each changes the
schedule and reaches `markEdit` with no key, or with a key whose values it
cannot diff, so each says its own toast to the log through `logAction`:

| action | where | why it has no value pair |
|---|---|---|
| ~~Accepting an input to the ground programme (and undoing it)~~ — SINCE `[DRAFT-PENDING]` (28 Sep 26) the input's own filing line, from the change history's one writer (the catch-all command diffs every input); the door writes nothing of its own (a second writer doubled the line — Fable's final read, F1) | `interactions.ts`, the `[data-acc]` branch | — |
| Cancelling with a reason, and restoring | `cxCommit`, `board.ts` | `cx`/`cxr` are not addressed by any slot key |
| Loading a published version onto the working copy | `interactions.ts`, the `[data-restore]` branch | `engine/drafts.ts:loadVersionToWorkingCopy` swaps the whole day object — not one key passes through the funnel. Corrected 17 Sep 26: this is no longer a rollback and does NOT move `SCHED.cur`; the issued document viewers see is unchanged until the next AL is published |

Accepting through `inputedit.tsx`'s relink (an accepted input edited onto
another person or date) writes no line of its own — SINCE `[DRAFT-PENDING]` the input's edit is said once by the change
history's one writer (whose, dates, filed — each a line, D263), from the input command the relink runs inside.

**The fields that write their own model must pass their values by hand.**
Stores chips, the bombs box, area, area time, in-times and traffic live
outside the txt-key grammar: they assign to the model directly and call
`markEdit(key)` themselves rather than going through `txtSet`. The board's
wave-title `<select>` (`[data-wsel]`) is the same shape and was the last
one found (audit, 12 Aug 26): it books under the week's `wl:` key, valued
by the TITLES the control shows, so a retitle from the board logs and marks
the amendment exactly as the week's cell does. The week's own title box does
the same where the title typed turns the wave (D4459, `textedit.ts`), valued by
the names before and after. Every one of
them passed a key alone until 11 Aug 26, so changing a jet's stores or an
airspace booking marked the cell as edited and then had nothing to say when
History was asked what changed — while the cell still wore the `cursor:help`
that promises an answer. They now pass `was`/`now`, read BEFORE the assignment
in each case. Two of them need care and the reason is written beside each:

- **`st:` is per-AIRCRAFT, and the chips and the bombs box share it**, because
  the amendment mark does. Both log `storesText(a.opts)` (`stores.ts`) — the
  whole load either side, not the one control that was touched — or two rows
  would carry the same label and contradict each other.
- **Traffic cannot read its own "before" at commit time.** All three handlers
  in `AirPop` write `traffic` in place before `airEdit()` runs (the typing one
  has to; a React-controlled list repaints under the caret), so the list is
  snapshotted when the popup opens and refreshed on every commit. The
  snapshot effect is keyed on `AIRKEY`, not on every render — the render
  effect below it deliberately has no dependency list, and re-snapshotting on
  an unrelated repaint would adopt the half-typed value as the "before".

Pinned by `ui/editlog-writers.test.tsx`, which drives the real gestures: the
bug was never in the log, it was in what the callers handed it, so a test
calling `markEdit` with two values by hand would have passed throughout.

### Reading the log: the three queries, who, and each row's label

**Three queries, and the ORDER of each is part of the contract.** `elogRows`
is newest-first — a feed answering "what just happened". `elogAllFor(key)` is
OLDEST-first — the story of one detail, so the last line is what it says now;
it is what the expanded bubble and an unfolded group show. `elogGroups(di)` is
one row per detail, newest-TOUCHED first, each carrying its own rows
oldest-first. A structural entry has no key and cannot group with anything —
a line removed and a wave added are different events that happen to share an
empty address — so each is its own group of one, keyed by its position in the
log so two identical sentences never fold together. A group takes its NAME
from its newest row: `keyLabel` is frozen per row, so a line renamed between
two edits would otherwise head its own group with a name it has stopped
having.

**`who` arrives through `HOOKS.whoami()`**, wired in `wireStore()` from
`SESSION`/`ACCOUNTS`. **CORRECTED 28 Sep 26 — since `[ACCOUNTS]` (26 Sep 26, D166 (5)) it reads the
signed-in CALLSIGN (his sign-in name for a session with no person; the "Guest" label went with the guest view — D2239), the person's id kept beside it (`HOOKS.whoamiId`); the next
sentence is history:** Accounts are hard-coded, so today it only ever reads
`Admin` or `Squadron member`. That hook is the one seam a real server has to
fill; nothing else changes when it does.

**CORRECTED 28 Sep 26 — the log is DURABLE since `[DRAFT-PENDING]` (D336 (b), D338 (1)): saved, loaded at
boot, never cleared at sign-in or sign-out (this section's head). The next two sentences are history; the one
after them, about undo, still holds:** **Session-scoped, and cleared by `resetSession`.** Not persisted — the
schedule it describes is not either. Deliberately NOT in `histSnap()`: an
undo restores the schedule and leaves the record standing, because a log you
can rewrite by pressing undo is not a log.

`keyLabel(key)` turns a slot key into plain words ("MONSOON 1 · FCP", "Duty ·
SOF") and is **frozen onto the row at log time** — the row it names can be
deleted a minute later, and re-deriving then would print the wrong row's name
once the indices below it shift up. **The four per-AIRCRAFT keys name their
jet where the line flies more than one** (`· #2 FCP`, `· #2 stores`, added
11 Aug 26): the aircraft index used to be dropped from a flying seat, from
`fr:` and from `st:`, so on the demo Monday — two `VL BFM` lines of two jets
each — one label named four different details. `ff:`/`ar:`/`at:` address the
FORMATION and take no number. It appears only where there is something to tell
apart, so a single-ship reads as it always did, and the bubble was never
affected: it matches on the key, not on the words. `state/view.ts`'s `slotTitle()` answers a
similar question for the arm picker and is deliberately separate: it emits
HTML, covers only the crew keys, and lives where the engine cannot reach it.

## The ⓘ info-only flag on Ground / Common Programme items (owner, 1 Sep 26)

A `ground[]` or `allhands[]` row with `info:true` is shown on the programme
but NEVER checked. One boolean on the row (it rides weekstash, day templates
and history snapshots for free), silenced at exactly these seams — each a
SEPARATE `if(x.info)return` beside the row's cx guard, never merged into it:

- `events.ts` buildDay (the ground and allhands pushes): the row never enters
  `day.events`, which alone removes it from every validator rule
  (DOUBLE_BOOK, crew rest, DAYS_RUN, LONGDAY, brief-eating,
  unavailable-vs-tasking), from `EVD`, from Insights work-hours and from the
  cross-week seed reads — they all consume the event stream.
- `avail.ts personBusy`: no busy window (palette hours, availByWave free).
- `avail.ts dayEngaged`: crew on only an info item stay un-greyed.
- `oil.ts dayOilSpans`: mints no OIL (keeps Leave War's ledger honest).
- `avail.ts slotRules/slotBar`: `slotRules` sets `infoRow` for a `g:`/`a:`
  key whose row carries the flag, and `slotBar` returns '' at once — the
  picker must never bar what the validator will not flag (the standing
  no-drift rule). Anyone may be listed on an FYI item.

Deliberately NOT excluded: `personCount` — it counts every place a person is
WRITTEN into the week (cancelled rows included), and an info row still writes
him in. An item can be both cx and info; the engine skips it either way and
the cx look wins on screen. The flip itself is `ds.pinfo`/`ds.grinfo` in
`ui/board.ts` — through the funnel, `markEdit` on the row's own `ap:`/`gr:`
key so a flip on a published day rides the next AL. Prose lives once on the
Logic page (a note row beside DOUBLE_BOOK). Pinned in
`engine/infoflag.test.ts` and the two board toggle tests.

**Since the one-rule build (12 Oct 26, `[ALL-AVAIL-AS-MEMBER]` step 4 — owner D760): on a row that came from an
INPUT the flag is the input's own.** The board's ⓘ — and its CX and red box — ask `ui/reqdoor.ts rowMark` first: on
such a row the mark is written on the input (`info`; `cx` / `cxr`; `flag`) in one input command, and the row carries a
copy (`engine/overlay.ts requestRowFields`); on a scheduler's own row the flip is written as described above. A
cancelled or information-only input is silenced by ONE answer, `engine/inputs.ts inputSilent`, at the input's own
seams — `inputFlags`, `events.ts inpShow`, the seven-day run (`weekctx.ts`), the ALL AVAIL crowd
(`leavewar/sync.ts availableFor`) — and earns nobody OIL (`oilev.ts landedStanding`), on every day it covers and
across the week's edge. Pins: `ui/inputmarks.test.tsx`, `ui/inputmarks-scenarios.test.tsx`.

## The flying plan — one day's answer (`state/flyplan-model.ts planFor`; D617, D627, D631, D637, D642)

One function answers, for one date, its flying class, its required pilots and WSOs, how many more are still needed
and the colour of that need. Every surface that shows any of them asks it through `leavewar/sync.ts flyAnswer(iso)` /
`flyMonth(y, m)` — the Leave War's four rows and working box, the SANS month and its opened day, the Inputs month's
tag, the window called "Calendar" — and none works one out itself (two stores hold a day's facts; a second join is
how two screens come to show two answers). The records: `docs/data-schema.md` §The flying plan and the SANS
calendar's colours. The war's half (a holiday, who is available): `.claude/rules/seams/leave-war.md` §Architecture.

- **Class.** A public holiday or an Off day (the Leave War's record) has NO class. Otherwise: the class set for the
  date itself; else its weekday's rule — of the rules covering the date, the one that started latest (`ruleInForce`);
  else day flying Monday to Friday and "not set" on a Saturday or Sunday (D631, D642).
- **Required, each seat by itself.** A no-fly day needs 0, whatever is typed under it — the typed figure is kept and
  comes back when the day is no longer no-fly. Else the figure typed for the date (on a weekend or a holiday too — a
  typed figure holds). Else, on a weekday that is neither a public holiday nor an Off day, the latest RUNNING figure
  that started on or before the date and names the seat; a run set to nothing ends it (D637). Else no figure.
- **Still needed** = required − those the Leave War shows available − the SANS committed to fly, rounded up, never
  under 0 (D617). 0 where the required figure is 0. UNKNOWN — drawn as a dash, never as 0 — where there is no required
  figure, or where no leave period covers the date (who is available is then not known).
- **Colour.** Pilots needed and WSOs needed added together, against the squadron's three thresholds (`sanscalendar`:
  yellow from 1, amber from 3, red from 5 unless changed — D618). Nothing else judges a day: the four rows raise no
  warning and count towards no "under-manned" figure.
- **Who counts as committed to fly** (`state/flyplan.ts sansFly`): a SANS person with a SANS availability on the date
  offering Fly, counted once however many he filed (D572) — never a man no longer SANS, never one archived.

## An input filed for ALL AVAIL / ALL (owner D700, D702, D711, D712, D713 — 9 Oct 26; `[INPUT-ALL-AVAIL]`)

His words: "Can the inputs have an all avail and all selection too? Only allowed for duty and other commitments."
The plan and its two reads: `superpowers/plans/2026-10-09-input-all-avail-plan.md`.

**AMENDED 12 Oct 26 by the one-rule build (`[ALL-AVAIL-AS-MEMBER]` step 3 — owner D750, D753, D755; the plan
`superpowers/plans/2026-10-11-one-rule-plan.md` §10): ALL AVAIL / ALL may be one of an input's people, beside named
ones.** What changes in the bullets below, each left as written:
- **The record:** the placeholder is an entry of the input's `people` (`inputs.ts placeholderOf`), not its `person`;
  `isPlaceholderInput` is "holds a placeholder". It makes no line (`inputLines`), so it is still nobody's absence and
  nobody's warning.
- **The three structural rules are two:** `placeholderProblem` keeps the six kinds *[SEVEN since 12 Oct 26 — D778: Personal is one of them; D712 stands for "Attach"]* and ONE day and loses "never in a
  group" (and it is still never filed under Unavailable); `shapeProblem` adds at most ONE placeholder — "This input
  already has ALL AVAIL" for a second one or for ALL beside it. The sentences are "ALL AVAIL is for one day" and "ALL
  AVAIL is for Training, Meeting, Appointment, Duty, Event and Other *[SEVEN since 12 Oct 26 — D778: Personal is one of them; D712 stands for "Attach"]*". `commitGroup` is gone: `commitInput` is the
  one saver; the save-boundary check (`state/store.ts placeholderShapeViolation`) now holds everything `shapeProblem`
  says of one record.
- **The doors:** a placeholder dropped on an input's row JOINS the input (`ui/reqdoor.ts rowPut`) where the two rules
  allow, and "replacing the name box of its landed row" is no longer a scheduler's ordinary act (D470 as changed by
  D755) — the belt refuses it. `reassignInput` still refuses a placeholder in both directions, and `→ Unavail` is
  still refused.
- **OIL:** ONE default for everybody — a named person in the input and each man of the crowd alike follow the input's
  one answer (D753, D762). "A man the scheduler TYPED onto the row defaults yes (D18, D470)" and "a NAMED man's
  request … yes for everyone else on his row, a placeholder dropped there included (D46)" no longer hold on a row
  that came from an input. A man named in the input is never in its crowd. §OIL, "One answer for everyone in an
  input".

- **The record** is an ordinary single input whose `person` is one of the two placeholder people (`allavail`, `all`). No
  name is stored: who stands behind it is the crowd `leavewar/sync.ts availableFor` works out for the request's own
  window — live on a working day, written into the day's evidence (`ev.sent['i:<iid>']`) and frozen at publication,
  exactly as for a placeholder a scheduler drops on a request's row (D44, D46). It lands its row on read like any
  request, the placeholder's puck in the name box.
- **Three structural rules, ONE body — `inputs.ts placeholderProblem`:** one of six kinds (`PLACEHOLDER_KINDS`: Training,
  Meeting, Appointment, Duty, Event, Other — never an overseas duty or a course, D711 (2); never "Attach" or
  "Personal", D712) *[SEVEN since 12 Oct 26 — D778: Personal is one of them; D712 stands for "Attach"]*; ONE day
  (D711 (3)); never in a group *[one of an input's own people since the one-rule build — D750, D753, D755]*. Asked first at every save door, with its sentence
  (`ui/inputedit.tsx placeholderRefused` — inside `normalizeInputDraft`, and before the document question in the three
  save handlers; `commitGroup` judges the whole selection; `ui/PeoplePick.tsx pickProblem`), and by the HARD check
  `placeholder-input-shape` at the save boundary (`state/store.ts placeholderShapeViolation`): it reads no role and no
  origin, judges every input record a command PUT, and a breach rolls the whole command back — an admin, a restore and
  the test bridge are held as a member is.
- **The doors that refuse one outright:** the schedule's reassign, in BOTH directions (`reassignInput` — a placeholder is
  neither the destination nor the source); `→ Unavail` (`slots.ts acceptInput(…, 'u')`, and the button is not drawn):
  "Unavailable" describes a real person's day. Replacing the name box of its landed row stays a scheduler's ordinary act
  (D470).
- **It is nobody's absence and nobody's warning.** `avail.ts dayAway` leaves a placeholder out of both absence sets;
  `availableFor` matches inputs by person, so it makes nobody busy; every validator loop matches a real man's id.
- **OIL — ONE default, `oilev.ts claimDefault`** (D711 (1): "the filer answers the OIL question once and the scheduler
  may switch any one man — a man behind it does not change his own answer"), read by the credit (`oilEarnedWork`) and by
  each man's switch (`spanDefault` → `ui/oilmode.ts`): the placeholder itself is never credited and never put into the
  work; a man the scheduler TYPED onto the row defaults yes (D18, D470); a man there only as one of the crowd follows
  the FILER's answer for the day — more than 0, he earns; 0 or not answered yet, he does not; a man who is both counts
  once, as typed; the day blanket and the scheduler's switch for one man stay over the top (D28), so after a No a tap
  GRANTS (`allow`) and after a Yes a tap refuses (`deny`). An answer of 0.5 is no cap: it admits the work, and the man's
  own day decides half or full. A named man's request is untouched — his own answer for him, yes for everyone else on
  his row, a placeholder dropped there included (D46; `oilclaimcrowd.test.ts`).
- **The answer rules are the existing ones** (`oil.ts voidedOil`, `inputedit.tsx oilGate`): nobody it held remaining voids
  the answers; a change of hours drops only a Yes whose worth the hours moved; a No stays; new dates ask for the days
  that have no answer.
- **The bell (D711 (4)):** `sync.ts oilPendingFor(person)` also returns a placeholder input HE filed (`by`) with a
  non-working day unanswered — only while he may still answer it (`perms.ts mayEditInput`); nobody behind it is ever
  asked. Where the filer no longer may (a member filer, the members' switch since turned off), the scheduler meets it on
  the Inputs List's "OIL?" chip and in OIL Earn, where the window says the question has no answer yet.
- Pinned by `engine/placeholderinput.test.ts`, `engine/oilplaceholderclaim.test.ts`, `ui/oilplaceholderclaim.test.tsx`,
  `ui/placeholderdoors.test.tsx`, `ui/placeholderlist.test.tsx`.

## An input's own title (owner D715, D716, D717 — 9 Oct 26; `[INPUT-OWN-TITLE]`)

- **What it is.** An input of a titled kind may carry `title`. Its NAME — everywhere a name is printed — is that title,
  and the kind's own name where it has none (`engine/inputs.ts inpLabel`, the one body). **The kind goes on deciding
  every rule**: OIL, clashes, crew rest, what lands on the Ground Programme, who may file it. Nothing reads a rule out
  of a title's words.
- **Which kinds (D716 (1)).** `titledKind` — the "Duty & other commitments" ones: Training, CSE, Meeting, Attach,
  Personal, Appointment, Duty, Event, OD, Other. Never leave, medical, an upchit or SANS availability — save "Other
  leave", once built ([LW-LEAVE-KINDS]): the one leave kind whose typed name is its title, and required (his D3227).
- **What is stored.** `titleOf(type, typed)` — trimmed, inner white space collapsed, at most `TITLE_MAX` (40) characters,
  and NOTHING when it is empty, is the kind's own name in any case, or the kind takes no title. An input whose Title
  box nobody touched is the record it always was; a title on a record whose kind takes none is ignored on read and
  dropped at the next save.
- **"Other" (D716 (3)).** It takes the Title box like the rest; it no longer reads by its remarks. An untitled Other is
  named "Other" and its remark is a remark — on its row it is in the remarks cell, no longer printed twice.
- **The row a request lands** is named by the title in capitals (`overlay.ts requestRowFields`) and still carries
  `srcType`. A change of title alone re-makes the row (`srcvOf` hashes its name).
- **The kind, kept in sight (D717).** `inpKindTag(inp)` — the kind's own name when the input is named by something else,
  else `''`. On the schedule it is read off the row (`ui/html.ts rowKindTag`: `srcType` against `prog`), so an issued
  face draws what was issued, a row whose request is gone still says its kind, and a row the scheduler renamed by hand
  says it too.
- **Two rows that share a name are still two commitments when a request made either of them** (`events.ts buildDay`
  `push`, `reqRows`; both reads of the plan). The engine treats "same man, same hours, same name" as one commitment (a
  man in a row's seat AND under it). A request's row is named by its filer, so a Training titled "Meeting" beside a
  Meeting was swallowed — its hard clash against a standby shift with it. A request's row now merges only with ITSELF
  (its key); rows nobody filed keep the old test unchanged. Two different ground rows of one name clash as "X is on two
  items called NAME at once".
- **A published day.** The title is in `inpDetailKey` (named only where there is one, so an untitled input's key is
  unchanged): a title-only edit is ONE pending change and the sign-offs fall (D178, D103) — with or without a row on
  the day (an OD has none), on every published day the input covers, and for a change of capitals alone. It is not in
  `oilEvidenceKey`: a title asks no OIL question again and moves no OIL figure.
- **A warning names an input by its title** — `events.ts mapInp` carries it into the day's input copies, and every
  sentence that names a commitment goes through `inpLabel`; every classification stays on `type`. The reference's twin
  (`testing/refwin.ts _il`) mirrors the name rule; the reference carries no title, so cross-engine cases are untitled.
- A request that is GONE is named from the row it left (`goneRequestName`: the row's own name where it differs from its
  kind's, else the kind).
- Pinned by `engine/inputtitle.test.ts`, `engine/scshift-inputs.test.ts` (a title's words decide nothing; two requests of
  one name), `engine/accept.test.ts`, `engine/dutyrest.test.ts`, `ui/inputtitle.test.tsx`, `ui/inputtitle-row.test.tsx`,
  `ui/latepub.test.tsx` (the published day), `state/demostamps.test.ts`.

## Where a day with nothing entered starts (D1786, 8 Nov 26)

His ruling, built 8 Nov 26 (chat 6, the pictures round's group 4; the backlog item [LOGIC-WORDS-WORKHOURS], now archived): a flyer's line with no in-time or rally entered starts
his day at take-off less the default rally (VCONF.reportLead) for his long day and his Insights hours, as it already does
for his OIL — one start, not the step (D1786; it carries D1032 and D592 (1), one clock for OIL, the work-hours bar and the
long-day note).
- **How:** `events.ts` gives a sortie's EVENT only the report entered for it — its in-time or rally (`seatIntime`) — and
  null when none is, so `validate.ts workSpan`, the one definition both the long-day note and Insights read, falls to its
  own `to − VCONF.reportLead`: the same start as OIL's `oil.ts fltOilWin`, case for case (an unreadable clock or words with
  no clock are nothing entered; a default rally before midnight is the evening before). An entered time later than the
  default still starts the day where it says — never a min() of the two. A sortie with no take-off typed is unfinished —
  its event's report is NaN, so `workSpan`'s own guard counts it nowhere, as OIL counts it nothing. A sortie with its
  take-off and no landing typed counts to its ASSUMED landing, take-off plus the Logic flight length (D2046, D2053 —
  D1936 narrowed; built 16 Nov 26, `[WARN-WORDS-STANDALONE]` piece B: the event's report is real again and its landing
  the assumed one, `events.ts`; OIL's `fltOilWin` takes the same length, handed in by `dayOilWork`); and `workSpan` skips a sortie that measures nothing
  (both leads zero, take-off equal to landing), as OIL does (Astra's and Sol 6.1's reads, 8 Nov 26).
- **What does not move:** `day.fly` keeps report-or-step, so the SANS checks' window (`min(report, step)`) and the
  availability window (step to dekit, D36) are as before; crew rest reads `intime` and the brief (the tight advisory
  already measures the nominal report); a shift (SC, and a standby row that flies) keeps its B / R or its start. OIL
  already counted from here.
- **What moves on screen:** a flying day with nothing entered counts `reportLead − step` longer (2h with the shipped
  3h and 1h) in Insights' work hours and in the long-day note, which can newly show on such a day; changing the default
  rally on the Logic page moves both at once (D482), where before it moved neither. Typing the R box's faint suggestion
  changes nothing now.
- **A published day (D179, D103, D482):** the long-day note is a frozen warning on the issued face (`LIVE_ON_FACE` does
  not hold it), so the face keeps the note it went out with until its next amendment; but a long-day note the working copy
  now raises or drops differently is compared like every frozen warning (`warnDelta`): the day reads one change waiting
  and the sign-offs given before it fall (D103), until the next amendment goes out or the Logic value is put back.
  Insights moves at once, as for a rule change (D482). (The build's first account said such a day reads nothing pending —
  wrong; Astra's and Sol 6.1's reads, 8 Nov 26.) The Logic page's default rally row says it in the drawn words.
- Pinned: `engine/daystart-default-rally.test.ts` (the notes' Friday example: Saint 18h30, Echo 27h25; the unfinished and
  zero-measure sorties; the published day reading one change waiting), `ui/logic.test.tsx`.
  The reference starts such a day at the step; the seed's five days have no sortie with nothing entered, so parity holds.
