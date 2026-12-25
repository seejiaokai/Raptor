// Makes the two Sundays (19 and 26 July) read alike with a wave, a sim row and a ground row, by the board's own controls,
// and keeps the browser's store in STATE for the steps that need them.
import * as L from './lib.mjs'
import fs from 'node:fs'
const out = process.env.STATE
const c = await L.open({ w: 1536, h: 864 }); const { p } = c
const put = async (k, v) => { const b = p.locator(`#schedBoard [data-bfld="${k}"]`).first(); if (!await b.count()) return console.log('no box', k); await b.click(); await p.keyboard.press('ControlOrMeta+A'); await p.keyboard.type(v); await p.keyboard.press('Tab'); await p.waitForTimeout(80) }
try {
  for (const wk of ['19', '26']) {
    if (wk === '26') { await p.locator('#page-editsched [data-wk="20/07/2026"]').first().click(); await p.waitForTimeout(500) }
    await L.park(p, 6)
    await p.locator('#eWeek [data-sbday="6"]').first().click(); await p.waitForTimeout(400)
    await p.locator('#schedBoard [data-wvadd="6"]').click(); await p.waitForTimeout(200)
    if (wk === '19') console.log('wave kinds:', await p.locator('.wavemenu .wm-row button').allTextContents())
    await p.locator('.wavemenu .wm-row button').first().click(); await p.waitForTimeout(300)
    await p.locator('#schedBoard [data-sradd="6.oft"]').click(); await p.waitForTimeout(200)
    await p.locator('#schedBoard [data-gradd="6"]').click(); await p.waitForTimeout(200)
    if (wk === '19') console.log((await p.evaluate(() => [...document.querySelectorAll('#schedBoard [data-bfld],#schedBoard [data-itline],#schedBoard [data-itadd],#schedBoard [data-bombs],#schedBoard [data-area]')].map(b => JSON.stringify(b.dataset) + ' ' + (b.value ?? b.innerText)))).join('\n'))
    for (const [k, v] of [['ff:6.0.0.cs', 'VL'], ['ff:6.0.0.to', '1240'], ['ff:6.0.0.ld', '1405'], ['sr:6.oft.0.label', 'EP-4'], ['sr:6.oft.0.str', '0800'], ['sr:6.oft.0.end', '0930'], ['gr:6.0.prog', 'STAFF MEETING'], ['gr:6.0.str', '0900'], ['gr:6.0.end', '1000']]) await put(k, v)
    await p.locator('#sbDone').click(); await p.waitForTimeout(400)
  }
  const dump = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#eWeek .day[data-day="6"]:not(.peek) [contenteditable]')].map(e => [e.dataset.txt || (e.dataset.itline ? 'it ' + e.dataset.itline : JSON.stringify(e.dataset)), e.innerText])))
  const b = await dump(); await p.locator('#page-editsched [data-wk="13/07/2026"]').first().click(); await p.waitForTimeout(500); const a = await dump()
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) console.log(a[k] === b[k] ? '=' : 'x', k, '|', a[k], '|', b[k])
  await L.park(p, 6); await p.screenshot({ path: out + '.png' })
  await c.ctx.storageState({ path: out, indexedDB: true }); console.log('kept', fs.statSync(out).size)
} finally { await c.b.close() }
