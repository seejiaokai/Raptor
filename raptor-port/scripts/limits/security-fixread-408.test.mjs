// Security fix read (D1411), chat 408, of commit 3b5c91c36. Each test asserts
// the SAFE behaviour and fails on that commit. Written in the exported copy only.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { createSocket } from 'node:dgram'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { id } from './fixtures.mjs'
import { sample, prepare, mark } from './limits-live-standin.mjs'
import { readPolicy } from './limits-guard-live.mjs'
import { guard, profileOptions } from './limits-guard.mjs'

// LOW (residue of S408-5 / L1). The launch flag does not remove WebTransport
// from a dedicated worker, and page.on('worker',fail) closes the context only
// after the worker has started. If the script's own process is busy for a
// moment, the worker's first statement reaches the network outside the route.
test('SF408-1 a worker started by the page sends nothing outside the route, even while the script is busy',{timeout:20000},async t=>{
  const s=createServer((_,res)=>{res.setHeader('content-type','text/html');res.end('<p>ok</p>')})
  s.listen(0,'127.0.0.1')
  await once(s,'listening')
  const udp=createSocket('udp4')
  let packets=0
  udp.on('message',()=>packets++)
  udp.bind(0,'127.0.0.1')
  await once(udp,'listening')
  t.after(()=>{udp.close();s.closeAllConnections();s.close()})
  const origin='http://127.0.0.1:'+s.address().port
  const code="try{new WebTransport('https://127.0.0.1:"+udp.address().port+"/x').ready.catch(()=>{})}catch{}"
  const options=profileOptions()
  const b=await chromium.launch({args:[...options.args,'--disable-background-networking']})
  t.after(()=>b.close())
  const c=await b.newContext(options)
  const page=await c.newPage()
  await page.goto(origin+'/')
  const g=guard({standIn:true,hosts:{maker:origin},store:{get:()=>undefined},evidence:()=>{}},'A')
  await g.attach(c)
  // The page's own script (standing in for Microsoft's) starts a worker in 50 ms.
  await page.evaluate(code=>{setTimeout(()=>{new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})))},50)},code)
  // The script's process is busy with one long synchronous step.
  const until=Date.now()+1000
  while(Date.now()<until) {}
  await new Promise(r=>setTimeout(r,1500))
  assert.equal(packets,0,'a dedicated worker sent bytes to an address no route saw before the context closed')
})

// LOW. During his connection click, any change to a his-click origin passes
// unrecorded. The environment check reads only the address's path and env
// parameters, so a change naming another environment in its $filter or body
// passes. The inventory afterwards reads only the bound environment.
test('SF408-2 his connection click refuses a change that names another environment',()=>{
  const w=prepare(sample()),full=w.store.get('hosts')
  full.hisClick=['https://maker.invalid']
  w.store.put('hosts',full)
  w.store.put('lists',{...w.store.get('lists'),hosts:mark(full)})
  const p=readPolicy(w,'A',{first:false,mode:'act'})
  const other=id(77)
  const inQuery={method:()=>'PUT',url:()=>"https://maker.invalid/connections/new?$filter=environment%20eq%20'"+other+"'",
    postData:()=>'{}',headers:()=>({})}
  const inBody={method:()=>'PUT',url:()=>'https://maker.invalid/connections/new',
    postData:()=>JSON.stringify({properties:{environment:{id:'/providers/Microsoft.PowerApps/environments/'+other}}}),headers:()=>({})}
  assert.throws(()=>p.check(inQuery,'connection'),'a connection change for another environment (named in its filter) passed his click')
  assert.throws(()=>p.check(inBody,'connection'),'a connection change for another environment (named in its body) passed his click')
})
