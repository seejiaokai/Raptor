// step 8: every other kind of box on Mon 20 Jul, one at a time, each then a swipe back
import * as L from './lib.mjs'
import { rows, histBoth } from './known.mjs'
const snap = p => p.evaluate(() => { const o = {}; for (const e of document.querySelectorAll('#eWeek .day[data-day="0"] [contenteditable="true"]')) o[JSON.stringify({ ...e.dataset, ph: undefined })] = e.innerText.trim() + (e.dataset.ph ? ' (' + e.dataset.ph + ')' : ''); document.querySelectorAll('#eWeek .day[data-day="0"] .go').forEach((g, i) => { o['wave ' + i] = (g.querySelector('.satag')?.innerText || 'flying') + ' lines ' + g.querySelectorAll('[data-itline]').length }); return o })
const diff = (a, b) => { const o = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) o.push(k + ': ' + a[k] + ' → ' + b[k]); return o }
const T = s => `#eWeek [data-txt="${s}"]`
const set = {
  s8a: [['remark', T('fr:0.0.0.0'), '1B: BFM-9'], ['take-off', T('ff:0.0.0.to'), '0845'], ['callsign', T('ff:0.0.0.cs'), 'UR'], ['mission', T('ff:0.0.0.msn'), 'ACM']],
  s8b: [['area', '#eWeek [data-area="0.0.0"]', 'EAST'], ['area time', '#eWeek [data-atime="0.0.0"]', '0850-0950'], ['typed stores', '#eWeek [data-bombs="0.0.0.0"]', '2 X GBU'], ['landing', T('ff:0.0.1.ld'), '1010']],
  s8c: [['day note', T('dn:0.0'), 'NOTE OF THE 20TH'], ['programme time', T('ap:0.0.str'), '0750'], ['duty time', T('dr:0.0.0.str'), '0710'], ['scheduler note', T('pn:0'), 'KEEP THIS ON 20 JUL'], ['sim time', T('sr:0.oft.0.str'), '0915'], ['ground remark', T('gr:0.0.rmks'), 'BRING CARD']],
  s8d: [['wave title SC', T('wl:0.0'), 'SC'], ['second wave title', T('wl:0.1'), 'LATE GO']],
}
const go = name => L.run(name, async () => {
  const w = await L.start(), p = w.page
  const m0 = await snap(p); await L.toDate(w, '2026-07-20'); let last = await snap(p); L.say('boxes read on Mon 13 / Mon 20: ' + Object.keys(m0).length + ' / ' + Object.keys(last).length)
  for (const [what, sel, words] of set[name]) {
    await p.locator(sel).first().scrollIntoViewIfNeeded(); await L.put(w, sel, words); const h = await L.held(p) || await p.evaluate(() => JSON.stringify(document.activeElement.dataset)); await L.pic(w, what.replace(/ /g, '-'))
    await L.back(w)
    const at = await L.shownDay(p), c = await L.held(p); await L.toDate(w, '2026-07-13'); const d13 = diff(m0, await snap(p)); await L.toDate(w, '2026-07-20'); const now = await snap(p), d20 = diff(last, now); last = now
    L.check(at === '13/07/2026 day 6' && c === '' && !d13.length && d20.length > 0, `${what} (caret in ${h}): Mon 20 alone changes`, { landed: at, mon13: d13, mon20: d20 })
    await p.locator(sel).first().scrollIntoViewIfNeeded(); await L.pic(w, what.replace(/ /g, '-') + '-mon20')
  }
  await L.reload(w); const r13 = diff(m0, await snap(p)); await L.toDate(w, '2026-07-20'); const r20 = diff(last, await snap(p))
  L.check(!r13.length && !r20.length, 'after a reload both Mondays as they were read', { r13, r20 })
  const s = await L.store(p); L.check(!Object.keys(s).some(k => /weeks\/.*13-07-2026/.test(k)), 'no saved row for the week of 13 Jul', Object.keys(s).filter(k => /weeks\//.test(k)))
  await L.toDate(w, '2026-07-13'); await L.pic(w, 'mon13-end'); await histBoth(w, null, 0); L.say('errors ' + JSON.stringify(w.errs))
})
await Promise.all([...Object.keys(set).map(go),
L.run('s8e', async () => {   // an input's own boxes: Thu 23 Jul, swiped back to Monday and over the edge
  const w = await L.start(), p = w.page
  const inp = d => p.evaluate(() => [...document.querySelectorAll('#eWeek .inpt')].map(e => e.closest('.day').dataset.day + ' ' + e.dataset.inp.split('.').pop() + ' ' + e.innerText))
  const i13 = await inp(); await L.toDate(w, '2026-07-23'); const i20 = await inp(); L.say('inputs, week of 20 Jul: ' + JSON.stringify(i20))
  for (const [f, words] of [['rmks', 'SEEN BY DOC'], ['str', '0800']]) {
    await L.toDate(w, '2026-07-23'); const sel = `#eWeek .day[data-day="3"] .inpt[data-inp$=".${f}"]`; await p.locator(sel).first().scrollIntoViewIfNeeded(); await L.put(w, sel, words); await L.pic(w, f + '-typed')
    for (let i = 0; i < 3; i++) await L.back(w); const at = await L.shownDay(p); const c = await L.held(p) || await p.evaluate(() => document.activeElement.dataset.inp || ''); await L.back(w)
    L.say('at ' + at + ' caret in "' + c + '"; then ' + await L.shownDay(p)); await L.pic(w, f + '-landed')
    await L.toDate(w, '2026-07-13'); const n13 = await inp(); await L.toDate(w, '2026-07-23'); const n20 = await inp()
    L.check(JSON.stringify(n13) === JSON.stringify(i13), f + ': inputs of the week of 13 Jul unchanged', n13.length + ' boxes'); L.check(n20.join().includes(f === 'str' ? '08:00' : words), f + ': saved on Thu 23 Jul', n20)
    await p.locator(sel).first().scrollIntoViewIfNeeded(); await L.pic(w, f + '-thu23')
  }
  await L.reload(w); const n13 = await inp(); await L.toDate(w, '2026-07-23'); L.check(JSON.stringify(n13) === JSON.stringify(i13), 'after a reload', await inp()); L.say('errors ' + JSON.stringify(w.errs))
})])
