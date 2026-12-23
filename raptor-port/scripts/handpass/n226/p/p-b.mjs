// p-b - walker P, U4: U07-U13 (phone WebKit 402, touch). node scripts/handpass/n226/p/p-b.mjs [ONLY=U07,...]
import { say, close, closeAll, sleep, tap, openRow, rowSel, foldSel, foldUnit, PID, shot, dump } from './p-lib.mjs'
import { open, tree, typeFind, clearX, addLetters, delLetters, zoom, shotU, pressU, filterWords, setTicks, tick, filterClose, filterOpen, clearAllTicks, chips, pidByName, ck, rec, active, shownCount } from './p-more.mjs'
say('p-b v1')
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean)
const run = id => !ONLY.length || ONLY.includes(id)
const ERRS = []
const done = w => { if (w.errs.length) ERRS.push(...w.errs); say('  errs', JSON.stringify(w.errs)) }
const L149 = 'P[Condor,Falcon,Gannet,Harrier,Heron,Hunter,Kestrel,Merlin,Osprey,Raven,Shrike]'
const BASE149 = `TOP | WAIT | nowait | RULE | HEAD:People · 10 | COLS | ${L149} | RULE | FOLD:▸ 142 · 61 people | FOLD:▸ 150 · 1 person`
const short = t => t.replace(/F\[([^\]]*)\]/g, (m, x) => { const a = x.split(','); return a.length > 6 ? `F[${a.length} rows]` : m })
const NOMATCH = 'TOP | NOMATCH'

/* a recorder of every drawn state between keystrokes (flicker): what is drawn at each change of the page */
const watch = w => w.page.evaluate(() => {
  window.__u4s = []
  const root = document.querySelector('#admUsers')
  const snap = () => { const sh = e => e && e.getBoundingClientRect().width > 1; window.__u4s.push([sh(document.querySelector('#accNoMatch')) ? 'N' : '', sh(document.querySelector('.od-head')) ? 'P' : '', [...document.querySelectorAll('[data-fold]')].filter(sh).length, sh(document.querySelector('#accWaitHead')) ? 'W' : ''].join('')) }
  window.__u4o = new MutationObserver(snap); window.__u4o.observe(root, { childList: true, subtree: true, characterData: true }); snap()
})
const watched = w => w.page.evaluate(() => { window.__u4o?.disconnect(); return window.__u4s })

/* ---------------- U07 */
if (run('U07')) {
  const w = await open('world')
  try {
    await typeFind(w, 'zzqq'); const t1 = await tree(w); const p1 = await shotU(w, 'U07-1-zzqq', { hi: true })
    const lineLook = await w.page.evaluate(() => { const e = document.querySelector('#accNoMatch'), t = document.querySelector('#accTop'); const c = getComputedStyle(e); return { gapUnderTop: Math.round(e.getBoundingClientRect().top - t.getBoundingClientRect().bottom), font: c.fontSize, color: c.color, left: Math.round(e.getBoundingClientRect().left), findLeft: Math.round(document.querySelector('#accFind').getBoundingClientRect().left) } })
    ck('U07.1 "zzqq": one line "Nobody matches." under the top row, nothing else', t1 === NOMATCH, { t1, lineLook }, [p1])
    await typeFind(w, ''); await watch(w)
    await addLetters(w, 'z'); const tz = await tree(w); const pz = await shotU(w, 'U07-2a-z')
    await addLetters(w, 'z'); const tzz = await tree(w); const pzz = await shotU(w, 'U07-2b-zz')
    const states = await watched(w)
    const afterZ = states.slice(states.findIndex(s => s.startsWith('') && /1/.test(s)))
    ck('U07.2 "z" ▾142 on Zenith and Zulu only; "zz" the one line; no state between', tz === 'TOP | FOLD:▾ 142 · 61 people | F[Zenith,Zulu]' && tzz === NOMATCH, { tz, tzz, drawnStates: states.join(' ') }, [pz, pzz])
    await clearX(w); const t3 = await tree(w)
    ck('U07.3 clear: the whole page', t3 === BASE149, t3 === BASE149 ? 'BASE149' : t3)
    await typeFind(w, '   '); const t4 = await tree(w); const p4 = await shotU(w, 'U07-4-three-spaces')
    ck('U07.4 three spaces: the no-search page, no "Nobody matches."', t4 === BASE149, t4 === BASE149 ? 'BASE149' : t4, [p4])
    await typeFind(w, 'OSPREY'); const t5a = await tree(w)
    await typeFind(w, ' osprey '); const t5b = await tree(w); const p5 = await shotU(w, 'U07-5-spaced-osprey')
    ck('U07.5 "OSPREY" and " osprey " find Osprey', t5a === 'TOP | HEAD:People · 10 | COLS | P[Osprey]' && t5b === t5a, { t5a, t5b }, [p5])
  } finally { done(w); await close(w) }
}

/* ---------------- U08 */
if (run('U08')) {
  const w = await open('world')
  try {
    const u150 = await foldUnit(w, 150)
    await tap(w, foldSel(u150), 500)
    await typeFind(w, 'Ranger'); const t1 = await tree(w); const p1 = await shotU(w, 'U08-1-ranger', { hi: true })
    ck('U08.1 "Ranger": ▾142 on Ranger alone straight under the top row', t1 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]', t1, [p1])
    await typeFind(w, 'Osprey'); const t2 = await tree(w); const p2 = await shotU(w, 'U08-2-osprey')
    ck('U08.2 "Osprey": People · 10, heads, Osprey', t2 === 'TOP | HEAD:People · 10 | COLS | P[Osprey]', t2, [p2])
    await typeFind(w, 'Mako'); const t3 = await tree(w); const p3 = await shotU(w, 'U08-3-mako')
    ck('U08.3 "Mako": ▾150 on Mako', t3 === 'TOP | FOLD:▾ 150 · 1 person | F[Mako]', t3, [p3])
    await typeFind(w, 'zzqq'); const t4 = await tree(w)
    ck('U08.4 "zzqq": the one line', t4 === NOMATCH, t4)
    await clearX(w); const t5 = await tree(w); const p5 = await shotU(w, 'U08-5-cleared')
    ck('U08.5 clear: Waiting and People back, ▾150 open, ▸142 closed as left', t5 === `TOP | WAIT | nowait | RULE | HEAD:People · 10 | COLS | ${L149} | RULE | FOLD:▸ 142 · 61 people | FOLD:▾ 150 · 1 person | F[Mako]`, t5, [p5])
    await typeFind(w, 'Range'); const t6 = await tree(w)
    ck('U08.6 "Range": Ranger again', t6 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]', t6)
  } finally { done(w); await close(w) }
}

/* ---------------- U09 */
if (run('U09')) {
  const w = await open('world')
  try {
    const u142 = await foldUnit(w, 142)
    for (const before of ['closed', 'open']) {
      if (before === 'open') await tap(w, foldSel(u142), 500)
      const t0 = await tree(w)
      await typeFind(w, 'Ranger'); const t1 = await tree(w)
      const pf = await pressU(w, foldSel(u142), `U09-${before}-2-fold`); const t2 = await tree(w)
      await tap(w, foldSel(u142), 500); const t3 = await tree(w)
      await tap(w, foldSel(u142), 500); await addLetters(w, 'x'); await delLetters(w, 1); const t4 = await tree(w); const p4 = await shotU(w, `U09-${before}-4-changed-search`)
      await clearX(w); const t5 = await tree(w); const p5 = await shotU(w, `U09-${before}-5-cleared`)
      ck(`U09 (142 ${before} before): fold keeps heading closed, no "Nobody matches."; reopen; changed search reopens; clear restores`,
        t1 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && t2 === 'TOP | FOLD:▸ 142 · 61 people' && t3 === t1 && t4 === t1 && t5 === t0,
        { t1, t2, t3, t4, t5same: t5 === t0, t5: short(t5).slice(-90) }, [...pf, p4, p5])
    }
  } finally { done(w); await close(w) }
}

/* ---------------- U10 */
if (run('U10')) {
  const w = await open('world')
  try {
    await typeFind(w, 'rl'); const t1 = await tree(w); const p1 = await shotU(w, 'U10-1-rl')
    ck('U10.1 "rl": People with Merlin; one rule; ▾142 on Marlin', t1 === 'TOP | HEAD:People · 10 | COLS | P[Merlin] | RULE | FOLD:▾ 142 · 61 people | F[Marlin]', t1, [p1])
    await typeFind(w, 'hunter'); const t2 = await tree(w); const p2 = await shotU(w, 'U10-2-hunter')
    const u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u142), 500); const t2b = await tree(w)
    ck('U10.2 "hunter": People Hunter, rule, ▾142 Hunter; folding 142 keeps People\'s Hunter and both counts', t2 === 'TOP | HEAD:People · 10 | COLS | P[Hunter] | RULE | FOLD:▾ 142 · 61 people | F[Hunter]' && t2b === 'TOP | HEAD:People · 10 | COLS | P[Hunter] | RULE | FOLD:▸ 142 · 61 people', { t2, t2b }, [p2])
    await tap(w, foldSel(u142), 500)
    const pp = []
    pp.push(...await pressU(w, rowSel(PID.ad2), 'U10-3a-hunter-people-open')); const e1 = await openRow(w)
    pp.push(...await pressU(w, rowSel(PID.ad2, u142), 'U10-3b-hunter-142-pressed')); const e2 = await openRow(w)
    const nEd = await shownCount(w, '#page-admin .acc-edit')
    ck('U10.3 only the copy just pressed has an editor', e1 && !e1.inFold && e2 && e2.inFold && nEd === 1, { first: { inFold: e1?.inFold, short: e1?.short }, second: { inFold: e2?.inFold, short: e2?.short }, editors: nEd }, pp)
    await tap(w, '#accEdCancel', 400)
    await typeFind(w, 'ad'); const t4 = await tree(w); const p4 = await shotU(w, 'U10-4-ad')
    ck('U10.4 "ad": People Kestrel; ▾142 Blade and Nomad only', t4 === 'TOP | HEAD:People · 10 | COLS | P[Kestrel] | RULE | FOLD:▾ 142 · 61 people | F[Blade,Nomad]', t4, [p4])
    await typeFind(w, 'er'); const t5 = await tree(w)
    const lists = [...t5.matchAll(/[PF]\[([^\]]*)\]/g)].map(m => m[1].split(','))
    ck('U10.5 rows A to Z inside each group ("er")', lists.every(a => a.join() === [...a].sort((x, y) => x.localeCompare(y)).join()), t5)
  } finally { done(w); await close(w) }
}

/* ---------------- U11 */
if (run('U11')) {
  const w = await open('world')
  try {
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await tap(w, foldSel(u150), 500)
    await typeFind(w, 'Ranger'); const t1 = await tree(w)
    await clearX(w); const t2 = await tree(w); const p2 = await shotU(w, 'U11-2-cleared')
    ck('U11.1-2 150 open, 142 folded; "Ranger" hides 150 and opens 142; clear puts them back', t1 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && /FOLD:▸ 142 · 61 people \| FOLD:▾ 150 · 1 person \| F\[Mako\]$/.test(t2), { t1, t2: t2.slice(-70) }, [p2])
    await tap(w, foldSel(u142), 500)
    await typeFind(w, 'Ranger'); await tap(w, foldSel(u142), 500); const t3a = await tree(w)
    await clearX(w); const t3 = await tree(w); const p3 = await shotU(w, 'U11-3-cleared-142-open', { top: false })
    ck('U11.3 142 open by hand; folded during "Ranger"; clear → ▾142 open', t3a === 'TOP | FOLD:▸ 142 · 61 people' && /FOLD:▾ 142 · 61 people \| F\[/.test(t3) && /FOLD:▾ 150 · 1 person \| F\[Mako\]$/.test(t3), { t3a, t3: short(t3).slice(-110) }, [p3])
    await typeFind(w, 'Osprey'); await clearX(w); const t4 = await tree(w)
    ck('U11.4 "Osprey" then clear: both folds as before', t4 === t3, t4 === t3 ? 'same' : short(t4))
  } finally { done(w); await close(w) }
}

/* ---------------- U12 */
if (run('U12')) {
  const w = await open('world')
  try {
    const u142 = await foldUnit(w, 142)
    await tap(w, foldSel(u142), 500)
    await tick(w, 'seat:Pilots'); const stays = await w.page.locator('#accFilterPanel:visible').count(); const p1a = await shotU(w, 'U12-1a-pilots-panel', { top: false, extra: 300 })
    await filterClose(w); const fw = await filterWords(w); const t1 = await tree(w)
    const ways = []
    await filterOpen(w); await tap(w, '#accFilter', 400); ways.push((await chips(w)).filter(c => c.endsWith('*')))
    await filterOpen(w); const hd = await w.page.locator('.od-head h4.adm-sub').boundingBox(); await w.page.touchscreen.tap(30, hd.y + 6); await sleep(500); ways.push({ closed: !(await w.page.locator('#accFilterPanel:visible').count()) })
    await filterOpen(w); ways.push((await chips(w)).filter(c => c.endsWith('*'))); await w.page.keyboard.press('Escape'); await sleep(400); ways.push({ closed: !(await w.page.locator('#accFilterPanel:visible').count()), focus: await active(w) })
    await filterOpen(w); ways.push((await chips(w)).filter(c => c.endsWith('*'))); await filterClose(w)
    ck('U12.1 Pilots: panel stays open; Filter · 1; Showing 6 of 11; ticks kept through the three closes', stays && /Filter · 1 \(lit\)/.test(fw) && /HEAD:People · 10 \| SHOW:Showing 6 of 11 · Clear/.test(t1) && ways.filter(Array.isArray).every(a => a.join() === 'seat:Pilots*'), { fw, ways, t1: short(t1).slice(0, 140) }, [p1a])
    await typeFind(w, 'Ranger'); const t2 = await tree(w); const fw2 = await filterWords(w); const p2 = await shotU(w, 'U12-2-pilots-ranger', { hi: true })
    ck('U12.2 Pilots + "Ranger": Filter · 1 lit; ▾142 on Ranger alone under the top row', t2 === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && /lit\)/.test(fw2) && !/unlit/.test(fw2), { t2, fw2 }, [p2])
    await setTicks(w, ['seat:Pilots']); const t3 = await tree(w); const fw3 = await filterWords(w)
    ck('U12.3 untick with "Ranger": the same page, Filter unlit', t3 === t2 && /unlit/.test(fw3), { t3, fw3 })
    await setTicks(w, ['seat:WSOs']); const t4 = await tree(w); const fw4 = await filterWords(w); const p4 = await shotU(w, 'U12-4-wsos-ranger')
    ck('U12.4 WSOs + "Ranger": "Nobody matches." alone; Filter · 1 lit', t4 === NOMATCH && /Filter · 1 \(lit\)/.test(fw4), { t4, fw4 }, [p4])
    await setTicks(w, ['seat:WSOs', 'seat:Pilots']); await clearX(w); const t5 = await tree(w)
    await tap(w, '#accShowing button', 500); const t5b = await tree(w); const fw5 = await filterWords(w)
    ck('U12.5 Pilots, search cleared: Showing 6 of 11 returns; its Clear takes the ticks', /SHOW:Showing 6 of 11 · Clear/.test(t5) && !/SHOW:/.test(t5b) && /unlit/.test(fw5), { t5: short(t5).slice(0, 120), t5b: short(t5b).slice(0, 80), fw5 })
    await setTicks(w, ['seat:Pilots']); await typeFind(w, 'Osprey'); const t6 = await tree(w); const p6 = await shotU(w, 'U12-6-pilots-osprey')
    rec('U12.6 Pilots + "Osprey": the Showing line\'s figures (expected "Showing 1 of 1 · Clear", the lead filed with U3)', t6, [p6])
    await tap(w, '#accShowing button', 500); const t6b = await tree(w); const f6 = await w.page.inputValue('#accFind'); const fw6 = await filterWords(w)
    ck('U12.6 the line\'s Clear: tick goes; Osprey still shown; search still typed', t6b === 'TOP | HEAD:People · 10 | COLS | P[Osprey]' && f6 === 'Osprey' && /unlit/.test(fw6), { t6b, f6, fw6 })
    await clearX(w); await setTicks(w, ['seat:Personnel']); const t7 = await tree(w); const p7 = await shotU(w, 'U12-7-personnel')
    await w.page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await sleep(300); const p7b = await shot(w, 'U12-7-personnel-foot', { x: 0, y: 300, w: 386, h: 560 })
    ck('U12.7 Personnel, no search: People · 10, Showing 0 of 11, heads, "Nobody matches." inside People; Waiting, rules and folds stay; ▾142 Cotter, Ratchet, Widget',
      /^TOP \| WAIT \| nowait \| RULE \| HEAD:People · 10 \| SHOW:Showing 0 of 11 · Clear \| COLS \| NOMATCH\(in People\) \| RULE \| FOLD:▾ 142 · 61 people \| F\[Cotter,Ratchet,Widget\]/.test(t7), t7, [p7, p7b])
    await typeFind(w, 'zzqq'); const t8a = await tree(w)
    await typeFind(w, 'Ranger'); const t8b = await tree(w); const p8 = await shotU(w, 'U12-8a-personnel-ranger')
    await filterOpen(w); await tap(w, '#accFilterClear', 400); await filterClose(w); const t8c = await tree(w); const f8 = await w.page.inputValue('#accFind'); const p8c = await shotU(w, 'U12-8b-clear-all')
    await setTicks(w, ['seat:Personnel']); await clearX(w); const t8d = await tree(w)
    ck('U12.8 Personnel + "zzqq" / "Ranger": the one line; "Clear all" → Ranger under ▾142, search kept; clear → step 7\'s page', t8a === NOMATCH && t8b === NOMATCH && t8c === 'TOP | FOLD:▾ 142 · 61 people | F[Ranger]' && f8 === 'Ranger' && t8d === t7, { t8a, t8b, t8c, f8, back7: t8d === t7 }, [p8, p8c])
    await clearAllTicks(w)
    await setTicks(w, ['seat:Pilots', 'seat:WSOs']); const t9a = await tree(w); const fw9a = await filterWords(w)
    await filterOpen(w)
    const catKey = (await chips(w)).find(c => /^cat:/.test(c))?.replace('*', ''); const roleKey = (await chips(w)).find(c => /^role:/.test(c))?.replace('*', '')
    await filterClose(w)
    await setTicks(w, [catKey]); const t9b = await tree(w); const fw9b = await filterWords(w)
    await setTicks(w, [roleKey]); const t9c = await tree(w); const fw9c = await filterWords(w); const p9 = await shotU(w, 'U12-9-seat-cat-role')
    await filterOpen(w); const chipsNow = await chips(w); await filterClose(w)
    rec('U12.9 several ticks: choices in one group add up; groups each apply; the button counts ticks', { pilotsWsos: [fw9a, (t9a.match(/SHOW:[^|]+/) || [''])[0]], plusCat: [catKey, fw9b, (t9b.match(/SHOW:[^|]+/) || [''])[0]], plusRole: [roleKey, fw9c, (t9c.match(/SHOW:[^|]+/) || [''])[0]], chips: chipsNow }, [p9])
    ck('U12.9 the button counts ticks (2, 3, 4)', /Filter · 2/.test(fw9a) && /Filter · 3/.test(fw9b) && /Filter · 4/.test(fw9c), [fw9a, fw9b, fw9c])
    await clearAllTicks(w)
  } finally { done(w); await close(w) }
}

/* ---------------- U13 */
if (run('U13')) {
  const w = await open('wait')
  try {
    const t1 = await tree(w); const words = await w.page.evaluate(() => [...document.querySelectorAll('#admWaiting .acc-row.req')].map(r => r.innerText.replace(/\s+/g, ' ').trim()))
    const p1 = await shotU(w, 'U13-1-requests')
    ck('U13.1 Waiting with both requests, each with Give access and Refuse', /^TOP \| WAIT \| R\[nova@mail,blaze@mail\] \| RULE \| HEAD:People · 10/.test(t1) && words.every(x => /Give access/.test(x) && /Refuse/.test(x)), words, [p1])
    const R = 'TOP | WAIT | R[nova@mail,blaze@mail] | RULE | '
    await typeFind(w, 'zzqq'); const t2 = await tree(w); const p2 = await shotU(w, 'U13-2-zzqq', { hi: true })
    ck('U13.2 "zzqq": both requests, a rule, "Nobody matches." alone (compare q1-rec-p-nobody)', t2 === R + 'NOMATCH', t2, [p2])
    const t3 = {}; const p3 = []
    for (const s of ['Nova', 'nova@mail', 'Blaze']) { await typeFind(w, s); t3[s] = await tree(w); p3.push(await shotU(w, 'U13-3-' + s.replace('@', '-at-'))) }
    ck('U13.3 "Nova", "nova@mail", "Blaze": the same as step 2', Object.values(t3).every(t => t === t2), t3, p3)
    await typeFind(w, 'Osprey'); const t4 = await tree(w); const p4 = await shotU(w, 'U13-4-osprey', { hi: true })
    ck('U13.4 "Osprey": requests, a rule, People · 10, Osprey (compare q1-rec-p-osprey)', t4 === R + 'HEAD:People · 10 | COLS | P[Osprey]', t4, [p4])
    await typeFind(w, 'Ranger'); const t5 = await tree(w); const p5 = await shotU(w, 'U13-5-ranger')
    ck('U13.5 "Ranger": requests, one rule, ▾142 on Ranger', t5 === R + 'FOLD:▾ 142 · 61 people | F[Ranger]', t5, [p5])
    await setTicks(w, ['seat:WSOs']); const t6a = await tree(w); await setTicks(w, ['seat:WSOs', 'seat:Personnel']); const t6b = await tree(w); const p6 = await shotU(w, 'U13-6-personnel')
    ck('U13.6 WSOs, then Personnel: neither request filtered', t6a.startsWith('TOP | WAIT | R[nova@mail,blaze@mail]') && t6b.startsWith('TOP | WAIT | R[nova@mail,blaze@mail]'), { t6a, t6b }, [p6])
    await clearAllTicks(w); await clearX(w); const t7 = await tree(w)
    ck('U13.7 clear: the whole page', t7 === t1, t7 === t1 ? 'same as step 1' : t7)
  } finally { done(w); await close(w) }
}

say('ALL ERRS', JSON.stringify(ERRS))
dump('p-b-results.json')
await closeAll()
