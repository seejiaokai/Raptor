// g2-world2 v1 (chat 441 G2): adds to world g2 a medical input of Osprey ("Finch") on 149, Mon 13 Jul, filed by Kestrel
// through the Medical tab; saves world g2m.
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { mk, done, closeAll, signIn, signOut, go, hit, vis, sleep, say, J, shot, W, waitNote, TMP } from './g2-lib.mjs'
say('g2-world2 v1')
const s = await mk({ state: W('g2') }); const P = s.page
try {
  await signIn(s, 'kestrel'); await go(s, 'inputs'); await sleep(600)
  await hit(s, '#inMedBtn', 800); await hit(s, '#medNew', 900)
  const form = P.locator('text=New input').first().locator('xpath=ancestor::*[.//select][1]')
  const sels = P.locator('select').filter({ visible: true })
  say('selects', await sels.count())
  await sels.nth(0).selectOption({ label: 'Osprey' })
  say('person now', await sels.nth(0).inputValue(), 'type', await sels.nth(1).inputValue())
  say('inputs', J(await P.evaluate(() => [...document.querySelectorAll('input, textarea')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.id + '|' + e.type + '|' + (e.placeholder || '') + '|' + (e.getAttribute('aria-label') || '')))))
  await P.locator('#inpEditRmk').fill('G2 medical remark for Osprey')
  const d13 = P.locator('button').filter({ hasText: /^13$/ }).filter({ visible: true })
  say('13 buttons', await d13.count())
  await hit(s, d13.last(), 500)
  await shot(s, 'world2-form')
  const addB = P.locator('button').filter({ hasText: /^Add$/ }).filter({ visible: true })
  say('add buttons', await addB.count())
  await hit(s, addB.last(), 900)
  const DOC = 'D:/raptor-work/441/walks/g2/g2-doc.png'
  writeFileSync(DOC, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'))
  say('file inputs', await P.locator('input[type=file]').count(), 'Upload btns', await P.locator('button').filter({ hasText: /^Upload$/ }).count())
  await shot(s, 'world2-dialog')
  await P.locator('input[type=file]').first().setInputFiles(DOC); await sleep(1500); await shot(s, 'world2-uploaded')
  say('after upload buttons', J(await P.evaluate(() => [...document.querySelectorAll('button')].filter(e => e.getBoundingClientRect().width > 1).map(e => e.textContent.trim()).filter(t => /^(Add|Save|Upload|No document|Cancel)$/.test(t)))))
  await P.mouse.click(1198, 460); await sleep(700)
  say('dialog still?', await P.getByText('No medical document').count())
  await hit(s, P.locator('#inpEditSave'), 900)
  say('note', await waitNote(s, 3000)); await sleep(800); await shot(s, 'world2-after')
  say('page text', (await P.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 500))
  await signOut(s)
  writeFileSync(resolve(TMP, 'worlds', 'g2m.json'), J(await s.ctx.storageState())); say('saved g2m', 'errs', J(s.errs))
} catch (e) { say('ERROR', e.message.slice(0,500)); await shot(s, 'world2-error').catch(() => {}) }
await done(s); await closeAll()
