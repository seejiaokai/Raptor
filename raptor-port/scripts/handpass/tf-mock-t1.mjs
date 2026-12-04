/* [TRAFFIC-FROZEN] question T1's mock-up (chat 240, 3 Dec 26): the real frozen build, Edit Schedule's look at the
   Original of a day that went out as Original, AL1 and AL2. Picture A = as built (the button opens a read-only list);
   picture B = the same look with the button drawn as the board's look draws it (the plain word) — a mock-up on the real
   page, the one element swapped; picture C = the Scheduler Board's own look, B's shape today. SIZE=D|P */
process.env.ALW_URL = 'http://localhost:4197/'
process.env.ALW_OUT = 'docs/mock/2026-12-03-traffic-t1/img'
process.env.TFB_LOG = 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/mock-t1.log'
process.env.TFB_RES = 'C:/Users/User/AppData/Local/Temp/claude/37df10f156419f1e/80b0914a-129b-4cc4-a75f-0dca823750df/scratchpad/mock-t1.jsonl'
const T = await import('./tf-walk-B-lib.mjs')
const { L, log, openAir, dayAir } = T
const SIZE = process.env.SIZE || 'D'
const { b, p } = await L.world(SIZE)
p._scen = 'mock'
await L.signIn(p, 'ad', 'a'); await L.go(p, 'editsched')
log('fixture', await T.fixtureAL2(p, 0))
log('look', await T.lookAt(p, 0, 'AL1'))
const day = '#eWeek section.day[data-day="0"]'
const shot = async (name, sel, pad = 16) => {
  const loc = p.locator(sel).filter({ visible: true }).first()
  await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(200)
  const box = await loc.boundingBox()
  const vw = p.viewportSize()
  const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad)
  await p.screenshot({ path: `${process.env.ALW_OUT}/${name}-${SIZE}.png`, clip: { x, y, width: Math.min(vw.width - x, box.width + 2 * pad), height: Math.min(vw.height - y, box.height + 2 * pad) } })
}
/* A: the look, its first wave's Traffic pressed */
await p.evaluate(() => window.scrollTo(0, 0))
log('A window', await openAir(p, dayAir(0, 0)))
await shot('A-window', '#airpop', 24)
await p.screenshot({ path: `${process.env.ALW_OUT}/A-screen-${SIZE}.png` })
await T.closeAir(p)
/* B: the same look, each Traffic button swapped for the board's word (class airw), its amendment mark kept */
await p.evaluate(d => {
  for (const btn of document.querySelectorAll(`${d} button[data-air]`)) {
    const s = document.createElement('span'); s.className = 'airw'
    for (const a of btn.attributes) if (a.name.startsWith('data-al') || a.name === 'class' && false || a.name === 'style' || a.name === 'title') s.setAttribute(a.name, a.value)
    s.textContent = 'Traffic'; btn.replaceWith(s)
  }
}, day)
await p.evaluate(() => window.scrollTo(0, 0))
await shot('B-word', `${day} .go-tab`, 60)
/* the button as built, for the side-by-side: reload the look */
await T.backLive(p, 0); await T.lookAt(p, 0, 'AL1')
await p.evaluate(() => window.scrollTo(0, 0))
await shot('A-button', `${day} .go-tab`, 60)
/* C: the board's own look at the Original */
await T.backLive(p, 0)
await L.openBoard(p, 0)
log('board look', await T.lookAt(p, 0, 'AL1'))
const w = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .airw, #schedBoard [data-air]')].map(e => e.tagName + ':' + e.textContent.trim()))
log('board traffic', w)
const g = p.locator('#schedBoard .airw').first()
if (await g.count()) { const bx = await g.boundingBox(); await p.screenshot({ path: `${process.env.ALW_OUT}/C-board-${SIZE}.png`, clip: { x: Math.max(0, bx.x - 260), y: Math.max(0, bx.y - 60), width: 620, height: 160 } }) }
await p.screenshot({ path: `${process.env.ALW_OUT}/C-board-screen-${SIZE}.png` })
log('errors', p.errs)
await b.close()
