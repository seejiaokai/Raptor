// e-pu - PU-D, the plain-user round on 149 (desktop), walker E of U5 (chat 232). World: pu (e-stage).
// node scripts/handpass/n232/e/e-pu.mjs
import { world, signIn, users, tap, sleep, say, FACT, row, dump, close, closeAll, openRow, go, PID, noteNow } from './e-lib.mjs'
import { st, layout, layoutText, logLayout, groups, G, gBtn, foldG, rowIn, pidByName, tick, filterOpen, crop, panelPic, vis, mouseAt } from './e-more.mjs'
say('e-pu v1')
const w = await world({ phone: false, state: st('pu') })
const p = w.page
const top = () => p.evaluate(() => scrollTo(0, 0))
const ctl = r => (r?.btns || []).map(b => b.replace(/^[^|]*\|/, '')).join(',')
try {
  await signIn(w, 'ad9'); await users(w); await top()
  // 1
  let L = await logLayout(w, 'PU step 1')
  const txt = layoutText(L)
  const cols = L.filter(x => x.k === 'cols').map(x => x.g)
  const rulesAt = L.map((x, i) => x.k === 'rule' ? (L[i - 1]?.words || '') + ' >> ' + (L[i + 1]?.words || '') : null).filter(Boolean)
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  const g1 = await groups(w)
  FACT('pu1', { g1, cols, rulesAt, wide })
  const pics1 = [await panelPic(w, 'PU-1-page')]
  const want = ['Waiting for access', 'Nobody is waiting for access.', 'People · 7', 'Archived · 1', 'Outgoing · 1', 'Incoming · 1', 'From other squadrons · 3', '142 · 61 people', '150 · 1 person']
  const order = want.map(s => L.findIndex(x => x.words.includes(s)))
  const ok1 = order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1])) && cols.length === 1 && cols[0] === 'acc-groups' && rulesAt.length === 2 && !wide
    && g1.out?.rows.map(r => r.name).join() === 'Raven' && /posting out 4 Jan · Overseas Sqn/.test(g1.out.rows[0].tag) && g1.inc?.rows.map(r => r.name).join() === 'Heron' && /posting in 14 Dec/.test(g1.inc.rows[0].tag)
    && g1.oth?.rows.map(r => r.name.replace(/\d+$/, '')).join() === 'Hunter,Saber' && /View only · 1 person/.test(g1.vo?.words)
  row('PU-1', ok1 ? 'PASS' : 'FAIL', { order, cols, rulesAt, wide, people: L.filter(x => x.k === 'row' && x.g === 'acc-groups').map(x => x.words.split(' | ')[0]), out: g1.out?.rows, inc: g1.inc?.rows, oth: g1.oth?.words, vo: g1.vo?.words }, pics1)
  // 2 People heading press
  const before2 = layoutText(await layout(w))
  await p.locator('#page-admin .od-head h4').first().click(); await sleep(500)
  const after2 = layoutText(await layout(w))
  const isBtn = await p.evaluate(() => { const h = document.querySelector('#page-admin .od-head h4'); return { btn: !!h.querySelector('button'), role: h.getAttribute('role'), words: h.textContent } })
  row('PU-2', before2 === after2 && !isBtn.btn ? 'PASS' : 'FAIL', { same: before2 === after2, ...isBtn }, [await crop(w, 'PU-2-people-head', ['#page-admin .od-head'])])
  // 3 fold each group, measure neighbours
  const res3 = []
  for (const [k, g] of [['out', G.out], ['inc', G.inc], ['oth', G.oth]]) {
    const bx = async () => p.evaluate(() => Object.fromEntries(['#accArchToggle', '#accOutHead', '#accInHead', '#accOtherHead', '[data-testid="acc-folds"]'].map(s => { const e = document.querySelector(s); const r = e?.getBoundingClientRect(); return [s, r ? [Math.round(r.top + scrollY), Math.round(r.height)] : null] })))
    const b0 = await bx(); const w0 = (await groups(w))[k]
    await foldG(w, g)
    const w1 = (await groups(w))[k]; const b1 = await bx()
    const pic = await panelPic(w, `PU-3-${k}-folded`)
    await foldG(w, g)
    const w2 = (await groups(w))[k]; const b2 = await bx()
    const ok = /^▸/.test(w1.words) && w1.rows.length === 0 && w1.words.replace('▸', '') === w0.words.replace('▾', '') && /^▾/.test(w2.words) && JSON.stringify(b0) === JSON.stringify(b2)
    res3.push({ k, ok, w0: w0.words, w1: w1.words, rows1: w1.rows.length, w2: w2.words, b0, b1, b2, pic })
  }
  row('PU-3', res3.every(r => r.ok) ? 'PASS' : 'FAIL', res3, res3.map(r => r.pic))
  // 4 View only
  await foldG(w, G.vo)
  const g4 = await groups(w)
  const pic4 = await crop(w, 'PU-4-viewonly-open', ['#accOthers'])
  const rR = g4.vo?.rows[0]
  await foldG(w, G.vo)
  const g4b = await groups(w)
  row('PU-4', /^▾ View only · 1 person/.test(g4.vo?.words) && rR?.name === 'Ranger142' && rR.sub === 'Pilot · CAT IP · also views 149' && /^▸/.test(g4b.vo?.words) && !g4b.vo.rows.length ? 'PASS' : 'FAIL', { open: g4.vo, folded: g4b.vo?.words }, [pic4])
  // 5 Archived, 142, 150
  const res5 = []
  for (const s of ['#accArchToggle', '#page-admin [data-fold]:text-matches("142")', '#page-admin [data-fold]:text-matches("150")']) {
    const others0 = await p.evaluate(() => [...document.querySelectorAll('#page-admin [data-group], #page-admin [data-fold], #accArchToggle')].map(b => b.getAttribute('aria-expanded')).join())
    await tap(w, s, 600)
    const o = await p.locator(s).first().getAttribute('aria-expanded'); const words = (await p.locator(s).first().innerText()).trim()
    const pic = await panelPic(w, `PU-5-${res5.length}-open`)
    await tap(w, s, 600)
    const c = await p.locator(s).first().getAttribute('aria-expanded')
    const others1 = await p.evaluate(() => [...document.querySelectorAll('#page-admin [data-group], #page-admin [data-fold], #accArchToggle')].map(b => b.getAttribute('aria-expanded')).join())
    res5.push({ s: words, open: o, closed: c, same: others0 === others1, pic })
  }
  row('PU-5', res5.every(r => r.open === 'true' && r.closed === 'false' && r.same) ? 'PASS' : 'FAIL', res5, res5.map(r => r.pic))
  // 6 Raven under Outgoing, then Gannet on People
  const raven = await pidByName(w, 'Raven'), gannet = await pidByName(w, 'Gannet'), heron = await pidByName(w, 'Heron')
  await tap(w, rowIn(raven, 'out'), 700)
  const rv = await openRow(w)
  const p6a = await crop(w, 'PU-6-raven-open', ['#accOutgoing'])
  await tap(w, rowIn(gannet, 'people'), 700)
  const gn = await openRow(w); const g6 = await groups(w)
  const p6b = await panelPic(w, 'PU-6-gannet-open')
  row('PU-6', rv?.pid === raven && /accOutgoing|outgoing/.test(JSON.stringify(rv)) !== null && gn?.pid === gannet && !g6.out.rows[0].open && ctl(rv) === ctl(gn) ? 'PASS' : 'FAIL', { raven: { pid: rv?.pid, btns: ctl(rv), inputs: rv?.inputs }, gannet: { btns: ctl(gn), inputs: gn?.inputs }, ravenStillOpen: g6.out.rows[0].open }, [p6a, p6b])
  await tap(w, '#accEdCancel', 500)
  // 7 Heron under Incoming
  await tap(w, rowIn(heron, 'inc'), 700)
  const hr = await openRow(w)
  const p7 = await crop(w, 'PU-7-heron-open', ['#accIncoming'])
  row('PU-7', hr?.pid === heron && ctl(hr) === ctl(gn) ? 'PASS' : 'FAIL', { heron: ctl(hr), gannet: ctl(gn), inputs: hr?.inputs }, [p7])
  await tap(w, '#accEdCancel', 500)
  // 8 Hunter in the block
  await tap(w, rowIn(PID.ad2, 'oth'), 700)
  const hu = await openRow(w)
  const p8 = await crop(w, 'PU-8-hunter-open', ['#accOthers'])
  const plan = hu?.lines?.[0]?.btns.find(b => b.v === 'plan')
  row('PU-8', hu?.lines?.[0]?.sq === '149' && hu.lines[0].btns.map(b => b.v).join() === 'none,view,plan' && plan?.pressed === 'true' && /Save/.test(ctl(hu)) && /Cancel/.test(ctl(hu)) && !/Edit on/.test(ctl(hu)) ? 'PASS' : 'FAIL', { lines: hu?.lines, btns: ctl(hu), text: hu?.text }, [p8])
  await tap(w, '#accEdCancel', 500)
  // 9 Kestrel's own row
  const kr = rowIn(PID.ad9, 'people')
  await p.locator(kr).first().hover(); await sleep(400)
  const title = await p.locator(kr).first().getAttribute('title')
  await mouseAt(w, kr, 600)
  const k9 = await openRow(w)
  const you = await p.locator(`#page-admin [data-testid="acc-groups"] .acc-row[data-person="${PID.ad9}"] .acc-tag.you`).count()
  row('PU-9', !k9 && you === 1 && title === 'Your own account — another admin can change it' ? 'PASS' : 'FAIL', { opened: !!k9, you, title }, [await crop(w, 'PU-9-kestrel-own', [`#page-admin .acc-row[data-person="${PID.ad9}"]`], 30)])
  // 10 Filter open/close three ways, then Pilots
  const fo = () => p.locator('#accFilterPanel').count()
  await tap(w, '#accFilter', 400); const a1 = await fo(); await tap(w, '#accFilter', 400); const a2 = await fo()
  await tap(w, '#accFilter', 400); await p.mouse.click(1300, 700); await sleep(400); const b2 = await fo()
  await tap(w, '#accFilter', 400); await p.keyboard.press('Escape'); await sleep(400); const c2 = await fo(); const focus = await p.evaluate(() => document.activeElement?.id)
  await tick(w, 'seat:Pilots'); await filterOpen(w, false)
  const f10 = await p.evaluate(() => ({ btn: document.querySelector('#accFilter').textContent.trim(), on: document.querySelector('#accFilter').classList.contains('on'), showing: document.querySelector('#accShowing')?.textContent.trim() }))
  const g10 = await groups(w); const L10 = await layout(w)
  const ppl10 = L10.filter(x => x.k === 'row' && x.g === 'acc-groups').map(x => x.words.split(' | ')[0])
  const p10 = await panelPic(w, 'PU-10-pilots')
  const ok10 = a1 === 1 && a2 === 0 && b2 === 0 && c2 === 0 && focus === 'accFilter' && f10.btn === 'Filter · 1' && f10.on && /^Showing 4 of 7 · Clear/.test(f10.showing) && ppl10.join() === 'Condor,Harrier,Kestrel,Osprey'
    && g10.out?.nomatch && !g10.out.rows.length && g10.inc?.nomatch && g10.oth?.rows.map(r => r.name.replace(/\d+$/, '')).join() === 'Hunter,Saber'
  row('PU-10', ok10 ? 'PASS' : 'FAIL', { a1, a2, outside: b2, esc: c2, focus, f10, ppl10, out: g10.out, inc: g10.inc, oth: g10.oth?.rows.map(r => r.name) }, [p10])
  await tap(w, '#accShowingClear', 500)
  const back10 = layoutText(await layout(w))
  row('PU-10b', back10 === txt ? 'PASS' : 'FAIL', back10 === txt ? 'Clear: the page as step 1' : back10, [await panelPic(w, 'PU-10b-cleared')])
  // 11 search rav, then delete it letter by letter
  await p.locator('#accFind').click(); await p.keyboard.type('rav', { delay: 40 }); await sleep(600)
  const L11 = await layout(w)
  const p11 = await panelPic(w, 'PU-11-rav')
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Backspace'); await sleep(150) }
  await sleep(600)
  const back11 = layoutText(await layout(w))
  row('PU-11', layoutText(L11) === '▾ Outgoing · 1 {accOutgoing}\n    Raven | Pilot · CAT B | tag:posting out 4 Jan · Overseas Sqn' || (L11.filter(x => x.k !== 'top').length <= 2 && /Outgoing · 1/.test(L11[1]?.words)) ? (back11 === txt ? 'PASS' : 'FAIL') : 'FAIL', { rav: layoutText(L11), backSame: back11 === txt }, [p11, await panelPic(w, 'PU-11-cleared')])
  // 12 Add form
  await tap(w, '#accAddOpen', 600)
  const a12 = await p.evaluate(() => ({ form: !!document.querySelector('#accAddBlock'), opener: !!document.querySelector('#accAddOpen'), formTop: Math.round(document.querySelector('#accAddBlock')?.getBoundingClientRect().top ?? -1), topBottom: Math.round(document.querySelector('#accTop').getBoundingClientRect().bottom) }))
  const p12 = await panelPic(w, 'PU-12-add-open')
  await tap(w, '#accAddCancel', 600)
  const back12 = layoutText(await layout(w))
  row('PU-12', a12.form && !a12.opener && back12 === txt ? 'PASS' : 'FAIL', { ...a12, backSame: back12 === txt }, [p12, await panelPic(w, 'PU-12-add-cancelled')])
  // 13 fold Outgoing, Leave War and back
  await foldG(w, G.out)
  await go(w, 'leavewar'); await sleep(1500)
  await users(w); await top()
  const g13 = await groups(w)
  row('PU-13', 'RECORD', { outgoingAfterReturn: g13.out?.words, open: g13.out?.open }, [await panelPic(w, 'PU-13-after-leavewar')])
  await foldG(w, G.out)
  // top bar opaque
  const bar = await p.evaluate(() => { const b = document.querySelector('.topbar, header'); const c = b ? getComputedStyle(b) : null; return c ? { bg: c.backgroundColor, op: c.opacity } : null })
  FACT('topbar', bar)
  row('PU-errs', w.errs.length ? 'FAIL' : 'PASS', w.errs)
} finally { dump('res-pu.json'); await close(w); await closeAll() }
