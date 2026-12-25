// Walker 2's own helpers. Every change is made by the app's own controls; page.evaluate only READS.
import { existsSync, readFileSync, statSync, appendFileSync, mkdirSync } from 'node:fs'
import { join, resolve, extname } from 'node:path'
export const OUT = 'D:/raptor-work/595/walks/2026-12-25-fixes-1'
export const RUN = process.env.WALK_RUN || 'explore'; export const PICS = OUT + '/pics/' + RUN
mkdirSync(PICS, { recursive: true }); mkdirSync(OUT + '/states/' + RUN, { recursive: true })
export const DIST = process.env.WALK_BUILD || (() => { throw Error('WALK_BUILD not set') })()
export const PORT = Number(process.env.WALK_PORT)
export const BASE = 'http://localhost:' + PORT
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' }
export const sleep = ms => new Promise(r => setTimeout(r, ms))
export const errs = (globalThis.__errs ||= [])
export const say = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); lines.push(s); appendFileSync(OUT + '/steps-' + RUN + '.txt', s + '\n') }
export const lines = []

export async function serve(ctx) {
  const root = resolve(DIST)
  await ctx.route(BASE + '/**', route => {
    const u = new URL(route.request().url())
    let f = join(root, decodeURIComponent(u.pathname))
    if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) f = join(root, 'index.html')
    return route.fulfill({ status: 200, body: readFileSync(f), headers: { 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' } })
  })
}
// a fresh browser context, its clock set and running
export async function world(browser, { size = 'desk', state, at } = {}) {
  const phone = size === 'phone'
  const ctx = await browser.newContext({ timezoneId: 'Etc/GMT-8', locale: 'en-GB', acceptDownloads: true,
    ...(phone ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1229, height: 800 }, deviceScaleFactor: 1 }),
    ...(state ? { storageState: OUT + '/states/' + RUN + '/' + state + '.json' } : {}) })
  await serve(ctx)
  await ctx.clock.install({ time: new Date(at || '2026-07-13T09:00:00+08:00') })
  ctx.phone = phone
  return ctx
}
export const save = (ctx, name) => ctx.storageState({ path: OUT + '/states/' + RUN + '/' + name + '.json', indexedDB: true })
const CRED = { saber: ['ad', 'a'], ranger: ['us', 'us'], hunter: ['ad2', 'a2'] }
export async function tab(ctx, who, name) {
  const p = await ctx.newPage(); p.setDefaultTimeout(9000); p.who = who; p.phone = ctx.phone
  p.on('pageerror', e => errs.push(`${who} PAGEERROR ${e.message}`))
  p.on('console', m => { if (m.type() === 'error') errs.push(`${who} CONSOLE ${m.text()}`) })
  p.on('requestfailed', r => errs.push(`${who} FAILED ${r.url()}`))
  await signIn(p, who); return p
}
export async function signIn(p, who = p.who) {
  p.who = who
  await p.goto(BASE + '/')
  await p.waitForSelector('#luser')
  await p.fill('#luser', CRED[who][0]); await p.fill('#lpass', CRED[who][1])
  await p.click('#loginForm button[type=submit]')
  await p.waitForSelector('#vWeek .day', { state: 'attached', timeout: 20000 })
  await sleep(450)
}
export const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first()
export const press = async (p, sel) => { const l = typeof sel === 'string' ? vis(p, sel) : sel; if (p.phone) await l.tap(); else await l.click(); await sleep(260) }
export async function closeAll(p) {
  for (let i = 0; i < 6; i++) {
    const n = await p.evaluate(() => {
      const on = e => e && !e.hidden && e.getClientRects().length > 0
      return [...document.querySelectorAll('.chgwin:not([hidden]) .win-x, .availwin:not([hidden]) .win-x, #dayPop, [data-testid^="win-"], #sbDone')].filter(on).map(e => e.id || e.className || e.dataset.testid)
    })
    if (!n.length) return
    const x = vis(p, '.chgwin:not([hidden]) .win-x'); if (await x.count()) { await press(p, x); continue }
    if (await vis(p, '[data-testid="win-inputedit"]').count()) { const c = vis(p, '#inpEditClose, #inpEditCancel'); if (await c.count()) { await press(p, c); const g = vis(p, '[data-testid="inped-escask-go"]'); if (await g.count()) await press(p, g); continue } }
    if (n.includes('sbDone') && n.length === 1) { await press(p, '#sbDone'); continue }
    await p.keyboard.press('Escape'); await sleep(250)
  }
}
export async function go(p, page) {
  await closeAll(p)
  if (await p.evaluate(x => window.CURPAGE === x, page)) return
  if (p.phone) { await press(p, '#burger'); await press(p, `#drawer [data-page="${page}"]`) } else await press(p, `#topnav [data-page="${page}"]`)
  await p.waitForFunction(x => window.CURPAGE === x, page); await sleep(450)
}
export async function pic(p, name, sel) {
  await sleep(150)
  const path = `${PICS}/${name}.png`
  if (sel) await vis(p, sel).screenshot({ path }); else await p.screenshot({ path })
  return name + '.png'
}
export const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
// the headings of a week or a board: number words, gold dot, clock
const readHeads = (p, root) => p.evaluate(root => [...document.querySelectorAll(root + ' .day')].filter(d => d.dataset.day != null && d.getClientRects().length).map(d => {
  const h = d.querySelector('.day-head') || d
  const on = e => { const s = getComputedStyle(e); return e.getClientRects().length && s.visibility !== 'hidden' && s.display !== 'none' }
  const pend = [...h.querySelectorAll('.dpend')].filter(on)
  return { di: +d.dataset.day, w: pend.map(e => (e.classList.contains('dhist') ? '[clock]' : '') + e.textContent.replace(/\s+/g, ' ').trim()).join('+') || '-', dot: [...h.querySelectorAll('.dnewdot')].filter(on).length, og: [...d.querySelectorAll('[data-og]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()) }
}), root)
export async function openWin(p) { // the top clock of Edit Schedule
  await press(p, '#histBtn')
  await vis(p, '.chgwin:not([hidden])').waitFor()
}
export const winRead = p => p.evaluate(() => {
  const w = document.querySelector('.chgwin'); if (!w || w.hidden) return null
  const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''
  return { title: T(w.querySelector('.win-ttl')), tab: T(w.querySelector('.win-tab.on')), tabs: [...w.querySelectorAll('.win-tab')].map(T), days: [...w.querySelectorAll('.cw-day.nd')].map(T), view: T(w.querySelector('.cw-view [aria-checked="true"]')),
    lines: [...w.querySelectorAll('.cw-body .cw-g')].map(g => {
      const h = g.querySelector('.cw-gh'); const ls = [...g.querySelectorAll('.cw-l')].map(l => (l.classList.contains('fresh') ? '*' : '') + [...l.querySelectorAll('.cw-what,.cw-txt,.cw-names,.cw-who')].map(T).join(' | '))
      return h ? `{${T(h)}} ` + ls.join(' // ') : ls.join(' // ')
    }), empty: T(w.querySelector('.cw-none')), mark: w.querySelector('.cw-seen') ? (w.querySelector('.cw-seen').disabled ? 'grey' : 'live') : 'none' }
})
export const winDay = async (p, d) => { await press(p, p.locator('.chgwin .cw-day').nth(d == null ? 0 : d + 1)); await sleep(120) }
export const winTab = async (p, words) => { await press(p, p.locator('.chgwin .win-tab', { hasText: words })); await sleep(120) }
// THE AGREE QUESTION, for the person signed in on this tab. days = the day numbers touched
export async function look(p, title, { days = [], board = true, info = true, all = true, picName, picAt = 'win', reload = true, week } = {}) {
  if (reload) await signIn(p)
  if (week) await toWeek(p, week)
  const res = {}
  const admin = p.who !== 'ranger'
  const strip = hs => hs.filter(h => h.w !== '-' || h.dot || h.og.length || days.includes(h.di)).map(h => `${D[h.di]}:${h.w}${h.dot ? ' DOT' : ''}${h.og.length ? ' OG[' + h.og.join(',') + ']' : ''}`).join(' ; ')
  await go(p, 'viewsched')
  res.view = strip(await readHeads(p, '#vWeek'))
  if (admin) { await go(p, 'editsched'); res.edit = strip(await readHeads(p, '#eWeek')) }
  if (info) {
    res.info = []
    for (const d of days) {
      const b = vis(p, `${admin ? '#eWeek' : '#vWeek'} button.dinfobtn[data-dayinfo="${d}"]`)
      if (!(await b.count())) { res.info.push(D[d] + ': no i'); continue }
      await press(p, b)
      const t = await p.evaluate(() => { const e = document.querySelector('#dayPop'); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ').trim() : 'NO PANEL' })
      res.info.push(D[d] + ': ' + ((t.slice(0, 260).match(/\b\d+ (?:new|pending)\b/gi) || []).join(' + ') || 'no number') + (t === 'NO PANEL' ? ' (NO PANEL)' : ''))
      await p.keyboard.press('Escape'); await sleep(200)
      if (await vis(p, '#dayPop').count()) { await press(p, b) }
    }
  }
  if (admin) res.clock = await p.evaluate(() => { const b = document.querySelector('#histBtn .chgnum'); return b && b.getClientRects().length ? b.textContent.trim() : '-' })
  if (admin && board) {
    res.board = []
    for (const d of days) {
      const b = vis(p, `#eWeek [data-sbday="${d}"]`)
      if (!(await b.count())) { res.board.push(D[d] + ': no door'); continue }
      await press(p, b); await p.waitForSelector('#sbBoard', { timeout: 6000 })
      res.board.push(D[d] + ': ' + await p.evaluate(() => { const r = document.querySelector('#schedBoard'); const on = e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; const b = [...r.querySelectorAll('.dpend')].filter(on).map(e => (e.classList.contains('dhist') ? '[clock]' : '') + e.textContent.replace(/\s+/g, ' ').trim()).join('+') || '-'; const og = [...r.querySelectorAll('#sbBoard [data-og]')].map(e => e.textContent.replace(/\s+/g, ' ').trim()); return b + (r.querySelector('.dpend .dnewdot') ? ' DOT' : '') + (og.length ? ' OG[' + og.join(',') + ']' : '') }))
      await press(p, '#sbDone'); await sleep(200)
    }
  }
  if (admin) await openWin(p)
  else { const d = days[0] ?? 0; const b = vis(p, `#vWeek .day[data-day="${d}"] .day-head .dpend`); if (await b.count()) { await press(p, b); await winDay(p, null) } }
  if (await vis(p, '.chgwin:not([hidden])').count()) {
    await winTab(p, 'New to you')
    const n = await winRead(p)
    res.neu = { tab: n.tabs[0], dots: n.days, mark: n.mark, lines: n.lines, empty: n.empty }
    if (picName && picAt === 'win') res.pic = await pic(p, picName)
    if (all) {
      await winTab(p, 'All changes'); await press(p, p.locator('.chgwin .cw-view button').nth(1))
      const a = await winRead(p); res.all = a.tabs[1]; res.allLines = a.lines
      if (picName && picAt === 'all') res.pic = await pic(p, picName)
    }
    await closeAll(p)
  } else res.neu = 'no window'
  if (picName && picAt === 'week') res.pic = await pic(p, picName)
  const mark0 = lines.length
  say(`\n## ${title} — ${p.who} looks`)
  say(`   View: ${res.view}`); if (admin) say(`   Edit: ${res.edit}`)
  if (admin) { say(`   Board: ${(res.board || []).join(' ; ')}`); say(`   Top clock: ${res.clock}`) }
  if (res.info) say(`   Info: ${res.info.join(' ;; ')}`)
  if (res.neu !== 'no window') { say(`   New to you: ${res.neu.tab} · dots ${res.neu.dots.join(',') || 'none'} · Mark ${res.neu.mark} · ${res.neu.empty}`); res.neu.lines.forEach(l => say('      N ' + l)) } else say('   no window to open')
  if (res.all) { say(`   ${res.all} (Everything)`); res.allLines.forEach(l => say('      A ' + l)) }
  if (res.pic) say('   picture: ' + res.pic)
  const clean = !/\d+ (new|pending)|DOT|OG\[/.test([res.view, res.edit, ...(res.board || [])].join(' ')) && (!admin || res.clock === '-') && (res.info || []).every(x => x.includes('no number')) && (res.neu === 'no window' || (/ 0$/.test(res.neu.tab) && !res.neu.dots.length && res.neu.mark === 'grey' && !res.neu.lines.length))
  if (clean) { lines.splice(mark0); lines.push(`## ${title} — ${p.who}: NOTHING NEW ANYWHERE. ${res.all || ''} · newest: ${(res.allLines || [])[0]?.slice(0, 150) || ''}`) }
  res.clean = clean
  if (!clean && admin) {
    // do the six places agree?
    const num = str => Object.fromEntries((str || '').split(' ; ').map(x => [x.slice(0, 3), (x.match(/(\d+) new/) || [])[1] || (/DOT/.test(x) ? 'dot' : '0')]))
    const v = num(res.view), e = num(res.edit), b = num((res.board || []).join(' ; ').replace(/: /g, ':')), bad = []
    for (const d of D) { const x = e[d] || '0'; if ((v[d] || '0') !== x) bad.push(d + ' view ' + (v[d] || 0) + ' edit ' + x); if (d in b && b[d] !== x) bad.push(d + ' board ' + b[d] + ' edit ' + x); if ((x !== '0') !== res.neu.dots.includes(d)) bad.push(d + ' day dot ' + res.neu.dots.includes(d) + ' edit ' + x) }
    for (const i of res.info || []) { const d = i.slice(0, 3), n = (i.match(/(\d+) new/) || [])[1] || '0'; if (n !== (e[d] || '0') && e[d] !== 'dot') bad.push(d + ' panel ' + n + ' edit ' + e[d]) }
    if (!Object.values(e).includes('dot')) { const sum = Object.values(e).reduce((a, x) => a + +x, 0); if (String(sum) !== (res.clock === '-' ? '0' : res.clock)) title += ' [clock ' + res.clock + ', the days add to ' + sum + ']' }
    const full = lines.splice(mark0)
    if (bad.length) { say('   DISAGREE: ' + bad.join(' ; ')); const l = lines.pop(); lines.push(...full, l) }
    else {
      lines.push(`## ${title} — ${p.who}: ${res.edit} · clock ${res.clock} · all six agree · ${res.neu.tab} · ${res.all}`)
      res.neu.lines.forEach(l => lines.push('      N ' + l)); (res.allLines || []).forEach(l => lines.push('      A ' + l.slice(0, 230)))
    }
  }
  return res
}
// "✓ Mark all as seen" from the top clock, the whole week
export async function mark(p, { reload = true, day = null, week } = {}) {
  if (reload) await signIn(p)
  if (week) await toWeek(p, week)
  if (p.who !== 'ranger') {
    await go(p, 'editsched'); await openWin(p); await winDay(p, day); await winTab(p, 'New to you')
    const b = p.locator('.chgwin .cw-seen'); if (await b.isEnabled()) await press(p, b)
    await closeAll(p); say(`   (${p.who} marks ${day == null ? 'the week' : D[day]} as seen)`)
  } else {
    await go(p, 'viewsched'); const did = []
    for (let d = 0; d < 7; d++) {
      const b = vis(p, `#vWeek .day[data-day="${d}"] .day-head .dpend`); if (!(await b.count())) continue
      await b.scrollIntoViewIfNeeded(); await press(p, b); await winTab(p, 'New to you')
      const m = p.locator('.chgwin .cw-seen'); if (await m.isEnabled()) { await press(p, m); did.push(D[d]) }
      await closeAll(p)
    }
    say(`   (ranger marks as seen: ${did.join(', ') || 'nothing to mark'})`)
  }
}
export const undo = async p => { const b = vis(p, '#undoBtn'); const t = await b.getAttribute('title'); if (await b.isDisabled()) { say('   UNDO GREY: ' + t); return false } await press(p, b); await sleep(350); say(`   ${p.who} Undo (${t}) → note: ${await toast(p)}`); return true }
export const redo = async p => { const b = vis(p, '#redoBtn'); const t = await b.getAttribute('title'); if (await b.isDisabled()) { say('   REDO GREY: ' + t); return false } await press(p, b); await sleep(350); say(`   ${p.who} Redo (${t}) → note: ${await toast(p)}`); return true }
export const toast = p => p.evaluate(() => { const e = [...document.querySelectorAll('#toast, .toast, [role="status"]')].filter(x => x.getClientRects().length && getComputedStyle(x).opacity > 0.2); return e.map(x => x.textContent.replace(/\s+/g, ' ').trim()).join(' / ') })
export async function july(p, want = 'jul') {
  await go(p, 'inputs')
  if (!(await vis(p, '#inpCal').count())) await press(p, '#inCalBtn')
  for (let i = 0; i < 20; i++) {
    const t = (await p.locator('#inpCal .ic-mon').innerText()).trim().toLowerCase()
    if (t.startsWith(want) && /2026/.test(t)) { await sleep(500); return }
    await press(p, '#icPrev'); await sleep(350)
  }
  throw Error('never reached July')
}
export async function day(p, d) { // open a day's window on the calendar, d = the date in July
  await july(p)
  if (await vis(p, '[data-testid="win-inputsday"]').count()) { await p.keyboard.press('Escape'); await sleep(300) }
  const c = p.locator(`#inpCal [data-icday="2026-07-${String(d).padStart(2, '0')}"]`)
  await c.scrollIntoViewIfNeeded()
  if (p.phone) await c.tap({ position: { x: 8, y: 8 } }); else await c.click({ position: { x: 8, y: 8 } })
  await vis(p, '[data-testid="win-inputsday"]').waitFor(); await sleep(300)
}
export const dump = (p, sel, n = 9000) => p.evaluate(([sel, n]) => [...document.querySelectorAll(sel)].map(e => e.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, '<svg/>')).join('\n').slice(0, n), [sel, n])

const iso = d => `2026-07-${String(d).padStart(2, '0')}`
const DOC = () => [{ name: 'form.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') }]
// fill the open input window. Only what is named is touched.
export async function fillInput(p, { type, who, start, end, title, rmk, doc, from, to, allday, goes, inUi = '#inpEditPop' } = {}) {
  if (type) { await vis(p, '#inpEditType').selectOption(type); await sleep(200) }
  if (Array.isArray(who)) {
    const sw = vis(p, '[data-testid="pp-several"]'); if (await sw.getAttribute('aria-checked') !== 'true') await press(p, sw)
    const on = await p.evaluate(() => [...document.querySelectorAll('[data-testid="pp"] [data-pp][aria-pressed="true"]')].map(e => e.dataset.pp))
    for (const id of who.filter(x => !on.includes(x))) await press(p, vis(p, `[data-testid="pp"] [data-pp="${id}"]`))
    for (const id of on.filter(x => !who.includes(x))) await press(p, vis(p, `[data-testid="pp"] [data-pp="${id}"]`))
  } else if (who) { await vis(p, '#inpEditPerson').selectOption(who); await sleep(150) }
  if (allday != null) { const a = vis(p, '#inpEditAllday'); if (await a.count() && (await a.isChecked()) !== allday) await press(p, a) }
  if (title != null) await vis(p, '#inpEditOwnTitle').fill(title)
  if (start) await vis(p, '#inpEditStart').fill(start)
  if (end) await vis(p, '#inpEditEnd').fill(end)
  if (goes) await press(p, `[data-testid="inpEdit-goes-${goes}"]`)
  if (rmk != null) await vis(p, '#inpEditRmk').fill(rmk)
  if (doc) { await p.locator('#inpEditPop .docfield input[type="file"]').first().setInputFiles(DOC()); await sleep(900) }
  if (from) { await press(p, `[data-testid="inpEdCal-day-${iso(from)}"]`); if (to) await press(p, `[data-testid="inpEdCal-day-${iso(to)}"]`) }
  await sleep(150)
}
export async function saveInput(p) {
  await press(p, '#inpEditSave'); await sleep(500)
  const asks = []
  for (let i = 0; i < 4; i++) {
    const nd = vis(p, '[data-testid="docconf-nodoc"]')
    if (await nd.count()) { asks.push('no document'); await press(p, nd); await sleep(400); continue }
    break
  }
  const still = await vis(p, '#inpEditPop').count()
  return `${asks.join(',')}${still ? ' WINDOW STILL OPEN: ' + (await p.evaluate(() => (document.querySelector('[role=alertdialog],.modal,.sheet') || document.querySelector('#inpEditPop')).innerText.replace(/\s+/g, ' ').slice(0, 300))) : 'saved'} · note: ${await toast(p)}`
}
// "+ Input" from the calendar's day
export async function newInput(p, d, o) { await day(p, d); await press(p, '#icPopAdd'); await vis(p, '#inpEditPop').waitFor(); await fillInput(p, o); const r = await saveInput(p); say(`   ${p.who} files an input on ${d} Jul: ${JSON.stringify(o)} → ${r}`); return r }
// a saved input's window from the calendar's day: the card holding these words
export async function openInput(p, d, words) { await day(p, d); const c = p.locator('[data-testid="win-inputsday"] [data-popiid]', { hasText: words }).filter({ visible: true }).first(); await c.scrollIntoViewIfNeeded(); await press(p, c); await vis(p, '#inpEditPop').waitFor(); await sleep(250) }
export async function editInput(p, d, words, o) { await openInput(p, d, words); await fillInput(p, o); const r = await saveInput(p); say(`   ${p.who} changes "${words}" (${d} Jul): ${JSON.stringify(o)} → ${r}`); return r }
export async function delInput(p, d, words) { await openInput(p, d, words); await press(p, '#inpEditDel'); await sleep(300); const y = vis(p, '[data-testid="inped-delall-yes"]'); if (await y.count()) await press(p, y); await sleep(300); say(`   ${p.who} deletes "${words}" (${d} Jul) → window ${await vis(p, '#inpEditPop').count() ? 'STILL OPEN' : 'closed'} · note: ${await toast(p)}`) }

// a change of h's, then his Undo, then his Redo, s looking after each
export const three = async (h, s, what, o) => { await look(s, what, o); if (await undo(h)) await look(s, what + ' — his Undo', { ...o, picName: undefined }); if (await redo(h)) await look(s, what + ' — his Redo', { ...o, picName: undefined }) }
export const notes = async (h, d) => { await day(h, d); const r = await h.evaluate(() => [...document.querySelectorAll('[data-sec]')].map(e => e.dataset.sec + ': ' + e.innerText.replace(/\s+/g, ' '))); say(`   notes on ${d} Jul now: ` + JSON.stringify(r)); return r.map(x => x.split(':')[0]) }
export const mid = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
export async function drag(p, from, to, { dx = 0, dy = 0 } = {}) { const [x, y] = await mid(from), [a, b] = await mid(to); await p.mouse.move(x, y); await p.mouse.down(); await sleep(350); await p.mouse.move(x + 6, y + 6, { steps: 3 }); await p.mouse.move(a + dx, b + dy, { steps: 12 }); await sleep(200); await p.mouse.up(); await sleep(500) }

export async function board(p, d) { await go(p, 'editsched'); await press(p, `#eWeek [data-sbday="${d}"]`); await p.waitForSelector('#sbBoard'); await sleep(300) }
export async function iidOf(p, d, words) { await day(p, d); const c = p.locator('[data-testid="win-inputsday"] [data-popiid]', { hasText: words }).first(); const id = await c.getAttribute('data-popiid'); await p.keyboard.press('Escape'); await sleep(200); return id }
// the LATE mark of the input holding these words, pressed on the day's board
export async function late(p, d, dj, words) { const id = await iidOf(p, dj, words); await board(p, d); const c = p.locator(`#schedBoard [data-lateoff="${id}"]`).filter({ visible: true }).first(); if (!(await c.count())) { const hd = p.locator('#schedBoard .sb-ph[data-pitog]').first(); await hd.scrollIntoViewIfNeeded(); await press(p, hd); await sleep(300) } await c.scrollIntoViewIfNeeded(); await press(p, c); const st = await c.getAttribute('aria-pressed'); say(`   ${p.who} presses LATE on "${words}" → ${await toast(p)} · ${st === 'true' ? 'hidden' : 'shown'} now`); }

// every door on these days: what list it opens, and whether a line stands in it
export async function doors(p, days, picName) {
  const out = []
  const got = async name => { const w = await vis(p, '.chgwin:not([hidden])').count() ? await winRead(p) : null; out.push(name + ' → ' + (w ? `${w.tab}, ${w.lines.length ? w.lines.length + ' item(s)' : 'EMPTY (' + w.empty + ')'}` : 'NO WINDOW')); if (w && !w.lines.length) out.push('   ^^ an empty list'); if (await vis(p, '.chgwin:not([hidden]) .win-x').count()) await press(p, '.chgwin:not([hidden]) .win-x') }
  const admin = p.who !== 'ranger'
  for (const pg of admin ? ['editsched', 'viewsched'] : ['viewsched']) { await go(p, pg); const root = pg === 'editsched' ? '#eWeek' : '#vWeek'
    for (const d of days) { const b = vis(p, `${root} .day[data-day="${d}"] .day-head .dpend`); if (!(await b.count())) { out.push(`${pg} ${D[d]}: no door`); continue } const w = (await b.innerText()).replace(/\s+/g, ' ').trim() || 'clock'; await b.scrollIntoViewIfNeeded(); await press(p, b); if (picName && pg === (admin ? 'editsched' : 'viewsched')) await pic(p, picName + '-' + D[d].toLowerCase()); await got(`${pg} ${D[d]} "${w}"`)
      const i = vis(p, `${root} button.dinfobtn[data-dayinfo="${d}"]`); if (await i.count()) { await press(p, i); const n = p.locator('#dayPop button', { hasText: /\d+ (new|pending)/ }).first(); if (await n.count()) { const t = (await n.innerText()).trim(); await press(p, n); await got(`${pg} ${D[d]} panel "${t}"`) } await p.keyboard.press('Escape'); await sleep(150) } } }
  if (admin) { await go(p, 'editsched'); for (const d of days) { await board(p, d); const b = vis(p, '#schedBoard .dpend'); if (await b.count()) { const w = (await b.innerText()).trim() || 'clock'; await press(p, b); await got(`board ${D[d]} "${w}"`) } await press(p, '#sbHist'); await got(`board ${D[d]} History`); await press(p, '#sbDone') }
    await press(p, '#histBtn'); await got('top clock') }
  await closeAll(p)
  say('   DOORS (' + p.who + '): ' + out.join(' ; '))
}
// Reject / Accept on the board's Personal Inputs
export async function pinp(p, d, words, btn) {
  await board(p, d)
  const row = p.locator('#schedBoard .pinp .inprow', { hasText: words }).filter({ visible: true }).first()
  if (!(await row.count())) { const hd = p.locator('#schedBoard .sb-ph[data-pitog]').first(); await hd.scrollIntoViewIfNeeded(); await press(p, hd); await sleep(300) }
  const rows = p.locator('#schedBoard .pinp .inprow'); const n = await rows.count(); let hit = null
  for (let i = 0; i < n; i++) { const t = await rows.nth(i).evaluate(e => e.textContent + [...e.querySelectorAll('input,textarea')].map(x => x.value).join(' ')); if (t.includes(words)) hit = rows.nth(i) }
  if (!hit) throw Error('no line for ' + words)
  const b = hit.locator(btn === 'Accept' ? '[data-acc="g"]' : '[data-acc="x"]').first(); btn = (await b.innerText()).trim(); await b.scrollIntoViewIfNeeded(); await press(p, b); await sleep(300)
  say(`   ${p.who} presses ${btn} on "${words}" → ${await toast(p)}`); await press(p, '#sbDone')
}
export async function toWeek(p, d) { await go(p, 'viewsched'); await press(p, '#page-viewsched .wk-cal, #page-viewsched .filt-cal'); await press(p, `[data-testid="wcal-day-2026-07-${String(d).padStart(2, '0')}"]`); await sleep(600); say('   (week shown: ' + await p.evaluate(() => document.querySelector('#vWeek .day[data-day="0"] .day-head').innerText.replace(/\s+/g, ' ').slice(0, 40)) + ')') }
const lwt = t => `[data-testid="${t}"]`
export async function cellPress(p, id, iso) { await go(p, 'leavewar'); await sleep(500); if (await vis(p, lwt('lw-tab-grid')).count()) await press(p, lwt('lw-tab-grid')); await press(p, lwt('month-JUL')); await sleep(900); const c = vis(p, lwt(`cell-${id}-${iso}`)); await c.scrollIntoViewIfNeeded(); await sleep(300); await press(p, c); await sleep(400) }
export const seenIds = (p, root = 'body') => p.evaluate(root => [...document.querySelector(root).querySelectorAll('[data-testid]')].filter(e => e.getClientRects().length && !/^cell-|^head-|^month-|^row-|^counter|^evt|^event|^lw-tab/.test(e.dataset.testid)).map(e => e.dataset.testid + ':' + e.textContent.replace(/\s+/g, ' ').slice(0, 26)).slice(0, 70).join(' | '), root)
export const apprLine = (p, words) => p.locator('[data-testid="appr-line-bane"]', { hasText: words }).first()
export async function appr(p, words, btn) { await signIn(p); await go(p, 'leavewar'); await sleep(500); await press(p, '[data-testid="lw-tab-approvals"]'); await sleep(500); const l = apprLine(p, words); await l.scrollIntoViewIfNeeded(); await press(p, l.locator(`[data-testid="${btn}"]`)); await sleep(600); say(`   ${p.who} presses ${btn} on Ranger's ${words} → ${await toast(p)} · the line now: ${(await apprLine(p, words).count()) ? (await apprLine(p, words).innerText()).replace(/\s+/g, ' ') : 'gone'}`) }
// one flying seat's man replaced from the crew list, on the board
export async function seatSwap(p, d) {
  await board(p, d)
  const seat = p.locator(`#sbBoard [data-slot^="${d}.0.0."]`).filter({ visible: true }).first()
  const was = (await seat.innerText()).replace(/\s+/g, ' ').trim(), slot = await seat.getAttribute('data-slot')
  await seat.scrollIntoViewIfNeeded(); await press(p, seat); await sleep(300)
  const man = p.locator('#sbRoster [data-person]').filter({ visible: true })
  const ids = await man.evaluateAll(e => e.map(x => x.dataset.person + ':' + x.textContent.trim() + ':' + x.className).slice(0, 12))
  await pic(p, (p.phone ? 'p-' : '') + 'x-seat')
  await press(p, p.locator('#sbRoster [data-person="slash"]').filter({ visible: true }).first()); await sleep(500)
  const now = (await p.locator(`#sbBoard [data-slot="${slot}"]`).first().innerText()).replace(/\s+/g, ' ').trim()
  say(`   ${p.who} seat ${slot}: ${was} → ${now} · note ${await toast(p)}`); await pic(p, (p.phone ? 'p-' : '') + 'x-seat2'); await press(p, '#sbDone')
}
// one man moved on the board: desktop, dragged from his flying seat to MASS BRIEF; phone, tapped into MASS BRIEF from the crew list
export async function manMove(p, d) {
  await board(p, d); const to = p.locator(`#sbBoard [data-fill="a:${d}.1.+"]`).filter({ visible: true }).first(), seat = p.locator(`#sbBoard [data-slot="${d}.0.0.0.p"]`).filter({ visible: true }).first()
  if (!p.phone) { await seat.scrollIntoViewIfNeeded(); const [x, y] = await mid(seat.locator('.puck')); await p.mouse.move(x, y); await p.mouse.down(); await sleep(200); await p.mouse.move(x, y - 12, { steps: 4 }); await sleep(200); for (let i = 0; i < 4; i++) { const [a, b] = await mid(to); await p.mouse.move(a, b, { steps: 6 }); await sleep(150) } await pic(p, 'x-dragging'); await p.mouse.up(); await sleep(500) } else { await to.scrollIntoViewIfNeeded(); await press(p, to); await sleep(500); await press(p, p.locator('#sbRoster [data-person="slash"]').filter({ visible: true }).first()); await sleep(500) }
  say(`   ${p.who} moves a man → note ${await toast(p)} · MASS BRIEF now: ${(await to.innerText()).replace(/\s+/g, ' ')} · the seat now: ${(await seat.count()) ? (await seat.innerText()).replace(/\s+/g, ' ') : 'gone'}`); await pic(p, (p.phone ? 'p-' : '') + 'x-moved'); await closeAll(p)
}

// ---------- walker 1 of the seven fixes ----------
export const fld = (p, k) => vis(p, `#sbBoard [data-bfld="${k}"]`)
export async function setF(p, k, v) { const l = fld(p, k); await l.scrollIntoViewIfNeeded(); await press(p, l); await l.fill(v); await l.press('Tab'); await sleep(300); const now = await fld(p, k).inputValue().catch(() => '(gone)'); say(`   ${p.who} types ${k} = "${v}" → box "${now}"`); if (now !== v) say('   NOTE box differs') }
export const keys = (p, pre) => p.evaluate(pre => [...new Set([...document.querySelectorAll('#sbBoard [data-bfld]')].map(e => e.dataset.bfld).filter(k => k.startsWith(pre)))], pre)
export const row = (p, mv) => p.locator(`#sbBoard [data-move="${mv}"]`).filter({ visible: true }).first()
export async function btn(p, sel, why) { const b = vis(p, '#schedBoard ' + sel); await b.scrollIntoViewIfNeeded(); await press(p, b); await sleep(300); say(`   ${p.who} presses ${why || sel} → note "${await toast(p)}"`) }
export async function put(p, fill, man) { const b = vis(p, `#sbBoard [data-fill="${fill}"] .addz`); const c = await b.count() ? b : vis(p, `#sbBoard [data-fill="${fill}"], #sbBoard [data-slot="${fill}"]`); await c.scrollIntoViewIfNeeded(); const [X, Y] = await mid(c); if (p.phone) await p.touchscreen.tap(X, Y); else await p.mouse.click(X, Y); await sleep(500); const m = p.locator(`#sbRoster [data-person="${man}"]`).filter({ visible: true }).first(); await m.scrollIntoViewIfNeeded(); await press(p, m); await sleep(400); say(`   ${p.who} puts ${man} in ${fill} → "${await toast(p)}"`) }

// ---------- part 2: the six places ----------
export const flyWave = async (p, d) => { await btn(p, `[data-wvadd="${d}"]`, '+ Wave'); await press(p, p.locator('.wavemenu .wm-row button', { hasText: 'Flying wave' }).first()); await sleep(400); say(`   ${p.who} adds a flying wave → "${await toast(p)}"`) }
export const cx = async (p, sel, reason = 'WX') => { await btn(p, sel, 'CX'); await press(p, p.locator('#cxPop').getByRole('button', { name: reason, exact: true })); await press(p, p.locator('#cxPop').getByRole('button', { name: 'Cancel line', exact: true })); await sleep(400); say(`   ${p.who} cancelled it, reason ${reason} → "${await toast(p)}"`) }
export const uncx = async (p, sel) => { await btn(p, sel, 'CX on a cancelled one'); await press(p, p.locator('#cxPop').getByRole('button', { name: /Un-cancel/ })); await sleep(400); say(`   ${p.who} restored it → "${await toast(p)}"`) }
const heads2 = (p, root) => p.evaluate(root => {
  const on = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 1 && s.visibility !== 'hidden' && +s.opacity > 0.05 }
  const T = e => e.textContent.replace(/\s+/g, ' ').trim()
  return Object.fromEntries([...document.querySelectorAll(root + ' .day')].filter(d => d.dataset.day != null && d.getClientRects().length).map(d => {
    const pend = [...d.querySelectorAll('.day-head .dpend')].filter(on)
    return [d.dataset.day, { w: pend.map(T).filter(Boolean).join('+'), dot: [...d.querySelectorAll('.day-head .dnewdot')].filter(on).length, og: [...d.querySelectorAll('[data-og]')].filter(on).map(T) }]
  }))
}, root)
const n0 = s => { const m = /(\d+) (?:new|pending)/.exec(s || ''); return m ? +m[1] : 0 }
export const results = (globalThis.__results ||= [])
export function check(id, ok, got) { results.push({ id, ok, got }); say(`${ok === null ? 'NOTE' : ok ? 'PASS' : 'FAIL'} ${id} — ${got}`) }
export async function sheet(p, name, shots) { // the places of one look, on one picture
  const q = await p.context().newPage(); await q.setViewportSize({ width: 1500, height: 900 })
  await q.setContent(`<body style="margin:0;background:#444;font:13px Arial;color:#fff"><div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;align-items:flex-start">${shots.map(([t, b]) => `<div><div>${t}</div><img style="max-width:480px;max-height:420px" src="data:image/png;base64,${b.toString('base64')}"></div>`).join('')}</div></body>`)
  await sleep(150); await q.screenshot({ path: `${PICS}/${name}.png`, fullPage: true }); await q.close()
}
export const clipOf = async (p, l, w = 470, h = 300, dx = 20, dy = 40) => {
  const b = await l.boundingBox(), v = p.viewportSize(); if (!b) return await p.screenshot()
  w = Math.min(w, v.width); h = Math.min(h, v.height)
  return await p.screenshot({ clip: { x: Math.max(0, Math.min(b.x - dx, v.width - w)), y: Math.max(0, Math.min(b.y - dy, v.height - h)), width: w, height: h } })
}
/* THE SIX PLACES. id; the day d; n expected in each.
   pend: the day is published with that many changes waiting (its heading reads "N pending").
   lines: words New to you must hold; entries: how many entries it lists for the day; allHas: words All changes (Everything) must hold;
   affectsLacks: words that must NOT stand under Affects schedule; other: numbers expected on other days {day: n} */
export async function six(p, id, d, n, { pend, lines = [], entries, allHas = [], affectsLacks = [], other = {} } = {}) {
  await signIn(p); const days = { ...other, [d]: n }, g = {}, shots = []
  for (const [k, pg, root] of [['view', 'viewsched', '#vWeek'], ['edit', 'editsched', '#eWeek']]) {
    await go(p, pg); g[k] = await heads2(p, root)
    const h = vis(p, `${root} .day[data-day="${d}"] .day-head`); await h.scrollIntoViewIfNeeded(); await sleep(200)
    shots.push([k + ' ' + (g[k][d].w || 'no number') + (g[k][d].dot ? ' DOT' : ''), await clipOf(p, h)])
  }
  const ib = vis(p, `#eWeek button.dinfobtn[data-dayinfo="${d}"]`); await ib.scrollIntoViewIfNeeded(); await press(p, ib); await sleep(500)
  g.info = await p.evaluate(() => { const e = document.querySelector('#dayPop'); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ').trim() : 'NO PANEL' })
  shots.push(['ⓘ', await p.screenshot({ clip: { x: p.phone ? 0 : 360, y: 60, width: p.phone ? 402 : 520, height: 330 } })]); await p.keyboard.press('Escape'); await sleep(200); if (await vis(p, '#dayPop').count()) await press(p, ib)
  g.clock = await p.evaluate(() => { const b = document.querySelector('#histBtn .chgnum'); return b && b.getClientRects().length ? +b.textContent.trim() : 0 })
  const hb = vis(p, '#histBtn'); shots.push(['top clock ' + g.clock, await clipOf(p, hb, 300, 60, 200, 20)])
  await board(p, d)
  g.board = await p.evaluate(() => {
    const r = document.querySelector('#schedBoard'), T = e => e.textContent.replace(/\s+/g, ' ').trim()
    const on = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 1 && s.visibility !== 'hidden' }
    return { w: [...r.querySelectorAll('.dpend')].filter(on).map(T).filter(Boolean).join('+'), dot: [...r.querySelectorAll('.dnewdot')].filter(on).length, og: [...r.querySelectorAll('#sbBoard [data-og]')].filter(on).map(T), hist: (r.querySelector('#sbHist .chgnum') || { textContent: '' }).textContent.trim() }
  })
  shots.push(['board ' + (g.board.w || 'no number') + ' · its clock ' + (g.board.hist || '-'), await p.screenshot({ clip: { x: 0, y: p.phone ? 0 : 100, width: Math.min(p.viewportSize().width, 480), height: p.phone ? 330 : 130 } })])
  await press(p, '#sbDone'); await sleep(200)
  await openWin(p); g.opens = (await winRead(p)).tab
  await winTab(p, 'New to you'); await winDay(p, d); g.day = await winRead(p); shots.push(['New to you, the day', await clipOf(p, vis(p, '.chgwin'), 560, 600, 5, 5)])
  await winDay(p, null); g.week = await winRead(p)
  await winTab(p, 'All changes'); g.aff = await winRead(p); await press(p, p.locator('.chgwin .cw-view button').nth(1)); g.all = await winRead(p); shots.push(['All changes, Everything', await clipOf(p, vis(p, '.chgwin'), 560, 600, 5, 5)])
  await press(p, p.locator('.chgwin .cw-view button').nth(0)); await closeAll(p)
  if (n === 'same') { n = pend != null ? +(/(\d+)\s*$/.exec(g.day.tabs[0]) || [0, 0])[1] : n0(g.edit[d].w); days[d] = n; id += ' → ' + n } // no number asked: only that all places say the same
  const sum = Object.values(days).reduce((a, b) => a + b, 0), num = t => +(/(\d+)\s*$/.exec(t) || [0, -1])[1]
  const bad = [], eq = (what, got, want) => { if (got !== want) bad.push(`${what} ${got} (want ${want})`) }
  for (const k of ['view', 'edit']) for (const x of Object.keys(g[k])) {
    const e = g[k][x], w = days[x] || 0
    if (pend != null && +x === d && k === 'view') eq('view heading (the issued day)', n0(e.w), 0)
    else if (pend != null && +x === d) { eq(`${k} heading "${e.w}" says pending`, e.w.includes(pend + ' pending'), true); eq(`${k} gold dot`, e.dot > 0, w > 0) }
    else eq(`${k} ${D[x]} heading`, n0(e.w), w)
    if (!w && e.og.length) bad.push(`${k} ${D[x]} wears ${e.og.join(',')} beside no number`)
  }
  if (pend != null) { eq(`board "${g.board.w}" says pending`, g.board.w.includes(pend + ' pending'), true); eq('board gold dot', g.board.dot > 0, n > 0) } else eq('board', n0(g.board.w), n)
  if (!n && g.board.og.length) bad.push(`board wears ${g.board.og.join(',')} beside no number`)
  const inf = pend != null ? /(\d+) unpublished edit/.exec(g.info) : /(\d+) new/.exec(g.info); eq(pend != null ? 'ⓘ unpublished edits' : 'ⓘ', inf ? +inf[1] : 0, pend != null ? pend : n)
  eq('top clock', g.clock, sum)
  eq('New to you tab (day picked)', num(g.day.tabs[0]), n); eq('New to you lists something for the day', g.day.lines.length > 0, n > 0)
  eq('New to you tab (week)', num(g.week.tabs[0]), sum); eq('New to you lists something for the week', g.week.lines.length > 0, sum > 0)
  eq('day dots', g.week.days.join(','), Object.keys(days).filter(x => days[x]).sort().map(x => D[x]).join(','))
  eq('Mark all as seen', g.week.mark, sum ? 'live' : 'grey')
  for (const l of g.all.lines) { const x = D.findIndex(w => new RegExp('^[^A-Za-z]*' + w + ' · ').test(l)); if (x >= 0 && !days[x] && (/NEW\d\d:\d\d\}/.test(l) || l.includes('*'))) bad.push('All changes marks NEW on ' + D[x] + ', a day with no number: ' + l.slice(0, 90)) }
  const N = g.day.lines.join('\n'), A = g.all.lines.join('\n'), F = g.aff.lines.join('\n')
  g.entries = g.day.lines.reduce((a, l) => a + l.split(' // ').length, 0)
  if (entries != null) eq('entries listed in New to you', g.entries, entries)
  for (const w of lines) if (!N.includes(w)) bad.push(`New to you lacks "${w}"`)
  for (const w of allHas) if (!A.includes(w)) bad.push(`All changes lacks "${w}"`)
  for (const w of affectsLacks) if (F.includes(w)) bad.push(`"${w}" stands under Affects schedule`)
  const key = id.replace(/[^\w]+/g, '-').slice(0, 60) + '-' + p.who; await sheet(p, key, shots)
  check(`${id} [${p.who}] ${n}${pend != null ? ' of ' + pend + ' pending' : ''}`, !bad.length, (bad.length ? 'WRONG: ' + bad.join(' ; ') + ' · ' : '') + `view ${g.view[d].w || '-'} edit ${g.edit[d].w || '-'} board ${g.board.w || '-'} (clock ${g.board.hist || '-'}) ⓘ ${inf ? inf[1] : '-'} clock ${g.clock} tab ${num(g.day.tabs[0])}/${num(g.week.tabs[0])} dots ${g.week.days.join(',') || '-'} NEW marks ${g.edit[d].og.length}/${g.board.og.length} opens on "${g.opens}" · picture ${key}`)
  for (const l of g.day.lines) say('      N ' + l); for (const l of g.all.lines) say('      A ' + l.slice(0, 260)); say('      ⓘ ' + g.info.slice(0, 200))
  return g
}

// ---------- part 3: the actors ----------
export const as = async (p, d) => { await signIn(p); if (d != null) await board(p, d) }
export const done = async p => { if (await vis(p, '#sbDone').count()) await press(p, '#sbDone') }
export async function addItem(p, d, o) { // + Item on the Common Programme, filled; gives its key "d.N"
  const was = await keys(p, `ap:${d}.`); await btn(p, `[data-padd="${d}"]`, '+ Item')
  const k = (await keys(p, `ap:${d}.`)).filter(x => !was.includes(x))[0].slice(3).split('.').slice(0, 2).join('.')
  if (o.name) await setF(p, `ap:${k}.prog`, o.name); if (o.str) await setF(p, `ap:${k}.str`, o.str); if (o.end) await setF(p, `ap:${k}.end`, o.end); if (o.rmks) await setF(p, `ap:${k}.rmks`, o.rmks)
  say(`   ${p.who} added item ${k} ${JSON.stringify(o)}`); return k
}
export async function bUndo(p) { const b = vis(p, '#sbUndo'); if (await b.isDisabled()) throw Error('the board Undo is grey: ' + await b.getAttribute('title')); await press(p, b); await sleep(400); say(`   ${p.who} presses the board's Undo → "${await toast(p)}"`) }
export async function sayYes(p) { const y = p.locator('[role="alertdialog"] button, .modal button, .airpop button').filter({ visible: true, hasText: /^(Delete|Remove|Yes|Take it off)/ }).first(); if (await y.count()) { say('   (asked, answered: ' + await y.innerText() + ')'); await press(p, y); await sleep(300) } }
/* EVERY number pressed: it must open a list that is not empty; and each place's words */
export async function doorsOk(p, id) {
  await signIn(p); const bad = [], out = []
  const got = async name => { const w = await vis(p, '.chgwin:not([hidden])').count() ? await winRead(p) : null; out.push(name + ' → ' + (w ? `${w.tab}, ${w.lines.length} group(s)` : 'NO WINDOW')); if (!w || !w.lines.length) bad.push(name + (w ? ' opens an EMPTY ' + w.tab : ' opens nothing')); const x = vis(p, '.chgwin:not([hidden]) .win-x'); if (await x.count()) await press(p, x) }
  for (const [pg, root] of [['viewsched', '#vWeek'], ['editsched', '#eWeek']]) { await go(p, pg)
    for (let d = 0; d < 7; d++) {
      const b = vis(p, `${root} .day[data-day="${d}"] .day-head .dpend`); if (!(await b.count())) continue
      const w = (await b.innerText()).replace(/\s+/g, ' ').trim() || 'clock'; await b.scrollIntoViewIfNeeded(); await press(p, b); await got(`${pg} ${D[d]} "${w}"`)
      const i = vis(p, `${root} button.dinfobtn[data-dayinfo="${d}"]`); await i.scrollIntoViewIfNeeded(); await press(p, i); await sleep(400)
      const n = p.locator('#dayPop button', { hasText: /\d+ (new|pending)/ }).filter({ visible: true }).first(); if (await n.count()) { const t = (await n.innerText()).replace(/\s+/g, ' ').trim(); await press(p, n); await got(`${pg} ${D[d]} ⓘ "${t}"`) }
      await p.keyboard.press('Escape'); await sleep(200)
    } }
  await go(p, 'editsched'); await press(p, '#histBtn'); await got('top clock')
  for (let d = 0; d < 7; d++) { const b = vis(p, `#eWeek .day[data-day="${d}"] .day-head .dpend`); if (!(await b.count())) continue; await board(p, d); const c = vis(p, '#schedBoard .dpend'); if (await c.count()) { const w = (await c.innerText()).trim() || 'clock'; await press(p, c); await got(`board ${D[d]} "${w}"`) } if (!p.phone) { await press(p, '#sbHist'); await got(`board ${D[d]} History`) } await done(p) }
  await closeAll(p); check(`${id} every number and clock opens a list with something in it`, !bad.length, (bad.length ? 'WRONG: ' + bad.join(' ; ') + ' · ' : '') + out.join(' ; '))
}
export async function publish(p, d) { // sign the four and publish, on the board
  await as(p, d); for (const k of ['cur', 'sked', 'plan', 'appr']) { const s = vis(p, `#schedBoard [data-sign="${k}"]`); if (await s.count() && !(await s.inputValue())) { await s.selectOption({ index: 2 }); await sleep(300) } }
  const b = vis(p, `#schedBoard [data-beak="${d}"], #schedBoard [data-alpub="${d}"]`); const t = await b.innerText(); if (await b.isDisabled()) throw Error('Publish is locked: ' + (await vis(p, '#schedBoard').innerText()).replace(/\s+/g, ' ').slice(0, 300))
  await press(p, b); await sleep(600); const y = p.locator('[role="alertdialog"] button, .modal button').filter({ visible: true, hasText: /Publish/ }).last(); if (await y.count()) { await press(p, y); await sleep(500) }
  const chip = (await vis(p, '#schedBoard .verchip').innerText()).trim(); say(`   ${p.who} presses "${t}" → "${await toast(p)}" · the day now reads ${chip}`); await pic(p, 'published-' + D[d]); await done(p); return chip
}
export async function lw(p, tabId) { await signIn(p); await go(p, 'leavewar'); await sleep(500); if (tabId) { await press(p, `[data-testid="${tabId}"]`); await sleep(600) } }
export async function qualTick(p, id, name) { // a Quals tick turned over
  await signIn(p); await go(p, 'quals'); await press(p, '#qEdit')
  const i = await p.evaluate(name => { const ths = [...document.querySelectorAll('#qtbl thead tr:last-child th')]; return ths.findIndex(t => t.textContent.replace(/\s+/g, ' ').trim().toUpperCase().startsWith(name)) }, name)
  if (i < 0) throw Error('no column ' + name + ': ' + await p.evaluate(() => [...document.querySelectorAll('#qtbl thead th')].map(t => t.textContent.trim()).join('|')))
  const c = p.locator(`#qtbl tr:has([data-lvl="${id}"]) td, #qtbl tr:has([data-lvl="${id}"]) th`).nth(i); const was = (await c.innerText()).trim(); await c.scrollIntoViewIfNeeded(); await press(p, c); const now = (await c.innerText()).trim()
  await press(p, '#qSave'); await sleep(300); say(`   ${p.who} turns ${name} for ${id}: "${was}" → "${now}" · "${await toast(p)}"`); if (was === now) throw Error('the tick did not turn'); await pic(p, 'qual-' + name)
}
export async function plan(p, d, words) { // the board's plan menu: + Alt Plan, or a plan by its name
  await as(p, d); await press(p, `#schedBoard [data-planmenu="${d}"]`); await sleep(300); await pic(p, 'planmenu')
  const b = words ? p.locator('[data-plansel]').filter({ visible: true, hasText: words }).first() : vis(p, '[data-plandup]')
  await press(p, b); await sleep(600); say(`   ${p.who} ${words ? 'chooses ' + words : 'makes an Alt Plan'} → "${await toast(p)}" · the button reads "${(await vis(p, `#schedBoard [data-planmenu="${d}"]`).innerText()).trim()}"`); await pic(p, 'plan-after')
}
export async function pageUndo(p) { const b = vis(p, '#undoBtn'); if (!(await b.count())) throw Error('no Undo on this page'); const t = await b.getAttribute('title'); if (await b.isDisabled()) { say('   UNDO GREY: ' + t); return false } await press(p, b); await sleep(500); say(`   ${p.who} Undo (${t}) → "${await toast(p)}"`); return true }
