// n300 host-probe v1 (6 Dec 26) - the host's short walk on the drivers before the walkers start: Hunter on 142's Inputs,
// "+ Input" opened and remarks typed, then the top bar's pick of 149. Reads what is drawn; changes nothing by code.
import * as K from './kr-d-lib.mjs'
const { say, sleep, pressAt, vis } = K
say('host-probe v1')
const s = await K.open('base')
const { page } = s
await K.signIn(s, 'ad2')
await K.go(s, 'inputs'); await sleep(800)
// v2: the "+ Input" button is on the List view, not the calendar
const lst = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.textContent.trim() === 'List'); if (!b) return null; b.setAttribute('data-hp', 'list'); return true })
if (lst) await pressAt(s, 'button[data-hp="list"]', 800)
const btns = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)).filter(t => /input|\+/i.test(t)).slice(0, 20))
say('buttons', JSON.stringify(btns))
const add = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && /^\+\s*Input/.test(b.textContent.trim())); if (!b) return null; b.setAttribute('data-hp', 'add'); return true })
if (add) await pressAt(s, 'button[data-hp="add"]', 900)
const boxes = await page.evaluate(() => [...document.querySelectorAll('textarea, input[type=text], input:not([type])')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id ? '#' + b.id : b.className) + ' ph=' + (b.placeholder || '')).slice(0, 15))
say('boxes', JSON.stringify(boxes))
await K.shot(s, 'probe-1-window')
// v3: the remarks box is #inpEditRmk (an input)
const rm = (await vis(s, '#inpEditRmk').count()) ? '#inpEditRmk' : null
say('remarks box', rm)
if (rm) { await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('Dentist W9 probe', { delay: 20 }) }
say('typed value', await page.evaluate(() => document.querySelector('#inpEditRmk')?.value))
await K.shot(s, 'probe-2-typed')
await K.pick(s, 149)
await sleep(1200)
const after = await page.evaluate(() => ({ unit: document.querySelector('#sqnMenuBtn')?.textContent.replace(/\s+/g, ' ').trim(), page: window.CURPAGE, rm: [...document.querySelectorAll('#inpEditRmk')].filter(b => b.getBoundingClientRect().width > 1).map(t => t.value), toast: (document.getElementById('toastEl')?.textContent || '').trim(), focus: document.activeElement?.tagName + '#' + (document.activeElement?.id || '') }))
say('after pick 149', JSON.stringify(after))
await K.shot(s, 'probe-3-after-pick')
say('errs', JSON.stringify(s.errs))
await K.done(s); await K.closeAll()
