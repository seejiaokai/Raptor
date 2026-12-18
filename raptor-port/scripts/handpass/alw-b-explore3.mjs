/* walker B — exploration 3: the Inputs page as the member — a tap on a day, what opens (nothing saved) */
import * as L from './alw-lib.mjs'
const { b, p } = await L.world('D')
await L.signIn(p, 'us', 'us')
await L.go(p, 'inputs')
const form = () => p.evaluate(() => [...document.querySelectorAll('input, select, textarea, button')].filter(e => e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().y > 0).map(e => e.tagName + '#' + (e.id || '') + '.' + String(e.className).split(' ')[0] + '[' + (e.getAttribute('placeholder') || e.getAttribute('aria-label') || e.name || '') + ']=' + (e.tagName === 'SELECT' ? e.value + '{' + [...e.options].map(o => o.value).join('/') + '}' : (e.value || e.innerText || '').trim().slice(0, 20)) + ' ' + [...e.attributes].filter(a => a.name.startsWith('data-')).map(a => a.name + '=' + a.value).join(',')).filter(s => !/icday|data-page|data-wk/.test(s)).join(' | '))
await p.click('[data-icday="2026-07-14"]'); await L.wait(p, 900)
await L.pic(p, 'x3-day-tap')
L.log("after tap", await form())
await p.click("#icPopAdd"); await L.wait(p, 900); await L.pic(p, "x3-new-input"); L.log("NEW FORM", await form())
L.log('errors', p.errs)
await b.close()
