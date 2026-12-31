// The grey "archived" on the Tracker's big ball where it runs into another name (the walk's find C2, chat 713, 1 Jan 27): drawn on
// the running app. now = as built; A = where the word would touch or stand beside another man's name it is left off and his own
// name turns grey. Six students show the word where it has room, the same both ways. Run as the 31 Dec drawings' lib.mjs says:
//   WALK_PORT=auto WALK_BROWSERS=2 TRK_OUT=<folder> node --import ./scripts/pc-browser.mjs docs/mock/2027-01-01-trk-ball-word/draw.mjs
import { world, vis, hit, go, sleep, OUT, finishWalk } from '../2026-12-31-trk-roster-only/lib.mjs'

const MEN = ['Recon', 'Talisman', 'Wildcard', 'Zulu', 'Tally', 'Ace', 'Anvil', 'Blade', 'Bolt', 'Cinch', 'Comet', 'Cobra'], GONE = ['Recon', 'Tally']
const card = s => vis(s, '.c-students').first()

async function setUp(s, men) {
  const { page } = s
  await go(s, 'tracker'); await page.waitForSelector('#flowSvg .ball', { timeout: 20000, state: 'attached' }); await sleep(500)
  await hit(s, '#courseMenuBtn', 250); await hit(s, '#addCourse', 400); await page.fill('#dlgInput', '27ABSG'); await hit(s, '#dlgOk', 700)
  const info = vis(s, '[data-view="info"]'); if (await info.count()) await hit(s, info.first(), 350)
  for (const m of men) {
    await hit(s, '#addStu', 250); await page.fill('#dlgFilter', m); await sleep(200)
    const rows = vis(s, '#dlgList .dlg-item'), first = await rows.evaluateAll(l => l.map(e => e.innerText.split('\n')[0].trim().toUpperCase())), i = first.indexOf(m.toUpperCase())
    if (i < 0) throw new Error(m + ' is not offered: ' + first); await hit(s, rows.nth(i), 350)
  }
  /* archived by the admin's own button, on Admin → Users */
  await go(s, 'admin'); if (!(await vis(s, '#accFind').count())) await hit(s, '.adm-cat:has-text("Users")', 500)
  for (const g of GONE) {
    await page.fill('#accFind', g); await sleep(350); await hit(s, vis(s, '#accList .acc-row .acc-tap').filter({ hasText: g }).first(), 400)
    await hit(s, '#accEdArchive', 800); if (await vis(s, '#accEdArchive').count()) await hit(s, '#accEdArchive', 700)
  }
  await go(s, 'tracker'); await sleep(500); const again = vis(s, '[data-view="info"]'); if (await again.count()) await hit(s, again.first(), 350)
  await page.evaluate(() => { document.querySelectorAll('.toast,.toasts,#toast,#toastEl').forEach(e => { e.style.display = 'none' }) })
  const words = await card(s).locator('.gonew').allTextContents()
  if (words.length !== GONE.filter(g => men.includes(g)).length || words.some(w => w !== 'archived')) throw new Error('not archived on the card: ' + words)
}

/* the one change; it says what it did, so the page's words are held against it */
const draw = (s, way, mark) => s.page.evaluate(([way, mark]) => {
  const c = [...document.querySelectorAll('.c-students')].find(e => e.offsetWidth), svg = c.querySelector('.keyball svg'), NS = 'http://www.w3.org/2000/svg'
  const all = [...svg.querySelectorAll('text')], words = all.filter(t => /^(archived|deleted)$/.test(t.textContent)), names = all.filter(t => !words.includes(t) && !/ABSG/.test(t.textContent))
  const ink = t => { const b = t.getBBox(); return { l: b.x, r: b.x + b.width, t: b.y + b.height * 0.22, b: b.y + b.height * 0.78 } }
  const out = [], ring = (l, t, r, b) => { const q = document.createElementNS(NS, 'rect'); for (const [k, v] of Object.entries({ x: l, y: t, width: r - l, height: b - t, rx: 5, fill: 'none', stroke: '#c084fc', 'stroke-width': 1.6, 'stroke-dasharray': '5 3' })) q.setAttribute(k, v); svg.append(q) }
  for (const w of words) {
    const own = w.nextElementSibling, k = ink(w)
    const near = names.filter(n => n !== own).filter(n => { const q = ink(n); return Math.min(k.r, q.r) - Math.max(k.l, q.l) > -8 && Math.min(k.b, q.b) - Math.max(k.t, q.t) > 0.5 })
    out.push({ man: own.textContent, near: near.map(n => n.textContent) })
    if (way === 'A' && near.length) {
      w.style.display = 'none'   /* a name at the ring's top stays raised, clear of the two beside it */
      if (own.getAttribute('font-weight') !== '800') own.style.fill = 'var(--muted)'
    }
    if (mark) { const b = (way === 'A' && near.length ? [own] : [w, ...near]).map(t => t.getBBox()); ring(Math.min(...b.map(x => x.x)) - 3, Math.min(...b.map(x => x.y)), Math.max(...b.map(x => x.x + x.width)) + 3, Math.max(...b.map(x => x.y + x.height)) + 1) }
  }
  return out
}, [way, mark])

for (const [sz, n] of [['p', 12], ['p', 9], ['p', 8], ['p', 7], ['p', 6], ['d', 12]]) {
  const s = await world(sz)
  try {
    await setUp(s, MEN.slice(0, n)); const ball = card(s).locator('.keyball'), keep = await card(s).locator('.keyball').innerHTML()
    const shot = async name => { await card(s).scrollIntoViewIfNeeded(); await sleep(150); await ball.screenshot({ path: `${OUT}/${name}-${n}-${sz}.png` }); if (n === 12) await card(s).screenshot({ path: `${OUT}/${name}-card-${n}-${sz}.png` }) }
    for (const way of ['now', 'A']) {
      await ball.evaluate((e, h) => { e.innerHTML = h }, keep)
      console.log(sz, n, way, JSON.stringify(await draw(s, way, n === 12))); await shot(way)
    }
    if (sz === 'p' && n === 12) {
      /* A, with the list above it: the word beside each puck, marked on the word itself */
      const mark = on => s.page.evaluate(on => document.querySelectorAll('.c-students .gonew, .crewnow').forEach(e => { e.style.outline = on ? '1.6px dashed #c084fc' : ''; e.style.outlineOffset = '3px' }), on)
      await mark(true); await card(s).screenshot({ path: OUT + '/A-list-p.png' }); await mark(false)
      /* A, Recon picked in the Crew box by its own list: the bar and the ball in one screen */
      const id = await s.page.locator('#activeSel option').evaluateAll(l => l.find(o => /^RECON/.test(o.text)).value)
      await s.page.locator('#activeSel').selectOption(id); await sleep(500); const said = await draw(s, 'A', true); await mark(true)
      await ball.evaluate(e => e.scrollIntoView({ block: 'end' })); await sleep(300)
      const b = await ball.boundingBox(); console.log('picked', JSON.stringify(said), await s.page.locator('.crewnow').textContent(), JSON.stringify(b))
      await s.page.screenshot({ path: OUT + '/A-picked-p.png', clip: { x: 0, y: 0, width: 402, height: Math.min(874, Math.ceil(b.y + b.height + 8)) } })
    }
    console.log(sz, n, 'errors', s.errs.length)
  } finally { await s.ctx.close(); await s.browser.close() }
}
await finishWalk?.()
