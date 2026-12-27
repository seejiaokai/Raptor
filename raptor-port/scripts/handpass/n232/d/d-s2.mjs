// n232 d-s2 v1 (chat 232, walker D, 2 Dec 26) - U06, U07 (runs A and B), U08, U09 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s2.mjs   [ONLY=U06,...]  (from raptor-port/)
import { sc, P, PE, PB, M, OR, rowInfo, folds, bellLines, bellTap, bellClose, setRole, say, sleep, J, row, hit, vis, users, pick, as, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, ticks, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, setLines, restore, archive, calPick, filterOpen, filterClose } from './d-sc.mjs'
say('n232 d-s2 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const errs = s => s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit .od-err, #page-admin .acc-edit .adm-note, #page-admin .acc-edit p')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))

// ---------------- U06: what a Plan holder may not do on 149
await sc('U06', 'world', 'ad9', 149, async s => {
  await fold(s, 150, true)
  const k = await setLines(s, 'Mako', 150, { 149: 'plan' })
  let { c } = await M(s, 'mako given plan')
  row('U06 set-up: Kestrel gives Mako Plan of 149 -> Mako named in the block', /x\(Hunter\[142\],Mako\[150\],Saber\[142\]\)/.test(c) ? 'PASS (set-up)' : 'FAIL (set-up)', { k, c })
  await as(s, 'ad2'); await pick(s, 149); await users(s)
  await tapRow(s, 'Mako', 'x')
  let o = await OR(s, 'hunter mako')
  const offs = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit [aria-label="Access to 149"] button[data-line]')].map(b => b.dataset.line + (b.disabled ? ':off' : ':on')))
  let pic = await PE(s, 'hunter-opens-mako', (await rowAt(s, 'Mako', 'x')).sel)
  row('U06.1 Hunter opens Mako: cannot lower or end the Plan; "Only 149\'s own admins or a master admin can give or end Plan of 149."', offs.join(',') === 'none:off,view:off,plan:off' && /Only 149's own admins or a master admin can give or end Plan of 149\./.test(o.text) ? 'PASS' : (/Only 149's own admins or a master admin can give or end Plan of 149\./.test(o.text) ? 'RECORD' : 'FAIL'), { offs, o }, [pic])
  await hit(s, '#accEdCancel', 300)
  await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v')
  o = await OR(s, 'hunter ranger')
  const offs2 = await s.page.evaluate(() => [...document.querySelectorAll('#page-admin .acc-edit [aria-label="Access to 149"] button[data-line]')].map(b => b.dataset.line + (b.disabled ? ':off' : ':on')))
  pic = await PE(s, 'hunter-opens-ranger', (await rowAt(s, 'Ranger', 'v')).sel)
  row('U06.2 Hunter opens Ranger: may end the View; Plan greyed "Plan is for admins only."', offs2.join(',') === 'none:on,view:on,plan:off' && /Plan is for admins only\./.test(o.text) ? 'PASS' : 'FAIL', { offs2, o }, [pic])
  await hit(s, '#accEdCancel', 300)
  await tapRow(s, 'Osprey', 'p')
  const role = await s.page.evaluate(() => { const r = document.querySelector('#accEdRole'); return r ? [...r.options].map(o => o.textContent.trim() + (o.disabled ? ':off' : '')) : null })
  const w3 = await errs(s)
  pic = await PE(s, 'hunter-opens-osprey', (await rowAt(s, 'Osprey', 'p')).sel)
  await hit(s, '#accEdCancel', 300)
  await hit(s, '#accAddOpen', 600)
  const role2 = await s.page.evaluate(() => { const r = document.querySelector('#accAddRole'); return r ? [...r.options].map(o => o.textContent.trim() + (o.disabled ? ':off' : '')) : null })
  const w3b = await s.page.evaluate(() => document.querySelector('#accAddBlock')?.textContent.replace(/\s+/g, ' ').trim().slice(0, 400))
  const pic2 = await PE(s, 'hunter-add-form-role', '#accAddBlock')
  await hit(s, '#accAddCancel', 400)
  const said = /Only 149's own admins or a master admin can make an admin of 149\./
  row('U06.3 Hunter: Osprey\'s Role "Admin" greyed with "Only 149\'s own admins or a master admin can make an admin of 149."; the same in "+ Add a person"', role?.includes('Admin:off') && said.test(w3.join(' ') + ' ' + (await s.page.evaluate(() => '')) ) && role2?.includes('Admin:off') && said.test(w3b) ? 'PASS' : 'FAIL', { role, w3, role2, w3b }, [pic, pic2])
  // 4. Hunter tries Kestrel -> Member
  await tapRow(s, 'Kestrel', 'p')
  let r4 = await setRole(s, 'Member')
  pic = await PE(s, 'hunter-kestrel-member', (await rowAt(s, 'Kestrel', 'p')).sel)
  let ki = await rowInfo(s, (await rowAt(s, 'Kestrel', 'p')).sel)
  row('U06.4 Hunter makes Kestrel Member: refused "Kestrel is 149\'s last admin. Only 149\'s own admins or a master admin can make another."; nothing saved', /Kestrel is 149's last admin\. Only 149's own admins or a master admin can make another\./.test(J(r4)) && /Admin/.test(ki.sub + ki.badge + ki.text) ? 'PASS' : 'FAIL', { r4, ki }, [pic])
  if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  // 5. Saber the same
  await as(s, 'ad'); await pick(s, 149); await users(s)
  await tapRow(s, 'Kestrel', 'p')
  r4 = await setRole(s, 'Member')
  pic = await PE(s, 'saber-kestrel-member', (await rowAt(s, 'Kestrel', 'p')).sel)
  ki = await rowInfo(s, (await rowAt(s, 'Kestrel', 'p')).sel)
  row('U06.5 Saber makes Kestrel Member: "Kestrel is 149\'s last admin. Make another admin of 149 first."; nothing saved', /Kestrel is 149's last admin\. Make another admin of 149 first\./.test(J(r4)) && /Admin/.test(ki.text) ? 'PASS' : 'FAIL', { r4, ki }, [pic])
  if (await openRow(s)) await hit(s, '#accEdCancel', 300)
  // 6. Saber ends Mako's Plan (Kestrel's turn as well: Saber's press here, the base world back)
  const e6 = await setLines(s, 'Mako', 'x', { 149: 'none' })
  ;({ c } = await M(s, 'after mako none'))
  row('U06.6 Mako\'s Plan ended -> base world back', /x\(Hunter\[142\],Saber\[142\]\)/.test(c) && /From other squadrons · 3/.test(c) ? 'PASS' : 'FAIL', { e6, c })
})

// ---------------- U07: giving, lowering and ending a right, from either copy
async function save(s, cs, where, v) {
  const f0 = await folds(s)
  const pid = await tapRow(s, cs, where)
  if (!pid || pid === 'disabled') return { ok: false, why: 'no row ' + cs + '@' + where }
  await hit(s, s.page.locator(lineBtn(149, v)).first(), 300)
  await hit(s, '#accEdSave', 150)
  const note = await waitNote(s, 2500); await sleep(500)
  const f1 = await folds(s)
  const open = await openRow(s)
  const { c } = await M(s, `${cs}@${where}->${v}`)
  return { note, open: !!open, foldsChanged: J(f0) !== J(f1) ? { f0, f1 } : null, c }
}
for (const run of ['A', 'B']) {
  await sc('U07' + run, 'world', 'ad9', 149, async s => {
    const W = (cs, blockWhere) => run === 'A' ? blockWhere : (cs === 'Mako' ? 150 : 142)
    const log = []
    await fold(s, 150, true)
    let r = await save(s, 'Mako', 150, 'view')
    let pic = await P(s, 'mako-view-saved')
    log.push(['1', r])
    row(`U07${run}.1 Mako View from "▾ 150": "Saved"; "· 4"; "▸ View only · 2 people"; Mako still under "▾ 150"`, r.note === 'Saved' && /From other squadrons · 4/.test(r.c) && /VO:▸ View only · 2 people/.test(r.c) && /f150\(Mako\)/.test(r.c) && !r.open ? 'PASS' : 'FAIL', r, [pic])
    row(`U07${run}.1 RECORD: "View only" stays folded? what in sight tells Kestrel where Mako went`, 'RECORD', { viewOnly: await gOpen(s, 'view'), note: r.note, c: r.c }, [pic])
    await gSet(s, 'view', true)
    if (run === 'B') await fold(s, 142, true)
    r = await save(s, 'Mako', W('Mako', 'v'), 'plan')
    pic = await P(s, 'mako-plan')
    row(`U07${run}.2 Mako -> Plan: named Hunter, Mako, Saber ("also plans 149"); "View only · 1 person"; "· 4"`, /x\(Hunter\[142\],Mako\[150\],Saber\[142\]\)/.test(r.c) && /View only · 1 person/.test(r.c) && /From other squadrons · 4/.test(r.c) && !r.open && !r.foldsChanged ? 'PASS' : 'FAIL', r, [pic])
    const mi = await rowInfo(s, (await rowAt(s, 'Mako', 'x')).sel); say('  mako sub', mi.sub)
    r = await save(s, 'Mako', W('Mako', 'x'), 'view')
    pic = await P(s, 'mako-back-view')
    row(`U07${run}.3 Mako -> View: back in "View only"`, /v\([^)]*Mako/.test(r.c) && /From other squadrons · 4/.test(r.c) && !r.open ? 'PASS' : 'FAIL', { r, makoSubAsPlan: mi.sub }, [pic])
    row(`U07${run}.3 RECORD: "View only", open since step 2, stays open on him?`, 'RECORD', { viewOnlyOpen: await gOpen(s, 'view'), foldsChanged: r.foldsChanged }, [pic])
    await gSet(s, 'view', false)
    r = await save(s, 'Hunter', W('Hunter', 'x'), 'view')
    pic = await P(s, 'hunter-view-folded')
    row(`U07${run}.4 Hunter -> View with "View only" folded: leaves named; "▸ View only · 3 people"; "· 4"`, /x\(Saber\[142\]\)/.test(r.c) && /VO:▸ View only · 3 people/.test(r.c) && /From other squadrons · 4/.test(r.c) && !r.open ? 'PASS' : 'FAIL', r, [pic])
    row(`U07${run}.4 RECORD: what in sight tells Kestrel where Hunter went`, 'RECORD', { note: r.note, c: r.c }, [pic])
    await gSet(s, 'view', true)
    let { c } = await M(s, 'view only open')
    row(`U07${run}.4 open "View only" -> Hunter, Mako, Ranger`, /v\(Hunter\[142\],Mako\[150\],Ranger\[142\]\)/.test(c) ? 'PASS' : 'FAIL', c)
    r = await save(s, 'Ranger', W('Ranger', 'v'), 'none')
    await fold(s, 142, true)
    const rg = await rowAt(s, 'Ranger', 142); const rgi = rg && await rowInfo(s, rg.sel)
    pic = await P(s, 'ranger-none')
    row(`U07${run}.5 Ranger -> None: "View only · 2 people"; "· 3"; Ranger only under 142, no "also views 149"`, /View only · 2 people/.test(r.c) && /From other squadrons · 3/.test(r.c) && !/v\([^)]*Ranger/.test(r.c) && rgi && !/also views 149/.test(rgi.sub) && !r.open ? 'PASS' : 'FAIL', { r, rgi }, [pic])
    if (run === 'A') await fold(s, 142, false)
    r = await save(s, 'Hunter', W('Hunter', 'v'), 'none')
    const r2 = await save(s, 'Mako', W('Mako', 'v'), 'none')
    pic = await P(s, 'hunter-mako-none')
    row(`U07${run}.6 Hunter and Mako -> None: "View only" gone; "▾ From other squadrons · 1", Saber alone`, !/VO:/.test(r2.c) && /G:▾ From other squadrons · 1 \/ x\(Saber\[142\]\)/.test(r2.c) ? 'PASS' : 'FAIL', { r, r2 }, [pic])
    // 7. re-open each saved row: the saved choice lit
    await fold(s, 142, true); await fold(s, 150, true)
    const lit = {}
    for (const [cs, w] of [['Hunter', 142], ['Ranger', 142], ['Mako', 150]]) { await tapRow(s, cs, w); const o = await openRow(s); lit[cs] = o?.lines?.[0]?.on ?? null; await hit(s, '#accEdCancel', 300) }
    row(`U07${run}.7 re-open each saved row -> the saved choice lit (none)`, lit.Hunter === 'none' && lit.Ranger === 'none' && lit.Mako === 'none' ? 'PASS' : 'FAIL', lit)
    ;({ c } = await M(s, 'end'))
    row(`U07${run} "People · 10" never changed`, /HEAD:People · 10/.test(c) ? 'PASS' : 'FAIL', c)
  })
}

// ---------------- U08: a man whose right ends away from this page
const look149 = async (s, who = 'ad9') => { await as(s, who); if ((await barSq(s)) !== '149') await pick(s, 149); await users(s); await gSet(s, 'view', true); return (await M(s, '149 as ' + who)).c }
const look150 = async s => { await as(s, 'mako'); await users(s); await gSet(s, 'view', true); return (await M(s, '150 as mako')).c }
const onOff = async (s, cs) => { await tapRow(s, cs, 'p'); const b0 = await vis(s, '#accEdOnOff').first().textContent(); await hit(s, '#accEdOnOff', 400); if (await vis(s, '#dlgOk').count()) await hit(s, '#dlgOk', 600); const n = await waitNote(s, 2500); await sleep(400); if (await openRow(s)) { if (await vis(s, '#accEdSave').count()) { await hit(s, '#accEdSave', 300) } } const n2 = await waitNote(s, 1500); await sleep(400); if (await openRow(s)) await hit(s, '#accEdCancel', 300); return { pressed: b0, note: n || n2 } }
await sc('U08', 'world', 'ad', 142, async s => {
  const sR = await onOff(s, 'Ranger')
  const sH = await onOff(s, 'Hunter')
  let { c } = await M(s, '142 after suspends')
  await P(s, '142-ranger-hunter-suspended')
  let c149 = await look149(s)
  const p149 = await PB(s, '149-after-suspends', '#accOtherHead', '#accOthers')
  const hI = await rowInfo(s, (await rowAt(s, 'Hunter', 'x')).sel), rI = await rowInfo(s, (await rowAt(s, 'Ranger', 'v')).sel)
  let c150 = await look150(s)
  const p150 = await PB(s, '150-after-suspends', '#accOtherHead', '#accOthers')
  row('U08.1 Saber suspends Ranger and Hunter: 149 still Hunter named, Ranger in "View only · 1 person"; 150 still "View only · 2 people"; nothing of the suspension on block rows',
    /x\(Hunter\[142\],Saber\[142\]\)/.test(c149) && /VO:▾ View only · 1 person \/ v\(Ranger\[142\]\)/.test(c149) && /VO:▾ View only · 2 people \/ v\(Hunter\[142\],Ranger\[142\]\)/.test(c150) && !/suspend/i.test(hI.text + rI.text) ? 'PASS' : 'FAIL', { sR, sH, c149, c150, hI: hI.text, rI: rI.text }, [p149, p150])
  await as(s, 'ad'); await users(s)
  const eR = await onOff(s, 'Ranger'), eH = await onOff(s, 'Hunter')
  say('  enabled', J({ eR, eH }))
  // 2. Saber archives Ranger
  const a = await archive(s, 'Ranger')
  c149 = await look149(s)
  const p2 = await P(s, '149-ranger-archived')
  await find(s, 'rang'); const cr = (await M(s, '149 rang')).c; const p2b = await P(s, '149-rang-nobody'); await find(s, '')
  c150 = await look150(s)
  const p2c = await PB(s, '150-ranger-archived', '#accOtherHead', '#accOthers')
  row('U08.2 Saber archives Ranger: 149 no "View only", "· 2", "▸ 142 · 60 people", `rang` -> "Nobody matches."; 150 "View only · 1 person"',
    !/VO:/.test(c149) && /From other squadrons · 2/.test(c149) && /142 · 60 people/.test(c149) && /NOMATCH/.test(cr) && /View only · 1 person/.test(c150) ? 'PASS' : 'FAIL', { a, c149, cr, c150 }, [p2, p2b, p2c])
  // 3. restores Ranger, Post in today
  await as(s, 'ad'); await users(s)
  const rs = await restore(s, 'Ranger', null)
  c149 = await look149(s)
  c150 = await look150(s)
  row('U08.3 Saber restores Ranger (Post in today): his View of 149 and of 150 do not come back', !/Ranger/.test(c149.replace(/FOLD.*$/, '')) && !/v\([^)]*Ranger/.test(c150) ? 'PASS' : 'FAIL', { rs, c149, c150 }, [await PB(s, '150-after-restore', '#accOtherHead', '#accOthers')])
  // 4. Saber makes Hunter a Member
  await as(s, 'ad'); await users(s)
  await tapRow(s, 'Hunter', 'p')
  const m4 = await setRole(s, 'Member')
  c149 = await look149(s)
  const p4 = await PB(s, '149-hunter-member', '#accOtherHead', '#accOthers')
  const bl = await bellLines(s)
  const p4b = await PE(s, 'kestrel-bell', '[data-testid="bell-list"]')
  const lineM = bl.find(l => /Plan of 149 ended/.test(l))
  let landed = null
  if (lineM) { await bellTap(s, /Plan of 149 ended/); landed = { page: await s.page.evaluate(() => window.CURPAGE), c: (await M(s, 'after bell tap')).c }; await P(s, 'bell-tap-landed') }
  c150 = await look150(s)
  row('U08.4 Saber makes Hunter a Member: 149 Hunter gone from named, "· 2"; 150 Hunter still in "View only"', !/x\([^)]*Hunter/.test(c149) && /From other squadrons · 2/.test(c149) && /v\([^)]*Hunter/.test(c150) ? 'PASS' : 'FAIL', { m4, c149, c150 }, [p4])
  row('U08.4 RECORD Kestrel\'s bell line "Plan of 149 ended: made a member" and what its tap opens', lineM && /made a member/.test(lineM) ? 'RECORD' : 'FAIL', { lines: bl, landed }, [p4b])
  // 5. Admin again
  await as(s, 'ad'); await users(s)
  await tapRow(s, 'Hunter', 'p')
  const m5 = await setRole(s, 'Admin')
  c149 = await look149(s)
  row('U08.5 RECORD Saber makes Hunter Admin again: is his Plan of 149 back? (expected not)', /x\([^)]*Hunter/.test(c149) ? 'RECORD (Plan back)' : 'RECORD (not back, as expected)', { m5, c149 }, [await PB(s, '149-hunter-admin-again', '#accOtherHead', '#accOthers')])
})

// ---------------- U09: a second master admin
await sc('U09', 'world', 'ad', 142, async s => {
  await tapRow(s, 'Hunter', 'p')
  const m1 = await setRole(s, 'Master admin')
  let c = await look149(s)
  const bl = await bellLines(s)
  const pb = await PE(s, 'kestrel-bell', '[data-testid="bell-list"]')
  const { bellClose: bc } = await import('./d-sc.mjs'); await bc(s)
  const hI = await rowInfo(s, (await rowAt(s, 'Hunter', 'x')).sel)
  const p1 = await PB(s, '149-hunter-master', '#accOtherHead', '#accOthers')
  row('U09.1 Hunter master admin: on 149 still named, "Pilot · CAT IP · master admin, full access", no "also plans 149"; "· 3"', /x\(Hunter\[142\],Saber\[142\]\)/.test(c) && hI.sub === 'Pilot · CAT IP · master admin, full access' && /From other squadrons · 3/.test(c) ? 'PASS' : 'FAIL', { m1, hI, c }, [p1])
  row('U09.1 RECORD Kestrel\'s bell: "Plan of 149 ended: made a master admin"', 'RECORD', bl, [pb])
  await tapRow(s, 'Hunter', 'x')
  const o = await OR(s, 'kestrel hunter master')
  const p2 = await PE(s, 'kestrel-opens-hunter-master', (await rowAt(s, 'Hunter', 'x')).sel)
  row('U09.2 Kestrel opens Hunter: "149" "Full access", nothing to pick', /149/.test(o?.text) && /Full access/.test(o?.text) && !(o.lines || []).length ? 'PASS' : 'FAIL', o, [p2])
  await hit(s, '#accEdCancel', 300)
  await filterOpen(s)
  const ft = await s.page.evaluate(() => [...document.querySelectorAll('[data-ftick]')].map(b => b.dataset.ftick + '=' + b.textContent.trim()))
  say('  ticks offered', J(ft))
  const plansT = ft.find(x => /Plans 149/.test(x))?.split('=')[0]
  const masterT = ft.find(x => /=Master admin/.test(x))?.split('=')[0]
  await filterClose(s)
  let r3 = {}
  if (plansT) { const [g, v] = plansT.split(':'); await tick(s, g, v); r3.plans = (await M(s, 'plans 149')).c; await P(s, 'tick-plans-149'); await clearTicks(s) }
  if (masterT) { const [g, v] = masterT.split(':'); await tick(s, g, v); r3.master = (await M(s, 'master admin')).c; await P(s, 'tick-master-admin'); await clearTicks(s) }
  row('U09.3 RECORD Kestrel ticks "Plans 149": are Hunter and Saber kept?', 'RECORD', { plans: r3.plans }, [])
  row('U09.3 Kestrel ticks "Master admin" alone: Hunter and Saber kept', /x\(Hunter\[142\],Saber\[142\]\)/.test(r3.master || '') ? 'PASS' : 'FAIL', r3.master)
  c = await look150(s)
  row('U09.4 Mako on 150: Hunter named beside Saber; "▸ View only · 1 person" (Ranger); "· 3"', /x\(Hunter\[142\],Saber\[142\]\)/.test(c) && /View only · 1 person/.test(c) && /v\(Ranger\[142\]\)/.test(c) && /From other squadrons · 3/.test(c) ? 'PASS' : 'FAIL', c, [await PB(s, '150-mako-two-masters', '#accOtherHead', '#accOthers')])
  await as(s, 'ad'); await users(s)
  c = (await M(s, '142 saber')).c
  row('U09.5 Saber on 142: still the empty block', /G:▾ From other squadrons \/ OTHERNONE/.test(c) ? 'PASS' : 'FAIL', c)
  const su = await onOff(s, 'Hunter')
  c = await look149(s)
  const hS = await rowInfo(s, (await rowAt(s, 'Hunter', 'x')).sel)
  const p6 = await PB(s, '149-suspended-master-hunter', '#accOtherHead', '#accOthers')
  row('U09.6 SHOW HIM: a suspended master of another squadron stays named in 149\'s block', 'SHOW HIM', { su, c, hS }, [p6])
  await as(s, 'ad'); await users(s)
  const en = await onOff(s, 'Hunter')
  await tapRow(s, 'Hunter', 'p')
  const m7 = await setRole(s, 'Admin')
  c = await look149(s)
  const c150 = await look150(s)
  row('U09.7 RECORD Saber makes Hunter an Admin again: Plan of 149 and View of 150 back?', 'RECORD', { en, m7, c149: c, c150 }, [await PB(s, '150-hunter-admin-again', '#accOtherHead', '#accOthers')])
})
await closeAll()
