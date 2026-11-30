// q-u26 - U26 (RECORD only: KR not built) and its firm U4 checks, on the phone (walker Q, U4's walk, chat 226).
// Every case is a fresh WebKit phone context on u26.json (made by presses: q-world, q-stage, q-stage2). Signed in Hunter
// (ad2), then Saber (ad), on 149's Admin -> Users. Set-ups: whole (Osprey's sign-in typed), short (Ranger's 149 line None),
// arch (archived Merlin renamed in the box), add (Add form filled), give (Nova's Give access, callsign changed), unchanged
// (Osprey's row opened, nothing changed). Each in view and hidden by "zzqq". Presses: pick (squadron 142), member (the
// member-view switch), page (Quals), bell, editon ("Edit on 142 ->" on Ranger's short row, in view only), undo (after a
// write of Hunter's own, Mako's 149 line View). Then back to 149's Users, the search cleared: RECORD.
// ONLY=<substring of the case name> runs a subset. node scripts/handpass/n226/q/q-u26.mjs (from raptor-port/)
import { resolve } from 'node:path'
import { writeFileSync } from 'node:fs'
import { world, signIn, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, foldSel, foldUnit, lineBtn, noteNow, pick, barSq, go, openBurger, closeBurger, order, findVal, curPage, TAPMS } from './q-lib.mjs'
say('q-u26 v1')
const STATE = resolve(TMP, 'u26.json')
const ONLY = process.env.ONLY || ''
const OUTJ = []
const work = w => w.page.evaluate(() => {
  const shown = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 }
  const v = id => { const e = document.getElementById(id); return e ? (shown(e) ? e.value : `(hidden:${e.value})`) : null }
  const dlg = [...document.querySelectorAll('[role=dialog], [role=alertdialog], .dlg')].filter(shown).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200))
  const ed = document.querySelector('#page-admin .acc-edit')
  return {
    add: document.getElementById('accAddBlock') ? { cs: v('accAddCs'), ini: v('accAddIni') } : null,
    give: document.querySelector('[data-approving]') ? { req: document.querySelector('[data-approving]').dataset.approving, cs: v('apvCs') } : null,
    editAny: ed ? { who: ed.dataset.editing, short: ed.dataset.short === '1', unsaved: ed.dataset.unsaved || null, shown: shown(ed), name: v('accEdName'), arcs: v('accArCs'), pressed: [...ed.querySelectorAll('[aria-label="Access to 149"] button[aria-pressed="true"]')].map(b => b.dataset.line) } : null,
    dialogs: dlg,
    roleSwitch: document.getElementById('drawerRole')?.textContent.trim() ?? null,
  }
})
async function snap(w, tag) {
  return { tag, bar: await barSq(w), page: await curPage(w), find: await findVal(w), filter: await w.page.textContent('#accFilter').catch(() => null), note: await noteNow(w), work: await work(w), order: await order(w).catch(() => null) }
}
async function setup(w, kind, u142) {
  const p = w.page
  if (kind === 'whole' || kind === 'unchanged') {
    await tap(w, rowSel('osp9'), 700)
    if (kind === 'whole') { await p.fill('#accEdName', 'walk9@mail'); await sleep(300) }
  } else if (kind === 'short') {
    await tap(w, foldSel(u142), 600); await tap(w, rowSel('bane', u142), 700); await tap(w, lineBtn(149, 'none'), 500)
  } else if (kind === 'arch') {
    await tap(w, '#accArchToggle', 600); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700)
    await p.fill('#accArCs', 'Walkmerlin'); await sleep(300)
  } else if (kind === 'add') {
    await tap(w, '#accAddOpen', 700); await p.fill('#accAddCs', 'Walkadd'); await p.fill('#accAddIni', 'WA'); await sleep(300)
  } else if (kind === 'give') {
    const id = await p.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row[data-req]')].find(r => /nova@mail/.test(r.textContent))?.dataset.req)
    await tap(w, `[data-approve="${id}"]`, 700)
    if (!(await p.locator('#apvCs:visible').count()) && await p.locator('#apvModeNew:visible').count()) await tap(w, '#apvModeNew', 500)
    await p.fill('#apvCs', 'Walknova'); await sleep(300)
  }
}
async function doPress(w, what, name) {
  const p = w.page
  if (what === 'pick') {
    await tap(w, '#sqnMenuBtn', 600); await shot(w, name + '-menu')
    const row = p.locator('.sqm-row').filter({ visible: true }).filter({ has: p.locator('.sqm-num', { hasText: /^142$/ }) }).first()
    return press(w, row, name, 1300)
  }
  if (what === 'member') { await openBurger(w); return press(w, '#drawerRole', name, 1300) }
  if (what === 'page') { await openBurger(w); return press(w, '#drawerNav a[data-page="quals"]', name, 1300) }
  if (what === 'bell') return press(w, '#notifyBell', name, 1300)
  if (what === 'undo') return press(w, '#undoBtn', name, 1000)
  if (what === 'editon') {
    const u142 = await foldUnit(w, 142)
    if (!(await p.locator(rowSel('bane', u142)).filter({ visible: true }).count())) {
      if (await p.locator(foldSel(u142)).count() && (await p.getAttribute(foldSel(u142), 'aria-expanded')) !== 'true') await tap(w, foldSel(u142), 600)
    }
    if (!(await p.locator('#accEdEditOn:visible').count())) { await tap(w, rowSel('bane', u142), 700); await shot(w, name + '-ranger') }
    if (!(await p.locator('#accEdEditOn:visible').count())) return null
    return press(w, '#accEdEditOn', name, 1500)
  }
}
async function back(w, name) {
  const p = w.page
  if ((await w.page.evaluate(() => document.getElementById('drawerRole')?.textContent || '')).match(/admin view/i)) { await openBurger(w); await tap(w, '#drawerRole', 1200); await closeBurger(w) }
  if (!/^149/.test(await barSq(w) || '')) await pick(w, 149)
  if (await curPage(w) !== 'admin' || !(await p.locator('#accFind:visible').count())) await users(w)
  if (await findVal(w)) { await p.fill('#accFind', ''); await sleep(600) }
  const s = await snap(w, 'back')
  await shot(w, name)
  return s
}
const cases = []
for (const actor of ['ad2', 'ad']) {
  const presses = actor === 'ad2' ? ['pick', 'member', 'page', 'bell', 'undo'] : ['pick', 'page']
  for (const kind of ['whole', 'short', 'arch', 'add', 'give', 'unchanged']) for (const hid of [false, true]) {
    for (const pr of presses) { if (kind === 'unchanged' && !['pick', 'page'].includes(pr)) continue; cases.push({ actor, kind, hid, pr }) }
    if (actor === 'ad2' && !hid && kind !== 'unchanged') cases.push({ actor, kind, hid, pr: 'editon' })
  }
}
/* the firm checks: clear with no navigation (U22-U24 hold), and another row / request opened on the same squadron */
for (const kind of ['whole', 'short', 'arch', 'add', 'give']) cases.push({ actor: 'ad2', kind, hid: true, pr: 'clearonly' })
for (const kind of ['whole', 'short', 'arch']) cases.push({ actor: 'ad2', kind, hid: false, pr: 'otherrow' })
cases.push({ actor: 'ad2', kind: 'give', hid: false, pr: 'otherreq' })
cases.push({ actor: 'ad2', kind: 'whole', hid: false, pr: 'otherreq' })
const AS = { ad2: 'H', ad: 'S' }
try {
  for (const c of cases) {
    const id = `U26-${AS[c.actor]}-${c.kind}-${c.hid ? 'zzqq' : 'view'}-${c.pr}`
    if (ONLY && !id.includes(ONLY)) continue
    const w = await world({ state: STATE })
    const rec = { id }
    try {
      await signIn(w, c.actor); await pick(w, 149); await users(w)
      const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
      if (c.pr === 'undo') {
        /* a write of his own first, so Undo is offered: Mako's 149 line View, saved */
        await tap(w, foldSel(u150), 600); await tap(w, rowSel(await w.page.evaluate(u => document.querySelector(`[data-testid="acc-folds"] .acc-list[data-unit="${u}"] .acc-row`)?.dataset.person, u150), u150), 700)
        await tap(w, lineBtn(149, 'view'), 400); await tap(w, '#accEdSave', 900); rec.prior = await noteNow(w)
        await tap(w, foldSel(u150), 500)
        rec.undoTitle = await w.page.getAttribute('#undoBtn', 'title'); rec.undoOff = await w.page.$eval('#undoBtn', b => b.disabled)
      }
      await setup(w, c.kind, u142)
      if (c.hid) { await w.page.fill('#accFind', 'zzqq'); await sleep(600) }
      rec.before = await snap(w, 'before'); await shot(w, id + '-1-before')
      if (c.pr === 'clearonly') {
        await w.page.fill('#accFind', ''); await sleep(700)
        rec.after = await snap(w, 'cleared'); await shot(w, id + '-2-cleared')
        if (await w.page.locator('#accEdCancel:visible, #accArCancel:visible, #accAddCancel:visible, #apvCancel:visible').count()) {
          await tap(w, w.page.locator('#accEdCancel:visible, #accArCancel:visible, #accAddCancel:visible, #apvCancel:visible').first(), 600)
          rec.afterCancel = await snap(w, 'cancelled')
          if (c.kind === 'whole') { await tap(w, rowSel('osp9'), 700); rec.reopen = await work(w) }
          if (c.kind === 'short') { if ((await w.page.getAttribute(foldSel(u142), 'aria-expanded')) !== 'true') await tap(w, foldSel(u142), 500); await tap(w, rowSel('bane', u142), 700); rec.reopen = await work(w) }
          if (c.kind === 'arch') { if (!(await w.page.locator('#accArchList:visible').count())) await tap(w, '#accArchToggle', 500); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700); rec.reopen = await work(w) }
          await shot(w, id + '-3-reopen')
        }
      } else if (c.pr === 'otherrow') {
        const other = c.kind === 'whole' ? await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].find(r => (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim() === 'Heron')?.dataset.person) : 'osp9'
        rec.other = other
        rec.press = await press(w, rowSel(other), id + '-2-otherrow', 900)
        rec.after = await snap(w, 'after')
        /* the replaced draft: reopen it */
        if (await w.page.locator('#accEdCancel:visible, #accArCancel:visible').count()) await tap(w, w.page.locator('#accEdCancel:visible, #accArCancel:visible').first(), 600)
        if (c.kind === 'whole') { await tap(w, rowSel('osp9'), 700) }
        if (c.kind === 'short') { if ((await w.page.getAttribute(foldSel(u142), 'aria-expanded')) !== 'true') await tap(w, foldSel(u142), 500); await tap(w, rowSel('bane', u142), 700) }
        if (c.kind === 'arch') { if (!(await w.page.locator('#accArchList:visible').count())) await tap(w, '#accArchToggle', 500); await tap(w, '#accArchList .acc-row[data-person="mer9"] .acc-tap', 700) }
        rec.reopen = await work(w); await shot(w, id + '-3-reopen')
      } else if (c.pr === 'otherreq') {
        const bid = await w.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row[data-req]')].find(r => /blaze@mail/.test(r.textContent))?.dataset.req)
        rec.press = await press(w, `[data-approve="${bid}"]`, id + '-2-blaze', 900)
        rec.after = await snap(w, 'after')
        if (c.kind === 'give') { await tap(w, '#apvCancel', 600); const nid = await w.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row[data-req]')].find(r => /nova@mail/.test(r.textContent))?.dataset.req); await tap(w, `[data-approve="${nid}"]`, 700); rec.reopen = await work(w) }
        if (c.kind === 'whole') { await tap(w, '#apvCancel', 600); await tap(w, rowSel('osp9'), 700); rec.reopen = await work(w) }
        await shot(w, id + '-3-reopen')
      } else {
        const r = await doPress(w, c.pr, id + '-2-press')
        if (r === null) rec.pressed = 'NO CONTROL'
        rec.after = await snap(w, 'after')
        if (rec.after.work.dialogs.length) { await shot(w, id + '-2-dialog'); rec.dialogNote = 'dialog left open; Escape'; await w.page.keyboard.press('Escape'); await sleep(500) }
        await closeBurger(w)
        rec.back = await back(w, id + '-3-back')
      }
    } catch (e) { rec.err = String(e).slice(0, 300); await shot(w, id + '-x-error').catch(() => {}) }
    rec.errs = w.errs
    OUTJ.push(rec)
    say('CASE', JSON.stringify(rec).slice(0, 3000))
    await close(w)
    writeFileSync(resolve(TMP, 'u26-results' + (ONLY ? '-' + ONLY : '') + '.json'), JSON.stringify(OUTJ, null, 1))
  }
} finally { FACT('tapms', TAPMS.length ? [Math.min(...TAPMS), Math.max(...TAPMS)] : []); await closeAll() }
