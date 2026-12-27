import * as L from '../r375/rr-lib.mjs'
import fs from 'node:fs'
import path from 'node:path'
const version='G4 walk 18'
console.log(version)
const [run,list,mode]=process.argv.slice(2)
const root=process.argv[process.argv.indexOf('--out')+1]
if(!run.match(/^[a-z0-9]+$/)||fs.existsSync(path.join(root,run)))throw Error(run)
L.lot(run,version)
const {say,sleep,TT:T}=L, D={...L.DESK,w:1440,h:900}, P=L.PHONE
let s,b,p,phone,tag,step
const snap=async n=>L.shot(s,tag+'-'+n)
const loc=q=>typeof q==='string'?b.locator(q).filter({visible:true}).first():q
const btn=(t,scope='body')=>b.locator(scope+' button:visible').filter({hasText:t instanceof RegExp?t:new RegExp('^\\s*'+t+'\\s*$')}).first()
const geometry=async l=>l.evaluate(e=>{let {x,y,width:w,height:h}=e.getBoundingClientRect(),hit=document.elementFromPoint(x+w/2,y+h/2);return {x,y,w,h,inside:x>=0&&y>=0&&x+w<=innerWidth+.1&&y+h<=innerHeight+.1,hit:e.contains(hit),over:hit?.outerHTML.slice(0,88),disabled:e.disabled}})
async function target(q,n,scroll=false){
 let l=loc(q); await l.waitFor({timeout:3000}); let r=await geometry(l)
 if(!r.inside||!r.hit){
 say('before scroll',n,r);await snap(n+'-where')
 if(scroll){await l.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}));await sleep(450);r=await geometry(l)}
 }
 if(n.endsWith('12-31')&&phone&&scroll&&!r.hit){
 await l.evaluate(e=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.scrollWidth>p.clientWidth&&/auto|scroll/.test(getComputedStyle(p).overflowX)){p.scrollLeft=p.scrollWidth;break}});await sleep(650);r=await geometry(l)
 }
 say('target',n,r)
 if(!r.hit||!r.inside)throw Error('unreachable '+n)
 return r
}
async function tap(q,n,ms=450,scroll=false){step=n;let r=await target(q,n,scroll);await L.press(s,r,tag+'-'+n,ms)}
const t=(id,n=id,ms,scroll)=>tap(T(id),n,ms,scroll)
const show=q=>loc(q).isVisible()
const see=id=>show(T(id))
async function dump(scope='body',re='.',max=90){
 say('screen',await b.evaluate(([scope,re,max])=>[...document.querySelectorAll(scope)].flatMap(root=>[...root.querySelectorAll('button,a,input,select,textarea,[data-testid],[data-act],[role=button]')]).map(e=>{let r=e.getBoundingClientRect(),id=e.dataset.testid||e.id||e.className, v=e.tagName==='SELECT'?e.value:e.type==='password'?'':e.value||e.innerText||'';return (r.width>1&&r.height>1||e.type==='file')&&!/^(cell-|row-|day-|person-|req-|avail-)/.test(id)?[id,e.getAttribute('data-act'),e.getAttribute('data-page'),e.title,e.type,e.disabled?'OFF':'',v.trim().replace(/\s+/g,' ').slice(0,55)].filter(Boolean).join(':'):''}).filter(x=>x&&new RegExp(re,'i').test(x)).slice(-max),[scope,re,max]))
}
async function login(u,pw=L.PASSW[u]||'x'){
 await sleep(650);await b.fill('#luser',u);await b.fill('#lpass',pw);await tap('#loginForm button[type=submit]','in-'+u,1650);s.who=u
}
async function go(name){
 if(!await show('#topnav a[data-page="'+name+'"]')){await tap('#burger','menu');await tap('#drawerNav a[data-page="'+name+'"]',name,950)}
 else await tap('#topnav a[data-page="'+name+'"]',name,950)
 if(name==='leavewar')await sleep(950)
}
async function logout(){if(!await show('#logout')){await tap('#burger','out-menu');await tap('#drawerLogout','out',650)}else await tap('#logout','out',650)}
async function start(u='us',suffix='',clock='2026-01-05T09:00:00+08:00',share=false){
 if(!share)p=await L.profile({size:phone?P:D,clock:new Date(clock)})
 s=await L.win(p,suffix); b=s.page;const capture=b.screenshot.bind(b);b.screenshot=o=>capture({...o,scale:"css"});b.setDefaultTimeout(3600)
 if(u)await login(u)
}
const day=n=>typeof n==='string'?n:'2026-02-'+('0'+n).slice(-2)
const cell=(n=10,id='bane')=>T('cell-'+id+'-'+day(n))
async function war(){await go('leavewar');await t('month-FEB','feb',870)}
async function open(n=10,id='bane'){await tap(cell(n,id),id+'-'+day(n),720,true)}
async function data(n=10){
 let v=await b.evaluate(d=>Object.fromEntries(Object.entries(localStorage).filter(([k,v])=>k.startsWith('raptor:leavewar/')&&k.includes('rec:')&&v.includes(d)).map(([k,v])=>[k,JSON.parse(v)])),day(n));say('rec',v);return v
}
async function read(n){
 const f=await snap(n),a=await data(),z=await b.evaluate(()=>({words:[...document.querySelectorAll('textarea,input:not([type=hidden])')].filter(e=>e.getBoundingClientRect().width>1&&e.type!=='password').map(e=>e.value).slice(-8),text:document.body.innerText.slice(-480),toast:window.__a282notes?.slice(-2)}))
 L.row(tag+'-'+n,'RECORD',{a,z},[f])
}
async function tabs(){
 await start();await war();await open(9);await t('bid-LL');await data(9)
 const first=s
 await start('ad','','',true);await war()
 say('setup-control',await L.cellText(s,'bane',day(9)));await data(10);await open();await dump('body','bid|portion|cancel|refuse|approve|war-|period|post|input|role|bell');await t('bid-cancel')
 const second=s;s=first;b=s.page
 await open();await dump(T('bid-picker'));await b.locator(T('bid-remarks')).fill('Wedding');await t('bid-LL','first-tab',900);await read('write')
 s=second;b=s.page;await b.bringToFront();await sleep(2500);await read('other');await open();await read('other-open')
 await b.reload();await sleep(800);if(await show('#luser'))await login('ad')
 await war();await open();await read('reload')
 await t('bid-cancel');await dump('body','input|page-|bell|switch|role|view|period|bidding|war-|admin|schedule',38)
 await go('inputs');await dump('body','add|input|new|calendar|date|type|filter',30)
}

const key=async(k,n=k)=>{await b.keyboard.press(k);await snap(n+'-0');await sleep(450);await snap(n)}
const click=(re,n,scope)=>tap(btn(re,scope),n,500,true)
const undo=async()=>{if(phone&&await show('#icPopAdd'))await leavePage();await tap('#undoBtn','undo',670);await data()}
const redo=async()=>{await tap('#redoBtn','redo',670);await data()}
const other=async u=>{await logout();await sleep(900);await b.close();await start(u,'','',true);await war()}
const type=async(str='Dentist',q=T('bid-remarks'))=>{await target(q,'type');await loc(q).fill(str);await snap('typed')}
async function file(label='OLD ONE',q=T('bid-doc-row')+' button'){
 let buffer=Buffer.from(await b.evaluate(label=>{let c=document.createElement('canvas');c.width=320;c.height=170;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,320,170);g.fillStyle='blue';g.font='bold 38px Arial';g.fillText(label,28,97);return c.toDataURL().split(',')[1]},label),'base64')
 let fc=b.waitForEvent('filechooser',{timeout:4500}).catch(()=>null)
 await tap(q,'pick',250,true)
 let ch=await fc;if(!ch)throw Error('no chooser')
 await ch.setFiles({name:label+'.png',mimeType:'image/png',buffer})
 await sleep(660);await snap('picked')
}
async function probe(){
 await start();await war();await open();await type('Wedding');await file();await dump(T('bid-doc-row'));await t('bid-LL','request',1000)
 say('keys',await b.evaluate(()=>Object.entries(localStorage).filter(([k,v])=>k.includes('/rec:')||v.includes('Wedding')).sort((a,b)=>a[1].includes('Wedding')-b[1].includes('Wedding')).slice(-3).map(([k,v])=>[k,v.slice(Math.max(0,v.indexOf('Wedding')-190),Math.max(0,v.indexOf('Wedding'))+280)])))
 await other('ad');await open();await t('decide-refuse');await open();await dump(T('bid-picker'));await t('bid-more');await dump(T('bid-picker'),'post|move|delete|close|more|period')
}
const inputs=async()=>{await go('inputs');await dump('#page-inputs','.',22);say('input',await b.evaluate(()=>document.querySelector('#page-inputs')?.innerText.slice(0,280)))}
async function inp(){await start('ad');await inputs();await click(/^\+ Input/,'new','#page-inputs');await dump('body','.',30)}
async function hold(){
 await start('ad','?savefail');say('url',b.url());await war();await open();await t('bid-LL','save',1200);await logout();await dump('body','.',16)
 for(let [u,pw] of [['us','us'],['us','bad'],['zzg4','bad']]){
 if(!await show('#luser'))break
 await b.fill('#luser',u);await b.fill('#lpass',pw);if(!await loc('#loginForm button[type=submit]').isEnabled())break
 await tap('#loginForm button[type=submit]','attempt-'+u,1750);await read('result-'+u)
 if(await btn('Retry').isVisible()){await click('Retry','retry');await read('still')}
 }
}

const calendar=async(n=10)=>{await go('inputs');await dump('#page-inputs','next|month|today|arrow');await click('›','next','#page-inputs');await tap('[data-icday="'+day(n)+'"]','day');await dump('#page-inputs','add|input|new|close|medic|plus|\\+',15)}
async function form(){await start('ad');await calendar();await click(/Input/,'add','#page-inputs');await dump('body','leave|add |remarks|medical|input|start|end|date|save|picker|who|person|time|people|type:',30)}
async function refuse(n=10,id='bane'){await open(n,id);await t('decide-refuse','refuse',660);if(await see('bid-cancel'))await t('bid-cancel');await data(n)}
async function F(count=1,admin=false){
 await start();await war();await open();await type('Wedding');if(count)await file();if(count>1)await file('OLD TWO',T('bid-doc-row')+' .docbtn')
 await t('bid-LL','placed',750);await data();await other('ad');await refuse();if(!admin)await other('us')
}
const discard=async()=>{if(await btn('Discard').isVisible())await click('Discard','discard')}
async function close(){
 await F();for(let i of ['text','file','both','esc','logout']){
 await open();if(i==='text')await dump(T('bid-picker'),'doc|clip|refused|file|close|remark')
 if(i!=='file')await type();if(i!=='text')await file('NEW')
 if(i==='both')await L.press(s,{x:16,y:112,w:4,h:4},tag+'-outside',500)
 else if(i==='esc')await key('Escape')
 else if(i==='logout')await logout()
 else await t('bid-cancel',i+'-close')
 await read(i+'-question')
 if(i==='logout'&&await btn(/Keep editing/).isVisible()){await click(/Keep editing/,'keep');await read('kept');await logout()}
 await discard();await data()
 if(i==='logout'&&await show('#luser')){await login('ad');await war();await open();await read('next')}
 }
}
async function range(){
 await F(2,true);await open();await file('NEW');await tap('.docdel','remove');await dump(T('bid-picker'),'file|doc|refused|remove');await file('NEW');await t('span-range');await dump(T('bid-picker'),'range|date|span|11|delete|day|apply',22)
}
async function po(){await start('ad');await war();await open(9);await t('bid-more');await dump('#page-leavewar','post|menu|more|transfer|period');await click(/Post out/,'post');await dump('body','post|delete|sqn|transfer|outcome|move|keep|cancel',24)}

const showForm=async()=>{await dump('body','leave|add |remarks|medic|start|end|save|picker|who|person|time|people|type:|input-|edit-|from|until|till|date-|puck|:OL|:LL|:AM|:PM',36);say('last',await b.evaluate(()=>document.body.innerText.slice(-500)))}
async function fill(){await start('ad');await calendar();if(await btn(/^\s*[+＋]\s*Input/i).isVisible())await click(/^\s*[+＋]\s*Input/i,'add');await showForm()}
async function wrong(){await start('ad','?savefail');await war();await open();await t('bid-LL','save',800);await logout();for(let u of ['us','g4absent']){await login(u,'mistyped');await read('after-'+u);await dump('body','.',10);if(!await show('#luser')||!await loc('#loginForm button[type=submit]').isEnabled())break}}
async function admin(){await start('ad');await go('admin');await dump('#page-admin','user|account|sqn|transfer|switch|view|people|role|plan|ranger|access|add',24);await logout();await login('guest435','xx');await dump('body','.',14)}
async function pending(){await start();await war();await open();await t('bid-LL');await open();await type();await logout();await read('signed');if(await show('#luser')){await login('ad');await war();await open();await read('next-admin')}}

async function posting(move=false){
 await F(1,true)
 if(move){await open(6);await t('bid-LL');await data(6)}
 await open(9);await t('bid-more');await t('bid-postout');await t('po-delete');await dump(T('bid-picker'));await t('po-confirm','posted',480);await click('Delete','agree');await data()
 if(move){await open(6);await t('decide-shift');await open();if(await btn('Confirm').isVisible())await click('Confirm','confirm-move');await read('moved');await dump('#page-leavewar','move|shift|place|confirm',15);if(await btn(/^(Move here|Move)$/).isVisible())await click(/^(Move here|Move)$/,'here');await undo();await redo();await open();await read('end')}
 else {await open();await t('bid-LL');await read('new');if(!await see('bid-picker'))await open();await dump(T('bid-picker'),'approve|refuse|post|note|warn');if(await see('decide-approve'))await t('decide-approve');await read('direct');if(await see('bid-cancel'))await t('bid-cancel');await click(/Approvals/,'approvals');await dump('#page-leavewar','Ranger|approve all|Feb',16)}
}
const move=()=>posting(true)
async function dates(){await start('ad');await war();await t('open-chip');await dump('#page-leavewar','open|bid|clear|close|date|save|cancel|apply',20)}
async function dr(a=10,z=11){
 const [m,n]=await Promise.all([target(cell(a),'from'),target(cell(z),'to')]);let x=m.x+m.w/2,y=m.y+m.h/2
 await b.mouse.move(x,y);await b.mouse.down();await sleep(630);await b.mouse.move(n.x+n.w/2,y,{steps:9});await b.mouse.up();await snap('drag-0');await sleep(600);await snap('drag')
}
async function dragprobe(){await start();await war();await dr(9,11);await dump('#page-leavewar','pick|batch|range|drag|select|doc|remark|decide|cancel|file|:LL',22)}

const select=async (q,v)=>{let l=loc(q);await target(l,'select-'+v,true);let value=await l.evaluate((e,v)=>[...e.options].find(o=>o.value===v||o.text.trim()===v)?.value,v);if(!value)throw Error('no option '+v);try{await l.selectOption(value,{timeout:15000})}catch(e){if(!await l.evaluate((el,v)=>el.value===v,value))throw e;say("option took despite timeout",value)}await snap('select-'+v+'-0');await sleep(310);await snap('select-'+v)}
const add=async(n=10,who,what='OL')=>{await calendar(n);await tap('#icPopAdd','new');if(who)await select('#inpEditPerson',who);if(what!=='OL')await select('#inpEditType',what)}
const save=async()=>{await tap('#inpEditSave','save-input',640,true);await dump('body','document|attach|without|later|anyway|continue|sure|cancel|add file|blocked',7)}
async function several(){await start('ad');await add(9,'Ranger');await click('Several people','several');await dump('#page-inputs','Cinch|Ranger|pp-|inpEdit|puck',26);await dump('body','Cinch|pp-|inpEdit|puck',12);await click('Cinch','cinch');await save()}
async function custom(){await start();await add();await click(/custom/i,'custom');await dump('body','inpEdit|inped-|:text|:time|:tel',18);say('options',await loc('#inpEditType').evaluate(e=>[...e.options].map(o=>[o.value,o.text])));await click('AM','am');await save();await read('filed')}
async function applicant(){await start('guest435');await dump('body');say('choices',await b.evaluate(()=>[...document.querySelectorAll('select[id^=acc]')].map(e=>[e.id,[...e.options].map(o=>o.text)])));await b.fill('#accCs','Pebble');await b.fill('#accIni','PB');for(let q of ['#accSqn','#accSeat','#accCat'])if(await show(q)&&!await loc(q).inputValue())await loc(q).selectOption({index:1});await tap('#accSend','ask',900);await read('waiting')}
async function delrange(){
 await F(2,true);for(let x of ['cancel','delete']){
 await open();await file('NEW');await tap('.docdel','remove');await file('NEW');await t('span-range');await t('span-day-2026-02-11','through',440,true)
 if(x==='cancel'){await t('bid-cancel');await discard();await data();continue}
 await t('bid-clear','delete',420,true);if(await see('bid-clear'))await t('bid-clear','sure',570,true);await discard();await data();await data(11);await undo();await open();await t('bid-refused-docs','originals',850);await dump('body','doc|file|next|photo|OLD',12);await tap('#docViewNext','nextdoc',860);await read('second')
 }
}

const half=async()=>{await F(0,true);await open();await t('portion-am');await t('bid-approve-tick');await t('bid-LL');await data();await open();await dump('#page-leavewar','list|pending|refuse|delete|cancel|close|approve|bid-placed',19)}
async function batch(){
 await start();await war();await dr(9,11);await type('Wedding',T('sel-remarks'));await file('OLD ONE',T('sel-doc-row')+' .docbtn');await t('sel-LL');await data()
 await other('ad');await dr(9,11);await dump(T('select-sheet'),'approve|refuse|move|delete|word|note|remark|document');await click(/Refuse/,'refuse3',T('select-sheet'));await data();if(await see('sel-cancel'))await t('sel-cancel')
 for(let u of ['ad','us']){
 if(u==='us')await other(u)
 for(let act of ['blank','cancel','words',...(u==='ad'?['approve','move']:[])]){
 await dr();await dump(T('select-sheet'),'approve|refuse|move|delete|word|note|remark|document')
 if(act!=='blank')await type('Dentist',T('sel-remarks'))
 if(act==='cancel'){await file('NEW',T('sel-doc-row')+' .docbtn');await t('sel-cancel');await discard();await data();continue}
 if(act==='approve'||act==='move'){let q=btn(act==='move'?/Move/:/Approve/,T('select-sheet'));if(await q.isVisible()&&await q.isEnabled())await tap(q,act);else {await snap('unavailable-'+act);await t('sel-cancel');await discard();continue}}
 else await t('sel-OL',u+act,750)
 await data(9);await data();await data(11)
 if(act==='move'){await read('moving');break}
 if(await see('sel-cancel'))await t('sel-cancel')
 await open();await read(u+'-'+act);if(await see('bid-cancel'))await t('bid-cancel');else await key('Escape')
 await undo();await data(9);await data(11);await open();await read('back');await key('Escape')
 }
 }
}
const closed=async()=>{await t('open-chip');await click(/^feb$/i,'shut',T('open-dates'));await dump(T('open-dates'),'line|od-|close',12);await t('open-dates-close')}
async function shut(){await F(0,true);await closed();await other('us');await open();await dump('#page-leavewar','closed|remark|cancel|close|delete|document',12);await key('Escape');await add(10,null,'LL');await save();await read('filed')}

async function board(){await start('ad');await war();say('periods',await loc(T('war-picker')).innerText());if(phone)await tap('#burger','drawer');await dump('body','switch to|member view|switchrole|rolebadge|sqn',12);await click(/Switch to the member view|SABER/i,'role',phone?'#drawer':'header').catch(async()=>{if(!phone)await tap('#roleBadge','member');else await click(/Switch to the member view/i,'member')});await open();await read('member');await dump('#page-leavewar','bid-|close|decide|role',12)}
const signkeys=async()=>{
 let dest=phone?'burger':'logout'
 for(let i=0;i<85;i++){await b.keyboard.press('Shift+Tab');if(await b.evaluate(id=>document.activeElement.id===id,dest)){await snap('reached');await key('Enter','activate');if(phone&&await show('#drawerLogout'))await tap('#drawerLogout','signout');return}}
 await snap('notreached');throw Error('no keyboard route')
}
async function keys(){await F();await open();await type();await file('NEW');await signkeys();await read('asked');if(await btn(/Keep editing/).isVisible()){await click(/Keep editing/,'keep');await read('kept');await signkeys();await discard();await read('out');if(await show('#luser')){await otherFromOut('ad');await open();await read('next')}}}
const otherFromOut=async u=>{await sleep(800);await b.close();await start(u,'','',true);await war()}
async function pressout(){await start();await war();await open();await t('bid-LL');await open();await type();await signkeys();await read('sign');if(await show('#luser')){await otherFromOut('ad');await open();await read('next')}}
async function adminmenu(){await start('ad');await go('admin');if(phone)await click(/Users/,'users','#page-admin');await tap('[title="Change Ranger"]','ranger',480,true);await dump('body','post out|transfer|grant|view |plan |enabled|disabled|active|switch off|access|149|archive',15)}
async function newgroup(){await start('ad');await add(9,'Ranger');await click(/several people/i,'several');await tap(b.locator('.pp-puck:visible').filter({hasText:/Cinch/}).first(),'pick-cinch',530,true);await save();await read('group');await dump('body','document|attach|skip|continue|anyway|later|without|confirm',8)}

const submit=async()=>{await save();if(await btn(/^\s*No document\s*$/i).isVisible())await click(/^No document$/i,'nodoc');await data();await snap('saved')}
const pick=async name=>tap(b.locator('.pp-puck:visible').filter({hasText:new RegExp(name)}).first(),'pick-'+name,350,true)
const edit=async(name='Ranger')=>{await dump('#page-inputs','idy-|edit input|edit this|Ranger|Cinch',7);await tap(b.locator('#page-inputs').getByText(new RegExp(name)).filter({visible:true}).last(),'edit',540,true);await dump('body','inpEdit|pp-several|:10$|split|delete this',14)}
const chooseDate=async n=>tap(b.locator('body').getByText(String(n),{exact:true}).filter({visible:true}).last(),'date'+n,480,true)
async function adminBid(name='Ranger',part='',note,doc=false,ref=true,n=10){
 let id=await L.gridPid(s,name);await open(n,id);let on=await loc(T('bid-approve-tick')).evaluate(e=>e.outerHTML.slice(0,250));say('auto',on)
 if(/(?:checked|pressed)="true"|class="[^"]* on\b/.test(on))await t('bid-approve-tick')
 if(part)await t('portion-'+part);if(note)await type(note);if(doc)await file(name)
 await t('bid-LL','bid-'+name);await data(n);if(ref)await refuse(n,id)
}
async function group(kind='pair'){
 await start('ad');await war();await adminBid()
 let pair=kind==='pair',name=pair?'Cinch':'Piston'
 if(pair){await adminBid(name,'am','Cinch AM',true);await adminBid(name,'pm','Cinch PM',true,false)}
 else {await adminBid(name);await adminBid('Blade')}
 await add(9,'Ranger');await click(/Several people/i,'several');await pick(name);await submit();await edit();await pick(name);if(!pair)await pick('Blade');await chooseDate(10);await submit();await read('moved');await undo();await read('restored');await redo();await read('again')
 await b.reload();await sleep(1650);if(await show('#luser'))await login('ad');await war();await read('reload');if(pair)await open(10,await L.gridPid(s,'Cinch'));else await open(10,await L.gridPid(s,'Blade'));await read('check')
}
const swap=()=>group('swap')
async function medical(){await F();await add(10,null,'ATT C');await click('AM','morning');await submit();await read('medical');await leavePage();await other('ad');await open();await read('clash');await dump('#page-leavewar','list|clash|refuse|approve|delete|medical|ATT C|pending',15)}
async function closedFile(){await F(1,true);await closed();await other('us');await open();await key('Escape');await add(10,null,'LL');await submit();await read('new');await edit();await click(/^\s*Delete\s*$/i,'delete');if(await btn(/sure|^delete$/i).isVisible())await click(/sure|^delete$/i,'confirm');await read('gone');await leavePage();await war();await read('grid');await tap('#notifyBell','bell');await read('messages')}

const part=async(code,scope='body')=>click(new RegExp('^'+code+'$','i'),code,scope)
async function mixed(n=10){
 await open(n);await t('portion-pm');await type('Wedding');await t('bid-LL');await other('ad');await refuse(n);await other('us');await open(n);await t('portion-am');await t('bid-LL');await data(n)
}
const inbox=async()=>{await tap('#notifyBell','bell');await read('notice');await key('Escape')}
async function halves(){
 await start();await war();await mixed();await other('ad');await closed();await other('us');await open();await read('both');await key('Escape')
 for(let x of ['whole','AM','PM']){
 if(x==='whole')await add()
 else {if(!await show('#icPopAdd'))await tap('[data-icday="2026-02-10"]','day');await tap('#icPopAdd','new');await part(x)}
 await submit();await read(x);await undo();await read(x+'back');await redo();await read(x+'repeat');await undo()
 }
}
async function amend(){
 await start();await war();await open();await t('portion-pm');await type('Refused PM');await t('bid-LL');await other('ad');await refuse();await add(10,'Ranger','LL');await part('AM');await submit()
 for(let mode of ['remark','file','all','PM']){
 await edit()
 if(mode==='remark')await type('Change A','#inpEditRmk')
 if(mode==='file')await file('AM ONLY','.docbtn')
 if(mode==='all')await click(/^all day$/i,'allday')
 if(mode==='PM')await part('PM')
 await submit();await read(mode);if(mode==='all'){await undo();if(!await show('#icPopAdd'))await tap('[data-icday="2026-02-10"]','reopen')}
 }
}
async function midnight(held=false){
 await start('us','','2026-02-10T23:58:40+08:00');await war();await open();await type('Wedding');await file();await t('bid-LL');await other('ad');await refuse();await other('us');await open();await t('bid-OL');await data()
 if(held){await open(11);await type('After midnight')}
 const wait=await b.evaluate(()=>+new Date('2026-02-11T00:00:03+08:00')-Date.now());say('midnight ms',wait)
 await read('before');if(wait<0||wait>100000)throw Error('missed midnight');await sleep(wait);await read('after');if(held)await key('Escape')
 await undo();await read('undid');if(await loc('#redoBtn').isEnabled()){await redo();await read('redid')}await open();await read('expired')
}
const held=()=>midnight(true)
async function conflict(stay=false,med=false){
 await start('ad');await war();let name=stay?'Ranger':'Cinch'
 await adminBid(stay?'Cinch':'Ranger')
 await add(10,name,med?'ATT C':'LL');await submit();await read('conflict')
 await key('Escape');await tap('[data-icday="2026-02-09"]','mon');await tap('#icPopAdd','new');await select('#inpEditPerson','Ranger');await click(/Several people/i,'several');await pick('Cinch');await submit();await edit();await pick('Cinch');await chooseDate(10);await submit();await read('result')
}
const stays=()=>conflict(true),medout=()=>conflict(false,true),medin=()=>conflict(true,true)

async function approvePost(){
 await start('ad');await war();await adminBid();await open();await t('decide-approve');await data();if(await see('bid-cancel'))await t('bid-cancel')
 await open(9);await t('bid-more');await t('bid-postout');await t('po-delete');await t('po-confirm');await click('Delete','agreed');await undo();await redo();await read('post-redo');await open();await read('final')
}
const leavePage=async()=>{if(await show('#icPopAdd'))await key('Escape','close-day')}
async function approvals(){
 await posting();let row=b.locator(T('appr-line-bane')).filter({hasText:/10 Feb/}).first();await tap(row.locator('button:visible').filter({hasText:/Approve/}).first(),'try-one',750,true);await read('one');await click(/Approve all/i,'arm');await sleep(800);await dump('#page-leavewar','approve all|confirm|sure',6)
 await click(/tap again|approve all|confirm|sure/i,'all');await read('many')
}
async function view(){
 await adminmenu();await click('View','grant','#page-admin');await click('Save','saved','#page-admin');await other('us');await tap('#sqnMenuBtn','schedules');await dump('body','149|squadron|view only',10);await click(/149/,'other');await snap('other-war');await open(10,'stiff');await read('other-row')
}
async function suspend(){
 await adminmenu();await click('Suspend','suspend','#page-admin');await dump('#page-admin','suspend|resume|confirm|sure',8)
 if(await btn(/sure|suspend /i,'#page-admin').isVisible())await click(/sure|suspend /i,'sure','#page-admin');await logout();await sleep(800);await b.close();await start('ad','?savefail','',true);await war();await open();await t('bid-LL');await logout();await login('us');await read('warning')
}
async function waitwarn(){await applicant();await click('Sign out','signout');await sleep(1000);await b.close();await start('ad','?savefail','',true);await war();await open();await t('bid-LL');await logout();await login('guest435','x');await read('warning')}
async function overnight(){
 await start('ad');await war();await t('month-DEC','dec',840)
 for(let date of ['2026-12-31','2027-01-01']){
 if(date.startsWith('2027')){await select(T('war-picker'),'y2027');await sleep(900);await t('month-JAN')}
 await adminBid('Ranger','am','morning',false,true,date);await adminBid('Ranger','pm','afternoon',false,false,date);await open(date);await dump('#page-leavewar','list|refuse|approve|delete|cancel|PM|pending',14);if(await see('decide-refuse'))await t('decide-refuse');else if(await btn(/^Refuse$/i).isVisible())await click(/^Refuse$/i,'refused-pm');await data(date);await key('Escape')
 }
 await go('inputs');for(let i=0;i<11;i++)await tap('#icNext','next',240);await tap('[data-icday="2026-12-31"]','dec31');await tap('#icPopAdd','new');await select('#inpEditPerson','Ranger');await click(/custom/i,'custom')
 await type('18:00','#inpEditStart');await type('06:00','#inpEditEnd');await submit();await data('2026-12-31');await data('2027-01-01');await read('filed');if(await show('#inpEditSave'))return;await leavePage();await go('leavewar');await undo();await data('2026-12-31');await data('2027-01-01')
}

async function journey(){
 await start();await war();await open();await t('bid-LL');await open();await dump(T('bid-picker'),'Delete|clear|withdraw');await click(/Delete|Withdraw/i,'withdraw',T('bid-picker'));if(await see('bid-clear'))await t('bid-clear');await data();await open();await type('Wedding');await file();await t('bid-LL')
 await other('ad');await open();await t('decide-approve');if(await see('bid-cancel'))await t('bid-cancel');await undo();await redo();await undo();await refuse()
 await other('us');await inbox();await open();await t('bid-refused-docs','view',920);await tap('#docViewDone','done');await t('bid-OL');await read('replacement');await undo();await open();await t('bid-refused-docs','again',850);await tap('#docViewDone','done');await t('bid-cancel');await redo();await read('end');await other('ad');await read('asadmin');say('handoff undo',await loc('#undoBtn').isEnabled());await open();await read('asadmin2')
}
async function phoneout(){
 await F();await open();await type();await file('NEW')
 if(phone){await tap('#burger','menu1');await click('Keep editing','keep');await read('kept');await tap('#burger','menu2');await discard();await read('discarded');if(await show('#drawerLogout'))await tap('#drawerLogout','finished');else await logout()}
 else {let q=await geometry(loc('#logout'));say('actual logout point',q);await L.press(s,q,tag+'-outside',550);await read('outside');if(await btn('Keep editing').isVisible()){await click('Keep editing','keep');await read('kept');await L.press(s,q,tag+'-outside2',530);await discard();await read('discarded');if(await show('#logout'))await logout()}}
 if(await show('#luser')){await otherFromOut('ad');await open();await read('clean')}
}
async function dragout(){
 await start();await war();await dr();await type('Dentist',T('sel-remarks'));await file('NEW',T('sel-doc-row')+' .docbtn');let q=await geometry(loc(phone?'#burger':'#logout'));say('actual signout point',q);await L.press(s,q,tag+'-sign',680);await read('dragout');await discard();if(phone&&await show('#drawerLogout'))await tap('#drawerLogout','out');await read('ended')
}
async function later(){
 await start('ad');await war();await adminBid('Ranger','','Wedding',true,true,20);await open(15);await t('bid-more');await t('bid-postout');await t('po-confirm');await read('overseas');await add(20,'Ranger');await submit();await data(20);await read('posted');await undo();await data(20);await read('restorer')
}
async function meeting(){
 await start('ad');await war();for(let name of ['Ranger','Piston','Blade'])await adminBid(name)
 await add(9,'Ranger','Meeting');await click(/Several people/i,'many');await pick('Piston');await submit();if(await btn('Later').isVisible())await click('Later','later');await edit();await pick('Piston');await pick('Blade');await select('#inpEditType','OL');await chooseDate(10);await submit();await read('retyped');await undo();await read('back')
}
async function expire(mix=false){
 await start('us','','2026-02-10T23:58:10+08:00');await war();await open();if(mix)await t('portion-pm');await type('Wedding');await file();await t('bid-LL');await other('ad');await refuse();await other('us');await open()
 if(mix){await t('portion-am');await t('bid-LL');await open();await dump('#page-leavewar','daylist|pending|delete|pick|OL|add bid|new bid',13);if(!await see('bid-OL')){await key('Escape');await dr(10,11);await t('sel-OL')}else await t('bid-OL')}
 else await t('bid-OL')
 await data();if(mix){await open(9);await read('held')}
 let ms=await b.evaluate(()=>+new Date('2026-02-11T00:00:03+08:00')-Date.now());say('midnight ms',ms);await read('before');if(ms<0||ms>118000)throw Error('missed midnight');await sleep(ms);await read('after');if(mix)await key('Escape');await undo();await read('undid');if(await loc('#redoBtn').isEnabled()){await redo();await read('redid')}await open();await read('expired')
}
const expires=()=>expire(true)

async function history(){
 await closedFile();await key('Escape');await logout();await sleep(1050);await b.close();await start('ad','','',true);await dump('body','week|changes|history|jump to|calendar|next week',15);say('week',await b.evaluate(()=>document.body.innerText.slice(0,330)))
 let next=b.locator('button[title*="Next week" i]:visible').first()
 if(await next.isVisible())for(let i=0;i<5;i++)await tap(next,'week',850)
 await dump('body','changes|history|jump to|calendar',9)
 let clock=b.locator('button[title*="changes" i]:visible,button[title*="history" i]:visible').first()
 if(await clock.isVisible()){await tap(clock,'log');await read('history');await dump('body','change|history|pending|who|item',12)}
}
async function ownplan(){await start('ad');await war();await tap('#sqnMenuBtn','sqns');await dump('body','149|squadron|view only',10);await click(/149/,'149');await read('plan');await dump('#page-leavewar','war-picker|period|grid|bid dates|new period|month-FEB|open-chip',9)}
async function files(){
 await start();await war();await open();await type('Wedding');await file('TOKEN A');await t('bid-LL');await open();await tap('.docopen','local',850);await read('before');await key('Escape');if(await see('bid-cancel'))await t('bid-cancel');await other('ad');await refuse();await open();await t('bid-refused-docs','reloadfile',1000);await read('readfile');await key('Escape');if(await see('bid-cancel'))await t('bid-cancel')
 await other('us');await open();await type('Fresh');await file('TOKEN B');await t('bid-OL');await read('newbid');await undo();await open();await t('bid-refused-docs','restored',800);await read('old');await key('Escape');if(await see('bid-cancel'))await t('bid-cancel');await redo();await open();await tap('.docopen','newdoc',800);await read('reopened')
}
async function split(){
 await start('ad');await war();await adminBid('Ranger','pm','refused PM');await add(10,'Ranger','LL');await part('AM');await click(/Several people/i,'many');await pick('Cinch');await submit();await edit();await dump('body','split|alone|person only|separate|remove from|only me|only for',12);await pick('Cinch');await submit();await read('split')
}

async function switchUnit(){
 await start('ad');await war();await adminBid('Ranger','','Home marker',false,false);await tap('#sqnMenuBtn','sqns');await click(/149/,'149');await sleep(740);await t('month-FEB');await read('away');say('other unit undo',await loc('#undoBtn').isEnabled())
 if(await loc('#undoBtn').isEnabled())await undo()
 let id=await L.gridPid(s,'Kestrel');await open(10,id);await type('Away marker');await t('bid-LL');await data()
 if(await see('bid-cancel'))await t('bid-cancel')
 await open(10,id);if(await see('decide-refuse'))await t('decide-refuse');if(await see('bid-cancel'))await t('bid-cancel')
 await read('away-write');await tap('#sqnMenuBtn','switch');await click(/142/,'142');await sleep(800);await read('home')
 if(await loc('#undoBtn').isEnabled()){await undo();await read('home-undo')}
 await logout();await otherFromOut('us');await read('handover');say('new undo',await loc('#undoBtn').isEnabled())
}
async function heldforms(){
 await start('ad');await war();await adminBid('Ranger','am','AM note');await adminBid('Ranger','pm','PM note',false,false);await open();await type('This half',T('daylist-sheet')+' textarea');await snap('day-draft');await tryBar();await data()
}
const tryBar=async()=>{let r=await geometry(loc(phone?'#burger':'#logout'));say('signout point',r);await L.press(s,r,tag+'-hit',550);await read('tried');if(await show('#drawerLogout'))await tap('#drawerLogout','out');await read('outcome')}
async function halfClosed(){
 await start();await war();await open();await type('Pending');await t('bid-LL');await other('ad');await closed();await other('us');await open();await dump('#page-leavewar','closed|textarea|remark|delete|withdraw',11);if(await show('#page-leavewar textarea')){await type('New words','#page-leavewar textarea');await tryBar()}
}
async function approvalRedo(){
 await start('ad');await war();await adminBid('Ranger','','First',false,false);await open();await t('decide-approve');if(await see('bid-cancel'))await t('bid-cancel');await open(9);await t('bid-more');await t('bid-postout');await t('po-delete');await t('po-confirm');await click('Delete','agreed');await undo();await redo();await read('tried')
}

async function schedule(){
 await start('ad');await dump('header','.',38);say('clock controls',await b.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.offsetWidth&&e.getBoundingClientRect().y<120).slice(0,35).map(e=>[e.id,e.className,e.title,e.ariaLabel,e.innerText.slice(0,20)])))
 await tap('.wk-cal','date');await dump('body','date|month|previous|earlier|prev|July|2026|calendar',24)
}
async function planprobe(){
 await adminmenu();say('account choices',await b.evaluate(()=>[...document.querySelectorAll('#page-admin select')].filter(e=>e.offsetWidth).map(e=>[e.id,[...e.options].map(o=>o.text)])));await dump('#page-admin','admin|view|plan|save|transfer|grant',14)
}
async function postdel(){
 await start('ad');await war();await adminBid('Ranger','','Wedding',true,true,20);await open(15);await t('bid-more');await t('bid-postout');await t('po-delete');await t('po-confirm');await click('Delete','agreed');await read('posted');await add(20,'Ranger');await submit();await data(20);await read('save20');if(!await show('#inpEditSave')){await undo();await data(20);await read('undo20')}else await key('Escape')
}
async function liveout(){
 await start();await war();await open();await t('bid-LL');await open();await type();await tryBar();if(await show('#logout'))await logout();if(await show('#luser')){await otherFromOut('ad');await open();await read('by')}
}

async function trail(){
 await closedFile();await key('Escape');await logout();await sleep(1050);await b.close();await start('ad','','',true)
 if(phone)await tap('#burger','drawer')
 await tap(b.locator('a:visible').filter({hasText:/Edit Schedule/i}).first(),'editor',1000)
 await dump('body','changes|history|week|Jump to a date|lock week',18)
 await tap('[title="Jump to a date"]','calendar')
 for(let i=0;i<5;i++)await tap(b.locator('button:visible').filter({hasText:/^‹$/}).last(),'prev',360)
 await t('wcal-day-2026-02-10','feb10',1000);await read('tue')
 let clk=b.locator('button[title*="changes" i]:visible,button[title*="history" i]:visible,button[aria-label*="history" i]:visible,button[aria-label*="changes" i]:visible,button[id*="hist" i]:visible').first()
 await tap(clk,'clock',850);await read('entries');await dump('body','history|changes|item|edit log|refused|replaced|pending',16)
 let edits=btn(/All changes/i)
 if(await edits.isVisible()){await tap(edits,'history');await read('edits')}
}
async function grant(){
 await adminmenu();await select('#accEdRole','Admin');await click('Plan','plan','#page-admin');await tap('#accEdSave','grant',900,true);await other('us');await tap('#sqnMenuBtn','schedules');await click(/149/,'away');await sleep(950);await t('month-FEB');await read('other');await adminBid('Kestrel','','Other unit only');await read('refused');await undo();await read('restored')
}
async function memberbatch(){
 await start();await war();await dr(9,11);await type('Wedding',T('sel-remarks'));await file('OLD ONE',T('sel-doc-row')+' .docbtn');await t('sel-LL');await data()
 await other('ad');await dr(9,11);await click(/Refuse/,'refuse3',T('select-sheet'));if(await see('sel-cancel'))await t('sel-cancel');await other('us')
 for(let a of ['empty','typed']){
 await dr();if(a==='typed')await type('Dentist',T('sel-remarks'));await t('sel-OL',a,700);await data(9);await data(11);await open();await read(a+'placed');await t('bid-cancel');await undo();await open();await read(a+'back');await t('bid-cancel')
 }
}

async function monday(act='place',admin=false){
 await start();await war();await dr(9,11);await type('Wedding',T('sel-remarks'));await file('OLD ONE',T('sel-doc-row')+' .docbtn');await t('sel-LL')
 await other('ad');await dr(9,11);await click(/Refuse/,'refuse3',T('select-sheet'));if(await see('sel-cancel'))await t('sel-cancel');if(!admin)await other('us')
 await open(9);await read('before');await data(9);await key('Escape');await dr();await type('Dentist',T('sel-remarks'));if(act==='cancel')await file('NEW',T('sel-doc-row')+' .docbtn');await snap('two')
 if(act==='place')await t('sel-OL');else if(act==='approve')await click(/Approve/,'approve',T('select-sheet'));else if(act==='cancel')await t('sel-cancel');else {await click(/Move/,'move',T('select-sheet'));await open(16);if(await btn('Confirm').isVisible())await click('Confirm','confirm')}
 await data(9);await data(11);await read('after');if(await see('sel-cancel'))await t('sel-cancel');await open(9);await read('monday');await data(9);await key('Escape');if(act!=='cancel'){let dest=act==='move'?16:10;await open(dest);await read('destination');await data(dest);await data(dest+1)}
}
const cancelpair=()=>monday('cancel',true), movepair=()=>monday('move',true)

async function across(){
 await start('ad');await war();await adminBid('Ranger','','Wedding',false,true,20);await open(15);await t('bid-more');await t('bid-postout');await t('po-delete');await t('po-confirm');await click('Delete','agreed');await data(20);await add(14,'Ranger');await chooseDate(14);await chooseDate(20);await read('span');await submit();await read('across');await data(20);if(!await show('#inpEditSave')){await undo();await read('restored');await data(20)}
}
async function viewer(){
 await adminmenu();await click('View','grant','#page-admin');await tap('#accEdSave','saved',600,true);await other('us');await tap('#sqnMenuBtn','schedules');await click(/149/,'other');await sleep(780);await go('leavewar');await read('left');await t('month-FEB');await open();await read('mine')
}

const okpair=()=>monday('approve',true), placepair=()=>monday('place',true)
async function demote(){
 await start('ad');await war();await adminBid('Ranger','','Only admin');await read('first')
 if(phone){await tap('#burger','drawer');await click(/Switch to the member view|SABER/i,'role','#drawer')}else await tap('#roleBadge','role')
 await read('member');say('member undo',await loc('#undoBtn').isEnabled());if(await loc('#undoBtn').isEnabled())await undo();await read('after')
}

const jobs={tabs,probe,inp,hold,form,close,range,po,fill,wrong,admin,pending,posting,move,dates,dragprobe,several,custom,applicant,delrange,batch,half,shut,newgroup,keys,pressout,adminmenu,board,group,swap,medical,closedFile,amend,halves,midnight,held,conflict,stays,medout,medin,approvePost,approvals,view,suspend,waitwarn,overnight,journey,phoneout,dragout,later,meeting,expire,expires,history,ownplan,files,split,switchUnit,heldforms,halfClosed,approvalRedo,schedule,planprobe,postdel,liveout,trail,grant,memberbatch,monday,cancelpair,movepair,across,viewer,okpair,placepair,demote}
for(const job of list.split(','))for(const size of mode){phone=size==='p';tag=size+'-'+job
 try{await jobs[job]()}catch(e){say('STOP',step,String(e.stack).slice(0,550));if(b&&!b.isClosed()){await snap('stop').catch(()=>{});await dump('body','.',32).catch(()=>{})}}
 finally{if(p)await p.ctx.close()}
}
await L.finish()
