import { say, sleep, pressAt, press, K, state } from './wc-lib.mjs'
say('wc-explore9b v1')
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad9')
await K.go(s, 'inputs'); await sleep(900)
const dump = () => page.evaluate(() => [...document.querySelectorAll('button,input,select')].filter(b => { const r = b.getBoundingClientRect(); return r.width > 1 && r.top > 55 }).map(b => b.tagName[0] + (b.id ? '#' + b.id : '') + (b.dataset.testid ? '@' + b.dataset.testid : '') + ':' + (b.value || b.getAttribute('aria-label') || b.textContent.replace(/\s+/g, ' ').trim()).slice(0, 28)).slice(0, 60))
say('inputs', JSON.stringify(await dump()))
const g = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getBoundingClientRect().width > 1 && b.getBoundingClientRect().left > 1400 && b.getBoundingClientRect().top > 60 && b.getBoundingClientRect().top < 130); if (!b) return null; b.setAttribute('data-wc', 'gear'); return b.id + b.textContent })
say('gear', g)
if (g !== null) await pressAt(s, '[data-wc="gear"]', 900)
await K.shot(s, 'x9-gear')
say('after gear', JSON.stringify(await dump()))
await K.done(s); await K.closeAll()
