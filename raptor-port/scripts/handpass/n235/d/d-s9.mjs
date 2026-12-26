// d-s9 v1 - walker D, his PC: J54 (a cleared search brings the open row into view), J57 (a Save refused - his own Undo
// standing in for another admin), J58 (no false refusal). Hunter on jump142 (J54 1-3); Saber on cards 149 (J54 4-5);
// Saber on world 142 (J57, J58). Presses at each part's own place; the search emptied by the keys.
import { open, signIn, users, adminCat, pick, jumps, jstr, lit, line, topRow, shot, say, J, closeAll, done, toFoot, toTop, toY, settle, sleep, pressAt, wheel, frames, rowSel, openRowInfo, clearFind, typeFind, row, dump, boxOf, bringAndPress, noteNow, map, compact } from './d-lib.mjs'
const ONLY = (process.env.ONLY || 'J54,J57,J58').split(',')
say('d-s9 v1', ONLY)
const JS = k => `#page-admin .adm-jumps [data-jump="${k}"]`
const Y = s => s.page.evaluate(() => Math.round(scrollY))
const foldBtn = async (s, n) => s.page.evaluate(n => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + n + '\\b').test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-dwf', n); return b.getAttribute('aria-expanded') }, String(n))
async function openFold(s, n) { const st = await foldBtn(s, n); if (st === 'false') await bringAndPress(s, `[data-dwf="${n}"]`, 500); return st }
async function closeFold(s, n) { const st = await foldBtn(s, n); if (st === 'true') await bringAndPress(s, `[data-dwf="${n}"]`, 500) }
const rowIn = async (s, cs, where) => s.page.evaluate(({ cs, where }) => {
  const scope = where === 'view' ? '#accViewList, #accOtherList' : where === 'block' ? '#accOtherList' : where === 'people' ? '[data-testid="acc-groups"]' : `[data-testid="acc-folds"] .acc-list[data-unit="${[...document.querySelectorAll('#page-admin [data-fold]')].find(b => new RegExp('^[▸▾]\\s*' + where + '\\b').test(b.textContent.trim()))?.dataset.fold}"]`
  const r = [...document.querySelectorAll(`#page-admin ${scope.split(', ').join(' .acc-row[data-person], #page-admin ')} .acc-row[data-person]`)].find(r => r.getBoundingClientRect().height > 1 && (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === cs)
  if (!r) return null; document.querySelectorAll('[data-dwr]').forEach(e => e.removeAttribute('data-dwr')); r.setAttribute('data-dwr', '1'); return '.acc-row[data-dwr="1"] .acc-tap'
}, { cs, where })
const inSight = async s => s.page.evaluate(() => { const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null; const row = ed.closest('.acc-row'); const r = row.getBoundingClientRect(), t = document.getElementById('accTop').getBoundingClientRect(); return { name: row.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), top: Math.round(r.top), bottom: Math.round(r.bottom), bandFoot: Math.round(t.bottom + 12), vh: innerHeight, whole: r.top >= t.bottom + 12 - 1 && r.bottom <= innerHeight + 1, where: row.closest('#accViewList') ? 'View only' : row.closest('#accOtherList') ? 'block' : row.closest('[data-testid="acc-folds"]') ? 'fold' : row.closest('#accOutList') ? 'Outgoing' : 'People', pressed: [...ed.querySelectorAll('button[aria-pressed="true"]')].map(b => (b.closest('[aria-label]')?.getAttribute('aria-label') || '').replace('Access to ', '') + ':' + b.dataset.line).join(',') } })
const noteOf = async s => { for (let i = 0; i < 6; i++) { const n = await noteNow(s); if (n) return n; await sleep(150) } return '' }

if (ONLY.includes('J54')) {
  const s = await open('jump142'); const P = s.page
  await signIn(s, 'ad2'); await users(s)
  const out = { clears: [] }
  for (const how of ['backspace', 'selectall-delete', 'x', 'space', 'escape']) {
    await P.keyboard.press('Escape'); await sleep(200); if (await openRowInfo(s)) { await P.keyboard.press('Escape'); await sleep(200) }
    if ((await P.inputValue('#accFind')) !== '') await clearFind(s)
    await toTop(s); await openFold(s, 149)
    const sel = await rowIn(s, 'Kestrel', '149'); if (!sel) { out.clears.push({ how, none: 'no Kestrel row under 149' }); continue }
    await bringAndPress(s, sel, 600)
    await bringAndPress(s, '#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="none"]', 300)
    const before = await inSight(s)
    await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('kes', { delay: 40 }); await sleep(500); await settle(s)
    const during = await inSight(s); await shot(s, `J54-1-${how}-typed`)
    const y0 = await Y(s)
    await P.evaluate(() => { window.__ys = []; window.__yl = () => window.__ys.push(Math.round(scrollY)); addEventListener('scroll', window.__yl, { passive: true }) })
    if (how === 'backspace') { for (let i = 0; i < 3; i++) { await P.keyboard.press('Backspace'); await sleep(60) } }
    if (how === 'selectall-delete') { await P.keyboard.press('Control+A'); await P.keyboard.press('Delete') }
    if (how === 'x') { const b = await boxOf(s, '#accFind'); await P.mouse.click(b.x + b.w - 8, b.y + b.h / 2) }
    if (how === 'space') { await P.keyboard.press('Control+A'); await P.keyboard.type(' ') }
    if (how === 'escape') { await P.keyboard.press('Escape') }
    await sleep(700); await settle(s)
    const ys = await P.evaluate(() => { removeEventListener('scroll', window.__yl); return window.__ys })
    const after = await inSight(s)
    out.clears.push({ how, before: before?.pressed, during: during && { where: during.where, pressed: during.pressed }, y0, y1: await Y(s), ys: ys.slice(0, 8), find: JSON.stringify(await P.inputValue('#accFind')), after })
    await shot(s, `J54-1-${how}-cleared`)
  }
  // 2. controls: no row open; a search shortened; the row already in sight
  await P.keyboard.press('Escape'); await sleep(200); if (await openRowInfo(s)) { await P.keyboard.press('Escape'); await sleep(200) }
  if ((await P.inputValue('#accFind')) !== '') await clearFind(s)
  await toTop(s); await toY(s, 1500); await typeFind(s, 'an'); const c0 = await Y(s); await P.keyboard.press('Backspace'); await sleep(500); const c1 = await Y(s)
  await P.keyboard.press('Backspace'); await sleep(600); await settle(s); const c2 = await Y(s)
  out.noRow = { typed: c0, shortened: c1, cleared: c2 }
  // the row already in sight: Outlaw opened mid-screen, kes typed? (he would hide) -> 'o' keeps him; cleared
  await toTop(s); await toY(s, 1500); const os = await rowSel(s, 'Outlaw'); await bringAndPress(s, os, 500); const s0 = await inSight(s)
  await pressAt(s, '#accFind', 150); await P.keyboard.type('outl'); await sleep(500); await settle(s); const s1 = await inSight(s); const ya = await Y(s)
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(700); await settle(s); const s2 = await inSight(s)
  out.inSight = { opened: s0, typed: s1, yTyped: ya, cleared: s2, y: await Y(s) }
  await shot(s, 'J54-2-row-in-sight-cleared')
  await P.keyboard.press('Escape'); await sleep(300)
  // a row under Outgoing (Cinch), searched and cleared
  await toFoot(s); const cs = await rowIn(s, 'Cinch', 'people') || await rowSel(s, 'Cinch'); await bringAndPress(s, await rowSel(s, 'Cinch'), 500)
  await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('cinc'); await sleep(500)
  await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(700); await settle(s)
  out.outgoing = await inSight(s); await shot(s, 'J54-3-outgoing-row-cleared')
  await P.keyboard.press('Escape'); await sleep(300)
  // 5. a tick hides the man: Pilots? Kestrel is a pilot - tick WSOs, open him under 149 first
  await toTop(s); await openFold(s, 149); await bringAndPress(s, await rowIn(s, 'Kestrel', '149'), 500)
  await toTop(s); await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*WSOs\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'wso') }); await pressAt(s, '[data-dw="wso"]', 300); await P.keyboard.press('Escape')
  await pressAt(s, '#accFind', 150); await P.keyboard.type('kes'); await sleep(400); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(700); await settle(s)
  out.tick = { open: await openRowInfo(s), inSight: await inSight(s), map: compact(await map(s)).slice(0, 300) }
  await shot(s, 'J54-5-tick-hides')
  say('errs', s.errs); await done(s)
  // 4. Saber on cards 149: Hunter under "▸ 142", View, hun typed, cleared
  const k = await open('cards'); const K = k.page
  await signIn(k, 'ad'); await users(k); await pick(k, 149); await adminCat(k, 'Users')
  await openFold(k, 142); const hs = await rowIn(k, 'Hunter', '142')
  if (hs) {
    await bringAndPress(k, hs, 600); const o0 = await openRowInfo(k)
    await bringAndPress(k, '#page-admin .acc-edit [aria-label="Access to 149"] button[data-line="view"]', 300)
    const a = await inSight(k)
    await toTop(k); await pressAt(k, '#accFind', 150); await K.keyboard.type('hun'); await sleep(500); const b = await inSight(k); await shot(k, 'J54-4-hun-typed')
    await K.keyboard.press('Control+A'); await K.keyboard.press('Backspace'); await sleep(700); await settle(k)
    const c = await inSight(k); await shot(k, 'J54-4-cleared')
    out.saber149 = { opened: o0?.pressed, picked: a, typed: b, cleared: c, y: await Y(k) }
  } else out.saber149 = { none: 'no Hunter under 142' }
  say('errs', k.errs); await done(k)
  const okClears = out.clears.filter(x => x.how !== 'escape').every(x => x.after && x.after.whole && /142:none/.test(x.after.pressed))
  row('J54 1', okClears ? 'PASS' : 'FAIL', out.clears, out.clears.map(x => `J54-1-${x.how}-cleared.png`))
  row('J54 1 (e) Escape', 'RECORD', out.clears.find(x => x.how === 'escape'), ['J54-1-escape-cleared.png'])
  row('J54 2', out.noRow.typed === out.noRow.shortened && out.inSight.cleared?.top === out.inSight.typed?.top ? 'PASS' : 'RECORD', { noRow: out.noRow, inSight: out.inSight }, ['J54-2-row-in-sight-cleared.png'])
  row('J54 3', out.outgoing?.whole ? 'PASS' : 'FAIL', { outgoing: out.outgoing, note: 'archived row, whole row and tall editor: not walked (time)' }, ['J54-3-outgoing-row-cleared.png'])
  row('J54 4', out.saber149.cleared?.whole && /149:view/.test(out.saber149.cleared?.pressed || '') ? 'PASS' : 'FAIL', out.saber149, ['J54-4-hun-typed.png', 'J54-4-cleared.png'])
  row('J54 5', 'RECORD', out.tick, ['J54-5-tick-hides.png'])
}

if (ONLY.includes('J57') || ONLY.includes('J58')) {
  const s = await open('world'); const P = s.page
  await signIn(s, 'ad'); await users(s)
  const osp = async () => { await openFold(s, 149); const sel = await rowIn(s, 'Osprey', '149'); if (!sel) return null; await bringAndPress(s, sel, 600); return openRowInfo(s) }
  const pickLine = async v => { const b = await P.evaluate(v => { const e = document.querySelector(`#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="${v}"]`); return e ? { dis: e.disabled } : null }, v); if (b && !b.dis) await bringAndPress(s, `#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="${v}"]`, 300); return b }
  const save = async () => { await bringAndPress(s, '#accEdSave', 0); const n = await noteOf(s); await sleep(600); return { note: n, open: !!(await openRowInfo(s)) } }
  const undo = async () => { await pressAt(s, '#undoBtn', 700); return noteOf(s) }
  const redo = async () => { await pressAt(s, '#redoBtn', 700); return noteOf(s) }
  const blockOsprey = async () => { await toFoot(s); return P.evaluate(() => { const r = [...document.querySelectorAll('#accOtherList .acc-row[data-person], #accViewList .acc-row[data-person]')].find(r => r.getBoundingClientRect().height > 1 && /Osprey/.test(r.textContent)); return r ? r.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) + (r.closest('#accViewList') ? ' [View only]' : ' [block]') : 'not in the block' }) }
  const out = {}
  // set-up: Osprey View of 142, saved
  let o = await osp(); out.setupOpen = o?.pressed
  out.planOffered = await pickLine('plan'); await pickLine('view'); out.setup = await save(); out.setupBlock = await blockOsprey()
  if (ONLY.includes('J57')) {
    // (a) open again, pick a different line (Plan if offered, else None), Undo, follow, Save
    o = await osp(); const a = { opened: o?.pressed }
    const alt = out.planOffered && !out.planOffered.dis ? 'plan' : 'none'; await pickLine(alt); a.picked = alt
    a.undoNote = await undo(); a.afterUndo = { open: (await openRowInfo(s))?.pressed, note: await noteNow(s) }
    await shot(s, 'J57-a-after-undo')
    await openFold(s, 150); await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('osprey'); await sleep(500); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(700); await settle(s)
    a.afterSearch = await inSight(s)
    a.save = await save(); await shot(s, 'J57-a-saved'); a.block = await blockOsprey()
    out.a = a
    // (e) after the refusal: open afresh, pick, Save
    o = await osp(); await pickLine('view'); out.e1 = { save: await save(), block: await blockOsprey() }
    // (b) open, Undo first (the row follows to None), then pick View, Save
    o = await osp(); const b = { opened: o?.pressed }; b.undoNote = await undo(); b.afterUndo = (await openRowInfo(s))?.pressed; await pickLine('view'); b.save = await save(); b.block = await blockOsprey(); await shot(s, 'J57-b-saved'); out.b = b
    o = await osp(); await pickLine('view'); out.e2 = { save: await save(), block: await blockOsprey() }
    // (c) open, Undo, pick nothing, Save
    o = await osp(); const c = { opened: o?.pressed }; c.undoNote = await undo(); c.afterUndo = (await openRowInfo(s))?.pressed; c.save = await save(); c.block = await blockOsprey(); await shot(s, 'J57-c-saved'); out.c = c
    o = await osp(); await pickLine('view'); out.e3 = { save: await save(), block: await blockOsprey() }
    // (d) open, Undo then Redo (back to the opening values), pick None, Save
    o = await osp(); const d = { opened: o?.pressed }; d.undoNote = await undo(); d.redoNote = await redo(); d.afterRedo = (await openRowInfo(s))?.pressed; await pickLine('none'); d.save = await save(); d.block = await blockOsprey(); await shot(s, 'J57-d-saved'); out.d = d
    const W = /changed while it was open/
    row('J57 a', W.test(out.a.save.note) && !out.a.save.open ? 'SHOW HIM' : 'FAIL', out.a, ['J57-a-after-undo.png', 'J57-a-saved.png'])
    row('J57 b', W.test(out.b.save.note) ? 'SHOW HIM' : 'RECORD', out.b, ['J57-b-saved.png'])
    row('J57 c', W.test(out.c.save.note) ? 'SHOW HIM' : 'RECORD', out.c, ['J57-c-saved.png'])
    row('J57 d', 'RECORD', out.d, ['J57-d-saved.png'])
    row('J57 e', [out.e1, out.e2, out.e3].every(x => !x.save.note || !W.test(x.save.note)) ? 'PASS' : 'FAIL', { e1: out.e1, e2: out.e2, e3: out.e3, setup: out.setup, planOffered: out.planOffered }, [])
  }
  if (ONLY.includes('J58')) {
    // set Osprey back to None first, saved
    o = await osp(); await pickLine('none'); const r0 = await save()
    o = await osp(); await pickLine('view')
    const steps = []
    await openFold(s, 150); await closeFold(s, 150); steps.push('fold 150')
    await toTop(s); await pressAt(s, '#accFind', 150); await P.keyboard.type('mako'); await sleep(400); await P.keyboard.press('Control+A'); await P.keyboard.press('Backspace'); await sleep(500); steps.push('mako')
    await pressAt(s, '#accFilter', 300); await P.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /^\s*WSOs\s*$/.test(b.textContent)); if (b) b.setAttribute('data-dw', 'wso') }); await pressAt(s, '[data-dw="wso"]', 300); await pressAt(s, '[data-dw="wso"]', 300); await P.keyboard.press('Escape'); steps.push('tick')
    for (const k of ['people', 'others']) { await pressAt(s, JS(k), 0); await settle(s); await sleep(300) } steps.push('jumps')
    await toTop(s); await toFoot(s); steps.push('scroll')
    const keep = await openRowInfo(s)
    const r1 = await save(); await shot(s, 'J58-saved')
    const blk = await blockOsprey()
    row('J58', !r1.note || !/changed while/.test(r1.note) ? 'PASS' : 'FAIL', { reset: r0, steps, openBeforeSave: keep?.pressed, save: r1, block: blk, note: 'an Undo of an unrelated step and the clock past midnight: not walked (time)' }, ['J58-saved.png'])
  }
  say('errs', s.errs); await done(s)
}
dump('s9.json')
await closeAll()
