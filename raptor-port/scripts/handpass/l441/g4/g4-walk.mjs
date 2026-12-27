import * as h from './g4-lib.mjs'
import {createInterface} from 'node:readline'
import {appendFileSync} from 'node:fs'
import assert from 'node:assert/strict'
h.say('G4 interactive walk v1')
const rl=createInterface({input:process.stdin,terminal:false})
let s,p,seq=0, scope='',last
const pause=h.sleep
function loc(q){
  const a=q.startsWith('@')?'[data-testid="'+q.slice(1)+'"]':q
  if(q.startsWith('='))return p.getByText(q.slice(1),{exact:true}).filter({visible:true})
  return h.vis(s,a)
}
const mark=async name=>{
 let id=String(++seq).padStart(3,'0')+'-'+name
 await h.shot(s,id)
 const top=await p.locator('#roleBadge:visible').allTextContents()
 h.say(id,top.join(''),await h.noteNow(s))
}
async function desc(q,limit=30){
 const rows=await loc(q).evaluateAll((es,n)=>es.slice(0,n).map(e=>{
 let tag=e.tagName.toLowerCase(),a=[e.id?'#'+e.id:'.'+String(e.className).split(' ')[0],...Object.entries(e.dataset).map(([k,v])=>k+'='+v),e.title,e.placeholder,e.disabled?'OFF':'',e.getAttribute('aria-pressed'),e.value,e.checked?'checked':'',e.tagName==='SELECT'?[...e.options].map(o=>o.text+'='+o.value).join(','):(e.innerText||'').trim().replace(/\s+/g,' ').slice(0,155)]
 return a.filter(Boolean).join(' ')
 }),limit)
 h.say('n',await loc(q).count(),rows.join('\n'))
}
async function cmd(c){
 const [v,...rest]=c.split(' '), q=rest.join(' '),[a,b]=q.split('~')
 if(v==='start'){
 if(s)await h.done(s)
 s=await h.mk({phone:q==='phone'});p=s.page;p.setDefaultTimeout(2400)
 h.say('bundle',await p.locator('script[src*="index-"]').getAttribute('src'));return
 }
 if(v==='login'||v==='reload'){
 if(v==='reload'){await p.reload();await loc('#luser').waitFor();s.who=null}
 if(s.who)await h.signOut(s)
 await h.signIn(s,q); await loc('#vWeek .day').first().waitFor()
 h.say('signed',await h.badge(s));return
 }
 if(v==='out')return h.signOut(s)
 if(v==='pick'){assert(await h.pick(s,q,{settle:620}));assert.equal(await h.barSq(s),q);return}
 if(v==='go'){await h.go(s,q);assert.equal(await h.curPage(s),q);return}
 if(v==='row'){await h.rowTap(s,q);const r=await h.openRow(s);h.say(r);assert.equal(r?.name,q);return}
 if(v==='menu'){await h.openPicker(s);h.say(await h.offered(s));return}
 if(v==='shot')return mark(q)
 if(v==='wait')return pause(+q)
 if(v==='key'){await p.keyboard.press(q);await pause(300);return}
 if(v==='list')return desc(a,+b||24)
 if(v==='text'){h.say((await loc(a).first().innerText()).slice(0,+b||720));return}
 if(v==='html'){h.say(await loc(a).first().evaluate((e,n)=>e.outerHTML.slice(0,n),+b||600));return}
 if(v==='has'){await loc(a).first().waitFor();if(b)assert((await loc(a).first().innerText()).includes(b));return}
 if(v==='count'){const n=await loc(a).count();h.say(a,n);if(b)assert.equal(n,+b);return}
 if(v==='bell'){await h.bellOpen(s);await mark(q);await desc('[data-testid="bell-list"] .bl-line',10);return}
 if(v==='closebell')return h.bellClose(s)
 if(v==='shotrow'){const el=loc(a).first();await el.scrollIntoViewIfNeeded();await pause(350);await mark(b);return}
 if(v==='set'){await loc(a).fill(b);return}
 if(v==='type'){await loc(a).click();await p.keyboard.press('Control+a');await p.keyboard.type(b);await p.keyboard.press('Tab');await pause(400);return}
 if(v==='select'){await loc(a).selectOption(b);await pause(350);return}
 if(v==='tap'||v==='click'){
 const l=loc(a);assert.equal(await l.count(),1,a);await l.scrollIntoViewIfNeeded()
 if(s.phone){await h.press(s,l,'tap-'+(++seq),620)}else {await l.click();await pause(+b||330)}
 return}
 if(v==='centre'){await loc(q).first().evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));await pause(500);return}
 if(v==='pages'){await desc('#topnav a[data-page],#drawerNav a[data-page]');return}
 throw Error('unknown '+v)
}
try{for await(const line of rl){
 if(line.trim()==='quit')break
 for(const c of line.trim().split(';').map(t=>t.trim()).filter(Boolean)){
 appendFileSync(h.OUT+'/steps.txt',c+'\n')
 try{await cmd(c)}catch(e){h.say('STOP',c,e.message.slice(0,400));if(p)await mark('stopped').catch(()=>{});break}
 }
 console.log('READY')
}}finally{await h.closeAll();rl.close();h.say('G4 closed')}
