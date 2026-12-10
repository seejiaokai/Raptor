import * as K from '../kr-d-lib.mjs'
import * as W from './wf-lib.mjs'
const { say, sleep, pressAt } = K
let s, page
const obs = async n => say(n, JSON.stringify(await W.state(s)))
const q = () => page.evaluate(() => !!document.querySelector('[data-testid="oil-yes"]') && document.querySelector('[data-testid="oil-yes"]').getBoundingClientRect().width > 1)
const win = () => page.evaluate(() => !![...document.querySelectorAll('#inpEditSave')].find(e => e.getBoundingClientRect().width > 1))
s = await K.open('base'); page = s.page; await K.signIn(s, 'ad')
await K.go(s, 'inputs'); await sleep(1200); await W.pressText(s, '^List$', 900); await pressAt(s, '#inNew', 900)
await pressAt(s, '#inpEditType', 300); await page.keyboard.type('Tra'); await page.keyboard.press('Enter'); await sleep(500)
await pressAt(s, '[data-testid="inpEdCal-day-2026-07-18"]', 400)
await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('W30 oil question', { delay: 15 })
await pressAt(s, '#inpEditSave', 1200); say('question up', await q()); await K.shot(s, 'w30-d-c1-question-up')
await pressAt(s, '#sqnMenuBtn', 1200); await obs('after 1st bar press: oilQ=' + await q() + ' window=' + await win()); await K.shot(s, 'w30-d-c2-after-1st-press')
await K.pick(s, 149); await sleep(1800); await obs('after pick 149: oilQ=' + await q() + ' window=' + await win()); await K.shot(s, 'w30-d-c3-after-pick')
say('149 page text', await page.evaluate(() => document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(0, 120)))
await K.pick(s, 142); await sleep(1800); await obs('back on 142: window=' + await win())
await K.go(s, 'inputs'); await sleep(800); await W.pressText(s, '^List$', 700); await sleep(600)
say('142 list text', await page.evaluate(() => [...document.querySelectorAll('#page-inputs')].map(e => e.textContent.replace(/\s+/g, ' ')).join('').match(/No inputs[^.]*\./)?.[0] || 'list not empty: ' + document.querySelector('#page-inputs')?.textContent.replace(/\s+/g, ' ').slice(-200)))
await K.shot(s, 'w30-d-c4-142list')
// all dates
say('stored inputs in localStorage mentioning W30', await page.evaluate(() => { let n = 0; for (let i = 0; i < localStorage.length; i++) if ((localStorage.getItem(localStorage.key(i)) || '').includes('W30 oil question')) n++; return n }))
say('errs', JSON.stringify(s.errs)); await K.done(s); await K.closeAll()
