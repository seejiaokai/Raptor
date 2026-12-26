// g2-world v1 (chat 441 walker G2): the world G2 starts from, every step a press in the app (frozen build).
// People (mapping): Saber master admin; Hunter 142 admin + Plan of 149 (Hunter in the designers' lists); Vandal = "Viper"
// (142 admin, View of 149); Warden = "Eagle" (142 admin, nothing elsewhere); Ace (142 member, View of 149);
// Wildcard = "Falcon" (second master admin); Ranger 142 member; Kestrel 149 admin; Merlin = "Hawk" (second 149 admin);
// Osprey = "Finch" (149 member, seeded).
//   SC_ORIGIN SC_DIST SC_OUT node scripts/handpass/l441/g2/g2-world.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, as, users, pick, hit, vis, sleep, say, J, map, compact, setLines, waitNote, shot, rowTap, openRow, TMP } from './g2-lib.mjs'
say('g2-world v1')
mkdirSync(resolve(TMP, 'worlds'), { recursive: true })
const s = await mk()
const P = s.page
async function give(cs, mail, role) {
  const pid = await rowTap(s, cs)
  await sleep(300)
  const before = await openRow(s)
  await P.locator('#accGiveName').first().fill(mail)
  await P.locator('#accGiveRole').first().selectOption({ label: role })
  await shot(s, `world-give-${cs}`)
  await hit(s, '#accGive', 300)
  const n = await waitNote(s, 3000); await sleep(700)
  say('  give', cs, mail, role, 'note:', n)
  const m = await map(s)
  say('   row now', J(m.toks.filter(k => k.includes(cs))))
}
try {
  await signIn(s, 'saber'); await users(s); await sleep(600)
  await give('Vandal', 'vandal', 'Admin')
  await give('Warden', 'warden', 'Admin')
  await give('Ace', 'ace', 'Member')
  await give('Wildcard', 'wildcard', 'Admin')
  await rowTap(s, 'Wildcard'); await P.locator('#accEdRole').first().selectOption({ label: 'Master admin' }); await hit(s, '#accEdSave', 300)
  say('  wildcard master note:', await waitNote(s, 3000)); await sleep(700)
  await setLines(s, 'Vandal', { 149: 'view' })
  await setLines(s, 'Ace', { 149: 'view' })
  await setLines(s, 'Hunter', { 149: 'plan' })
  await setLines(s, 'Ranger', { 149: 'none' })
  for (const cs of ['Vandal', 'Warden', 'Ace', 'Wildcard', 'Hunter']) { await rowTap(s, cs); say('  open', cs, J(await openRow(s))); await shot(s, `world-open-${cs}`); await hit(s, '#accEdCancel', 300) }
  await signOut(s)
  // 149: Kestrel makes Merlin an admin
  await signIn(s, 'kestrel'); await users(s); await sleep(600)
  const m9 = await map(s); say('149 as Kestrel:', compact(m9))
  await give('Merlin', 'merlin', 'Admin')
  await signOut(s)
  writeFileSync(resolve(TMP, 'worlds', 'g2.json'), J(await s.ctx.storageState())); say('  saved world g2')
  say('errs', J(s.errs))
} catch (e) { say('ERROR', e.message); await shot(s, 'world-error').catch(() => {}) } finally { await done(s); await closeAll() }
