/* builds page.html, the pictures inside it: node page.mjs (from this folder, after the pictures are in img/) */
import fs from 'node:fs'
const IMG = new URL('./img/', import.meta.url)
const pic = (f, alt) => { const b = fs.readFileSync(new URL(f + '.png', IMG)), w = b.readUInt32BE(16), h = b.readUInt32BE(20), k = /phone/.test(f) ? 2 : 2.5
  return `<button class="pic" type="button" style="max-width:${Math.round(w / k)}px" aria-label="Enlarge: ${alt}"><img src="data:image/png;base64,${b.toString('base64')}" width="${Math.round(w / k)}" height="${Math.round(h / k)}" alt="${alt}"></button>` }
const fig = (cap, ...p) => `<figure><figcaption>${cap}</figcaption>${p.join('\n')}</figure>`
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Two small drawings to approve</title><meta name="claude:search" content="Two mock-ups of small changes to a flying schedule app, shown for approval: a warning when two sessions overlap on one simulator, and a new entry in a chart key. Each has today and as-drawn pictures that enlarge when tapped.">
<style>
:root{color-scheme:light dark;--bg:#f5f6f8;--card:#fff;--ink:#1b222b;--soft:#55606e;--line:#d5dae1;--link:#0b62a8;--yes:#1d7a45;--yesbg:#eef8f1}
@media(prefers-color-scheme:dark){:root{--bg:#0f1318;--card:#161c24;--ink:#e6eaf0;--soft:#aab4c2;--line:#2c3643;--link:#7cc4ff;--yes:#6fdc9a;--yesbg:#13211a}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding:20px 14px 60px}
main{max-width:920px;margin:0 auto}h1{font-size:27px;line-height:1.2;margin:0 0 6px}h2{font-size:22px;line-height:1.3;margin:0 0 10px}h3{font-size:18px;line-height:1.35;margin:0}
p{margin:0 0 12px;max-width:68ch}.soft{color:var(--soft)}
.top,.q{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 16px 6px;margin:18px 0}
.top ol{list-style:none;margin:0;padding:0}.top li{padding:10px 0;border-top:1px solid var(--line)}.top li:first-child{border-top:0}
.top a{color:var(--link);font-weight:600}.top a,.top .rec{display:block}
.n{display:inline-block;min-width:1.7em;text-align:center;background:#ff8a00;color:#111;font-weight:700;border-radius:7px;margin-right:8px;padding:0 6px}
.yes{border:2px solid var(--yes);background:var(--yesbg);border-radius:12px;padding:14px 14px 4px;margin:16px 0}
.tag{display:inline-block;color:var(--yes);font-weight:700;font-size:15px;margin:2px 0 10px}
figure{margin:0 0 18px}figcaption{color:var(--soft);font-size:15px;margin-bottom:6px}
.pic{display:block;padding:0;border:1px solid var(--line);border-radius:8px;overflow:hidden;background:#0b0e12;cursor:zoom-in;width:100%;margin:0 0 10px}
.pic img{display:block;width:100%;height:auto}.pic:focus-visible,.shut:focus-visible,a:focus-visible{outline:3px solid #2b8cff;outline-offset:2px}
.words{font-weight:600;border-left:4px solid #f0555f;padding:2px 0 2px 12px;margin:0 0 14px}
ul{margin:0 0 14px;padding-left:1.2em}li{margin:0 0 6px;max-width:66ch}.top li{max-width:none;margin:0}
dialog{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:rgba(6,8,11,.96)}
.scroll{position:absolute;inset:0;overflow:auto;padding:64px 10px 20px}.scroll img{display:block;margin:0 auto;max-width:none}
.shut{position:absolute;top:12px;right:14px;z-index:2;font:600 17px/1 inherit;font-family:inherit;padding:12px 18px;border-radius:10px;border:1px solid #64748a;background:#1d2530;color:#fff;cursor:pointer}
</style>
</head>
<body>
<main>
<h1>Two small drawings to approve</h1>
<p class="soft">You have already decided both of these. Only how they look is new, so please look before they are built.</p>
<div class="top">
<h2>What to look at now</h2>
<ol>
<li><a href="#q1"><span class="n">1</span>A warning when two sessions overlap on one sim</a><span class="rec">Are the warning's words, its red colour and the red edges on the schedule right? I recommend yes, build it as drawn.</span></li>
<li><a href="#q2"><span class="n">2</span>Insights' key names the grey part of a bar</a><span class="rec">Are the new words in the key, and their place, right? I recommend yes, build it as drawn.</span></li>
</ol>
</div>
<p>Reply “1 yes, 2 yes”, or say what to change.</p>
<p class="soft">Orange outlines mark the place to look. They are not part of the app. Tap a picture to enlarge it. The pictures under “Today” are the app as it is. In the others, the new part is drawn in.</p>

<section class="q" id="q1">
<h2><span class="n">1</span>A warning when two sessions overlap on one sim</h2>
<p><b>Are the warning's words, its red colour and the red edges on the schedule right?</b></p>
<p><b>When it happens:</b> a scheduler adds or moves a sim session and does not notice that the sim is already in use for part of that time.</p>
<p><b>Example:</b> on Friday, Wildcard and Anvil have the OFT from 14:00 to 15:30. The scheduler adds Saint and Rune from 15:00 to 16:30. For half an hour, both crews need the same sim.</p>
<h3>Today</h3>
<p>The app says nothing is wrong. It checks people, and nobody is in two places.</p>
${fig('Phone, Edit Schedule: nothing under the sign-off box, where a warning would show, and the two sessions further down', pic('sim-head-now-phone', 'Phone: the top of Friday with no warning list'), pic('sim-sims-now-phone', 'Phone: the OFT sessions EP-6 14:00 to 15:30 and EP-7 15:00 to 16:30, marked'))}
${fig('Desktop, Scheduler Board: “No conflicts flagged for Friday”', pic('board-now-list-desk', 'Desktop: the board says no conflicts are flagged for Friday'), pic('board-now-sims-desk', 'Desktop: the two overlapping sessions in the Sims panel, marked'))}
<div class="yes">
<h3>As drawn: a red line in the warning list, and the times edged in red</h3>
<span class="tag">Recommended</span>
<p>The warning list says:</p>
<p class="words">Sim conflict: OFT EP-6 14:00–15:30 &amp; OFT EP-7 15:00–16:30</p>
<p>On the schedule, the start and end of both sessions get a thin red edge. No man is flagged, because nobody is in two places.</p>
<p><b>My choices, for you to keep or change:</b></p>
<ul>
<li>It says “Sim conflict”, not just “Conflict”. The app says “Conflict” when one man is in two places. Here it is the sim that is taken twice.</li>
<li>It is red, not amber, because the two sessions cannot both run as planned. One man in two places is red too.</li>
<li>On Edit Schedule the red edge stands a hair's width clear of each time, so it does not touch the numbers. On the Scheduler Board it is the edge of the time box itself.</li>
</ul>
${fig('Phone, Edit Schedule: the warning, then the two sessions with their times edged in red', pic('sim-head-new-phone', 'Phone: Friday with one warning, Sim conflict'), pic('sim-sims-new-phone', 'Phone: the start and end times of EP-6 and EP-7 edged in red'))}
${fig('Desktop, Edit Schedule: the same', pic('sim-head-new-desk', 'Desktop: Friday with one warning, Sim conflict'), pic('sim-sims-new-desk', 'Desktop: the start and end times of EP-6 and EP-7 edged in red'))}
${fig('Desktop, Scheduler Board: the warning at the top right, then the Sims panel', pic('board-new-list-desk', 'Desktop: the board, one warning, Sim conflict'), pic('board-new-sims-desk', 'Desktop: the four time boxes in the Sims panel edged in red'))}
<p><b>It works like the other warnings.</b> Tap it and the app takes you to the sessions. The ✕ hides it, and the red edges go with it. It does not stop you publishing. View-only Sched shows the warning and the red edges too.</p>
<p><b>One thing to know:</b> when a sign-off or a publish is refused, an empty time box already gets a red edge, which means its time is missing. These red edges only go round times that are typed.</p>
<p><b>Other cases it warns about:</b></p>
<ul>
<li>Two sessions on the AMT, the same way as on the OFT.</li>
<li>A row you typed for an outside squadron, such as SIMS (EXT SQN).</li>
<li>A session with a start and no end. The app takes it as 90 minutes, as it does now, and the warning adds “(end assumed)”.</li>
</ul>
${fig('Phone, Edit Schedule: the AMT first, then the outside squadron and the assumed end in one line, then the example above', pic('cases-new-phone', 'Phone: the warning list with the other cases'))}
<p>A session with no name yet is called “this OFT row” or “this AMT row”, followed by its times.</p>
<p><b>What it leaves alone:</b></p>
<ul>
<li>a session that starts just as the one before it ends</li>
<li>a cancelled session</li>
<li>a session with no start typed yet</li>
<li>the AMT's BRIEF and DEBRIEF rows, because nobody is in the sim then</li>
</ul>
<p><b>The Logic page</b> lists the new check with the other sim checks.</p>
${fig('Phone, Logic page', pic('logic-new-phone', 'Phone: the Logic page, Sims, with the new Sim conflict line first'))}
<p class="soft">For now it compares only the sessions on your own schedule. Those on the other squadron's schedule join in once the two schedules are linked.</p>
</div>
</section>

<section class="q" id="q2">
<h2><span class="n">2</span>Insights' key names the grey part of a bar</h2>
<p><b>Are the new words in the key, and their place, right?</b></p>
<p><b>When it happens:</b> “Track Blue and Red sorties” is on (a switch on the Logic page), and someone on SC, AVALON or BB standby flies that week. A scheduler opens Insights to see who has flown how much, and looks at that person's bar.</p>
<p><b>Example:</b> this week Piston has one blue sortie, one red sortie and one SC standby line that flew. The bar is a third blue, a third red and a third grey, and the 3 at the end of the row counts them all.</p>
<h3>Today</h3>
<p>The key names Blue and Red only. On a phone, nothing says what the grey part is.</p>
${fig('Phone, Insights', pic('key-now-phone', 'Phone: Insights today, the key naming only Blue and Red, one bar with a grey part marked'))}
${fig('Desktop, Insights', pic('key-now-desk', 'Desktop: Insights today, the key naming only Blue and Red'))}
<div class="yes">
<h3>As drawn: “Standby that flew” beside Blue and Red</h3>
<span class="tag">Recommended</span>
<p>The dot is the same grey as the bar. The key stays on one line on your phone, and nothing below it moves.</p>
${fig('Phone, Insights', pic('key-new-phone', 'Phone: the key reads Blue, Red, Standby that flew'))}
${fig('Desktop, Insights', pic('key-new-desk', 'Desktop: the key reads Blue, Red, Standby that flew'))}
<p><b>My choices, for you to keep or change:</b></p>
<ul>
<li>The new words show only in a week where someone's bar has a grey part. In other weeks the key stays Blue and Red.</li>
<li>On a desktop, resting the mouse on the grey part shows “Standby rows that flew” today. It will show “Standby that flew”, the same as the key.</li>
</ul>
</div>
</section>
</main>
<dialog aria-label="Picture"><button class="shut" type="button">Close</button><div class="scroll"></div></dialog>
<script>
const d=document.querySelector('dialog'),s=d.querySelector('.scroll')
document.querySelectorAll('.pic').forEach(b=>b.addEventListener('click',()=>{const i=b.querySelector('img'),c=i.cloneNode();c.style.width=Math.max(i.width<500?Math.min(innerWidth-20,i.getAttribute('width')*1.6):0,+i.getAttribute('width'))+'px';c.style.height='auto';s.replaceChildren(c);d.showModal();s.scrollTo((s.scrollWidth-s.clientWidth)/2,0);d.querySelector('.shut').focus()}))
d.querySelector('.shut').addEventListener('click',()=>d.close())
s.addEventListener('click',e=>{if(e.target===s)d.close()})
</script>
</body>
</html>
`
fs.writeFileSync(new URL('./page.html', import.meta.url), html)
console.log('page', Math.round(html.length / 1024), 'KB')
