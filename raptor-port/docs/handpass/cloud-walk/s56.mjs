// Step 5: the desktop's five ways to another week, each with five boxes held one after the other. Step 6: the board.
import * as L from './lib.mjs'
const S = process.env.STATE
const boxes = {
  sdo: ['[data-txt="dr:6.0.0.str"]', '0900', '09:00', '08:00'], note: ['[data-txt="dn:6.0"]', 'RANGE CLOSED', 'RANGE CLOSED', 'WEEKEND - NO FLYING'],
  ground: ['[data-txt="gr:6.0.prog"]', 'FIRE DRILL', 'FIRE DRILL', 'STAFF MEETING'], store: ['[data-bombs="6.0.0.0"]', '2X GBU', '2X GBU', ''],
  takeoff: ['[data-txt="ff:6.0.0.to"]', '1300', '13:00', '12:40'], rmks: ['[data-txt="sr:6.oft.0.rmks"]', 'BRING LOG', 'BRING LOG', ''], area: ['[data-area="6.0.0"]', 'NORTH', 'NORTH', ''],
}
const vis = (p, s) => p.locator(s).filter({ visible: true }).first()
const wkbtn = (p, w) => vis(p, `#page-editsched [data-wk="${w}"]`).click()
const routes = {   // from this week to next week, but Today and the calendar's Today, which come back to this one
  arrow: { from: L.WK.now, act: async p => { await p.mouse.move(1500 > p.viewportSize().width ? p.viewportSize().width - 8 : 1500, 440); for (let i = 0; i < 4 && await L.week(p) === L.WK.now; i++) { await p.locator('#weekNext').click(); await p.waitForTimeout(500) } } },
  button: { from: L.WK.now, act: p => wkbtn(p, L.WK.next) },
  today: { from: L.WK.next, act: async p => { await vis(p, '#page-editsched .wk-cal').click(); await vis(p, '[data-testid="wcal-today"]').click() } },
  date: { from: L.WK.now, act: async p => { await vis(p, '#page-editsched .wk-cal').click(); await vis(p, '[data-testid="wcal-day-2026-07-22"]').click() } },
  pale: { from: L.WK.now, act: async p => { const b = await p.evaluate(() => { const e = [...document.querySelectorAll('#eWeek .day.peek')].find(x => x.getBoundingClientRect().right > 60); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + Math.min(40, r.width / 2), Math.max(r.y + 200, 450), r.width] }); if (!b) throw Error('no pale day'); await p.mouse.click(b[0], b[1]) } },
}
async function week5([route, w]) {
  const id = `s5-${route}-${w}`, r = routes[route], c = await L.open({ w, h: 864, phone: false, state: S }), { p } = c, bad = [], pics = [], to = r.from === L.WK.now ? L.WK.next : L.WK.now
  try {
    for (const [name, [sel, words, want, was]] of Object.entries(boxes)) {
      if (await L.week(p) !== r.from) { await wkbtn(p, r.from); await p.waitForTimeout(400) }
      await L.park(p, 6)
      await L.type(c, L.box(p, sel, 6), words)
      const h = await L.held(p); if (!h) throw Error(name + ': no caret')
      await r.act(p); await p.waitForTimeout(700)
      if (await L.week(p) !== to) throw Error(`${name}: reached ${await L.week(p)}`)
      const now = await L.seen(p, sel, 6), t = (x, y) => (x || '') === y || (!y && /^[—–-]?$/.test(x || ''))
      await L.park(p, 6); await L.box(p, sel, 6).scrollIntoViewIfNeeded()
      if (['sdo', 'area'].includes(name)) pics.push(await L.pic(p, `${id}-${name}-cometo`))
      if (!t(now, was)) bad.push(`${name} came to "${now}"`)
      await wkbtn(p, r.from); await p.waitForTimeout(400)
      const left = await L.seen(p, sel, 6); if (!t(left, want)) bad.push(`${name} left reads "${left}"`)
    }
    await L.park(p, 6); pics.push(await L.pic(p, `${id}-left`)); await p.waitForTimeout(300)
    await L.signin(p)
    for (const [wk, i] of [[to, 3], [r.from, 2]]) { await wkbtn(p, wk); await p.waitForTimeout(400); for (const [n, b] of Object.entries(boxes)) { const v = await L.seen(p, b[0], 6); if (v !== b[i] && !(b[i] === '' && /^[—–-]?$/.test(v || ''))) bad.push(`after reload ${n} on ${wk} "${v}"`) } }
    L.say(id, !bad.length && !p.errs.length, `${Object.keys(boxes).length} boxes, ${r.from} to ${to}; the week come to, the week left and a reload: ${bad.join('; ') || 'all as saved'} ${p.errs[0] || ''}`, pics.join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 220), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
async function board6([how, w]) {
  const id = `s6-${how}-${w}`, c = await L.open({ w, h: 864, phone: w < 600, state: S }), { p } = c, bad = [], pics = []
  const press = async s => { const b = vis(p, s); if (c.phone) await b.tap(); else await b.click(); await p.waitForTimeout(500) }
  const f = k => p.locator(`#schedBoard [data-bfld="${k}"]`).first(), val = k => f(k).inputValue()
  const date = () => p.evaluate(() => window.CURWEEK + ' day ' + window.SBDAY)
  try {
    await L.park(p, 6); await press('#eWeek .day[data-day="6"]:not(.peek) [data-sbday="6"]')
    for (const [k, words, want, was] of [['dr:6.0.0.str', '0900', '09:00', '08:00'], ['dn:6.0', 'RANGE CLOSED', 'RANGE CLOSED', 'WEEKEND - NO FLYING'], ['ff:6.0.0.to', '1300', '13:00', '12:40'], ['gr:6.0.prog', 'FIRE DRILL', 'FIRE DRILL', 'STAFF MEETING']]) {
      await L.type(c, f(k), words)
      if (how === 'week') { await press('#schedBoard [data-sbweek="1"]') }
      else await press('#sbNextDay')
      const at = await date(); if (!at.startsWith(L.WK.next)) throw Error('reached ' + at)
      for (let i = 0; i < 7 && !(await date()).endsWith('day 6'); i++) await press('#sbNextDay')
      if (!(await date()).startsWith(L.WK.next)) throw Error('went too far: ' + await date())
      const now = await val(k); if (now !== was) bad.push(`${k} came to "${now}"`)
      if (k.startsWith('dr')) pics.push(await L.pic(p, `${id}-cometo`))
      if (how === 'week') { await press('#schedBoard [data-sbweek="-1"]'); for (let i = 0; i < 7 && !(await date()).endsWith('day 6'); i++) await press('#sbNextDay') }
      else for (let i = 0; i < 8 && !((await date()).startsWith(L.WK.now) && (await date()).endsWith('day 6')); i++) await press('#sbPrevDay')
      const left = await val(k); if (left !== want) bad.push(`${k} left reads "${left}" at ${await date()}`)
    }
    pics.push(await L.pic(p, `${id}-left`)); await L.signin(p)
    for (const [wk, vs] of [[L.WK.now, ['09:00', 'RANGE CLOSED', '13:00', 'FIRE DRILL']], [L.WK.next, ['08:00', 'WEEKEND - NO FLYING', '12:40', 'STAFF MEETING']]]) { await p.evaluate(v => window.loadWeek(v), wk); await p.waitForTimeout(300); const got = []; for (const k of ['dr:6.0.0.str', 'dn:6.0', 'ff:6.0.0.to', 'gr:6.0.prog']) got.push(await L.seen(p, `[data-txt="${k}"]`, 6)); if (got.join() !== vs.join()) bad.push(`after reload ${wk}: ${got}`) }
    L.say(id, !bad.length && !p.errs.length, `4 boxes typed on the board, on to next week and back, a reload: ${bad.join('; ') || 'all as saved'} ${p.errs[0] || ''}`, pics.join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 220), await L.pic(p, id + '-x')) } finally { await c.b.close() }
}
const w5 = process.env.WHAT === '6' ? [] : Object.keys(routes).filter(r => !process.env.ONLY || process.env.ONLY.includes(r)).flatMap(r => [1536, 1229].map(w => [r, w]))
const w6 = process.env.WHAT === '5' ? [] : [['week', 1536], ['day', 1536], ['week', 1229], ['day', 402]]
const jobs = [...w5.map(x => () => week5(x)), ...w6.map(x => () => board6(x))]
await Promise.all(Array.from({ length: 5 }, async () => { while (jobs.length) await jobs.shift()() }))
