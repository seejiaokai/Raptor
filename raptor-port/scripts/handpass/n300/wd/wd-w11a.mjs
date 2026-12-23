import { K, say, sleep, pressAt, vis, state, topbar, openList, newInput, pressText, fileInput, listRows, allDates } from './wd-lib.mjs'
const s = await K.open('base'); const { page } = s
const stored = t => page.evaluate(t => { let n = 0; for (let i = 0; i < localStorage.length; i++) { const v = localStorage.getItem(localStorage.key(i)) || ''; if (v.includes(t)) n += v.split(t).length - 1 } return n }, t)
const where = async () => JSON.stringify({ ...(await state(s)), rowOpen: await page.evaluate(() => [...document.querySelectorAll('.acc-row.open, .acc-row[aria-expanded=true], .acc-row.on')].map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 40))), ae: await page.evaluate(() => document.activeElement?.textContent?.slice(0, 30)) })
await K.signIn(s, 'ad2')
await K.pick(s, 149); await sleep(1200)
await K.users(s)
// Run B: Add a person unfinished
await pressAt(s, '#accAddOpen', 800)
await K.shot(s, 'w11a-1-addform')
const boxes = await page.evaluate(() => [...document.querySelectorAll('#page-admin input, #page-admin select')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.tagName + '#' + b.id + ' ph=' + (b.placeholder || '')))
say('boxes', JSON.stringify(boxes))
const first = boxes.find(b => /INPUT#(accNew|accAdd|addCall|accCall)/i.test(b)) || boxes.find(b => /ph=.*(callsign)/i.test(b) && !/accFind/.test(b))
say('first', first)
const id = first ? first.match(/#(\S*)/)[1] : null
if (id) { await pressAt(s, '#' + id, 200); await page.keyboard.type('W11Probe', { delay: 20 }) }
say('typed', id ? await page.evaluate(i => document.getElementById(i)?.value, id) : null)
await K.shot(s, 'w11a-2-typed')
// open Saber's row and press Edit on 142
await page.evaluate(() => { const r = [...document.querySelectorAll('.acc-main')].find(e => /^Saber142/.test(e.textContent.trim())); r.setAttribute('data-wds', '1') })
await K.bringAndPress(s, '[data-wds="1"]', 700)
await page.evaluate(() => { const b = [...document.querySelectorAll('button,a')].find(b => b.getBoundingClientRect().width > 1 && /Edit on 142/.test(b.textContent)); if (b) b.setAttribute('data-wde', '1') })
await K.bringAndPress(s, '[data-wde="1"]', 1800)
say('AFTER Run B', await where())
await K.shot(s, 'w11a-3-after-editon-B')
await sleep(1000)
say('settled', await where(), 'stored W11Probe', await stored('W11Probe'))
say('form gone?', JSON.stringify(await page.evaluate(() => !!document.querySelector('#accAddOpen') && getComputedStyle(document.querySelector('#accAddOpen')).display)))
await K.pick(s, 149); await sleep(1200)
await K.users(s)
say('149 people has W11Probe', await page.evaluate(() => /W11Probe/.test(document.getElementById('page-admin').textContent)), 'stored', await stored('W11Probe'))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
