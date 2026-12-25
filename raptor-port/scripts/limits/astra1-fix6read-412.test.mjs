import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'

const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
const end=source.match(/(finally \{\s*await close\(true\)[\s\S]*?\n  \})\s*\} finally \{\s*release\?\.\(\)\n[^{}]*\}\s*\}\s*if\(import.meta.main\)/)[1]
const AsyncFunction=(async()=>{}).constructor

for(const [name,pattern] of [
  ['send',/return (?:await )?io\.command\(\.\.\.args\)/],
  ['kit make',/return (?:await )?k\.run\(args,.*\)/]
]) test(name+' finishes its inventory before closing',async()=>{
  // Only the selected return and its finally, with both jobs simulated. D4522. That closing piece now names a look: none here.
  const branch=new AsyncFunction('io','k','args','store','close','look',
    'const closeFailures=[];try{'+source.match(pattern)[0]+'}'+end)
  const events=[]
  async function work(){
    await new Promise(resolve=>setImmediate(resolve))
    events.push('inventory')
  }
  await branch({command:work},{run:work},['make'],{get(){}},async()=>events.push('close'))
  assert.deepEqual(events,['inventory','close'])
})

test('M1 needs one possible clock difference for the whole batch',async()=>{
  const rows=[],messages=[]
  let pc=10000
  const {observations:o}=await scripts.M1({event:'event',
    now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      row={...row,id:rows.length}
      rows.push(row)
      pc+=1000
      const at=rows.length===151?pc+900:sentAt+100
      messages.push({recipient:'C',text:row.data.title,at})
      return {status:'success',id:row.id,row,sentAt,replyAt:pc}
    },
    fresh:()=>rows[0],reopen(){},scan:()=>rows,flowEvidence(){}
  })
  assert.deepEqual([o.deliveryTime,o.deliverySpread],['unmeasured','unmeasured'])
})
