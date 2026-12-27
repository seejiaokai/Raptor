// g2-f v1 (walker G2, chat 435) — re-walks: Approve all timing (13), reduced motion and 125% heights (26), hidden page (27), Pick dates press (28)
import * as G from './g2-lib.mjs'
const { sleep, say, shot, check, row } = G
console.log('g2-f v1')
const phone = process.argv.includes('--phone')
const only = (process.argv.find(a => a.startsWith('--part=')) || '').slice(7)
const d = phone ? 'p' : 'd'
const SIZE = phone ? G.PHONE : G.DESK14
G.lot(`f-${d}${only ? '-' + only : ''}`, 'g2-f v1')
const want = k => !only || only === k
const part = async (k, f) => { if (!want(k)) return; try { await f() } catch (e) { row(`${d}-${k} script stopped`, 'NOT WALKED', { error: String(e).slice(0, 300) }) } }
const noteNow = async s => (await G.apprNote(s)).find(n => n.id === 'appr-note')
const aaText = s => s.page.evaluate(() => document.querySelector('[data-testid="appr-approve-all"]')?.textContent.trim() ?? null)
const stamps = s => s.page.evaluate(() => { if (!window.__pd) { window.__pd = []; addEventListener('pointerdown', () => window.__pd.push(Math.round(performance.now())), true) } return true })

await part('13', async () => {
  for (const gap of [250, 500, 800]) {
    const s = await G.start(SIZE)
    await G.press(s, G.sel('appr-m-2026-02'), null, 600)
    await stamps(s)
    const c0 = await G.counts(s)
    const b = await G.boxOf(s, G.sel('appr-approve-all')); const [x, y] = G.center(b)
    await G.pressAt(s, x, y); await sleep(gap); await G.pressAt(s, x, y)
    await sleep(900)
    const pd = await s.page.evaluate(() => window.__pd); const c1 = await G.counts(s); const nt = await noteNow(s)
    const real = pd.length >= 2 ? pd[1] - pd[0] : null
    row(`${d}-G2-13 Approve all: second tap after a real gap of ${real} ms (asked ${gap})`, 'RECORD', { c0, c1, approved: c0.nlines - c1.nlines, note: nt && nt.text, button: await aaText(s) })
    await shot(s, `${d}-13b-${gap}`)
  }
})

await part('26', async () => {
  for (const rm of [false, true]) {
    const s = await G.start(SIZE)
    if (rm) await s.page.emulateMedia({ reducedMotion: 'reduce' })
    await sleep(300)
    const ls = await G.lines(s)
    await G.recStart(s); await sleep(250)
    await G.tap(s, ls[2].a, null, 0); await sleep(900)
    const fr = await G.recStop(s); const sm = G.summarize(fr)
    row(`${d}-G2-26 slide of the lines below a decision, reduced motion ${rm ? 'ON' : 'OFF'}`, 'RECORD', { slideFrom: sm.slideFrom, slideTo: sm.slideTo, slideLen: sm.slideLen, tDrop: sm.tDrop, frames: sm.frames, maxDt: sm.maxDt, movedFrames: fr.filter((f, i) => i && f.n === fr[i - 1].n && f.tops.some((t, k) => Math.abs(t - fr[i - 1].tops[k]) > 0.4)).length })
    if (!rm) { /* Undo-made change from elsewhere: lines that did not move do not slide */ }
  }
  if (!phone) {
    for (const hCss of [600, 691, 780]) {
      const s = await G.start({ eng: 'chromium', w: 1536, h: 864, scale: 1, touch: false }, { dz: 1.25 })
      const c = await s.p.ctx.newCDPSession(s.page)
      let ok = true
      try { const { windowId } = await c.send('Browser.getWindowForTarget'); await c.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal', width: 1536, height: Math.round(hCss * 1.25) + 90 } }) } catch (e) { ok = false; say('  setWindowBounds failed', String(e).slice(0, 100)) }
      await sleep(700)
      const vp = await G.vp(s); const dpr = await s.page.evaluate(() => devicePixelRatio)
      await G.scrollTo(s, 'foot'); await sleep(300)
      const lsx = await G.lines(s); const last = lsx[lsx.length - 1]
      const w0 = await s.page.evaluate(() => Math.round(scrollY))
      await G.tap(s, last.a, null, 0); await sleep(800)
      await G.scrollTo(s, 'foot'); await sleep(250)
      const nt = await noteNow(s); const l4 = await G.lines(s); const nl = l4[l4.length - 1]
      const hit = nl ? await G.atPoint(s, ...G.center(nl.a)) : null
      await s.page.mouse.move(vp[0] / 2, vp[1] / 2); await s.page.mouse.wheel(0, 700); await sleep(400)
      const w1 = await s.page.evaluate(() => Math.round(scrollY)); const lt = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="appr-scroll"]'); return e ? Math.round(e.scrollTop) : null })
      await s.page.mouse.wheel(0, -3000); await sleep(400)
      const w2 = await s.page.evaluate(() => Math.round(scrollY)); const lt2 = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="appr-scroll"]'); return e ? Math.round(e.scrollTop) : null })
      await shot(s, `${d}-26b-d125-${vp[1]}`)
      check(`${d}-G2-26 125% window, viewport ${vp.join('x')} (asked ${hCss} CSS px high, bounds ${ok ? 'set' : 'not set'}), dpr ${dpr}: note clear of the last line; wheel stays in the list`, dpr === 1.25 && nl && nt && nl.a.y + nl.a.h <= nt.y && /appr-approve/.test(hit || '') && w1 === w0 && w2 === w0, { vp, dpr, noteTop: nt && nt.y, lastBottom: nl && nl.a.y + nl.a.h, hit, listTop: [lt, lt2], winY: [w0, w1, w2] })
    }
  }
})

await part('27', async () => {
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-m-2026-01'), null, 500)
  const ls = await G.lines(s)
  await G.tap(s, ls[1].a, null, 900)
  const bx = await G.boxOf(s, G.sel('appr-approve-all')); await G.tap(s, bx, null, 300)
  const armed = await aaText(s); const nt = await noteNow(s)
  row(`${d}-G2-27 setup: Jan filter, note up, Approve all armed`, 'RECORD', { armed, note: nt && nt.text })
  await G.goTo(s, 'inputs'); await sleep(900)
  await G.press(s, '[data-icday="2026-01-08"]', null, 600)
  await G.press(s, '#icPopAdd', null, 700)
  await G.selectIn(s, '#inpEditPerson', 'wolf'); await G.selectIn(s, '#inpEditType', 'HL')
  await G.press(s, '#inpEditSave', `${d}-27-save`, 900)
  const nd = s.page.getByRole('button', { name: 'No document' }); if (await nd.count()) { await nd.first().click(); await sleep(900) }
  const filed = await G.note(s)
  if (await G.shown(s, '.floatwin.inpedwin .win-x')) await G.press(s, '.floatwin.inpedwin .win-x', null, 400)
  say('  filed note', filed); await s.page.keyboard.press('Escape'); await sleep(300); await s.page.keyboard.press('Escape'); await sleep(300)
  await sleep(7000)
  await G.goTo(s, 'leavewar'); await sleep(1500)
  const first = await G.shown(s, G.sel('approvals-page'))
  if (!first) await G.openAppr(s, `${d}-27-open`)
  const l2 = await G.lines(s); const n2 = await noteNow(s)
  const filter = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="appr-all"], [data-testid^="appr-m-"]')].filter(e => e.getAttribute('aria-pressed') === 'true').map(e => e.dataset.testid))
  const chipsDim = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid^="appr-m-"]')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.dataset.testid.replace('appr-m-2026-', '') + (/dim/.test(e.className) ? '(dim)' : '')).join(' '))
  row(`${d}-G2-27 back on Approvals (opened by itself: ${first}): list, button, note, filter`, 'RECORD', { filed, button: await aaText(s), note: n2 && n2.text, filter, chips: chipsDim, lines: l2.map(l => l.dates) })
  check(`${d}-G2-27 the replaced bid is not listed, Approve all is not armed, no stale note`, !l2.some(l => /8 Jan/.test(l.dates)) && /^Approve all/.test((await aaText(s)) || '') && !n2, { button: await aaText(s), note: n2 && n2.text, lines: l2.map(l => l.dates) })
  await shot(s, `${d}-27-back`)
})

await part('28', async () => {
  const s = await G.start(SIZE)
  await G.press(s, G.sel('appr-pick'), `${d}-28-open`, 700)
  const ls = await G.lines(s); const c0 = await G.counts(s)
  const tgt = ls.find(l => l.a.y > 0 && l.a.y + l.a.h < 880) || ls[0]
  const [x, y] = G.center(tgt.a)
  const hit0 = await G.atPoint(s, x, y)
  const cal0 = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="appr-pick"]'); return e ? e.getAttribute('aria-expanded') : null })
  if (phone) {
    await G.pressAt(s, x, y); await sleep(700)
    const c1 = await G.counts(s); const l2 = await G.lines(s)
    row(`${d}-G2-28 a tap outside on the Approve under the open calendar (phone: a tap, not a hold)`, 'RECORD', { target: tgt.dates, hit0, c0, c1, lines: l2.map(l => l.dates).slice(0, 3) })
  } else {
    await s.page.mouse.move(x, y); await s.page.mouse.down(); await sleep(400)
    const mid = await G.counts(s); const lmid = await G.lines(s)
    await sleep(900); await s.page.mouse.up(); await sleep(700)
    const c1 = await G.counts(s); const l2 = await G.lines(s)
    row(`${d}-G2-28 mouse down on Approve (${tgt.dates}) beside the open calendar, held 1.3 s, lifted`, 'RECORD', { hit0, c0, mid, c1, decided: c0.nlines - c1.nlines, firstLineNow: l2[0] && l2[0].dates, linesMovedUnderPress: lmid[0] && ls[0] && lmid[0].top !== ls[0].top })
  }
  await shot(s, `${d}-28-after`)
  await sleep(900)
  const l3 = await G.lines(s); const c2 = await G.counts(s)
  await G.tap(s, l3[0].a, null, 900); const c3 = await G.counts(s)
  row(`${d}-G2-28 the next real press works`, c3.nlines === c2.nlines - 1 ? 'PASS' : 'FAIL', { c2, c3 })
})
await G.finish()
