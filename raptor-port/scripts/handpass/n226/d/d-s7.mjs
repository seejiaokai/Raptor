// d-s7 v1 (chat 226, walker D) - U33..U38: landings clear the search ("Edit on 142 →", bell lines, the Plan lines) and
// what one squadron's search can show of another's men. Worlds: world.json, wait.json (d-world's presses).
// node scripts/handpass/n226/d/d-s7.mjs [ONLY=u33,u34,u35,u36,u37,u38]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, go, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  filterOpen, filterClose, tick, clearTicks, rowTap, foldTap, archTap, openRow, lineBtn, pShot, shot, shotEl, waitNote, noteNow, pickDate, focusNow, barSq, curPage, row, want, TMP } from './d-lib.mjs'
import { selLabel, vals, addPerson, delWhole, archWhole, delArchived } from './d-ops.mjs'
say('d-s7 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
const is = (m, arr) => J(seq(m)) === J(arr)
const FB = s => s.page.evaluate(() => { const b = document.querySelector('#accFilter'); return b ? b.textContent.trim() + (b.classList.contains('on') ? '*' : '') : null })
/* the ringed row: who, where, on screen and not covered */
const ringed = s => s.page.evaluate(() => {
  const r = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].filter(e => e.getBoundingClientRect().height > 1)
  return r.map(e => { const b = e.getBoundingClientRect(); const at = document.elementFromPoint(b.left + 30, b.top + Math.min(b.height / 2, 16)); const where = e.closest('#accArchList') ? 'archived' : e.closest('[data-testid="acc-folds"]') ? 'fold ' + (e.closest('.od-arch')?.querySelector('[data-fold]')?.textContent.trim() || '') : 'people'; return { name: e.querySelector('.acc-name')?.childNodes[0]?.textContent.trim(), where, top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight, onScreen: b.top >= 0 && b.bottom <= innerHeight, hitSelf: !!(at && e.contains(at)), open: !!e.querySelector('.acc-edit'), outline: getComputedStyle(e).boxShadow.slice(0, 60) + ' ' + getComputedStyle(e).outlineStyle } })
})
async function bellOpen(s) { if (!(await vis(s, '[data-testid="bell-list"]').count())) await hit(s, '#notifyBell', 500) }
async function bellClose(s) { if (await vis(s, '[data-testid="bell-list"]').count()) { await s.page.keyboard.press('Escape'); await sleep(300); if (await vis(s, '[data-testid="bell-list"]').count()) await hit(s, '#notifyBell', 300) } }
const bellLines = async s => { await bellOpen(s); const r = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-list"] .bl-line')].map(b => ({ id: b.dataset.testid, t: b.textContent.replace(/\s+/g, ' ').trim().slice(0, 160) }))); return r }
async function bellTap(s, re) { await bellOpen(s); const l = vis(s, '[data-testid="bell-list"] .bl-line').filter({ hasText: re }).first(); if (!(await l.count())) { say('  bellTap: none', re); await bellClose(s); return null } const t = (await l.textContent()).replace(/\s+/g, ' ').trim(); await l.click(); await sleep(1200); return t }
async function offers(s) { if (!(await vis(s, '#sqnMenuBtn').count())) return ['(no picker; bar ' + (await barSq(s)) + ')']; await hit(s, '#sqnMenuBtn', 400); const r = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().height > 0).map(e => e.textContent.replace(/\s+/g, ' ').trim())); await s.page.keyboard.press('Escape'); await sleep(300); return r }
const usersHere = async s => (await curPage(s)) === 'admin' && (await vis(s, '#accTop').count()) > 0

/* ---------------- U33 ---------------- */
if (want('u33')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'hunter'); await pick(s, 149); await users(s)
    await tick(s, 'seat', 'Pilots'); await find(s, 'Ranger'); await rowTap(s, 'Ranger', 142)
    const o0 = await openRow(s); const hasLink = o0?.btns.some(b => /accEdEditOn\|Edit on 142 →/.test(b))
    await hit(s, '#accEdEditOn', 1200)
    const bar = await barSq(s); const m1 = await map(s); const rg = await ringed(s); const o1 = await openRow(s); const fb = await FB(s)
    const p1 = await shot(s, 'U33-1-landed-142')
    row('U33.1 "Edit on 142 →" from Ranger\'s short row (Pilots, "Ranger" on 149)', hasLink && bar === '142' && m1.find === '' && fb === 'Filter' && has(m1, /^HEAD:People · 61$/) && /RULE \/ FOLD:▸ 149 · 10 people \/ FOLD:▸ 150 · 1 person$/.test(C(m1)) && rg.length === 1 && rg[0].name === 'Ranger' && rg[0].where === 'people' && rg[0].onScreen && rg[0].hitSelf && o1?.name === 'Ranger' && !o1.short ? 'PASS' : 'FAIL',
      `link ${hasLink}; bar ${bar}; search "${m1.find}"; ${fb}; ${C(m1).slice(0, 90)}…${C(m1).slice(-70)}; ring ${J(rg)}; open ${o1?.name} short=${o1?.short}`, p1)
    await hit(s, '#accEdCancel', 300); const c1 = !(await openRow(s)); await rowTap(s, 'Ranger', 'p'); await vis(s, '#accEdName').first().click(); await s.page.keyboard.press('Escape'); await sleep(300); const c2 = !(await openRow(s))
    await find(s, 'zzqq'); const m2 = await map(s); await clearFind(s)
    row('U33.2 the landed row closes by Cancel and Escape; "zzqq" on 142 alone', c1 && c2 && is(m2, ['TOP[zzqq|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', `cancel ${c1} escape ${c2}; ${C(m2)}`)
    await pick(s, 149); await users(s); const m3 = await map(s); const fb3 = await FB(s)
    const agree = m3.find ? !has(m3, /^HEAD:People · 10$/) || true : has(m3, /^WAITING/)
    row('U33.3 RECORD back on 149: search and tick', 'RECORD', `search "${m3.find}", ${fb3}; page ${C(m3)}; page agrees with the box ${m3.find === '' ? /^TOP\[\|/.test(C(m3)) && has(m3, /^WAITING/) : !has(m3, /^WAITING|NOWAIT/)}`, await pShot(s, 'U33-3-back-149', { from: 'bar' }))
    /* 4: as Saber - Hunter's copy on 149's People, then his home fold */
    await as(s, 'saber'); await pick(s, 149); await users(s)
    await find(s, 'Hunter'); await rowTap(s, 'Hunter', 'p'); const oh = await openRow(s); const l4a = oh?.btns.some(b => /Edit on 142/.test(b))
    if (l4a) await hit(s, '#accEdEditOn', 1200)
    const r4a = { bar: await barSq(s), find: (await map(s)).find, ring: await ringed(s), open: (await openRow(s))?.name }
    const p4a = await shot(s, 'U33-4a-from-hunter-people')
    await pick(s, 149); await users(s); await find(s, 'Hunter'); await rowTap(s, 'Hunter', 142); const oh2 = await openRow(s); const l4b = oh2?.btns.some(b => /Edit on 142/.test(b))
    if (l4b) await hit(s, '#accEdEditOn', 1200)
    const r4b = { bar: await barSq(s), find: (await map(s)).find, ring: await ringed(s), open: (await openRow(s))?.name }
    row('U33.4 from Hunter\'s People copy and his home fold (Saber)', l4a && l4b && [r4a, r4b].every(r => r.bar === '142' && r.find === '' && r.ring.length === 1 && r.ring[0].name === 'Hunter' && r.ring[0].onScreen && r.open === 'Hunter') ? 'PASS' : 'FAIL', `People copy short=${oh?.short} link ${l4a} -> ${J(r4a)} | fold copy short=${oh2?.short} link ${l4b} -> ${J(r4b)}`, [p4a, await shot(s, 'U33-4b-from-hunter-fold')])
    if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
    /* 5: a foreign man with no sign-in (a 142 man with no sign-in), from 149 */
    const nos = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="acc-groups"] .acc-row[data-person]')].filter(r => /^no sign-in/.test(r.querySelector('.acc-sub')?.textContent.trim() || '')).map(r => r.querySelector('.acc-name').childNodes[0].textContent.trim()))
    const man = nos.find(n => n === 'Zenith') || nos[0]
    await pick(s, 149); await users(s); await find(s, man); await rowTap(s, man, 142); const o5 = await openRow(s)
    if (o5?.btns.some(b => /Edit on 142/.test(b))) await hit(s, '#accEdEditOn', 1200)
    const o5b = await openRow(s); const rg5 = await ringed(s)
    row('U33.5 a foreign man with no sign-in: the landing opens his whole row with "Give sign-in"', (await barSq(s)) === '142' && o5b?.name === man && !o5b.short && o5b.btns.some(b => /Give sign-in/i.test(b)) && rg5[0]?.onScreen ? 'PASS' : 'FAIL', `${man}: short ${J(o5?.lines)} ${J(o5?.btns)} -> ${J(o5b?.btns)} ring ${J(rg5)}`, await shot(s, 'U33-5-no-signin-landed'))
    if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
    await as(s, 'kestrel'); await users(s); await find(s, 'Ranger'); await rowTap(s, 'Ranger', 142); const o6 = await openRow(s)
    row('U33.6 Kestrel on Ranger\'s short row: no "Edit on 142 →"', o6?.short && !o6.btns.some(b => /Edit on/.test(b)) ? 'PASS' : 'FAIL', J(o6?.btns), await shotEl(s, 'U33-6-kestrel-no-link', vis(s, '#page-admin .acc-edit').first(), 40))
    row('U33.7 with unsaved work', 'NOT WALKED', 'U26\'s RECORD set (KR not built) is walker E\'s run')
    row('U33 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U34 ---------------- */
if (want('u34')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 142); await users(s)
    await foldTap(s, 149); await rowTap(s, 'Osprey', 149); await hit(s, lineBtn(142, 'view'), 300); await hit(s, '#accEdSave', 200); const n0 = await waitNote(s); await sleep(500)
    await pick(s, 149); await users(s); const na = await archWhole(s, 'Merlin')
    await as(s, 'kestrel'); await users(s)
    const lines = await bellLines(s); await bellClose(s)
    row('U34 set-up: the route used and the lines on Kestrel\'s bell', lines.some(l => /Osprey/.test(l.t)) && lines.some(l => /Merlin/.test(l.t)) ? 'PASS' : 'NOT WALKED', `Saber gave Osprey View of 142 ("${n0}") and archived Merlin ("${na}"); Kestrel's bell: ${J(lines.map(l => l.t))}`, await shotEl(s, 'U34-0-bell', '#notifyBell', 4))
    /* 1 */
    await archTap(s); await find(s, 'zzqq'); const t1 = await bellTap(s, /Osprey/)
    const m1 = await map(s); const rg1 = await ringed(s); const p1 = await shot(s, 'U34-1-landed-osprey')
    row('U34.1 "zzqq", tap the line about Osprey: search cleared, whole page, Osprey ringed and on screen; Archived (opened before) RECORD', m1.find === '' && has(m1, /^WAITING/) && has(m1, /^HEAD:People · 9/) && rg1.length === 1 && rg1[0].name === 'Osprey' && rg1[0].onScreen && rg1[0].hitSelf ? 'PASS' : 'FAIL',
      `line "${t1}"; ${C(m1)}; ring ${J(rg1)}; Archived now ${m1.toks.find(k => k.startsWith('ARCH'))} (was opened by hand before)`, p1)
    /* 2 */
    await find(s, 'zzqq'); const t2 = await bellTap(s, /Merlin/); const m2 = await map(s); const rg2 = await ringed(s); const p2 = await shot(s, 'U34-2-landed-merlin')
    await find(s, 'Osprey'); await clearFind(s); const m2b = await map(s)
    row('U34.2 tap the line about Merlin: cleared, Archived open, Merlin ringed in sight; "Osprey" and clear keep it open', m2.find === '' && has(m2, /^ARCH:▾ Archived · 1/) && rg2[0]?.name === 'Merlin' && rg2[0].where === 'archived' && rg2[0].onScreen && has(m2b, /^ARCH:▾/) ? 'PASS' : 'FAIL', `line "${t2}"; ${C(m2)}; ring ${J(rg2)}; after Osprey+clear ${m2b.toks.find(k => k.startsWith('ARCH'))}`, p2)
    /* 3 */
    await find(s, 'nobodyhere'); await s.page.evaluate(() => window.scrollTo(0, 0)); const t3 = await bellTap(s, /Merlin/); const m3 = await map(s); const rg3 = await ringed(s)
    row('U34.3 the same line again after another no-match search: a fresh landing', m3.find === '' && rg3[0]?.name === 'Merlin' && rg3[0].onScreen ? 'PASS' : 'FAIL', `${C(m3).slice(0, 80)}; ring ${J(rg3)}`)
    /* 4 */
    await tick(s, 'seat', 'Pilots'); await find(s, 'zzqq'); await bellTap(s, /Osprey/); const m4 = await map(s); const rg4 = await ringed(s); const fb4 = await FB(s)
    await clearTicks(s); await tick(s, 'seat', 'Personnel'); await find(s, 'zzqq'); await bellTap(s, /Osprey/); const m4b = await map(s); const rg4b = await ringed(s); const fb4b = await FB(s); const p4 = await shot(s, 'U34-4-personnel-landing')
    row('U34.4 a tick that keeps him stays; Personnel (hides him) RECORD', fb4 === 'Filter · 1*' && rg4[0]?.name === 'Osprey' && rg4[0].onScreen ? 'RECORD' : 'FAIL', `Pilots: ${fb4} search "${m4.find}" ring ${J(rg4)} | Personnel: ${fb4b} search "${m4b.find}" Osprey shown ${rowsIn(m4b, 'p').includes('Osprey')}; ring ${J(rg4b)}; ${C(m4b)}`, p4)
    await clearTicks(s)
    /* 5 */
    await clearFind(s); await rowTap(s, 'Osprey'); await vis(s, '#accEdName').first().fill('walk9@mail'); await find(s, 'Osprey'); await bellTap(s, /Osprey/)
    const m5 = await map(s); const rg5 = await ringed(s); const v5 = await s.page.inputValue('#accEdName').catch(() => null)
    row('U34.5 RECORD Osprey\'s row open and typed, "Osprey" typed, tap his line', rg5[0]?.name === 'Osprey' && rg5[0].onScreen ? 'RECORD' : 'FAIL', `search "${m5.find}"; typing "${v5}"; open ${(await openRow(s))?.name}; ring ${J(rg5)}`, await shot(s, 'U34-5-own-row-typed'))
    if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
    /* 6 */
    await clearFind(s); await rowTap(s, 'Falcon'); await bellTap(s, /Osprey/); const o6 = await openRow(s); const rg6 = await ringed(s)
    row('U34.6 RECORD another man\'s editor open at the tap', 'RECORD', `Falcon's editor before; after the tap open row: ${o6?.name ?? 'none'}; ring ${J(rg6)}`, await shot(s, 'U34-6-other-editor'))
    row('U34 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U35 ---------------- */
if (want('u35')) {
  const s = await mk({ state: W('world.json') })
  try {
    /* Saber switches 149's lines on in his bell (U3's route) */
    await signIn(s, 'saber'); await bellOpen(s)
    const chips = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')))
    const c149 = vis(s, '[data-testid="bell-show"] button').filter({ hasText: '149' }).first()
    if (await c149.count() && (await c149.getAttribute('aria-pressed')) !== 'true') await hit(s, c149, 400)
    const chips2 = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="bell-show"] button')].map(b => b.textContent.trim() + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')))
    await bellClose(s)
    await as(s, 'kestrel'); await users(s); await foldTap(s, 150); await rowTap(s, 'Mako', 150); await hit(s, lineBtn(149, 'plan'), 300); await hit(s, '#accEdSave', 200); const n0 = await waitNote(s); await sleep(500)
    await as(s, 'hunter'); const hl = (await bellLines(s)).filter(l => /Mako/.test(l.t)); await bellClose(s)
    await as(s, 'saber'); await pick(s, 149); await users(s); await foldTap(s, 150); await find(s, 'zzqq')
    const sl = (await bellLines(s)).filter(l => /Mako/.test(l.t))
    const t1 = await bellTap(s, /Mako/); const m1 = await map(s); const rg1 = await ringed(s); const p1 = await shot(s, 'U35-1-given-landing')
    row('U35 set-up: Saber\'s chips; Hunter (Plan holder) RECORD', sl.length ? 'PASS' : 'NOT WALKED', `chips ${J(chips)} -> ${J(chips2)}; Kestrel gave Mako Plan ("${n0}"); Saber's Mako lines ${J(sl.map(l => l.t))}; Hunter's Mako lines ${J(hl.map(l => l.t))}`)
    row('U35.1 the "given" line (RECORD words): 149 Users, search cleared, Mako ringed on People, 150 as left; C3', (await barSq(s)) === '149' && m1.find === '' && has(m1, /^WAITING/) && rg1.length === 1 && rg1[0].name === 'Mako' && rg1[0].where === 'people' && rg1[0].onScreen ? 'PASS' : 'FAIL',
      `line "${t1}"; ${C(m1)}; ring ${J(rg1)}; 150 fold ${m1.toks.find(k => k.startsWith('FOLD:') && k.includes('150'))}`, p1)
    /* end the Plan */
    await as(s, 'kestrel'); await users(s); await rowTap(s, 'Mako', 'p'); await hit(s, lineBtn(149, 'none'), 300); await hit(s, '#accEdSave', 200); const n2 = await waitNote(s); await sleep(500)
    await as(s, 'saber'); await pick(s, 149); await users(s); await find(s, 'zzqq')
    const t2 = await bellTap(s, /Mako.*(end|no longer|None)|end.*Mako/i) || await bellTap(s, /Mako/)
    const m2 = await map(s); const rg2 = await ringed(s); const p2 = await shot(s, 'U35-2-ended-landing')
    row('U35.2 the "ended" line: 149 Users, cleared, 150 open on Mako ringed; not on People', (await barSq(s)) === '149' && m2.find === '' && has(m2, /^FOLD:▾ 150/) && rg2[0]?.name === 'Mako' && /150/.test(rg2[0].where) && rg2[0].onScreen && !rowsIn(m2, 'p').includes('Mako') ? 'PASS' : 'FAIL', `ended "${n2}"; line "${t2}"; ${C(m2)}; ring ${J(rg2)}`, p2)
    /* 3: from another squadron's page */
    await pick(s, 142); await users(s); await find(s, 'zzqq'); const t3 = await bellTap(s, /Mako/); const m3 = await map(s); const rg3 = await ringed(s)
    row('U35.3 from 142\'s page: the line lands on 149\'s Users', (await barSq(s)) === '149' && m3.find === '' && rg3[0]?.name === 'Mako' && rg3[0].onScreen ? 'PASS' : 'FAIL', `line "${t3}"; bar ${await barSq(s)}; ${C(m3).slice(0, 100)}; ring ${J(rg3)}`, await shot(s, 'U35-3-from-142'))
    await tick(s, 'seat', 'Personnel'); await find(s, 'zzqq'); const t4 = await bellTap(s, /Mako/); const m4 = await map(s); const rg4 = await ringed(s); const fb4 = await FB(s)
    row('U35.4 RECORD an unrelated tick on (Personnel)', 'RECORD', `${fb4}; search "${m4.find}"; ${C(m4)}; ring ${J(rg4)}`, await shot(s, 'U35-4-personnel'))
    await clearTicks(s)
    const all = (await bellLines(s)).filter(l => /Mako/.test(l.t)); await bellClose(s)
    row('U35.5 the bell lines and the row reached name Mako', all.every(l => /Mako/.test(l.t)) && rg3[0]?.name === 'Mako' ? 'PASS' : 'FAIL', J(all.map(l => l.t)), await shotEl(s, 'U35-5-bell', '#notifyBell', 4))
    row('U35 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U36 ---------------- */
if (want('u36')) {
  const s = await mk({ state: W('world.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    const same = async (a, b) => { await find(s, a); const ma = await map(s); await find(s, b); const mb = await map(s); const strip = m => m.toks.slice(1).join('/') + '|' + m.geo.slice(1).map(g => g.y + ',' + g.h).join(';'); return { ok: strip(ma) === strip(mb), a: C(ma), b: C(mb) } }
    const r1 = await same('zzqq', 'ad2'); const p1 = await pShot(s, 'U36-1-ad2', { from: 'bar' })
    row('U36.1 "zzqq" and "ad2" identical', r1.ok && /NOMATCH$/.test(r1.b) ? 'PASS' : 'FAIL', `${r1.a} || ${r1.b}`, p1)
    await tick(s, 'seat', 'Pilots'); const r2 = await same('zzqq', 'ad2'); const fb2 = await FB(s); await clearTicks(s)
    row('U36.2 with Pilots: identical; Filter · 1 lit', r2.ok && fb2 === 'Filter · 1*' ? 'PASS' : 'FAIL', `${r2.a} || ${r2.b} ${fb2}`)
    await tick(s, 'role', 'plans'); const r3 = await same('zzqq', 'ad2'); await find(s, 'hunter'); const m3 = await map(s); const p3 = await pShot(s, 'U36-3-plans-hunter'); await clearTicks(s)
    row('U36.3 "Plans 149" tick: identical; "hunter" found on People and under 142', r3.ok && J(rowsIn(m3, 'p')) === J(['Hunter']) && J(rowsIn(m3, 'f')) === J(['Hunter']) ? 'PASS' : 'FAIL', `${r3.a} || ${r3.b} || hunter ${C(m3)}`, p3)
    const r4 = []
    for (const pil of [false, true]) for (const where of ['p', 142]) {
      await clearFind(s); await clearTicks(s); if (pil) await tick(s, 'seat', 'Pilots')
      await find(s, 'hunter'); await rowTap(s, 'Hunter', where); await find(s, 'ad2'); const m = await map(s)
      r4.push(`${pil ? 'Pilots' : 'none'}/${where}: ${C(m)}`)
      await clearFind(s); if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 300)
    }
    await clearTicks(s)
    row('U36.4 Hunter\'s editor held in each place, with and without Pilots, then "ad2": no heading appears', r4.every(x => /: TOP\[ad2\|Filter( · 1\*)?\|add\] \/ NOMATCH$/.test(x)) ? 'PASS' : 'FAIL', J(r4))
    await find(s, 'us'); const m5 = await map(s)
    row('U36.5 "us": Osprey only, no 142', is(m5, ['TOP[us|Filter|add]', 'HEAD:People · 10', 'COLS', 'p']) && J(rowsIn(m5, 'p')) === J(['Osprey']) ? 'PASS' : 'FAIL', C(m5), await pShot(s, 'U36-5-us'))
    await find(s, ''); await vis(s, '#accFind').first().click(); const steps = {}
    for (const ch of ['a', 'd', '2']) { await s.page.keyboard.type(ch); await sleep(450); const m = await map(s); steps[m.find] = C(m) }
    row('U36.6 "a", "ad", "ad2" a letter at a time', /p\[Kestrel\].*FOLD:▾ 142 · 61 people \/ f\[Blade,Nomad\]$/.test(steps.ad) && /NOMATCH$/.test(steps.ad2) && is({ toks: ['TOP', 'NOMATCH'] }, ['TOP', 'NOMATCH']) ? 'PASS' : 'FAIL', J(steps))
    for (const who of ['hunter', 'saber']) {
      await as(s, who); await pick(s, 149); await users(s); await find(s, 'ad2'); const m = await map(s)
      row(`U36.7 ${who} searching "ad2" on 149: as Kestrel`, is(m, ['TOP[ad2|Filter|add]', 'NOMATCH']) ? 'PASS' : 'FAIL', C(m), await pShot(s, `U36-7-${who}-ad2`))
    }
    await pick(s, 142); await users(s); await find(s, 'ad2'); const m8 = await map(s); await rowTap(s, 'Hunter', 'p'); const o8 = await openRow(s)
    row('U36.8 on 142 "ad2": Hunter as a whole home row', is(m8, ['TOP[ad2|Filter|add]', 'HEAD:People · 61', 'COLS', 'p']) && J(rowsIn(m8, 'p')) === J(['Hunter']) && o8 && !o8.short ? 'PASS' : 'FAIL', `${C(m8)}; opened short=${o8?.short}`, await pShot(s, 'U36-8-142-ad2', { maxH: 900 }))
    row('U36 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U37 ---------------- */
if (want('u37')) {
  const s = await mk({ state: W('world.json') })
  try {
    const out = []
    const chk = async (q, want_, rows) => { await find(s, q); const m = await map(s); let ok = is(m, want_); for (const [w, r] of Object.entries(rows || {})) if (J(rowsIn(m, w)) !== J(r)) ok = false; return [ok, C(m)] }
    await signIn(s, 'saber'); await pick(s, 150); await users(s)
    out.push(['150 Saber Osprey', ...(await chk('Osprey', ['TOP[Osprey|Filter|add]', 'FOLD:▾ 149 · 10 people', 'f'], { f: ['Osprey'] }))])
    out.push(['150 Saber us9', ...(await chk('us9', ['TOP[us9|Filter|add]', 'NOMATCH']))])
    out.push(['150 Saber ad9', ...(await chk('ad9', ['TOP[ad9|Filter|add]', 'NOMATCH']))])
    out.push(['150 Saber ad', ...(await chk('ad', ['TOP[ad|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f'], { f: ['Blade', 'Nomad'] }))])
    const p1 = await pShot(s, 'U37-1-150-saber-ad')
    await as(s, 'mako'); await users(s)
    const rr = await chk('Ranger', ['TOP[Ranger|Filter|add]', 'FOLD:▾ 142 · 61 people', 'f'], { f: ['Ranger'] })
    const sub = await s.page.evaluate(() => document.querySelector('[data-testid="acc-folds"] .acc-row .acc-sub')?.textContent.replace(/\s+/g, ' ').trim())
    out.push(['150 Mako Ranger', rr[0] && /also views 150/.test(sub || ''), rr[1] + ' | ' + sub])
    out.push(['150 Mako us', ...(await chk('us', ['TOP[us|Filter|add]', 'NOMATCH']))])
    out.push(['150 Mako mako', ...(await chk('mako', ['TOP[mako|Filter|add]', 'HEAD:People · 1', 'COLS', 'p'], { p: ['Mako'] }))])
    const p2 = await pShot(s, 'U37-2-mako-mako')
    await as(s, 'saber'); await pick(s, 142); await users(s)
    out.push(['142 Saber us9', ...(await chk('us9', ['TOP[us9|Filter|add]', 'NOMATCH']))])
    out.push(['142 Saber Osprey', ...(await chk('Osprey', ['TOP[Osprey|Filter|add]', 'FOLD:▾ 149 · 10 people', 'f'], { f: ['Osprey'] }))])
    out.push(['142 Saber us', ...(await chk('us', ['TOP[us|Filter|add]', 'HEAD:People · 61', 'COLS', 'p'], { p: ['Ranger'] }))])
    for (const [id, ok, saw] of out) row('U37 ' + id, ok ? 'PASS' : 'FAIL', saw)
    row('U37 pictures', 'PASS', '', [p1, p2, await pShot(s, 'U37-3-142-us')])
    row('U37 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U38 ---------------- */
if (want('u38')) {
  const s = await mk({ state: W('wait.json') })
  try {
    await signIn(s, 'saber'); await pick(s, 142); await users(s)
    const na = await addPerson(s, { cs: 'Walkarch142', ini: 'WA', seat: /^Pilot/, name: 'walkarch@mail', role: /^Member/ }); await hit(s, '#accAddCancel', 300).catch(() => {})
    const nr = await archWhole(s, 'Walkarch142')
    await find(s, 'Walkarch142'); const m1 = await map(s); await find(s, 'walkarch@mail'); const m1b = await map(s)
    row('U38.1 on 142: his callsign and his sign-in find him in Archived', is(m1, ['TOP[Walkarch142|Filter|add]', 'ARCH:▾ Archived · 1', 'COLS', 'a']) && is(m1b, ['TOP[walkarch@mail|Filter|add]', 'ARCH:▾ Archived · 1', 'COLS', 'a']) ? 'PASS' : 'FAIL', `add "${na}" archive "${nr}"; ${C(m1)} | ${C(m1b)}`, await pShot(s, 'U38-1-142'))
    const res = []
    for (const [who, n] of [['saber', 149], ['saber', 150], ['kestrel', 149], ['mako', 150]]) {
      await as(s, who); if (who === 'saber') await pick(s, n); await users(s)
      for (const variant of ['plain', 'pilots', 'add']) {
        if (variant === 'pilots') await tick(s, 'seat', 'Pilots')
        if (variant === 'add') { await clearTicks(s); await hit(s, '#accAddOpen', 300) }
        await find(s, 'zzqq'); const z = await map(s)
        for (const q of ['Walkarch142', 'walkarch@mail', 'walkarch']) { await find(s, q); const m = await map(s); const ok = J(m.toks.slice(1)) === J(z.toks.slice(1)); res.push(`${who}@${n}/${variant}/${q}: ${ok ? 'same as zzqq' : 'DIFF ' + C(m)}`) }
        if (variant === 'add') await hit(s, '#accAddCancel', 300)
      }
      await clearFind(s)
    }
    row('U38.2-3 on 149 and 150 (Saber, Kestrel, Mako): his callsign and sign-in identical to "zzqq", plain, Pilots, Add open, requests waiting on 149', res.every(r => /same as zzqq/.test(r)) ? 'PASS' : 'FAIL', J(res), await pShot(s, 'U38-2-mako-150-walkarch'))
    await as(s, 'saber'); await pick(s, 142); await users(s); await archTap(s); await rowTap(s, 'Walkarch142', 'a'); await hit(s, '#accArRestore', 200); const nrs = await waitNote(s); await sleep(500)
    const r4 = []
    for (const n of [149, 150]) { await pick(s, n); await users(s); await find(s, 'Walkarch142'); const a = await map(s); await find(s, 'walkarch@mail'); const b = await map(s); r4.push([n, is(a, ['TOP[Walkarch142|Filter|add]', 'FOLD:▾ 142 · 62 people', 'f']) || is(a, [`TOP[Walkarch142|Filter|add]`, ...a.toks.slice(1).map(k => k.replace(/^f:.*/, 'f'))]), C(a), C(b), is(b, ['TOP[walkarch@mail|Filter|add]', ...(n === 149 ? ['WAITING', 'REQ:nova@mail', 'REQ:blaze@mail', 'RULE'] : []), 'NOMATCH'])]) }
    const ok4 = r4.every(([n, , a, b, okb]) => /FOLD:▾ 142 · \d+ people \/ f\[Walkarch142\]$/.test(a) && okb)
    row('U38.4 restored: callsign finds him under 142 on 149 and 150; sign-in finds nothing', ok4 ? 'PASS' : 'FAIL', `restore "${nrs}"; ${J(r4.map(([n, , a, b]) => `${n}: ${a} | ${b}`))}`, await pShot(s, 'U38-4-150-restored'))
    await clearFind(s); await pick(s, 142); await users(s); await find(s, 'Walkarch142'); const d = await delWhole(s, 'Walkarch142'); await clearFind(s)
    row('U38.5 clean up', /Walkarch142 deleted/.test(d.note) ? 'PASS' : 'FAIL', J(d))
    row('U38 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
