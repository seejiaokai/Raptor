/* [AL-LOOK] answers' walk, walker A — S9 (F13) a member (Ranger, us/us) reading View-only Sched on the phone (WebKit),
   the busy Wednesday; plus S8's View-only phone read of Friday at AL10 + AL11 waiting (as admin, working draft), the
   two-digit corners pictured at 2x. ALW_SIZE=P node scripts/handpass/alw-r2a-s9.mjs */
import { L, readAll } from './alw-r2a-lib.mjs'
import { writeFileSync } from 'node:fs'
const SIZE = process.env.ALW_SIZE || 'P', SCR = process.env.ALW_SCR
const out = {}
{ /* the member */
  const { b, p } = await L.world(SIZE, `${SCR}/r2a-busy.json`)
  await p.goto(L.URL_); await p.waitForSelector('#luser, #vWeek .day, #eWeek .day', { state: 'attached', timeout: 30000 })
  if (!(await p.locator('#luser').count())) await L.signOut(p)
  await L.signIn(p, 'us', 'us')
  const who = await p.evaluate(() => (window.ME || window.CURUSER || {}).id || document.querySelector('#logout') && 'signed in')
  await L.weekDay(p, 2, 'viewsched'); await L.wait(p, 600)
  const picker = await p.locator('#vWeek select[data-vwork="2"]').count()
  const R = await readAll(p, L.daySel(2, 'v'), 'member View-only')
  out.member = R
  L.log('member signed in:', who, 'face picker for him:', picker, 'drawn', R.c.drawn, 'said', R.c.said)
  L.log('member words:', JSON.stringify(R.c.saidInfo.map(s => s.t)))
  await L.pic(p, `S9-${SIZE}-member-view-flying`, `${L.daySel(2, 'v')} .acrow`, 10)
  await L.pic(p, `S9-${SIZE}-member-view-desks`, `${L.daySel(2, 'v')} .algone`, 80)
  const waitingWords = R.c.saidInfo.filter(s => /waiting/.test(s.t)).length
  const taken = ['Hex', 'Sidewinder', 'Ryder', 'Dash', 'Fable', 'Wisp', 'Anvil', 'Trident', 'Torch', 'Nomad']
  const named = R.c.saidInfo.filter(s => taken.some(t => s.t.includes(t)))
  const role = await p.evaluate(() => ({ canEdit: typeof window.canEditSched === 'function' ? window.canEditSched() : 'n/a', edTab: [...document.querySelectorAll('a,button')].filter(e => /Edit Schedule/.test(e.textContent) && e.getBoundingClientRect().width > 0).length, me: (document.querySelector('.me, .whoami, [data-me]') || {}).textContent || '' }))
  L.log('member role read:', JSON.stringify(role))
  if (picker) { await p.selectOption('#vWeek select[data-vwork="2"]', 'working'); await L.wait(p, 600); const W = await readAll(p, L.daySel(2, 'v'), 'member working'); out.memberWorking = W; L.log('member WORKING face: drawn', W.c.drawn, 'said', W.c.said, JSON.stringify(W.c.saidInfo.map(s => s.t))); L.check('S9-member-working-' + SIZE, W.c.drawn === W.c.said && W.c.saidInfo.filter(s => /waiting/.test(s.t)).length === 3, 'member, working face: the three waiting places spoken as waiting AL3', W.c.saidInfo.map(s => s.t)); await p.selectOption('#vWeek select[data-vwork="2"]', 'issued'); await L.wait(p, 400) }
  L.check('S9-member-' + SIZE, waitingWords === 0 && named.length === 0 && R.c.drawn === R.c.said && R.c.drawn === 9, 'a member sees the issued face: 9 marks, 9 words, no "waiting", no man taken off named', { picker, drawn: R.c.drawn, said: R.c.said, words: R.c.saidInfo.map(s => s.t), errs: p.errs })
  await b.close()
}
{ /* Friday AL10 + AL11 waiting on the phone, View-only working */
  const { b, p } = await L.world(SIZE, `${SCR}/r2a-fri11.json`)
  await L.signIn(p)
  const st = await L.dayState(p, 4)
  if (st.als.length !== 10) { L.check('S8-phone', 'NOT WALKED', 'Friday did not reopen at AL10', st) } else {
    await L.weekDay(p, 4, 'viewsched'); await p.selectOption('#vWeek select[data-vwork="4"]', 'working'); await L.wait(p, 600)
    const R = await readAll(p, L.daySel(4, 'v'), 'View-only working Friday')
    out.fri = R
    L.log('Friday phone working: drawn', R.c.drawn, 'said', R.c.said, JSON.stringify(R.c.drawnInfo.map(d => d.st + ' ' + d.after + ' ' + d.words)))
    L.log('aria lines with words:', JSON.stringify(R.ariaSaid))
    await L.pic(p, `S8-${SIZE}-fri-view-sims`, `${L.daySel(4, 'v')} [data-fill="s:4.oft.1.+"], ${L.daySel(4, 'v')} .seat[data-slot="s:4.oft.1.x1"]`, 60)
    const ok = R.c.drawnInfo.some(d => d.st === 'new10' && /"10"/.test(d.after) && d.words === ', changed in AL10') && R.c.drawnInfo.some(d => d.st === 'wait11' && /"11"/.test(d.after) && d.words === ', changed, waiting to go out as AL11') && R.c.drawn === R.c.said
    L.check('S8-phone-' + SIZE, ok, 'View-only working on the phone: "10" spoken "changed in AL10", hollow "11" spoken as waiting AL11', R.c.drawnInfo.map(d => d.st + ' ' + d.words))
  }
  await b.close()
}
writeFileSync(`${SCR}/r2a-s9-${SIZE}.json`, JSON.stringify(out, null, 1))
