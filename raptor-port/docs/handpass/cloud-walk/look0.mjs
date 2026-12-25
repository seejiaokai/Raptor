import { browser, open, signIn, go, board, pic, say } from './lib.mjs'
const b = await browser()
const page = await open(b, 'new', {}); await signIn(page)
say(await page.evaluate(() => new Date().toString()))
await go(page, 'editsched'); await pic(page, 'x-week'); await board(page, 2); await pic(page, 'x-board')
say(await page.evaluate(() => [...document.querySelectorAll('#schedBoard *')].flatMap(e => Object.entries(e.dataset).filter(([k]) => !/^(tip|k|v)$/.test(k)).map(([k, v]) => `${e.tagName}.${(e.className + '').split(' ')[0]}[${k}=${v}]` + (e.value ? `"${e.value}"` : e.textContent.length < 25 ? `"${e.textContent}"` : ''))).join('\n')))
await b.close()
