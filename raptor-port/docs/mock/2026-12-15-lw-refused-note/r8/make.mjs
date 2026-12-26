import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const original=fs.readFileSync('../index-r7.html','utf8')
assert.equal(createHash('sha256').update(original).digest('hex'),'701921b7dfd8dd39e6772f8d3d836ac731ab3fea60eef8d892d91e97a9972d59')
const modes=original.match(/<div class="modes">.*?<\/div>/)[0]
const entry='<a href="#q7"><b>Q7</b><strong class="full">Show refused bids under the names when several people are picked?</strong><strong class="brief">Show refusals?</strong><em>Open — recommended A</em></a>'
function pics(src,title,detail,credit=''){
 return ['phone','desktop'].map(d=>{
   const path=src+'-'+d+'.png',png=fs.readFileSync('../'+path)
   const w=png.readUInt32BE(16),h=png.readUInt32BE(20)
   assert.equal(w,d==='phone'?780:1148)
   const tag=credit?'<span class="origin"><span class="tag t-drawn">Proposed</span><span class="credit">'+credit+'</span></span>':'<span class="tag t-real">Today’s app</span>'
   return '<figure class="'+d+'" data-device="'+(d==='phone'?'Phone"':'Desktop" hidden')+'><figcaption><strong>'+title+'</strong>'+tag+'</figcaption><button type="button"><img src="'+path+'" width="'+w+'" height="'+h+'" alt="'+title+'. '+detail+'"></button><p>'+detail+'</p></figure>'
 }).join('')
}
const a='Astra’s suggestion · Drawing on the app',b='Astra and Opus · Q4 drawing by Astra'
const q7=[
 '<section class="question" id="q7"><div class="head"><h2><span class="qnum">Q7</span> Should refused bids appear under the names when you pick several people?</h2><span class="status open">Open</span>'+modes+'</div>',
 '<p>Saber (admin) wants to place CL for Piston (member) and Ranger (member) on Tue 10 Feb. Only Ranger (member) has a refused LL.</p>',
 '<p class="call">Astra recommends A. You can see who placed and refused each bid without opening each person’s day.</p>',
 '<div class="pair"><div class="slot">',
 pics('r8/now-one-today','1 · Tap the crossed-out LL','For one person, the Placed line shows who placed the bid, who refused it and when.'),
 '</div><div class="slot">',
 pics('r8/now-two-today','2 · Close the window and drag across both rows','Both names appear, but the Placed line disappears. There’s no warning today.'),
 '</div></div>',
 '<p>You chose the amber note in Q4. Should the window also show the refused bid above it?</p>',
 '<div class="choices"><div class="choice"><h3><b>A</b><span>Show each refused bid under the names</span><span class="verdict">Recommended</span></h3>',
 pics('r8/now-pair','3 · Before tapping CL','The line starts with LL. It shows that Ranger (member) placed it and Saber (admin) refused it.',a),
 pics('r8/now-both','4 · Tap CL once','The LL line stays. The amber note now says both balances would fall to −1 CL and only the refused LL would go.',a),
 '</div><div class="choice"><h3><b>B</b><span>Keep just the amber note from Q4</span></h3>',
 pics('r5/now-group-standard','3 · Before tapping CL','The note says the new leave would replace the refused LL for Ranger (member). It leaves out who refused it and when.',b),
 pics('r5/now-groupbalance-A','4 · Tap CL once','The same warning covers both balances and the refused LL. There’s still no line under the names.',b),
 '</div></div>',
 '<p>In both choices, a second tap on CL places leave for both people and replaces the refused LL.</p>',
 '<div class="choice wide"><h3><b>A</b><span>What if three people are picked?</span></h3><div class="qintro"><p>This time Saber (admin) also picks Cinch (member), who has a refused OL for the afternoon. Only the two refused bids appear. Piston (member) has none.</p>',
 pics('r8/now-three','Three people, two refused bids','This drawing shows PM for the afternoon bid, as suggested in Q6. That choice is still open.',a),
 '</div></div>',
 '<p class="sub">On phone and desktop, the window grew upwards. Whole day, AM, PM and all eight leave buttons stayed in exactly the same place.</p>',
 '<a class="back" href="#top">All seven questions ↑</a></section>'
].join('')
const marker='<section class="question" id="q6">'
const page=original.replace('Two open questions','Three open questions')
 .replace('</style>',`#q7 .qintro figure p{flex:none}
@media(min-width:740px){
 #q7 .choices .choice{display:grid;grid-template-rows:subgrid;grid-row:span 7}
 #q7 .choices .choice figure{display:grid;grid-template-rows:subgrid;grid-row:span 3;row-gap:0}
 #q7 .choices figure button{align-self:end}
 #q7 .choices .choice h3{min-height:0}
}
</style>`)
 .replace('nav.index a:nth-child(3)','nav.index a:nth-child(4)')
 .replaceAll('All six questions ↑','All seven questions ↑')
 .replace('<nav class="index">','<nav class="index">'+entry)
 .replace(marker,q7+marker)
assert(page.includes(q7))
assert.equal(page.slice(page.indexOf(marker)).replaceAll('All seven questions ↑','All six questions ↑'),original.slice(original.indexOf(marker)))
const current=fs.readFileSync('../index.html','utf8')
assert([original,page].includes(current)||createHash('sha256').update(current).digest('hex')==='a2e98c5cf03d3ebf7db69dd1ea793e36aa3bd9a6e146ad0ebc7f35981384f634')
fs.writeFileSync('../index.html',page)
