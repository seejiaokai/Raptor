/* builds the page: node page.mjs → D:/raptor-work/575/page/ (index.html and the pictures it uses) */
import fs from 'fs'
const OUT = 'D:/raptor-work/575/page', SHOTS = 'D:/raptor-work/575/shots', OLD = fs.readFileSync('D:/raptor-work/567/page/index.html', 'utf8')
fs.mkdirSync(OUT, { recursive: true })
const css = OLD.slice(OLD.indexOf('<style>'), OLD.indexOf('</style>') + 8), tail = OLD.slice(OLD.indexOf('<dialog'))
const size = f => { const b = fs.readFileSync(`${SHOTS}/${f}`); return [b.readUInt32BE(16), b.readUInt32BE(20)] }
const pic = (f, alt) => { fs.copyFileSync(`${SHOTS}/${f}`, `${OUT}/${f}`); const [w, h] = size(f), k = /phone/.test(f) ? 3 : 2; return `<button class="pic"><img src="${f}" width="${Math.round(w / k)}" height="${Math.round(h / k)}" alt="${alt}"></button>` }
const fig = (cap, ...p) => `<figure><figcaption>${cap}</figcaption>${p.join('\n')}</figure>`
const b = t => `<span class="lab">${t}</span>`
const W = JSON.parse(fs.readFileSync('D:/raptor-work/575/words.json', 'utf8'))
const Q = [
  ['q1', '1', W.q1.title, W.q1.short, W.q1.rec],
  ['l2', '2', W.l2.title, W.l2.short, W.look],
  ['l3', '3', W.l3.title, W.l3.short, W.look],
  ['l4', '4', W.l4.title, W.l4.short, W.l4.look],
]
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${W.title}</title>
<meta name="claude:search" content="A questions page about the notes on In-time lines in a flying schedule app: one question about hiding a note on a published day, and three pictures to look over. Pictures of the app, before and after. The reader replies with a letter. Design review, mock-up.">
${css}
</head>
<body>
<main>
<h1>${W.title}</h1>
<p>${W.intro}</p>
<div class="top"><ol>${Q.map(([id, n, , t, r]) => `<li><a href="#${id}"><span class="id">${n}</span><span><span class="t">${t}</span><span class="r">${r}</span></span></a></li>`).join('')}</ol></div>
<div class="reply">${W.reply}</div>
<p class="small">${W.key}</p>
<section class="q" id="q1">
<h2><span class="id">1</span>${W.q1.title}</h2>
${W.q1.lead.map(p => `<p>${p}</p>`).join('\n')}
${fig(W.q1.before, pic('ask-before-phone.png', 'Phone: a published Tuesday on Edit Schedule with 6 issues, the In-time note third, nothing pending'))}
<div class="box yes"><div class="head"><h3>${W.q1.a}</h3><span class="tag">Recommended</span></div>
${fig(W.q1.acap, pic('ask-new-phone.png', 'Phone: the note struck out, the top of the day as it was, nothing pending'), pic('ask-new-desk.png', 'Desktop: the same'))}
${W.q1.awhy.map(p => `<p>${p}</p>`).join('\n')}</div>
<div class="box"><div class="head"><h3>${W.q1.b}</h3><span class="tag">Not recommended</span></div>
${fig(W.q1.bcap, pic('ask-now-phone.png', 'Phone: the note struck out, 1 pending and Publish AL1 marked at the top of the day'), pic('ask-now-desk.png', 'Desktop: the same'))}
${W.q1.bwhy.map(p => `<p>${p}</p>`).join('\n')}</div>
</section>
<section class="q" id="l2">
<h2><span class="id">2</span>${W.l2.title}</h2>
${W.l2.lead.map(p => `<p>${p}</p>`).join('\n')}
${fig(W.l2.now, pic('view-now-phone.png', 'Phone, View-only Sched: 11 issues, the two In-time notes marked'), pic('view-now-desk.png', 'Desktop: the same'))}
<div class="box yes"><div class="head"><h3>${W.l2.head}</h3></div>
${fig(W.l2.new, pic('view-new-phone.png', 'Phone, View-only Sched: 9 issues, the two In-time notes gone'), pic('view-new-desk.png', 'Desktop: the same'))}
${W.l2.more.map(p => `<p>${p}</p>`).join('\n')}</div>
</section>
<section class="q" id="l3">
<h2><span class="id">3</span>${W.l3.title}</h2>
${W.l3.lead.map(p => `<p>${p}</p>`).join('\n')}
${fig(W.l3.tap, pic('hide-list-phone.png', 'Phone: the In-time note struck out in the warning list'))}
${fig(W.l3.now, pic('hide-lines-now-phone.png', 'Phone: the red text still under the In-time lines'))}
<div class="box yes"><div class="head"><h3>${W.l3.head}</h3></div>
${fig(W.l3.new, pic('hide-lines-new-phone.png', 'Phone: the In-time lines with no red text'), pic('hide-lines-new-desk.png', 'Desktop, Edit Schedule: the same'))}
${fig(W.l3.board, pic('board-new-cut-desk.png', 'Desktop, Scheduler Board: the note struck out at the right, no red text under the In-time lines'))}
${W.l3.more.map(p => `<p>${p}</p>`).join('\n')}</div>
</section>
<section class="q" id="l4">
<h2><span class="id">4</span>${W.l4.title}</h2>
${W.l4.lead.map(p => `<p>${p}</p>`).join('\n')}
${fig(W.l4.whether, pic('whether-new-phone.png', 'Phone: the line 09:00 VL BRIEF CANX with the red note under it'), pic('whether-new-desk.png', 'Desktop: the same'))}
${fig(W.l4.many, pic('many-new-phone.png', 'Phone: a line with three times and the red note under it'), pic('many-new-desk.png', 'Desktop: the same'))}
</section>
<p class="back"><a href="#top" onclick="scrollTo(0,0);return false">Back to the top</a></p>
</main>
${tail}`
fs.writeFileSync(`${OUT}/index.html`, html)
console.log('page', html.length, fs.readdirSync(OUT).length, 'files; undefined in it:', /undefined/.test(html))
