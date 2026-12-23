/* ONE PRESS OF A CONTROL WITH THE CARET IN A CHANGED SCHEDULE BOX ([INTIME-GLUED-TIME], the redesign's step 0, 23 Dec 26):
   the box is left and the same click sent again in one turn (ui/textedit.ts). On the built app, by a real mouse and a real
   tap, in Chromium and WebKit, on Edit Schedule and the Scheduler Board: the order of save, control and redraw; the control
   hears the press once; a menu stands by its button; "+ In-time" puts the caret in the new line of the page pressed; a file
   button and a download still work; a paste with real plain words.
   ONLY=<part of a case's name>, ENGINE=chromium|webkit, SIZE=desk|phone narrow it. Run from raptor-port/, the build made:
     HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/itr-oneturn.mjs */
import { chromium, webkit } from '@playwright/test'
import * as I from './ith-lib.mjs'

const ONLY = process.env.ONLY || ''
const ENGINES = [['chromium', chromium], ['webkit', webkit]].filter(([n]) => !process.env.ENGINE || process.env.ENGINE === n)
const PHONES = process.env.SIZE ? [process.env.SIZE === 'phone'] : [false, true]
const root = s => s === 'board' ? '#sbBoard' : '#eWeek'
const toBox = s => s === 'board' ? '#sbBoard [data-bfld="ff:0.0.0.to"]:visible' : '#eWeek [data-txt="ff:0.0.0.to"]:visible'
const to = w => w.page.evaluate(() => window.DAYS[0].waves[0].formations[0].to)
const count = w => w.page.evaluate(() => { const d = window.DAYS[0], v = d.waves[0]; return [d.waves.length, v.formations.length, (v.intimes || []).length] })

/* what happened, in order. The watcher of the page's own changes speaks when no script is running, as React's redraw does */
const watch = w => w.page.evaluate(() => {
  const log = window.__log = []
  const say = (x, o) => log.push([x, o].filter(v => v != null).join(' '))
  document.addEventListener('mousedown', e => say('press', e.defaultPrevented || undefined), true)
  document.addEventListener('focusout', () => say('left'), true)
  document.addEventListener('click', e => say('click', `${e.constructor.name} detail=${e.detail} connected=${e.target.isConnected}`), true)
  window.addEventListener('click', () => say('acted'))
  new MutationObserver(() => { if (log.at(-1) !== 'redraw') say('redraw') }).observe(document.body, { childList: true, subtree: true })
})
const fresh = w => w.page.evaluate(() => { window.__log.length = 0 })
const log = w => w.page.evaluate(() => window.__log.slice())

async function press(w, sel) {
  const loc = w.page.locator(sel).first()
  await loc.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await I.sleep(250)
  const b = await loc.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2
  if (w.phone) await w.page.touchscreen.tap(x, y)
  else { await w.page.mouse.move(x, y); await w.page.mouse.down(); await I.sleep(80); await w.page.mouse.up() }
}
let mins = 1
const nextTime = () => `11:${String(mins++ % 60).padStart(2, '0')}`
/* a take-off typed, the caret left in its box */
async function change(w, s) {
  const t = nextTime(); await press(w, toBox(s)); await I.sleep(150)
  await w.page.keyboard.press('Control+A'); await w.page.keyboard.type(t); await I.sleep(60)
  return t
}
const away = async w => { await w.page.keyboard.press('Escape'); await I.sleep(250) }
/* where an open menu stands from its button: the same after a changed box as with nothing typed */
const beside = (w, s, sel) => w.page.evaluate(([r, q]) => {
  const m = document.querySelector('.wavemenu'), b = [...document.querySelectorAll(`${r} ${q}`)].find(e => e.getClientRects().length)
  if (!m || !b) return m ? 'no button' : 'no menu'
  const a = m.getBoundingClientRect(), c = b.getBoundingClientRect()
  return [Math.round(a.left - c.left), Math.round(a.top - c.top)]
}, [root(s), sel])
const same = (a, b) => Array.isArray(a) && Array.isArray(b) && Math.abs(a[0] - b[0]) <= 2 && Math.abs(a[1] - b[1]) <= 2 ? 'beside' : `now ${a}, with nothing typed ${b}`
/* save, then the control on the page as pressed, then the redraw: never a redraw between, and one click heard */
function order(name, l) {
  const cut = l.slice(l.findIndex(x => x.startsWith('left')))
  const clicks = l.filter(x => x.startsWith('click')), acted = l.filter(x => x === 'acted').length
  const i = cut.findIndex(x => x.startsWith('click'))
  I.check(`${name}: the box is left, then one click on the page as pressed, no redraw between`,
    { left: cut[0], next: cut[i]?.replace(/ detail=\d+/, '').replace(/^click \w+/, 'click'), between: cut.slice(1, i).filter(x => x === 'redraw').length, clicks: clicks.length },
    { left: 'left', next: 'click connected=true', between: 0, clicks: 1 })
  I.record(`  ${name}`, l); return acted
}

const cases = []
const menus = { week: [['C', '[data-stcfg="0.0.0.0"]']], board: [['C', '[data-stcfg="0.0.0.0"]'], ['+ Block', '[data-dwadd="0"]'], ['+ Wave', '[data-wvadd="0"]']] }
for (const s of ['week', 'board']) {
  for (const [n, sel] of menus[s]) cases.push([`${n} ${s}`, s, async (w, id) => {
    await press(w, `${root(s)} ${sel}:visible`); await I.sleep(400); const plain = await beside(w, s, sel); await away(w)
    const t = await change(w, s); await fresh(w); await press(w, `${root(s)} ${sel}:visible`); await I.sleep(500)
    order(id, await log(w)); I.check(`${id}: saved, and the menu beside its button`, [await to(w), same(await beside(w, s, sel), plain)], [t, 'beside'])
    await I.shot(w, id.replace(/\W+/g, '-')); await away(w)
  }])
  cases.push([`+ In-time ${s}`, s, async (w, id) => {
    const was = await count(w), t = await change(w, s); await fresh(w); await press(w, `${root(s)} [data-itadd="0|0"]:visible`); await I.sleep(500)
    order(id, await log(w))
    const at = await w.page.evaluate(() => { const a = document.activeElement; return [a?.closest('#sbBoard') ? 'board' : a?.closest('#eWeek') ? 'week' : 'nowhere', a?.dataset?.itline || null] })
    I.check(`${id}: saved, one line more, the caret in it`, [await to(w), (await count(w))[2] - was[2], ...at], [t, 1, s, `0|0|${was[2]}`]); await away(w)
  }])
  if (s === 'board') cases.push([`+ Line ${s}`, s, async (w, id) => {   // the week has no such button
    const was = await count(w), t = await change(w, s); await fresh(w); await press(w, `${root(s)} [data-gline="0.0"]:visible`); await I.sleep(500)
    order(id, await log(w)); I.check(`${id}: saved, one line more`, [await to(w), (await count(w))[1] - was[1]], [t, 1]); await away(w)
  }])
  cases.push([`file and download ${s}`, s, async (w, id) => {
    await w.page.evaluate(r => {
      const b = document.createElement('div'); b.id = 'probeBtns'; b.style.cssText = 'position:fixed;left:40%;top:40%;z-index:99999;background:#fff'
      b.innerHTML = '<button id="pf" style="padding:14px">file</button><button id="pd" style="padding:14px">download</button><input id="pi" type="file" hidden>'
      ;(document.querySelector('#schedBoard') && r === '#sbBoard' ? document.querySelector('#schedBoard') : document.body).appendChild(b)
      b.querySelector('#pf').onclick = () => b.querySelector('#pi').click()
      b.querySelector('#pd').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['x'])); a.download = 'x.txt'; a.click() }
    }, root(s))
    let t = await change(w, s)
    const [f] = await Promise.all([w.page.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), press(w, '#pf')])
    I.check(`${id}: the file window opens`, [await to(w), !!f], [t, true])
    t = await change(w, s)
    const [d] = await Promise.all([w.page.waitForEvent('download', { timeout: 5000 }).catch(() => null), press(w, '#pd')])
    I.check(`${id}: the file is saved`, [await to(w), d?.suggestedFilename()], [t, 'x.txt'])
    await w.page.evaluate(() => document.querySelector('#probeBtns').remove()); await away(w)
  }])
  cases.push([`slid off ${s}`, s, async (w, id) => {
    if (w.phone) return
    const was = await count(w), old = await to(w); await change(w, s)
    const b = await w.page.locator(`${root(s)} [data-itadd="0|0"]:visible`).first().boundingBox()
    await w.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await w.page.mouse.down(); await w.page.mouse.move(b.x + b.width / 2, b.y + 60, { steps: 5 }); await w.page.mouse.up(); await I.sleep(400)
    const caret = await w.page.evaluate(() => { const d = document.activeElement?.dataset; return d?.txt || d?.bfld || null })
    I.check(`${id}: nothing pressed, nothing saved, the caret still in the box`, [await count(w), await to(w), caret], [was, old, 'ff:0.0.0.to']); await away(w)
    I.check(`${id}: Escape puts the old time back`, await to(w), old)
  }])
}
/* the paste, by the keys from a real clipboard (Chromium alone lets a script fill one) */
cases.push(['paste week', 'week', async (w, id) => {
  if (w.engine !== 'chromium' || w.phone) return
  await w.ctx.grantPermissions(['clipboard-read', 'clipboard-write'])
  const put = (plain, html) => w.page.evaluate(([p, h]) => navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([p], { type: 'text/plain' }), 'text/html': new Blob([h], { type: 'text/html' }) })]), [plain, html])
  const lines = () => w.page.evaluate(() => window.DAYS[0].waves[0].intimes.slice(0, 2)), sel = I.lineSel('week', 0, 0, 0)
  await put('VL IN TIME 0900\nRU IN TIME 1000', '<p>VL IN TIME 0<b style="color:red">900</b></p><p>RU IN TIME 1000</p>')
  await press(w, sel); await I.sleep(150); const was = await w.page.locator(sel).first().textContent()
  await w.page.keyboard.press('Control+A'); await w.page.keyboard.press('Control+V'); await I.sleep(150)
  I.record(`  ${id} markup`, await w.page.locator(sel).first().evaluate(e => e.innerHTML))
  await w.page.keyboard.press('Control+Z'); await I.sleep(150)
  I.check(`${id}: the browser's own Undo of typing takes the paste back`, await w.page.locator(sel).first().textContent(), was)
  await w.page.keyboard.press('Control+A'); await w.page.keyboard.press('Control+V'); await w.page.keyboard.press('Enter'); await I.sleep(500)
  I.check(`${id}: two lines`, await lines(), ['VL IN TIME 09:00', 'RU IN TIME 10:00'])
}])

for (const [engine, how] of ENGINES) for (const phone of PHONES) {
  const w = await I.world({ phone, engine: how }); w.engine = engine
  await watch(w)
  for (const [name, s, run] of cases) {
    const id = `${engine} ${phone ? 'phone' : 'desk'} ${name}`
    if (ONLY && !id.includes(ONLY)) continue
    try { await I.show(w, s, 0); await run(w, id) } catch (e) { I.check(id, 'broke: ' + String(e.message).split('\n')[0], 'ran') }
  }
  I.check(`${engine} ${phone ? 'phone' : 'desk'}: no errors`, w.errors, [])
  await w.browser.close()
}
await I.finishWalk(I.tally())
