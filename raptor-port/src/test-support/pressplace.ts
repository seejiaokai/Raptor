/* TEST WORLDS ONLY — never imported by the app (test-support/no-app-import.test.ts holds that).

   WHERE A MADE-UP PRESS LANDS. jsdom lays nothing out, so a press given no place lands at (0, 0), whatever it is made on, and pressing
   a control and then the answer of the question it raised reads as the same spot pressed twice at once: a double tap, which answers
   nothing (ui/AskCard.tsx useOffCard; D4347, D287 (3)). On a screen the two are apart. Each thing pressed has a place of its own here, the same one
   each time it is pressed, so a test that means a double tap presses one thing twice. */
const places = new WeakMap<Element, number>()
let last = 0
export const placeOn = (el: Element): { clientX: number; clientY: number } => {
  if (!places.has(el)) places.set(el, ++last)
  return { clientX: places.get(el)! * 100, clientY: 50 }
}
