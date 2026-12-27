// rw4-probe v1 - where each heading stands against the stopping line at the foot and the top, his PC (D lib) and his
// iPhone (P lib, RW_DEV=phone), Hunter on jump142; and the seeded demo (no world) as Saber - the rows Users lists.
const DEV = process.env.RW_DEV || 'pc'
const L = DEV === 'phone' ? await import('../p/p-lib.mjs') : await import('../d/d-lib.mjs')
import { heads } from './rw4-rec.mjs'
const { open, signIn, users, say, J, closeAll, done, settle, sleep, toFoot, toTop, assertWhole, map, compact } = L
say('rw4-probe v1', DEV)
const s = await open('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
say('top', J(await heads(P)))
await toFoot(s); await sleep(300)
say('foot', J(await heads(P)))
say('errs', J(s.errs))
await done(s)
const d = await open(null); const Q = d.page
await signIn(d, 'ad'); await users(d)
say('demo map', compact(await map(d)))
say('demo errs', J(d.errs))
await done(d); await closeAll()
