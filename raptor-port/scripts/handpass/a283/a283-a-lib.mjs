// a283-a-lib v1 (chat A283, Walker A, 5 Dec 26) — Walker A's own helpers over a283-lib (never edits it): the four
// sign-off boxes, the publish buttons, and the Signed line read on the three screens (the edit week, View-only Sched,
// the Scheduler Board). Every read takes the drawn element (a box wider than 1px) inside the surface named.
import * as L from './a283-lib.mjs'
export * from './a283-lib.mjs'
const { sleep, say } = L

export const ROLES = ['cur', 'sked', 'plan', 'appr']
/* the root of a surface: the board when it is open, else the edit week */
export const rootOf = async s => (await L.shown(s, '#schedBoard')) ? '#schedBoard' : '#eWeek'
export const daySel = (root, di) => root === '#schedBoard' ? '#schedBoard' : `${root} .day[data-day="${di}"]`

/* the four boxes of a day as drawn: label, closed words (.v), the options' words, the chosen option's words, disabled */
export const boxes = (s, root, di) => s.page.evaluate(([root, di]) => {
  const sc = root === '#schedBoard' ? document.querySelector('#schedBoard') : document.querySelector(`${root} .day[data-day="${di}"]`)
  if (!sc) return null
  return [...sc.querySelectorAll(`select[data-sign][data-signday="${di}"]`)].filter(e => e.getBoundingClientRect().width > 1).map(e => {
    const lab = e.closest('label.sgn'); const v = lab?.querySelector('.v')
    const cs = v ? getComputedStyle(v) : null
    return { k: e.dataset.sign, closed: v ? v.textContent : null, opts: [...e.options].map(o => o.textContent), chosen: e.options[e.selectedIndex]?.textContent ?? null,
      value: e.value, disabled: e.disabled, vColor: cs?.color, vBg: cs?.backgroundColor, selTag: e.tagName, selOpacity: getComputedStyle(e).opacity }
  })
}, [root, String(di)])
/* the state line under the boxes */
export const soState = (s, root, di) => s.page.evaluate(([root, di]) => { const sc = root === '#schedBoard' ? document.querySelector('#schedBoard') : document.querySelector(`${root} .day[data-day="${di}"]`); const e = sc && [...sc.querySelectorAll('.so-state')].find(e => e.getBoundingClientRect().width > 1); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null }, [root, String(di)])

/* a sign-off box set to the option whose words are `words` ('' = — name —): the browser's own list, chosen by its value */
export async function sign(s, root, di, role, words) {
  const sel = `${daySel(root, di)} select[data-sign="${role}"][data-signday="${di}"]`
  const loc = s.page.locator(sel).filter({ visible: true }).first()
  if (!(await loc.count())) { say('  sign: no box', role, di); return { ok: false, why: 'no box' } }
  const val = await loc.evaluate((e, w) => { const o = [...e.options].find(o => o.textContent === w); return o ? o.value : null }, words)
  if (val == null) { const opts = await loc.evaluate(e => [...e.options].map(o => o.textContent)); say('  sign: no option', role, words, JSON.stringify(opts)); return { ok: false, why: 'no option', opts } }
  await loc.scrollIntoViewIfNeeded().catch(() => {})
  /* the press a person makes first (the pill), then the choice in the browser's own list */
  const b = await loc.boundingBox()
  if (b) { if (s.phone) await s.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await s.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
  await sleep(250)
  await loc.selectOption(val)
  await sleep(700)
  /* an OIL list or a window may open on a first press (D2294) — reported, never answered here */
  const wins = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], .modal')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').trim().slice(0, 160)))
  if (wins.length) say('  sign: a window opened', JSON.stringify(wins))
  return { ok: true, wins }
}
export async function signAll(s, root, di, words) { const out = {}; for (const r of ROLES) if (words[r] != null) out[r] = await sign(s, root, di, r, words[r]); return out }

/* the publish button of a day (Publish day / Publish ALn), pressed, then the confirming button if one shows */
export async function publish(s, root, di, name = null) {
  for (const attr of ['data-beak', 'data-alpub']) {
    const sel = `${daySel(root, di)} [${attr}="${di}"]`
    if (await L.shown(s, sel)) {
      const dis = await s.page.locator(sel).filter({ visible: true }).first().evaluate(e => e.disabled || e.getAttribute('aria-disabled') === 'true' ? e.title : null)
      if (dis) { say('  publish: locked —', dis); return { pressed: false, why: dis } }
      await L.press(s, sel, name ? name + '-press' : null, 900)
      const dlg = await s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role="dialog"], .modal, .confirm')].filter(w => w.getBoundingClientRect().width > 1).map(w => w.textContent.replace(/\s+/g, ' ').trim().slice(0, 200)))
      if (dlg.length) say('  publish: a window', JSON.stringify(dlg))
      /* a confirming button inside a window that opened (Publish / Yes / Confirm) */
      const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('.floatwin button, [role="dialog"] button, .modal button, .confirm button')].find(b => b.getBoundingClientRect().width > 1 && /^(Publish|Yes|Confirm)/.test(b.textContent.trim())); if (!b) return null; document.querySelectorAll('[data-a283apub]').forEach(e => e.removeAttribute('data-a283apub')); b.setAttribute('data-a283apub', '1'); return b.textContent.trim() })
      if (ok) { say('  publish: confirm', ok); await L.press(s, '[data-a283apub="1"]', name ? name + '-confirm' : null, 1200) }
      return { pressed: true, attr, confirm: ok, dlg }
    }
  }
  say('  publish: no button'); return { pressed: false, why: 'no button' }
}

/* THE SIGNED LINE of a surface, read as drawn: its words, each name's role tag and name text, each name's line count
   (getClientRects of the name text — 2+ means split across rows), its colours, its box, the dot's spacing */
export const signedLine = (s, scopeSel) => s.page.evaluate(sc => {
  const root = document.querySelector(sc); if (!root) return { none: 'no surface ' + sc }
  const ln = [...root.querySelectorAll('.signedln')].find(e => e.getBoundingClientRect().width > 1)
  if (!ln) return { none: 'no Signed line drawn' }
  const r = ln.getBoundingClientRect()
  const names = [...ln.querySelectorAll('.sl-n')].map(n => {
    const i = n.querySelector('i'); const iw = i ? i.getBoundingClientRect().width : 0
    const txt = [...n.childNodes].filter(c => c.nodeType === 3).map(c => c.textContent).join('')
    const tn = [...n.childNodes].find(c => c.nodeType === 3)
    let rows = null, rects = null
    if (tn) { const rg = document.createRange(); rg.selectNodeContents(tn); const rs = [...rg.getClientRects()]; rows = new Set(rs.map(x => Math.round(x.top))).size; rects = rs.map(x => [Math.round(x.left), Math.round(x.top), Math.round(x.width)]) }
    const nb = n.getBoundingClientRect(); const cs = getComputedStyle(n)
    return { role: i && iw > 1 ? i.textContent : (i ? `(hidden:${i.textContent})` : null), name: txt, rows, rects, top: Math.round(nb.top), left: Math.round(nb.left), right: Math.round(nb.right), color: cs.color, bg: cs.backgroundColor, ws: cs.whiteSpace }
  })
  const head = ln.querySelector('.sl-h')?.textContent, chip = ln.querySelector('.verchip')?.textContent.replace(/\s+/g, ' ').trim()
  return { text: ln.textContent.replace(/\s+/g, ' ').trim(), head, chip, names, box: { left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right) }, docW: document.documentElement.scrollWidth, vw: innerWidth }
}, scopeSel)
export const lineNames = sl => sl && sl.names ? sl.names.map(n => n.name) : null

/* the three screens, each read and pictured: the edit week, the board, View-only Sched */
export async function edit(s) { if (await L.shown(s, '#schedBoard')) await closeBoard(s); if (await L.curPage(s) !== 'editsched') await L.go(s, 'editsched'); await sleep(400) }
export async function viewsched(s) { if (await L.shown(s, '#schedBoard')) await closeBoard(s); if (await L.curPage(s) !== 'viewsched') await L.go(s, 'viewsched'); await sleep(500) }
export async function openBoard(s, di) {
  await edit(s)
  const sel = `#eWeek [data-sbday="${di}"]`
  if (!(await L.shown(s, sel))) { say('  openBoard: no board door for day', di); return false }
  await L.press(s, sel, null, 900)
  return s.page.waitForSelector('#schedBoard', { timeout: 8000 }).then(() => true, () => false)
}
export async function closeBoard(s) {
  if (!(await L.shown(s, '#schedBoard'))) return
  const ok = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#schedBoard button')].find(b => b.getBoundingClientRect().width > 1 && /^(✓\s*)?(Done|Close)/.test(b.textContent.trim())); if (!b) return false; document.querySelectorAll('[data-a283adone]').forEach(e => e.removeAttribute('data-a283adone')); b.setAttribute('data-a283adone', '1'); return true })
  if (ok) await L.press(s, '[data-a283adone="1"]', null, 700); else { await s.page.keyboard.press('Escape'); await sleep(500) }
}
/* read the Signed line of day di on all three screens; pictures named tag-edit / tag-board / tag-view (clipped to the
   line, and a wide one of the day head) */
export async function threeScreens(s, di, tag) {
  const out = {}
  await edit(s)
  await s.page.evaluate(di => document.querySelector(`#eWeek .day[data-day="${di}"] .signedln`)?.scrollIntoView({ block: 'center' }), String(di)); await sleep(300)
  out.edit = await signedLine(s, `#eWeek .day[data-day="${di}"]`)
  out.pics = [await L.shot(s, tag + '-edit'), await L.shot(s, tag + '-edit-line', `#eWeek .day[data-day="${di}"] .signedln`)]
  if (await openBoard(s, di)) {
    await s.page.evaluate(() => document.querySelector('#schedBoard .signedln')?.scrollIntoView({ block: 'center' })); await sleep(300)
    out.board = await signedLine(s, '#schedBoard')
    out.pics.push(await L.shot(s, tag + '-board'), await L.shot(s, tag + '-board-line', '#schedBoard .signedln'))
    await closeBoard(s)
  } else out.board = { none: 'board did not open' }
  await viewsched(s)
  await s.page.evaluate(di => document.querySelector(`#vWeek .day[data-day="${di}"] .signedln`)?.scrollIntoView({ block: 'center' }), String(di)); await sleep(300)
  out.view = await signedLine(s, `#vWeek .day[data-day="${di}"]`)
  out.pics.push(await L.shot(s, tag + '-view'), await L.shot(s, tag + '-view-line', `#vWeek .day[data-day="${di}"] .signedln`))
  return out
}
/* View-only Sched alone (a member's screen) */
export async function viewOnly(s, di, tag) {
  await viewsched(s)
  /* the issued versions arrive a moment after the page (a day can read DRAFT for a moment) — the line waited for, up to
     10 s, never judged at first paint (walk-scripts.md §4, an absence after the slowest route); the wait logged */
  const t0 = Date.now()
  await s.page.waitForFunction(di => { const e = document.querySelector(`#vWeek .day[data-day="${di}"] .signedln`); return !!e && e.getBoundingClientRect().width > 1 }, String(di), { timeout: 10000 }).catch(() => {})
  say('  viewOnly: line waited', Date.now() - t0, 'ms')
  await s.page.evaluate(di => document.querySelector(`#vWeek .day[data-day="${di}"] .signedln`)?.scrollIntoView({ block: 'center' }), String(di)); await sleep(400)
  const v = await signedLine(s, `#vWeek .day[data-day="${di}"]`)
  const pics = [await L.shot(s, tag + '-view'), await L.shot(s, tag + '-view-line', `#vWeek .day[data-day="${di}"] .signedln`)]
  return { view: v, pics }
}

/* a change on a day so an amendment can go out: the formation's AREA words (a schedule field, ar:di.gi.li) typed */
export async function changeArea(s, root, di, text) {
  const sel = `${daySel(root, di)} [data-area^="${di}."]`
  const loc = s.page.locator(sel).filter({ visible: true }).first()
  if (!(await loc.count())) { say('  changeArea: no area cell'); return false }
  await loc.scrollIntoViewIfNeeded().catch(() => {})
  if (s.phone) await loc.tap(); else await loc.click()
  await sleep(200)
  await s.page.keyboard.press('Control+A'); await s.page.keyboard.type(text); await sleep(200)
  /* leave the box by a press elsewhere (walk-scripts.md §4) */
  await s.page.mouse.click(5, 300); await sleep(700)
  return loc.evaluate(e => e.textContent)
}
/* the squadron in view, as the top bar's mark draws it (a picker for several schedules, the plain mark for one) */
export const inView = s => s.page.evaluate(() => { const m = [...document.querySelectorAll('.mark')].find(e => e.getBoundingClientRect().width > 1); return m ? ((m.textContent || '').match(/\d+/) || [null])[0] : null })
/* THE SAME WORLD ON ANOTHER DEVICE: the browser's storage the app wrote in one walk (Playwright's storageState — what
   the app itself saved through its own doors, copied whole, nothing edited) opened in a fresh context of another size.
   Stands in for the shared database a real phone would read. Own browsers, closed by closeMine(). */
import { serveDist, LAUNCH, chromium as CH, webkit as WK } from '../../drawcheck/lib.mjs'
const mine = []
/* THE CLOCK (walk-scripts.md §1 — set, and left running): the demo's week is Mon 13 Jul 2026, the week marked "Today";
   a right given on Admin → Users and a Scheduler tick on Quals count from the day they are given (the real date is
   5 Dec 26, after that whole week, so neither would ever cover it). The desktop worlds start at 07:30 on the Monday, the
   phone, opening the saved world later, at 09:00. */
export const CLOCK = new Date('2026-07-13T07:30:00+08:00')
const CLOCK_PHONE = new Date('2026-07-13T09:00:00+08:00')
export async function profileFrom(size, statePath) {
  const b = await (size.eng === 'webkit' ? WK : CH).launch(size.eng === 'webkit' ? {} : LAUNCH); mine.push(b)
  const ctx = await b.newContext({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: size.scale, hasTouch: size.touch, isMobile: size.eng === 'webkit' && size.touch, timezoneId: 'Asia/Singapore', locale: 'en-GB', storageState: statePath })
  await ctx.clock.install({ time: CLOCK_PHONE })
  if (L.DIST !== 'none') await serveDist(ctx, L.BASE, L.DIST)
  return { ctx, size, dz: null, pages: [] }
}
export async function closeMine() { for (const b of mine) await b.close().catch(() => {}) }
export const people = s => s.page.evaluate(() => Object.fromEntries(Object.entries(window.PEOPLE || {}).map(([k, v]) => [v.cs, k])))
/* Quals: the Scheduler tick of a man pressed in Edit, then Done */
export async function schedTick(s, pid, want = true) {
  await L.go(s, 'quals'); await sleep(500)
  const cell = `[data-q="${pid}|sched"]`
  const held = async () => s.page.evaluate(c => { const e = document.querySelector(c); return e ? e.classList.contains('apt-on') : null }, cell)
  if (await L.shown(s, '#qViewA')) await L.press(s, '#qViewA', null, 400)
  if (await L.shown(s, '#qEdit')) await L.press(s, '#qEdit', null, 500)
  const before = await held()
  if (before === null) { say('  schedTick: no cell', pid); return { before, after: null } }
  /* (the phone's Quals grid scrolls sideways: the cell brought into view both ways before it is measured and pressed) */
  if (before !== want) { await s.page.evaluate(c => document.querySelector(c)?.scrollIntoView({ block: 'center', inline: 'center' }), cell); await sleep(400); await L.press(s, cell, null, 500) }
  const after = await held()
  /* Quals' own Done (#qSave) ends the editing; the cell read again once it has */
  if (await L.shown(s, '#qSave')) await L.press(s, '#qSave', null, 700)
  const saved = await held()
  return { before, after, saved }
}
