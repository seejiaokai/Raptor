/* THE SIMPLER WAY, TRIED IN MEMORY ONLY (chat 725, 1 Jan 27): an event that stands on its own (a kind AND letters written on it) is never one event with one that
   follows a preset. Switched on by ALONE=1. No file of the project is written. */
const swap = (src: string, from: string, to: string): string => {
  const n = src.split(from).length - 1
  if (n !== 1) throw new Error(`ALONE: found ${n} times: ${from.slice(0, 80)}`)
  return src.replace(from, () => to)
}
const EDITS: Record<string, Array<[string, string]>> = {
  '/src/leavewar/engine/eventlist.ts': [
    [`const sameDay = (`, `const alone = (d: Day, line: number) => !!dayEventKind(d, line) && !!dayEventShort(d, line)\nconst sameDay = (`],
    [`return !!x && defKey(x) === defKey(y) &&`, `return !!x && defKey(x) === defKey(y) && alone(a, line) === alone(b, line) &&`],
  ],
  '/src/leavewar/state/store.ts': [
    [`=== (kind ?? classifyEvent(state.eventDefs, text))\n    const whole`, `=== (kind ?? classifyEvent(state.eventDefs, text)) && (!!x.kind && !!x.short) === (!!kind && !!short)\n    const whole`],
    [`e.was === undefined || e.was === here?.text ?`, `e.was === undefined || defKey(e.was ?? '') === defKey(here?.text ?? '') ?`],
  ],
  '/src/leavewar/sync.ts': [
    [`if (run && run.kind === k && defKey(run.name)`, `const own = !!d.eventKinds?.[i] && !!normShort(d.eventShorts?.[i])\n        if (run && (run as any).own === own && run.kind === k && defKey(run.name)`],
    [`else open.set(i, add('day', i, d.date, d.date, k, t!, d.eventShorts?.[i]))`, `else { const h = add('day', i, d.date, d.date, k, t!, d.eventShorts?.[i]); Object.defineProperty(h, 'own', { value: own }); open.set(i, h) }`],
  ],
}
export const alone = () => ({
  name: 'alone-proto', enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!process.env.ALONE) return null
    const file = id.split('?')[0]!.replace(/\\/g, '/')
    for (const [end, edits] of Object.entries(EDITS)) if (file.endsWith(end)) {
      let out = code.replace(/\r\n/g, '\n')
      for (const [a, b] of edits) out = swap(out, a, b)
      return { code: out, map: null }
    }
    return null
  },
})
