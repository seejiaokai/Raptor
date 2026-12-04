/* [AL-LOOK] r3 walker A — explore: CX controls on the board for a request-derived ground row. */
import * as A from './alw-r3a-lib.mjs'
const L = A.L
console.log('alw-r3a-explore10 v1')
const { b, p } = await L.world('D')
await A.stage(p, 0)
await L.openBoard(p, 0); await L.wait(p, 700)
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#schedBoard button, #schedBoard [data-grcx], #schedBoard .cxb')].filter(e => e.getBoundingClientRect().width > 0 && /cx|cancel|info|flag/i.test(e.textContent + e.title + [...e.attributes].map(a => a.name).join(' '))).slice(0, 14).map(e => [e.tagName, String(e.className).slice(0, 30), e.textContent.trim().slice(0, 20), e.title.slice(0, 60), [...e.attributes].map(a => a.name).filter(n => n.startsWith('data-')).join(',')]))))
console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('#schedBoard .gr-frominput, #schedBoard [data-grrow], #schedBoard .sbg')].slice(0, 3).map(e => e.outerHTML.slice(0, 900)))))
await L.pic(p, 'x10-board')
await b.close()
