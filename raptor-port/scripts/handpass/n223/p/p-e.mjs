// p-e - U19 (a pick keeps the search and Filter; 19b the refused pick), U20 (who sees "Edit on"), U21 (the landing),
// U22 (the link clears a Filter that could hide the landing), U23 (the link with an unsaved pick - RECORD)
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, lineBtn, foldSel, foldUnit, pick, barSq, PID, boxOf, noteNow, pidOf, inSight, curPage, openBurger, closeBurger, navPages, loc } from './p-lib.mjs'
say('p-e v1')
const WORLD = resolve(TMP, 'world.json'), WMP = resolve(TMP, 'world-mp.json')
const only = process.env.ONLY || ''
const rowLine = async w => { const r = await openRow(w); return r ? { pid: r.pid, at: r.inFold ? 'fold' : 'people', short: r.short, unsaved: r.unsaved, lines: r.lines.map(l => l.sq + ':' + (l.btns.find(b => b.pressed === 'true')?.v)), editOn: r.btns.find(b => /Edit on/.test(b)) ?? null } : null }
const filt = w => w.page.evaluate(() => ({ btn: document.querySelector('#accFilter')?.textContent.trim(), lit: document.querySelector('#accFilter')?.classList.contains('on'), find: document.querySelector('#accFind')?.value, showing: document.querySelector('#accShowing')?.textContent.replace(/\s+/g, ' ').trim() ?? null, head: [...document.querySelectorAll('#page-admin .od-head .adm-sub')].find(e => e.getBoundingClientRect().height)?.textContent.trim() }))
/* the press of the link, with the animations running in the next frames (the number's flash) */
async function linkPress(w, name) {
  const l = loc(w, '#accEdEditOn'); await l.scrollIntoViewIfNeeded()
  await l.tap(); await sleep(40); const a = await shot(w, name + '-tap')
  const anim = await w.page.evaluate(() => document.getAnimations().map(a => (a.animationName || a.id || 'anim') + '@' + (a.effect?.target?.className?.toString?.() || a.effect?.target?.tagName || '')).slice(0, 12))
  await sleep(1300); const b = await shot(w, name)
  return { anim, pics: [a, b] }
}
const landing = async w => ({ bar: await barSq(w), page: await curPage(w), row: await rowLine(w), opens: await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 0).length), ring: await w.page.evaluate(() => { const r = document.querySelector('.acc-ring'); if (!r) return null; const c = getComputedStyle(r); const n = r.querySelector('.acc-name').getBoundingClientRect(), b = r.getBoundingClientRect(); return { pid: r.dataset.person, outline: c.outline, outlineOffset: c.outlineOffset, boxShadow: c.boxShadow, border: c.borderColor + ' ' + c.borderWidth, nameLeftGap: Math.round(n.left - b.left), nameTopGap: Math.round(n.top - b.top) } }), sight: await inSight(w, '.acc-ring .acc-name'), note: await noteNow(w), filt: await filt(w) })
if (!only || only === 'u19') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad'); await pick(w, 149); await users(w)
    await tap(w, '#accFilter', 400); await tap(w, '[data-ftick="seat:Pilots"]', 300).catch(async () => { const k = await w.page.evaluate(() => [...document.querySelectorAll('[data-ftick^="seat:"]')].map(b => b.dataset.ftick)); FACT('seatTicks', k); await tap(w, `[data-ftick="${k[0]}"]`, 300) })
    await tap(w, '[data-ftick="cat:C"]', 300)
    await w.page.touchscreen.tap(30, 860); await sleep(500)
    await tap(w, '#accFind', 200); await w.page.keyboard.type('r', { delay: 40 }); await sleep(600)
    let r = await usersRead(w)
    FACT('U19.set', { f: await filt(w), people: r.people.map(p => p.name), folds: r.folds.map(f => f.words) })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
    await press(w, rowSel(r.people[0].pid, 'people'), 'U19-0-open-row')
    FACT('U19.row', await rowLine(w))
    await openBurger(w); await tap(w, '#drawerSqnBtn', 400)
    const row150 = w.page.locator('.sqm-row').filter({ visible: true }).filter({ has: w.page.locator('.sqm-num', { hasText: /^150$/ }) }).first()
    await row150.tap(); await sleep(60)
    const anim = await w.page.evaluate(() => document.getAnimations().map(a => (a.animationName || 'anim') + '@' + (a.effect?.target?.className?.toString?.() || '')))
    await shot(w, 'U19-1a-pick150-tap'); await sleep(800); await shot(w, 'U19-1b-menu-after-pick'); await closeBurger(w)
    r = await usersRead(w)
    FACT('U19.1', { anim, bar: await barSq(w), page: await curPage(w), f: await filt(w), row: await rowLine(w), people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name).join('/')) })
    await shot(w, 'U19-1c-150-page')
    await tap(w, '#accFilter', 400); await tap(w, '#accFilterClear', 300); await w.page.touchscreen.tap(30, 860); await sleep(400)
    await w.page.fill('#accFind', ''); await sleep(500)
    r = await usersRead(w)
    FACT('U19.2', { f: await filt(w), people: r.people.map(p => p.name + '|' + p.sub), folds: r.folds.map(f => f.words + ':' + f.open) })
    await shot(w, 'U19-2-cleared')
    await signOut(w)
    /* 19b */
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u142), 400); await tap(w, rowSel(PID.us, u142), 500); await tap(w, lineBtn(149, 'none'), 300)
    await openBurger(w); await tap(w, '#drawerSqnBtn', 400)
    const r150 = w.page.locator('.sqm-row').filter({ visible: true }).filter({ has: w.page.locator('.sqm-num', { hasText: /^150$/ }) }).first()
    await r150.tap(); await sleep(60); await shot(w, 'U19b-1a-refused-tap'); await sleep(800); await shot(w, 'U19b-1b-refused')
    FACT('U19b.1', { bar: await barSq(w), drawer: await w.page.locator('#drawerNav:visible').count(), blocked: await w.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Blocked/.test(e.textContent) && e.getBoundingClientRect().height > 0).map(e => { const b = e.getBoundingClientRect(); return e.parentElement.textContent.replace(/\s+/g, ' ').trim() + ' @y' + Math.round(b.top) })), note: await noteNow(w) })
    await closeBurger(w); await shot(w, 'U19b-1c-after-menu')
    FACT('U19b.1row', { row: await rowLine(w), sight: await inSight(w, '#page-admin .acc-edit') })
    await tap(w, '#accEdCancel', 400)
    await pick(w, 150)
    FACT('U19b.2', { bar: await barSq(w), page: await curPage(w), nav: await navPages(w) })
    await shot(w, 'U19b-2-hunter-on-150')
    await pick(w, 149); await users(w)
    FACT('U19b.3', (await usersRead(w)).folds.map(f => f.words + ':' + f.open))
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u20') {
  const w = await world({ state: WMP })
  try {
    const table = {}
    for (const [u, lab] of [['ad2', 'hun'], ['ad', 'sab'], ['ad9', 'kes'], ['mako', 'mako']]) {
      await signIn(w, u); if (u !== 'ad9') await pick(w, 149); await users(w)
      const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
      await tap(w, foldSel(u142), 400)
      await press(w, rowSel(PID.us, u142), `U20-1-${lab}-ranger`)
      const o = await openRow(w); const eo = await boxOf(w, '#accEdEditOn'), sv = await boxOf(w, '#accEdSave'), cn = await boxOf(w, '#accEdCancel'), ed = await boxOf(w, '#page-admin .acc-edit')
      table[`${lab}:Ranger`] = { short: o?.short, link: o?.btns.find(b => /Edit on/.test(b)) ?? null, eo, sv, cn, ed, wide: (await usersRead(w)).wide, color: await w.page.evaluate(() => { const b = document.querySelector('#accEdEditOn'); return b ? getComputedStyle(b).color : null }) }
      await tap(w, '#accEdCancel', 300)
      if (u === 'ad2' || u === 'ad') {
        await tap(w, foldSel(u150), 400)
        const mako = await w.page.evaluate(u => [...document.querySelectorAll(`#page-admin [data-unit="${u}"] .acc-row[data-person]`)].find(r => /Mako/.test(r.textContent))?.dataset.person, u150)
        await press(w, rowSel(mako, u150), `U20-3-${lab}-mako-in-150`)
        const m = await openRow(w); table[`${lab}:Mako@150`] = { short: m?.short, link: m?.btns.find(b => /Edit on/.test(b)) ?? null }
        await tap(w, '#accEdCancel', 300)
        /* his own row, in both places */
        const me = u === 'ad2' ? PID.ad2 : PID.ad
        for (const where of ['people', u142]) {
          const sel = rowSel(me, where)
          if (!(await w.page.locator(sel).count())) { table[`${lab}:own@${where}`] = 'no row here'; continue }
          const dis = await w.page.locator(sel).first().isDisabled()
          await pressAt(w, sel, `U20-6-${lab}-own-${where === 'people' ? 'people' : 'fold'}`)
          table[`${lab}:own@${where}`] = { disabled: dis, opened: !!(await openRow(w)), note: await noteNow(w) }
          if (await openRow(w)) await tap(w, '#accEdCancel', 300)
        }
      }
      await signOut(w)
    }
    FACT('U20.table', table)
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u21') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    await tap(w, '#accFilter', 400); await tap(w, '[data-ftick="seat:Pilots"]', 300).catch(() => {}); await w.page.touchscreen.tap(30, 860); await sleep(400)
    await tap(w, '#accFind', 200); await w.page.keyboard.type('Ran', { delay: 40 }); await sleep(600)
    FACT('U21.pre', await filt(w))
    const u142 = await foldUnit(w, 142)
    await press(w, rowSel(PID.us, u142), 'U21-0-ranger')
    const lp = await linkPress(w, 'U21-1-edit-on')
    FACT('U21.1', { anim: lp.anim, ...(await landing(w)) })
    const l150 = w.page.locator(lineBtn(150, 'none')).first()
    FACT('U21.2.hunter150line', { disabled: await l150.isDisabled().catch(() => null), notes: (await openRow(w))?.notes })
    await pressAt(w, lineBtn(150, 'none'), 'U21-2a-hunter-150-greyed')
    FACT('U21.2a', await rowLine(w))
    await tap(w, '#accEdCancel', 300)
    await pick(w, 149); await users(w)
    FACT('U21.4', await filt(w)); await shot(w, 'U21-4-back-on-149')
    await signOut(w)
    /* steps 2-3 as Saber, who may change Ranger's 150 line */
    await signIn(w, 'ad'); await pick(w, 149); await users(w)
    await tap(w, foldSel(u142), 400); await tap(w, rowSel(PID.us, u142), 500)
    const lp2 = await linkPress(w, 'U21-1s-saber-edit-on')
    FACT('U21.1s', { anim: lp2.anim, ...(await landing(w)) })
    await press(w, lineBtn(150, 'none'), 'U21-2s-150-none'); await press(w, '#accEdCancel', 'U21-2s-cancel')
    await tap(w, rowSel(PID.us, 'people'), 500); FACT('U21.2s', await rowLine(w))
    await press(w, lineBtn(150, 'none'), 'U21-3s-150-none'); await press(w, '#accEdSave', 'U21-3s-save')
    FACT('U21.3s.note', await noteNow(w))
    await w.page.reload(); await sleep(2000); if (await w.page.locator('#luser:visible').count()) await signIn(w, 'ad')
    await users(w); await tap(w, '#accFind', 200); await w.page.keyboard.type('Ranger', { delay: 40 }); await sleep(500)
    await tap(w, rowSel(PID.us, 'people'), 500); FACT('U21.3s', { bar: await barSq(w), row: await rowLine(w) }); await shot(w, 'U21-3s-after-reload')
    await tap(w, '#accEdCancel', 300)
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u22') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad'); await pick(w, 149); await users(w)
    await tap(w, '#accFilter', 400)
    FACT('U22.ticks', await w.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick + '=' + b.textContent.trim())))
    await tap(w, '[data-ftick^="role:"]:text-matches("Plans 149")', 300).catch(async () => { const k = await w.page.evaluate(() => [...document.querySelectorAll('[data-ftick^="role:"]')].find(b => /Plans 149/.test(b.textContent))?.dataset.ftick); await tap(w, `[data-ftick="${k}"]`, 300) })
    await tap(w, '[data-ftick="cat:IP"]', 300)
    await w.page.touchscreen.tap(30, 860); await sleep(400)
    await tap(w, '#accFind', 200); await w.page.keyboard.type('Hunter', { delay: 40 }); await sleep(600)
    let r = await usersRead(w); FACT('U22.pre', { f: await filt(w), people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name).join('/')) })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200); await shot(w, 'U22-0-set')
    await press(w, rowSel(PID.ad2, 'people'), 'U22-1a-hunter')
    const lp = await linkPress(w, 'U22-1b-edit-on')
    FACT('U22.1', { anim: lp.anim, ...(await landing(w)) })
    await press(w, '#accEdCancel', 'U22-2-cancel')
    r = await usersRead(w); FACT('U22.2', { f: await filt(w), people: r.people.length })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    const undo = loc(w, '#undoBtn')
    FACT('U22.4.undo', { title: await undo.getAttribute('title').catch(() => null), aria: await undo.getAttribute('aria-label').catch(() => null), disabled: await undo.isDisabled().catch(() => null) })
    await pressAt(w, '#undoBtn', 'U22-4-undo')
    FACT('U22.4', { note: await noteNow(w), bar: await barSq(w) })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u23') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u142), 400); await tap(w, rowSel(PID.us, u142), 500)
    await press(w, lineBtn(149, 'none'), 'U23-0-none')
    const lp = await linkPress(w, 'U23-1-edit-on')
    FACT('U23.1', { anim: lp.anim, bar: await barSq(w), row: await rowLine(w), ring: await w.page.evaluate(() => document.querySelectorAll('.acc-ring').length), note: await noteNow(w), blocked: await w.page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && /Blocked|Save or Cancel|unsaved/i.test(e.textContent) && e.getBoundingClientRect().height > 0).map(e => { const b = e.getBoundingClientRect(); return e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) + ' @x' + Math.round(b.left) + 'y' + Math.round(b.top) })), drawer: await w.page.locator('#drawerNav:visible').count() })
    await closeBurger(w)
    await tap(w, '#accEdCancel', 400); await tap(w, rowSel(PID.us, u142), 500)
    FACT('U23.2', await rowLine(w)); await shot(w, 'U23-2-reopen')
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
await closeAll()
