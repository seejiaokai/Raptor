// P0: prove the press helpers on a tick --tree 2: Ctrl-C stops parent and children; the window
// close does too. A real press of Ctrl-C on a Node program with no handler exits it.
import { inConsole, ps1, wait, note, lastTick, exitOf, census, S, read } from './trial.mjs'
const c = 'p0-proof'
// 1. Ctrl-C
const a = await inConsole('A', c, 'ctrlc', process.execPath, [`${S}/tick.mjs`, 'ctrlc', '60', '0', '--tree', '2'])
await wait(4000)
census(c, 'before ctrl-c')
const sentAt = Date.now()
note(c, 'ctrlc.ps1: ' + ps1('ctrlc.ps1', a.child))
await wait(3000)
const last = lastTick(c, 'ctrlc')
note(c, `last tick ${last ? (last - sentAt) + ' ms after the press' : 'none'}; exit ${exitOf(a.log)}`)
await wait(1500)
census(c, 'after ctrl-c')
// 2. Window close
const b = await inConsole('A', c, 'close', process.execPath, [`${S}/tick.mjs`, 'close', '60', '0', '--tree', '2'])
await wait(4000)
const closedAt = Date.now()
note(c, 'closewin.ps1: ' + ps1('closewin.ps1', b.wrapper))
await wait(7000)
const last2 = lastTick(c, 'close')
note(c, `last tick ${last2 ? (last2 - closedAt) + ' ms after the close' : 'none'}; log tail: ${(read(b.log) || '').trim().split('\n').slice(-2).join(' | ')}`)
census(c, 'after close')
