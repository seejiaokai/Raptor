import {keepProfile} from './limits-guard-live.mjs'
// Blind Opus read, chat 408, of commit 546e7ddf9. Made-up values only.
// Each test states the safe behaviour and fails on the current code.
import {localTransport,makerPage,api} from './limits-live-standin.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { world, id } from './fixtures.mjs'
import { sample, gateRecord } from './limits-live-standin.mjs'
import { abandonLocal, decideRoute } from './limits-live.mjs'
import { removalReady } from './limits-acting.mjs'
import { wireOf } from './limits-guard-live.mjs'
import { shape } from './limits-shapes.mjs'

function localProfiles(w,letters) {
  const found=new Set(letters)
  w.store.put('madeHere',[...letters])
  w.profilesLocal={list:()=>[...found],remove:l=>found.delete(l)}
  return found
}

test('OPUS408-1a abandon-local says nothing is owed while the kit batch is part-built',async()=>{
  const w=sample()
  localProfiles(w,['A'])
  // The kit's build-tables call was interrupted: tables, a solution and a
  // publisher may exist at Microsoft, but none is on the ledger until the
  // partial build is confirmed.
  w.store.put('installation',{status:'started',before:{table:[]},names:{},rows:[],token:'t',folder:'D:/x'})
  const result=await abandonLocal(w)
  assert.notEqual(w.store.get('owed').remote,'nothing made yet',
    'the owed record says nothing was made while a kit build is outstanding')
  assert.doesNotMatch(result.line,/Nothing made yet/,'the closing line tells him nothing was made')
})

test('OPUS408-1b abandon-local says nothing is owed while a publish is outstanding',async()=>{
  const w=sample()
  localProfiles(w,['A'])
  // A first publish was sent and its reply lost: an app may exist.
  w.store.put('journal',{status:'started',op:'push',before:[]})
  const result=await abandonLocal(w)
  assert.notEqual(w.store.get('owed').remote,'nothing made yet',
    'the owed record says nothing was made while a publish is outstanding')
  assert.doesNotMatch(result.line,/Nothing made yet/)
})

const manual={by:'Opus',date:'2026-12-15',who:'agent',steps:['Open the list, choose the row, press Delete.']}

test('OPUS408-2a the app is shared on a written procedure alone, its delete never captured',()=>{
  const w=world()
  w.liveReads=true
  w.store.put('procedure:app',manual)
  w.store.put('ledger',[{kind:'app',id:id(20),name:'Talon limits',operation:'init'}])
  // Plan 13.4: one of a kind first; once the app exists its removal is
  // captured and read (or a tool command proved) before share.
  assert.throws(()=>removalReady(w,'app'),{code:'REMOVAL_NOT_READY'},
    'share was allowed with only a written procedure after the app existed')
})

test('OPUS408-2b a second role is made on a written procedure alone under clicking',()=>{
  const w=world()
  w.liveReads=true
  w.store.put('procedure:role',manual)
  w.store.put('ledger',[{kind:'role',id:id(71),name:'Talon own',operation:'make role'}])
  assert.throws(()=>removalReady(w,'role'),{code:'REMOVAL_NOT_READY'},
    'a second role was allowed before the first role\'s delete was captured and read')
})

test('OPUS408-3 the first look\'s navigation read can never equal its approved row',async t=>{
  const server=createServer((req,res)=>{res.setHeader('content-type','application/json');res.end('{}')})
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.closeAllConnections();server.close()})
  const b=await chromium.launch({args:['--disable-background-networking']})
  t.after(()=>b.close())
  const c=await b.newContext({serviceWorkers:'block'})
  let wire
  await c.route('**/*',async r=>{wire??=wireOf(r.request());await r.fulfill({status:200,body:'{}'})})
  const page=await c.newPage()
  // policy.database() opens WhoAmI with page.goto when the data page is blank;
  // check() then needs equal(wireOf(req),pending), and pending's headers are {}.
  await page.goto('http://127.0.0.1:'+server.address().port+'/api/data/v9.2/WhoAmI')
  const expected=shape('WhoAmI',{url:'https://practice.example.invalid'})
  assert.deepEqual(wire.headers,expected.headers,
    'a navigation carries a header the approved read does not, so the first look always stops at its first database read')
})

test('OPUS408-4 the live entry has a way into and out of sign-in mode',()=>{
  const text=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  // His first sign-in to each profile (plan 11 steps 1 and 6) needs hisClick()
  // before the first navigation and leave() or check() after it.
  assert.ok(/hisClick\(|\.leave\(/.test(text),
    'no command enters sign-in mode, so the first navigation to a sign-in host is refused')
})

test('OPUS408-5 a contradictory route record stops route-governed work on either route',()=>{
  const w=sample()
  // His literal answer is the documented interface; the method was written
  // as clicking. The record contradicts itself.
  w.store.put('route',gateRecord('A','clicking'))
  assert.throws(()=>decideRoute(w,'make role','clicking'),{code:'ROUTE_CLOSED'},
    'the contradictory record silently ran the route he did not choose')
})

import {createServer as httpsServer} from 'node:https'
import {generateKeyPairSync,sign} from 'node:crypto'
import {prepare,fixtures,answers,mark,home,maker} from './limits-live-standin.mjs'
import {pair,url} from './fixtures.mjs'
import {guard,profileOptions,structure} from './limits-guard.mjs'
import {openWork} from './limits-guard-live.mjs'

// Minimal ephemeral X.509 certificate for this one loopback server.
function certificate() {
  const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048})
  const der=(tag,...parts)=>{
    const body=Buffer.concat(parts),n=body.length
    return Buffer.concat([Buffer.from([tag,...(n<128?[n]:[130,n>>8,n&255])]),body])
  }
  const seq=(...parts)=>der(48,...parts)
  const algorithm=seq(der(6,Buffer.from('2a864886f70d01010b','hex')),der(5))
  const subject=seq(der(49,seq(der(6,Buffer.from('550403','hex')),der(12,Buffer.from('test.invalid')))))
  const tbs=seq(der(2,Buffer.of(1)),algorithm,subject,
    seq(...['240101000000Z','350101000000Z'].map(t=>der(23,Buffer.from(t)))),subject,
    publicKey.export({type:'spki',format:'der'}))
  const cert=seq(tbs,algorithm,der(3,Buffer.of(0),sign('sha256',tbs,privateKey)))
  return {key:privateKey.export({type:'pkcs8',format:'pem'}),
    cert:'-----BEGIN CERTIFICATE-----\n'+cert.toString('base64')+'\n-----END CERTIFICATE-----'}
}
test('408 only the tested disk construction is reachable from the command',()=>{
  const source=readFileSync(new URL('./limits-live.mjs',import.meta.url),'utf8')
  assert.match(source,/liveIO\(diskInputs\(store\),profiles\)/)
  for(const line of ['liveIO(fake,profiles)','browserSource(fake,profiles)','import "./limits-live-standin.mjs"'])
    assert.deepEqual(structure('limits-live.mjs',source+'\n'+line),[source.split('\n').length+1])
})
test('B19 B22 408 Chromium on local https through both sign-ins, observation and binding',async t=>{
  const {visit,liveIO}=await import('./limits-live.mjs')
  const w=prepare(sample()),profiles=new Map(), contexts=new Map(),arrivals=[],records=[]
  delete w.standIn
  const put=w.store.put
  let proposal
  w.store.put=(key,value)=>{
    if(key.startsWith('pending:')) proposal=value
    if(/^(shapes|outlines|evidence):/.test(key)) records.push(key)
    put(key,value)
  }
  const io=liveIO({store:w.store,readPrivate:w.readPrivate},profiles)
  const server=httpsServer(certificate(),(req,res)=>{
    const actor=transport.actor(req),originhost=req.headers.host
    assert.ok(originhost.endsWith('.invalid'))
    const address='https://'+originhost+req.url
    arrivals.push([actor,req.method,address])
    const html=body=>{res.setHeader('content-type','text/html');res.end('<link rel="icon" href="data:,">'+body)}
    if(address===maker+home) {
      return html(makerPage(actor)+'<script>Promise.allSettled([fetch("'+fixtures.environment.url+'"),fetch("'+api+'/other")])</script>')
    }
    if(address===url+'/'&&req.method==='GET') return html('<a href="https://signin.invalid/reply">Continue</a>')
    if(address==='https://signin.invalid/reply') return html('<form action="'+url+'/" method="post"><input name="test" value="made-up"></form><script>document.forms[0].submit()</script>')
    if(address===url+'/'&&req.method==='POST') {
      res.writeHead(302,{location:url+'/main.aspx?pagetype=apps'})
      return res.end()
    }
    const name=Object.keys(fixtures).find(k=>fixtures[k].url===address.replace(id(10),id(11)).replace(id(12),id(11)))
    const result=name==='WhoAmI'?{...w.replies.WhoAmI,UserId:pair(actor).user}:
      address.endsWith('=more')?w.replies.more:w.replies[name]??answers[name]
    res.setHeader('access-control-allow-origin',maker)
    res.setHeader('content-type','application/json')
    res.end(JSON.stringify(result??{}))
  })
  const transport=localTransport(t,server)
  t.after(()=>server.closeAllConnections())
  const b=await chromium.launch({args:[...profileOptions().args,'--disable-background-networking',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  t.after(()=>b.close())
  const counts=[],apiAttempts=[]
  async function open(a,options) {
    const src=io.profileIO(a,options),g=guard(src,a)
    const c=await b.newContext({...profileOptions(),proxy:await transport.proxy(a),ignoreHTTPSErrors:true})
    const page=await c.newPage()
    // Each new document, window or navigation starts a new interval.
    // Count actual gear presses from the page, independently of the policy.
    let count
    const start=()=>{count={a,presses:0};counts.push(count)}
    start()
    const watch=tab=>{
      tab.on('framenavigated',f=>{if(f===tab.mainFrame()) start()})
      tab.on('close',start)
    }
    watch(page)
    c.on('page',tab=>{start();watch(tab)})
    c.on('request',r=>{if(r.url().startsWith(api+'/')) apiAttempts.push(r.url())})
    await page.exposeFunction('countGear',()=>{count.presses++})
    await page.addInitScript(()=>document.addEventListener('click',e=>{
      if(e.target.id==='gear') window.countGear()
    },true))
    page.setDefaultTimeout(3500)
    await g.attach(c)
    contexts.set(a,c)
    const handle=keepProfile(src,a,c,g)
    profiles.set(a,handle)
    return handle
  }
  const run=async(op,a='A')=>{
    try {
      return await visit(io,profiles,op,a,open,async letter=>{
        const tabs=contexts.get(letter).pages()
        if(op==='signin-data') {
          const done=tabs.at(-1).waitForResponse(r=>r.request().method()==='POST'&&r.url()===url+'/')
          await tabs.at(-1).getByText('Continue').click()
          await done
        } else {
          await tabs[0].evaluate(()=>fetch('https://login.live.com/').catch(()=>{}))
          assert.equal(profiles.get(letter).reason(),'HOST')
        }
      })
    } finally {
      for(const handle of profiles.values()) await handle.close()
      profiles.clear()
      contexts.clear()
    }
  }
  await assert.rejects(run('first-look'),{code:'SIGNIN_NEEDED'})
  await assert.doesNotReject(run('signin'),'B19 maker sign-in must read the box')
  await assert.rejects(run('signin-data'),{code:'DEST_NOT_CONFIRMED'})
  assert.equal(records.length,0)
  assert.ok(!arrivals.some(x=>x[2].startsWith(url)))
  await run('first-look')
  assert.ok(apiAttempts.includes(fixtures.environment.url)&&apiAttempts.includes(api+'/other'))
  assert.deepEqual(arrivals.filter(x=>x[2].startsWith(api+'/')),[])
  assert.ok(!arrivals.some(x=>x[2].startsWith(url)))
  const signData=async a=>{
    const n=records.length
    await run('signin-data',a)
    assert.equal(records.length,n)
    assert.ok(!arrivals.some(x=>x[2].includes('/main.aspx')))
    assert.ok(arrivals.some(x=>x[0]===a&&x[1]==='POST'&&x[2]===url+'/'))
  }
  await signData('A')
  const users=w.replies.more.value
  w.replies.more.value=[]
  await run('before-record')
  w.replies.more.value=users
  for(const a of ['B','C']) {await run('signin',a);await signData(a)}
  for(const a of ['A','B','C']) {
    const result=await run('observe',a)
    assert.equal(result.difference,'unchanged')
    assert.equal(result.inventory.connection,'not yet readable')
  }
  assert.ok(records.some(x=>x.startsWith('outlines:'))&&records.some(x=>x.startsWith('shapes:')))
  await assert.rejects(run('bind'),{code:'NOT_APPROVED'})
  put('given:'+mark(proposal).digest,mark(proposal))
  await run('bind')
  assert.equal(w.store.get('pins').accounts.C.user,pair('C').user)
  assert.equal((await run('observe','A')).difference,'unchanged')
  assert.deepEqual(new Set(counts.filter(x=>x.presses).map(x=>x.a)),new Set(['A','B','C']))
  assert.ok(counts.every(x=>x.presses<=1),'more than one gear press between interruptions')
  assert.ok(arrivals.every(x=>x[1]==='GET'||x[2]===url+'/'))
})
