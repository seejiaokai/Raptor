
import {cases} from './words.mjs'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))

const latest=JSON.parse(fs.readFileSync('current.json'))
const stats=latest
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
nav a,nav a strong{font-size:15px}
nav a span:last-child{margin-left:auto}
nav a:hover,nav a:focus-visible{background:var(--panel)}
nav b{min-width:30px}
nav a .arrow{font-weight:600;color:var(--cyan)}
nav a{padding-block:10px}
nav.answered{margin-top:4px}
.answered a{color:var(--ink2);font-weight:450}.short{display:none}
@media(max-width:739px){.answered .long{display:none}.answered .short{display:inline}.answered a{font-size:14px;font-weight:400}}
.answered a b{color:var(--ink)}
nav a em{white-space:nowrap}
h1{font-size:24px}
h1+h3{margin-top:8px}
h2 .qnum{flex:none}
.choice h3{align-items:baseline}
@media(min-width:740px){.choice h3{min-height:52px}.pair figcaption,.choices figcaption{min-height:65px;align-content:center}.pair .slot figure,.choices figure{flex:1}.pair .slot figure p,.choices figure p{margin-top:auto}.pair .slot{align-self:stretch}}
#both .pair .slot{align-self:start}
@media(min-width:1000px){.choice h3{min-height:auto}.choices figcaption{min-height:42px}}
h3 small{font-size:14px;font-weight:500;color:var(--ink2)}
.jump a{padding-block:6px}
.t-real,.t-drawn{font-weight:600}
.qintro{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.qintro p{flex:1 1 290px}
.qintro figure{flex:1 1 320px}
#q5 .compact h2{flex:1 1 330px}
.side{max-width:780px}
@media(max-width:739px){
 h1{font-size:20px}
 nav a{display:flex;gap:6px;font-size:14px;align-items:baseline}
 nav a b{min-width:23px}
 nav a strong{font-size:14px}
 nav a em{font-size:14px}
 nav a span:last-child{flex-shrink:0}
 .bar span{min-width:0}
 .head{align-items:stretch}
 .modes{align-self:flex-start}
 h2{min-width:0}
}
</style></head><body><main id="top" data-viewing="phone">`
const menu='<div class="modes"><button type="button" data-view="phone" aria-pressed="true">Phone</button><button type="button" data-view="desktop" aria-pressed="false">Desktop</button></div>'
const back='<a class="back" href="#top">Back to the two questions ↑</a>'
const phone='phone', desktop='desktop'
function pic(key,title,caption='',devices=[phone,desktop]){
 const real=key.endsWith('-today')||key.startsWith('grid-')||key==='tall-am'
 return devices.map(d=>{
  const path='now-'+key+'-'+d+'.png'
  const data=fs.readFileSync(path),w=data.readUInt32BE(16),h=data.readUInt32BE(20)
  const phrase=typeof caption==='function'?caption(d):caption
  const who=real?'Real app':key==='two-lines'?'Astra’s drawing from the app':'Astra’s drawing on the app'
  const lab=d==='phone'?'Phone':'Desktop'
  return `<figure class="${d}" data-device="${lab}" ${d==='desktop'?'hidden':''}>
   <figcaption><strong>${title}</strong><span class="tag ${real?'t-real':'t-drawn'}">${who}</span></figcaption>
   <button type="button"><img src="r5/${path}" width="${w}" height="${h}" alt="${lab} · ${title}. ${phrase}"></button>
   ${phrase?'<p>'+phrase+'</p>':''}</figure>`
 }).join('')
}
const gap=(id,d)=>Math.round(stats[id+'-'+d].after.note.gap)
const pair=(a,b)=>'<div class="pair"><div class="slot">'+a+'</div><div class="slot">'+b+'</div></div>'
const option=(letter,title,inside)=>`<div class="choice"><h3><b>${letter}</b> ${title}</h3>${inside}</div>`
const choices=(a,b)=>'<div class="choices">'+a+b+'</div>'
const openQ=(n,title,when)=>`<section id="q${n}"><div class="head"><h2><span class="qnum">Q${n}</span> ${title}</h2>${menu}</div><p>${when}</p>`
const closeQ=back+'</section>'
let page=start+extra+`<h1>Replacing a refused bid</h1>
<h3>Open questions · Astra’s suggestions</h3>
<nav>
<a href="#q6"><b>Q6</b><strong>Just one half day?</strong><em>A · Show AM or PM ↓</em></a>
<a href="#q5"><b>Q5</b><strong>Keep the rest as drawn?</strong><em>A · Yes ↓</em></a>
</nav>
<h3>Answered</h3>
<nav class="answered">
<a href="#balance"><b>Q1</b><span class="long">The note sits above Whole day. A combined warning takes its place if the balance would drop below zero.</span><span class="short">Note or combined warning above Whole day.</span><span class="arrow">↓</span></a>
<a href="#both"><b>Q2</b><span class="long">Every Placed line starts with the leave. With two entries, it also shows AM or PM.</span><span class="short">Each Placed line starts with the leave.</span><span class="arrow">↓</span></a>
<a href="#document"><b>Q3</b><span class="long">The refused bid’s remark and file share one read-only line. The boxes below are for the new bid.</span><span class="short">Old remark & file read-only together · New bid boxes</span><span class="arrow">↓</span></a>
<a href="#group"><b>Q4</b><span class="long">The note names only people whose refused bids are replaced.</span><span class="short">Name only those whose refused bid is replaced.</span><span class="arrow">↓</span></a>
</nav>
<p class="sub">Tap a picture to enlarge it. Dashed outlines show where to look. Yellow marks what’s new.</p>
<div class="jump"><a href="#examples">All 13 examples ↓</a><a href="#separate">AM and Whole day ↓</a><a href="#calendar">Range calendar ↓</a><a href="#tall">Tall phone window ↓</a></div>`
page+=openQ(6,'Show AM or PM when there’s only one entry?', 'Ranger (member) wants Tuesday morning off. Saber (admin) refused his afternoon LL for that day. It’s the only entry.')
page+='<div class="qintro">'+pic('grid-half','1 · Tap Tue 10 Feb','The crossed-out LL in the bottom half is the refused afternoon bid.')+'</div>'
page+=pair(pic('first-today','2 · Tap AM','The window opens with Whole day selected.'),pic('separate-today','3 · Check the Placed line','AM is now selected for the new bid. The line says who refused the old bid, but leaves out which half it covered.'))
page+='<p class="call">A morning bid leaves the refused afternoon bid in place. Neither choice needs a replacement note.</p>'
page+=choices(option('A','Show the half on every half-day entry',pic('separate-A','LL (PM) · Placed …','Astra suggests A. You can see that PM was refused while AM is selected.')),option('B','Show the half only with two entries',pic('separate-B','LL · Placed …','Your earlier choice. With one entry, the Placed line says LL without PM.')))
page+='<p>For a whole day of LL, both choices show just LL. <a href="#overlap">See what happens if he picks Whole day.</a></p>'+closeQ
page+='<section id="q5"><div class="compact"><h2><span class="qnum">Q5</span> Keep everything else as drawn?</h2><span class="answer"><b>A</b> · Yes (Astra’s suggestion)</span><span class="answer"><b>B</b> · Say what to change</span><a href="#examples">See all 13 examples ↓</a></div></section>'
page+='<section id="both"><div class="head"><h2>Q2 · Two entries on Tue 10 Feb</h2>'+menu+'</div><p>Ranger (member) opens Tuesday. Saber (admin) approved his morning LL and refused his afternoon LL.</p>'
page+=pair(pic('two-today','Today · The day’s list','The list already shows AM and PM beside the two LL boxes.'),pic('two-lines','Bid window · Both Placed lines','The drawing shows just the two Placed lines. Each starts with LL and its half. The day’s list stays as it is.'))
page+=back+'</section>'
const prose={
 open:'Show the note before the first tap on a leave button.',
 morning:'An AM bid replaces the whole refused day.',
 separate:'No note. LL still appears at the start of the Placed line. The AM bid and refused PM can stand together.',
 overlap:'The note appears above Whole day. Only the part above it rises.',
 admin:'With Auto-approve on, the note says what placing leave will replace. If a posting out prevents approval, the bid stays pending and still replaces the refusal.',
 document:'Keep the old remark and file separate. The new bid starts empty.',
 all:'The new bid covers Monday, Tuesday and Wednesday.',
 tuesday:'Show “till 10 Feb” for Tuesday alone. Monday and Wednesday stay refused.',
 skip:'No note. The whole-day bid skips Tuesday, so the refused LL (PM) stays.',
 reach:'The PM bid now reaches Tuesday afternoon. The approved OL (AM) stays.',
 balance:'One more tap places CL and replaces the refused LL.',
 group:'Only the person whose refused bid is replaced appears in the note.',
 groupbalance:'One more tap places CL for both and replaces only the refused LL.'
}
page+='<section id="examples"><h2>All 13 examples</h2><p>With no note, there’s no space left for one. When it appears, the window grows upwards. Whole day, AM, PM and the leave buttons stay put. Only a balance below zero needs a second tap here.</p><p class="sub">Each Placed line starts with its leave. Examples 3a and 3b show both Q6 choices. OIL means earned time off.</p>'
page+='<div class="jump">'+[['open','One day'],['separate','AM or Whole day'],['admin','Auto-approve'],['document','Remarks and file'],['all','Three days'],['skip','Pick a range'],['balance','Below zero'],['group','Two people'],['tall','Tall window']].map(([id,name])=>'<a href="#'+id+'">'+name+'</a>').join('')+'</div></section>'
for(const [id,n,title,note,today] of cases){
 const combined=id.endsWith('balance')
 page+='<section class="case" id="'+id+'"><div class="head"><h3><b>'+n+'</b> '+title+'</h3>'+menu+'</div>'
 if(id==='balance')page+='<p>Before he taps CL, the note sits above Whole day. The first tap adds the balance to that note. <a href="#open">See the note before the tap.</a></p>'
 if(id==='group')page+=pic('grid-group','Select both rows for Tuesday',d=>d==='phone'?'Hold the empty day and drag down to the crossed-out LL.':'Drag down from the empty day to the crossed-out LL.')
 const now=pic(id+'-today','Today',today)
 if(['separate','overlap'].includes(id)){
  const am=id==='separate'
  page+='<p>'+ (am?'AM covers different hours. No note appears, and the window stays the same height as today.':'Whole day includes the refused afternoon. Both choices now show a note above Whole day.')+'</p>'
  page+=now
  page+=choices(option('A','Q6 · Always show the half',pic(id+'-A','LL (PM) · Placed …','Astra suggests A. '+(am?'PM still shows beside LL.':'The Placed line and the note both say PM.'))),option('B','Q6 · Only with two entries',pic(id+'-B','LL · Placed …',am?'AM is selected. The Placed line leaves out PM.':'Only the note says PM.')))
 }else if(combined){
  page+=pair(now,pic(id+'-A','One warning above Whole day',prose[id]))
  if(id==='balance'){
   page+='<p>On the phone, the combined warning sits about '+gap('balance','phone')+' px above the first row of leave buttons, or about '+gap('calendarbalance','phone')+' px with the range calendar open. CL is in the second row.</p><h3 id="calendar">With Pick a range open</h3><p>Ranger (member) opens the calendar, keeps Tuesday selected and taps CL once.</p>'
   page+=pair(pic('calendar-standard','Before tapping CL','The note stays above Whole day.'),pic('calendarbalance-A','After tapping CL','One warning takes the note’s place. CL stays put.'))
  }
 }else if(id==='document'){
  page+=pair(now,pic('document-one','The new bid starts empty','“Wedding” and the file are read only. Remarks and Add are empty for the new bid. “till 10 Feb” starts ticked, just as on any new bid.'))
  page+='<p>The paperclip opens the invitation. If he taps LL without adding anything, the new bid has no remark or file. One Undo brings back the refused bid with both.</p>'
 }else page+=pair(now,pic(id+'-standard',note?'With the note':'No note',prose[id]))
 page+=back+'</section>'
}
const tall=stats.tall
page+='<section id="tall"><h2>When the window reaches its limit on a phone</h2><p>Ranger (member) has typed a long remark for 9–11 Feb with the calendar open. Only Tuesday afternoon has a refused LL. He switches from AM to Whole day.</p>'
page+=pair(pic('tall-am','AM · Tap Whole day','The window has reached its limit. The manning line is still visible.',[phone]),pic('tall-full','Whole day · The note appears','Astra suggests scrolling the contents up '+(tall.full.scroll[0]-tall.am.scroll[0])+' px inside the window. The manning line slips out of sight. Duration and the leave buttons stay put.',[phone]))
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

