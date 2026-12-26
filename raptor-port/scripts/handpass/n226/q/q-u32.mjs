// q-u32 - U32, keyboard (here: a tap on every box), controls inside controls, refusals; on the phone (walker Q, U4's walk,
// chat 226). World u26.json (Nova, Blaze waiting on 149; Merlin archived). Kestrel on 149; Hunter for greyed rights.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, foldSel, foldUnit, lineBtn, noteNow, pick, order, pidOf, boxOf, toTop, PID, TAPMS } from './q-lib.mjs'
say('q-u32 v1')
const w = await world({ state: resolve(TMP, 'u26.json') })
const p = w.page
const P = (t, n, s = 900) => press(w, t, n, s)
const focusOf = () => p.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.tagName + '.' + a.className).slice(0, 40) + (a.dataset?.line ? ':' + a.dataset.line : '') : null })
const vals = ids => p.evaluate(ids => Object.fromEntries(ids.map(i => [i, document.getElementById(i) ? (document.getElementById(i).value ?? document.getElementById(i).textContent.trim()) : null])), ids)
/* a finger on each box: what took the tap (focus), and the box's value after; a select is tapped, its own picker left */
async function tapBoxes(label, ids) {
  const out = []
  for (const id of ids) {
    const l = p.locator('#' + id).filter({ visible: true }).first()
    if (!(await l.count())) { out.push(id + ':MISSING'); continue }
    await l.scrollIntoViewIfNeeded(); const b = await l.boundingBox()
    await p.touchscreen.tap(b.x + Math.min(30, b.width / 2), b.y + b.height / 2); await sleep(350)
    const f = await focusOf(); const cal = await p.locator('[data-testid="dcal-card"]').filter({ visible: true }).count()
    out.push(`${id}->${f}${cal ? '(calendar open)' : ''}`)
    if (cal) { await shot(w, `${label}-cal-${id}`); await p.locator('[data-testid="dcal-scrim"]').first().tap({ position: { x: 5, y: 5 } }).catch(() => {}); await sleep(500) }
    /* (no Escape between taps: a phone has none; a first run's Escape after the search box's tap closed the Add form
       and its typing - recorded once as U32-esc-search below) */
    if (!(await p.locator('#' + id).count())) { out.push('(the form went)'); break }
  }
  FACT(label, out)
  return out
}
/* the calendar opened over a form, closed each way: the scrim, a day, Escape */
async function calWays(label, box, keep) {
  const r = {}
  const before = await vals(keep)
  await tap(w, box, 700); r.open = await p.locator('[data-testid="dcal-card"]').filter({ visible: true }).count(); await shot(w, label + '-a-open')
  const sb = await boxOf(w, '[data-testid="dcal-scrim"]'); await p.touchscreen.tap(sb.x + 10, sb.y + 10); await sleep(600)
  r.scrim = { cardGone: !(await p.locator('[data-testid="dcal-card"]').filter({ visible: true }).count()), same: JSON.stringify(await vals(keep)) === JSON.stringify(before) }
  await tap(w, box, 700); await p.keyboard.press('Escape'); await sleep(600)
  r.escape = { cardGone: !(await p.locator('[data-testid="dcal-card"]').filter({ visible: true }).count()), same: JSON.stringify(await vals(keep)) === JSON.stringify(before), formStill: !!(await p.locator(box).count()) }
  if (await p.locator(box).count()) {
    await tap(w, box, 700); const d = p.locator('[data-testid="dcal-card"] button[data-iso="2026-12-04"]').first(); if (await d.count()) await tap(w, d, 700)
    r.day = { cardGone: !(await p.locator('[data-testid="dcal-card"]').filter({ visible: true }).count()), box: await p.textContent(box), others: await vals(keep.filter(k => !k.includes('PostIn'))) }
  }
  await shot(w, label + '-b-after')
  FACT(label, { before, ...r }); return r
}
try {
  await signIn(w, 'ad9'); await users(w)
  /* boxes on Add */
  await toTop(w); await tap(w, '#accAddOpen', 800)
  /* RECORD: Escape with the search box focused over a filled Add form (a hardware keyboard on the phone) */
  await p.fill('#accAddCs', 'Walkesc'); await sleep(200); await tap(w, '#accFind', 300)
  await p.keyboard.press('Escape'); await sleep(600)
  FACT('U32.esc.search', { form: !!(await p.locator('#accAddBlock').count()), cs: await p.inputValue('#accAddCs').catch(() => null), focus: await focusOf(), note: await noteNow(w) }); await shot(w, 'U32-esc-search')
  if (!(await p.locator('#accAddBlock').count())) { await tap(w, '#accAddOpen', 800); FACT('U32.esc.reopen', await p.inputValue('#accAddCs')) }
  await p.fill('#accAddCs', 'Walkkb'); await p.fill('#accAddName', 'walkkb@mail'); await sleep(300)
  await tapBoxes('U32.add.taps', ['accFind', 'accAddCs', 'accAddIni', 'accAddSeat', 'accAddCat', 'accAddName', 'accAddPostIn', 'accAddRole'])
  FACT('U32.add.kept', await vals(['accAddCs', 'accAddName']))
  await calWays('U32-cal-add', '#accAddPostIn', ['accAddCs', 'accAddName', 'accAddPostIn'])
  /* refusals on Add: overlong, live callsign used, sign-in used, missing details */
  const before = (await usersRead(w)).head
  const ref = {}
  const fillAll = async (cs, ini, name) => { await p.fill('#accAddCs', cs); await p.fill('#accAddIni', ini); await p.selectOption('#accAddSeat', await p.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent))?.value)); await sleep(150); await p.selectOption('#accAddCat', 'B'); await p.fill('#accAddName', name); await sleep(300) }
  await fillAll('Walkoverlongcallsignx', 'WK', 'walkkb@mail'); ref.long = { mark: await p.locator('#accAddCsLong:visible').textContent().catch(() => null) }
  await P('#accAdd', 'U32-r1-overlong', 900); ref.long.note = await noteNow(w); ref.long.head = (await usersRead(w)).head; ref.long.kept = await vals(['accAddCs', 'accAddIni', 'accAddName'])
  await fillAll('Osprey', 'WK', 'walkkb@mail'); await P('#accAdd', 'U32-r2-cs-used', 900); ref.used = { note: await noteNow(w), head: (await usersRead(w)).head, kept: await vals(['accAddCs', 'accAddIni', 'accAddName']) }
  await fillAll('Walkkb', 'WK', 'us9'); await P('#accAdd', 'U32-r3-signin-used', 900); ref.signin = { note: await noteNow(w), head: (await usersRead(w)).head, kept: await vals(['accAddCs', 'accAddIni', 'accAddName']) }
  await p.fill('#accAddName', 'walkkb@mail'); await p.fill('#accAddIni', ''); await sleep(200)
  await P('#accAdd', 'U32-r4-missing', 900); ref.missing = { note: await noteNow(w), head: (await usersRead(w)).head, kept: await vals(['accAddCs', 'accAddIni', 'accAddName']) }
  /* tap away, come back, retype; correct and submit */
  await p.touchscreen.tap(20, 860); await sleep(400); await tap(w, '#accAddIni', 300); await p.keyboard.type('WK', { delay: 40 }); await sleep(300)
  ref.retyped = { vals: await vals(['accAddCs', 'accAddIni', 'accAddName', 'accAddSeat', 'accAddCat']), stale: await p.locator('#accAddCsLong:visible').count() }
  await P('#accAdd', 'U32-r5-success', 1000); ref.ok = { note: await noteNow(w), head: (await usersRead(w)).head, before, focus: await focusOf() }
  FACT('U32.refusals', ref)
  await P('#accAddCancel', 'U32-f1-add-cancel'); FACT('U32.focus.afterAddCancel', await focusOf())
  /* Give access, both modes */
  const nova = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row[data-req]')].find(r => /nova@mail/.test(r.textContent))?.dataset.req)
  await tap(w, `[data-approve="${nova}"]`, 800)
  FACT('U32.give.mode', await p.evaluate(() => ({ roster: document.getElementById('apvModeRoster')?.getAttribute('aria-pressed'), nw: document.getElementById('apvModeNew')?.getAttribute('aria-pressed') })))
  if ((await p.getAttribute('#apvModeNew', 'aria-pressed')) !== 'true') await tap(w, '#apvModeNew', 500)
  await tapBoxes('U32.giveNew.taps', ['apvModeRoster', 'apvModeNew', 'apvCs', 'apvIni', 'apvSeat', 'apvCat', 'apvPostIn', 'apvRole'])
  if (await p.locator('#apvCs').count()) {
    await p.fill('#apvCs', 'Walknv'); await calWays('U32-cal-give', '#apvPostIn', ['apvCs', 'apvIni', 'apvPostIn'])
    await tap(w, '#apvModeRoster', 500)
    await tapBoxes('U32.giveRoster.taps', ['apvPid', 'apvRole'])
    await tap(w, '#apvModeNew', 500); FACT('U32.give.newKept', await vals(['apvCs', 'apvIni']))
    await P('#apvCancel', 'U32-f2-give-cancel'); FACT('U32.focus.afterGiveCancel', await focusOf())
  }
  /* a whole row (Osprey): boxes and lines */
  await tap(w, rowSel(PID.us9), 800)
  await tapBoxes('U32.whole.taps', ['accEdName', 'accEdRole'])
  const lb = p.locator('#page-admin .acc-edit [aria-label="Access to 142"] button[data-line="view"]')
  FACT('U32.whole.lines', await lb.evaluate(b => ({ disabled: b.disabled })).catch(() => 'none'))
  /* Filter over an edited row */
  await p.fill('#accEdName', 'walkos@mail'); await sleep(300)
  await toTop(w); await P('#accFilter', 'U32-k1-filter-over-row')
  await p.keyboard.press('Escape'); await sleep(500); FACT('U32.esc1', { panel: await boxOf(w, '#accFilterPanel'), focus: await focusOf(), row: (await openRow(w))?.pid, name: await p.inputValue('#accEdName').catch(() => null) })
  await shot(w, 'U32-k2-esc1')
  await p.keyboard.press('Escape'); await sleep(500); FACT('U32.esc2', { row: (await openRow(w))?.pid ?? null })
  await tap(w, rowSel(PID.us9), 700); FACT('U32.esc2.reopen', await p.inputValue('#accEdName')); await tap(w, '#accEdCancel', 500)
  /* a press outside Filter onto the page: Filter closes and the pressed control acts once */
  await toTop(w); await tap(w, '#accFilter', 600)
  const ob = await boxOf(w, `[data-testid="acc-groups"] .acc-row[data-person="${PID.us9}"] .acc-tap`)
  FACT('U32.outside.target', { osprey: ob, panel: await boxOf(w, '#accFilterPanel') })
  await p.locator(rowSel(PID.us9)).scrollIntoViewIfNeeded(); const ob2 = await boxOf(w, `[data-testid="acc-groups"] .acc-row[data-person="${PID.us9}"] .acc-tap`)
  const pnl = await boxOf(w, '#accFilterPanel')
  const covered = pnl && ob2 && ob2.y < pnl.y + pnl.h && ob2.y + ob2.h > pnl.y
  await p.touchscreen.tap(ob2.x + 30, ob2.y + ob2.h / 2); await sleep(30); await shot(w, 'U32-o1-outside-tap'); await sleep(800); await shot(w, 'U32-o1-outside')
  FACT('U32.outside', { covered, panel: await boxOf(w, '#accFilterPanel'), row: (await openRow(w))?.pid ?? null })
  if (await openRow(w)) await P('#accEdSave', 'U32-f3-save-unchanged'); FACT('U32.focus.afterSaveUnchanged', { focus: await focusOf(), note: await noteNow(w) })
  /* a short row (Ranger) */
  const u142 = await foldUnit(w, 142)
  await tap(w, foldSel(u142), 600); await tap(w, rowSel(PID.us, u142), 700)
  await tapBoxes('U32.short.taps', ['accFind'])
  const lines = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit [aria-label="Access to 149"] button')].map(b => b.dataset.line + (b.disabled ? '(off)' : '')))
  FACT('U32.short.lines', lines)
  await P(lineBtn(149, 'none'), 'U32-s1-none'); await P(lineBtn(149, 'view'), 'U32-s2-view-putback')
  FACT('U32.short.after', await p.evaluate(() => { const e = document.querySelector('#page-admin .acc-edit'); return { unsaved: e?.dataset.unsaved || null } }))
  await P('#accEdCancel', 'U32-f4-short-cancel'); FACT('U32.focus.afterShortCancel', await focusOf())
  await tap(w, foldSel(u142), 500)
  /* an archived restore (Merlin) */
  await tap(w, '#accArchToggle', 600); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700)
  await p.fill('#accArCs', 'Walkmer'); await sleep(200)
  await tapBoxes('U32.arch.taps', ['accArCs', 'accArPostIn'])
  await calWays('U32-cal-arch', '#accArPostIn', ['accArCs', 'accArPostIn'])
  FACT('U32.arch.kept', await vals(['accArCs']))
  await P('#accArCancel', 'U32-f5-arch-cancel'); FACT('U32.focus.afterArchCancel', await focusOf())
  /* clean up: Walkkb deleted */
  const kb = await pidOf(w, 'Walkkb'); if (kb) { await tap(w, rowSel(kb), 700); await tap(w, '#accEdDel', 500); await tap(w, '#accEdDel', 900); FACT('U32.del', await noteNow(w)) }
  FACT('U32.end', (await usersRead(w)).head)
  await signOut(w)
  /* Hunter: greyed rights reached by a tap */
  await signIn(w, 'ad2'); await pick(w, 149); await users(w)
  await tap(w, rowSel(PID.ad9), 800)
  await tapBoxes('U32.hunter.kestrel.taps', ['accEdName', 'accEdRole'])
  FACT('U32.hunter.kestrel', { name: await p.evaluate(() => ({ v: document.getElementById('accEdName')?.value, ro: document.getElementById('accEdName')?.readOnly })) })
  await p.locator('#accEdName').tap(); await p.keyboard.type('x'); await sleep(200); FACT('U32.hunter.typed', await p.inputValue('#accEdName'))
  await shot(w, 'U32-h1-hunter-kestrel', await boxOf(w, '#page-admin .acc-edit'))
} finally { say('errs', JSON.stringify(w.errs)); FACT('tapms', TAPMS); await close(w); await closeAll() }
