// e-s4 v1 - walker E: J34 (the leak look: PC67, PC150, PC200, W2560, N822), J35 (states the sweep never had, PC150),
// J37 (the Filter panel's own room: PC150, PC200, SHORT 460). Hunter, jump142. The leak read: at each scroll step, the
// strip from the top bar's foot to the band's foot and 4px beside the card's two edges sampled with elementFromPoint
// every 3px - anything of the list (a row, a heading, a fold, a tag) found there is a leak; the pinned parts themselves
// are not. Pictures at rest, mid-stick and after a quick run; the host's sweep and band probe read painted pixels.
import { open, signIn, users, lit, line, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, wheel, frames, row, dump } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J34,J35,J37').split(',')
say('e-s4 v1', ONLY)
const leakRead = s => s.page.evaluate(() => {
  const top = document.getElementById('accTop'); const wrap = top?.closest('.od-topwrap') || top
  const bar = document.querySelector('.topbar, header')?.getBoundingClientRect()
  const cs = getComputedStyle(document.documentElement)
  const foot = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0)
  const card = (document.querySelector('#page-admin .adm-pane, #page-admin .adm-main') || top.parentElement).getBoundingClientRect()
  const pinned = e => !!e.closest('#accTop, .od-topwrap, .od-jumps, .topbar, header, .adm-nav, .adm-rail, aside, .od-fpanel')
  const listy = e => !!e.closest('.acc-row, .od-head, h4.od-ghead, [data-fold], #accAddBlock, #accWaitHead, #admNoWaiting, #accShowing, #accNoMatch, .od-po, #accViewToggle, .adm-pane-head, .od-back')
  const hits = new Map()
  const y0 = Math.ceil(bar?.bottom ?? 0) + 1
  for (let y = y0; y < foot - 1; y += 3) for (const x of [card.left - 3, card.left + 2, ...Array.from({ length: 12 }, (_, i) => card.left + (i + 1) * card.width / 13), card.right - 2, card.right + 3]) {
    const e = document.elementFromPoint(x, y); if (!e || pinned(e) || !listy(e)) continue
    const k = (e.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || e.closest('[id]')?.id || e.className) + ''
    hits.set(k, (hits.get(k) || 0) + 1)
  }
  return { y: Math.round(scrollY), barFoot: bar ? Math.round(bar.bottom) : null, bandFoot: Math.round(foot), stuck: top?.hasAttribute('data-stuck'), hair: (() => { const a = getComputedStyle(top, '::after'); return a.content !== 'none' ? a.height + ' ' + a.backgroundColor : 'none' })(), leaks: [...hits.entries()] }
})
async function leakWalk(s, tag, { slow = true, quick = true } = {}) {
  const P = s.page; const res = { tag, steps: [] }
  await toTop(s); const r0 = await leakRead(s); res.steps.push({ at: 'rest', ...r0 }); await shot(s, `J34-${tag}-0-rest`)
  if (slow) {
    for (let i = 0; i < 12; i++) { await wheel(s, 20); await frames(s, 3); const r = await leakRead(s); res.steps.push({ at: 'slow' + i, ...r }); if (i === 6) await shot(s, `J34-${tag}-1-slow-sticking`) }
    for (let i = 0; i < 12; i++) { await wheel(s, -20); await frames(s, 3); const r = await leakRead(s); res.steps.push({ at: 'back' + i, ...r }) }
  }
  if (quick) {
    await toTop(s)
    for (let i = 0; i < 6; i++) { await wheel(s, 600); await frames(s, 1); res.steps.push({ at: 'quick' + i, ...(await leakRead(s)) }) }
    await shot(s, `J34-${tag}-2-quick-mid`)
    await toFoot(s); res.steps.push({ at: 'foot', ...(await leakRead(s)) }); await shot(s, `J34-${tag}-3-foot`)
    await toTop(s); res.steps.push({ at: 'top-again', ...(await leakRead(s)) })
  }
  res.leaks = res.steps.filter(x => x.leaks.length)
  res.hairWrong = res.steps.filter(x => (x.stuck && x.hair === 'none') || (!x.stuck && x.hair !== 'none' && x.y === 0))
  return res
}

if (ONLY.includes('J34')) {
  for (const [tag, size] of [['pc67', { dz: 0.67 }], ['pc150', { dz: 1.5 }], ['pc200', { dz: 2 }], ['w2560', { scale: 1, w: 2560, h: 1300 }], ['n822', { w: 822, h: 730 }]]) {
    const s = await open('jump142', size); const P = s.page
    await signIn(s, 'ad2'); await users(s)
    const r = await leakWalk(s, tag)
    // an open editor and the Add form, slow through the sticking point
    await toTop(s); await pressAt(s, '#accAddOpen', 500); const ra = await leakWalk(s, tag + '-add', { quick: false })
    await pressAt(s, '#accAddCancel', 300)
    say('J34', tag, J({ n: r.steps.length, leaks: r.leaks.map(x => [x.at, x.y, x.leaks]), hair: r.hairWrong.map(x => [x.at, x.y, x.stuck, x.hair]), add: { leaks: ra.leaks.map(x => [x.at, x.y, x.leaks]), hair: ra.hairWrong.length }, rest: r.steps[0], stuckRead: r.steps.find(x => x.stuck) }))
    row(`J34 ${tag}`, !r.leaks.length && !ra.leaks.length && !r.hairWrong.length ? 'PASS' : 'FAIL', { steps: r.steps.length + ra.steps.length, leaks: [...r.leaks, ...ra.leaks].map(x => [x.at, x.y, x.leaks]), hairWrong: r.hairWrong.map(x => [x.at, x.y, x.stuck, x.hair]), rest: r.steps[0], stuck: r.steps.find(x => x.stuck) }, [`J34-${tag}-0-rest.png`, `J34-${tag}-1-slow-sticking.png`, `J34-${tag}-2-quick-mid.png`, `J34-${tag}-3-foot.png`, `J34-${tag}-add-1-slow-sticking.png`])
    say('errs', s.errs); await done(s)
  }
}

if (ONLY.includes('J35')) {
  const s = await open('jump142', { dz: 1.5 }); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  const out = {}
  // (b) Filter opened at the top, then scrolled until stuck
  await toTop(s); await pressAt(s, '#accFilter', 400); out.b = await leakWalk(s, 'pc150-filter', { quick: false }); await P.keyboard.press('Escape'); await sleep(300)
  // (c) a row open just under the band: open a row mid-list then walk slowly
  await toTop(s); await toY(s, 1500)
  const rowAt = await P.evaluate(() => { const r = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person] .acc-tap')].find(t => { const q = t.getBoundingClientRect(); return q.top > 250 && q.bottom < innerHeight - 20 }); if (!r) return null; const q = r.getBoundingClientRect(); return { x: q.left + 100, y: q.top + q.height / 2 } })
  if (rowAt) { await P.mouse.click(rowAt.x, rowAt.y); await sleep(600) }
  const c = []; for (let i = 0; i < 15; i++) { await wheel(s, 20); await frames(s, 3); c.push(await leakRead(s)) }
  await shot(s, 'J35-pc150-c-row-under-band'); out.c = { leaks: c.filter(x => x.leaks.length) }
  await P.keyboard.press('Escape'); await sleep(300)
  // (e) a search typed (an), then slow through the sticking point
  await toTop(s); await pressAt(s, '#accFind', 200); await P.keyboard.type('an', { delay: 40 }); await sleep(500)
  out.e = await leakWalk(s, 'pc150-search', { quick: true })
  await pressAt(s, '#accFind', 150); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400)
  say('J35', J({ b: out.b.leaks.map(x => [x.at, x.leaks]), c: out.c.leaks.map(x => [x.y, x.leaks]), e: out.e.leaks.map(x => [x.at, x.leaks]) }))
  row('J35 PC150 (b)(c)(e)', !out.b.leaks.length && !out.c.leaks.length && !out.e.leaks.length ? 'PASS' : 'FAIL', { b: out.b.leaks.length, c: out.c.leaks.length, e: out.e.leaks.length }, ['J34-pc150-filter-1-slow-sticking.png', 'J35-pc150-c-row-under-band.png', 'J34-pc150-search-1-slow-sticking.png', 'J34-pc150-search-3-foot.png'])
  row('J35 PC150 (a)(d)', 'RECORD', '(a) the Add form open at PC150 is J34 pc150-add; (d) a landing ring under the band not walked at PC150 (time)')
  say('errs', s.errs); await done(s)
}

if (ONLY.includes('J37')) {
  for (const [tag, size] of [['pc150', { dz: 1.5 }], ['pc200', { dz: 2 }], ['h460', { w: 1536, h: 460 }]]) {
    const s = await open('jump142', size); const P = s.page
    await signIn(s, 'ad2'); await users(s)
    const desk = !!(await boxOf(s, '#page-admin .adm-jumps button.adm-jump'))
    const res = []
    for (const where of ['rest', 'stuck', 'nobody']) {
      await toTop(s)
      if (where === 'stuck') await toY(s, 1500)
      if (where === 'nobody') { await pressAt(s, '#accFind', 200); await P.keyboard.type('zzqq', { delay: 30 }); await sleep(500) }
      const y0 = await P.evaluate(() => Math.round(scrollY))
      await pressAt(s, '#accFilter', 500)
      const p = await P.evaluate(() => { const p = [...document.querySelectorAll('.od-fpanel')].find(e => e.getBoundingClientRect().height > 1); if (!p) return null; const r = p.getBoundingClientRect(); const btns = [...p.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), sh: p.scrollHeight, ch: p.clientHeight, vh: innerHeight, clear: innerHeight - r.bottom, n: btns.length, labels: btns.map(b => b.textContent.trim()).join(',') } })
      await shot(s, `J37-${tag}-${where}-open`)
      // Tab through every tick to Clear all: the page must not move
      const ys = []; let k = ''
      for (let i = 0; i < 25; i++) { await P.keyboard.press('Tab'); await sleep(90); const f = await P.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), inPanel: !!a.closest('.od-fpanel'), top: Math.round(r.top), bottom: Math.round(r.bottom), y: Math.round(scrollY) } }); ys.push(f); if (/^Clear all$/.test(f.t) || !f.inPanel) break }
      const lastIn = ys.filter(f => f.inPanel)
      const hiddenTick = lastIn.filter(f => f.bottom > (p?.bottom ?? 1e9) + 1 || f.top < (p?.top ?? -1e9) - 1)
      await P.keyboard.press('Escape'); await sleep(300)
      const keysBack = await P.evaluate(() => document.activeElement?.id)
      const moved = ys.filter(f => f.y !== y0)
      res.push({ where, y0, panel: p, tabStops: lastIn.length, reachedClearAll: ys.some(f => /^Clear all$/.test(f.t)), moved: moved.map(f => f.y), hiddenTick: hiddenTick.length, keysBack })
      if (where === 'nobody') { await pressAt(s, '#accFind', 150); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400) }
    }
    // desktop: a jump pressed with the panel open -> the panel closes and the run goes
    let jumpWithPanel = null
    if (desk) { await toTop(s); await pressAt(s, '#accFilter', 400); await pressAt(s, '#page-admin .adm-jumps [data-jump="incoming"]', 0); await settle(s); await sleep(300); jumpWithPanel = { panelOpen: !!(await boxOf(s, '.od-fpanel')), y: await P.evaluate(() => Math.round(scrollY)), lit: (await lit(s)).join('+') }; await shot(s, `J37-${tag}-jump-with-panel`) }
    say('J37', tag, J({ res, jumpWithPanel }))
    const bad = res.filter(r => !r.panel || r.panel.clear < 8 - 0.5 || r.moved.length || r.hiddenTick || !r.reachedClearAll || r.keysBack !== 'accFilter')
    row(`J37 ${tag}`, bad.length || (jumpWithPanel && (jumpWithPanel.panelOpen || jumpWithPanel.lit !== 'incoming')) ? 'FAIL' : 'PASS', { res, jumpWithPanel }, [`J37-${tag}-rest-open.png`, `J37-${tag}-stuck-open.png`, `J37-${tag}-nobody-open.png`].concat(desk ? [`J37-${tag}-jump-with-panel.png`] : []))
    say('errs', s.errs); await done(s)
  }
}
dump('s4.json'); await closeAll()
