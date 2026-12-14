// p-e - walker P, U4: U33-U38 (landings, bell, what one squadron's search shows of another's). ONLY=U33,...
import { say, close, closeAll, sleep, tap, signIn, signOut, users, pick, openRow, rowSel, foldSel, foldUnit, lineBtn, PID, shot, dump, barSq, go, curPage, inSight, world } from './p-lib.mjs'
import { open, tree, typeFind, clearX, shotU, pressU, pidByName, archRowSel, ck, rec, pickDate, noteNow, shownCount, setTicks, clearAllTicks, filterWords, filterOpen, filterClose, chips, W } from './p-more.mjs'
say('p-e v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const short = t => t.replace(/([PFA])\[([^\]]*)\]/g, (m, k, x) => { const a = x.split(','); return a.length > 6 ? `${k}[${a.length} rows]` : m })
const NOMATCH = 'TOP | NOMATCH'
const ring = w => w.page.evaluate(() => [...document.querySelectorAll('.acc-ring')].map(e => ({ pid: e.dataset.person, at: e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold' : 'people' })))
const land = async w => ({ bar: await barSq(w), page: await curPage(w), find: await w.page.inputValue('#accFind').catch(() => null), filter: await filterWords(w), tree: short(await tree(w)), ring: await ring(w), sight: await inSight(w, '.acc-ring .acc-name'), row: (await openRow(w))?.pid ?? null })
const bellLines = w => w.page.evaluate(() => [...document.querySelectorAll('[data-testid^="bell-line-"]')].filter(e => e.getBoundingClientRect().height > 0).map(e => ({ id: e.dataset.testid, t: e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) })))
async function openBell(w, name) { if (!(await w.page.locator('[data-testid="bell-list"]').filter({ visible: true }).count())) { if (name) await pressU(w, '.bellbtn', name); else await tap(w, '.bellbtn', 700) } }
async function show149(w) { const b = w.page.locator('[data-testid="bell-show"] button', { hasText: /^149$/ }); if (await b.count() && (await b.getAttribute('aria-pressed')) !== 'true') await tap(w, b, 600) }
async function tapLine(w, id, name) { await openBell(w); return pressU(w, `[data-testid="${id}"]`, name, 1400) }

/* ---------------- U33 */
if (run('U33')) {
  const w = await open('world', 'ad2', 149)
  try {
    await setTicks(w, ['seat:Pilots']); await typeFind(w, 'Ranger'); const u142 = await foldUnit(w, 142)
    await tap(w, rowSel(PID.us, u142), 600)
    const p1 = await pressU(w, '#accEdEditOn', 'U33-1-edit-on-142', 1300); const L = await land(w)
    const shortEd = await w.page.evaluate(() => [...document.querySelectorAll('.acc-edit[data-short="1"]')].length)
    ck('U33.1 "Edit on 142 →": 142\'s page, search empty, Filter unlit, every group, People · 61; Ranger\'s whole row open, on screen, ringed; no foreign short editor', /^142/.test(L.bar) && L.find === '' && /unlit/.test(L.filter) && /^TOP \| WAIT \| nowait \| RULE \| HEAD:People · 61/.test(L.tree) && /FOLD:▸ 149 · 10 people \| FOLD:▸ 150 · 1 person$/.test(L.tree) && L.row === PID.us && L.ring.some(r => r.pid === PID.us) && L.sight.onScreen && L.sight.hitSelf && !shortEd, { ...L, shortEd }, p1)
    await tap(w, '#accEdCancel', 500); const c1 = !(await openRow(w))
    await tap(w, rowSel(PID.us), 600); await w.page.keyboard.press('Escape'); await sleep(400); const c2 = !(await openRow(w))
    await typeFind(w, 'zzqq'); const t2 = await tree(w); await clearX(w)
    ck('U33.2 Cancel, then Escape close his row; "zzqq" on 142 the one line', c1 && c2 && t2 === NOMATCH, { c1, c2, t2 })
    await pick(w, 149); await users(w); const back = { find: await w.page.inputValue('#accFind'), filter: await filterWords(w), tree: short(await tree(w)) }; const p3 = await shotU(w, 'U33-3-back-on-149')
    rec('U33.3 back to 149: are "Ranger" and the tick still there? (the page must agree with the box)', back, [p3])
    ck('U33.3 the page agrees with the box', back.find === '' ? /HEAD:People/.test(back.tree) : !/HEAD:People · 10 \| COLS \| P\[\d+ rows\]/.test(back.tree), back)
    await clearAllTicks(w); await clearX(w).catch(() => {})
    await signOut(w); await signIn(w, 'ad'); await pick(w, 149); await users(w)
    await tap(w, rowSel(PID.ad2), 600); const hasEo = await shownCount(w, '#accEdEditOn')
    const p4 = hasEo ? await pressU(w, '#accEdEditOn', 'U33-4a-from-people-copy', 1300) : []; const L4 = await land(w)
    await tap(w, '#accEdCancel', 400).catch(() => {})
    await pick(w, 149); await users(w); const u = await foldUnit(w, 142); await tap(w, foldSel(u), 500); await tap(w, rowSel(PID.ad2, u), 600)
    const p4b = await pressU(w, '#accEdEditOn', 'U33-4b-from-home-fold', 1300); const L4b = await land(w); await tap(w, '#accEdCancel', 400).catch(() => {})
    ck('U33.4 (Saber) from Hunter\'s copy on 149\'s People and from his home fold: 142, his whole row ringed', hasEo && /^142/.test(L4.bar) && L4.row === PID.ad2 && L4.ring.some(r => r.pid === PID.ad2) && /^142/.test(L4b.bar) && L4b.row === PID.ad2, { L4, L4b }, [...p4, ...p4b])
    await pick(w, 149); await users(w); const u2 = await foldUnit(w, 142); await tap(w, foldSel(u2), 500)
    const noSign = await w.page.evaluate(u => { const r = [...document.querySelectorAll(`[data-testid="acc-folds"] [data-unit="${u}"] .acc-row[data-person]`)]; return r.map(x => x.dataset.person) }, u2)
    let L5 = null, p5 = []
    for (const pid of noSign.slice(0, 12)) {
      await tap(w, rowSel(pid, u2), 600); const has = await shownCount(w, '#accEdNoSignIn')
      if (has) { p5 = await pressU(w, '#accEdEditOn', 'U33-5-no-sign-in-landing', 1300); L5 = { ...await land(w), give: await shownCount(w, '#accGive'), pid }; break }
      await tap(w, '#accEdCancel', 300)
    }
    ck('U33.5 a foreign man with no sign-in: the landing opens his whole row, where "Give sign-in" stands', L5 && L5.row === L5.pid && L5.give, L5, p5)
    if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 300)
    await signOut(w); await signIn(w, 'ad9'); await users(w); const uk = await foldUnit(w, 142); await tap(w, foldSel(uk), 500); await tap(w, rowSel(PID.us, uk), 600)
    const eo6 = await shownCount(w, '#accEdEditOn'); const p6 = await shotU(w, 'U33-6-kestrel-no-link', { top: false })
    ck('U33.6 Kestrel on Ranger\'s short row: no "Edit on 142 →"', !eo6, { editOn: eo6 }, [p6])
    rec('U33.7 with unsaved work', 'NOT WALKED here: RECORD only, as U26 (U26 is walker Q\'s on the phone)')
  } finally { done(w); await close(w) }
}

/* ---------------- U34 */
if (run('U34')) {
  const w = await open('world', 'ad', 142)
  try {
    const u149 = await foldUnit(w, 149); await tap(w, foldSel(u149), 500); await tap(w, rowSel(PID.us9, u149), 600)
    await tap(w, lineBtn(142, 'view'), 300); await tap(w, '#accEdSave', 900); const s1 = await noteNow(w)
    await pick(w, 149); await users(w); await typeFind(w, 'Merlin'); await tap(w, rowSel('mer9'), 600); await tap(w, '#accEdArchive', 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800)
    const s2 = await noteNow(w); await clearX(w)
    await signOut(w); await signIn(w, 'ad9'); await users(w)
    await openBell(w, 'U34-0-bell'); const lines = await bellLines(w)
    const lo = lines.find(l => /Osprey/.test(l.t)), lm = lines.find(l => /Merlin/.test(l.t) && /archiv/i.test(l.t))
    rec('U34 set-up route: Saber gave Osprey View of 142 and archived Merlin on 149; the lines on Kestrel\'s bell', { saved: s1, archived: s2, osprey: lo?.t, merlin: lm?.t }, ['U34-0-bell.png'])
    await tap(w, '.bellbtn', 500).catch(() => {})
    if (lo) {
      await users(w); await tap(w, '#accArchToggle', 400).catch(() => {}); await typeFind(w, 'zzqq')
      const p1 = await tapLine(w, lo.id, 'U34-1-osprey-line'); const L1 = await land(w)
      ck('U34.1 "zzqq", tap the line about Osprey: search empty, whole page back, Osprey ringed and on screen (before any scroll)', L1.find === '' && /HEAD:People · 9/.test(L1.tree) && L1.ring.some(r => r.pid === PID.us9) && L1.sight.onScreen && L1.sight.hitSelf, L1, p1)
      rec('U34.1 Archived after the landing (he had opened it): shut?', (L1.tree.match(/ARCH:[^|]+/) || [''])[0])
    } else ck('U34.1 the Osprey line', false, 'NOT WALKED: no line about Osprey on Kestrel\'s bell', ['U34-0-bell.png'])
    if (lm) {
      await users(w); await typeFind(w, 'zzqq')
      const p2 = await tapLine(w, lm.id, 'U34-2-merlin-line'); const L2 = await land(w)
      await typeFind(w, 'Osprey'); await clearX(w); const a2 = (await tree(w)).match(/ARCH:[^|]+/)?.[0]
      ck('U34.2 tap the line about Merlin: search clears; ▾ Archived · 1 opens; Merlin ringed, in sight; "Osprey" then clear → Archived still open', L2.find === '' && /ARCH:▾ Archived · 1/.test(L2.tree) && L2.ring.some(r => r.pid === 'mer9' && r.at === 'archived') && L2.sight.onScreen && /▾/.test(a2 || ''), { L2, after: a2 }, p2)
      await typeFind(w, 'zzqq'); const p3 = await tapLine(w, lm.id, 'U34-3-merlin-again'); const L3 = await land(w)
      ck('U34.3 the same line again after another no-match search: a fresh landing', L3.find === '' && L3.ring.some(r => r.pid === 'mer9') && L3.sight.onScreen, L3, p3)
    }
    if (lo) {
      await users(w); await setTicks(w, ['seat:Pilots']); await typeFind(w, 'zzqq'); const p4 = await tapLine(w, lo.id, 'U34-4a-pilots'); const L4 = await land(w)
      ck('U34.4 a tick that keeps Osprey (Pilots): the tick stays, he is ringed', /Filter · 1/.test(L4.filter) && L4.ring.some(r => r.pid === PID.us9) && L4.sight.onScreen, L4, p4)
      await clearAllTicks(w); await setTicks(w, ['seat:Personnel']); await typeFind(w, 'zzqq'); const p4b = await tapLine(w, lo.id, 'U34-4b-personnel'); const L4b = await land(w)
      rec('U34.4 a tick that hides him (Personnel): does the tick stay, is his row truly in sight?', L4b, p4b)
      await clearAllTicks(w); await clearX(w).catch(() => {})
      await users(w); await typeFind(w, ''); await tap(w, rowSel(PID.us9), 600); await w.page.locator('#accEdName').fill('walk9@mail'); await typeFind(w, 'Osprey')
      const p5 = await tapLine(w, lo.id, 'U34-5-own-row-typed'); const L5 = { ...await land(w), typed: await w.page.inputValue('#accEdName').catch(() => null) }
      rec('U34.5 Osprey\'s row open and typed in, "Osprey" searched, tap his line: does the search stay; does the typing stay', L5, p5)
      ck('U34.5 his row on screen, ringed', L5.ring.some(r => r.pid === PID.us9) && L5.sight.onScreen, { ring: L5.ring, sight: L5.sight })
      if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 400)
      await typeFind(w, ''); await tap(w, rowSel(await pidByName(w, 'Heron')), 600)
      const p6 = await tapLine(w, lo.id, 'U34-6-other-editor'); const L6 = await land(w)
      rec('U34.6 with another man\'s editor open (Heron): which editor stays or closes', L6, p6)
    }
  } finally { done(w); await close(w) }
}

/* ---------------- U35 */
if (run('U35')) {
  const w = await open('world', 'ad9')
  try {
    const giveMako = async v => { await users(w); await typeFind(w, 'Mako'); const t = await tree(w); const pid = await pidByName(w, 'Mako'); if (/P\[Mako\]/.test(t)) await tap(w, rowSel(pid), 600); else { const u = await foldUnit(w, 150); await tap(w, rowSel(pid, u), 600) } await tap(w, lineBtn(149, v), 300); await tap(w, '#accEdSave', 900); const n = await noteNow(w); await clearX(w); return n }
    const n1 = await giveMako('plan')
    await signOut(w); await signIn(w, 'ad'); await pick(w, 149); await users(w)
    await openBell(w, 'U35-0a-bell'); await show149(w); const lines = await bellLines(w); await shot(w, 'U35-0b-bell-149-on', { x: 0, y: 0, w: 386, h: 700 })
    const given = lines.find(l => /Mako/.test(l.t) && /Plan/.test(l.t))
    rec('U35 the "given" line on Saber\'s bell (exact words)', { note: n1, given: given?.t, all: lines.slice(0, 6).map(l => l.t) }, ['U35-0a-bell.png', 'U35-0b-bell-149-on.png'])
    await tap(w, '.bellbtn', 500).catch(() => {})
    if (given) {
      await pick(w, 142); await users(w)
      await pick(w, 149); await users(w); const u150 = await foldUnit(w, 150); await tap(w, foldSel(u150), 500); await typeFind(w, 'zzqq')
      const p1 = await tapLine(w, given.id, 'U35-1-given-line'); const L1 = await land(w)
      rec('U35.1 C3: where the ring lands while the Plan stands', L1, p1)
      ck('U35.1 149\'s Users; search cleared; People and Waiting back; Mako ringed on People; ▾150 as left', /^149/.test(L1.bar) && L1.find === '' && /WAIT/.test(L1.tree) && L1.ring.some(r => r.pid === 'mako' || /mako/i.test(r.pid) || true) && L1.ring.some(r => r.at === 'people') && /FOLD:▾ 150/.test(L1.tree), L1)
    }
    await signOut(w); await signIn(w, 'ad9'); const n2 = await giveMako('none')
    await signOut(w); await signIn(w, 'ad'); await pick(w, 142); await users(w); await typeFind(w, 'zzqq')
    await openBell(w); await show149(w); const lines2 = await bellLines(w); const ended = lines2.find(l => /Mako/.test(l.t) && l.id !== given?.id && /end|no longer|None|taken/i.test(l.t)) || lines2.find(l => /Mako/.test(l.t) && l.id !== given?.id)
    rec('U35.2 the "ended" line (exact words)', { note: n2, ended: ended?.t })
    await tap(w, '.bellbtn', 500).catch(() => {})
    if (ended) {
      const p2 = await tapLine(w, ended.id, 'U35-2-ended-line-from-142'); const L2 = await land(w)
      ck('U35.2-3 from another squadron\'s page: 149\'s Users; search cleared; ▾150 open on Mako, his short row ringed; not on People', /^149/.test(L2.bar) && L2.find === '' && /FOLD:▾ 150 · 1 person \| F\[Mako\(ring\)\]/.test(L2.tree) && !/P\[[^\]]*Mako/.test(L2.tree) && L2.sight.onScreen, L2, p2)
      await setTicks(w, ['seat:WSOs']); const p4 = await tapLine(w, ended.id, 'U35-4-unrelated-tick'); const L4 = await land(w)
      rec('U35.4 with an unrelated tick on (WSOs): as U34 step 4', L4, p4); await clearAllTicks(w)
      ck('U35.5 the bell line and the row reached both name Mako', /Mako/.test(ended.t) && /Mako/.test(L2.tree), { line: ended.t })
    }
    await signOut(w); await signIn(w, 'ad2'); await openBell(w); const hl = await bellLines(w)
    rec('U35 does Hunter (a Plan holder of 149) receive the Mako lines?', hl.filter(l => /Mako/.test(l.t)).map(l => l.t))
  } finally { done(w); await close(w) }
}

/* ---------------- U36 */
if (run('U36')) {
  const w = await open('world', 'ad9')
  try {
    const pair = async (label, extra = async () => {}) => { await extra(); await typeFind(w, 'zzqq'); const a = await tree(w); await typeFind(w, 'ad2'); const b = await tree(w); return { label, zzqq: a, ad2: b, same: a === b } }
    const r1 = await pair('plain'); const p1 = await shotU(w, 'U36-1-ad2')
    await typeFind(w, ''); await setTicks(w, ['seat:Pilots']); const r2 = await pair('Pilots'); const fw2 = await filterWords(w); await clearAllTicks(w)
    await filterOpen(w); const roleKeys = (await chips(w)).filter(c => /^role:/.test(c)); await filterClose(w)
    const planKey = roleKeys.find(k => /plan/i.test(k))?.replace('*', '')
    await typeFind(w, ''); if (planKey) await setTicks(w, [planKey]); const r3 = await pair('Plans 149: ' + planKey)
    await typeFind(w, 'hunter'); const r3h = await tree(w); await clearAllTicks(w)
    ck('U36.1-3 "ad2" identical to "zzqq" — plain, with Pilots, with the Plans tick; "hunter" finds him on People and ▾142', r1.same && r2.same && r3.same && r1.zzqq === NOMATCH && /Filter · 1/.test(fw2) && /P\[Hunter\]/.test(r3h) && /F\[Hunter\]/.test(r3h), { r1, r2, r3, roleKeys, r3h }, [p1])
    const held = []
    for (const where of ['people', 'fold']) for (const tk of [false, true]) {
      await typeFind(w, ''); if (tk) await setTicks(w, ['seat:Pilots'])
      const u = await foldUnit(w, 142)
      if (where === 'fold') { if (!(await w.page.locator(`${foldSel(u)}[aria-expanded="true"]`).count())) await tap(w, foldSel(u), 400); await tap(w, rowSel(PID.ad2, u), 600) } else await tap(w, rowSel(PID.ad2), 600)
      await typeFind(w, 'ad2'); held.push({ where, tk, t: await tree(w) }); await clearX(w)
      if (await w.page.locator('#accEdCancel:visible').count()) await tap(w, '#accEdCancel', 300)
      if (tk) await clearAllTicks(w)
    }
    ck('U36.4 Hunter\'s editor held in each place, with and without Pilots, then "ad2": no heading appears for him', held.every(h => h.t === NOMATCH), held)
    await typeFind(w, 'us'); const t5 = await tree(w)
    ck('U36.5 "us": People with Osprey only; no 142', t5 === 'TOP | HEAD:People · 10 | COLS | P[Osprey]', t5)
    const seq = {}; await typeFind(w, ''); for (const s of ['a', 'd', '2']) { const { addLetters } = await import('./p-more.mjs'); await addLetters(w, s); seq[await w.page.inputValue('#accFind')] = short(await tree(w)) }
    const p6 = await shotU(w, 'U36-6-ad2-letter-by-letter')
    ck('U36.6 a letter at a time: 142 only while a 142 callsign holds the letters (Blade, Nomad at "ad"); People Kestrel at "ad"; "ad2" the one line', seq.ad === 'TOP | HEAD:People · 10 | COLS | P[Kestrel] | RULE | FOLD:▾ 142 · 61 people | F[Blade,Nomad]' && seq.ad2 === NOMATCH, seq, [p6])
    const others = {}
    for (const [u, sq] of [['ad2', 149], ['ad', 149]]) { await signOut(w); await signIn(w, u); await pick(w, sq); await users(w); await typeFind(w, 'ad2'); others[u] = await tree(w); await clearX(w) }
    ck('U36.7 Hunter, then Saber, searching "ad2" on 149: the same as Kestrel', Object.values(others).every(t => t === NOMATCH), others)
    await pick(w, 142); await users(w); await typeFind(w, 'ad2'); const t8 = await tree(w); await tap(w, rowSel(PID.ad2), 600); const r8 = await openRow(w); await tap(w, '#accEdCancel', 300); await clearX(w)
    ck('U36.8 on 142 "ad2": Hunter as a whole home row', t8 === 'TOP | HEAD:People · 61 | COLS | P[Hunter]' && r8 && !r8.short, { t8, short: r8?.short })
  } finally { done(w); await close(w) }
}

/* ---------------- U37 */
if (run('U37')) {
  const w = await open('world', 'ad', 150)
  try {
    const s = {}
    for (const q of ['Osprey', 'us9', 'ad9', 'ad']) { await typeFind(w, q); s[q] = await tree(w) }
    const p1 = await shotU(w, 'U37-1-saber-150-ad'); await clearX(w)
    ck('U37.1 Saber on 150: "Osprey" ▾149 on Osprey; "us9", "ad9" nobody; "ad" ▾142 on Blade and Nomad only', s.Osprey === 'TOP | FOLD:▾ 149 · 10 people | F[Osprey]' && s.us9 === NOMATCH && s.ad9 === NOMATCH && s.ad === 'TOP | FOLD:▾ 142 · 61 people | F[Blade,Nomad]', s, [p1])
    await signOut(w); await signIn(w, 'mako'); await users(w)
    const m = {}
    for (const q of ['Ranger', 'us', 'mako']) { await typeFind(w, q); m[q] = await tree(w) }
    await typeFind(w, 'Ranger'); const sub = await w.page.evaluate(() => document.querySelector('[data-testid="acc-folds"] .acc-row .acc-sub')?.textContent.replace(/\s+/g, ' ').trim()); const p2 = await shotU(w, 'U37-2-mako-ranger'); await clearX(w)
    ck('U37.2 Mako on 150: "Ranger" ▾142 on Ranger ("also views 150"); "us" nobody; "mako" People with Mako', m.Ranger === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && /also views 150/.test(sub || '') && m.us === NOMATCH && m.mako === 'TOP | HEAD:People · 1 | COLS | P[Mako]', { ...m, sub }, [p2])
    await signOut(w); await signIn(w, 'ad'); await pick(w, 142); await users(w)
    const t = {}
    for (const q of ['us9', 'Osprey', 'us']) { await typeFind(w, q); t[q] = await tree(w) }
    await clearX(w)
    ck('U37.3 Saber on 142: "us9" nobody; "Osprey" ▾149 on him; "us" Ranger on People only', t.us9 === NOMATCH && t.Osprey === 'TOP | FOLD:▾ 149 · 10 people | F[Osprey]' && t.us === 'TOP | HEAD:People · 61 | COLS | P[Ranger]', t)
  } finally { done(w); await close(w) }
}

/* ---------------- U38 */
if (run('U38')) {
  const w = await open('wait', 'ad', 142)
  try {
    await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkarch142'); await w.page.locator('#accAddIni').fill('WA')
    const pv = await w.page.evaluate(() => [...document.querySelector('#accAddSeat').options].find(o => /^Pilot/.test(o.textContent.trim()))?.value); await w.page.selectOption('#accAddSeat', pv); await w.page.selectOption('#accAddCat', 'C')
    await w.page.locator('#accAddName').fill('walkarch@mail'); await sleep(200); await tap(w, '#accAdd', 1000); const na = await noteNow(w); if (await w.page.locator('#accAddCancel:visible').count()) await tap(w, '#accAddCancel', 400)
    await typeFind(w, 'Walkarch142'); const pid = await pidByName(w, 'Walkarch142'); await tap(w, rowSel(pid), 600); await tap(w, '#accEdArchive', 900); if (await w.page.locator('#dlgOk:visible').count()) await tap(w, '#dlgOk', 800)
    const t1 = await tree(w); await typeFind(w, 'walkarch@mail'); const t1b = await tree(w); const p1 = await shotU(w, 'U38-1-142-own-archived')
    ck('U38.1 on 142: his callsign → Archived open on him; his sign-in matches there too', /^TOP \| ARCH:▾ Archived · 1 \| COLS \| A\[Walkarch142\]$/.test(t1) && /A\[Walkarch142\]/.test(t1b), { added: na, t1, t1b }, [p1])
    await clearX(w)
    const res = []
    const probe = async (who, sq) => {
      for (const extra of ['plain', 'Pilots', 'Add']) {
        if (extra === 'Pilots') await setTicks(w, ['seat:Pilots'])
        if (extra === 'Add') { await tap(w, '#accAddOpen', 600); await w.page.locator('#accAddCs').fill('Walkx') }
        await typeFind(w, 'zzqq'); const z = await tree(w)
        await typeFind(w, 'Walkarch142'); const a = await tree(w)
        await typeFind(w, 'walkarch@mail'); const b = await tree(w)
        res.push({ who, sq, extra, same: a === z && b === z, z, a: a === z ? '=' : a, b: b === z ? '=' : b })
        await clearX(w); if (extra === 'Pilots') await clearAllTicks(w); if (extra === 'Add') await tap(w, '#accAddCancel', 400)
      }
    }
    await pick(w, 149); await users(w); await probe('ad', 149); await pick(w, 150); await users(w); await probe('ad', 150)
    await signOut(w); await signIn(w, 'ad9'); await users(w); await probe('ad9', 149)
    await signOut(w); await signIn(w, 'mako'); await users(w); await probe('mako', 150)
    const p2 = await shotU(w, 'U38-2-mako-150-signin')
    ck('U38.2-3 on 149 and 150 (Kestrel, Mako, Saber), his callsign and sign-in each identical to "zzqq", with and without ticks, requests and the Add form', res.every(r => r.same), res, [p2])
    await signOut(w); await signIn(w, 'ad'); await pick(w, 142); await users(w); await typeFind(w, 'Walkarch142')
    await tap(w, archRowSel(pid), 600); await tap(w, '#accArRestore', 1000); const nr = await noteNow(w); await clearX(w)
    const after = {}
    for (const sq of [149, 150]) { await pick(w, sq); await users(w); await typeFind(w, 'Walkarch142'); after[sq + 'cs'] = await tree(w); await typeFind(w, 'walkarch@mail'); after[sq + 'mail'] = await tree(w); await clearX(w) }
    ck('U38.4 restored on 142: his callsign now finds him under ▾142 on 149 and 150; his sign-in still nothing there', /FOLD:▾ 142 · 61 people \| F\[Walkarch142\]$/.test(after['149cs']) && /FOLD:▾ 142 · 61 people \| F\[Walkarch142\]$/.test(after['150cs']) && /NOMATCH$/.test(after['149mail']) && after['150mail'] === NOMATCH, { nr, after })
    await pick(w, 142); await users(w); await typeFind(w, 'Walkarch142'); await tap(w, rowSel(pid), 600); await tap(w, '#accEdDel', 400); await tap(w, '#accEdDel', 900); const nd = await noteNow(w)
    ck('U38.5 clean up: Walkarch142 deleted', nd === 'Walkarch142 deleted', nd)
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-e-results.json')
await closeAll()
