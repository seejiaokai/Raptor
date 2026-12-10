import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas, openInputWindow, inputsList } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await K.signIn(s, 'ad2')
const badge = () => page.evaluate(() => document.querySelector('#roleBadge')?.textContent.trim())
await pressAt(s, '#roleBadge', 1200)
say('to member', await badge(), J(await state(s)))
await K.shot(s, 'we-w12b-1-member')
say('topnav in member', J(await page.evaluate(() => [...document.querySelectorAll('#topnav a')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()))))
// open own input in the member view
const ok = await openInputWindow(s, 'Member typed we-m')
say('member + Input opened', ok, J(await state(s)))
await K.shot(s, 'we-w12b-2-member-input')
// the badge is covered by the window? find what is at the badge point
const bx = await K.boxOf(s, '#roleBadge')
say('badge box', J(bx), 'element there', await page.evaluate(b => { const e = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2); return e ? (e.id || e.className.toString().slice(0, 30)) : null }, bx))
await pressAt(s, '#roleBadge', 1200)
say('after press 1 on badge', await badge(), J(await state(s)))
await K.shot(s, 'we-w12b-3-after-press1')
if ((await badge()) !== 'Hunter · Admin') { await pressAt(s, '#roleBadge', 1200); say('after press 2', await badge(), J(await state(s))); await K.shot(s, 'we-w12b-4-after-press2') }
say('window left?', J(await page.evaluate(() => [...document.querySelectorAll('.floatwin')].filter(b => b.getBoundingClientRect().width > 1).length)), 'topnav', J(await page.evaluate(() => [...document.querySelectorAll('#topnav a')].filter(b => b.getBoundingClientRect().width > 1).map(b => b.textContent.trim()))))
await inputsList(s)
say('Inputs list has typed text', await pageHas(s, 'we-m'))
await K.shot(s, 'we-w12b-5-admin-inputs')
// Tab key goes where
await page.keyboard.press('Tab'); say('tab focus', J((await state(s)).focus))
// member -> admin with Admin->Users? now member on 149: badge on 149
say('errs', J(s.errs))
await K.done(s); await K.closeAll()
