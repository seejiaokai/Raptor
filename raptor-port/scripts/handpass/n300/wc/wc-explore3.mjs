import * as K from '../kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
say('wc-explore3 v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'us9')
say('osprey', await page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.trim(), page: window.CURPAGE, nav: [...document.querySelectorAll('#topnav a')].map(a => a.dataset.page) })))
await K.go(s, 'inputs'); await sleep(700)
const lst = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'List'); if (!b) return false; b.setAttribute('data-hp', 'list'); return true })
if (lst) await pressAt(s, 'button[data-hp="list"]', 800)
const add = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\+\s*Input/.test(b.textContent.trim())); if (!b) return false; b.setAttribute('data-hp', 'add'); return true })
say('add', add)
if (add) await pressAt(s, 'button[data-hp="add"]', 900)
await K.shot(s, 'x3-window')
say('fields', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('input,textarea,select,button')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.left > 300 && r.left < 1300 }).map(b => b.tagName[0] + (b.id ? '#' + b.id : '') + '[' + (b.type || '') + ']' + (b.value || b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 25)))))
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
