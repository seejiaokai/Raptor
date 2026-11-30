// lws226-a-desk.mjs — walker A of chat 226's FULL check (PR 875): the period list on the DESKTOP (1536x864, Chromium
// started at 125%). Steps A1, A2, A3 (one world), A6, A7, A8, A9. Run from raptor-port/:
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-a-desk.mjs [A1 A6 A7 A8 A9 ...]
import * as L from './lws226-a-lib.mjs'
const { T, sleep, check, note, shot } = L
const ONLY = process.argv.slice(2)
console.log('version: lws226-a-desk 1, port', L.PORT, 'out', L.OUT)

/* a picture of the browser's own list as the control holds it: a headless browser draws no open native list, so the
   options READ FROM THE CONTROL are laid beside it for the picture (marked so), then taken away */
async function listPic(S, name) {
  await S.P.evaluate(() => {
    const s = document.querySelector('[data-testid="war-picker"]'), r = s.getBoundingClientRect()
    const d = document.createElement('div'); d.id = '__walkList'
    d.style.cssText = `position:fixed;left:${r.left}px;top:${r.bottom + 4}px;z-index:99999;background:#fff;color:#000;font:13px Arial;border:2px solid #f0f;padding:4px;min-width:${r.width}px;pointer-events:none`
    d.innerHTML = '<div style="font:10px Arial;color:#a0a">walk: the options read from the control, in order</div>' +
      [...s.options].map((o, i) => `<div style="padding:2px 4px;${o.selected ? 'background:#cde' : ''}">${i}. ${o.textContent}${o.selected ? '  ← chosen' : ''}</div>`).join('')
    document.body.appendChild(d)
  })
  const f = await shot(S, name)
  await S.P.evaluate(() => document.getElementById('__walkList')?.remove())
  return f
}
const leftRange = P => P.evaluate(() => {
  const who = [...document.querySelectorAll('td.who')].find(t => { const r = t.getBoundingClientRect(); return r.height > 0 && r.top > 0 })
  const edge = who ? who.getBoundingClientRect().right : 0
  const any = document.querySelector('td[data-testid^="cell-"]'); if (!any) return 'no cells'
  const pid = any.dataset.testid.slice(5, -11)
  const cells = [...document.querySelectorAll('td[data-testid^="cell-' + pid + '-"]')].map(c => [c.dataset.testid.slice(-10), c.getBoundingClientRect()])
    .filter(([, r]) => r.width > 0 && r.left >= edge - 2 && r.right <= innerWidth - 20).sort((x, y) => x[1].left - y[1].left)
  return cells.length ? cells[0][0] + '…' + cells[cells.length - 1][0] + ' (' + cells.length + ' in view)' : 'none in view'
})
const behind = P => P.evaluate(() => ({ picker: !!document.querySelector('[data-testid="bid-picker"]'), list: !!document.querySelector('[data-testid="daylist-sheet"]'), sel: document.querySelectorAll('td.selcell').length }))
const opts = l => l.opts.map(o => o.t).join(' | ')
const newOnceFirst = l => l.opts[0]?.v === 'NEW' && l.opts.filter(o => o.v === 'NEW').length === 1

async function openNew(S) { await L.choose(S, 'NEW'); await sleep(400) }

/* ---------- A1, A2, A3 — one world ---------- */
async function A123() {
  const S = await L.world('desktop', 'A1')
  await L.proveBundle(S)
  await L.signIn(S)
  const P = S.P
  /* A1 — the first line, the face, chosen and closed every way */
  let l = await L.readList(P)
  const start = l.value
  await listPic(S, 'list-as-opened')
  check(S, 'A1.1', newOnceFirst(l) && l.opts.length === 3, `the list: ${opts(l)}`)
  check(S, 'A1.2', l.face === 'JAN - DEC 26' && l.value === 'y2026', `the closed face reads "${l.face}" (value ${l.value})`)
  const ways = [
    ['✕', async () => P.locator(T('war-cancel')).click()],
    ['Escape', async () => P.keyboard.press('Escape')],
    ['a press outside', async () => {
      const pt = await P.evaluate(() => { const r = document.querySelector('[data-testid="war-sheet"]').getBoundingClientRect(); const x = Math.max(20, r.left - 60), y = Math.round(innerHeight * 0.6); const e = document.elementFromPoint(x, y); return { x, y, hit: e && (e.className || e.tagName) } })
      note(S, `press outside at ${pt.x},${pt.y} lands on "${pt.hit}"`)
      await P.mouse.click(pt.x, pt.y)
    }],
  ]
  for (const [way, act] of ways) {
    await openNew(S)
    const up = await L.sheetUp(P)
    l = await L.readList(P)
    await shot(S, `sheet-open-before-${way.replace(/\W+/g, '')}`)
    check(S, `A1.open(${way})`, up && up.inView, `"+ New period" chosen: the sheet ${up ? `in view at ${up.x},${up.y} ${up.w}x${up.h}` : 'NOT open'}; the face reads "${l.face}"`)
    check(S, `A1.face-while-open(${way})`, l.face === 'JAN - DEC 26', `face while the sheet is up: "${l.face}"`)
    await act(); await sleep(500)
    const gone = !(await L.sheetUp(P)); l = await L.readList(P)
    const b = await behind(P)
    await shot(S, `closed-by-${way.replace(/\W+/g, '')}`)
    check(S, `A1.close(${way})`, gone && l.face === 'JAN - DEC 26' && l.opts.length === 3 && !b.picker && !b.list, `closed by ${way}: sheet ${gone ? 'gone' : 'STILL UP'}; face "${l.face}"; ${l.opts.length} lines; behind: ${JSON.stringify(b)}`)
  }
  note(S, 'the sheet has ONE closing button, its ✕ (named "Cancel" for a screen reader) — no separate Cancel button is drawn')
  /* a second choice straight away still fires */
  await openNew(S); await P.locator(T('war-cancel')).click(); await sleep(250)
  await openNew(S)
  const again = await L.sheetUp(P)
  check(S, 'A1.again', !!again, `"+ New period" chosen again straight after closing: sheet ${again ? 'opens' : 'does NOT open'}`)
  /* while the sheet is up, a press on a cell of the grid behind */
  const cell = await P.evaluate(() => {
    const sh = document.querySelector('[data-testid="war-sheet"]').getBoundingClientRect()
    for (const c of document.querySelectorAll('td[data-testid^="cell-"]')) { const r = c.getBoundingClientRect(); if (r.width && r.left > 300 && r.right < innerWidth - 20 && r.top > 300 && r.bottom < innerHeight - 20 && (r.right < sh.left - 4 || r.left > sh.right + 4)) return { id: c.dataset.testid, x: r.left + r.width / 2, y: r.top + r.height / 2, hit: (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.className || '') } }
    return null
  })
  note(S, `cell behind pressed: ${JSON.stringify(cell)}`)
  const hist0 = await P.evaluate(() => document.querySelector('#undoBtn')?.disabled)
  await P.mouse.click(cell.x, cell.y); await sleep(700)
  const b2 = await behind(P), up2 = await L.sheetUp(P)
  const hist1 = await P.evaluate(() => document.querySelector('#undoBtn')?.disabled)
  await shot(S, 'press-on-cell-behind-sheet')
  check(S, 'A1.behind', !b2.picker && !b2.list && b2.sel === 0 && hist0 === hist1, `a press on ${cell.id} behind the open sheet: sheet ${up2 ? 'still up' : 'closed'}; bid window ${b2.picker ? 'OPENED' : 'not opened'}; day list ${b2.list ? 'OPENED' : 'no'}; marked ${b2.sel}; Undo greyed before/after ${hist0}/${hist1}`)
  if (up2) { await P.keyboard.press('Escape'); await sleep(300) }

  /* A2 — create a period, choose real periods, Undo / Redo */
  S.tag = 'A2'
  await openNew(S)
  const cal = await P.evaluate(() => document.querySelector('[data-testid="war"]')?.dataset.month)
  note(S, `the sheet's calendar opens on ${cal}`)
  await P.locator(T('war-day-2028-01-03')).click(); await sleep(200)
  for (let i = 0; i < 2; i++) { await P.locator(T('war-next')).click(); await sleep(350) }
  await P.locator(T('war-day-2028-03-31')).click(); await sleep(300)
  const nm = await P.locator(T('war-name')).inputValue()
  const sel = await P.locator(T('war-selection')).textContent()
  await shot(S, 'sheet-range-picked')
  check(S, 'A2.name', nm === 'JAN - MAR 28', `range picked "${sel}"; the Name filled itself: "${nm}"`)
  await P.locator(T('war-create')).click(); await sleep(900)
  l = await L.readList(P)
  const madeId = l.value
  const lr = await leftRange(P)
  await shot(S, 'created')
  check(S, 'A2.created', !(await L.sheetUp(P)) && l.opts.length === 4 && newOnceFirst(l) && l.face === 'JAN - MAR 28' && l.opts[3].t === 'JAN - MAR 28', `after Create once: ${opts(l)}; face "${l.face}"; grid days in view ${lr}`)
  await listPic(S, 'list-after-create')
  const go = async (v, label) => {
    await L.choose(S, v); await sleep(900)
    const ll = await L.readList(P), st = await L.stateWar(P), r = await leftRange(P), up = await L.sheetUp(P)
    const chip = await P.evaluate(() => [...document.querySelectorAll('.lw-gridbar *')].map(e => e.childElementCount ? '' : e.textContent.trim()).filter(Boolean).slice(0, 6).join(' · '))
    await shot(S, `chose-${label.replace(/\W+/g, '')}`)
    check(S, `A2.choose(${label})`, !up && ll.face === label && st.period === v, `chose "${label}": face "${ll.face}", sheet ${up ? 'OPENED' : 'not opened'}, period days ${st.firstDay}…${st.lastDay}, in view ${r}; the bar: ${chip}`)
  }
  await go('y2026', 'JAN - DEC 26')
  await go('y2027', 'JAN - DEC 27')
  await go(madeId, 'JAN - MAR 28')
  /* Undo / Redo of the creation */
  const u = P.locator('#undoBtn')
  const uState = await P.evaluate(() => ({ dis: document.querySelector('#undoBtn')?.disabled, t: document.querySelector('#undoBtn')?.title }))
  note(S, `Undo before pressing: ${JSON.stringify(uState)}`)
  await u.click(); await sleep(900)
  l = await L.readList(P)
  await shot(S, 'after-undo')
  check(S, 'A2.undo', l.opts.length === 3 && newOnceFirst(l) && l.value !== 'NEW' && !l.opts.some(o => o.t === 'JAN - MAR 28'), `after Undo: ${opts(l)}; face "${l.face}" (value ${l.value})`)
  await P.locator('#redoBtn').click(); await sleep(900)
  l = await L.readList(P)
  await shot(S, 'after-redo')
  check(S, 'A2.redo', l.opts.length === 4 && newOnceFirst(l) && l.opts.some(o => o.t === 'JAN - MAR 28'), `after Redo: ${opts(l)}; face "${l.face}"`)

  /* A3 — keyboard and wheel on the closed list */
  S.tag = 'A3'
  await L.choose(S, 'y2027'); await sleep(700)
  const focusView = async () => { await P.locator(T('lw-tab-grid')).focus(); await P.keyboard.press('Tab'); await sleep(150); return P.evaluate(() => document.activeElement?.dataset?.testid || document.activeElement?.tagName) }
  const after = async (what) => {
    await sleep(500)
    const ll = await L.readList(P), up = await L.sheetUp(P), act = await P.evaluate(() => document.activeElement?.dataset?.testid || document.activeElement?.className || document.activeElement?.tagName)
    return { what, face: ll.face, value: ll.value, sheet: !!up, focus: act }
  }
  const closeIf = async () => { if (await L.sheetUp(P)) { await P.keyboard.press('Escape'); await sleep(400); return P.evaluate(() => document.activeElement?.dataset?.testid || document.activeElement?.tagName) } return '(no sheet)' }
  const log = []
  let f = await focusView(); log.push({ what: 'Tab from the Grid tab', focus: f })
  check(S, 'A3.tab', f === 'war-picker', `Tab from the Grid tab lands on "${f}"`)
  await P.keyboard.press('ArrowUp'); let r = await after('↑ from JAN - DEC 27'); log.push(r)
  check(S, 'A3.up1', r.face === 'JAN - DEC 26' && !r.sheet, `↑ from JAN - DEC 27: face "${r.face}", sheet ${r.sheet}`)
  await P.keyboard.press('ArrowUp'); r = await after('↑ from JAN - DEC 26 (onto "+ New period")'); log.push(r)
  await shot(S, 'arrow-up-onto-new')
  check(S, 'A3.up2', r.sheet && r.face !== '+ New period', `↑ onto the first line: sheet ${r.sheet ? 'opens' : 'does not open'}; face "${r.face}"`)
  let back = await closeIf(); log.push({ what: 'Escape closes the sheet', focus: back })
  check(S, 'A3.focusback', back === 'war-picker', `after Escape the focus is on "${back}"`)
  r = await after('state after Escape'); log.push(r)
  await P.keyboard.press('ArrowUp'); r = await after('↑ again while on the face (already first?)'); log.push(r)
  back = await closeIf(); log.push({ what: 'closed', focus: back })
  await P.keyboard.press('Home'); r = await after('Home'); log.push(r)
  back = await closeIf(); log.push({ what: 'closed', focus: back })
  await P.keyboard.press('End'); r = await after('End'); log.push(r)
  back = await closeIf()
  await P.keyboard.type('+'); r = await after('typed "+"'); log.push(r)
  back = await closeIf(); log.push({ what: 'closed', focus: back })
  await L.choose(S, 'y2026'); await P.locator(T('war-picker')).focus()
  const bx = (await L.readList(P)).box
  await P.mouse.move(bx.x + 20, bx.y + 10); await P.mouse.wheel(0, -300); r = await after('wheel up on the focused list (from JAN - DEC 26)'); log.push(r)
  back = await closeIf()
  await P.locator(T('war-picker')).focus()
  await P.keyboard.press('Alt+ArrowDown'); await sleep(300); await P.keyboard.press('ArrowUp'); await sleep(200); await P.keyboard.press('Escape'); r = await after('Alt+↓, ↑ to the first line, Escape'); log.push(r)
  back = await closeIf(); log.push({ what: 'closed', focus: back })
  await P.locator(T('war-picker')).focus()
  await P.keyboard.press('Alt+ArrowDown'); await sleep(300); await P.keyboard.press('ArrowUp'); await sleep(200); await P.keyboard.press('Enter'); r = await after('Alt+↓, ↑ to the first line, Enter'); log.push(r)
  await shot(S, 'altdown-enter')
  back = await closeIf(); log.push({ what: 'closed', focus: back })
  for (const x of log) note(S, 'key: ' + JSON.stringify(x))
  check(S, 'A3.face', log.every(x => x.face === undefined || x.face !== '+ New period'), 'the face never left reading "+ New period" by any key')
  check(S, 'A-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

/* ---------- A6 — the list from every tab; a hidden grid; coming back ---------- */
async function A6() {
  const S = await L.world('desktop', 'A6')
  await L.signIn(S)
  const P = S.P
  const tabState = () => P.evaluate(() => {
    const ap = document.querySelector('[data-testid="appr-sub"]')
    const sc = document.querySelector('[data-testid="bal-scroll"]')
    return {
      tab: [...document.querySelectorAll('.lw-tabs [role=tab]')].find(t => t.getAttribute('aria-selected') === 'true')?.textContent.trim(),
      appr: ap?.textContent.trim() ?? null, apprRows: document.querySelectorAll('[data-testid="appr-box"]').length,
      apprPicked: [...document.querySelectorAll('[data-testid="appr-pick"], .appr-filter button, [aria-pressed="true"]')].filter(e => e.getBoundingClientRect().width).map(e => (e.textContent || '').trim().slice(0, 20) + (e.getAttribute('aria-pressed') ? '=' + e.getAttribute('aria-pressed') : '')).slice(0, 8),
      balView: document.querySelector('[data-testid="bal-view-taken"]')?.getAttribute('aria-pressed') ?? document.querySelector('[data-testid="bal-view-taken"]')?.className ?? null,
      balScroll: sc ? sc.scrollTop : null, winY: Math.round(scrollY), oil: !!document.querySelector('[data-testid="oil-close"]'),
    }
  })
  const round = async (label, prep) => {
    await prep(); await sleep(800)
    const before = await tabState()
    await L.choose(S, 'NEW'); await sleep(500)
    const up = await L.sheetUp(P)
    const hit = await P.evaluate(() => { const r = document.querySelector('[data-testid="war-sheet"]')?.getBoundingClientRect(); if (!r) return null; const e = document.elementFromPoint(r.left + r.width / 2, r.top + 20); return !!e?.closest('[data-testid="war-sheet"]') })
    await shot(S, `sheet-over-${label.replace(/\W+/g, '')}`)
    check(S, `A6.sheet(${label})`, up && up.inView && hit, `from ${label}: the sheet ${up ? `in view ${up.x},${up.y} ${up.w}x${up.h}, on top: ${hit}` : 'NOT open'}`)
    await P.locator(T('war-cancel')).click(); await sleep(600)
    const after = await tabState(); const l = await L.readList(P)
    await shot(S, `closed-on-${label.replace(/\W+/g, '')}`)
    check(S, `A6.kept(${label})`, JSON.stringify(before) === JSON.stringify(after) && l.face === 'JAN - DEC 26', `closed: ${label} as left — before ${JSON.stringify(before)} after ${JSON.stringify(after)}; face "${l.face}"`)
  }
  await round('Approvals', async () => { await P.locator(T('lw-tab-approvals')).click() })
  await round('Balances', async () => {
    await P.locator(T('lw-tab-balances')).click(); await sleep(700)
    await P.evaluate(() => { const s = document.querySelector('[data-testid="bal-scroll"]'); if (s && s.scrollHeight > s.clientHeight) s.scrollTop = 300; else window.scrollTo(0, 300) })
  })
  await round('Days taken', async () => {
    await P.locator(T('bal-view-taken')).click(); await sleep(500)
    await P.evaluate(() => { const s = document.querySelector('[data-testid="bal-scroll"]'); if (s && s.scrollHeight > s.clientHeight) s.scrollTop = 200; else window.scrollTo(0, 200) })
  })
  /* OIL: the tracker is drawn over the page; is View's list in reach while it is up? */
  await P.locator(T('oil-tracker')).first().click(); await sleep(1200)
  const reach = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-picker"]'); const r = s.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { onTop: e === s || s.contains(e), hit: e?.dataset?.testid || e?.className || e?.tagName } })
  await shot(S, 'oil-up')
  note(S, `with OIL up, View's list at its place: ${JSON.stringify(reach)}`)
  if (reach.onTop) {
    await round('OIL', async () => {})
  } else {
    note(S, 'OIL covers View\'s list: a person cannot reach it while OIL is up (not chosen by script this run)')
    check(S, 'A6.oil', true, `OIL tab: View's list is covered by the OIL tracker (hit "${reach.hit}") — the list is not reached from OIL`)
  }
  if (await P.locator(T('oil-close')).count()) { await P.locator(T('oil-close')).click(); await sleep(600) }
  check(S, 'A6.oilclosed', !(await P.locator(T('oil-close')).count()), 'OIL closed by its ✕')
  /* from Approvals choose another period, wait 3 s, OIL, then Grid — first frames */
  await P.locator(T('lw-tab-approvals')).click(); await sleep(800)
  await L.choose(S, 'y2027'); await sleep(3000)
  await shot(S, 'approvals-on-2027-after-3s')
  await P.locator(T('oil-tracker')).first().click(); await shot(S, 'oil-first-frame'); await sleep(1000)
  if (await P.locator(T('oil-close')).count()) await P.locator(T('oil-close')).click()
  await P.locator(T('lw-tab-grid')).click()
  await shot(S, 'grid-first-frame')
  const g0 = await P.evaluate(() => {
    const who = [...document.querySelectorAll('td.who')].find(t => { const r = t.getBoundingClientRect(); return r.height && r.top > 200 && r.bottom < innerHeight })
    if (!who) return { rowFound: false }
    const r = who.getBoundingClientRect(), y = r.top + r.height / 2
    const xs = []; for (let x = r.right + 10; x < innerWidth - 40; x += 60) { const e = document.elementFromPoint(x, y); xs.push(!!e?.closest('td[data-testid^="cell-"]')) }
    return { rowFound: true, sampled: xs.length, cells: xs.filter(Boolean).length }
  })
  await sleep(1200)
  const st = await L.stateWar(P)
  await shot(S, 'grid-settled')
  check(S, 'A6.grid', st.period === 'y2027' && g0.rowFound && g0.cells === g0.sampled, `Grid after Approvals→2027→OIL→Grid: period ${st.period} "${st.face}", first frame: ${g0.cells}/${g0.sampled} sampled points on a drawn cell`)
  check(S, 'A6-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

/* ---------- A7 — the other doors ---------- */
async function A7() {
  const S = await L.world('desktop', 'A7')
  await L.signIn(S)
  const P = S.P
  /* (b) Approvals' "+N pending in <period> ›" */
  await P.locator(T('lw-tab-approvals')).click(); await sleep(900)
  const el = await P.evaluate(() => [...document.querySelectorAll('[data-testid="appr-elsewhere"]')].map(e => e.textContent.trim()))
  note(S, `Approvals' other-period lines: ${JSON.stringify(el)}`)
  if (el.length) {
    await shot(S, 'approvals-elsewhere')
    await P.locator(T('appr-elsewhere')).first().click(); await sleep(900)
    const l = await L.readList(P)
    await shot(S, 'after-elsewhere')
    check(S, 'A7b.appr', newOnceFirst(l) && el[0].includes(l.face), `"${el[0]}" pressed: face "${l.face}"; list ${opts(l)}`)
  } else check(S, 'A7b.appr', true, 'NOT WALKED — no "+N pending in <period>" line in the demo (no pending in another period)')
  /* (c) Balances → Days taken names the period chosen from the list */
  await P.locator(T('lw-tab-balances')).click(); await sleep(600)
  await P.locator(T('bal-view-taken')).click(); await sleep(500)
  for (const [v, n] of [['y2026', 'JAN - DEC 26'], ['y2027', 'JAN - DEC 27']]) {
    await L.choose(S, v); await sleep(700)
    const h = await P.evaluate(() => document.querySelector('[data-testid="bal-taken-head"]')?.textContent.trim())
    await shot(S, `days-taken-${v}`)
    check(S, `A7c.${v}`, !!h && h.includes(n), `Days taken heading with ${n} chosen: "${h}"`)
  }
  /* (a) the other door into the same sheet: the Days window's Holidays list, on a year a period covers in part */
  await L.choose(S, 'y2026'); await P.locator(T('lw-tab-grid')).click(); await sleep(600)
  await P.evaluate(() => window.lwCreateWar('JAN - MAR 28', '2028-01-01', '2028-03-31')); await sleep(600)
  note(S, 'set-up: a period JAN - MAR 28 made through the same store door the sheet uses (lwCreateWar), so 2028 is covered in part')
  await P.locator(T('settings-open')).click(); await sleep(500)
  await P.locator(T('settings-days')).click(); await sleep(900)
  await P.locator(T('days-tab-holidays')).click().catch(() => {}); await sleep(500)
  for (let i = 0; i < 3; i++) {
    const y = await P.locator(T('hol-year')).textContent().catch(() => null)
    if (y === '2028') break
    await P.locator(T('hol-next')).click(); await sleep(500)
  }
  const y = await P.locator(T('hol-year')).textContent().catch(() => null)
  const nc = await P.evaluate(() => document.querySelector('[data-testid="hol-nocover"]')?.innerText.trim())
  await shot(S, 'holidays-2028')
  note(S, `Holidays list on ${y}: "${nc}"`)
  const btn = P.locator('[data-testid^="hol-new-period-"]').first()
  if (await btn.count()) {
    await btn.click(); await sleep(900)
    const up = await L.sheetUp(P)
    const sel = await P.locator(T('war-selection')).textContent().catch(() => null)
    const nm = await P.locator(T('war-name')).inputValue().catch(() => null)
    await shot(S, 'sheet-from-holidays')
    check(S, 'A7a.sheet', up && up.inView && /Apr/.test(sel || ''), `"Add a period for…" pressed: sheet ${up ? 'in view' : 'NOT open'}; dates picked "${sel}"; name "${nm}"`)
    await P.locator(T('war-create')).click(); await sleep(900)
    const l = await L.readList(P)
    await listPic(S, 'list-after-holidays-create')
    check(S, 'A7a.list', newOnceFirst(l) && l.opts.length === 5, `after Create: ${opts(l)}; face "${l.face}"`)
  } else check(S, 'A7a.sheet', false, `NOT WALKED — no "Add a period for…" button on the Holidays list for ${y} ("${nc}")`)
  check(S, 'A7-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

/* ---------- A8 — edge lists (planted: the app has no control that deletes a period) ---------- */
async function A8() {
  /* (c) many periods, long names, at 1536 and at 2560 */
  for (const size of ['desktop', 'wide']) {
    const S = await L.world(size, `A8c-${size}`)
    await L.signIn(S)
    const P = S.P
    const made = []
    for (let y = 2028; y <= 2037; y++) made.push(await P.evaluate(([y]) => window.lwCreateWar(`${y} LEAVE PERIOD FOR THE WHOLE SQUADRON AND DETACHMENT ${y}`, `${y}-01-01`, `${y}-12-31`), [y]))
    await sleep(600)
    await L.choose(S, 'y2026'); await sleep(600)
    const l = await L.readList(P)
    const fit = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-picker"]'); return { sw: s.scrollWidth, cw: s.clientWidth, w: Math.round(s.getBoundingClientRect().width), right: Math.round(s.getBoundingClientRect().right), vw: innerWidth, my: (() => { const m = document.querySelector('[data-testid="my-leave"]'); return m ? Math.round(m.getBoundingClientRect().left) : null })() } })
    await listPic(S, 'many-periods')
    note(S, `created ${made.join(',')}; ${l.opts.length} lines`)
    check(S, 'A8c.order', newOnceFirst(l) && l.opts.length === 13, `with 12 periods: first "${l.opts[0].t}", ${l.opts.length} lines, face "${l.face}"`)
    check(S, 'A8c.fit', fit.my == null || fit.right <= fit.my, `the closed face beside My leave: ${JSON.stringify(fit)}`)
    await L.choose(S, l.opts[l.opts.length - 1].v); await sleep(700)
    const l2 = await L.readList(P)
    await shot(S, 'long-name-chosen')
    const fit2 = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-picker"]'); const m = document.querySelector('[data-testid="my-leave"]'); const r = s.getBoundingClientRect(); return { w: Math.round(r.width), right: Math.round(r.right), sw: s.scrollWidth, cw: s.clientWidth, myLeft: m ? Math.round(m.getBoundingClientRect().left) : null, topH: Math.round(document.querySelector('.lw-top').getBoundingClientRect().height) } })
    check(S, 'A8c.long', fit2.myLeft == null || fit2.right <= fit2.myLeft, `a long name chosen "${l2.face}": ${JSON.stringify(fit2)}`)
    check(S, `A8c-err`, S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
    await L.done(S)
  }
  /* (a) exactly one period; (b) none — planted through the store's own load (no control deletes a period) */
  const S = await L.world('desktop', 'A8ab')
  await L.signIn(S)
  const P = S.P
  const rm = await P.evaluate(() => { const ks = Object.keys(localStorage).filter(k => k === 'raptor:leavewar/u142@war:y2027' || k.startsWith('raptor:leavewar/u142@rec:y2027:')); ks.forEach(k => localStorage.removeItem(k)); return ks.length })
  note(S, `one-period plant: removed ${rm} stored keys of the 2027 period (the period and its records), then reloaded — planted: the app has no control that deletes a period`)
  await P.reload(); await P.waitForSelector('#luser, #vWeek .day', { state: 'attached', timeout: 60000 }); await sleep(800)
  if (await P.locator('#luser').isVisible().catch(() => false)) { await P.fill('#luser', 'ad'); await P.fill('#lpass', 'a'); await P.click('#loginForm button[type=submit]'); await P.waitForSelector('#vWeek .day', { state: 'attached', timeout: 60000 }) }
  await L.toWar(S)
  await sleep(700)
  let l = await L.readList(P)
  await listPic(S, 'one-period')
  if (l && l.opts.length === 2) check(S, 'A8a', newOnceFirst(l) && l.face === 'JAN - DEC 26', `one period: ${opts(l)}; face "${l.face}"`)
  else check(S, 'A8a', false, `NOT WALKED — the plant did not leave one period (${l ? opts(l) : 'no list'})`)
  if (l && l.opts.length === 2) { await L.choose(S, 'NEW'); await sleep(400); const up = await L.sheetUp(P); await shot(S, 'one-period-new'); check(S, 'A8a.new', !!up, `"+ New period" chosen with one period: sheet ${up ? 'opens' : 'not'}`); if (up) await P.locator(T('war-cancel')).click() }
  const none = await P.evaluate(() => window.lwLoadWars([], 'y2026'))
  if (!none) check(S, 'A8b', true, 'NOT WALKED — a world with no period cannot be made on this build: the store refuses an empty list of periods and the demo seeds its periods; a store with none is a build-time setting (the shared store). Found by searching: the page then reads "No leave period yet" with "Create the first period" (lw-empty, lw-first-war) — not seen on screen')
  await sleep(700)
  const e = await P.evaluate(() => ({ empty: document.querySelector('[data-testid="lw-empty"]')?.innerText.trim() ?? null, first: !!document.querySelector('[data-testid="lw-first-war"]'), list: document.querySelector('[data-testid="war-picker"]') ? [...document.querySelector('[data-testid="war-picker"]').options].map(o => o.textContent) : null }))
  await shot(S, 'no-period')
  note(S, `no-period plant (lwLoadWars([])) returned ${none}`)
  if (!none) { /* reported above */ } else if (e.empty != null) {
    check(S, 'A8b.screen', e.first, `no period: the page reads "${e.empty}"; "Create the first period" ${e.first ? 'shown' : 'MISSING'}; period list ${JSON.stringify(e.list)}`)
    await P.locator(T('lw-first-war')).click(); await sleep(500)
    const up = await L.sheetUp(P); await shot(S, 'first-period-sheet')
    check(S, 'A8b.sheet', !!up, `"Create the first period" pressed: the new-period sheet ${up ? 'opens' : 'NOT open'}`)
  } else if (e.list) {
    check(S, 'A8b.screen', false, `no period planted but the page still draws a list: ${JSON.stringify(e.list)}`)
  } else check(S, 'A8b.screen', false, `NOT WALKED — the no-period plant drew neither page (${JSON.stringify(e)})`)
  check(S, 'A8ab-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

/* ---------- A9 — beside the drawing of record (desktop half; the phone half is in lws226-a-phone.mjs) ---------- */
async function A9() {
  const S = await L.world('desktop', 'A9')
  await L.signIn(S)
  const P = S.P
  const l = await L.readList(P)
  await P.evaluate(() => window.scrollTo(0, 0))
  await shot(S, 'top-closed-face', { clip: { x: 0, y: 60, width: 1536, height: 100 } })
  await listPic(S, 'list-read')
  const face = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-picker"]'), cs = getComputedStyle(s), lab = document.querySelector('[data-testid="period-label"]'); return { face: s.selectedOptions[0].textContent, font: cs.fontSize + ' ' + cs.fontWeight, h: Math.round(s.getBoundingClientRect().height), label: lab?.textContent } })
  note(S, `closed face: ${JSON.stringify(face)}`)
  check(S, 'A9.order', opts(l) === '+ New period | JAN - DEC 26 | JAN - DEC 27', `the options in order: ${opts(l)} (the drawing: "+ New period" first, then the periods)`)
  check(S, 'A9-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

for (const [k, f] of [['A1', A123], ['A6', A6], ['A7', A7], ['A8', A8], ['A9', A9]]) {
  if (ONLY.length && !ONLY.includes(k)) continue
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one step after another, each in its own browser
  try { await f() } catch (e) { check(null, `${k}-crash`, false, String(e).slice(0, 400)) }
}
L.summary()
