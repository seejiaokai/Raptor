// e-stage2 v1 (walker E, chat 226) - both.json: wait.json (Nova and Blaze waiting on 149) + Merlin archived by Kestrel
// with his row's own Archive button. Every step a press. node scripts/handpass/n226/e/e-stage2.mjs (from raptor-port/)
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, say, FACT, close, closeAll, TMP, noteNow } from './e-lib.mjs'
import { order } from './e-lib.mjs'
say('e-stage2 v1')
const w = await world({ state: JSON.parse(readFileSync(resolve(TMP, 'wait.json'), 'utf8')) })
try {
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#page-admin [data-testid="acc-groups"] .acc-row[data-person="mer9"] .acc-tap', 700)
  await tap(w, '#accEdArchive', 900)
  FACT('archive.note', await noteNow(w))
  FACT('both.149', await order(w))
  await signOut(w)
  writeFileSync(resolve(TMP, 'both.json'), JSON.stringify(await w.ctx.storageState()))
  say('  saved both.json errs', JSON.stringify(w.errs))
} finally { await close(w); await closeAll() }
