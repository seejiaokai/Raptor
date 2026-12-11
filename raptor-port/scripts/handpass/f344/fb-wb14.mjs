// WB14 — a Leave War window (a person's window from Balances) open over a filtered Balances at the pick: nothing typed; then one box typed. RECORD the card, and that the bar and Balances' people agree afterwards, the box empty.
const L = await import('./fb-lib.mjs')
const { A, sleep, say, mk, check, row, shot } = L
A.lot('wb14', 'fb-wb14 v1')
const win = s => s.page.evaluate(() => [...document.querySelectorAll('.floatwin, [role=dialog], .modal, .sheet')].filter(w => w.getBoundingClientRect().width > 1).map(w => ({ cls: w.className.toString().slice(0, 40), txt: w.textContent.replace(/\s+/g, ' ').trim().slice(0, 140), inputs: [...w.querySelectorAll('input, textarea, select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id || e.dataset.testid || e.placeholder || e.tagName) })))
const card = s => s.page.evaluate(() => { const c = [...document.querySelectorAll('[role=dialog], .modal, .confirm, .card')].find(e => e.getBoundingClientRect().width > 1 && /Discard|Keep editing/i.test(e.textContent)); return c ? c.textContent.replace(/\s+/g, ' ').trim().slice(0, 200) : null })
const btnByText = async (s, re, tag) => s.page.evaluate(([src, tag]) => { const b = [...document.querySelectorAll('button')].find(e => e.getBoundingClientRect().width > 1 && new RegExp(src, 'i').test(e.textContent.trim())); if (!b) return null; b.setAttribute('data-f344b', tag); return b.textContent.trim() }, [re.source, tag])
for (const size of [A.DESK, A.PHONE]) {
  const tag = size.touch ? 'p' : 'd'
  for (const typed of [false, true]) {
    const t = `${tag}-${typed ? 'typed' : 'nothing'}`
    const s = await mk(size, 'base')
    await A.signIn(s, 'ad')
    await L.toBal(s); await L.balType(s, 'Reaper')
    const bb = await L.bal(s)
    const nameBtn = '[data-testid^="bal-name-"]'
    await A.press(s, nameBtn, `${t}-1-person-window`, 800)
    const w0 = await win(s)
    say(t, 'windows', JSON.stringify(w0))
    if (typed) {
      const inp = s.page.locator('.bidsheet #pw-LVE').filter({ visible: true }).first()
      const okf = await s.page.evaluate(() => { const e = document.querySelector('[data-testid="pw-LVE"]'); if (!e) return false; e.focus(); return true }); if (okf) { await s.page.keyboard.type('7'); await sleep(300); say(t, 'typed 7 in the LVE box:', await s.page.evaluate(() => document.querySelector('[data-testid="pw-LVE"]').value)) } else say(t, 'no box in the window')
    }
    await shot(s, `${t}-2-window-ready`)
    await L.pickVia(s, 149, `${t}-3-pick149`); await sleep(1000)
    const c = await card(s); const w1 = await A.where(s); const bar = await L.barNum(s)
    await shot(s, `${t}-4-after-pick`)
    say(t, 'card', c, 'bar', bar, 'page', w1.page, 'windows', JSON.stringify(await win(s)).slice(0, 200))
    let discarded = null
    if (c) {
      const keep = await btnByText(s, /Keep editing/, 'k')
      await A.press(s, '[data-f344b="k"]', `${t}-5-keep-editing`, 700)
      const stillBar = await L.barNum(s); const wk = await win(s)
      row(`${t} WB14: the card (${c}); Keep editing — bar ${stillBar}, window still up`, 'RECORD', { card: c, stillBar, windowsAfterKeep: wk.length, balances: await L.bal(s) }, [])
      await L.pickVia(s, 149, `${t}-6-pick-again`); await sleep(900)
      const d = await btnByText(s, /Discard/, 'd'); if (d) await A.press(s, '[data-f344b="d"]', `${t}-7-discard`, 1200)
      discarded = true
    }
    await sleep(600)
    const bar2 = await L.barNum(s); const b = await L.bal(s)
    const p9 = await shot(s, `${t}-8-settled`)
    /* Balances' people agree with the bar */
    const first149 = ['Kestrel', 'Osprey', 'Merlin', 'Harrier'].some(n => b.first.some(f => f.startsWith(n)))
    row(`${t} WB14: after the pick (card: ${c ? 'yes' : 'no'}) — bar ${bar2}, Balances people ${b.people} (${b.first.join(',')}), box ${JSON.stringify(b.box)}`, bar2 === '149' && (b.box === '' || b.box === null) && first149 ? 'PASS' : (bar2 === '149' ? 'FAIL' : 'RECORD'), { bar: bar2, b, discarded, page: (await A.where(s)).page, windows: (await win(s)).length }, [p9])
  }
}
await A.finish()
