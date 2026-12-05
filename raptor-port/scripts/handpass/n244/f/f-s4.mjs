// f-s4 v1 - walker F: F-12 (F75, F76, F77, F78, F80, A25 - a squadron picked while Users is scrolled; S5) and F-13 (F79 -
// picked with things in hand). `cards`; Saber (master admin) unless named; his PC. The pick by the top bar's button and
// the menu's row, each pressed at its middle; the first frame after the row's press pictured, then at rest.
import * as L from './f-lib.mjs'
import { toPage, search, jumpFrom, brief } from './f-jump.mjs'
const { say, J } = L
say('f-s4 v1')
const ONLY = process.env.ONLY || ''
const want = k => !ONLY || ONLY.split(',').includes(k)
const st = async s => { const l = await L.line(s); return { sqn: await s.page.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim()), cur: await L.curPage(s), lit: (await L.lit(s)).join('+'), y: l.y, max: l.max, heads: Object.fromEntries(Object.entries(l.heads).map(([a, b]) => [a, b.top])), ppl: await s.page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.replace(/\s+/g, ' ').trim()), find: await s.page.evaluate(() => document.querySelector('#accFind')?.value ?? null), row: (await L.openRowInfo(s)) } }
/* the pick, with the first frames recorded and a picture on the first frame after the row's press */
async function pickRec(s, num, pic) {
  await L.pressAt(s, '#sqnMenuBtn', 450)
  const ok = await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (!r) return false; r.setAttribute('data-fw', 'pick'); return true }, num)
  if (!ok) { await s.page.keyboard.press('Escape'); return { ok: false } }
  await L.recStart(s)
  await L.pressAt(s, '.sqm-row[data-fw="pick"]', 0)
  await L.frames(s, 1)
  if (pic) await L.shot(s, pic + '-first')
  await L.settle(s); await L.sleep(1300)
  const rec = await L.recStop(s); const r = L.recSum(rec)
  if (pic) await L.shot(s, pic + '-rest')
  const ys = rec.frames.map(f => f[1]).filter((x, j, a) => j === 0 || x !== a[j - 1])
  return { ok: true, litSeq: r.litSeq, whiteSeq: r.whiteSeq, ys: ys.length > 8 ? [...ys.slice(0, 4), '…', ...ys.slice(-3)] : ys, ...(await st(s)) }
}
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad'); await L.users(s)
  await L.assertWhole(s)
  if (want('f75')) {
    // F75: 142's Users at its very foot, pick 149
    await L.toFoot(s); const b = await st(s); await L.shot(s, 'F75-1-142-at-foot')
    const a = await pickRec(s, 149, 'F75-2-pick-149')
    say('F75', J({ before: b, after: a }))
    L.row('F75 (S5)', 'SHOW HIM', { before: { lit: b.lit, y: b.y }, after: a }, ['F75-1-142-at-foot.png', 'F75-2-pick-149-first.png', 'F75-2-pick-149-rest.png'])
    // F76: from the middle and from the top (149 -> 142), and the page that cannot scroll (150)
    await L.toY(s, 300); const m0 = await st(s)
    const a2 = await pickRec(s, 142, 'F76-1-from-middle-pick-142')
    await L.toTop(s)
    const a3 = await pickRec(s, 149, 'F76-2-from-top-pick-149')
    const a4 = await pickRec(s, 150, 'F76-3-pick-150')
    const b150 = await st(s)
    const a5 = await pickRec(s, 150, null)
    say('F76', J({ fromMiddle: { before: m0.lit + '@' + m0.y, after: a2 }, fromTop: a3, to150: a4, again150: a5 }))
    L.row('F76', a4.lit && a4.lit === b150.lit ? 'RECORD' : 'FAIL', { fromMiddle: { before: m0.lit + '@' + m0.y, after: { lit: a2.lit, y: a2.y, heads: a2.heads } }, fromTop: { lit: a3.lit, y: a3.y }, to150: { lit: a4.lit, y: a4.y, max: a4.max, heads: a4.heads } }, ['F76-1-from-middle-pick-142-rest.png', 'F76-2-from-top-pick-149-rest.png', 'F76-3-pick-150-first.png', 'F76-3-pick-150-rest.png'])
    // F78: the squadron already picked (150 again)
    L.row('F78', a5.y === b150.y && a5.lit === b150.lit && a5.whiteSeq.filter(Boolean).length === 0 ? 'PASS' : 'FAIL', { before: { lit: b150.lit, y: b150.y }, after: { lit: a5.lit, y: a5.y, ys: a5.ys, whiteSeq: a5.whiteSeq } }, [])
  }
  if (want('f77')) {
    // F77: 142 deep, then 149, 150, 142 inside two seconds
    await pickRec(s, 142, null); await L.toY(s, 2500)
    const t0 = Date.now()
    for (const n of [149, 150, 142]) {
      await L.pressAt(s, '#sqnMenuBtn', 150)
      await s.page.evaluate(num => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === String(num)); if (r) r.setAttribute('data-fw', 'pick' + num) }, n)
      await L.pressAt(s, `.sqm-row[data-fw="pick${n}"]`, 200)
    }
    const dt = Date.now() - t0
    await L.settle(s); await L.sleep(1300)
    const r1 = await st(s); await L.shot(s, 'F77-1-round-three-fast')
    // a jump pressed, then a pick mid-glide
    await L.toTop(s)
    await L.recStart(s)
    await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="others"]', 120)
    await L.pressAt(s, '#sqnMenuBtn', 120)
    await s.page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '149'); if (r) r.setAttribute('data-fw', 'p149') })
    await L.pressAt(s, '.sqm-row[data-fw="p149"]', 0)
    await L.settle(s); await L.sleep(1600)
    const rec = L.recSum(await L.recStop(s)); const r2 = await st(s); await L.shot(s, 'F77-2-jump-then-pick-midglide')
    say('F77', J({ ms: dt, settled: r1, jumpThenPick: { litSeq: rec.litSeq, whiteSeq: rec.whiteSeq, ...r2 } }))
    L.row('F77', /142/.test(r1.sqn) && r1.lit && /149/.test(r2.sqn) ? 'RECORD' : 'FAIL', { ms: dt, settled: { sqn: r1.sqn, lit: r1.lit, y: r1.y, heads: r1.heads }, jumpThenPick: { litSeq: rec.litSeq, whiteSeq: rec.whiteSeq, sqn: r2.sqn, lit: r2.lit, y: r2.y, heads: r2.heads } }, ['F77-1-round-three-fast.png', 'F77-2-jump-then-pick-midglide.png'])
    await pickRec(s, 142, null)
  }
  if (want('f80')) {
    // F80: picked on the Leave War, then Admin -> Users
    await L.go(s, 'leavewar'); await L.sleep(1500)
    await L.pick(s, 149); await L.sleep(800)
    const lwCur = await L.curPage(s)
    await L.go(s, 'admin'); await L.sleep(800)
    const r = await st(s); await L.shot(s, 'F80-1-admin-after-leavewar-pick')
    say('F80', J({ lwCur, r }))
    L.row('F80', /149/.test(r.sqn) && r.lit === 'people' && r.y === 0 ? 'PASS' : 'RECORD', { afterPickOn: lwCur, sqn: r.sqn, lit: r.lit, y: r.y, ppl: r.ppl }, ['F80-1-admin-after-leavewar-pick.png'])
    await pickRec(s, 142, null)
  }
  if (want('a25')) {
    // A25 (Saber): scrolled to Incoming, Basher's row open, pick 149
    await L.adminCat(s, 'Users'); await search(s, '')
    await L.pressAt(s, '#page-admin .adm-jumps button.adm-jump[data-jump="incoming"]', 0); await L.settle(s); await L.sleep(1500)
    await L.bringAndPress(s, await L.rowSel(s, 'Basher'), 600)
    const b = await st(s); await L.shot(s, 'A25-1-basher-open')
    const a = await pickRec(s, 149, 'A25-2-pick-149')
    say('A25 open row', J({ before: { row: b.row?.name, lit: b.lit }, after: a }))
    // A25 (Hunter): the View-only squadron
    await pickRec(s, 142, null)
    await L.as(s, 'ad2'); await L.users(s)
    await L.toFoot(s)
    await L.pressAt(s, '#sqnMenuBtn', 450)
    const rows = await s.page.evaluate(() => [...document.querySelectorAll('.sqm-row')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim()))
    await L.shot(s, 'A25-3-hunter-menu')
    await s.page.keyboard.press('Escape'); await L.sleep(300)
    const v = await pickRec(s, 150, 'A25-4-hunter-pick-150')
    say('A25 view only', J({ rows, after: v }))
    L.row('A25', !a.row && /149/.test(a.sqn) && v.cur === 'viewsched' ? 'RECORD' : 'FAIL', { saber: { beforeRow: b.row?.name, after: { sqn: a.sqn, lit: a.lit, y: a.y, row: a.row, ppl: a.ppl } }, hunterMenu: rows, hunter150: { cur: v.cur, sqn: v.sqn } }, ['A25-1-basher-open.png', 'A25-2-pick-149-first.png', 'A25-2-pick-149-rest.png', 'A25-3-hunter-menu.png', 'A25-4-hunter-pick-150-rest.png'])
    await pickRec(s, 142, null)
    await L.as(s, 'ad'); await L.users(s)
  }
  if (want('f79')) {
    const res = {}
    // (a) a search typed, then pick 149
    await search(s, 'heron')
    const ja = L.jstr(await L.jumps(s)); const ma = L.compact(await L.map(s))
    const a = await pickRec(s, 149, 'F79-a-search-heron-pick-149')
    res.a = { before: { jumps: ja, map: ma }, after: { find: a.find, jumps: L.jstr(await L.jumps(s)), map: L.compact(await L.map(s)), lit: a.lit } }
    await search(s, ''); await pickRec(s, 142, null)
    // (b) a Filter tick naming 149, then pick 149
    await L.pressAt(s, '#accFilter', 450)
    const ticks = await s.page.evaluate(() => [...document.querySelectorAll('#accFilterPanel button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()))
    const t149 = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => b.getBoundingClientRect().width > 1 && /149/.test(b.textContent)); if (!b) return null; b.setAttribute('data-fw', 't149'); return b.textContent.replace(/\s+/g, ' ').trim() })
    if (t149) await L.pressAt(s, '[data-fw="t149"]', 400)
    await s.page.keyboard.press('Escape'); await L.sleep(300)
    const fb = { filter: await s.page.evaluate(() => document.querySelector('#accFilter')?.textContent.trim()), map: L.compact(await L.map(s)) }
    await L.shot(s, 'F79-b-1-tick-on-142')
    const b = await pickRec(s, 149, 'F79-b-2-pick-149')
    res.b = { ticks, ticked: t149, before: fb, after: { filter: await s.page.evaluate(() => document.querySelector('#accFilter')?.textContent.trim()), map: L.compact(await L.map(s)), lit: b.lit } }
    // clear any tick
    await L.pressAt(s, '#accFilter', 400)
    const ca = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#accFilterPanel button')].find(b => /Clear all/.test(b.textContent)); if (!b) return false; b.setAttribute('data-fw', 'ca'); return true })
    if (ca) await L.pressAt(s, '[data-fw="ca"]', 400)
    await s.page.keyboard.press('Escape'); await L.sleep(300)
    await pickRec(s, 142, null)
    // (c) a row open with an unsaved sign-in name, then pick 149
    await L.bringAndPress(s, await L.rowSel(s, 'Rune'), 600)
    await L.bringAndPress(s, '#accGiveName', 200); await s.page.keyboard.type('wkrune2@mail', { delay: 25 }); await L.sleep(300)
    const rc = await L.openRowInfo(s)
    await L.pressAt(s, '#sqnMenuBtn', 450)
    await s.page.evaluate(() => { const r = [...document.querySelectorAll('.sqm-row')].find(e => e.getBoundingClientRect().width > 1 && e.querySelector('.sqm-num')?.textContent.trim() === '149'); if (r) r.setAttribute('data-fw', 'p149') })
    await L.pressAt(s, '.sqm-row[data-fw="p149"]', 700)
    const guard = { note: await L.noteNow(s), dialog: await s.page.evaluate(() => [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], .guard, .pick-guard')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 200))), sqn: await s.page.evaluate(() => document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim()) }
    await L.shot(s, 'F79-c-1-pick-with-unsaved-row')
    // if a question was asked, go on with the pick by the button that leaves the row
    const go = await s.page.evaluate(() => { const b = [...document.querySelectorAll('[role="dialog"] button, [role="alertdialog"] button, .pick-guard button')].find(b => b.getBoundingClientRect().width > 1 && /(Discard|Leave|Switch|Go on|Lose|Don)/i.test(b.textContent)); if (!b) return null; b.setAttribute('data-fw', 'go'); return b.textContent.trim() })
    if (go) { await L.pressAt(s, '[data-fw="go"]', 900) }
    const afterC = await st(s); await L.shot(s, 'F79-c-2-after')
    res.c = { rowBefore: rc && { name: rc.name, vals: rc.vals, unsaved: rc.unsaved }, guard, pressed: go, after: { sqn: afterC.sqn, row: afterC.row && { name: afterC.row.name, short: afterC.row.short }, lit: afterC.lit } }
    if (/149/.test(afterC.sqn)) await pickRec(s, 142, null)
    const cb = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#page-admin .acc-edit button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'cancel'); return true })
    if (cb) await L.bringAndPress(s, '[data-fw="cancel"]', 500)
    // (d) "+ Add a person" half typed, then pick 149
    await L.toTop(s); await L.pressAt(s, '#accAddOpen', 600)
    await L.pressAt(s, '#accAddCs', 200); await s.page.keyboard.type('Walkf2', { delay: 25 })
    const d = await pickRec(s, 149, 'F79-d-add-half-typed-pick-149')
    res.d = { guardNote: await L.noteNow(s), after: { sqn: d.sqn, addOpen: await s.page.evaluate(() => (document.getElementById('accAddBlock')?.getBoundingClientRect().height || 0) > 1), val: await s.page.evaluate(() => document.querySelector('#accAddCs')?.value ?? null) } }
    if (res.d.after.addOpen) { const c2 = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'ac'); return true }); if (c2) await L.bringAndPress(s, '[data-fw="ac"]', 500) }
    if (!/142/.test(d.sqn)) await pickRec(s, 142, null)
    // back on 142 after (d)?
    const back = await st(s); res.d.backOn142 = { addOpen: await s.page.evaluate(() => (document.getElementById('accAddBlock')?.getBoundingClientRect().height || 0) > 1), val: await s.page.evaluate(() => document.querySelector('#accAddCs')?.value ?? null), sqn: back.sqn }
    if (res.d.backOn142.addOpen) { const c3 = await s.page.evaluate(() => { const e = [...document.querySelectorAll('#accAddBlock button')].find(b => /^Cancel$/.test(b.textContent.trim())); if (!e) return false; e.setAttribute('data-fw', 'ac2'); return true }); if (c3) await L.bringAndPress(s, '[data-fw="ac2"]', 500) }
    // (e) 149's fold open at 142's foot, then pick 149; then back at 142
    const f149 = await L.foldUnit?.(s, 149)
    const fsel = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-fw', 'f149'); return b.getAttribute('aria-expanded') })
    await L.bringAndPress(s, '[data-fw="f149"]', 600)
    const e0 = L.compact(await L.map(s)).slice(-220)
    const e1 = await pickRec(s, 149, 'F79-e-1-fold-149-open-pick-149')
    const eMap149 = L.compact(await L.map(s)).slice(-220)
    const e2 = await pickRec(s, 142, 'F79-e-2-back-to-142')
    const eMap142 = L.compact(await L.map(s)).slice(-220)
    res.e = { foldWas: fsel, on142before: e0, on149: eMap149, back142: eMap142 }
    // (f) a fold's row open (Harrier's short row inside 142's 149 fold), then pick 149
    const fs2 = await s.page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin [data-fold]')].find(b => /^[▸▾]\s*149\b/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-fw', 'f149b'); return b.getAttribute('aria-expanded') })
    if (fs2 !== 'true') await L.bringAndPress(s, '[data-fw="f149b"]', 600)
    const hs = await L.rowSel(s, 'Harrier')
    if (hs) await L.bringAndPress(s, hs, 600)
    const h0 = await L.openRowInfo(s); await L.shot(s, 'F79-f-1-harrier-short-row')
    const f1 = await pickRec(s, 149, 'F79-f-2-pick-149')
    const h1 = await L.openRowInfo(s)
    res.f = { before: h0 && { name: h0.name, short: h0.short }, after: { sqn: f1.sqn, row: h1 && { name: h1.name, short: h1.short, top: h1.top } } }
    say('F79', J(res))
    L.row('F79', (!res.c.after.row || res.c.after.row.name !== 'Rune' || !/149/.test(res.c.after.sqn)) && (!res.f.after.row || !res.f.after.row.short) ? 'SHOW HIM' : 'FAIL', res, ['F79-a-search-heron-pick-149-rest.png', 'F79-b-1-tick-on-142.png', 'F79-b-2-pick-149-rest.png', 'F79-c-1-pick-with-unsaved-row.png', 'F79-c-2-after.png', 'F79-d-add-half-typed-pick-149-rest.png', 'F79-e-1-fold-149-open-pick-149-rest.png', 'F79-e-2-back-to-142-rest.png', 'F79-f-1-harrier-short-row.png', 'F79-f-2-pick-149-rest.png'])
  }
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
L.dump('f-s4-rows.json')
