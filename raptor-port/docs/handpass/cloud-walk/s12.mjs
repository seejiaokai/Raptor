// Steps 1 and 2: one box typed in on one Sunday, a real finger's swipe to the other week, three readings and a reload.
// ONLY=<name,...>  DIR=next|prev|both
import * as L from './lib.mjs'
const S = process.env.STATE
const all = {
  sdo: ['[data-txt="dr:6.0.0.str"]', '0900', '09:00', '08:00', 'dr:6.0.0.str'],
  end: ['[data-txt="dr:6.0.0.end"]', '1930', '19:30', '18:00', 'dr:6.0.0.end'],
  rmks: ['[data-txt="dr:6.0.0.rmks"]', 'LATE HANDOVER', 'LATE HANDOVER', '', 'dr:6.0.0.rmks'],
  note: ['[data-txt="dn:6.0"]', 'RANGE CLOSED', 'RANGE CLOSED', 'WEEKEND - NO FLYING', 'dn:6.0'],
  ground: ['[data-txt="gr:6.0.prog"]', 'FIRE DRILL', 'FIRE DRILL', 'STAFF MEETING', 'gr:6.0.prog'],
  sim: ['[data-txt="sr:6.oft.0.str"]', '0715', '07:15', '08:00', 'sr:6.oft.0.str'],
  takeoff: ['[data-txt="ff:6.0.0.to"]', '1300', '13:00', '12:40', 'ff:6.0.0.to'],
  store: ['[data-bombs="6.0.0.0"]', '2X GBU', '2X GBU', '', null],
  atime: ['[data-atime="6.0.0"]', '1300-1330', '1300-1330', '', null],
  area: ['[data-area="6.0.0"]', 'NORTH', 'NORTH', '', null],
}
const only = (process.env.ONLY || Object.keys(all).join()).split(','), dirs = process.env.DIR === 'next' ? ['next'] : process.env.DIR === 'prev' ? ['prev'] : ['next', 'prev']
const goWeek = async (p, w) => { await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(350) }
const board = async (p, sel) => {
  await L.park(p, 6); await L.box(p, '[data-sbday="6"]', 6).evaluate(e => e.click()); await p.waitForTimeout(500)
  const bs = sel.replace('data-txt', 'data-bfld')
  const v = await p.locator(`#schedBoard ${bs}`).first().evaluate(e => (e.value ?? e.innerText).trim()).catch(() => 'none')
  await p.locator('#sbDone').click(); await p.waitForTimeout(250)
  return v
}
const cases = only.flatMap(n => dirs.map(d => [n, d]))
const run = async ([name, dir]) => {
  const [sel, words, want, was, key] = all[name], id = `${name}-${dir}`
  const c = await L.open({ state: S }); const { p } = c
  try {
    const from = dir === 'next' ? L.WK.now : L.WK.next, to = dir === 'next' ? L.WK.next : L.WK.now
    if (from !== L.WK.now) await goWeek(p, from)
    await L.park(p, 6)
    const b = L.box(p, sel, 6), before = await L.seen(p, sel, 6)
    if (before !== was) return L.say(id, null, `NOT WALKED: the box read "${before}", not "${was}"`)
    await L.type(c, b, words)
    const heldAt = await L.held(p), p1 = await L.pic(p, `s2-${id}-1typed`)
    if (dir === 'prev') for (let k = 0; k < 6; k++) { await L.finger(p, c.cdp, L.line(80, 230, 10, +(process.env.LINE_Y || 150))); await p.waitForTimeout(650) }
    const heldBefore = await L.held(p)
    const at = await L.swipe(c, dir)
    if (at !== to) return L.say(id, null, `NOT WALKED: the swipe reached ${at}, not ${to}`, await L.pic(p, `s2-${id}-x`))
    if (dir === 'next') await L.park(p, 6)
    await L.box(p, sel, 6).scrollIntoViewIfNeeded(); await p.waitForTimeout(200)
    const now = await L.seen(p, sel, 6), p2 = await L.pic(p, `s2-${id}-2cometo`), sv = key ? await L.saved(p, key) : '-', bd = await board(p, sel)
    await goWeek(p, from); await L.park(p, 6); await L.box(p, sel, 6).scrollIntoViewIfNeeded(); await p.waitForTimeout(150)
    const left = await L.seen(p, sel, 6), p3 = await L.pic(p, `s2-${id}-3left`), bdL = await board(p, sel)
    await p.waitForTimeout(400); await L.signin(p)
    await goWeek(p, to); const r1 = await L.seen(p, sel, 6); await goWeek(p, from); const r2 = await L.seen(p, sel, 6)
    const eq = (a, w) => (a || '').replace(/\s+/g, ' ') === w || (!w && /^(—|–|-|none|)$/.test(a || ''))
    const ok = eq(now, was) && eq(bd, was) && eq(r1, was) && eq(left, want) && eq(bdL, want) && eq(r2, want) && !p.errs.length
    L.say(id, ok, `typed "${words}" on ${from} (caret in ${heldAt || 'nothing'}, at the swipe ${heldBefore || 'nothing'}); ${to} reads "${now}" saved "${sv}" board "${bd}" after reload "${r1}"; ${from} reads "${left}" board "${bdL}" after reload "${r2}"${p.errs.length ? ' ERR ' + p.errs[0] : ''}`, [p1, p2, p3].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 200)) } finally { await c.b.close() }
}
for (let i = 0; i < cases.length; i += 5) await Promise.all(cases.slice(i, i + 5).map(run))
