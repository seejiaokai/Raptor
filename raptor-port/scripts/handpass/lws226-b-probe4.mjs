// lws226-b-probe4.mjs — walker B: every man's Balances row (LVE, pending, OIL, the other kinds), the people records'
// SANS / posting fields, the OIL tab's first lines (look only)
import path from 'node:path'
process.env.OUT ||= path.resolve('docs/img/handpass/2026-12-01-lw-small-226/b/probe4')
const B = await import('./lws226-b-lib.mjs')
const { L, T, sleep } = B
console.log('version: lws226-b-probe4 1')
const S = await L.world('desktop', 'probe4')
const P = S.P
await L.signIn(S)
L.note(S, 'PEOPLE sample: ' + JSON.stringify(await P.evaluate(() => Object.entries(window.PEOPLE).slice(0, 3))))
L.note(S, 'PEOPLE with sans/post: ' + JSON.stringify(await P.evaluate(() => Object.entries(window.PEOPLE).filter(([k, v]) => /sans|post|out/i.test(JSON.stringify(v))).map(([k, v]) => k + ':' + JSON.stringify(v).slice(0, 200)).slice(0, 20))))
L.note(S, 'globals with post: ' + JSON.stringify(await P.evaluate(() => Object.keys(window).filter(k => /post|sans|move/i.test(k)).slice(0, 20))))
L.note(S, 'storage keys: ' + JSON.stringify(await P.evaluate(() => Object.keys(localStorage).filter(k => /post|sans|person|people/i.test(k)).slice(0, 30))))
await P.locator(T('lw-tab-balances')).click(); await sleep(600)
L.note(S, 'bal head testids: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('[data-testid="bal-row-bane"] *')].filter(e => e.dataset.testid).map(e => e.dataset.testid + '<' + e.tagName + '>' + (e.value ?? e.textContent.trim()).slice(0, 10)))))
const rows = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="bal-row-"]')].map(r => r.dataset.testid.slice(8) + ': ' + [...r.querySelectorAll('td, input, span, button')].filter(e => e.getBoundingClientRect().width > 1 && (e.tagName === 'INPUT' || !e.children.length)).map(e => e.tagName === 'INPUT' ? e.value : e.textContent.trim()).filter(Boolean).join(' | ')))
for (const r of rows) console.log('  ' + r)
const tabs = await P.evaluate(() => [...document.querySelectorAll('[data-testid^="lw-tab-"]')].map(t => t.dataset.testid))
L.note(S, 'tabs ' + JSON.stringify(tabs))
await L.done(S)
