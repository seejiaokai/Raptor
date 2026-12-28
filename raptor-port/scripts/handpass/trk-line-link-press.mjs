/* [TRK-LINE-LOSES-LINK] and [TRK-EXPORT-NOT-FULL] (28 Dec 26) — the two faults pressed in the real app, by its own
   controls: the Line tool's two clicks, a reload without ✓ Save changes, what the chart and the event's own card say
   after it; then the Export window with "Students & courses" ticked, on a desktop and a phone.
     HP_SHOTS=<folder on D> WALK_PORT=auto node --import ./scripts/pc-browser.mjs scripts/handpass/trk-line-link-press.mjs
   Prints what it read; it judges nothing (run before the fix and after it, the two sets are compared).
   Never ⤢ Fit here: the whole 2026 chart in one view is a few dots wide, and a click lands beside the event. */
import { open, shot, menu, tool, arrangeOn, saveLit, sleep, toTracker, login, center, ball, PHONE, DESK, finishWalk } from './trk-w1-lib.mjs'

const P = 'ACG-05', K = 'ACG-07'
const say = (k, v) => console.log(k + ': ' + (typeof v === 'string' ? v : JSON.stringify(v)))
/* the pair as stored, and as the page itself holds it, read only */
const pair = page => page.evaluate(([P, K]) => {
  const t = window.__coreForTests, id = t.curSylId()
  const lay = JSON.parse(t.lsRecord('v3:master:lay:' + id) || '{}')
  const defs = JSON.parse(t.lsRecord('v3:master:syls') || '{}'), def = defs[id] || t.SYLLABI['2026']
  const has = l => [l.a && l.a.id, l.b && l.b.id].includes(P) && [l.a && l.a.id, l.b && l.b.id].includes(K)
  return { storedLine: (lay.__lines || []).some(has), storedLink: (def.find(e => e.id === K).prereqs || []).includes(P),
    linesOnScreen: document.querySelectorAll('#flowSvg path[id^="lp_"]').length }
}, [P, K])
/* the middle of an event's right (1) or left (-1) edge, on screen: the blue port the Line tool offers */
async function port(page, id, side) {
  const c = await center(ball(page, id)), k = await page.evaluate(() => document.getElementById('viewport').getBoundingClientRect().width / document.getElementById('viewport').getBBox().width)
  return { x: c.x + side * 29 * k, y: c.y }
}

let code = 0
try {
  {
    const { browser, page, errors } = await open({ size: DESK })
    say('chart', await page.locator('#sylSel option:checked').innerText())
    await arrangeOn(page); await sleep(400)
    say('before', await pair(page))
    await tool(page, 'Line')
    const a = await port(page, P, 1), b = await port(page, K, -1)
    await page.mouse.click(a.x, a.y); await sleep(200)
    await page.mouse.move(b.x, b.y, { steps: 6 }); await page.mouse.click(b.x, b.y); await sleep(250)
    say('the bar says', (await page.locator('body').innerText()).split('\n').filter(l => /^(Linked|Line drawn)/.test(l)).join(' | ') || '(nothing)')
    say('Save changes offered', await saveLit(page))
    say('drawn, not saved', await pair(page))
    await shot(page, '01-line-drawn-not-saved')
    /* the reload: the browser's own "leave this page?" is answered yes, as a person leaving would */
    page.removeAllListeners('dialog'); page.on('dialog', d => d.accept().catch(() => {}))
    await page.reload(); await login(page); await toTracker(page); await sleep(400)
    say('after a reload', await pair(page))
    await arrangeOn(page); await sleep(400)
    await shot(page, '02-after-reload')
    say('errors', errors)
    await browser.close()
  }
  for (const [name, size, touch] of [['desktop', DESK, false], ['phone', PHONE, true]]) {
    const { browser, page, errors } = await open({ size, touch })
    await menu(page, 'file', 'exportBtn'); await page.waitForSelector('#copyModal', { state: 'visible' }); await sleep(250)
    await shot(page, `10-export-open-${name}`)
    await page.click('#copyStudents'); await sleep(250)
    await shot(page, `11-export-students-ticked-${name}`)
    say(name + ': syllabi ticked', await page.evaluate(() => [...document.querySelectorAll('#copySylList label')].map(l => (l.querySelector('input').checked ? '[x] ' : '[ ] ') + l.textContent.trim())))
    say(name + ' errors', errors)
    await browser.close()
  }
} catch (e) { console.error(e); code = 1 }
await finishWalk(code)
