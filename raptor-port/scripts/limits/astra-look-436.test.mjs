import {createServer} from 'node:http'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire, registerHooks} from 'node:module'
import {approve} from './fixtures.mjs'
import {groups} from './limits-lib.mjs'

// Expose existing local test helpers in memory. Run with --test-name-pattern=436.
const hook=registerHooks({load(url,ctx,next){
  const r=next(url,ctx)
  if(url.endsWith('/limits-look.test.mjs')) return {...r,source:r.source+'\nexport {setup,replaceList}'}
  if(!url.endsWith('/fable-fixread-408.test.mjs')) return r
  return {...r,source:r.source+'\nexport {chain,revise,fullFields,openMaker}'}
}})
const {chain,revise,fullFields,openMaker}=createRequire(import.meta.url)('./fable-fixread-408.test.mjs')
const {setup,replaceList}=createRequire(import.meta.url)('./limits-look.test.mjs')
hook.deregister()
const mode={first:false,mode:'act'}
async function acting(t) {
  const {w,open,io,arrivals}=await chain(t,false)
  await approve(w)
  revise(w,'hosts',h=>h.fields=fullFields)
  const {page,g}=await openMaker(io,open,mode)
  await io.session('A')
  await g.check(page)
  return {page,g,io,arrivals}
}

test('436 consent after check stops inspection',async t=>{
  const {page,g,io,arrivals}=await acting(t)
  io.list=()=>Object.fromEntries(groups.map(k=>[k,[]]))
  await page.evaluate(()=>document.body.insertAdjacentHTML('beforeend',
    '<div role="alertdialog" aria-label="Consent">Consent</div>'))
  assert.equal(await page.getByRole('alertdialog').isVisible(),true)
  arrivals.length=0
  const result=await g.inventory(page).then(()=>'passed',e=>e.code)
  assert.deepEqual([result,arrivals.length],['HIS_CLICK',0])
})

test('436 bound maker page away from home can check',async t=>{
  const {page,g}=await acting(t)
  await page.evaluate(()=>history.pushState({},'',location.pathname.replace(/home$/,'solutions')))
  const n=await page.evaluate(()=>trace.clicks.length)
  const result=await g.check(page).then(()=>'OK',e=>e.code)
  assert.deepEqual(await page.evaluate(()=>trace.clicks.slice(-2)),['Settings','Session details'])
  assert.equal(await page.evaluate(()=>trace.clicks.length),n+2)
  assert.equal(result,'OK')
})

test('436 old host fields stop before launch',async t=>{
  const {open,w,opened}=await chain(t,false)
  const old={directory:'#d',environment:'#e',tenant:'#t',control:'#c',work:'#home'}
  revise(w,'hosts',h=>h.fields={maker:old,player:{...old,commit:'#commit',matched:'#matched'}})
  const code=await open('A',mode).then(()=>'opened',e=>e.code)
  assert.deepEqual([code,opened],['HOSTS_CHANGED',[]])
})

test('436 approved Settings image can finish during look',async t=>{
  const s=await setup(t)
  const hits=[]
  const server=createServer((req,res)=>{
    hits.push(req.url)
    setTimeout(()=>res.writeHead(204).end(),500)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const origin='http://127.0.0.1:'+server.address().port
  replaceList(s.w,'firstLook',h=>h.hosts.push({kind:'assets',origin}))
  await s.open()
  await s.page.evaluate(src=>document.querySelector('#gear').addEventListener('click',()=>{
    const img=document.createElement('img')
    document.body.append(img)
    img.src=src
  }),origin+'/theme.png')
  const result=await s.look()
  await s.g.readStates()
  assert.deepEqual(hits,['/theme.png'])
  assert.equal(result.code,'OK')
})
