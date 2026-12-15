import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {need,Refusal} from './limits-lib.mjs'
import {outcome} from './limits-privacy.mjs'
import {difference} from './limits-guard-live.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const source=Object.fromEntries(['index.html','driver.mjs','tries.mjs','live.mjs','data.mjs','page.mjs']
  .map(f=>[f,read('file:///D:/raptor-work/398-db-limits/harness-src/'+f)]))
const run=(id,fn)=>simulate({source,makePage,until:id,scripts:{...scripts,[id]:fn}})

test('M1 creation cannot precede every possible dispatch',async()=>{
  const rows=[],messages=[]
  let pc=10000
  const {observations:o}=await scripts.M1({event:'event',
    now:()=>pc,skewMs:{low:0,high:1000},messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      const sentAt=pc
      row={...row,id:rows.length}
      rows.push(row)
      messages.push({recipient:'C',text:row.data.title,at:pc+100})
      const createdon=new Date(pc-(rows.length===1?3000:0)).toISOString()
      pc+=200
      return {status:'success',id:row.id,row,sentAt,replyAt:pc,createdon}
    },
    fresh:()=>rows[0],scan:()=>rows,reopen(){},flowEvidence(){}
  })
  assert.deepEqual([o.delays[0],o.deliveryTime,o.deliverySpread],Array(3).fill('unmeasured'))
})

test('U2 needs a real approval to undo',async()=>{
  let unchanged=0
  const r=await run('U2',x=>scripts.U2({...x,write(a,row){
    if(row.action==='change'&&row.data.title.endsWith(' approved')){
      unchanged++
      return x.read(a,row.table,row.id)
    }
    return x.write(a,row)
  }}))
  assert.ok(unchanged)
  assert.notEqual(r.results.at(-1)?.observations?.interrupted,true)
})

test('U2 refused change and unreadable row are not a clash',async()=>{
  let hidden
  const r=await run('U2',x=>scripts.U2({...x,
    write(a,row){
      if(a!=='C') return x.write(a,row)
      hidden=row.id
      return {status:'privilege',row:null}
    },
    read:(a,t,id)=>id===hidden?{status:'privilege',row:null}:x.read(a,t,id)
  }))
  assert.ok(hidden)
  assert.notEqual(r.results.at(-1)?.observations?.clash,true)
})

test('C4 a single restored item is still a failed retry',async()=>{
  let seen=0
  const r=await run('C4',x=>scripts.C4({...x,async scan(...args){
    const rows=await x.scan(...args)
    if(args[2]==='retry gone'&&++seen>=2) rows[0].data.gone=false
    return rows
  }}))
  assert.ok(seen>=2)
  assert.notEqual(r.results.at(-1)?.verdict,'works with a named workaround')
})

test('C1 a backward PC clock is not a negative wait',async()=>{
  const r=await run('C1',x=>scripts.C1({...x,async write(a,row){
    const reply=await x.write(a,row)
    return row.action==='change'?{...reply,sentAt:x.now()-5000}:reply
  }}))
  const gaps=r.results.at(-1).observations.trials.flatMap(t=>t.gaps)
  assert.ok(gaps.every(n=>n==='unmeasured'||n>=0),JSON.stringify(gaps))
})

let full
const round=()=>full??=simulate({source,makePage,scripts})
test('prevented collisions do not demonstrate recovery',async()=>{
  const r=await round()
  assert.equal(r.code,'OK')
  assert.deepEqual(r.report.filter(x=>['C1','C2'].includes(x.id)).map(x=>x.recovered),
    ['not tested','not tested'])
})

test('basic-role warning survives the public report',async()=>{
  const r=await round()
  const row=(rows,id)=>rows.find(x=>x.id===id)
  const {label,scope}=row(r.results,'W1')
  assert.ok(label&&scope)
  const w=row(r.report,'W1')
  assert.deepEqual([w.label,w.scope],[label,scope])
})

test('observe C keeps C on its refusal line',async()=>{
  const src=read('./limits-live.mjs')
  const body=(src.slice(src.indexOf('const personalSteps='),src.indexOf('export async function visit'))+
    src.slice(src.indexOf('async function command(argv)'),src.indexOf('// 6b records')))
    .replaceAll('await import(','await fixture(').replace('if(import.meta.main)','if(true)')
    .replace('Promise.resolve().then(()=>command','return Promise.resolve().then(()=>command')
  let line
  const noop=()=>{}
  await runInNewContext('(async()=>{'+body+'})()',{
    process:{argv:['node','test','observe','C']},need,Refusal,outcome,log:v=>line=v,
    practiceStore:()=>({get:noop}),diskInputs:noop,liveIO:()=>({signinOption:noop}),
    fixture:()=>({}),localRemoval:()=>({}),profileAt:noop,waitForOwner:noop,
    visit:(io,profiles,op,a)=>{assert.equal(a,'C');difference([],['new'],[])}
  })
  assert.equal(line,'STOPPED UNEXPLAINED_DIFFERENCE C 0 results/')
})
