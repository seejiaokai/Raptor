// g1-l v2 (walker G1) — G1-12: CSE, OD, Attach (R) and Other, Grant OIL (S) filed from a refused day; each on its own refused day; reload; open the filed file. One size per run.
import * as G from './g1-lib.mjs'
const { sleep, say, press, shot, check, row, T } = G
console.log('g1-l v2'); const J = JSON.stringify
const sz = (process.argv.find(a => a.startsWith('--size=')) || '--size=d').slice(7)
G.lot(`l-${sz}`, 'g1-l v2')
const N = x => `${sz}-${x}`
const s = await G.mk(sz)
const refusedOf = async d => (await G.recs(s, s.pid)).filter(r => r.date === G.iso(d)).map(r => `${r.code}${r.half ? ' ' + r.half : ''} ${r.state}${r.remarks ? ' "' + r.remarks.slice(0, 10) + '"' : ''} docs${(r.docIds || []).length}`)
const listText = () => s.page.evaluate(() => { const r = document.querySelector('[data-testid="daylist-sheet"]') || document.querySelector('[data-testid="bid-picker"]'); return r ? r.innerText.replace(/\s+/g, ' ').slice(0, 600) : null })
const D = { cse: 5, od: 10, att: 16, cseRange: 23, oth: 26, oil: 20 }
await G.signInWar(s, 'us')
for (const k of Object.keys(D)) await G.place(s, D[k], { remark: 'Wedding', files: ['a1'], tag: null })
await G.swapTo(s, 'ad'); for (const k of Object.keys(D)) await G.refuse(s, D[k], null); await G.swapTo(s, 'us')
const base = {}; for (const k of Object.keys(D)) base[k] = await refusedOf(D[k]); say('  base', J(base))
async function act(lab, d, id, words) {
  await G.settle(s)
  await G.openDay(s, d, N(`l-${lab}-open`)); await G.setRemarks(s, words); await G.blurRemarks(s); await G.attach(s, 'a3')
  const note0 = (await G.snap(s)).note
  await press(s, T(id), N(`l-${lab}-press`), 1400)
  await shot(s, N(`G1-12-${lab}-after`))
  const dl = await G.dayListUp(s), pk = await G.shown(s, T('bid-picker'))
  const after = await refusedOf(d)
  await G.settle(s)
  /* open the day again: the day's list */
  await G.openDay(s, d, N(`l-${lab}-reopen`)); const txt = await listText(); await shot(s, N(`G1-12-${lab}-daylist`))
  const cell = await G.cell(s, d)
  row(N(`G1-12 ${lab} from a refused day: the refused LL stays whole; no note for it`), after.length === 1 && /LL refused "Wedding" docs1/.test(after[0] || '') ? 'PASS' : 'FAIL', { noteBeforePress: note0, refusedAfter: after, cell, windowsAfterPress: { daylist: dl, picker: pk }, dayText: txt })
  return txt
}
await act('CSE', D.cse, 'bid-file-CSE', 'Cse words')
await act('OD', D.od, 'bid-file-OD', 'Od words')
/* Attach from the ⋯ menu */
{
  await G.settle(s)
  await G.openDay(s, D.att, N('l-att-open')); await G.setRemarks(s, 'Attach words'); await G.blurRemarks(s); await G.attach(s, 'a3')
  await press(s, T('bid-more'), N('l-att-more'), 800); await shot(s, N('G1-12-Attach-menu'))
  const items = await s.page.evaluate(() => [...document.querySelectorAll('button,[role=menuitem]')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()).filter(t => /Attach|Other|Post/.test(t)))
  const ok = await G.pressText(s, '^Attach', N('l-att-press'), 1200)
  await shot(s, N('G1-12-Attach-after'))
  row(N('G1-12 Attach from a refused day (RECORD what the press does)'), 'RECORD', { menuItems: items, pressed: !!ok, refusedAfter: await refusedOf(D.att), windowText: await listText() })
  await G.settle(s)
}
/* CSE over a range */
{
  await G.settle(s)
  await G.openDay(s, D.cseRange, N('l-rng-open')); await G.setRemarks(s, 'Range words'); await G.blurRemarks(s); await G.attach(s, 'a3')
  const sel = await G.pickRange(s, 23, 25, N('l-rng'))
  await press(s, T('bid-file-CSE'), N('l-rng-press'), 1400); await shot(s, N('G1-12-CSErange-after'))
  row(N('G1-12 CSE over a range from a refused day (RECORD)'), 'RECORD', { range: sel, refusedAfter: await refusedOf(D.cseRange), cell: await G.cell(s, D.cseRange) })
  await G.settle(s)
}
/* S: Other and Grant OIL on refused days */
await G.swapTo(s, 'ad')
for (const [lab, d, text] of [['Other', D.oth, '^Other'], ['GrantOIL', D.oil, 'Grant OIL']]) {
  await G.settle(s)
  await G.openDay(s, d, N(`l-${lab}-open`)); await G.setRemarks(s, `${lab} words`); await G.blurRemarks(s); await G.attach(s, 'a3')
  if (lab === 'Other') { await press(s, T('bid-more'), N('l-oth-more'), 700) }
  const ok = await G.pressText(s, text, N(`l-${lab}-press`), 1400); await shot(s, N(`G1-12-${lab}-after`))
  const dialog = await s.page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.replace(/\s+/g, ' ').trim()).filter(t => t && t.length < 24).slice(-25))
  row(N(`G1-12 ${lab} (S) from a refused day (RECORD)`), 'RECORD', { pressed: !!ok, refusedAfter: await refusedOf(d), windowButtons: dialog, cell: await G.cell(s, d), windowText: await listText() })
}
/* reload: are the filed entries still there, and does a paperclip open a file? */
await s.page.reload(); await s.page.waitForSelector('#luser, #vWeek .day', { timeout: 30000 }).catch(() => {}); await sleep(1500)
if (await G.shown(s, '#luser')) await G.signInWar(s, 'us'); else await G.toWar(s)
await G.signOut(s).catch(() => {}); await G.signInWar(s, 'us')
for (const [lab, d] of [['CSE', D.cse], ['OD', D.od]]) {
  await G.settle(s); await G.openDay(s, d, N(`l-${lab}-afterreload`)); const txt = await listText(); await shot(s, N(`G1-12-${lab}-reload`))
  const pcs = await s.page.evaluate(() => [...document.querySelectorAll('[data-testid="daylist-sheet"] button')].filter(b => b.getBoundingClientRect().width > 1 && b.querySelector('svg') && /\d/.test(b.textContent)).map((b, i) => { b.setAttribute('data-g1pc', String(i)); return b.textContent.trim() }))
  let view = null
  if (pcs.length) { await press(s, `[data-g1pc="${pcs.length - 1}"]`, N(`l-${lab}-clip`), 1200); view = await s.page.evaluate(() => ({ imgs: [...document.querySelectorAll('img')].filter(i => i.getBoundingClientRect().width > 1).map(i => i.naturalWidth), none: /No document on file/.test(document.body.innerText) })); await shot(s, N(`G1-12-${lab}-viewer`)); await s.page.keyboard.press('Escape'); await sleep(500) }
  row(N(`G1-12 ${lab} after a reload: entry there, its viewer opens the file`), view && view.imgs.some(w => w > 0) ? 'PASS' : 'RECORD', { dayText: txt, paperclips: pcs, view, note: sz === 'p' ? 'WebKit on Windows keeps no file blobs (walk-scripts §7 (a)): the test browser, not the app' : undefined })
}
await G.finish()
