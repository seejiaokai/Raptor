// (Ran on the app before the build of D4960, whose word it takes off; the built app's pictures: built.mjs.)
// An archived or deleted student's name greyed in the Tracker, with no word after it (his D4960, chat 713, 1 Jan 27): drawn on the
// running app, whose word is taken off and whose name is greyed as the build would. Run as the 31 Dec drawings' lib.mjs says:
//   WALK_PORT=auto WALK_BROWSERS=2 TRK_OUT=<folder> node --import ./scripts/pc-browser.mjs docs/mock/2027-01-01-trk-grey-name/draw.mjs [p|d]
import { world, vis, hit, go, sleep, OUT, finishWalk } from '../2026-12-31-trk-roster-only/lib.mjs'

const MEN = ['Recon', 'Talisman', 'Wildcard', 'Zulu', 'Tally', 'Ace', 'Anvil', 'Blade', 'Bolt', 'Cinch', 'Comet', 'Cobra'], GONE = ['Recon', 'Tally']
const card = s => vis(s, '.c-students').first()
const info = async s => { const v = vis(s, '[data-view="info"]'); if (await v.count()) await hit(s, v.first(), 350) }

async function setUp(s, men) {
  const { page } = s
  await go(s, 'tracker'); await page.waitForSelector('#flowSvg .ball', { timeout: 20000, state: 'attached' }); await sleep(500)
  await hit(s, '#courseMenuBtn', 250); await hit(s, '#addCourse', 400); await page.fill('#dlgInput', '27ABSG'); await hit(s, '#dlgOk', 700)
  await info(s)
  for (const m of men) {
    await hit(s, '#addStu', 250); await page.fill('#dlgFilter', m); await sleep(200)
    const rows = vis(s, '#dlgList .dlg-item'), first = await rows.evaluateAll(l => l.map(e => e.innerText.split('\n')[0].trim().toUpperCase())), i = first.indexOf(m.toUpperCase())
    if (i < 0) throw new Error(m + ' is not offered: ' + first); await hit(s, rows.nth(i), 350)
  }
  await go(s, 'admin'); if (!(await vis(s, '#accFind').count())) await hit(s, '.adm-cat:has-text("Users")', 500)
  for (const g of GONE) {
    await page.fill('#accFind', g); await sleep(350); await hit(s, vis(s, '#accList .acc-row .acc-tap').filter({ hasText: g }).first(), 400)
    await hit(s, '#accEdArchive', 800); if (await vis(s, '#accEdArchive').count()) await hit(s, '#accEdArchive', 700)
  }
  await go(s, 'tracker'); await sleep(500); await info(s)
  await page.evaluate(() => { document.querySelectorAll('.toast,.toasts,#toast,#toastEl').forEach(e => { e.style.display = 'none' }) })
  const words = await card(s).locator('.gonew').allTextContents()
  if (words.length !== 2 || words.some(w => w !== 'archived')) throw new Error('not archived on the card: ' + words)
}

/* His idea of 1 Jan 27, 01:37: the whole puck fades, name, colour and CAT together, in place of a grey name on a full-colour puck */
const WAYS = { puck: '' }, FADE = '.55'

const draw = (s, way, mark) => s.page.evaluate(([way, css, mark, fade]) => {
  const c = [...document.querySelectorAll('.c-students')].find(e => e.offsetWidth), said = []
  for (const chip of c.querySelectorAll('.chip.gone, .chip[data-was]')) {
    chip.classList.remove('gone'); chip.dataset.was = '1'; const w = chip.querySelector('.gonew'); if (w) w.style.display = 'none'
    const puck = chip.querySelector('.puck'), name = [...puck.children].find(e => /^[A-Za-z]{3,}/.test(e.textContent.trim())) || puck
    puck.style.cssText = puck.style.cssText.replace(/filter:[^;]*;?/, ''); name.style.color = ''; name.style.opacity = ''
    if (way === 'whole') puck.style.filter = 'grayscale(1) opacity(.55)'; else name.setAttribute('style', (name.getAttribute('style') || '') + ';' + css)
    said.push([name.className, getComputedStyle(name).color, getComputedStyle(puck).backgroundColor])
    puck.style.opacity = fade; chip.querySelectorAll('.mkc').forEach(x => x.remove()); if (mark) { chip.style.position = 'relative'; const m = document.createElement('i'), k = chip.offsetWidth / chip.getBoundingClientRect().width, a = puck.getBoundingClientRect(), z = chip.getBoundingClientRect(); m.className = 'mkc'; m.style.cssText = `position:absolute;pointer-events:none;box-sizing:border-box;border:1.6px dashed #c084fc;border-radius:5px;left:${(a.left - z.left) * k - 4}px;top:${(a.top - z.top) * k - 4}px;width:${a.width * k + 6}px;height:${a.height * k + 6}px`; chip.append(m) }
  }
  const svg = c.querySelector('.keyball svg')
  for (const w of [...svg.querySelectorAll('text')].filter(t => /^(archived|deleted)$/.test(t.textContent))) {
    const own = w.nextElementSibling   /* a name at the ring's top stays raised, clear of the two beside it, as built */
    if (own.getAttribute('font-weight') !== '800') own.style.fill = 'var(--muted)'; w.remove(); own.dataset.gone = '1'
  }
  svg.querySelectorAll('.mk').forEach(e => e.remove())
  if (mark) for (const own of svg.querySelectorAll('[data-gone]')) {
    const b = own.getBBox(), q = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    for (const [k, v] of Object.entries({ class: 'mk', x: b.x - 3, y: Math.max(8, b.y + 2), width: b.width + 6, height: b.y + b.height - 1 - Math.max(8, b.y + 2), rx: 5, fill: 'none', stroke: '#c084fc', 'stroke-width': 1.6, 'stroke-dasharray': '5 3' })) q.setAttribute(k, v); svg.append(q)
  }
  /* the headings, the closed Crew box and anything else that writes ' · archived' */
  for (const g of document.querySelectorAll('.gonew')) { if (!c.contains(g)) { g.style.display = 'none'; if (g.parentElement) g.parentElement.style.color = 'var(--muted)' } }
  return said
}, [way, WAYS[way], mark, FADE])

for (const sz of (process.argv[2] ? [process.argv[2]] : ['p', 'd'])) {
  const s = await world(sz)
  const shot = async (name, clip) => { await sleep(150); await (clip ? s.page.screenshot({ path: `${OUT}/${name}-${sz}.png`, clip }) : card(s).screenshot({ path: `${OUT}/${name}-${sz}.png` })) }
  const size = async w => { const b = await card(s).boundingBox(); console.log(sz, w, 'card', Math.round(b.width), Math.round(b.height)) }
  try {
    await setUp(s, MEN); await card(s).scrollIntoViewIfNeeded()
    await size('now'); await shot('now')
    console.log(sz, JSON.stringify(await draw(s, 'puck', true))); await size('grey'); await shot('list')
    /* Recon picked: the Crew box, and his name on the ball blue */
    const id = await s.page.locator('#activeSel option').evaluateAll(l => l.find(o => /^RECON/.test(o.text)).value)
    await s.page.locator('#activeSel').selectOption(id); await sleep(500)
    const bar = sz === 'p' ? { x: 0, y: 49, width: 402, height: 68 } : { x: 0, y: 58, width: 620, height: 48 }
    const markBox = () => s.page.evaluate(() => { scrollTo(0, 0); const e = [...document.querySelectorAll('.crewnow')].find(x => x.offsetWidth); e.style.outline = '1.6px dashed #c084fc'; e.style.outlineOffset = '-1px' })
    await markBox(); await shot('box-now', bar)
    await hit(s, card(s).locator('#ordCrew'), 600); await s.page.screenshot({ path: `${OUT}/order-now-${sz}.png` }); await s.page.keyboard.press('Escape'); await sleep(400)
    await draw(s, 'puck', true); await markBox(); await shot('box', bar)
    await s.page.evaluate(() => { scrollTo(0, 0); const e = [...document.querySelectorAll('.crewnow')].find(x => x.offsetWidth); e.style.outline = '1.6px dashed #c084fc'; e.style.outlineOffset = '1px' })
    const b = await card(s).boundingBox()
    await shot('picked', sz === 'p' ? { x: 0, y: 0, width: 402, height: Math.ceil(b.y + b.height + 8) } : { x: 0, y: 56, width: 1536, height: Math.ceil(b.y + b.height + 8) - 56 })
    if (sz === 'd') {
      /* a card's heading: another student's name, as it is, then Recon's */
      const over = s.page.locator('.card').filter({ hasText: /^OVERALL|^Overall/ }).filter({ visible: true }).first(), who = over.locator('.who')
      const mark = () => who.evaluate(e => { e.style.outline = '1.6px dashed #c084fc'; e.style.outlineOffset = '3px' })
      await mark(); console.log('heading, Recon', await who.evaluate(e => e.textContent + ' ' + getComputedStyle(e).color)); const h = async () => { const q = await over.boundingBox(); return { x: q.x, y: q.y, width: q.width, height: 90 } }
      await shot('head-recon', await h())
      const other = await s.page.locator('#activeSel option').evaluateAll(l => l.find(o => /^COBRA/.test(o.text)).value)
      await s.page.locator('#activeSel').selectOption(other); await sleep(500); await who.evaluate(e => { e.style.color = '' })
      console.log('heading, Cobra', await who.evaluate(e => e.textContent + ' ' + getComputedStyle(e).color)); await shot('head-cobra', await h())
      await s.page.locator('#activeSel').selectOption(id); await sleep(400)
    }
    /* Crew order, where his name is plain words in a list */
    await hit(s, card(s).locator('#ordCrew'), 600)
    await s.page.evaluate(() => { for (const g of document.querySelectorAll('.gonew')) if (g.offsetWidth) { const p = g.parentElement; g.style.display = 'none'; p.style.color = 'var(--muted)'; p.style.outline = '1.6px dashed #c084fc'; p.style.outlineOffset = '2px' } })
    await s.page.screenshot({ path: `${OUT}/order-${sz}.png` })
    console.log(sz, 'errors', s.errs.length)
  } finally { await s.ctx.close(); await s.browser.close() }
}
await finishWalk?.()
