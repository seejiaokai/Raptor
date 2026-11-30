// p-a - U01 (headings: open, close, count - Kestrel, Hunter, Saber), U07 (the match in sight), U09 (a heading the search opened)
import { resolve } from 'node:path'
import { world, signIn, signOut, users, tap, sleep, say, FACT, usersRead, openRow, close, closeAll, TMP, press, shot, rowSel, foldSel, foldUnit, pick, barSq, PID, boxOf, inSight, offered, openBurger, closeBurger } from './p-lib.mjs'
say('p-a v1')
const WORLD = resolve(TMP, 'world.json')
const only = process.env.ONLY || ''
const w = await world({ state: WORLD })
const foldBoxes = () => w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-fold]')].map(b => { const r = b.getBoundingClientRect(); return { u: b.dataset.fold, y: Math.round(r.top), h: Math.round(r.height), w: Math.round(r.width) } }))
/* every short row in the folds: what it draws */
const foldRows = () => w.page.evaluate(() => [...document.querySelectorAll('#page-admin [data-testid="acc-folds"] .acc-row[data-person]')].map(r => {
  const t = e => (e?.textContent || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim()
  const sub = r.querySelector('.acc-sub'); const sb = sub?.getBoundingClientRect()
  return { pid: r.dataset.person, unit: r.closest('[data-unit]')?.dataset.unit, name: t(r.querySelector('.acc-name')), sub: t(sub), subX: sb ? Math.round(sb.left) : null,
    sqn: !!r.querySelector('.acc-sqn'), dots: r.querySelectorAll('.od-c').length, po: !!r.querySelector('.od-po'), held: !!r.querySelector('.acc-held'), mail: /@/.test(t(r)) }
}))
async function u01(u, label) {
  if (u !== 'ad9') await pick(w, 149)
  await users(w)
  const pre = `U01-${label}`
  await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(600)
  const order = await w.page.evaluate(() => {
    const t = e => (e?.textContent || '').replace(/\s+/g, ' ').trim()
    const all = [...document.querySelectorAll('#page-admin #accTop, #page-admin h4.adm-sub, #page-admin #accArchToggle, #page-admin [data-fold]')].filter(e => e.getBoundingClientRect().height > 0)
    return all.map(e => e.id === 'accTop' ? 'TOP ROW' : t(e))
  })
  FACT(`${pre}.order`, order)
  const s0 = await shot(w, `${pre}-1-foot`)
  const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
  const b0 = await foldBoxes()
  await press(w, foldSel(u142), `${pre}-2-142-open`)
  const b1 = await foldBoxes(); const r1 = await usersRead(w); const rows1 = await foldRows()
  FACT(`${pre}.142open`, { b0, b1, words: r1.folds.map(f => f.words), n: r1.folds.find(f => f.unit === u142)?.rows.length, names: r1.folds.find(f => f.unit === u142)?.rows.map(x => x.name) })
  FACT(`${pre}.rowsDraw`, { sqn: rows1.filter(x => x.sqn).length, dots: rows1.filter(x => x.dots).length, po: rows1.filter(x => x.po).length, held: rows1.filter(x => x.held).length, mail: rows1.filter(x => x.mail).length, signInWords: rows1.filter(x => /^(ad|us|outlaw)\b|sign-in/.test(x.sub)).map(x => x.name + ':' + x.sub) })
  FACT(`${pre}.HunterSaber`, rows1.filter(x => /Hunter|Saber|Ranger/.test(x.name)).map(x => x.name + ' | ' + x.sub))
  const sorted = [...rows1.map(x => x.name)].sort((a, b) => a.localeCompare(b))
  FACT(`${pre}.AtoZ`, JSON.stringify(sorted) === JSON.stringify(rows1.map(x => x.name)))
  const pil = rows1.find(x => /^Pilot/.test(x.sub)), wso = rows1.find(x => /^WSO/.test(x.sub))
  FACT(`${pre}.subX`, { pilot: pil?.subX, wso: wso?.subX, distinct: [...new Set(rows1.map(x => x.subX))] })
  FACT(`${pre}.onPeople`, r1.people.filter(p => /Hunter|Saber/.test(p.name)).map(p => p.name + '|' + p.sub))
  /* 150 open, 142 stays */
  await sleep(200)
  await press(w, foldSel(u150), `${pre}-3-150-open`)
  const b2 = await foldBoxes(); const r2 = await usersRead(w)
  FACT(`${pre}.150open`, { b2, folds: r2.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length) })
  await press(w, foldSel(u142), `${pre}-4a-142-close`)
  const b3 = await foldBoxes(); const r3 = await usersRead(w)
  FACT(`${pre}.142close`, { b3, folds: r3.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length) })
  await press(w, foldSel(u150), `${pre}-4b-150-close`)
  const b4 = await foldBoxes(); const r4 = await usersRead(w)
  FACT(`${pre}.150close`, { b4, folds: r4.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length) })
  return { u142, u150 }
}
try {
  if (!only || only === 'u01') {
    await signIn(w, 'ad9'); await u01('ad9', 'kes'); await signOut(w)
    await signIn(w, 'ad2'); await u01('ad2', 'hun'); await signOut(w)
    await signIn(w, 'ad'); await u01('ad', 'sab'); await signOut(w)
  }
  if (only === 'u01m') {
    /* the pressed heading's place read just before and just after each press (Kestrel, the foot, both folds) */
    await signIn(w, 'ad9'); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(600)
    const m = async (u, name) => {
      const l = w.page.locator(foldSel(u)); await l.scrollIntoViewIfNeeded(); await sleep(200)
      const before = await foldBoxes(); const sy0 = await w.page.evaluate(() => Math.round(scrollY))
      await l.tap(); await sleep(40); await shot(w, name + '-tap'); await sleep(700); await shot(w, name)
      const after = await foldBoxes(); const sy1 = await w.page.evaluate(() => Math.round(scrollY))
      FACT(name, { before, after, sy0, sy1, docH: await w.page.evaluate(() => document.documentElement.scrollHeight) })
    }
    await m(u142, 'U01m-1-142-open'); await m(u150, 'U01m-2-150-open'); await m(u150, 'U01m-3-150-close'); await m(u142, 'U01m-4-142-close')
  }
  if (!only || only === 'u07' || only === 'u09') {
    await signIn(w, 'ad9'); await users(w)
    const u142 = await foldUnit(w, 142), u150 = await foldUnit(w, 150)
    /* U07: type "Ran" with the keyboard */
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    await press(w, '#accFind', 'U07-0-search-tap')
    await w.page.keyboard.type('Ran', { delay: 60 }); await sleep(700)
    await shot(w, 'U07-1-typed-Ran')
    const r = await usersRead(w)
    FACT('U07', { folds: r.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(x => x.name + '/' + x.sub).join('|')), people: r.people.map(p => p.name), noMatch: r.noMatch, sqn: (await foldRows()).filter(x => x.sqn).length, rangerSight: await inSight(w, rowSel(PID.us, u142)), scrollY: await w.page.evaluate(() => scrollY), focused: await w.page.evaluate(() => document.activeElement?.id) })
    /* U09 */
    await press(w, foldSel(u142), 'U09-2-press-142')
    let x = await usersRead(w); FACT('U09.2', { find: x.find, folds: x.folds.map(f => f.words + ':' + f.open + ':' + f.rows.length) })
    await sleep(1500); x = await usersRead(w); FACT('U09.2later', x.folds.map(f => f.words + ':' + f.open))
    await tap(w, '#accFind', 300); await w.page.keyboard.press('End'); await w.page.keyboard.type('g', { delay: 60 }); await sleep(700)
    await shot(w, 'U09-3-typed-g')
    x = await usersRead(w); FACT('U09.3', { find: x.find, folds: x.folds.map(f => f.words + ':' + f.open + ':' + f.rows.map(y => y.name).join('/')) })
    const fb = await boxOf(w, '#accFind')
    await w.page.evaluate(() => window.scrollTo(0, 0)); await sleep(300)
    const fb2 = await boxOf(w, '#accFind')
    await w.page.touchscreen.tap(fb2.x + fb2.w - 10, fb2.y + fb2.h / 2); await sleep(40); await shot(w, 'U09-4-clear-tap'); await sleep(700)
    x = await usersRead(w); FACT('U09.4', { find: x.find, folds: x.folds.map(f => f.words + ':' + f.open) })
    await w.page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await sleep(500)
    await shot(w, 'U09-4-cleared-foot')
  }
} finally { say('errs', JSON.stringify(w.errs)); await close(w); await closeAll() }
