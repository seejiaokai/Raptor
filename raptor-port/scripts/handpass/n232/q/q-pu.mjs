// q-pu - PU-P: the plain-user round on 149 (phone). Set-up: the pu copy (Raven out Overseas Sqn 4 Jan 27; Heron
// restored with post-in 14 Dec 26; Merlin archived). Signed in: Kestrel. node scripts/handpass/n232/q/q-pu.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, go, tap, sleep, say, FACT, lay, laySay, layShort, openRow, close, closeAll, TMP, shot, pageShot, folder, row, dump, press, pressXY, pressAt, rowIn, GH, foldUnit, foldSel, noteNow, boxOf, typeFind, setFind, vis } from './q-lib.mjs'
say('q-pu v1')
folder('PU')
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'pu.json'), 'utf8')) })
const p = w.page
const heads = L => L.items.filter(i => ['HEAD', 'GHEAD', 'VOPILL', 'ARCH', 'FOLD'].includes(i.k)).map(i => `${i.t}@${i.y}h${i.h}`)
const pidName = async cs => (await lay(w)).items.find(i => i.k === 'ROW' && i.name === cs)?.pid
try {
  await signIn(w, 'ad9')
  await users(w)
  // 1. top to bottom
  let L = await lay(w); laySay('PU1', L)
  const top = L.items.find(i => i.k === 'TOP')
  const findB = await boxOf(w, '#accFind'), addB = await boxOf(w, '#accAddOpen'), filB = await boxOf(w, '#accFilter')
  const colHeads = await p.evaluate(() => [...document.querySelectorAll('#page-admin .acc-cols, #page-admin [class*="cols"]')].filter(e => e.getBoundingClientRect().height > 1).map(e => ({ y: Math.round(e.getBoundingClientRect().top + scrollY), in: e.closest('#accOutList') ? 'OUT' : e.closest('#accInList') ? 'IN' : e.closest('#accOthers') ? 'OTH' : e.closest('[data-testid="acc-groups"]') ? 'PEO' : e.closest('#accArchList') ? 'ARCH' : '?' })))
  const rules = L.items.filter(i => i.k === 'RULE').map(r => r.y)
  const H = L.items.at(-1).b + 20
  const pics1 = [await pageShot(w, 'PU-1-page-top', 0, 900), await pageShot(w, 'PU-1-page-groups', 700, H)]
  const s1 = layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) })
  const outRow = L.items.find(i => i.g === 'OUT'), inRow = L.items.find(i => i.g === 'IN')
  row('PU-P step 1 top to bottom', 'CHECK', { short: s1, people: L.items.filter(i => i.g === 'PEO').map(i => i.name), find: findB, filter: filB, add: addB, colHeads, rules, raven: outRow?.txt, heron: inRow?.txt, wide: L.wide }, pics1)
  // 2. press "People · 7"
  const pplHead = await p.locator('#page-admin h4.adm-sub', { hasText: /^People/ }).first()
  await pplHead.scrollIntoViewIfNeeded(); const pb = await pplHead.boundingBox()
  const before2 = layShort(await lay(w))
  const pr2 = await pressXY(w, pb.x + 40, pb.y + pb.height / 2, 'PU-2-people-press')
  const after2 = layShort(await lay(w))
  row('PU-P step 2 People heading pressed', before2 === after2 ? 'PASS' : 'FAIL', { same: before2 === after2, head: await pplHead.textContent() }, pr2)
  // 3. Outgoing, Incoming, block folded and unfolded, neighbours measured
  for (const [g, nm] of [['OUT', 'outgoing'], ['IN', 'incoming'], ['OTH', 'others']]) {
    const b0 = heads(await lay(w))
    const pa = await press(w, GH[g], `PU-3-${nm}-fold`)
    const L1 = await lay(w); const b1 = heads(L1)
    const h1 = L1.items.find(i => i.k === 'GHEAD' && i.grp === nm)
    const rowsUnder = L1.items.filter(i => i.k === 'ROW' && i.g === g).length
    const pb2 = await press(w, GH[g], `PU-3-${nm}-unfold`)
    const b2 = heads(await lay(w))
    row(`PU-P step 3 fold ${nm}`, (!h1?.open && rowsUnder === 0 && JSON.stringify(b0) === JSON.stringify(b2)) ? 'PASS' : 'CHECK', { before: b0, folded: b1, head: h1?.t, rowsUnder, after: b2 }, [...pa.slice(0, 2), ...pb2.slice(0, 2)])
  }
  // 4. View only
  const v1 = await press(w, GH.VO, 'PU-4-viewonly-open')
  L = await lay(w); const vo = L.items.filter(i => i.g === 'VO')
  const v2 = await press(w, GH.VO, 'PU-4-viewonly-fold')
  const L4 = await lay(w)
  row('PU-P step 4 View only', 'CHECK', { open: vo.map(i => `${i.name}[${i.sqn}] ${i.sub}`), pill: L.items.find(i => i.k === 'VOPILL')?.t, after: L4.items.find(i => i.k === 'VOPILL')?.t, rowsAfter: L4.items.filter(i => i.g === 'VO').length }, [...v1.slice(0, 2), ...v2.slice(0, 2)])
  // 5. Archived, 142, 150
  const out5 = {}; const pics5 = []
  for (const [k, sel] of [['arch', GH.ARCH], ['142', foldSel(await foldUnit(w, 142))], ['150', foldSel(await foldUnit(w, 150))]]) {
    const b0 = layShort(await lay(w))
    const a = await press(w, sel, `PU-5-${k}-open`); const m = layShort(await lay(w))
    const b = await press(w, sel, `PU-5-${k}-fold`); const e = layShort(await lay(w))
    out5[k] = { opened: m.slice(0, 400), backSame: b0 === e }
    pics5.push(a[1], b[1])
  }
  row('PU-P step 5 Archived, 142, 150 open/fold', Object.values(out5).every(x => x.backSame) ? 'PASS' : 'CHECK', out5, pics5)
  // 6. Raven under Outgoing; then Gannet on People
  const raven = await pidName('Raven'), gannet = await pidName('Gannet'), heron = await pidName('Heron'), hunter = 'prowler', kes = 'kes9'
  const r6 = await press(w, rowIn(raven, 'OUT'), 'PU-6-raven-open', 900)
  const or1 = await openRow(w)
  const r6b = await press(w, rowIn(gannet, 'PEO'), 'PU-6-gannet-open', 900)
  const or2 = await openRow(w)
  const ravenStillOpen = (await lay(w)).items.find(i => i.pid === raven)?.open
  const ctrl = o => (o?.btns || []).map(b => b.split('|')[1]).join(',') + ' / ' + (o?.inputs || []).map(i => i.split('=')[0].replace(/^accEd/, '')).join(',')
  row('PU-P step 6 Raven opens in Outgoing; Gannet closes it', (or1?.g === 'OUT' && or2?.g === 'PEO' && !ravenStillOpen && ctrl(or1) === ctrl(or2)) ? 'PASS' : 'CHECK', { raven: { g: or1?.g, c: ctrl(or1), notes: or1?.notes }, gannet: { g: or2?.g, c: ctrl(or2) }, ravenStillOpen }, [...r6.slice(0, 2), ...r6b.slice(0, 2)])
  await tap(w, '#accEdCancel', 600)
  // 7. Heron under Incoming
  const r7 = await press(w, rowIn(heron, 'IN'), 'PU-7-heron-open', 900)
  const or3 = await openRow(w)
  row('PU-P step 7 Heron opens in Incoming', or3?.g === 'IN' && ctrl(or3) === ctrl(or2) ? 'PASS' : 'CHECK', { g: or3?.g, c: ctrl(or3), notes: or3?.notes }, r7.slice(0, 2))
  await tap(w, '#accEdCancel', 600)
  // 8. Hunter in the block
  const r8 = await press(w, rowIn(hunter, 'OTH'), 'PU-8-hunter-open', 900)
  const or4 = await openRow(w)
  row('PU-P step 8 Hunter in the block', 'CHECK', or4, r8.slice(0, 2))
  await tap(w, '#accEdCancel', 600)
  // 9. Kestrel's own row
  const k0 = (await lay(w)).items.find(i => i.pid === kes)
  const r9 = await pressAt(w, rowIn(kes, 'PEO'), 'PU-9-kestrel-own', 900)
  const or5 = await openRow(w)
  row('PU-P step 9 own row', !or5 && /you/i.test(k0?.txt || '') ? 'PASS' : 'CHECK', { opened: or5, txt: k0?.txt }, r9.slice(0, 2))
  // 10. Filter
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  const panelShown = () => p.locator('#accFilterPanel').isVisible().catch(() => false)
  const f1 = await press(w, '#accFilter', 'PU-10-filter-open'); const o1 = await panelShown()
  const f2 = await press(w, '#accFilter', 'PU-10-filter-close-btn'); const o2 = await panelShown()
  await tap(w, '#accFilter', 500); const o3 = await panelShown()
  const f3 = await pressXY(w, 200, 700, 'PU-10-filter-close-outside'); const o4 = await panelShown()
  await tap(w, '#accFilter', 500); await p.keyboard.press('Escape'); await sleep(500)
  const o5 = await panelShown(); const foc = await p.evaluate(() => document.activeElement?.id)
  const f4 = await shot(w, 'PU-10-filter-close-escape')
  row('PU-P step 10a Filter open/close', (o1 && !o2 && o3 && !o4 && !o5 && foc === 'accFilter') ? 'PASS' : 'CHECK', { open: o1, afterBtn: o2, reopened: o3, afterOutside: o4, afterEsc: o5, focus: foc }, [f1[0], f1[1], f2[1], f3[1], f4])
  await tap(w, '#accFilter', 500)
  const pil = p.locator('[data-ftick="seat:Pilots"]').first()
  const f5 = await press(w, pil, 'PU-10-tick-pilots')
  await p.locator('#accTop').click({ position: { x: 5, y: 5 } }).catch(() => {}); await sleep(300)
  if (await panelShown()) { await pressXY(w, 200, 820, 'PU-10-close-panel') }
  L = await lay(w); laySay('PU10 pilots', L)
  const fl = await p.locator('#accFilter').textContent()
  const showing = await p.locator('#accShowing').textContent().catch(() => null)
  const pics10 = [f5[0], f5[1], await pageShot(w, 'PU-10-pilots-page', 0, L.items.at(-1).b + 20)]
  row('PU-P step 10b Pilots ticked', 'CHECK', { filter: fl, showing, short: layShort(L) }, pics10)
  const f6 = await press(w, '#accShowingClear', 'PU-10-clear')
  L = await lay(w)
  row('PU-P step 10c Clear', 'CHECK', { filter: await p.locator('#accFilter').textContent(), short: layShort({ items: L.items.filter(i => !(i.k === 'ROW' && i.g === 'PEO')) }), people: L.items.filter(i => i.g === 'PEO').length }, f6.slice(0, 2))
  // 11. rav, cleared by the box's x
  const full = layShort(await lay(w))
  await typeFind(w, 'rav')
  L = await lay(w); laySay('PU11 rav', L)
  const s11 = await shot(w, 'PU-11-rav')
  const fb = await boxOf(w, '#accFind')
  const x11 = await pressXY(w, fb.x + fb.w - 14, fb.y + fb.h / 2, 'PU-11-x-press', 700)
  const v11 = await p.inputValue('#accFind')
  if (v11) { await setFind(w, '') }
  await p.evaluate(() => document.activeElement?.blur?.()); await sleep(300)
  const back = layShort(await lay(w))
  row('PU-P step 11 rav, cleared by x', 'CHECK', { rav: layShort(L), valueAfterX: v11, back: back === full }, [s11, x11[0], x11[1]])
  // 12. + Add a person
  await p.evaluate(() => scrollTo(0, 0)); await sleep(300)
  const a12 = await press(w, '#accAddOpen', 'PU-12-add-open', 900)
  const addShown = await p.locator('#accAddBlock').isVisible(), opener = await p.locator('#accAddOpen').isVisible()
  const formB = await boxOf(w, '#accAddBlock'), topB = await boxOf(w, '#accTop')
  const a12b = await press(w, '#accAddCancel', 'PU-12-add-cancel', 800)
  const back12 = layShort(await lay(w))
  row('PU-P step 12 Add opens in place, Cancel', (addShown && !opener && back12 === full) ? 'PASS' : 'CHECK', { addShown, openerShown: opener, formTop: formB?.y, topFoot: topB ? topB.y + topB.h : null, backSame: back12 === full }, [a12[0], a12[1], a12b[1]])
  // 13. fold Outgoing; Leave War and back
  await tap(w, GH.OUT, 600)
  await go(w, 'leavewar'); await sleep(1200)
  await users(w)
  L = await lay(w)
  const s13 = await shot(w, 'PU-13-after-leavewar')
  row('PU-P step 13 Outgoing fold after the Leave War', 'RECORD', { outgoing: L.items.find(i => i.k === 'GHEAD' && i.grp === 'outgoing')?.t }, [s13])
  say('ERRS', JSON.stringify(w.errs))
  dump('q-pu.json')
} finally { await close(w); await closeAll() }
