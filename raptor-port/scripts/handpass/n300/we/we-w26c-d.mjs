import * as K from '../kr-d-lib.mjs'
import { say, sleep, pressAt, state, pressText, pageHas } from './we-common.mjs'
const J = JSON.stringify
const s = await K.open('base'); const { page } = s
await page.fill('#luser', 'mako'); await page.fill('#lpass', 'x')
await pressAt(s, '#loginForm button[type=submit]', 1500)
const ctl = () => page.evaluate(() => [...document.querySelectorAll('input,select')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'luser' && b.id !== 'lpass').map(b => (b.id || b.name) + ':' + b.tagName + '=' + b.value + (b.tagName === 'SELECT' ? '[' + [...b.options].map(o => o.value + '/' + o.text).join('|') + ']' : '')))
say('request form', J(await ctl()))
const ids = await page.evaluate(() => [...document.querySelectorAll('input,select')].filter(b => b.getBoundingClientRect().width > 1 && b.id !== 'luser' && b.id !== 'lpass').map(b => b.id))
say('ids', J(ids))
for (const id of ids) {
  const tag = await page.evaluate(id => document.getElementById(id)?.tagName, id)
  if (tag === 'SELECT') { const opts = await page.evaluate(id => [...document.getElementById(id).options].map(o => o.value), id); const v = id.toLowerCase().includes('sq') ? '142' : (opts.find(o => /^p|pilot/i.test(o)) || opts[1]); await page.selectOption('#' + id, v).catch(e => say('sel fail', id, String(e).slice(0, 80))) }
  else { await pressAt(s, '#' + id, 150); await page.keyboard.type(id.toLowerCase().includes('ini') ? 'MK' : 'Mako', { delay: 30 }) }
}
say('filled', J(await ctl()))
await K.shot(s, 'we-w26c-0-request-form')
await pressAt(s, '#accSend', 1500)
say('after send', J(await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 300))))
await K.shot(s, 'we-w26c-1-sent')
await pressAt(s, '#accOut', 800).catch(() => {})
await page.waitForSelector('#luser:visible', { timeout: 10000 }).catch(() => say('no login back'))
await K.signIn(s, 'ad')
await K.users(s)
say('waiting', J(await page.evaluate(() => [...document.querySelectorAll('#accWaitHead, #accWaitHead ~ *')].filter(b => b.getBoundingClientRect().width > 1).slice(0, 8).map(b => (b.id || b.className.toString().slice(0, 20)) + ':' + b.textContent.replace(/\s+/g, ' ').slice(0, 80)))))
await K.shot(s, 'we-w26c-2-users')
say('buttons', J(await page.evaluate(() => [...document.querySelectorAll('#page-admin button')].filter(b => b.getBoundingClientRect().width > 1 && /give|access|decline|ignore|reject/i.test(b.textContent)).map(b => (b.id || '') + ' ' + b.textContent.replace(/\s+/g, ' ').trim().slice(0, 30)))))
say('errs', J(s.errs))
await K.saveWorld(s, 'we-mako-waiting').then(n => say('saved world keys', n))
await K.done(s); await K.closeAll()
