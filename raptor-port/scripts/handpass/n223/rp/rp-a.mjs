// rp-a - re-walk item 5 (what fault A's fix may have broken): U14 (Kestrel; one Plan holder in two places, one open row;
// saving View from the fold leaves him on People), U13 (Hunter; a Plan holder may give View, never Plan; the sign-in box),
// U17 (Hunter; folding the heading over a changed row = Cancel). Steps copied from n223/p/p-d.mjs and p-c.mjs. Each in a
// fresh world. ONLY=u14|u13|u17.
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, lineBtn, foldSel, foldUnit, pick, barSq, PID, noteNow, inSight, curPage } from './rp-lib.mjs'
say('rp-a v1')
const WORLD = resolve(TMP, 'world.json')
const only = process.env.ONLY || ''
const fr = r => r.folds.map(f => f.words + ':' + (f.open ? 'OPEN' : 'closed') + ':' + f.rows.filter(x => x.open || /Hunter|Ranger|Mako/.test(x.name)).map(x => x.name + '|' + x.sub + (x.open ? '(OPEN)' : '')).join('/'))
const opens = w => w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.closest('.acc-row')?.dataset.person + '@' + (e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people')))
const rowLine = async w => { const r = await openRow(w); return r ? { pid: r.pid, at: r.inFold ? 'fold' : 'people', short: r.short, unsaved: r.unsaved, lines: r.lines.map(l => l.sq + ':' + (l.btns.find(b => b.pressed === 'true')?.v) + (l.btns.filter(b => b.disabled).length ? ' greyed:' + l.btns.filter(b => b.disabled).map(b => b.v).join(',') : '')), notes: r.notes } : null }
const centre = (w, sel) => w.page.evaluate(sel => document.querySelector(sel)?.scrollIntoView({ block: 'center' }), sel).then(() => sleep(300))
if (!only || only === 'u14') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad9'); await users(w)
    const u142 = await foldUnit(w, 142)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    await press(w, foldSel(u142), 'U14-0-open-142')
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
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300); await shot(w, 'U14-5d-top-people')
    await centre(w, `#page-admin [data-testid="acc-folds"] .acc-row[data-person="${PID.ad2}"]`); await shot(w, 'U14-5e-fold-hunter')
    /* 6: Plan given back, from the fold */
    await press(w, rowSel(PID.ad2, u142), 'U14-6a-fold-row')
    await press(w, lineBtn(149, 'plan'), 'U14-6b-plan')
    await press(w, '#accEdSave', 'U14-6c-save')
    r = await usersRead(w); FACT('U14.6', { note: await noteNow(w), opens: await opens(w), people: r.people.find(p => p.pid === PID.ad2)?.sub ?? '(not on People)', fold: fr(r) })
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300); await shot(w, 'U14-6d-top-people')
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u13') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    await press(w, foldSel(u150), 'U13-1a-open-150')
    const makoPid = (await usersRead(w)).folds.find(f => f.unit === u150)?.rows[0]?.pid
    await press(w, rowSel(makoPid, u150), 'U13-1b-open-mako')
    FACT('U13.1', await rowLine(w))
    await pressAt(w, lineBtn(149, 'plan'), 'U13-2-press-plan')
    FACT('U13.2', await rowLine(w))
    await press(w, lineBtn(149, 'view'), 'U13-3a-view'); await press(w, '#accEdSave', 'U13-3b-save')
    FACT('U13.3save', { note: await noteNow(w), folds: fr(await usersRead(w)) })
    await press(w, rowSel(makoPid, u150), 'U13-3c-reopen'); FACT('U13.3', await rowLine(w)); await press(w, '#accEdCancel', 'U13-3d-cancel')
    await press(w, foldSel(u142), 'U13-4a-open-142')
    await press(w, rowSel(PID.us, u142), 'U13-4b-ranger'); FACT('U13.4', await rowLine(w)); await press(w, '#accEdCancel', 'U13-4c-cancel')
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, rowSel(PID.ad9, 'people'), 'U13-5-kestrel-whole')
    FACT('U13.5', await rowLine(w))
    FACT('U13.5.name', await w.page.evaluate(() => { const i = document.querySelector('#accEdName'); return i ? { v: i.value, dis: i.disabled, ro: i.readOnly, note: (document.querySelector('#accEdNameNote')?.textContent || '').trim() } : null }))
    await press(w, '#accEdCancel', 'U13-6-cancel')
    FACT('U13.6', { note: await noteNow(w), row: await rowLine(w), kes: (await usersRead(w)).people.find(p => p.pid === PID.ad9)?.sub })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
if (!only || only === 'u17') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad2'); await pick(w, 149); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    await press(w, foldSel(u142), 'U17-0a-open-142')
    await press(w, rowSel(PID.us, u142), 'U17-0b-open-ranger'); await press(w, lineBtn(149, 'none'), 'U17-0c-none')
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(300)
    await press(w, foldSel(u150), 'U17-1-press-150')
    let r = await usersRead(w)
    FACT('U17.1', { folds: fr(r), row: await rowLine(w), note: await noteNow(w) })
    await press(w, foldSel(u142), 'U17-2-press-142')
    r = await usersRead(w)
    FACT('U17.2', { folds: fr(r), row: await rowLine(w), note: await noteNow(w) })
    await sleep(1200); FACT('U17.2later', { note: await noteNow(w) })
    await press(w, foldSel(u142), 'U17-3a-open-142'); await press(w, rowSel(PID.us, u142), 'U17-3b-reopen')
    FACT('U17.3', await rowLine(w))
    await press(w, foldSel(u142), 'U17-5-fold-unchanged')
    FACT('U17.5', { folds: fr(await usersRead(w)), row: await rowLine(w), note: await noteNow(w) })
    await press(w, foldSel(u142), 'U17-4a-open-142'); await press(w, rowSel(PID.us, u142), 'U17-4b-open-ranger')
    FACT('U17.4pre', await rowLine(w))
    const ok = await pick(w, 142)
    await shot(w, 'U17-4c-picked-142')
    FACT('U17.4', { ok, bar: await barSq(w), page: await curPage(w), note: await noteNow(w), blocked: await w.page.evaluate(() => document.body.innerText.match(/Blocked:[^\n]*/)?.[0] ?? null) })
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
await closeAll()
