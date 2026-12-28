// Four small drawings for the look-back accounts job, on the running app (chat 621, 28 Dec 26): the two bell lines
// (D4493, D4495), the Leave War posting's question card in the agreed look (D4346), and the SXO words on Quals (R7-5).
// Run from a built raptor-port folder:  node --import ./scripts/pc-browser.mjs <this file> desktop|phone [bell|post|sxo]
// Its helpers and the card's look are those of the agreed drawing, docs/mock/2026-12-22-shared-delete/shoot.mjs.
// The build is served inside the test browser (no server). OUT may be given in the environment.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, extname } from 'node:path'
const APP = process.cwd().replaceAll('\\', '/')
const { chromium, webkit } = createRequire(APP + '/package.json')('playwright')
const BUILD = APP + '/dist', ORIGIN = 'http://localhost:4621'
const device = process.argv[2] || 'desktop', phone = device === 'phone'
const part = process.argv[3] || 'all', does = n => part === 'all' || part === n
const OUT = process.env.OUT || 'D:/raptor-work/621/shots'
mkdirSync(OUT, { recursive: true })
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' }
const WIN = '[data-testid="win-inputedit"]', ISO = '2026-07-15', TITLE = 'Range safety brief', BELL = '[data-testid=bell-list]'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const browser = await (phone ? webkit : chromium).launch()

async function world() {
  const context = await browser.newContext(phone
    ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }
    : { viewport: { width: 1229, height: 584 }, deviceScaleFactor: 2.5 })              // his PC, 1536 x 730 at 125%
  await context.clock.setFixedTime(new Date('2026-07-06T09:00:00+08:00'))
  await context.route(ORIGIN + '/**', async route => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname)
    let f = join(BUILD, p)
    if (p === '/' || !existsSync(f) || !extname(p)) f = join(BUILD, 'index.html')
    await route.fulfill({ status: 200, body: readFileSync(f), contentType: TYPES[extname(f)] || 'application/octet-stream' })
  })
  const page = await context.newPage()
  page.on('pageerror', e => console.log('PAGEERROR', e.message))
  const press = async sel => { const l = (typeof sel === 'string' ? page.locator(sel) : sel).filter({ visible: true }).first(); await (phone ? l.tap() : l.click()) }
  return { context, page, press }
}
async function sign({ page, press }, name, pass) {
  await page.goto(ORIGIN + '/')
  await page.locator('#luser').waitFor()
  await page.fill('#luser', name); await page.fill('#lpass', pass)
  await press('#loginForm button[type=submit]')
  await page.waitForSelector('#vWeek .day', { state: 'attached' })
}
async function go({ page, press }, to) {
  const top = page.locator(`#topnav a[data-page=${to}]:visible`)
  if (await top.count()) await press(top)
  else { await press('#burger'); await press(`#drawerNav a[data-page=${to}]`) }
}
async function inputs(w) {
  await go(w, 'inputs')
  await w.page.locator('#inNew:visible, #inListBtn:visible').first().waitFor()
  if (await w.page.locator('#inListBtn[aria-pressed="false"]').count()) await w.press('#inListBtn')
}
async function pick({ page, press }, names) {
  const ids = await page.evaluate(ns => ns.map(cs => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === cs)), names)
  assert.ok(ids.every(Boolean), 'every name is on the roster: ' + names)
  for (const id of ids) if (await page.locator(`${WIN} [data-pp="${id}"]`).getAttribute('aria-pressed') !== 'true') await press(`${WIN} [data-pp="${id}"]`)
  const on = await page.evaluate(s => [...document.querySelectorAll(`${s} [data-pp][aria-pressed="true"]`)].map(b => b.getAttribute('data-pp')), WIN)
  for (const id of on) if (!ids.includes(id)) await press(`${WIN} [data-pp="${id}"]`)
}
const saved = async page => { await sleep(900); await page.waitForFunction(() => !/Saving…|Not saved/.test(document.body.innerText), null, { timeout: 15000 }) }
async function file(w, names) {
  const { page, press } = w
  await inputs(w); await press('#inNew'); await page.locator(WIN).waitFor()
  await page.selectOption('#inpEditType', 'Meeting')
  await press(`${WIN} [data-testid="pp-several"]`)
  await pick(w, names)
  for (let i = 0; i < 24 && !(await page.locator(`#inpEdCal [data-iso="${ISO}"]`).count()); i++) await press('#inpEdCal button[aria-label="Next month"]')
  await press(`#inpEdCal [data-iso="${ISO}"]`); await press(`#inpEdCal [data-iso="${ISO}"]`)
  if (await page.locator('#inpEditAllday').count() && await page.locator('#inpEditAllday').isChecked()) await press('#inpEditAllday')
  await page.fill('#inpEditStart', '14:00'); await page.fill('#inpEditEnd', '15:00'); await page.fill('#inpEditOwnTitle', TITLE)
  await press('#inpEditSave'); await page.locator(WIN).waitFor({ state: 'detached' })
  await saved(page)
}
const rec = page => page.evaluate(t => { const r = window.INPUTS.find(x => x.title === t); return r && { by: window.PEOPLE[r.by]?.cs, people: r.people.map(e => window.PEOPLE[e.p]?.cs) } }, TITLE)
const clip = (page, b, m = 10) => { const v = page.viewportSize(), x = Math.max(0, b.x - m), y = Math.max(0, b.y - m); return { x, y, width: Math.min(v.width - x, b.width + 2 * m), height: Math.min(v.height - y, b.height + 2 * m) } }
const hush = page => page.evaluate(() => document.querySelectorAll('.toast,#toast,.toasts').forEach(e => { e.style.visibility = 'hidden' }))
async function snap(page, name, b, m) { await page.screenshot({ path: `${OUT}/${device}-${name}.png`, clip: clip(page, b, m) }); console.log('pictured', name) }

/* THE CARD'S AGREED LOOK, word for word the final look of the drawing of record (D4346: DARK, ROOM and A of its script) */
const FINAL = '.askcard{background:var(--panel,#14181d);border-color:var(--edge-2,#39424d);box-shadow:0 10px 28px rgba(0,0,0,.5)}.askcard::before{border-color:var(--edge-2,#39424d)!important}.askcard-q{font-size:13px}.askcard-sub{font-size:12px;color:var(--ink-3,#8a96a3)}'
  + '.askcard{width:min(320px,calc(100vw - 16px));padding:14px;gap:13px}.askcard-sub{margin-top:-8px}'
  + '.askcard-btns .abtn{flex:1 1 auto;padding-inline:10px}.askcard-btns:not(:has(> :nth-child(3))) .abtn{flex-basis:0}'

async function bell(w) { await w.press('.bellbtn'); await w.page.locator(BELL).waitFor(); await sleep(300) }
/* a drawn line: Saber's own real unread line, only its words changed, so the bell round it (its foot too) is the app's own */
async function drawLine(page, name, day, what) {
  await page.evaluate(({ name, day, what, BELL }) => {
    const line = document.querySelector(BELL + ' .bl-line'); line.__was ??= line.innerHTML; line.innerHTML = line.__was
    const w = line.querySelector('.bl-what'); w.textContent = w.textContent.replace(/^Deleted/, what)
    const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT)
    for (let n; (n = walk.nextNode());) n.nodeValue = n.nodeValue.replace('Range safety brief', name).replace('Wed 15 Jul', day)
  }, { name, day, what, BELL })
  await sleep(150); console.log('  drawn:', JSON.stringify(await page.locator(BELL).innerText()))
}

const t0 = Date.now()
const parts = {
  async bell() {
    const w = await world(), { page } = w
    await sign(w, 'us', 'us'); await file(w, ['Drifter', 'Hex', 'Ranger', 'Saber'])
    await inputs(w); await w.press(page.getByText(TITLE, { exact: true })); await page.locator(WIN).waitFor(); await sleep(400)
    await w.press('#inpEditDel'); await w.press('[data-testid=inped-delall-yes]')
    await page.locator(WIN).waitFor({ state: 'detached' }); await saved(page); assert.equal(await rec(page), undefined)
    await sign(w, 'ad', 'a'); await bell(w)
    const lines = page.locator(BELL + ' .bl-line'), real = await page.locator(BELL).innerText()
    console.log("Saber's real bell:", JSON.stringify(real)); assert.equal(await lines.count(), 2); await lines.nth(1).evaluate(e => { e.style.display = 'none' });   /* his older "You were added": the example has none */ assert.match(real, /Range safety brief[\s\S]*Deleted · Ranger[\s\S]*Mark all read/)
    for (const [n, name, day, what] of [
      ['bell-takenoff', TITLE, 'Wed 15 Jul', 'Outlaw taken off'],
      ['bell-emptied', TITLE, 'Wed 15 Jul', 'Deleted with only Outlaw left in it'],
      ['bell-allavail', 'Squadron sports', 'Fri 17 Jul', 'Deleted for ALL AVAIL'],
    ]) { await drawLine(page, name, day, what); await hush(page); await snap(page, n, await page.locator(BELL).boundingBox()) }
    await w.context.close()
  },
  async post() {
    const w = await world(), { page, press } = w, PID = 'wolf', DAY = '2026-07-20', SHEET = '.bidsheet[role="dialog"]'
    await sign(w, 'ad', 'a'); await go(w, 'leavewar')
    await page.waitForSelector('[data-testid^="row-"]'); await sleep(600)
    const m = page.locator('[data-testid="month-JUL"]:visible').first(); if (await m.count()) { await m.click(); await sleep(900) }
    const c = page.locator(`[data-testid="cell-${PID}-${DAY}"]`).first()
    await c.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(400)
    const at = await c.evaluate(e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 } })
    if (phone) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y)
    await page.locator(SHEET).waitFor(); await sleep(500)
    for (const s of ['bid-more', 'bid-postout', 'po-delete', 'po-confirm']) { await press(`[data-testid="${s}"]`); await sleep(phone ? 650 : 300) }
    const card = page.locator('[data-testid="po-delete-ask"]'); await card.waitFor(); console.log('card:', JSON.stringify(await card.innerText()))
    const measure = () => card.evaluate(k => { const r = k.getBoundingClientRect(), b = [...k.querySelectorAll('button')].map(x => x.getBoundingClientRect()); return { card: Math.round(r.width) + 'x' + Math.round(r.height), buttons: b.map(x => Math.round(x.width) + 'x' + Math.round(x.height)), on: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, del: getComputedStyle(k.querySelector('.po-del')).borderStyle } })
    const crop = async n => {                                      // the whole sheet with its card
      const b = await page.evaluate(s => { const w = document.querySelector(s).getBoundingClientRect(), k = document.querySelector('.askcard').getBoundingClientRect(); const x = Math.min(w.left, k.left), y = Math.max(0, Math.min(k.top, w.top)); return { x, y, width: Math.max(w.right, k.right) - x, height: Math.min(innerHeight, Math.max(k.bottom, w.bottom)) - y } }, SHEET)
      await hush(page); await snap(page, n, b, 6)
    }
    console.log('  today', JSON.stringify(await measure())); await crop('post-today')
    await page.evaluate(css => { const e = document.createElement('style'); e.textContent = css; document.head.append(e); window.dispatchEvent(new Event('resize')) }, FINAL)
    await sleep(300); const f = await measure(); console.log('  new', JSON.stringify(f)); assert.ok(f.on, 'the card stays on the screen'); assert.equal(f.del, 'dashed')
    await crop('post-new')
    /* D4660 (28 Dec 26): the same card, its Delete in the app's own reddish look (.abtn.danger), nothing else changed */
    const red = await card.evaluate(k => { const b = k.querySelector('.po-del'); b.classList.remove('po-del'); b.classList.add('danger'); const s = getComputedStyle(b); return [b.className, s.borderStyle, s.borderColor, s.color, s.backgroundColor] })
    await sleep(200); const g = await card.evaluate(k => [...k.querySelectorAll('button')].map(x => { const r = x.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height) }))
    console.log('  red', JSON.stringify(red), JSON.stringify(g)); assert.deepEqual(g, f.buttons); assert.equal(red[1], 'solid')
    /* marked for him: an amber outline a little outside the button, the change named beside it (D853, D1222) */
    await card.evaluate(k => { const r = k.querySelector('.danger').getBoundingClientRect(), a = (css, t) => { const e = document.createElement('div'); e.textContent = t; e.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;' + css; document.body.append(e) }
      a(`left:${r.left - 5}px;top:${r.top - 5}px;width:${r.width + 10}px;height:${r.height + 10}px;border:2px solid #f6b73c;border-radius:13px;box-sizing:border-box`, '')
      a(`left:${r.left + 112}px;top:${r.top - 24}px;height:19px;padding:0 8px;border-radius:6px;background:#f6b73c;color:#1a1204;font:700 12px/19px system-ui,sans-serif;white-space:nowrap`, 'Delete is now red') })
    await crop('post-red'); await w.context.close()
  },
  async sxo() {
    const NEW = process.env.SXO_WORDS || "the Highlight filters, and the SXO group and Manning counters on the Leave War", OLD = 'the VIEW AS filter, and who is appointed a scheduler automatically'
    const w = await world(), { page, press } = w
    await sign(w, 'ad', 'a'); await go(w, 'quals')
    await press('#qEdit'); await press('#qEditQuals')
    const th = page.locator('th[data-col="sxo"]').filter({ visible: true }).first(); await th.waitFor()
    await th.evaluate(e => e.scrollIntoView({ block: 'center', inline: 'center' })); await sleep(300)
    const title = await th.getAttribute('title'); console.log('heading words:', title); assert.ok(title.includes(OLD))
    await press(th.locator('.qdel')); await page.waitForFunction(o => document.body.innerText.includes(o), OLD, { timeout: 4000 })
    const said = await page.evaluate(o => { const all = [...document.querySelectorAll('body *')].filter(e => e.textContent.includes(o) && ![...e.children].some(c => c.textContent.includes(o)) && e.getBoundingClientRect().width > 0); all[0].setAttribute('data-mk', 'note'); return all[0].textContent }, OLD)
    console.log('note:', said)
    const both = async n => {
      const b = await page.evaluate(() => { const r = e => { const x = e.getBoundingClientRect(); return { x: x.x, y: x.y, r: x.right, b: x.bottom } }; return { note: r(document.querySelector('[data-mk=note]')), head: r([...document.querySelectorAll('th[data-col="sxo"]')].find(e => e.getBoundingClientRect().width > 0)) } })
      /* two spots far apart on the screen, so two pictures: the pressed heading with its neighbours, and the note */
      console.log('  places', JSON.stringify(b)); const x = Math.max(0, b.head.x - 200)
      await snap(page, n + '-head', { x, y: b.head.y, width: b.head.r + 200 - x, height: b.head.b - b.head.y + 60 }, 6)
      await snap(page, n + '-note', { x: b.note.x, y: b.note.y, width: b.note.r - b.note.x, height: b.note.b - b.note.y }, 8)
    }
    await both('sxo-today')
    await page.evaluate(([o, n]) => { const e = document.querySelector('[data-mk=note]'); e.textContent = e.textContent.replace(o, n) }, [OLD, NEW]); await sleep(100)
    console.log('new note:', await page.locator('[data-mk=note]').textContent()); await both('sxo-new')
    await w.context.close()
  },
}
await Promise.all(Object.keys(parts).filter(does).map(async n => { try { await parts[n]() } catch (e) { console.log('STOPPED', n, e.message.slice(0, 900)); process.exitCode = 1 } }))
await browser.close(); console.log('done in', Math.round((Date.now() - t0) / 1000), 's')
