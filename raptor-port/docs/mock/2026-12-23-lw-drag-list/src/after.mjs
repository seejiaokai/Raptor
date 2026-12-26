/* What is seen once the window has closed, and the app's own parts this design borrows (23 Dec 26).
   s2-note   the grid after the 12 pending ones were really refused on the app; the note is laid in, in the Approvals page's own box
   s3-done   the grid after the 8 approved ones were really refused too: nothing stayed, so no note
   s2-appr   the app's own note, really raised by a refusal on Approvals (measured against the drawn one)
   s6-after  the longer leave after "Refuse" was really pressed over part of it
   q1-a, q1-b  the one-day window on the approved leave, as the app shows it with either remark
   Run: go.sh after.mjs [only,these] */
import { start, stop, finishWalk, world, S, T, OUT } from './lib.mjs'
import { SIX, CUT, FABLE, GHOST, HEX } from './data.mjs'
const only = process.argv[2]?.split(',')
const want = id => !only || only.includes(id)
await start(); let bad = 0
const LOOK = '.mx-wrap{pointer-events:none}.dd-look{position:fixed;z-index:2147483647;pointer-events:none;outline:2.5px solid #ffd400;outline-offset:2px;border-radius:7px}'
const PROPS = ['background-color', 'border-top-color', 'border-radius', 'color', 'font-size', 'line-height', 'padding', 'max-width', 'bottom', 'box-shadow', 'display']
const styles = (p, s) => p.locator(s).first().evaluate((e, P) => Object.fromEntries(P.map(k => [k, getComputedStyle(e).getPropertyValue(k)])), PROPS)
async function shoot(p, id, size, clip, marks) {
  await p.addStyleTag({ content: LOOK })
  for (const on of [false, true]) {
    if (on) await p.evaluate(ms => { for (const m of ms) { const r = [...document.querySelectorAll(m)].find(e => e.getBoundingClientRect().width > 0).getBoundingClientRect(), d = document.createElement('div'); d.className = 'dd-look'; Object.assign(d.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); document.body.append(d) } }, marks)
    await p.screenshot({ path: `${OUT}img/${id}${on ? '' : '-clean'}-${size}.png`, clip, caret: 'hide' })
  }
}
/* the six rows stand just above the foot, where the note is */
const place = (p, first, last, phone, above) => p.evaluate(([a, b, phone, above]) => {
  const A = document.querySelector(a), sc = A.closest('.mx-wrap'), gap = A.getBoundingClientRect().left - (phone ? 107 : 0); if (phone) sc.scrollLeft += gap - 6
  if (!document.getElementById('ddSpace')) { const s = document.createElement('div'); s.id = 'ddSpace'; s.style.height = '900px'; document.body.append(s) }
  scrollBy(0, document.querySelector(b).getBoundingClientRect().bottom - (innerHeight - above))
}, [first, last, phone, above])
try {
  let real = {}
  for (const size of ['phone', 'desktop']) {
    const phone = size === 'phone'
    if (want('s2-appr') || want('s2-note')) { /* the app's own note first, so the drawn one is measured against it */
      const w = await world({ phone, from: 'w20' }), { p } = w
      await p.locator(T('lw-tab-approvals')).locator('visible=true').first().click().catch(async () => { await p.evaluate(() => document.querySelector('[data-testid="lw-tab-approvals"]').click()) }); await w.nap(900)
      await w.press(T('appr-refuse')); await p.waitForSelector(T('appr-note')); await w.nap(700)
      real[size] = await styles(p, T('appr-note')); console.log(size, 'app note:', (await p.locator(T('appr-note')).innerText()).replace(/\n/g, ' | '), JSON.stringify(real[size]))
      const r = await p.locator(T('appr-note')).boundingBox()
      await shoot(p, 's2-appr', size, { x: Math.max(0, r.x - 12), y: r.y - 14, width: Math.min(r.width + 24, phone ? 402 : 1280), height: Math.min(r.height + 24, (phone ? 874 : 800) - r.y + 14) }, [T('appr-note')])
      await w.ctx.close()
    }
    for (const [id, from, words] of [['s2-note', 'w20r', '12 refused. 8 approved leaves stay.'], ['s3-done', 'w20rr', null]]) if (want(id)) {
      const w = await world({ phone, from }), { p } = w; await w.reach(CUT, 7); await w.nap(300)
      await place(p, w.cell(CUT, 7), w.cell(HEX, 18), phone, words ? 84 : 40); await w.nap(400)
      if (words) {
        await p.evaluate(words => { const n = document.createElement('div'); n.className = 'appr-note'; if (innerWidth < 620) { n.style.maxWidth = 'none'; n.style.bottom = '10px' } n.dataset.testid = 'dd-note'; n.innerHTML = `<span>${words}</span><button type="button" class="appr-undo">Undo</button>`; (document.querySelector('[data-testid="approvals-page"]')?.parentElement ?? document.querySelector('#page-leavewar')).append(n) }, words)
        const mine = await styles(p, T('dd-note')), off = PROPS.filter(k => mine[k] !== real[size]?.[k]); console.log(size, id, 'differs from the app’s note in:', off.map(k => `${k}: ${mine[k]} / ${real[size]?.[k]}`))
      }
      const tally = await p.evaluate(six => { const o = { w: 0, a: 0, r: 0 }; for (const m of six) for (let d = 7; d <= 18; d++) for (const c of document.querySelectorAll(`[data-testid="cell-${m}-2026-12-${String(d).padStart(2, '0')}"] .c`)) if (!c.classList.contains('jl')) o[c.classList.contains('s-w') ? 'w' : c.classList.contains('s-r') ? 'r' : 'a']++; return o }, SIX)
      console.log(size, id, 'leaves on the grid (a bar counted once):', JSON.stringify(tally))
      if (!phone) await p.mouse.move(3, 3)
      const clip = await p.evaluate(([a, b, phone, note]) => { const A = document.querySelector(a).getBoundingClientRect(), B = document.querySelector(b).getBoundingClientRect(), n = note && document.querySelector('[data-testid="dd-note"]').getBoundingClientRect(); const x = phone ? 0 : 14, r = phone ? innerWidth : Math.max(B.right + 60, n ? n.right + 16 : 0), y = A.top - 34; return { x, y, width: r - x, height: (note ? innerHeight : B.bottom + 26) - y } }, [w.cell(CUT, 7), w.cell(HEX, 18), phone, !!words])
      await shoot(p, id, size, clip, words ? [T('dd-note')] : [])
      if (w.errors.length) { bad = 1; console.log(w.errors) } await w.ctx.close()
    }
  }
  if (want('s6-after')) {
    const w = await world({ phone: true, from: 'world-old' }), { p } = w
    for (let i = 0; i < 12; i++) { await w.drag(FABLE, 16, 18); if ((await w.L(T('sel-span')).innerText()).startsWith('16–18 Dec')) break; await w.close() }
    await w.press(T('sel-refuse')); await w.nap(800); console.log('s6 refuse says:', await w.vis(S) ? await w.L(T('sel-note')).innerText().catch(() => '-') : 'closed'); await w.close()
    await place(p, w.cell(FABLE, 14), w.cell(FABLE, 18), true, 300); await w.nap(400)
    console.log('s6 now:', await p.evaluate(() => [15, 16].map(d => [...document.querySelectorAll(`[data-testid="cell-plasma-2026-12-${d}"] .c`)].map(c => c.className).join('+'))))
    const c = await p.locator(w.cell(FABLE, 15)).boundingBox()
    await shoot(p, 's6-after', 'phone', { x: 0, y: c.y - 46, width: 402, height: c.height + 92 }, [T('cell-plasma-2026-12-16')]); await w.ctx.close()
  }
  for (const [id, type] of [['q1-a', null], ['q1-b', 'Exercise week']]) if (want(id)) {
    const w = await world({ phone: true, from: 'w4' }), { p } = w
    /* the afternoon LL is really refused first, with the typed remark */
    for (let i = 0; i < 12; i++) { await w.drag(GHOST, 16, 16); if ((await w.L(T('sel-span')).innerText()).startsWith('16 Dec')) break; await w.close() }
    await w.press(T('sel-refuse')); await w.nap(700); await w.close(); console.log('16 Dec:', await p.evaluate(() => [...document.querySelectorAll('[data-testid="cell-riddler-2026-12-16"] .c')].map(c => c.textContent + ' ' + c.className)))
    for (let i = 0; i < 12; i++) { await w.drag(GHOST, 14, 15); if ((await w.L(T('sel-span')).innerText()).startsWith('14–15 Dec')) break; await w.close() }
    if (type) await w.L(T('sel-remarks')).fill(type); await w.close(); await w.nap(500)
    await p.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center', inline: 'center' }), w.cell(GHOST, 14)); await w.nap(300)
    await p.locator(w.cell(GHOST, 14)).first().tap(); await w.nap(900); await p.evaluate(() => document.activeElement?.blur())
    await p.screenshot({ path: `${OUT}raw/${id}-whole.png` })
    const info = await p.evaluate(() => { const s = [...document.querySelectorAll('.bidsheet')].find(e => e.getBoundingClientRect().width > 0); const t = s.querySelector('textarea'); return { id: s.dataset.testid, box: t?.value, words: s.innerText.slice(0, 200).replace(/\n/g, ' | '), top: s.getBoundingClientRect().top, boxBottom: t.getBoundingClientRect().bottom, rmk: t.closest('.bidsheet-row').dataset.testid } }); console.log(id, JSON.stringify(info))
    const cell = await p.locator(w.cell(GHOST, 14)).boundingBox(), y = Math.max(0, Math.min(info.top, cell.y) - 30)
    await shoot(p, id, 'phone', { x: 0, y, width: 402, height: info.boxBottom + 16 - y }, [`[data-testid="${info.id}"] textarea`]); await w.ctx.close()
  }
} catch (e) { bad = 1; console.log(String(e.stack).slice(0, 1200)) }
await stop(); await finishWalk(bad)
