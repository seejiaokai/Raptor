// lws226-b-phone.mjs — walker B on the phone (402×874 WebKit, iPhone letters): B1's member side (Ranger: My leave, the
// cell, a tap on his leave line, the grid pinched fully out), B2's two repeats, B5's member AM bid beside a 12:30–19:00
// leave (Q37), B8's member bids (AM, PM, Whole day pending; none on Cutter's row). Saber files on the Inputs page in the
// same tab, then signs out and Ranger signs in (one tab, D292's switch not needed: the member's own sign-in).
//   PORT=4226 ATTEMPT=<folder> node scripts/handpass/lws226-b-phone.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/b/${process.env.ATTEMPT || 'phone-run1'}`)
const B = await import('./lws226-b-lib.mjs')
const { L, T, sleep, note, shot } = B
console.log('version: lws226-b-phone 1, port', L.PORT, 'out', L.OUT)
const R = 'bane', C = 'psy'
const S = await L.world('phone', 'Bp')
const P = S.P
const n = v => parseFloat(String(v ?? '').replace('−', '-'))

async function tapShot(loc, label) { await loc.scrollIntoViewIfNeeded().catch(() => {}); await loc.tap(); await shot(S, `${label}-just-after`); await sleep(600) }
const myLeave = () => P.evaluate(() => document.querySelector('[data-testid="my-leave"]')?.innerText.replace(/\s+/g, ' ').trim() ?? null)
async function pinchOut() {
  const finger = (type, pts) => P.evaluate(({ type, pts }) => {
    const t = pts.map((q, i) => ({ identifier: i + 1, clientX: q.x, clientY: q.y, pageX: q.x, pageY: q.y, screenX: q.x, screenY: q.y, target: document.elementFromPoint(q.x, q.y) }))
    const e = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperty(e, 'touches', { value: type === 'touchend' ? [] : t })
    Object.defineProperty(e, 'targetTouches', { value: type === 'touchend' ? [] : t })
    Object.defineProperty(e, 'changedTouches', { value: t })
    t[0].target.dispatchEvent(e)
  }, { type, pts })
  const z = () => P.evaluate(() => document.querySelector('table.mx')?.style.zoom || '1')
  let z0 = await z(), steps = []
  for (let k = 0; k < 8; k++) {
    const box = await P.evaluate(() => { const t = document.querySelector('td[data-testid^="cell-"]'); const r = document.querySelector('table.mx').parentElement.getBoundingClientRect(); return { cx: r.x + r.width / 2, cy: Math.min(r.y + r.height / 2, 600) } })
    const pts = s => [{ x: box.cx - 120 * s, y: box.cy - 40 * s }, { x: box.cx + 120 * s, y: box.cy + 40 * s }]
    await finger('touchstart', pts(1))
    for (let i = 1; i <= 10; i++) { await finger('touchmove', pts(1 - 0.06 * i)); await sleep(25) }
    await sleep(90); await finger('touchend', pts(0.4)); await sleep(500)
    const z1 = await z(); steps.push(z1)
    if (z1 === z0) break
    z0 = z1
  }
  return steps
}

await L.proveBundle(S)
await L.signIn(S)
const b0 = await B.balRow(S, R)
note(S, `Ranger before: ${JSON.stringify(b0.bal)}`)
note(S, `Official bal typed 20 → ${await B.setOfficial(S, R, 20)}`)
const ba = await B.balRow(S, R, 'r-at-20')
note(S, `Ranger at 20: ${JSON.stringify(ba.bal)}`)
/* the filings (Saber, phone, Inputs page) */
const filings = [
  { id: 'b1p-ranger-0900-1300', pid: R, iso: '2026-12-01', span: 'custom', start: '09:00', end: '13:00', n: 0.5, shape: 'TOP' },
  { id: 'b1p-cutter-presetAM', pid: C, iso: '2026-12-01', span: 'am', n: 0.5, shape: 'TOP' },
  { id: 'b1p-ranger-1100-1500', pid: R, iso: '2026-12-09', span: 'custom', start: '11:00', end: '15:00', n: 0.5, shape: 'BOTTOM' },
  { id: 'b2p-0700-1301', pid: 'shaft', iso: '2026-12-03', span: 'custom', start: '07:00', end: '13:01', n: 1, shape: 'WHOLE' },
  { id: 'b2p-1100-1700', pid: 'mamba', iso: '2026-12-08', span: 'custom', start: '11:00', end: '17:00', n: 0.5, shape: 'BOTTOM' },
  { id: 'b5p-Q37-ranger-1230-1900', pid: R, iso: '2026-12-14', span: 'custom', start: '12:30', end: '19:00', n: 0.5, shape: 'BOTTOM', q: 'Q37' },
]
for (const c of filings) {
  try {
    // eslint-disable-next-line react-doctor/async-await-in-loop -- one filing after another
    const r = await B.kase(S, { ...c, day: c.pid !== C })
    note(S, B.fmt(r))
    const av = r.delta.availp ?? r.delta.availw
    const line = `${c.id}: expected ${c.n} ${c.shape} — cell ${r.shape} (first ${r.first}), LVE Δ ${r.delta.lve}, Available Δ ${av}, Away "${(r.away || '').split('⟨')[0].trim()}"`
    if (c.q) note(S, `${c.q} (pictured, not judged) ${line}`)
    else L.check(S, c.id, r.filed.length === 1 && r.shape === c.shape && r.first === c.shape && r.delta.lve === -c.n && (c.pid === C || av === -c.n), line)
  } catch (e) { L.check(S, `${c.id}-crash`, false, String(e.stack || e).slice(0, 400)); await L.toWar(S).catch(() => {}) }
}
/* Saber opens December for bidding (Open for bidding), then Ranger signs in */
try {
  await B.grid(S)
  await tapShot(P.locator(T('open-chip')), 'open-chip')
  await shot(S, 'open-dates')
  const dec = P.locator('[data-testid="od-month-2026-12"]')
  if (await dec.count()) await tapShot(dec, 'od-dec'); else note(S, 'no December month in Open for bidding: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('[data-testid^="od-month-"]')].map(b => b.dataset.testid))))
  await shot(S, 'od-dec-picked')
  if (await P.locator(T('od-apply')).isVisible().catch(() => false)) await tapShot(P.locator(T('od-apply')), 'od-apply')
  if (await P.locator(T('open-dates-close')).isVisible().catch(() => false)) await tapShot(P.locator(T('open-dates-close')), 'od-close')
  note(S, `the bar after opening December: "${await P.evaluate(() => document.querySelector('[data-testid="open-chip"]')?.textContent.trim())}"`)
} catch (e) { L.check(S, 'open-bidding-crash', false, String(e).slice(0, 300)) }

await L.switchUser(S, 'us', 'us')
note(S, `signed in as: ${await P.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim())}`)
/* B1 member: My leave, the cell, a tap on his 1 Dec line */
const my0 = await myLeave()
note(S, `My leave reads: "${my0}"`)
await B.toCell(S, R, '2026-12-01')
const cm = await B.readCell(P, R, '2026-12-01')
await B.shotCell(S, R, '2026-12-01', 'm-cell-1dec')
note(S, `member's cell 1 Dec: ${JSON.stringify(cm)}`)
await tapShot(P.locator(T('my-leave')), 'm-myleave')
const pw = await P.evaluate(() => { const w = document.querySelector('[data-testid="person-window"]'); if (!w) return null; return { text: w.innerText.replace(/\s+/g, ' ').slice(0, 900) } })
note(S, `My leave window: ${JSON.stringify(pw)}`)
await P.evaluate(() => { const w = document.querySelector('[data-testid="person-window"]'); const e = w && [...w.querySelectorAll('*')].find(k => !k.children.length && /1 Dec/.test(k.textContent) && k.getBoundingClientRect().width > 1); e?.scrollIntoView({ block: 'center' }) }); await sleep(300)
await shot(S, 'm-myleave-window')
L.check(S, 'B1p.myleave', /AM/.test((pw?.text || '').match(/LL[^A-Z]*1 Dec[^·]{0,12}/)?.[0] ?? '') && !/1 Dec[^·]{0,12}·?\s*0\.5\s*Pending/.test(pw?.text || ''), `My leave "${my0}"; the 1 Dec line in his window: "${(pw?.text || '').match(/LL[^A-Z]{0,30}1 Dec.{0,30}/)?.[0]}"`)
/* tap the 1 Dec line: where does it land */
const ln = await P.evaluate(() => { const w = document.querySelector('[data-testid="person-window"]'); if (!w) return null; const e = [...w.querySelectorAll('button, [role=button], .ll-row, li')].find(k => /1 Dec/.test(k.textContent) && k.getBoundingClientRect().width > 1 && k.textContent.length < 80); if (!e) return null; e.dataset.walkLine = '1'; return e.outerHTML.slice(0, 300) })
note(S, `the 1 Dec line's element: ${ln}`)
if (ln) {
  await tapShot(P.locator('[data-walk-line="1"]'), 'm-line-tap')
  await sleep(500)
  const land = await P.evaluate(() => ({ dialogs: [...document.querySelectorAll('[role="dialog"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => (e.dataset.testid || '') + ': ' + e.innerText.replace(/\s+/g, ' ').slice(0, 250)), ring: [...document.querySelectorAll('.lw-ring, .ring, [class*="flash"], [class*="focus"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid || e.className).slice(0, 5) }))
  await shot(S, 'm-line-landed')
  note(S, `after the tap on the 1 Dec line: ${JSON.stringify(land)}`)
}
if (await P.locator(T('person-window')).isVisible().catch(() => false)) { await P.keyboard.press('Escape'); await sleep(300) }
/* B5 member: the 12:30–19:00 day (14 Dec) — an AM half LL bid */
const bal5 = () => B.balRow(S, R)
const k0 = (await bal5()).bal
const bd = await B.bid(S, R, '2026-12-14', 'AM', 'LL', 'b5p-Q37-ambid')
note(S, `Q37 (pictured, not judged) Ranger's AM bid beside his 12:30–19:00 on 14 Dec: ${JSON.stringify({ w0: bd.w0?.durs, w0text: bd.w0?.text, w1: bd.w1?.durs, w2: bd.w2?.text ?? bd.w2, before: bd.before, after: bd.after, boxes: bd.afterCell?.boxes?.map(b => b.t + '@' + b.top + '/' + b.h + ' ' + b.cls), pics: bd.pics })}`)
const k1 = (await bal5()).bal
note(S, `balances after the AM bid: ${JSON.stringify(k0)} → ${JSON.stringify(k1)}`)
/* B8 member: AM, PM, Whole day bids, each pending */
const b8 = [['2026-12-16', 'AM', 0.5], ['2026-12-17', 'PM', 0.5], ['2026-12-18', 'Whole day', 1]]
for (const [iso, dur, cnt] of b8) {
  const a = (await bal5()).bal
  const r = await B.bid(S, R, iso, dur, 'LL', `b8p-${dur.replace(/\W/g, '')}`)
  const b = (await bal5()).bal
  note(S, `B8 ${dur} bid ${iso}: window ${JSON.stringify(r.w1?.durs)}; cell ${r.before} → ${r.after} ${JSON.stringify(r.afterCell?.boxes?.map(x => x.t + '@' + x.top + '/' + x.h + ' ' + x.cls))}; bal ${JSON.stringify(a)} → ${JSON.stringify(b)}`)
  L.check(S, `B8p.${dur}`, n(b['bal-LVE']) === n(a['bal-LVE']) && n(b['#3']) === (a['#3'] === '–' ? 0 : n(a['#3'])) + cnt && n(b['bal-war']) === n(a['bal-war']) - cnt, `${dur}: Official ${a['bal-LVE']} → ${b['bal-LVE']}; Pending ${a['#3']} → ${b['#3']}; War ${a['bal-war']} → ${b['bal-war']}; cell ${r.after}`)
}
await P.locator(T('lw-tab-grid')).tap().catch(() => {}); await sleep(300)
const cc = await B.bid(S, C, '2026-12-16', 'AM', 'LL', 'b8p-cutter-row')
note(S, `Ranger taps Cutter's row 16 Dec: ${JSON.stringify({ opened: cc.opened, w0: cc.w0, before: cc.before, after: cc.after, pics: cc.pics })}`)
L.check(S, 'B8p.not-cutter', cc.after === cc.before, `Cutter's cell after Ranger's try: ${cc.before} → ${cc.after}; bid window opened: ${cc.opened}`)
/* the grid pinched fully out, his half boxes' letters */
await B.toCell(S, R, '2026-12-01')
const steps = await pinchOut()
await B.toCell(S, R, '2026-12-01')
const zc = await B.readCell(P, R, '2026-12-01'), zp = await B.readCell(P, R, '2026-12-09')
await shot(S, 'm-pinched-out')
const cb = await P.evaluate(() => { const c = document.querySelector('[data-testid="cell-bane-2026-12-01"]').getBoundingClientRect(); return { x: c.x, y: c.y, w: c.width, h: c.height } })
await shot(S, 'm-pinched-closeup', { clip: { x: Math.max(0, cb.x - cb.w * 2), y: Math.max(0, cb.y - cb.h * 3), width: Math.min(400 - Math.max(0, cb.x - cb.w * 2), cb.w * 12), height: cb.h * 7 } })
note(S, `pinch steps ${JSON.stringify(steps)}; AM ${JSON.stringify(zc)}; PM ${JSON.stringify(zp)}`)
L.check(S, 'B1p.pinched-letters', zc?.shape === 'TOP' && zc.boxes.every(b => b.textIn) && zp?.shape === 'BOTTOM' && zp.boxes.every(b => b.textIn), `zoom ${steps.slice(-1)[0]}: AM box ${JSON.stringify(zc?.boxes)}; PM ${JSON.stringify(zp?.boxes)}`)
L.check(S, 'Bp-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
