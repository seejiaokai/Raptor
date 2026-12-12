import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad')
await K.users(s)
const sel = await K.rowSel(s, 'Zulu'); await K.bringAndPress(s, sel, 800)
const mark = async (re, tag) => page.evaluate(([re, tag]) => { const b = [...document.querySelectorAll('#page-admin button')].find(b => new RegExp(re).test(b.textContent.trim()) && b.getBoundingClientRect().width > 1); if (!b) return false; b.setAttribute('data-we', tag); return true }, [re, tag])
say('archive btn', await mark('^Archive$', 'arch'))
await K.bringAndPress(s, '[data-we="arch"]', 900)
say('after archive press', J(await page.evaluate(() => [...document.querySelectorAll('#page-admin button, .modal button')].filter(b => b.getBoundingClientRect().width > 1 && /archive|confirm|yes|cancel|restore/i.test(b.textContent)).map(b => (b.id || '') + ' ' + b.textContent.trim().slice(0, 30)))))
await K.shot(s, 'we-w26e-1-archive-press')
say('state', J(await state(s)), 'people', await page.evaluate(() => document.getElementById('accPeopleHead')?.textContent.trim()))
say('archived anywhere', J(await page.evaluate(() => [...document.querySelectorAll('#page-admin *')].filter(b => b.children.length === 0 && /rchiv/i.test(b.textContent) && b.getBoundingClientRect().height > 1).map(b => (b.id || b.className.toString().slice(0, 20)) + ':' + b.textContent.trim().slice(0, 40)).slice(0, 10))))
await K.shot(s, 'we-w26e-2-after')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
