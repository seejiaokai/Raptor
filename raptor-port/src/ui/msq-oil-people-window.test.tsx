// @vitest-environment jsdom
/* THE WINDOW ASKS FOR THE PEOPLE ITS SAVE LEAVES, at Save, "Answer…" and "Change…" alike (chat 507's rows 4 and 15; D762, D2195). */
import {it,expect} from 'vitest'
import {render,act,fireEvent,screen} from '@testing-library/react'
import {PID,moveMan,pastMidnight,signInAs,useMsqWorld} from '../test-support/msq-world'
import {INPUTS,idsOf} from '../engine/inputs'
import {store,unitSettingKey} from '../engine/hooks'
import {InputEditor} from '../ui/InputWindow'
import {setInpEdit} from '../ui/pops'
import {commitInput,draftOf} from '../ui/inputedit'
import {setPage} from '../state/view'
import {notify} from '../state/store'
import {oilAskPlan} from '../leavewar/sync'
import {Whiteboard} from '../storage/whiteboard'
import {wirePersist,writeSeedRows,hydrate} from '../state/persist'
import {makeSchema,schemaJSON} from '../storage/schema'
import {globalUndo,globalRedo} from '../undo'
useMsqWorld()
it.each(['answer','revise'])('price %s for the remaining man', async b=>{
  signInAs('saber')
  store.set(unitSettingKey('u149','rules'),{v:{oilFullMin:240},s:{}})
  const sat='2026-07-18'
  const d=draftOf({person:'rocky',type:'Duty',title:'Five hours',date:'Jul 18',yr:2026,allday:false,s:540,e:840,remarks:''})
  expect(commitInput(null,d,['rocky',PID.ranger],b==='revise'?{oil:{[sat]:0}}:undefined)).toBe(true)
  expect(moveMan(PID.ranger,'u149').ok).toBe(true)
  pastMidnight()
  signInAs('saber')
  const row=()=>INPUTS.find(r=>r.title==='Five hours')!
  const wb=new Whiteboard()
  wb.set('settings','schema',schemaJSON(makeSchema(1,true)))
  wirePersist(wb);writeSeedRows(wb)
  setPage('inputs')
  const win=render(<InputEditor/>)
  try {
    await act(async()=>{setInpEdit(row());notify()})
    fireEvent.click(document.querySelector('[data-pp="rocky"]')!)
    fireEvent.click(screen.getByTestId('oil-'+b))
    const yes=screen.getByTestId('oil-yes')
    expect.soft(yes.textContent).toContain('FO')
    fireEvent.click(yes)
    fireEvent.click(screen.getByTestId('oilconf-save'))
    expect(idsOf(row())).toEqual([PID.ranger])
    expect(oilAskPlan(row())).toEqual([{iso:sat,amt:1}])
    expect.soft(row().oil?.[sat]).toBe(1)
  } finally {win.unmount();setInpEdit(null)}
  expect(globalUndo().ok).toBe(true)
  expect(idsOf(row())).toEqual(['rocky',PID.ranger])
  expect(globalRedo().ok).toBe(true)
  expect.soft(row().oil?.[sat]).toBe(1)
  INPUTS.length=0;hydrate(wb)
  expect(row().oil?.[sat]).toBe(1)
})
