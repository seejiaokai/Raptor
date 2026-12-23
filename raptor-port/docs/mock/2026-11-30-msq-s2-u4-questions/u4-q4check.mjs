// u4-q4check - on the phone, after "+ Add a person" is tapped: where the keys stand, the page's zoom, and the "Add person"
// button's own look (its ring) with and without the keys on it. Reads only.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { world, signIn, users, tap, FACT, close, closeAll, TMP } from './u4-lib.mjs'
import { setVal } from './u4-draw-lib.mjs'
const w = await world({ phone: true, state: JSON.parse(readFileSync(resolve(TMP, 'world.json'), 'utf8')) })
const look = () => w.page.evaluate(() => {
  const b = document.querySelector('#accAdd'); const c = getComputedStyle(b)
  return { active: document.activeElement?.id || document.activeElement?.tagName, scale: visualViewport.scale, outline: c.outlineStyle + ' ' + c.outlineColor, shadow: c.boxShadow, border: c.borderColor, disabled: b.disabled }
})
try {
  await signIn(w, 'ad9'); await users(w)
  await tap(w, '#accAddOpen', 700); FACT('afterOpen', await look())
  await setVal(w, '#accAddCs', 'Viper'); FACT('afterCs', await look())
  await w.page.locator('#accAddBlock h4').tap(); FACT('afterNeutral', await look())
  await w.page.evaluate(() => document.activeElement?.blur()); FACT('afterBlur', await look())
} finally { await close(w); await closeAll() }
