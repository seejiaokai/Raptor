// wd-wd1x v2 — exploration for WD1: how a fresh event is made and where its Move is
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown, row } = L
console.log('wd-wd1x v2')
const sheetBtns = s => s.page.evaluate(() => { const w = [...document.querySelectorAll('[data-testid$="-sheet"],.floatwin')].filter(b => b.getBoundingClientRect().width > 1); const out = []; for (const x of w) for (const b of x.querySelectorAll('button,input,[data-testid]')) if (b.getBoundingClientRect().width > 1) out.push((b.dataset.testid || b.id || '') + '|' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 20)); return out.slice(0, 70) })
const size = process.argv.includes('--phone') ? A.PHONE : { ...A.DESK }
const d = size.touch ? 'p' : 'd'
A.lot(`wd1x-${d}`, 'wd-wd1x v2')
const s = await L.newRun(size); await A.signIn(s, 'ad')
await L.toBal(s, null); await L.searchOpen(s); await A.typeIn(s, TT('bal-search'), 'Reaper'); await sleep(500)
await press(s, TT('settings-open'), null, 700)
await press(s, TT('settings-events'), null, 900)
await press(s, TT('events-add'), null, 900)
await A.typeIn(s, TT('event-text'), 'Walk event'); await sleep(300)
say('sheet', JSON.stringify(await sheetBtns(s)))
// pick the 17th
const pk = await s.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === '17' && e.getBoundingClientRect().width > 1); if (b) { b.setAttribute('data-wdpick', '1'); return true } return false })
say('pick17', pk)
await press(s, '[data-wdpick="1"]', `${d}-x-04-picked`, 600)
say('sheet2', JSON.stringify(await sheetBtns(s)))
await press(s, TT('event-apply'), `${d}-x-05-applied`, 1000)
say('after apply', JSON.stringify(await L.snap(s)), JSON.stringify(await sheetBtns(s)))
await press(s, '[data-testid="evline-0-2026-12-17"]', `${d}-x-06-line`, 900)
say('after line', JSON.stringify(await L.snap(s)), JSON.stringify(await sheetBtns(s)))
await press(s, TT('event-move'), `${d}-x-07-move`, 1000)
say('after move', JSON.stringify(await L.snap(s)), JSON.stringify(await sheetBtns(s)), JSON.stringify(await s.page.evaluate(() => document.body.innerText.match(/Tap a day[^\n]*/)?.[0] || null)))
await A.finish()
