/* builds the second page, his question of the plan's section 19: node page2.mjs → D:/raptor-work/577/page2/; its look is the last page's (chat 567) */
import fs from 'fs'
const OUT = 'D:/raptor-work/577/page2', SHOTS = 'D:/raptor-work/577/shots', OLD = fs.readFileSync('D:/raptor-work/567/page/index.html', 'utf8')
fs.mkdirSync(OUT, { recursive: true })
const css = OLD.slice(OLD.indexOf('<style>'), OLD.indexOf('</style>') + 8), tail = OLD.slice(OLD.indexOf('<dialog'))
const W = JSON.parse(fs.readFileSync(new URL('./page2-words.json', import.meta.url), 'utf8'))
const pic = (f, alt) => { fs.copyFileSync(`${SHOTS}/${f}`, `${OUT}/${f}`); const b = fs.readFileSync(`${SHOTS}/${f}`), k = /phone/.test(f) ? 3 : 2; return `<button class="pic"><img src="${f}" width="${Math.round(b.readUInt32BE(16) / k)}" height="${Math.round(b.readUInt32BE(20) / k)}" alt="${alt}"></button>` }
const fig = (cap, ...p) => `<figure><figcaption>${cap}</figcaption>${p.join('\n')}</figure>`, para = xs => xs.map(p => `<p>${p}</p>`).join('\n')
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${W.title}</title>
<meta name="claude:search" content="A one-question page about a red note on In-time lines in a flying schedule app: whether the note should also point to a later time the app passes over. Pictures of the app on phone and desktop with short captions, each of the two choices in its own box.">
${css}
</head>
<body>
<main>
<h1>${W.title}</h1>
<p>${W.intro}</p>
<section class="q" id="q1">
<h2>${W.q}</h2>
${para(W.lead)}
<div class="box yes"><div class="head"><h3>${W.a}</h3><span class="tag">Recommended</span></div>
${fig(W.acap, pic('later-new-phone.png', 'Phone: the line IN TIME 06:00, RU ACM 07:00 with a red note under it'), pic('later-new-desk.png', 'Desktop: the same'))}
${para(W.awhy)}</div>
<div class="box"><div class="head"><h3>${W.b}</h3><span class="tag">Not recommended</span></div>
${fig(W.bcap, pic('later-now-phone.png', 'Phone: the same line with nothing red under it'), pic('later-now-desk.png', 'Desktop: the same'))}
${para(W.bwhy)}</div>
<div style="margin-top:28px">${fig(W.twocap, pic('later-two-phone.png', 'Phone: IN TIME 06:00 on one line and RU ACM 07:00 on the next, with a red note under them'), pic('later-two-desk.png', 'Desktop: the same'))}</div>
</section>
<div class="reply">${W.reply}</div>
<p class="small">${W.key}</p>
</main>
${tail}`
fs.writeFileSync(`${OUT}/index.html`, html)
console.log('page', html.length, fs.readdirSync(OUT).length, 'files; undefined in it:', /undefined/.test(html))
