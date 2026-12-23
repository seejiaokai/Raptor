// wc-probe4 v1 (walker C, chat 357) — WC3(b) attempt 1: can Edit Schedule reach a weekend in a year no leave period covers (2028 or 2025)?
import * as L from './rc-lib.mjs'
const { A, TT, sleep, say, press, shot, shown } = L
console.log('wc-probe4 v1')
A.lot('probe4-d', 'wc-probe4 v1')
const s = await L.newRun({ ...A.DESK }); await A.signIn(s, 'ad')
await L.goTo(s, 'editsched'); await sleep(1500); await shot(s, 'p4-01-editsched')
say('  controls', JSON.stringify(await s.page.evaluate(() => [...document.querySelectorAll('button, input, select')].filter(e => e.getBoundingClientRect().width > 1 && e.getBoundingClientRect().top < 230).map(e => (e.id || e.dataset.testid || e.className.toString().slice(0, 20)) + ':' + (e.textContent || e.value || e.title || '').trim().slice(0, 20)).slice(0, 60))))
say('  week heading', await s.page.evaluate(() => (document.querySelector('#weekLabel, #wkLabel, .wk-label, #weekRange')?.textContent || document.body.innerText.slice(0, 300)).replace(/\s+/g, ' ')))
await A.finish()
