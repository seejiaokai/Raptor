// lws226-a-pu.mjs — walker A of chat 226's FULL check (PR 875): PU — the plain-user round (§7.0a, D1557). Once as Saber on
// the desktop, once as Ranger on the phone (his own leave). Change period twice; (Saber) create a period through "+ New
// period"; open bidding in it through "Open for bidding"; (Ranger) a Whole-day bid and an AM bid; (Saber) approve them; a
// set-hours LL 09:00–13:00 filed on the Inputs page; the input opened again and closed by each of its ways; every place
// read; then the leave deleted on the Inputs page, Undo, Redo — every figure read at each step.
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-a-pu.mjs [desktop phone]
import * as L from './lws226-a-lib.mjs'
const { T, sleep, check, note, shot } = L
const ONLY = process.argv.slice(2)
console.log('version: lws226-a-pu 1, port', L.PORT, 'out', L.OUT)
const PID = 'bane'          // Ranger
const ISO = '2026-12-03'    // Thu 3 Dec 26 — a weekday, no public holiday, JAN - DEC 26

async function press(S, loc, name) {
  await loc.scrollIntoViewIfNeeded().catch(() => {})
  if (S.phone) { await loc.tap(); await shot(S, `${name}-just-after`) } else await loc.click()
  await sleep(600)
}
/* an input's own line on the Inputs list, pressed on its NAME side (the card's right corner holds the LATE note's button) */
async function openRow(S, iid, name) {
  const P = S.P
  const pt = await P.evaluate(i => { const e = [...document.querySelectorAll(`[data-iid="${i}"]`)].find(e => e.getBoundingClientRect().width > 0); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); const x = r.left + Math.min(60, r.width * 0.15), y = r.top + Math.min(r.height / 2, 17); return { x, y, hit: document.elementFromPoint(x, y)?.className } }, iid)
  if (!pt) return note(S, `the input's line is not drawn (${iid})`)
  if (S.phone) { await P.touchscreen.tap(pt.x, pt.y); await shot(S, `${name}-just-after`) } else await P.mouse.click(pt.x, pt.y)
  await sleep(700)
}
const rowFigs = (P, pid) => P.evaluate(pid => {
  const r = document.querySelector(`[data-testid="bal-row-${pid}"]`); if (!r) return null
  return [...r.querySelectorAll('td, span, input, button')].filter(e => e.getBoundingClientRect().width > 1 && (e.tagName === 'INPUT' || !e.children.length)).map(e => (e.dataset.testid ? e.dataset.testid.replace('-' + pid, '') + '=' : '') + (e.tagName === 'INPUT' ? e.value : e.textContent.trim())).filter(Boolean).join(' | ')
}, pid)

/* every place a person reads the leave: the cell, Balances (both views), the person window, the day panel, Manning, My leave */
async function readAll(S, label, { member = false } = {}) {
  const P = S.P, out = {}
  await L.toWar(S)
  await P.locator(T('lw-tab-grid')).click().catch(() => {}); await sleep(400)
  if ((await L.readList(P)).value !== 'y2026') { await L.choose(S, 'y2026'); await sleep(600) }
  /* the cell */
  await P.evaluate(([p, d]) => document.querySelector(`[data-testid="cell-${p}-${d}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), [PID, ISO]); await sleep(400)
  out.cell = await P.evaluate(([p, d]) => {
    const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); if (!c) return null
    const r = c.getBoundingClientRect()
    const boxes = [...c.querySelectorAll('*')].filter(e => e.getBoundingClientRect().width > 4 && e.textContent.trim()).map(e => { const b = e.getBoundingClientRect(); return `${e.textContent.trim()}@top${Math.round(b.top - r.top)}h${Math.round(b.height)}/${Math.round(r.height)}` })
    return { text: c.textContent.trim(), boxes: boxes.slice(0, 3) }
  }, [PID, ISO])
  out.lve = await P.evaluate(p => document.querySelector(`[data-testid="row-${p}"] td.bal, [data-testid="row-${p}"] .bal`)?.textContent.trim() ?? null, PID)
  await shot(S, `${label}-cell`)
  /* Manning, opened */
  const mOpen = await P.evaluate(() => document.querySelector('[data-testid="counts-toggle"]')?.getAttribute('aria-expanded'))
  if (mOpen === 'false') { await press(S, P.locator(T('counts-toggle')), `${label}-manning-open`); }
  out.manning = await P.evaluate(d => [...document.querySelectorAll(`[data-testid^="count-"][data-testid$="-${d}"]`)].map(td => td.dataset.testid.replace('count-', '').replace('-' + d, '') + '=' + td.textContent.trim()).join(' '), ISO)
  await shot(S, `${label}-manning`)
  /* the day panel, from the date heading */
  const head = P.locator(T(`head-${ISO}`))
  if (await head.count()) {
    await press(S, head, `${label}-dayhead`)
    out.day = await P.evaluate(() => { const w = document.querySelector('[data-testid="win-lwday"]'); if (!w) return null; return { figs: w.querySelector('[data-testid="lwday-figs"]')?.innerText.replace(/\s+/g, ' ').trim(), away: (w.querySelector('[data-testid="lwday-body"]')?.innerText || '').split('\n').filter(l => /Ranger|Away|LL/.test(l)).slice(0, 6).join(' / ') } })
    await shot(S, `${label}-daypanel`)
    await P.keyboard.press('Escape'); await sleep(400)
    if (await P.locator(T('win-lwday')).count()) { note(S, 'the day panel stayed after Escape; closed by its ✕'); await P.locator(`${T('win-lwday')} button[aria-label="Close"], ${T('win-lwday')} .x`).first().click().catch(() => {}) }
  } else out.day = 'no date heading found'
  /* My leave */
  out.my = await P.evaluate(() => document.querySelector('[data-testid="my-leave"]')?.textContent.trim().replace(/\s+/g, ' ') ?? null)
  /* the person window — from My leave for Ranger himself, from his name on Balances for Saber */
  if (member) await press(S, P.locator(T('my-leave')), `${label}-myleave`)
  else { await P.locator(T('lw-tab-balances')).click(); await sleep(600); await press(S, P.locator(T(`bal-name-${PID}`)), `${label}-balname`) }
  out.person = await P.evaluate(() => document.querySelector('[data-testid="person-window"]')?.innerText.replace(/\s+/g, ' ').slice(0, 400) ?? null)
  await shot(S, `${label}-person`)
  await P.keyboard.press('Escape'); await sleep(400)
  if (await P.locator(T('person-window')).count()) await P.locator(`${T('person-window')} .x`).first().click().catch(() => {})
  /* Balances, both views */
  await P.locator(T('lw-tab-balances')).click(); await sleep(600)
  await P.locator(T('bal-view-bal')).click(); await sleep(300)
  out.bal = await rowFigs(P, PID)
  await P.evaluate(p => document.querySelector(`[data-testid="bal-row-${p}"]`)?.scrollIntoView({ block: 'center' }), PID)
  await shot(S, `${label}-balances`)
  await P.locator(T('bal-view-taken')).click(); await sleep(300)
  out.taken = await rowFigs(P, PID)
  await shot(S, `${label}-daystaken`)
  await P.locator(T('bal-view-bal')).click(); await sleep(200)
  await P.locator(T('lw-tab-grid')).click(); await sleep(400)
  note(S, `${label}: ${JSON.stringify(out)}`)
  return out
}
const num = (s, re) => { const m = re.exec(s || ''); return m ? +m[1] : null }

async function walk(size) {
  const S = await L.world(size, `PU-${size}`)
  const P = S.P
  const member = size === 'phone'
  await L.signIn(S, 'ad', 'a')
  if (member) await L.switchUser(S, 'us', 'us')
  /* change period twice from View */
  for (const v of ['y2027', 'y2026']) {
    if (S.phone) { await P.locator(T('war-picker')).tap(); await shot(S, `view-tap-${v}-just-after`) }
    await L.choose(S, v); await sleep(700)
    const l = await L.readList(P)
    await shot(S, `period-${v}`)
    check(S, `PU.period-${v}`, l.value === v, `View → ${l.face}`)
  }
  const start = await readAll(S, 'start', { member })
  /* Saber: create a period through "+ New period", open bidding in it */
  if (member) await L.switchUser(S, 'ad', 'a')
  if (S.phone) { await P.locator(T('war-picker')).tap(); await shot(S, 'view-tap-new-just-after') }
  await L.choose(S, 'NEW'); await sleep(500)
  await shot(S, 'new-sheet')
  await press(S, P.locator(T('war-day-2028-01-03')), 'sheet-day-start')
  for (let i = 0; i < 2; i++) await press(S, P.locator(T('war-next')), `sheet-next-${i}`)
  await press(S, P.locator(T('war-day-2028-03-31')), 'sheet-day-end')
  await press(S, P.locator(T('war-create')), 'sheet-create')
  let l = await L.readList(P)
  await shot(S, 'created')
  check(S, 'PU.created', l.face === 'JAN - MAR 28' && l.opts[0].v === 'NEW', `created: ${l.opts.map(o => o.t).join(' | ')}; face "${l.face}"`)
  await press(S, P.locator(T('open-chip')), 'open-chip')
  await shot(S, 'open-dates')
  const months = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="od-month-"]')].map(b => b.dataset.testid + ':' + b.textContent.trim()))
  note(S, `Open for bidding months: ${JSON.stringify(months)}`)
  await press(S, P.locator('[data-testid^="od-month-"]', { hasText: /jan/i }).first(), 'od-jan')
  await shot(S, 'open-dates-jan-picked')
  if (await P.locator(T('od-apply')).isVisible().catch(() => false)) await press(S, P.locator(T('od-apply')), 'od-apply')
  if (await P.locator(T('open-dates-close')).isVisible().catch(() => false)) await press(S, P.locator(T('open-dates-close')), 'od-close')
  const chip = await P.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim())
  await shot(S, 'bidding-open')
  check(S, 'PU.open', !!chip && !/closed/i.test(chip), `the bar after opening January: "${chip}"`)
  const newId = l.value
  /* Ranger: a Whole-day bid and an AM bid */
  await L.switchUser(S, 'us', 'us')
  await L.choose(S, newId); await sleep(800)
  const bids = [['2028-01-05', 'Whole day'], ['2028-01-06', 'AM']]
  for (const [d, dur] of bids) {
    await P.evaluate(([p, d]) => document.querySelector(`[data-testid="cell-${p}-${d}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), [PID, d]); await sleep(300)
    await press(S, P.locator(T(`cell-${PID}-${d}`)), `bid-cell-${d}`)
    const bp = await P.evaluate(() => ({ open: !!document.querySelector('[data-testid="bid-picker"]'), durs: [...document.querySelectorAll('[data-testid="bid-picker"] .bp-dur button')].map(b => b.textContent.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')) }))
    note(S, `bid window on ${d}: ${JSON.stringify(bp)}`)
    const durBtn = P.locator(`${T('bid-picker')} .bp-dur button`, { hasText: new RegExp('^' + dur) }).first()
    if (await durBtn.count()) await press(S, durBtn, `bid-dur-${d}`)
    await shot(S, `bid-window-${d}`)
    const llBtn = P.locator(`${T('bid-picker')} ${T('bid-LL')}`).first()
    note(S, `the LL button reads "${(await llBtn.textContent().catch(() => '?'))?.trim()}"`)
    await press(S, llBtn, `bid-file-${d}`)
    const c = await P.evaluate(([p, d]) => document.querySelector(`[data-testid="cell-${p}-${d}"]`)?.textContent.trim(), [PID, d])
    await shot(S, `bid-placed-${d}`)
    check(S, `PU.bid-${d}`, /LL/.test(c || ''), `Ranger's ${dur} LL bid on ${d}: cell reads "${c}"; window ${await P.locator(T('bid-picker')).count() ? 'still open' : 'closed'}`)
    if (await P.locator(T('bid-picker')).count()) { await P.keyboard.press('Escape'); await sleep(300) }
  }
  const myP = await P.evaluate(() => document.querySelector('[data-testid="my-leave"]')?.textContent.trim().replace(/\s+/g, ' '))
  note(S, `Ranger's My leave after bidding: "${myP}"`)
  /* Saber approves them on Approvals */
  await L.switchUser(S, 'ad', 'a')
  await press(S, P.locator(T('lw-tab-approvals')), 'approvals')
  const rows = await P.evaluate(() => [...document.querySelectorAll('[data-testid="appr-box"]')].map(b => b.closest('[data-testid^="appr-row"], li, tr, .appr-row')?.innerText.replace(/\s+/g, ' ').slice(0, 90) ?? b.innerText.slice(0, 60)))
  note(S, `Approvals lines: ${JSON.stringify(rows)}`)
  await shot(S, 'approvals-before')
  let approved = 0
  /* this period's lines are Ranger's two only; each Approve pressed ONCE (a second press on "Approved" takes it back) */
  const nA = await P.locator(T('appr-approve')).count()
  for (let i = 0; i < nA; i++) {
    const b = P.locator(T('appr-approve')).nth(i)
    if ((await b.textContent()).trim() !== 'Approve') continue
    await press(S, b, `approve-${i}`); approved++
    note(S, `after Approve ${i}: the button reads "${(await b.textContent()).trim()}"; ${await P.locator(T('appr-sub')).textContent()}`)
  }
  await shot(S, 'approvals-after')
  await L.choose(S, newId); await P.locator(T('lw-tab-grid')).click(); await sleep(700)
  const lit = await P.evaluate(p => ['2028-01-05', '2028-01-06'].map(d => { const c = document.querySelector(`[data-testid="cell-${p}-${d}"]`); return d + ':' + (c?.textContent.trim() ?? '?') + ':' + (c?.querySelector('[class*="pend"], .pending') ? 'pending' : 'no-pending-mark') }), PID)
  await P.evaluate(p => document.querySelector(`[data-testid="cell-${p}-2028-01-05"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), PID); await sleep(300)
  await shot(S, 'bids-approved')
  check(S, 'PU.approved', approved >= 2, `Saber pressed Approve on ${approved} of Ranger's lines; cells ${lit.join(' ')}`)
  /* the set-hours LL 09:00–13:00 on the Inputs page */
  if (member) await L.switchUser(S, 'us', 'us', { leavewar: false })
  const before = await readAll(S, 'pre-file', { member })
  const made = await L.fileOnInputs(S, { type: 'LL', person: member ? undefined : PID, iso: ISO, span: 'custom', start: '09:00', end: '13:00', pic: 'inputs-filing' })
  await shot(S, 'inputs-filed')
  const iid = made[0]?.iid
  const rowText = iid ? await P.evaluate(i => document.querySelector(`#inBody [data-iid="${i}"], #inList [data-iid="${i}"]`)?.innerText.replace(/\s+/g, ' ') ?? null, iid) : null
  check(S, 'PU.filed', made.length === 1 && /09:00.13:00/.test(rowText || '') && /LL/.test(rowText || ''), `filed: ${JSON.stringify(made)}; the Inputs list row reads "${rowText}"`)
  /* open it again and close it every way */
  for (const way of ['✕', 'Cancel', 'Escape', 'outside']) {
    await openRow(S, iid, `inrow-open-${way.replace(/\W/g, '') || 'x'}`)
    const w0 = await P.evaluate(() => { const w = document.querySelector('[data-testid="win-inputedit"]'); if (!w) return null; const r = w.getBoundingClientRect(); return { box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], title: document.querySelector('#inpEditTitle')?.textContent?.trim() ?? null, span: [...document.querySelectorAll('#inpEditSpan [data-span]')].map(b => b.dataset.span + (b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on') ? '*' : '')).join(','), s: document.querySelector('#inpEditStart')?.value, e: document.querySelector('#inpEditEnd')?.value } })
    await shot(S, `inwin-open-${way.replace(/\W/g, '') || 'x'}`)
    if (!w0) { check(S, `PU.inwin(${way})`, false, 'the input window did not open from its row'); continue }
    if (way === '✕') {
      const xs = await P.evaluate(() => [...document.querySelectorAll('[data-testid="win-inputedit"] button')].filter(b => b.getBoundingClientRect().width && /^(✕|×)$/.test(b.textContent.trim()) || (b.getAttribute('aria-label') || '').match(/^Close/)).map(b => (b.id || '') + '|' + b.getAttribute('aria-label')))
      note(S, `the input window's close buttons: ${JSON.stringify(xs)}`)
      await press(S, P.locator('[data-testid="win-inputedit"] button[aria-label^="Close"]').first(), 'inwin-x')
    }
    else if (way === 'Cancel') await press(S, P.locator('#inpEditCancel'), 'inwin-cancel')
    else if (way === 'Escape') await P.keyboard.press('Escape')
    else { const pt = await P.evaluate(() => { const r = document.querySelector('[data-testid="win-inputedit"]').getBoundingClientRect(); const x = r.left > 60 ? 30 : Math.min(innerWidth - 10, r.right + 30); const y = Math.round(innerHeight * 0.5); return { x, y, hit: document.elementFromPoint(x, y)?.className } }); note(S, `press outside the input window at ${pt.x},${pt.y} meets "${pt.hit}"`); if (S.phone) await P.touchscreen.tap(pt.x, pt.y); else await P.mouse.click(pt.x, pt.y) }
    await sleep(600)
    const gone = !(await P.locator(T('win-inputedit')).count()) || !(await P.locator(T('win-inputedit')).isVisible())
    const still = await P.evaluate(i => !!document.querySelector(`[data-iid="${i}"]`), iid)
    await shot(S, `inwin-closed-${way.replace(/\W/g, '') || 'x'}`)
    check(S, `PU.inwin(${way})`, gone && still, `opened (${JSON.stringify(w0)}); closed by ${way}: window ${gone ? 'gone' : 'STILL OPEN'}; the input still listed ${still}`)
    if (!gone) { await P.locator('#inpEditCancel').click().catch(() => {}); await sleep(400) }
  }
  const after = await readAll(S, 'filed', { member })
  /* delete it on the Inputs page, then Undo, Redo */
  await P.evaluate(() => window.go('inputs')); await sleep(800)
  await P.locator('#inListBtn').click(); await sleep(300)
  await openRow(S, iid, 'del-open')
  await press(S, P.locator('#inpEditDel'), 'del-press')
  await shot(S, 'del-asked')
  const ask = await P.evaluate(() => [...document.querySelectorAll('[data-testid="win-inputedit"] button')].filter(b => b.getBoundingClientRect().width).map(b => (b.id || b.dataset.testid || '') + ':' + b.textContent.trim()).join(' | '))
  note(S, `after Delete pressed, the window's buttons: ${ask}`)
  if (await P.locator(T('win-inputedit')).count()) {
    const again = P.locator('[data-testid="win-inputedit"] button', { hasText: /^Delete/ }).last()
    if (await again.count()) await press(S, again, 'del-confirm')
  }
  const goneRow = await P.evaluate(i => !document.querySelector(`[data-iid="${i}"]`) && !window.INPUTS.some(r => String(r.iid) === i), iid)
  await shot(S, 'deleted')
  check(S, 'PU.deleted', goneRow, `deleted on the Inputs page: row and input ${goneRow ? 'gone' : 'STILL THERE'}`)
  const del = await readAll(S, 'deleted', { member })
  const same = (a, b, k) => JSON.stringify(a[k]) === JSON.stringify(b[k])
  check(S, 'PU.back-to-start', same(del, before, 'bal') && same(del, before, 'manning') && same(del, before, 'cell') && same(del, before, 'my') && same(del, before, 'taken'), `after the delete every figure as before the filing — bal ${same(del, before, 'bal')}, manning ${same(del, before, 'manning')}, cell ${same(del, before, 'cell')}, My leave ${same(del, before, 'my')}, Days taken ${same(del, before, 'taken')}`)
  await press(S, P.locator('#undoBtn'), 'undo')
  const und = await readAll(S, 'undone', { member })
  check(S, 'PU.undo', same(und, after, 'bal') && same(und, after, 'manning') && same(und, after, 'cell') && same(und, after, 'my'), `Undo brings the leave back: bal ${same(und, after, 'bal')}, manning ${same(und, after, 'manning')}, cell ${same(und, after, 'cell')}, My leave ${same(und, after, 'my')} — undone ${JSON.stringify({ bal: und.bal, cell: und.cell })}`)
  await press(S, P.locator('#redoBtn'), 'redo')
  const red = await readAll(S, 'redone', { member })
  check(S, 'PU.redo', same(red, del, 'bal') && same(red, del, 'manning') && same(red, del, 'cell') && same(red, del, 'my'), `Redo takes it away again: bal ${same(red, del, 'bal')}, manning ${same(red, del, 'manning')}, cell ${same(red, del, 'cell')}, My leave ${same(red, del, 'my')}`)
  note(S, `start ${JSON.stringify(start)}`)
  check(S, 'PU-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}
for (const size of ['desktop', 'phone']) {
  if (ONLY.length && !ONLY.includes(size)) continue
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one size after another
  try { await walk(size) } catch (e) { check(null, `PU-${size}-crash`, false, String(e).slice(0, 500)) }
}
L.summary()
