import {cases} from './words.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const stats=JSON.parse(fs.readFileSync('results.json'))
const latest=JSON.parse(fs.readFileSync('current.json'))
const template=fs.readFileSync('../index-r3.html','utf8')
const start=template.slice(0,template.indexOf('</style>'))
const end=template.slice(template.indexOf('</main>'))
const extra=`
body{line-height:1.48}
main{max-width:1220px;padding:18px 16px 64px}
nav{border-block:1px solid var(--edge);margin-top:10px}
nav a{display:flex;align-items:baseline;gap:12px;padding:9px 4px;text-decoration:none;color:var(--ink)}
nav a+a{border-top:1px solid var(--edge)}
nav a strong{flex:1;font-size:16px}
nav b,nav em,a{color:var(--cyan);font-style:normal;font-weight:650;text-underline-offset:3px}
nav a:hover strong,nav a:focus-visible strong{text-decoration:underline;text-underline-offset:4px}
nav b{font-variant-numeric:tabular-nums}
a:focus-visible{outline:2px solid var(--cyan)}
section{margin-top:26px;padding-top:18px;border-top:1px solid var(--edge);scroll-margin-top:0}
.head{flex-wrap:wrap}
h2{flex:1;min-width:min(320px,100%);font-size:21px}
h3{font-size:17px;margin:18px 0 8px;line-height:1.4}
p{margin:6px 0 12px;text-wrap:pretty}
.sub{font-size:14px;color:var(--ink2)}
.pair,.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:10px auto}
[data-viewing=phone] .pair,[data-viewing=phone] .choices{max-width:840px}
.slot{display:flex;flex-direction:column;justify-content:flex-start;gap:8px;min-width:0}
.slot p{margin:0}
.choice{border:1px solid var(--edge);border-radius:12px;padding:12px;background:var(--panel);min-width:0}
.choice h3{display:flex;align-items:baseline;gap:9px;margin:0 0 8px}
.choice h3 b{font-size:18px;color:var(--cyan)}
.choice figure+figure,.slot figure+figure{margin-top:10px}
figure{width:100%;max-width:574px;margin:0 auto;min-width:0;border-radius:8px}
figure.phone{max-width:390px}
figure[hidden],[hidden]{display:none!important}
figcaption{font-size:14px;padding:6px 10px;justify-content:space-between;gap:4px}
figure p{font-size:14px;margin:0}
.tag{font-size:12px}
.t-drawn{background:#303944;color:#e2ebf2}
.modes{flex:none}
.modes button{min-height:36px}
.bar{gap:10px}
.bar span{flex:1}
.bar button{padding:8px 12px}
.back{display:block;width:fit-content;margin:12px 0 0 auto;font-size:14px}
details{margin-top:12px}
summary{cursor:pointer;font-weight:650;color:var(--cyan);padding:8px 0}
summary:focus-visible{outline:2px solid var(--cyan)}
.way{font-weight:700}
.call{font-weight:600;margin:4px 0}
.choice .call{font-size:15px;margin-bottom:10px}
.stack{display:grid;align-content:start;gap:10px}
.jump{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px;margin:8px 0 16px}
.jump a{padding-block:3px}
.compact{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
.compact h2{min-width:0;flex:none}
.compact span.answer{padding:5px 10px;border:1px solid var(--edge);border-radius:6px}
.case h3{margin:0;flex:1;min-width:220px}
.case .head{align-items:baseline}
.case{margin-top:18px;padding-top:15px}
.case h3 b{color:var(--cyan);padding-right:7px}
.bar #zoom{color:white;background:#283543}
@media(max-width:739px){
 main{padding:12px 8px 40px}
 h1{margin:0;font-size:19px}
 h2{font-size:18px}
 nav a{display:grid;grid-template-columns:24px 1fr;gap:1px 6px;padding:7px 0}
 nav em{grid-column:2;font-size:14px}
 nav a strong{font-size:15px}
 .pair,.choices{grid-template-columns:1fr;gap:12px}
 .choice{padding:10px 5px}
 .choice h3,.choice>p{margin-inline:5px}
 .head{padding:0;gap:5px}
 .modes button{font-size:14px;min-height:36px}
 .bar{font-size:12px}
 .bar button{font-size:14px;padding:9px}
 .compact{gap:7px}
 .compact h2{width:100%}
 .slot{gap:7px}
}
</style></head><body><main id="top" data-viewing="phone">`
const menu='<div class="modes"><button type="button" data-view="phone" aria-pressed="true">Phone</button><button type="button" data-view="desktop" aria-pressed="false">Desktop</button></div>'
const back='<a class="back" href="#top">Back to the two questions ↑</a>'
const phone='phone', desktop='desktop'
function pic(key,title,caption='',devices=[phone,desktop]){
 const real=key.endsWith('-today')||key.startsWith('grid-')||key==='tall-am'
 return devices.map(d=>{
  const path=(fs.existsSync('now-'+key+'-'+d+'.png')?'now-':'')+key+'-'+d+'.png'
  const data=fs.readFileSync(path),w=data.readUInt32BE(16),h=data.readUInt32BE(20)
  const id=key.split('-')[0], sample=latest[id+'-'+d]
  // Compare both views from the bottom edge, keeping all of the sheet in view.
  let display=h/2
  if(sample){
    const heights=sample.frames.filter(f=>f.variant!=='two').map(f=>f.after.sheet[3])
    display=id.startsWith('calendar') ? latest['calendarbalance-'+d].frames[0].photo.clip.height : Math.ceil(Math.max(sample.today.sheet[3],...heights))+12
  }
  const fit=display>=h/2?'contain':'cover'
  const phrase=typeof caption==='function'?caption(d):caption
  const who=real?'Real app':'Drawing on the real app'
  const lab=d==='phone'?'Phone':'Desktop'
  return `<figure class="${d}" data-device="${lab}" ${d==='desktop'?'hidden':''}>
   <figcaption><strong>${title}</strong><span class="tag ${real?'t-real':'t-drawn'}">${who}</span></figcaption>
   <button type="button"><img style="aspect-ratio:${w}/${display*2};object-fit:${fit};object-position:50% 100%" src="r4/${path}" width="${w}" height="${h}" alt="${lab} · ${title}. ${phrase}"></button>
   ${phrase?'<p>'+phrase+'</p>':''}</figure>`
 }).join('')
}
const frame=(id,v,d)=>stats[id+'-'+d].frames.find(f=>f.variant===v)
const rise=(id,v,d)=>Math.abs(frame(id,v,d).change.duration).toFixed(1)
const gap=(id,v,d)=>Math.round(frame(id,v,d).after.note.gap)
const pair=(a,b)=>'<div class="pair"><div class="slot">'+a+'</div><div class="slot">'+b+'</div></div>'
const option=(letter,title,inside)=>`<div class="choice"><h3><b>${letter}</b> ${title}</h3>${inside}</div>`
const choices=(a,b)=>'<div class="choices">'+a+b+'</div>'
const openQ=(n,title,when)=>`<section id="q${n}"><div class="head"><h2><span class="qnum">Q${n}</span> ${title}</h2>${menu}</div><p>${when}</p>`
const closeQ=back+'</section>'
const index=[
 ['Where should the warning go if CL would fall below zero?','Astra suggests A · Chat suggests B'],
 ['Name the refused leave now?','B · Add LL'],
 ['Where do the old remarks and file go?','B · Show them above the new bid'],
 ['Whose name goes in the note for two people?','A · Only the person losing a bid'],
 ['Keep everything else as drawn?','A · Yes']
]
let page=start+extra+'<h1>Replacing a refused bid · Two questions</h1><nav>'+index.slice(3).map(([q,a],i)=>`<a href="#q${i+4}"><b>Q${i+4}</b><strong>${q}</strong><em>Suggested: ${a} ↓</em></a>`).join('')+'</nav>'
page+='<p class="sub">Yellow marks this round’s changes. A dashed outline shows where to look or tap. Tap any picture to enlarge it.</p>'
page+='<div class="jump"><a href="#examples">All 13 examples ↓</a><a href="#separate">AM and Whole day ↓</a><a href="#balance">CL with the calendar open ↓</a><a href="#tall">Tall phone window ↓</a></div>'
page+=openQ(4,'Whose name should the note show for two people?', 'Saber (admin) wants to place leave for Piston (member) and Ranger (member) on Tuesday. Only Ranger (member) has a refused LL.')
page+=pair(pic('grid-group','1 · Select both rows for Tue 10 Feb',d=>d==='phone'?'Hold the empty day until it lights up, then drag down to the crossed-out LL.':'Drag from the empty day to the crossed-out LL.'),pic('group-today','2 · Check the two names','Today both names appear at the top. There is no replacement note.'))
page+='<p class="call">Astra suggests A. Both names are already at the top. Only one bid will go.</p>'
page+=choices(option('A','Name only who loses a bid',pic('group-standard','Before tapping CL','Suggested: Name only Ranger (member) in the note.')),option('B','One line per person',pic('group-lines','Before tapping CL','Suggested: Also say that Piston (member) has no refused bid.')))
page+='<h3>When both CL balances would fall to −1</h3>'
page+=pair(pic('groupbalance-today','3 · Tap CL once','Today the warning names both people because both balances would fall below zero.'),'<p>Both balances still need to be shown. A names both balances together. B gives each person a separate line.</p><p>The second tap places CL for both. Only the refused LL goes.</p>')
for(const loc of ['A']){
 page+='<h3>One warning above Whole day</h3>'
 page+=choices(...['','lines'].map(prefix=>option(prefix?'B':'A',prefix?'One line per person':'One warning for both',pic('groupbalance-'+prefix+loc,'After tapping CL',d=>'Suggested: '+(prefix?'Give each balance its own line.':'Name both balances together and say whose LL goes.')+(loc==='B'?' Duration rises '+rise('groupbalance',prefix+loc,d)+' px.':'')))))
}
page+=closeQ+'<section id="q5"><div class="compact"><h2><span class="qnum">Q5</span> Keep everything else as drawn?</h2><span class="answer"><b>A</b> · Yes (suggested)</span><span class="answer"><b>B</b> · Say what to change</span><a href="#examples">See all 13 examples ↓</a></div></section>'
const prose={
 open:'Show the note before the first tap on a leave button.',
 morning:'An AM bid replaces the whole refused day.',
 separate:'No note. LL still appears at the start of the Placed line. The AM bid and refused PM can stand together.',
 overlap:'The note appears above Whole day. Only the part above it rises.',
 admin:'The note also applies if a Delete posting stops Auto-approve. The new bid stays pending and still replaces the refusal.',
 document:'Keep the old remark and file separate. The new bid starts empty.',
 all:'The new bid covers Monday, Tuesday and Wednesday.',
 tuesday:'Show “till 10 Feb” for Tuesday alone. Monday and Wednesday stay refused.',
 skip:'No note. The whole-day bid skips Tuesday, so the refused LL (PM) stays.',
 reach:'The PM bid now reaches Tuesday afternoon. The approved OL (AM) stays.',
 balance:'One more tap places CL and replaces the refused LL.',
 group:'Name only the member whose refusal goes. A drag without a window shows no note.',
 groupbalance:'One more tap places CL for both and replaces only the refused LL.'
}
page+='<section id="examples"><h2>All 13 examples</h2><p>With no note, there’s no space left for one. When it appears, the window grows upwards. Whole day, AM, PM and the leave buttons stay put. Only a balance below zero needs a second tap here.</p><p class="sub">The leave comes first in the Placed line. On a day with two entries, each line would also show its half, such as LL (AM). Today a new bid can sit beside the refusal. OIL means earned time off.</p>'
page+='<div class="jump">'+[['open','One day'],['separate','AM or Whole day'],['admin','Auto-approve'],['document','Remarks and file'],['all','Three days'],['skip','Pick a range'],['balance','Below zero'],['group','Two people'],['tall','Tall window']].map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join('')+'</div></section>'
for(const [id,n,title,note,today] of cases){
 const combined=id.endsWith('balance')
 page+='<section class="case" id="'+id+'"><div class="head"><h3><b>'+n+'</b> '+title+'</h3>'+menu+'</div>'
 const now=pic(id+'-today','Today',today)
 if(combined){
  page+=pair(now,pic(id+'-A','One warning above Whole day','Suggested: '+prose[id]))
  if(id==='balance'){
   page+='<h3>With Pick a range open</h3><p>Ranger (member) opens the calendar, keeps Tuesday selected and taps CL once.</p>'
   page+=pair(pic('calendar-standard','Before tapping CL','Suggested: Keep the note above Whole day.'),pic('calendarbalance-A','After tapping CL',d=>'Suggested: One warning takes its place. The leave buttons are '+gap('calendarbalance','A',d)+' px below it. CL stays put.'))
  }
 }else if(id==='document'){
  page+=pair(now,pic('document-one','The new bid starts empty','Suggested: Tap the paperclip to see the invitation. Only the new bid has an empty Remarks box and Add.'))
  page+='<p>“Wedding” and the invitation are read only. The drawing keeps “till 10 Feb” ticked because he picked Tuesday, just as on a fresh bid. If he taps LL without adding anything, the new bid has no remark or file. One Undo brings back the refused bid with both.</p>'
 }else page+=pair(now,pic(id+'-standard',note?'With the note':'No note','Suggested: '+prose[id]))
 page+=back+'</section>'
}
const tall=stats.tall
page+='<section id="tall"><h2>When the window reaches its limit on a phone</h2><p>Ranger (member) has typed a long remark for 9–11 Feb with the calendar open. Only Tuesday afternoon has a refused LL. He switches from AM to Whole day.</p>'
page+=pair(pic('tall-am','AM · Tap Whole day','The window has reached its limit. The manning line is still visible.',[phone]),pic('tall-full','Whole day · The note appears','Suggested: Scroll the contents up '+(tall.full.scroll[0]-tall.am.scroll[0])+' px inside the window. The manning line slips out of sight. Duration and the leave buttons stay put.',[phone]))
page+=back+'</section>'
const foot=end.slice(0,end.indexOf('<script>')).replace('<button id="ovclose"', '<button id="zoom" type="button">Zoom in</button><button id="ovclose"')
page+=foot+`<script>
const main=document.querySelector('main'),ov=document.getElementById('ov'),large=document.getElementById('ovimg'),closeBtn=document.getElementById('ovclose'),wrap=large.parentElement,zoom=document.getElementById('zoom')
function select(device){
 main.dataset.viewing=device
 document.querySelectorAll('.modes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===device)))
 document.querySelectorAll('figure').forEach(g=>g.hidden=!g.closest('#tall')&&!g.classList.contains(device))
}
document.querySelectorAll('.modes button').forEach(b=>b.onclick=()=>{
 const top=b.getBoundingClientRect().top
 select(b.dataset.view)
 scrollBy(0,b.getBoundingClientRect().top-top)
})
let opener
document.querySelectorAll('figure button').forEach(b=>b.onclick=()=>{
 opener=b
 const img=b.firstElementChild,f=b.closest('figure')
 document.getElementById('ovcap').textContent=f.dataset.device+' · '+f.querySelector('strong').innerText+' · '+f.querySelector('.tag').innerText
 large.src=img.src;large.alt=img.alt
 large.classList.remove('large');zoom.textContent='Zoom in'
 large.style.setProperty('--zoom',Math.max(img.naturalWidth,innerWidth*1.3)+'px')
 ov.classList.add('on');document.body.style.overflow='hidden';main.inert=true
 wrap.scrollTo(0,0);closeBtn.focus({preventScroll:true})
})
function scale(x,y){
 if(large.classList.toggle('large')){
   wrap.scrollTo(x*large.clientWidth-wrap.clientWidth/2,y*large.clientHeight-wrap.clientHeight/2)
   zoom.textContent='Zoom out'
 }else{wrap.scrollTo(0,0);zoom.textContent='Zoom in'}
}
large.onclick=e=>{
 const r=large.getBoundingClientRect()
 scale((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
}
zoom.onclick=()=>scale(.5,.5)
function shut(){
 ov.classList.remove('on');main.inert=false;large.removeAttribute('src')
 document.body.style.overflow='';opener.focus({preventScroll:true})
}
closeBtn.onclick=shut
document.addEventListener('keydown',e=>{
 if(!ov.classList.contains('on'))return
 if(e.key==='Escape')shut()
 if(e.key==='Tab'){e.preventDefault();(document.activeElement===closeBtn?zoom:closeBtn).focus()}
})
</script></body></html>`
assert(!/I[’']d|D[0-9]{4}/.test(page))
for(const d of [phone,desktop]){
 for(const [id,,,note] of cases){
   const s=latest[id+'-'+d]||stats[id+'-'+d]
   assert.equal(s.frames[0].text,note)
   for(const f of s.frames){
    assert.equal(f.change.leave,0)
    assert.equal(f.change.bottom,0)
    if(!f.below)assert.equal(f.change.duration,0)
    if(id==='skip'&&f.variant==='standard')assert.deepEqual(f.after,s.today)
   }
 }
}
fs.writeFileSync('../index.html',page)
