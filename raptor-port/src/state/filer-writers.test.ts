/* THE GUARD: WHO WRITES THAT SOMEONE FILED AN INPUT (`by`). Six doors each decided alone who files an input once its filer has left,
   and two rounds of fixes left them disagreeing (chat 624, 28 Dec 26). One function answers now (perms.ts filerAfter; D759 (7), D4492,
   D4239), so every assignment of a `.by` in the app's source is listed here with its reason: a seventh door that decides for
   itself fails this until it asks the function, or its reason is written down. It reads assignments; a record made whole with its
   `by` (`{ by: … }`) is a new record, not a change of who filed one. */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { bare, sourceFiles } from '../testing/enumguard'

const SRC = join(__dirname, '..')
const text = Object.fromEntries(sourceFiles(SRC).map(f => [relative(SRC, f).replace(/\\/g, '/'), bare(readFileSync(f, 'utf8'))]))
const WRITE = /\b\w+(?:\.\w+)*\.by\s*(?:\?\?=|\|\|=|=(?![=>]))\s*[^;}\n]+/g
const writes = (s: string): string[] => (s.match(WRITE) ?? []).map(x => x.trim())

const ALLOWED: Record<string, { is: string[]; why: string }> = {
  'state/inputstamp.ts': { is: ['r.by = s.who'], why: 'stampPlaced: a new input is filed by whoever files it' },
  'state/demoseed.ts': { is: ['r.by = by'], why: 'the demo inputs, laid as filed' },
  'engine/inputown.ts': { is: ['e.by = r.by', 'e.by = st.by'], why: 'who put a PERSON in: his entry’s own stamp, not the input’s' },
  'tracker/app/core.js': { is: ['rec.by = by'], why: 'the Tracker’s own record of a mark, no input' },
  'state/person-delete.ts': { is: ['r.by = by'], why: 'filerAfter’s answer at a delete' },
  'ui/inputedit.tsx': {
    is: ['out.by = String(mine)', 'e.by = row.by', 'r.by = by', 'x.by = by', 'r.by = by', 'r.by = String(mine)'],
    why: 'in order: a draft’s image (never saved); a new input’s first person’s entry; filerAfter’s answer three times (a hand-over, a swap, a save of its list); the one person of an input who adds people to it, who files that group (perms.ts takesOn)',
  },
}

describe('who filed an input is decided in one place (D759 (7), D4492, D4239)', () => {
  it('every write of a `by` is one listed here with its reason', () => {
    const found = Object.fromEntries(Object.entries(text).map(([f, s]) => [f, writes(s)] as const).filter(([, w]) => w.length))
    expect(found, 'a door that says who filed an input: ask perms.ts filerAfter, or list it with its reason')
      .toEqual(Object.fromEntries(Object.entries(ALLOWED).map(([f, a]) => [f, a.is])))
  })
  it('each `… .by = by` is the answer of filerAfter, taken on the spot', () => {
    for (const [f, n] of [['ui/inputedit.tsx', 3], ['state/person-delete.ts', 1]] as const) {
      expect(text[f]!.match(/const by = filerAfter\([^\n]+?\);?\s*if \(by !== (\w+)\.by\)[^\n]*\b\1\.by = by\b/g) ?? [], f).toHaveLength(n)
    }
  })
  /* that a leave the war approved stops being one is caught where the kind is written (inputedit.tsx commitInputEdit drops `lw` just above it), so a
     second door that changes a kind must do the same */
  it('one line in the app, the Tracker aside, changes the kind of an input that is there', () => {
    const KIND = /\b\w+(?:\.\w+)*\.type\s*=(?![=>])[^;}\n]*/g
    expect(Object.entries(text).filter(([f]) => !f.startsWith('tracker/')).flatMap(([f, s]) => (s.match(KIND) ?? []).map(x => `${f}: ${x.trim()}`)))
      .toEqual(['ui/inputedit.tsx: r.type = draft.type'])
  })
  it('the old chooser, "whoever put in the newest person", is gone', () => {
    expect(Object.entries(text).filter(([, s]) => /\bbyAfterLeaving\b/.test(s)).map(([f]) => f)).toEqual([])
  })
  it('the reader sees each way of writing one, and no comparison, arrow or longer name', () => {
    expect(writes('a.by = 1; p.inp.by = String(x)\nq.by ??= m; if (a.by === b.by) f(); a.by !== c; z.byRow = 2; const g = (o) => o.by')).toEqual(['a.by = 1', 'p.inp.by = String(x)', 'q.by ??= m'])
  })
})
