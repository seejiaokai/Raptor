import * as I from './lib.mjs'
process.env.LIBONLY = '1'; const { signOnly } = await import('./v7.mjs')
await I.run('v9', ['desk', 'cr', 'wk'], async (w, k) => {
  const p = w.page, S = '#schedBoard', id = n => `V9 ${k} ${n}`; let no = 0
  const pic = n => I.shot(w, `v9-${k}-${String(++no).padStart(2, '0')}-${n}`)
  const wave = g => p.evaluate(g => { const v = window.DAYS[0].waves[g], cs = x => x && window.PEOPLE[x] ? window.PEOPLE[x].cs : x || ''; return { label: v.label, kind: v.kind || (v.standalone ? 'standalone' : 'fly'), it: v.intimes || [], f: v.formations.map(f => [f.cs, f.to, f.ld, ...f.aircraft.map(a => [cs(a.p), cs(a.w), Object.entries(a.opts || {}).filter(x => x[1]).map(x => x[0] + (x[1] === true ? '' : ':' + x[1])).join(' '), a.cx ? 'CX ' + (a.cxr ?? a.cxReason ?? '') : ''].join('|'))].join(' ')) } }, g)
  const rep = who => p.evaluate(who => { const id = Object.keys(window.PEOPLE).find(i => window.PEOPLE[i].cs === who); return (window.EVD[0][id] || []).map(e => [e.label, e.kind, e.report == null ? null : e.report].join(' ')) }, who)
  const step = async (n, act, want) => { try { const got = await act(); if (want !== undefined) I.check(id(n), got, want); else I.rec(id(n), got) } catch (e) { I.check(id(n), 'broke: ' + String(e.message).split('\n')[0].slice(0, 200), 'ran') } await pic(n.replace(/\W+/g, '-').slice(0, 40)) }
  const fill = async (sel, t) => { await I.press(w, sel); await I.key(w, 'Control+A'); await p.keyboard.type(t); await I.key(w, 'Enter'); await I.sleep(250) }
  const seat = async (slot, who) => { await I.press(w, `${S} [data-slot="${slot}"]`); if (!(await p.evaluate(s => window.ARM && window.ARM.key === s, slot))) { I.rec(id('FIRST PRESS LOST on the empty seat ' + slot + ', pressed again'), await I.active(w)); await pic('first-press-lost'); await I.press(w, `${S} [data-slot="${slot}"]`) } await I.press(w, p.locator('#sbRoster .rpuck[data-person]:visible', { hasText: who }).first()); await I.sleep(350) }
  const away = async () => { await I.press(w, `${S} .sb-go-h`, { fx: .01, fy: .1 }) }
  await I.show(w, 'board', 0); let g = 2
  await step('a new wave', async () => {
    const n = await p.evaluate(() => window.DAYS[0].waves.length); await I.press(w, `${S} [data-wvadd="0"]`); await I.press(w, '.wavemenu [data-wmkind=""]', { noscroll: true }); await I.sleep(300)
    g = await p.evaluate(() => window.DAYS[0].waves.findIndex(v => !v.formations.some(f => f.cs))); return (await p.evaluate(() => window.DAYS[0].waves.length)) - n
  }, 1)
  I.rec(id('the new wave is'), [g, await wave(g)])
  await step('a second line', async () => { await I.press(w, `${S} [data-gline="0.${g}"]`); return (await wave(g)).f.length }, 2)
  await step('names and take-offs', async () => {
    for (const [l, cs, to, ld] of [[0, 'XA', '1030', '1200'], [1, 'YB', '1130', '1300']]) for (const [f, v] of [['cs', cs], ['to', to], ['ld', ld]]) await fill(`${S} [data-bfld="ff:0.${g}.${l}.${f}"]`, v)
    return (await wave(g)).f.map(x => x.split(' ').slice(0, 3).join(' '))
  }, ['XA 10:30 12:00', 'YB 11:30 13:00'])
  await step('two crews', async () => { for (const [x, who] of [['0.0.p', 'Havoc'], ['0.0.w', 'Dash'], ['1.0.p', 'Nomad'], ['1.0.w', 'Fable']]) await seat(`0.${g}.${x}`, who); return (await wave(g)).f.map(x => x.split(' ').slice(3).join(' ').split('|').slice(0, 2)) }, [['Havoc', 'Dash'], ['Nomad', 'Fable']])
  await step('stores by C', async () => {
    await I.press(w, `${S} [data-stcfg="0.${g}.0.0"]`); for (const c of ['tpod', 'tk2']) await I.press(w, `.stmenu [data-cfg="${c}"]`, { noscroll: true }); await pic('stores-list-open'); await I.pressAt(w, 5, 300); await I.sleep(300)
    return [(await wave(g)).f[0].split('|')[2], await p.locator('.stmenu').count()]
  }, ['tpod tk2', 0])
  await step('a free-text store', async () => { await I.press(w, `${S} [data-bombs="0.${g}.0.0"]`); await p.keyboard.type('MK82'); await I.key(w, 'Enter'); await I.sleep(300); return (await wave(g)).f[0].split('|')[2] }, 'tpod tk2 bombs:MK82')
  await step('In-time lines for two crews in one box, one mistyped', async () => {
    if (!(await wave(g)).it.length) await I.press(w, `${S} [data-itadd="0|${g}"]`)
    for (let n; (n = (await wave(g)).it.length) > 1;) await I.press(w, `${S} [data-itdel="0|${g}|${n - 1}"]`)
    await I.typeLine(w, 'board', 0, g, 0, ['XA IN TIME 0730', 'YB IN TIME 25:90'], 'Enter'); const r = await I.read(w, 'board', 0, g); return [r.stored, r.bold, r.note]
  }, [['XA IN TIME 07:30', 'YB IN TIME 25:90'], ['07:30', ''], 'YB: reporting line 2 has no recognised clock. Check the time.'])
  await step('corrected', async () => { await I.typeLine(w, 'board', 0, g, 1, 'YB IN TIME 0700', 'Enter'); const r = await I.read(w, 'board', 0, g); return [r.stored, r.bold, r.note, (await rep('Havoc')).filter(x => /XA/.test(x)), (await rep('Nomad')).filter(x => /YB/.test(x))] }, [['XA IN TIME 07:30', 'YB IN TIME 07:00'], ['07:30', '07:00'], '', ['XA  fly 450'], ['YB  fly 420']])
  if (k !== 'wk') await step('dragged into order', async () => {
    const a0 = p.locator(`${S} .itrow[data-move="mv:it.0.${g}.0"] .sb-grip`).locator('visible=true').first(); await I.centre(w, a0); await I.sleep(300)
    const a = await a0.boundingBox(), b = await I.L(w, I.lineSel('board', 0, g, 1)).boundingBox(), x = a.x + a.width / 2, y = a.y + a.height / 2, y2 = b.y + b.height * .6
    const T = (type, yy) => w.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] })
    if (k === 'cr') { await T('touchStart', y); await I.sleep(300) } else { await p.mouse.move(x, y); await p.mouse.down() }
    for (let i = 1; i <= 10; i++) { const yy = y + (y2 - y) * i / 10; if (k === 'cr') await T('touchMove', yy); else await p.mouse.move(x, yy); await I.sleep(30) }
    if (k === 'cr') { await I.sleep(100); await T('touchEnd') } else await p.mouse.up(); await I.sleep(500); return (await wave(g)).it
  }, ['YB IN TIME 07:00', 'XA IN TIME 07:30'])
  if (k !== 'wk') { await I.undoB(w, 'board'); I.check(id('the drag undone'), (await wave(g)).it, ['XA IN TIME 07:30', 'YB IN TIME 07:00']) }
  await step('sorted', async () => { await I.press(w, `${S} [data-sortsec="w.0.${g}"]`); return (await wave(g)).it }, ['YB IN TIME 07:00', 'XA IN TIME 07:30'])
  await step('one removed and undone', async () => { await I.press(w, `${S} [data-itdel="0|${g}|0"]`); const a = (await wave(g)).it; await I.undoB(w, 'board'); return [a, (await wave(g)).it] }, [['XA IN TIME 07:30'], ['YB IN TIME 07:00', 'XA IN TIME 07:30']])
  await step('the stores list’s pencil', async () => {
    const labs = () => p.evaluate(() => [...document.querySelectorAll('.stmenu .st-lab')].map(e => e.value)), out = []
    await I.press(w, `${S} [data-stcfg="0.${g}.0.0"]`); await I.press(w, '.stmenu .st-pen', { noscroll: true }); out.push(await labs())
    await I.press(w, '.stmenu .st-new', { noscroll: true }); await p.keyboard.type('LGB'); await I.press(w, '.stmenu .st-add', { noscroll: true }); out.push((await labs()).at(-1))
    await I.press(w, p.locator('.stmenu .st-lab').last(), { noscroll: true }); await I.key(w, 'Control+A'); await p.keyboard.type('LGB2'); await I.press(w, p.locator('.stmenu .st-up').last(), { noscroll: true }); await pic('stores-pencil'); out.push((await labs()).slice(-2))
    await I.press(w, p.locator('.stmenu .st-del').nth((await labs()).indexOf('LGB2')), { noscroll: true }); out.push(await labs())
    await I.press(w, '.stmenu .st-pen', { noscroll: true }); await I.pressAt(w, 5, 300); await I.sleep(300); return [out[1], out[2], JSON.stringify(out[3]) === JSON.stringify(out[0])]
  }, ['LGB', ['LGB2', 'CL'], true])
  const open = sel => p.locator(sel).evaluate(e => !e.hidden && !!e.getClientRects().length).catch(() => false)
  await step('"Cancel line" shut by each way', async () => {
    const out = {}, was = JSON.stringify(await wave(g))
    for (const [n, go] of [['cross', () => I.press(w, '#cxClose', { noscroll: true })], ['Escape', () => I.key(w, 'Escape')], ['outside', () => I.pressAt(w, 195, 60)]]) { await I.press(w, `${S} [data-lcx="0.${g}.1.0"]`); const o = await open('#cxPop'); await p.keyboard.type('half'); await go(); await I.sleep(350); out[n] = [o, await open('#cxPop'), await p.locator(S).count(), JSON.stringify(await wave(g)) === was] }
    return out
  }, { cross: [true, false, 1, true], Escape: [true, false, 1, true], outside: [true, false, 1, true] })
  await step('a line cancelled with a reason', async () => { await I.press(w, `${S} [data-lcx="0.${g}.1.0"]`); await p.keyboard.type('WX'); await pic('cancel-box'); await I.press(w, '#cxSave', { noscroll: true }); await I.sleep(300); return [(await rep('Nomad')).filter(x => /YB/.test(x)), await p.evaluate(g => { const a = window.DAYS[0].waves[g].formations[1].aircraft[0]; return JSON.stringify(a.cx) }, g)] })
  await step('un-cancelled', async () => { await I.press(w, `${S} [data-lcx="0.${g}.1.0"]`); await I.press(w, '#cxUn', { noscroll: true }); await I.sleep(300); return [(await rep('Nomad')).filter(x => /YB/.test(x)), await p.evaluate(g => !!window.DAYS[0].waves[g].formations[1].aircraft[0].cx, g)] }, [['YB  fly 420'], false])
  await step('"Sort all" shut by each way', async () => {
    const out = {}, was = JSON.stringify(await p.evaluate(() => window.DAYS[0]))
    for (const [n, go] of [['cross', () => I.press(w, '#sortAllClose', { noscroll: true })], ['Cancel', () => I.press(w, '#sortAllCancel', { noscroll: true })], ['Escape', () => I.key(w, 'Escape')], ['outside', () => I.pressAt(w, 195, 60)]]) {
      if (w.phone) { await I.press(w, "#schedBoard [aria-label^='More']", { noscroll: true }); await I.press(w, p.locator('button').filter({ hasText: 'Sort all' }).locator('visible=true').last(), { noscroll: true }) } else await I.press(w, '#sbSortAll', { noscroll: true })
      const o = await open('#sortAllPop'); await go(); await I.sleep(350); out[n] = [o, await open('#sortAllPop'), await p.locator(S).count(), JSON.stringify(await p.evaluate(() => window.DAYS[0])) === was]
    } return out
  }, { cross: [true, false, 1, true], Cancel: [true, false, 1, true], Escape: [true, false, 1, true], outside: [true, false, 1, true] })
  const full = await wave(g)
  await step('signed and published', async () => { const r = await I.publish(w, 'board'); return [r[1], r[2]] }, ['Publish day', 'ORIG'])
  await signOnly(w, 'board')
  await step('one line and one store changed', async () => { await I.typeLine(w, 'board', 0, g, 1, 'XA IN TIME 0745', 'Enter'); await I.press(w, `${S} [data-store="0.${g}.0.0.tpod"]`); return [(await wave(g)).it, (await wave(g)).f[0].split('|')[2], ((await I.pend(w, 'board')).btn[0] || '').replace(/[^\w ]/g, '').trim()] }, [['YB IN TIME 07:00', 'XA IN TIME 07:45'], 'tk2 bombs:MK82', '2pending'])
  const tab = async t => { if (!(await p.locator('.chgwin:visible').count())) { await I.press(w, `${S} .dpendbtn`); await I.sleep(300) } await I.press(w, p.locator('.chgwin .win-tab', { hasText: t }).first(), { noscroll: true }); return p.evaluate(() => document.querySelector('.chgwin .cw-body').innerText.replace(/\s+/g, ' ').slice(0, 420)) }
  await step('Changes, All changes', () => tab('All changes')); await step('Changes, To go out', () => tab('To go out')); await I.press(w, p.locator('.chgwin .win-x:visible').first(), { noscroll: true })
  await step('AL1', async () => { const r = await I.publish(w, 'board'); return [r[1], r[2]] }, ['Publish AL1', 'AL1'])
  await step('a look back at the first issue', async () => {
    await I.press(w, `${S} [data-planmenu="0"]`); await I.press(w, p.locator('.wavemenu [data-planpv]', { hasText: 'Original' }).first(), { noscroll: true }); await I.sleep(400)
    const t = await p.evaluate(() => [...document.querySelectorAll('#schedBoard .intimes')].filter(e => e.getClientRects().length).map(e => e.innerText.replace(/\s+/g, ' ')).join(' ¦ ')); await pic('look-back'); await I.press(w, `${S} [data-planmenu="0"]`); await I.press(w, '.wavemenu [data-plangolive]', { noscroll: true }); await I.sleep(300)
    return [/YB IN TIME 07:00/.test(t), /XA IN TIME 07:30/.test(t), /07:45/.test(t)]
  }, [true, true, false])
  await signOnly(w, 'board')
  await step('a line changed and put back', async () => { await I.typeLine(w, 'board', 0, g, 1, 'XA IN TIME 0600', 'Enter'); const a = ((await I.pend(w, 'board')).btn[0] || '').replace(/[^\w ]/g, '').trim(); await I.typeLine(w, 'board', 0, g, 1, 'XA IN TIME 0745', 'Enter'); await away(); const b = await I.pend(w, 'board'); return [a, /pending/.test(b.btn.join()), b.signed] }, ['1pending', false, 4])
  const t0 = await p.locator(`${S} [data-wsel="0.${g}"]:visible`).first().inputValue()
  await step('the wave made SC', async () => { await p.locator(`${S} [data-wsel="0.${g}"]:visible`).first().selectOption('SC'); await I.sleep(500); const r = await I.read(w, 'board', 0, g); return { it: (await wave(g)).it, drawn: r.drawn, bold: r.bold, havoc: await rep('Havoc'), nomad: await rep('Nomad') } })
  await p.locator(`${S} [data-itline="0|${g}|0"]:visible`).first().scrollIntoViewIfNeeded().catch(() => {}); await pic('SC-lines')
  await step('and back', async () => { await p.locator(`${S} [data-wsel="0.${g}"]:visible`).first().selectOption(t0); await I.sleep(500); const r = await I.read(w, 'board', 0, g); await away(); return [r.drawn, r.bold, (await rep('Havoc')).filter(x => /XA/.test(x)), (await rep('Nomad')).filter(x => /YB/.test(x)), /pending/.test((await I.pend(w, 'board')).btn.join())] }, [['YB IN TIME 07:00', 'XA IN TIME 07:45'], ['07:00', '07:45'], ['XA  fly 465'], ['YB  fly 420'], false])
  await step('the crew list', async () => { if (w.phone) { await I.press(w, p.locator('#schedBoard .ros-tab').locator('visible=true').last(), { noscroll: true }); await I.sleep(500) } const c = p.locator('#sbRoster .rpuck[data-person]:visible', { hasText: 'Havoc' }).first(); return c.evaluate(e => e.className + ' | ' + (e.title || '')) })
  if (w.phone) { await I.press(w, p.locator('#schedBoard .ros-tab').locator('visible=true').last(), { noscroll: true, fy: .3 }); await I.sleep(400) }
  await step('the day’s details', async () => { await I.press(w, `${S} [data-dayinfo="0"]`); await I.sleep(400); const t = await p.evaluate(() => [...document.querySelectorAll('.airpop,.modal,[role=dialog]')].filter(e => e.getClientRects().length && /Jul 13/.test(e.innerText)).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 330))[0]); return t }); await I.key(w, 'Escape'); await I.sleep(300)
  if (!(await p.locator(S).count())) await I.show(w, 'board', 0)
  await step('the bell', async () => { await I.press(w, '#sbBell', { noscroll: true }); await I.sleep(400); const t = await p.evaluate(() => [...document.querySelectorAll('[class*=bell]')].filter(e => e.getClientRects().length && e.innerText && e.innerText.length > 5).map(e => e.innerText.replace(/\s+/g, ' ').slice(0, 260))[0] || 'nothing'); return t }); await I.key(w, 'Escape'); await I.sleep(250); if (!(await p.locator(S).count())) await I.show(w, 'board', 0)
  await I.show(w, 'week', 0); const wk = await I.read(w, 'week', 0, g); I.check(id('Edit Schedule shows the same'), [wk.drawn, wk.bold], [['YB IN TIME 07:00', 'XA IN TIME 07:45'], ['07:00', '07:45']])
  await I.show(w, 'board', 0); await step('Insights', async () => { if (w.phone) { await I.press(w, "#schedBoard [aria-label^='More']", { noscroll: true }); await I.press(w, '#sbMoreInsights', { noscroll: true }) } else await I.press(w, '#sbInsights', { noscroll: true }); await I.sleep(700); return p.evaluate(() => document.querySelector('#insightModal:not([hidden])')?.innerText.split(/\s+/).join(' ').slice(0, 300) || 'NOT OPEN') }); await I.key(w, 'Escape')
  await I.reload(w); I.check(id('after a reload'), [(await wave(g)).it, (await wave(g)).f], [['YB IN TIME 07:00', 'XA IN TIME 07:45'], full.f.map((x, i) => i ? x : x.replace('tpod ', ''))])
  await p.waitForFunction(() => !/Saving/.test(document.body.innerText)); await I.sleep(500); await p.reload(); await I.sleep(700); await I.login(w, 'us'); await I.sleep(400)
  await step('the member’s view', async () => { const l = p.locator('#vWeek .day[data-day="0"] .intimes').locator('visible=true').nth(g); await I.centre(w, l); return l.evaluate(e => [...e.querySelectorAll('span')].filter(x => !x.closest('b')).map(x => [x.textContent, x.querySelector('b')?.textContent || ''])) }, [['YB IN TIME 07:00', '07:00'], ['XA IN TIME 07:45', '07:45']])
})
