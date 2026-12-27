// p-probe - read-only first look on the phone: proves the helpers against the present screen.
import { say, FACT, close, closeAll } from './p-lib.mjs'
import { open, tree, typeFind, clearX, zoom, shotU, filterWords } from './p-more.mjs'
const w = await open('waitarch')
try {
  FACT('tree0', await tree(w)); FACT('zoom', await zoom(w)); FACT('filter', await filterWords(w))
  await typeFind(w, 'Osprey'); FACT('osprey', await tree(w)); FACT('zoomTyped', await zoom(w))
  await typeFind(w, 'zzqq'); FACT('zzqq', await tree(w))
  const c = await clearX(w); FACT('clearX', c); FACT('afterX', await tree(w))
  await shotU(w, 'probe-0')
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
