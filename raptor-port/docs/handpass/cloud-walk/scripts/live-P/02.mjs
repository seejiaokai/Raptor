import { see, words, on } from '../plain.mjs'
export default async k => {
  await on(k, 'Menu', 'menu'); k.out(await words(k))
  await on(k, 'Leave War', 'leavewar', 1500); k.out(await words(k)); k.out(await see(k))
}
