/* The host's own look at two lines in one In-time box ([INTIME-GLUED-TIME], D4318, D4319; 22 Dec 26), on the built app.
   Run from raptor-port/: HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/its-host.mjs */
import * as I from './ith-lib.mjs'

const box = (w, surf, i) => w.page.locator(I.lineSel(surf, 0, 0, i)).first()
/* real copy: a selection made across two lines, then the keys */
async function copyLines(w, from, to) {
  await w.page.evaluate(([a, b]) => {
    document.activeElement?.blur()
    const x = document.querySelector(a), y = document.querySelector(b), r = document.createRange()
    r.setStart(x, 0); r.setEnd(y, y.childNodes.length)
    const s = getSelection(); s.removeAllRanges(); s.addRange(r)
  }, [from, to])
  await w.page.keyboard.press('Control+C'); await I.sleep(150)
}
async function pasteInto(w, surf, i, leave = 'Enter') {
  await I.press(w, box(w, surf, i)); await w.page.keyboard.press('Control+A'); await w.page.keyboard.press('Control+V'); await I.sleep(200)
  if (leave) { await w.page.keyboard.press(leave); await I.sleep(450) }
}
async function typeTwo(w, surf, i, a, b, leave) {
  await I.press(w, box(w, surf, i)); await w.page.keyboard.press('Control+A'); await w.page.keyboard.type(a, { delay: 8 })
  await w.page.keyboard.press('Shift+Enter'); await w.page.keyboard.type(b, { delay: 8 })
  if (leave) { await w.page.keyboard.press(leave); await I.sleep(450) }
}
const stored = async (w, surf = 'week') => (await I.state(w, surf, 0, 0)).stored

for (const phone of [false, true]) {
  const w = await I.world({ phone }), p = phone ? 'phone' : 'desk'
  try {
    await w.ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
    I.record(p + ' formations', await w.page.evaluate(() => window.DAYS[0].waves[0].formations.map(f => f.cs + ' ' + f.to)))
    await I.show(w, 'week', 0)
    I.record(p + ' at the start', await I.state(w, 'week', 0, 0))
    /* 1 typed with Shift+Enter, left by Enter */
    await typeTwo(w, 'week', 0, 'VL IN TIME 0900', 'RU IN TIME 1000')
    await I.waveShot(w, 'week', 0, 0, `${p}-1-typed-not-left`)
    await w.page.keyboard.press('Enter'); await I.sleep(500)
    let s = await I.state(w, 'week', 0, 0)
    I.check(p + ' 1 typed', s.stored.slice(0, 2), ['VL IN TIME 09:00', 'RU IN TIME 10:00'])
    I.check(p + ' 1 drawn', s.drawn.slice(0, 2), s.stored.slice(0, 2))
    I.record(p + ' 1 header, note', [s.head, s.note])
    await I.waveShot(w, 'week', 0, 0, `${p}-1-left`)
    await I.undo(w); I.record(p + ' 1 after one Undo', await stored(w))
    await I.redo(w); I.check(p + ' 1 after Redo', (await stored(w)).slice(0, 2), ['VL IN TIME 09:00', 'RU IN TIME 10:00'])
    await I.reload(w); await I.show(w, 'week', 0)
    I.check(p + ' 1 after a reload', (await stored(w)).slice(0, 2), ['VL IN TIME 09:00', 'RU IN TIME 10:00'])
    /* 2 View-only Sched lets nobody select its words (the page's own rule), so nothing is copied and the box keeps its line */
    await I.typeLine(w, 'week', 0, 0, 0, '0900H: VL IN TIME', 'Enter'); await I.typeLine(w, 'week', 0, 0, 1, '1000H: RU IN TIME', 'Enter')
    await I.LIB.go(w.page, 'viewsched'); await I.sleep(600)
    const ro = '#vWeek .day[data-day="0"] .intimes'
    I.record(p + ' 2 view-only lines', await w.page.evaluate(q => [...document.querySelector(q).children].map(e => e.outerHTML.slice(0, 120)), ro))
    await copyLines(w, `${ro} > span:nth-child(1)`, `${ro} > span:nth-child(2)`)
    await I.show(w, 'week', 0)
    const n = (await stored(w)).length
    await pasteInto(w, 'week', 0, null)
    I.record(p + ' 2 pasted markup', await box(w, 'week', 0).evaluate(e => e.innerHTML))
    await w.page.keyboard.press('Enter'); await I.sleep(500)
    s = await I.state(w, 'week', 0, 0)
    I.check(p + ' 2 nothing copied off View-only', [s.stored.slice(0, 2), s.stored.length], [['09:00H: VL IN TIME', '10:00H: RU IN TIME'], n])
    /* 3 copied off the week's own boxes */
    await copyLines(w, I.lineSel('week', 0, 0, 0).replace(':visible', ''), I.lineSel('week', 0, 0, 1).replace(':visible', ''))
    await pasteInto(w, 'week', 2, null)
    I.record(p + ' 3 pasted markup', await box(w, 'week', 2).evaluate(e => e.innerHTML.slice(0, 700)))
    await w.page.keyboard.press('Enter'); await I.sleep(500)
    I.check(p + ' 3 copied off the week, pasted in one box', await stored(w), ['09:00H: VL IN TIME', '10:00H: RU IN TIME', '09:00H: VL IN TIME', '10:00H: RU IN TIME'])
    /* 4 the open question: BRIEF 1020 under VL's line */
    while ((await stored(w)).length > 1) await I.dropLine(w, 'week', 0, 0, 1)
    await typeTwo(w, 'week', 0, 'VL IN TIME 0900', 'BRIEF 1020', 'Enter')
    s = await I.state(w, 'week', 0, 0); I.record(p + ' 4 BRIEF', [s.stored, s.head, s.note])
    await I.waveShot(w, 'week', 0, 0, `${p}-4-brief`)
    /* 5 the board */
    await I.show(w, 'board', 0)
    await typeTwo(w, 'board', 0, '0900IN TIME VL', 'RU IN TIME1000', 'Enter')
    s = await I.state(w, 'board', 0, 0)
    I.check(p + ' 5 board', s.stored.slice(0, 2), ['09:00IN TIME VL', 'RU IN TIME10:00'])
    I.check(p + ' 5 board drawn', s.drawn, s.stored)
    await I.waveShot(w, 'board', 0, 0, `${p}-5-board`)
    I.check(p + ' errors', w.errors, [])
  } catch (e) { console.log('STOPPED ' + p + ': ' + e.message.split('\n')[0]); await I.shot(w, p + '-stopped') } finally { await w.browser.close() }
}
await I.finishWalk(I.tally())
