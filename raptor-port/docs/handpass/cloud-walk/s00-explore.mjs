import { open, saber, nav, pic, say } from './lib.mjs'
const { browser, page } = await open()
try {
  await saber(page); say('version', browser.version()); say('date', await page.evaluate(() => new Date().toString()))
  await nav(page, 'editsched'); await page.waitForTimeout(500)
  say(await page.evaluate(() => [...document.querySelectorAll('#eWeek .day:not(.peek)')].map(d => d.dataset.day + ' ' + d.getBoundingClientRect().left + ' h' + Math.round(d.getBoundingClientRect().height) + ' ' + d.querySelector('.day-head').innerText.split(String.fromCharCode(10)).join(' | '))))
  for (const di of [0, 1, 6]) say(di, await page.evaluate(di => [...document.querySelectorAll(`#eWeek .day[data-day="${di}"] :is([data-bfld],[data-txt],[contenteditable],[data-slot],[data-iid],[data-intimes])`)].map(e => (e.tagName[0] + ':' + (e.dataset.bfld || e.dataset.txt || e.dataset.slot || e.dataset.iid || e.className) + (e.isContentEditable ? '*' : '') + '@' + Math.round(e.getBoundingClientRect().top))).join(' '), di))
  await page.screenshot({ path: pic('00-edit-1229') })
} finally { await browser.close() }
