import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const original=fs.readFileSync('../index-r6.html','utf8')
assert.equal(createHash('sha256').update(original).digest('hex'),'007d2509917a86518875797b4d6239933bdbec567aa8474ba950ce5d015c584a')
let page=original
function revise(start,stop,pairs){
 const from=page.indexOf(start),to=page.indexOf(stop,from)
 assert(from>=0&&to>from)
 let part=page.slice(from,to)
 for(const [a,b] of pairs){
  assert(part.includes(a),a)
  part=part.replaceAll(a,b)
 }
 page=page.slice(0,from)+part+page.slice(to)
}
revise('id="q5"','id="q4"',[
 ['He opens Tue 10 Feb.','He starts here to bid again for Tuesday morning. The crossed-out LL covers the whole day.'],
 ['In the drawing the note appears','The note appears'],
 ['3 · Check the morning bid','After the same tap on AM'],
 ['Today AM lights up. Nothing says what will happen to the refused whole day.','Compare this with A below. AM lights up, but there’s no warning that a morning bid would replace the whole refused day.']
])
revise('id="q1"','id="examples"',[
 ['Open Tue 10 Feb.','The grid shows which bid was refused. He taps Tuesday’s LL to open it.'],
 ['3 · Check the warning','After the same tap on CL'],
 ['Today the warning mentions the balance alone. It sits just above the leave buttons.','Compare this warning with A and B below. Today it sits above the leave buttons and mentions only the balance.'],
 ['Today · After one tap','After one tap on CL with the calendar open'],
 ['The balance warning sits just above the leave buttons.','Compare the two positions below with today’s warning. It sits below the calendar, just above the leave buttons.']
])
const edits=[
 ['Astra and Opus · Astra’s drawing','Astra’s suggestion · Drawing'],
 ['Both balances would fall to −1 CL. Only the refused LL for Ranger (member) would go.','Both balances would fall to −1 CL. Only Ranger (member) would lose a refused LL.']
]
for(const device of ['phone','desktop']){
 const a='r5/now-groupbalance-A-'+device+'.png', b='r7/now-groupbalance-lines-'+device+'.png'
 const attributes=path=>{
  const png=fs.readFileSync('../'+path)
  return 'src="'+path+'" width="'+png.readUInt32BE(16)+'" height="'+png.readUInt32BE(20)+'"'
 }
 edits.push([attributes(a),attributes(b)])
}
revise('<span>One line per person</span>','</section>',edits)
page=page.replace('<mark class="new">New</mark> ','')
 .replaceAll('<span class="tag t-real">Real app</span>','<span class="tag t-real">Today’s app</span>')
 .replaceAll(/<span class="tag t-drawn">([^<]+)<\/span>/g,'<span class="origin"><span class="tag t-drawn">Proposed</span><span class="credit">$1</span></span>')
 .replace("f.dataset.device+' · '+f.querySelector('strong').innerText+' · '+f.querySelector('.tag').innerText","f.querySelector('.tag').innerText+' · '+f.dataset.device+' · '+f.querySelector('strong').innerText")
 .replace('</style>', [
 '.origin{display:flex;align-items:center;gap:4px 8px;flex-wrap:wrap}',
 'figcaption .tag{font-size:13px;white-space:nowrap}',
 '.credit{color:#c3ccd7;font-size:12px}',
 'figcaption{align-content:center}',
 'figcaption strong{flex:1 0 100%}',
 '@media(min-width:740px){.pair figcaption,.choices .choice figcaption{min-height:62px}}',
 '</style>'].join('\n'))
assert.equal(page.match(/class="tag t-(?:real|drawn)">(Today’s app|Proposed)</g).length,150)
assert.equal(page.match(/src="r7\//g).length,2)
fs.writeFileSync('../index.html',page)