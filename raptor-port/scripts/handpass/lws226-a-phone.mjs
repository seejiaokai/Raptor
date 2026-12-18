// lws226-a-phone.mjs — walker A of chat 226's FULL check (PR 875): the period list on the PHONE (WebKit 402x874, iPhone 13
// profile, touch, wide letters forced from the first paint). Steps A4, A2 (phone), A6 (phone), A9 (phone).
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-a-phone.mjs [A4 A6]
import * as L from './lws226-a-lib.mjs'
const { T, sleep, check, note, shot } = L
const ONLY = process.argv.slice(2)
console.log('version: lws226-a-phone 1, port', L.PORT, 'out', L.OUT)

const top = P => P.evaluate(() => {
  const b = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }
  return { tabs: b('.lw-tabs'), viewline: b('.lw-viewline'), view: b('[data-testid="war-picker"]'), myleave: b('[data-testid="my-leave"]'), gridbar: b('.lw-gridbar'), wide: document.documentElement.scrollWidth > innerWidth + 1 }
})
async function listPic(S, name) {
  await S.P.evaluate(() => {
    const s = document.querySelector('[data-testid="war-picker"]'), r = s.getBoundingClientRect()
    const d = document.createElement('div'); d.id = '__walkList'
    d.style.cssText = `position:fixed;left:8px;right:8px;top:${r.bottom + 4}px;z-index:99999;background:#fff;color:#000;font:13px Arial;border:2px solid #f0f;padding:4px;pointer-events:none`
    d.innerHTML = '<div style="font:10px Arial;color:#a0a">walk: the options read from the control (the phone draws its own picker), in order</div>' +
      [...s.options].map((o, i) => `<div style="padding:3px 4px;${o.selected ? 'background:#cde' : ''}">${i}. ${o.textContent}${o.selected ? '  ← chosen' : ''}</div>`).join('')
    document.body.appendChild(d)
  })
  const f = await shot(S, name)
  await S.P.evaluate(() => document.getElementById('__walkList')?.remove())
  return f
}
/* a tap on View's list, pictured within ~100 ms of the lift, then the line chosen as the phone's picker would */
async function tapChoose(S, value, label) {
  const P = S.P
  await P.locator(T('war-picker')).tap(); await shot(S, `tap-view-${label}-just-after`)
  await sleep(300)
  if (value === 'NEW') await P.locator(T('war-picker')).selectOption({ index: 0 }); else await P.locator(T('war-picker')).selectOption(value)
  await sleep(90); await shot(S, `chose-${label}-just-after`)
  await sleep(700)
}
const proveSheet = P => P.evaluate(() => {
  const s = document.querySelector('[data-testid="war-sheet"]'); if (!s) return null
  const r = s.getBoundingClientRect(); const x = r.left + r.width / 2, y = Math.min(r.top + 30, innerHeight - 5)
  const e = document.elementFromPoint(x, y)
  return { box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], vh: innerHeight, inView: r.top >= -1 && r.top < innerHeight - 40, met: !!e?.closest('[data-testid="war-sheet"]'), scrollY }
})

async function A4() {
  const S = await L.world('phone', 'A4')
  await L.signIn(S)
  const P = S.P
  await P.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  const t0 = await top(P)
  note(S, `the top before: ${JSON.stringify(t0)}`)
  await shot(S, 'top-before')
  let l = await L.readList(P)
  await listPic(S, 'list-read')
  check(S, 'A4.first', l.opts[0]?.v === 'NEW' && l.opts.filter(o => o.v === 'NEW').length === 1 && l.face === 'JAN - DEC 26', `phone list (read from the control; the test browser does not draw the phone's own picker): ${l.opts.map(o => o.t).join(' | ')}; face "${l.face}"`)
  /* the sheet: in sight before anything is pressed; Name tapped */
  await tapChoose(S, 'NEW', 'new')
  let ps = await proveSheet(P)
  await shot(S, 'sheet-settled')
  check(S, 'A4.sheet', ps && ps.inView && ps.met, `the sheet on screen before any press in it: ${JSON.stringify(ps)}`)
  const nameBox = await P.locator(T('war-name')).boundingBox()
  await P.locator(T('war-name')).tap(); await sleep(90); await shot(S, 'name-tap-just-after'); await sleep(600)
  const nb = await P.evaluate(() => { const e = document.querySelector('[data-testid="war-name"]'); const r = e.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, vv: visualViewport ? Math.round(visualViewport.height) : null, focused: document.activeElement === e } })
  await shot(S, 'name-tapped-settled')
  check(S, 'A4.name', nb.focused && nb.bottom <= Math.round(nb.vh * 0.58), `Name tapped: focused ${nb.focused}; its box ${nb.top}–${nb.bottom} of ${nb.vh} (an iPhone's keys cover about the lower 42%); before the tap it stood at ${Math.round(nameBox.y)}; no keyboard is drawn by the test browser`)
  l = await L.readList(P)
  check(S, 'A4.face-open', l.face === 'JAN - DEC 26', `face while the sheet is up: "${l.face}"`)
  /* close every way */
  const ways = [
    ['x', async () => { await P.locator(T('war-cancel')).tap() }],
    ['escape', async () => { await P.keyboard.press('Escape') }],
    ['outside', async () => { const r = await P.evaluate(() => { const s = document.querySelector('[data-testid="war-sheet"]').getBoundingClientRect(); return { y: Math.max(140, s.top - 40), hit: document.elementFromPoint(200, Math.max(140, s.top - 40))?.className } }); note(S, `press outside at 200,${r.y} meets "${r.hit}"`); await P.touchscreen.tap(200, r.y) }],
  ]
  for (const [w, act] of ways) {
    if (!(await L.sheetUp(P))) { await tapChoose(S, 'NEW', `new-${w}`); ps = await proveSheet(P); check(S, `A4.sheet(${w})`, ps && ps.inView && ps.met, `sheet in sight before closing by ${w}: ${JSON.stringify(ps)}`) }
    await act(); await sleep(90); await shot(S, `closed-${w}-just-after`); await sleep(600)
    const gone = !(await L.sheetUp(P)); l = await L.readList(P)
    const b = await P.evaluate(() => ({ picker: !!document.querySelector('[data-testid="bid-picker"]'), list: !!document.querySelector('[data-testid="daylist-sheet"]') }))
    await shot(S, `closed-${w}-settled`)
    check(S, `A4.close(${w})`, gone && l.face === 'JAN - DEC 26' && !b.picker && !b.list, `closed by ${w}: sheet ${gone ? 'gone' : 'STILL UP'}, face "${l.face}", behind ${JSON.stringify(b)}`)
  }
  /* A2 on the phone: create, then choose real periods */
  S.tag = 'A2p'
  await tapChoose(S, 'NEW', 'new-create')
  ps = await proveSheet(P)
  check(S, 'A2p.sheet', ps && ps.inView && ps.met, `the sheet in sight: ${JSON.stringify(ps)}`)
  await P.locator(T('war-day-2028-01-03')).tap(); await sleep(300)
  for (let i = 0; i < 2; i++) { await P.locator(T('war-next')).tap(); await sleep(400) }
  await P.locator(T('war-day-2028-03-31')).tap(); await sleep(300)
  const nm = await P.locator(T('war-name')).inputValue()
  await shot(S, 'range-picked')
  const cb = await P.evaluate(() => { const r = document.querySelector('[data-testid="war-create"]').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight } })
  note(S, `Create button at ${JSON.stringify(cb)}`)
  await P.locator(T('war-create')).tap(); await sleep(90); await shot(S, 'create-just-after'); await sleep(900)
  l = await L.readList(P)
  await shot(S, 'created')
  check(S, 'A2p.created', nm === 'JAN - MAR 28' && l.opts.length === 4 && l.opts[0].v === 'NEW' && l.face === 'JAN - MAR 28', `named "${nm}"; after Create: ${l.opts.map(o => o.t).join(' | ')}; face "${l.face}"`)
  for (const [v, n] of [['y2026', 'JAN - DEC 26'], ['y2027', 'JAN - DEC 27']]) {
    await tapChoose(S, v, n.replace(/\W+/g, ''))
    const ll = await L.readList(P), st = await L.stateWar(P), up = await L.sheetUp(P)
    await shot(S, `settled-${n.replace(/\W+/g, '')}`)
    check(S, `A2p.choose(${n})`, !up && ll.face === n && st.period === v, `chose ${n}: face "${ll.face}", sheet ${up ? 'OPENED' : 'not opened'}, period ${st.period}`)
  }
  /* A4: the top measured again after a real period was chosen */
  S.tag = 'A4'
  await P.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
  const t1 = await top(P)
  await shot(S, 'top-after')
  const same = k => JSON.stringify(t0[k]?.slice(1)) === JSON.stringify(t1[k]?.slice(1))
  check(S, 'A4.top', same('tabs') && same('viewline') && t0.myleave?.[3] === t1.myleave?.[3] && t0.myleave?.[1] === t1.myleave?.[1] && !t1.wide, `the top before ${JSON.stringify(t0)} / after ${JSON.stringify(t1)} (x of View and My leave may move with the name's width)`)
  check(S, 'A4-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

async function A6() {
  const S = await L.world('phone', 'A6p')
  await L.signIn(S)
  const P = S.P
  for (const [label, prep] of [
    ['Approvals', async () => { await P.locator(T('lw-tab-approvals')).tap() }],
    ['Balances', async () => { await P.locator(T('lw-tab-balances')).tap() }],
    ['Days taken', async () => { await P.locator(T('bal-view-taken')).tap() }],
  ]) {
    await prep(); await sleep(900)
    const before = await P.evaluate(() => ({ y: Math.round(scrollY), sub: document.querySelector('[data-testid="appr-sub"]')?.textContent ?? null, taken: document.querySelector('[data-testid="bal-taken-head"]')?.textContent ?? null }))
    await tapChoose(S, 'NEW', label.replace(/\W+/g, ''))
    const ps = await proveSheet(P)
    await shot(S, `sheet-over-${label.replace(/\W+/g, '')}`)
    check(S, `A6p.sheet(${label})`, ps && ps.inView && ps.met, `from ${label}: ${JSON.stringify(ps)}`)
    await P.locator(T('war-cancel')).tap(); await sleep(700)
    const after = await P.evaluate(() => ({ y: Math.round(scrollY), sub: document.querySelector('[data-testid="appr-sub"]')?.textContent ?? null, taken: document.querySelector('[data-testid="bal-taken-head"]')?.textContent ?? null }))
    const l = await L.readList(P)
    check(S, `A6p.kept(${label})`, JSON.stringify(before) === JSON.stringify(after) && l.face === 'JAN - DEC 26', `closed: before ${JSON.stringify(before)} after ${JSON.stringify(after)}; face "${l.face}"`)
  }
  await P.locator(T('lw-tab-approvals')).tap(); await sleep(800)
  await tapChoose(S, 'y2027', 'appr-2027'); await sleep(3000)
  await shot(S, 'approvals-2027-after-3s')
  await P.locator(T('oil-tracker')).first().tap(); await shot(S, 'oil-first-frame'); await sleep(1000)
  if (await P.locator(T('oil-close')).count()) { await P.locator(T('oil-close')).tap(); await sleep(400) }
  await P.locator(T('lw-tab-grid')).tap(); await shot(S, 'grid-first-frame')
  await sleep(1200)
  const st = await L.stateWar(P); await shot(S, 'grid-settled')
  const g = await P.evaluate(() => {
    const who = [...document.querySelectorAll('td.who')].find(t => { const r = t.getBoundingClientRect(); return r.height && r.top > 250 && r.bottom < innerHeight })
    if (!who) return { rowFound: false }
    const r = who.getBoundingClientRect(), y = r.top + r.height / 2
    const xs = []; for (let x = r.right + 8; x < innerWidth - 8; x += 30) { const e = document.elementFromPoint(x, y); xs.push(!!e?.closest('td[data-testid^="cell-"]')) }
    return { rowFound: true, sampled: xs.length, cells: xs.filter(Boolean).length }
  })
  check(S, 'A6p.grid', st.period === 'y2027' && g.rowFound && g.cells === g.sampled, `Grid after Approvals→2027→OIL→Grid on the phone: ${st.period} "${st.face}"; ${g.cells}/${g.sampled} sampled points on a drawn cell`)
  check(S, 'A6p-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

async function A9() {
  const S = await L.world('phone', 'A9p')
  await L.signIn(S)
  await S.P.evaluate(() => window.scrollTo(0, 0))
  await shot(S, 'top', { clip: { x: 0, y: 0, width: 402, height: 260 } })
  await listPic(S, 'list-read')
  const l = await L.readList(S.P)
  check(S, 'A9p.order', l.opts.map(o => o.t).join(' | ') === '+ New period | JAN - DEC 26 | JAN - DEC 27', `phone options in order: ${l.opts.map(o => o.t).join(' | ')}; face "${l.face}"`)
  check(S, 'A9p-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
  await L.done(S)
}

for (const [k, f] of [['A4', A4], ['A6', A6], ['A9', A9]]) {
  if (ONLY.length && !ONLY.includes(k)) continue
  // eslint-disable-next-line react-doctor/async-await-in-loop -- one step after another, each in its own browser
  try { await f() } catch (e) { check(null, `${k}-crash`, false, String(e).slice(0, 400)) }
}
L.summary()
