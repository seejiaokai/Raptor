// p-f - U24 (the link while the Tracker holds an unsaved chart change), U28 (archived men belong to their own page)
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, lineBtn, foldSel, foldUnit, pick, barSq, PID, boxOf, noteNow, pidOf, inSight, curPage, go, loc } from './p-lib.mjs'
say('p-f v1')
const WORLD = resolve(TMP, 'world.json')
const only = process.env.ONLY || ''
const vis = (w, s) => w.page.locator(s).filter({ visible: true }).first()
async function trkEdit(w, name) {
  await go(w, 'tracker'); await sleep(2000)
  await tap(w, '#sylMenuBtn', 400); await tap(w, '#arrangeBtn', 500)
  let add = w.page.locator('#arrTools button', { hasText: '+ Test' }).first()
  if (!(await add.isVisible().catch(() => false))) { const t = w.page.locator('#page-tracker button', { hasText: 'Tools ▾' }).filter({ visible: true }).first(); if (await t.count()) await t.tap(); await sleep(400) }
  add = w.page.locator('#arrTools button', { hasText: '+ Test' }).first()
  await add.tap(); await w.page.waitForSelector('#dlgInput:visible', { timeout: 8000 })
  await vis(w, '#dlgInput').fill(name); await tap(w, '#dlgOk', 500)
  await tap(w, '#sylMenuBtn', 400); await tap(w, '#arrangeBtn', 500)
  const has = await w.page.evaluate(n => (document.querySelector('#page-tracker') || document.body).innerText.includes(n), name)
  FACT('trkEdit', { name, has })
  return has
}
const dlg = w => w.page.evaluate(() => { const m = document.querySelector('#dlgMsg'); const shown = e => e && e.getBoundingClientRect().height > 0; return shown(m) ? { msg: m.textContent.replace(/\s+/g, ' ').trim(), btns: ['dlgCancel', 'dlgAlt', 'dlgOk'].map(id => { const b = document.getElementById(id); return b && shown(b) ? id + ':' + b.textContent.trim() : null }).filter(Boolean) } : null })
const rowLine = async w => { const r = await openRow(w); return r ? { pid: r.pid, short: r.short, unsaved: r.unsaved, lines: r.lines.map(l => l.sq + ':' + (l.btns.find(b => b.pressed === 'true')?.v)) } : null }
if (!only || only === 'u24') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149)
    for (const [ans, btn] of [['stay', '#dlgCancel'], ['discard', '#dlgAlt'], ['save', '#dlgOk']]) {
      const ev = `U24-${ans.toUpperCase()}`
      if (!(await trkEdit(w, ev))) { FACT(`U24.${ans}`, 'NOT WALKED - the chart edit did not land'); continue }
      await users(w)
      const u142 = await foldUnit(w, 142)
      await tap(w, foldSel(u142), 400); await tap(w, rowSel(PID.us, u142), 500)
      await press(w, '#accEdEditOn', `U24-${ans}-1-edit-on`, 900)
      FACT(`U24.${ans}.1`, { dlg: await dlg(w), bar: await barSq(w), row: await rowLine(w) })
      await press(w, btn, `U24-${ans}-2-answer`, 1500)
      FACT(`U24.${ans}.2`, { dlg: await dlg(w), bar: await barSq(w), page: await curPage(w), row: await rowLine(w), ring: await w.page.evaluate(() => [...document.querySelectorAll('.acc-ring')].map(e => e.dataset.person)), note: await noteNow(w), sight: await inSight(w, '.acc-ring .acc-name') })
      if (ans === 'stay') {
        /* then the link again, Discard (the scenario's step 3) is the next round */
        await tap(w, '#accEdCancel', 300)
        await go(w, 'tracker'); await sleep(1500)
        FACT('U24.stay.chartKept', await w.page.evaluate(n => document.querySelector('#page-tracker')?.innerText.includes(n), ev))
        /* discard this one by a pick back and forth is not wanted: the Discard round below carries it */
        continue
      }
      /* back to 149, on its Tracker: is the event there? */
      if (await openRow(w)) await tap(w, '#accEdCancel', 300)
      await pick(w, 149); await go(w, 'tracker'); await sleep(1800)
      FACT(`U24.${ans}.chart149`, await w.page.evaluate(n => document.querySelector('#page-tracker')?.innerText.includes(n), ev))
    }
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u28') {
  const w = await world({ state: WORLD })
  try {
    /* set-up: Kestrel archives Osprey; Saber archives Ace (142) */
    await signIn(w, 'ad9'); await users(w)
    await tap(w, rowSel(PID.us9, 'people'), 500); await press(w, '#accEdArchive', 'U28-0a-kes-archives-osprey', 1000)
    FACT('U28.setup.osp', { note: await noteNow(w), arch: (await usersRead(w)).arch })
    await signOut(w)
    await signIn(w, 'ad'); await users(w)
    const ace = await pidOf(w, 'Ace')
    await tap(w, rowSel(ace, 'people'), 500); await press(w, '#accEdArchive', 'U28-0b-saber-archives-ace', 1000)
    FACT('U28.setup.ace', { note: await noteNow(w) })
    let r = await usersRead(w)
    /* 1 */
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    await press(w, '#accArchToggle', 'U28-1-saber-142-archived')
    r = await usersRead(w); FACT('U28.1', { head: r.head, arch: r.arch })
    /* 2 */
    const u149 = await foldUnit(w, 149)
    await press(w, foldSel(u149), 'U28-2a-open-149')
    r = await usersRead(w); FACT('U28.2a', r.folds.map(f => f.words + ':' + f.rows.map(x => x.name).join('/')))
    for (const q of ['Osprey', 'us9']) {
      await w.page.fill('#accFind', q); await sleep(600)
      r = await usersRead(w)
      await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200); await shot(w, `U28-2b-search-${q}`)
      FACT(`U28.2.${q}`, { people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.rows.map(x => x.name).join('/')), arch: r.arch, restore: await w.page.locator('#accArRestore:visible').count(), noMatch: r.noMatch })
    }
    await w.page.fill('#accFind', ''); await sleep(400)
    /* 3-5 */
    await pick(w, 149); await users(w)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    if (!(await usersRead(w)).arch?.open) await press(w, '#accArchToggle', 'U28-3-149-archived')
    r = await usersRead(w); FACT('U28.3', r.arch)
    const ospSel = `#accArchList .acc-row[data-person="${PID.us9}"] .acc-tap`
    await press(w, ospSel, 'U28-4-osprey-row')
    FACT('U28.4', await w.page.evaluate(() => { const shown = e => e && e.getBoundingClientRect().height > 0; return { cs: document.querySelector('#accArCs')?.value, postIn: [...document.querySelectorAll('#accArchList [id^="accArPostIn"], #accArchList .datebox, #accArchList button')].filter(shown).map(e => (e.id || e.className) + ':' + e.textContent.trim().slice(0, 30)) } }))
    await press(w, '#accArCancel', 'U28-5a-cancel'); await press(w, '#accArchToggle', 'U28-5b-close-fold')
    r = await usersRead(w); FACT('U28.5', { arch: r.arch, people: r.people.length })
    await signOut(w)
    /* 6-7 Kestrel */
    await signIn(w, 'ad9'); await users(w)
    r = await usersRead(w); FACT('U28.6.heads', r.folds.map(f => f.words))
    const u142 = await foldUnit(w, 142)
    await press(w, foldSel(u142), 'U28-6-kes-142')
    r = await usersRead(w); FACT('U28.6', { words: r.folds.map(f => f.words), n: r.folds.find(f => f.unit === u142).rows.length, ace: r.folds.find(f => f.unit === u142).rows.some(x => x.name === 'Ace') })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(200)
    await tap(w, '#accFind', 200); await w.page.keyboard.type('Ace', { delay: 40 }); await sleep(600)
    r = await usersRead(w); await shot(w, 'U28-7-kes-search-ace')
    FACT('U28.7', { people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name).join('/')), noMatch: r.noMatch, restore: await w.page.locator('#accArRestore:visible').count(), arch: r.arch })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
await closeAll()
