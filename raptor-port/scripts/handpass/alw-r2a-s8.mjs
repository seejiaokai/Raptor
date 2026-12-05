/* [AL-LOOK] answers' walk, walker A — S8 (F12 + A02): Friday taken to AL10 through the controls (each amendment one man
   put on a programme / ground / sim row by its "+ add" and the crew list), AL11 left waiting; read the words and the
   two-digit corners (Edit Schedule, Chromium); save; then publish AL11 and an unrelated AL12 and read the older dots'
   words. Saves <scratch>/r2a-fri11.json (AL10 + AL11 waiting). */
import { L, counts, aria } from './alw-r2a-lib.mjs'
const SCR = process.env.ALW_SCR
const DI = 4, day = L.daySel(DI)
const { b, ctx, p } = await L.world('D')
await L.signIn(p); await L.go(p, 'editsched'); await L.weekDay(p, DI)
const fills = await p.evaluate(d => [...new Set([...document.querySelectorAll(d + ' [data-fill]')].map(e => e.dataset.fill))].filter(f => /^(a|g|s):/.test(f)), day)
L.log('Friday fills', fills.join(' '))
const pub = await L.publishDay(p, DI); L.check('S8-0', pub.st.orig, 'Friday published', pub.st)
const added = []
const one = async i => {
  for (let t = 0; t < fills.length; t++) {
    const f = fills[(i + t) % fills.length]
    const before = await p.evaluate(d => [...document.querySelectorAll(d + ' .seat [data-person]')].map(e => e.closest('.seat').dataset.slot + '=' + e.dataset.person), day)
    const who = await L.putAny(p, `${day} [data-fill="${f}"]`, ['allavail', 'all'])
    const after = await p.evaluate(d => [...document.querySelectorAll(d + ' .seat [data-person]')].map(e => e.closest('.seat').dataset.slot + '=' + e.dataset.person), day)
    const nw = after.filter(x => !before.includes(x))
    if (nw.length) { added.push({ al: i, f, who, slot: nw[0].split('=')[0] }); return nw[0] }
  }
  return null
}
for (let i = 1; i <= 10; i++) { const n = await one(i); const r = await L.publishAL(p, DI); L.log(`AL${i}: ${n} → ${JSON.stringify(r.st)}`) }
await one(11)
const st = await L.dayState(p, DI); L.log('state', st, JSON.stringify(added))
await ctx.storageState({ path: `${SCR}/r2a-fri11.json` })
const c = await counts(p, day)
L.log('drawn', c.drawn, 'said', c.said)
for (const d of c.drawnInfo) L.log('  ', d.slot, d.st, d.after, JSON.stringify(d.words), d.name)
const want = n => c.drawnInfo.filter(d => d.words.includes(`AL${n}`) && new RegExp(`AL${n}$`).test(d.words))
const ok = [7, 8, 9].every(n => want(n).length === 1 && /^old/.test(want(n)[0].st) && want(n)[0].words === `, changed in AL${n}`) && want(10).length === 1 && want(10)[0].after.includes('"10"') && want(10)[0].words === ', changed in AL10' && want(11).length === 1 && want(11)[0].after.includes('"11"') && want(11)[0].words === ', changed, waiting to go out as AL11'
L.check('S8-words-D', ok, 'AL7–AL9 older (dot, words with the number), AL10 newest "10", AL11 waiting "11"', c.drawnInfo.map(d => `${d.st} ${d.after} ${d.words}`))
for (const n of [10, 11]) { const d = want(n)[0]; if (d) await L.pic(p, `S8-D-al${n}-corner`, `${day} .seat[data-slot="${d.slot}"]`, 30) }
const pk = await p.evaluate(d => [...document.querySelectorAll(d + ' .seat[data-alc], ' + d + ' .seat[data-aln]')].filter(e => /^\d\d$/.test(e.getAttribute('data-aln') || (e.hasAttribute('data-alo') ? '' : e.getAttribute('data-alc')) || '')).map(e => { const r = e.getBoundingClientRect(), a = getComputedStyle(e, '::after'); return { slot: e.dataset.slot, seatW: Math.round(r.width), afterW: a.width, afterRight: a.right, overflowParent: getComputedStyle(e.parentElement).overflow } }), day)
L.log('two-digit corners', JSON.stringify(pk))
/* AL11 out, then an unrelated AL12 */
const r11 = await L.publishAL(p, DI); L.log('AL11', JSON.stringify(r11.st))
await one(12); const r12 = await L.publishAL(p, DI); L.log('AL12', JSON.stringify(r12.st))
const c2 = await counts(p, day)
const w11 = c2.drawnInfo.filter(d => /AL11$/.test(d.words)), w10 = c2.drawnInfo.filter(d => /AL10$/.test(d.words))
L.check('S8-older-D', w11.length === 1 && /^old/.test(w11[0].st) && w11[0].words === ', changed in AL11' && w10.length === 1 && /^old/.test(w10[0].st), 'after AL12: AL10 and AL11 older dots, each still spoken with its full number', c2.drawnInfo.map(d => `${d.st} ${d.after} ${d.words}`))
L.log('errors', JSON.stringify(p.errs))
await b.close()
