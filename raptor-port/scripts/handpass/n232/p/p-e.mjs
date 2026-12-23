// p-e - walker P (chat 232, U5): sections I, J and N on the phone - U34, U35, U36, U37, U51, U52. ONLY=U34 runs a part.
// node scripts/handpass/n232/p/p-e.mjs (from raptor-port/)
import { fresh, as, H, rowIn, sqFold, rowInFold, tp, L, RI, cshot, typeIn, clearFind, groups, shot, tap, sleep, say, FACT, noteNow, lineBtn, close, peopleCount, foldsState, filterOpen, filterClose, showing, ticks, clearAll, users, pick, bellLines, bellTap, btnWords } from './p-walk.mjs'
import { closeAll, dump, loc, go as goPage, signOut, signIn } from './p-lib.mjs'
say('p-e v1')
const ONLY = (process.env.ONLY || 'U34,U35,U36,U37,U51,U52').split(',')
const on = id => ONLY.includes(id)
const OPEN = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) !== 'true') await tap(w, sel, 600) }
const SHUT = async (w, sel) => { if ((await w.page.getAttribute(sel, 'aria-expanded')) === 'true') await tap(w, sel, 600) }
const top0 = async w => { await w.page.evaluate(() => scrollTo(0, 0)); await sleep(250) }
const S = async (w, tag) => { const r = { page: await w.page.evaluate(() => window.CURPAGE), bar: await w.page.evaluate(() => document.querySelector('.topbar .mark')?.textContent.replace(/\s+/g, ' ').trim()), find: await w.page.inputValue('#accFind').catch(() => null), people: await peopleCount(w), showing: await showing(w), folds: await foldsState(w), g: await groups(w), open: (await RI(w, 'x'))?.pid ?? null, note: await noteNow(w) }; const l = await L(w, tag + '.L'); FACT(tag, r); return { ...r, L: l.b } }
async function tickBy(w, re) { await filterOpen(w); const b = w.page.locator('[data-ftick]').filter({ visible: true }).filter({ hasText: re }).first(); if (!(await b.count())) { say('  no tick', String(re)); return false } await tap(w, b, 500); return true }
/* the ringed row, and whether it is in sight (not under the top bar, not below the screen) */
const ringed = w => w.page.evaluate(() => {
  const r = [...document.querySelectorAll('#admUsers .acc-row.acc-ring, #admUsers .acc-ring')].find(e => e.getBoundingClientRect().height > 1)
  if (!r) return null
  const b = r.getBoundingClientRect(), bar = document.querySelector('.topbar')?.getBoundingClientRect()
  const grp = r.closest('.od-grp, .od-arch, [data-unit]')?.getBoundingClientRect()
  return { pid: r.dataset.person, in: r.closest('[id^="acc"]')?.id || r.closest('[data-unit]')?.dataset.unit, top: Math.round(b.top), bottom: Math.round(b.bottom), barBottom: bar ? Math.round(bar.bottom) : null, vh: innerHeight, inSight: b.top >= (bar ? bar.bottom : 0) && b.bottom <= innerHeight, open: !!r.querySelector('.acc-edit'), grpLeft: grp ? Math.round(grp.left) : null, left: Math.round(b.left), right: Math.round(b.right), grpRight: grp ? Math.round(grp.right) : null, outline: getComputedStyle(r).outlineStyle + ' ' + getComputedStyle(r).outlineWidth + ' ' + getComputedStyle(r).boxShadow.slice(0, 60) }
})

if (on('U34')) {
  const w = await fresh('u34', 'ad', 142)
  try {
    await S(w, 'U34.1'); await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U34-1-142-outgoing', ['#accOutgoing'])
    await as(w, 'ad2', 142)
    await w.page.locator('#accOutgoing').scrollIntoViewIfNeeded(); await sleep(300)
    await tp(w, rowIn('prowler', 'out'), 'U34-2-hunter-own-row', 700); await S(w, 'U34.2')
    await as(w, 'ad9')
    const f142 = await sqFold(w, 142); await OPEN(w, f142)
    await S(w, 'U34.3')
    FACT('U34.3.hunter-rows', await w.page.evaluate(() => [...document.querySelectorAll('#admUsers .acc-row[data-person="prowler"]')].filter(r => r.getBoundingClientRect().height > 1).map(r => ({ in: r.closest('[id^="acc"]')?.id || r.closest('[data-unit]')?.dataset.unit, words: r.textContent.replace(/\s+/g, ' ').trim(), tag: !!r.querySelector('.od-po') }))))
    await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, 'U34-3-149-block', ['#accOthers'])
    await SHUT(w, f142)
    await typeIn(w, 'hun'); await top0(w); await S(w, 'U34.4.hun'); await shot(w, 'U34-4-hun')
    await tap(w, rowIn('prowler', 'oth'), 700); await RI(w, 'U34.4.open'); await cshot(w, 'U34-4-open', ['#accOtherList .acc-row[data-person="prowler"]'])
    await tap(w, '#accEdCancel', 500)
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

async function saberSets(w, pid, where, val) {
  /* Saber on 149: the man's row wherever 149's page stands him */
  await pick(w, 149); await users(w); await sleep(500)
  for (const h of [H.oth, H.vo]) await OPEN(w, h).catch(() => {})
  let sel = `#admUsers .acc-row[data-person="${pid}"] .acc-tap`
  if (!(await w.page.locator(sel).filter({ visible: true }).count())) { const f = await sqFold(w, where); await OPEN(w, f); sel = await rowInFold(w, pid, where) }
  await tap(w, sel, 700); await tap(w, lineBtn(149, val), 400); await tap(w, '#accEdSave', 1000)
  FACT('saberSets.' + pid + '.' + val, await noteNow(w))
}

if (on('U35')) {
  const w = await fresh('world', 'ad', 149)
  try {
    await saberSets(w, 'prowler', 142, 'none')
    await saberSets(w, 'prowler', 142, 'plan')
    await as(w, 'ad2', 142); FACT('U35.0.hunter-bell', await bellLines(w)); await shot(w, 'U35-0-hunter-bell')
    await as(w, 'ad9')
    FACT('U35.0.kestrel-bell', await bellLines(w)); await shot(w, 'U35-0-kestrel-bell')
    await tap(w, '#notifyBell', 500)
    /* 1 */
    await SHUT(w, H.vo); await SHUT(w, H.oth); await typeIn(w, 'zzqq'); await tickBy(w, /Personnel/); await filterClose(w)
    await S(w, 'U35.1.before')
    const t1 = await bellTap(w, /Given Plan of 149/, 'U35-1-tap-given')
    FACT('U35.1.line', t1)
    await sleep(200); FACT('U35.1.ring', await ringed(w)); await shot(w, 'U35-1-landed')
    await S(w, 'U35.1.landed'); FACT('U35.1.ticks', (await ticks(w)).filter(t => t.endsWith('*')))
    await sleep(4000); FACT('U35.1.ring-later', await ringed(w)); await S(w, 'U35.1.faded')
    await typeIn(w, 'hun'); await clearFind(w); await S(w, 'U35.1.search-cleared')
    /* 2 */
    await as(w, 'ad', 149); await saberSets(w, 'prowler', 142, 'view')
    await as(w, 'ad9'); FACT('U35.2.bell', await bellLines(w)); await tap(w, '#notifyBell', 500)
    await SHUT(w, H.vo); await SHUT(w, H.oth)
    const t2 = await bellTap(w, /Plan of 149 ended/, 'U35-2-tap-ended')
    FACT('U35.2.line', t2); FACT('U35.2.ring', await ringed(w)); await S(w, 'U35.2.landed')
    /* 3: Saber ends Hunter's right; the same line tapped */
    await as(w, 'ad', 149); await saberSets(w, 'prowler', 142, 'none')
    await as(w, 'ad9'); FACT('U35.3.bell', await bellLines(w)); await tap(w, '#notifyBell', 500)
    const t3 = await bellTap(w, /Plan of 149 ended/, 'U35-3-tap-same-line')
    FACT('U35.3.line', t3); FACT('U35.3.ring', await ringed(w)); await S(w, 'U35.3.landed')
    /* 5: Saber gives Mako Plan of 149; Hunter (142 picked) taps it with a row of his open and changed */
    await as(w, 'ad', 149); await saberSets(w, 'prowler', 142, 'plan')
    const f150 = await sqFold(w, 150); await OPEN(w, f150)
    const mk = await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].find(r => /^Mako/.test(r.textContent.trim()))?.dataset.person)
    await tap(w, await rowInFold(w, mk, 150), 700); await tap(w, lineBtn(149, 'plan'), 400); await tap(w, '#accEdSave', 1000)
    await as(w, 'ad2', 142)
    FACT('U35.5.hunter-bell', await bellLines(w)); await tap(w, '#notifyBell', 500)
    await tap(w, rowIn('bane', 'people'), 700); await tap(w, lineBtn(149, 'none'), 400); await RI(w, 'U35.5.hunter-open-before')
    const t5 = await bellTap(w, /Mako/, 'U35-5-hunter-taps-mako')
    FACT('U35.5.line', t5); FACT('U35.5.ring', await ringed(w)); await S(w, 'U35.5.landed')
    await pick(w, 142); await users(w); await sleep(500); await S(w, 'U35.5.back-on-142'); await RI(w, 'U35.5.back-row')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U36')) {
  const w = await fresh('u36', 'ad9')
  try {
    await SHUT(w, H.out); await SHUT(w, H.inc)
    const bl = await bellLines(w); FACT('U36.1.bell', bl); await shot(w, 'U36-1-bell')
    const hit = bl.find(l => /Raven|Heron/.test(l))
    if (hit) { const t = await bellTap(w, /Raven|Heron/, 'U36-1-tap'); FACT('U36.1.line', t); FACT('U36.1.ring', await ringed(w)); await S(w, 'U36.1.landed') }
    else {
      await tap(w, '#notifyBell', 500)
      /* other links to his row: Quals */
      await goPage(w, 'quals'); await sleep(1500)
      FACT('U36.2.quals-links', await w.page.evaluate(() => [...document.querySelectorAll('a, button')].filter(b => b.getBoundingClientRect().height > 1 && /Raven|Heron|Users|account/i.test(b.textContent + (b.title || ''))).map(b => b.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) + '|' + (b.title || '')).slice(0, 12)))
      await shot(w, 'U36-2-quals')
    }
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

if (on('U37')) {
  let w = await fresh('world', 'ad', 149)
  try {
    /* 1: with an unsaved pick first, then nothing picked */
    await typeIn(w, ''); await tickBy(w, /Pilot/); await filterClose(w); await typeIn(w, 'hun')
    await tap(w, rowIn('prowler', 'oth'), 700); await tap(w, lineBtn(149, 'view'), 400)
    await RI(w, 'U37.1.unsaved')
    const link = '#accEdEditOn'
    await tp(w, link, 'U37-1-link-unsaved', 1200)
    FACT('U37.1.unsaved.after', { note: await noteNow(w) }); await S(w, 'U37.1.unsaved.after')
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    if (await w.page.evaluate(() => window.CURPAGE) === 'admin') { await pick(w, 149); await users(w) }
    await tap(w, rowIn('prowler', 'oth'), 700); await RI(w, 'U37.1.open')
    await cshot(w, 'U37-1-link-whole', ['#accOtherList .acc-row[data-person="prowler"]'])
    await tp(w, link, 'U37-1-link', 1500)
    await S(w, 'U37.1.landed'); FACT('U37.1.ring', await ringed(w)); await RI(w, 'U37.1.landed.row'); FACT('U37.1.ticks', (await ticks(w)).filter(t => t.endsWith('*')))
    /* 2: Saber, Ranger in View only */
    await pick(w, 149); await users(w); await OPEN(w, H.vo)
    await tap(w, rowIn('bane', 'vo'), 700); await tp(w, link, 'U37-2-saber-ranger', 1500)
    await S(w, 'U37.2.saber'); FACT('U37.2.ring', await ringed(w)); await RI(w, 'U37.2.row')
    await as(w, 'ad2', 149); await OPEN(w, H.vo)
    await tap(w, rowIn('bane', 'vo'), 700); await tp(w, link, 'U37-2-hunter-ranger', 1500)
    await S(w, 'U37.2.hunter'); FACT('U37.2.hunter.ring', await ringed(w)); await RI(w, 'U37.2.hunter.row')
    /* 3: Hunter opens Saber in the block */
    await pick(w, 149); await users(w)
    await tap(w, rowIn('stiff', 'oth'), 700); await RI(w, 'U37.3.open')
    await tp(w, link, 'U37-3-hunter-saber', 1500)
    await S(w, 'U37.3.landed'); FACT('U37.3.ring', await ringed(w)); await RI(w, 'U37.3.row')
    /* 6: Kestrel sees no link */
    await as(w, 'ad9'); await OPEN(w, H.vo)
    for (const pid of ['prowler', 'stiff']) { await tap(w, rowIn(pid, 'oth'), 700); FACT('U37.6.' + pid, (await RI(w, 'x'))?.btns); await tap(w, '#accEdCancel', 500) }
    await tap(w, rowIn('bane', 'vo'), 700); FACT('U37.6.bane', (await RI(w, 'x'))?.btns); await tap(w, '#accEdCancel', 500)
    /* 5: Ranger archived, restored Post in 14 Dec 26, then given View of 149 again */
    await as(w, 'ad', 142)
    await tap(w, rowIn('bane', 'people'), 700); await tap(w, '#accEdArchive', 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900); await sleep(2000)
    await OPEN(w, H.arch); await tap(w, '#accArchList .acc-row[data-person="bane"] .acc-tap', 700)
    await tap(w, '#accArPostIn', 600)
    for (let i = 0; i < 4; i++) { const d = w.page.locator('.dcal-card [data-iso="2026-12-14"]').filter({ visible: true }); if (await d.count()) { await tap(w, d.first(), 600); break } await tap(w, '.dcal-card .dcal-nav[aria-label="Next month"]', 400) }
    await tap(w, '#accArRestore', 1200); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900); await sleep(2000)
    await S(w, 'U37.5.142-after-restore')
    await tap(w, rowIn('bane', 'inc'), 700); await RI(w, 'U37.5.ranger-row')
    const vb = w.page.locator(lineBtn(149, 'view')).first()
    if (await vb.count() && !(await vb.isDisabled())) { await tap(w, vb, 400); await tap(w, '#accEdSave', 1000); FACT('U37.5.give-view', await noteNow(w)) } else FACT('U37.5.give-view', 'not offered')
    await pick(w, 149); await users(w); await OPEN(w, H.vo)
    if (await w.page.locator(rowIn('bane', 'vo')).filter({ visible: true }).count()) {
      await tap(w, rowIn('bane', 'vo'), 700); await tp(w, link, 'U37-5-link-incoming', 1500)
      await S(w, 'U37.5.landed'); FACT('U37.5.ring', await ringed(w))
    } else FACT('U37.5', 'Ranger not in View only')
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
  /* 4: Hunter posted out of 142 */
  w = await fresh('u34', 'ad', 149)
  try {
    await tap(w, rowIn('prowler', 'oth'), 700); await tp(w, '#accEdEditOn', 'U37-4-link-outgoing', 1500)
    await S(w, 'U37.4.landed'); FACT('U37.4.ring', await ringed(w)); await RI(w, 'U37.4.row')
    await SHUT(w, H.out); await S(w, 'U37.4.out-folded')
    await pick(w, 149); await users(w)
    await tap(w, rowIn('prowler', 'oth'), 700); await tp(w, '#accEdEditOn', 'U37-4-link-outgoing-folded', 1500)
    await S(w, 'U37.4b.landed'); FACT('U37.4b.ring', await ringed(w))
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
}

/* U51: what 149's page draws for a string */
async function u51pass(w, tag, pre = '') {
  const out = {}
  for (const s of ['zzqq', 'qview7', 'ad2', 'ad', 'us', 'outlaw', 'rang']) {
    await typeIn(w, s); await top0(w)
    const l = (await L(w, `${tag}.${s}`)).b
    out[s] = l.filter(x => !/^row-@List|^div:Sign-in/.test(x) || /Kestrel|Osprey/.test(x))
    if (['zzqq', 'qview7', 'ad2'].includes(s)) await shot(w, `${pre}${tag.replace(/\./g, '-')}-${s}`)
  }
  await clearFind(w)
  return out
}
if (on('U51')) {
  const w = await fresh('world', 'ad', 142)
  try {
    await tap(w, rowIn('bane', 'people'), 700)
    await w.page.locator('#accEdName').fill(''); await w.page.locator('#accEdName').tap(); await w.page.keyboard.type('qview7@mail', { delay: 20 })
    await tap(w, '#accEdSave', 1000); FACT('U51.0.renamed', await noteNow(w))
    await as(w, 'ad9')
    await u51pass(w, 'U51.plain')
    await tickBy(w, /Pilot/); await filterClose(w); await u51pass(w, 'U51.pilots'); await clearAll(w)
    await SHUT(w, H.vo); await SHUT(w, H.oth); await u51pass(w, 'U51.folded')
    await OPEN(w, H.oth); await OPEN(w, H.vo); await u51pass(w, 'U51.open')
    await as(w, 'mako')
    for (const s of ['hun', 'ad2', 'zzqq']) { await typeIn(w, s); await top0(w); await L(w, `U51.6.${s}`); await shot(w, `U51-6-150-${s}`) }
    await clearFind(w)
    await as(w, 'ad', 142)
    await typeIn(w, 'qview7'); await top0(w); await L(w, 'U51.7.142-qview7'); await shot(w, 'U51-7-142-qview7'); await clearFind(w)
    /* 8: Ranger suspended (with the sign-in still qview7) */
    await tap(w, rowIn('bane', 'people'), 700); const sb = await btnWords(w, /^Suspend/); await tap(w, sb, 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
    FACT('U51.8.suspended', await noteNow(w))
    await as(w, 'ad9'); await u51pass(w, 'U51.susp')
    /* put the sign-in back to us */
    await as(w, 'ad', 142)
    await tap(w, rowIn('bane', 'people'), 700)
    const en = await btnWords(w, /^Enable/); if (await en.count()) { await tap(w, en, 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900) }
    if (!(await w.page.locator('#accEdName:visible').count())) await tap(w, rowIn('bane', 'people'), 700)
    await w.page.locator('#accEdName').fill(''); await w.page.locator('#accEdName').tap(); await w.page.keyboard.type('us', { delay: 20 })
    await tap(w, '#accEdSave', 1000); FACT('U51.7.back', await noteNow(w))
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
  const w2 = await fresh('u34', 'ad9')
  try { await u51pass(w2, 'U51.hunterout') } finally { await close(w2) }
}

/* U52: every row of Hunter, Saber, Ranger on 149's page */
async function sweep(w, tag) {
  await OPEN(w, H.oth); await OPEN(w, H.vo); const f142 = await sqFold(w, 142); await OPEN(w, f142)
  const rows = await w.page.evaluate(() => [...document.querySelectorAll('#admUsers .acc-row')].filter(r => ['prowler', 'stiff', 'bane'].includes(r.dataset.person) && r.getBoundingClientRect().height > 1).map(r => {
    const dots = [...r.querySelectorAll('*')].filter(e => { const b = e.getBoundingClientRect(); const c = getComputedStyle(e); return b.width >= 5 && b.width <= 16 && Math.abs(b.width - b.height) < 1.5 && parseFloat(c.borderRadius) >= b.width / 2 - 1 }).length
    return { pid: r.dataset.person, in: r.closest('[id^="acc"]')?.id || r.closest('[data-unit]')?.dataset.unit, words: r.querySelector('.acc-main')?.textContent.replace(/\s+/g, ' ').trim(), dots, badge: !!r.querySelector('.od-badge, .acc-badge, [class*="badge"]'), tag: !!r.querySelector('.od-po') }
  }))
  FACT(tag + '.rows', rows)
  const opened = {}
  for (const [pid, sel] of [['prowler', rowIn('prowler', 'oth')], ['stiff', rowIn('stiff', 'oth')], ['bane', rowIn('bane', 'vo')], ['prowler142', await rowInFold(w, 'prowler', 142)], ['bane142', await rowInFold(w, 'bane', 142)]]) {
    if (!(await w.page.locator(sel).filter({ visible: true }).count())) { opened[pid] = 'not drawn'; continue }
    await tap(w, sel, 700); const r = await RI(w, 'x'); opened[pid] = r ? { words: r.rowWords, sq: r.sqWords, btns: r.btns, inputs: r.inputs, selects: r.selects } : null
    await tap(w, '#accEdCancel', 500)
  }
  FACT(tag + '.opened', opened)
  await w.page.locator('#accOthers').scrollIntoViewIfNeeded(); await sleep(300); await cshot(w, tag.replace(/\./g, '-') + '-block', ['#accOthers'])
  for (const s of ['hun', 'rang']) { await typeIn(w, s); await top0(w); await L(w, `${tag}.${s}`) }
  await clearFind(w)
  await SHUT(w, f142)
  return rows
}
if (on('U52')) {
  const w = await fresh('world', 'ad', 142)
  try {
    await as(w, 'ad9'); await sweep(w, 'U52.base')
    /* Ranger suspended */
    await as(w, 'ad', 142); await tap(w, rowIn('bane', 'people'), 700); await tap(w, await btnWords(w, /^Suspend/), 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900)
    FACT('U52.susp', await noteNow(w))
    await as(w, 'ad9'); await sweep(w, 'U52.susp')
    /* Ranger's sign-in removed and given again */
    await as(w, 'ad', 142); await tap(w, rowIn('bane', 'people'), 700)
    const en = await btnWords(w, /^Enable/); if (await en.count()) { await tap(w, en, 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 900) }
    if (!(await w.page.locator('#accEdCancel:visible').count())) await tap(w, rowIn('bane', 'people'), 700)
    const rm = await RI(w, 'U52.signin.row')
    const noSign = w.page.locator('#accEdNoSignIn').filter({ visible: true })
    FACT('U52.signin.remove-offered', { noSignInCtl: await noSign.count(), btns: rm?.btns })
    await shot(w, 'U52-signin-row')
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 500)
    /* filter Role ticks on 149 with 142 open */
    await as(w, 'ad9')
    const f142 = await sqFold(w, 142); await OPEN(w, f142)
    for (const re of [/^\s*Member\s*$/, /^\s*Admin\s*$/, /Master admin/, /Plans 149/]) {
      await tickBy(w, re); await filterClose(w)
      FACT('U52.role.' + re.source, await w.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-folds"] .acc-row[data-person]')].filter(r => r.getBoundingClientRect().height > 1).map(r => r.querySelector('.acc-name')?.textContent.trim())))
      await w.page.locator(await sqFold(w, 142)).scrollIntoViewIfNeeded(); await sleep(300); await shot(w, 'U52-role-' + re.source.replace(/[^a-z0-9]/gi, ''))
      await tickBy(w, re); await filterClose(w)
    }
    say('  errs', JSON.stringify(w.errs))
  } finally { await close(w) }
  const w2 = await fresh('u34', 'ad9')
  try { await sweep(w2, 'U52.hunterout') } finally { await close(w2) }
}
await closeAll()
dump('p-e.json')
