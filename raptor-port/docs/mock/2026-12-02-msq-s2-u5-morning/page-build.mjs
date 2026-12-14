// Builds the morning questions page from cards.json: pictures embedded as data URIs, tap a picture to open it whole
// in an overlay with a Close button (his rule, 26 Nov 26). Usage: node build.mjs cards.json out.html
import fs from 'fs'
import path from 'path'
const [, , src, out] = process.argv
const C = JSON.parse(fs.readFileSync(src, 'utf8'))
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// **bold** and "quoted app words" kept; everything else escaped
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
const img = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64')
const look = C.cards.map(c => `<li><a href="#q${c.n}"><span class="n">${c.n}</span><span class="t">${md(c.short)}</span></a><span class="r">${md(c.rec)}</span></li>`).join('\n')
const cards = C.cards.map(c => `
<section class="card" id="q${c.n}">
  <p class="kicker"><span class="n">${c.n}</span>${esc(c.kind)}</p>
  <h2>${md(c.title)}</h2>
  <p class="ex"><strong>Example:</strong> ${md(c.example)}</p>
  ${(c.pics || []).map(p => `<figure><button class="zoom" type="button" aria-label="Open the picture whole"><img src="${img(p.file)}" alt="${esc(p.cap)}"></button><figcaption>${md(p.cap)}</figcaption></figure>`).join('\n  ')}
  ${c.built ? `<p class="built"><strong>Built as:</strong> ${md(c.built)}</p>` : ''}
  <div class="choices">
    <p class="ch rec"><span class="tag">${esc(c.aLabel || 'A — recommended')}</span>${md(c.a)}</p>
    <p class="ch"><span class="tag">${esc(c.bLabel || 'B')}</span>${md(c.b)}</p>
    ${c.c ? `<p class="ch"><span class="tag">${esc(c.cLabel || 'C')}</span>${md(c.c)}</p>` : ''}
  </div>
  ${c.meanwhile ? `<p class="mean">${md(c.meanwhile)}</p>` : ''}
</section>`).join('\n')
const html = `<meta charset="utf-8">
<title>Admin Users questions</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Layout: one narrow reading column of cards, phone first; tap a picture for the whole of it. */
:root{--bg:#f4f5f7;--card:#ffffff;--fg:#16191f;--muted:#5b6270;--line:#dde1e7;--accent:#0e7490;--accent-bg:#e3f4f8;--rec:#0f766e;
--display:"Space Grotesk",system-ui,sans-serif;--body:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#0f1216;--card:#171b21;--fg:#e8ebf0;--muted:#9aa3b2;--line:#2a313b;--accent:#38bdf8;--accent-bg:#10303d;--rec:#5eead4;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#0f1216;--card:#171b21;--fg:#e8ebf0;--muted:#9aa3b2;--line:#2a313b;--accent:#38bdf8;--accent-bg:#10303d;--rec:#5eead4;color-scheme:dark}
body{background:var(--bg);color:var(--fg);font-family:var(--body);font-size:16px;line-height:1.5}
.wrap{max-width:720px;margin:0 auto;padding-block:20px 48px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:18px}
h1{font-family:var(--display);font-size:1.5rem;margin:0;text-wrap:balance}
.sub{color:var(--muted);margin:4px 0 0}
.now{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px 16px}
.now h2{font-family:var(--display);font-size:1rem;margin:0 0 8px;letter-spacing:.04em;text-transform:uppercase;color:var(--accent)}
.now ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.now li{display:flex;flex-direction:column;gap:2px;border-top:1px solid var(--line);padding-top:10px}
.now li:first-child{border-top:0;padding-top:0}
.now a{color:var(--fg);text-decoration:none;display:flex;gap:10px;font-weight:600}
.now a:focus-visible,.zoom:focus-visible,.close:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.now .r{color:var(--rec);padding-left:38px;font-size:.94rem}
.n{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:24px;border-radius:6px;background:var(--accent-bg);color:var(--accent);font-family:var(--display);font-weight:700;font-size:.85rem;font-variant-numeric:tabular-nums}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px;min-width:0}
.kicker{margin:0;display:flex;gap:10px;align-items:center;color:var(--muted);font-size:.85rem;letter-spacing:.04em;text-transform:uppercase}
.card h2{font-family:var(--display);font-size:1.2rem;line-height:1.3;margin:0;text-wrap:balance}
.card p{margin:0}
figure{margin:0;display:flex;flex-direction:column;gap:6px}
.zoom{all:unset;cursor:zoom-in;display:block;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.zoom img{display:block;width:100%;height:auto}
figcaption{color:var(--muted);font-size:.9rem}
.choices{display:flex;flex-direction:column;gap:8px}
.ch{border:1px solid var(--line);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.ch.rec{border-color:var(--rec)}
.tag{font-size:.78rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
.ch.rec .tag{color:var(--rec)}
.mean{color:var(--muted);font-size:.92rem}
.foot{color:var(--muted);font-size:.88rem}
#ov{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:50;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 10px) max(10px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 10px) max(10px,env(safe-area-inset-left,0px))}
#ov[hidden]{display:none}
#ov .bar{display:flex;justify-content:flex-end}
.close{background:#fff;color:#111;border:0;border-radius:8px;padding:10px 18px;font:600 1rem var(--body);cursor:pointer}
#ov .pic{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;align-items:flex-start;justify-content:center;padding-top:10px}
#ov img{max-width:none;width:auto;height:auto}
@media (max-width:600px){#ov img{width:200%}}
@media (prefers-reduced-motion:no-preference){.zoom img{transition:opacity .15s}.zoom:hover img{opacity:.92}}
</style>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Space+Grotesk:wght@600;700&display=swap">
<div class="wrap">
  <header><h1>${esc(C.heading)}</h1><p class="sub">${md(C.sub)}</p></header>
  <nav class="now" aria-label="Look at now"><h2>Look at now</h2><ol>${look}</ol></nav>
  ${cards}
  <p class="foot">${md(C.foot)}</p>
</div>
<div id="ov" hidden role="dialog" aria-modal="true" aria-label="Picture"><div class="bar"><button class="close" type="button" id="ovClose">Close</button></div><div class="pic"><img id="ovImg" alt=""></div></div>
<script>
(function(){var ov=document.getElementById('ov'),im=document.getElementById('ovImg'),cl=document.getElementById('ovClose'),last=null;
document.querySelectorAll('.zoom').forEach(function(b){b.addEventListener('click',function(){var i=b.querySelector('img');im.src=i.src;im.alt=i.alt;last=b;ov.hidden=false;cl.focus();});});
function shut(){ov.hidden=true;im.removeAttribute('src');if(last)last.focus();}
cl.addEventListener('click',shut);document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden)shut();});})();
</script>`
fs.writeFileSync(out, html)
console.log('wrote', out, Math.round(html.length / 1024) + ' KB')
