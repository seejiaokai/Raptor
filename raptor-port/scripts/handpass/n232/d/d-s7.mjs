// n232 d-s7 v1 (chat 232, walker D, 2 Dec 26) - U34, U35, U36, U37 on the desktop (1536 at 1.25).
// node scripts/handpass/n232/d/d-s7.mjs   [ONLY=U34,...]  (from raptor-port/)
import { sc, P, PE, PB, PV, M, OR, rowInfo, bellLines, bellTap, bellClose, say, sleep, J, row, hit, vis, users, pick, as, barSq, map, compact, rowAt, tapRow, gTap, gOpen, gSet, tick, clearTicks, ticks, find, clearFind, openRow, closeAll, lineBtn, noteNow, waitNote, setLines, archive, restore, postOut, calPick } from './d-sc.mjs'
import { STAGES } from './d-world.mjs'
say('n232 d-s7 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
/* the ring: which row wears it, where it stands, its painted look, the box around it and the top bar's foot */
const ringNow = s => s.page.evaluate(() => {
  const r = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].find(e => e.getBoundingClientRect().width > 1)
  if (!r) return null
  const b = r.getBoundingClientRect(), cs = getComputedStyle(r)
  const grp = r.closest('.od-grp, [data-testid="acc-folds"], [data-testid="acc-groups"], #accArchived'), gb = grp?.getBoundingClientRect()
  let bar = 0; for (const x of [innerWidth / 2, 20]) { let e = document.elementFromPoint(x, 2); while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { bar = Math.max(bar, e.getBoundingClientRect().bottom); break } e = e.parentElement } }
  const at = document.elementFromPoint(b.left + 40, b.top + 14)
  return { who: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), where: r.closest('#accOutList') ? 'o' : r.closest('#accInList') ? 'i' : r.closest('#accOtherList') ? 'x' : r.closest('#accViewList') ? 'v' : r.closest('[data-testid="acc-folds"]') ? 'fold' : r.closest('#accArchList') ? 'a' : 'p',
    top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight, barFoot: Math.round(bar), inSight: b.top >= bar && b.bottom <= innerHeight, hitSelf: !!(at && r.contains(at)),
    outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor, shadow: cs.boxShadow.slice(0, 80), clearOfGroup: gb ? { l: Math.round(b.left - gb.left), r: Math.round(gb.right - b.right) } : null, open: !!r.querySelector('.acc-edit') }
})

// ---------------- U34: Hunter posting out of 142, seen from 142 and from 149
STAGES.hunterOut = ['world', async s => { await pick(s, 142); return [await postOut(s, 'Hunter', 'overseas', '2027-01-04')] }, 'ad']
await sc('U34', 'hunterOut', 'ad', 142, async s => {
  let { c } = await M(s, '142 saber')
  const h = await rowAt(s, 'Hunter', 'o'); const hi = h && await rowInfo(s, h.sel)
  const p1 = await PB(s, '142-outgoing-hunter', '.od-head', '#accOutgoing')
  row('U34.1 Saber on 142 -> "▾ Outgoing · 1": Hunter\'s full row, ad2, Admin badge, his tag; "People · 60"', /HEAD:People · 60/.test(c) && /G:▾ Outgoing · 1 \/ o\(Hunter<posting out 4 Jan · Overseas Sqn>\)/.test(c) && /ad2/.test(hi?.sub) && /Admin/i.test(hi?.text) ? 'PASS' : 'FAIL', { c: c.replace(/p\(61.*?\)|p\(60 rows[^)]*\)/, 'p(..)'), hi }, [p1])
  await as(s, 'ad2'); await users(s)
  const h2 = await rowAt(s, 'Hunter', 'o'); const h2i = h2 && await rowInfo(s, h2.sel)
  const p2 = await PE(s, 'hunter-own-row-outgoing', h2?.sel || '#accOutgoing')
  row('U34.2 Hunter on 142 -> his own row under Outgoing wears "you", cannot be opened', h2i?.disabled && /you/i.test(h2i.text) ? 'PASS' : 'FAIL', h2i, [p2])
  await as(s, 'ad9'); await users(s); await fold(s, 142, true)
  ;({ c } = await M(s, '149 kestrel'))
  const xb = await rowInfo(s, (await rowAt(s, 'Hunter', 'x')).sel), fb = await rowInfo(s, (await rowAt(s, 'Hunter', 142)).sel)
  const p3 = await PB(s, '149-block-and-142-hunter', '#accOtherHead', '#accOthers')
  await s.page.locator((await rowAt(s, 'Hunter', 142)).sel).scrollIntoViewIfNeeded(); const p3b = await PE(s, '149-hunter-under-142', (await rowAt(s, 'Hunter', 142)).sel)
  row('U34.3 Kestrel on 149 -> Hunter still in the block, same short row: no tag, no date; under "▾ 142" the same; "▾ 142 · 61 people" whole; 149 no Outgoing',
    /x\(Hunter\[142\],Saber\[142\]\)/.test(c) && !xb.tag && !fb.tag && !/Jan|post/i.test(xb.text + fb.text) && /142 · 61 people/.test(c) && !/Outgoing/.test(c) ? 'PASS' : 'FAIL', { xb: xb.text, fb: fb.text, c: c.slice(0, 400) }, [p3, p3b])
  await fold(s, 142, false)
  await find(s, 'hun'); const c4 = (await M(s, 'hun')).c
  await tapRow(s, 'Hunter', 'x'); const o = await openRow(s); const p4 = await P(s, 'hun-opened')
  row('U34.4 Kestrel `hun` -> the block alone; opens Hunter -> the access line only', /^TOP\[hun\|Filter\|add\] \/ G:▾ From other squadrons · 3 \/ x\(Hunter\[142\]/.test(c4) && o?.lines?.length === 1 && !/Jan|post|Archive|Delete|Role/i.test(o.text) ? 'PASS' : 'FAIL', { c4, o }, [p4])
})

// ---------------- U35: a bell line's tap lands where the man stands now
await sc('U35', 'world', 'ad', 149, async s => {
  await setLines(s, 'Hunter', 'x', { 149: 'none' })
  await fold(s, 142, true); await setLines(s, 'Hunter', 142, { 149: 'plan' })
  await as(s, 'ad2'); await users(s)
  const hunterBell = await bellLines(s); await bellClose(s)
  await as(s, 'ad9'); await users(s)
  const kb = await bellLines(s); await bellClose(s)
  row('U35 set-up RECORD: who gets "Given Plan of 149" (Kestrel\'s bell / Hunter\'s bell)', 'RECORD', { kestrel: kb.slice(0, 4), hunter: hunterBell.slice(0, 4) })
  await gSet(s, 'view', false); await gSet(s, 'other', false); await find(s, 'zzqq'); await tick(s, 'seat', 'Personnel')
  await P(s, 'before-tap')
  const t1 = await bellTap(s, /Given Plan of 149/)
  await sleep(300)
  let c = (await M(s, 'landed 1')).c; let rg = await ringNow(s)
  const p1 = await PV(s, 'landed-given-plan')
  const find0 = await s.page.evaluate(() => document.querySelector('#accFind')?.value); const tk = await (await import('./d-lib.mjs')).ticks(s)
  await sleep(4000); const rgLater = await ringNow(s); const blockAfter = await gOpen(s, 'other')
  await find(s, 'osp'); await find(s, ''); const blockAfter2 = await gOpen(s, 'other')
  row('U35.1 tap "Given Plan of 149" -> Users of 149; search and ticks gone; the block open; Hunter ringed in the named rows, clear of the block\'s edges and the top bar; not opened (RECORD); the block stays open after',
    t1 && find0 === '' && !tk.length && rg?.who === 'Hunter' && rg.where === 'x' && rg.inSight && blockAfter && blockAfter2 ? 'PASS' : 'FAIL', { c, rg, find0, tk, rgLater, blockAfter, blockAfter2 }, [p1])
  // 2. Saber lowers Hunter to View
  await as(s, 'ad'); await pick(s, 149); await users(s)
  await setLines(s, 'Hunter', 'x', { 149: 'view' })
  await as(s, 'ad9'); await users(s)
  const kb2 = await bellLines(s); await bellClose(s)
  await gSet(s, 'view', false); await gSet(s, 'other', false)
  const t2 = await bellTap(s, /Plan of 149 ended/)
  await sleep(300); c = (await M(s, 'landed 2')).c; rg = await ringNow(s)
  const p2 = await PV(s, 'landed-plan-ended')
  row('U35.2 RECORD the bell words after Saber lowers Hunter to View', 'RECORD', kb2.slice(0, 3))
  row('U35.2 tap it with both folded -> the block and "View only" open, Hunter ringed in "View only", in sight', t2 && rg?.who === 'Hunter' && rg.where === 'v' && rg.inSight && /VO:▾ View only/.test(c) ? 'PASS' : 'FAIL', { c, rg }, [p2])
  // 3. Saber ends Hunter's right; the same line tapped
  await as(s, 'ad'); await pick(s, 149); await users(s); await gSet(s, 'view', true)
  await setLines(s, 'Hunter', 'v', { 149: 'none' })
  await as(s, 'ad9'); await users(s)
  const kb3 = await bellLines(s)
  const t3 = await bellTap(s, /Plan of 149 ended/)
  await sleep(300); c = (await M(s, 'landed 3')).c; rg = await ringNow(s)
  const p3 = await PV(s, 'landed-right-ended')
  row('U35.3 Saber ends Hunter\'s right; the same line tapped -> the block "· 2"; "▾ 142 · 61 people" opens, Hunter ringed there', t3 && /From other squadrons · 2/.test(c) && /FOLD:▾ 142 · 61 people/.test(c) && rg?.who === 'Hunter' && rg.where === 'fold' && rg.inSight ? 'PASS' : 'FAIL', { kb3: kb3.slice(0, 3), c: c.slice(0, 300), rg }, [p3])
  // 5. Saber gives Mako Plan of 149; Hunter (142 picked) taps that line
  await as(s, 'ad'); await pick(s, 149); await users(s); await fold(s, 150, true)
  await setLines(s, 'Mako', 150, { 149: 'plan' })
  await as(s, 'ad2'); await users(s)
  await tapRow(s, 'Ranger', 'p'); await s.page.selectOption('#accEdRole', { label: 'Admin' }).catch(() => {})
  const before5 = await openRow(s)
  const hb = await bellLines(s)
  const t5 = await bellTap(s, /Mako/)
  await sleep(300)
  const sq = await barSq(s); c = (await M(s, 'hunter landed')).c; rg = await ringNow(s)
  const p5 = await PV(s, 'hunter-landed-mako')
  row('U35.5 Hunter (142 picked, Ranger\'s row open with a change) taps the Mako line -> 149\'s page, Mako ringed in the block; RECORD what happens to what he had open', t5 && sq === '149' && rg?.who === 'Mako' && rg.where === 'x' ? 'PASS' : (t5 ? 'FAIL' : 'RECORD (no Mako line on Hunter\'s bell)'), { hb: hb.slice(0, 4), sq, rg, hadOpen: before5?.name, c: c.slice(0, 300) }, [p5])
  await pick(s, 142); await users(s); const back = await openRow(s); const nb = await noteNow(s)
  row('U35.5 RECORD (KR): back on 142 after the landing — Ranger\'s changed row', 'RECORD', { openNow: back ? back.name + ' ' + back.inputs.join(',') : null, note: nb }, [await P(s, 'hunter-back-on-142')])
})

// ---------------- U36: a landing on a man under Outgoing or Incoming
STAGES.u36 = ['world', async s => { await pick(s, 149); return [await postOut(s, 'Raven', 'overseas', '2027-01-04'), await archive(s, 'Heron'), await restore(s, 'Heron', '2026-12-14')] }, 'ad']
await sc('U36', 'u36', 'ad9', 149, async s => {
  await gSet(s, 'out', false); await gSet(s, 'in', false)
  const bl = await bellLines(s)
  const named = bl.filter(l => /Raven|Heron/.test(l))
  const pb = await PE(s, 'kestrel-bell', '[data-testid="bell-list"]')
  row('U36.1 RECORD which bell lines name Raven or Heron (the changes made by Saber on 149)', 'RECORD', { all: bl.slice(0, 8), named }, [pb])
  if (named.length) {
    for (const re of [/Raven/, /Heron/]) {
      if (!named.some(l => re.test(l))) continue
      await gSet(s, 'out', false); await gSet(s, 'in', false)
      await bellTap(s, re); await sleep(300)
      const c = (await M(s, 'landed ' + re)).c; const rg = await ringNow(s)
      const p = await PV(s, 'landed-' + String(re).replace(/\W/g, ''))
      await sleep(3500); const still = { out: await gOpen(s, 'out'), in: await gOpen(s, 'in') }
      row(`U36.1 tap the ${String(re).replace(/\W/g, '')} line -> his group unfolded, him ringed there, never on People; the group stays open`, rg && (rg.where === 'o' || rg.where === 'i') && rg.inSight && (rg.where === 'o' ? still.out : still.in) ? 'PASS' : 'FAIL', { rg, still, c: c.slice(0, 400) }, [p])
    }
  } else row('U36.2 no bell line names Raven or Heron', 'RECORD', bl.slice(0, 6))
})

// ---------------- U37: "Edit on 142 →"
const editOn = async s => { const b = vis(s, '#accEdEditOn'); if (!(await b.count())) return { ok: false, why: 'no Edit on' }; await hit(s, b.first(), 1500); await sleep(400); return { ok: true, sq: await barSq(s), c: (await M(s, 'edit on landed')).c, rg: await ringNow(s), open: await openRow(s), find: await s.page.evaluate(() => document.querySelector('#accFind')?.value), note: await noteNow(s) } }
STAGES.u37r = ['world', async s => { await pick(s, 142); await archive(s, 'Ranger'); return [await restore(s, 'Ranger', '2026-12-14')] }, 'ad']
await sc('U37', 'world', 'ad', 149, async s => {
  await find(s, 'sab'); await tick(s, 'seat', 'Pilots'); await find(s, '')
  await tapRow(s, 'Hunter', 'x'); await hit(s, s.page.locator(lineBtn(149, 'view')).first(), 300)
  const try1 = await editOn(s); const p1a = await PV(s, 'edit-on-with-unsaved-pick')
  row('U37.1 RECORD: "Edit on 142 →" pressed with an unsaved pick (the door\'s words)', 'RECORD', { sq: try1.sq, note: try1.note, open: try1.open?.name, why: try1.why }, [p1a])
  if (try1.sq !== '142') { if (await openRow(s)) await hit(s, '#accEdCancel', 300) } else { await pick(s, 149); await users(s) }
  await tapRow(s, 'Hunter', 'x')
  const r1 = await editOn(s); const p1 = await PV(s, 'edit-on-hunter-landed')
  row('U37.1 Saber opens Hunter in the block, nothing picked, "Edit on 142 →" -> 142; search and ticks gone; Hunter\'s whole row open and ringed on People', r1.sq === '142' && r1.find === '' && r1.open?.name === 'Hunter' && !r1.open.short && r1.rg?.who === 'Hunter' && r1.rg.where === 'p' && r1.rg.inSight ? 'PASS' : 'FAIL', { ...r1, c: r1.c?.slice(0, 200), open: r1.open && { name: r1.open.name, short: r1.open.short } }, [p1])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  await pick(s, 149); await users(s); await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v'); const r2 = await editOn(s); const p2 = await PV(s, 'edit-on-ranger-saber')
  row('U37.2 Saber, Ranger in "View only" -> 142\'s page at Ranger\'s row', r2.sq === '142' && r2.open?.name === 'Ranger' && r2.rg?.who === 'Ranger' ? 'PASS' : 'FAIL', { sq: r2.sq, open: r2.open?.name, rg: r2.rg }, [p2])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  await as(s, 'ad2'); await pick(s, 149); await users(s); await gSet(s, 'view', true)
  await tapRow(s, 'Ranger', 'v'); const r2b = await editOn(s); const p2b = await PV(s, 'edit-on-ranger-hunter')
  row('U37.2 Hunter, the same -> he can change Ranger there', r2b.sq === '142' && r2b.open?.name === 'Ranger' && !r2b.open.short && r2b.open.btns.some(b => /Save/.test(b)) ? 'PASS' : 'FAIL', { sq: r2b.sq, open: r2b.open && { name: r2b.open.name, btns: r2b.open.btns, inputs: r2b.open.inputs } }, [p2b])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  await pick(s, 149); await users(s)
  await tapRow(s, 'Saber', 'x'); const r3 = await editOn(s); const p3 = await PV(s, 'edit-on-saber-hunter')
  row('U37.3 RECORD Hunter opens Saber in the block -> the link -> 142\'s page at Saber\'s row: what Hunter can do', 'RECORD', { sq: r3.sq, open: r3.open && { name: r3.open.name, btns: r3.open.btns, inputs: r3.open.inputs, text: r3.open.text.slice(0, 200) }, rg: r3.rg }, [p3])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  await as(s, 'ad9'); await users(s); await gSet(s, 'view', true)
  const kE = []
  for (const [cs, w] of [['Hunter', 'x'], ['Saber', 'x'], ['Ranger', 'v']]) { await tapRow(s, cs, w); kE.push(cs + ':' + (await vis(s, '#accEdEditOn').count())); await hit(s, '#accEdCancel', 300) }
  row('U37.6 Kestrel sees no "Edit on 142 →" on any block row', kE.every(x => x.endsWith(':0')) ? 'PASS' : 'FAIL', kE)
})
await sc('U37b', 'hunterOut', 'ad', 149, async s => {
  await tapRow(s, 'Hunter', 'x'); const r = await editOn(s); const p = await PV(s, 'edit-on-hunter-outgoing')
  row('U37.4 Hunter posted out of 142: Saber\'s link -> Hunter\'s row under "▾ Outgoing · 1" on 142, never on People', r.sq === '142' && r.rg?.who === 'Hunter' && r.rg.where === 'o' && r.open?.name === 'Hunter' ? 'PASS' : 'FAIL', { sq: r.sq, rg: r.rg, open: r.open?.name, c: r.c?.slice(0, 300) }, [p])
  await hit(s, '#accEdCancel', 300).catch(() => {})
  await gSet(s, 'out', false); const folded = await gOpen(s, 'out')
  await pick(s, 149); await users(s)
  await tapRow(s, 'Hunter', 'x'); const r2 = await editOn(s); const p2 = await PV(s, 'edit-on-hunter-outgoing-folded-first')
  row('U37.4 again with 142\'s Outgoing folded first -> opened for him', folded === false && r2.sq === '142' && r2.rg?.where === 'o' && (await gOpen(s, 'out')) === true ? 'PASS' : 'FAIL', { folded, rg: r2.rg, open: r2.open?.name }, [p2])
})
await sc('U37c', 'u37r', 'ad', 142, async s => {
  await pick(s, 149); await users(s)
  await (async () => { const fr = await fold(s, 142, true) })()
  const g = await setLines(s, 'Ranger', 142, { 149: 'view' })
  let c = (await M(s, 'ranger view again')).c
  row('U37.5 RECORD Ranger (restored on 142 with Post in 14 Dec 26) given View of 149 again', 'RECORD', { g, c: c.slice(c.indexOf('G:'), c.indexOf('G:') + 200) })
  await gSet(s, 'view', true)
  const at = (await rowAt(s, 'Ranger', 'v')) ? 'v' : null
  if (at) { await tapRow(s, 'Ranger', 'v'); const r = await editOn(s); const p = await PV(s, 'edit-on-ranger-incoming')
    row('U37.5 the link lands under "▾ Incoming · 1" on 142', r.sq === '142' && r.rg?.who === 'Ranger' && r.rg.where === 'i' ? 'PASS' : 'FAIL', { rg: r.rg, open: r.open?.name, c: r.c?.slice(0, 300) }, [p]) }
  else row('U37.5 the link lands under Incoming', 'NOT WALKED', 'Ranger not in "View only" after the give: ' + c.slice(0, 300))
})
await closeAll()
