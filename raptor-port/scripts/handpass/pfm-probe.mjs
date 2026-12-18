// Chat 292 — finds the controls the walk will press (the day note box), on the served build. Prints, changes nothing kept.
import { chromium } from '@playwright/test'
import { startServer } from './pfm-serve.mjs'
const srv = await startServer(process.argv[2], 4293)
const b = await chromium.launch()
const p = await (await b.newContext({ viewport: { width: 1536, height: 860 } })).newPage()
await p.goto('http://localhost:4293/Raptor/')
await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
await p.waitForSelector('#vWeek .day', { state: 'attached' })
await p.waitForTimeout(800)
const found = await p.evaluate(() => {
  const out = []
  for (const el of document.querySelectorAll('*')) for (const a of el.attributes) if (/^dn:/.test(a.value) && out.length < 6) out.push(el.tagName + ' ' + a.name + '=' + a.value + ' visible=' + (el.getBoundingClientRect().width > 0) + ' class=' + el.className)
  return out
})
console.log(found.join('\n'))
console.log('page', await p.evaluate(() => (window).CURPAGE))
await b.close(); srv.close()
