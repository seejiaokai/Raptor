import { see, words } from '../plain.mjs'
export default async k => {
  k.out('browser', k.ver, 'app width', await k.p.evaluate(() => innerWidth + 'x' + innerHeight + ' ' + navigator.userAgent))
  k.out(await k.pic('start'))
  k.out(await words(k)); k.out(await see(k))
}
