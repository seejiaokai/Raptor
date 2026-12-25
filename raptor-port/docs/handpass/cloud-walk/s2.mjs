/* steps 2 to 5: R alone, R with B, the minute's edge, somebody already on the line, B later than START, B cleared or TBC, Undo and Redo */
import * as L from './act.mjs'
await L.run('steps 2-5', async (p, T) => {
  await L.board(p, 1)
  const g = await L.addWave(p, 1, 'sc'), S = L.seat(1, g, 1, 0, 'p')
  const set = async o => L.log('  line PM', await L.setLine(p, 1, g, 1, o))
  /* step 2 */
  await set({ rl: '0900' }); await L.trySeat(p, T + '2a-R0900-alone', S, 'stiff')
  await set({ rl: '0900', br: '1200' }); await L.trySeat(p, T + '2b-R0900-B1200', S, 'stiff')
  await set({ rl: '1200', br: '0900' }); await L.trySeat(p, T + '2c-R1200-B0900', S, 'stiff')
  await set({ rl: '1200', br: '1130' }); await L.trySeat(p, T + '2d-R1200-B1130', S, 'stiff')
  /* step 3 */
  await set({ rl: '', br: '1109' }); await L.trySeat(p, T + '3a-B1109', S, 'stiff')
  await set({ br: '1110' }); await L.trySeat(p, T + '3b-B1110', S, 'stiff')
  await set({ br: '1109' })
  await L.trySeat(p, T + '3c-mate-seated', L.seat(1, g, 1, 1, 'p'), 'shaft', { keep: true })
  await L.trySeat(p, T + '3d-B1109-with-mate', S, 'stiff')
  await set({ br: '1110' }); await L.trySeat(p, T + '3e-B1110-with-mate', S, 'stiff')
  await L.undo(p); await L.undo(p); L.log('  mate taken off by Undo twice: ' + await L.seated(p, L.seat(1, g, 1, 1, 'p')))
  /* step 4 */
  await set({ to: '1000', ld: '1600', br: '1200' }); await L.trySeat(p, T + '4-START1000-B1200', S, 'stiff')
  /* step 5 */
  await set({ to: '1300', ld: '1900', br: '0900' }); await L.trySeat(p, T + '5a-B0900', S, 'stiff')
  await set({ br: '' }); await L.trySeat(p, T + '5b-B-cleared', S, 'stiff')
  await set({ br: '0900' }); await set({ br: 'TBC' }); await L.trySeat(p, T + '5c-B-TBC', S, 'stiff')
  const now = async tag => { const b = await L.vis(p, L.bf(g, 'br', 1, 1)).inputValue(); const r = await L.arm(p, S); await L.show(p, 'stiff'); await L.pic(p, `${T}5d-${tag}`); L.log(`  ${tag}: B “${b}” → ${L.who(r, 'stiff')}`) }
  await L.undo(p); await now('undo1'); await L.undo(p); await now('undo2'); await L.undo(p); await now('undo3')
  await L.redo(p); await now('redo1'); await L.redo(p); await now('redo2'); await L.redo(p); await now('redo3')
})
