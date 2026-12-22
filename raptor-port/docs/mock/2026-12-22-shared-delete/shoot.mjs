// The delete question on a shared input (his D4239) — today's screens, then the proposal drawn on them.
// Run from a built raptor-port folder:  node --import ./scripts/pc-browser.mjs <this file> desktop|phone [today|five|rest]
// The build is served inside the test browser (no server). BUILD and OUT may be given in the environment.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, extname } from 'node:path'
const APP = process.env.APP || 'D:/raptor-work/511/app/raptor-port'
const { chromium, webkit } = createRequire(APP + '/package.json')('playwright')
const BUILD = APP + '/dist', ORIGIN = 'http://localhost:4511'
const device = process.argv[2] || 'desktop', phone = device === 'phone'
const part = process.argv[3] || 'all', does = n => part === 'all' || part === n          // today | five | rest, each a world of its own
const OUT = process.env.OUT || 'D:/raptor-work/511/shots'
mkdirSync(OUT, { recursive: true })
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' }
const WIN = '[data-testid="win-inputedit"]', ISO = '2026-07-15', TITLE = 'Range safety brief'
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
async function inputs({ page, press }) {
  const top = page.locator('#topnav a[data-page=inputs]:visible')
  if (await top.count()) await press(top)
  else { await press('#burger'); await press('#drawerNav a[data-page=inputs]') }
  await page.locator('#inNew:visible, #inListBtn:visible').first().waitFor()
  if (await page.locator('#inListBtn[aria-pressed="false"]').count()) await press('#inListBtn')
}
const idsOf = (page, names) => page.evaluate(ns => ns.map(cs => Object.keys(window.PEOPLE).find(id => window.PEOPLE[id].cs === cs)), names)
async function pick(w, names) {
  const { page, press } = w, ids = await idsOf(page, names)
  assert.ok(ids.every(Boolean), 'every name is on the roster: ' + names)
  for (const id of ids) if (await page.locator(`${WIN} [data-pp="${id}"]`).getAttribute('aria-pressed') !== 'true') await press(`${WIN} [data-pp="${id}"]`)
  const on = await page.evaluate(s => [...document.querySelectorAll(`${s} [data-pp][aria-pressed="true"]`)].map(b => b.getAttribute('data-pp')), WIN)
  for (const id of on) if (!ids.includes(id)) await press(`${WIN} [data-pp="${id}"]`)
}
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
const saved = async page => { await sleep(900); await page.waitForFunction(() => !/Saving…|Not saved/.test(document.body.innerText), null, { timeout: 15000 }) }
async function open(w) {
  const { page, press } = w
  await inputs(w)
  await press(page.getByText(TITLE, { exact: true }))
  await page.locator(WIN).waitFor(); await sleep(400)
}
async function shot(page, name, sel) {
  await page.evaluate(() => document.querySelectorAll('.toast,#toast,.toasts').forEach(e => { e.style.visibility = 'hidden' }))
  const o = { path: `${OUT}/${device}-${name}.png` }
  if (sel) { const b = await page.locator(sel).filter({ visible: true }).first().boundingBox(); o.clip = clip(page, b) }
  await page.screenshot(o); console.log('pictured', name)
}
async function shotAsk(page, name) {
  const b = await page.evaluate(w => {
    const win = document.querySelector(w).getBoundingClientRect(), foot = document.querySelector(w + ' .airpop-foot').getBoundingClientRect()
    const c = [...document.querySelectorAll('.askcard')].find(e => e.getBoundingClientRect().width > 0)
    const top = c ? c.getBoundingClientRect().top - 26 : foot.top - 90
    return { x: win.left, y: top, width: win.width, height: win.bottom - top }
  }, WIN)
  await page.evaluate(() => document.querySelectorAll('.toast,#toast,.toasts').forEach(e => { e.style.visibility = 'hidden' }))
  await page.screenshot({ path: `${OUT}/${device}-${name}.png`, clip: clip(page, b, 0) }); console.log('pictured', name)
}
const clip = (page, b, m = 10) => { const v = page.viewportSize(), x = Math.max(0, b.x - m), y = Math.max(0, b.y - m); return { x, y, width: Math.min(v.width - x, b.width + 2 * m), height: Math.min(v.height - y, b.height + 2 * m) } }

/* THE PROPOSAL, on the app's own card: its own second line (.askcard-sub, as other cards use) names everyone; "Take only
   me out" is the app's own plain button beside Delete and Keep. Nothing of the card is restyled. */
/* THE LOOKS (his 22 Dec 26: "seems like everything is pushed too far right"): the words and the buttons share both edges (A),
   the buttons start under the words at their size today (B), or one answer a line (C). */
const ROOM = '.askcard{width:min(320px,calc(100vw - 16px));padding:14px;gap:13px}.askcard-sub{margin-top:-8px}'
const LOOKS = {
  A: ROOM + '.askcard-btns .abtn{flex:1 1 auto;padding-inline:10px}.askcard-btns:not(:has(> :nth-child(3))) .abtn{flex-basis:0}',
  B: ROOM + '.askcard-btns{justify-content:flex-start}',
  C: ROOM + '.askcard-btns{flex-direction:column}',
}
const DARK = '.askcard{background:var(--panel,#14181d);border-color:var(--edge-2,#39424d);box-shadow:0 10px 28px rgba(0,0,0,.5)}.askcard::before{border-color:var(--edge-2,#39424d)!important}.askcard-q{font-size:13px}.askcard-sub{font-size:12px;color:var(--ink-3,#8a96a3)}'
LOOKS.final = DARK + LOOKS.A                                                                    // his pick, 22 Dec 26 (D4346)
async function look(page, card, l) {
  await page.evaluate(css => {
    let e = document.getElementById('mk-look'); if (!e) { e = document.createElement('style'); e.id = 'mk-look'; document.head.append(e) }
    e.textContent = css; window.dispatchEvent(new Event('resize'))
  }, LOOKS[l])
  await sleep(250)
  const m = await page.evaluate(c => {
    const k = document.querySelector('[data-testid="' + c + '"]'), r = k.getBoundingClientRect(), q = k.querySelector('.askcard-q').getBoundingClientRect()
    const b = [...k.querySelectorAll('button')].map(x => x.getBoundingClientRect())
    return { words: Math.round(q.left - r.left), first: Math.round(b[0].left - r.left), right: Math.round(r.right - b.at(-1).right), sizes: b.map(x => Math.round(x.width) + 'x' + Math.round(x.height)), card: Math.round(r.width) + 'x' + Math.round(r.height), on: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, fits: b.every(x => x.right <= r.right - 8) }
  }, card)
  console.log('  look', l, JSON.stringify(m)); assert.ok(m.on && m.fits, 'the look holds its buttons on the screen')
}
async function propose(page, card, { names, me }) {
  await page.evaluate(({ card, names, me }) => {
    const c = document.querySelector(`[data-testid="${card}"]`)
    if (!c) throw new Error('no card ' + card)
    const q = c.querySelector('.askcard-q'), row = c.querySelector('.askcard-btns')
    if (!q || !row) throw new Error('the card is not as expected: ' + c.outerHTML)
    const sub = document.createElement('div'); sub.className = 'askcard-sub mk-new'; sub.textContent = names
    q.after(sub)
    if (me) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn mk-new'; b.textContent = 'Take only me out'
      row.querySelector('.danger').after(b)
    }
    window.dispatchEvent(new Event('resize'))
  }, { card, names, me })
  await sleep(250)
  const m = await page.evaluate(card => {
    const c = document.querySelector(`[data-testid="${card}"]`), r = c.getBoundingClientRect(), bs = [...c.querySelectorAll('button')].map(b => { const x = b.getBoundingClientRect(); return { t: b.textContent, l: x.left, r: x.right, top: x.top } })
    return { card: [r.left, r.top, r.right, r.bottom].map(Math.round), inside: bs.every(b => b.l >= r.left && b.r <= r.right), oneRow: new Set(bs.map(b => Math.round(b.top))).size === 1, screen: [innerWidth, innerHeight], onScreen: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, sub: c.querySelector('.askcard-sub')?.textContent }
  }, card)
  console.log('  measured', JSON.stringify(m)); assert.ok(m.inside && m.onScreen, 'the card holds its buttons and stays on the screen')
}

const t0 = Date.now()
try {
  /* 1 — today: Ranger files for himself and three, a scheduler adds Outlaw */
  if (does('today')) {
  const a = await world(); await sign(a, 'us', 'us'); await file(a, ['Drifter', 'Hex', 'Ranger', 'Tally'])
  console.log('filed', JSON.stringify(await rec(a.page)))
  await open(a); await a.press('#inpEditDel'); await a.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
  console.log('today, his own four:', await a.page.locator('[data-testid=inped-delall]').innerText())
  await shotAsk(a.page, 'today-count')
  await sign(a, 'ad', 'a'); await open(a); await pick(a, ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'])
  await a.press('#inpEditSave'); await a.page.locator(WIN).waitFor({ state: 'detached' }); await saved(a.page)
  console.log('a scheduler added one', JSON.stringify(await rec(a.page)))
  await open(a); await a.press('#inpEditDel'); await a.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
  await shotAsk(a.page, 'today-scheduler')
  await propose(a.page, 'inped-delall', { names: 'Drifter, Hex, Outlaw, Ranger and Tally', me: false })
  await look(a.page, 'inped-delall', 'A'); await shotAsk(a.page, 'new-scheduler'); await a.page.evaluate(() => document.getElementById('mk-look').remove())
  await sign(a, 'us', 'us'); await open(a)
  console.log('today, once added to: Delete buttons', await a.page.locator('#inpEditDel').count(), '|', await a.page.locator('[data-testid=inped-ro]').innerText())
  await shotAsk(a.page, 'today-locked')
  await a.context.close()
  }

  /* 2 — the window as it will stand once he may delete it again: the same five, filed by him */
  if (does('five')) {
  const b = await world(); await sign(b, 'us', 'us'); await file(b, ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'])
  await open(b); await b.press('#inpEditDel'); await b.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
  await propose(b.page, 'inped-delall', { names: 'Drifter, Hex, Outlaw, Tally and you', me: true })
  await shotAsk(b.page, 'new-five'); await shot(b.page, 'new-five-full')
  /* the bells: his real delete, what Hex is told today, what a scheduler is told today */
  await b.page.reload(); await sign(b, 'us', 'us'); await open(b); await b.press('#inpEditDel'); await b.press('[data-testid=inped-delall-yes]')
  await b.page.locator(WIN).waitFor({ state: 'detached' }); await saved(b.page); assert.equal(await rec(b.page), undefined)
  await sign(b, 'hex', 'x'); await b.press('.bellbtn'); await b.page.locator('[data-testid=bell-list]').waitFor(); await sleep(300)
  const lines = b.page.locator('[data-testid=bell-list] .bl-line'); console.log("Hex's bell:", JSON.stringify(await lines.allInnerTexts()))
  const html = await lines.first().evaluate(e => e.outerHTML)
  await shot(b.page, 'today-bell-hex', '[data-testid=bell-list]')
  await sign(b, 'ad', 'a'); await b.press('.bellbtn'); await b.page.locator('[data-testid=bell-list]').waitFor(); await sleep(300)
  console.log("Saber's bell today:", JSON.stringify(await b.page.locator('[data-testid=bell-list]').innerText()))
  await shot(b.page, 'today-bell-scheduler', '[data-testid=bell-list]')
  await b.page.evaluate(h => {
    const s = document.querySelector('[data-testid=bell-list] .bl-scroll'), t = document.createElement('div'); t.innerHTML = h
    const line = t.firstElementChild, w = line.querySelector('.bl-what'); w.textContent = w.textContent.replace(/^Deleted/, 'Deleted for all 5 people')
    const none = s.querySelector('[data-testid=bell-empty]'); if (none) none.style.display = 'none'
    s.prepend(line)
  }, html)
  await sleep(200); await shot(b.page, 'new-bell-scheduler', '[data-testid=bell-list]')
  await b.context.close()
  }

  /* the looks side by side, and another of the app's questions in look A */
  if (does('looks')) {
    const d = await world(); await sign(d, 'us', 'us'); await file(d, ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'])
    await open(d); await d.press('#inpEditDel'); await d.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
    await propose(d.page, 'inped-delall', { names: 'Drifter, Hex, Outlaw, Tally and you', me: true })
    for (const l of ['A', 'B', 'C']) { await look(d.page, 'inped-delall', l); await shotAsk(d.page, 'look-' + l) }
    await d.page.reload(); await sign(d, 'hex', 'x'); await open(d)
    await d.press(d.page.locator(WIN + ' button', { hasText: 'Take me out' })); await d.page.locator('[data-testid=inped-takeout-ask]').waitFor(); await sleep(250)
    await shotAsk(d.page, 'other-today'); await look(d.page, 'inped-takeout-ask', 'A'); await shotAsk(d.page, 'other-A')
    await d.context.close()
  }

  /* the rest of the app beside look A: the ✕ card (a copy of its own, .inped-xask) today and in look A, and a large question window */
  if (does('app')) {
    const e = await world(); await sign(e, 'us', 'us'); await file(e, ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'])
    await open(e); await e.page.fill('#inpEditOwnTitle', TITLE + ' 2')
    await e.page.keyboard.press('Escape'); await e.page.locator('[data-testid=inped-escask]').waitFor(); await sleep(250)
    const card = async n => { const b = await e.page.locator('[data-testid=inped-escask]').boundingBox(); await e.page.screenshot({ path: OUT + '/' + device + '-' + n + '.png', clip: clip(e.page, b, 14) }); console.log('pictured', n) }
    await card('xcard-today')
    await e.page.addStyleTag({ content: (ROOM + LOOKS.A).replaceAll('.askcard', '.inped-xask') }); await sleep(200)
    console.log('  xcard', JSON.stringify(await e.page.evaluate(() => { const c = document.querySelector('.inped-xask').getBoundingClientRect(); return [...document.querySelectorAll('.inped-xask button')].map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left - c.left), Math.round(r.width), Math.round(c.right - r.right), b.scrollWidth <= b.clientWidth] }) })))
    await card('xcard-A')
    await e.page.reload(); await sign(e, 'us', 'us'); await inputs(e); await e.press('#inNew'); await e.page.locator(WIN).waitFor()
    await e.page.selectOption('#inpEditType', 'Meeting')
    for (let i = 0; i < 24 && !(await e.page.locator('#inpEdCal [data-iso="2026-07-18"]').count()); i++) await e.press('#inpEdCal button[aria-label="Next month"]')
    await e.press('#inpEdCal [data-iso="2026-07-18"]'); await e.press('#inpEdCal [data-iso="2026-07-18"]')
    if (await e.page.locator('#inpEditAllday').count() && await e.page.locator('#inpEditAllday').isChecked()) await e.press('#inpEditAllday')
    await e.page.fill('#inpEditStart', '14:00'); await e.page.fill('#inpEditEnd', '15:00'); await e.page.fill('#inpEditOwnTitle', TITLE)
    await e.press('#inpEditSave'); await e.page.locator('[data-testid=oilconf-save]').waitFor(); await sleep(300)
    await shot(e.page, 'oil-window', '.upconf-box')
    await e.context.close()
  }

  /* the look he already picked for every question card (D3614, 5 Dec 26: Panel, buttons unchanged — the build's own .ac-panel), and
     the same with look A's buttons; and a window whose two big buttons are live today */
  if (does('panel')) {
    for (const [n, who, names, me] of [['three', ['Drifter', 'Hex', 'Tally'], 'Drifter, Hex and Tally', false], ['five', ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'], 'Drifter, Hex, Outlaw, Tally and you', true]]) {
      const g = await world(); await sign(g, 'us', 'us'); await file(g, who); await open(g)
      await g.press('#inpEditDel'); await g.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
      await propose(g.page, 'inped-delall', { names, me })
      await g.page.evaluate(() => document.querySelector('[data-testid=inped-delall]').classList.add('ac-panel')); await sleep(150)
      await shotAsk(g.page, 'agreed-' + n)
      await look(g.page, 'inped-delall', 'A'); await shotAsk(g.page, 'panel-A-' + n); await g.context.close()
    }
    const h = await world(); await sign(h, 'ad', 'a'); await inputs(h)
    await h.press(h.page.getByRole('button', { name: /^SANS/ }).or(h.page.getByRole('tab', { name: /^SANS/ })))
    await h.press('.sc-gear'); await h.page.locator('.sset-foot').waitFor(); await sleep(300)
    const w = await h.page.evaluate(() => { const r = document.querySelector('.sset-foot').closest('.floatwin').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })
    console.log('sans settings buttons', JSON.stringify(await h.page.locator('.sset-foot button').allInnerTexts()))
    await h.page.screenshot({ path: OUT + '/' + device + '-sans-settings.png', clip: clip(h.page, w, 4) }); await h.context.close()
  }

  /* THE DRAWING OF RECORD (D4346, D4347): every case in the picked look */
  if (does('final')) {
    const ask = async (w, name) => { await look(w.page, 'inped-delall', 'final'); await shotAsk(w.page, 'final-' + name) }
    const many = ['Ranger', 'Diesel', 'Drifter', 'Gambit', 'Hunter', 'Outlaw', 'Piston', 'Ratchet', 'Sidewinder', 'Talisman', 'Trident', 'Wildcard']
    await Promise.all([
      ['member', ['Drifter', 'Hex', 'Outlaw', 'Ranger', 'Tally'], 'Drifter, Hex, Outlaw, Tally and you', true],
      ['member-not-in-it', ['Drifter', 'Hex', 'Tally'], 'Drifter, Hex and Tally', false],
      ['twelve', many, many.slice(1).join(', ') + ' and you', true],
    ].map(async ([name, who, names, me]) => {
      const w = await world(); await sign(w, 'us', 'us'); await file(w, who); await open(w)
      await w.press('#inpEditDel'); await w.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
      await propose(w.page, 'inped-delall', { names, me }); await ask(w, name)
      if (name === 'member') {
        await sign(w, 'ad', 'a'); await open(w); await w.press('#inpEditDel'); await w.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
        await propose(w.page, 'inped-delall', { names: 'Drifter, Hex, Outlaw, Ranger and Tally', me: false }); await ask(w, 'scheduler')
        await sign(w, 'hex', 'x'); await open(w); await w.press(w.page.locator(WIN + ' button', { hasText: 'Take me out' }))
        await w.page.locator('[data-testid=inped-takeout-ask]').waitFor(); await sleep(250)
        await look(w.page, 'inped-takeout-ask', 'final'); await shotAsk(w.page, 'final-take-out')
      }
      if (name === 'member') {                          // the ✕ card, on an input he is in (his list shows no other after a sign-in)
        await w.page.reload(); await sign(w, 'us', 'us'); await open(w); await w.page.fill('#inpEditOwnTitle', TITLE + ' 2'); await w.page.keyboard.press('Escape')
        await w.page.locator('[data-testid=inped-escask]').waitFor(); await w.page.addStyleTag({ content: LOOKS.final.replaceAll('.askcard', '.inped-xask') }); await sleep(250)
        const b = await w.page.locator('[data-testid=inped-escask]').boundingBox()
        await w.page.screenshot({ path: OUT + '/' + device + '-final-close.png', clip: clip(w.page, b, 14) }); console.log('pictured final-close')
      }
      await w.context.close()
    }))
  }

  /* 3 — he filed it but is not in it; and a long list */
  if (does('rest')) for (const [name, who, me, words] of [
    ['new-notin', ['Drifter', 'Hex', 'Tally'], false, 'Drifter, Hex and Tally'],
    ['new-many', null, true, null]]) {
    const c = await world(); await sign(c, 'us', 'us')
    let list = who
    if (!list) {                                   // him and the eleven longest callsigns the window itself offers
      await inputs(c); await c.press('#inNew'); await c.page.locator(WIN).waitFor()
      await c.page.selectOption('#inpEditType', 'Meeting'); await c.press(`${WIN} [data-testid="pp-several"]`)
      list = await c.page.evaluate(s => ['Ranger', ...[...document.querySelectorAll(s + ' [data-pp]')].map(b => window.PEOPLE[b.getAttribute('data-pp')])
        .filter(p => p && !p.special && p.cs !== 'Ranger').map(p => p.cs).sort((x, y) => y.length - x.length).slice(0, 11)], WIN)
      await sign(c, 'us', 'us')
    }
    await file(c, list); const r = await rec(c.page)
    const others = r.people.filter(n => n !== 'Ranger').sort((x, y) => x.localeCompare(y))
    await open(c); await c.press('#inpEditDel'); await c.page.locator('[data-testid=inped-delall]').waitFor(); await sleep(250)
    await propose(c.page, 'inped-delall', { names: words || `${others.join(', ')} and you`, me })
    await look(c.page, 'inped-delall', 'A'); await shotAsk(c.page, name); await c.context.close()
  }
} catch (e) { console.log('STOPPED', e.message.slice(0, 900)); process.exitCode = 1 }
await browser.close(); console.log('done in', Math.round((Date.now() - t0) / 1000), 's')
