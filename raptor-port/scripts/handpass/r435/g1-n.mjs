// g1-n v1 (walker G1) — G1-14: S types words and picks a file in R's refused bid's window, taps the lit Refused (back to waiting), then ✕. One size per run.
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-n v1'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`n-${sz}`, 'g1-n v1')
const N = x => `${sz}-${x}`
const s = await G.mk(sz)
const d10 = async () => (await G.recs(s, s.pid)).filter(r => r.date === G.iso(10)).map(r => `${r.code} ${r.state}${r.remarks ? ' "' + r.remarks + '"' : ''} docs${(r.docIds || []).length}`)
await G.signInWar(s, 'us')
await G.place(s, 10, { remark: 'Wedding', files: ['a1'], tag: N('w10') })
await G.swapTo(s, 'ad')
await G.refuse(s, 10, N('s-refuse'))
const base = await d10(); say('  base', J(base))
await G.openDay(s, 10, N('g14-open')); await G.proveOnScreen(s, N('g14'))
await G.setRemarks(s, 'Check with OC'); await G.blurRemarks(s); await G.attach(s, 'a2')
const w0 = await G.snap(s); await shot(s, N('G1-14-typed'), T('bid-picker'))
await press(s, T('decide-refuse'), N('g14-back'), 1000)
const w1 = await G.snap(s); await shot(s, N('G1-14-after-back'), T('bid-picker'))
const mid = await d10()
await press(s, T('bid-cancel'), N('g14-x'), 1000)
const asked = await s.page.evaluate(() => [...document.querySelectorAll('button')].some(b => b.getBoundingClientRect().width > 1 && /^Discard$/.test(b.textContent.trim())))
await shot(s, N('G1-14-after-x'))
if (asked) { await s.page.evaluate(() => [...document.querySelectorAll('button')].find(b => /^Keep editing/.test(b.textContent.trim()))?.click()); await sleep(600) }
const end = await d10()
row(N('G1-14 S: typed work, then the lit Refused tapped (back to waiting), then ✕ (RECORD; words or files never lost, no paperclip opens nothing)'), 'RECORD', { base, windowBeforeTap: { remarks: w0 && w0.remarks, note: w0 && w0.note }, windowAfterTap: { remarks: w1 && w1.remarks, doc: w1 && w1.doc, note: w1 && w1.note, text: w1 && w1.text.slice(0, 260) }, recordsRightAfterTap: mid, questionOnX: asked, recordsAfterX: end })
await G.settle(s)
/* open the now-waiting bid again: do its words and its files show? */
await G.openDay(s, 10, N('g14-reopen')); const w2 = await G.snap(s); await shot(s, N('G1-14-reopen'), T('bid-picker'))
row(N('G1-14 the waiting bid reopened'), 'RECORD', { remarksBox: w2 && w2.remarks, doc: w2 && w2.doc, text: w2 && w2.text.slice(0, 260) })
await G.settle(s)
await G.finish()
