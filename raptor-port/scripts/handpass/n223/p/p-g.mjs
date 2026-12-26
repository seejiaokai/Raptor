// p-g - U30 (a Plan line on the bell lands in the man's fold), U31 (made a master admin lands; archived / deleted open nothing)
import { resolve } from 'node:path'
import { writeFileSync, existsSync } from 'node:fs'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, pressAt, shot, rowSel, lineBtn, foldSel, foldUnit, pick, barSq, PID, boxOf, noteNow, pidOf, inSight, curPage, go, loc } from './p-lib.mjs'
say('p-g v1')
const WORLD = resolve(TMP, 'world.json')
const only = process.env.ONLY || ''
const bellBtn = '.bellbtn'
const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => ({ id: e.dataset.testid, unread: e.classList.contains('unread'), t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) })))
const bellShow = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent.trim() + ':' + b.getAttribute('aria-pressed')))
const bellOpen = w => w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count()
async function openBell(w, name) { if (!(await bellOpen(w))) await press(w, bellBtn, name, 700) }
const state = async w => { const r = await usersRead(w); return { bar: await barSq(w), page: await curPage(w), bell: await bellOpen(w), head: r.head, people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.open), ring: await w.page.evaluate(() => [...document.querySelectorAll('.acc-ring')].map(e => e.dataset.person + '@' + (e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people'))), sight: await inSight(w, '.acc-ring .acc-name'), note: await noteNow(w) } }
async function giveMako(w, v) {
  await users(w); const u150 = await foldUnit(w, 150)
  const r = await usersRead(w)
  const mk = r.people.find(p => /^Mako/.test(p.name))
  if (mk) await tap(w, rowSel(mk.pid, 'people'), 500)
  else { if (!r.folds.find(f => f.unit === u150)?.open) await tap(w, foldSel(u150), 400); const pid = (await usersRead(w)).folds.find(f => f.unit === u150).rows.find(x => x.name === 'Mako').pid; await tap(w, rowSel(pid, u150), 500) }
  await tap(w, lineBtn(149, v), 300); await tap(w, '#accEdSave', 800)
  return noteNow(w)
}
if (!only || only === 'u30') {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad9')
    FACT('U30.give', await giveMako(w, 'plan')); FACT('U30.end', await giveMako(w, 'none'))
    await signOut(w)
    await signIn(w, 'ad'); await go(w, 'viewsched')
    await openBell(w, 'U30-0a-bell')
    FACT('U30.bell0', { show: await bellShow(w), lines: await bellLines(w) })
    /* 149's lines switched on in his bell, if they are not */
    const off149 = w.page.locator('[data-testid="bell-show"] button', { hasText: /^149$/ })
    if (await off149.count() && (await off149.getAttribute('aria-pressed')) !== 'true') { await press(w, off149, 'U30-0b-show-149'); }
    const lines = await bellLines(w)
    FACT('U30.bell1', { show: await bellShow(w), lines })
    await shot(w, 'U30-0c-bell-list')
    const given = lines.find(l => /Mako/.test(l.t) && /given|gave/i.test(l.t) && /Plan/.test(l.t)), ended = lines.find(l => /Mako/.test(l.t) && /ended|end/i.test(l.t))
    FACT('U30.lines', { given, ended })
    if (given) {
      await press(w, `[data-testid="${given.id}"]`, 'U30-1-tap-given', 1400)
      FACT('U30.1', await state(w))
      await openBell(w, 'U30-1b-bell-again'); FACT('U30.1read', (await bellLines(w)).find(l => l.id === given.id))
      if (ended) {
        await press(w, `[data-testid="${ended.id}"]`, 'U30-2-tap-ended', 1400)
        FACT('U30.2', await state(w))
        /* 3a: the same line, fold already open */
        await openBell(w, 'U30-3a0-bell'); await press(w, `[data-testid="${ended.id}"]`, 'U30-3a-again-open', 1400)
        FACT('U30.3a', await state(w))
        /* 3b: fold closed by hand */
        const u150 = await foldUnit(w, 150); await tap(w, foldSel(u150), 500)
        FACT('U30.3b.pre', (await usersRead(w)).folds.map(f => f.words + ':' + f.open))
        await openBell(w, 'U30-3b0-bell'); await press(w, `[data-testid="${ended.id}"]`, 'U30-3b-again-closed', 1400)
        FACT('U30.3b', await state(w))
        /* 4 */
        const rp = (await state(w)).ring[0]?.split('@')
        if (rp) { await press(w, rowSel(rp[0], u150), 'U30-4-open-ringed'); FACT('U30.4', await openRow(w)) }
      }
    }
  } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
}
/* U31: a shared start - Mako holds Plan of 149 (Kestrel's presses), 150 has a second admin (Jackal, Saber's presses) */
const W31 = resolve(TMP, 'world-u31.json')
if ((!only || only === 'u31') && (!existsSync(W31) || process.env.FRESH)) {
  const w = await world({ state: WORLD })
  try {
    await signIn(w, 'ad9'); FACT('U31.setup.plan', await giveMako(w, 'plan')); await signOut(w)
    await signIn(w, 'ad'); await pick(w, 150); await users(w)
    await tap(w, '#accAddOpen', 600)
    await w.page.fill('#accAddCs', 'Jackal'); await w.page.fill('#accAddIni', 'JK')
    const sv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^WSO/i.test(o.textContent))?.value)
    await w.page.selectOption('#accAddSeat', sv); await w.page.selectOption('#accAddCat', 'C')
    await w.page.fill('#accAddName', 'jackal'); await sleep(300); await w.page.selectOption('#accAddRole', { label: 'Admin' })
    await tap(w, '#accAdd', 1000); FACT('U31.setup.jackal', await noteNow(w))
    await pick(w, 142); await signOut(w)
    writeFileSync(W31, JSON.stringify(await w.ctx.storageState()))
  } finally { await close(w) }
}
if (!only || only === 'u31') {
  for (const v of (process.env.V || 'a,b,c,d').split(',')) {
    const w = await world({ state: W31 })
    try {
      await signIn(w, 'ad')
      if (v === 'd') { await users(w); await tap(w, rowSel(PID.ad2, 'people'), 500); await w.page.selectOption('#accEdRole', { label: 'Member' }); await sleep(300); await press(w, '#accEdSave', 'U31-d-0-hunter-member', 1000) }
      else {
        await pick(w, 150); await users(w)
        const mk = await pidOf(w, 'Mako'); await tap(w, rowSel(mk, 'people'), 500)
        if (v === 'a') { await w.page.selectOption('#accEdRole', { label: 'Master admin' }); await sleep(300); await press(w, '#accEdSave', 'U31-a-0-master', 1000) }
        if (v === 'b') await press(w, '#accEdArchive', 'U31-b-0-archive', 1000)
        if (v === 'c') { await tap(w, '#accEdDel', 500); await shot(w, 'U31-c-0a-armed'); await press(w, '#accEdDel', 'U31-c-0-delete', 1000) }
      }
      FACT(`U31.${v}.setup`, { note: await noteNow(w), row: await openRow(w) })
      await signOut(w)
      for (const who of ['ad9', 'ad']) {
        await signIn(w, who); await go(w, 'viewsched')
        await openBell(w, `U31-${v}-1-${who}-bell`)
        const s149 = w.page.locator('[data-testid="bell-show"] button', { hasText: /^149$/ })
        if (await s149.count() && (await s149.getAttribute('aria-pressed')) !== 'true') await tap(w, s149, 500)
        const lines = await bellLines(w)
        FACT(`U31.${v}.${who}.lines`, lines)
        const pickLine = lines.find(l => (v === 'd' ? /Hunter/ : /Mako/).test(l.t) && !/Plan of 149 given/.test(l.t))
        if (!pickLine) { FACT(`U31.${v}.${who}`, 'no line for him'); await signOut(w); continue }
        await shot(w, `U31-${v}-1-${who}-lines`)
        await press(w, `[data-testid="${pickLine.id}"]`, `U31-${v}-2-${who}-tap`, 1400)
        const st = await state(w)
        FACT(`U31.${v}.${who}`, { line: pickLine.t, ...st, arch: (await usersRead(w)).arch })
        if (st.ring[0]) { const [pid, at] = st.ring[0].split('@'); const u = at === 'fold' ? await w.page.evaluate(p => document.querySelector(`.acc-ring`)?.closest('[data-unit]')?.dataset.unit, pid) : 'people'; await press(w, rowSel(pid, u), `U31-${v}-3-${who}-open`); FACT(`U31.${v}.${who}.row`, await openRow(w)); if (await openRow(w)) await tap(w, '#accEdCancel', 300) }
        if (v === 'b' || v === 'c') {
          if (await curPage(w) !== 'admin' || await barSq(w) !== '149TALON') { if (!(await barSq(w))?.startsWith('149')) await pick(w, 149); await users(w) }
          await w.page.fill('#accFind', 'Mako'); await sleep(500)
          const r = await usersRead(w)
          FACT(`U31.${v}.${who}.search149`, { bar: await barSq(w), people: r.people.map(p => p.name), folds: r.folds.map(f => f.words + ':' + f.rows.map(x => x.name).join('/')), arch: r.arch })
          if (r.arch && !r.arch.open) { await tap(w, '#accArchToggle', 400); FACT(`U31.${v}.${who}.arch149`, (await usersRead(w)).arch) }
          await w.page.fill('#accFind', ''); await sleep(300)
        }
        await signOut(w)
      }
    } finally { say('errs', JSON.stringify(w.errs)); await close(w) }
  }
}
await closeAll()
