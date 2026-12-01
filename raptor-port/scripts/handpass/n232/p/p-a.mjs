// p-a - walker P (chat 232, U5): section A on the phone - U01 (the reads after the world), U03, U04, U05 (Kestrel's rows),
// U06. ONLY=U03,U04 runs a part. node scripts/handpass/n232/p/p-a.mjs (from raptor-port/)
import { fresh, as, H, R, rowIn, sqFold, rowInFold, tp, L, RI, cshot, typeIn, clearFind, tick, clearAll, filterClose, showing, groups, shot, tap, sleep, say, FACT, noteNow, lineBtn, close, signOut, signIn, users, pick, barSq } from './p-walk.mjs'
import { closeAll, results, dump } from './p-lib.mjs'
say('p-a v1')
const ONLY = (process.env.ONLY || 'U01,U03,U04,U05,U06').split(',')
const on = id => ONLY.includes(id)
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const SHUT = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) === 'true') await tap(w, sel, 600) }

if (on('U01')) {
  const w = await fresh('world', 'ad', 142)
  try {
    for (const n of [142, 149, 150]) {
      await pick(w, n); await users(w); await sleep(600)
      await L(w, `U01.${n}.saber`)
      await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
      await shot(w, `U01-3-${n}-saber-top`)
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded().catch(() => {}); await sleep(300)
      await shot(w, `U01-4-${n}-saber-block`)
    }
    for (const [u, sq] of [['ad', null], ['ad2', null], ['us', null], ['ad9', null], ['us9', null], ['mako', null]]) {
      await signOut(w); await signIn(w, u)
      const who = await w.page.evaluate(() => { const shown = e => e && e.getBoundingClientRect().width > 1; const n = [...document.querySelectorAll('.topbar .who, .topbar .user, #userBadge, .drawer-user, .topbar [data-testid="me"]')].find(shown); return n ? n.textContent.replace(/\s+/g, ' ').trim() : null })
      const bar = await barSq(w)
      await tap(w, '#burger', 700)
      const drawer = await w.page.evaluate(() => (document.querySelector('#drawer, .drawer, #drawerNav')?.closest('.drawer, #drawer, aside, nav') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 300))
      await shot(w, `U01-5-signin-${u}`)
      FACT(`U01.signin.${u}`, { who, bar, drawer })
      await w.page.touchscreen.tap(395, 700); await sleep(600)
    }
  } finally { await close(w) }
}

if (on('U03')) {
  let w = await fresh('world', 'ad', 142)
  try {
    await L(w, 'U03.1.142.saber')
    const torch = await w.page.evaluate(() => { const r = [...document.querySelectorAll('#accList .acc-row[data-person]')].find(r => /^Torch/.test(r.textContent.trim())); return r ? { pid: r.dataset.person, words: r.textContent.replace(/\s+/g, ' ').trim() } : null })
    FACT('U03.1.torch', torch)
    if (torch) { await w.page.locator(`#accList .acc-row[data-person="${torch.pid}"]`).scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U03-1-142-torch-tag', [`#accList .acc-row[data-person="${torch.pid}"]`]) }
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300)
    await cshot(w, 'U03-1-142-saber-block', ['#accOthers', '[data-testid="acc-folds"]'])
    FACT('U03.1.groups', await groups(w))
    await tp(w, H.oth, 'U03-2-142-fold-block', 800)
    FACT('U03.2.folded', await groups(w)); await L(w, 'U03.2.folded.lines')
    await cshot(w, 'U03-2-142-folded-crop', ['#accOthers', '[data-testid="acc-folds"]'])
    await tp(w, H.oth, 'U03-2-142-unfold', 800)
    FACT('U03.2.unfolded', await groups(w))
    await tick(w, 'seat:Pilots'); await filterClose(w)
    FACT('U03.3.pilots', { g: await groups(w), showing: await showing(w), filter: await w.page.locator('#accFilter').innerText() })
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300)
    await cshot(w, 'U03-3-142-pilots-block', ['#accOthers'])
    await clearAll(w)
    FACT('U03.3.cleared', { showing: await showing(w), filter: await w.page.locator('#accFilter').innerText() })
    await as(w, 'ad2', 142)
    await L(w, 'U03.1.142.hunter')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300)
    await cshot(w, 'U03-1-142-hunter-block', ['#accOthers', '[data-testid="acc-folds"]'])
    /* 149 by Kestrel */
    await as(w, 'ad9')
    await L(w, 'U03.4.149.kestrel')
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200); await shot(w, 'U03-4-149-kestrel-top')
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U03-4-149-kestrel-block')
    /* every fold once on 149 */
    for (const [k, sel] of [['vo', H.vo], ['oth', H.oth], ['142', await sqFold(w, 142)], ['150', await sqFold(w, 150)]]) {
      await tp(w, sel, `U03-5-149-${k}-1`, 700); const a = await groups(w)
      await tp(w, sel, `U03-5-149-${k}-2`, 700); const b = await groups(w)
      FACT(`U03.5.149.${k}`, { after1: k === 'vo' ? a.vo : k === 'oth' ? a.oth?.open : (await L(w, 'x')).b.filter(s => s.startsWith('fold')), after2: k === 'vo' ? b.vo : b.oth?.open })
    }
    const ppl149 = await w.page.evaluate(() => [...document.querySelectorAll('#accList .acc-row[data-person]')].map(r => r.dataset.person))
    FACT('U03.5.149.people', ppl149)
    /* 150 by Mako */
    await as(w, 'mako')
    await L(w, 'U03.4.150.mako')
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200); await shot(w, 'U03-4-150-mako-top')
    await tp(w, H.vo, 'U03-4-150-viewonly-open', 800)
    FACT('U03.4.150.vo', await groups(w))
    await w.page.locator('#accViewOnly').scrollIntoViewIfNeeded(); await sleep(300)
    await cshot(w, 'U03-4-150-viewonly-crop', ['#accOthers'])
    for (const [k, sel] of [['vo', H.vo], ['oth', H.oth], ['142', await sqFold(w, 142)], ['149', await sqFold(w, 149)]]) {
      await tap(w, sel, 600); const a = (await L(w, `U03.5.150.${k}.a`)).b
      await tap(w, sel, 600); const b = (await L(w, `U03.5.150.${k}.b`)).b
    }
    FACT('U03.5.150.people', await w.page.evaluate(() => [...document.querySelectorAll('#accList .acc-row[data-person]')].map(r => r.dataset.person)))
    const mk = await w.page.evaluate(() => document.querySelector('#accList .acc-row[data-person]')?.dataset.person)
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    await tp(w, `#accList .acc-row[data-person="${mk}"] .acc-tap`, 'U03-6-mako-own-row', 800)
    FACT('U03.6.mako.own', { open: await RI(w, 'U03.6.ri'), note: await noteNow(w) })
    /* 142's folds by Saber */
    await as(w, 'ad', 142)
    for (const [k, sel] of [['oth', H.oth], ['149', await sqFold(w, 149)], ['150', await sqFold(w, 150)]]) {
      await tap(w, sel, 600); await L(w, `U03.5.142.${k}.a`)
      await tap(w, sel, 600); await L(w, `U03.5.142.${k}.b`)
    }
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U04')) {
  const w = await fresh('world', 'ad9')
  try {
    const cell = async (name, tag) => {
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded().catch(() => {}); await sleep(300)
      await OPEN(w, H.vo).catch(() => {})
      const g = await groups(w)
      const rows = await w.page.evaluate(() => [...document.querySelectorAll('#accOthers .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => ({ pid: r.dataset.person, words: r.textContent.replace(/\s+/g, ' ').trim(), dots: r.querySelectorAll('.od-dot, .dot, [class*="dot"]').length, badge: !!r.querySelector('.od-badge, .badge, .acc-badge'), you: /\byou\b/.test(r.textContent), tag: !!r.querySelector('.od-po'), sqn: r.querySelector('.acc-sqn')?.textContent.trim() })))
      FACT(tag, { g, rows, people: await w.page.evaluate(() => [...document.querySelectorAll('#accList .acc-row[data-person]')].map(r => r.dataset.person)) })
      await w.page.locator('#accOthers').scrollIntoViewIfNeeded().catch(() => {}); await sleep(200)
      return cshot(w, name, ['#accOthers'])
    }
    await cell('U04-149-kestrel', 'U04.149.kestrel')
    await as(w, 'ad2', 149); await cell('U04-149-hunter', 'U04.149.hunter')
    const hy = rowIn('prowler', 'oth')
    await tp(w, hy, 'U04-149-hunter-own-press', 800)
    FACT('U04.149.hunter.ownpress', { ri: await RI(w, 'x'), note: await noteNow(w) })
    const f142 = await sqFold(w, 142); await OPEN(w, f142)
    const hf = await rowInFold(w, 'prowler', 142)
    await w.page.locator(hf).scrollIntoViewIfNeeded(); await sleep(300)
    FACT('U04.149.hunter.in142', await w.page.evaluate(sel => { const r = document.querySelector(sel)?.closest('.acc-row'); return r ? r.textContent.replace(/\s+/g, ' ').trim() : null }, hf))
    await tp(w, hf, 'U04-149-hunter-own-in142-press', 800, null)
    FACT('U04.149.hunter.in142.press', { ri: await RI(w, 'x'), note: await noteNow(w) })
    await as(w, 'ad', 149); await cell('U04-149-saber', 'U04.149.saber')
    await tp(w, rowIn('stiff', 'oth'), 'U04-149-saber-own-press', 800)
    FACT('U04.149.saber.ownpress', await RI(w, 'x'))
    await as(w, 'mako'); await cell('U04-150-mako', 'U04.150.mako')
    await as(w, 'ad', 150); await cell('U04-150-saber', 'U04.150.saber')
    await as(w, 'ad', 142); await cell('U04-142-saber', 'U04.142.saber')
    await as(w, 'ad2', 142); await cell('U04-142-hunter', 'U04.142.hunter')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U05')) {
  const w = await fresh('world', 'ad9')
  try {
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300)
    await tp(w, rowIn('prowler', 'oth'), 'U05-1-hunter-open', 900)
    await RI(w, 'U05.1.hunter')
    await cshot(w, 'U05-1-hunter-open-crop', ['#accOtherList .acc-row[data-person="prowler"]'])
    await tap(w, '#accEdCancel', 600)
    await tp(w, rowIn('stiff', 'oth'), 'U05-2-saber-open', 900)
    await RI(w, 'U05.2.saber')
    await cshot(w, 'U05-2-saber-open-crop', ['#accOtherList .acc-row[data-person="stiff"]'])
    const sv = w.page.locator('#accEdSave').filter({ visible: true })
    if (await sv.count()) {
      await tp(w, '#accEdSave', 'U05-2-saber-save-press', 900)
      FACT('U05.2.save', { note: await noteNow(w), still: await RI(w, 'x') })
    } else FACT('U05.2.save', 'no Save drawn')
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 600)
    await OPEN(w, H.vo)
    await tp(w, rowIn('bane', 'vo'), 'U05-3-ranger-open', 900)
    await RI(w, 'U05.3.ranger')
    await cshot(w, 'U05-3-ranger-open-crop', ['#accViewList .acc-row[data-person="bane"]'])
    await tap(w, '#accEdCancel', 600)
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U06')) {
  const w = await fresh('world', 'ad9')
  try {
    const f150 = await sqFold(w, 150); await OPEN(w, f150)
    const mk = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].find(r => /^Mako/.test(r.textContent.trim()))?.dataset.person)
    FACT('U06.mako.pid', mk)
    await tap(w, await rowInFold(w, mk, 150), 700)
    await tap(w, lineBtn(149, 'plan'), 400); await tap(w, '#accEdSave', 1000)
    FACT('U06.setup', { note: await noteNow(w), g: await groups(w) })
    await as(w, 'ad2', 149)
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300)
    await tp(w, rowIn(mk, 'oth'), 'U06-1-hunter-opens-mako', 900)
    await RI(w, 'U06.1')
    await cshot(w, 'U06-1-crop', [`#accOtherList .acc-row[data-person="${mk}"]`])
    await tap(w, '#accEdCancel', 600)
    await OPEN(w, H.vo)
    await tp(w, rowIn('bane', 'vo'), 'U06-2-hunter-opens-ranger', 900)
    await RI(w, 'U06.2')
    const nb = w.page.locator(lineBtn(149, 'none')).first()
    if (await nb.count()) { await tap(w, nb, 400); FACT('U06.2.none.pressed', (await RI(w, 'x'))?.lines) }
    await cshot(w, 'U06-2-crop', ['#accViewList .acc-row[data-person="bane"]'])
    await tap(w, '#accEdCancel', 600)
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    await tp(w, rowIn('osp9', 'people'), 'U06-3-hunter-opens-osprey', 900)
    await RI(w, 'U06.3.osprey')
    await cshot(w, 'U06-3-crop', ['#accList .acc-row[data-person="osp9"]'])
    await tap(w, '#accEdCancel', 600)
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    await tp(w, '#accAddOpen', 'U06-3-add-open', 900)
    FACT('U06.3.add.fields', await w.page.evaluate(() => [...document.querySelectorAll('#admUsers input, #admUsers select')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.id)))
    if (!(await w.page.locator('#accAddRole:visible').count())) { await w.page.locator('#accAddName').tap(); await w.page.keyboard.type('wkrole@mail', { delay: 20 }); await sleep(500) }
    FACT('U06.3.add', await w.page.evaluate(() => { const s = document.querySelector('#accAddRole'); const f = s?.closest('form, .od-add, div'); return { role: s ? [...s.options].map(o => o.textContent.trim() + (o.disabled ? '(off)' : '')) : null, notes: [...(document.querySelector('#accAddRole')?.closest('.od-add, form, section')?.querySelectorAll('p, .adm-note') || [])].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()) } }))
    await w.page.locator('#accAddRole').scrollIntoViewIfNeeded(); await sleep(300)
    await shot(w, 'U06-3-add-role')
    const cx = w.page.locator('#accAddCancel, button:has-text("Cancel")').filter({ visible: true }).first(); await tap(w, cx, 600)
    await tp(w, rowIn('kes9', 'people'), 'U06-4-hunter-opens-kestrel', 900)
    const k = await RI(w, 'U06.4.kestrel')
    const roleSel = (k?.selects || []).find(s => /role/i.test(s)) ? 'select[id*="Role"], select[id*="role"]' : null
    const rs = w.page.locator('#page-admin .acc-edit select').filter({ visible: true }).first()
    if (await rs.count()) {
      await rs.selectOption({ label: 'Member' }).catch(e => say('  select member', String(e).slice(0, 120)))
      await sleep(500)
      await RI(w, 'U06.4.after-member-pick')
      await shot(w, 'U06-4-member-picked')
      if (await w.page.locator('#accEdSave:visible').count()) { await tp(w, '#accEdSave', 'U06-4-save', 900); FACT('U06.4.save', { note: await noteNow(w), ri: await RI(w, 'x') }) }
    } else FACT('U06.4', 'no select on Kestrel\'s row')
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 600)
    FACT('U06.4.kestrel.after', await w.page.evaluate(() => document.querySelector('#accList .acc-row[data-person="kes9"]')?.textContent.replace(/\s+/g, ' ').trim()))
    await as(w, 'ad', 149)
    await tp(w, rowIn('kes9', 'people'), 'U06-5-saber-opens-kestrel', 900)
    const rs2 = w.page.locator('#page-admin .acc-edit select').filter({ visible: true }).first()
    if (await rs2.count()) {
      await rs2.selectOption({ label: 'Member' }).catch(e => say('  select member', String(e).slice(0, 120)))
      await sleep(500); await RI(w, 'U06.5.after-member-pick'); await shot(w, 'U06-5-member-picked')
      if (await w.page.locator('#accEdSave:visible').count()) { await tp(w, '#accEdSave', 'U06-5-save', 900); FACT('U06.5.save', { note: await noteNow(w), ri: await RI(w, 'x') }) }
    }
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 600)
    FACT('U06.5.kestrel.after', await w.page.evaluate(() => document.querySelector('#accList .acc-row[data-person="kes9"]')?.textContent.replace(/\s+/g, ' ').trim()))
    /* 6: Saber ends Mako's Plan */
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300)
    await tap(w, rowIn(mk, 'oth'), 700); await tap(w, lineBtn(149, 'none'), 400); await tap(w, '#accEdSave', 1000)
    FACT('U06.6', { note: await noteNow(w), g: await groups(w) })
    await cshot(w, 'U06-6-block-after', ['#accOthers'])
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}
await closeAll()
dump('p-a.json')
