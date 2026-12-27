import * as h from './a2-lib.mjs'
import {createInterface} from 'node:readline'
import {writeFileSync,appendFileSync} from 'node:fs'
const {say,OUT,sleep}=h
say('a2-walk v2',process.pid,process.env.SC_DOWNLOAD)
let s,p,n=0,file,prev={},downloads=[]
const d=OUT+'/'
const one=q=>q.startsWith('=')?p.getByText(q.slice(1),{exact:true}).filter({visible:true}):p.locator(q).filter({visible:true})
const read=async(q='body')=> (await one(q).allInnerTexts()).join(' ').replace(/\s+/g,' ')
async function start(clock){
 if(s) await h.done(s)
 s=await h.mk({clock:clock?new Date(clock):null}); p=s.page;p.setDefaultTimeout(4500)
 const capture=async(f,source)=>{
  say(source,f.suggestedFilename());if(downloads.includes(f))return
  downloads.push(f);file=d+'chart'+downloads.length+'-'+f.suggestedFilename()
  await f.saveAs(file);say('saved',file)
 }
 s.ctx.on('download',f=>capture(f,'context download'))
 p.on('download',f=>capture(f,'page download'))
 say(await p.evaluate(()=>[new Date().toString(),innerWidth,innerHeight,devicePixelRatio,typeof showSaveFilePicker,document.scripts[0]?.src]))
}
async function snap(tag){
 await sleep(380)
 const name=String(++n).padStart(3,'0')+'-'+tag.replace(/[^a-zA-Z0-9-]/g,'').slice(0,36)
 await p.screenshot({path:d+name+'.png',scale:'css',timeout:10000})
 const b=await read(),note=await h.noteNow(s)
 writeFileSync(d+name+'.txt',b)
 say(name,await h.barSq(s),await h.badge(s),note,b.slice(0,105))
}
async function act(line){
 const [op,...args]=line.split(' '),q=args.join(' '),[a,b]=q.split('~')
 const loc=()=>one(a)
 switch(op){
 case 'new': await start(q); break
 case 'next': await s.ctx.clock.fastForward(Number(q)*86400000);say(await p.evaluate(()=>new Date().toString()));break
 case 'load': await p.reload({waitUntil:'domcontentloaded'});await sleep(1500);if(await one('#luser').count())s.who=null;break
 case 'as': if(s.who)await h.signOut(s);await h.signIn(s,q);if(!await one('#logout,#logoutBtn,#topnav a').count())throw Error('check sign-in');break
 case 'out':await h.signOut(s);break
 case 'login':await one('#luser').fill(q);await one('#lpass').fill(h.PASS[q]||'x');await one('#loginForm button[type=submit]').click();await sleep(1300); if(!await one('#luser').count())s.who=q;break
 case 'go':await h.go(s,q);break
 case 'users':if(!await h.users(s))throw Error('no Users');break
 case 'pick':if(!await h.pick(s,q)||await h.barSq(s)!==q)throw Error('check picker');break
 case 'bell':await h.bellOpen(s);say(await read('[data-testid="bell-list"]'));break
 case 'shut':await h.bellClose(s);break
 case 'find':await h.find(s,q);break
 case 'row':await h.rowTap(s,a,b||'p');break
 case 'click':case 'export':{
  say('press',q,(await read(a)).slice(0,90))
  const before=downloads.length
  await loc().click()
  if(op==='export'){await snap('exportPress');for(let i=0;i<60&&downloads.length===before;i++)await sleep(500);say('downloads',downloads.length,await read('dialog,[role=dialog]'))}
  break}
 case 'fill':await loc().fill(b||'');say('value',await loc().inputValue());break
 case 'upload':await p.locator(a).setInputFiles(b?d+b:file);break
 case 'import':{
  const [choice]=await Promise.all([p.waitForEvent('filechooser',{timeout:6000}),loc().click()])
  say('File chosen',b?d+b:file)
  await choice.setFiles(b?d+b:file);await sleep(700);break}
 case 'double':await loc().dblclick();break
 case 'menus':say(await p.evaluate(()=>Array.from(document.querySelectorAll('select')).filter(e=>e.getBoundingClientRect().width>1).map(e=>[e.id,e.selectedOptions[0]?.text])));return
 case 'choose':await loc().selectOption({label:b});break
 case 'key':await p.keyboard.press(q);break
 case 'scroll':await loc().evaluate(e=>e.scrollIntoView({block:'center',inline:'center'}));break
 case 'hover':await loc().hover();break
 case 'wait':await sleep(Number(q));return
 case 'shot':break
 case 'check':if(!await loc().count()||b&&!((await read(a)).includes(b)))throw Error('check '+q);say('verified',q);return
 case 'read':say((await read(a||'body')).slice(0,Number(b)||2000));return
 case 'html':say(await loc().first().evaluate((e,n)=>e.outerHTML.slice(0,n),Number(b)||900));return
 case 'list':say((await loc().evaluateAll(els=>els.map(e=>[e.id||e.className,e.dataset.page,e.title,e.getAttribute('aria-label'),e.value,e.innerText?.trim().slice(0,45),e.disabled?'disabled':''].filter(Boolean).join('/')))).slice(0,Number(b)||60));return
 case 'keys':{
 const data=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>!(/auth|session|login|pass|credential|token/i.test(k))).map(k=>[k,localStorage.getItem(k)])))
 const keys=[...new Set([...Object.keys(prev),...Object.keys(data)])].filter(k=>data[k]!==prev[k])
 say('changes',keys.length,keys.slice(0,35));prev=data;return}
 case 'record':say(Object.entries(prev).filter(([k])=>new RegExp(a,'i').test(k)).slice(0,20).map(([k,v])=>[k,v.slice(0,Number(b)||180)]));return
 default:throw Error('unknown step '+line)
 }
 await snap(op+(op==='fill'?a:q))
}
let closing=false
async function end(){if(closing)return;closing=true;say('end',n,s?.errs);await h.closeAll();say('closed');process.exit()}
setTimeout(end,3400000)
process.on('SIGINT',end)
const rl=createInterface({input:process.stdin,terminal:false})
try{
 await start(process.argv[2]);await snap('start');say('READY')
 for await(const line of rl){
  if(line.trim()==='quit')break
  appendFileSync(d+'steps.txt',line+'\n')
  try{for(const step of line.split(';'))if(step.trim())await act(step.trim())}
  catch(e){say('STOP',e.message.slice(0,480));await snap('stop')}
  say('READY',n)
 }
}finally{await end()}
