// g1-util v1 (chat 441 walker G1): helpers over g1-lib for the Users rows
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { vis, sleep, say, J, shot, hit, waitNote, noteNow, rowTap, TMP, bellLines, users, pick, go, map, compact, as, signOut, signIn } from './g1-lib.mjs'
export * from './g1-lib.mjs'
export async function saveWorld(s) { mkdirSync(resolve(TMP, 'worlds'), { recursive: true }); writeFileSync(resolve(TMP, 'worlds', 'g1.json'), J(await s.ctx.storageState())); say('  saved world g1') }
/* the open row: every control, with disabled/readonly state, role options, and the row's own text (the greyed lines) */
export const ctl = s => s.page.evaluate(() => {
  const ed = [...document.querySelectorAll('#page-admin .acc-edit')].find(e => e.getBoundingClientRect().height > 1); if (!ed) return null
  const t = e => e.textContent.replace(/\s+/g, ' ').trim()
  const out = {}
  out.name = (ed.closest('.acc-row')?.querySelector('.acc-name')?.childNodes[0]?.textContent || '').trim()
  const mail = ed.querySelector('#accEdName'); out.mail = mail ? { v: mail.value, dis: mail.disabled, ro: mail.readOnly } : null
  const role = ed.querySelector('#accEdRole'); out.role = role ? { v: role.value, dis: role.disabled, opts: [...role.options].map(o => o.value + (o.disabled ? '(DIS)' : '')) } : null
  out.lines = [...ed.querySelectorAll('[aria-label^="Access to "]')].map(g => g.getAttribute('aria-label').replace('Access to ', '') + ':' + [...g.querySelectorAll('button[data-line]')].map(b => b.dataset.line + (b.disabled ? '(DIS)' : '') + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join(','))
  out.btns = [...ed.querySelectorAll('button:not([data-line])')].filter(b => b.getBoundingClientRect().width > 1).map(b => (b.id || t(b)) + (b.disabled ? '(DIS)' : ''))
  out.text = t(ed).replace(/What each role allows.*$/, '').slice(0, 500)
  return out
})
export async function openRowCtl(s, cs, where = 'p') { const r = await rowTap(s, cs, where); await sleep(300); return { r, c: await ctl(s) } }
export const cancelRow = async s => { if (await vis(s, '#accEdCancel').count()) await hit(s, '#accEdCancel', 400) }
/* press a line button for a squadron (only when enabled) */
export async function pressLine(s, num, v) { const b = vis(s, `#page-admin .acc-edit [aria-label="Access to ${num}"] button[data-line="${v}"]`).first(); if (!(await b.count())) return 'none'; if (await b.isDisabled()) return 'disabled'; await hit(s, b, 300); return 'pressed' }
export async function setRole(s, v) { const sel = vis(s, '#accEdRole').first(); const dis = await sel.evaluate((e, v) => { const o = [...e.options].find(o => o.value === v); return !o ? 'noopt' : o.disabled ? 'disabled' : 'ok' }, v); if (dis !== 'ok') return dis; await sel.selectOption(v); await sleep(250); return 'set' }
/* Save/Suspend/Archive/Delete: press and read the toast + the row text afterwards */
export async function press1(s, id, ms = 3000) { const b = vis(s, '#' + id).first(); if (!(await b.count())) return { r: 'none' }; if (await b.isDisabled()) return { r: 'disabled' }; await hit(s, b, 300); const n = await waitNote(s, ms); return { r: 'pressed', note: n } }
export const toastAll = s => s.page.evaluate(() => [...document.querySelectorAll('#toastEl, [role=alert], [role=status], .acc-err, .acc-note, .adm-err')].filter(e => e.getBoundingClientRect().height > 1).map(e => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 240)))
export const undoState = s => s.page.evaluate(() => { const u = document.querySelector('#undoBtn'); return u ? { dis: u.disabled, title: u.title || '', aria: u.getAttribute('aria-label') || '' } : null })
export const topPages = s => s.page.evaluate(() => [...document.querySelectorAll('#topnav a[data-page], #drawerNav a[data-page]')].filter(a => a.getBoundingClientRect().width > 1).map(a => a.dataset.page))
export const ROWSOUT = []
