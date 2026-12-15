import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {scripts} from 'file:///D:/raptor-work/398-db-limits/harness-src/tries.mjs'
import {makePage} from 'file:///D:/raptor-work/398-db-limits/harness-src/page.mjs'
import {simulate} from './limits-standin.mjs'
import {id} from './fixtures.mjs'

test('M1 cannot time a message dated after collection',async()=>{
  let now=0
  const messages=[],rows=[]
  const r=await scripts.M1({event:'event',skewMs:0,now:()=>now,messages,
    create:(table,title)=>({table,data:{title}}),
    write(a,row){
      row={...row,id:rows.length}
      rows.push(row)
      const sentAt=++now
      messages.push({recipient:'C',text:row.data.title,at:sentAt+60000})
      return {status:'success',id:row.id,row,sentAt}
    },
    fresh:()=>rows[0],deliver(){now+=10},
    reopen(){},scan:()=>rows,flowEvidence(){}})
  assert.ok(messages.every(m=>m.at>now))
  assert.equal(r.observations.deliveryTime,'unmeasured')
})

test('V1 must reject a final hit belonging to a different day',async()=>{
  const source=Object.fromEntries(['index.html','page.mjs','tries.mjs','driver.mjs','page.test.mjs']
    .map(f=>[f,readFileSync(new URL('file:///D:/raptor-work/398-db-limits/harness-src/'+f),'utf8')]))
  let changed=0
  const r=await simulate({makePage,source,until:'V1',scripts:{...scripts,
    V1:x=>scripts.V1({...x,async pageOf(view,token){
      const p=await x.pageOf(view,token)
      if(view==='search'&&p.next===null){
        const row=p.rows.at(-1)
        assert.ok(row.data.parent&&row.data.parent!==id(999))
        row.data.parent=id(999)
        changed++
      }
      return p
    }})}})
  const last=r.results.at(-1)
  assert.ok(changed>0)
  assert.equal(last.id,'V1')
  assert.equal(last.observations.code,'ROW',JSON.stringify([changed,last.verdict]))
})

import {EventEmitter} from 'node:events'
import {world,approve,app,pair} from './fixtures.mjs'
import {guard} from './limits-guard.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {prepare,gateRecord} from './limits-live-standin.mjs'

test('An unchanged role list in a different order still confirms a refusal',async()=>{
  const w=prepare(world())
  await approve(w)
  const page=new EventEmitter(),c=new EventEmitter(),maker='https://maker.invalid'
  const role={kind:'role',id:id(71),name:'Talon own',operation:'make role'}
  const base=[{roleid:id(72),name:'Base'},{roleid:id(73),name:'Open'}]
  const roles=[role,...base.map(r=>({id:r.roleid,name:r.name}))]
  w.store.put('state',{pin:app.id})
  w.store.put('ledger',[role])
  w.store.put('route',gateRecord('A','the documented interface'))
  w.policy=readPolicy(w,'A',{first:false,mode:'act'})
  w.observe=()=>({...pair('A'),control:pair('A').directory,selected:role.id,surface:'work',settled:true})
  w.list=()=>({role:roles,app:w.inventory,flow:[],table:[],publisher:[],solution:[],connection:[],plugin:[],sharing:[]})
  w.evidence=()=>{}
  let reads=0,route
  w.read=name=>{assert.equal(name,'direct');return ++reads===1?base:[...base].reverse()}
  page.url=()=>maker+'/environments/'+id(1)+'/home'
  c.pages=()=>[page]
  c.route=(_,f)=>{route=f}
  c.routeWebSocket=()=>{}
  const g=guard(w,'A')
  await g.attach(c)
  await g.check(page)
  async function perform(wire){
    const req={method:()=>wire.method,url:()=>wire.url,headers:()=>wire.headers,postData:()=>wire.body,
      frame:()=>({page:()=>page}),isNavigationRequest:()=>false}
    c.emit('request',req)
    await route({request:()=>req,abort(){},fetch:()=>({status:()=>403,headers:()=>({}),
      json:()=>({error:{code:'denied',message:'refused'}})})})
    c.emit('requestfailed',req)
  }
  const error=await g.act(page,'give role',{...role,letter:'B'},{data:page,perform}).catch(e=>e)
  assert.equal(reads,2)
  assert.equal(error.code,'ROUTE_NO_SWITCH')
})
