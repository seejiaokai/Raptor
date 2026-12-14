// d-s2 v1 (chat 226, walker D) - U04 (the order, People plain, counts, the rule above the folds), U05 (Waiting's gap and
// the Add form's place), U06 (the top row never moves). Worlds by d-world's presses: arch.json, wait.json, both.json.
// node scripts/handpass/n226/d/d-s2.mjs [ONLY=u04,u05,u06]   (from raptor-port/)
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, as, users, pick, hit, vis, sleep, say, J, map, compact, rowsIn, has, find, clearFind,
  filterOpen, filterClose, tick, ticks, clearTicks, rowTap, foldTap, archTap, openRow, pShot, shot, shotEl, boxOf, topBoxes, focusNow, pickDate, row, want, TMP } from './d-lib.mjs'
say('d-s2 v1')
const W = f => JSON.parse(readFileSync(resolve(TMP, f), 'utf8'))
const C = m => compact(m)
const seq = m => m.toks.map(k => k.replace(/^([pfa]):.*/, '$1')).filter((k, i, a) => !(/^[pfa]$/.test(k) && a[i - 1] === k))
/* rules: never first under the top row, never last, never two touching, never between People's list and Archived */
function ruleCheck(m) {
  const t = seq(m); const bad = []
  if (t[1] === 'RULE') bad.push('rule first under the top row')
  if (t[t.length - 1] === 'RULE') bad.push('rule last on the page')
  t.forEach((k, i) => { if (k === 'RULE' && t[i + 1] === 'RULE') bad.push('two rules touching at ' + i) })
  t.forEach((k, i) => { if (k === 'RULE' && /^ARCH/.test(t[i + 1] || '') && t[i - 1] === 'p') bad.push('rule between People and Archived') })
  return bad
}
const gapsOf = m => { const g = m.geo; const out = []; for (let i = 1; i < g.length; i++) if (!/^[pfa]:/.test(g[i].k) || !/^[pfa]:/.test(g[i - 1].k)) out.push(`${g[i - 1].k.slice(0, 18)}→${g[i].k.slice(0, 18)}: ${g[i].y - g[i - 1].b}`); return out }

/* ---------------- U04 ---------------- */
if (want('u04')) {
  const s = await mk({ state: W('arch.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    let m = await map(s); const m0 = C(m)
    const exp = ['TOP[|Filter|add]', 'WAITING', 'NOWAIT', 'RULE', 'HEAD:People · 9', 'COLS', 'p', 'ARCH:▸ Archived · 1', 'RULE', 'FOLD:▸ 142 · 61 people', 'FOLD:▸ 150 · 1 person']
    const look = await s.page.evaluate(() => { const st = e => { const c = getComputedStyle(e); return [c.fontSize, c.fontWeight, c.letterSpacing, c.textTransform, c.color].join(' ') }; return { people: st(document.querySelector('.od-head .adm-sub')), waiting: st(document.querySelector('#accWaitHead')) } })
    const rb = ruleCheck(m)
    row('U04.1 order, People in the small-heading look, Archived then one rule', J(seq(m)) === J(exp) && !rb.length && look.people === look.waiting ? 'PASS' : 'FAIL', `${m0} | rule faults ${J(rb)} | People look ${look.people} vs Waiting ${look.waiting} | gaps ${J(gapsOf(m))}`, await pShot(s, 'U04-1-149-archived'))
    /* 2: press the heading; Tab never stops on it */
    const hb = await boxOf(s, '.od-head .adm-sub'); const sy = await s.page.evaluate(() => scrollY)
    await s.page.mouse.click(hb.x + 20, hb.y - sy + hb.h / 2); await sleep(400)
    const same = C(await map(s)) === m0
    await vis(s, '#accFind').first().click(); const stops = []
    for (let i = 0; i < 9; i++) { await s.page.keyboard.press('Tab'); await sleep(80); stops.push(await s.page.evaluate(() => { const a = document.activeElement; return (a.tagName + '#' + (a.id || '') + ':' + (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 22)) })) }
    const onHead = stops.some(x => /^H4/.test(x) || /People · 9/.test(x))
    row('U04.2 People heading folds nothing; Tab passes it', same && !onHead ? 'PASS' : 'FAIL', `same after press ${same}; Tab stops ${J(stops)}`)
    /* 3: each fold open/close, counts kept */
    const words = []
    for (const f of ['142', '150']) { await foldTap(s, f); const a = await map(s); words.push(a.toks.find(k => k.startsWith('FOLD:▾ ' + f))); await foldTap(s, f); const b = await map(s); words.push(b.toks.find(k => k.startsWith('FOLD:▸ ' + f))) }
    await archTap(s); const ao = await map(s); words.push(ao.toks.find(k => k.startsWith('ARCH'))); const pa = await pShot(s, 'U04-3-archived-open', { maxH: 1100 })
    /* 4: Archived rows have Sign-in and Roster (columns + dots); foreign short rows have neither */
    const arDots = await s.page.evaluate(() => { const l = document.querySelector('#accArchList'); return { cols: !!l?.querySelector('.od-cols'), dots: l?.querySelectorAll('.acc-row .od-dot, .acc-row [class*="dot"]').length ?? 0 } })
    await archTap(s); words.push((await map(s)).toks.find(k => k.startsWith('ARCH')))
    await foldTap(s, 142); const fd = await s.page.evaluate(() => { const l = document.querySelector('[data-testid="acc-folds"] .acc-list'); return { cols: !!l?.querySelector('.od-cols'), dots: l?.querySelectorAll('.acc-row .od-dot, .acc-row [class*="dot"]').length ?? 0, rows: l?.querySelectorAll('.acc-row').length } })
    const pf = await pShot(s, 'U04-4-142-open-short-rows', { maxH: 1000 }); await foldTap(s, 142)
    row('U04.3 counts stay whole open and closed', J(words) === J(['FOLD:▾ 142 · 61 people', 'FOLD:▸ 142 · 61 people', 'FOLD:▾ 150 · 1 person', 'FOLD:▸ 150 · 1 person', 'ARCH:▾ Archived · 1', 'ARCH:▸ Archived · 1']) ? 'PASS' : 'FAIL', J(words), pa)
    row('U04.4 Archived rows carry Sign-in/Roster; foreign short rows none', arDots.cols && arDots.dots > 0 && !fd.cols && fd.dots === 0 ? 'PASS' : 'FAIL', `archived ${J(arDots)}; 142 fold ${J(fd)}`, [pa, pf])
    /* 7: none of U5/U6 */
    const txt = await s.page.evaluate(() => document.querySelector('#page-admin').innerText)
    row('U04.7 no Outgoing, Incoming, From other squadrons', !/Outgoing|Incoming|From other squadrons/i.test(txt) ? 'PASS' : 'FAIL', 'matches: ' + J((txt.match(/Outgoing|Incoming|From other squadrons/gi) || [])))
    /* 6: measures and the rule above the folds */
    m = await map(s)
    const g = m.geo; const ri = m.toks.lastIndexOf('RULE'); const r = g[ri], f1 = g[ri + 1], prev = g[ri - 1]
    const r1 = g[m.toks.indexOf('RULE')], hd = g[m.toks.findIndex(k => k.startsWith('HEAD'))], nw = g[m.toks.indexOf('NOWAIT')]
    const meas = { aboveRuleB: r.y - prev.b, underRuleB: f1.y - r.b, ruleA_above: r1.y - nw.b, ruleA_under: hd.y - r1.b, ruleWidthB: r.w, ruleWidthA: r1.w, foldsGap: g[ri + 2].y - f1.b }
    const pr = await shot(s, 'U04-6-rule-above-folds', { x: prev.x - 10, y: prev.y - (await s.page.evaluate(() => scrollY)) - 40, w: r.w + 20, h: g[ri + 2].b - prev.y + 50 }).catch(async () => { await s.page.evaluate(y => window.scrollTo(0, y - 200), prev.y); await sleep(200); const sy = await s.page.evaluate(() => scrollY); return shot(s, 'U04-6-rule-above-folds', { x: prev.x - 10, y: prev.y - sy - 40, w: r.w + 20, h: g[ri + 2].b - prev.y + 50 }) })
    row('U04.6 RECORD the gap under the rule above the folds (untuned) and beside Rule A', 'RECORD', J(meas) + ' (CSS px; rule A = under Waiting, rule B = above the folds)', pr)
    /* 5: Saber on 142 and 150 */
    await as(s, 'saber'); await pick(s, 142); await (await import('./d-lib.mjs')).users(s); const s142 = await map(s); const p142 = await pShot(s, 'U04-5a-saber-142-foot', { maxH: 160 })
    await pick(s, 150); await users(s); const s150 = await map(s); const p150 = await pShot(s, 'U04-5b-saber-150')
    row('U04.5 fold order on 142 (149,150) and 150 (142,149)', /FOLD:▸ 149 · 10 people \/ FOLD:▸ 150 · 1 person$/.test(C(s142)) && /FOLD:▸ 142 · 61 people \/ FOLD:▸ 149 · 9 people$/.test(C(s150)) ? 'PASS' : 'FAIL', `142: …${C(s142).slice(-70)} | 150: ${C(s150)}`, [p150])
    row('U04 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U05 ---------------- */
if (want('u05')) {
  const s = await mk({ state: W('wait.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    let m = await map(s)
    const top = m.geo[0], wh = m.geo[m.toks.indexOf('WAITING')]
    const gap0 = wh.y - top.b; const wy0 = wh.y
    const p1 = await pShot(s, 'U05-1-waiting-gap', { maxH: 330, from: 'bar' })
    row('U05.1 Waiting heading under the top row (U4: +6px here only)', 'RECORD', `top row bottom ${top.b}, Waiting heading top ${wh.y} -> gap ${gap0}px; css margin-top ${await s.page.evaluate(() => getComputedStyle(document.querySelector('#accWaitHead')).marginTop)}; heading box h ${wh.h}`, p1)
    await hit(s, '#accAddOpen', 500)
    m = await map(s)
    const ab = await s.page.evaluate(() => { const b = document.querySelector('#accAddBlock'), h = b.querySelector('h4'), t = document.querySelector('#accTop'); const r = x => x.getBoundingClientRect(); return { topB: Math.round(r(t).bottom + scrollY), blockY: Math.round(r(b).top + scrollY), headY: Math.round(r(h).top + scrollY), headMT: getComputedStyle(h).marginTop, blockMT: getComputedStyle(b).marginTop, blockH: Math.round(r(b).height) } })
    const i = m.toks.indexOf('WAITING'), w2 = m.geo[i], rule = m.geo[i - 1]
    const p2 = await pShot(s, 'U05-2-add-open', { maxH: 700, from: 'bar' })
    row('U05.2 the Add form\'s place (unchanged from before U4: no +6)', ab.headY - ab.topB === gap0 - 6 ? 'PASS' : 'FAIL', `form block at ${ab.blockY} (gap ${ab.blockY - ab.topB}), its heading at ${ab.headY} (gap ${ab.headY - ab.topB}) vs Waiting's ${gap0} with no form; ${J(ab)}`, p2)
    row('U05.3 RECORD Waiting\'s gap with the form open; jump bounded by the form', w2.y - wy0 <= ab.blockH + 40 ? 'RECORD' : 'FAIL', `rule above Waiting (${rule.k}) bottom ${rule.b}, Waiting heading ${w2.y} -> gap ${w2.y - rule.b}px; Waiting moved ${w2.y - wy0}px for a form ${ab.blockH}px tall (+rule)`)
    await hit(s, '#accAddCancel', 500)
    m = await map(s); const wy1 = m.geo[m.toks.indexOf('WAITING')].y
    row('U05.4 Cancel: Waiting back exactly', wy1 === wy0 ? 'PASS' : 'FAIL', `before ${wy0} after ${wy1}`, await pShot(s, 'U05-4-after-cancel', { maxH: 330, from: 'bar' }))
    row('U05 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}

/* ---------------- U06 ---------------- */
if (want('u06')) {
  const s = await mk({ state: W('both.json') })
  try {
    await signIn(s, 'kestrel'); await users(s)
    const states = {}
    const take = async k => { await s.page.evaluate(() => window.scrollTo(0, 0)); await sleep(100); states[k] = await topBoxes(s) }
    await take('none')
    for (const q of ['Osprey', 'Merlin', 'Ranger', 'zzqq']) { await find(s, q); await take(q) }
    await tick(s, 'seat', 'Pilots'); await find(s, 'Ranger'); await take('Pilots+Ranger')
    const pPR = await shotEl(s, 'U06-1-top-pilots-ranger', '#accTop', 10)
    await clearTicks(s); await clearFind(s); await take('cleared')
    const sig = b => J([b.find, b.filter, b.add])
    const base = sig(states.none); const diff = Object.entries(states).filter(([k, b]) => sig(b) !== base).map(([k, b]) => k + ':' + sig(b))
    row('U06 the three boxes identical in every search state (Filter-tick state compared too)', diff.filter(d => !/Pilots/.test(d)).length ? 'FAIL' : 'PASS', `base ${base}; differing ${J(diff)}`, [await shotEl(s, 'U06-0-top-none', '#accTop', 10), pPR])
    await tick(s, 'seat', 'Pilots'); const t1 = await topBoxes(s); const pT = await shotEl(s, 'U06-2-top-filter-ticked', '#accTop', 10)
    await clearTicks(s); const t0 = await topBoxes(s)
    row('U06 RECORD Filter ticked/unticked boxes', 'RECORD', `ticked ${J(t1)}; unticked ${J(t0)}; search moved ${J(t1.find) !== J(t0.find)}, add moved ${J(t1.add) !== J(t0.add)}`, pT)
    await hit(s, '#accAddOpen', 500); const ta = await topBoxes(s); const pA = await shotEl(s, 'U06-3-top-add-open', '#accTop', 10)
    await hit(s, '#accAddCancel', 400); const tb = await topBoxes(s)
    row('U06 Add open: search widens into the opener\'s space only', ta.add === null && ta.find.x === t0.find.x && ta.filter.x > t0.filter.x && ta.findWrap.w > t0.findWrap.w && sig(tb) === base ? 'PASS' : 'FAIL', `open ${J(ta)}; after Cancel same ${sig(tb) === base}`, pA)
    const wide = await s.page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    row('U06 never a sideways scroll', wide <= 1 ? 'PASS' : 'FAIL', `scrollWidth - innerWidth = ${wide}`)
    row('U06 errors', s.errs.length ? 'FAIL' : 'PASS', J(s.errs))
  } finally { await done(s) }
}
await closeAll()
