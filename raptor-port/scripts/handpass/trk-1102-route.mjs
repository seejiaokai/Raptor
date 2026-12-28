/* Chat 646, 29 Dec 26: the host's one press of the main route on the built app (read-first order, D4692), and the recipe the walkers' orders name.
     cd D:/raptor-work/646/trk-small/raptor-port ; HP_SHOTS=D:/raptor-work/646/walk/host WALK_PORT=auto node --import ./scripts/pc-browser.mjs D:/raptor-work/646/walk/host-route.mjs [phone]
   The base world by the app's own controls, Export with one tick, the delete, the empty chart. It reads the store, it writes nothing into it. */
const LIB = 'file:///' + process.cwd().replaceAll('\\', '/') + '/scripts/handpass/trk-w1-lib.mjs'
const { open, shot, log, dlg, DESK, PHONE, sleep, menu, pickSyl, pickCrew, crewLabels, sylLabels, toPage, toTracker, saveLit, arrangeOn, arrangeOff, addBall, tapBall, dlgUp, dlgText, finishWalk, core } = await import(LIB)
const phone = process.argv.includes('phone'), T = phone ? 'P-' : 'D-'
console.log('host-route v4', phone ? 'phone' : 'desktop')
const bad = [], r = await open({ size: phone ? PHONE : DESK, touch: phone }), page = r.page || r
page.on('pageerror', e => bad.push('PAGE ' + e.message)); page.on('console', m => { if (m.type() === 'error') bad.push('CONSOLE ' + m.text()) })
const say = (k, v) => console.log(k + ':', typeof v === 'string' ? v : JSON.stringify(v))
const info = async on => { if (phone) { await page.click(`[data-view="${on ? 'info' : 'flow'}"]`); await sleep(250) } }
async function addMan(cs) {
  await info(true); await page.locator('#addStu').click(); await page.waitForSelector('#dlgList .dlg-item')
  await page.locator('#dlgList .dlg-item', { hasText: cs }).first().click(); await sleep(200)
  if (await page.locator('#dlgOk').isVisible().catch(() => false)) await page.click('#dlgOk')
  await sleep(700); await info(false)
}
await menu(page, 'course', 'addCourse'); await dlg(page, { value: 'WALK 1' }); await sleep(600)
await menu(page, 'syl', 'addSyl'); await dlg(page, { value: 'SMALL' }); await sleep(600)
await arrangeOn(page); say('acad', await addBall(page, '+ Acad', 'AC-1')); say('sim', await addBall(page, '+ Sim', 'SI-1'))
await page.locator('#saveChanges').first().click(); await sleep(800); await arrangeOff(page); await sleep(400)
if (await dlgUp(page, 600)) { say('question after leaving the layout', await dlgText(page)); await page.click('#dlgOk') }
await addMan('Cinder'); await addMan('Blade'); say('crew on SMALL', await crewLabels(page))
await menu(page, 'syl', 'addSyl'); await dlg(page, { value: 'EMPTY' }); await sleep(600)
await addMan('Cinder'); await addMan('Blade'); say('crew on EMPTY', await crewLabels(page)); await shot(page, T + '1-empty-both')
/* Export: one tick */
await page.evaluate(() => { try { delete window.showSaveFilePicker } catch (_) {} window.showSaveFilePicker = undefined })
await menu(page, 'file', 'exportBtn'); await page.waitForSelector('#copyModal', { state: 'visible' })
const read = async () => ({ ticked: await page.locator('#copySylList input:checked').count(), of: await page.locator('#copySylList input').count(), students: await page.isChecked('#copyStudents'), line: (await page.locator('#copyModal .mini').allInnerTexts()).join(' | '), warn: await page.locator('#copyWarn').innerText().catch(() => '') })
say('as opened', await read()); await shot(page, T + '2-export-open')
await page.click('#copyStudents'); await sleep(250); say('after the tick', await read()); await shot(page, T + '3-export-ticked')
await page.click('#copyStudents'); await sleep(250); say('unticked', await read())
await page.click('#copyStudents'); await sleep(250)
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click('#copyOk')])
say('file', dl.suggestedFilename()); if (await dlgUp(page, 4000)) { say('said', (await dlgText(page)).replace(/\s+/g, ' ')); await shot(page, T + '4-exported'); await page.click('#dlgOk') }
say('syllabi on the Tracker', (await sylLabels(page)).length)
/* the delete */
await toPage(page, 'admin'); await sleep(500)
if (phone) { await page.locator('.adm-cat', { hasText: 'Users' }).first().click(); await sleep(400) }
await page.fill('#accFind', 'Cinder'); await sleep(400); await page.locator('.acc-row .acc-tap', { hasText: 'Cinder' }).first().click(); await sleep(400)
await page.locator('#accEdDel').click(); await sleep(600); await shot(page, T + '5-delete-armed'); say('armed', await page.locator('#accEdDel').innerText())
await page.locator('#accEdDel').click(); await sleep(900); say('toast', await page.locator('#toastEl').innerText().catch(() => ''))
await toPage(page, 'tracker').catch(() => {}); await page.waitForSelector('#activeSel, #addStu', { state: 'attached' }); await sleep(900); say('on EMPTY after the delete', await crewLabels(page)); await shot(page, T + '6-empty-after')
await pickSyl(page, 'SMALL'); await sleep(700); say('on SMALL after the delete (he had events to do)', await crewLabels(page))
say('errors', bad)
await finishWalk(0)
