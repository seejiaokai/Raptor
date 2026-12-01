// lws226-c-extra.mjs — walker C, the host's extra item: Ranger's LL 08:00–12:00 on Wed 2 Dec filed on the Inputs page, then the
// 2 Dec day panel's Away line pictured, beside the cell, LVE, Balances and the person window — on the build served at PORT.
//   PORT=4226 ATTEMPT=extra-new-run1 node scripts/handpass/lws226-c-extra.mjs
//   PORT=4227 ATTEMPT=extra-old-run1 node scripts/handpass/lws226-c-extra.mjs
import path from 'node:path'
process.env.OUT ||= path.resolve(`docs/img/handpass/2026-12-01-lw-small-226/c/${process.env.ATTEMPT || 'extra-run1'}`)
const X = await import('./lws226-c-lib.mjs')
const { B, L, R, note } = X
console.log('version: lws226-c-extra 1, port', L.PORT, 'out', L.OUT)
const S = await L.world('desktop', `X${L.PORT}`)
await X.prove(S)
await L.signIn(S)
const got = await B.setOfficial(S, R, 20)
note(S, `Ranger's Official bal typed 20 → ${got}`)
const f0 = await X.figs(S, R, 'x-before')
note(S, `before: LVE ${f0.lve} bal ${JSON.stringify(f0.bal)}`)
const D = '2026-12-02'
const k = await B.kase(S, { id: 'x-ranger-0800-1200', pid: R, iso: D, start: '08:00', end: '12:00', form: true })
note(S, B.fmt(k))
const f1 = await X.figs(S, R, 'x-after')
note(S, `after: LVE ${f1.lve} bal ${JSON.stringify(f1.bal)} taken ${JSON.stringify(f1.taken)}`)
note(S, `person window leave lines: ${JSON.stringify(f1.pwLines?.filter(l => /Dec/.test(l)))}`)
note(S, `AWAY LINE (2 Dec, Ranger): ${k.away}`)
note(S, `day panel figures before ${JSON.stringify(k.pre.day?.figs)} after ${JSON.stringify(k.post.day?.figs)}`)
L.check(S, 'X-err', S.errs.length === 0, `page errors: ${S.errs.join(' | ') || 'none'}`)
await L.done(S)
L.summary()
