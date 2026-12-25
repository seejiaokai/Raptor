// Walker 2's own helpers. Every change is made by the app's own controls; page.evaluate only READS.
import { existsSync, readFileSync, statSync, appendFileSync, mkdirSync } from 'node:fs'
import { join, resolve, extname } from 'node:path'
export const OUT = 'D:/raptor-work/595/walks/2026-12-25-fixes-2'
export const RUN = process.env.F2_RUN || 'old'
export const PICS = OUT + '/' + RUN
mkdirSync(PICS, { recursive: true }); mkdirSync(OUT + '/states-' + RUN, { recursive: true })
export const DIST = process.env.F2_BUILD || (() => { throw Error('F2_BUILD is not set') })()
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
export const LIVE = 'https://seejiaokai.github.io/Raptor'
export async function world(browser, { size = 'desk', state, at, live, w, h, scale, bare } = {}) {
  const phone = size === 'phone'
  const ctx = await browser.newContext({ timezoneId: 'Etc/GMT-8', locale: 'en-GB', acceptDownloads: true,
    ...(bare ? { viewport: null } : phone ? { viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: w || 1229, height: h || 800 }, deviceScaleFactor: scale || 1 }),
    ...(state ? { storageState: OUT + '/states-' + RUN + '/' + state + '.json' } : {}) })
  if (live) ctx.live = LIVE; else await serve(ctx)
  await ctx.clock.install({ time: new Date(at || '2026-07-13T09:00:00+08:00') })
  ctx.phone = phone
  return ctx
}
export const save = (ctx, name) => ctx.storageState({ path: OUT + '/states-' + RUN + '/' + name + '.json', indexedDB: true })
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
  await p.goto((p.context().live || BASE) + '/')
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
  if (await p.evaluate(x => window.CURPAGE ? window.CURPAGE === x : /on|active/.test(document.querySelector('#topnav [data-page="' + x + '"]')?.className || ''), page)) return
  if (p.phone) { await press(p, '#burger'); await press(p, `#drawer [data-page="${page}"]`) } else await press(p, `#topnav [data-page="${page}"]`)
  await p.waitForFunction(x => window.CURPAGE ? window.CURPAGE === x : /on|active/.test(document.querySelector('#topnav [data-page="' + x + '"]')?.className || ''), page); await sleep(450)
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

// ---- fixes-2 additions (f2-lib.mjs = f2-base.mjs + this file) ----
export const VERSION = 'f2 v1'
export const res = (globalThis.__res ||= [])
// a check: its name, whether it holds, what was read, its picture
export const ok = (name, cond, got, picture) => { const s = `${cond === null ? 'NOT WALKED' : cond ? 'PASS' : 'FAIL'} ${name} — ${typeof got === 'string' ? got : JSON.stringify(got)}${picture ? ' [' + picture + ']' : ''}`; res.push(s); say(s); appendFileSync(OUT + '/checks-' + RUN + '.txt', s + '\n'); return cond }
const settleSave = async p => { await sleep(600); await p.waitForFunction(() => !document.body.innerText.includes('Saving…'), null, { timeout: 8000 }).catch(() => {}) }
export { settleSave }
// type in one of the board's boxes, leaving it by Tab
export async function typeB(p, key, val) {
  const l = vis(p, `#schedBoard [data-bfld="${key}"]`); await l.scrollIntoViewIfNeeded(); await press(p, l)
  await p.keyboard.press('Control+a'); await p.keyboard.type(val); await p.keyboard.press('Tab'); await sleep(250)
  const v = await vis(p, `#schedBoard [data-bfld="${key}"]`).inputValue().catch(() => 'gone'); if (v !== val) say(`   (typed ${val} in ${key}, it reads ${v})`)
}
export const order = (p, pre) => p.evaluate(pre => [...document.querySelectorAll('#sbBoard [data-bfld]')].filter(e => e.getClientRects().length && e.dataset.bfld.startsWith(pre)).map(e => [e.dataset.bfld, e.value]), pre)
// the rows of a list in drawn order: names and starts only
export const rowsOf = async (p, pre) => (await order(p, pre)).filter(x => /\.(prog|cs|role|label|to|str)$/.test(x[0])).map(x => x[1]).join(' ')
// a tab of the changes window, read; d = the day's number, null = the week
export async function hist(p, tabWords = 'All changes', d = null, pname) {
  await closeAll(p); if (!(await p.evaluate(() => window.CURPAGE === 'editsched'))) await go(p, 'editsched'); await openWin(p); await winDay(p, d); await winTab(p, tabWords)
  if (tabWords === 'All changes') { const v = p.locator('.chgwin .cw-view button').nth(1); if (await v.count()) await press(p, v) }
  const r = await winRead(p); if (pname) r.pic = await pic(p, pname); await closeAll(p); return r
}
// the numbers a scheduler sees: the day's heading, the top clock, "New to you" with its lines
export async function nums(p, d, { reload = true, pname } = {}) {
  if (reload) await signIn(p)
  await go(p, 'editsched')
  const r = await p.evaluate(d => { const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; const h = document.querySelector(`#eWeek .day[data-day="${d}"] .day-head`); const w = h.querySelector('.dpend:not(.dhist)'); const c = document.querySelector('#histBtn .chgnum'); return { head: w ? T(w) : '-', dot: !!h.querySelector('.dnewdot'), clock: c && c.getClientRects().length ? T(c) : '-' } }, d)
  const h = await hist(p, 'New to you', null, pname); r.tab = h.tabs[0]; r.lines = h.lines; r.pic = h.pic; return r
}
export const none = n => n.head === '-' && n.clock === '-' && / 0$/.test(n.tab) && !n.lines.length
export const one = n => n.head === '1 new' && n.clock === '1' && / 1$/.test(n.tab)
// a row dragged by its grip onto another row's upper or lower part, on the board, by the mouse
export async function dragRow(p, from, to, below = true, pname) {
  const g = vis(p, `#sbBoard [data-move="${from}"] .sb-grip`), t = vis(p, `#sbBoard [data-move="${to}"]`)
  await t.scrollIntoViewIfNeeded(); await g.scrollIntoViewIfNeeded(); await sleep(150)
  const a = await g.boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await sleep(250); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + 6, { steps: 3 })
  const b = await t.boundingBox(); await p.mouse.move(b.x + 40, b.y + (below ? b.height * .85 : b.height * .15), { steps: 10 }); await sleep(250); if (pname) await pic(p, pname); await p.mouse.up(); await sleep(500)
}
export const SORTS = { g: ['g.1', 'gr:1', 'Ground'], d: ['d.1.0', 'dr:1.0', 'Duty'], p: ['p.1', 'ap:1', 'Programme'], w: ['w.1.0', 'ff:1.0', 'Flying'], s: ['s.1.oft', 'sr:1.oft', 'Sim'] }

// ---- signing and publishing, on the open board of day d ----
export async function publishDay(p, d) {
  if (!(await vis(p, '#sbBoard').count())) await board(p, d)
  for (const [k, who] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) { const l = vis(p, `#schedBoard [data-sign="${k}"]`); await l.scrollIntoViewIfNeeded(); await l.selectOption(who); await sleep(150) }
  await press(p, `#schedBoard [data-beak="${d}"], #schedBoard [data-alpub="${d}"]`); await sleep(500)
  const t = await p.evaluate(() => document.querySelector('#sbSignBar .verchip').textContent.trim())
  say(`   ${p.who} publishes ${D[d]}: ${t} · note ${await toast(p)}`); if (/DRAFT/.test(t)) throw Error('did not go out: ' + t); return t
}
export const agree = n => { const t = +n.tab.replace(/^.* /, ""); return (n.head === "-" ? 0 : +n.head.replace(/ new.*/, "")) === t && (n.clock === "-" ? 0 : +n.clock) === t && (t > 0) === (n.lines.length > 0) }
// the control, the words of its own name, the row's key on the board, the reason
export const CXS = { line: ['data-lcx="1.0.0.0"', /VL/, 'ff:1.0.0.cs', 'WX'], duty: ['data-drcx="1.0.0"', /SDO/, 'dr:1.0.0.role', 'MX'], sim: ['data-srcx="1.oft.0"', /EP-5/, 'sr:1.oft.0.label', 'SIM U/S'], ground: ['data-grcx="1.0"', /OPS BRIEFER/, 'gr:1.0.prog', 'CREW'], programme: ['data-pcx="1.0"', /SODB/, 'ap:1.0.prog', 'NO ROOM'], input: ['data-grcx="1.3"', /APPOINTMENT/, 'gr:1.3.prog', 'MOVED'] }
export async function cxOn(p, sel, why) { await press(p, `#schedBoard [${sel}]`); await vis(p, '#cxReason').waitFor({ timeout: 3000 }); await vis(p, '#cxReason').fill(why); await press(p, '#cxSave'); await sleep(300) }
export async function cxOff(p, sel) { await press(p, `#schedBoard [${sel}]`); if (await vis(p, '#cxUn').count()) await press(p, '#cxUn'); await sleep(300) }
export const undoIt = async p => { const b = vis(p, '#undoBtn'); if (!(await b.count())) { say('no Undo here'); return false } if (await b.isDisabled()) { say('Undo grey: ' + await b.getAttribute('title')); return false } await press(p, b); await sleep(400); say('Undo: ' + await toast(p)); return true }

// the window's lines with their headings, and whether each can be pressed
export const linesOf = p => p.evaluate(() => { const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; return [...document.querySelectorAll('.chgwin .cw-body .cw-l')].map((l, i) => { const g = l.closest('.cw-g'), h = g && g.querySelector('.cw-gh .cw-ghname'); return { i, head: T(l.querySelector('.cw-what')) || T(h), txt: T(l.querySelector('.cw-txt')), press: l.tagName === 'BUTTON' } }) })
// press the i-th line and say where the page lit up, and whether that place is on screen and not under the window
export async function landOf(p, i, pname) {
  await p.evaluate(() => { window.__hit = []; window.__mo?.disconnect(); window.__mo = new MutationObserver(m => m.forEach(x => { const e = x.target; if (typeof e.className === 'string' && e.classList.contains('chgflash') && !window.__hit.includes(e)) window.__hit.push(e) })); window.__mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }) })
  const l = p.locator('.chgwin .cw-body .cw-l').nth(i); await l.scrollIntoViewIfNeeded(); await press(p, l); await sleep(900); const pc = pname ? await pic(p, pname) : ''
  const r = await p.evaluate(() => {
    const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''
    const h = [...new Set([...window.__hit, ...document.querySelectorAll('.chgflash')])].filter(e => e.isConnected && e.getClientRects().length)
    const w = document.querySelector('.chgwin'), wr = w && !w.hidden && w.getClientRects().length ? w.getBoundingClientRect() : null
    return h.map(e => {
      const r = e.getBoundingClientRect(); let row = e; for (let n = 0; n < 5 && row.parentElement && T(row.parentElement).length < 260; n++) row = row.parentElement
      const x = r.left + Math.min(r.width, 60) / 2, y = r.top + Math.min(r.height, 40) / 2
      const under = wr && x > wr.left && x < wr.right && y > wr.top && y < wr.bottom
      return { at: [...e.attributes].filter(a => /^data-/.test(a.name)).map(a => a.name + '=' + a.value).join(' ') || e.className, own: T(e).slice(0, 80), row: (T(row) + ' ' + [...row.querySelectorAll('input')].map(x => x.value).join(' ')).slice(0, 200), seen: r.top >= 0 && r.top + 8 < innerHeight && r.left >= 0 && r.left < innerWidth && (!under || row.getBoundingClientRect().left < wr.left - 60), box: [r.left, r.top, r.width, r.height].map(Math.round).join(',') }
    })
  })
  return { lit: r, note: await toast(p), pic: pc }
}
const openAll = async (p, d) => { await go(p, 'editsched'); await openWin(p); await winDay(p, d); await winTab(p, 'All changes'); const v = p.locator('.chgwin .cw-view button').nth(1); if (await v.count()) await press(p, v) }
export { openAll }
// step 2's question, for every cancelled (or restored) item: its own name, the reason, a press that lands on it
export async function cxCheck(p, tag, { restored = false, only = Object.keys(CXS), gone = [], d = 1 } = {}) {
  await closeAll(p); await go(p, 'editsched'); await openAll(p, d)
  let all = await linesOf(p); const pc = await pic(p, `s2-${tag}-list`); say(`   ${tag} lines:`, all.map(l => `${l.head} | ${l.txt}${l.press ? '' : ' (no press)'}`))
  for (const k of only) {
    const [, name, , why] = CXS[k], named = l => k === 'input' ? /Input|APPOINTMENT/i.test(l.head) : name.test(l.head)
    const find = () => restored ? all.find(l => /restored|→ not cancelled/i.test(l.txt) && named(l)) || all.find(l => /restored this/i.test(l.txt)) : all.find(l => l.txt.includes(why) && !/not cancelled$/.test(l.txt))
    let l = find(); if (!l) { ok(`2 ${tag} ${k}: a line of its own name`, false, 'no such line'); continue }
    ok(`2 ${tag} ${k}: stands under its own name${restored ? '' : ' with its reason'}`, named(l), `${l.head} | ${l.txt}`, pc + '.png'.slice(4))
    const r = await landOf(p, l.i, `s2-${tag}-${k}`), hit = r.lit.find(x => k === 'input' ? /APPOINTMENT/i.test(x.row) : name.test(x.row))
    if (gone.includes(k)) say(`   ${tag} ${k} (its row is gone): can be pressed ${l.press} →`, r)
    else ok(`2 ${tag} ${k}: the press lands on its row`, !!hit && hit.seen, { canPress: l.press, lit: r.lit.slice(0, 3), note: r.note }, r.pic)
    if (!(await vis(p, '.chgwin .cw-body .cw-l').count())) { const b = vis(p, '.chgwin.bar .cw-barbtn, .chgwin .cw-barbtn'); if (await b.count()) await press(p, b); if (!(await vis(p, '.chgwin .cw-body .cw-l').count())) { await closeAll(p); await go(p, 'editsched'); await openAll(p, d) } }
    all = await linesOf(p)
  }
  await closeAll(p)
}

// one heading measured: its height, each drawn part's box from the heading's corner, and what is cut or overlaps
export const heads = (p, root, headSel) => p.evaluate(([root, headSel]) => [...document.querySelectorAll(root)].map(day => {
  const h = day.matches(headSel) ? day : day.querySelector(headSel); if (!h) return null
  const R = h.getBoundingClientRect(); if (!R.width) return null
  const r1 = n => Math.round(n * 10) / 10, T = e => (e.tagName === 'SELECT' ? e.selectedOptions[0].textContent : e.textContent).replace(/\s+/g, ' ').trim()
  const shown = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' }
  const cs = getComputedStyle(h), inL = R.left + parseFloat(cs.paddingLeft), inR = R.right - parseFloat(cs.paddingRight)
  const els = [...h.querySelectorAll('.dow,.dt,.dhist,.dpend,.verchip,.badge,.planselbtn,.dver,.dinfobtn,.dhbtn,.dbeak')].filter(shown)
  const name = e => e.classList.contains('dhist') ? 'history' : e.classList.contains('dpend') ? 'count' : e.classList.contains('dunpub') ? 'unpublish' : e.classList.contains('dbeak') ? 'publish' : e.classList.contains('planselbtn') || e.classList.contains('dver') ? 'selector' : e.classList.contains('dhbtn') ? 'templates' : e.classList.contains('dinfobtn') ? 'info' : e.classList.contains('verchip') ? 'tag' : e.classList[0]
  const parts = els.map(e => { const r = e.getBoundingClientRect(); return { n: name(e), t: T(e), l: r1(r.left - R.left), r: r1(R.right - r.right), y: r1(r.top - R.top), mid: r1(r.top + r.height / 2 - R.top), w: r1(r.width), h: r1(r.height) } })
  const faults = []
  els.forEach((e, i) => { const r = e.getBoundingClientRect()
    if (r.left < inL - 1 || r.right > inR + 1 || r.top < R.top - .5 || r.bottom > R.bottom + .5) faults.push(`${name(e)} outside the heading's room`)
    for (const x of [e, ...e.querySelectorAll('*')]) if (x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && getComputedStyle(x).overflowX !== 'visible' && getComputedStyle(x).textOverflow !== 'ellipsis') faults.push(`${name(e)} words cut: ${x.scrollWidth} in ${x.clientWidth}`)
    els.slice(i + 1).forEach(f => { const q = f.getBoundingClientRect(); const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left), oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (ox > .6 && oy > .6) faults.push(`${name(e)} over ${name(f)} by ${r1(ox)}x${r1(oy)}`) }) })
  return { d: +(day.dataset.day ?? -1), w: r1(R.width), h: r1(R.height), over: h.scrollWidth - h.clientWidth, parts, faults }
}).filter(Boolean), [root, headSel])
// one line for the eye: Mon 45.5 "parts"
export const headLine = m => `${D[m.d] || '?'} ${m.h}: ${m.parts.map(x => `${x.n}@${x.y}${x.t ? '"' + x.t.slice(0, 18) + '"' : ''}`).join(' ')}${m.faults.length ? ' !! ' + m.faults.join(', ') : ''}`
// how far each part's middle moves from day to day
export const drift = ms => { const o = {}; for (const m of ms) for (const x of m.parts) (o[x.n] ||= []).push([m.d, x.mid]); return Object.entries(o).map(([n, v]) => { const y = v.map(a => a[1]); return [n, Math.round((Math.max(...y) - Math.min(...y)) * 10) / 10, v.map(a => D[a[0]] + ' ' + a[1]).join(',')] }).filter(x => x[1] > .6) }
export async function headPic(p, id, sel, extra = 62) {
  await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(x => x.getBoundingClientRect().width); e && e.scrollIntoView({ block: 'center', inline: 'center' }) }, sel); await sleep(200)
  const l = p.locator(sel).filter({ visible: true }).first(); if (!(await l.count())) return
  const b = await l.boundingBox(), v = await p.evaluate(() => [innerWidth, innerHeight]); const x = Math.max(0, b.x - 4), y = Math.max(0, b.y - 4)
  await p.screenshot({ path: `${PICS}/${id}.png`, clip: { x, y, width: Math.min(b.width + 8, v[0] - x), height: Math.min(b.height + extra, v[1] - y) } }); return id + '.png'
}
