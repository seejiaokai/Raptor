// e-s7 v1 - walker E: J09 (a run longer than 1.5 s at PC200, every frame), J25 (the day passing with the page open -
// Playwright's clock installed at the real now, then moved: a stand-in, named; jump142, Hunter, his PC), J24 (an Undo that
// removes a group - first whether the build's Undo takes back a posting or a restore at all: D350 says it does not).
import { open, signIn, users, go, jumps, jstr, lit, line, map, compact, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, sleep, pressAt, boxOf, bringAndPress, rowSel, openRowInfo, noteNow, recStart, recStop, recSum, row, dump } from './e-lib.mjs'
const ONLY = (process.env.ONLY || 'J09,J25,J24').split(',')
say('e-s7 v1', ONLY)

if (ONLY.includes('J09')) {
  const s = await open('jump142', { dz: 2 }); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  const JS = k => `.od-jumps > button.od-jump[data-jump="${k}"]`
  const out = []
  for (const [k, from] of [['people', 'foot'], ['others', 'top']]) {
    if (from === 'foot') await toFoot(s); else await toTop(s)
    await recStart(s); await pressAt(s, JS(k), 0); await settle(s); await sleep(1800)
    const r = await recStop(s); const sum = recSum(r)
    // the frame the run ended (last scroll) and what the heading showed then
    const endIdx = r.frames.findIndex(f => f[0] >= (r.lastScroll ?? 0))
    const atEnd = r.frames[endIdx]; const firstWhite = r.frames.find(f => f[3].includes(k))
    out.push({ k, from, runMs: r.lastScroll, frames: sum.n, litSeq: sum.litSeq, whiteSeq: sum.whiteSeq.filter(Boolean), atRunEnd: atEnd, firstWhiteAt: firstWhite?.[0] ?? null, y0: sum.y0, y1: sum.y1 })
    await shot(s, `J09-pc200-${k}-from-${from}`)
  }
  say('J09', J(out))
  row('J09 PC200 (run length, lit and white by frame)', out.every(o => o.litSeq.length === 1 && o.litSeq[0] === o.k) ? 'PASS' : 'FAIL', out, out.map(o => `J09-pc200-${o.k}-from-${o.from}.png`))
  row('J09 SHOW HIM (white on arrival vs never later than 1.5 s)', 'SHOW HIM', out.map(o => ({ k: o.k, runMs: o.runMs, firstWhiteAt: o.firstWhiteAt })))
  await done(s)
}

if (ONLY.includes('J25')) {
  // Singapore: 14 Dec 00:00:01 = 13 Dec 16:00:01 UTC
  const s = await open('jump142', { clock: new Date() }); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  await pressAt(s, '#page-admin .adm-jumps [data-jump="incoming"]', 0); await settle(s); await sleep(1800)
  const a = { lit: (await lit(s)).join('+'), jumps: jstr(await jumps(s)), map: compact(await map(s)) }
  await shot(s, 'J25-1-before-14dec')
  await s.ctx.clock.setSystemTime(new Date('2026-12-13T16:00:01Z'))
  await s.ctx.clock.runFor(70000)
  await P.bringToFront(); await P.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) }); await s.ctx.clock.runFor(5000); await sleep(800)
  const b = { now: await P.evaluate(() => new Date().toString().slice(0, 24)), lit: (await lit(s)).join('+'), jumps: jstr(await jumps(s)), map: compact(await map(s)), head: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) }
  await shot(s, 'J25-2-after-14dec')
  // 4 Jan 27
  await s.ctx.clock.setSystemTime(new Date('2027-01-03T16:00:01Z')); await s.ctx.clock.runFor(70000)
  await P.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('focus')) }); await s.ctx.clock.runFor(5000); await sleep(800)
  const c = { now: await P.evaluate(() => new Date().toString().slice(0, 24)), lit: (await lit(s)).join('+'), jumps: jstr(await jumps(s)), map: compact(await map(s)), head: await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()) }
  await shot(s, 'J25-3-after-4jan')
  say('J25', J({ a, b, c }))
  const ok14 = /People · 60/.test(b.head || '') && !/incoming/.test(b.jumps) && !/incoming/.test(b.lit)
  const ok4 = !/outgoing/.test(c.jumps) && /people/.test(c.jumps) && /others/.test(c.jumps)
  row('J25 1-2 (the clock moved: a stand-in)', ok14 && ok4 ? 'PASS' : 'FAIL', { before: a, dec14: b, jan4: c }, ['J25-1-before-14dec.png', 'J25-2-after-14dec.png', 'J25-3-after-4jan.png'])
  row('J25 3-4 (cards, 149/150 on the new day)', 'NOT WALKED', 'time (90-minute cap)')
  await done(s)
}

if (ONLY.includes('J24')) {
  // world 142, Saber: archive Ace (no sign-in) and restore him with a Post in ahead -> "Incoming" appears; then the top
  // bar's Undo: is it offered, and what does it say? (D350: Undo does not take back an archive, restore or a posting)
  const s = await open('world'); const P = s.page
  await signIn(s, 'ad'); await users(s)
  const undoState = () => P.evaluate(() => { const b = document.getElementById('undoBtn'); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', title: b.title || b.getAttribute('aria-label') || '', cls: b.className } : null })
  const u0 = await undoState()
  await bringAndPress(s, await rowSel(s, 'Ace'), 700)
  const arch = await P.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => b.getBoundingClientRect().width > 1 && /^Archive$/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-ewa', '1'); return true })
  let r = { u0, arch }
  if (arch) {
    await bringAndPress(s, '[data-ewa="1"]', 900); r.note1 = await noteNow(s); r.afterArchive = { undo: await undoState(), jumps: jstr(await jumps(s)) }
    await shot(s, 'J24-1-after-archive')
    await pressAt(s, '#topnav a[data-page="admin"]', 300)
    r.undoTitleHover = await P.evaluate(() => document.getElementById('undoBtn')?.title || '')
  }
  say('J24', J(r))
  row('J24 an Undo that removes a group', 'RECORD', { ...r, reading: 'D350: Undo does not take back an archive, a restore or a posting - so no Undo can remove a group made by one; the scenario\'s set-up (a post-out the latest Undo step) cannot be made. The rest NOT WALKED.' }, ['J24-1-after-archive.png'])
  await done(s)
}
dump('s7.json'); await closeAll()
