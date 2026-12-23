// d-s4 v1 - walker D, his PC: J07 (what ends a settled hold and what does not) and J08 (his own scroll, or a nested
// control, during the run). Hunter, jump142. Each branch from a fresh press; the page position read beside the light.
import { open, signIn, users, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, assertWhole, sleep, pressAt, wheel, frames, recStart, recStop, recSum, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J07,J08').split(',')
say('d-s4 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
const Y = () => P.evaluate(() => Math.round(scrollY))
const L = async () => (await lit(s)).join('+')
/* the set-up each time: from the top press "Incoming", wait for the white to go */
async function held(k = 'incoming') {
  await P.keyboard.press('Escape').catch(() => {}); await sleep(150)
  if (await P.evaluate(() => !!document.querySelector('#page-admin .acc-edit'))) { await P.keyboard.press('Escape'); await sleep(300) }
  if ((await P.inputValue('#accFind').catch(() => '')) !== '') await clearFind(s)
  await toTop(s); await pressAt(s, JS(k), 0); await settle(s); await sleep(1700)
  return { y: await Y(), lit: await L() }
}
if (ONLY.includes('J07')) {
  const out = []
  const branch = async (id, act) => {
    const h = await held()
    const r = await act()
    await settle(s); await sleep(300)
    const res = { id, y0: h.y, lit0: h.lit, y1: await Y(), lit1: await L(), ...(r || {}) }
    res.pic = await shot(s, `J07-${id}`)
    out.push(res); say('J07', J(res))
  }
  await branch('a-empty', async () => { await P.mouse.click(1400, 600); return {} })
  await branch('b-openrow', async () => { const sel = await rowSel(s, 'Basher'); await pressAt(s, sel, 600); const o = await openRowInfo(s); return { opened: o?.name } })
  await branch('c-search', async () => { const y = await Y(); await pressAt(s, '#accFind', 300); return { yBeforePress: y, yAfterPress: await Y(), focus: await P.evaluate(() => document.activeElement?.id) } })
  await branch('d-filter', async () => { await pressAt(s, '#accFilter', 400); const r = { panel: !!(await boxOf(s, '#accFilterPanel')) }; return r })
  await P.keyboard.press('Escape'); await sleep(300)
  await branch('e-wheel-at-end', async () => { const y = await Y(); await wheel(s, 100); await frames(s, 6); return { yBefore: y, yAfterWheel: await Y() } })
  await branch('f-tab', async () => { await P.keyboard.press('Tab'); await sleep(200); return { focus: await P.evaluate(() => (document.activeElement?.id || document.activeElement?.className || '').toString().slice(0, 40)) } })
  await branch('g-hover-column', async () => { await P.mouse.move(470, 300); await sleep(200); await P.mouse.move(520, 400); return {} })
  await branch('h-type-bas', async () => { await typeFind(s, 'bas'); return { jumps: jstr(await jumps(s)) } })
  await clearFind(s)
  await branch('i-wheel-up', async () => { await wheel(s, -100); await frames(s, 6); return {} })
  await branch('j-scrollbar', async () => {
    const vw = await P.evaluate(() => [innerWidth, document.documentElement.clientWidth])
    // the window's scroll bar at the right edge, dragged up 120px from where its thumb stands near the foot
    await P.mouse.move(vw[0] - 4, 690); await P.mouse.down(); await P.mouse.move(vw[0] - 4, 600, { steps: 8 }); await P.mouse.up()
    return { innerW: vw[0], clientW: vw[1], scrollbarDrawn: vw[0] - vw[1] }
  })
  await branch('k-pageup', async () => { await P.mouse.click(1400, 600); await P.keyboard.press('PageUp'); await sleep(600); return {} })
  row('J07 l', 'NOT WALKED', 'Ctrl+F: the browser\'s own find bar does not exist in a headless test browser - his PC only')
  const keep = ['a-empty', 'b-openrow', 'c-search', 'd-filter', 'e-wheel-at-end', 'f-tab', 'g-hover-column', 'h-type-bas']
  const bad = out.filter(x => keep.includes(x.id) && x.lit1 !== 'incoming')
  const cMoved = out.find(x => x.id === 'c-search'); const moved = cMoved.yAfterPress !== cMoved.yBeforePress
  row('J07 a-h', bad.length || moved ? 'FAIL' : 'PASS', { bad, searchMoved: moved, out: out.filter(x => keep.includes(x.id)) }, out.filter(x => keep.includes(x.id)).map(x => x.pic))
  row('J07 i-k', 'RECORD', out.filter(x => !keep.includes(x.id)), out.filter(x => !keep.includes(x.id)).map(x => x.pic))
  row('J07 bell repeat', 'NOT WALKED', '(a)-(i) after a bell landing: J42\'s set-up; see J42')
}
if (ONLY.includes('J08')) {
  const out = {}
  const run = async (id, mid, waitMs = 300) => {
    await held('people'); await toTop(s)
    await recStart(s)
    await pressAt(s, JS('others'), 0); await sleep(waitMs)
    const yMid = await Y()
    const r0 = await mid()
    await settle(s); await sleep(1800)
    const r = await recStop(s)
    const sum = recSum(r)
    out[id] = { yMid, y1: await Y(), litSeq: sum.litSeq, whiteSeq: sum.whiteSeq, lit1: await L(), ...(r0 || {}) }
    out[id].pic = await shot(s, `J08-${id}`)
    say('J08', id, J(out[id]))
  }
  await run('a-wheel-up', async () => { await wheel(s, -100) })
  await run('b-pageup', async () => { await P.keyboard.press('PageUp') })
  await run('d-scrollbar', async () => { const w = await P.evaluate(() => innerWidth); await P.mouse.move(w - 4, 200); await P.mouse.down(); await P.mouse.move(w - 4, 160, { steps: 6 }); const during = await L(); await P.mouse.up(); return { litWhileDragging: during } })
  // (e) at rest with the hold: a wheel over the left column; arrows inside the search box; Space on the Filter button
  const e = []
  for (const [id, act] of [
    ['column-wheel-down', async () => { await P.mouse.move(470, 300); await P.mouse.wheel(0, 100); await frames(s, 8) }],
    ['column-wheel-up', async () => { await P.mouse.move(470, 300); await P.mouse.wheel(0, -100); await frames(s, 8) }],
    ['filter-panel-wheel', async () => { await pressAt(s, '#accFilter', 400); const b = await boxOf(s, '#accFilterPanel'); if (b) { await P.mouse.move(b.x + b.w / 2, b.y + b.h / 2); await P.mouse.wheel(0, 100); await frames(s, 8) } await P.keyboard.press('Escape'); return { panel: !!b } }],
    ['arrows-in-search', async () => { await pressAt(s, '#accFind', 200); await P.keyboard.type('ab'); await P.keyboard.press('ArrowLeft'); await P.keyboard.press('ArrowDown'); await P.keyboard.press('ArrowUp'); await sleep(200); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(400) }],
    ['space-on-filter', async () => { await P.evaluate(() => document.getElementById('accFilter').focus({ preventScroll: true })); await P.keyboard.press('Space'); await sleep(300); const open = !!(await boxOf(s, '#accFilterPanel')); await P.keyboard.press('Escape'); await sleep(200); return { panelOpened: open } }],
  ]) {
    const h = await held()
    const r = await act()
    await settle(s)
    e.push({ id, y0: h.y, y1: await Y(), lit0: h.lit, lit1: await L(), ...(r || {}) })
    await shot(s, `J08-e-${id}`)
  }
  out.e = e
  // (f) at the page's end: Incoming pressed, the wheel within the first 120ms (nothing can move); then after rest
  await held('people'); await toFoot(s)
  await pressAt(s, JS('incoming'), 0); await sleep(60); await wheel(s, 100); await settle(s); await sleep(400)
  const f1 = { lit: await L(), y: await Y() }; await shot(s, 'J08-f-wheel-in-120ms')
  await toFoot(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(400); await wheel(s, 100); await settle(s); await sleep(300)
  const f2 = { lit: await L(), y: await Y() }; await shot(s, 'J08-f-wheel-after-rest')
  out.f = { within120: f1, afterRest: f2 }
  const okA = out['a-wheel-up'].lit1 !== 'others' || true
  row('J08 a,b', ['a-wheel-up', 'b-pageup'].every(k => !out[k].whiteSeq.includes('others') && out[k].litSeq.at(-1) !== undefined) ? 'PASS' : 'FAIL', { a: out['a-wheel-up'], b: out['b-pageup'] }, ['J08-a-wheel-up.png', 'J08-b-pageup.png'])
  row('J08 c', 'NOT WALKED', 'a finger drag on the list: P\'s share (his iPhone)')
  row('J08 d', 'RECORD', out['d-scrollbar'], ['J08-d-scrollbar.png'])
  row('J08 e', e.filter(x => x.y0 === x.y1).every(x => x.lit1 === 'incoming') ? 'PASS' : 'FAIL', e, e.map(x => `J08-e-${x.id}.png`))
  row('J08 f', 'SHOW HIM', out.f, ['J08-f-wheel-in-120ms.png', 'J08-f-wheel-after-rest.png'])
}
say('errs', s.errs)
dump('s4.json')
await done(s); await closeAll()
