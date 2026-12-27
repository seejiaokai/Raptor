import {mk,done,signIn,closeAll,go,hit,vis,pick,sleep,adminCat,OUT,noteNow} from './qp-lib.mjs'
import {id,grid,align,cut} from './qp-tools.mjs'
import {shot} from '../../l457/qp/qp-draw.mjs'
import assert from 'node:assert/strict'
assert.equal(OUT,'D:/raptor-work/483/qpage2/img')
const folder='D:/raptor-work/483/walks/qp2/'
async function last(s,here){
 const p=s.page
 assert(await pick(s,149))
 await go(s,'leavewar')
 const cell='cell-kes9-2026-12-21'
 await align(s,cell)
 if(here){
 // The same grid before a posting, with the clock on Monday, is B's exact look.
 assert.equal(await p.locator(id('avail-p-2026-12-21')).innerText(),'5')
 return grid(s,'c1-b','12-19')
 }
 for(const key of [cell,'bid-more','bid-postout','po-confirm'])await hit(s,id(key),380)
 await p.clock.fastForward(2*86400000);await sleep(850)
 assert.equal(await p.locator(id('avail-p-2026-12-21')).innerText(),'4')
 await go(s,'editsched')
 await hit(s,'button.wk-cal, button.filt-cal')
 for(let i=0;i<6&&!(await p.locator('#weekCal').innerText()).includes('December 2026');i++)await hit(s,'#weekCal button[aria-label="Next month"]',200)
 await hit(s,vis(s,'#weekCal button').filter({hasText:/^21$/}).first(),850)
 const k=vis(s,'.rcol .rpuck[data-person=kes9]').first()
 const col=k.locator('..'),h=col.locator('.rh')
 const pilot=await k.elementHandle()
 const b=await k.boundingBox(),t=await h.boundingBox()
 console.log('crew',await col.innerText(),b,t)
 const area=[Math.floor(b.x)-9,Math.floor(t.y)-9,170,130]
 await cut(s,'c1-crew',area,[[b.x-4,t.y-5,b.width+8,t.height+9],[b.x-4,b.y-1.5,b.width+8,b.height+3]])
 await k.evaluate(e=>{e.style.display='none';const h=e.parentElement.querySelector('.rh');h.textContent=h.textContent.replace('5','4')})
 assert.match(await pilot.evaluate(e=>e.parentElement.innerText),/4 FREE/i)
 await cut(s,'c1-a',area,[[b.x-4,t.y-5,b.width+8,t.height+87]])
 await pilot.evaluate(e=>{e.style.removeProperty('display');const h=e.parentElement.querySelector('.rh');h.textContent=h.textContent.replace('4','5')})
 await hit(s,'#eWeek [data-sbday="0"]',650)
 const B='#schedBoard '
 await hit(s,B+'[data-padd="0"]')
 for(const [key,val] of Object.entries({prog:'Brief',str:'0900',end:'1000'})){
 const box=vis(s,B+'[data-bfld="ap:0.0.'+key+'"]').first()
 await box.click();await p.keyboard.press('Control+A');await p.keyboard.type(val);await p.keyboard.press('Enter');await sleep(250)}
 await hit(s,B+'[data-fill="a:0.0.+"]')
 await hit(s,'#sbRoster [data-person="allavail"]')
 await hit(s,B+'[data-oilsent]')
 const avail=vis(s,'.availwin').first(),w=await avail.boundingBox()
 console.log('all',w,await avail.innerText())
 assert(!/Kestrel/.test(await avail.innerText()))
 await cut(s,'c1-all',[Math.floor(w.x),Math.floor(w.y),212,210],[[w.x+4,w.y+82,84,103]])
 await p.keyboard.press('Escape');await sleep(300)
 await hit(s,B+'[data-wvadd="0"]')
 await hit(s,p.getByRole('button',{name:'Flying wave',exact:true}).first(),650)
 for(const [key,val] of [['to','1500'],['ld','1600']]){
 await hit(s,B+'[data-bfld="ff:0.0.0.'+key+'"]',100);await p.keyboard.press('Control+A');await p.keyboard.type(val);await p.keyboard.press('Enter');await sleep(300)}
 const slot=B+'[data-slot="0.0.0.0.p"]'
 await hit(s,slot)
 await hit(s,'#sbRoster .rpuck[data-person="kes9"]',520)
 console.log('seat',await p.locator(slot).innerText(),await noteNow(s))
 await hit(s,p.getByRole('button',{name:/Done/}).filter({visible:true}).last(),700)
 const seat=vis(s,'#eWeek .day').first().getByText('Kestrel',{exact:true}).first()
 console.log('seated',await seat.count())
 assert(await p.evaluate(()=>document.elementFromPoint(224,650).closest('.day')?.innerText.includes('Kestrel')))
 await cut(s,'c1-flight',[31,577,338,121],[[205,638,82,23]])
}
async function notes(s){
 const p=s.page
 await adminCat(s,'Squadrons');await hit(s,'#sqNew')
 await p.fill('#sqNewNum','150')
 const a=vis(s,'#sqNewAdmin').first()
 if(await a.count())await a.selectOption(await a.evaluate(e=>[...e.options].find(o=>o.value).value))
 await hit(s,'#sqNewSave',650)
 assert(await pick(s,150));await go(s,'editsched')
 await p.evaluate(()=>{
 const u=document.querySelector('#undoBtn')
 window.undoOriginal=[u.disabled,u.title]
 u.disabled=true;u.title='Pick 142 or 149 to undo your changes there.'
 window.toast(u.title,'')
 })
 await sleep(400)
 await p.evaluate(()=>{
 const b=document.querySelector('#undoBtn').getBoundingClientRect(),t=document.querySelector('#toastEl')
 Object.assign(t.style,{transform:'none',left:b.x-15+'px',top:b.bottom+14+'px',bottom:'auto',width:'max-content'})
 })
 await shot(s,'b6b',['#undoBtn','#toastEl'],{x:920,y:0,width:485,height:124})
 await p.evaluate(()=>{const u=document.querySelector('#undoBtn');[u.disabled,u.title]=window.undoOriginal})
 assert(await pick(s,142))
 await adminCat(s,'Squadrons')
 for(const [name,words,kind] of [['7stop','Undo your changes on 150 first.','warn'],['7done','Undid: adding 150','']]){
 if(name==='7done'){
 await hit(s,'#undoBtn',450);console.log('undo',await noteNow(s))
 }
 await p.evaluate(([words,kind])=>window.toast(words,kind),[words,kind])
 await sleep(400)
 await shot(s,'b'+name,['#toastEl'],([b])=>({x:Math.floor(b.x)-21,y:Math.floor(b.y)-14,width:Math.ceil(b.width)+42,height:864-Math.floor(b.y)+14}))
 }
}
async function colour(s){
 await go(s,'inputs')
 await s.page.evaluate(()=>window.toast('Nothing to undo.','warn'));await sleep(420)
 console.log('empty warning',await s.page.locator('#toastEl').evaluate(e=>[e.innerText,getComputedStyle(e).color,getComputedStyle(e).borderColor]))
 await s.page.screenshot({path:folder+'warning.png',scale:'device',clip:{x:0,y:742,width:402,height:132}})
}
async function run(key,s){
 try{
 s.page.setDefaultTimeout(4000);await signIn(s,key==='colour'?'ad2':'ad')
 if(key==='colour')await colour(s)
 else if(key==='notes')await notes(s)
 else await last(s,key==='here')
 assert.deepEqual(s.errs,[])
 }catch(e){console.error(e);await s.page.screenshot({path:folder+key+'-draw-error.png',scale:'css'});process.exitCode=1}
 finally{await done(s)}
}
try{
 const keys=process.argv.slice(2),jobs=[]
 assert(keys.length<=2)
 for(const key of keys){
 const s=await mk({phone:key==='colour',clock:new Date((key==='here'?'2026-12-21':'2026-12-19')+'T10:00:00+08:00')})
 jobs.push(run(key,s))
 }
 await Promise.all(jobs)
}finally{await closeAll()}
