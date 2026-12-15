import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {simulate} from './limits-standin.mjs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'

const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(n=>[n,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+n,import.meta.url),'utf8')]))
const run=U2=>simulate({source,makePage,until:'U2',scripts:{...scripts,U2}})

test('Undo needs four actual approvals before the halfway test',async()=>{
  let ignored=0
  const r=await run(x=>scripts.U2({...x,write(a,c){
    if(c.data.title.startsWith('undo interrupted/')&&c.data.title.endsWith(' approved')){
      ignored++
      return x.read(a,c.table,c.id)
    }
    return x.write(a,c)
  }}))
  assert.ok(ignored)
  assert.equal(r.code,'ROW',JSON.stringify(r.results.at(-1)))
})

test('a refused edit and two missing reads do not prove a clash',async()=>{
  let id
  const r=await run(x=>scripts.U2({...x,write(a,c){
    if(a!=='C') return x.write(a,c)
    id=c.id
    return {status:'privilege',row:null,id}
  },read:(a,t,k)=>k===id?{status:'success',row:null,id}:x.read(a,t,k)}))
  assert.ok(id)
  assert.equal(r.code,'ROW',JSON.stringify(r.results.at(-1)))
})

import {rehearsal} from './limits-rehearsal.mjs'
import {gateRecord} from './limits-live-standin.mjs'

test('C3 keeps calls made before the mandatory approval stop',async()=>{
  const mark={by:'Opus',date:'2026-12-15'}
  const join=rehearsal('setup',gateRecord('A','the documented interface'),
    {...mark,who:'owner',captureUnreadable:mark,steps:['Remove test entry']})
  const run=join.run
  let start,total
  join.run=(w,...args)=>{
    const record=w.record
    w.record=row=>{
      if(row.id==='C1') start=w.count()
      if(row.id==='C3') total=w.count()-start
      return record(row)
    }
    return run(w,...args)
  }
  const r=await simulate({source,makePage,scripts,join,interruptRemoval:true})
  assert.equal(r.code,'OK')
  assert.ok(r.stops.includes('start C3'))
  assert.equal(r.results.find(t=>t.id==='C3').count,total)
})
