
// ---- fixes-2 additions (f2-lib.mjs = f2-base.mjs + this file) ----
export const VERSION = 'f2 v1'
export const res = (globalThis.__res ||= [])
// a check: its name, whether it holds, what was read, its picture
export const ok = (name, cond, got, picture) => { const s = `${cond === null ? 'NOT WALKED' : cond ? 'PASS' : 'FAIL'} ${name} — ${typeof got === 'string' ? got : JSON.stringify(got)}${picture ? ' [' + picture + ']' : ''}`; res.push(s); say(s); appendFileSync(OUT + '/checks-' + RUN + '.txt', s + '\n'); return cond }
const settleSave = async p => { await sleep(600); await p.waitForFunction(() => !document.body.innerText.includes('Saving…'), null, { timeout: 8000 }).catch(() => {}) }
export { settleSave }
// type in one of the board's boxes, leaving it by Tab
export async function typeB(p, key, val) {
  const l = vis(p, `#schedBoard [data-bfld="${key}"]`); await l.scrollIntoViewIfNeeded(); await press(p, l)
  await p.keyboard.press('Control+a'); await p.keyboard.type(val); await p.keyboard.press('Tab'); await sleep(250)
  const v = await vis(p, `#schedBoard [data-bfld="${key}"]`).inputValue().catch(() => 'gone'); if (v !== val) say(`   (typed ${val} in ${key}, it reads ${v})`)
}
export const order = (p, pre) => p.evaluate(pre => [...document.querySelectorAll('#sbBoard [data-bfld]')].filter(e => e.getClientRects().length && e.dataset.bfld.startsWith(pre)).map(e => [e.dataset.bfld, e.value]), pre)
// the rows of a list in drawn order: names and starts only
export const rowsOf = async (p, pre) => (await order(p, pre)).filter(x => /\.(prog|cs|role|label|to|str)$/.test(x[0])).map(x => x[1]).join(' ')
// a tab of the changes window, read; d = the day's number, null = the week
export async function hist(p, tabWords = 'All changes', d = null, pname) {
  await closeAll(p); if (!(await p.evaluate(() => window.CURPAGE === 'editsched'))) await go(p, 'editsched'); await openWin(p); await winDay(p, d); await winTab(p, tabWords)
  if (tabWords === 'All changes') { const v = p.locator('.chgwin .cw-view button').nth(1); if (await v.count()) await press(p, v) }
  const r = await winRead(p); if (pname) r.pic = await pic(p, pname); await closeAll(p); return r
}
// the numbers a scheduler sees: the day's heading, the top clock, "New to you" with its lines
export async function nums(p, d, { reload = true, pname } = {}) {
  if (reload) await signIn(p)
  await go(p, 'editsched')
  const r = await p.evaluate(d => { const T = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; const h = document.querySelector(`#eWeek .day[data-day="${d}"] .day-head`); const w = h.querySelector('.dpend:not(.dhist)'); const c = document.querySelector('#histBtn .chgnum'); return { head: w ? T(w) : '-', dot: !!h.querySelector('.dnewdot'), clock: c && c.getClientRects().length ? T(c) : '-' } }, d)
  const h = await hist(p, 'New to you', null, pname); r.tab = h.tabs[0]; r.lines = h.lines; r.pic = h.pic; return r
}
export const none = n => n.head === '-' && n.clock === '-' && / 0$/.test(n.tab) && !n.lines.length
export const one = n => n.head === '1 new' && n.clock === '1' && / 1$/.test(n.tab)
// a row dragged by its grip onto another row's upper or lower part, on the board, by the mouse
export async function dragRow(p, from, to, below = true, pname) {
  const g = vis(p, `#sbBoard [data-move="${from}"] .sb-grip`), t = vis(p, `#sbBoard [data-move="${to}"]`)
  await t.scrollIntoViewIfNeeded(); await g.scrollIntoViewIfNeeded(); await sleep(150)
  const a = await g.boundingBox(); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down(); await sleep(250); await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + 6, { steps: 3 })
  const b = await t.boundingBox(); await p.mouse.move(b.x + 40, b.y + (below ? b.height * .85 : b.height * .15), { steps: 10 }); await sleep(250); if (pname) await pic(p, pname); await p.mouse.up(); await sleep(500)
}
export const SORTS = { g: ['g.1', 'gr:1', 'Ground'], d: ['d.1.0', 'dr:1.0', 'Duty'], p: ['p.1', 'ap:1', 'Programme'], w: ['w.1.0', 'ff:1.0', 'Flying'], s: ['s.1.oft', 'sr:1.oft', 'Sim'] }

// ---- signing and publishing, on the open board of day d ----
export async function publishDay(p, d) {
  if (!(await vis(p, '#sbBoard').count())) await board(p, d)
  for (const [k, who] of [['cur', 'ignite'], ['sked', 'bane'], ['plan', 'stiff'], ['appr', 'pump']]) { const l = vis(p, `#schedBoard [data-sign="${k}"]`); await l.scrollIntoViewIfNeeded(); await l.selectOption(who); await sleep(150) }
  await press(p, `#schedBoard [data-beak="${d}"], #schedBoard [data-alpub="${d}"]`); await sleep(500)
  const t = await p.evaluate(() => document.querySelector('#sbSignBar .verchip').textContent.trim())
  say(`   ${p.who} publishes ${D[d]}: ${t} · note ${await toast(p)}`); if (/DRAFT/.test(t)) throw Error('did not go out: ' + t); return t
}
export const agree = n => { const t = +n.tab.replace(/^.* /, ""); return (n.head === "-" ? 0 : +n.head.replace(/ new.*/, "")) === t && (n.clock === "-" ? 0 : +n.clock) === t && (t > 0) === (n.lines.length > 0) }
// the control, the words of its own name, the row's key on the board, the reason
export const CXS = { line: ['data-lcx="1.0.0.0"', /VL/, 'ff:1.0.0.cs', 'WX'], duty: ['data-drcx="1.0.0"', /SDO/, 'dr:1.0.0.role', 'MX'], sim: ['data-srcx="1.oft.0"', /EP-5/, 'sr:1.oft.0.label', 'SIM U/S'], ground: ['data-grcx="1.0"', /OPS BRIEFER/, 'gr:1.0.prog', 'CREW'], programme: ['data-pcx="1.0"', /SODB/, 'ap:1.0.prog', 'NO ROOM'], input: ['data-grcx="1.3"', /APPOINTMENT/, 'gr:1.3.prog', 'MOVED'] }
export async function cxOn(p, sel, why) { await press(p, `#schedBoard [${sel}]`); await vis(p, '#cxReason').waitFor({ timeout: 3000 }); await vis(p, '#cxReason').fill(why); await press(p, '#cxSave'); await sleep(300) }
export async function cxOff(p, sel) { await press(p, `#schedBoard [${sel}]`); if (await vis(p, '#cxUn').count()) await press(p, '#cxUn'); await sleep(300) }
export const undoIt = async p => { const b = vis(p, '#undoBtn'); if (!(await b.count())) { say('no Undo here'); return false } if (await b.isDisabled()) { say('Undo grey: ' + await b.getAttribute('title')); return false } await press(p, b); await sleep(400); say('Undo: ' + await toast(p)); return true }
