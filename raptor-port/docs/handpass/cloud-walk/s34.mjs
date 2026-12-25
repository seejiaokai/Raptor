// Step 3: In-time lines alike in both weeks: typed over, a second line by Shift+Enter, a line emptied; then a swipe.
// Step 4: a brief or rally box tapped so its suggested time is placed, then the swipe with the caret in it.
import * as L from './lib.mjs'
const S = process.env.STATE, only = (process.env.ONLY || 'over,second,emptied,brief,rally').split(',')
const lines = p => p.evaluate(() => [...document.querySelectorAll('#eWeek .day[data-day="6"]:not(.peek) [data-itline]')].map(e => e.innerText.replace(/\u00a0/g, ' ').trim()))
const model = p => p.evaluate(() => window.DAYS[6].waves[0].intimes.slice())
const go = async (p, w) => { await p.evaluate(v => window.loadWeek(v), w); await p.waitForTimeout(350); await L.park(p, 6) }
const pr = L.pic
async function addLines(c) {   // two lines alike, by + In-time and Shift+Enter, on the week in view
  const { p } = c, add = p.locator('#eWeek .day[data-day="6"]:not(.peek) [data-itadd]').first()
  await add.scrollIntoViewIfNeeded(); await add.tap(); await p.waitForTimeout(250)
  await L.type(c, L.box(p, '[data-itline="6|0|0"]', 6), 'VL IN TIME 0900')
  await p.keyboard.press('Shift+Enter'); await p.waitForTimeout(250)
  await p.keyboard.type('WX/NOTAM 0930')
}
const cases = only.flatMap(n => ['next', 'prev'].map(d => [n, d]))
async function run([name, dir]) {
  const id = `s${/brief|rally/.test(name) ? 4 : 3}-${name}-${dir}`, c = await L.open({ state: S }), { p } = c
  try {
    const from = dir === 'next' ? L.WK.now : L.WK.next, to = dir === 'next' ? L.WK.next : L.WK.now
    const cross = async () => { if (dir === 'prev') for (let k = 0; k < 6; k++) { await L.finger(p, c.cdp, L.line(80, 230, 10, 150)); await p.waitForTimeout(650) } const h = await L.held(p); const at = await L.swipe(c, dir); if (at !== to) throw Error('reached ' + at); if (dir === 'next') await L.park(p, 6); return h }
    if (/brief|rally/.test(name)) {
      const key = name === 'brief' ? 'ff:6.0.0.br' : 'ff:6.0.0.rl', sel = `[data-txt="${key}"]`
      await go(p, from)
      const b = L.box(p, sel, 6), was = await L.seen(p, sel, 6); await b.scrollIntoViewIfNeeded(); await b.tap(); await p.waitForTimeout(300)
      const placed = await L.seen(p, sel, 6), p1 = await pr(p, id + '-1placed'), h = await cross()
      const now = await L.seen(p, sel, 6), sv = await L.saved(p, key), p2 = await pr(p, id + '-2cometo')
      await go(p, from); const left = await L.seen(p, sel, 6), svL = await L.saved(p, key), p3 = await pr(p, id + '-3left')
      await L.signin(p); await go(p, to); const r1 = await L.seen(p, sel, 6); await go(p, from); const r2 = await L.seen(p, sel, 6)
      return L.say(id, !!placed && /\d/.test(placed) && now === was && r1 === was && !sv && left === placed && r2 === placed && !p.errs.length, `read "${was}", the tap placed "${placed}" (caret in ${h || 'nothing'}); ${to} reads "${now}" saved "${sv}" after reload "${r1}"; ${from} reads "${left}" saved "${svL}" after reload "${r2}"`, [p1, p2, p3].join(' '))
    }
    for (const w of [to, from]) { await go(p, w); await addLines(c) }
    await p.touchscreen.tap(200, 150).catch(() => {}); await p.waitForTimeout(200)
    await go(p, to); const theirs = await model(p), theirShown = await lines(p); await go(p, from); const mine = await model(p)
    if (theirs.length !== 2 || JSON.stringify(theirs) !== JSON.stringify(mine)) return L.say(id, null, `NOT WALKED: the lines are not alike: ${JSON.stringify(theirs)} / ${JSON.stringify(mine)}`, await pr(p, id + '-x'))
    const first = L.box(p, '[data-itline="6|0|0"]', 6)
    if (name === 'over') await L.type(c, first, 'VL IN TIME 1015')
    if (name === 'second' || name === 'timed') { await L.type(c, first, 'VL IN TIME 1015'); await p.keyboard.press('Shift+Enter'); await p.waitForTimeout(250); await p.keyboard.type(name === 'timed' ? 'RU IN TIME 1045' : 'MASKS ON') }
    if (name === 'emptied') await L.type(c, first, '')
    const p1 = await pr(p, id + '-1typed'), h = await cross()
    await L.box(p, '[data-itline="6|0|0"]', 6).scrollIntoViewIfNeeded(); const now = await lines(p), m = await model(p), p2 = await pr(p, id + '-2cometo')
    await go(p, from); const left = await lines(p), mL = await model(p), p3 = await pr(p, id + '-3left')
    await L.signin(p); await go(p, to); const r1 = await lines(p); await go(p, from); const r2 = await lines(p)
    const J = JSON.stringify, want = name === 'over' ? ['VL IN TIME 10:15', 'WX/NOTAM 09:30'] : name === 'second' ? ['VL IN TIME 10:15 MASKS ON', 'WX/NOTAM 09:30'] : name === 'timed' ? ['VL IN TIME 10:15', 'RU IN TIME 10:45', 'WX/NOTAM 09:30'] : ['WX/NOTAM 09:30']
    L.say(id, J(now) === J(theirShown) && J(m) === J(theirs) && J(r1) === J(now) && J(left) === J(r2) && J(left) === J(want) && !p.errs.length, `(caret in ${h || 'nothing'}) ${to} reads ${J(now)} saved ${J(m)} after reload ${J(r1)}; ${from} reads ${J(left)} saved ${J(mL)} after reload ${J(r2)}`, [p1, p2, p3].join(' '))
  } catch (e) { L.say(id, null, 'NOT WALKED: ' + String(e).slice(0, 200), await pr(p, id + '-x').catch(() => '')) } finally { await c.b.close() }
}
for (let i = 0; i < cases.length; i += 5) await Promise.all(cases.slice(i, i + 5).map(run))
