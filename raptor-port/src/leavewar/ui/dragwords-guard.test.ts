/* THE DRAG WINDOW'S TWO FAMILIES STAY CLOSED FOR THE NEXT CALLER (round 15's rethink, 20 Dec 26 — D4240, D4276).
   Read from the source, because what these hold is the ABSENCE of a second way: a new press written into the window
   that saves his words itself, or runs a command without the keeper, compiles and passes every behaviour test of the
   presses that exist. */
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const sheet = readFileSync('src/leavewar/ui/SelectSheet.tsx', 'utf8')
const keeper = readFileSync('src/leavewar/ui/wordskeeper.ts', 'utf8')

it('D4240 the drag window never writes his words or runs a war command itself: every press goes through wordskeeper.ts', () => {
  for (const banned of ['warPress(', 'setRemarksOn(', 'setLeaveRemarks(', 'inOneWarCommand(', 'setRequestWords('])
    expect(sheet.includes(banned), `${banned} in SelectSheet.tsx`).toBe(false)
  expect(sheet).toContain('pressWithWords(')
  expect(sheet).toContain('saveWordsAlone(')
})

it('D4240 the keeper itself is not exported: it runs only inside the two commands that answer for it', () => {
  expect(keeper).toMatch(/^function keep\(/m)
  expect(keeper).not.toMatch(/export function keep\(/)
  /* a home that refuses the words refuses the command */
  expect(keeper).toContain('throw new CmdRefused(')
})

it('D3613 one rule says where his words may go: the count, the retry and the keeper ask wordsHomes, nothing else', () => {
  expect(sheet).not.toMatch(/some\(r => r\.kind === 'request'\) \|\| leaveInputsAt/)
  expect(sheet).not.toContain('wordsKeptOn')
  expect(sheet.match(/wordsHaveHome\(/g)!.length).toBeGreaterThanOrEqual(3)
})

it('D4276 the first press of a refused way out has one owner: the note that told him', () => {
  /* no listener guesses from the window's clicks what he meant (the Discard card's own button was one of them) */
  expect(sheet).not.toMatch(/addEventListener\('click'/)
  /* the memory is set and cleared by the note's one setter, and read in the close and the held-Enter rule only */
  expect(sheet.match(/setBlockedNote\(/g)).toHaveLength(1)
  expect(sheet.match(/waiting\.current = /g)).toHaveLength(1)
})
