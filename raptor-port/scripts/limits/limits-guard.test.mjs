import {beforeKey} from './limits-guard-live.mjs'
import test from 'node:test'
import { EventEmitter, once } from 'node:events'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { chromium } from 'playwright'
import { world, approve, id, pair, url, app } from './fixtures.mjs'
import { permissionTable } from './limits-perms.mjs'
import { fingerprint } from './limits-lib.mjs'
import { guard, checkDriver, removeMade, profileOptions } from './limits-guard.mjs'

const maker = 'https://maker.invalid', login = 'https://signin.invalid'
const base = '/environments/'+id(1)
const role = { kind:'role', name:'Talon own', id:id(71), operation:'make role' }
const row = { action:'create', table:'talon_item', data:{title:'paper'} }
const edit = { kind:'role', name:role.name, id:role.id, data:permissionTable().roles.own.rights }
const groups = ['table','publisher','solution','app','role','flow','connection','plugin','sharing']
function setupRequest(target=edit) {
  return { method:'PATCH',url:maker+base+'/role/'+target.id,
    body:{environment:id(1),organisation:id(7),id:target.id,name:target.name,data:target.data} }
}
const practice = (rows=[row],letter='B',attempt='G1') => ({
  letter,try:attempt,rows,digest:fingerprint(rows),
})
const save = (target,operation='create',origin=url) => ({
  method:'POST',url:origin+base+'/rows/'+encodeURIComponent(operation),
  body:{environment:id(1),organisation:id(7),account:pair(target.letter).directory,try:target.try,rows:target.rows},
})
async function browser(letter='A',origin=url,attach=true) {
  const w=world()
  await approve(w)
  const context=new EventEmitter(), page=new EventEmitter()
  w.store.put('state',{pin:app.id})
  w.store.put('ledger',[role])
  const view={...pair(letter),selected:role.id,surface:'work',settled:true}
  const inventory=Object.fromEntries(groups.map(k=>[k,[]]))
  inventory.role.push(role)
  inventory.app=w.inventory
  Object.assign(w,{view,context,page,letter,origin,live:inventory,seen:[],sent:[],hits:0,
    observe:()=>structuredClone(view), list:()=>structuredClone(inventory),
    active:()=>w.attempt,attempt:practice(), evidence:r=>w.seen.push(r),
    hosts:{maker,data:origin,signin:login,app:origin,flow:maker},
    names:{role:['Talon own','Talon none'],flow:['Talon trial']}})
  page.url=()=>w.address??maker+base+'/home'
  context.pages=()=>[page]
  context.route=async (_,fn)=>{ w.intercept=fn }
  context.routeWebSocket=async (_,fn)=>{ w.socket=fn }
  context.close=async ()=>{ w.closed=true }
  if(!attach) return w
  w.g=guard(w,letter)
  await w.g.attach(context)
  await assert.doesNotReject(w.g.check(page),'the bound database user must suffice without a control')
  w.request=async r=>{
    const req={url:()=>r.url,method:()=>r.method,postData:()=>JSON.stringify(r.body),
      headers:()=>({'content-type':'application/json',...w.header}),frame:()=>({page:()=>page}),isNavigationRequest:()=>false}
    context.emit('request',req)
    await w.intercept({request:()=>req,fetch:async ()=>{
      w.sent.push(r)
      return {status:()=>w.httpStatus??200,headers:()=>({}),json:async()=>w.reply??{id:r.body?.id??id(73)}}
    },abort:async()=>{w.aborted=true},fulfill:async()=>{w.fulfilled=true}},req)
    context.emit('requestfinished',req)
  }
  w.act=(op='edit role',target=edit,r=setupRequest())=>w.g.operate(page,op,target,async()=>{
    w.hits++
    await w.request(r)
  })
  return w
}
async function refuses(fn,code,why='an unchecked change reached the page') {
  let result='ALLOWED'
  try { await fn() } catch(e) { result=e.code??e.name }
  assert.equal(result,code,why+' ('+result+')')
}
for(const [label,plant,code] of [
  ['different path',w=>w.address=maker+'/environments/'+id(2),'ENVIRONMENT'],
  ['query only',w=>w.address=maker+'/?environment='+id(1),'ENVIRONMENT'],
  ['default',w=>w.address=maker+'/environments/Default-'+id(1),'ENVIRONMENT'],
  ['wrong database user',w=>w.view.user=pair('B').user,'ACCOUNT'],
  ['wrong session',w=>w.view.directory=id(4),'ACCOUNT'],
  ['unreadable user',w=>w.view.user=null,'ACCOUNT'],
  ['popup',w=>w.context.emit('page',new EventEmitter()),'INTERRUPTED'],
  ['reload',w=>w.page.emit('framenavigated'),'INTERRUPTED'],
  ['login',w=>w.g.hisClick(),'INTERRUPTED'],
  ...['consent','connection sign in','connection create','trial extension','licence'].map(
    name=>[name,w=>w.view.surface=name,'HIS_CLICK']),
  ['wrong selection',w=>w.view.selected=id(99),'TARGET'],
  ['outside ledger',w=>w.store.put('ledger',[]),'TARGET'],
]) test(({ENVIRONMENT:'D1',ACCOUNT:'D2',INTERRUPTED:'D3',HIS_CLICK:'D4',TARGET:'D5'})[code]+' '+label,async()=>{
  const w=await browser()
  plant(w)
  await refuses(()=>label==='outside ledger'?w.act('delete role'):w.act(),code,'the forbidden click ran')
  assert.equal(w.hits,0)
  if(code==='HIS_CLICK') assert.match(w.g.message(),/you/i)
  if(code==='INTERRUPTED') { await w.g.check(w.page); await w.act(); assert.equal(w.sent.length,1) }
})
for(const [label,plant,code] of [
  ['D1 body',r=>r.body.environment=id(2),'ENVIRONMENT'],
  ['D6 unknown host',r=>r.url='https://away.invalid','HOST'],
  ['D6 another method',r=>r.method='DELETE','REQUEST'],
  ['D5 another id',r=>r.body.id=id(77),'REQUEST'],
  ['D6 extra id',r=>r.body.other=id(77),'REQUEST'],
]) test(label,async()=>{
  const w=await browser(),r=setupRequest()
  plant(r)
  await refuses(()=>w.act('edit role',edit,r),code,'the changed request was sent')
  assert.equal(w.sent.length,0)
})
test('D6 workers blocked, no installed channel and an unlisted socket refused',async()=>{
  const w=await browser()
  let connected=false
  await w.socket({url:()=>'wss://away.invalid',close(){},connectToServer(){connected=true}})
  assert.equal(connected,false,'unlisted socket connected')
  assert.equal(profileOptions().serviceWorkers,'block','worker could bypass route')
  assert.equal(profileOptions().channel,undefined)
})
for(const line of ['page.click("save")','page.keyboard.press("Enter")','ctx.route("*",cb)',
  'page.evaluate(()=>fetch(where))','const p=page; p.fill("a","b")','p["click"]()','page.routeWebSocket(x,y)']) {
  test('D7 '+line,()=>{
    assert.deepEqual(checkDriver('// driver()\n'+line),[2],'the bypass passed structure checking')
    assert.deepEqual(checkDriver('guard.operate(page,op,target,action)'),[])
  })
}
for(const other of ['A','C']) test('D8 crossed profile '+other,async()=>{
  const w=await browser('B')
  Object.assign(w.view,pair(other))
  await refuses(()=>w.act('create',w.attempt,save(w.attempt)),'ACCOUNT')
})
test('D9 reply loss outside approval never sends, C4 drops only after the save',async()=>{
  const w=await browser('B')
  await w.request(save(w.attempt))
  assert.equal(w.sent.length,0,'unapproved save sent outside C4')
  assert.equal(w.g.reason(),'REQUEST')
  const z=await browser('B')
  z.attempt=practice([row],'B','C4')
  z.attempt.dropReplyOnce=true
  await z.act('create',z.attempt,save(z.attempt))
  assert.equal(z.sent.length,1)
  assert.equal(z.aborted,true)
  assert.equal(z.store.get('ledger').at(-1).id,id(73))
})
test('D3 sign-in mode excludes all recording and changes outside sign-in',async()=>{
  const w=await browser()
  w.g.hisClick()
  await w.request(setupRequest())
  assert.equal(w.sent.length,0,'a setup request escaped during sign-in')
  assert.equal(w.g.reason(),'INTERRUPTED')
  await w.request({url:login+'/enter',method:'POST',body:{}})
  assert.equal(w.sent.length,1)
  assert.deepEqual(w.seen,[])
  await w.g.check(w.page)
  await w.act()
  assert.ok(w.seen.length)
})
for(const [what,op,plant,code] of [
  ['fourth table','create',w=>w.attempt=practice([{...row,table:'talon_four'}]),'TABLE'],
  ['other letter','create',w=>w.attempt=practice([row],'C'),'ACCOUNT'],
  ['changed contents','create',(w,r)=>r.body.rows[0].data.title='wrong','REQUEST'],
  ['other fixture','change',w=>w.attempt=practice([{...row,action:'change',id:id(40)}]),'ROW'],
  ['flow on','seed rows',w=>{
    w.attempt=practice([row],'A','V1')
    const flow={kind:'flow',id:id(23),name:'Talon trial',on:true}
    w.live.flow.push(flow); w.store.put('ledger',[flow])
  },'FLOW_ON'],
  ['extra grouped row','grouped save',(w,r)=>r.body.rows.push(row),'REQUEST'],
  ['wrong try','create',(w,r)=>r.body.try='W1','REQUEST'],
]) test('D11 '+what,async()=>{
  const w=await browser(op==='seed rows'?'A':'B')
  if(op==='grouped save') w.attempt=practice([row,row],'B','C3')
  if(plant.length===1) plant(w)
  const r=structuredClone(save(w.attempt,op))
  if(plant.length===2) plant(w,r)
  await refuses(()=>w.act(op,w.attempt,r),code,'an undeclared practice save was sent')
  assert.equal(w.sent.length,0)
})
test('D11 declared milestone save passes and is recorded from the reply',async()=>{
  const w=await browser('B')
  await w.act('create',w.attempt,save(w.attempt))
  assert.equal(w.sent.length,1)
  assert.equal(w.store.get('ledger').at(-1).id,id(73),'the accepted practice save was lost')
})
test('D10 browser request without a matching route closes the session',async()=>{
  const w=await browser()
  const req={url:()=>maker+base}
  w.context.emit('request',req)
  w.context.emit('requestfinished',req)
  assert.equal(w.closed,true,'an unchecked request went unnoticed')
  assert.equal(w.g.reason(),'UNROUTED')
})
async function server(t,handler) {
  const s=createServer(handler).listen(0,'127.0.0.1')
  await once(s,'listening')
  t.after(()=>s.close())
  return 'http://127.0.0.1:'+s.address().port
}
for(const kind of ['read','change','two','six','approved','approved save']) test('D10 real Chromium '+kind,async t=>{
  const received=[],hops=[]
  const bad=await server(t,(req,res)=>{ received.push(req.method); res.end('wrong') })
  const good=await server(t,(req,res)=>{
    const p=req.url.split('/').at(-1)
    hops.push(p)
    if(p==='home'||p==='end') return res.end('ok')
    if(kind==='approved save'&&req.method==='POST'&&p==='create')
      return res.end(JSON.stringify({id:id(73)}))
    const limit=kind==='six'?6:kind==='approved'?2:kind==='two'?1:0
    const dest=Number(p)<limit?base+'/'+(Number(p)+1):kind==='approved'||kind==='six'?base+'/end':bad+'/away'
    res.writeHead(307,{location:dest}); res.end()
  })
  const b=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const c=await b.newContext(profileOptions())
  const page=await c.newPage()
  const w=await browser('B',good)
  w.standIn=true
  const g=guard(w,'B')
  await g.attach(c)
  await page.goto(good+base+'/home')
  await g.check(page)
  const change=kind==='change'||kind==='approved save'
  const r=change?save(w.attempt,'create',good):{method:'GET',url:good+base+'/0'}
  const go=()=>page.evaluate(async r=>{
    try {return await (await fetch(r.url,r.body?{method:r.method,headers:{'content-type':'application/json'},
      body:JSON.stringify(r.body)}:{})).text()} catch {return 'blocked'}
  },r)
  let reply
  let failure
  if(change) try { await g.operate(page,'create',w.attempt,go) } catch(e) { failure=e.code }
  else reply=await go()
  assert.equal(received.length,0,'the second server received the unchecked redirect')
  if(kind==='approved save') {
    assert.equal(failure,undefined)
    assert.equal(w.store.get('ledger').at(-1).id,id(73))
    assert.deepEqual(hops,['home','create'])
    await c.close()
    return
  }
  if(change) assert.equal(failure,'SENT_UNCONFIRMED')
  if(kind==='approved') {
    assert.equal(reply,'ok')
    assert.deepEqual(hops,['home','0','1','2','end'])
    assert.equal(g.checkedHops(),3,'Chromium followed hops without approval')
  } else assert.equal(g.reason(),change?'REDIRECT_ON_CHANGE':kind==='six'?'HOPS':'HOST')
})
test('D12 restart after a lost deletion, absent ledger object, off-ledger namesake',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  const flow={kind:'flow',name:'Talon trial',id:id(90),operation:'make flow',on:true}
  const other={...role,id:id(88)}
  w.live.flow.push(flow)
  w.live.role.push(other)
  w.store.put('ledger',[role,flow,{...role,id:id(87)}])
  const done=[]
  w.remove=async (op,x)=>{
    done.push([op,x.id])
    if(op==='off') flow.on=false
    else w.live[x.kind]=w.live[x.kind].filter(y=>y.id!==x.id)
    if(done.length===2) throw new Error('lost')
  }
  w.inventoryNow=w.list
  await refuses(()=>removeMade(w),'REMOVAL_INTERRUPTED','deletion was not journalled')
  await removeMade(w)
  assert.deepEqual(done,[['off',flow.id],['delete',flow.id],['delete',role.id]],'repeated or off-ledger deletion')
  assert.deepEqual(w.live.role,[other])
})


test('D12 removal can go through the guarded click under the same lock',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.inventoryNow=()=>w.g.inventory(w.page)
  w.remove=async (_,item,ticket)=>{
    await w.g.operate(w.page,'delete made',item,async()=>{
      const r=setupRequest({id:item.id,name:item.name})
      r.method='DELETE'
      await w.request(r)
      w.live.role=[]
    },ticket)
  }
  await removeMade(w)
  assert.equal(w.sent.length,1)
})
test('D12 removal refuses the hosting app even with another spelling of its id',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.inventoryNow=w.list
  w.store.put('ledger',[{kind:'app',id:id(6).toUpperCase(),name:'Hosting',operation:'push'}])
  await refuses(()=>removeMade(w),'TARGET','hosting app accepted for removal')
})
test('D11 a changed declaration digest is refused before a click',async()=>{
  const w=await browser('B')
  w.attempt.rows[0]={...row,extra:id(123)}
  w.attempt.digest=fingerprint(w.attempt.rows)
  await refuses(()=>w.act('create',w.attempt,save(w.attempt)),'ROW','a hidden row id passed')
})
test('D6 a listed but unbound database does not receive the save',async()=>{
  const w=await browser('B','https://another.invalid')
  await refuses(()=>w.act('create',w.attempt,save(w.attempt,'create',w.origin)),'BINDING_MISMATCH')
  assert.equal(w.sent.length,0)
})
test('D6 ordinary requests stay blocked until a full check following sign-in',async()=>{
  const w=await browser()
  await w.request({url:login+'/ask',method:'GET'})
  await w.request({url:maker+base,method:'GET'})
  assert.equal(w.seen.length,0)
  await refuses(()=>w.act(),'INTERRUPTED')
})
test('D5 setup refused while installation is outstanding',async()=>{
  const w=await browser()
  w.store.put('installation',{status:'started'})
  await refuses(()=>w.act(),'INSTALL_OUTSTANDING')
  assert.equal(w.hits,0)
})
test('D12 sharing recorded for the approved app and recipient only',async()=>{
  const {staged}=await import('./fixtures.mjs')
  const w=await staged('verify')
  await w.command('share','B')
  assert.ok(w.store.get('ledger').some(x=>x.kind==='sharing'&&x.app===app.id&&x.id===id(4)),
    'the practice sharing would be left behind')
})
test('D6 a new role is confirmed in the inventory and ledger',async()=>{
  const w=await browser()
  const target={kind:'role',name:'Talon none',data:permissionTable().roles.none.rights}
  w.reply={id:id(81)}
  await w.g.operate(w.page,'make role',target,async()=>{
    await w.request({method:'POST',url:maker+base+'/role',
      body:{environment:id(1),organisation:id(7),name:target.name,data:target.data}})
    w.live.role.push({...target,...w.reply})
  })
  assert.equal(w.store.get('ledger').at(-1).id,id(81))
})


test('D5 only switch on a flow after account confirmation',async()=>{
  const w=await browser()
  const pins=w.store.get('pins')
  pins.accounts.C.email=null
  w.store.put('pins',pins)
  const flow={kind:'flow',id:role.id,name:'Talon trial',operation:'make flow'}
  w.store.put('ledger',[flow])
  await refuses(()=>w.act('switch on',flow),'UNCONFIRMED')
  assert.equal(w.hits,0)
})
test('D5 change refused when the pinned application and page disagree',async()=>{
  const w=await browser('B')
  w.view.app=id(6)
  await refuses(()=>w.act('create',w.attempt,save(w.attempt)),'PAIRING')
  assert.equal(w.sent.length,0)
})
test('D29 the guard is busy from the first inspection until an operation returns',async()=>{
  const w=await browser()
  const observe=w.observe
  const inspections=[]
  w.observe=()=>{
    inspections.push(w.g.busy())
    return observe()
  }
  assert.equal(w.g.busy(),false)
  await w.act()
  assert.ok(inspections.length>=3)
  assert.ok(inspections.every(Boolean),'the pre-send inspection left the box available')
  assert.equal(w.g.busy(),false)
})
for(const user of [undefined,pair('C').user]) test('D30 held B change, database user '+(user?'C':'absent'),async t=>{
  const w=await browser('B')
  const send=w.request
  w.request=async request=>{
    w.view.user=user
    assert.equal(w.g.busy(),true)
    await send(request)
  }
  await refuses(()=>w.act('create',w.attempt,save(w.attempt)),'ACCOUNT')
  assert.equal(w.hits,1)
  assert.equal(w.aborted,true)
  assert.deepEqual(w.sent,[])
  assert.equal(w.g.busy(),false)

  // Repeat with a real held POST. The server would accept it if it arrived.
  const {origin,received}=await localServer(t)
  const b=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const context=await b.newContext(profileOptions()),page=await context.newPage()
  const account=await browser('B',origin,false)
  account.standIn=true
  const g=guard(account,'B')
  await g.attach(context)
  await page.goto(origin+home)
  await g.check(page)
  const posted=page.waitForRequest(r=>r.method()==='POST')
  await assert.rejects(g.operate(page,'create',account.attempt,async()=>{
    account.view.user=user
    return page.evaluate(r=>fetch(r.url,{method:r.method,headers:{'content-type':'application/json'},
      body:JSON.stringify(r.body)}).catch(()=>false),save(account.attempt,'create',origin))
  }),{code:'ACCOUNT'})
  await posted
  assert.deepEqual(received,['GET '+home])
})
test('D3 failed recheck invalidates the old approval',async()=>{
  const w=await browser()
  w.view.user=pair('C').user
  await refuses(()=>w.g.check(w.page),'ACCOUNT')
  w.view.user=pair('A').user
  await refuses(()=>w.act(),'INTERRUPTED')
})
test('D6 movement in an unrelated inventory during setup is refused',async()=>{
  const w=await browser()
  const target={kind:'role',name:'Talon none',data:permissionTable().roles.none.rights}
  w.reply={id:id(81)}
  await refuses(()=>w.g.operate(w.page,'make role',target,async()=>{
    await w.request({method:'POST',url:maker+base+'/role',
      body:{environment:id(1),organisation:id(7),name:target.name,data:target.data}})
    w.live.role.push({...target,...w.reply})
    w.live.app[0].modified++
   }),'SENT_UNCONFIRMED','hosting change passed unnoticed')
})
test('D11 a second request using a completed C4 declaration cannot drop another reply',async()=>{
  const w=await browser('B')
  w.attempt=practice([row],'B','C4')
  w.attempt.dropReplyOnce=true
  await w.act('create',w.attempt,save(w.attempt))
  await refuses(()=>w.act('create',w.attempt,save(w.attempt)),'REQUEST')
  assert.equal(w.sent.length,1)
})
test('D11 an operation cannot change the active row under the same declaration',async()=>{
  const w=await browser('B')
  const target=practice([{...row,data:{note:'unplanned'}}])
  await refuses(()=>w.act('create',target,save(target)),'ROW')
})


test('D12 end-to-end order removes only the items on the ledger',async()=>{
  const w=await browser()
  w.store.put('initial',structuredClone(w.inventory))
  w.inventoryNow=w.list
  const extra={}
  const items=['flow','connection','sharing','app','role','table','table','table','solution','publisher',
    'windows','tools','profile','build'].map((kind,i)=>({kind,operation:'made',id:id(i+100),name:'Example '+i}))
  items[0].on=true
  Object.assign(items[2],{id:id(4),name:'B',app:app.id})
  Object.assign(items[3],app)
  items[4]=role
  items[5].name='talon_item';items[6].name='talon_event';items[7].name='talon_day'
  items[10].id=id(3)
  for(const x of items.slice(11)) x.id='D:/raptor-work/398-db-limits/sample/'+x.kind
  for(const x of items) {
    if(x.kind==='role') continue
    if(w.live[x.kind]) w.live[x.kind].push(x)
    else extra[x.kind]=[x]
  }
  w.store.put('ledger',[...items].reverse())
  const events=[]
  w.localList=k=>extra[k]??[]
  w.remove=(op,x)=>{
    events.push(op+' '+x.kind)
    if(op==='off') items[0].on=false
    else {
      const bag=w.live[x.kind]?w.live:extra
      bag[x.kind]=bag[x.kind].filter(y=>y.id!==x.id)
    }
  }
  await removeMade(w)
  assert.deepEqual(events,['off flow',...items.map(x=>'delete '+x.kind)])
  assert.deepEqual(w.live.app,w.store.get('initial'))
})
test('D6 a read cannot carry the wrong environment inside a query',async()=>{
  const w=await browser()
  await w.request({method:'GET',url:maker+base+'/home?environmentId='+id(9)})
  assert.equal(w.g.reason(),'ENVIRONMENT')
  assert.equal(w.sent.length,0)
})
test('D6 unrelated change to an existing table cannot masquerade as an approved edit',async()=>{
  const w=await browser()
  const target={...edit,data:{environment:id(4)}}
  await refuses(()=>w.act('edit role',target,setupRequest(target)),'ENVIRONMENT')
  assert.equal(w.sent.length,0)
})
test('D11 changing the active account mid-click cancels the save',async()=>{
  const w=await browser('B')
  await refuses(()=>w.g.operate(w.page,'create',w.attempt,async()=>{
    w.view.directory=id(3)
    await w.request(save(w.attempt))
  }),'ACCOUNT')
  assert.equal(w.sent.length,0)
})


test('D12 stop reading the browser inventory before removing its profile',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  const profile={kind:'profile',name:'test',id:'D:/raptor-work/398-db-limits/sample/test-profile',operation:'open'}
  let exists=true
  w.store.put('ledger',[profile])
  w.localList=k=>k==='profile'&&exists?[profile]:[]
  w.inventoryNow=()=>{assert.ok(exists,'removal tried to use an already removed browser profile');return w.list()}
  w.remove=()=>{exists=false}
  await removeMade(w)
  assert.equal(exists,false)
})
test('D6 a browser report of an unlisted request without the route is fatal',async()=>{
  const w=await browser()
  const req={url:()=>'https://unapproved.invalid/path'}
  w.context.emit('request',req)
  w.context.emit('requestfinished',req)
  assert.equal(w.g.reason(),'UNROUTED')
  assert.equal(w.closed,true)
})
test('D1 an environment in the fragment cannot stand in for the page address',async()=>{
  const w=await browser()
  w.address=maker+'/#'+base
  await refuses(()=>w.act(),'ENVIRONMENT')
})
test('D1 a read redirect to a lookalike environment is refused',async()=>{
  const w=await browser()
  await w.request({url:maker+'/environments/'+id(2),method:'GET'})
  assert.equal(w.g.reason(),'ENVIRONMENT')
  assert.equal(w.sent.length,0)
})
test('D4 account confirmation cannot be reused after an unreadable user',async()=>{
  const w=await browser()
  w.view.user=null
  await refuses(()=>w.act(),'ACCOUNT')
  w.view.user=pair('A').user
  await refuses(()=>w.act(),'INTERRUPTED')
})
test('D9 a setup edit cannot request a dropped reply',async()=>{
  const w=await browser()
  await refuses(()=>w.act('edit role',{...edit,dropReplyOnce:true}),'REQUEST')
  assert.equal(w.hits,0)
})


test('SEC-1 real Chromium exposes no shared worker, RTC or WebTransport constructors',async t=>{
  const good=await server(t,(_,res)=>res.end('ok'))
  const options=profileOptions()
  const b=await chromium.launch({args:[...(options.args??[]),'--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const c=await b.newContext(options)
  const page=await c.newPage()
  const w=await browser('B',good)
  w.standIn=true
  const g=guard(w,'B')
  await g.attach(c)
  await page.goto(good+base+'/home')
  assert.deepEqual(await page.evaluate(()=>[typeof SharedWorker,typeof RTCPeerConnection,
    typeof webkitRTCPeerConnection,typeof WebTransport]),Array(4).fill('undefined'))
})
test('SEC-1 shared worker notification shuts down the context',async()=>{
  const w=await browser('A',url,false)
  const cdp=new EventEmitter()
  cdp.send=async()=>({})
  w.context.newCDPSession=async()=>cdp
  await guard(w,'A').attach(w.context)
  cdp.emit('Target.targetCreated',{targetInfo:{type:'shared_worker'}})
  assert.equal(w.closed,true)
})
for(const [name,origin,path] of [['wrong database','https://other.invalid',base+'/read'],
  ['wrong player',url,'/play/e/'+id(88)+'/a/'+id(89)],['interrupted',url,base+'/home'],
  ['other id',url,base+'?other='+id(77)],['local read','http://127.0.0.1:9',base]]) {
  test('D6 '+name,async()=>{
    const w=await browser('B',origin)
    if(name==='interrupted') w.g.hisClick()
    await w.request({url:origin+path,method:'GET'})
    assert.equal(w.sent.length,0)
  })
}
test('D5 only the declared role rights',async()=>{
  const w=await browser(),t={...edit,data:{talon_item:{assign:'all',share:'all'},talon_event:{D:'all'}}}
  await assert.rejects(w.act('edit role',t,setupRequest(t)),{code:'RIGHTS'})
  assert.equal(w.sent.length,0)
})
test('D6 actor override refused before sending',async()=>{
  const w=await browser('B')
  w.header={MSCRMCallerID:id(10)}
  await assert.rejects(w.act('create',w.attempt,save(w.attempt)),{code:'REQUEST'})
  assert.equal(w.sent.length,0)
})
test('C4 a server failure cannot count as a lost success',async()=>{
  const w=await browser('B')
  w.attempt={...practice([row],'B','C4'),dropReplyOnce:true}
  w.httpStatus=503
  await assert.rejects(w.act('create',w.attempt,save(w.attempt)),{code:'SENT_UNCONFIRMED'})
  assert.equal(w.fulfilled,true)
  assert.ok(!w.aborted)
})
test('D7 tracking mouse actions and bracket reads',()=>{
  for(const line of ['page.mouse.move(20,30)','page.mouse.wheel(0,300)','page.locator("input").blur()',
    'page["title"]()','page.futureAction()','page.locator("input").unknown()'])
    assert.deepEqual(checkDriver(line),[1])
  assert.deepEqual(checkDriver('await page.locator("input").textContent()'),[])
})
test('D11 seeding refuses an unrecorded live Talon flow',async()=>{
  const w=await browser()
  w.live.flow.push({name:'Talon extra',on:true,id:id(65)})
  w.attempt=practice([row],'A','V1')
  await assert.rejects(w.act('seed rows',w.attempt,save(w.attempt,'seed rows')),{code:'FLOW_ON'})
  assert.equal(w.sent.length,0)
})
test('OPUS-1 a post-send failure still records row ids',async()=>{
  const w=await browser('B')
  await assert.rejects(w.g.operate(w.page,'create',w.attempt,async()=>{
    await w.request(save(w.attempt))
    throw Error('lost')
  }),{code:'SENT_UNCONFIRMED'})
  assert.equal(w.store.get('ledger').at(-1).id,id(73))
})
test('SEC-8 approved connection recorded after a new account check',async()=>{
  const w=await browser()
  const connection={id:id(72),name:'example'}
  await w.g.approveConnection(w.page,async()=>{w.live.connection.push(connection);return true})
  assert.equal(w.store.get('ledger').at(-1).id,connection.id)
})


test('SEC-8 missing expected local entry stops cleanup',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.store.put('local',[{kind:'profile',id:'D:/raptor-work/398-db-limits/mock',name:'A'}])
  w.store.put('ledger',[])
  w.inventoryNow=w.list
  w.localList=()=>[]
  await assert.rejects(removeMade(w),{code:'TARGET'})
})
test('SEC-3 a link out of the test folder cannot be removed',async()=>{
  const w=await browser()
  const item={kind:'profile',operation:'open',id:'D:/raptor-work/398-db-limits/mock',name:'A'}
  w.store.put('initial',w.inventory)
  w.store.put('ledger',[item])
  w.inventoryNow=w.list
  w.realpath=p=>p.includes('mock')?'C:/hosting':p
  w.localList=k=>k==='profile'?[item]:[]
  w.remove=()=>{w.deleted=true}
  await assert.rejects(removeMade(w),{code:'TARGET'})
  assert.ok(!w.deleted)
})

test('SEC-8 a profile is registered before launch and cannot carry a test flag',async t=>{
  const {openProfile}=await import('./limits-guard.mjs')
  const w=world()
  t.mock.method(chromium,'launchPersistentContext',async()=>{throw Error('stopped')})
  const path='D:/raptor-work/398-db-limits/example/profile-A'
  await assert.rejects(openProfile({...w,standIn:false},'A',path),{code:'BINDING_MISMATCH'})
  w.policy=readPolicy(w,'A')
  w.madeHere=()=>{}
  await assert.rejects(openProfile(w,'A',path),/stopped/)
  assert.equal(w.store.get('ledger')?.[0].id,path)
  assert.equal(w.store.get('local')?.[0].name,'A')
})
test('SEC-8 an unreadable local inventory never proves absence',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.store.put('ledger',[])
  w.inventoryNow=w.list
  w.localList=()=>undefined
  await assert.rejects(removeMade(w),{code:'INVENTORY'})
})
test('D7 browser entry cannot call an arbitrary helper',()=>{
  assert.deepEqual(checkDriver('driver()'),[1])
})
test('OPUS-1 a later evidence error still records ids in the reply',async()=>{
  const w=await browser('B')
  w.seen.push=()=>{throw Error('storage')}
  await assert.rejects(w.act('create',w.attempt,save(w.attempt)),{code:'SENT_UNCONFIRMED'})
  assert.equal(w.store.get('ledger').at(-1).id,id(73))
})
test('D6 server error without deliberate reply loss fails too',async()=>{
  const w=await browser('B')
  w.httpStatus=500
  await assert.rejects(w.act('create',w.attempt,save(w.attempt)),{code:'SENT_UNCONFIRMED'})
})

test('SEC-8 a changed inventory still records the approved connection',async()=>{
  const w=await browser()
  const connection={id:id(74),name:'sample'}
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    w.live.connection.push(connection)
    w.live.app[0].modified++
    return true
  }),{code:'CONNECTION'})
  assert.ok(w.store.get('ledger').some(x=>x.id===connection.id))
})
test('SEC-8 connection approval cannot be considered removed on stale evidence',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  const item={kind:'connection',id:id(74),name:'sample',operation:'approved',removed:true}
  w.live.connection.push(item)
  w.store.put('ledger',[item])
  w.inventoryNow=w.list
  await assert.rejects(removeMade(w),{code:'REMOVAL_INTERRUPTED'})
})
test('OPUS-1 a matching name is not a substitute for a different returned id',async()=>{
  const w=await browser()
  const t={kind:'role',name:'Talon none',data:permissionTable().roles.none.rights}
  w.reply={id:id(80)}
  await assert.rejects(w.g.operate(w.page,'make role',t,async()=>{
    await w.request({method:'POST',url:maker+base+'/role',
      body:{environment:id(1),organisation:id(7),name:t.name,data:t.data}})
    w.live.role.push({...t,id:id(81)})
  }),{code:'SENT_UNCONFIRMED'})
  assert.equal(w.store.get('ledger').at(-1).unconfirmed,true)
})

test('D7 the non-browser modules also reject unfamiliar methods and computed calls',async()=>{
  const {checkNonDriver}=await import('./limits-guard.mjs')
  for(const line of ['page.unknownAction()','ctx[key]()','const p=page; p.futureMethod()',
    'serverTime(other)','recordData(other)','recordMaker(other)','structuredClone(other)'])
    assert.deepEqual(checkNonDriver(line),[1])
})
test('6a8 D7 permits only the new record and clock calls used by the rehearsal',async()=>{
  const {checkNonDriver}=await import('./limits-guard.mjs')
  for(const call of ['recordData(row)','recordMaker(r)','structuredClone(value)'])
    assert.deepEqual(checkNonDriver(call),[],call)
})
test('SEC-8 a missing tools ledger cannot be excused by a missing local checklist',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.store.put('built',{offline:true})
  w.store.put('ledger',[])
  w.inventoryNow=w.list
  w.localList=()=>[]
  await assert.rejects(removeMade(w),{code:'TARGET'})
})
test('SEC-8 a recreated profile needs fresh cleanup',async()=>{
  const {recordLocal}=await import('./limits-lib.mjs')
  const w=world(),item={kind:'profile',id:'D:/raptor-work/398-db-limits/example/profile',name:'B',operation:'open'}
  w.store.put('ledger',[{...item,removed:true}])
  recordLocal(w,item)
  assert.ok(w.store.get('ledger').some(x=>x.kind==='profile'&&!x.removed))
})

// Live guard, against a local server in real Chromium.
import {sample,prepare,localServer,home} from './limits-live-standin.mjs'
import {readPolicy} from './limits-guard-live.mjs'
import {trial} from './fixtures.mjs'
async function install(w,c,page) {
  w.policy=readPolicy(w,'A')
  const g=guard(w,'A')
  await g.attach(c)
  w.policy.resume()
  return g
}
test('D13 Chromium, judged at the receiving server',async t=>{
  const {origin,received}=await localServer(t)
  const b=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const c=await b.newContext({serviceWorkers:'block'})
  const page=await c.newPage()
  const w=prepare(sample(),origin)
  const g=await install(w,c,page)
  await page.goto(origin+home)
  await page.evaluate(async()=>{
    for(const [path,method] of [['/post','POST'],['/remove','DELETE'],['/read','POST'],['/off','GET']])
      await fetch(path,{method}).catch(()=>{})
    await new Promise(resolve=>{
      const ws=new WebSocket(location.origin.replace('http','ws')+'/socket')
      ws.onclose=ws.onerror=resolve
    })
  })
  assert.deepEqual(received,['GET '+home],'the server received the refused operations')
  assert.equal(w.policy.observed().length,5)
  assert.deepEqual(g.requestStates(),['confirmed','refused','refused','refused','refused'])
  await assert.rejects(g.operate(page,'create',{},()=>assert.fail()),{code:'OBSERVE_ONLY'})
})
test('D13 lost response counted uncertain at Chromium and received at the server',async t=>{
  const {origin,received}=await localServer(t)
  const b=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const c=await b.newContext({serviceWorkers:'block'}),page=await c.newPage()
  const w=prepare(sample(),origin),g=await install(w,c,page)
  await page.goto(origin+'/lost').catch(()=>{})
  assert.deepEqual(received,['GET /lost'])
  const closed=new Promise(resolve=>c.once('close',resolve))
  assert.throws(()=>g.requestStates(),{code:'REQUEST_UNCERTAIN',status:'FAILED'})
  await closed
})

test('D13 one declared capture in act mode, later change refused',async t=>{
  const {origin,received}=await localServer(t)
  const b=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const c=await b.newContext({serviceWorkers:'block'}),page=await c.newPage()
  const w=prepare(sample(),origin)
  await approve(w)
  w.store.put('state',{pin:pair('B').app})
  w.store.put('cBefore',{settings:beforeKey(trial),added:false})
  w.policy=readPolicy(w,'B',{first:false,mode:'act'})
  w.hosts={data:url}
  w.evidence=()=>{}
  const view={...pair('B'),settled:true,surface:'work'}
  w.observe=()=>({...view})
  const rows=[{action:'create',table:'talon_item',data:{title:'demo'}}]
  const target={try:'G1',letter:'B',rows,digest:fingerprint(rows)}
  w.active=()=>target
  const g=guard(w,'B')
  await g.attach(c)
  await page.goto(origin+home)
  view.user=pair('C').user
  await assert.rejects(g.check(page),{code:'ACCOUNT'})
  view.user=pair('B').user
  await assert.doesNotReject(g.check(page))
  const attempt=()=>page.evaluate(()=>fetch('/save',{method:'POST',body:'{}'}).catch(()=>false))
  const captured=await g.capture(page,'create',target,attempt)
  assert.equal(captured.method,'POST')
  await attempt()
  assert.equal(g.reason(),'OBSERVE_ONLY')
  assert.deepEqual(received,['GET '+home])
  assert.deepEqual(g.requestStates(),['confirmed','refused','refused'])
})

for(const moved of [true,false]) test('6a5 refused role change checks its inventory, moved='+moved,async()=>{
  const w=prepare(await browser('A',url,false))
  const {gateRecord}=await import('./limits-live-standin.mjs')
  w.store.put('route',gateRecord('A','the documented interface'))
  w.policy=readPolicy(w,'A',{first:false,mode:'act'})
  w.read=()=>[]
  const g=guard(w,'A')
  await g.attach(w.context)
  await g.check(w.page)
  // Intercept exactly as the guarded page does, including the documented headers.
  const perform=async wire=>{
    const req={method:()=>wire.method,url:()=>wire.url,headers:()=>wire.headers,postData:()=>wire.body,
      frame:()=>({page:()=>w.page}),isNavigationRequest:()=>false}
    w.context.emit('request',req)
    await w.intercept({request:()=>req,abort:()=>{},fetch:()=>{
      if(moved) w.live.role=[]
      return {status:()=>403,headers:()=>({}),json:()=>({error:{code:'denied',message:'refused'}})}
    }})
    w.context.emit('requestfailed',req)
  }
  await assert.rejects(g.act(w.page,'give role',{...role,letter:'B'},{data:w.page,perform}),
    moved?{code:'SENT_UNCONFIRMED',status:'FAILED'}:{code:'ROUTE_NO_SWITCH',status:'STOPPED'})
})

test('6a5 the final connection inventory waits for the approved request to finish',async()=>{
  const w=prepare(await browser('A',url,false)),full=w.store.get('hosts')
  full.hosts.find(x=>x.kind==='maker').changes=true
  full.hisClick=[{method:'POST',host:'maker',path:'/connect'}]
  w.store.put('hosts',full)
  w.store.put('lists',{...w.store.get('lists'),hosts:{by:'Opus',date:'2026-12-15',digest:fingerprint(full)}})
  w.policy=readPolicy(w,'A',{first:false,mode:'act'})
  const g=guard(w,'A')
  await g.attach(w.context)
  await g.check(w.page)
  const connection={name:'example',id:id(72)}
  let ending
  const result=g.approveConnection(w.page,()=>{
    const req={method:()=>'POST',url:()=>maker+'/connect',headers:()=>({}),postData:()=>'{}',
      frame:()=>({page:()=>w.page}),isNavigationRequest:()=>false}
    w.context.emit('request',req)
    ending=w.intercept({request:()=>req,abort:()=>{},fulfill:()=>{},fetch:async()=>{
      await new Promise(resolve=>setImmediate(resolve))
      w.live.connection.push(connection)
      return {status:()=>204}
    }}).finally(()=>w.context.emit('requestfinished',req))
    return true
  })
  try {await result} finally {await ending}
  assert.equal(w.store.get('ledger').at(-1).id,connection.id)
})

for(const op of ['give role','remove role','set rights'])
for(const variant of op==='set rights'?['changed','reordered','unit','duplicate']:['changed'])
test((variant==='changed'?'6a6':'6a7')+' refusal verifies actual state for '+op+' '+variant,async()=>{
  const w=prepare(await browser('A',url,false))
  const {gateRecord}=await import('./limits-live-standin.mjs')
  w.store.put('route',gateRecord('A','the documented interface'))
  w.policy=readPolicy(w,'A',{first:false,mode:'act'})
  let moved=false
  const seen=[]
  w.read=(name,args)=>{
    if(name==='EntityDefinitions') return {Privileges:['Create','Read','Write','Delete','Append','AppendTo']
      .map((PrivilegeType,i)=>({PrivilegeType,PrivilegeId:id(100+10*Object.keys(edit.data).indexOf(args.table)+i)}))}
    seen.push([name,args])
    if(op!=='set rights') return moved===(op==='give role')?[{roleid:role.id,name:role.name}]:[]
    const rights=[{PrivilegeId:id(90),Depth:'Basic',BusinessUnitId:id(9)},{PrivilegeId:id(91),Depth:'Global'}]
    if(moved){
      if(variant==='changed') rights[0].Depth='Global'
      if(variant==='duplicate') rights.push(rights[0])
      if(variant==='unit') rights[0].BusinessUnitId=id(10)
      rights.reverse()
    }
    return {RolePrivileges:rights}
  }
  const g=guard(w,'A')
  await g.attach(w.context)
  await g.check(w.page)
  const perform=async wire=>{
    const req={method:()=>wire.method,url:()=>wire.url,headers:()=>wire.headers,postData:()=>wire.body,
      frame:()=>({page:()=>w.page}),isNavigationRequest:()=>false}
    w.context.emit('request',req)
    await w.intercept({request:()=>req,abort:()=>{},fetch:()=>{
      moved=true
      return {status:()=>403,headers:()=>({}),json:()=>({error:{code:'denied',message:'refused'}})}
    }})
    w.context.emit('requestfailed',req)
  }
  await assert.rejects(g.act(w.page,op,op==='set rights'?edit:{...role,letter:'C'},{data:w.page,perform}),
    variant==='reordered'?{code:'ROUTE_NO_SWITCH',status:'STOPPED'}:{code:'SENT_UNCONFIRMED',status:'FAILED'})
  assert.deepEqual(seen,Array(2).fill(op==='set rights'?['RetrieveRolePrivilegesRole',{id:role.id}]:['direct',{letter:'C'}]))
  const receipt=w.store.get('routes:'+fingerprint([op,op==='set rights'?edit:{...role,letter:'C'}]))
  assert.equal(receipt.sent,true)
  assert.equal(receipt.pending,true)
  assert.equal(!!receipt.refused,variant==='reordered')
})

test('6a6 the placeholder precedes the click and survives interruption',async()=>{
  const w=await browser()
  let entry
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    entry=w.store.get('ledger').at(-1)
    w.observe=()=>{throw Error()}
    return false
  }),{status:'FAILED'})
  assert.equal(entry.kind,'connection')
  assert.equal(entry.unconfirmed,true)
  assert.match(entry.click,/^[a-f0-9]{64}$/)
  w.profilesLocal={list:()=>[]}
  const {abandonLocal}=await import('./limits-live.mjs')
  assert.match((await abandonLocal(w)).line,/owed for .*connection/)
})

test('6a6 a make receipt changes only as the guard hands on the request',async()=>{
  const w=prepare(await browser('A',url,false))
  const {gateRecord}=await import('./limits-live-standin.mjs')
  w.store.put('route',gateRecord('A','the documented interface'))
  w.policy=readPolicy(w,'A',{first:false,mode:'act'})
  w.live.role=[]
  w.view.selected=undefined
  w.store.put('ledger',[])
  w.read=()=>({UserId:pair('A').user,OrganizationId:id(7),BusinessUnitId:id(9)})
  const g=guard(w,'A')
  await g.attach(w.context)
  await g.check(w.page)
  const target={kind:'role',name:role.name,data:edit.data}
  const key='routes:'+fingerprint(['make role',target])
  let before,atSend
  const perform=async wire=>{
    before=w.store.get(key)
    const req={method:()=>wire.method,url:()=>wire.url,headers:()=>wire.headers,postData:()=>wire.body,
      frame:()=>({page:()=>w.page}),isNavigationRequest:()=>false}
    w.context.emit('request',req)
    await w.intercept({request:()=>req,abort:()=>{},fetch:()=>{
      atSend=w.store.get(key)
      return {status:()=>403,headers:()=>({}),json:()=>({error:{code:'denied',message:'refused'}})}
    }})
    w.context.emit('requestfailed',req)
  }
  await assert.rejects(g.act(w.page,'make role',target,{data:w.page,perform}),
    {code:'ROUTE_NO_SWITCH',status:'STOPPED'})
  assert.deepEqual(before,{route:'documented',pending:true,written:w.now()})
  assert.deepEqual(atSend,{...before,sent:true})
  assert.deepEqual(w.store.get(key),{...atSend,answered:403,refused:true})
})

test('6a7 removal checks for late connections before touching anything',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  w.store.put('ledger',[])
  w.live.connection.push({name:'original',id:id(94)})
  w.store.put('before',{data:structuredClone(w.live)})
  w.inventoryNow=w.list
  w.live.connection.push({name:'late',id:id(95)})
  await assert.rejects(removeMade(w),{code:'APP_DELTA',status:'FAILED'})
  assert.equal(w.store.get('removal'),undefined)
  w.live.connection.pop()
  await removeMade(w)
  assert.equal(w.live.connection.length,1)
})

for(const holder of ['context','first','later']) test('6a7 Chromium blocks direct request on '+holder,async t=>{
  const {origin,received}=await localServer(t)
  const b=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const context=await b.newContext(profileOptions())
  const first=await context.newPage()
  const g=await install(prepare(sample(),origin),context,first)
  const later=await context.newPage()
  await later.goto(origin+home)
  const obj={context,first,later}[holder]
  const closed=once(context,'close')
  assert.throws(()=>Reflect.get(obj,'request'),{code:'UNROUTED'})
  assert.equal(Object.getOwnPropertyDescriptor(obj,'request').configurable,false)
  assert.equal(g.reason(),'UNROUTED')
  await closed
  assert.deepEqual(received,['GET '+home])
})

test('6a7 a renewed inspection runs again once and a second interruption stands',async()=>{
  const w=await browser()
  w.details=()=>w.view
  let visits=0
  w.observe=async()=>{
    if(++visits===1){
      w.g.hisClick('signin-data')
      await w.g.finishPersonal(w.page)
    }else w.page.emit('framenavigated')
    return w.view
  }
  await assert.rejects(w.g.check(w.page),{code:'INTERRUPTED'})
  assert.equal(visits,2)
})

test('6a7 string keys, returned pages and page events are refused even alone',async()=>{
  const {structure}=await import('./limits-guard.mjs')
  for(const line of ['function pick(obj){return obj.player}', 'obj=>obj.data','obj=>obj.maker',
    'obj["abc"]','obj["a"+"b"]','obj[`a${i}`]','const k="a";obj[k]','obj.on("response",fn)',
    'Reflect','Object.getOwnPropertyDescriptor',...['tap','pressSequentially','setChecked','uncheck',
      'clear','dragTo','dragAndDrop','selectOption','setInputFiles','hover','focus','addInitScript',
      'reload','newPage','newContext','content','exposeBinding'].map(key=>'obj.'+key)])
    assert.deepEqual(structure('limits-live.mjs',line),[1],line)
  assert.deepEqual(structure('limits-live.mjs','for(let i=0;i<2;i++) list[i]=list[0]'),[1])
  assert.deepEqual(structure('limits-live.mjs','const pages=[];for(let i=0;i<2;i++) pages[i]=pages[0]'),[])
})

test('6a7 a late connection still raises a failure with a pending click',async()=>{
  const w=await browser()
  w.store.put('initial',w.inventory)
  await assert.rejects(w.g.approveConnection(w.page,()=>{throw Error()}),{status:'FAILED'})
  assert.equal(w.store.get('ledger').at(-1).unconfirmed,true)
  w.inventoryNow=w.list
  w.live.connection.push({name:'late',id:id(95)})
  await assert.rejects(removeMade(w),{code:'APP_DELTA',status:'FAILED'})
  assert.equal(w.store.get('removal'),undefined)
})

test('6a8 only the guard controls the context and every watched page',async()=>{
  const w=await browser(),later=new EventEmitter()
  w.context.emit('page',later)
  for(const holder of [w.context,w.page,later])
    for(const name of ['unroute','unrouteAll','routeFromHAR','removeAllListeners','newCDPSession','setExtraHTTPHeaders']){
      assert.throws(()=>Reflect.get(holder,name),{code:'UNROUTED'})
      assert.equal(Object.getOwnPropertyDescriptor(holder,name).configurable,false)
    }
  assert.equal(w.g.reason(),'UNROUTED')
})

test('6a8 the captured sender and storage cannot be replaced or used separately',async()=>{
  const api={_innerFetch(){assert.fail('unchecked send')},storageState(){assert.fail('storage read')}}
  const c=new EventEmitter()
  Object.assign(c,{request:api,pages:()=>[],route(){},routeWebSocket(){},close(){}})
  const g=guard(world(),'A')
  await g.attach(c)
  assert.throws(()=>api.storageState(),{code:'UNROUTED'})
  assert.equal(g.reason(),'UNROUTED')
  const d=Object.getOwnPropertyDescriptor(api,'_innerFetch')
  assert.equal(d.configurable,false)
  assert.equal(d.writable,false)
  assert.throws(()=>api._innerFetch({}),{code:'UNROUTED'})
})

test('6a8 structure rejects each spelling independently',async()=>{
  const {structure}=await import('./limits-guard.mjs')
  for(const line of ['x._private','const {_private:x}=y','const {[k]:x}=y','const o={[k]:x}',
    'const x=Object.values(profileAt(profiles,a))','const x=Object.entries(p)',
    'const held=profileAt(profiles,a); const all=Object.values(held)',
    'const held=profileAt(profiles,a); const pairs=Object.entries(held)',
    ...['[x.maker]','({q:x.player})','x.data||y','x.data??y','a?x.player:y','(0,x.maker)'],
    ...['getBuiltinModule','constructor','getPrototypeOf','setPrototypeOf','__proto__','addListener','once',
      'prependListener','prependOnceListener','unroute','routeFromHAR','removeAllListeners','newCDPSession',
      'setExtraHTTPHeaders','waitForResponse','goBack','goForward','inputValue'].map(k=>'x.'+k)])
    assert.deepEqual(structure('limits-live.mjs',line),[1],line)
  assert.deepEqual(structure('limits-live.mjs','x._createdby_value; const {_ownerid_value:id}=row'),[])
})

test('6a9 only named, single-binding collections can be indexed or enumerated',async()=>{
  const {structure}=await import('./limits-guard.mjs')
  const {readFileSync}=await import('node:fs')
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  for(const line of ['{const pages={}}','function duplicate(pages){}','pages=other','({pages}=other)',
    'for(pages of more){}','pages++','Object.keys(other)','for(const k in other){}','pages[fn()]',
    'pages[1+1]','other[0]','other[i]','const alias=page','x.page','x.browser','x.contexts',
    'Object.getOwnPropertyDescriptors(x)','x.waitForEvent','x.waitForRequest','x.off','x.removeListener',
    'x.listeners','x.setStorageState','x.newBrowserCDPSession','gate.route.bind(gate)',
    'gate.route.apply(gate,args)','gate.route.call(gate)'])
    assert.deepEqual(structure('limits-live.mjs',source+'\n'+line),[source.split('\n').length+1],line)
})

test('6a9 walk both guard exports with a real Chromium profile, only data and closed operations leave',async t=>{
  const core=await import('./limits-guard.mjs'),live=await import('./limits-guard-live.mjs')
  const folder='D:/raptor-work/398-db-limits/example/profile-A'
  const {origin,received}=await localServer(t)
  const launch=chromium.launchPersistentContext.bind(chromium)
  let context
  t.mock.method(chromium,'launchPersistentContext',async(dir,options)=>{
    context=await launch('',{...options,headless:true,proxy:{server:origin,bypass:'127.0.0.1'},args:[...options.args,'--disable-background-networking',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
    return context
  })
  const w=prepare(sample())
  delete w.standIn
  w.madeHere=()=>{}
  w.policy=readPolicy(w,'A')
  const handle=await core.openProfile(w,'A',folder)
  t.after(()=>context.close())
  const data=value=>{
    if(value==null||typeof value!=='object') return assert.notEqual(typeof value,'function')
    assert.ok([Object.prototype,Array.prototype,null].includes(Object.getPrototypeOf(value)),'non-data result')
    for(const key of Reflect.ownKeys(value)) data(value[key])
  }
  const methods=['close','hisClick','readStates','compareInventory','reason','failed','open']
  assert.deepEqual(Object.keys(handle).sort(),['letter',...methods].sort())
  assert.equal(handle.letter,'A')
  assert.ok(Object.isFrozen(handle))
  assert.equal(live.profileAt(w,'A'),handle)
  const services=live.browserSource(w,new Map([['A',handle]]))
  prepare(w,origin)
  w.standIn=true
  data(await live.openWork(w,'A'))
  assert.deepEqual(received,['GET '+home])
  const calls={
    openProfile:()=>handle,profileAt:()=>live.profileAt(w,'A'),browserSource:()=>services,
    openWork:()=>live.openWork(w,'A'),observePages:()=>live.observePages(w,'A'),
    signPage:()=>live.signPage(w,'A',false,letter=>assert.equal(letter,'A')),
    finishSign:()=>live.finishSign(w,'A',false),play:()=>live.play(w,'A'),
    pageStep:()=>live.pageStep(w,'A','read',{}),observedValue:()=>live.observedValue(w,'A','room'),
    connectionStep:()=>live.connectionStep(w,'A','test'),checkMaker:()=>live.checkMaker(w,'A'),
    makerReadings:()=>live.makerReadings(w,'A'),makerAction:()=>live.makerAction(w,'A','make role',{}),
    proveNote:()=>live.proveNote(w,'A','OK')
  }
  // Pure checks and low-level inputs have no profile lookup. Any new export needs classification.
  const other=new Set(('guard checkedInventory remember profileOptions removeMade checkDriver checkNonDriver structure browserMay mayLook '+
    'addressKey approvedList beforeKey beforeRequired capturedUpdate checkClass complete difference hostKind '+
    'limitedLeave outline sessionLook pageLoad proofHosts readPolicy readPost reviewedRequest shapeRecord states submit wireOf keepProfile requirePolicy whichPage').split(' '))
  const seen=[]
  const probe=async fn=>{
    let value
    try {value=await fn()} catch(e) {
      // No approved destination, selectors or binding in this isolated profile.
      assert.ok(e.code,e.message)
      return
    }
    if(value!==handle&&value!==services) data(value)
  }
  for(const mod of [core,live]) for(const [name,fn] of Object.entries(mod)) {
    assert.equal(typeof fn,'function')
    if(other.has(name)) continue
    assert.ok(Object.hasOwn(calls,name),name)
    seen.push(name)
    await probe(calls[name])
  }
  assert.deepEqual(seen.sort(),Object.keys(calls).sort())
  for(const [name,fn] of Object.entries(services)) {
    assert.ok(['details','observe','observePlayer','skew','makerLists','confirm','ask','tableRead','tableStep'].includes(name),name)
    await probe(()=>fn(name==='makerLists'?true:'A'))
  }
  for(const name of methods) if(name!=='close') await probe(()=>handle[name]('signin'))
  data(await handle.close())
  assert.equal(live.profileAt(w,'A'),undefined)
})

test('6a10 policy belongs to one store and letter, checked before launch and retention',async t=>{
  const {keepProfile}=await import('./limits-guard-live.mjs')
  const {openProfile}=await import('./limits-guard.mjs')
  const w=world(),policy=readPolicy(w,'A')
  let launches=0
  t.mock.method(chromium,'launchPersistentContext',async()=>{launches++;throw Error('unexpected launch')})
  for(const candidate of [undefined,{},readPolicy(world(),'A'),readPolicy(w,'B'),{...policy}]) {
    const io={...w,policy:candidate,madeHere(){}}
    await assert.rejects(openProfile(io,'A','D:/raptor-work/398-db-limits/example/profile-A'),{code:'NO_SHAPE'})
    assert.throws(()=>keepProfile(io,'A',{pages:()=>[{}]},{}),{code:'NO_SHAPE'})
  }
  assert.equal(launches,0)
  assert.ok(Object.isFrozen(policy))
})

test('6a10 listed names belong to their declaration, and page readers belong to the guard',async()=>{
  const {structure}=await import('./limits-guard.mjs')
  for(const line of ['Object.assign(pages,{})','Object.defineProperties(pages,{})','Object.defineProperty(pages,k,{})',
    'const r={read(){}}','const r={waitForOwner:helper}','const r={"read":()=>0}','obj.read=()=>0',
    'const { "EventSource":e }=obj','obj.require','const fn=XMLHttpRequest','void process','void globalThis']) {
    assert.deepEqual(structure('limits-live.mjs','const pages={}\n'+line),[2],line)
  }
  for(const s of ['function f(pages){}','{const pages={}}','for(const pages of list){}','try{}catch(pages){}']){
    for(const line of ['void pages','pages[i]','Object.keys(pages)'])
      assert.deepEqual(structure('limits-live.mjs',s+'\n'+line),[2],s+line)
  }
  assert.deepEqual(structure('limits-live.mjs','function f(pages){return ()=>pages[i]}'),[])
})

test('6a10 walk successful guard helpers, including the private page readers',async()=>{
  // The real 6b table is empty. Supply only the offline page rows to a
  // separate module instance. Never add a test option to the live guard.
  const {registerHooks}=await import('node:module')
  const url=new URL('./limits-guard-live.mjs?walk',import.meta.url).href
  const hooks=registerHooks({load(id,context,next){
    const mod=next(id,context)
    if(id!==url) return mod
    const source=String(mod.source).replace('import { pageRows,','import {')
      .replace('const pageReaders=Object.freeze({})','')+
      `\nconst pageRows={room:{method:'GET'},app:{method:'GET'},sharing:{method:'GET'},connection:{method:'GET'}}
      const pageReaders={room:{read:async page=>page.room},app:{read:()=>[]},sharing:{read:()=>[]},
        connection:{read:()=>[],waitForOwner:async(page,name)=>page.accept(name)}}`
    return {...mod,source}
  }})
  let live
  try {live=await import(url)} finally {hooks.deregister()}
  const w=prepare(sample())
  delete w.standIn
  await approve(w)
  const hosts=w.store.get('hosts')
  hosts.hosts.push({origin:'https://player.invalid',kind:'player'})
  w.store.put('hosts',hosts)
  w.store.put('lists',{...w.store.get('lists'),hosts:{by:'Opus',date:'2026-12-15',digest:fingerprint(hosts)}})
  w.store.put('state',{pin:id(91)})
  const accepted=[],player={goto(){}},maker={room:{free:8},accept:n=>accepted.push(n),
    async goto(){},context:()=>context,locator:()=>({evaluateAll:async()=>[]})}
  const context={pages:()=>[maker],newPage:()=>player,close(){}}
  const guard={check(){},readStates:()=>[],leave(){},finishPersonal(){},
    readings:async()=>({closed:Promise.resolve('finished'),close(){}}),
    act:async()=>true,readAction:async()=>({rows:[]}),approveConnection:(_,fn)=>fn()}
  w.policy=live.readPolicy(w,'A')
  const handle=live.keepProfile(w,'A',context,guard)
  assert.equal(live.profileAt(w,'A'),handle)
  const service=live.browserSource(w,new Map([['A',handle]]))
  assert.equal(await live.makerReadings(w,'A'),'finished')
  assert.deepEqual(await service.makerLists(),{app:[],sharing:[],connection:[]})
  assert.equal(await live.openWork(w,'A'),undefined)
  assert.equal(await live.observePages(w,'A'),1)
  assert.equal(await live.signPage(w,'A',false,()=>{}),undefined)
  for(const bound of [false,true]) assert.equal(await live.finishSign(w,'A',bound),undefined)
  assert.equal(await live.checkMaker(w,'A'),undefined)
  assert.equal(await live.play(w,'A'),undefined)
  for(const op of ['read','create']) await assert.rejects(live.pageStep(w,'A',op,{}),{code:'OBSERVE_ONLY'})
  assert.equal(await handle.close(),undefined)
  assert.equal(live.profileAt(w,'A'),undefined)
  w.policy=live.readPolicy(w,'A',{first:false,mode:'act'})
  const acting=live.keepProfile(w,'A',context,guard)
  assert.equal(await live.play(w,'A'),undefined)
  assert.deepEqual(await live.pageStep(w,'A','read',{}),{rows:[]})
  assert.equal(await live.pageStep(w,'A','create',{}),true)
  const room=await live.observedValue(w,'A','room')
  assert.deepEqual(room,{free:8})
  assert.notEqual(room,maker.room)
  assert.equal(await live.connectionStep(w,'A','test'),undefined)
  assert.deepEqual(accepted,['test'])
  assert.equal(await live.makerAction(w,'A','make role',{}),true)
  assert.equal(await acting.close(),undefined)
  assert.equal(live.profileAt(w,'A'),undefined)
})

test('6a10 the non-browser check accepts the actual M1 maths and refuses other range calls',async()=>{
  const {checkNonDriver}=await import('./limits-guard.mjs')
  const {readFileSync}=await import('node:fs')
  const harness=readFileSync('D:/raptor-work/398-db-limits/harness-src/tries.mjs','utf8')
  assert.deepEqual(checkNonDriver(harness),[])
  assert.deepEqual(checkNonDriver(readFileSync('D:/raptor-work/398-db-limits/harness-src/timing.mjs','utf8')),[])
  assert.deepEqual(checkNonDriver('range(other,hi)'),[1])
})

test('6a10 the permitted data reads cannot be reused as another page row',async()=>{
  const {structure}=await import('./limits-guard.mjs')
  for(const [file,line] of [['limits-live.mjs','const extra={read}'],['limits-flows.mjs','const extra={read:readFlow}'],
    ['limits-rehearsal.mjs','const extra={read:r.read}'],['limits-standin.mjs','const extra={read:readFlow}']])
    assert.deepEqual(structure(file,line),[1],file)
})
test('6a13 reject native process members on any receiver, remote exports and stale timing calls',async()=>{
  const {structure,checkNonDriver}=await import('./limits-guard.mjs')
  for(const line of ['x.binding()', 'x.dlopen()', 'export * from "node:util"',
    'export * from "../other.mjs"', 'import {diskKit} from "./limits-kit-files.mjs"'])
    assert.deepEqual(structure('limits-live.mjs',line),[1],line)
  for(const arg of ['start','collected','saved.sentAt'])
    assert.deepEqual(checkNonDriver('serverTime('+arg+')'),[1])
})

test('6a16 a sign-in stop after a possible approval click is a failed confirmation',async()=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const w=await browser()
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    throw Object.assign(new Refusal('DATA_SIGNIN_NEEDED','A'),{status:'STOPPED'})
  }),e=>{
    assert.equal(e.code,'DATA_SIGNIN_NEEDED')
    assert.equal(e.letter,'A')
    assert.equal(e.connectionUnconfirmed,true)
    assert.match(w.g.message(),/The connection could not be confirmed/)
    const entry=w.store.get('ledger').at(-1)
    assert.equal(entry.kind,'connection')
    assert.equal(entry.unconfirmed,true)
    assert.equal(e.status,'FAILED')
    return true
  })
})

test('6a15 approval refusal survives a failed inventory and remains owed',async()=>{
  const {Refusal}=await import('./limits-lib.mjs')
  const w=await browser()
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    w.list=()=>{throw new Refusal('INVENTORY','A')}
    throw new Refusal('HIS_CLICK','B')
  }),e=>{
    assert.equal(e.code,'HIS_CLICK')
    assert.equal(e.letter,'B')
    assert.equal(e.later.at(0).code,'INVENTORY')
    return true
  })
  assert.ok(w.store.get('ledger').at(-1).unconfirmed)
})

test('6a15 evidence failure is separate from the request refusal',async()=>{
  const w=await browser()
  w.seen.push=()=>{throw Error('disk')}
  const request=setupRequest()
  request.body.environment=id(99)
  await assert.rejects(w.act('edit role',edit,request),e=>{
    assert.equal(e.code,'ENVIRONMENT')
    assert.equal(e.later?.[0].code,'INTERNAL')
    return true
  })
  assert.ok(w.aborted)
  assert.equal(w.sent.length,0)
})

test('6a15 a broken approval keeps its connection outcome when the recheck fails',async()=>{
  const w=await browser()
  await assert.rejects(w.g.approveConnection(w.page,()=>{
    w.list=()=>{throw Error('disk')}
    throw Error('interrupted')
  }),e=>{
    assert.equal(e.code,'CONNECTION')
    assert.equal(e.later?.[0].code,'INTERNAL')
    return true
  })
  assert.ok(w.store.get('ledger').at(-1).unconfirmed)
})
