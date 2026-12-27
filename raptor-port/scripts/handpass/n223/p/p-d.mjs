// p-d - U14 (one Plan holder in two places), U15 (another man's row pressed across folds), U16 (a man with no sign-in),
// U17 (folding the heading over a changed row)
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, lineBtn, foldSel, foldUnit, pick, barSq, PID, boxOf, noteNow, pidOf, inSight, curPage } from './p-lib.mjs'
say('p-d v1')
const WORLD = resolve(TMP, 'world.json')
const only = process.env.ONLY || ''
const fr = r => r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.filter(x => x.open || /Hunter|Ranger|Mako|Bandit/.test(x.name)).map(x => x.name + '|' + x.sub + (x.open ? '(OPEN)' : '')).join('/'))
const opens = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.closest('.acc-row')?.dataset.person + '@' + (e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people')))
const rowLine = async w => { const r = await openRow(w); return r ? { pid: r.pid, at: r.inFold ? 'fold' : 'people', short: r.short, unsaved: r.unsaved, lines: r.lines.map(l => l.sq + ':' + (l.btns.find(b => b.pressed === 'true')?.v)) } : null }
if (!only || only === 'u14') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad9'); await users(w)
    const u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u142), 500)
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, rowSel(PID.ad2, 'people'), 'U14-1a-hunter-people')
    await press(w, lineBtn(149, 'view'), 'U14-1b-view')
    FACT('U14.1', await rowLine(w))
    await press(w, rowSel(PID.ad2, u142), 'U14-2-hunter-fold')
    FACT('U14.2', { row: await rowLine(w), opens: await opens(w), note: await noteNow(w), sight: await inSight(w, '#page-admin .acc-edit') })
    await press(w, lineBtn(149, 'none'), 'U14-3a-none-in-fold')
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, rowSel(PID.ad2, 'people'), 'U14-3b-hunter-people')
    FACT('U14.3', { row: await rowLine(w), opens: await opens(w), note: await noteNow(w) })
    await press(w, '#accEdCancel', 'U14-4-cancel')
    let r = await usersRead(w)
    FACT('U14.4', { opens: await opens(w), people: r.people.find(p => p.pid === PID.ad2)?.sub, fold: fr(r) })
    await press(w, rowSel(PID.ad2, u142), 'U14-5a-fold-row')
    await press(w, lineBtn(149, 'view'), 'U14-5b-view')
    await press(w, '#accEdSave', 'U14-5c-save')
    r = await usersRead(w)
    FACT('U14.5', { note: await noteNow(w), opens: await opens(w), people: r.people.find(p => p.pid === PID.ad2)?.sub ?? '(not on People)', fold: fr(r) })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300); await shot(w, 'U14-5d-top')
    await tap(w, rowSel(PID.ad2, u142), 500); await tap(w, lineBtn(149, 'plan'), 300); await tap(w, '#accEdSave', 800)
    r = await usersRead(w); FACT('U14.6', { note: await noteNow(w), people: r.people.find(p => p.pid === PID.ad2)?.sub, fold: fr(r) })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u15') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad9'); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await tap(w, foldSel(u142), 500); await tap(w, foldSel(u150), 500)
    const mako = (await usersRead(w)).folds.find(f => f.unit === u150).rows[0].pid
    await press(w, rowSel(PID.us, u142), 'U15-1a-ranger')
    await press(w, lineBtn(149, 'none'), 'U15-1b-none')
    await press(w, rowSel(mako, u150), 'U15-2-mako')
    FACT('U15.2', { row: await rowLine(w), opens: await opens(w), note: await noteNow(w) })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, rowSel(PID.us9, 'people'), 'U15-3-osprey')
    const o = await openRow(w)
    FACT('U15.3', { pid: o?.pid, short: o?.short, inputs: o?.inputs, btns: o?.btns?.filter(b => /^acc/.test(b)), opens: await opens(w) })
    await tap(w, '#accEdCancel', 400)
    await press(w, rowSel(PID.us, u142), 'U15-4-ranger-again')
    FACT('U15.4', await rowLine(w))
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u16') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad'); await users(w)
    await press(w, '#accAddOpen', 'U16-0a-saber-add')
    await w.page.fill('#accAddCs', 'Bandit'); await w.page.fill('#accAddIni', 'BD')
    const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/i.test(o.textContent))?.value)
    await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'C'); await sleep(300)
    await shot(w, 'U16-0b-form')
    await press(w, '#accAdd', 'U16-0c-added')
    FACT('U16.setup', { note: await noteNow(w), bandit: await pidOf(w, 'Bandit') })
    const bandit = await pidOf(w, 'Bandit')
    await signOut(w)
    for (const [u, lab] of [['ad9', 'kes'], ['ad2', 'hun']]) {
      await signIn(w, u); if (u !== 'ad9') await pick(w, 149); await users(w)
      const u142 = await foldUnit(w, 142)
      await tap(w, foldSel(u142), 500)
      FACT(`U16.${lab}.short`, (await usersRead(w)).folds.find(f => f.unit === u142).rows.find(x => x.pid === bandit))
      await press(w, rowSel(bandit, u142), `U16-${lab === 'kes' ? 1 : 2}-${lab}-bandit`)
      const o = await openRow(w)
      FACT(`U16.${lab}`, { short: o?.short, notes: o?.notes, btns: o?.btns, lines: o?.lines })
      if (lab === 'hun') {
        await press(w, '#accEdEditOn', 'U16-3-edit-on', 1300)
        const o3 = await openRow(w)
        FACT('U16.3', { bar: await barSq(w), pid: o3?.pid, short: o3?.short, inputs: o3?.inputs, btns: o3?.btns?.filter(b => /^acc/.test(b)), notes: o3?.notes, ring: await w.page.evaluate(() => [...document.querySelectorAll('.acc-ring')].map(e => e.dataset.person)), sight: await inSight(w, '.acc-ring .acc-name') })
        await press(w, '#accEdCancel', 'U16-4-cancel')
        await tap(w, rowSel(bandit, 'people'), 600)
        const o4 = await openRow(w); FACT('U16.4', { inputs: o4?.inputs, btns: o4?.btns?.filter(b => /^acc/.test(b)), sub: (await usersRead(w)).people.find(p => p.pid === bandit)?.sub })
        await tap(w, '#accEdCancel', 400)
      } else await press(w, '#accEdCancel', 'U16-1b-kes-cancel')
      await signOut(w)
    }
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u17') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await tap(w, foldSel(u142), 500)
    await tap(w, rowSel(PID.us, u142), 500); await press(w, lineBtn(149, 'none'), 'U17-0-none')
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    await press(w, foldSel(u150), 'U17-1-press-150')
    let r = await usersRead(w)
    FACT('U17.1', { folds: fr(r), row: await rowLine(w), note: await noteNow(w) })
    await press(w, foldSel(u142), 'U17-2-press-142')
    r = await usersRead(w)
    FACT('U17.2', { folds: fr(r), row: await rowLine(w), note: await noteNow(w) })
    await tap(w, foldSel(u142), 500); await press(w, rowSel(PID.us, u142), 'U17-3-reopen')
    FACT('U17.3', await rowLine(w))
    /* 5 first (unchanged row, heading pressed), then 4 (a pick with the unchanged row open) */
    await press(w, foldSel(u142), 'U17-5-fold-unchanged')
    FACT('U17.5', { folds: fr(await usersRead(w)), row: await rowLine(w), note: await noteNow(w) })
    await tap(w, foldSel(u142), 500); await tap(w, rowSel(PID.us, u142), 500)
    FACT('U17.4pre', await rowLine(w))
    const ok = await pick(w, 142)
    await shot(w, 'U17-4-picked-142')
    FACT('U17.4', { ok, bar: await barSq(w), page: await curPage(w), note: await noteNow(w), blocked: await w.page.evaluate(() => document.body.innerText.match(/Blocked:[^\n]*/)?.[0] ?? null) })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
await closeAll()
