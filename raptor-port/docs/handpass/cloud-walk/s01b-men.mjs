// v2 — continues the saved world: a man seated on every day from the crew list, an In-time line on Friday and Sunday, two more notes at the foot
import { open, saber, nav, say, SCR } from './lib.mjs'
const { browser, context, page } = await open({ state: SCR + '/state.json' })
page.setDefaultTimeout(5000)
try {
  await saber(page); await nav(page, 'editsched')
  say('kept after a reload:', await page.locator('#eWeek .day[data-day="6"]:not(.peek) [data-bfld="dn:6.0"], #eWeek .day[data-day="6"]:not(.peek) [data-txt="dn:6.0"]').first().innerText())
  for (let di = 0; di < 7; di++) {
    const seat = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek) [data-slot^="${di}."][data-slot$=".p"]`).last()
    const slot = await seat.getAttribute('data-slot'); await seat.scrollIntoViewIfNeeded()
    const b = await seat.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250)
    if (!di) say('crew list holds', await page.evaluate(() => [...document.querySelectorAll('[data-person="havoc"]')].filter(e => e.getBoundingClientRect().height).map(e => { let s = ''; for (let p = e; p && p.id !== 'shell'; p = p.parentElement) s += (p.id ? '#' + p.id : '.' + p.className) + ' < '; return s })))
    const men = ['havoc', 'comet', 'reaper', 'vandal', 'saint', 'cobra', 'blade']
    const man = page.locator('.rpuck:visible', { hasText: new RegExp('^\\s*' + men[di], 'i') }).first()
    if (await man.count()) { await man.scrollIntoViewIfNeeded(); await man.click(); await page.waitForTimeout(250) } else say('no puck for', men[di])
    say('man', di, slot, (await page.locator(`#eWeek [data-slot="${slot}"]`).first().innerText()).replaceAll('\n', ' '))
    await page.keyboard.press('Escape')
  }
  for (const di of [4, 6]) {
    const b = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek) button`, { hasText: '+ In-time' }).first()
    await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(200); await page.keyboard.press('Escape')
    const it = page.locator(`#eWeek .day[data-day="${di}"]:not(.peek) [data-itline]`).first()
    await it.click(); await page.keyboard.press('Control+a'); await page.keyboard.type('IN TIME 0555'); await page.keyboard.press('Tab'); say('in-time', di, await it.innerText())
  }
  await page.waitForTimeout(1500); await context.storageState({ path: SCR + '/state2.json' }); say('errors', page.errs)
} catch (e) { say('STOPPED', String(e).slice(0, 600)); await page.screenshot({ path: SCR + '/stop.png' }) } finally { await browser.close() }
