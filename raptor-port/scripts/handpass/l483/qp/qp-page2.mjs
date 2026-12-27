import {readFileSync,copyFileSync,writeFileSync} from 'node:fs'
const root='D:/raptor-work/',out=root+'483/qpage2/'
const model=readFileSync(root+'483/qpage/index.html','utf8')
const base=model.slice(0,model.indexOf('<title>'))
const style=model.slice(model.indexOf('<style>'),model.indexOf('</style>'))
const viewer=model.slice(model.indexOf('<dialog'))
const questions=[
 ['c1','While the last admin’s posting waits, is he here or gone?','Gone from his posting date.'],
 ['b6','Which squadron should a grey Undo name?','The last one he changed and can still pick.'],
 ['b7','Where should he undo adding 150?','Only on 142, where he added it.'],
 ['b9','Should the Refresh card show even with no window open?','Yes, for a move or a lost right.'],
 ['b10','Should the card give the date of the move?','Yes, so it still makes sense days later.']
]
const old='c1-wait c1-now b6now b6a b7now b7a b8a b9a b9before b10a b10old c2-a c3-now c4-b'.split(' ')
for(const key of old)copyFileSync(root+(key.startsWith('b')?'457':'483')+'/qpage/img/'+key+'.png',out+'img/'+key+'.png')
const used=[]
function pic(key,label,words,draw=false,cls=''){
 const path='img/'+key+'.png',data=readFileSync(out+path)
 const caption=(draw?'Real app with a drawn change':'Real app')+' · '+words
 used.push(key)
 return `<figure class="${cls}"><button class="pic" type="button" data-name="${label}" aria-label="Enlarge picture · ${label}"><img src="${path}" width="${data.readUInt32BE(16)}" height="${data.readUInt32BE(20)}" alt="${caption}"></button><figcaption>${caption}</figcaption></figure>`
}
function title(n){
 const [key,q]=questions[n]
 return `<article id="${key}"><h2><span class="id">${key.toUpperCase()}</span><span>${q}</span></h2>`
}
const nav=questions.map(([key,q,answer])=>`<a href="#${key}"><span><b>${key.toUpperCase()}</b> · <strong>${q}</strong> <em>I’d pick A · ${answer} ↓</em></span></a>`).join('\n')
const html=base+`<title>Undo, Refresh and postings</title>
<meta name="claude:search" content="Five questions cover Undo, Refresh and a posting that waits for another admin. Pictures show what people see now and how each choice would change it.">
${style}
nav a:last-of-type{color:var(--cyan)}
nav a span{text-wrap:pretty}
@media(max-width:700px){nav em{display:block}}
#b7 section .pair{margin-top:14px}
#large:not(.zoom){max-height:100%;width:auto}
nav a:hover em{text-decoration:underline}
.pair{grid-template-columns:minmax(0,1fr)}
.pair+.pair,.pair+figure{margin-top:16px}
.pair figure{margin-inline:auto}
figure.list{max-width:294px}
figure.short{max-width:330px}
figure.confirm{max-width:270px}
figure.tall{max-width:290px}
#part2{scroll-margin-top:14px;margin-top:46px}
#part2 h2{display:block}
#part2>p{color:var(--sub);margin-top:10px}
#part2 article{padding-block:18px;margin-top:14px}
#part2 h3{display:flex;gap:8px}
#part2 p{margin-top:7px}
#part2 figure{margin-top:12px}
#part2 .id{flex:none}
#c1 .pair{align-items:start}
.step{margin:20px 0 12px}
section figure:last-child{margin-bottom:0}
@media(min-width:700px){.pair{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}#c1 .pair{align-items:center}
#part2 article:has(figure){display:grid;grid-template-columns:1fr 1.1fr;align-items:center;gap:24px}
#part2 article figure{margin-top:0}
#b7 .pair{align-items:center}}
</style>
</head><body><main>
<nav aria-label="Questions and recommendations"><h1>Look at now</h1>
${nav}
<a href="#part2"><span>Part 2 · <strong>Your rules already answer these</strong> ↓</span></a>
</nav>
${title(0)}
<p class="example"><b>Example</b> Kestrel (149’s only admin) is posted overseas from Mon 21 Dec. Nobody else is an admin by then. This is rare. It happens only when the last admin leaves before another takes over.</p>
<div class="pair">
${pic('c1-wait','Today · Users','Admin → Users says the posting has to wait.')}
${pic('c1-now','Today · Leave War','The Leave War shows PO from Monday and counts 4 pilots.')}
</div>
<p class="step">On Monday, a scheduler checks who’s free before putting a pilot on a flight. The two lists disagree.</p>
<div class="pair">
${pic('c1-all','Today · Briefing','“Who’s available” lists 4 pilots for the briefing. He’s left out.',false,'list')}
${pic('c1-crew','Today · Crew list','Edit Schedule lists 5 free pilots. He’s the third.',false,'list')}
</div>
${pic('c1-flight','Today · Flight','The scheduler can put him on the 15:00 flight.')}
<section class="a"><h3><span>A (recommended)</span> Count him as gone everywhere from 21 Dec.</h3>
<p>Edit Schedule stops offering him for flights. Only his sign-in and his place on Quals stay until another admin takes over, so 149 keeps an admin.</p>
${pic('c1-a','A · Crew list','Edit Schedule offers the same 4 pilots as “Who’s available”.',true,'list')}
</section>
<section class="b"><h3><span>B</span> Count him as here everywhere until 149 has another admin.</h3>
<p>He stays on the crew list. Once another admin takes over, the Leave War marks the days he waited as PO, back to 21 Dec.</p>
${pic('c1-b','B · Leave War','While he waits, the Leave War shows no PO and counts 5 pilots.',true)}
</section></article>
${title(1)}
<p class="example"><b>Example</b> On 142, Saber (master admin) types “Brief at 9” in Remarks for Drifter (142 member). On 149, he changes “Dental appt” to “Brief at 10” for Gannet (149 member). Then he picks 150.</p>
${pic('b6now','Today · Undo on 150','Undo on 150 still offers the change on 149. Once that’s fixed, the arrow will be grey.')}
<p class="step">This is rare. He has to switch between three squadrons. Switching alone shows no message. On a computer, he rests the mouse on the grey arrow to see why he can’t undo anything here.</p>
<section class="a"><h3><span>A (recommended)</span> Name just the last squadron he changed and can still pick.</h3>
${pic('b6a','A · Last change','The hint points him to 149.',true)}
<p>If he can’t pick any of them, it says “Nothing to undo.”</p>
<p>For Redo, the hint is “Pick 149 to redo what you undid there.”</p></section>
<section class="b"><h3><span>B</span> Name every squadron he can pick with a change to undo.</h3>
${pic('b6b','B · Both squadrons','He can see both choices, but the list could grow.',true)}
</section></article>
${title(2)}
<p class="example"><b>Example</b> Saber (master admin) picks “+ New squadron” on 142, adds 150 and switches to it. He opens Edit Schedule and presses Undo. This comes up only when someone adds a squadron.</p>
${pic('b7now','Today · Back on 142','150 disappears. He’s back on 142 with “Undid: adding a squadron”.',false,'tall')}
<p class="step">Suppose he adds a flying wave on 150. If he stays there, Undo removes the wave first. If he switches to 142 instead, one press removes 150 straight away. Redo brings it back with the wave.</p>
<section class="a"><h3><span>A (recommended)</span> Only on 142, where he added it.</h3>
${pic('b7a','A · On 150','With nothing left to undo on 150, the grey arrow points him back to 142.',true)}
<p>If 150 has work on it, Undo says no: “Undo your changes on 150 first.”</p>
<div class="pair">
${pic('b7stop','A · Work on 150','On 142, the warning keeps 150 and its work in place.',true,'short')}
${pic('b7done','A · No work left','Once 150 is empty, he sees “Undid: adding 150”.',true,'confirm')}
</div></section>
<section class="b"><h3><span>B</span> Keep Undo available on 150 too.</h3>
<p>He can remove the squadron he’s looking at. That takes him back to 142, as it does today.</p></section></article>
${title(3)}
<p class="example"><b>Example</b> Hunter (142 admin) leaves the Leave War open on his phone overnight. No window is open over the grid. Imagine he moves to 149 at midnight on Thu 16 Jul.</p>
${pic('b9before','Before the move','He’s on 142 on Wed 15 Jul. The app can’t move him to another squadron on screen yet.')}
<p class="step">Your rule says the app stops and asks him to refresh if his squadron changes or a right is taken away. Should the new card appear even here?</p>
<section class="a"><h3><span>A (recommended)</span> Yes. Show the card even with no window open.</h3>
<p>He sees why he has to sign in again. Being given a right never interrupts him.</p>
${pic('b9a','A · Refresh','The card appears over the grid as soon as he moves.',true,'tall')}
</section>
<section class="b"><h3><span>B</span> Show the card only if he had a window open.</h3>
<p>Here he carries on without signing in again and could miss the change.</p></section></article>
${title(4)}
<p class="example"><b>Example</b> Hunter (149 member after the move) first reads the card on Sat 18 Jul, two days after he moved. A move can’t happen on screen yet. These are two ways the card could read.</p>
<section class="a"><h3><span>A (recommended)</span> Say “now” and give the date.</h3>
${pic('b10a','A · Date of the move','Even on Saturday, he can tell he moved on Thursday.',true)}
<p>The app’s other notes about a move would say it the same way.</p></section>
<section class="b"><h3><span>B</span> Keep “from today” and “at midnight”, as you approved.</h3>
${pic('b10old','B · Approved wording','On Saturday, “from today” could make him think he moved that morning.',true)}
</section></article>
<div id="part2"><h2>Your rules already answer these</h2>
<p>These five follow rules you’ve already given, so there’s nothing to answer unless you want one to work differently.</p>
<article id="b8"><div><h3><span class="id">B8</span> Grey Undo or Redo</h3><p>On a phone, tapping a grey arrow shows the reason at the foot of the screen.</p></div>
${pic('b8a','Phone · Undo','A tap before his first change shows “Nothing to undo.”',true)}</article>
<article id="b11"><div><h3><span class="id">B11</span> A save is waiting</h3><p>Refresh tries to save once more before it reloads the page.</p></div></article>
<article id="c2"><div><h3><span class="id">C2</span> An OIL award</h3><p>The award leaves out “Given by” if nobody typed a name and “Reason” if it’s blank.</p></div>
${pic('c2-a','OIL · Award','“Entered by” follows the reason for the day of earned leave.',true)}</article>
<article id="c3"><div><h3><span class="id">C3</span> Track flex</h3><p>The switch stays as it is. The heading already says only an admin can change it.</p></div>
${pic('c3-now','Tracker · Flex settings','A member sees the explanation above the switch.')}</article>
<article id="c4"><div><h3><span class="id">C4</span> Post out</h3><p>After Post out, a short message appears only if the PO days are off screen.</p></div>
${pic('c4-b','Leave War · Post out','With November in view, the message gives the December date.',true)}</article>
</div></main>
`+viewer
writeFileSync(out+'index.html',html)
console.log('pictures',used.length,'reused',old.length,'new',used.filter(k=>!old.includes(k)))
