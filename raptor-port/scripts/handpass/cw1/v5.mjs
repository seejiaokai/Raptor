import * as I from './lib.mjs'
const T = ['VL IN TIME 09:00 BRIEF 10:20', 'RU IN TIME 25:90', '2590 WX', '10:40H: FIRST WAVE', '09:00IN TIME']
const BOLD = ['09:00', '', '', '10:40H', '09:00']
await I.run('v5', ['desk', 'wk', 'cr'], async (w, k) => {
  const see = sel => w.page.evaluate(sel => {
    const day = [...document.querySelectorAll(sel)].find(e => e.getClientRects().length); if (!day) return 'no ' + sel
    const b = [...day.querySelectorAll('.intimes')].find(e => e.getClientRects().length); if (!b) return 'no lines box'
    const leaf = [...b.querySelectorAll('span')].filter(e => !e.parentElement.closest('.intimes span') && !e.closest('button') && e.textContent.trim() && !e.classList.contains('gripper'))
    return leaf.map(e => {
      const t = e.querySelector('b'), c = getComputedStyle(e), m = e.closest('[data-alc],[data-aln]')
      return { t: e.textContent.trim(), b: [...e.querySelectorAll('b')].map(x => x.textContent).join('+'), w: t ? getComputedStyle(t).fontWeight : '', cb: t ? getComputedStyle(t).webkitTextFillColor : '', c: c.webkitTextFillColor, u: c.textDecorationLine === 'none' ? '' : c.textDecorationLine + ' ' + c.textDecorationStyle + ' ' + c.textDecorationColor, mk: m ? (m.dataset.alc || '-') + '/' + (m.dataset.aln || '-') : '' }
    })
  }, sel)
  const judge = async (name, sel, lines, bold, pic = true) => {
    const v = await see(sel); if (!Array.isArray(v)) return I.check(`V5 ${k} ${name}`, v, 'lines')
    const rows = v.filter(x => !/recognised clock/.test(x.t) && x.t !== '⠿')
    I.check(`V5 ${k} ${name} words and bold`, rows.map(x => [x.t, x.b]), lines.map((l, i) => [l, bold[i]]))
    I.rec(`V5 ${k} ${name} look`, rows.map(x => `${x.b || 'plain'} w${x.w} bold ${x.cb} line ${x.c} ${x.u} [${x.mk}]`))
    if (pic) { await I.shotAround(w, `v5-${k}-${name.replace(/\W+/g, '-')}`, w.page.locator(`${sel} .intimes`).locator('visible=true').first(), 70, 60, 560) }
  }
  const W = '#eWeek .day[data-day="0"]', B = '#schedBoard', V = '#vWeek .day[data-day="0"]'
  await I.mon1(w, 'week', T[0])
  for (let i = 1; i < T.length; i++) { await I.press(w, '#eWeek [data-itadd="0|0"]'); await I.key(w, 'Control+A'); await w.page.keyboard.type(T[i]); await I.key(w, 'Enter'); await I.sleep(350) }
  I.rec(`V5 ${k} stored`, await I.read(w, 'week')); I.rec('in at', await I.inAt(w))
  await judge('Edit Schedule draft', W, T, BOLD)
  I.rec('orig', await I.publish(w, 'week'))
  await I.typeLine(w, 'week', 0, 0, 3, '10:45H: FIRST WAVE', 'blank'); I.rec('AL1', await I.publish(w, 'week')); await I.sleep(400)
  await I.typeLine(w, 'week', 0, 0, 0, 'VL IN TIME 09:05 BRIEF 10:20', 'blank')
  const NOW = [...T], NB = [...BOLD]; NOW[3] = '10:45H: FIRST WAVE'; NB[3] = '10:45H'; const AL1 = [...NOW], AB = [...NB]; NOW[0] = 'VL IN TIME 09:05 BRIEF 10:20'; NB[0] = '09:05'
  I.rec('in at', await I.inAt(w)); I.rec('waiting', await I.pend(w, 'week'))
  await judge('Edit Schedule', W, NOW, NB)
  await I.show(w, 'board', 0); await judge('board', B, NOW, NB)
  // a look back at each issue, from the board, then from the week
  const back = async (s, ver, lines, bold) => {
    await I.press(w, `${I.root(s)} [data-planmenu="0"]`); await I.press(w, `.wavemenu [data-planpv="${ver}"]`, { noscroll: true }); await I.sleep(400)
    const sel = s === 'board' ? B : W; await judge(`look back ${ver} from the ${s}`, sel, lines, bold)
    await I.press(w, `${I.root(s)} [data-planmenu="0"]`); await I.press(w, '.wavemenu [data-plangolive]', { noscroll: true }); await I.sleep(400)
  }
  await I.press(w, '#schedBoard [data-planmenu="0"]'); const vers = await w.page.evaluate(() => [...document.querySelectorAll('.wavemenu [data-planpv]')].map(e => e.dataset.planpv + ' ' + e.textContent)); I.rec('versions', vers); await I.key(w, 'Escape'); await I.sleep(300)
  if (!(await w.page.locator('#schedBoard').count())) await I.show(w, 'board', 0)
  const ids = vers.map(v => v.split(' ')[0]), first = ids.find((x, i) => /Orig/.test(vers[i])), al = ids.find((x, i) => /AL1/.test(vers[i]))
  for (const s of ['board', 'week']) { await I.show(w, s, 0); await back(s, first, T, BOLD); await back(s, al, AL1, AB) }
  // a saved plan
  await I.press(w, '#eWeek [data-planmenu="0"]'); await I.press(w, '.wavemenu [data-plandup]', { noscroll: true }); await I.sleep(500)
  await judge('a saved plan', W, NOW, NB)
  await I.press(w, '#eWeek [data-planmenu="0"]'); await I.shot(w, `v5-${k}-plan-menu`); await I.press(w, w.page.locator('.wavemenu [data-plansel]').first(), { noscroll: true }); await I.sleep(600); await judge('switched back to the first plan', W, NOW, NB, false)
  // View-only Sched: the issued AL1, or the working copy, as the page has it
  await I.go(w, 'viewsched'); I.rec(`V5 ${k} view banner`, await w.page.evaluate(() => [...document.querySelectorAll('#vWeek .day[data-day="0"] button, #vWeek .day[data-day="0"] .verchip')].filter(e => e.getClientRects().length).slice(0, 6).map(e => e.textContent.trim())))
  await judge('View-only Sched', V, AL1, AB)
  if (k === 'desk') {
    await w.page.evaluate(() => window.scrollTo(0, 0)); await I.sleep(300); await I.press(w, w.page.getByText('Jul 06', { exact: true }).locator('visible=true').first(), { noscroll: true }); await I.sleep(900)
    await judge('next-week peek', '#vWeek .day.peek[data-peek-day="0"]', AL1, AB)
    await w.page.evaluate(() => window.scrollTo(0, 0)); await I.sleep(300); await I.press(w, w.page.getByText('Jul 13', { exact: true }).locator('visible=true').first(), { noscroll: true }); await I.sleep(700)
  }
  // the member
  await w.page.waitForFunction(() => !/Saving/.test(document.body.innerText)); await I.sleep(500)
  await w.page.reload(); await I.sleep(700); await I.login(w, 'us'); await I.sleep(500)
  I.rec('member page', await w.page.evaluate(() => window.CURPAGE)); await judge('as a member', V, AL1, AB); await I.shot(w, `v5-${k}-member-page`)
})
