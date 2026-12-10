import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2'); await K.go(s, 'inputs'); await sleep(800)
await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'List'); b.setAttribute('data-hp', 'list') })
await pressAt(s, 'button[data-hp="list"]', 800)
await pressAt(s, '#inNew', 900)
await K.shot(s, 'x1-window')
const dump = await page.evaluate(() => [...document.querySelectorAll('input,select,textarea,button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.tagName + (b.id ? '#' + b.id : '') + ' [' + (b.type || '') + '] ' + (b.textContent || b.value || b.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 30))))
say(dump.join('\n'))
await K.done(s); await K.closeAll()
