// e-rw1 v1 - walker E: the re-walk of what fix round 1 touched (walker D's F1-F6), on the FIXED frozen build
// (index-T2fanHcW.js). Hunter, jump142. Size from E_DZ (1 = his PC: started at 1.25, 1536x730; 1.5 = PC150; 2 = PC200).
// Steps from ONLY (F1,F2,F3,F4,F5,F6,STOP,J54,LAND). Every press at the part's own measured middle (page.mouse.click);
// the search emptied by the keys; no script scroll of a pinned part. Each step reads the page's place before and after.
import { open, signIn, signOut, users, lit, line, shot, say, J, closeAll, done, toTop, toY, toFoot, settle, assertWhole, sleep, pressAt, boxOf, bringAndPress, recStart, recStop, recSum, openRowInfo, row, results, dump, wheel, frames } from './e-lib.mjs'
const DZ = +(process.env.E_DZ || 1)
const TAG = DZ === 1 ? 'pc' : 'pc' + Math.round(DZ * 100)
const ONLY = (process.env.ONLY || 'F1,F2,F3,F4,F5,F6,STOP,J54,LAND').split(',')
say('e-rw1 v1', TAG, ONLY)
const s = await open('jump142', { dz: DZ }); const P = s.page
await signIn(s, 'ad2'); await users(s)
const desk = await P.evaluate(() => [...document.querySelectorAll('#page-admin .adm-jumps button.adm-jump[data-jump]')].some(b => b.getBoundingClientRect().width > 1))
const JS = k => desk ? `#page-admin .adm-jumps [data-jump="${k}"]` : `.od-jumps > button.od-jump[data-jump="${k}"]`
const litNow = () => P.evaluate(d => [...document.querySelectorAll(d ? '#page-admin .adm-jumps [data-jump].on' : '.od-jumps > button.od-jump.on')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump).join('+'), desk)
const Y = () => P.evaluate(() => Math.round(scrollY))
const MID = DZ >= 2 ? 1200 : 1500
const keysAt = () => P.evaluate(() => { const a = document.activeElement; return a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a?.id || (a?.closest('[id$="Head"]')?.id) || (a?.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim()) || (a?.tagName + ':' + (a?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24))) })
const L0 = await line(s)
say('layout', desk ? 'desktop list' : 'phone row', 'line', L0.line, 'pad', L0.pad, 'vh', L0.vh, 'max', L0.max)
if (desk) await assertWhole(s)
else { const js = await P.evaluate(() => [...document.querySelectorAll('.od-jumps > button.od-jump[data-jump]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.dataset.jump + ':' + b.textContent.replace(/\s+/g, ' ').trim())); const h = await P.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()); say('  WHOLE? (phone row)', h, J(js)); if (!/59/.test(h || '') || js.length !== 4) throw new Error('world not whole') }
const out = {}

if (ONLY.includes('F1')) {
  out.F1 = []
  for (const [id, setup] of [
    ['mid-nohold', async () => { await toTop(s); await toY(s, MID) }],
    ['mid-people-held', async () => { await toTop(s); await toY(s, MID); await pressAt(s, JS('people'), 0); await settle(s); await sleep(1700) }],
    ['end-incoming-held', async () => { await toTop(s); await pressAt(s, JS('incoming'), 0); await settle(s); await sleep(1700) }],
  ]) {
    await setup()
    const lit0 = await litNow(); const y0 = await Y()
    await pressAt(s, '#accFind', 250); const y1 = await Y()
    const ys = [y1]
    for (let i = 0; i < 3; i++) { await P.keyboard.type(' '); await sleep(450); await settle(s); ys.push(await Y()) }
    const lit1 = await litNow()
    await shot(s, `RW-F1-${TAG}-${id}`)
    const r = { id, y0, afterPress: y1, afterSpaces: ys, lit0, lit1, find: JSON.stringify(await P.inputValue('#accFind')) }
    out.F1.push(r); say('F1', J(r))
    await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(500); await settle(s)
  }
  const moved = out.F1.filter(r => r.afterSpaces.some(y => y !== r.y0))
  row(`RW F1 ${TAG}`, moved.length ? 'FAIL' : 'PASS', out.F1, out.F1.map(r => `RW-F1-${TAG}-${r.id}.png`))
}

if (ONLY.includes('F2')) {
  out.F2 = {}
  // (a) mid-list: press the stuck search at its middle, Tab onto Filter and + Add; then Shift+Tab back up to the column's
  // last entry ("Data" on a desktop), and Tab down again onto the stuck search - the page's place read at every stop
  {
    await toTop(s); await toY(s, MID); await settle(s)
    const y0 = await Y(); await pressAt(s, '#accFind', 250)
    const a = [{ k: 'press search', keys: await keysAt(), y: await Y() }]
    for (const k of ['Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) { await P.keyboard.press(k); await sleep(300); await settle(s); a.push({ k, keys: await keysAt(), y: await Y() }) }
    for (let i = 0; i < 8 && !/Data/.test(a.at(-1).keys); i++) { await P.keyboard.press('Shift+Tab'); await sleep(300); await settle(s); a.push({ k: 'Shift+Tab', keys: await keysAt(), y: await Y() }) }
    for (let i = 0; i < 8 && !/^accFind$/.test(a.at(-1).keys); i++) { await P.keyboard.press('Tab'); await sleep(300); await settle(s); a.push({ k: 'Tab', keys: await keysAt(), y: await Y() }) }
    for (const k of ['Tab', 'Tab']) { await P.keyboard.press(k); await sleep(300); await settle(s); a.push({ k, keys: await keysAt(), y: await Y() }) }
    await shot(s, `RW-F2-${TAG}-a-tab-down`)
    out.F2.tabDown = { y0, steps: a }
  }
  // (b) a press on the band's blank strip (desktop: between Filter and + Add; phone layout: between the two pinned rows), then Tab and Shift+Tab
  await toTop(s); await toY(s, MID); await settle(s)
  const pb = await P.evaluate(d => {
    const f = document.getElementById('accFilter').getBoundingClientRect()
    if (d) { const ad = document.getElementById('accAddOpen').getBoundingClientRect(); return { x: (f.right + ad.left) / 2, y: f.top + f.height / 2, gap: Math.round(ad.left - f.right) } }
    const j = document.querySelector('.od-jumps').getBoundingClientRect(); return { x: (f.left + f.right) / 2, y: (f.bottom + j.top) / 2, gap: Math.round(j.top - f.bottom) }
  }, desk)
  pb.under = await P.evaluate(({ x, y }) => { const e = document.elementFromPoint(x, y); return e?.id || String(e?.className).slice(0, 30) || e?.tagName }, pb)
  const yb0 = await Y(); await P.mouse.click(pb.x, pb.y); await sleep(250)
  const b = [{ k: 'press', keys: await keysAt(), y: await Y(), lit: await litNow() }]
  for (const k of ['Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Tab', 'Tab', 'Tab']) { await P.keyboard.press(k); await sleep(300); await settle(s); b.push({ k, keys: await keysAt(), y: await Y() }) }
  await shot(s, `RW-F2-${TAG}-b-band-tab`)
  out.F2.band = { at: pb, y0: yb0, steps: b }
  say('F2', J(out.F2))
  const all = [...(out.F2.tabDown ? out.F2.tabDown.steps : []), ...b]
  const onStuck = all.filter(x => /^(accFind|accFilter|accAddOpen)$/.test(x.keys) || /^jump:/.test(x.keys))
  const y0s = [out.F2.tabDown?.y0, yb0].filter(x => x != null)
  const moved = onStuck.filter(x => !y0s.includes(x.y))
  row(`RW F2 ${TAG}`, onStuck.length && !moved.length ? 'PASS' : (onStuck.length ? 'FAIL' : 'NOT WALKED'), out.F2, [`RW-F2-${TAG}-a-tab-down.png`, `RW-F2-${TAG}-b-band-tab.png`])
}

if (ONLY.includes('F3') && desk) {
  out.F3 = []
  for (const wait of [300, 600]) {
    await toTop(s); await recStart(s)
    await pressAt(s, JS('others'), 0); await sleep(wait)
    const yk = await Y(); const k0 = await keysAt()
    await P.keyboard.press('PageUp'); await settle(s); await sleep(1900)
    const r = recSum(await recStop(s)); const L = await line(s)
    const o = { wait, keysAtKey: k0, yAtKey: yk, y: L.y, max: L.max, litSeq: r.litSeq, whiteSeq: r.whiteSeq, litNow: await litNow(), keysAfter: await keysAt() }
    out.F3.push(o); say('F3', J(o)); await shot(s, `RW-F3-${TAG}-pageup-${wait}ms`)
  }
  const bad = out.F3.filter(o => o.litNow === 'others' && o.y < o.max - 2 || o.whiteSeq.some(w => /others/.test(w)))
  row(`RW F3 ${TAG}`, bad.length ? 'FAIL' : 'PASS', out.F3, out.F3.map(o => `RW-F3-${TAG}-pageup-${o.wait}ms.png`))
}

if (ONLY.includes('F4') && desk) {
  out.F4 = []
  const st = () => P.evaluate(() => { const a = document.activeElement; return { keys: a?.dataset?.jump ? 'jump:' + a.dataset.jump : (a?.closest('[id$="Head"]')?.id || a?.id || a?.tagName), ring: getComputedStyle(a).outlineStyle, y: Math.round(scrollY), folds: ['accOutHead', 'accInHead', 'accOtherHead'].map(id => document.querySelector(`#${id} [aria-expanded]`)?.getAttribute('aria-expanded')).join(','), lit: [...document.querySelectorAll('#page-admin .adm-jumps [data-jump].on')].map(b => b.dataset.jump).join('+') } })
  for (const [k, from] of [['people', 'foot'], ['incoming', 'top'], ['outgoing', 'mid']]) {
    await toTop(s); if (from === 'mid') await toY(s, MID); if (from === 'foot') await toFoot(s)
    await pressAt(s, JS(k), 0); await settle(s); await sleep(1700)
    const a = await st(); await shot(s, `RW-F4-${TAG}-${k}-${from}-0-mouse`)
    await P.keyboard.press('Space'); await settle(s); await sleep(300); const b = await st()
    await shot(s, `RW-F4-${TAG}-${k}-${from}-1-space`)
    await P.keyboard.press('Space'); await settle(s); await sleep(300); const c = await st()
    await shot(s, `RW-F4-${TAG}-${k}-${from}-2-space`)
    const o = { k, from, afterMouse: a, space1: b, space2: c, max: (await line(s)).max }
    out.F4.push(o); say('F4', J(o))
  }
  const folded = out.F4.filter(o => [o.space1, o.space2].some(x => /false/.test(x.folds)))
  const peopleMoved = out.F4.find(o => o.k === 'people')
  const pages = peopleMoved && peopleMoved.space1.y > peopleMoved.afterMouse.y && peopleMoved.space2.y > peopleMoved.space1.y
  row(`RW F4 ${TAG}`, !folded.length && pages ? 'PASS' : 'FAIL', out.F4, out.F4.flatMap(o => [0, 1, 2].map(i => `RW-F4-${TAG}-${o.k}-${o.from}-${i}-${['mouse', 'space', 'space'][i]}.png`)))
}

if (ONLY.includes('F5')) {
  out.F5 = []
  const targets = DZ >= 2 ? [[1, 900, 20], [2, 1300, 35], [3, 1700, 10]] : [[1, 1500, 20], [2, 1800, 35], [3, 2100, 10]]
  for (const [i, target] of targets) {
    await P.keyboard.press('Escape'); await sleep(300); if (await openRowInfo(s)) { await P.keyboard.press('Escape'); await sleep(300) }
    await toTop(s); await toY(s, target); await settle(s)
    const find = () => P.evaluate(() => {
      const L = (() => { const cs = getComputedStyle(document.documentElement); return (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0) })()
      const rows = [...document.querySelectorAll('#page-admin [data-testid="acc-groups"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1)
      const row = rows.find(r => { const q = r.getBoundingClientRect(); return q.top < L && q.bottom > L + 14 })
      if (!row) return null; const q = row.getBoundingClientRect(), tap = row.querySelector('.acc-tap').getBoundingClientRect()
      const y = Math.round(Math.min(tap.bottom - 4, L + Math.max(5, (Math.min(q.bottom, tap.bottom) - L) / 2)))
      const x = Math.round(tap.left + Math.min(200, tap.width / 2))
      const e = document.elementFromPoint(x, y)
      return { name: row.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(q.top), bottom: Math.round(q.bottom), tapBottom: Math.round(tap.bottom), bandFoot: Math.round(L), x, y, under: e?.closest('.acc-row') === row ? 'the row' : (e?.id || String(e?.className).slice(0, 30)) }
    })
    let r = await find()
    for (let k = 0; k < 8 && !r; k++) { await wheel(s, 17, 600, 300); await settle(s); r = await find() }
    if (!r) { out.F5.push({ i, none: true }); say('F5 none at', await Y()); continue }
    const y0 = await Y()
    await P.mouse.click(r.x, r.y); await sleep(700); await settle(s)
    const o = await openRowInfo(s)
    const res = { i, pressed: r, y0, y1: await Y(), opened: o?.name, rowTop: o?.top, editorBottom: o?.bottom, vh: (await line(s)).vh }
    out.F5.push(res); say('F5', J(res))
    await shot(s, `RW-F5-${TAG}-${i}`)
  }
  const bad = out.F5.filter(x => !x.none && (x.opened !== x.pressed.name || Math.abs(x.y1 - x.y0) > 60 || x.editorBottom < x.pressed.bandFoot || x.rowTop > x.vh))
  row(`RW F5 ${TAG}`, out.F5.some(x => !x.none) && !bad.length ? 'PASS' : 'FAIL', out.F5, out.F5.map(x => `RW-F5-${TAG}-${x.i}.png`))
  await P.keyboard.press('Escape'); await sleep(300)
}

if (ONLY.includes('F6')) {
  out.F6 = []
  for (let i = 1; i <= 2; i++) {
    await toTop(s); await toY(s, MID); const y0 = await Y(); const lit0 = await litNow()
    await pressAt(s, '#accAddOpen', 0); await P.waitForSelector('#accAddBlock'); await settle(s)
    const r = await P.evaluate(() => ({ y: Math.round(scrollY), row: Math.round(document.getElementById('accTop').getBoundingClientRect().bottom * 10) / 10, form: Math.round(document.getElementById('accAddBlock').getBoundingClientRect().top * 10) / 10, keys: document.activeElement?.id || document.activeElement?.tagName, keysLabel: document.activeElement?.getAttribute('placeholder') || document.activeElement?.closest('label')?.textContent.trim().slice(0, 30) || '' }))
    const o = { i, y0, lit0, ...r, lit1: await litNow() }; out.F6.push(o); say('F6', J(o))
    await shot(s, `RW-F6-${TAG}-${i}`)
    await pressAt(s, '#accAddCancel', 0); await settle(s)
  }
  const ok = out.F6.every(o => o.y === 0 && Math.abs(o.form - o.row - 10) <= 1 && /^accAddCs$/.test(o.keys))
  row(`RW F6 ${TAG}`, ok ? 'PASS' : 'FAIL', out.F6, out.F6.map(o => `RW-F6-${TAG}-${o.i}.png`))
}

if (ONLY.includes('STOP')) {
  await toTop(s); await toFoot(s); await recStart(s)
  await pressAt(s, JS('people'), 0); await settle(s); await sleep(200)
  const L = await line(s); const r = recSum(await recStop(s)); await shot(s, `RW-STOP-${TAG}-people-from-foot`)
  await sleep(1700); await shot(s, `RW-STOP-${TAG}-people-after-white`)
  const o = { line: L.line, peopleTop: L.heads.people?.top, white: L.heads.people?.white, color: L.heads.people?.color, litSeq: r.litSeq, whiteSeq: r.whiteSeq, y: L.y }
  say('STOP', J(o))
  row(`RW STOP ${TAG}`, Math.abs(o.peopleTop - o.line) <= 1.5 ? 'PASS' : 'FAIL', o, [`RW-STOP-${TAG}-people-from-foot.png`])
}

if (ONLY.includes('J54') && desk) {
  const foldBtn = n => P.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-ewf', n); return b.getAttribute('aria-expanded') }, String(n))
  const inSight = () => P.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const row = ed.closest('.acc-row'); const r = row.getBoundingClientRect(); const cs = getComputedStyle(document.documentElement); const L = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0); return { name: row.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), bandFoot: Math.round(L), vh: innerHeight, whole: r.top >= L - 1 && r.bottom <= innerHeight + 1, where: row.closest('#accViewList') ? 'View only' : row.closest('#accOtherList') ? 'block' : row.closest('[data-testid="acc-folds"]') ? 'fold' : 'People', pressed: [...ed.querySelectorAll('button[aria-pressed="true"]')].map(b => (b.closest('[aria-label]')?.getAttribute('aria-label') || '').replace('Access to ', '') + ':' + b.dataset.line).join(',') } })
  await toTop(s)
  if (await foldBtn(149) === 'false') await bringAndPress(s, '[data-ewf="149"]', 500)
  const sel = await P.evaluate(() => { const u = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim()))?.dataset.fold; const r = [...document.querySelectorAll(`#page-admin [data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row[data-person]`)].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Kestrel'); if (!r) return null; r.setAttribute('data-ewr', '1'); return '.acc-row[data-ewr="1"] .acc-tap' })
  if (!sel) row(`RW J54 ${TAG}`, 'NOT WALKED', 'no Kestrel row under 149')
  else {
    await bringAndPress(s, sel, 600)
    await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="none"]', 300)
    const before = await inSight()
    await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('kes', { delay: 40 }); await sleep(500); await settle(s)
    const during = await inSight(); await shot(s, `RW-J54-${TAG}-typed`)
    const y0 = await Y()
    for (let i = 0; i < 3; i++) { await P.keyboard.press('Backspace'); await sleep(60) }
    await sleep(700); await settle(s)
    const after = await inSight(); await shot(s, `RW-J54-${TAG}-cleared`)
    const o = { before: before?.pressed, during, y0, y1: await Y(), after }
    say('J54', J(o))
    row(`RW J54 ${TAG}`, after?.whole && after?.name === 'Kestrel' && /142:none/.test(after?.pressed || '') ? 'PASS' : 'FAIL', o, [`RW-J54-${TAG}-typed.png`, `RW-J54-${TAG}-cleared.png`])
    await P.keyboard.press('Escape'); await sleep(300)
  }
}

if (ONLY.includes('LAND')) {
  const bellLines = () => P.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] button.bl-line')].filter(e => e.getBoundingClientRect().height > 1).map((e, i) => { e.setAttribute('data-ewbell', String(i)); return i + ': ' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 100) }))
  const WHO = process.env.LAND_WHO || 'ad2'
  if (WHO !== 'ad2') { await signOut(s); await signIn(s, WHO); await users(s) }
  await toTop(s); await toFoot(s)
  await pressAt(s, '#notifyBell', 600)
  const lines = await bellLines(); say(WHO, 'bell', J(lines)); await shot(s, `RW-LAND-${TAG}-0-bell`)
  const land = []
  for (let i = 0; i < Math.min(lines.length, 4); i++) {
    if (i > 0) { await toFoot(s); await pressAt(s, '#notifyBell', 600); await bellLines() }
    const y0 = await Y()
    await pressAt(s, `[data-ewbell="${i}"]`, 0)
    await sleep(300); await settle(s); await sleep(400)
    const r = await P.evaluate(() => { const ring = document.querySelector('#page-admin .acc-row.acc-ring'); const rr = ring?.getBoundingClientRect(); const cs = getComputedStyle(document.documentElement); const L = (parseFloat(cs.scrollPaddingTop) || 0) + (parseFloat(cs.getPropertyValue('--pin-band')) || 0); return { page: window.CURPAGE, ring: ring?.querySelector('.acc-name')?.childNodes[0]?.textContent.trim() || null, ringTop: rr ? Math.round(rr.top) : null, ringBottom: rr ? Math.round(rr.bottom) : null, bandFoot: Math.round(L), vh: innerHeight } })
    const o = { line: lines[i], y0, y: await Y(), lit: await litNow(), ...r }
    land.push(o); say('LAND', J(o)); await shot(s, `RW-LAND-${TAG}-${i + 1}-landed`)
    if (r.page !== 'admin') { await users(s) }
    await P.keyboard.press('Escape'); await sleep(200)
  }
  const rung = land.filter(o => o.ring)
  row(`RW LAND ${TAG}`, !lines.length ? 'NOT WALKED' : rung.length && rung.every(o => o.ringTop >= o.bandFoot - 1 && o.ringBottom <= o.vh + 1) ? 'PASS' : (rung.length ? 'FAIL' : 'RECORD'), { lines, land }, land.map((o, i) => `RW-LAND-${TAG}-${i + 1}-landed.png`))
}

say('errs', s.errs)
dump(`rw1-${TAG}.json`)
await done(s); await closeAll()
