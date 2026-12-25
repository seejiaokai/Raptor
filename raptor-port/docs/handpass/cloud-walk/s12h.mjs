/* step 12: the WHOLE crew list of a standby seat, nothing typed and B typed, on both builds: only the crew-rest reasons may differ */
import * as L from './act.mjs'
const M = process.env.APP ? 'main-' : ''
await L.run('step 12 the whole list', async (p, T) => {
  await L.board(p, 1)
  for (const [k, f, b] of [['sc', 1, '0900'], ['avalon', 0, '1500'], ['bb', 0, '0900']]) {
    const g = await L.addWave(p, 1, k)
    for (const v of ['', b]) {
      if (v) await L.setLine(p, 1, g, f, { br: v })
      for (const s of ['p', 'w']) { const r = await L.arm(p, L.seat(1, g, f, 0, s)); L.log(`${k} B “${v}” seat ${s}: ${r.length} in the list`); for (const x of r) L.log(`   ${x.title} [${x.cls.replace(' haswhy', '').replace('rpuck', '').trim()}]`); await L.pic(p, `${T}12h-${M}${k}-${v || 'none'}-${s}`) }
    }
  }
})
