// g2-inprobe v2: Kestrel's Medical tab - find the way to file a medical input
import { mk, done, closeAll, signIn, go, hit, vis, sleep, say, J, shot, W } from './g2-lib.mjs'
say('g2-inprobe v2')
const s = await mk({ state: W('g2') })
await signIn(s, 'kestrel'); await go(s, 'inputs'); await sleep(800)
await hit(s, '#inMedBtn', 900)
await shot(s, 'inprobe-medical')
const q = () => s.page.evaluate(() => [...document.querySelectorAll('#page-inputs button, #page-inputs select, #page-inputs input, #page-inputs textarea')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.tagName + '#' + (e.id || '') + '|' + (e.dataset.testid || '') + '|' + (e.textContent || '').trim().slice(0, 25) + '|' + (e.placeholder || '')))
say(J(await q()))
await hit(s, '#medNew', 900); await shot(s, 'inprobe-medform')
say(J(await s.page.evaluate(() => [...document.querySelectorAll('button, select, input, textarea')].filter(e => e.getBoundingClientRect().width > 1 && !e.closest('#topnav')).map(e => e.tagName + '#' + (e.id || '') + '|' + (e.dataset.testid || '') + '|' + (e.textContent || '').trim().slice(0, 25) + '|' + (e.placeholder || '') + '|' + (e.type || '')))))
await closeAll()
