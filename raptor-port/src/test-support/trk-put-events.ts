/* A LIST OF EVENTS PUT ON THE TRACKER'S CHART ON SCREEN, BY IMPORT ([TRK-EVENTS-LIST-UNCHECKED], his D4822). The window
   where a chart was typed as code is gone, and Import is the one door left that takes a whole list. The file is the app's
   own export of that chart with its events changed; "already exists" is answered Replace it. It is STORED AT ONCE and
   leaves no unsaved edit and no Undo step: a test about an unsaved edit, an Undo or ✓ Save changes itself uses a + button
   (addEvent), never this. The Tracker's own modules are handed in (`C` core.js, `F` fileFormat.js), so nothing is loaded
   here that the test has not loaded. */
const tick = () => new Promise(r => setTimeout(r, 0))

/* every question of a job answered as it comes: by `answer(its words)`, else yes; the words come back */
export async function answered(C: any, job: () => Promise<unknown>, answer: (msg: string) => any = () => true): Promise<string[]> {
  const said: string[] = []
  let over = false, failed: unknown = null
  const p = job().catch((e: unknown) => { failed = e }).then(() => { over = true })
  for (let i = 0; i < 5000 && !over; i++) { if (C.dlg) { said.push(String(C.dlg.msg)); C.dlgClose(answer(String(C.dlg.msg))) } await tick() }
  await p
  if (failed) throw failed
  await C.whenLoaded()
  return said
}

/* a whole file brought in by the File menu's Import */
export async function bringIn(C: any, file: unknown, answer?: (msg: string) => any): Promise<string[]> {
  ;(window as any).__pickOpenForTests = async () => ({ name: 'b.json', text: JSON.stringify(file) })
  try { return await answered(C, () => C.importClick(), answer) } finally { delete (window as any).__pickOpenForTests }
}

/* the chart on screen now holds these events; the rest of it (places, lines, typed details) as it was */
export async function putEvents(C: any, F: any, events: unknown[]): Promise<string[]> {
  const s = C.curSylId(), charts = structuredClone(await C.collectCharts([s]))
  charts.syllabi[s] = events
  return bringIn(C, F.buildFile({ savedAt: '2026-12-30T00:00:00Z', charts }))
}

/* one event added by its + button ('acad' | 'flight' | 'sim' | 'test' | 'device'), as an unsaved edit; #board must be on the page */
export const addEvent = (C: any, id: string, type = 'sim') => answered(C, () => C.addModule(type), () => id)
