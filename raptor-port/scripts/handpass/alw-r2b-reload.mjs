/* [AL-LOOK] walker B (r2b): what a saved world shows when reopened — a lead check (the reload in P1 and the phone reopen
   both waited 30s for the week). Opens the S3 state saved by alw-r2b-req.mjs in Chromium, waits, pictures, reads. */
import * as L from './alw-lib.mjs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const { b, p } = await L.world(process.env.ALW_SIZE || 'D', path.join(SCR, 'r2b-state-S3-D.json'))
await p.goto(L.URL_); await L.wait(p, 8000)
L.log('page', JSON.stringify(await p.evaluate(() => ({ cur: window.CURPAGE, luser: !!document.querySelector('#luser'), eDays: document.querySelectorAll('#eWeek .day').length, vDays: document.querySelectorAll('#vWeek .day').length, text: document.body.innerText.slice(0, 300), keys: Object.keys(localStorage).length }))))
L.log('pic', await L.pic(p, 'reopen-8s'))
if (await p.locator('#luser').count()) { await p.fill('#luser', 'ad'); await p.fill('#lpass', 'a'); await p.click('#loginForm button[type=submit]'); await L.wait(p, 8000)
  L.log('after sign-in', JSON.stringify(await p.evaluate(() => ({ cur: window.CURPAGE, eDays: document.querySelectorAll('#eWeek .day').length, vDays: document.querySelectorAll('#vWeek .day').length, text: document.body.innerText.slice(0, 300) }))))
  L.log('pic', await L.pic(p, 'reopen-after-signin')) }
L.log('errors', JSON.stringify(p.errs))
await b.close()
