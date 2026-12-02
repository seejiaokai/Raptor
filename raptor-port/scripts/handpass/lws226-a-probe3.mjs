// lws226-a-probe3.mjs — walker A: where the stored leave periods sit (to plant a one-period world for A8a); look only
import * as L from './lws226-a-lib.mjs'
const S = await L.world('desktop', 'probe3')
console.log('version: lws226-a-probe3, port', L.PORT)
await L.signIn(S)
L.note(S, 'keys holding a period name: ' + JSON.stringify(await S.P.evaluate(() => Object.keys(localStorage).filter(k => (localStorage.getItem(k) || '').includes('JAN - DEC 27')).map(k => k + ' (' + localStorage.getItem(k).length + ' chars): ' + localStorage.getItem(k).slice(0, 200)))))
L.note(S, 'idb: ' + JSON.stringify(await S.P.evaluate(async () => (await indexedDB.databases?.())?.map(d => d.name))))
await L.done(S)
