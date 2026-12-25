import { readFileSync, writeFileSync } from 'node:fs'
const f = 'D:/raptor-work/595/walks/2026-12-25-fixes-2/f2-base.mjs'
let t = readFileSync(f, 'utf8')
const sub = (a, b) => { if (!t.includes(a)) { console.log('MISSING', a.slice(0, 60)); return } t = t.replace(a, () => b) }
const on = "x => window.CURPAGE ? window.CURPAGE === x : !!document.querySelector('#page-' + x)?.getClientRects().length"
sub("if (await p.evaluate(x => window.CURPAGE === x, page)) return", `if (await p.evaluate(${on}, page)) return`)
sub("await p.waitForFunction(x => window.CURPAGE === x, page); await sleep(450)", `await p.waitForFunction(${on}, page); await sleep(450)`)
writeFileSync(f, t); console.log('patched')
