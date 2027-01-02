/* Two or three quick presses beside "Discard what you typed?", its card raised far from the row being edited: does one fall on that row, which the first used to
   bring back under the pointer (since D4942 it does nothing, so "card" reads true)? (the cloud walk of 31 Dec 26, part b's find; run on this branch and on the live version alike). Desktop only.
   node scripts/handpass/cardjump.mjs [D]    HP_URL the served build, HP_SHOTS the pictures' folder. Exit 0 when every try could be made, whatever it found. */
import { createRequire } from 'node:module'
import { existsSync, mkdirSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright')
const size = process.argv[2] ?? 'D'
if (size !== 'D') { console.log('desktop only: D'); process.exit(2) }
const PICS = process.env.HP_SHOTS, URL = process.env.HP_URL
mkdirSync(PICS, { recursive: true })
const CHROMIUM = '/opt/pw-browsers/chromium'
const browser = await chromium.launch(existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
const state = page => page.evaluate(() => {
  const row = document.querySelector('#page-admin .acc-row[data-person="bane"]'), t = document.getElementById('toastEl')
  return { card: !!document.querySelector('[data-testid="discard-card"]'), open: !!document.querySelector('#accEdOnOff'), listed: !!row, del: document.querySelector('#accEdDel')?.textContent ?? '', note: t && t.style.opacity !== '0' ? t.textContent : '', y: Math.round(scrollY) }
})
let failed = 0
async function world(name, sel, presses, gap, keep = false, step = 0) {
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 864 }, baseURL: URL }), page = await ctx.newPage(), wait = ms => page.waitForTimeout(ms)
  page.setDefaultTimeout(15000)
  page.on('pageerror', e => console.log('PAGEERROR', e.message))
  try {
    await page.goto('/')
    await page.waitForSelector('#luser'); await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
    await page.waitForSelector('#vWeek .day', { state: 'attached' }); await wait(800)
    await page.locator('.nav a[data-page="admin"]').click(); await wait(500)
    await page.locator('.adm-cat:has-text("Users")').first().click(); await wait(600)
    await page.locator('#page-admin .acc-row[data-person="bane"] .acc-tap').first().click(); await page.waitForSelector('#accEdSave'); await wait(400)
    await page.selectOption('#accEdRole', 'admin'); await page.locator('[aria-label="Access to 149"] [data-line="view"]').click(); await wait(200)
    const raise = async () => {
      await page.evaluate(() => scrollTo(0, 0)); await wait(300)
      const at = await page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-tap')].map(x => x.getBoundingClientRect()).find(r => r.top > 440); return [b.left + 40, b.top + b.height / 2] })
      await page.mouse.click(...at); await page.waitForSelector('[data-testid="discard-card"]'); await wait(700)
    }
    /* once off the card: where the row comes to stand */
    await raise(); const y0 = (await state(page)).y
    await page.mouse.click(1400, 700); await wait(500)
    const once = await state(page)
    /* (the question stands since D4942: answered first, so that his row is back where the live version's press would have brought it) */
    if (once.card) { await page.locator('[data-testid="discard-stay"]').click(); await wait(500) }
    const to = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, sel)
    console.log(`${name}: one press off: card ${once.card}, row open ${once.open}, page at ${y0} -> ${once.y}, "${sel}" now at ${to.map(Math.round)}`)
    await raise()
    if (keep) { const k = await page.locator('[data-testid="discard-stay"]').boundingBox(); to.splice(0, 2, k.x + k.width / 2, k.y + k.height / 2) }
    const under = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e.closest('[data-testid="discard-card"]') ? 'THE CARD ' : '') + (e.closest('button')?.textContent ?? e.tagName + ' ' + e.textContent.slice(0, 20)) }, to)
    await page.screenshot({ path: `${PICS}/${name}-1-up.png` })
    if (under.startsWith('THE CARD') !== keep) throw new Error(`the first press would be on "${under}"`)
    await page.mouse.move(...to)
    for (let k = 0; k < presses; k++) { if (k) await wait(gap); if (k && step) await page.mouse.move(to[0] + k * step, to[1]); await page.mouse.down(); await page.mouse.up() }
    await wait(700)
    const s = await state(page), now = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return (e?.closest('button') ?? e)?.textContent?.slice(0, 30) }, to)
    await page.screenshot({ path: `${PICS}/${name}-2-after.png` })
    console.log(`${name}: ${presses} presses ${gap} ms apart, first on "${under}", now "${now}" there: ${JSON.stringify(s)}`)
    console.log(`${s.open && s.listed && !/Tap again/.test(s.del) ? 'NOTHING CHANGED' : 'CHANGED'} ${name}`)
  } catch (e) { failed++; console.log('ERR', name, e.message.slice(0, 300)) } finally { await ctx.close() }
}
await world('suspend-twice', '#accEdOnOff', 2, 90)
await world('archive-twice', '#accEdArchive', 2, 90)
await world('delete-thrice', '#accEdDel', 3, 90)
await world('suspend-late', '#accEdOnOff', 2, 900)
/* a hand that drifts, each press 16 pixels on from the last, and a slow one, a third of a second between (the walk of 31 Dec 26, walker a's own path) */
await world('suspend-drift', '#accEdOnOff', 3, 90, false, 16)
await world('suspend-slow', '#accEdOnOff', 3, 300)
/* a second press 30 pixels from the first (the re-walk of 31 Dec 26) */
await world('suspend-30', '#accEdOnOff', 2, 90, false, 30)
/* the answer itself pressed three times:does the third fall on what it brought back? */
await world('keep-thrice', '#accEdOnOff', 3, 90, true)
/* THE ROAD THAT BROKE THE HALF-SECOND WAIT (walk d of 31 Dec 26, A3): the page slowed six times, a search hiding his row, so it came back late and in two steps. Ten presses over two
   seconds where "Suspend" comes, then "Keep editing", a rest, and ONE press there: that one must suspend him, or the ten proved nothing */
async function slowSearch(name, rate) {
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 864 }, baseURL: URL }), page = await ctx.newPage(), wait = ms => page.waitForTimeout(ms)
  page.setDefaultTimeout(30000)
  page.on('pageerror', e => console.log('PAGEERROR', e.message))
  try {
    await page.goto('/')
    await page.waitForSelector('#luser'); await page.fill('#luser', 'ad'); await page.fill('#lpass', 'a'); await page.click('#loginForm button[type=submit]')
    await page.waitForSelector('#vWeek .day', { state: 'attached' }); await wait(800)
    await page.locator('.nav a[data-page="admin"]').click(); await wait(500)
    await page.locator('.adm-cat:has-text("Users")').first().click(); await wait(600)
    const row = '#page-admin .acc-row[data-person="bane"]', shown = sel => page.locator(sel).first().isVisible()
    await page.locator(`${row} .acc-tap`).first().click(); await page.waitForSelector('#accEdSave'); await wait(400)
    await page.selectOption('#accEdRole', 'admin'); await page.locator('[aria-label="Access to 149"] [data-line="view"]').click(); await wait(200)
    const raise = async () => {
      await page.evaluate(() => scrollTo(0, 0)); await wait(300)
      let hid = false
      for (const word of ['o', 'k', 'v', 'z']) {
        await page.fill('#accFind', word); await wait(500)
        if (!await shown(row) && await page.locator('#page-admin .acc-tap:visible').count() > 1) { hid = true; break }
      }
      if (!hid) throw new Error('no search hides his row and leaves others')
      const at = await page.evaluate(() => { const b = [...document.querySelectorAll('#page-admin .acc-tap')].map(x => x.getBoundingClientRect()).filter(r => r.height > 0 && r.top > 150 && r.bottom < innerHeight - 20).pop(); return [b.left + 40, b.top + b.height / 2] })
      await page.mouse.click(...at); await page.waitForSelector('[data-testid="discard-card"]'); await wait(700)
    }
    const keep = async () => {
      await page.locator('[data-testid="discard-stay"]').click(); await page.waitForSelector('[data-testid="discard-card"]', { state: 'detached' })
      await page.locator('#accEdOnOff').waitFor({ state: 'visible' }); await wait(1200)
    }
    /* rehearsed: where "Suspend" comes to stand once his row is back */
    await raise(); await keep()
    const b = await page.locator('#accEdOnOff').boundingBox(), to = [b.x + b.width / 2, b.y + b.height / 2]
    if (to[1] < 0 || to[1] > 864) throw new Error('"Suspend" does not come into sight')
    await raise()
    if (await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('[data-testid="discard-card"]'), to)) throw new Error('that spot is on the card: the try would prove nothing')
    await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate })
    await page.screenshot({ path: `${PICS}/${name}-1-up.png` })
    await page.mouse.move(...to)
    const y0 = await page.evaluate(() => scrollY)
    for (let k = 0; k < 10; k++) { if (k) await wait(200); await page.mouse.down(); await page.mouse.up() }
    await wait(1500)
    const s = await state(page), still = s.card && !await shown(row) && s.y === y0
    await page.screenshot({ path: `${PICS}/${name}-2-after.png` })
    await keep()
    const word = await page.locator('#accEdOnOff').textContent(), role = await page.inputValue('#accEdRole'), now = await page.locator('#accEdOnOff').boundingBox()
    await page.screenshot({ path: `${PICS}/${name}-3-kept.png` })
    console.log(`${name}: ten presses, slowed ${rate} times, a search hiding his row: ${JSON.stringify(s)}; after Keep editing his button reads "${word}", his role "${role}"`)
    console.log(`${still && word === 'Suspend' && role === 'admin' ? 'NOTHING CHANGED' : 'CHANGED'} ${name}`)
    await page.mouse.click(now.x + now.width / 2, now.y + now.height / 2); await wait(2500)
    const after = await state(page)
    await page.screenshot({ path: `${PICS}/${name}-4-one-press.png` })
    console.log(`${name}: one press on it after a rest: "${after.note}"; it stood ${Math.round(Math.hypot(now.x + now.width / 2 - to[0], now.y + now.height / 2 - to[1]))} pixels from where the ten fell`)
    if (!/suspended/i.test(after.note)) throw new Error('the press that must act did nothing: the ten prove nothing')
  } catch (e) { failed++; console.log('ERR', name, e.message.slice(0, 300)) } finally { await ctx.close() }
}
await slowSearch('slow-search-6x', 6)
await browser.close()
process.exit(failed ? 1 : 0)
