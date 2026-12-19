import { node, walk, status, note, census, listeners, kill, wait, bg, S, R } from './trial.mjs'
const c = 'X'
// (a) abrupt exit with a browser open
const a = await walk('A', c, 'x1a-abrupt', ['D', 'abrupt', '8'], { WALK_BROWSERS: 1 })
note(c, `(a) exit ${a.code}; last lines: ${a.out.slice(-3).join(' | ')}`)
census(c, 'after (a)'); await status('A', c, 'st-a')
// (b) a throw walk started without the preload
const b = await node('A', c, 'x1b-throw-nopreload', [`${S}/walk.mjs`, 'D', 'throw', '3'], { extra: { WALK_PORT: 'auto', WALK_BROWSERS: 1 } })
note(c, `(b) exit ${b.code}; last lines: ${b.out.slice(-3).join(' | ')}`)
census(c, 'after (b)'); await status('A', c, 'st-b')
// (c) a long WebKit walk, its driver hard-killed after the refresh
const cw = walk('B', c, 'x1c-killed', ['P', 'finish', '180'], { WALK_BROWSERS: 1 })
await wait(5000); await status('B', c, 'st-c5', true)
await wait(65000); await status('B', c, 'st-c70', true)
census(c, 'before kill (c)')
note(c, `(c) killing driver ${cw.pid} (driver only): ${kill(cw.pid)}`)
const r = await cw
note(c, `(c) killed walk exit ${r.code} ${r.sig || ''}; last lines: ${r.out.slice(-2).join(' | ')}`)
await wait(2000); census(c, 'after kill (c)'); listeners(c, 'after kill (c)')
await status('B', c, 'st-after-kill')
// the queued heavy, left running behind the three expiring bookings
bg('B', c, 'x1-queued-heavy', process.execPath, ['scripts/gatelock.mjs', 'exec', 'pcB — queued heavy', '--', process.execPath, `${S}/tick.mjs`, 'queued', '10', '0'])
await wait(5000)
await status('B', c, 'st-queued')
note(c, 'X1 done')
