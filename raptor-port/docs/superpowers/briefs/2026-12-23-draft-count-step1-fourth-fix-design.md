# [DRAFT-COUNT-HANDOVER] step 1, the fourth fix round: the design (fresh Fable for chat 554, 23 Dec 26)

Model: Claude Fable 5.2 (claude-fable-5-2), fresh and blind. Thinking level: as started by the host (I did not set it).
Project folder: read only, nothing changed (its `git status` is clean, still at 96c6734372). Everything of mine is in `D:/raptor-work/554/fable/`.
Not opened: `D:/raptor-work/554/host/`, `544/host/`, `519/host/`, the `544/read-*` folders, the `fix-read-*` files.
The readers' reports (`2026-12-23-draft-count-step1-third-fix-reads.md`) were opened only after my own design was saved as `D:/raptor-work/554/fable/design-before-reads.md`. What I changed after reading them is said at the foot of part 5.
One thing about the run: my context was compacted once, mid-work. Before the last runs I rebuilt the code difference from the files and ran every check again on fresh seeds (part 5). I did not note the compaction in `HANDOFF.md`, as the project is read only to me.

**In short.** All six are closed in the prototype, by about 45 changed lines in three files. No number changes except in (2), (4), (5) and (6), and in (3) where today's code stops. The count agrees with a count I wrote apart on 199,100 different pairs of days, both ways, with no fault. Three expected values in the tests change, and one of them (`1.0900 TANKER`) rests on no ruling of his, so it is his to be asked (part 7).

---

## 1. The cause of each, and what they share

**(1) Look-alike lines named crosswise in a new order.** Cause: `listmatch.ts`, `sameLines`, the last block (the list is in a new order whatever copy is taken). The third design's step 5 took "the most alike" from D4313's reading and left out "in order", which are D3283's own words ("paired with the most alike old line, in order"). Everywhere else in the code likeness is asked only among pairings that do not cross: the lineup, `likePairs`, the branch where the list keeps its order, the left-over lines in `pairLines`. This one block let the most alike pair go first, one pair at a time, crossing allowed. The same rule ("one for one, in order, likeness only says who goes without") was written a second time, differently, a few lines from `pairLines`' own.

**(2) A colon behind a block of levels.** Cause: `reporting.ts`, the `LEVELS` pattern. Its look-ahead behind the top of a block asked "is this number typed as a time?" by what stands BEHIND the number (a colon, an H or L). `clocklessWords` already asks the clock reader that question of every number, before it asks for a height. The question was asked twice, and the second time wrongly: any colon behind the top, punctuation too, made the top a clock.

**(3) A callsign that is no text stops the count.** Cause: `units.ts`, `formationsNamed`: `(cs ?? '').trim()`. The in-time reader beside it (`parseReportingLines`) reads `String(f.cs||'')`. The same thing read in two places, one of them trusting it is text. The third round also made it run for every row of the wave, not only where a line names a formation.
Neighbours I found by feeding it everything a saved day can hold: a LINE that is no text (null, a number) and a LIST that is no list also stop it, today and before the third round (`waveLines`: `line.trim()`).

**(4) A formation called FL.** Cause: `reporting.ts`, `clocklessWords`: "it stands straight after FL: a level" was asked before "it is typed with a colon: a time". No level is typed with a colon, and the In-time box always writes one (D4317).

**(5) `1.0900 TANKER`.** Cause: same function: any figure and a point before a number made it a decimal. A frequency has three figures before its point; a line's number has one or two.

**(6) VIPER 101 beside VIPER 102.** Cause: `listmatch.ts`, `sameLines`, `named`. "Exactly one line left for the formation" (D4313) was asked of wordings. A wording whose lines name different formations (`VIPER 101 0600` and `VIPER 102 0700` are one wording, since the reader takes 101 and 102 for clocks) became "names none" and dropped out of the count, where it should count against each formation it may stand for. It failed open.

**What they share.** Each is one question answered in two places, or asked of the wrong thing: of pairs and not the order (1); of the sign behind the number and not the clock reader (2); of text where the neighbour asks for a string (3); in the wrong order of two questions (4); of any point and not the figures before it (5); of wordings and not lines (6). And in each case nothing held the second place to the first.

**Why a proof on some two million pairs missed (1), (2), (3).**
- (1): no property was asked of the NAMES in a new order. The third round's random check skips the question of which copy whenever the list is reordered (`if (answer.reordered || !answer.known) continue` in `D:/raptor-work/543/fable/run-random.ts`), and the project's own random test says the same of itself. The design said so in its part 5 ("the number does not depend on it"). The number was held; the names were not.
- (2): the days never put a sign behind a height, and the reader written apart was written from the same sentence ("typed bare, no colon"), so both shared the mistake. A count written apart catches a slip of the hand, never a rule both were told.
- (3): the days held only text. The generator's alphabet left the case out.
- The same for (4), (5), (6): no formation was ever called FL or FT, numbered lines always had their H, no callsign number read as a clock.

**The property that would have caught each** (all are in my checks now, part 5):
- (1) X: two lines of one wording that are both known again never cross. And O: the pairs named in a new order are the rule's own, every choice of equal twins tried.
- (2) P1: a sign typed behind a height (`:` `;` `)` `.` `,` `!` `?` `]` and quotes) changes the words by that sign only.
- (3) J: for anything a saved day can hold in a callsign, a line or a list: no stop, the same number both ways, never nothing beside a stored change.
- (4) P3: a clock typed with its colon is out of the words wherever it stands.
- (5) P2: a number and a point put in front of a line changes the words by that number only.
- (6) the count by LINES in the count written apart: a left-over wording stands for every formation its lines name.

**Neighbours looked for, as the brief asks.**
- What else may stand straight behind a height: `:` `;` `)` `.` `,` `!` `?` `]` `"` `'`, a word starting with H or L (`HOLD`, `LOW`), a time with its colon or its H. Only the colon was wrong today; all are tested now. With the look-ahead gone there is no place left where a sign behind a number is looked at.
- What other names change in the new-order branch: only retimed lines of one wording. Lines that read the same are still first with first; by formation there is one line each day and nothing to choose. The lines left over (one removed, one added, paired as "changed") go through `pairLines`, which was already in order.

---

## 2. The rule, exact enough to count by hand

Only what changes is new; the rest is the third design's rule, unchanged.

### R. The words of a line without its clock times (`clocklessWords`)
The app's one clock reader (`lineClocks`, unchanged) says which numbers it takes for clocks. Each is asked these questions in this order, and the first that answers decides:
1. **It is typed with a colon: a time**, wherever it stands. (`FL 06:10`, `HELO FL 13:00`.)
2. **It stands straight after FL** (FL in any letter case, no letter or figure before the F, nothing but spaces between): **a level**, with an H or L behind it too. (`FL 240`, `Fl 240 L TURN`, `FL 0600H`.)
3. **It is typed with its H or L: a time.** (`1.0900H TANKER`, `0900H - 500 FT`, `FL240 - 1300H`, `FL100-250 L`.)
4. **A decimal, no time:** a point joins it to a digit behind it (`0900.5`), or it stands straight behind a point with three figures or more before that point (`123.450`, `123.0900`). One or two figures and a point before it number the line and say nothing: go on. (`1.0900 TANKER`, `12.0900 TANKER`, `1.900 TANKER`.)
5. **It is one of the line's altitudes: no time.** The altitudes are as today, with one change in the last:
   - before FT: the number, and the foot of a range joined to it by a dash, a slash or TO, where the foot is written with a thousands comma, or is smaller than the top, has no leading nought, and is not four bare figures with a space beside the joiner;
   - after FL or A: the number, and the top of a block joined to it by a dash, a slash or TO, **at most three figures** (no further figure behind it). What stands behind the top no longer matters.
6. **Anything else: a time.**
The times go out with their H or L; runs of spaces become one.

By hand: `TANKER FL200-250: 0900`. Clocks the reader sees: 250 (as 02:50) and 0900. 250: no colon in it, not straight after FL (200 is), no H or L, no point, it is the top of the block: stays. 0900: none of 1 to 5: a time. Words: `TANKER FL200-250:`.

### Which lines are the same line (D4313), the two steps that change
**"Exactly one line left for a formation" (fault 6).** After lines that read the same and lines of one wording are counted, take the lines left over on each day. Nothing says which line of a wording is the one left over, so each left-over line stands for EVERY formation that any line of its wording names on that day. Two left-over lines, one on each day, are the same line by formation only where: each stands for exactly one formation, the same one, and on each day no other left-over line stands for it. A left-over line that stands for two formations is never joined, and it still counts against "exactly one" for both.
By hand, 6a: earlier `VIPER 101 STEP 0500, X, VIPER 101 0600, VIPER 102 0700`, later `Y, VIPER 101 BRIEF 0510`. Wordings earlier: `VIPER STEP`, `X`, `VIPER`, `VIPER`; later `Y`, `VIPER BRIEF`. All four earlier lines are left over. `VIPER STEP` stands for VIPER 101. Each `VIPER` line stands for VIPER 101 and VIPER 102. So three lines are left for VIPER 101: no line is known by formation. Lines left: 4 and 2; the lineup pairs two and two: 4.

**Which copy, where the list is in a new order whatever is taken (fault 1).** The number is fixed before this step and does not depend on it.
1. Lines that read the same: each earlier line, top down, takes the first free later line that reads the same (as today).
2. Then wording by wording: take the earlier lines of that wording still free, in their order, and the later ones still free, in theirs. **As many on each day: first with first, second with second.** One day has more: as many pairs as the shorter has, no pair crossing another, and of those ways the one whose pairs are the most alike in total (the lineup's own likeness, letters in common in order); where none is more alike than first with first, first with first.
3. Then by formation: one line each day, nothing to choose (as today).
By hand, 1a: `TANKER 0600H, TANKER 0610H, ST` to `ST, TANKER 0710H, TANKER 0730H`. ST stood. Two TANKERs each day: first with first. 0600H to 0710H, 0610H to 0730H, a new order: 3.
By hand, 1c: `T 0900, T 1000, S` to `S, T 1010`. Two against one: one pair, and `T 1000` is more like `T 1010` than `T 0900` is. `T 1000` to `T 1010`, `T 0900` removed, a new order: 3.

This is one body of code now (`inOrder`) for this step and for the left-over lines between two standing lines, which already worked this way.

**Never stops (fault 3).** A callsign that is no text is read as the in-time reader reads it (`String`), nothing as empty. A line that is no text is read as its figures, nothing as a blank line; a list that is no list as a list of that one thing. If the two lists then read the same although the stored record differs (`null` beside a blank line), the record's own entry is said once, as it stands, so there is never nothing beside a stored change.

### In order, or most alike? In order. Why.
The brief asks which wins when two look-alike lines are truly swapped and retimed.
- D3283's own words are "the most alike old line, **in order**", and it reads a swap of two lines' words "as built".
- Without a line dragged above them the app ALREADY reads the same two lines in order (case 1e below, unchanged, 2 lines, no new order), because D4313 keeps the list's order where any choice does. An unrelated line dragged past them should not turn the same two lines round.
- The likeness is of letters. It cannot tell `0610H to 0710H` from `0600H to 0710H` except by a shared "10". Any rule led by it names the brief's own case crosswise.
- The number is the same either way.
The cost: two look-alike lines that were truly swapped and retimed read as each retimed in its place (cases 1d and 1g). This is his to know and may be his to decide (part 7, A).

---

## 3. The proposed code text

A difference against today's three files (`raptor-port/src/engine/`, commit 96c6734372). All my runs are on exactly this text. `lineup.ts`, `trafficmarks.ts`, `canonical.ts`, `lineClocks`, `intimeFold`, `intimeTime`, `parseReportingLines` are not touched. The files as they would stand are `D:/raptor-work/554/fable/proto/reporting.ts`, `listmatch.ts`, `units.ts` (they differ from the project's only by this and by import paths).

```diff
=== src/engine/reporting.ts
@@ -84,12 +84,15 @@
      - under FT, the foot of the range: written with a comma for its thousands (1,500), or smaller than the top, with no
        leading nought, and not four bare figures set off from the joiner by a space (1000 - 1500 FT is a time and a height,
        1000-1500 FT and 500 - 1000 FT are ranges);
-     - after FL or A, the top of the block: at most three figures, typed bare (no H or L, no colon).
-   A number with a comma for its thousands is one number, and counts only here, under FT. */
+     - after FL or A, the top of the block: at most three figures.
+   A number with a comma for its thousands is one number, and counts only here, under FT.
+   WHETHER A NUMBER IS TYPED AS A TIME IS NOT ASKED HERE. That is the clock reader's to say, and clocklessWords below asks
+   it of every number before it asks for a height. Asked here a second time, by what stands behind the number, it was
+   asked wrongly: a colon behind the top of a block ("FL200-250: 0900") made the top a clock time. */
 const DASH='-\u2010\u2011\u2013\u2014\u2212';
 const JOIN='\\s*['+DASH+']\\s*|\\/|\\s+TO\\s+', NUM='\\d{1,3}(?:,\\d{3})+|\\d+';
 const FEET=new RegExp('(^|[^A-Za-z0-9])(?:('+NUM+')('+JOIN+'))?('+NUM+')\\s*FT(?![A-Za-z0-9])','gi');
-const LEVELS=new RegExp('(^|[^A-Za-z0-9])(FL\\s*|A)(\\d+)(?:('+JOIN+')(\\d{1,3})(?![\\d:]|\\s*[HLhl](?![A-Za-z0-9])))?','gi');
+const LEVELS=new RegExp('(^|[^A-Za-z0-9])(FL\\s*|A)(\\d+)(?:('+JOIN+')(\\d{1,3})(?!\\d))?','gi');
 function heights(s:string):[number,number][]{
   const out:[number,number][]=[], feet=(n:string)=>+n.replace(/,/g,'');
   for(const m of s.matchAll(FEET)){
@@ -108,21 +111,25 @@
    retimed. A clock goes with its H or L, and the spaces it leaves behind say nothing, so a time typed at the other end
    of the line, or taken off it, leaves the same words. What the reader above takes for a clock is asked these questions,
    in this order, so that no answer hides another:
-     1. it stands straight after FL: a level, however it is typed (FL 240, D4314);
-     2. it is typed as a time, with a colon or its H or L: a time, whatever stands beside it (1.0900H TANKER,
-        0900H - 500 FT, FL240 - 1300H);
-     3. a point joins it to another digit, nothing between: a decimal, no time (123.450 MHz, 121.5);
-     4. it is one of the line's altitudes (heights, above): no time;
-     5. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
+     1. it is typed with a colon: a time, wherever it stands. No level is typed with one, and a formation may be called
+        FL (D4317): FL 06:10 is that formation in at 06:10;
+     2. it stands straight after FL: a level, with an H or L behind it too (FL 240, FL 240 L TURN, D4314);
+     3. it is typed with its H or L: a time, whatever stands beside it (1.0900H TANKER, 0900H - 500 FT, FL240 - 1300H);
+     4. a point joins it to a digit behind it, or to three figures or more before it: a decimal, no time (123.450 MHz,
+        121.5). One or two figures and a point before it number the line (1.0900 TANKER);
+     5. it is one of the line's altitudes (heights, above): no time;
+     6. anything else: a time. A number with no mark is no altitude (D4314), so BLOCK 150-200 is read as the reader
         above reads it, and so are a heading and a squawk: each would need a list of words nobody sees. */
 export function clocklessWords(s:string):string{
   const bare=(x:string)=>x.split(/\s+/).filter(Boolean).join(' ');
   if(!/\d\d/.test(s))return bare(s);   // no time is written without two figures together
   const high=heights(s);
   const isTime=({at,end,min,suf}:LineClock)=>{
-    if(min==null||/(^|[^A-Za-z0-9])FL\s*$/i.test(s.slice(0,at)))return false;
-    if(suf||s.slice(at,end).includes(':'))return true;
-    return !(/\d\.$/.test(s.slice(0,at))||/^\.\d/.test(s.slice(end))||high.some(([from,to])=>from<=at&&end<=to));
+    if(min==null)return false;
+    if(s.slice(at,end).includes(':'))return true;
+    if(/(^|[^A-Za-z0-9])FL\s*$/i.test(s.slice(0,at)))return false;
+    if(suf)return true;
+    return !(/\d{3}\.$/.test(s.slice(0,at))||/^\.\d/.test(s.slice(end))||high.some(([from,to])=>from<=at&&end<=to));
   };
   return bare(lineClocks(s).filter(isTime).reduceRight((x,{at,end})=>x.slice(0,at)+x.slice(end),s));
 }
=== src/engine/listmatch.ts
@@ -76,6 +76,18 @@
     return v
   }
 }
+/* ONE FOR ONE, IN ORDER (D3283): how the lines of two runs pair where any of the one could be any of the other. As many
+   pairs as the shorter run has, and no pair crossing another. Likeness is asked only where one run is longer, to say which
+   of its lines go without; where none is more alike, the first ones are taken. One body for the lines left over between
+   two standing lines (pairLines) and for the copies of one wording in a list put in a new order (sameLines): written
+   twice, the second let the most alike pair go first and crossed two lines nobody had swapped. */
+function inOrder(old: string[], live: string[], like: Like): Place[] {
+  const pairs = Array.from({ length: Math.min(old.length, live.length) }, (_, k): Place => [k, k])
+  if (old.length === live.length || !pairs.length) return pairs
+  const likeness = old.map(x => live.map(y => like(x, y)))
+  const best = likePairs(likeness)
+  return best.score > pairsScore(likeness, pairs) + 1e-9 ? best.pairs : pairs
+}
 export function sameLines(a: string[], b: string[], worded: [Naming, Naming], formed?: [Naming, Naming],
   like: Like = () => 0): Place[] {
   // A line without a wording goes by its reading: it can stand, and is never a line that was retimed.
@@ -85,18 +97,20 @@
   })
   const wordsA = wordings(a, worded[0]), wordsB = wordings(b, worded[1])
   const over = [without(wordsA, wordsB), without(wordsB, wordsA)]
-  // The wordings joined by their formations. A wording names some only where all its lines that day name the same, as
-  // nothing says which of its lines is the one left over.
+  // The wordings joined by their formations. Nothing says which line of a wording is the one left over, so a wording left
+  // over stands for every formation its lines of that day name. It is joined only where they all name the same, and
+  // where they do not it still counts against "exactly one" for each of them: a line of it may be that formation's
+  // second line left (VIPER 101 0600 and VIPER 102 0700 are one wording, as the reader takes both numbers for times).
   const linked = new Map<string, string>()
   if (formed) {
-    const named = (left: string[], wording: string[], lines: string[], name: Naming) => left.map(words => {
-      const names = new Set(lines.filter((_, i) => wording[i] === words).map(name))
-      return names.size === 1 ? [...names][0] : null
-    })
+    const named = (left: string[], wording: string[], lines: string[], name: Naming) =>
+      left.map(words => [...new Set(lines.filter((_, i) => wording[i] === words).map(name))])
     const old = named(over[0], wordsA, a, formed[0]), live = named(over[1], wordsB, b, formed[1])
-    const once = (names: (string | null)[], name: string) => names.filter(x => x === name).length === 1
-    old.forEach((name, i) => {
-      if (name !== null && once(old, name) && once(live, name)) linked.set(over[0][i], over[1][live.indexOf(name)])
+    const once = (names: (string | null)[][], name: string) => names.filter(x => x.includes(name)).length === 1
+    old.forEach(([name, ...others], i) => {
+      if (name === null || others.length || !once(old, name) || !once(live, name)) return
+      const j = live.findIndex(x => x.length === 1 && x[0] === name)
+      if (j >= 0) linked.set(over[0][i], over[1][j])
     })
   }
   const stood = (i: number, j: number) => a[i] === b[j]
@@ -166,8 +180,9 @@
   if (places.length === all && places.filter(([i, j]) => stood(i, j)).length === allStood) return places
 
   // No choice keeps the order. The number is then the same for every one of them, but the lines named are not. Lines that
-  // read the same are taken first with first, as nothing tells them apart; of the others the most alike first, and of
-  // those as alike the earlier.
+  // read the same are taken first with first, as nothing tells them apart. The lines of one wording still free are then
+  // taken one for one in their own order (inOrder, D3283), so the list's new order never crosses two lines that look
+  // alike: TANKER 0600, TANKER 0610 under a line dragged above them are still the first and the second TANKER.
   const taken: Place[] = []
   const goneA = new Set<number>(), goneB = new Set<number>()
   const take = (i: number, j: number) => {
@@ -179,19 +194,29 @@
     const j = b.findIndex((_, j) => !goneB.has(j) && stood(i, j))
     if (j >= 0) take(i, j)
   })
-  for (const test of [retimed, reformed]) {
-    const free: Place[] = []
-    a.forEach((_, i) => {
-      if (!goneA.has(i)) b.forEach((_, j) => { if (!goneB.has(j) && test(i, j)) free.push([i, j]) })
+  const free = (wording: string[], gone: Set<number>) => {
+    const places = new Map<string, number[]>()
+    wording.forEach((words, i) => {
+      if (gone.has(i)) return
+      const list = places.get(words)
+      if (list) list.push(i)
+      else places.set(words, [i])
     })
-    // A line with one line to go to, which no other line can go to, has no likeness to be asked.
-    const ways = [new Map<number, number>(), new Map<number, number>()]
-    for (const place of free) ways.forEach((count, side) => count.set(place[side], (count.get(place[side]) ?? 0) + 1))
-    const ranked = free.map(([i, j]) =>
-      ({ i, j, likeness: ways[0].get(i) === 1 && ways[1].get(j) === 1 ? 0 : like(a[i], b[j]) }))
-    ranked.sort((x, y) => y.likeness - x.likeness || x.i - y.i || x.j - y.j)
-    for (const { i, j } of ranked) if (!goneA.has(i) && !goneB.has(j)) take(i, j)
+    return places
   }
+  const freeA = free(wordsA, goneA), freeB = free(wordsB, goneB)
+  const again: Place[] = []
+  for (const [words, old] of freeA) {
+    const live = freeB.get(words) ?? []
+    for (const [x, y] of inOrder(old.map(i => a[i]), live.map(j => b[j]), like)) again.push([old[x], live[y]])
+  }
+  for (const [i, j] of again.sort((x, y) => x[0] - y[0])) take(i, j)
+  // By formation there is one line each day and nothing to choose.
+  a.forEach((_, i) => {
+    if (goneA.has(i)) return
+    const j = b.findIndex((_, j) => !goneB.has(j) && reformed(i, j))
+    if (j >= 0) take(i, j)
+  })
   return taken
 }
 
@@ -224,14 +249,7 @@
       live = live.filter(x => x !== j)
     }
     if (old.length && live.length) {
-      const inOrder = Array.from({ length: Math.min(old.length, live.length) }, (_, k): [number, number] => [k, k])
-      let chosen = inOrder
-      // As many on each side leaves one way to pair them without crossing.
-      if (old.length !== live.length) {
-        const likeness = old.map(i => live.map(j => like(a[i].word, b[j].word)))
-        const best = likePairs(likeness)
-        if (best.score > pairsScore(likeness, inOrder) + 1e-9) chosen = best.pairs
-      }
+      const chosen = inOrder(old.map(i => a[i].word), live.map(j => b[j].word), like)
       lines.push(...chosen.map(([x, y]): Pair<number> => [old[x], live[y]]))
       const paired = [new Set(chosen.map(p => p[0])), new Set(chosen.map(p => p[1]))]
       old = old.filter((_, k) => !paired[0].has(k))
=== src/engine/units.ts
@@ -87,7 +87,8 @@
 // its row is new or gone: a row that stays never stands in for a namesake that
 // left, and two namesakes that left are still two. A line naming none says nothing.
 function formationsNamed(wave: Wave, other: Wave, lines: string[]): (line: string) => string | null {
-  const callsign = (cs?: string) => (cs ?? '').trim().toLowerCase()
+  // read as the in-time reader reads it (parseReportingLines): a callsign that is no text, a number in hand-made data, is its figures
+  const callsign = (cs?: unknown) => String(cs ?? '').trim().toLowerCase()
   const there = new Set((other.formations || []).map(f => f.rid).filter(Boolean))
   const rows = (wave.formations || []).map(f => ({ cs: callsign(f.cs),
     name: f.rid && there.has(f.rid) ? 'row ' + f.rid : 'callsign ' + callsign(f.cs) }))
@@ -109,7 +110,13 @@
 // never a line that lost its time: nobody moved it.
 function waveLines(e: DeltaEntry, was: Wave, is: Wave, item: string, jump: string[], keys: string[]): Unit[] {
   const { addr } = e
-  const from: string[] = JSON.parse(e.from!), to: string[] = JSON.parse(e.to!)
+  // A line that is no text, or a list that is none (hand-made data), is read as the in-time reader reads it: by its
+  // figures, and as a blank line where there is nothing. Nothing below may throw on what the record can hold.
+  const texts = (json: string): string[] => {
+    const list: unknown = JSON.parse(json)
+    return (Array.isArray(list) ? list : [list]).map(x => String(x ?? ''))
+  }
+  const from = texts(e.from!), to = texts(e.to!)
   const list = (lines: string[]): Entry[] => lines.map((word, at) => ({ word, at }))
   const a = list(from), b = list(to)
   const worded = (line: string) => line.trim() ? clocklessWords(line) : null
@@ -356,8 +363,13 @@
       // The entry names the wave by its place on the later day. On the earlier it is the one with the same hidden id or,
       // as the stored comparison has it, the one in the same place where that day's rows have none.
       const wave = (d: Day, key: string) => d.waves[+key.split('.')[1]]
-      result.push(...waveLines(e, wave(base, posKey(id, before) ?? item), wave(now, item), id, jump, keys))
-      continue
+      const lines = waveLines(e, wave(base, posKey(id, before) ?? item), wave(now, item), id, jump, keys)
+      // Two lists that differ only in lines that are no text (nothing beside a blank line) read the same. The record
+      // still holds a change, and never nothing may stand beside one: it is said once, below, as the record has it.
+      if (lines.length) {
+        result.push(...lines)
+        continue
+      }
     }
     // An unrecognised field also reaches this path, as "what".
     const group = aspect + ':' + id
```

Notes for the builder:
- **I ran no type check and no build.** rolldown drops the types unchecked. Run the real build (`npm run build`, not `tsc --noEmit`) before believing the types; `once`'s and `callsign`'s signatures are the likeliest to want a word.
- The `(?!\d)` left in `LEVELS` could go too (seat 2's fix removes the whole look-ahead; it found no line that differs). I kept it because it states "at most three figures" in the pattern itself and all my runs are with it.
- The documents that still state the old order of the reader's questions (FL before the colon), the old decimal rule and "the most alike first" for a new order need the new wording in the same change: the third round's design page (rule R and step 5) and wherever the host recorded D4313's and D4314's readings.

---

## 4. The cases, the faults first

Every case run both ways on today's code and on the prototype (`D:/raptor-work/554/fable/cases.ts`, result in `out/cases.txt`). Backwards gives the same number in every row. "same" = the prototype says exactly what today says.

| | Earlier day → later day | Today | Proposed |
|---|---|---|---|
| **1a** the brief's | `TANKER 0600H, TANKER 0610H, ST` → `ST, TANKER 0710H, TANKER 0730H` | 3: 0610H→0710H, 0600H→0730H, new order | **3: 0600H→0710H, 0610H→0730H, new order** |
| 1b | `…0600H, …0610H, ST` → `ST, …0630H, …0700H` | 3: 0600H→0630H, 0610H→0700H, new order | same |
| 1c the brief's | `T 0900, T 1000, S` → `S, T 1010` | 3: T 1000→T 1010, T 0900 removed, new order | same |
| **1d** truly swapped and retimed, a line dragged above | `TANKER 0600H, TANKER 0900H, ST` → `ST, TANKER 0910H, TANKER 0610H` | 3: 0600H→0610H, 0900H→0910H, new order | **3: 0600H→0910H, 0900H→0610H, new order** |
| 1e the same two, nothing dragged | `TANKER 0600H, TANKER 0900H` → `TANKER 0910H, TANKER 0610H` | 2: 0600H→0910H, 0900H→0610H, no new order | same |
| 1f three against two | `T 0600, T 0610, T 0900, S` → `S, T 0710, T 0910` | 4: 0610→0710, 0900→0910, 0600 removed, new order | same |
| **1g** in-times | `VL 06:00, VL 07:00, RU 08:00` → `RU 08:00, VL 07:30, VL 06:10` | 3: 06:00→06:10, 07:00→07:30, new order | **3: 06:00→07:30, 07:00→06:10, new order** |
| 1h a twin that stood, two retimed | | 3 | same |
| 1i the lines left over | | 3 | same |
| 1j the slip case | `TANKER 0900, 1000, 1100` all an hour later | 2: TANKER 0900→TANKER 1200, new order | same (left as it is) |
| **2a** the brief's | `TANKER FL200-250: 0900, JET FL100-150: 1000, ST` → `ST, TANKER FL200-240: 0900, JET FL100-140: 1000` | 3 | **4: two removed, two added** |
| 2b the same block moved and retimed | `TANKER FL200-250: 0900, ST` → `ST, TANKER FL200-250: 0910` | 2: retimed, new order | same |
| 2c A and a long dash | `TANKER A200–250: 0900, ST` → `ST, TANKER A200–240: 0900` | 2: "changed", new order | **2: one removed, one added** |
| 2d colon tight against the time | `TANKER FL200-250:0900` likewise | 2: changed, new order | **2: one removed, one added** |
| 2e `;` `)` `.` `,` behind the block | four lines, each top changed | 8 | same |
| 2f a time typed as one behind a level | `JET FL240 - 13:00, ST` → `ST, JET FL240 - 13:10` | 2 | same |
| **3a** callsign is the number 101 | `VL 0600` → `VL 0610` | stops | **1** |
| **3b** a line that is nothing | `[null, VL 0600]` → `[VL 0610]` | stops | **2** (retimed; a blank line removed) |
| **3c** nothing beside a blank line | `[null, VL 0600]` → `['', VL 0600]` | stops | **1** (the record as it stands) |
| **4a** the brief's | formations FL, RU: `FL 06:00, FL 07:00, RU 08:00` → `RU 08:00, FL 06:10, FL 07:10` | 4 | **3: two retimed, new order** |
| 4b one FL line moved and retimed | | 2 | same |
| 4c a formation called FT | | 3 | same |
| **4d** traffic, a colon after FL | `HELO FL 13:00 0900, ST` → `ST, HELO FL 13:10 0900` | 2: removed, added | **2: changed, new order** |
| 4e `HELO FL 240 L TURN 0900`, level changed | | 2: removed, added | same |
| 4f `HELO FL 240 0900` moved and retimed | | 2 | same |
| **5a** the brief's | `1.0900 TANKER, 2.1000 HELO, ST` → `ST, 1.0910 TANKER, 2.1010 HELO` | 4 | **3: two retimed, new order** |
| 5b a frequency | `TOWER 123.450 0900, ST` → `ST, TOWER 123.475 0900` | 2: removed, added | same |
| **5c** three-figure time | `1.900 TANKER, ST` → `ST, 1.910 TANKER` | 2: removed, added | **2: retimed, new order** |
| **6a** the brief's | VIPER 101, 102: `VIPER 101 STEP 0500, X, VIPER 101 0600, VIPER 102 0700` → `Y, VIPER 101 BRIEF 0510` | 5 | **4** (the same lines as 6b says) |
| 6b with VIPER 1 and 2 | | 4 | same |
| 6c what stays short | `VIPER 101 0600, VIPER 102 0700` → `VIPER 102 STEP 0710, VIPER 101 BRIEF 0610` | 2 (the rule by lines says 3) | same: 2 |
| 6d the same with VIPER 1 and 2 | | 3 | same |
| g1 gone VL, new BM | `VL 0600, FERRY, RU 0800` → `RU 0800, BM 0610, CREW` | 6 | same |
| g2 `HOLD` / `LOW` behind a block | | 4 | same |
| g3 `JET 1000 -1500 FT` moved and retimed | | 2 | same |
| g4 `JET 1000- 1500 FT` moved and retimed | | 2 | same |
| g5 `HELO Fl 240 L TURN`, level changed | | 2: removed, added | same |

37 cases; 14 differ from today (bold): 7 in the number (2a, 3a, 3b, 3c, 4a, 5a, 6a) and 7 in the lines only.

---

## 5. What I ran, what I did not, what I leave out and what it costs

All of this was RUN, in plain Node, bundled with rolldown, each run about a minute, at most four side by side. "Different" means different within one run; runs of different seeds were not compared with each other.

**a. The count against a count written apart** (`apart.ts`: every choice of copies tried by brute force, its own reader of the words written from part 2 and not from the code; `run-random.ts`). Both ways. Days from a source that cannot fall into a cycle, lists of up to 7 lines.
- 199,100 different pairs of days, **0 faults**: plain days seeds 554, 2312, 4242, 99, 7001 (114,600); numbered lines without H, seed 77 (24,100); callsigns with clock-like numbers, seeds 9, 98, 7002 (60,400). The last two seeds (7001, 7002) ran after my last edit, a one-line simplification.
- Held on each pair: the number and the new order (N), the same number backwards (T), never nothing beside a stored change and the reverse (S), every line stood or named once and none named that reads the same (B), the words against the apart reader (R), only pairs the rule allows and as many as it counts (W), in a kept order the fewest left and the most alike (K), **in a new order the rule's own pairs, every choice of equal twins tried (O), and no two retimed lines of one wording crossing (X)**, the coloured traffic lines against the app's marks (M: the same SET of lines coloured as named, about 21,000 traffic lists a plain run; it does not compare which earlier line each came from), hidden ids changing nothing (I).
- What the days held, one plain run of 24,700 pairs: a new order in 7,818 lists; a new order with two or more of a wording to take in 1,085, likeness asked in 581, **248 where today's "most alike pair first" would cross them**; a sign behind a height 13,594, a colon behind a block 1,621; a formation called FL or FT in 15,708 waves; a numbered line with no H 7,712. In a clock-number run: a wording whose lines name different formations in 5,128 of 23,400.
- Counted, not held: the lines named are not the same lines turned round backwards in about 40 to 70 of 24,700 pairs (equal twins; the number is the same). The summary I kept of the earlier runs says this is as today; I did not re-measure that on today's code in the last run.

**b. Whole, against today's code** (`run-diff.ts`), with a copy of the prototype for each single change (`v-reader`, `v-order`, `v-link`, `v-cs`), so every differing day is put to its cause: 57,200 different pairs, 114,400 comparisons, **every difference one of the six, 0 unexplained**. Seeds 554, 31, 7003 plain, 12 numbered, 5 clock-numbers. One run (seed 7003, 23,200 comparisons): the same in every part 22,564; fault 1 (other lines paired, the number the same) 136; the reader, another number 166, the number the same and other lines 344; fault 6: 0 in plain days, 26 numbers and 54 names in the clock-number run. The new-order change alone never changes a number nor the set of lines named. The reader change alone differs only where a line holds a kind (2), (4) or (5). The fault-6 change alone differs only where such a wording exists. The callsign change alone is identical wherever today does not stop.

**c. The reader alone** (`run-reader.ts`): 1,226,317 different lines (seeds 554, 2026), built lines and random soup. The prototype equals the apart reader on all. It differs from today on about 102,500 lines a run, every one of kind (2) about 10,250, (4) about 680 or (5) about 94,000. The three properties hold throughout: P1 asked about 743,000 times a run, P2 754,000, P3 549,000. Asked of today's code they fail (48,647 faults in 61,762 lines).

**d. Hand-made data** (`run-junk.ts`): 70,000 different pairs (seeds 554, 7004) with callsigns, lines and lists that are numbers, null, true, objects, lists. The prototype: never stops, the same number both ways, never nothing beside a stored change (the record said as it stands on about 7,000 a run). Today stops on 1,653 of the callsign days of the last run (before the third round: 515), on 27,408 of the non-text-line days (before: 27,403) and on 3,747 non-list days (before: 3,747).

**e. The project's own four test files** through a stand-in for vitest (`shim.ts`, `tests.sh`): today 13 + 361 + 10 + 120 = 504 pass. The prototype: 501 pass and 3 fail, exactly the three expected values of part 6. With those three changed and the new tests added (`newtests.sh`): listmatch 16 of 16, units-match 416 of 416. Today's code fails 24 of them (3 and 21). **Not run under the real test runner.**

**f. The rule broken on purpose, eleven times, each caught.**
| Break | Random and reader checks | The test files with the new tests |
|---|---|---|
| 1 the most alike pair first again | 172 faults in 4,700 pairs (X, O) | 2 + 5 fail |
| 2 the colon look-ahead back | 476 in 4,700 (R); 3,489 reader faults (P1) | 6 fail |
| 3 FL asked before the colon | 3,712 (R); 31,029 (P3) | 4 fail |
| 4 the old "exactly one" | 258 in 4,800 clock-number pairs (N, W, K, T) | 1 + 1 fail |
| 5 any figure and a point a decimal | 4,608 (R); 76,971 (P2) | 4 fail |
| 6 callsign left out of a gone or new formation's name | not run | 1 fail |
| 7 formation asked before the wording in a new order | not run | 1 fail |
| 8, 9 a space looked for on one side of the dash only | not run | 1 fail each |
| 10 "straight after FL" in capitals only | not run | 3 fail |
| 11 more than three figures before a thousands comma | not run | 1 fail |
The project's tests as they stand today catch none of breaks 1, 2 and 4, and none of 6 to 11.

**g. Speed, 100 lines, middle of 5 or 7 runs** (`run-speed.ts`, `run-speed2.ts`): ordinary lists 2.8 to 4.2 ms (today 4.6 to 8.5); the worst I found, 100 against 50 unrelated, 20.4 ms (today 23.0). 99 of one wording retimed and shuffled with ST dragged: 2.7 ms and **no** likeness asked (today 15.5 ms, 9,802 asked). One fewer on one day: 13 ms, 9,702 asked (99 × 98, each pair once). Long lines: 45 letters, 2 ms as many each day and 80 ms one fewer (today 72 and 70); 125 letters, which nobody types, 4 ms and 570 ms (today 540 and 590). So nothing is slower than today beyond the noise of the runs, and the common case is much faster.

**h. The onlooker, counted and not held** (`run-onlooker.ts`, 85,498 different pairs of lists, mostly TANKERs so that it bites): put an unrelated line at the foot of the earlier list and the head of the later one, and see whether the look-alike lines named change. Of 60,935 lists that keep their order and have a line known again, today names other lines with the onlooker in 13,533 (22%), the prototype in 4,329 (7%).

**What I did not run:** the real test runner, the real build and type check, lint and React Doctor, the app, any browser test; lists longer than 7 lines against the apart count (100 lines for speed and the lines' count only); breaks 6 to 11 against the random checks.

**What I leave out on purpose, and what it costs. The number is right in all of them.**
1. **The 7% above.** In 3,970 of the 4,329 the two days hold different numbers of the wording. Where the list keeps its order the copy is chosen by the fewest lines left over and then likeness, over the whole list; in a new order it is chosen wording by wording. My reading of why, not proven. The other 359 have an equal twin that stood, which in a new order is taken first with first. Cost: with three or more look-alike lines, one of them deleted or added, and another line dragged, the line said to be removed may be a neighbour of the one a person would pick. Closing it means choosing copies over the whole list in a new order too, which is a second chooser as large as the first. Not worth it for a naming.
2. **Truly swapped and retimed look-alike lines read in place** (1d, 1g). The price of "in order". Part 7, A.
3. **6c**: two formations whose numbers read as clocks, one line each, both reworded and swapped: 2 where the rule by lines says 3. Same as today. It needs the reader to know a callsign's number from a clock, which is the In-time box's own old limit (it writes `VIPER 101 0600` as `VIPER 01:01 06:00`; run on today's code, known and stated in the earlier design).
4. **`FL 0600H` with no colon** straight after FL stays a level, so an in-time of a formation called FL typed that way, moved, is known only by its formation. The box writes the colon (D4317), so only hand-typed traffic meets it.
5. **`FL100-250 L TURN` loses "250 L" as a time**, while `FL 240 L TURN` keeps its 240. Unchanged, both readers of the last round noted it; no number may change outside the four, so I left it.
6. **The slip case**: unchanged, as the brief says.
7. In hand-made data only: an in-time list and a traffic list of one wave that both read the same but are stored differently are said as one line together; and the shape of that one line (its jump and keys) I did not look at beyond its being there.

**What I change because of the readers' reports** (read after my design was written):
- Nothing in the rule or the code. The rulings Opus's fix for (1) (pair each wording's left-over copies in order, the most alike) and for (4) (the colon first), seat 2's for (2) and (3), and seat 1's for (6) (let such a wording block every formation its lines name) are what I had arrived at; for (2) I keep `(?!\d)` where seat 2 removes all of it.
- Two tests added from the rulings Opus's list of breaks that every test passed: the formation asked before the wording in a new order, and `HELO 0900,500 FT` typed tight. Breaks 7 and 11 above show they bite.
- Not taken up, outside this round: its three naming-only breaks inside the kept-order chooser (first step for best, later line on a tie), `HELO 500FT-1000`, and seat 2's formation dragged from one wave to another.

---

## 6. The tests

### Expected values that change (D4303)
1. `units-match.test.ts`, the words table: `['1.0900 TANKER', '1.0900 TANKER']` becomes `['1.0900 TANKER', '1. TANKER']`. **It used to expect** that a numbered line with no H keeps its number as a decimal, so its time stays in its words. **It now expects** the 0900 to be a time. **No decision of his allows it**; it is the brief's fault (5). D4303: ask him before it goes live (part 7, C).
2. Same table: `['HELO FL 13:00 0900', 'HELO FL 13:00']` becomes `['HELO FL 13:00 0900', 'HELO FL']`. **It used to expect** a number with a colon straight after FL to be kept as a level. **It now expects** a time. Allowed by D4317 (a formation may be called FL, and the box writes the colon); that it also holds in a traffic line is my reading (part 7, B). The brief says this one may change.
3. Same file, `D3283 D4313 100 lines a list: no pair of lines has its likeness worked out twice, nor any where there is no choice`, its first block: **it used to expect** more than 99 × 99 − 1 and at most 100 × 100 likenesses asked for 99 lines of one wording shuffled under a dragged line. **It now expects** none: `for (const both of [asked(one, other), asked(other, one)]) expect(both).toEqual({ said: 100, asked: 0 })`. As many of the wording on each day are taken in order and there is no choice, which is what the test's own title says. Allowed by D3283 ("in order"). It is a measure of work, nothing a person sees. The case where likeness is still asked (one fewer on one day) is the last new test below.
No other expected value, name or test changes; none is removed or loosened.

### New tests, to add at the foot of `listmatch.test.ts`
```ts
it('D3283 D4313 in a new order the lines of one wording are taken one for one in their own order', () => {
  const like = (a: string[], b: string[]) => sameLines(a, b, [letter, letter], undefined, lineup.alike)
  // The most alike pair first (T 0610 with T 0710) would cross them: nobody swapped two TANKERs.
  expect(like(['T 0600', 'T 0610', 'S'], ['S', 'T 0710', 'T 0730'])).toEqual([[2, 0], [0, 1], [1, 2]])
  expect(like(['T 0600', 'T 0900', 'S'], ['S', 'T 0910', 'T 0610'])).toEqual([[2, 0], [0, 1], [1, 2]])
  // One day has more: likeness says which goes without, and the rest still keep their order.
  expect(like(['T 0600', 'T 0610', 'T 0900', 'S'], ['S', 'T 0710', 'T 0910'])).toEqual([[3, 0], [1, 1], [2, 2]])
  expect(like(['S', 'T 0710', 'T 0910'], ['T 0600', 'T 0610', 'T 0900', 'S'])).toEqual([[0, 3], [1, 1], [2, 2]])
  // Two wordings, each in its own order, whatever the other does.
  expect(like(['T 1', 'U 1', 'T 2', 'U 2', 'S'], ['S', 'U 3', 'T 3', 'T 4', 'U 4'])).toEqual([[4, 0], [0, 2], [1, 1], [2, 3], [3, 4]])
  // As many on each day: nothing is asked.
  let times = 0
  sameLines(['T 0600', 'T 0610', 'S'], ['S', 'T 0710', 'T 0730'], [letter, letter], undefined, () => { times++; return 0 })
  expect(times).toBe(0)
})

it('D3283 D4313 two retimed lines of one wording never cross, whatever else moved', () => {
  // a source that cannot fall into a short cycle
  let state = 554
  const rnd = (n: number) => {
    state = (state + 0x6D2B79F5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) % n
  }
  const line = () => 'TSU'[rnd(3)] + ' 0' + (6 + rnd(4)) + rnd(6) + '0'
  let newOrder = 0
  for (let k = 0; k < 4000; k++) {
    const a = Array.from({ length: 2 + rnd(5) }, line), b = Array.from({ length: 2 + rnd(5) }, line)
    const places = sameLines(a, b, [letter, letter], undefined, lineup.alike)
    if (places.some(([i, j]) => places.some(([p, q]) => i < p && j > q))) newOrder++
    const again = places.filter(([i, j]) => a[i] !== b[j])
    for (const [i, j] of again) for (const [p, q] of again) if (a[i][0] === a[p][0] && i < p) expect(j < q, JSON.stringify([a, b])).toBe(true)
  }
  expect(newOrder).toBeGreaterThan(1000)
})

it('D4313 a wording whose lines name different formations counts against "exactly one" for each of them', () => {
  // a1 and a2 are one wording and both are left over; b1 names formation 1 as well: two lines are left for it.
  expect(formed(['a1', 'a2', 'b1'], ['c1'])).toEqual([])
  expect(formed(['c1'], ['a1', 'a2', 'b1'])).toEqual([])
  // With a2 gone it is the only line left for formation 1, as before.
  expect(formed(['a2', 'b1'], ['c1'])).toEqual([[1, 0]])
})
```

### New tests, to add at the foot of `units-match.test.ts`
They use the file's own `known`, `lines`, `crewed`, `waveText`, `turned`, `row`, `Changed`, `day`, `trCounts`. The four "held today" gaps of the brief are among them: VL and RU to RU and a new BM, a word in H or L after a block, a space on one side of the dash, `Fl 240 L TURN`.
```ts
/* FAULT 1. In a new order the lines of one wording keep their own order (D3283: "the most alike old line, in order"). The
   third round took the most alike pair first there and crossed two lines nobody had swapped. Likeness still says which
   line goes without where one day has more of them. Each holds the LINES, not the number: the number was always right. */
const inNewOrder: typeof known = [
  ['look-alike lines under a line dragged above them are still the first and the second: 3', 'traffic',
    ['TANKER 0600H', 'TANKER 0610H', 'ST'], ['ST', 'TANKER 0710H', 'TANKER 0730H'], true,
    [['TANKER 0600H', 'TANKER 0710H'], ['TANKER 0610H', 'TANKER 0730H']]],
  ['two look-alike lines swapped and retimed read as each retimed in its place, with a line dragged above them: 3', 'traffic',
    ['TANKER 0600H', 'TANKER 0900H', 'ST'], ['ST', 'TANKER 0910H', 'TANKER 0610H'], true,
    [['TANKER 0600H', 'TANKER 0910H'], ['TANKER 0900H', 'TANKER 0610H']]],
  ['and the same two lines with nothing dragged, as they always did: 2', 'traffic',
    ['TANKER 0600H', 'TANKER 0900H'], ['TANKER 0910H', 'TANKER 0610H'], false,
    [['TANKER 0600H', 'TANKER 0910H'], ['TANKER 0900H', 'TANKER 0610H']]],
  ['the same for in-times: 3', 'intimes',
    ['VL 06:00', 'VL 07:00', 'RU 08:00'], ['RU 08:00', 'VL 07:30', 'VL 06:10'], true,
    [['VL 06:00', 'VL 07:30'], ['VL 07:00', 'VL 06:10']]],
  ['three of a wording to two in a new order: the most alike, in order: 4', 'traffic',
    ['T 0600', 'T 0610', 'T 0900', 'S'], ['S', 'T 0710', 'T 0910'], true,
    [['T 0610', 'T 0710'], ['T 0900', 'T 0910'], ['T 0600', null]]],
  // Held today, with no test: the wording is asked before the formation, so the line the wording leaves is the one its
  // formation knows. Asked the other way round, VL 09:00 WX would be said to have become VL 06:30 STEP.
  ['in a new order the line its wording leaves over is the one known by its formation: 3', 'intimes',
    ['VL 09:00 WX', 'VL 06:00 WX', 'RU 08:00'], ['RU 08:00', 'VL 09:10 WX', 'VL 06:30 STEP'], true,
    [['VL 09:00 WX', 'VL 09:10 WX'], ['VL 06:00 WX', 'VL 06:30 STEP']]],
  /* FAULT 2. A sign behind a height changes nothing but itself. */
  ['D4314 a colon behind a block of levels, another top on a line that moved: 4', 'traffic',
    ['TANKER FL200-250: 0900', 'JET FL100-150: 1000', 'ST'], ['ST', 'TANKER FL200-240: 0900', 'JET FL100-140: 1000'], false,
    [['TANKER FL200-250: 0900', null], ['JET FL100-150: 1000', null], [null, 'TANKER FL200-240: 0900'], [null, 'JET FL100-140: 1000']]],
  ['D4314 the same block, moved and retimed: 2', 'traffic',
    ['TANKER FL200-250: 0900', 'ST'], ['ST', 'TANKER FL200-250: 0910'], true, [['TANKER FL200-250: 0900', 'TANKER FL200-250: 0910']]],
  /* FAULT 5. A numbered line with no H. */
  ['two numbered lines with no H, moved and retimed: 3', 'traffic',
    ['1.0900 TANKER', '2.1000 HELO', 'ST'], ['ST', '1.0910 TANKER', '2.1010 HELO'], true,
    [['1.0900 TANKER', '1.0910 TANKER'], ['2.1000 HELO', '2.1010 HELO']]],
  ['a frequency is still part of the words: 2', 'traffic',
    ['TOWER 123.450 0900', 'ST'], ['ST', 'TOWER 123.475 0900'], false, [['TOWER 123.450 0900', null], [null, 'TOWER 123.475 0900']]],
  /* Held today, with no test until now. */
  ['a word starting with H or L behind a block is no H or L of a time: 4', 'traffic',
    ['HELO FL100-250 HOLD', 'JET FL150-240 LOW', 'ST'], ['ST', 'HELO FL100-230 HOLD', 'JET FL150-210 LOW'], false,
    [['HELO FL100-250 HOLD', null], ['JET FL150-240 LOW', null], [null, 'HELO FL100-230 HOLD'], [null, 'JET FL150-210 LOW']]],
  ['D4314 a space before the dash only: a time, then a height: 2', 'traffic',
    ['JET 1000 -1500 FT', 'ST'], ['ST', 'JET 1010 -1500 FT'], true, [['JET 1000 -1500 FT', 'JET 1010 -1500 FT']]],
  ['D4314 a space behind the dash only: a time, then a height: 2', 'traffic',
    ['JET 1000- 1500 FT', 'ST'], ['ST', 'JET 1010- 1500 FT'], true, [['JET 1000- 1500 FT', 'JET 1010- 1500 FT']]],
  ['D4314 Fl 240 L TURN in small letters is a level and a word: 2', 'traffic',
    ['HELO Fl 240 L TURN', 'ST'], ['ST', 'HELO Fl 250 L TURN'], false, [['HELO Fl 240 L TURN', null], [null, 'HELO Fl 250 L TURN']]],
]
it.each(inNewOrder)('D4313 %s', (_name, field, a, b, order, changed) => {
  const key = field === 'intimes' ? 'it' : 'tr'
  expect(lines(crewed(field, a), crewed(field, b))).toEqual(waveText(key, a, b, order, changed))
  expect(lines(crewed(field, b), crewed(field, a)), 'backwards').toEqual(waveText(key, b, a, order, turned(changed)))
})

/* FAULTS 2, 4, 5: the reader. A sign behind a height; a time with its colon straight after FL; a numbered line. */
it.each([
  ['TANKER FL200-250: 0900', 'TANKER FL200-250:'],
  ['TANKER FL200-250: ORBIT 0900', 'TANKER FL200-250: ORBIT'],
  ['TANKER FL200-250:0900', 'TANKER FL200-250:'],
  ['TANKER A200\u2013250: 0900', 'TANKER A200\u2013250:'],
  ['HELO FL100 TO 250: 0900H', 'HELO FL100 TO 250:'],
  ...[';', ')', '.', ',', '!', '?', ']', '"', "'"].map((sign): [string, string] => [`HELO FL100-250${sign} 0900`, `HELO FL100-250${sign}`]),
  ...[':', ';', ')', '.', ','].map((sign): [string, string] => [`HELO 500-1000 FT${sign} 0900`, `HELO 500-1000 FT${sign}`]),
  ['HELO FL240: 0900', 'HELO FL240:'],
  ['HELO A200: 0900', 'HELO A200:'],
  // A time typed as one behind a block is still a time: the clock reader says so, not the sign behind the number.
  ['HELO FL100-12:30', 'HELO FL100-'],
  ['HELO FL100-930H', 'HELO FL100-'],
  ['HELO FL100-250 L', 'HELO FL100-'],
  ['HELO FL100-250 LOW', 'HELO FL100-250 LOW'],
  // Held today, with no test: four figures before a comma are no thousands, so a time typed tight before a height is a time.
  ['HELO 0900,500 FT', 'HELO ,500 FT'],
  // A formation may be called FL (D4317), and no level is typed with a colon.
  ['FL 06:00', 'FL'],
  ['FL 06:10H WX', 'FL WX'],
  ['06:00 FL IN TIME', 'FL IN TIME'],
  ['Fl 240 L TURN', 'Fl 240 L TURN'],
  ['fl 0600h', 'fl 0600h'],
  // One or two figures and a point number the line; three or more before the point are a frequency.
  ['12.0900 TANKER', '12. TANKER'],
  ['1.900 TANKER', '1. TANKER'],
  ['TOWER 123.0900', 'TOWER 123.0900'],
  ['GND 0900.5', 'GND 0900.5'],
  ['1.0900 FT', '1.0900 FT'],
])('D4313 D4314 D4317 the words of a line without its clock times, fourth round: %s', (line, words) => expect(clocklessWords(line)).toBe(words))

it('D4317 two in-times of a formation called FL, both moved and retimed, are the same two lines: 3', () => {
  const a = ['FL 06:00', 'FL 07:00', 'RU 08:00'], b = ['RU 08:00', 'FL 06:10', 'FL 07:10']
  const rows = [row('f', 'FL'), row('r', 'RU')], changed: Changed[] = [['FL 06:00', 'FL 06:10'], ['FL 07:00', 'FL 07:10']]
  expect(lines(crewed('intimes', a, rows), crewed('intimes', b, rows))).toEqual(waveText('it', a, b, true, changed))
  expect(lines(crewed('intimes', b, rows), crewed('intimes', a, rows))).toEqual(waveText('it', b, a, true, turned(changed)))
})

/* FAULT 6. "Exactly one line left for it" is asked of the lines. VIPER 101 0600 and VIPER 102 0700 are one wording, as
   the reader takes both numbers for times, so that wording stands for both formations and VIPER 101 has two lines left. */
it('D4313 a wording whose lines name different formations counts against "exactly one" for each of them: 4', () => {
  const viper = (n: string) => [row('a', `VIPER ${n}1`), row('b', `VIPER ${n}2`)]
  for (const n of ['10', '']) {
    const a = [`VIPER ${n}1 STEP 0500`, 'X', `VIPER ${n}1 0600`, `VIPER ${n}2 0700`], b = ['Y', `VIPER ${n}1 BRIEF 0510`]
    const changed: Changed[] = [[a[0], 'Y'], [a[2], b[1]], ['X', null], [a[3], null]]
    expect(lines(crewed('intimes', a, viper(n)), crewed('intimes', b, viper(n))), 'VIPER ' + n + '1').toEqual(waveText('it', a, b, false, changed))
    expect(lines(crewed('intimes', b, viper(n)), crewed('intimes', a, viper(n))), 'backwards').toEqual(waveText('it', b, a, false, turned(changed)))
  }
})

/* Held today, with no test until now: a formation that is gone or new goes by its CALLSIGN, so VL (gone) and BM (new)
   are never the same formation. With the callsign left out of that name both would be "a formation with no row", and
   VL 0600 would be known again as BM 0610: 5. */
it('D4313 a gone formation and a new one are not the same formation: 6', () => {
  const a = ['VL 0600', 'FERRY', 'RU 0800'], b = ['RU 0800', 'BM 0610', 'CREW']
  const was = crewed('intimes', a, [row('v', 'VL'), row('r', 'RU')]), is = crewed('intimes', b, [row('r', 'RU'), row('b', 'BM')])
  const only = (x: Day, y: Day) => lines(x, y).filter(t => / it:2/.test(t))
  expect(only(was, is)).toEqual(waveText('it', a, b, false, [['VL 0600', null], ['FERRY', null], [null, 'BM 0610'], [null, 'CREW']]))
  expect(lines(was, is)).toHaveLength(6)
  expect(lines(is, was)).toHaveLength(6)
})

/* FAULT 3. Hand-made data: a callsign, a line or a list that is no text. The count never throws, says the same number
   both ways, and never nothing beside a stored change. */
it('D4313 a callsign, a line or a list that is no text never stops the count', () => {
  const odd = (formations: any[], intimes: any, traffic: any = []): any =>
    day({ waves: [{ rid: 'w', label: 'AM', night: false, intimes, traffic, formations }] })
  const number = (rid: string, cs: any) => ({ ...row(rid, 'X'), cs })
  const pairs: [any, any, number][] = [
    [odd([number('v', 101)], ['VL 0600']), odd([number('v', 101)], ['VL 0610']), 1],
    [odd([number('v', null), number('r', { a: 1 })], ['VL 0600']), odd([number('v', true), number('r', 6.5)], ['VL 0610']), 3],
    [odd([row('v', 'VL')], [null, 'VL 0600', 900]), odd([row('v', 'VL')], ['VL 0610', 900]), 2],
    [odd([row('v', 'VL')], [null, 'VL 0600']), odd([row('v', 'VL')], ['', 'VL 0600']), 1],
    [odd([row('v', 'VL')], 'VL 0600'), odd([row('v', 'VL')], ['VL 0610']), 1],
    [odd([row('v', 'VL')], [], [{ t: 1 }, 'TANKER 0900']), odd([row('v', 'VL')], [], ['TANKER 0910', ['HELO']]), 3],
  ]
  for (const [a, b, n] of pairs) {
    expect(lines(a, b), JSON.stringify([a.waves[0], b.waves[0]])).toHaveLength(n)
    expect(lines(b, a), 'backwards').toHaveLength(n)
  }
})

/* 100 lines a list, in a new order. As many of the wording on each day: they are taken in order and no likeness is asked
   at all. One fewer on one day: likeness says which line goes without, and each pair is asked once. */
it('D3283 D4313 100 lines of one wording in a new order: no likeness where the days have as many, each pair once where not', () => {
  const asked = (a: string[], b: string[]) => {
    const before = trCounts.alike, units = unitsOf(crewed('traffic', a), crewed('traffic', b), 2)
    return { said: units.length, asked: trCounts.alike - before }
  }
  const hhmm = (k: number) => String(Math.floor(k / 60)).padStart(2, '0') + String(k % 60).padStart(2, '0')
  const all = Array.from({ length: 99 }, (_, i) => i)
  const one = [...all.map(i => 'TANKER ' + hhmm(i * 10)), 'ST'], other = ['ST', ...all.map(i => 'TANKER ' + hhmm((i * 37 % 99) * 10 + 5))]
  expect(asked(one, other)).toEqual({ said: 100, asked: 0 })
  expect(asked(other, one)).toEqual({ said: 100, asked: 0 })
  const fewer = other.filter((_, i) => i !== 50)
  for (const both of [asked(one, fewer), asked(fewer, one)]) {
    expect(both.said).toBe(100)
    expect(both.asked).toBeGreaterThan(99 * 98 - 1)
    expect(both.asked).toBeLessThanOrEqual(99 * 99)
  }
})
```
Notes: the row counts in the "no text" test (1, 3, 2, 1, 1, 3) are what the prototype gives; the second and the last I did not count by hand first, I took them from the run (the second holds two renamed formations beside the retimed line, the last a retimed line and an odd line on each day). `expect(x, 'message')` and `toHaveLength` ran through my stand-in, not the real runner.

### For the project's own random test (`units-count.test.ts`)
I did not write its changes. It should gain what its days lacked, or the next round meets the same blind spot: a sign behind a height, a formation called FL or FT, numbered lines without their H, callsigns with clock-like numbers, a new row called something other than VL (the rulings Opus's point), and in a new order the two properties X and O instead of leaving the names out. My generator with all of these is `D:/raptor-work/554/fable/gen.ts`; the properties are in `run-random.ts`.

---

## 7. What is his to decide or to be told

**A. Two look-alike lines truly swapped and retimed, with another line dragged: which line became which?** (my reading of D3283 beside D4313's reading; the number is 3 either way)
- When it happens: a scheduler has two in-times for one formation, `VL 06:00` and `VL 07:00`, under `RU 08:00`. They drag RU to the top, and type the VL lines again as `VL 07:30` and `VL 06:10`. Rare.
- Proposed: the list says "VL 06:00 became 07:30, VL 07:00 became 06:10, and a new order". Each line is read as retimed where it stands, which is what the app already says for the same two lines when RU is not dragged.
- The other reading (today's): "VL 06:00 became 06:10, VL 07:00 became 07:30, and a new order". It reads this case as a person might, but it is the reading that names the brief's own case crosswise (`TANKER 0600H, 0610H` to `0710H, 0730H`), because a likeness of letters cannot tell the two apart.
- A third way exists: compare the clock times themselves, by how far each moved. It would get both cases as a person would. It is a new rule in two places and nobody asked for it. My recommendation: take "in order" now, and file the third way only if he wants a swap noticed.

**B. A number typed with a colon is always a time, also straight after FL** (my reading of D4317). `FL 06:10` as an in-time is his own case. The same now holds in a traffic line: `HELO FL 13:00 0900` reads 13:00 as a time. Nobody types a level with a colon, so I expect no objection; it changes one expected value.

**C. A line's number before its time: `1.0900 TANKER`** (no ruling; D4303 says ask before it goes live). Proposed: one or two figures and a point before a time number the line, so the 0900 is a time; three figures or more before the point are a frequency (`123.450`). Worked case: traffic `1.0900 TANKER, 2.1000 HELO, ST`; the scheduler drags ST to the top and retimes both by ten minutes. Today: 4 (two removed, two added). Proposed: 3 (two retimed, a new order). With the H typed (`1.0900H`) it is already 3 today.

**D. To be told, no decision needed.**
- Fault 6 is closed for the brief's case, and one rare shape stays short by one (6c above: two formations whose callsign numbers read as clock times, one line each, both reworded and swapped). It is the same today.
- The count no longer stops on hand-made data, in three places and not one: a callsign, a line, or a whole list that is no text. The second and third were there before the third round. The boxes always save text, so nobody meets it in the app.
- In a new order the changed lines of one list now come out in the earlier day's order, not ranked by likeness. Nothing shows the count yet, so nothing on screen moves.
- The In-time box writes `VIPER 101 0600` as `VIPER 01:01 06:00` and reads 01:01 as its time (run on today's code). Known and stated in the earlier design; outside this job; it is what makes fault 6 possible at all.

**Is any of the six not worth its rule?** No. (1) removes code and makes the common case faster. (2) removes a look-ahead. (3) is one word and a small door. (4) is two lines put in the other order. (5) is three characters. (6) is four lines that can only take a link away, and leaving it would cost one too many on a day with two clock-numbered formations and three or more lines for one of them, which is rare; it is the one I weighed, and it stays because it fails safe where the old text failed open.

---

## Files (all in `D:/raptor-work/554/fable/`)
- The proposed files whole: `proto/reporting.ts`, `proto/listmatch.ts`, `proto/units.ts`; the difference: `out/proto-final.diff`.
- The tests as text: `add-units-match.txt`, `add-listmatch.txt`; the three changed values as a script: `newtests-edit.mjs`; run by `newtests.sh`.
- The count written apart: `apart.ts`; the days: `gen.ts`, `source.ts`.
- The runs: `run-random.ts`, `run-diff.ts`, `run-reader.ts`, `run-junk.ts`, `run-speed.ts`, `run-speed2.ts`, `run-onlooker.ts`, `cases.ts`, `fold.ts`; the single-change copies `v-reader`, `v-order`, `v-link`, `v-cs` (`mkvariants.mjs`); the breaks `protoB1` to `protoB11` (`mkbreaks.mjs`, `mkbreaks2.mjs`, `break.sh`); results in `out/` (`final-random-plain-7001.txt`, `final-random-viper-7002.txt`, `final-diff-plain-7003.txt`, `final-junk-7004.txt`, `reader-554.txt`, `cases.txt`, `speed.txt`, `speed2.txt`, `onlooker-554.txt`, `break1.txt` to `break5.txt`).
- My design as it stood before I read the reports: `design-before-reads.md`.

Skill notes: none written. The log is in the project, which is read only to me. One thing worth the host's noting: a count written apart from the same rule sentence shares the rule's mistakes, so each round's proof needs at least one property that does not come from the rule page (here P1 to P3 and X).

---

## The host's check (chat 554, 23 Dec 26)

Everything here was written before the design was opened, but for the last run, which was written from part 2's words and not from its code. In `D:/raptor-work/554/host/`.

- **The older count** (chats 519 and 544) beside the prototype, four kinds of days (`four.mjs`): 126,390 different pairs of waves, both ways, every number right. Three pairs name a less alike line; today's code names the same three (`alike3.ts`), each beside a line that reads the same on both days.
- **Who is paired with whom** (`names.ts`), which nothing asked before: 168,532 different pairs of lists, 15,927 of them in a new order with two retimed look-alikes. None named crosswise; the number the same as today's on every one. Today's code names about 1 in 4 of such days crosswise. 144 pairs of odd callsigns: never stops; today stops on 108.
- **A sign straight behind a height** (`PUNCT`): 27,038 different pairs, no fault; today's code fails.
- **Formations called FL, FT, VIPER 101, VIPER 102; numbered lines with no H; times with their colon after FL** (`clock.mjs`): 93,611 different pairs, no fault; today's code gives 124 wrong numbers. The reader on a grid of 621,600 lines: none read otherwise; today 31,616.
- **"In order" (part 2) is taken.** D3283's own words are "the most alike old line, in order", and the app already reads the two lines so when nothing is dragged. The number does not depend on it. Part 7's A goes to him with the slip case, as one question on names.
- **Part 7's C is owed to him before it goes live** (D4303): `1.0900 TANKER` changes an expected value and no ruling of his allows it. It holds up nothing until then.
- **Not checked by the host:** types, the real test runner, the app, lists longer than 7 lines.
