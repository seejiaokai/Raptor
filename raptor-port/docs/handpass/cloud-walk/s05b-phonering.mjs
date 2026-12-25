// v1 — brief step 5: the ring round a remark, a seat, an In-time box and others on a phone, held up close; pressed twice so the page is already at rest
import { open, saber, nav, pic, say, SCR } from './lib.mjs'
import { openList, lines, press } from './land.mjs'
const [on = 'viewsched', calm = 'motion'] = process.argv.slice(2)
const { browser, page } = await open({ phone: true, engine: 'webkit', state: SCR + '/state4.json', calm: calm === 'calm' }); page.setDefaultTimeout(6000)
try {
  await saber(page); await nav(page, on === 'viewsched' ? on : 'editsched'); await openList(page, on, 1)
  const all = await lines(page)
  for (const [d, w] of [['Wed', 'LEAD REMARK'], ['Wed', 'LAST JET'], ['Tue', 'Wave · WAVE 1'], ['Wed', 'Wave · WAVE 1'], ['Sun', 'Blade put on'], ['Wed', 'Forge put on'], ['Wed', 'Take-off'], ['Wed', 'HALL B'], ['Wed', 'KEYS WITH'], ['Tue', 'CX DUE'], ['Tue', 'Havoc taken off'], ['Wed', 'Day note'], ['Wed', 'Input · Nomad'], ['Thu', 'SIM BAY']]) {
    const l = all.find(x => x.day === d && x.words.includes(w)); if (!l) { say('no line', d, w); continue }
    await press(page, l.i, { tap: true }); await page.waitForTimeout(1200)
    const s = page.locator('.chgwin.bar .cw-barbtn'); await s.tap(); await page.waitForTimeout(200); await page.evaluate(() => { window.__lit = null })
    await page.locator('.chgwin .cw-l').nth(l.i).tap(); await page.waitForFunction(() => window.__lit)
    const r = await page.evaluate(() => { const e = window.__lit, q = e.getBoundingClientRect(), b = document.querySelector('.chgwin.bar')?.getBoundingClientRect(); return { b: [q.left, q.top, q.width, q.height], bar: b && Math.round(b.top), day: e.closest('.day') && Math.round(e.closest('.day').getBoundingClientRect().left) } })
    const [x, y, W, H] = r.b, X = Math.max(0, x - 12), Y = Math.max(0, y - 12)
    await page.screenshot({ path: pic(`05b-${on}-${calm}-${d}-${w.replace(/\W/g, '')}`), clip: { x: X, y: Y, width: Math.min(402 - X, W + 24), height: Math.min(874 - Y, H + 24) } })
    say(d, w, r); if (w === 'LEAD REMARK' || w.includes('Blade') || w.includes('Input')) await page.screenshot({ path: pic(`05b-${on}-${calm}-whole-${d}-${w.replace(/\W/g, '')}`) })
  }
  say('errors', page.errs.slice(0, 3))
} catch (e) { say('STOPPED', String(e).slice(0, 300)) } finally { await browser.close() }
