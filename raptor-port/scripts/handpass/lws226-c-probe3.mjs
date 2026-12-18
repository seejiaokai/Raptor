// lws226-c-probe3.mjs — walker C: a probe of Admin → Users (C12b) and Edit Schedule's Unavailable list (C11), before their script
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'probe3'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, C, T, sleep, note, shot } = X
console.log('version: lws226-c-probe3 1, port', L.PORT)
const S = await L.world('desktop', 'Cr')
const P = S.P
await X.prove(S)
await L.signIn(S)
await B.file(S, { type: 'LL', person: R, iso: '2026-12-01', span: 'custom', start: '09:00', end: '13:00' })
note(S, 'pages: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('nav a, nav button, header button, header a')].filter(e => e.getBoundingClientRect().width).map(e => (e.id || '') + '=' + e.textContent.trim()).slice(0, 30))))
await P.locator('text=Edit Schedule').first().click(); await sleep(1500)
note(S, 'edit schedule: ' + JSON.stringify(await P.evaluate(() => { const hits = [...document.querySelectorAll('*')].filter(e => !e.children.length && e.getBoundingClientRect().width && /Ranger|Unavailable|UNAVAILABLE/.test(e.textContent)).slice(0, 15).map(e => { let p = e; for (let i = 0; i < 3 && p.parentElement; i++) p = p.parentElement; return (p.id || p.className.toString().slice(0, 30)) + ': ' + p.innerText.replace(/\s+/g, ' ').slice(0, 150) }); return { heading: document.querySelector('h1,h2,.wk-title')?.textContent, hits } })))
await shot(S, 'edit-schedule')
await P.locator('text=Admin').first().click(); await sleep(1200)
note(S, 'admin: ' + JSON.stringify(await P.evaluate(() => [...document.querySelectorAll('button, a, [role=tab]')].filter(e => e.getBoundingClientRect().width && e.textContent.trim().length < 30).map(e => (e.id || e.dataset.testid || '') + '=' + e.textContent.trim()).slice(0, 60))))
await shot(S, 'admin')
await L.done(S)
L.summary()
