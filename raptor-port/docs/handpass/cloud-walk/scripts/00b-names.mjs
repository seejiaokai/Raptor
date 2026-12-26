// The crew list's names and how an In-time line is drawn and edited on the board.
import { launch, open, go, sleep } from './lib.mjs'
const b = await launch(); const p = await open(b, { w: 1536, h: 860 }); p.setDefaultTimeout(4000)
await go(p, 'editsched'); await p.evaluate(() => window.openScheduler(2)); await sleep(500)
console.log(await p.$$eval('#sbRoster [data-person]', es => es.map(e => e.dataset.person + '=' + e.innerText.replace(/[^A-Za-z]+/g, ' ')).join(', ')))
const show = () => p.evaluate(() => { const w = document.createTreeWalker(document.querySelector('#sbBoard'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/FIRST WAVE/.test(n.data)) { let e = n.parentElement; e = [...document.querySelectorAll('#sbBoard *')].filter(x => /IN TIME \+/.test(x.textContent)).at(-1).parentElement; return e.outerHTML.slice(0, 900) } })
console.log(await show())
await b.close()
