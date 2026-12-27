import {mk,signIn,done,closeAll,go,adminCat,hit,vis,sleep,barSq,pick,openPicker,offered,noteNow} from './qp-lib.mjs'
import {id,align} from './qp-tools.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='D:/raptor-work/483/walks/qp2/'
mkdirSync(dir,{recursive:true})
const snap=(s,n)=>s.page.screenshot({path:dir+n+'.png',scale:'css'})
async function undo(s,target,log){
 const p=s.page,u=vis(s,'#undoBtn').first()
 assert(await adminCat(s,'Squadrons'))
 await hit(s,'#sqNew')
 await p.fill('#sqNewNum','150')
 const admin=vis(s,'#sqNewAdmin').first()
 if(await admin.count())await admin.selectOption(await admin.evaluate(e=>[...e.options].find(o=>o.value).value))
 await hit(s,'#sqNewSave',800)
 assert(await pick(s,150))
 await go(s,'editsched')
 await hit(s,'#eWeek [data-sbday="0"]')
 await hit(s,'#schedBoard [data-wvadd="0"]')
 await hit(s,p.getByRole('button',{name:'Flying wave',exact:true}).first(),750)
 await p.locator('#schedBoard [data-slot="0.0.0.0.p"]').waitFor()
 await hit(s,p.getByRole('button',{name:/Done/}).filter({visible:true}).last(),650)
 const day=()=>p.locator('#eWeek .day').first().innerText().then(t=>t.slice(0,240))
 log('150 with wave',await day())
 await snap(s,target+'-wave')
 if(target==='142')assert(await pick(s,142))
 assert.equal(await barSq(s),target)
 for(let i=1;i<=4;i++){
 const title=await u.getAttribute('title')
 log('before',i,await barSq(s),title,await u.isEnabled())
 if(!await u.isEnabled())break
 await hit(s,u,450)
 const words=await noteNow(s)
 log('after',i,await barSq(s),words,await u.getAttribute('title'))
 await snap(s,target+'-undo'+i)
 if(/adding a squadron/i.test(words)||title===await u.getAttribute('title'))break
 }
 await openPicker(s)
 const options=await offered(s)
 log('remaining',options)
 await snap(s,target+'-list')
 await p.keyboard.press('Escape');await sleep(300)
 if(options.some(o=>o.includes('150'))){if(await barSq(s)!=='150')assert(await pick(s,150))}
 else {
 const r=vis(s,'#redoBtn').first()
 if(!await r.isEnabled())return
 await hit(s,r,500);log('redo',await noteNow(s))
 if(await barSq(s)!=='150')assert(await pick(s,150))
 }
 await go(s,'editsched')
 log('check 150',await day());await snap(s,target+'-again')
}
async function empty(s,log){
 const p=s.page
 await p.evaluate(()=>{
 window.keyEvents=[]
 document.addEventListener('keydown',e=>{if(e.key==='z')window.keyEvents.push([e.key,e.ctrlKey,e.target.tagName,e.defaultPrevented])})
 })
 for(const name of ['inputs','editsched','board','leavewar','tracker']){
 if(name==='board')await hit(s,'#eWeek [data-sbday="0"]')
 else await go(s,name)
 log(name,await vis(s,'#undoBtn,button[title^="Undo"],button[title^="Nothing to undo"]').evaluateAll(a=>a.map(e=>[e.disabled,e.title])))
 await p.keyboard.press('Control+z');await sleep(420)
 log('empty',await noteNow(s),await p.evaluate(()=>[window.keyEvents.at(-1),document.querySelector('#toastEl')?.outerHTML,document.body.innerText.match(/Nothing to undo.?/i)?.[0]]))
 await snap(s,'empty-'+name)
 if(name==='board')await hit(s,p.getByRole('button',{name:/Done/}).filter({visible:true}).last(),650)
 }
}
async function drag(s,log){
 const p=s.page
 assert(await pick(s,149));await go(s,'leavewar')
 await hit(s,vis(s,'.mjump').filter({hasText:/nov/i}).first(),850)
 const cell=d=>p.locator(id('cell-kes9-2026-'+d))
 await cell('11-03').evaluate(e=>e.closest('.mx-wrap').scrollLeft-=520);await sleep(500)
 const a=await cell('11-03').boundingBox(),b=await cell('11-05').boundingBox()
 log('nov',a,b)
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down()
 await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:14});await p.mouse.up()
 await p.locator(id('sel-more')).waitFor()
 log(await p.locator(id('sel-who')).innerText(),await p.locator(id('sel-span')).innerText())
 for(const key of ['sel-more','sel-postout','sel-po-date','dcal-next','dcal-day-2026-12-21'])await hit(s,id(key),300)
 log('sheet',await p.locator(id('select-sheet')).innerText())
 await snap(s,'drag-sheet')
 const pos=()=>cell('11-03').evaluate(e=>[e.closest('.mx-wrap').scrollLeft,e.getBoundingClientRect().x])
 log('before',await pos(),await cell('12-21').boundingBox())
 await p.evaluate(()=>{
 window.notesSeen=[]
 new MutationObserver(()=>{for(const e of document.querySelectorAll('#toastEl,[role=status],[role=alert],[data-testid=sel-note]')){
 const t=e.innerText?.trim();if(t&&e.getBoundingClientRect().width&&!window.notesSeen.includes(t))window.notesSeen.push(t)
 }}).observe(document.body,{subtree:true,attributes:true,characterData:true,childList:true})
 })
 await hit(s,id('sel-po-confirm'),30)
 await snap(s,'drag-now');await sleep(1350)
 log('after',await pos(),await cell('12-21').boundingBox(),await cell('12-21').innerText(),await noteNow(s),await p.evaluate(()=>window.notesSeen))
 await snap(s,'drag-after')
 await align(s,'cell-kes9-2026-12-21')
 log('Dec',await cell('12-21').innerText());await snap(s,'drag-dec')
}
try{
 for(const key of process.argv.slice(2)){
 const rows=[],log=(...args)=>{console.log(...args);rows.push(args)}
 const s=await mk({clock:new Date('2026-12-19T10:00:00+08:00')})
 try{s.page.setDefaultTimeout(3500);await signIn(s,'ad')
 if(key==='drag')await drag(s,log)
 else if(key==='empty')await empty(s,log)
 else await undo(s,key,log)
 assert.deepEqual(s.errs,[])
 }catch(e){log('failed',String(e),e.stack,(await s.page.locator('body').innerText()).slice(-380));await snap(s,key+'-fail');process.exitCode=1}
 finally{writeFileSync(dir+key+'.json',JSON.stringify(rows,null,2));await done(s)}
 }
}finally{await closeAll()}
