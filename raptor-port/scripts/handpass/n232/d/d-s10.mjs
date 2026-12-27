// n232 d-s10 v1 (chat 232, walker D, 2 Dec 26) - U35 step 5 again with Hunter still holding Plan of 149 (the s7 run had
// ended it in step 3), and U36 step 2: any other link to Raven's or Heron's row (Quals, the Leave War) - read only.
// node scripts/handpass/n232/d/d-s10.mjs  (from raptor-port/)
import { sc, P, PV, M, say, sleep, J, row, hit, vis, users, pick, as, go, barSq, rowAt, tapRow, openRow, closeAll, lineBtn, noteNow, setLines, bellLines, bellTap, bellClose } from './d-sc.mjs'
say('n232 d-s10 v1')
const fold = async (s, n, open = true) => { const b = vis(s, '#page-admin [data-fold]').filter({ hasText: new RegExp('^[▸▾]\\s*' + n + '\\b') }).first(); if (!(await b.count())) return null; if ((await b.getAttribute('aria-expanded') === 'true') !== open) await hit(s, b, 500); return b.getAttribute('aria-expanded') }
const ringNow = s => s.page.evaluate(() => { const r = [...document.querySelectorAll('#page-admin .acc-row.acc-ring')].find(e => e.getBoundingClientRect().width > 1); if (!r) return null; const b = r.getBoundingClientRect(); return { who: (r.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim(), where: r.closest('#accOtherList') ? 'x' : r.closest('#accViewList') ? 'v' : r.closest('[data-testid="acc-folds"]') ? 'fold' : 'p', top: Math.round(b.top), bottom: Math.round(b.bottom), vh: innerHeight, open: !!r.querySelector('.acc-edit') } })

await sc('U35', 'world', 'ad', 149, async s => {
  s.n = 10
  await fold(s, 150, true)
  await setLines(s, 'Mako', 150, { 149: 'plan' })
  await as(s, 'ad2'); await users(s)
  await tapRow(s, 'Ranger', 'p'); await s.page.selectOption('#accEdRole', { label: 'Admin' })
  const had = await openRow(s)
  const hb = await bellLines(s)
  const pb = await PV(s, 'hunter-bell-mako')
  const t = await bellTap(s, /Mako/)
  await sleep(400)
  const sq = await barSq(s); const c = (await M(s, 'landed')).c; const rg = await ringNow(s); const open = await openRow(s); const note = await noteNow(s)
  const p = await PV(s, 'hunter-landed-on-149-mako')
  row('U35.5 (re-walked, Hunter still holding Plan of 149) Hunter, 142 picked, Ranger\'s row open with a change, taps the Mako line -> 149\'s page, Mako ringed in the block', t && sq === '149' && rg?.who === 'Mako' && rg.where === 'x' ? 'PASS' : (t ? 'FAIL' : 'RECORD (no Mako line)'), { bell: hb.slice(0, 4), sq, rg, c: c.slice(0, 300) }, [pb, p])
  row('U35.5 RECORD (KR not built): what happened to Hunter\'s open Ranger row at the landing', 'RECORD', { hadOpen: had?.name + ' ' + (had?.inputs || []).join(','), openAfter: open ? open.name : null, note }, [p])
  await pick(s, 142); await users(s)
  const back = await openRow(s)
  row('U35.5 RECORD: back on 142', 'RECORD', { open: back ? back.name + ' ' + back.inputs.join(',') : null }, [await PV(s, 'hunter-back-on-142')])
  // the same line with nothing open: Cancel the row, press the line again
  if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 400)
  const t2 = await bellTap(s, /Mako/); await sleep(400)
  const sq2 = await barSq(s); const rg2 = await ringNow(s); const c2 = (await M(s, 'landed 2')).c
  const p2 = await PV(s, 'hunter-landed-nothing-open')
  row('U35.5 (nothing open) Hunter taps the Mako line -> 149\'s page, Mako ringed in the block, in sight', t2 && sq2 === '149' && rg2?.who === 'Mako' && rg2.where === 'x' && rg2.top >= 57 && rg2.bottom <= rg2.vh ? 'PASS' : 'FAIL', { sq2, rg2, c2: c2.slice(0, 300) }, [p2])
})

await sc('U36', 'u36', 'ad9', 149, async s => {
  s.n = 10
  await go(s, 'quals'); await sleep(1500)
  const q = await s.page.evaluate(() => { const els = [...document.querySelectorAll('a, button')].filter(e => e.getBoundingClientRect().width > 1); return els.filter(e => /Raven|Heron/.test(e.textContent) || /Raven|Heron/.test(e.getAttribute('aria-label') || '') || /users|sign-in|access/i.test((e.getAttribute('title') || '') + (e.getAttribute('aria-label') || ''))).map(e => (e.id || e.tagName) + ':' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40) + ' title=' + (e.getAttribute('title') || '')).slice(0, 12) })
  const p1 = await PV(s, 'quals')
  row('U36.2 RECORD: another link to Raven\'s or Heron\'s Users row — Quals (controls naming them, or pointing to Users)', 'RECORD', q, [p1])
})
await closeAll()
