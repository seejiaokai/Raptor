import * as K from '../kr-d-lib.mjs'
import { observe, tagBtn } from './wb-lib.mjs'
const { say, sleep, pressAt, vis } = K
const J = x => JSON.stringify(x)
const s = await K.open('base', { path: '/?savefail' })
await K.signIn(s, 'ad2')
const { page } = s
await pressAt(s, '#roleBadge', 1500)
say('member view', J({ badge: (await observe(page)).badge, band: (await observe(page)).band.length }))
await K.go(s, 'inputs'); await sleep(800)
await pressAt(s, await tagBtn(page, '^List$', 'list'), 800)
await pressAt(s, '#inNew', 900)
await pressAt(s, await tagBtn(page, '^14$', 'd14'), 400)
await pressAt(s, '#inpEditRmk', 200); await page.keyboard.type('wb back', { delay: 20 })
await pressAt(s, await tagBtn(page, '^Add$', 'add'), 1500)
if (await vis(s, 'button:has-text("No document")').count()) await pressAt(s, await tagBtn(page, '^No document$', 'nodoc'), 1800)
say('Not saved', J((await observe(page)).band))
await pressAt(s, '#roleBadge', 1600)
const o = await observe(page)
const t = await page.evaluate(() => { const t = document.getElementById('toastEl'); const r = t.getBoundingClientRect(); return { text: t.textContent.replace(/\s+/g, ' ').trim(), box: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] } })
say('badge back', J({ badge: o.badge, unit: o.unit, t, retryTop: o.retry.map(r => r.top), focus: o.focus }))
await K.shot(s, 'w34m-badge-back')
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
