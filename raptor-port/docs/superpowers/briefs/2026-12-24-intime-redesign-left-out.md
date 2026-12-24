# Who a list leaves out: the redesign of 24 Dec 26 ([INTIME-ONE-RULE], chat 577)

The report of a fresh Opus on extra-high thinking, in a Fable's place on his word, after the first mend fell short; whole. Built by the host as it stands, with one word added to its list (SOF, a duty). Its working files are on his PC, `D:/raptor-work/577/opus4/`.

**Redesign: who a list leaves out ([INTIME-ONE-RULE]), against f1288b414c. Extra-high thinking, as ordered.**

**The reader's one line is not enough.** On 10,368 made-up lists it leaves 1,860 silent of today's 3,069. The design below leaves 50. No in-time moves.

## The cause
The mend knew a slip only as one unknown word standing alone beside the name. Anything more beside it (a mission, a verb, a figure, a second slip) stopped it looking, so every shape nobody had listed fell on the silent side.

Two smaller holes sat beside it:
- It asked only where the time stands straight with the name, so `VL 1 & UR 1` was missed.
- It never asked for a formation with no callsign yet.

## The rule
Where a time goes to formations by name, any other part of that list (parted by `/`, `&`, AND, `+` or a comma) that opens with a word the app does not know may be a formation mistyped or renamed, so whoever is left with no in-time is told.

Three things stay quiet, and everything unforeseen is told:
1. A word that is no name's: WX, a mission, a job, a day, a wave, the crew.
2. Words that run on from the name's own (`VL FCP/RCP`).
3. A remark past a comma or `+` (`0900 VL, SNACKS PROVIDED`).

## What each sign buys and costs
Signs are added in turn. "Silent" is out of 10,368 lists. "New needless" is out of my 300 everyday lines.

| Sign | Silent | New needless |
|---|---|---|
| Today | 3,069 | – |
| The joint alone | 12 | 64 |
| + words the app knows | 12 | 38 |
| + words that run on from the name's own | 12 | 16 |
| **+ remarks (the design)** | **50** | **6** |
| Design without the known words | 305 | 19 |
| Design without place (a word straight before IN TIME counts as a name) | 302 | 5 |
| Design + length (no word 3 or more letters longer than the name) | 50 | 1 |
| Letters shared with the missing callsign | 1,429 | 0 |

- **Letters:** they find UR for RU but never a changed name. Not used.
- **Length:** it would halve today's needless notes (32 to 16 in 300). But `VL/VIPER`, with VIPER since renamed RU, would go silent, which is the very fault. Not used; it is one clause if he ever wants fewer notes.

## The patch
It is also at `D:/raptor-work/577/opus4/design.patch`. It goes on a clean copy and gives the same file.

```diff
diff --git a/raptor-port/src/engine/intimeread.ts b/raptor-port/src/engine/intimeread.ts
index ef438c6..6d8ff3b 100644
--- a/raptor-port/src/engine/intimeread.ts
+++ b/raptor-port/src/engine/intimeread.ts
@@ -3,4 +3,5 @@
    report, the sort, the notes — are engine/reporting.ts, which hands this file's doors on. Pure: reading writes nothing. */
 import { hm24 } from './time'
+import { MTYPE } from './waves'
 
 /* WHAT MAY STAND AGAINST A CLOCK: the line's start or end, a space or a mark — or the whole words IN TIME themselves, before
@@ -1209,9 +1210,41 @@ function wavesOf(s:string,css:readonly string[],row:readonly Tok[]):Record<strin
 const lentOf=(css:readonly string[],row:readonly Tok[],rs:readonly Reading[]):[string,number][]=>rs.flatMap(r=>r.clock==null||!r.firm||r.named||!r.targets.length?[]:css.filter(c=>!r.targets.includes(c)&&row.some(x=>isOwn(x)&&x.cs===c.toUpperCase())
   &&rs.every(x=>x.clock==null||!x.targets.includes(c)||(x.spoke.includes(c)&&later(x.clock,r.clock)))).map((c):[string,number]=>[c,r.clock!]));
-/* a word joined by a slash, a comma, an &, a + or AND to the name a time goes to, that is no formation of the wave: a slip for one, or a name changed since the line was typed
-   ("VL/UR IN TIME 0900", or "VL/RU IN TIME 0900" once VL is TG). The time stays the named one's; whoever has none is told of it (`doubtsOf`) */
-const joinedUnknown=(s:string,row:readonly Tok[],r:Reading)=>row.some((n,i)=>isOwn(n)&&r.targets.some(t=>t.toUpperCase()===n.cs)&&[-1,1].some(d=>{
-  const step=(k:number)=>{let j=k+d;while(/^(?:small|plus)$/.test(row[j]?.k??'')||row[j]?.half||(row[j]?.k==='stop'&&s[row[j]!.at]===','))j+=d;return j;}, j=step(i), w=row[j]; if(w?.k!=='word'||row[step(j)]?.k==='word')return false;
-  const x=s.slice(w.at,w.end); return !USUAL.test(x)&&!EVENTFUL.test(x)&&[PAIRED,PLUS,/^\s*,\s*$/].some(x=>x.test(between(s,n,w)));}));
+/* WHO A LIST LEAVES OUT (D4474). The names a time goes to stand in a list: the words round them, out to the next time, IN TIME, brief or full stop, parted by a slash, an &, AND, a + or
+   a comma. A part of it with no formation's name that opens with a word the app does not know stands where a name would: a slip for one, or a name changed since the line was typed
+   ("VL/UR BFM IN TIME 0900", "VL BFM/UR ACM IN TIME 0900", or "VL/RU IN TIME 0900" once VL is TG). So a shape nobody thought of is told, and only these are quiet:
+     1. a word that is no name's (`noName`);
+     2. words that run on from a name's own. After them a part needs a word more than they are, his mission not counted: "VL AD/UR SEAD", not "VL FCP/RCP" or "0900 VL TO DO WX, SLIDES";
+     3. a remark: past a comma or a +, words the app does not know after the first, but not straight before IN TIME or the time: "0900 VL, SNACKS PROVIDED", "MAIN HALL, VL IN TIME 0900",
+        not "0900 VL, UR BFM" or "VL, UR WILL BE IN BY 0900".
+   The time stays the named one's; whoever has none is told of it (`doubtsOf`) */
+const LIST=/^(?:[,/+]|AND|N|PLUS)$/i, LOOSE=/^(?:[,+]|PLUS)$/i, isMission=(w:string)=>!!MTYPE[w.toUpperCase()];
+/* the men who come with a formation, and words said of them; a count of jets; a day, whole (not THUNDER, as `HEADING` would); a wave */
+const MATES=/^(?:(?:AIR)?CREWS?|PILOTS?|WSOS?|LEAD|SPARES?|PAX|SUPERVISORS?|SDO|SXO|OPS|MAINT|GROUND|DUTY|STANDBY|ITS|THEIR|X\d+|(?:MON|TUES?|WED(?:NES)?|THU(?:RS?)?|FRI|SAT(?:UR)?|SUN)(?:DAY)?|[A-Z]+\s+WAVE)(?![A-Za-z0-9])/i;
+const noName=(s:string,x:Tok)=>{const w=s.slice(x.at,x.end), on=s.slice(x.at);return USUAL.test(w)||isMission(w)||EVENTFUL.test(w)||JOB.test(on)||MATES.test(on);};
+function joinedUnknown(s:string,row:readonly Tok[],r:Reading):boolean{
+  const t=r.time!, text=(x:Tok)=>s.slice(x.at,x.end), other=(x:Tok)=>x.k==='event'||(x.k==='time'&&x.end-x.at>2);   // a figure or two is a count: "VL 1 & UR 1"
+  const ends=(x:Tok)=>other(x)||x.k==='in'||x.k==='report'||(x.k==='stop'&&!/^[,/()[\]\u2013\u2014-]$/.test(text(x)));
+  /* the list beside his time, not a brief's further on: "VL IN TIME 0900, BRIEF 1020 VL/SUPERVISOR" */
+  const his=row.filter(n=>isOwn(n)&&r.targets.some(c=>c.toUpperCase()===n.cs)), near=his.filter(n=>!row.some(x=>other(x)&&x.at>=Math.min(n.end,t.end)&&x.end<=Math.max(n.at,t.at))), names=new Set(near.length?near:his);
+  for(let i=0;i<row.length;i++){
+    const from=i; while(row[i]&&!ends(row[i]!))i++;
+    const list=row.slice(from,i), nx=row[i], leads=!!nx&&(nx.k==='in'||nx.k==='report'||(nx.at<=t.at&&nx.end>=t.end)); if(!list.some(x=>names.has(x)))continue;
+    const parts:{by:string,xs:Tok[]}[]=[{by:'',xs:[]}];
+    list.forEach((x,k)=>{
+      const p=list[k-1]; if(LIST.test(text(x))){parts.push({by:text(x),xs:[]});return;}
+      if(p&&x.end-p.at>3&&/[/&]/.test(s.slice(p.end,x.at)))parts.push({by:'/',xs:[]});   // not "A/C"
+      parts.at(-1)!.xs.push(x);
+    });
+    let own=-1;   // the words since the last name; -1 before the first
+    for(const [k,{by,xs}] of parts.entries()){
+      const name=xs.map(x=>x.k).lastIndexOf('name'), ws=xs.slice(name+1).filter(x=>x.k==='word'), w=xs.find(x=>x.k==='word'||/^CREWS?$/i.test(text(x))), more=ws.filter(x=>!isMission(text(x))).length;
+      if(name<0&&w&&!noName(s,w)&&!NUMBERED.test(text(w))&&ws.length>own){
+        const joint=own<0?parts[k+1]?.by??'':by; if(!LOOSE.test(joint)||(leads&&own>=0)||ws.every(x=>x===w||noName(s,x)))return true;   // the joint on the name's side
+      }
+      own=name>=0?more:own<0?own:own+more;
+    }
+  }
+  return false;
+}
 function doubtsOf(s:string,css:readonly string[]):Doubt[]{
   const rs=readings(s,css), row=words(s,css), onward=onwardOf(s,css,row,rs), waves=wavesOf(s,css,row), alt:Record<string,number>={}, at=(c:string,t:number)=>{const k=c.toLowerCase();if(alt[k]==null||later(alt[k]!,t))alt[k]=t;};
@@ -1219,5 +1252,5 @@ function doubtsOf(s:string,css:readonly string[]):Doubt[]{
   const none=timesOf(rs,css); for(const r of rs)if(r.unsure&&r.clock!=null)css.forEach((c,i)=>{if(none[i]==null&&!r.targets.includes(c))at(c,r.clock!);});
   for(const [c,t] of lentOf(css,row,rs))at(c,t);
-  for(const r of rs)if(r.clock!=null&&r.named&&joinedUnknown(s,row,r))css.forEach((c,i)=>{if(none[i]==null)at(c,r.clock!);});
+  for(const r of rs)if(r.clock!=null&&joinedUnknown(s,row,r)){css.forEach((c,i)=>{if(none[i]==null)at(c,r.clock!);}); if(rs.every(x=>x.clock==null||x.targets.length))at('',r.clock);}   // '': one with no callsign yet
   const over=(c:LineClock)=>row.some(t=>t.old&&t.at<=c.at&&t.end>=c.end), clocks=lineClocks(s).filter(c=>c.min!=null&&!isNumber(s,c)), open=clocks.filter(c=>!plainEvent(s,css,c)&&!over(c)).map(c=>c.min!);
   const unheld=(r:Reading)=>r.clock!=null&&r.unheld?[r.clock]:[];
```

The missions come from the app's own list in `waves.ts`, which brings in nothing new. The one new word list is `MATES`.

## Scores, before and after

| Lines | Before | After |
|---|---|---|
| 10,368 made-up lists, silent | 3,069 | **50** |
| The brief's own told and quiet lines, my wants (65), right | 33 (27 silent) | **63 (0 silent)** |
| The reader's 73, right | 57 (7 silent, 7 needless) | **67 (0 silent, 4 needless)** |
| The reader's 21 failing-test cases, passing (run on a near-final version) | not run | 20 |
| The 600 spent lines | – | no answer changed |
| 2,570 pinned lines of `intimeshare.test.ts` | – | none differ |
| 5,044 lines other readers left in the 577 folder | – | 23 now told (all true slips), 21 now quiet, 1 other wording |
| My everyday 100, needless | 9 | 0 |
| A second 100, thick with joints | 21 | 18 (3 new) |
| A third 100, written after the design was settled | 15 | 14 (3 new) |
| In-times moved, all lines above | – | **0** |

- **Fairness of my three hundreds:** the `MATES` words were settled after I had seen sets 1 and 2. Set 3 was blind and gave 4 new needless notes; one small change on seeing it made that 3. Overall 6 new and 19 gone in 300.
- **The one reader's case still failing:** `0900 VL, SNACKS`. It has the same shape as `0900 VL, UR`, and is noted today too.
- **Tests on the final code:** `intimeshare` 153 of 153, `intimerule` 325 of 325, type-check clean. `intimeslip` (45) and `intimes` (206) passed just before the last small change (days named whole).
- **Speed:** unchanged on a pasted page.

## Still silent
- **`0800 VL, UR DACT`, `0800 VL + UR DACT`, `UR CAS, VL DACT IN TIME 0800`** (38 of the 50): a comma or `+`, then a mission not in the app's list. It looks just like `0900 VL, FULL KIT`. With `/`, `&` or AND it is told. He might type it seldom. The app's list also lacks AD, which its own demo days use. Adding AD, DACT and CAS there would cure most and, as I read it, change no colour; I did not try it.
- **`0800H: VL BFM/RU ACM/GT SAT IN TIME`** (12 of the 50): today's reader gives RU no time either and tells RU so, but not the third formation. Rare.
- **No joint:** `VL UR IN TIME 0800`, `VL-UR`, `VL OR UR`, `VL WITH UR`. The first he may type now and then, as `VL RU IN TIME 0800` does put both in. It cannot be told from `VL BFM` (D4466) except by letters.
- **The name after the time:** `VL IN TIME 0800 AND UR`, `VL 0800/UR`. Unlikely.
- **`VL IN TIME 0800, BRIEF 1020 VL/UR`:** noted today, now quiet, as the brief's own words.
- **The reader's finding 4** (a slip beside a wave line) is untouched: nobody is left with no in-time.

## Needlessly noted
- **New, 6 in 300:** `0900 VL, STIFF TO DO WX`; `VL FRONT AND BACK SEATERS IN TIME`; `VL + LINEUP CARDS IN TIME`; `VL AND ATTACHED PILOTS IN TIME`; `0915 VL FOR FLT PLANNING/MISSION PREP`; `WX/NOTAMS/SLIDES, VL IN TIME`. All could be typed, each rarely. Also `0900 VL AND STAND BY FOR SC` and `0800 VL, NO CHANGE`.
- **As today, 26 in the 300:**
  - people the app doesn't know: `VL AND OC`, ENGINEERS, STUDENTS, QFI, RUNNER, BACKUP, SC CREW, `+ STIFF`
  - headings: `UPDATED, VL`, `LATEST CHANGE, VL`, `AM WAVE: VL`
  - one word after a comma or `+`: `0900 VL, AUDITORIUM`, `+ PHOTO`
  - `VL / BFM` with spaces, and lines with a second time

## For the builder
- `told.txt` (65 lines with wants) can go into the tests as it stands.
- `engine-rules.md` states the old rule and needs its line redone.

## Not checked
- The running app, any browser, the lint, and the page tests of the notes (`intimehide`).
- Undo, a published day, a cancelled formation.
- The sealed lines; I opened none. I did not open `fable4/`, `HANDOFF.md` or the evidence sheet.

**The project:** no project file changed. The PC guard held my first test run; I waited, then ran one file at a time. Those runs left a small results cache in the worktree's packages folder (git ignores it). I have removed my link to that folder.

**Files, all in `D:/raptor-work/577/opus4/`:** `design.patch`, `told.txt`, `everyday.txt`, `everyday2.txt`, `everyday3.txt`, `reader73.txt`, `shapes.mjs`, `score.mjs`, `signs.mjs`, `ask.mjs`, `pinned.mjs`, `others.mjs`, `cmp2.mjs`. My copy is in `code/`.
