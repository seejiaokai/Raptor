// Step 7: typed and nothing to save. Step 8: a box typed in, then a drag. Step 9: Undo and Redo after a swipe. Step 10: plans, a published day, View-only.
import * as L from './lib.mjs'
const S = process.env.STATE
const vis = (p, s) => p.locator(s).filter({ visible: true }).first()
const D6 = '#eWeek .day[data-day="6"]:not(.peek) '
const go = async (p, w) => { await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(350); await L.park(p, 6) }
const state = p => p.evaluate(s => ({ chg: (document.querySelector(s + '[data-chgday]') || {}).innerText || '', undo: !(document.getElementById('undoBtn') || {}).disabled }), D6)
const SDO = '[data-txt="dr:6.0.0.str"]', RMK = '[data-txt="dr:6.0.0.rmks"]', OFT = '[data-txt="sr:6.oft.0.str"]'
const J = JSON.stringify
const jobs = {}
const job = (id, opts, fn) => { jobs[id] = async () => { const c = await L.open({ state: S, ...opts }), { p } = c; try { await L.park(p, 6); await fn(c, p, id); if (p.errs.length) L.say(id + '-err', false, p.errs[0]) } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 260), await L.pic(p, id + '-x')) } finally { await c.b.close() } } }

const junk = {
  refused: async (c, p) => { await L.type(c, L.box(p, SDO, 6), '99') },
  escape: async (c, p) => { await L.type(c, L.box(p, SDO, 6), '0900'); await p.keyboard.press('Escape') },
  back: async (c, p) => { const b = L.box(p, SDO, 6); await b.scrollIntoViewIfNeeded(); await b.tap(); await p.waitForTimeout(150); await p.keyboard.press('End'); await p.keyboard.type('7'); await p.keyboard.press('Backspace') },
  reviewed: async (c, p) => { await L.type(c, L.box(p, SDO, 6), '0800') },
}
for (const [n, f] of Object.entries(junk)) {
  job(`s7-${n}-swipe`, {}, async (c, p, id) => {
    const a = await state(p); await f(c, p); const mid = await L.seen(p, SDO, 6), p1 = await L.pic(p, id + '-1typed')
    if (await L.swipe(c, 'next') !== L.WK.next) throw Error('no swipe'); await L.park(p, 6)
    const b = await state(p), now = await L.seen(p, SDO, 6), p2 = await L.pic(p, id + '-2cometo'); await go(p, L.WK.now)
    const e = await state(p), left = await L.seen(p, SDO, 6), p3 = await L.pic(p, id + '-3left')
    L.say(id, now === '08:00' && left === '08:00' && await L.saved(p, 'dr:6.0.0.str') === '0800' && !b.undo && J(a) === J(e), `the box read "${mid}" at the swipe; next Sunday "${now}", this Sunday "${left}" saved "${await L.saved(p, 'dr:6.0.0.str')}"; before ${J(a)}, there ${J(b)}, back ${J(e)}`, [p1, p2, p3].join(' '))
  })
  job(`s7-${n}-other`, {}, async (c, p, id) => {
    const a = await state(p); await f(c, p); await L.type(c, L.box(p, RMK, 6), 'KEYS WITH SDO'); await L.box(p, OFT, 6).tap(); await p.waitForTimeout(500)
    const b = await state(p), now = await L.seen(p, SDO, 6), r = await L.seen(p, RMK, 6), p1 = await L.pic(p, id)
    await vis(p, '#undoBtn').tap(); await p.waitForTimeout(500)
    const e = await state(p), r2 = await L.seen(p, RMK, 6)
    L.say(id, now === '08:00' && r === 'KEYS WITH SDO' && parseInt(b.chg) === parseInt(a.chg) + 1 && e.chg === a.chg && !e.undo && /^[—–-]?$/.test(r2), `the time "${now}", the remark "${r}"; before ${J(a)}, after ${J(b)}; one Undo: the remark "${r2}", the time "${await L.seen(p, SDO, 6)}", ${J(e)}`, p1)
  })
}
const place = p => p.evaluate(() => [window.slotVal('d:6.0.0'), window.DAYS[6].sims.oft[0]].map(x => JSON.stringify(x)).join(' '))
for (const [n, o, held] of [['mouse', { w: 1536, h: 864, phone: false }, true], ['mouse-plain', { w: 1536, h: 864, phone: false }, false], ['finger', {}, true], ['finger-plain', {}, false]]) job(`s8-${n}`, o, async (c, p, id) => {
  if (held) await L.type(c, L.box(p, SDO, 6), '0900')
  else await L.box(p, SDO, 6).scrollIntoViewIfNeeded()
  const from = p.locator(D6 + '[data-slot="d:6.0.0"]'), to = p.locator(D6 + '[data-fill="s:6.oft.0.+"]')
  if (n.startsWith('finger')) { await p.evaluate(() => window.scrollBy(0, 250)); await p.waitForTimeout(300) } else { await to.scrollIntoViewIfNeeded(); await p.waitForTimeout(200) }
  const mid = async l => { const b = await l.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const was = await place(p), a = await mid(from), h = await L.held(p); let ghost, z
  if (n.startsWith('finger')) {
    const t = (type, pt) => c.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pt ? [{ x: pt[0], y: pt[1], id: 1 }] : [] })
    await t('touchStart', a); await p.waitForTimeout(600); await t('touchMove', [a[0] + 4, a[1] + 8]); await p.waitForTimeout(120); z = await mid(to)
    for (let i = 1; i <= 10; i++) { await t('touchMove', [a[0] + (z[0] - a[0]) * i / 10, a[1] + (z[1] - a[1]) * i / 10]); await p.waitForTimeout(25) }
    await p.waitForTimeout(150); ghost = await L.pic(p, id + '-1carry'); await t('touchEnd')
  } else {
    await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(a[0] + 8, a[1] + 8, { steps: 3 }); await p.waitForTimeout(100); z = await mid(to)
    await p.mouse.move(...z, { steps: 12 }); await p.waitForTimeout(150); ghost = await L.pic(p, id + '-1carry'); await p.mouse.up()
  }
  await p.waitForTimeout(700)
  const now = await place(p), time = await L.seen(p, SDO, 6), sv = await L.saved(p, 'dr:6.0.0.str')
  L.say(id, now !== was && /spaceman/.test(now.split(' ').slice(1).join(' ')) && (!held || (time === '09:00' && sv !== '0800')), `caret in ${h || 'nothing'}; before ${was}; after ${now}; the start reads "${time}" saved "${sv}"`, [ghost, await L.pic(p, id + '-2landed')].join(' '))
})
for (const w of [402, 1536]) job(`s9-undo-${w}`, w > 600 ? { w, h: 864, phone: false } : {}, async (c, p, id) => {
  const cross = async () => { if (c.phone) await L.swipe(c, 'next'); else await vis(p, `#page-editsched [data-wk="${L.WK.next}"]`).click(); await p.waitForTimeout(500); if (await L.week(p) !== L.WK.next) throw Error('no change of week'); await L.park(p, 6) }
  const btn = async s => { const b = vis(p, s); if (c.phone) await b.tap(); else await b.click(); await p.waitForTimeout(700) }
  const both = async () => { const w = await L.week(p), o = { on: w }; for (const k of [L.WK.now, L.WK.next]) { await p.evaluate(v => window.CURWEEK !== v && window.loadWeek(v), k); await p.waitForTimeout(250); o[k.slice(0, 2)] = [await L.seen(p, SDO, 6), await L.saved(p, 'dr:6.0.0.str'), await L.seen(p, OFT, 6)].join('/') } await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(300); return o }
  const log = [], here = async t => log.push([t, await L.week(p), await L.seen(p, SDO, 6), await L.saved(p, 'dr:6.0.0.str'), await L.seen(p, OFT, 6)].join(' '))
  await L.type(c, L.box(p, SDO, 6), '0900'); await cross(); await here('crossed')
  await L.type(c, L.box(p, OFT, 6), '0715'); await L.box(p, RMK, 6).click(); await p.waitForTimeout(300); await here('typed 0715')
  const pics = [], all = [await both()]
  for (const [t, s] of [['undo1', '#undoBtn'], ['undo2', '#undoBtn'], ['redo1', '#redoBtn'], ['redo2', '#redoBtn']]) { await btn(s); await here(t); pics.push(await L.pic(p, `${id}-${t}`)) }
  all.push(await both())
  const want = ['crossed 20/07/2026 08:00 0800 08:00', 'typed 0715 20/07/2026 08:00 0800 07:15', 'undo1 20/07/2026 08:00 0800 08:00', 'undo2 13/07/2026 08:00 0800 08:00', 'redo1 13/07/2026 09:00 09:00 08:00', 'redo2 20/07/2026 08:00 0800 07:15']
  L.say(id, J(log) === J(want), log.join(' | ') + ' || ends ' + J(all[1]), pics.join(' '))
})
job('s10-plans', {}, async (c, p, id) => {
  const plan = async (sel) => { await vis(p, D6 + '[data-planmenu="6"]').tap(); await p.waitForTimeout(300); const t = await p.evaluate(() => [...document.querySelectorAll('[data-planpick],[data-plandup],[data-plansel],[data-plan]')].map(e => JSON.stringify(e.dataset) + e.innerText.slice(0, 25)).join(' ')); if (sel) { await vis(p, sel).tap(); await p.waitForTimeout(500) } return t }
  await plan('[data-plandup]'); const menu = await plan(null), p0 = await L.pic(p, id + '-0menu'); await p.keyboard.press('Escape')
  const name = await vis(p, D6 + '[data-planmenu="6"]').innerText()
  await L.type(c, L.box(p, SDO, 6), '0900'); await L.swipe(c, 'next'); await L.park(p, 6); const now = await L.seen(p, SDO, 6); await go(p, L.WK.now)
  const left = await L.seen(p, SDO, 6), n2 = await vis(p, D6 + '[data-planmenu="6"]').innerText(), p1 = await L.pic(p, id + '-1left')
  L.say(id, now === '08:00' && left === '09:00' && n2 === name, `plan on show "${name.trim()}"; next Sunday "${now}"; back: "${left}" on "${n2.trim()}"; the menu: ${menu}`, [p0, p1].join(' '))
})
job('s10-view', {}, async (c, p, id) => {
  await L.type(c, L.box(p, SDO, 6), '0900'); await L.swipe(c, 'next')
  await vis(p, '#burger').tap(); await p.waitForTimeout(300); await vis(p, '#drawer [data-page="viewsched"]').tap(); await p.waitForTimeout(700)
  const v = async () => p.evaluate(() => [window.CURWEEK, document.querySelector('#vWeek .day[data-day="6"]:not(.peek)').innerText.match(/SDO[\s\S]{0,40}/)?.[0].replace(/\s+/g, ' ')].join(' '))
  const a = await v(); await p.evaluate(v => window.loadWeek(v), L.WK.now); await p.waitForTimeout(400); const b = await v()
  await L.goEdit(p); await L.park(p, 6); const e = await L.seen(p, SDO, 6); await go(p, L.WK.next); const f = await L.seen(p, SDO, 6)
  L.say(id, / 08:00/.test(a) && / 09:00/.test(b) && e === '09:00' && f === '08:00', `View-only: ${a} | ${b}; back on Edit Schedule: this Sunday "${e}", next Sunday "${f}"`, await L.pic(p, id))
})
const only = process.env.ONLY ? Object.keys(jobs).filter(k => process.env.ONLY.split(',').some(o => k.startsWith(o))) : Object.keys(jobs)
await Promise.all(Array.from({ length: 5 }, async () => { while (only.length) await jobs[only.shift()]() }))
