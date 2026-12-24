/* builds the page: node page.mjs → D:/raptor-work/577/page/ (index.html and the pictures it uses); its look is the last page's (chat 567) */
import fs from 'fs'
const OUT = 'D:/raptor-work/577/page', SHOTS = 'D:/raptor-work/577/shots', OLD = fs.readFileSync('D:/raptor-work/567/page/index.html', 'utf8')
fs.mkdirSync(OUT, { recursive: true })
const css = OLD.slice(OLD.indexOf('<style>'), OLD.indexOf('</style>') + 8), tail = OLD.slice(OLD.indexOf('<dialog'))
const W = JSON.parse(fs.readFileSync(new URL('./page-words.json', import.meta.url), 'utf8'))
const size = f => { const b = fs.readFileSync(`${SHOTS}/${f}`); return [b.readUInt32BE(16), b.readUInt32BE(20)] }
const pic = (f, alt) => { fs.copyFileSync(`${SHOTS}/${f}`, `${OUT}/${f}`); const [w, h] = size(f), k = /phone/.test(f) ? 3 : 2; return `<button class="pic"><img src="${f}" width="${Math.round(w / k)}" height="${Math.round(h / k)}" alt="${alt}"></button>` }
const fig = (cap, ...p) => `<figure><figcaption>${cap}</figcaption>${p.join('\n')}</figure>`
const para = xs => xs.map(p => `<p>${p}</p>`).join('\n')
const Q = [['q1', '1', W.q1.short, W.q1.rec], ['l2', '2', W.l2.short, W.look], ['l3', '3', W.l3.short, W.look]]
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${W.title}</title>
${css}
</head>
<body>
<main>
<h1>${W.title}</h1>
<p>${W.intro}</p>
<div class="top"><ol>${Q.map(([id, n, t, r]) => `<li><a href="#${id}"><span class="id">${n}</span><span><span class="t">${t}</span><span class="r">${r}</span></span></a></li>`).join('')}</ol></div>
<div class="reply">${W.reply}</div>
<p class="small">${W.key}</p>
<section class="q" id="q1">
<h2><span class="id">1</span>${W.q1.title}</h2>
${para(W.q1.lead)}
${fig(W.q1.before, pic('tbc-list-phone.png', 'Phone: the “no in-time found” note struck out in the day’s warning list'), pic('tbc-lines-phone.png', 'Phone: the line RU IN TIME TBC with no red text under it'))}
<div class="box yes"><div class="head"><h3>${W.q1.a}</h3><span class="tag">Recommended</span></div>
${fig(W.q1.acap, pic('slip-lines-new-phone.png', 'Phone: the line RU IN TIME 07:0 with a red note under it'), pic('slip-list-new-phone.png', 'Phone: the new note in the day’s warning list'), pic('slip-lines-new-desk.png', 'Desktop: the same red note'))}
${para(W.q1.awhy)}</div>
<div class="box"><div class="head"><h3>${W.q1.b}</h3><span class="tag">Not recommended</span></div>
${fig(W.q1.bcap, pic('slip-lines-now-phone.png', 'Phone: the line RU IN TIME 07:0 with nothing red under it'), pic('slip-lines-now-desk.png', 'Desktop: the same'))}
${para(W.q1.bwhy)}</div>
</section>
<section class="q" id="l2">
<h2><span class="id">2</span>${W.l2.title}</h2>
${para(W.l2.lead)}
${fig(W.l2.cap, pic('other-phone.png', 'Phone: two In-time lines and the red note under them'), pic('other-desk.png', 'Desktop: the same'))}
</section>
<section class="q" id="l3">
<h2><span class="id">3</span>${W.l3.title}</h2>
${para(W.l3.lead)}
${fig(W.l3.cap, pic('whose-phone.png', 'Phone: the line VL BFM, IN TIME 06:00 with the note about RU'), pic('whose-desk.png', 'Desktop: the same'))}
${para(W.l3.more)}
</section>
<p class="back"><a href="#top" onclick="scrollTo(0,0);return false">Back to the top</a></p>
</main>
${tail}`
fs.writeFileSync(`${OUT}/index.html`, html)
console.log('page', html.length, fs.readdirSync(OUT).length, 'files; undefined in it:', /undefined/.test(html))
