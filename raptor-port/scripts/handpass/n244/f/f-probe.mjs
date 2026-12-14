// f-probe v1 - walker F: the world whole, the Admin column read from the screen, the jumps on each page with "cinc" typed.
import * as L from './f-lib.mjs'
const { say, J } = L
L.say('f-probe v1')
const s = await L.open('cards')
try {
  await L.signIn(s, 'ad2')
  await L.users(s)
  await L.assertWhole(s)
  say('COLUMN', J(await L.column(s)))
  say('MAP', L.compact(await L.map(s)))
  say('LINE', J(await L.line(s)))
  say('TOP', J(await L.topRow(s)))
  await L.typeFind(s, 'cinc')
  say('JUMPS users+cinc', L.jstr(await L.jumps(s)))
  say('MAP cinc', L.compact(await L.map(s)))
  const cats = (await L.column(s)).entries.map(e => e.replace(/@.*/, '').replace(/\*$/, ''))
  for (const c of cats) {
    if (/^Users/.test(c)) continue
    const lab = c.split(/\s/)[0]
    await L.adminCat(s, lab); await L.sleep(500)
    say('PAGE', lab, 'CURPAGE', await L.curPage(s), 'JUMPS', L.jstr(await L.jumps(s)), J((await L.jumps(s)).map(j => [j.k, j.x, j.y, j.w, j.h])))
    await L.shot(s, 'probe-' + lab.toLowerCase())
  }
  say('ERRS', J(s.errs))
} finally { await L.done(s); await L.closeAll() }
