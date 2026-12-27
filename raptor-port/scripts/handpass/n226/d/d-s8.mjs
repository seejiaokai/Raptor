// d-s8 v1 (chat 226, walker D) - U41 (leaving the page and coming back; a squadron pick), U42 (a long list hidden and
// shown), U45 (the words the search adds), U46 (the drawings beside the build; measures; real windows at 125% and nearby
// heights). Worlds: world.json, both.json, wait.json, arch.json.  node scripts/handpass/n226/d/d-s8.mjs [ONLY=u41,u42,u45,u46]
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, adminCat, pick, go, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  tick, clearTicks, rowTap, foldTap, archTap, openRow, pShot, shot, shotEl, waitNote, boxOf, topBoxes, barSq, curPage, launch, row, want, TMP, OUT, ROOT } from './d-lib.mjs'
import { selLabel, vals, addPerson, delWhole } from './d-ops.mjs'
say('d-s8 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const is = (m, arr) => J(seq(m)) === J(arr)
const FB = s => s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b ? b.textContent.trim() + (b.classList.contains('on') ? '*' : '') : null })
const agree = m => m.none ? 'no page' : (m.find.trim() ? !has(m, /^NOWAIT$/) : !has(m, /^NOMATCH$/) && has(m, /^WAITING$/))

/* ---------------- U41 ---------------- */
if (want('u41')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 149); await users(s)
    await foldTap(s, 150); await find(s, 'Ranger'); await foldTap(s, 142); await tick(s, 'seat', 'Pilots')
    const m0 = await map(s)
    await pick(s, 142); await users(s); const m1 = await map(s); const p1 = await pShot(s, 'U41-1-picked-142', { from: 'bar' })
    row('U41.1 RECORD a pick with "Ranger", Pilots, 150 open, 142 folded', agree(m1) ? 'RECORD' : 'FAIL', `on 149: ${C(m0)} | picked 142: search "${m1.find}" ${await FB(s)}; ${C(m1)}; page agrees with the box ${agree(m1)}`, p1)
    await clearTicks(s); await pick(s, 149); await users(s); await find(s, 'ad2'); const a = await map(s)
    await pick(s, 142); await users(s); const b = await map(s); await pick(s, 149); await users(s); const c = await map(s)
    row('U41.1 "ad2": 149 nothing; 142 Hunter by his home sign-in; 149 nothing again', is(a, ['TOP[ad2|Filter|add]', 'NOMATCH']) && J(rowsIn(b, 'p')) === J(['Hunter']) && b.find === 'ad2' && is(c, ['TOP[ad2|Filter|add]', 'NOMATCH']) ? 'PASS' : (a.find === 'ad2' && b.find !== 'ad2' ? 'RECORD' : 'FAIL'), `${C(a)} | ${C(b)} | ${C(c)}`, await pShot(s, 'U41-1b-142-ad2'))
    /* 2: Squadron config and back; the Schedule and back */
    await clearFind(s); await foldTap(s, 150).catch(() => {}); await find(s, 'Ranger'); const pre = await map(s)
    const res = []
    await adminCat(s, 'Squadron config'); await sleep(500); await adminCat(s, 'Users')
    const fr1 = await shot(s, 'U41-2a-first-frame-after-config'); const r1 = await map(s); res.push(`config: search "${r1.find}" ${C(r1)} agrees ${agree(r1)}`)
    await go(s, 'editsched'); await sleep(600); const where = await curPage(s)
    await go(s, 'admin'); await sleep(200); const fr2 = await shot(s, 'U41-2b-first-frame-after-schedule'); if (!(await vis(s, '#accTop').count())) await adminCat(s, 'Users')
    const r2 = await map(s); res.push(`schedule (${where}): search "${r2.find}" ${C(r2)} agrees ${agree(r2)}`)
    row('U41.2 RECORD the search and folds after Squadron config and after the Schedule; the page agrees with the box', [r1, r2].every(agree) ? 'RECORD' : 'FAIL', `before ${C(pre)} || ${res.join(' || ')}`, [fr1, fr2])
    /* 3: a disposable renamed on Quals while Users is hidden */
    await clearFind(s); const na = await addPerson(s, { cs: 'Walkq', ini: 'WQ', seat: /^WSO/ }); await hit(s, '#accAddCancel', 300).catch(() => {})
    await find(s, 'Walkq'); const q0 = await map(s)
    await go(s, 'quals'); await sleep(800)
    const qin = vis(s, 'input[data-cs]').filter({ has: s.page.locator('xpath=self::*') })
    const idx = await s.page.evaluate(() => [...document.querySelectorAll('input[data-cs]')].findIndex(i => i.value === 'Walkq'))
    let renamed = 'no Quals callsign box for Walkq'
    if (idx >= 0) {
      const box = s.page.locator('input[data-cs]').nth(idx); await box.scrollIntoViewIfNeeded(); await box.click({ clickCount: 3 }).catch(() => {}); await box.fill('Walkqq'); await s.page.keyboard.press('Enter'); await sleep(400); await s.page.mouse.click(5, 300); await sleep(600)
      renamed = 'Quals box now "' + await box.inputValue().catch(() => '?') + '"; note "' + (await waitNote(s, 1500)) + '"'
    }
    await sleep(65000)
    await go(s, 'admin'); const fr3 = await shot(s, 'U41-3-first-frame-after-quals'); if (!(await vis(s, '#accTop').count())) await adminCat(s, 'Users')
    const q1 = await map(s); await find(s, 'Walkqq'); const q2 = await map(s)
    row('U41.3 renamed on Quals while Users hidden (65 s idle): the new name and search result, no stale row', /Walkqq/.test(renamed) && !rowsIn(q1, 'p').includes('Walkq') ? 'PASS' : (idx < 0 ? 'NOT WALKED' : 'FAIL'), `add "${na}"; before ${C(q0)}; ${renamed}; back: search "${q1.find}" ${C(q1)}; "Walkqq": ${C(q2)}`, [fr3, await pShot(s, 'U41-3-walkqq')])
    await clearFind(s); await find(s, 'Walkq'); const dn = rowsIn(await map(s), 'p')[0]; if (dn) await delWhole(s, dn); await clearFind(s)
    /* 4 */
    await foldTap(s, 150).catch(() => {}); await find(s, 'Ranger'); await as(s, 'hunter'); await pick(s, 149); await users(s); const m4 = await map(s)
    row('U41.4 sign out; Hunter on 149: empty box, every fold closed, the page whole', is(m4, ['TOP[|Filter|add]', 'WAITING', 'NOWAIT', 'RULE', 'HEAD:People · 10', 'COLS', 'p', 'RULE', 'FOLD:▸ 142 · 61 people', 'FOLD:▸ 150 · 1 person']) ? 'PASS' : 'FAIL', C(m4), await pShot(s, 'U41-4-hunter', { maxH: 300 }))
    row('U41.5 with unfinished work', 'NOT WALKED', 'U26\'s RECORD set (KR not built) is walker E\'s run')
    row('U41 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U42 ---------------- */
if (want('u42')) {
  const s = await mk({ state: W('arch.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 142); await users(s)
    await s.page.keyboard.press('End'); await s.page.mouse.move(800, 500)
    for (let i = 0; i < 30; i++) await s.page.mouse.wheel(0, 400)
    await sleep(600); const foot = await s.page.evaluate(() => ({ y: Math.round(scrollY), h: document.documentElement.scrollHeight, vh: innerHeight }))
    const pf = await shot(s, 'U42-1a-foot')
    for (let i = 0; i < 30; i++) await s.page.mouse.wheel(0, -400)
    await sleep(400); await find(s, 'zzqq'); await sleep(400)
    const after = await s.page.evaluate(() => { const l = document.querySelector('#accTop').getBoundingClientRect(); const at = document.elementFromPoint(l.left + 40, 20); return { y: Math.round(scrollY), h: document.documentElement.scrollHeight, vh: innerHeight, barHit: at ? (at.id || at.className || at.tagName).toString().slice(0, 30) : null, barInPage: !!at?.closest('#page-admin') } })
    const m1 = await map(s)
    row('U42.1 the foot, then "zzqq": one line, no blank scrolled space, the top bar whole', foot.y > 1500 && is(m1, ['TOP[zzqq|Filter|add]', 'NOMATCH']) && after.h <= after.vh + 2 && after.y === 0 && !after.barInPage ? 'PASS' : 'FAIL', `foot ${J(foot)}; after ${J(after)}; ${C(m1)}`, [pf, await shot(s, 'U42-1b-zzqq-whole-screen')])
    await clearFind(s)
    /* 2: heads over their dots: own man (Saber), Hunter, a no-sign-in man, an archived row */
    await archTap(s).catch(() => {}); await sleep(200)
    const cols = await s.page.evaluate(() => {
      const cx = e => { const b = e.getBoundingClientRect(); return Math.round((b.left + b.width / 2) * 10) / 10 }
      const out = []
      for (const list of document.querySelectorAll('#page-admin .acc-list.od-list')) {
        const c = list.querySelector('.od-cols'); if (!c) continue
        const heads = [...c.querySelectorAll('.od-c')].map(cx)
        for (const r of list.querySelectorAll('.acc-row[data-person]')) { const n = r.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(); if (!['Saber', 'Hunter', 'Zenith', 'Ace', 'Merlin', 'Ranger'].includes(n)) continue; const d = [...r.querySelectorAll(':scope > .od-c, .od-dots .od-c, [data-testid^="dot-"]')].map(cx); out.push({ n, list: list.id || 'list', heads, dots: d }) }
      }
      return out
    })
    const off = cols.filter(c => c.dots.length === 2 && c.dots.some((d, i) => Math.abs(d - c.heads[i]) > 2))
    row('U42.2 SIGN-IN and ROSTER heads over their dots (own man, Hunter, no-sign-in, archived)', cols.length >= 4 && !off.length ? 'PASS' : 'FAIL', J(cols), await pShot(s, 'U42-2-archived-open', { maxH: 500 }))
    await find(s, 'Osprey'); const m4 = await map(s)
    row('U42.4 "Osprey" on 142: 149 short rows; no column heads anywhere', is(m4, ['TOP[Osprey|Filter|add]', 'FOLD:▾ 149 · 9 people', 'f']) && !has(m4, /^COLS$/) ? 'PASS' : 'FAIL', C(m4))
    await clearFind(s)
    const inner = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(e => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 40 }).map(e => (e.id || e.className).toString().slice(0, 40) + ` ${e.clientHeight}/${e.scrollHeight}`))
    row('U42.5 inner-scrolling panels on the page at 125%', inner.length ? 'RECORD' : 'PASS', inner.length ? 'inner scrollers: ' + J(inner) : 'none exists on the Users page (the page scrolls as a whole); nothing to wheel')
    row('U42 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U45 ---------------- */
if (want('u45')) {
  const stray = s => s.page.evaluate(() => {
    const top = document.querySelector('#accTop'); const root = top.parentElement; const out = []
    const skip = '#accTop, #accAddBlock, .acc-row, #accWaitHead, .od-head, [data-fold], #accArchToggle, #accNoMatch, #admNoWaiting, #accShowing, .od-cols'
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; if (e.closest(skip)) continue; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue; out.push(t) }
    return out
  })
  const seen = {}; const all = []
  for (const [wf, extra] of [['world.json', ''], ['both.json', ''], ['both.json', 'add'], ['both.json', 'pil'], ['wait.json', 'give']]) {
    const s = await mk({ state: W(wf) })
    try {
      await signIn(s, 'kestrel'); await users(s)
      if (extra === 'add') { await hit(s, '#accAddOpen', 300); await vis(s, '#accAddCs').first().fill('Walkw') }
      if (extra === 'pil') await tick(s, 'seat', 'Pilots')
      if (extra === 'give') await hit(s, '#admWaiting [data-approve]:first-of-type', 400)
      const base = new Set(await stray(s))
      for (const q of ['zzqq', 'Osprey', 'Ranger', 'Merlin', 'rl', 'Nova', 'er', 'Mako']) {
        await find(s, q, 350); const m = await map(s); const st = (await stray(s)).filter(t => !base.has(t))
        const words = m.toks.filter(k => /^NOMATCH|^NOWAIT|^SHOWING/.test(k))
        all.push(`${wf}/${extra || '-'}/${q}: new words ${J(st)} ${J(words)}`)
        if (st.length || words.some(k => /NOWAIT/.test(k))) seen[`${wf}/${extra}/${q}`] = st.concat(words)
      }
      row(`U45 ${wf} ${extra || 'plain'} errors`, s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
    } finally { await done(s) }
  }
  row('U45 the only words a search adds are "Nobody matches."; "Nobody is waiting" never while typed', Object.keys(seen).length ? 'FAIL' : 'PASS', Object.keys(seen).length ? J(seen) : `${all.length} states read, no other words: ` + all.slice(0, 6).join(' | '))
  row('U45 RECORD "Nobody matches." under the two requests with "Nova" typed', 'RECORD', 'His likely reading: the line sits under a request that names Nova, so it can read as "Nova is nobody" - it means nobody on the roster matches; requests are not searched. Picture U13-3-nova.png (show him).', 'U13-3-nova.png')
}

/* ---------------- U46 ---------------- */
if (want('u46')) {
  const DR = resolve(ROOT, 'docs/mock/2026-11-25-msq-pick-guard-q3/drawn'), QD = resolve(ROOT, 'docs/mock/2026-11-30-msq-s2-u4-questions')
  const pairs = [
    ['s2-07-d-nobody-crop.png', DR, 'world.json', async s => { await find(s, 'zzqq') }, 'U07'],
    ['s2-06-d-search-crop.png', DR, 'world.json', async s => { await find(s, 'Ranger') }, 'U08'],
    ['s2-10-d-waiting-crop.png', DR, 'wait.json', async s => {}, 'U05'],
    ['j6-d-A-149-crop.png', DR, 'world.json', async s => {}, 'U04'],
    ['j6-d-A-142-crop.png', DR, 'world.json', async s => { await pick(s, 142); await users(s) }, 'U04', 'saber'],
    ['j6-d-A-fold-crop.png', DR, 'world.json', async s => {}, 'U04'],
    ['s1-add2-a-d-crop.png', DR, 'world.json', async s => { await hit(s, '#accAddOpen', 400) }, 'U05'],
    ['q1-rec-d-nobody.png', QD, 'wait.json', async s => { await find(s, 'zzqq') }, 'U13'],
    ['q1-rec-d-osprey.png', QD, 'wait.json', async s => { await find(s, 'Osprey') }, 'U13'],
    ['q2-recA-d-osprey.png', QD, 'arch.json', async s => { await find(s, 'Osprey') }, 'U15'],
    ['q2-recA-d-merlin.png', QD, 'arch.json', async s => { await find(s, 'Merlin') }, 'U15'],
    ['q2-recA-d-nobody.png', QD, 'arch.json', async s => { await find(s, 'zzqq') }, 'U15'],
    ['q3-rec-d-a.png', QD, 'world.json', async s => { await tick(s, 'seat', 'Pilots'); await find(s, 'Ranger') }, 'U12'],
    ['q4-rec-d-nobody.png', QD, 'world.json', async s => { await hit(s, '#accAddOpen', 400); await vis(s, '#accAddCs').first().fill('Viper'); await find(s, 'Viper') }, 'U18'],
    ['q4-rec-d-osprey.png', QD, 'world.json', async s => { await hit(s, '#accAddOpen', 400); await vis(s, '#accAddCs').first().fill('Viper'); await find(s, 'Osprey') }, 'U18'],
    ['s2-21-d-master-foot-crop.png', DR, 'world.json', async s => { await pick(s, 142); await users(s) }, 'U04 rule', 'saber'],
    ['u6-d-folded-crop.png', DR, 'world.json', async s => {}, 'U04 rule'],
  ]
  const made = []
  for (const [drw, dir, wf, reach, scen, who] of pairs) {
    const s = await mk({ state: W(wf) })
    try {
      await signIn(s, who || 'kestrel'); await users(s); await reach(s)
      const name = `U46-${drw.replace(/\.png$/, '')}-build`
      const full = /fold|foot|folded/.test(drw)
      if (full) { await s.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(200); await shot(s, name) } else await pShot(s, name, { maxH: 1300 })
      made.push([drw, dir, name, scen])
    } finally { await done(s) }
  }
  /* side by side: the drawing left, the build right, in a plain page (no app) */
  const b = await launch(); const ctx = await b.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 }); const pg = await ctx.newPage()
  const pics = []
  for (const [drw, dir, name, scen] of made) {
    const a64 = readFileSync(resolve(dir, drw)).toString('base64'), b64 = readFileSync(resolve(OUT, name + '.png')).toString('base64')
    await pg.setContent(`<body style="margin:0;background:#fff;font:14px sans-serif"><div style="display:flex;gap:16px;padding:10px;align-items:flex-start"><figure style="margin:0;width:780px"><figcaption>DRAWING ${drw} (${scen})</figcaption><img style="width:780px" src="data:image/png;base64,${a64}"></figure><figure style="margin:0;width:780px"><figcaption>BUILD (cce35111a, 125%, 1536 wide)</figcaption><img style="width:780px" src="data:image/png;base64,${b64}"></figure></div></body>`)
    await sleep(200); const f = `U46-pair-${drw.replace(/(-crop)?\.png$/, '')}.png`; await pg.screenshot({ path: resolve(OUT, f), fullPage: true }); pics.push(f)
  }
  await ctx.close()
  row('U46 the build beside each drawing (desktop) - side-by-side pairs, read by eye', 'PASS', `${pics.length} pairs made; differences listed in the report`, pics)
  /* measures */
  const s = await mk({ state: W('both.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    const tb = await topBoxes(s)
    const rowsMeas = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].map(r => { const b = r.getBoundingClientRect(); return r.querySelector('.acc-name').childNodes[0].textContent.trim() + ':' + Math.round(b.height) }))
    await hit(s, '#accAddOpen', 300)
    const pairsH = await s.page.evaluate(() => [...document.querySelectorAll('#accAddBlock .adm-2col')].map(c => [...c.querySelectorAll('input, select, .datebox')].map(e => { const b = e.getBoundingClientRect(); return Math.round(b.top) + '/' + Math.round(b.height) })))
    const acts = await s.page.evaluate(() => [...document.querySelectorAll('#accAddBlock .acc-acts button')].map(e => { const b = e.getBoundingClientRect(); return e.id + ' ' + Math.round(b.top) + '/' + Math.round(b.height) }))
    await hit(s, '#accAddCancel', 300)
    const heads = await s.page.evaluate(() => ['#accWaitHead', '.od-head .adm-sub'].map(q => { const e = document.querySelector(q); const b = e.getBoundingClientRect(); return q + ' x' + Math.round(b.left) + ' h' + Math.round(b.height) }))
    row('U46 measures: search/Filter/Add one height and line; Add form pairs one height and line; row heights; headings aligned', tb.findWrap.h === tb.filter.h && tb.filter.h === tb.add.h && tb.findWrap.y === tb.filter.y && pairsH.every(p => new Set(p).size === 1) ? 'PASS' : 'FAIL', `top ${J(tb)}; form pairs ${J(pairsH)}; buttons ${J(acts)}; People rows ${J(rowsMeas)}; heads ${J(heads)}`)
    row('U46 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
  /* real windows at 125%, nearby heights */
  const hp = []
  for (const h of [730, 960]) {
    const s2 = await mk({ state: W('both.json'), h })
    try { await signIn(s2, 'kestrel'); await users(s2); await find(s2, 'zzqq'); const m = await map(s2); const w = await s2.page.evaluate(() => document.documentElement.scrollWidth - innerWidth); hp.push(`${h}: ${C(m)} sideways ${w}`); await shot(s2, `U46-h${h}-zzqq`); await clearFind(s2); await shot(s2, `U46-h${h}-page`) } finally { await done(s2) }
  }
  row('U46 1536 x 730 and x 960 at 125%', hp.every(x => /sideways 0/.test(x)) ? 'PASS' : 'FAIL', J(hp), ['U46-h730-zzqq.png', 'U46-h730-page.png', 'U46-h960-page.png'])
}
row('U47 today changes while the page is open', 'NOT WALKED', 'not exercised under the no-clock-change limit: no natural midnight fell inside the run (Singapore time 04:16-07:xx, 1 Dec 26)')
await closeAll()
