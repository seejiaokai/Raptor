# [DRAFT-COUNT-HANDOVER] step 1: the third fix round's design, word for word (a fresh Fable, effort high, 23 Dec 26, for chat 544)

Answers `2026-12-23-draft-count-step1-third-fix-brief.md`. It changes the design in force only where it says so.
The host's check of it, and anything the host changed, is at the foot.

---

Model: Claude Fable 5.2 (claude-fable-5-2), fresh designer, [DRAFT-COUNT-HANDOVER] step 1, third fix round.

Nothing in the project or any other checkout was changed, committed, pushed, switched or stashed, and I started no helper. Everything I wrote is in `D:/raptor-work/543/fable/` (working notes: `D:/raptor-work/543/fable/notes.md`). I did not open the readers' reports or `HANDOFF.md` (a hook asked me to re-read `HANDOFF.md` after a compaction; I left it closed, as the brief forbids it).

**Short answer.** Three small changes remove faults (a), (d), (b) and (e); (c) is not a finding and I designed nothing for it. No existing test changes its expected value: the project's own four test files (383 tests) pass on the prototype exactly as on today's code. The slip case keeps its number.

---

## 1. The cause of each fault, and what they share

**(a) A formation that has gone is forgotten while its namesake stays.** `formationsNamed` in `raptor-port/src/engine/units.ts` goes from a *callsign* to "the rows that stay with that callsign", and falls back to the callsign only when no such row stays. With VL and vl in one wave and vl removed, the staying VL row answers for the removed one, so the line seems to name the same formations on both days and is "known again". The wrong assumption is "one callsign, one formation"; a line names formation *rows* (every row whose callsign stands in it, in any letter case). This is the only place in the code that goes from a callsign back to a row. The tests never met it because the random generator in `units-count.test.ts` says "No two formations of a day share a callsign".

**(d) A retimed identical twin takes the wrong copy.** `sameLines` in `raptor-port/src/engine/listmatch.ts` works out *how many* lines are the same line, then walks down both lists to pick *which* copy, and that walk knows only the number: where two ways give the same number the first wins. `pairLines` then gives the chosen pair a word of its own, so the lineup, which does ask likeness (D3336), can no longer correct it. The wrong assumption is "where the number is the same, which copy does not matter"; it matters for which line is named. The same assumption sits in the "no order kept" branch (first with first).

**(b) and (e) Heights read as times, a time read as a height.** `noClock` in `raptor-port/src/engine/reporting.ts` hangs altitudes on the clock pattern as exceptions, each spelled one way (ASCII hyphen only, no thousands comma, no TO), and asks its questions in an order where one hides another: the decimal point is asked before "is it typed as a time" (so `1.0900H` is no time), and "- N FT follows" is asked before "can this number be a height at all" (so `0900 - 500 FT` reads 0900 as a height).

**(c) is not a finding (D56), and I designed nothing for it.** Every day made from now on has its hidden ids on both sides before anything compares it:
- loading and start-up give ids to the days, the originals, every amendment snapshot and every parked draft before the baseline is taken (`store.ts`, about lines 833–840 and 1315–1324); only a protected, read-only week from before ids existed is skipped, which is stored data;
- built-in weeks get repeatable ids (`weeks-data.ts`, `seedRids`);
- a new row is given its id as it is marked (`publish.ts` `trackStructuralAdd` through `ridWriteKey`, which mints the whole week), at the end of every command (`sched-commit.ts` `applyEnd`), on every history push (`history.ts` 73, 76), in `board.ts` `logRow` and in the holder base (`holderbase.ts` 154);
- a day template strips ids (`daytpl.ts` 163, 261) and the day is minted at the command's end; a template is refused on a published day (D96);
- drafts keep their ids and mint before they are stowed (`drafts.ts` 282, 369); publishing mints first (`publish.ts` 501, 555, 1523).

"Ids on some rows only" exists only between a row's creation and the mint in the same command. So the host's test "c crew, ids on one day only" is not a test to make pass. **One condition for step 2:** whatever is handed to `unitsOf` as the base for "N new" must be a day copied after `ensureRowIds`, as every snapshot the app makes today is.

**What the faults share.** Each asked the surface (a callsign, a position in the list, one spelling) where the answer lies one step further in (the row, how alike the lines are, the mark FT/FL/A), and no test day made the two differ.

**Where else the code rests on the same assumptions (looked, nothing to change):**
- notes use `pairLines` without `same`, so the lineup's own likeness judges them;
- crew lists have no notion of likeness ("which ALL moved is not promised") and go by hidden id;
- `listOrders`, `groundOnBoth`, `people`, `wholeRows` go by hidden id, never by callsign or place;
- `sameLines`' `linked` map is keyed by wording; the counts constrain it correctly.

**A claim in the host's tests to flag, not design round.** `JET 1000 - 1500 FT` under "a time then a height" is genuinely ambiguous: it could be a 1,000–1,500 ft block. The proposal reads it as the host does (see part 7, item 1). The host's number holds either way.

---

## 2. The rule, exact enough to count by hand

For one wave and one list (in-times or traffic), earlier list A, later list B.

**R. The words of a line without its clock times.** Take each thing the app's one clock reader takes for a clock (`eachClock`, unchanged) and ask, in this order:
1. it stands straight after `FL` (with or without a space): a level, not a time, however typed (as today);
2. it is typed as a time, with a colon or its H or L: a time, whatever stands beside it (`1.0900H TANKER`, `0900H - 500 FT`, `FL240 - 1300H`);
3. a point joins it to another digit with nothing between: a decimal, not a time (`123.450 MHz`);
4. it is one of the line's altitudes (below): not a time;
5. anything else: a time.

**Altitudes of a line (D4314).** An altitude is known by its mark alone: `FT` after the number, `FL` before it, or an `A` typed against it. The mark covers the other number of a range, whichever way the range is joined: a dash of any kind (hyphen, en dash, em dash, minus and the two Unicode hyphens), a slash typed tight, or the word TO with spaces. The other number is a height only where it can be one:
- under FT, the foot of the range is a height if it is written with a thousands comma (`1,500`), or if it is smaller than the top, has no leading nought, and is not four bare figures set off from the joiner by a space;
- after FL or A, the top of the block is a height if it has at most three figures typed bare (no colon, no H or L).

A number with a thousands comma is one number, and counts only under FT.

**F. The formations an in-time names (new).** Every formation *row* of that day's wave whose callsign stands in the line, in any letter case. Each row is written "row <id>" if that row is in the wave on both days, otherwise "callsign <lower case>". The answer is the sorted list with copies kept (two gone namesakes are two). A line naming none says nothing.

**Counting, unchanged from D4313 except where marked new.**
1. Lines that read the same stood: of each reading, as many as the day with fewer copies has.
2. Of the rest, lines with the same words (R) were retimed: of each wording, as many as the day with fewer such lines left has. A blank line has no words.
3. In-times only: of the wordings still left over, one on each day naming the same formations (F) are the same line, where each day has exactly one such wording left.
4. If the lines of 1–3 can all be taken without two of them crossing, there is no new order. Of the ways that do it, take the one with the fewest lines left over. **New:** of those, take the way whose changed lines are the most alike in total, adding the likeness (D3283) of each known line that reads differently with its earlier reading and of each two left-over lines paired side by side. If still equal, the earlier step, as today.
5. If no way keeps the order, a new order counts once. Lines reading the same are taken first with first. **New:** the retimed lines, then the lines known by formation, are taken the most alike first, and of those as alike the earlier.
6. The number: one for each known line that reads differently, one for the new order if any, and the left-over lines paired one for one as the traffic marks pair them, each pair one, each unpaired line one. All unchanged.

**The property every answer must have where answers tie.** The number is fixed by steps 1–3 before any copy is chosen. Among the in-order ways that give it, no other way leaves changed lines that are more alike in total. Lines that read exactly the same are interchangeable, so any answer names the same readings.

---

## 3. The shape in code, with the proposed text

Three files change. `canonical.ts`, `lineup.ts`, `trafficmarks.ts` are untouched. In `reporting.ts`, `eachClock`, `intimeTime`, `intimeFold`, `parseReportingLines` are untouched by a letter.

### 3a. `raptor-port/src/engine/reporting.ts` — `noClock` goes, `heights` comes, `clocklessWords` is rewritten

Replace the comment block above `noClock`, `noClock` itself and `clocklessWords` with:

```ts
/* WHERE THE ALTITUDES OF A LINE STAND (D4314): [from, to) of each number that is one. An altitude is known by its mark and
   by nothing else: FT after the number, FL before it, or an A typed against it. The A counts only against the number,
   since PLAN A 0900 ends in a time. The mark covers both numbers of a range, whichever way the range is joined: a dash of
   any kind, a slash typed tight, or TO. The other number of a range could also be a time standing beside a height
   (0900 - 500 FT, FL240 - 1300), so it is a height only where it can be one:
     - under FT, the foot of the range: written with a comma for its thousands (1,500), or smaller than the top, with no
       leading nought, and not four bare figures set off from the dash by a space (1000 - 1500 FT is a time and a height,
       1000-1500 FT and 500 - 1000 FT are ranges);
     - after FL or A, the top of the block: at most three figures, typed bare (no H or L, no colon).
   A number with a comma for its thousands is one number, and counts only here, under FT. */
const DASH='-\u2010\u2011\u2013\u2014\u2212';
const JOIN='\\s*['+DASH+']\\s*|\\/|\\s+TO\\s+', NUM='\\d{1,3}(?:,\\d{3})+|\\d+';
const FEET=new RegExp('(^|[^A-Za-z0-9])(?:('+NUM+')('+JOIN+'))?('+NUM+')\\s*FT(?![A-Za-z0-9])','gi');
const LEVELS=new RegExp('(^|[^A-Za-z0-9])(FL\\s*|A)(\\d+)(?:('+JOIN+')(\\d{1,3})(?![\\d:]|\\s*[HLhl](?![A-Za-z0-9])))?','gi');
function heights(s:string):[number,number][]{
  const out:[number,number][]=[], feet=(n:string)=>+n.replace(/,/g,'');
  for(const m of s.matchAll(FEET)){
    const [,edge,foot,join,top]=m, at=m.index!+edge.length, topAt=at+(foot??'').length+(join??'').length;
    out.push([topAt,topAt+top.length]);
    if(foot!=null&&(foot.includes(',')||(feet(foot)<feet(top)&&!/^0/.test(foot)&&!(/^\d{4}$/.test(foot)&&/\s/.test(join)))))out.push([at,at+foot.length]);
  }
  for(const m of s.matchAll(LEVELS)){
    const [all,edge,mark,level,join,top]=m, at=m.index!+edge.length+mark.length;
    out.push([at,at+level.length]);
    if(top!=null)out.push([m.index!+all.length-top.length,m.index!+all.length]);
  }
  return out;
}
/* THE WORDS OF A LINE WITHOUT ITS CLOCK TIMES (D4313) — how the count of changes knows a wave's line again once it is
   retimed. A clock goes with its H or L, and the spaces it leaves behind say nothing, so a time typed at the other end
   of the line, or taken off it, leaves the same words. What the reader above takes for a clock is asked these questions,
   in this order, so that no answer hides another:
     1. it stands straight after FL: a level, however it is typed (FL 240, D4314);
     2. it is typed as a time, with a colon or its H or L: a time, whatever stands beside it (1.0900H TANKER,
        0900H - 500 FT, FL240 - 1300H);
     3. a point joins it to another digit, nothing between: a decimal, no time (123.450 MHz, 121.5);
     4. it is one of the line's altitudes (heights, above): no time;
     5. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
        above reads it, and so are a heading and a squawk: each would need a list of words nobody sees. */
export function clocklessWords(s:string):string{
  const high=heights(s);
  return eachClock(s,(_h,_mi,suf,typed,before,after)=>{
    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(before))return null;
    if(/\D/.test(typed)||suf.trim())return '';
    const at=before.length;
    return /\d\.$/.test(before)||(!suf&&/^\.\d/.test(after))||high.some(([from,to])=>from<=at&&at+typed.length<=to)?null:'';
  }).split(/\s+/).filter(Boolean).join(' ');
}
```

Notes for the builder:
- `m.index!` and the destructuring are as the prototype ran them through the bundler, which strips types without checking them. Run the real build; if the file's settings object to `!`, use `m.index??0`.
- One small change beyond the faults: today a point *after* the number counts even with a space before it (`0900 .5` is "no time"); the proposal needs nothing between (`!suf`). Question 3 says "joined".

### 3b. `raptor-port/src/engine/listmatch.ts` — one likeness shared, and the copy chosen by it

In the comment above `sameLines`, the sentence beginning "WHICH COPY is which is chosen afterwards" gains: "and of those by how alike the lines then named as changed are."

Add before `sameLines`, and replace `sameLines` whole (the first part, down to the `score` loop, is today's text unchanged apart from the new last parameter):

```ts
/* how alike two lines are, each pair worked out once: one of these is handed to sameLines and to pairLines, so that both
   ask one likeness and no pair is worked out twice */
export type Like = (x: string, y: string) => number
export function remembered(): Like {
  const known = new Map<string, number>()
  return (x, y) => {
    const key = x.length + ':' + x + y
    let v = known.get(key)
    if (v === undefined) known.set(key, v = alike(x, y))
    return v
  }
}
export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
  like: Like = () => 0): Place[] {
  // A line without a wording goes by its reading: it can stand, and is never a line that was retimed.
  const wordings = (lines: string[], name: Naming) => lines.map(x => {
    const words = name(x)
    return words === null ? 'line ' + x : 'words ' + words
  })
  const wordsA = wordings(a, worded[0]), wordsB = wordings(b, worded[1])
  const over = [without(wordsA, wordsB), without(wordsB, wordsA)]
  // The wordings joined by their formations. A wording names some only where all its lines that day name the same, as
  // nothing says which of its lines is the one left over.
  const linked = new Map<string, string>()
  if (formed) {
    const named = (left: string[], wording: string[], lines: string[], name: Naming) => left.map(words => {
      const names = new Set(lines.filter((_, i) => wording[i] === words).map(name))
      return names.size === 1 ? [...names][0] : null
    })
    const old = named(over[0], wordsA, a, formed[0]), live = named(over[1], wordsB, b, formed[1])
    const once = (names: (string | null)[], name: string) => names.filter(x => x === name).length === 1
    old.forEach((name, i) => {
      if (name !== null && once(old, name) && once(live, name)) linked.set(over[0][i], over[1][live.indexOf(name)])
    })
  }
  const stood = (i: number, j: number) => a[i] === b[j]
  const retimed = (i: number, j: number) => wordsA[i] === wordsB[j]
  const reformed = (i: number, j: number) => linked.get(wordsA[i]) === wordsB[j]
  const allStood = a.length - without(a, b).length, all = a.length - over[0].length + linked.size

  // The best way down both lists without crossing, scored as the lineup of the traffic marks is, but with two ranks: a
  // line that stood outweighs every line known again, and that outweighs every line left over. The lineup knows only words
  // that are equal or not, and the marks read it, so it is not the place for a second rank.
  const n = a.length, m = b.length, KNOWN = n + m + 1, STOOD = KNOWN * KNOWN
  const score = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i === n ? j - m : i - n))
  const joined = (i: number, j: number) => score[i + 1][j + 1] +
    (stood(i, j) ? STOOD : retimed(i, j) || reformed(i, j) ? KNOWN : -Infinity)
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    score[i][j] = Math.max(joined(i, j), score[i + 1][j + 1] - 1, score[i][j + 1] - 1, score[i + 1][j] - 1)
  }
  // The steps out of a cell that keep the best score, in the lineup's own order of preference: a known line, two left-over
  // lines side by side, a new line passed over, an old one. [down a, down b, a known line, a pair named as changed]
  type Step = [number, number, boolean, boolean]
  const steps = (i: number, j: number): Step[] => {
    const out: Step[] = []
    if (score[i][j] === joined(i, j)) out.push([1, 1, true, !stood(i, j)])
    if (score[i][j] === score[i + 1][j + 1] - 1) out.push([1, 1, false, true])
    if (score[i][j] === score[i][j + 1] - 1) out.push([0, 1, false, false])
    if (score[i][j] === score[i + 1][j] - 1) out.push([1, 0, false, false])
    return out
  }
  // WHICH OF THE WAYS THAT GIVE THE NUMBER. The score above is the number and nothing else, and several ways can share it:
  // which of two copies was retimed, which of them was left over. Taking the first of them named a line that nobody
  // touched (a TANKER "removed" where the HELO was). So of those ways the one whose changed lines are the most alike is
  // taken: a known line with its earlier reading, a left-over line with the one beside it. That is how the traffic marks
  // settle it (D3283, D3336), and it reads the same from either day. Only cells on a best way are looked at, and only
  // where there is more than one, so a list with one way works out no likeness here.
  const on = score.map(row => row.map(() => false))
  let open = false
  on[0][0] = true
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (on[i][j]) {
    const out = steps(i, j)
    if (out.length > 1) open = true
    for (const [di, dj] of out) on[i + di][j + dj] = true
  }
  const worth = open ? score.map(row => row.map(() => 0)) : []
  const gain = (i: number, j: number, [di, dj, , named]: Step) => (named ? like(a[i], b[j]) : 0) + worth[i + di][j + dj]
  if (open) for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) if (on[i][j]) {
    worth[i][j] = Math.max(...steps(i, j).map(step => gain(i, j, step)))
  }
  const places: Place[] = []
  for (let i = 0, j = 0; i < n && j < m;) {
    const out = steps(i, j)
    let pick = out[0]
    if (open && out.length > 1) {
      let best = -Infinity
      // a strictly better way; as good keeps the earlier step
      for (const step of out) { const v = gain(i, j, step); if (v > best + 1e-9) { best = v; pick = step } }
    }
    if (pick[2]) places.push([i, j])
    i += pick[0]
    j += pick[1]
  }
  if (places.length === all && places.filter(([i, j]) => stood(i, j)).length === allStood) return places

  // No choice keeps the order. The number is then the same for every one of them, but the lines named are not: lines that
  // read the same are taken first with first, as nothing tells them apart; of the others the most alike first, and of
  // those as alike the earlier.
  const taken: Place[] = []
  const goneA = new Set<number>(), goneB = new Set<number>()
  const take = (i: number, j: number) => { taken.push([i, j]); goneA.add(i); goneB.add(j) }
  a.forEach((_, i) => {
    const j = b.findIndex((_, j) => !goneB.has(j) && stood(i, j))
    if (j >= 0) take(i, j)
  })
  for (const test of [retimed, reformed]) {
    const free: [number, number][] = []
    a.forEach((_, i) => { if (!goneA.has(i)) b.forEach((_, j) => { if (!goneB.has(j) && test(i, j)) free.push([i, j]) }) })
    // A line with one line to go to, which no other line can go to, has no likeness to be asked.
    const waysA = new Map<number, number>(), waysB = new Map<number, number>()
    for (const [i, j] of free) { waysA.set(i, (waysA.get(i) ?? 0) + 1); waysB.set(j, (waysB.get(j) ?? 0) + 1) }
    const ranked = free.map(([i, j]): [number, number, number] => [waysA.get(i) === 1 && waysB.get(j) === 1 ? 0 : like(a[i], b[j]), i, j])
    ranked.sort((x, y) => y[0] - x[0] || x[1] - y[1] || x[2] - y[2])
    for (const [, i, j] of ranked) if (!goneA.has(i) && !goneB.has(j)) take(i, j)
  }
  return taken
}
```

`pairLines` changes only in its first lines: the likeness it used to build for itself is now handed in. Today's

```ts
export function pairLines(a: Entry[], b: Entry[], same: Place[] = []) {
  const known = new Map<string, number>()
  const like = (x: string, y: string) => { ...the memo... }
```

becomes

```ts
export function pairLines(a: Entry[], b: Entry[], same: Place[] = [], like: Like = remembered()) {
```

and the rest of its body is unchanged. The notes call it without `same` or `like`, so they behave exactly as today.

Why this is the smallest change: the scoring that gives the number is untouched; the first step out of each cell is today's step, so wherever only one way exists, or all ways are as alike, the answer is today's. With the default `like` (always 0) `sameLines` is exactly today's function.

### 3c. `raptor-port/src/engine/units.ts` — `formationsNamed` by row, and one likeness for both calls

Import `remembered` from `./listmatch`. Replace `formationsNamed`:

```ts
// D4313. Which formations an in-time names on its own day, as crew rest reads
// it: EVERY ROW whose callsign stands in the line, each by itself. Two formations
// may share a callsign (VL and vl), and a line that names it names both. Each
// goes by its own row where that row is on both days, and by its callsign where
// its row is new or gone: a row that stays never stands in for a namesake that
// left, and two namesakes that left are still two. A line naming none says nothing.
function formationsNamed(wave: Wave, other: Wave, lines: string[]): (line: string) => string | null {
  const callsign = (cs?: string) => (cs ?? '').trim().toLowerCase()
  const there = new Set((other.formations || []).map(f => f.rid).filter(Boolean))
  const rows = (wave.formations || []).map(f => ({ cs: callsign(f.cs),
    name: f.rid && there.has(f.rid) ? 'row ' + f.rid : 'callsign ' + callsign(f.cs) }))
  const named = new Map(parseReportingLines({ ...wave, intimes: lines }).map(({ text, targets }) => {
    const said = new Set(targets.map(callsign))
    const names = rows.filter(r => said.has(r.cs)).map(r => r.name)
    return [text, names.length ? JSON.stringify(names.sort()) : null]
  }))
  return line => named.get(line) ?? null
}
```

(`unique` is still used elsewhere in the file; only this use of it goes.)

In `waveLines`, three lines change:

```ts
  const like = remembered()
  const same = sameLines(from, to, [worded, worded],
    addr.startsWith('it:') ? [formationsNamed(was, is, from), formationsNamed(is, was, to)] : undefined, like)
  const { reordered, lines } = pairLines(a, b, same, like)
```

---

## 4. Cases, with the number and the lines (the faults first)

"∅" is no line. Every row below was run both ways; backwards gives the same number with the lines turned round. Formations are written callsign(hidden id).

**The host's own cases (`D:/raptor-work/543/zzhost543.test.ts.txt`, run by `D:/raptor-work/543/fable/repro.ts`):**

| Case | Today | Proposed |
|---|---|---|
| a1, a2 (VL, RU, vl; vl removed) | 5 | **6** |
| b `FL100-250` (hyphen), spaced slash | 4, 3 | 4, 3 (already right) |
| b `FL100–250`, `FL100 TO 250`, `A100–250`, `500–1000 FT`, `500-1,000 FT`, `1,500-2,000 FT` | 3 | **4** |
| b a time then a height (`HELO 0900 - 500 FT`) | 4 | **3** |
| e numbered lines (`1.0900H TANKER`) | 4 | **3** |
| d `HELO, TANKER 0900, TANKER 0900` → `TANKER LOW, TANKER 0910` | 3, says a TANKER removed | **3: HELO removed; TANKER 0900 → TANKER 0910; TANKER 0900 → TANKER LOW** |
| slip `TANKER 0900, 1000, 1100` → `1000, 1100, 1200` | 2: new order + `TANKER 0900 → TANKER 1200` | 2, the same (left as it is) |
| c crew, ids on one day only | — | not a finding (D56), nothing designed |

**My cases (`D:/raptor-work/543/fable/run-cases.ts`), in-times unless said:**

| Case | Earlier day → later day | Today | Proposed number and lines |
|---|---|---|---|
| a1 | `VL 0600, RU 0800, VL 0700, HELO`; VL(v) RU(r) vl(u) → `VL 0610, VL 0710 WALK, OTHER, RU 0800`; vl gone | 5 | **6**: VL 0600→VL 0610; VL 0700 removed; HELO removed; VL 0710 WALK added; OTHER added; formation removed |
| a3 | no namesake: `VL 0700 WX, RU 0800` → `RU 0800, VL 0710 WALK` | 2 | 2: changed line + new order |
| a4 | the same with a namesake vl that stays | 2 | 2: changed line + new order (still known) |
| a5 | the same, the namesake (second row) removed | 3, wrong lines | 3: VL 0700 WX removed; VL 0710 WALK added; formation removed |
| a6 | the same, the namesake is the FIRST row | 3, wrong lines | 3: as a5 |
| a7 | the namesake renamed on its row (VL(u) → BM) | 3, wrong lines | 3: removed; added; formation renamed |
| a8 | both namesakes removed, one VL typed again | 5, wrong lines | 5: removed; added; 2 formations removed; 1 added |
| a9 | vl removed and typed again as Vl, VL stays | 4 | 4: changed line + new order + formation removed + added |
| d2 traffic | `TANKER 0900, TANKER 1000` → `TANKER 1010` | 2, names 0900→1010 | 2: TANKER 1000→TANKER 1010; TANKER 0900 removed |
| d3 traffic | `TANKER 0900, TANKER 1000, ST` → `ST, TANKER 1010` | 3, same wrong line | 3: TANKER 1000→1010; TANKER 0900 removed; new order |
| d4 traffic | `HELO, JET 0900, JET 0900, VIP` → `JET 0910, HELO LOW, VIP` | 3 | 3: HELO removed; JET 0900→JET 0910; JET 0900→HELO LOW (what lies above a known line never pairs below it) |
| d5 traffic | d1 the other way round | 3, wrong lines | 3: HELO added; TANKER 0910→TANKER 0900; TANKER LOW→TANKER 0900 |
| d6 | `VL 0600 WX, VL 0700 WX, RU 0800` → `VL 0710 STEP, RU 0800` | 2 | 2: VL 0700 WX→VL 0710 STEP; VL 0600 WX removed |
| d7 traffic | `T 0900, T 1000, T 1100` → `T 0905, T 1105` | 3, names 1000→1105 | 3: T 0900→0905; T 1100→1105; T 1000 removed |
| b moved, other height (7 spellings) | `HELO <x> 0900H, ST` → `ST, HELO <y> 0900H` | 2 = changed + order for 6 spellings | 2: removed + added (another height is another line) |
| b moved and retimed (6 spellings) | `HELO <x> 0800H, ST` → `ST, HELO <x> 0810H` | — | 2: changed line + new order |
| b spaced four figures | `JET 1000 - 1500 FT, ST` → `ST, JET 1010 - 1500 FT` | 2 = removed + added | 2: changed line + new order (a time, then a height) |
| b tight four figures | `JET 1000-1500 FT, ST` → `ST, JET 1200-1500 FT` | 2 | 2: removed + added (a range) |

**The reader, line → words without clock times (new rows; all 45 are in `D:/raptor-work/543/fable/run-reader.ts`):**

| Line | Words |
|---|---|
| `HELO FL100–250 0900H` (en or em dash, spaced or not) | `HELO FL100–250` |
| `HELO FL100 TO 250 0900H`, `HELO A100 TO A250 0900` | height kept, time gone |
| `HELO 500-1,000 FT 0900H`, `HELO 1,500FT-2,000FT 0900` | height kept, time gone |
| `HELO 0900 - 500 FT`, `HELO 0900/500 FT`, `HELO 0900H - 500 FT` | `HELO - 500 FT`, `HELO /500 FT`, `HELO - 500 FT` |
| `JET 1000 - 1500 FT`, `JET 1300-500 FT` | `JET - 1500 FT`, `JET -500 FT` |
| `JET 1000-1500 FT`, `JET 1,000 - 1,500 FT`, `HELO 930 - 1500 FT` | unchanged (ranges) |
| `1.0900H TANKER`, `1. 0900 TANKER`, `1.09:00 TANKER` | `1. TANKER` |
| `1.0900 TANKER` (no H) | unchanged (a decimal) |
| `FL 0600H`, `FL 240 L TURN`, `HELO FL 240 - 1300H` | unchanged; unchanged; `HELO FL 240 -` |
| `HELO 1500' 0900`, `HELO 1500 M` | `HELO '`, `HELO M` (no mark of D4314, read as times, as today) |

---

## 5. What I ran, what I did not, what I leave out on purpose

All runs are plain Node on files bundled with the project's `rolldown` (it ran from `D:/raptor-work/543/fable/`; `sh b.sh <name>` there). No test runner, browser or install. Prototype: `D:/raptor-work/543/fable/proto/` (copies of the three files with only the parts above changed). The count written apart is `D:/raptor-work/543/fable/apart.ts`: a sign-by-sign reader with no pattern over the line, formations row by row, and every in-order way of taking the copies tried by brute force.

**Ran, on the final prototype text:**
- **The project's own four test files** (`listmatch`, `units-match`, `units-count`, `units` `.test.ts`), copied with only their imports turned and run through a small stand-in for the test runner (`shim.ts`, `tests.sh`): 11 + 244 + 8 + 120 = **383 pass, 0 fail**, the same as today's code. The stand-in does report failures: with a deliberately broken reader it failed 12 of them.
- **Case tables** (`run-cases`): the big table 110 cases both ways, 220 answers as held; the D4313 table 60 cases, 120 as held; 22 answers beside the tables as today; my 35 fault and neighbour cases both ways, **70 of 70 right; today's code misses 38**.
- **The host's cases** (`repro`): 0 failing; today's code fails 10.
- **Random days against the apart count, both ways** (`run-random <seed> <seconds> <ids>`), seeded from a `Math.imul` source, counting only DIFFERENT pairs, lists of up to 7 lines:
  - ids on all rows: 16,200 pairs (seed 2026), 0 faults; before the last small reader change also 18,400 (seed 543) and 18,800 (seed 2212), 0 faults;
  - no ids: 28,000 (seed 11) and earlier 27,800 (seed 9), 0 faults;
  - ids on one day only: 19,400 (seed 13) and earlier 20,400 (seed 77), 0 faults;
  - ids on some rows: 20,800 (seed 12) and earlier 22,400 (seed 31), 0 faults in the lists; on about 3,100 of each the stored comparison in `canonical.ts` is itself one-sided, so there I held only the lists, not the day's total.
  - In the 16,200-pair run about a quarter were a new order, half had a line known again, 60% had a callsign on two rows (in 6 of 10 of those one was gone, new or renamed), 60% had a height.
  - Checks on each pair: total equals the apart count both ways; never nothing beside a stored change; each list's count and new order; every line stood or named exactly once; no line names a reading that is the same on both days; no hidden id moves a number or a line (ids renamed to sort the other way); the copies taken are a way that gives the number and no other way is more alike.
  - Today's code against the same apart count: 712 faults in 9,200 pairs.
- **The reader** (`run-reader`): 108 table rows (63 held by today's tests + 45 new), 0 failing; 1,550,668 different random lines, proposed and apart readers differ on **0**. Today's reader answers otherwise on about 13% of those lines (long dashes, TO, thousands, a time typed as one after a point, a time beside a height).
- **Traffic lines beside the app's own marks** (`run-marks`, against the real `trStep`): 105,811 different pairs of lists (seed 31), and earlier 206,938 and 206,158, 0 faults: the coloured lines are always the lines named, never fewer removed lines than dots, never a smaller number than the marks. Where the marks pair the very lines D4313 knows again, the count names the same lines in 20,143 of 20,157 (today's code: 30,055 of 31,047, so about 30 in 1,000 wrong today against under 1 in 1,000).
- **Speed, 100 lines a list** (`run-speed`, median of 7): 2–7 ms in ordinary cases (today 2–4 ms); the worst, 100 lines of one wording all retimed and shuffled, 24 ms (worst single run 33 ms; today 1.5 ms); 100 lines against 50 unrelated 21 ms (today 18 ms).
- **Breaking my own rule on purpose** (`break.sh`, three breaks, each caught):
  1. a line names only the FIRST of two formations sharing a callsign: **passes every one of today's tables** (220, 120, 22), fails 10 of my 70 case answers and 81 of 4,000 random pairs;
  2. of the ways that give the number, the first is taken: fails 8 of 70 and 21 of 4,000;
  3. the top of a block of levels forgotten: fails 8 of 70, 32 of 3,800, 4 held reader rows and 12 of the project's own tests.

**Did not run:** vitest itself, the real build or type check (the bundler strips types without checking them), lint, React Doctor, the app, any browser test, lists longer than 7 lines against the apart count (speed only at 100), the other lists of a day against a new apart count (unchanged code; covered only by the project's own tests).

**Left out on purpose:**
- **(c):** nothing designed (part 1).
- **The slip case:** number unchanged.
- **Twins that read exactly the same:** which of them "stood" is still settled by the app's lineup (`lineup.ts`, D3336), untouched. So in about 1 pair in 1,000 the lines named differ when read backwards, and in about 1 in 1,500 a less alike pair is named; the number is the same. As the marks.
- **Rule 3 of the design in force** (a twin standing in its own place stood): in 16 of about 370,000 lists with no line known again, another of two equally alike lines is named than the marks pair. Exactly as today's code.
- **The new-order branch** takes the most alike first one pair at a time, not the best overall pairing. The number does not depend on it.
- **Heights with no mark of D4314** (`1500'`, metres, `BLOCK 150-200`, headings, squawks) stay as today.

---

## 6. Tests

**Tests whose expected value changes: none.** All 383 existing tests in the four files pass unchanged, the pinned tallies of `units-count.test.ts` included (its generator never makes two formations share a callsign). So there is nothing to answer under D4303 for this change, unless the builder edits that generator; I recommend adding a second generator beside it instead, so no pinned value moves.

**New tests to add** (in `units-match.test.ts` unless said; each both ways):
1. **The one that catches a reader that sees only the first of two formations sharing a callsign.** Wave in-times `VL 0700 WX, RU 0800` → `RU 0800, VL 0710 WALK`; later day formations VL(v), RU(r). Run it for **both row orders** on the earlier day: VL(v), RU(r), vl(u) and vl(u), VL(v), RU(r). Expect exactly: `VL 0700 WX` removed, `VL 0710 WALK` added, one formation removed, **no new order**. A first-only reader answers "changed line + new order" for the first row order (verified with break 1); a last-only reader for the second. The number is 3 either way, so the test must hold the lines, not the count.
2. The same fault by number: a1 and a2 of the host's file, 6.
3. Neighbours that stop an over-correction: a3, a4 (namesake stays: still known, 2), a7 (renamed on its row), a8 (two gone namesakes are two: catches a `unique` put back), a9 (removed and typed again while its namesake stays: still known).
4. Which copy: d1 and d5 with their exact lines (HELO removed or added, never a TANKER), d2, d3 (new order), d7, and neighbours d4, d6.
5. Heights and times: the six "moved, another height" spellings (removed + added, no new order), the six "moved and retimed" spellings (changed + new order), `HELO 0900 - 500 FT`, the spaced and tight four-figure pair, the numbered lines of (e).
6. The 45 new reader rows, added to the existing `it.each` table "D4313 D4314 the words of a line without its clock times".
7. In `units-count.test.ts`, a second random test beside the first: callsigns shared in either letter case with one removed, new or renamed; copies of a line; heights in every spelling; ids on all rows. The apart counter there (`formationsOf`) must name rows as rule F does (it matches callsigns with case today). Add the property "no other in-order way with the same number leaves changed lines more alike".
8. In `listmatch.test.ts`: `sameLines` with no `like` handed in answers exactly as before (the default), and with one picks the more alike copy.
9. Marks agreement for d1: the lines named equal what `trStep` draws (one dot for HELO, two coloured lines).
10. Speed: 100 lines of one wording, all retimed and shuffled, inside the file's existing time budget style (measured 24–33 ms here).

---

## 7. His to decide, or to be told

None of these blocks the build; items 1 and 2 are readings of his D4314 that he may want to rule on.

1. **`JET 1000 - 1500 FT`.** Four bare figures with spaces round the dash, before a height, are read as a time and then a height (10:00, then 1,500 ft), as the host's test expects. Someone who means a 1,000–1,500 ft block and types it with spaces would have two such lines that differ only in the first number counted as one line retimed. Typed tight (`1000-1500 FT`) or with commas (`1,000 - 1,500 FT`) it is a block. Recommend: keep, and record it as the agent's reading.
2. **A height range written downwards** (`1500-500 FT`, `250 - 220 FT`): the first number is read as a time, where today's code reads it as a height. It follows from "a time can stand before a height" (`1300-500 FT`), which the fault required. A foot with a thousands comma is always a height. Recommend: keep.
3. **To be told, no decision:** fault (c) cannot happen in days made from now on, so nothing was built for it (D56).
4. **To be told:** in cases d2, d3, d7 and the like the number does not change, only which line is named as changed and which as removed. Nothing on screen calls this count yet, so nobody sees a difference until step 2.
5. **To be told:** two things were left exactly as today because they belong to the marks' own pairing (part 5, "left out on purpose"): which of two identical lines is said to have stood, and the slip case.

**Files, all in `D:/raptor-work/543/fable/`:** `notes.md`; `proto/reporting2.ts`, `proto/listmatch.ts`, `proto/units.ts`; `apart.ts`; `repro.ts`, `run-cases.ts`, `run-random.ts`, `run-reader.ts`, `run-marks.ts`, `run-speed.ts`; `shim.ts`, `tests.sh`, `break.sh`, `b.sh`; outputs `out-*.txt`.

---

## The host's check (chat 544, 23 Dec 26)

- **The host's own count** (chat 519's, written before any build was seen, now taught rules R and F from this page's words, with a reader of its own; `D:/raptor-work/544/host/make.mjs`, `run.sh`) beside the prototype: 252,363 different pairs of waves in four runs (plain; copies; callsigns shared in either letter case with one removed, new or renamed; all of it with an H added), each both ways. Every number and every line right, 0 faults.
- **"The most alike way", asked in the two runs with copies (128,574 pairs):** 3 pairs named a less alike line. Each holds lines that read exactly the same on both days, two of them blank or `BM 0700`: the case part 5 leaves out on purpose. The number was right in all three.
- **The same count beside today's code** finds the faults: 224 wrong numbers and 1,209 lines not said as one in the runs without copies, 1,682 less alike lines and 4 wrong numbers in the others.
- **Fault (c):** traced again by the host in `store.ts`, `weeks-data.ts`, `sched-commit.ts`, `history.ts`, `publish.ts`, `drafts.ts` and `daytpl.ts`. Agreed: every day made from now on has its ids on both sides. Not a finding (D56). Its condition for step 2 stands.
- **Nothing in the design changed.** Part 7's items 1 and 2 are the agent's readings of D4314, to be added to its row and told to him.
- **Not checked by the host:** types, the app, lists longer than 6 lines beside the host's count.
