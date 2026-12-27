import fs from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {cases} from '../r5/words.mjs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const old=fs.readFileSync('../index-r5.html','utf8')
const stats=JSON.parse(fs.readFileSync('../r5/current.json'))
const now=JSON.parse(fs.readFileSync('current.json'))
const menu=old.match(/<div class="modes">.*?<\/div>/)[0]
const back='<a class="back" href="#top">All six questions ↑</a>'
const end=back+'</section>'
let page=old.slice(0,old.indexOf('</style>'))+`
nav.index a{display:grid;grid-template-columns:28px 1fr auto;gap:8px;align-items:center;min-height:43px;padding:8px}
nav.index em{grid-column:auto}
nav.index strong{font-weight:600}
nav.index span{color:var(--ink2);font-weight:500;font-variant-numeric:tabular-nums}
nav.index a b{min-width:0}nav.index a span{white-space:nowrap}
nav.index a:nth-child(3){border-top:2px solid var(--edge)}
nav.index a:last-child{border-bottom:none}
nav.index .brief{display:none}
header{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:3px 18px}
header p{margin:0;font-size:15px;color:var(--ink2)}
section.question{padding-top:20px;margin:24px auto 0}
section.question .head{align-items:center;gap:10px}
section.question h2{display:block;flex-basis:440px;min-width:0}
.qnum{background:none;color:var(--ink2);font-size:inherit;display:inline;padding:0 5px 0 0}
.status{font-weight:650;font-size:16px;white-space:nowrap}
.status.done,.chosen .verdict{color:var(--on);background:var(--cyan);border-radius:6px;padding:4px 9px}
.status.open{border:1px solid var(--edge);padding:4px 10px;border-radius:6px}
.choice{display:flex;flex-direction:column;gap:10px;padding:12px}
.choice h3{margin:0;font-size:16px;min-height:0;display:grid;grid-template-columns:auto 1fr auto;align-items:baseline}
.choice h3 b{font-size:17px;color:var(--ink)}
.verdict{font-weight:600;color:var(--ink2);font-size:14px}
.chosen{border-color:var(--cyan)}
.choices .choice figure,.pair .slot figure{flex:none}
.choice figure+figure,.slot figure+figure{margin-top:0}
figure p,.slot figure p,.choice figure p{margin:0}
.choice .pair{width:100%;margin:0}
.choice.wide{grid-column:1/-1}
.pair figcaption,.choices figcaption{min-height:0}
figcaption strong{font-weight:600}
.choices,.pair{margin-block:14px;align-items:start}
.choices{align-items:stretch}
.question>p,.case>p,#examples>p{max-width:84ch}
.question>p.call{margin:2px 0 10px;font-size:15px}
.jump{margin:0 0 8px}
.jump a{font-weight:600}
#q2b{margin-top:24px;border-top:1px solid var(--edge);padding-top:20px}
#q2b .head{margin-bottom:10px}
.new{color:#ffda70;background:#4d3d11;border-radius:5px;padding:1px 5px}
.case .head h3{font-size:17px}
.slot{gap:12px}
@media(min-width:740px){.choice h3{min-height:48px}.choice.wide h3{min-height:0}.choices .choice figcaption{min-height:60px}.choice figure p{font-size:14px}}
@media(max-width:739px){
 nav.index a{grid-template-columns:23px 1fr auto;gap:5px;padding:9px 2px}
 nav.index strong,nav.index span,nav.index em{font-size:14px}
 nav.index .brief{display:inline}nav.index .full{display:none}
 section.question h2{flex:1 0 100%}
 section.question .head{flex-direction:row;justify-content:space-between;gap:6px}
 .status{font-size:14px}
 .choice{padding:9px 5px 5px;gap:7px}
 .choice h3{font-size:15px;gap:6px}
 .choice h3 b{font-size:16px}
 .verdict{font-size:13px}
 .choice.wide .pair{grid-template-columns:1fr}
 figure p{font-size:14px}
 header p{font-size:14px}
}
@media(max-width:370px){.question>p.call{font-size:13px}nav.index strong,nav.index span,nav.index em{font-size:12px}nav.index a{gap:3px}}
@media(max-width:315px){nav.index a{grid-template-columns:23px auto}nav.index span,nav.index em{grid-column:2}}
</style></head><body><main id="top" data-viewing="phone">
<header><h1>Replacing a refused bid</h1><p>Two open questions · Four answered</p></header>
<nav class="index">`
const answers={1:'A',2:'yes','2b':'yes',3:'B',4:'A'}
for(const [n,title,short] of [
 [6,'Show AM or PM for a single refused half-day bid?','One bid · AM/PM?'],
 [5,'Keep everything else as drawn?','Rest as drawn?'],
 [4,'Whose refused bid will be replaced?','Who gets named?'],
 [3,'Where do the old remark and file go?','Remark and file'],
 [2,'Which leave was refused? Show the half for two entries?','Leave and half'],
 [1,'Where does the combined warning go?','Combined warning']
]){
 const status=answers[n]?'<span>Answered: '+answers[n]+(n===2?' · Q2b yes':'')+'</span>':'<em>Open — recommended A</em>'
 page+='<a href="#q'+n+'"><b>Q'+n+'</b><strong class="full">'+title+'</strong><strong class="brief">'+short+'</strong>'+status+'</a>'
}
page+=`</nav><p class="sub"><mark class="new">New</mark> Your answers are marked next to each question. Dashed outlines show where to look. Tap any picture to enlarge it.</p>
<div class="jump"><a href="#examples">All 13 examples</a><a href="#calendar">Range calendar</a><a href="#tall">Tall phone window</a></div>`
function pic(id,title,caption,author='Astra',only=false){
 const real=id.startsWith('grid-')||id.endsWith('-today')||id==='tall-am'
 return (only?['phone']:['phone','desktop']).map(d=>{
 const folder=['grid-file','grid-plain','grid-range'].includes(id)?'r4':fs.existsSync('now-'+id+'-'+d+'.png')?'r6':'r5'
 const src=folder+'/'+(folder==='r4'?'':'now-')+id+'-'+d+'.png'
 const data=fs.readFileSync('../'+src)
 const label=real?'Real app':['separate-B','overlap-B'].includes(id)?'Your earlier choice · Astra’s drawing':author==='You'?'Your idea · Astra’s drawing':author==='Opus'?'Opus’s suggestion · Astra’s drawing':(author==='Both'||['group-standard','document-one'].includes(id))?'Astra and Opus · Astra’s drawing':'Astra’s suggestion · Drawing'
 const line=typeof caption==='function'?caption(d):caption
 return `<figure class="${d}" data-device="${d==='phone'?'Phone':'Desktop'}" ${d==='phone'?'':'hidden'}><figcaption><strong>${title}</strong><span class="tag ${real?'t-real':'t-drawn'}">${label}</span></figcaption><button type="button"><img src="${src}" width="${data.readUInt32BE(16)}" height="${data.readUInt32BE(20)}" alt="${title}. ${line}"></button><p>${line}</p></figure>`
 }).join('')
}
const pair=(a,b)=>'<div class="pair"><div class="slot">'+a+'</div><div class="slot">'+b+'</div></div>'
function head(n,title,when,rec=''){
 const status=answers[n]?'<span class="status done">Answered: '+answers[n]+'</span>':'<span class="status open">Open</span>'
 return `<section class="question" id="q${n}"><div class="head"><h2><span class="qnum">Q${n}</span> ${title}</h2>${status}${menu}</div><p>${when}</p>${rec?'<p class="call">Astra recommends A. '+rec+'</p>':''}`
}
function options(pick,...list){
 return '<div class="choices">'+list.map(([letter,line,pics],i)=>{
 const chosen=letter===pick
 const state=pick?(chosen?'✓ Chosen':'Not chosen'):(letter==='A'?'Recommended':'')
 return `<div class="choice${chosen?' chosen':''}${i===2?' wide':''}"><h3><b>${letter}</b><span>${line}</span><span class="verdict">${state}</span></h3>${pics}</div>`
 }).join('')+'</div>'
}
const halfGrid=pic('grid-half','1 · Tap Tue 10 Feb','The crossed-out LL in the lower half is the refused afternoon bid.')
const morning=pic('first-today','2 · Tap AM','The window opens with Whole day selected. He wants just the morning.')
const split=pic('separate-today','3 · Check the Placed line','AM is his new choice. The line says who refused the old bid. It leaves out both LL and PM.')
page+=head(6,'Show AM or PM when there’s only one entry?','Ranger (member) wants Tuesday morning off. Saber (admin) refused his afternoon LL. It’s the only entry on that day.','Always show the half.')
page+=halfGrid+pair(morning,split+'<p>The hours don’t overlap, so the afternoon refusal stays. There’s no note to tell him which half was refused.</p>')
page+=options(null,
 ['A','Always show the half',pic('separate-A','LL (PM) beside Placed','He can see that PM was refused while he has AM selected.')],
 ['B','Only with two entries',pic('separate-B','LL beside Placed','With just one entry, he can’t tell from this line which half was refused.')])
page+='<p>Both show LL alone for a whole day. <a href="#overlap">See what changes when he switches to Whole day.</a></p>'+end
page+=head(5,'Keep everything else as drawn?','Ranger (member) wants only Tuesday morning off after his whole-day LL was refused. Before he taps LL, he needs to know what will happen to the afternoon.','Keep the rest as drawn.')
page+=pic('grid-plain','1 · Tap the crossed-out LL','He opens Tue 10 Feb.')+pair(pic('open-am','2 · Tap AM','In the drawing the note appears above Whole day before he chooses a leave.'),pic('morning-today','3 · Check the morning bid','Today AM lights up. Nothing says what will happen to the refused whole day.'))
page+=options(null,['A','Yes, keep the drawings',pic('morning-standard','After he selects AM','The note says an AM bid replaces the whole refused day.')],['B','Say what you’d change',pic('morning-standard','Which part would you change?','For example, quote the words you’d change in the marked note. You can pick any example below.')])
page+='<p><a href="#examples">Check all 13 examples</a> before answering. Q5 leaves your answers to the other questions in place.</p>'+end
page+=head(4,'Who should the note name?','Saber (admin) is placing leave for Piston (member) and Ranger (member) together on Tue 10 Feb. Only Ranger (member) has a refused LL.')
page+=pair(pic('grid-group','1 · Select both rows',d=>d==='phone'?'Hold the empty day and drag down to the crossed-out LL.':'Drag from the empty day down to the crossed-out LL.'),pic('group-today','2 · Check the names','Both names appear at the top. Today there’s no note about the refused bid.'))
const combined=pic('groupbalance-A','After one tap on CL','Both balances would fall to −1 CL. Only the refused LL for Ranger (member) would go.','Both')
page+=options('A',
 ['A','Name only Ranger (member)',pic('group-standard','Before tapping CL','Astra and Opus suggested naming only Ranger (member) in the note.','Both')+combined],
 ['B','One line per person',pic('group-lines','Before tapping CL','The extra line says Piston (member) has no refused bid to replace.')+combined])
page+='<p>In either case, the second tap places CL for both people. These are two new bids, one for each person.</p>'+end
page+=head(3,'Where should the refused bid’s remark and file go?','Ranger (member) wants to bid again for Tuesday. His refused LL had the remark “Wedding” and an invitation. He wants to check the file before he bids.')
page+=pair(pic('grid-file','1 · Tap the refused LL','Open Tue 10 Feb.'),pic('document-today','2 · Look at Remarks','Today “Wedding” is in the box. The invitation appears below it.'))
page+=options('B',
 ['A','Two sets of boxes',pic('document-two','Refused bid and New bid','Astra’s first idea gave each bid its own heading, Remarks box and place to add files.')],
 ['B','One read-only line',pic('document-one','The new bid starts empty','Astra and Opus suggested keeping “Wedding” and the paperclip together under the refusal. Tap the paperclip to view the invitation. Only the new bid uses Remarks and Add.','Both')],
 ['C','Clear when he taps OL',pair(pic('document-before','Before he taps OL','Your idea keeps “Wedding” and the invitation in the boxes until he picks a leave.','You'),pic('cleared','After he taps OL','The window would have to stay open so he could fill in the empty boxes. Anything he typed before tapping OL could be lost.','You'))])
page+='<p>With B, “till 10 Feb” starts ticked as on any new bid. If he taps LL without adding anything, the window closes and the new LL is pending with no remark or file. One Undo brings back the refused LL with both.</p>'+end
page+=head(2,'Should the Placed line say which leave was refused?','Ranger (member) opens a refused bid for 9–11 Feb. The line says who placed it and who refused it, but leaves out LL.')
page+=pair(pic('grid-range','1 · Tap Tuesday in the three-day bid','The crossed-out LL spans Monday to Wednesday.'),pic('all-today','2 · Read the Placed line','The names and times are there. No leave button lights up for the refused bid.'))
page+=options('B',
 ['A','No · Keep today’s line',pic('all-blank','The line starts with Placed','Only the note names the leave. When the note goes, so does the name.')],
 ['B','Yes · Name the leave now',pic('all-named','The line starts with LL','Astra suggested naming the leave. Your answer to Q2b puts it first, even when there’s no note.')])
page+='<h3>When the note disappears</h3><p>In this example, only the afternoon LL was refused. Ranger (member) wants the morning off.</p>'
page+=halfGrid+pair(morning,split)
page+=options('B',['A','No · Keep today’s line',pic('separate-today','No note and no leave name','The hours don’t overlap. Nothing in the window says which leave was refused.')],['B','Yes · Keep LL in view',pic('separate-B','LL stays in the line','Even without the note he sees LL. Q6 asks whether to add PM too.')])
page+=head('2b','Start every line with the leave and show the half when there are two entries?','This time Saber (admin) approved the morning LL and refused the afternoon LL for Ranger (member). Both entries are on Tue 10 Feb.')
page+=pair(pic('grid-two','1 · Tap the day with two entries','The morning LL is above the crossed-out afternoon LL.'),pic('two-today','2 · Check the day’s list','Today the list already shows AM and PM beside the two boxes.'))
page+='<p>The list stays as it is. The drawings show the two Placed lines in the bid window.</p>'
page+=options('B',
 ['A','No · Only on refusals',pic('refusal-only','LL appears after Refused','Neither line says which half of the day it covers.')],
 ['B','Yes · Put the leave first',pic('two-lines','LL (AM) and LL (PM)','The morning line says Approved. The afternoon line says Refused. Pending bids also start with their leave.')])
page+='</section>'+end
page+=head(1,'Where should the combined warning go?','Ranger (member) opens Tuesday after his whole-day LL was refused. He wants CL instead. That would take his CL balance to −1.')
page+=pic('grid-plain','1 · Tap the crossed-out LL','Open Tue 10 Feb.')+pair(pic('open-standard','2 · Tap CL once','In your chosen layout, the note sits above Whole day before the tap.'),pic('balance-today','3 · Check the warning','Today the warning mentions the balance alone. It sits just above the leave buttons.'))
function locationChoice(cal){
 const id=cal?'calendarbalance':'balance'
 return options('A',['A','In the note’s place',pic(id+'-A','Above Whole day',d=>{
 const gap=Math.round(stats[id+'-'+d].after.note.gap)
 return 'Astra suggested A so the buttons stay put. The warning is about '+gap+' px above the first row of leave buttons.'
 })],['B','Near the leave buttons',pic(id+'-B',cal?'Below the calendar':'Above the leave buttons',d=>{
 const rise=Math.round(stats[id+'-'+d].before.duration[1]-now[id+'-B-'+d].after.duration[1])
 return 'Opus suggested B to keep the warning close to CL. Whole day, AM and PM rise about '+rise+' px. CL stays put.'
 },'Opus')])
}
page+=locationChoice(false)
page+='<p>Either way, the second tap on CL places the bid and removes the refusal. Only the balance needs a second tap. On a day with no refusal, the balance warning stays above the leave buttons.</p><h3 id="calendar">If he opens the calendar first</h3>'
page+=pair(pic('open-range','1 · Tap Pick a range','He keeps Tue 10 Feb selected.'),pic('calendar-standard','2 · Tap CL once','The calendar stays open between Whole day and the leave buttons.'))
page+=pic('calendarbalance-today','Today · After one tap','The balance warning sits just above the leave buttons.')
page+=locationChoice(true)
page+='<p>On the phone, A leaves about 40 px above the first row of leave buttons, or 417 px with the calendar open. CL is in the second row, about 74 px or 451 px away.</p>'+end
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
page+='<section id="examples"><h2>All 13 examples</h2><p>With no note, there’s no space left for one. When it appears, the window grows upwards. Whole day, AM, PM and the leave buttons stay put. Only a balance below zero needs a second tap here.</p><p class="sub">Each Placed line starts with its leave. The morning and whole-day examples show both Q6 choices. OIL means earned time off.</p>'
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
  page+=options(null,['A','Always show the half',pic(id+'-A','LL (PM) beside Placed',am?'PM still shows beside LL.':'The Placed line and the note both say PM.')],['B','Only with two entries',pic(id+'-B','LL beside Placed',am?'AM is selected. The Placed line leaves out PM.':'Only the note says PM.')])
 }else if(combined){
  page+=pair(now,pic(id+'-A','One warning above Whole day',prose[id]))
  if(id==='balance')page+='<p><a href="#calendar">Compare both positions with the calendar open.</a></p>'
 }else if(id==='document'){
  page+=pair(now,pic('document-one','The new bid starts empty','“Wedding” and the file are read only. Remarks and Add are empty for the new bid. “till 10 Feb” starts ticked, just as on any new bid.'))
  page+='<p>The paperclip opens the invitation. If he taps LL without adding anything, the new bid has no remark or file. One Undo brings back the refused bid with both.</p>'
 }else page+=pair(now,pic(id+'-standard',note?'With the note':'No note',prose[id]))
 page+=back+'</section>'
}
const tall=stats.tall
page+='<section id="tall"><h2>When the window reaches its limit on a phone</h2><p>Ranger (member) has typed a long remark for 9–11 Feb with the calendar open. Only Tuesday afternoon has a refused LL. He switches from AM to Whole day.</p>'
page+=pair(pic('tall-am','AM · Tap Whole day','The window has reached its limit. The manning line is still visible.','Astra',true),pic('tall-full','Whole day · The note appears','Astra suggests scrolling the contents up '+(tall.full.scroll[0]-tall.am.scroll[0])+' px inside the window. The manning line slips out of sight. Duration and the leave buttons stay put.','Astra',true))
page+=back+'</section>'
page+=old.slice(old.indexOf('</main>'))
assert(!/D[0-9]{4}|five\.html|I[’']d/.test(page))
fs.writeFileSync('../index.html',page)
