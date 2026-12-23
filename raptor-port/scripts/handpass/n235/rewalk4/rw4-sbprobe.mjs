// rw4-sbprobe v2 - his PC with its scrollbar shown (rw4-pcsb): the thumb's place at the foot, and a drag of it by the
// mouse - does it move the page with no wheel or key event, and does Users still fit as walked (the four jumps)?
import { signIn, users, say, J, settle, sleep, toFoot, assertWhole, done, shot } from '../d/d-lib.mjs'
import { openSB, closeSB, thumb, dragThumb } from './rw4-pcsb.mjs'
import { rec4Start, rec4Stop, rec4Sum, heads } from './rw4-rec.mjs'
const s = await openSB('jump142'); const P = s.page
await signIn(s, 'ad2'); await users(s); await assertWhole(s)
await toFoot(s); await sleep(300)
say('heads at foot', J(await heads(P)), 'thumb', J(await thumb(P)))
await shot(s, 'new-S2-sbprobe-foot')
await rec4Start(P)
await dragThumb(P, -60)
await settle(s)
say('after drag', J(rec4Sum(await rec4Stop(P))))
say('errs', J(s.errs))
await done(s); await closeSB()
