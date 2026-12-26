<!-- the report as it came, word for word; the host's own results are in raptor-port/docs/handpass/2026-12-26-better-pending.md -->
**GPT-6.3 Astra, high reasoning.** Blind read of exported revision `4368f89d33`, 26 Dec 26. HANDOFF, evidence sheets and count briefs/reports dated 20–29 Dec were withheld. None reached me. I saw unrelated older backlog summaries.

First eight words — `Read brief: the better "N pending" count, finished`  
Last eight words — `THE SWITCH ON | …` or `FIND <n> | NOT TODAY | …`

**Verdict — hold the switch.** Three faults by reading.

### 1. Two competing leaves give different numbers

High confidence. Give Ranger and Hex separate hours, delete their respective shared leaves and refile the remaining people as below.

Three possible pairings cost one each. `ownparts.ts goesOnAs` greedily takes A–X, leaving B deleted and Y newly filed. Two parts, deletion, filing and Vandal’s move give **5**. Reversing the new IDs gives A–Y and B–X, costing **4**. `countApart` correctly finds 4.

A second case reverses just the people on the nearer replacement. The ordinary leave loses eligibility because its first person differs. **3 becomes 4**, and the judge shares this mistake.

D4540 readings 3 and 6, D4165. Neither hidden IDs nor selection order describe another change. Resolve competing matches together, compare their resulting units including moves, then break equal-result ties deterministically. Consider the nearer ordinary leave by its people when competing with a parted leave. Preserve the signed comparison.

`zz-a1-1.test.ts`

```ts
// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest'
import {INPUTS} from './inputs'
import {ownInputOf} from './inputown'
import {dayShownPendCount,daySnapOf,dayCurVer} from './publish'
import {setUnitsV2ForTest} from './unitswitch'
import {countApart} from '../testing/pendcount'
import {clearWorld,plainDay,input,land,publishWed,resetPendWorld,WED} from '../testing/pendworld'
afterEach(()=>{setUnitsV2ForTest(null);resetPendWorld()})
it.each([0,1,2,3])('competing leaves %i',k=>{
 clearWorld();setUnitsV2ForTest(true)
 const d=plainDay(), ins=INPUTS as any[], two=k<2
 const ll=(id:string,p:string[],at:number,extra={})=>
  input(id,p,{type:'LL',title:'',acc:'',at,...extra})
 const home={remarks:'Home',s:800,e:900}
 const a=ll('a',two?['bane','pike']:['bane','pike','split'],1)
 const b=two?ll('b',['rocky','split'],2):ll('b',['pike','split'],2,home)
 ins.push(a,b);land();publishWed()
 const s:any=daySnapOf(WED,dayCurVer(WED))
 for(const r of [a,b]){
  if(two||r===a) Object.assign(ownInputOf(r,r.people[0].p),{s:480,e:540})
  ins.splice(ins.indexOf(r),1)
 }
 if(two) ins.push(ll(k?'y':'x',['pike','split'],3),
  ll(k?'x':'y',['pike'],4,{s:840,e:900}))
 else ins.push(ll('x',k===2?['pike','split']:['split','pike'],3,{...home,e:930}))
 land()
 const n=two?4:3
 expect([countApart(s.d,d,s.inp,ins),dayShownPendCount(WED)]).toEqual([n,n])
})
```

FIND 1 | WITH THE SWITCH ON | Scheduler refiles competing leaves and gets an order-dependent amendment count.

### 2. An unrelated remark swallows ALL AVAIL

High confidence by reading. Assign Ranger to SOF during Stores. He leaves ALL AVAIL. Edit his afternoon meeting remark. **2 stays 2 instead of becoming 3.** The crowd change rides the unrelated remark.

Both `publish.ts dayPendingItemsBefore` and `dayPendingItemsByUnit` accept anyone named on any changed input. The changed-input-ID check passes an empty list. D44, D45 and D99 require independent availability changes to remain visible.

Check whether the input actually changed availability during that window. Attach only causal changes. Preserve OFF for this delivery and repair its existing fault separately.

`zz-a1-2.test.ts`

```ts
// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest'
import {HOOKS} from './hooks'
import {INPUTS} from './inputs'
import {dayPendingItems} from './publish'
import {setUnitsV2ForTest} from './unitswitch'
import {clearWorld,plainDay,input,land,publishWed,resetPendWorld,WED} from '../testing/pendworld'
afterEach(()=>{setUnitsV2ForTest(null);resetPendWorld()})
it.each([false,true])('independent crowd %s',on=>{
 clearWorld();setUnitsV2ForTest(on)
 const d=plainDay(), desk=d.dutywaves[0].rows[0]
 d.ground[1].who='allavail'
 HOOKS.oilDayISO=i=>'2026-07-'+(13+i)
 HOOKS.oilEarningDay=()=>false
 HOOKS.oilSentinel=()=>desk.id?['ammo']:['ammo','bane']
 const m=input('m',['bane'],{s:840,e:900})
 INPUTS.push(m);land();publishWed()
 desk.id='bane'
 const n=()=>dayPendingItems(WED).length
 expect(n()).toBe(2)
 m.remarks='Room 4';land()
 expect(n()).toBe(3)
})
```

FIND 2 | TODAY, SWITCH OFF | Scheduler loses the independent crowd line. Also affects ON.

### 3. A red flag becomes “changed”

High confidence by reading. Give Vandal separate hours, refile the original meeting including everyone and flag it. The flag counts but its meaning disappears. D99, D4165.

`ownparts.ts partsOf` reconstructs an identical replacement from the frozen record. `penditems.ts inputItems` detects the red box, but `pendlist.ts ofInput` receives the old flag. Supply the actual replacement record or compare both ground-row flags when wording the line. Leave fingerprints unchanged.

`zz-a1-3.test.ts`

```ts
// @vitest-environment jsdom
import {it,expect,afterEach} from 'vitest'
import {INPUTS} from './inputs'
import {ownInputOf} from './inputown'
import {setUnitsV2ForTest} from './unitswitch'
import {fixedDay,rec} from '../testing/pendcases'
import {land,resetPendWorld,WED} from '../testing/pendworld'
import {pendListHTML} from '../ui/pendlist'
afterEach(()=>{setUnitsV2ForTest(null);resetPendWorld()})
it('red on identical refile',()=>{
 fixedDay();setUnitsV2ForTest(true)
 const a=rec('many'), b={...structuredClone(a),iid:'again',at:9,flag:true}
 Object.assign(ownInputOf(a,'split'),{s:480,e:540,acc:'u'})
 INPUTS.splice(INPUTS.indexOf(a),1,b);land()
 const el=document.createElement('div')
 el.innerHTML=pendListHTML(WED)
 expect(el.textContent).toContain('not flagged → flagged')
})
```

FIND 3 | WITH THE SWITCH ON | Scheduler cannot identify the flag in To go out.

### Other checks

- D4540 half-retained threshold is reasonable, including equality, but remains an interpretation. Everyone represented by separate incompatible copies warrants no extra deletion.
- Checked kind substitutions, existing IDs, rejection, people moves, replacements, times, words, ordering and ordinary OIL folding. No further definite fault or false zero established.
- Traced scheduler and member headings, Board, History, list jumps, amendment and discard readers, Undo/Redo, AL2 and withdrawal. Saved counts and signature comparisons appear separate and intact.

**Predicted mutation coverage.** Strict majority should fail “one of the others alone”. Removing the everyone-covered guard should fail “each made another kind”. Removing replacement crowd recognition should fail “crowd behind a meeting filed again”. Competing-ID tie reversal and identical-refile flag loss appear uncovered.

`unitswitch.test.ts` lines 193, 283 and 324 still expect “his own now —”. Two checks should fail. The shuffle check can compare empty lists. Match the comma and assert the expected number before comparing.

Rulings: None made this session.  
Not checked: Runtime, executed mutations, browser gestures, external pictures or exhaustive combinations. All conclusions by reading. No files changed.