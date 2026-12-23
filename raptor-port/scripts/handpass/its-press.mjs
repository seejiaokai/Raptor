/* Two lines typed in one In-time box, the caret STILL in it, then a control pressed as a hand presses it (down, about
   100 ms, up): the ✕ of a neighbour and its own, a neighbour's grip, the board's next-day arrow, and rows joined again
   before leaving ([INTIME-GLUED-TIME], D4318; the two scenario lists' shared predictions, 22 Dec 26). On the built app.
   ONLY=<part of a case's name> runs those alone, SIZE=desk|phone one size. Run from raptor-port/:
     HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/its-press.mjs */
import * as I from './ith-lib.mjs'

const ONLY = process.env.ONLY || '', PHONES = process.env.SIZE ? [process.env.SIZE === 'phone'] : [false, true]
const root = s => s === 'board' ? '#schedBoard' : '#eWeek'
const box = (w, surf, i) => w.page.locator(I.lineSel(surf, 0, 0, i)).first()
const stored = async (w, surf) => (await I.state(w, surf, 0, 0)).stored
const toast = w => w.page.evaluate(() => [...document.querySelectorAll('[class*=toast], #toast')].filter(e => e.getClientRects().length).map(e => e.textContent.trim()).filter(Boolean)[0] || '')
/* the lines each case starts from */
async function setLines(w, surf, want) {
  await I.show(w, surf, 0)
  while ((await stored(w, surf)).length > 1) await I.dropLine(w, surf, 0, 0, 1)
  for (let i = 0; i < want.length; i++) { if (i) await I.addLine(w, surf, 0, 0); await I.typeLine(w, surf, 0, 0, i, want[i], 'Enter') }
  I.check('  set', await stored(w, surf), want)
}
async function typeTwo(w, surf, i, a = 'VL IN TIME 0900', b = 'RU IN TIME 1000') {
  await I.press(w, box(w, surf, i)); await w.page.keyboard.press('Control+A'); await w.page.keyboard.type(a, { delay: 8 })
  await w.page.keyboard.press('Shift+Enter'); await w.page.keyboard.type(b, { delay: 8 }); await I.sleep(120)
}
/* the press of a hand at the control's own middle (by the browser's own touch events on a phone); `to`: carried there first */
async function hand(w, sel, to, quick) {
  const b = await w.page.locator(sel).first().boundingBox(); if (!b) throw new Error('not on screen: ' + sel)
  const x = b.x + b.width / 2, y = b.y + b.height / 2, n = quick ? 3 : 12
  const t = to && await w.page.locator(to).first().boundingBox(), ty = t && t.y + 3
  if (w.phone) {
    const c = w.cdp || (w.cdp = await w.ctx.newCDPSession(w.page))
    const ev = (type, py) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: py }] })
    await ev('touchStart', y); await I.sleep(100)
    if (t) for (let k = 1; k <= n; k++) { await ev('touchMove', y + (ty - y) * k / n); await I.sleep(20) }
    await ev('touchEnd')
  } else {
    await w.page.mouse.move(x, y); await w.page.mouse.down(); await I.sleep(100)
    if (t) { await w.page.mouse.move(x, ty, { steps: n }); await I.sleep(quick ? 20 : 150) }
    await w.page.mouse.up()
  }
  await I.sleep(90)
}
const X = (s, i) => `${root(s)} [data-itdel="0|0|${i}"]:visible`
const G = (s, i) => `${root(s)} [data-move="mv:it.0.0.${i}"]:visible .sb-grip`
const VL = 'VL IN TIME 09:00', RU = 'RU IN TIME 10:00', A = '07:00 IN TIME', Z = '11:30 WX', N = '12:00 NOTAMS'
const markup = async (w, i = 0) => I.record('  markup', await box(w, 'week', i).evaluate(e => e.innerHTML))
const enter = async w => { await w.page.keyboard.press('Enter'); await I.sleep(450) }
const days = (w, d) => w.page.evaluate(n => JSON.stringify(window.DAYS[n].waves.map(x => x.intimes)), d)

/* name, page, the lines at the start, what is done — which returns the lines expected (null: only recorded) */
const cases = []
for (const s of ['week', 'board']) {
  cases.push([`x-below ${s}`, s, [A, Z], async w => { await typeTwo(w, s, 0); await hand(w, X(s, 1)); return [VL, RU] }])
  cases.push([`x-above ${s}`, s, [A, Z], async w => { await typeTwo(w, s, 1); await hand(w, X(s, 0)); return [VL, RU] }])
  cases.push([`x-own ${s}`, s, [A, Z], async w => { await typeTwo(w, s, 0); await hand(w, X(s, 0)); return null }])
}
/* a line EMPTIED, then a ✕: its own deletes that line alone; the one below deletes its own line too */
const empty = async (w, s, i) => { await I.press(w, box(w, s, i)); await w.page.keyboard.press('Control+A'); await w.page.keyboard.press('Backspace'); await I.sleep(120) }
for (const s of ['week', 'board']) {
  cases.push([`emptied-own ${s}`, s, [A, Z, N], async w => { await empty(w, s, 0); await hand(w, X(s, 0)); return [Z, N] }])
  cases.push([`emptied-below ${s}`, s, [A, Z, N], async w => { await empty(w, s, 0); await hand(w, X(s, 1)); return [N] }])
}
for (const q of [false, true]) {
  const how = q ? 'quick' : 'slow'
  cases.push([`grip-below ${how}`, 'board', [A, Z], async w => { await typeTwo(w, 'board', 0); await hand(w, G('board', 1), G('board', 0), q); return [Z, VL, RU] }])
  cases.push([`grip-last ${how}`, 'board', [A, Z, N], async w => { await typeTwo(w, 'board', 1); await hand(w, G('board', 2), G('board', 0), q); return [N, A, VL, RU] }])
}
/* the wave's heading takes "(prev day)" as the box is left, and its buttons slide along under the press (walker 1's W7) */
cases.push(['moved sort', 'board', [A], async w => { await typeTwo(w, 'board', 0, 'RU IN TIME 0700', 'VL IN TIME 2330'); await hand(w, '#schedBoard [data-sortsec="w.0.0"]:visible'); return ['VL IN TIME 23:30', 'RU IN TIME 07:00'] }])
for (const s of ['week', 'board']) cases.push([`moved add ${s}`, s, [A], async w => {
  await typeTwo(w, s, 0, 'RU IN TIME 0700', 'VL IN TIME 2330'); await hand(w, `${root(s)} [data-itadd="0|0"]:visible`)
  return ['RU IN TIME 07:00', 'VL IN TIME 23:30', '23:30H: IN TIME + WX/NOTAMS']
}])
cases.push(['arrow', 'board', [A, Z], async w => {
  await typeTwo(w, 'board', 0)
  const other = await days(w, 1)
  await hand(w, w.phone ? '#schedBoard #sbNextDay:visible' : '#schedBoard [data-sbtab="1"]:visible'); await I.sleep(700)
  I.check('  arrow the other day', await days(w, 1), other)
  I.record('  arrow lands on day', await w.page.evaluate(() => window.SBDAY))
  return [VL, RU, Z]
}])
/* rows put back on one row before leaving: one row on screen is one line */
cases.push(['join-back', 'week', [A, Z], async w => {
  await typeTwo(w, 'week', 0); await w.page.keyboard.press('Home'); await w.page.keyboard.press('Backspace'); await w.page.keyboard.type(' ')
  await markup(w); await enter(w); return ['VL IN TIME 09:00 RU IN TIME 10:00', Z]
}])
cases.push(['join-pasted', 'week', [A, Z], async w => {
  await w.ctx.grantPermissions(['clipboard-read', 'clipboard-write'])
  await I.press(w, box(w, 'week', 0)); await w.page.keyboard.press('Control+A')
  await w.page.evaluate(() => navigator.clipboard.write([new ClipboardItem({
    'text/html': new Blob(['<p>VL IN TIME 0900</p><p>RU IN TIME 1000</p>'], { type: 'text/html' }),
    'text/plain': new Blob(['VL IN TIME 0900 RU IN TIME 1000'], { type: 'text/plain' }),
  })]))
  await w.page.keyboard.press('Control+V'); await I.sleep(200)
  await w.page.keyboard.press('Home'); await w.page.keyboard.press('Backspace'); await w.page.keyboard.type(' ')
  await markup(w); await enter(w); return ['VL IN TIME 09:00 RU IN TIME 10:00', Z]
}])
cases.push(['cut-bold', 'week', ['09:40H: FIRST WAVE VL + WX', Z], async w => {
  await I.press(w, box(w, 'week', 0)); await w.page.keyboard.press('Home')
  for (let k = 0; k < 3; k++) await w.page.keyboard.press('ArrowRight')
  for (let k = 0; k < 12; k++) await w.page.keyboard.press('Shift+ArrowRight')
  await w.page.keyboard.type('15H: VL ', { delay: 8 }); await markup(w)
  const t = await box(w, 'week', 0).evaluate(e => e.textContent); await enter(w); return [t.trim(), Z]
}])
cases.push(['retype-bold', 'week', ['VL IN TIME 09:40', Z], async w => {
  await I.press(w, box(w, 'week', 0)); await w.page.keyboard.press('End')
  for (let k = 0; k < 5; k++) await w.page.keyboard.press('Backspace')
  await w.page.keyboard.type('1015 WX', { delay: 8 }); await markup(w); await enter(w); return ['VL IN TIME 10:15 WX', Z]
}])

/* each size in its own browser, at once; its cases one after another, the lines set afresh for each */
await Promise.all(PHONES.map(async phone => {
  const w = await I.world({ phone }), p = phone ? 'phone' : 'desk'
  try {
    for (const [name, surf, start, run] of cases) {
      if (ONLY && !name.includes(ONLY)) continue
      if (phone && /^(join|cut|retype)/.test(name)) continue
      const file = `${p}-${name.replace(/ /g, '-')}`
      try {
        await setLines(w, surf, start)
        const want = await run(w)
        await I.shot(w, file + '-100ms'); const said = await toast(w); await I.sleep(900)
        if (name === 'arrow') await I.show(w, 'board', 0)
        const s = await I.state(w, surf, 0, 0)
        if (want) I.check(`${p} ${name}`, s.stored.map(x => x.replace(/\u00a0/g, ' ')), want.map(x => x.replace(/\u00a0/g, ' '))); else I.record(`${p} ${name}`, s.stored)
        I.check(`${p} ${name} drawn`, s.drawn, s.stored); I.record(`${p} ${name} said`, said)
      } catch (e) { I.check(`${p} ${name} STOPPED`, e.message.split('\n')[0], ''); await I.shot(w, file + '-stopped') }
    }
    I.check(p + ' errors', w.errors, [])
  } finally { await w.browser.close() }
}))
await I.finishWalk(I.tally())
