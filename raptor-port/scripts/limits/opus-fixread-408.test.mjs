// Fix read (Opus seat), chat 408, of commit 3b5c91c36. Made-up values only.
// Each test states the safe or intended behaviour and fails on that commit.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { scripts } from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import { structure } from './limits-guard.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { sample, prepare, mark } from './limits-live-standin.mjs'

// K1 measures whether two schedulers can both take one free day. Where the
// database has no conditional save, both saves succeed and the later one
// overwrites the earlier: that is the result "not possible as today", which
// 546e7ddf9 reported (doubles 30). 3b5c91c36 throws ROW instead, so the try
// ends FAILED and the run never reports its own measurement.
test('OFR-1 K1 reports two successful saves of one day as its result, not as a broken try',async()=>{
  const rows=new Map()
  let serial=0
  const x={day:'day',capabilities:{conditional:false},
    create:(table,title)=>({table,data:{title}}),
    async write(a,r){
      const id=r.id??++serial
      const row={table:r.table,id,data:r.data,version:(rows.get(id)?.version??0)+1}
      rows.set(id,row)
      return {status:'success',row,id}
    },
    read:(a,t,id)=>({status:'success',row:rows.get(id)}),
    fresh:(a,t,id)=>rows.get(id)??null,
    async race(order,read,save){
      const both=await Promise.all(order.map(read))
      const out=[]
      for(let i=0;i<order.length;i++) out.push(await save(order[i],both[i]))
      return out
    }}
  let result,code
  try {result=await scripts.K1(x)} catch(e) {code=e.code}
  assert.equal(code,undefined,'the lost update K1 exists to measure ends the try as ROW (FAILED)')
  assert.equal(result.before,'not possible')
})

// Fix 7 (FABLE2-5): a page member is allowed only on the read-only list or as
// its named call. The receiver pattern names p.data but not profiles.X.data,
// the page holding the signed-in database session.
test('OFR-2 the structure test names a screenshot of the signed-in database page',()=>{
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  const line='profiles.A.data.screenshot({path:"database.png"})'
  assert.deepEqual(structure('limits-live.mjs',source+'\n'+line),[source.split('\n').length+1],
    'a screenshot of the database page passed the structure test of the real file')
})

// Fix 2: during his connection click a change passes to an origin on the
// his-click list without the host table marking that origin as one changes
// may go to (hostKind is asked with change=false).
test('OFR-3 his-click change refused to a host the host table does not open for changes',()=>{
  const w=prepare(sample()),full=w.store.get('hosts')
  assert.equal(full.hosts.find(x=>x.origin==='https://maker.invalid').changes,false,'control: maker is not a change host')
  full.hisClick=['https://maker.invalid']
  w.store.put('hosts',full)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(full)})
  const req={method:()=>'POST',url:()=>'https://maker.invalid/connect',postData:()=>'{}',headers:()=>({})}
  const p=readPolicy(w,'A',{first:false,mode:'act'})
  assert.throws(()=>p.check(req,'connection'),'a change passed to a host the reviewed host table keeps closed to changes')
})
