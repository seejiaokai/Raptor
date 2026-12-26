// g2-probe1 v1: Saber on Users 142 - the people and an open row's controls
import { mk, done, closeAll, signIn, users, rowTap, map, compact, openRow, say, J, shot, sleep, vis } from './g2-lib.mjs'
say('g2-probe1 v1')
const s = await mk()
await signIn(s, 'saber'); await users(s); await sleep(800)
const m = await map(s); say('142:', compact(m))
say(J(m.toks))
const pid = await rowTap(s, 'Hunter'); await sleep(600)
say('open', J(await openRow(s)))
await shot(s, 'probe1-hunter-open')
await closeAll()
