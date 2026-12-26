// g3-t11 v1 — G3-20: balances, pending and the Approvals count when each of the 8 leave kinds replaces a refused bid (and a half day). Both sizes (--phone).
import * as G from './g3-world.mjs'
const { sleep, say, press, T } = G
console.log('g3-t11 v1')
const phone = process.argv.includes('--phone'); const d = G.tag({ phone })
G.lot('t11-' + d, 'g3-t11 v1')
const OUT = `D:/raptor-work/435/walks/g3/t11-${d}/`
const p = await G.mkP(phone); const s = await G.win(p)
const pic = async n => OUT + await G.shot(s, `${d}-${n}`)
const kinds = ['LL', 'OL', 'OIL', 'CCL', 'FCL', 'PL', 'EL', 'CL']
const dayOf = i => ['2026-02-02', '2026-02-03', '2026-02-04', '2026-02-05', '2026-02-06', '2026-02-09', '2026-02-10', '2026-02-11'][i]
const bids = kinds.map((k, i) => ({ iso: dayOf(i) })); bids.push({ iso: '2026-02-19', portion: 'am' })
const pid = await G.worldList(s, bids)
await G.signIn(s, 'ad'); await G.lw(s, '2026-02-02')
const apprBefore = await G.pageText(s, T('lw-tab-approvals'))
await G.swap(s, 'us'); await G.lw(s, '2026-02-02')
const tiles = async () => {
  await press(s, T('my-leave'), null, 800)
  const o = await s.page.evaluate(() => Object.fromEntries(['LVE', 'CCL', 'FCL', 'PL', 'EL', 'CL'].map(k => [k, [`pw-${k}-pend`, `pw-${k}-war`].map(t => (document.querySelector(`[data-testid="${t}"]`)?.textContent || '').trim()).join(' / ')])))
  if (await G.shown(s, T('pw-close'))) await press(s, T('pw-close'), null, 500); else await s.page.keyboard.press('Escape')
  return o
}
const tot = async () => (await G.pageText(s, T('my-leave')))
let prev = await tiles(); say('start tiles', prev, await tot())
await pic('00-start')
for (let i = 0; i < kinds.length + 1; i++) {
  const half = i === kinds.length
  const code = half ? 'LL' : kinds[i], iso = half ? '2026-02-19' : dayOf(i)
  await G.lw(s, iso)
  const ml0 = await tot()
  const ok = await G.bid(s, pid, iso, { code, portion: half ? 'am' : null, tagName: `${d}-20-${code}${half ? 'half' : ''}` })
  const cell = (await G.cellInfo(s, pid, iso) || '').replace(/\{[^}]*\}/g, m => '{' + ((/s-(\w)/.exec(m) || [])[1] || '') + ((/whole|top|bot/.exec(m) || [''])[0]) + '}')
  const ml1 = await tot(); const tl = await tiles()
  const changed = Object.keys(tl).filter(k => tl[k] !== prev[k]).map(k => `${k}: ${prev[k]} -> ${tl[k]}`)
  G.row(`${d}-G3-20 ${code}${half ? ' (AM half day)' : ''} bid over a refused bid`, ok ? 'RECORD' : 'NOT WALKED', { placed: ok, cell, myLeaveBefore: ml0, myLeaveAfter: ml1, tileChanges: changed }, [await pic(`20-${code}${half ? 'half' : ''}`)])
  prev = tl
}
await G.swap(s, 'ad'); await G.lw(s, '2026-02-02')
const apprAfter = await G.pageText(s, T('lw-tab-approvals'))
G.row(`${d}-G3-20 Approvals tab count before and after nine replacement bids`, 'RECORD', { before: apprBefore, after: apprAfter, expect: 'up by 9 for 9 waiting bids; the refused ones never counted' }, [await pic('20-approvals')])
G.row(`${d}-G3-20 manning rows against the grid`, 'NOT WALKED', 'the day line and the Manning rows were not compared by hand in this walk; the war tile and Approvals count were read instead')
await G.finish()
