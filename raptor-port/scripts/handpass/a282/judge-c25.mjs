// The walk judge's probe for C25 (chat A282, 5 Dec 26): under `?savefail`, does Give sign-in say "<name> can sign in
// now" for a save the switch refused — and is that older than tonight? The profile opens the app plainly first (so the
// build before tonight, whose first write under the switch could stick, still reaches Admin → Users), then the switch.
//   cd raptor-port && node scripts/handpass/a282/judge-c25.mjs --out <folder> --dist <build>
import * as L from './a282-lib.mjs'
const { row, sleep } = L
L.lot('judge-C25', 'a282 judge-c25 v1')
const p = await L.profile(); const s = await L.win(p)
await L.signIn(s, 'ad9'); await L.signOut(s)
await L.gotoApp(s, '?savefail')
await L.signIn(s, 'ad9')
const n = await L.giveSignIn(s, 'Merlin', 'merlin@mail', 'admin', 'C25j-give-under-switch')
await sleep(1500)
const b = await L.band(s)
await L.shot(s, 'C25j-after')
row('C25j under the switch: the note after Give sign-in, and the band', 'RECORD', { notes: n, band: b })
await L.finish()
