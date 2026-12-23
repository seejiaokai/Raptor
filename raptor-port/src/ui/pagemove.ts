/* THE WEEK ON SCREEN CHANGES SQUADRON UNDER HIM (midnight of his own move; [INTIME-GLUED-TIME], 23 Dec 26, a fresh designer's
   redesign; his D2243 Q7). Everything drawn on the week names only a day and a place, which is safe only while what stands
   there is the schedule in view. So the week is written whole at once (EditWeek.tsx), and here, just before, he puts down
   whatever he holds of the old one. Words typed are saved in neither squadron, and he is told. A check at each button, grip
   and list was tried first and always missed one. */
import { HOOKS } from '../engine/hooks'
import { SCHED_MOVE_WORDS } from '../state/typing-hold'
import { enteredOnAnother } from './textedit'
import { dropDragInHand } from './drag'
import { cancelRowDrags } from './rowdrag'

export function putDownForMove(week: HTMLElement) {
  const a = document.activeElement
  if (a instanceof HTMLElement && week.contains(a)) {
    /* left before the box is taken away, or an iPhone keeps its keys up; leaving it refuses the words and says so
       (textedit.ts). With another window in front the browser tells the page nothing of it, so it is asked again here */
    a.blur()
    if (enteredOnAnother(a)?.typed) HOOKS.toast(SCHED_MOVE_WORDS, 'warn')
  }
  dropDragInHand()
  cancelRowDrags()
  /* the lists hung over the page, as a change of page closes them (state/view.ts setPage). The stores list may hold a name half
     typed: told here, for not every browser says `change` as a box is taken away (interactions.ts writes none that comes) */
  document.querySelectorAll('.stmenu, .wavemenu').forEach(x => {
    if ([...x.querySelectorAll('input')].some(i => i.value !== i.defaultValue)) HOOKS.toast(SCHED_MOVE_WORDS, 'warn')
    if (x.contains(document.activeElement)) (document.activeElement as HTMLElement).blur()
    const off = (x as any)._offClick
    if (off) document.removeEventListener('click', off)
    x.remove()
  })
}
