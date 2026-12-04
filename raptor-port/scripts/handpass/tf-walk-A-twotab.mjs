/* walker A — a version changing under an open window (Fable S24–S27, S30; Astra 13, 14). Two tabs of one browser: tab 1
   the member on View-only Sched, Monday "as issued", WAVE 1's Traffic window open; tab 2 the admin on Edit Schedule makes
   the change by the app's own controls. Tab 1 is then brought to the front and read BEFORE any reload (what arrives),
   then the window closed and reopened (what a fresh press reads in that tab), then the tab reloaded, signed in again and
   the button pressed (what was saved). Run: node scripts/handpass/tf-walk-A-twotab.mjs [S24,S25,S26,S27] [D|P] */
import { world, tab2, signIn, go, log, pic, press, airWin, vface, airBtns, sigOf, check, results, saveResults, allErrs, st, wait, SCR } from './tf-walk-A-lib.mjs'
import { setTraffic, pub, trOf, addWave, delWave, moveWave, closeBoard, unpublish } from './tf-walk-A-fix.mjs'
log('tf-walk-A-twotab v1')
const onlyIds = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null
const sizes = process.argv[3] ? process.argv[3].split(',') : ['D', 'P']
const MON = 0
const RO = w => w.open && w.boxes === 0 && w.del === 0 && !w.add && !w.done
const ISSUED = ['ALPHA 1', 'ALPHA 2']
const CASES = {
  S24: { what: 'admin publishes AL1 with WAVE 1 changed to ALPHA 1 REV', act: async q => { await setTraffic(q, MON, 0, ['ALPHA 1 REV', 'ALPHA 2']); return JSON.stringify(await pub(q, MON)) }, after: ['ALPHA 1 REV', 'ALPHA 2'] },
  S25: { what: 'admin deletes WAVE 1 and publishes AL1', act: async q => { await delWave(q, MON, 0); await closeBoard(q); return JSON.stringify(await pub(q, MON)) }, after: null },
  S26: { what: 'admin unpublishes Monday', act: async q => { await closeBoard(q); return JSON.stringify(await unpublish(q, MON)) }, after: 'draft' },
  S27: { what: 'admin types SECRET 9 on WAVE 1 (not published) and adds a wave in front of it', act: async q => {
    await setTraffic(q, MON, 0, ['ALPHA 1', 'ALPHA 2', 'SECRET 9'])
    const gi = await addWave(q, MON, ''); await closeBoard(q); await setTraffic(q, MON, gi, ['EARLY 1'])
    let mv = 'not moved'
    if (q.size === 'D') mv = JSON.stringify(await moveWave(q, MON, gi, 0))
    else { try { mv = JSON.stringify(await moveWave(q, MON, gi, 0)) } catch (e) { mv = 'WebKit drag: ' + e.message } }
    await closeBoard(q); return mv
  }, after: ISSUED },
}
for (const size of sizes) for (const [id, c] of Object.entries(CASES)) {
  if (onlyIds && !onlyIds.includes(id)) continue
  const tag = `${id}-${size}`
  const { b, ctx, p } = await world(size, st('base'))
  try {
    await signIn(p, 'us', 'us'); await go(p, 'viewsched')
    await p.evaluate(() => { const d = document.querySelector('#vWeek .day[data-day="0"]'); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }); await wait(p, 300)
    const f0 = await vface(p, MON)
    const pics = await press(p, p.locator('#vWeek .day[data-day="0"] [data-air="0|0"]').first(), `${tag}-1-member-open`)
    const w0 = await airWin(p)
    check(`${id} ${size} start`, w0.open && RO(w0) && JSON.stringify(w0.lines) === JSON.stringify(ISSUED), 'tab 1: member, Monday as issued, WAVE 1 window open with the issued lines', `${JSON.stringify(f0)} ${JSON.stringify(w0)}`, pics.join(' '))
    /* tab 2: the admin */
    const q = await tab2(ctx, size)
    await signIn(q, 'ad', 'a'); await go(q, 'editsched')
    const r = await c.act(q)
    log(tag, 'tab 2 did:', c.what, r, JSON.stringify(await trOf(q, MON)))
    const qp = await pic(q, `${tag}-2-admin-after`)
    /* back to tab 1, no reload */
    await p.bringToFront(); await wait(p, 1500)
    const w1 = await airWin(p); const f1 = await vface(p, MON)
    const p1 = await pic(p, `${tag}-3-member-back`)
    const showsUnpub = w1.open && (w1.lines.includes('SECRET 9') || w1.lines.includes('EARLY 1'))
    const otherWave = w1.open && w1.title !== 'Traffic · WAVE 1'
    const facePub = f1.sel || f1.stamp || ''
    check(`${id} ${size} arrives`, showsUnpub || otherWave ? false : 'RECORDED', `tab 1 before any reload, after tab 2: ${c.what}`, `window ${JSON.stringify(w1)}; face behind ${JSON.stringify(f1)} (was ${JSON.stringify(f0)})`, p1)
    /* close and press again in tab 1 */
    if (w1.open) { await p.locator('#airClose').click(); await wait(p, 400) }
    const btns = (await airBtns(p, MON, 'v')).filter(x => x.vis)
    let w2 = { open: false }, p2 = ''
    if (btns.length) { p2 = (await press(p, p.locator(`#vWeek .day[data-day="0"] [data-air="${btns[0].air}"]`).first(), `${tag}-4-member-repress`)).join(' '); w2 = await airWin(p) }
    check(`${id} ${size} repress`, (w2.open && (w2.lines.includes('SECRET 9') || w2.lines.includes('EARLY 1'))) ? false : 'RECORDED', 'tab 1, no reload: the first Traffic button pressed again', `buttons ${JSON.stringify(btns)}; window ${JSON.stringify(w2)}; face ${JSON.stringify(await vface(p, MON))}`, p2)
    if (w2.open) { await p.locator('#airClose').click(); await wait(p, 300) }
    /* reload tab 1 */
    await signIn(p, 'us', 'us'); await go(p, 'viewsched')
    await p.evaluate(() => { const d = document.querySelector('#vWeek .day[data-day="0"]'); d && d.scrollIntoView({ block: 'start', inline: 'start' }); window.scrollTo(0, 0) }); await wait(p, 300)
    const f3 = await vface(p, MON)
    const btn3 = (await airBtns(p, MON, 'v')).filter(x => x.vis)
    const out = []
    for (const bt of btn3) {
      const pp = await press(p, p.locator(`#vWeek .day[data-day="0"] [data-air="${bt.air}"]`).first(), `${tag}-5-reload-${bt.air.replace('|', '_')}`)
      const w = await airWin(p); out.push({ bt, w, pics: pp })
      if (w.open) { await p.locator('#airClose').click(); await wait(p, 300) }
    }
    let ok
    if (c.after === 'draft') ok = out.every(o => RO(o.w)) && out[0] && JSON.stringify(out[0].w.lines) === JSON.stringify(ISSUED)
    else if (c.after === null) ok = out.length === 1 && out[0].w.title === 'Traffic · WAVE 2' && JSON.stringify(out[0].w.lines) === '["BRAVO 1"]'
    else ok = out[0] && out[0].w.title === 'Traffic · WAVE 1' && JSON.stringify(out[0].w.lines) === JSON.stringify(c.after) && out.every(o => RO(o.w) && !o.w.lines.includes('SECRET 9') && !o.w.lines.includes('EARLY 1'))
    check(`${id} ${size} reload`, ok, `tab 1 reloaded and signed in again: Monday's face and each Traffic button (expected first: ${JSON.stringify(c.after)})`, `face ${JSON.stringify(f3)}; ${JSON.stringify(out.map(o => [o.bt.air, o.bt.ver, o.w.title, o.w.lines, o.w.empty, RO(o.w)]))}`, out.map(o => o.pics.join(' ')).join(' '))
  } catch (e) { check(tag, 'NOT WALKED', 'script error', e.message); await pic(p, `${tag}-ERR`).catch(() => {}) }
  await b.close()
}
saveResults(`${SCR}/twotab-${(onlyIds || ['all']).join('_')}-${sizes.join('')}.json`)
log('COUNTS', JSON.stringify(results.reduce((a, r) => (a[r.res] = (a[r.res] || 0) + 1, a), {})), 'errors', JSON.stringify(allErrs))
