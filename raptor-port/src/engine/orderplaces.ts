/* EVERY LIST OF A DAY THAT CAN BE PUT IN ANOTHER ORDER, NAMED ONCE ([ASTRA-LOOK-BACK-FAULTS] R2-3, redesigned 28 Dec 26).
   The count (engine/units.ts) and the history's writer (ui/rowlines.ts) each kept their own list of lists, and nothing compared
   them. Both take the lists, and a list's address in the history, from here. Who made a new order is asked of what each act did to
   the day (engine/waiting.ts, which keeps the lists under the count's own names); a list added without a door, or that the record
   leaves out, fails ui/orderplaces.test.tsx. */

/* the lists of rows with ids of their own, which the count names `mov:<day>.<list>` */
export const ROW_LISTS = ['wave', 'programme', 'ground', 'dutyblock', 'sim', 'formation', 'aircraft', 'duty'] as const
export const ORDER_KINDS = [...ROW_LISTS, 'note', 'intimes', 'traffic', 'people'] as const
export type OrderKind = typeof ORDER_KINDS[number]

/* a list's address in the history: its kind, then its parents by their ids */
export const orderPlace = (kind: string, ...parents: string[]): string => ['order:' + kind, ...parents].join('.')
