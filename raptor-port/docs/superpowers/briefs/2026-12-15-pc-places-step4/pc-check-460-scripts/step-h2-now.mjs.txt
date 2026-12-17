import { light, status, note, wait } from './trial.mjs'
const c = 'H2'
await status('B', c, 'st-now-launcher-dead')
const l = light('B', c, 'h2-light-now', 3, { quiet: true })
await wait(20000)
note(c, `light job 20 s after asking, command still running: ${l.out.filter(x => /WAIT|START/.test(x)).map(x => x.slice(0, 160)).join(' / ') || 'nothing printed yet'}`)
await status('B', c, 'st-now-2')
const r = await l
note(c, `light job: exit ${r.code}; ${r.out.filter(x => /START|END/.test(x)).map(x => x.slice(0, 80)).join(' / ')}`)
