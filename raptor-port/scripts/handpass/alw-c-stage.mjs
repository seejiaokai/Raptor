/* [AL-LOOK] FULL walk, walker C — the Friday staging (day 4): Original, then AL1..AL10 each made by typing ONE time
   (a programme row's start, 5 minutes earlier) and putting ONE man on a programme row by its "+ add" strip and the crew
   list, the four sign-offs and "Publish ALn"; then AL11 left waiting (one time + one puck). Saves the store at
   AL6 + AL7 waiting, and at AL10 + AL11 waiting. Reads the key and the marks after each publish (D1/A14 colours).
   ALW_URL=http://127.0.0.1:4841/ ALW_OUT=docs/img/handpass/2026-12-01-al-look/c ALW_TAG=c node scripts/handpass/alw-c-stage.mjs */
import * as L from './alw-lib.mjs'
import path from 'node:path'
const SCR = process.env.ALW_SCR
const DI = 4
L.log('alw-c-stage v1', L.URL_)
const { b, ctx, p } = await L.world('D')
await L.signIn(p)
await L.weekDay(p, DI)
const keys = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-txt]`)].map(e => e.getAttribute('data-txt') + '=' + (e.value != null && e.tagName !== 'DIV' && e.tagName !== 'SPAN' ? e.value : e.textContent).trim().slice(0, 14)), DI)
L.log('Friday boxes:', keys.length, keys.join(' | '))
const slots = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`)].map(e => e.getAttribute('data-slot') + '=' + (e.querySelector('[data-person]') ? e.querySelector('[data-person]').getAttribute('data-person') : '')), DI)
L.log('Friday seats:', slots.length, slots.join(' '))
const fills = await p.evaluate(di => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] [data-fill]`)].map(e => e.getAttribute('data-fill')), DI)
L.log('Friday fills:', fills.join(' '))
const roster = await p.evaluate(() => [...document.querySelectorAll('#eRoster .rpuck[data-person]')].map(e => e.getAttribute('data-person')))
L.log('roster:', roster.length, roster.join(' '))
const pub = await L.publishDay(p, DI)
L.check('S0', pub.st.orig === true, 'Friday published (Original)', pub)
/* the time boxes to change: every programme row start that holds a time */
const timeKeys = keys.map(k => k.split('=')).filter(([k, v]) => /^ap:4\.\d+\.str$/.test(k) && /^\d\d:\d\d$/.test(v)).map(([k, v]) => [k, v])
const ffKeys = keys.map(k => k.split('=')).filter(([k, v]) => /^ff:4\.\d+\.\d+\.(to|ld)$/.test(k) && /^\d\d:\d\d$/.test(v)).map(([k, v]) => [k, v])
const want = ['ap:4.0.str','dr:4.0.0.str','sr:4.oft.0.str','gr:4.0.str','ap:4.1.str','dr:4.0.1.end','sr:4.oft.1.str','gr:4.1.end','ap:4.2.str','ap:4.0.end','ap:4.1.end']; const kv = Object.fromEntries(keys.map(k => k.split('='))); const pool = want.map(k => [k, kv[k]])
L.log('time pool:', pool.map(x => x.join('=')).join(' '))
const minus5 = v => { let [h, m] = v.split(':').map(Number); let t = h * 60 + m - 5; if (t < 0) t += 1440; return String(Math.floor(t / 60)).padStart(2, '0') + String(t % 60).padStart(2, '0') }
const progFills = [...new Set(fills.filter(f => /^a:4\.\d+/.test(f)))]
L.log('programme add strips:', progFills.join(' '))
const used = new Set(slots.filter(s => !s.endsWith('=')).map(s => s.split('=')[1]))
const free = roster.filter(r => !used.has(r) && r !== 'allavail' && r !== 'all')
L.log('men not on Friday:', free.join(' '))
let fi = 0
async function onePuck(i) {
  const PF = ['a:4.0.+','a:4.1.+','a:4.2.+','g:4.1.+','s:4.oft.0.+','a:4.0.+','a:4.1.+','a:4.2.+','s:4.oft.0.+','a:4.0.+','a:4.1.+']; const f = PF[(i - 1) % PF.length]
  const before = await p.evaluate(di => document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`).length, DI)
  for (let t = 0; t < 4; t++) {
    const man = i === 10 ? 'allavail' : i === 11 ? 'all' : free[fi++ % free.length]
    const r = await L.put(p, `[data-fill="${f}"]`, [man])
    const after = await p.evaluate(di => document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`).length, DI)
    const on = await p.evaluate(([di, man]) => [...document.querySelectorAll(`#eWeek section.day[data-day="${di}"] .seat[data-slot]`)].filter(s => s.querySelector(`[data-person="${man}"]`)).map(s => s.getAttribute('data-slot')), [DI, man])
    L.log(`put ${man} by ${f}: ${r}; seats ${before}→${after}; ${man} now on ${on.join(',')}`)
    if (on.length) return [man, on[on.length - 1]]
  }
  return [null, null]
}
const made = []
async function change(i) {
  const [k, v] = pool[(i - 1) % pool.length]
  const cur = await p.evaluate(k => { const e = document.querySelector(`#eWeek [data-txt="${k}"]`); return e ? (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim() : null }, k)
  const nv = minus5(cur || v)
  await L.typeKey(p, k, nv)
  const now = await p.evaluate(k => { const e = document.querySelector(`#eWeek [data-txt="${k}"]`); return e ? (e.value != null && /INPUT|TEXTAREA/.test(e.tagName) ? e.value : e.textContent).trim() : null }, k)
  const [man, slot] = await onePuck(i)
  made.push({ al: i, key: k, from: cur, to: now, man, slot })
  L.log(`AL${i} change: ${k} ${cur} → ${now}; puck ${man} on ${slot}`)
  return { k, man, slot }
}
const readAll = async tag => {
  const kl = await L.keyLine(p, L.daySel(DI)); const mk = await L.marks(p, L.daySel(DI)); const st = await L.dayState(p, DI)
  L.log(`[${tag}] state`, st, 'key', kl && kl.text, JSON.stringify(kl && kl.entries))
  return { kl, mk, st }
}
const snaps = {}
for (let i = 1; i <= 11; i++) {
  await L.weekDay(p, DI)
  const c = await change(i)
  if (i === 7 || i === 11) {
    const name = i === 7 ? 'fri-al6-w7' : 'fri-al10-w11'
    await ctx.storageState({ path: path.join(SCR, name + '.json') })
    L.log('saved', name)
    snaps[name] = await readAll('waiting ' + i)
    await L.pic(p, `stage-D-fri-waiting${i}-head`, `${L.daySel(DI)} .alkey`, 120)
  }
  if (i <= 10) {
    const r = await L.publishAL(p, DI)
    L.check('S' + i, r.st.als.length === i, `AL${i} out`, r)
    const ra = await readAll('after AL' + i)
    const ent = (ra.kl && ra.kl.entries || []).map(e => e.t + ' ' + e.color + ' ' + e.deco)
    L.log(`AL${i} key entries:`, ent.join(' | '))
    if ([6, 7, 8, 10].includes(i)) await L.pic(p, `stage-D-fri-al${i}-head`, `${L.daySel(DI)} .alkey`, 120)
  }
}
L.log('made:', JSON.stringify(made))
L.log('errors:', p.errs)
await b.close()
