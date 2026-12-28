/* THE WAY A WINDOW THAT HAS JUST GIVEN OIL AND CLOSED TELLS THE NOTE WHO WAS LEFT OUT (his D4491). The note lives in OilLeftNote.tsx, drawn
   by the grid, so it outlives the window; it signs on here as it is drawn. */
import { undoMark } from '../../undo'
import { oilPartWords, type OilPartGiven } from '../engine/oilleft'

type Say = (step: number, words: string) => void
let SAY: Say | null = null
export function onSayOilLeft(fn: Say): () => void { SAY = fn; return () => { SAY = null } }
/** asked once the window that gave it has closed: the step is the grant just saved */
export function sayOilLeft(part: OilPartGiven): void { SAY?.(undoMark(), oilPartWords(part)) }
