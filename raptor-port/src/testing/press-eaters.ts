/* A TEST NEVER LEAVES ITS PRESS-EATER TO THE NEXT ONE — loaded into every test file of both suites by marks-guard.ts.

   A press off a question card, and the second tap on an answer, are eaten by listeners on the window that outlive the page by up to
   half a second (ui/AskCard.tsx swallowRest and eatAnswerTwin). In the app that is what they are for; between two tests it made the next
   test's first click go unheard, only when the machine was quick enough. So each test's end ends them, by the file's own switch, for
   every card the test file has loaded (card-loaded.ts). The cases: press-eaters.test.tsx, run in each suite; it takes nothing from
   this file, whose hooks go in as it is loaded, so without the set-up's line it is red. */
import { afterEach, beforeEach } from 'vitest'
import { cards, note } from './card-loaded'

beforeEach(() => { note() })
afterEach(async () => {
  if (typeof window === 'undefined') return
  if (note() === undefined) cards.add(await import('../ui/AskCard'))
  for (const card of cards) card.resetAnswerTwin()
})
