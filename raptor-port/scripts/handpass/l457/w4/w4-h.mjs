// g3-h v1 - helpers shared by the g3 scripts (chat 441 walker G3)
import { say, shot, signIn, signOut, users, hit, sleep, vis, rowTap, openRow, noteNow, waitNote, J, bellOpen, bellClose, go, press } from './w4-lib.mjs'
export const PHONE = process.env.PHONE === '1'
export const P = PHONE ? 'p' : 'd'
/* a new person asks for access (card after an unknown sign-in) */
export async function requestAccess(s, user, sq, cs, ini, seat = 'Pilot') {
  await signIn(s, user, 'pw')
  await s.page.selectOption('#accSqn', sq)
  await s.page.fill('#accCs', cs); await s.page.fill('#accIni', ini)
  await s.page.selectOption('#accSeat', { label: seat })
  await s.page.selectOption('#accCat', { index: 1 })
  await hit(s, '#accSend', 1200)
}
export const bodyText = s => s.page.evaluate(() => document.body.innerText.replace(/\n+/g, ' | '))
/* all drawn buttons/inputs of a root, for logging */
export const ctl = (s, root) => s.page.evaluate(r => [...document.querySelectorAll(r + ' button, ' + r + ' input, ' + r + ' select')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.tagName[0] + '#' + (e.id || '') + '|' + (e.textContent || e.value || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 40) + (e.disabled ? '|OFF' : '')).join(' ; '), root)
/* the bell's lines, read with the bell opened and a picture (a lit bell's first tap may open nothing: it takes the admin to the waiting requests) */
export async function bell(s, name) {
  const firstLit = await s.page.evaluate(() => document.querySelector('#notifyBell')?.className || '')
  await bellOpen(s); await sleep(500)
  if (!(await vis(s, '[data-testid="bell-list"]').count())) { say('  bell: first tap opened nothing (class was "' + firstLit + '"); tapping again'); await bellOpen(s); await sleep(500) }
  const t = await s.page.evaluate(() => { const l = document.querySelector('[data-testid="bell-list"]'); return l ? l.innerText.replace(/\n+/g, ' | ') : '(no list)' })
  if (name) await shot(s, name)
  await bellClose(s)
  return t
}
/* sign-in given to a roster-only person on Admin -> Users (as an admin already signed in on Users) */
export async function giveSignIn(s, cs, mail, role = 'Member', where = 'p') {
  const pid = await rowTap(s, cs, where)
  if (!pid || pid === 'disabled') return null
  await s.page.fill('#accGiveName', mail)
  if (role !== 'Member') await s.page.selectOption('#accGiveRole', { label: role })
  await hit(s, '#accGive', 700)
  const n = await waitNote(s)
  return { pid, note: n }
}
export const toast = async s => (await waitNote(s, 2500)) || ''
export async function cancelRow(s) { await vis(s, '#accEdCancel').count() && await hit(s, '#accEdCancel', 500) }
