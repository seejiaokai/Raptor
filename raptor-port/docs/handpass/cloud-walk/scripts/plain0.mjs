import { run } from './ev-lib.mjs'
// the plain round: only what the screen shows; words, no list of controls
await run([['plain0', 'P', async k => {
  k.say('browser', k.ver, 'date', await k.p.evaluate(() => new Date().toString()))
  await k.pic('home')
  await k.press('#burger', 700, 'menu')
}], ['plain0', 'D', async k => { await k.pic('home'); k.say(await k.text('#topnav')) }]])
