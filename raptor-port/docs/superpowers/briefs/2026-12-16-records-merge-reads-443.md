# [RECORDS-MERGE-SAME-ADD] — the reads' findings the fix left for later (chat 443, 16 Dec 26)

The fix (pull request 998) keeps a skill note both sides added word for word once, as main's. It was read in three
rounds — round 1 by two fresh, blind Astra sessions; rounds 2 and 3 by a fresh Fable and a fresh Opus each, standing in
for Astra (out of allowance); then a fresh Opus checked every report and the gaps, and replayed the 114 real merges since
8 Nov 26 that clashed in the skill log: 113 come out byte for byte as on `main`, the one difference being the original
incident (note 905), now kept once — as chat 36 settled it by hand. Every finding below was reproduced by the host on a
real merge in a throwaway repo (the test file's own helpers).

Fixed in the pull request and pinned by tests: round 1's reader A 1 (caused by the fix), A 3, A 5 = B 3, B 4; round
2's C 1–C 4 and D 1–D 2 (the note was still kept twice when it was the log's last note on one side — the commonest real
shape — and a note could follow its copy to another day; a fresh Fable rethought the design: a note's trailing line ends
are its place, not its words, and the log is left wherever the two sides place a shared note differently); round 3's E6.
Round 1's reader A 2 (a note under the wrong day) is now a whole-log leave — safe; its test below expects a settle, so it
stands only as "could settle instead of leaving".

Left for later, filed as `[RECORDS-MERGE-READS-443]` in `OUTSTANDING.md` — none writes a wrong log except 5, which is
older than the fix and needs git to merge the log with no clash. Each test is written for the end of
`raptor-port/scripts/records-merge.test.mjs`, with `const L = '.claude/skill-observations/log.md'`,
`const shared = n => obs(n, 'shared', 'S')`, `const endOne = t => t.replace(/\n\n$/, '\n')` and the file's `DAYSD`;
each fails on the pull request's step.

1. **Reader B 2 — a "look by hand" line in another file names the wrong line** when main moved the cited line: the
   listing falls back to the first identical line in the file. Report only; `main`'s step had the same fallback.
2. **Reader A 4 — a last heading ending in a lone carriage return and no line end** is not read as a heading, so a
   word-for-word note in that shape is still kept twice. Not a realistic shape; `main`'s step does the same.
3. **Reader B 5 — the replay audit (`records-merge-replay.mjs`) does not show a record only the chat's merge holds:** a
   copy the step now keeps once, which the chat had kept twice, is missing from its differences list ("4 same, 0
   different"). Only the hand-run audit; the fix makes it reachable.
4. **The final check's F1 — a person's `diff.interHunkContext` git setting makes an unchanged line count as added**, so
   an unchanged citation is listed "look by hand" (the log's listing is new with the fix; the other files' older). Report
   only; his PC has no such setting. Fix: `'--no-ext-diff', '--inter-hunk-context=0'` on both diff calls.
5. **Round 3 Fable's finding 1 — a note both sides added, which git merges with NO clash, stays twice and the step
   reports green:** the step only reads files git left unmerged. Needs the two copies at different places (different
   days, or a log ending with a blank line — round 1 reader B 1's shape). Fix (widens the step, so a design step first):
   after the loop, when the log is not unmerged, compare both sides' new notes by their words and name any pair as left,
   writing nothing. Older than the fix — `main`'s step behaves the same.
6. **Reader A 2 — could settle instead of leaving** (see above); its test is the first below, as it stood.

```js
test('FINDA2 a shared note on another day cannot move its neighbour', withRepo({ [L]: DAYS3 }, c => {
  const sh = obs(11, 'shared', 'same'), local = obs(13, 'branch', 'local')
  const main = DAYS3.replace('## D2', sh + '## D2') + obs(14, 'main', 'upstream')
  assert.equal(c.sides(x => x.write(L, DAYS3 + sh + local), x => x.write(L, main)), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read(L), main + local)
}))

test('FINDB2 outside citations follow a line moved by main', withRepo({ [L]: LOG0, 'notes.md': 'See Observation 11\nA\nB\nC\n' }, c => {
  c.sides(x => { x.edit(L, t => t + shared(11)); x.edit('notes.md', t => t + 'See Observation 11\n') }, x => { x.edit(L, t => t + shared(12)); x.edit('notes.md', t => 'top\n' + t) })
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.equal(c.read('notes.md'), 'top\nSee Observation 11\nA\nB\nC\nSee Observation 11\n')
  assert.match(r.out, /notes\.md:6 cites Observation 11/)
  assert.doesNotMatch(r.out, /notes\.md:2 cites Observation 11/)
}))

test('FINDA4 a final heading ending in lone CR is matched once', withRepo({ [L]: LOG0 }, c => {
  assert.equal(c.sides(x => x.write(L, LOG0 + obs(13, 'branch', 'local') + '### Observation 19: same\r'), x => x.write(L, LOG0 + obs(14, 'main', 'upstream') + '### Observation 20: same\r')), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  const log = c.read(L)
  assert.equal((log.match(/: same\r/g) || []).length, 1, log)
}))

/* HOST REPRODUCTION — reader B 5 */
test('FINDB5 partial replay reports a shared copy kept only in the historical merge', withRepo({ '.claude/skill-observations/log.md': LOG0 }, c => {
  const L = '.claude/skill-observations/log.md', shared = n => obs(n, 'shared', 'S')
  c.sides(x => x.edit(L, t => t.replace('body ten', 'ours') + shared(11)), x => x.edit(L, t => t.replace('body ten', 'theirs') + shared(12)))
  const p1 = c.git('rev-parse', 'HEAD').trim(), p2 = c.git('rev-parse', 'main').trim()
  c.write(L, LOG0 + shared(11) + shared(12))
  c.commit('historical resolution')
  const merge = c.git('rev-parse', 'HEAD').trim()
  c.write('raptor-port/scripts/records-merge-replay.mjs', readFileSync(join(HERE, 'records-merge-replay.mjs'), 'utf8'))
  c.write('raptor-port/scripts/records-merge-replay.json', JSON.stringify({ window: { since: '2026-11-08T00:00:00+08:00', until: '2099-01-01T00:00:00+08:00', by: 'test' }, merges: [{ merge, p1, p2, committed: 'x', clashed: [L] }] }))
  c.commit('replay fixture')
  const r = spawnSync(process.execPath, ['raptor-port/scripts/records-merge-replay.mjs', '--out', join(c.dir, 'sheet.md')], { cwd: c.dir, encoding: 'utf8' })
  assert.equal(r.status, 0, r.stdout + r.stderr)
  const diffs = c.has('sheet-diffs.md') ? c.read('sheet-diffs.md') : '(no diffs file)'
  assert.match(diffs, /Observation 11/, diffs + '\n---\n' + c.read('sheet.md'))
}))

/* HOST REPRODUCTION — the final Opus check's F1 */
test('FINDF1 with diff.interHunkContext set, an unchanged citation between two edits of an old note is not listed', withRepo({ [L]: LOG0.replace('body nine', 'first\nSee Observation 11\nlast') }, c => {
  c.git('config', 'diff.interHunkContext', '200')
  assert.equal(c.sides(x => x.edit(L, t => t.replace('first\n', 'first changed\n').replace('last\n', 'last changed\n') + shared(11)), x => x.edit(L, t => t + obs(11, 'other', 'o') + shared(12))), 1)
  const r = c.run()
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /kept once in/)
  assert.doesNotMatch(r.out, /look by hand: .* cites Observation 11/)
}))
/* HOST REPRODUCTION — round 3 Fable's finding 1 (a clean merge keeps both copies, reported green) */
test('FINDG1 a note both sides added under different days, which git merges with no clash, is named and left', withRepo({ [L]: endOne(DAYSD) }, c => {
  const s = n => obs(n, 'shared', 'S')
  assert.equal(c.sides(x => x.write(L, endOne(DAYSD).replace('## D2', s(11) + '## D2')), x => x.write(L, DAYSD + endOne(s(12)))), 0, 'git merges the log with no clash')
  const r = c.run()
  assert.notEqual(r.code, 0, 'the step must not report settled and green: ' + r.out)
}))
```
