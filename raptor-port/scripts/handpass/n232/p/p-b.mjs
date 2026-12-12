// p-b - walker P (chat 232, U5): sections B and C on the phone - U07, U08, U10, U11. ONLY=U07 runs a part.
// node scripts/handpass/n232/p/p-b.mjs (from raptor-port/)
import { fresh, as, H, rowIn, sqFold, rowInFold, tp, L, RI, cshot, typeIn, clearFind, groups, shot, tap, sleep, say, FACT, noteNow, lineBtn, close, bellLines, bellTap, btnWords, peopleCount, foldsState, users, pick } from './p-walk.mjs'
import { closeAll, dump, inSight } from './p-lib.mjs'
say('p-b v1')
/* a request on the sign-in screen (U4 walk's d-world request(), the phone's presses) */
export async function request(w, mail, pass, sqn, cs, ini, seat) {
  const p = w.page
  await p.waitForSelector('#luser')
  await p.fill('#luser', mail); await p.fill('#lpass', pass); await p.locator('#loginForm button[type=submit]').tap()
  await p.waitForSelector('#accForm', { timeout: 15000 })
  await p.selectOption('#accSqn', { label: sqn })
  await p.fill('#accCs', cs); await p.fill('#accIni', ini); await p.selectOption('#accSeat', { label: seat }); await sleep(200)
  const cats = await p.evaluate(() => [...document.querySelectorAll('#accCat option')].map(o => o.value).filter(v => v)); if (cats.length) await p.selectOption('#accCat', cats[0])
  await p.locator('#accSend').tap(); await sleep(900)
  const said = await p.evaluate(() => document.querySelector('#accessWaiting')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 160) ?? null)
  await p.locator('#accOut').tap(); await p.waitForSelector('#luser', { timeout: 15000 }); await sleep(400)
  say('  request', mail, cs, seat, 'screen:', said)
}
const ONLY = (process.env.ONLY || 'U07,U08,U10,U11').split(',')
const on = id => ONLY.includes(id)
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const SHUT = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) === 'true') await tap(w, sel, 600) }
const state = async (w, tag) => { const s = { people: await peopleCount(w), folds: await foldsState(w), g: await groups(w), note: await noteNow(w), open: (await RI(w, tag + '.row'))?.pid ?? null }; FACT(tag, s); return s }
/* a saved change: press the row (pictured), the line, Save (pictured, the finger's place read after) */
async function change(w, sel, val, name, num = 149) {
  await tp(w, sel, name + '-a-row', 800)
  await tap(w, lineBtn(num, val), 400)
  const y0 = await w.page.evaluate(() => scrollY)
  const sb = await w.page.locator('#accEdSave').filter({ visible: true }).first().boundingBox()
  await tp(w, '#accEdSave', name + '-b-save', 1000)
  const y1 = await w.page.evaluate(() => scrollY)
  const at = sb ? await w.page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('.acc-row')?.querySelector('.acc-name')?.textContent || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) : null }, [sb.x + sb.width / 2, sb.y + sb.height / 2]) : null
  FACT(name + '.finger', { scrollBefore: y0, scrollAfter: y1, underFingerAfter: at })
}

if (on('U07')) {
  for (const run of ['block', 'home']) {
    const w = await fresh('world', 'ad9')
    try {
      const f150 = await sqFold(w, 150), f142 = await sqFold(w, 142)
      await OPEN(w, f150)
      const mk = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].find(r => /^Mako/.test(r.textContent.trim()))?.dataset.person)
      const P = run === 'block'
      const R = `U07-${run}`
      await OPEN(w, f150)
      await change(w, await rowInFold(w, mk, 150), 'view', `${R}-1`)
      const s1 = await state(w, `${R}.1`)
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, `${R}-1-block`, ['#accOthers'])
      /* 2: Mako -> Plan */
      await OPEN(w, H.vo)
      await change(w, P ? rowIn(mk, 'vo') : await rowInFold(w, mk, 150), 'plan', `${R}-2`)
      await state(w, `${R}.2`)
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, `${R}-2-block`, ['#accOthers'])
      /* 3: Mako -> View */
      await change(w, P ? rowIn(mk, 'oth') : await rowInFold(w, mk, 150), 'view', `${R}-3`)
      await state(w, `${R}.3`)
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, `${R}-3-block`, ['#accOthers'])
      /* 4: fold View only; Hunter -> View */
      await SHUT(w, H.vo)
      if (!P) await OPEN(w, f142)
      await change(w, P ? rowIn('prowler', 'oth') : await rowInFold(w, 'prowler', 142), 'view', `${R}-4`)
      await state(w, `${R}.4`)
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, `${R}-4-block`, ['#accOthers'])
      await OPEN(w, H.vo); await state(w, `${R}.4.vo-open`)
      /* 5: Ranger -> None */
      await change(w, P ? rowIn('bane', 'vo') : await rowInFold(w, 'bane', 142), 'none', `${R}-5`)
      await state(w, `${R}.5`)
      await OPEN(w, f142)
      FACT(`${R}.5.ranger-in-142`, await w.page.evaluate(sel => document.querySelector(sel)?.closest('.acc-row')?.textContent.replace(/\s+/g, ' ').trim(), await rowInFold(w, 'bane', 142)))
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, `${R}-5-block`, ['#accOthers'])
      /* 6: Hunter and Mako to None */
      await OPEN(w, H.vo)
      await change(w, P ? rowIn('prowler', 'vo') : await rowInFold(w, 'prowler', 142), 'none', `${R}-6h`)
      await OPEN(w, H.vo).catch(() => {})
      if (!P) await OPEN(w, f150)
      await change(w, P ? rowIn(mk, 'vo') : await rowInFold(w, mk, 150), 'none', `${R}-6m`)
      await state(w, `${R}.6`)
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, `${R}-6-block`, ['#accOthers'])
      /* 7: re-open each saved row -> the saved choice lit */
      await OPEN(w, f142); await OPEN(w, f150)
      for (const [pid, n] of [['prowler', 142], ['bane', 142], [mk, 150]]) {
        await tap(w, await rowInFold(w, pid, n), 700)
        FACT(`${R}.7.${pid}`, (await RI(w, 'x'))?.lines)
        await tap(w, '#accEdCancel', 500)
      }
      say('  errs', JSON.stringify(w.errs))
    } finally { await close(w) }
  }
}

if (on('U08')) {
  /* 1: suspend Ranger, then Hunter */
  let w = await fresh('world', 'ad', 142)
  try {
    const susp = async (pid, tag) => {
      await tap(w, rowIn(pid, 'people'), 700)
      const ri = await RI(w, tag + '.open')
      const b = await btnWords(w, /^Suspend/)
      if (!(await b.count())) { FACT(tag, 'no Suspend'); return }
      await tp(w, b, tag.replace(/\./g, '-'), 900)
      if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
      FACT(tag + '.note', await noteNow(w))
      if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    }
    await susp('bane', 'U08.1.susp-ranger')
    await as(w, 'ad9'); await OPEN(w, H.vo); await state(w, 'U08.1.149.after-ranger')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-1-149-ranger-suspended', ['#accOthers'])
    await as(w, 'mako'); await OPEN(w, H.vo); await state(w, 'U08.1.150.after-ranger')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-1-150-ranger-suspended', ['#accOthers'])
    await as(w, 'ad', 142)
    await susp('prowler', 'U08.1.susp-hunter')
    await as(w, 'ad9'); await OPEN(w, H.vo); await state(w, 'U08.1.149.after-hunter')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-1-149-hunter-suspended', ['#accOthers'])
    await as(w, 'mako'); await OPEN(w, H.vo); await state(w, 'U08.1.150.after-hunter')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-1-150-hunter-suspended', ['#accOthers'])
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
  /* 2-3: archive Ranger, restore him (Post in today) */
  w = await fresh('world', 'ad', 142)
  try {
    await tap(w, rowIn('bane', 'people'), 700)
    await tp(w, '#accEdArchive', 'U08-2-archive-ranger', 900)
    if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
    FACT('U08.2.note', await noteNow(w)); await sleep(2000)
    await as(w, 'ad9'); await state(w, 'U08.2.149')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-2-149-block', ['#accOthers', '[data-testid="acc-folds"]'])
    await typeIn(w, 'rang'); await L(w, 'U08.2.149.rang'); await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200); await shot(w, 'U08-2-149-rang')
    await clearFind(w)
    await as(w, 'mako'); await state(w, 'U08.2.150')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-2-150-block', ['#accOthers'])
    await as(w, 'ad', 142)
    await OPEN(w, '#accArchToggle')
    await tap(w, '#accArchList .acc-row[data-person="bane"] .acc-tap', 700)
    FACT('U08.3.postin-box', await w.page.evaluate(() => { const b = document.querySelector('#accArPostIn'); return b ? (b.getAttribute('data-value') || b.textContent.trim()) : null }))
    await shot(w, 'U08-3-restore-form')
    await tp(w, '#accArRestore', 'U08-3-restore', 1200)
    if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
    FACT('U08.3.note', await noteNow(w)); await sleep(2000)
    await tap(w, rowIn('bane', 'people'), 700); await RI(w, 'U08.3.ranger-row'); await shot(w, 'U08-3-ranger-row-after-restore'); await tap(w, '#accEdCancel', 500)
    await as(w, 'ad9'); await state(w, 'U08.3.149')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
  /* 4-5: Hunter made a Member, then an Admin again */
  w = await fresh('world', 'ad', 142)
  try {
    const role = async (label, tag) => {
      await tap(w, rowIn('prowler', 'people'), 700)
      await w.page.locator('#accEdRole').selectOption({ label }).catch(e => say('  role', String(e).slice(0, 100)))
      await sleep(400); await RI(w, tag + '.picked')
      await tp(w, '#accEdSave', tag.replace(/\./g, '-'), 1000)
      if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
      FACT(tag + '.note', await noteNow(w))
    }
    await role('Member', 'U08.4.member')
    await as(w, 'ad9'); await state(w, 'U08.4.149')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U08-4-149-block', ['#accOthers'])
    const bl = await bellLines(w); FACT('U08.4.bell', bl); await shot(w, 'U08-4-bell')
    const t = await bellTap(w, /made a member/, 'U08-4-bell-tap')
    FACT('U08.4.bell.tapped', { t, page: await w.page.evaluate(() => window.CURPAGE), lines: (await L(w, 'U08.4.after-tap')).b.filter(s => /RING|h4|fold/.test(s)) })
    await as(w, 'mako'); await OPEN(w, H.vo); await state(w, 'U08.4.150')
    await as(w, 'ad', 142)
    await role('Admin', 'U08.5.admin')
    await tap(w, rowIn('prowler', 'people'), 700); await RI(w, 'U08.5.hunter-row'); await shot(w, 'U08-5-hunter-row'); await tap(w, '#accEdCancel', 500)
    await as(w, 'ad9'); await state(w, 'U08.5.149')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U10')) {
  const w = await fresh('world', 'ad9')
  try {
    await OPEN(w, H.vo)
    /* 1 */
    await tap(w, rowIn('bane', 'vo'), 700); await tap(w, lineBtn(149, 'none'), 400)
    await RI(w, 'U10.1.picked')
    await tp(w, H.vo, 'U10-1-fold-vo', 800)
    await state(w, 'U10.1.folded')
    await tp(w, H.vo, 'U10-1-reopen-vo', 800)
    await state(w, 'U10.1.reopened')
    await tap(w, rowIn('bane', 'vo'), 700); FACT('U10.1.ranger-lines', (await RI(w, 'x'))?.lines); await tap(w, '#accEdCancel', 500)
    /* 2 */
    await tap(w, rowIn('bane', 'vo'), 700); await tap(w, lineBtn(149, 'none'), 400)
    await tp(w, H.oth, 'U10-2-fold-block', 800); await state(w, 'U10.2.folded')
    await tp(w, H.oth, 'U10-2-unfold-block', 800); await state(w, 'U10.2.unfolded')
    /* 3 */
    await tap(w, rowIn('bane', 'vo'), 700)
    await tp(w, H.vo, 'U10-3-fold-vo-unchanged', 800); await state(w, 'U10.3')
    await OPEN(w, H.vo)
    /* 4 */
    await tap(w, rowIn('prowler', 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await tp(w, H.oth, 'U10-4-fold-block-hunter', 800); await state(w, 'U10.4.folded')
    await OPEN(w, H.oth)
    await tap(w, rowIn('prowler', 'oth'), 700); FACT('U10.4.hunter-lines', (await RI(w, 'x'))?.lines); await tap(w, '#accEdCancel', 500)
    /* 5 */
    const f142 = await sqFold(w, 142); await OPEN(w, f142)
    await tap(w, await rowInFold(w, 'prowler', 142), 700); await tap(w, lineBtn(149, 'view'), 400)
    await tp(w, f142, 'U10-5-fold-142', 800); await state(w, 'U10.5.folded')
    await OPEN(w, f142); await tap(w, await rowInFold(w, 'prowler', 142), 700); FACT('U10.5.hunter-lines', (await RI(w, 'x'))?.lines); await tap(w, '#accEdCancel', 500)
    await SHUT(w, f142)
    /* 6 */
    await OPEN(w, H.vo)
    await typeIn(w, 'rang'); await tap(w, rowIn('bane', 'vo'), 700); await tap(w, lineBtn(149, 'none'), 400)
    await RI(w, 'U10.6.picked')
    await tp(w, H.vo, 'U10-6-fold-vo-in-search', 800); await state(w, 'U10.6.folded-in-search')
    const how = await clearFind(w); FACT('U10.6.clear-by', how)
    await state(w, 'U10.6.cleared')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U10-6-after-clear', ['#accOthers'])
    await OPEN(w, H.vo); await tap(w, rowIn('bane', 'vo'), 700); FACT('U10.6.ranger-lines', (await RI(w, 'x'))?.lines); await tap(w, '#accEdCancel', 500)
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U11')) {
  const w = await fresh('fourc', 'ad9')
  try {
    await OPEN(w, H.vo); const f142 = await sqFold(w, 142); await OPEN(w, f142)
    const one = async tag => { const n = await w.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.closest('.acc-row')?.dataset.person + '@' + (e.closest('[id^="acc"]')?.id || e.closest('[data-unit]')?.dataset.unit))); FACT(tag, n); return n }
    /* 1 */
    await tap(w, rowIn('prowler', 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await tp(w, await rowInFold(w, 'prowler', 142), 'U11-1-hunter-142', 800)
    await one('U11.1.open'); FACT('U11.1.lines', (await RI(w, 'x'))?.lines)
    await tap(w, lineBtn(149, 'view'), 400)
    await tp(w, rowIn('prowler', 'oth'), 'U11-1-hunter-block', 800)
    await one('U11.1.rev.open'); FACT('U11.1.rev.lines', (await RI(w, 'x'))?.lines)
    await tap(w, '#accEdCancel', 500)
    /* 2 */
    await tap(w, rowIn('bane', 'vo'), 700); await tap(w, lineBtn(149, 'none'), 400)
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    await tp(w, rowIn('osp9', 'people'), 'U11-2-osprey', 800); await one('U11.2.open')
    await tap(w, rowIn('bane', 'vo'), 700); FACT('U11.2.ranger-lines', (await RI(w, 'x'))?.lines)
    /* 3 */
    for (const [k, sel] of [['heron', rowIn('her9', 'inc')], ['raven', rowIn('rav9', 'out')], ['hunter', rowIn('prowler', 'oth')], ['outlaw', null]]) {
      let s = sel
      if (!s) { const pid = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].find(r => /^Outlaw/.test(r.textContent.trim()))?.dataset.person); s = await rowInFold(w, pid, 142) }
      await tp(w, s, `U11-3-${k}`, 800); await one(`U11.3.${k}`)
    }
    await tap(w, '#accEdCancel', 500)
    /* 4: Archived, Condor */
    await OPEN(w, '#accArchToggle')
    await tap(w, rowIn('prowler', 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await tp(w, '#accArchList .acc-row[data-person="con9"] .acc-tap', 'U11-4-condor', 800)
    await one('U11.4.open'); await RI(w, 'U11.4.ri')
    await tap(w, rowIn('prowler', 'oth'), 700); FACT('U11.4.hunter-lines', (await RI(w, 'x'))?.lines)
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    if (await w.page.locator('#accArCancel:visible').count()) await tap(w, '#accArCancel', 500)
    /* 6: a row changed, then "+ Add a person" */
    await tap(w, rowIn('prowler', 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    await tp(w, '#accAddOpen', 'U11-6-add-open', 900)
    await one('U11.6.open'); FACT('U11.6.note', await noteNow(w)); FACT('U11.6.add-form', await w.page.locator('#accAddCs').isVisible().catch(() => false))
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U11-6-block-after-add')
    if (await w.page.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 500)
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
  /* 5: a request waiting; with Hunter's row changed open "Give access" */
  const w2 = await fresh('fourc', 'ad9')
  try {
    const { signOut, signIn } = await import('./p-lib.mjs')
    await signOut(w2)
    await request(w2, 'nova@mail', 'n1', '149', 'Nova', 'NV', 'Pilot')
    await signIn(w2, 'ad9'); await users(w2); await sleep(700)
    await L(w2, 'U11.5.with-request')
    await tap(w2, rowIn('prowler', 'oth'), 700); await tap(w2, lineBtn(149, 'view'), 400)
    await w2.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    const ga = w2.page.locator('#admUsers button').filter({ visible: true }).filter({ hasText: /^Give access$/ }).first()
    await tp(w2, ga, 'U11-5-give-access', 900)
    FACT('U11.5.after', { note: await noteNow(w2), openRows: await w2.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.closest('.acc-row')?.dataset.person)), form: await w2.page.evaluate(() => [...document.querySelectorAll('#admUsers form, #admUsers [data-req], #admUsers .od-req')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200))) })
    await w2.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await shot(w2, 'U11-5-block-after-give-access')
    const cx = w2.page.locator('#admUsers button').filter({ visible: true }).filter({ hasText: /^Cancel$/ }).first(); if (await cx.count()) await tap(w2, cx, 500)
    await tap(w2, rowIn('prowler', 'oth'), 700); FACT('U11.5.hunter-lines', (await RI(w2, 'x'))?.lines)
  } finally { await close(w2) }
}
await closeAll()
dump('p-b.json')
