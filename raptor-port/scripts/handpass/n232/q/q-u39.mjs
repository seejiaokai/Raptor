// q-u39 - U39 on the phone: the first line under the top row (measured from the Add button's foot), and the group gaps
// with no search. Worlds: pu (Raven out, Heron arriving, Merlin archived) as Kestrel on 149; the base world for 142
// (Saber) and 150 (Mako). node scripts/handpass/n232/q/q-u39.mjs
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, pick, tap, sleep, say, FACT, lay, laySay, layShort, close, closeAll, TMP, shot, folder, row, dump, setFind, firstGap, requestAccess, boxOf } from './q-lib.mjs'
say('q-u39 v1')
folder('U39')
const st = n => JSON.parse(readFileSync(resolve(TMP, n + '.json'), 'utf8'))
const top = async (w, name) => { await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200); return shot(w, name, { x: 0, y: 120, w: 402, h: 260 }) }
async function measure(w, label, find, expect, name) {
  if (find !== null) await setFind(w, find)
  const L = await lay(w); const g = firstGap(L)
  const pic = await top(w, name)
  const verdict = expect === 'RECORD' ? 'RECORD' : (g && g.gap === expect ? 'PASS' : 'FAIL')
  row(`U39 ${label}`, verdict, { find, first: g?.first, gap: g?.gap, expected: expect, under: layShort(L).slice(0, 160) }, [pic])
  return { L, g }
}
const groupGaps = L => {
  const out = []
  L.items.forEach((it, i) => {
    if (['GHEAD', 'ARCH'].includes(it.k) || (it.k === 'HEAD' && /^People/.test(it.t))) {
      const prev = L.items[i - 1]
      out.push({ t: it.t, gapAbove: prev ? it.y - prev.b : null, above: prev ? (prev.k === 'ROW' ? 'row ' + prev.name : prev.k + ' ' + (prev.t || '')) : null, h: it.h, open: it.open })
    }
  })
  return out
}
{
  const w = await world({ phone: true, state: st('pu') })
  try {
    await signIn(w, 'ad9'); await users(w)
    let L = await lay(w); laySay('U39 pu no search', L)
    await measure(w, '149 no search, nobody waiting', null, 18, 'U39-1-nosearch')
    await measure(w, '149 osprey', 'osprey', 18, 'U39-2-osprey')
    await measure(w, '149 hun', 'hun', 18, 'U39-3-hun')
    const r = await measure(w, '149 rang (View only open under the block)', 'rang', 18, 'U39-4-rang')
    await measure(w, '149 rav (Raven out)', 'rav', 18, 'U39-5-rav')
    await measure(w, '149 heron (Heron arriving)', 'heron', 18, 'U39-6-heron')
    await measure(w, '149 merlin (archived)', 'merlin', 18, 'U39-7-merlin-archived')
    const o = await measure(w, '149 outlaw: "▾ 142 · 61 people" first (clash 2: one gap, 18)', 'outlaw', 18, 'U39-8-outlaw')
    await measure(w, '149 zzqq', 'zzqq', 18, 'U39-9-zzqq')
    // Pilots ticked + hun
    await setFind(w, '')
    await tap(w, '#accFilter', 500); await tap(w, '[data-ftick="seat:Pilots"]', 500); await tap(w, '#accFilter', 500)
    await measure(w, '149 Pilots ticked + hun', 'hun', 18, 'U39-12-pilots-hun')
    await setFind(w, ''); await tap(w, '#accFilter', 500); await tap(w, '#accFilterClear', 500); await tap(w, '#accFilter', 500)
    // the Add form open + hun
    await tap(w, '#accAddOpen', 600)
    await setFind(w, 'hun')
    L = await lay(w); laySay('U39 add+hun', L)
    const form = L.items.find(i => i.k === 'ADDFORM'); const after = L.items[L.items.indexOf(form) + 1]; const next = L.items[L.items.indexOf(form) + 2]
    const pic11 = await shot(w, 'U39-11-addform-hun')
    await w.page.locator('#accAddBlock').evaluate(e => e.scrollIntoView({ block: 'end' })); await sleep(200)
    const pic11b = await shot(w, 'U39-11-addform-hun-under')
    row('U39 the Add form open + hun: what stands under it', 'RECORD', { formFoot: form?.b, nextLine: after && (after.k + ' ' + (after.t || '')), nextAt: after?.y, gapFormToRule: after ? after.y - form.b : null, then: next && (next.k + ' ' + (next.t || next.name || '')), gapRuleToNext: next && after ? next.y - after.b : null }, [pic11, pic11b])
    await setFind(w, ''); await tap(w, '#accAddCancel', 500)
    // no search: the group gaps and folded heading heights
    L = await lay(w)
    const gg = groupGaps(L)
    const pg = await w.page.screenshot({ path: resolve(TMP, 'x.png') }).then(() => null)
    for (const s of ['#accOutHead button.od-fold', '#accInHead button.od-fold', '#accOtherHead button.od-fold']) await tap(w, s, 400)
    const L2 = await lay(w)
    const gg2 = groupGaps(L2)
    await w.page.evaluate(() => scrollTo(0, 0)); await sleep(200)
    const fpic = await shot(w, 'U39-13-folded-headings', { x: 0, y: 300, w: 402, h: 560 })
    for (const s of ['#accOutHead button.od-fold', '#accInHead button.od-fold', '#accOtherHead button.od-fold']) await tap(w, s, 400)
    await w.page.locator('#accOutHead').scrollIntoViewIfNeeded()
    const opic = await shot(w, 'U39-13-open-headings')
    row('U39 no search: each group 24px below what is above it; folded heading heights', gg.filter(x => /Outgoing|Incoming|From other/.test(x.t)).every(x => x.gapAbove === 24) ? 'PASS' : 'CHECK', { open: gg, folded: gg2 }, [opic, fpic])
    // a request waiting + hun
    await signOut(w)
    await requestAccess(w, { login: 'nova@mail', cs: 'Nova', ini: 'NV', sqn: '149' })
    await signIn(w, 'ad9'); await users(w)
    await setFind(w, 'hun')
    L = await lay(w); laySay('U39 req+hun', L)
    const wi = L.items.findIndex(i => i.k === 'RULE'); const rule = L.items[wi], nx = L.items[wi + 1]
    const g10 = firstGap(L)
    const pic10 = await top(w, 'U39-10-request-hun')
    row('U39 a request waiting + hun: Waiting first; the gap between its rule and the block', 'RECORD', { first: g10, ruleAt: rule?.y, next: nx && (nx.k + ' ' + (nx.t || '')), gapRuleToBlock: nx && rule ? nx.y - rule.b : null }, [pic10])
    say('ERRS pu', JSON.stringify(w.errs))
  } finally { await close(w) }
}
for (const [u, n, s] of [['ad', 142, 'outlaw'], ['mako', 150, 'mako']]) {
  const w = await world({ phone: true, state: st('world') })
  try {
    await signIn(w, u); if (u === 'ad') await pick(w, n); await users(w)
    await measure(w, `${n} ${s} (an own man)`, s, 18, `U39-2-${n}-${s}`)
    await measure(w, `${n} zzqq`, 'zzqq', 18, `U39-9-${n}-zzqq`)
    say('ERRS', n, JSON.stringify(w.errs))
  } finally { await close(w) }
}
dump('q-u39.json')
await closeAll()
