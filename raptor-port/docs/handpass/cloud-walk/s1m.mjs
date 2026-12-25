/* step 1: SC, AVALON, BB on Tuesday, empty line, B 09:00: the crew list against the warning */
import * as L from './act.mjs'
const phone = !!process.env.PHONE, T = (process.env.APP ? "main-" : "") + (phone ? 'p' : 'd') + '1'
const p = await L.open({ phone, webkit: phone }); try {
  L.log(`== step 1 ${phone ? 'phone' : 'desktop'} browser ${p.ver}`)
  await L.board(p, 1)
  const g = await L.addWave(p, 1, 'sc')
  L.log('SC PM line', await L.setLine(p, 1, g, 1, { br: '0900' }))
  const r = await L.arm(p, L.seat(1, g, 1, 0, 'w')); L.log('rear seat, struck by rest:', r.filter(x => /crew rest/.test(x.title)).map(x => x.title))
  const wso = r.find(x => /not clear until 1/.test(x.title) && !['pump', 'stiff', 'casper'].includes(x.id))
  await L.trySeat(p, T + 'a-main-front-piston', L.seat(1, g, 1, 0, 'p'), 'pump')
  await L.trySeat(p, T + 'b-main-front-saber', L.seat(1, g, 1, 0, 'p'), 'stiff')
  await L.trySeat(p, T + 'c-main-rear-piston', L.seat(1, g, 1, 0, 'w'), 'pump')
  if (wso) await L.trySeat(p, T + 'd-main-rear-wso', L.seat(1, g, 1, 0, 'w'), wso.id)
  await L.trySeat(p, T + 'e-spare-front', L.seat(1, g, 1, 2, 'p'), 'stiff')
  for (const k of ['avalon', 'bb']) {
    const h = await L.addWave(p, 1, k)
    L.log(k, await L.setLine(p, 1, h, 0, { to: '1300', ld: '1900', br: '0900' }))
    await L.trySeat(p, `${T}f-${k}-front`, L.seat(1, h, 0, 0, 'p'), 'stiff')
    await L.trySeat(p, `${T}g-${k}-rear`, L.seat(1, h, 0, 0, 'w'), wso ? wso.id : 'pump')
  }
  L.log('page errors', p.errs)
} catch (e) { L.log('ERR ' + e.message.slice(0, 300)); await L.pic(p, T + '-err') } finally { await L.closeAll() }
