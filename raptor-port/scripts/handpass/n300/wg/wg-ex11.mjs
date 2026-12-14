import * as W from './wg-lib2.mjs'
const { say, sleep, pressAt } = W
const s = await W.open('base'); const { page } = s
await W.openTracker(s)
await pressAt(s, '#fileMenuBtn', 700)
await W.shot(s, 'ex11-file')
say('menu', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#page-tracker button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.y > 95 && r.y < 400 && r.x > 700 && r.x < 1100 }).map(b => (b.id ? '#' + b.id : '') + '|' + b.textContent.trim().slice(0, 30)))))
const dl = page.waitForEvent('download', { timeout: 6000 }).catch(() => null)
await W.pressText(s, /^Export/, 'button', 900)
await W.shot(s, 'ex11-export')
await W.state(s, 'after export press')
say('dlg', await page.evaluate(() => (document.getElementById('dlgModal')?.textContent || '').replace(/\s+/g, ' ').slice(0, 300)))
say('buttons', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#dlgModal button, #dlgModal input, #dlgModal label')].map(b => b.tagName + '|' + (b.id || '') + '|' + (b.textContent || b.value).trim().slice(0, 40)))))
await W.done(s); await W.closeAll()
