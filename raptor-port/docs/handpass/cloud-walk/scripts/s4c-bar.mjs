// Steps 4 and 10: the foot bar really dragged (the browser started with its scroll bars drawn), right after a press and after a landing;
// and step 11: a line struck off, a row deleted, then their own changes pressed. usage: s4c-bar <new|main> <state>
import { chromium } from './lib.mjs'
import { start, show, hist, go1, row, pic, sleep, lines } from './kit.mjs'
const [, , build, state] = process.argv, T = `s4c-${build}`
const raw = chromium.launch.bind(chromium); chromium.launch = o => raw({ ...o, ignoreDefaultArgs: ['--hide-scrollbars'] })
const p = await start({ build, w: 1229, h: 800, state }); await show(p, 'edit'); await hist(p)
const at = () => p.evaluate(() => { const t = document.querySelector('#hsTrack'); return { x: Math.round(document.querySelector('#eWeek').scrollLeft), y: Math.round(scrollY), t: [Math.round(t.scrollLeft), t.scrollWidth, t.clientWidth, t.offsetHeight - t.clientHeight] } })
console.log('bar', JSON.stringify(await at()))
const drag = async dx => {
  const b = await p.locator('#hsTrack').boundingBox(), s = await at(), [l, sw, cw, bar] = s.t, tw = cw * cw / sw, x = b.x + (l / sw) * cw + tw / 2, y = b.y + b.height - Math.max(3, bar / 2)
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y, { steps: 10 }); await sleep(60); await p.mouse.up()
}
for (const [re, wait, dx] of [[/^gr:3.*rmks/, 80, -120], [/^dn:0/, 80, 200], [/^gr:3.*rmks/, 300, -120], [/^dn:0/, 300, 200], [/^gr:2.*rmks/, 1500, 150], [/^gr:2.*rmks/, 1500, -150]]) {
  await go1(p, re, 0); await sleep(wait); const a = await at(); await drag(dx); await sleep(300); const c = await at(); await sleep(1600); const z = await at()
  console.log(['foot bar dragged ' + dx + ' at ' + wait + 'ms', String(re), (dx < 0 ? c.x < a.x : c.x > a.x) && c.x === z.x && c.y === z.y ? 'PASS' : 'FAIL', `x ${a.x} > ${c.x} > later ${z.x}, y ${a.y} > ${c.y} > ${z.y}`].join(' | '))
}
await pic(p, `${T}-bar`)
await p.click('.chgwin .win-x'); await show(p, 'board', 2); await hist(p, 'Wed')
try {
  await go1(p, /^fr:2/, 900); const n = p.locator('#sbBoard [data-bfld="fr:2.1.1.1"]'); const b = await n.boundingBox()
  await p.locator('#sbBoard button:visible', { hasText: /^CX$/ }).evaluateAll((bs, y) => bs.sort((a, c) => Math.abs(a.getBoundingClientRect().top - y) - Math.abs(c.getBoundingClientRect().top - y))[0].click(), b.y); await sleep(300)
  console.log('CX choices', await p.locator('#cxPop').innerText().then(t => t.replace(/\s+/g, ' ').slice(0, 120))); await p.locator('#cxPop button').first().click(); await sleep(400); await p.keyboard.press('Escape'); await sleep(150)
  await row(p, 'a line struck off, its remark pressed', await go1(p, /^fr:2/), `${T}-cx`, true)
} catch (e) { console.log('CX NOT DONE', String(e).slice(0, 150)) }
try {
  await go1(p, /^gr:2.*rmks/, 900); const c = await p.evaluate(() => { let r = window.__w.el; while (r && ![...r.querySelectorAll('button')].some(b => b.textContent.trim() === '✕')) r = r.parentElement; const x = [...r.querySelectorAll('button')].find(b => b.textContent.trim() === '✕'); x.click(); return x.outerHTML.slice(0, 90) }); await sleep(500)
  console.log('row deleted by', c, 'lines', (await lines(p)).length, 'dialog', await p.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].filter(e => e.offsetHeight && !e.classList.contains('chgwin')).map(e => e.innerText.slice(0, 90)))); await pic(p, `${T}-deleted`)
  const left = (await lines(p)).slice(0, 4); console.log(JSON.stringify(left)); for (const i of [0, 1, 2]) { await p.evaluate(() => window.__w.reset()); await p.locator('.chgwin button.cw-l').nth(i).click(); await sleep(1500); await row(p, 'after the delete, line ' + i, await p.evaluate(() => window.__w.read()), `${T}-del${i}`, true) }
} catch (e) { console.log('delete NOT DONE', String(e).slice(0, 150)); await pic(p, `${T}-delete-notdone`) }
console.log('# errors', p.errs.join(';')); await p.b.close()
