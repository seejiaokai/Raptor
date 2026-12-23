// g1-world v1 (chat 441 walker G1): Saber makes squadron 150 (first admin Kestrel), gives Hunter Plan of 149 + View of 150.
// Saved to .tmp/l441-g1/worlds/g1.json (tied to SC_ORIGIN).
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, users, adminCat, hit, vis, sleep, say, J, map, compact, setLines, shot, waitNote, TMP, rowTap, openRow, pick } from './g1-lib.mjs'
say('g1-world v1')
mkdirSync(resolve(TMP, 'worlds'), { recursive: true })
const s = await mk()
try {
  await signIn(s, 'saber')
  await adminCat(s, 'Squadrons'); await sleep(500)
  await hit(s, '#sqNew', 600)
  await s.page.fill('#sqNewNum', '150')
  await s.page.selectOption('#sqNewAdmin', { label: 'Kestrel · 149' })
  await shot(s, 'w-new150')
  await hit(s, '#sqNewSave', 600)
  say('note', await waitNote(s, 3000))
  await shot(s, 'w-new150-saved')
  say('squadrons', (await s.page.evaluate(() => document.querySelector('#page-admin').innerText)).split('SQUADRONS')[2]?.slice(0, 300))
  await users(s); await sleep(500)
  say('users', compact(await map(s)))
  await setLines(s, 'Hunter', { 149: 'plan', 150: 'view' })
  await rowTap(s, 'Hunter'); await sleep(500)
  say('hunter row', J(await openRow(s)))
  await shot(s, 'w-hunter-lines')
  await hit(s, '#accEdCancel', 400)
  await signOut(s)
  const st = await s.ctx.storageState()
  writeFileSync(resolve(TMP, 'worlds', 'g1.json'), J(st)); say('saved world g1')
  say('errs', J(s.errs))
} finally { await done(s); await closeAll() }
