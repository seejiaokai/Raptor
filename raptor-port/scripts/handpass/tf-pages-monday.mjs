// Chat 241 — what the preview's demo week shows for Monday on Edit Schedule and View-only Sched (published or not,
// its version words, its first wave's traffic), so his look card's steps match what he will see.
// Run: node tf-pages-monday.mjs <base url>
import { chromium } from '@playwright/test'
import { existsSync } from 'node:fs'
const CHROMIUM = process.env.CHROMIUM_PATH || ''
const b = await chromium.launch(CHROMIUM && existsSync(CHROMIUM) ? { executablePath: CHROMIUM } : {})
const p = await (await b.newContext({ viewport: { width: 1536, height: 860 } })).newPage()
await p.goto(process.argv[2]); await p.waitForSelector('#luser')
await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]')
await p.waitForSelector('#vWeek .day', { state: 'attached', timeout: 20000 })
const head = async (sel) => (await p.locator(sel + ' .day').first().innerText().catch(() => '?')).replace(/\s+/g, ' ').slice(0, 260)
console.log('view-only Monday head:', await head('#vWeek'))
await p.locator('.nav a[data-page="editsched"]').first().click()
await p.waitForSelector('#eWeek .day', { state: 'attached', timeout: 20000 })
console.log('edit Monday head:', await head('#eWeek'))
const btns = await p.locator('#eWeek .day').first().locator('button').allInnerTexts()
console.log('edit Monday buttons:', btns.filter(t => /Publish|AL|Original|Plan/i.test(t)).join(' | '))
await b.close()
