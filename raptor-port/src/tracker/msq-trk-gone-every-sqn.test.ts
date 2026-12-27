// @vitest-environment jsdom
/* [C389-MSQ-FAULTS] R3-4's other door (his D981, 26 Dec 26): 142's course, taken to 149's Tracker by Export and Import, holds 142's men. A 142 man
   deleted since leaves every course, so 149's Tracker is told of him too: by id alone, and never offered him. */
import { expect, it } from 'vitest'
import { PID, signInAs, useMsqWorld } from '../test-support/msq-world'
import { rawEnter } from '../test-support/raw-entry'
import { notify } from '../state/store'
import { deletePerson } from '../state/person-delete'
import { getGonePeople, getPeople } from './people.js'
import { wireTrackerPeople } from './peoplewire'

useMsqWorld()

it('D981: a deleted 142 man is told to the Tracker with 149 picked as with 142, and only while he is deleted', () => {
  signInAs('saber'); wireTrackerPeople()
  rawEnter('u149'); notify()
  expect(getGonePeople()).not.toContain(PID.ranger)
  rawEnter('u142'); expect(deletePerson(PID.ranger)).toBeNull(); notify()
  expect(getGonePeople(), 'on 142').toContain(PID.ranger)
  rawEnter('u149'); notify()
  expect(getGonePeople(), 'on 149').toContain(PID.ranger)
  expect(getPeople().some((p: any) => p.id === PID.ranger), '+ Add on 149 never offers him').toBe(false)
})
