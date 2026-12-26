import { grantOfOn, moveUnit, placeById, places, setPlace } from '../state/units'
export { grantOfOn, moveUnit, placeById, setPlace }
export const placeIdOf = (name: string): string => { const p = places().find(x => x.name === name); if (!p) throw new Error(`no place ${name}`); return p.id }
