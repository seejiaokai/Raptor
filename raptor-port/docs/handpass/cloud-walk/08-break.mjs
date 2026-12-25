/* Walker A step 14: changes in any order on two lines, a week change and back, a drag. After each, the strip is held
   against a small sum of the walk's own, worked from what the boxes and buttons on screen say: a row that flies holds
   its man from the earliest of R, B and START to END; a cancelled row or one standing by holds nobody.
   desk = Chrome by mouse; touch = Chrome as a phone, the drag by a finger; phone = WebKit, no drag. */
import { open, board, nav } from './cw-lib.mjs'
import { addWave, type, seat, press, cx, check, tally, log, strip, heads, where, vis, pic } from './cw-do.mjs'
const mode = process.argv[2] || 'desk', phone = mode !== 'desk', T = { desk: 'd', touch: 't', phone: 'p' }[mode], B = '#schedBoard'
const { browser, ctx, page, errs } = await open({ phone, touch: mode === 'touch' })
const men = ['Vandal', 'Havoc', 'Piston']
const hm = t => { const m = /^(\d\d):(\d\d)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null }
let a, b, n = 0
const screen = () => page.evaluate(([a, b]) => [a, b].flatMap(g => [...document.querySelectorAll(`#sbBoard [data-slot^="${g}.0."][data-slot$=".p"]`)].map(s => {
  const v = k => document.querySelector(`#sbBoard [data-bfld="ff:${g}.0.${k}"]`).value, row = s.dataset.slot.slice(0, -2)
  const line = s.closest('.sb-line'), fl = document.querySelector(`#sbBoard [data-safly="${row}"]`)
  return { row, who: s.innerText.split(/\s+/).join(' '), rcp: line.querySelector(`[data-slot="${row}.w"]`).innerText, role: (document.querySelector(`#sbBoard [data-sarole="${row}"]`) || {}).innerText, flies: line.innerText.includes('✓ FLIES'), cx: /\bcx\b/.test(line.className) || !fl && !line.innerText.includes('✓ FLIES'), R: v('rl'), B: v('br'), s: v('to'), e: v('ld') } })), [a, b])
const hold = async what => {
  n++; const s = await strip(page, B, 3), rows = await screen(), got = {}, want = {}
  const bands = s.groups.slice(0, -1).map(g => { const m = /(AM|\d\d:\d\d)–(END|\d\d:\d\d)/.exec(g.t.toUpperCase()); return [m[1] === 'AM' ? 0 : hm(m[1]), m[2] === 'END' ? 1440 : hm(m[2])] })
  for (const m of men) {
    got[m] = where(s, m)
    const busy = rows.filter(r => r.who.includes(m) && r.flies && !r.cx).map(r => { const st = hm(r.s); let e = hm(r.e); if (e <= st) e += 1440; return [Math.min(...[hm(r.R), hm(r.B), st].filter(x => x != null)), e] })
    if (!busy.length) want[m] = 'ALL'
    else { const f = bands.map(([x, y], i) => busy.some(([p, q]) => p < y && q > x) ? null : i + 1).filter(Boolean); want[m] = f.length ? f.join('+') : 'none' }
  }
  const ok = men.every(m => got[m] === want[m])
  check(`${T}14-${String(n).padStart(2, '0')}`, ok, `${what}: want ${JSON.stringify(want)} got ${JSON.stringify(got)}; rows ${rows.filter(r => !/\+/.test(r.who)).map(r => `${r.who} ${r.row} ${r.role} R${r.R} B${r.B} ${r.s}-${r.e}${r.flies ? ' flies' : ''}${r.cx ? ' CX' : ''}`).join('; ')}; ${heads(s)}`)
  await pic(page, `${T}14-${String(n).padStart(2, '0')}`, `${B} [data-avtog="3"]`)
}
const drag = async (from, to) => {
  await vis(page, from).evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(500)
  const p = await vis(page, from).boundingBox(), x = p.x + 30, y = p.y + p.height / 2
  let tx, ty; if (typeof to === 'string') { const q = await vis(page, to).boundingBox(); tx = q.x + q.width / 2; ty = q.y + q.height / 2 } else { tx = x + to[0]; ty = y + to[1] }
  const ghost = () => page.evaluate(() => [...document.querySelectorAll('body > *')].some(e => /ghost|drag/i.test(e.className + e.id) && e.getBoundingClientRect().width > 0))
  if (mode === 'touch') {
    const c = await ctx.newCDPSession(page), t = (type, px, py) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: px, y: py }] })
    await t('touchStart', x, y); await page.waitForTimeout(350)
    for (let i = 1; i <= 10; i++) { await t('touchMove', x + (tx - x) * i / 10, y + (ty - y) * i / 10); await page.waitForTimeout(30) }
    await page.waitForTimeout(150); await pic(page, `${T}14-drag-${n + 1}`); log('  ghost under the finger:', await ghost()); await t('touchEnd')
  } else {
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 6, y + 2)
    for (let i = 1; i <= 10; i++) { await page.mouse.move(x + (tx - x) * i / 10, y + (ty - y) * i / 10); await page.waitForTimeout(20) }
    await page.waitForTimeout(150); await pic(page, `${T}14-drag-${n + 1}`); log('  ghost under the mouse:', await ghost()); await page.mouse.up()
  }
  await page.waitForTimeout(600)
}
try {
  log('app date', await page.evaluate(() => new Date().toString()), browser.version())
  await board(page, 3, phone); a = await addWave(page, 3, 'AVALON'); b = await addWave(page, 3, 'BB')
  await type(page, `ff:${b}.0.to`, '15:00'); await type(page, `ff:${b}.0.ld`, '18:00')
  await seat(page, `${a}.0.0.p`, 'Vandal'); await seat(page, `${a}.0.2.p`, 'Havoc'); await seat(page, `${b}.0.0.p`, 'Piston'); await hold('nothing typed')
  await type(page, `ff:${b}.0.rl`, '10:00'); await hold('BB R 10:00')
  await press(page, `${B} [data-safly="${a}.0.2"]`, "FLIES on Havoc's row"); await hold('Havoc ticked')
  await type(page, `ff:${a}.0.br`, '14:30'); await hold('AVALON B 14:30')
  await cx(page, `${B} [data-lcx="${b}.0.0"]`); await hold("Piston's row CX")
  await type(page, `ff:${a}.0.to`, '16:00'); await hold('AVALON START 16:00')
  await press(page, `${B} [data-sarole="${a}.0.0"]`, "Vandal's row MAIN to SPARE"); await hold('Vandal SPARE')
  await type(page, `ff:${a}.0.br`, ''); await hold('AVALON B cleared, Havoc still ticked')
  await cx(page, `${B} [data-lcx="${b}.0.0"]`, false); await hold('Piston back')
  await type(page, `ff:${b}.0.rl`, ''); await type(page, `ff:${b}.0.br`, '07:00'); await hold('BB R cleared, B 07:00')
  await type(page, `ff:${a}.0.ld`, '18:30'); await type(page, `ff:${a}.0.rl`, '13:00'); await hold('AVALON END 18:30, R 13:00')
  /* another week and back */
  await page.click('#sbDone'); await page.waitForTimeout(400)
  for (const d of ['2026-07-22', '2026-07-16']) { await vis(page, '#page-editsched .wk-cal, #page-editsched .filt-cal').click(); await page.waitForTimeout(300); await vis(page, `[data-testid="wcal-day-${d}"]`).click(); await page.waitForTimeout(700); log('  week of', d, '- its Monday reads', await page.locator('#eWeek [data-sbday="0"]').first().innerText()) }
  await vis(page, '#eWeek [data-sbday="3"]').click(); await page.waitForSelector('#sbBoard'); await page.waitForTimeout(400); await hold('another week and back')
  if (mode !== 'phone') {
    await press(page, `${B} [data-safly="${a}.0.2"]`, "Havoc's tick (R typed: stays lit)").catch(e => log('  no tick to press: ' + e.message.slice(0, 80)))
    await type(page, `ff:${a}.0.rl`, ''); await hold('AVALON R cleared')
    await drag(`#sbBoard [data-slot="${a}.0.2.p"] .puck`, `#sbBoard [data-slot="${a}.0.1.p"]`); await hold('Havoc dragged SPARE to MAIN')
    await type(page, `ff:${a}.0.br`, '12:00'); await hold('AVALON B 12:00')
    const seatNow = (await screen()).find(r => r.who.includes('Havoc')); log('  Havoc is in', JSON.stringify(seatNow))
    await drag(`#sbBoard [data-slot="${seatNow.row}.p"] .puck`, `#sbBoard [data-move="mv:w.${a}"] .sb-lcols`); await hold('Havoc dragged off onto the column headings')
  } else log('NOT DONE p14-drag — a finger drag cannot be made in this WebKit; done in Chrome as a phone (t14)')
} catch (e) { log('STOPPED', e.message.slice(0, 400)); await pic(page, `${T}08-stopped`) } finally { tally(); log('page errors:', errs.join('|') || 'none'); await browser.close() }
