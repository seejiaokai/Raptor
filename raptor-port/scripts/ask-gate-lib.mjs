// THE ASK GATE'S RULES — [ASK-GATE], his D4568 and D4573 (25 Dec 26). On 25 Dec 26 seven things reached him that he had
// already settled, or that nobody can meet in the app today, though every chat had the rule "look it up first" loaded. So
// a guard (.claude/hooks/ask-gate.mjs) stops the chat once and shows it instead. This file holds every rule it and the
// commands (ask-gate.mjs) share, with the list that goes with a drawing or a page since D4594, and nothing else: it reads no file and writes none, so the tests hand it
// words and the document check (docsize.mjs) can use its reading of the list. What touches the disk is in ask-gate-store.mjs.
// The design: raptor-port/docs/superpowers/plans/2026-12-25-ask-gate-design.md. Tests: ask-gate.test.mjs.

import { createHash } from 'node:crypto'

export const HOUR = 3600e3, DAY = 24 * HOUR
export const LIST_FILE = 'raptor-port/docs/cannot-happen-today.md'
/** A line shown to a chat is 200 characters at most. */
export const cut = (s, n = 200) => { const t = String(s).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/[\uD800-\uDBFF]$/, '').trimEnd() + '…' : t }

/* ---------- words made plain: two texts are "the same words" when this makes them equal ---------- */
const ENTITIES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: "'", lsquo: "'", rdquo: '”', ldquo: '“', middot: '·', ndash: '–', mdash: '—', hellip: '…', times: '×', thinsp: ' ', ensp: ' ', emsp: ' ', shy: '', rarr: '→', larr: '←' }
const decode = (t) => t.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (m, hex, dec, name) => {
  const code = hex ? parseInt(hex, 16) : +dec
  return name ? ENTITIES[name.toLowerCase()] ?? m : code < 0x110000 ? String.fromCodePoint(code) : m
})
const isPage = (t) => /<(?:!doctype|html|head|body|main|section|div|p|h[1-6])\b/i.test(t)
const BLOCK = /<\/?(?:p|div|h[1-6]|li|ul|ol|section|article|main|header|footer|tr|table|thead|tbody|dl|dt|dd|blockquote|pre|hr|br|title|body|html|head|dialog|figure|figcaption|summary|details)\b[^>]*>/gi
// a picture held inside a page as data can be 24 MB of letters, and is no word of it
// its letters may be broken over lines: a break counts only behind a full line of them, before one, or before the last of them and its closing
// quote (the tag itself may be wrapped, its first line short), so one word after it at most is taken along
const DATA = /data:([a-z]+)\/([\w.+-]+)(?:;[\w.=-]+)*?;base64,([A-Za-z0-9+/=]+(?:(?:(?<=[A-Za-z0-9+/]{60})\s+|\s+(?=[A-Za-z0-9+/=]{60}|[A-Za-z0-9+/=]{1,59}["']))[A-Za-z0-9+/=]+)*)/gi
/** A text without the data in it. What stands behind the last break may be a word of the page ("… Shall the bell ring?"), and is left. */
const noData = (t) => t.replace(DATA, (all, kind, type, data) => /\s(\S+)$/.exec(data.slice(-60))?.[1] ?? '')
/** A page's words by line: scripts, styles, pictures and tags out, block tags as new lines, entities decoded. A sentence parted
 *  from the next only by a tag ("Build it as drawn?<span>Recommended") gets its space back, or its "?" would end nothing.
 *  `tags`: a piece of a page, whatever tag it opens with. */
const toLines = (raw, tags = false) => {
  const t = noData(String(raw ?? ''))
  return (tags || isPage(t) ? decode(t.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|svg)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/(?<=[^>\s])[ \t]*\r?\n[ \t]*(?=[^<\s])/g, isPage(t) ? ' ' : '\n').replace(BLOCK, '\n').replace(/(?<=[^\s.?!:>])<\/[^>]*>(?:<[^>]*>)*(?=[\p{Lu}\d“])|(?<=\d)<\/[^>]*>(?:<[^>]*>|[ \t])*(?=\p{Lu})/gu, '. ').replace(/([.?!:])(?:<[^>]*>)+(?=[\p{L}\p{N}"“(])/gu, '$1 ').replace(/<[^>]*>/g, '')) : t).split(/\r?\n/)
}
const tidy = (l) => l.replace(/[*_#|`]/g, '').replace(/\s+/g, ' ').trim()
const plainLine = (l) => tidy(l).replace(/[’‘]/g, "'").replace(/[“”]/g, '"').toLowerCase()
/** Its lines as they were written, letter case and curly marks kept: where a question begins is read from them. */
const tidyLines = (raw, tags) => toLines(raw, tags).map(tidy).filter(Boolean)
const plainLines = (raw, tags) => toLines(raw, tags).map(plainLine).filter(Boolean)
export const plain = (raw) => plainLines(raw).join(' ')
/** Words in one mark, which is all the store keeps of a question: it may quote what he typed. */
const mark = (t) => createHash('sha256').update(t).digest('hex').slice(0, 20)

/* ---------- a question: where it ends, where it begins, what it is known by ---------- */
// a quotation: no letter stands before its opening mark nor after its closing one, so an inch mark (6") opens and shuts none
const QUOTED = /(?<![\p{L}\p{N}])(?:“[^“”]+”|‘[^‘’]+’|"(?=\S)[^"]*\S"|'(?=\S)[^']*\S')(?![\p{L}\p{N}])/gu
// a word leads into it, or runs on from it
const LED = /[\p{L},"”'’)]\s?[([]?$/u, RUNS = /^["”'’)\]]*(?:[,;]|\s+\p{Ll})/u
/** A line with its quotations settled, letter for letter as long. One that words lead into or run on from ('asks "REMOVE?" before')
 *  is spoken of: no stop or "?" in it ends a sentence, but its last where a new sentence follows. Any other stands by itself: it is
 *  read as if it had no marks, and its place is kept (\u0003 to \u0004). */
const settled = (l) => l.replace(QUOTED, (m, at) => {
  const inside = m.slice(1, -1), after = l.slice(at + m.length, at + m.length + 9)
  if (!LED.test(l.slice(Math.max(0, at - 9), at).trimEnd()) && !RUNS.test(after)) return `\u0003${inside}\u0004`
  const still = inside.replace(/[?.!]/g, '\u0002')
  return m[0] + (/[?.!]$/.test(inside) && /^["”'’)\]]*(?:$|\s+\P{Ll})/u.test(after) ? still.slice(0, -1) + '.' : still) + m.at(-1)
})
// a sentence ends at a stop, or at a "?" whatever marks follow it
const END = /(?=\s)(?<=[.!]["”'’)\]\u0004]*|\?[^\p{L}\p{N}\s?,;]*)\s+/gu, MARKED = /\S\?[^\p{L}\p{N}\s?]*$/u
// "say if you'd change it", "or tell me which": he is asked with no "?"
const SAY = /(?:^|[,:;]\s|\b(?:or|so|then|please)\s)(?:say|tell me)\b[^.?!]{0,40}?\b(?:if|whether|which|what|so)\b|\blet me know\b/i
/** A line cut into sentences: { text, marked, asks, t, from, to }: `t`, the settled line, and the sentence's place in it. */
function cutUp(l) {
  const t = settled(l), out = []
  let from = 0
  for (const [to, next] of [...[...t.matchAll(END)].map((m) => [m.index, m.index + m[0].length]), [t.length, t.length]]) {
    const x = t.slice(from, to), marked = MARKED.test(x)
    if (/[\p{L}\p{N}]/u.test(x)) out.push({ text: l.slice(from, to), marked, asks: marked || SAY.test(x), t, from, to })
    from = next
  }
  return out
}
/** Its sentences that ask; most lines of a page have none, and are not cut. */
const asksIn = (l) => /\?|\b(?:say|tell me|let me know)\b/i.test(l) ? cutUp(l).filter((x) => x.asks) : []
const words = (x) => plainLine(x).replace(/[^a-z0-9]+/g, ' ').trim()
// "Question 3:", "Q4 ", "12. ", "3 of 5 —": a question's number. A bare one needs a mark after it: "6 Feb" and "20 people" keep theirs
const ITS_NUMBER = /^[^\p{L}\p{N}]*(?:(?:question|q)\.?\s?\d{1,2}[a-z]?(?:\s?(?:of|\/)\s?\d{1,2})?(?![\p{L}\p{N}])|\d{1,2}[a-z]?(?:\s?(?:of|\/)\s?\d{1,2})?(?=\s?[.):;·—–-]+\s))/iu
// "reply with 1A, 2A and 3A, or say what to change": which answers a page still waits for is no part of what it asks
const ANSWERS = /\b(?:\d{1,2}\s?[a-h]|and|or)\b/gi
const own = (x, marked) => words((marked ? x : x.replace(ANSWERS, ' ')).replace(ITS_NUMBER, ''))
/** Under five content words ("Build it as drawn?"): counts for an hour of the look only. */
const short = (k) => new Set(wordsOf(k)).size < 5
// where a clause may begin: after a space and any mark but a comma, an apostrophe or a hyphen inside a word
const CLAUSE = /(?=[^\p{L}\p{N}]*\s)(?=[^\p{L}\p{N}]*(?:[^\p{L}\p{N}\s,'’&%+/-]|\s-\s))[^\p{L}\p{N}]+(?=[\p{L}\p{N}])/gu
/** What a sentence is known by: `k`, its own words in one mark, its number off. `end`: its line as far as it goes, 1,500 letters at
 *  most, for `tails`; it is never noted. `quoted`: a quotation that stands by itself, no number of a question before it. */
function known({ marked, t, from, to }) {
  const k = own(t.slice(from, to), marked), end = t.slice(Math.max(0, to - 1500), to)
  if (!k) return null
  const z = /[\p{L}\p{N}][^\p{L}\p{N}]*$/u.exec(end).index
  return { k: mark(k), short: short(k), marked, quoted: end.lastIndexOf('\u0003', z) > end.lastIndexOf('\u0004', z) && !ITS_NUMBER.test(t.slice(from, to)), end }
}
/** The words that end where a question ends and begin at its line's head, or at one of the twelve nearest places before its end where
 *  a clause may begin, each in one mark. A question shown before is looked for among these, so that nothing written in front of it,
 *  whatever marks it ends in, makes it another. */
const tails = ({ end, marked }) => [0, ...[...end.matchAll(CLAUSE)].map((m) => m.index + m[0].length).slice(-12)].map((i) => mark(own(end.slice(i), marked)))
/** The questions in these lines, each once: { ask, marked, key, line, text, h }. `line`: the one it stands on; `text`: from there to
 *  the next line that asks, 1,000 letters at most of either; `h`: it and all those words, uncut. */
export function questionsOf(lines) {
  const by = new Map(), asking = lines.flatMap((l, i) => { const xs = asksIn(l); return xs.length ? [{ i, xs }] : [] })
  asking.forEach(({ i, xs }, n) => {
    const all = lines.slice(i, asking[n + 1]?.i).map(plainLine).join(' '), of = mark(all), text = all.slice(0, 1000), line = plainLine(lines[i]).slice(0, 1000)
    for (const x of xs) { const key = known(x); if (key && (by.get(key.k)?.text.length ?? -1) < text.length) by.set(key.k, { ask: plainLine(x.text), marked: x.marked, key, line, text, h: mark(`${key.k} ${of}`) }) }
  })
  return [...by.values()]
}

/* ---------- a page and its questions ---------- */
const CHOICE = /\b(?:decid|decision|recommend|suggest|repl(?:y|ies)\b|pick|choos|choice|which\b|option)/
/** Does this page put something to him? */
export function pageAsks(raw) {
  const lines = tidyLines(raw)
  return lines.some((l) => asksIn(l).length) && CHOICE.test(lines.join(' ').toLowerCase())
}
/** One part of a call: `h`, all its words in one mark; `keys`, its questions; looked up by each of `search`: the line it stands on,
 *  which says what "build it as drawn?" is about, and the words under it. "Say which part." is named to the chat and looks nothing up. */
const part = (q) => ({ ask: q.ask, text: q.text, h: q.h, keys: [q.key], search: q.key.short && !q.marked ? [] : [q.line, q.text] })
/** A page's questions: every sentence of it that asks, however the page numbers them. */
export const pageParts = (raw, tags = false) => questionsOf(tidyLines(raw, tags)).map(part)
/** What an edit's new words, or a caption, ask. A piece may open with any tag, or close one it never opened. */
export const editParts = (raw) => pageParts(raw, true)

/* ---------- the questions that need no look ---------- */
const OPENER = '(?:shall i |shall we |may i |can i |do you want me to |is it ok(?:ay)? to |ok(?:ay)? to |ready to )?'
// a second question riding along with a harmless one
const RIDER = '(?!.*\\b(?:or|which|want|should|shall|may i|keep|kept|build|how|what)\\b)'
const DID = '(?:press|add|clos|open|sign|instal|link|switch|updat|restart|finish|sav|tri|past|look)(?:ed|led|ged)|run|ran|seen|see|tried|sent|send|press|add|close|open|sign|install|link|switch|update|restart|finish|save|try|paste|look'
const QUICK = [
  new RegExp(`^${OPENER}(?:merge|put)\\b(?!.*\\b(?:or|then|before|after|build|keep|add|unless)\\b).*\\blive(?: app| version)?(?: now)?\\?$`),
  new RegExp(`^(?:can you )?${OPENER}(?:close|archive|hand off|hand over)\\b(?!.*\\b(?:or|build|keep|add)\\b)(?=.*\\b(?:chat|hand off)\\b).*\\?$`),
  new RegExp(`^(?:have|did) you (?:${DID})\\b${RIDER}.*\\?$`),
  new RegExp(`^are you (?:done|finished) with\\b${RIDER}.*\\?$`),
  /^low or medium\?$/,
]
// a button that does nothing: he says yes, or not now, in three words at most ("Keep the old amber line" is a choice)
const DECLINES = { test: (b) => /^(?:yes|no|not|wait|hold|later|stay|keep|leave it|done|ok)\b/i.test(b) && String(b).trim().split(/\s+/).length <= 3 }
/** Merge live, hand over, what he has done or seen: he alone knows, or it is his go. Every sentence that asks is such a one,
 *  and neither another sentence nor the buttons offer him a choice. */
export function quick(ask, buttons = []) {
  const all = tidyLines(ask).flatMap((l) => cutUp(l)).map((x) => ({ s: plainLine(x.text), q: x.marked })), qs = all.filter((x) => x.q).map((x) => x.s)
  return qs.length > 0 && qs.every((q) => q.split(' ').length <= 20 && QUICK.some((r) => r.test(q))) && !all.some(({ s, q }) => !q && /\b(?:choose|pick|decide|which|or|should|shall)\b/.test(s)) &&
    // two buttons that each do something ("Merge with A", "Merge with B") are a choice, whatever the words above them
    (/^low or medium\?$/.test(qs[0]) || buttons.filter((b) => !DECLINES.test(b)).length < 2)
}
const ANSWER = /\b(\d{1,2})[a-z]\b/g
const LINKING = /^(?:take|go|going|with|ok|okay|yes|please|all|both|the|your|my|answers?|questions?|as|recommended|recommendations?|and|or|to|on|for|of|page|what|are|is|how|do|you|want|i|shall|we|only|now|but|rest|fine|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})$/
const linking = (t) => plain(t).replace(ANSWER, ' ').split(/[^a-z0-9]+/).filter(Boolean).every((w) => LINKING.test(w))
/** Only a pointer at a page's own answers ("Take 1A, 2A and 3A?"): the ask and every button hold answers and linking words alone, a
 *  button may also decline, and a page that asks went up in this chat (`up`). One word more, and something else may be asked. */
export function pointer(ask, up, buttons = []) {
  const t = plain(ask)
  return !!up && t.split(' ').length <= 14 && linking(t) && buttons.every((b) => linking(b) || DECLINES.test(b)) && [t, ...buttons.map((b) => plain(b))].some((x) => /\b\d{1,2}[a-z]\b/.test(x))
}

/* ---------- what a call would put to him ---------- */
/** What a box's ask, or a card's question, is known by: its sentences that ask; where none does outside quotation marks, `told`, all it says. */
const askOf = (raw) => { const lines = tidyLines(raw), keys = questionsOf(lines).map((q) => q.key), told = keys.some((k) => !k.quoted) ? [] : lines.flatMap(cutUp).map(known).filter(Boolean); return { keys, ...(told.length ? { told } : {}) } }
/** A box's question with its buttons, one part: known by the sentences of its ask that ask, looked up by its words and by those of
 *  the box's own summary with them. */
export function boxParts(input) {
  if (!String(input?.ask ?? '').trim()) return []
  const buttons = (input.actions ?? []).map((a) => String(a?.label ?? '')), text = plain([input.ask, ...buttons].join('\n')), all = `${text} ${plain(input.recap ?? '')}`.trim()
  return [{ ask: input.ask, buttons, text, h: mark(all), ...askOf(input.ask), search: [text, all] }]
}
export const cardParts = (input) => (input?.questions ?? []).map((q) => {
  const ask = String(q?.question ?? ''), text = plain([ask, ...(q?.options ?? []).flatMap((o) => [o?.label ?? '', o?.description ?? ''])].join('\n'))
  return { ask, text, h: mark(text), ...askOf(ask), search: [ask, text.slice(0, 1000)] }
})

/* ---------- "the same one": what was shown the look once is not stopped again ---------- */
/** An order to draw, one part: known by its title, word for word (a message's or an untitled one's first line), so that its file may
 *  take in the rulings it is shown; looked up by its title and its words. */
export function orderPart(prompt, file, title = '') {
  const text = `${title} ${orderWords(prompt, file)}`.trim(), k = words(title || String(prompt).trim().split('\n')[0])
  return { text, h: mark(plain(text)), keys: k ? [{ k: mark(k), short: short(k), end: k }] : [] }
}
/** What is noted of a part that was shown the look: marks alone. */
export const noted = (p) => ({ h: p.h, keys: p.keys.map(({ k, short }) => ({ k, short })), ...(p.told ? { told: p.told.map((x) => x.k), ...(p.told.every((x) => x.short) ? { short: true } : {}) } : {}) })
/** Those of a call's parts that do not go through yet. `lines`: what this chat was shown, { at, kind, h, keys, told }. A part goes when
 *  all its words are the same; or when each of its questions is one that was shown, within the day, or within the hour of the look
 *  for a `short` one; or, in a box that asks with no "?", when all it was shown with still stands in it. Beside a question that
 *  was shown, a quotation that stands by itself is his words. Nothing is compared by likeness, so nothing is spent. */
export function unseen(parts, lines, kind, now) {
  const day = lines.filter((l) => l.kind === kind && now - l.at <= DAY), whole = new Set(day.map((l) => l.h)), told = day.filter((l) => l.told && (!l.short || now - l.at <= HOUR))
  const shown = new Set(day.flatMap((l) => (l.keys ?? []).filter((k) => !k.short || now - l.at <= HOUR).map((k) => k.k)))
  const seen = (k) => shown.has(k.k) || (shown.size > 0 && tails(k).some((x) => shown.has(x)))
  const beside = parts.some((p) => p.keys.some((k) => k.marked && !k.quoted && seen(k)))
  const stands = (p) => { const has = new Set(p.told.flatMap((k) => [k.k, ...tails(k)])); return told.some((l) => l.told.every((k) => has.has(k))) }
  return parts.filter((p) => !(whole.has(p.h) || (p.keys.length > 0 && p.keys.every((k) => (beside && k.quoted) || seen(k))) || (p.told && told.length > 0 && stands(p))))
}
/** One part by itself, for the tests. */
export const goes = (part, lines, kind, now) => !unseen([part], lines, kind, now).length

/* ---------- the form on a helper's report ---------- */
/** A line as a person reads it: its list mark, bold and backticks off. */
function bare(l) { return l.replace(/\*\*|__|`/g, '').replace(/^\s*(?:(?:[-*•>]|\d+[.)])\s+)*/, '').trim() }
const DS = '(D\\d+(?:(?:\\s*,\\s*|\\s+and\\s+|\\s*&\\s*)D\\d+)*)', SAID = '(breaks it|ruled, not built|means it so)'
// "D2593, D4248: ruled, not built", the colon left out, or the halves turned round
const SAYS = new RegExp(`^${DS}\\s*[:–-]?\\s*${SAID}\\s*\\.?$`, 'i'), TURNED = new RegExp(`^${SAID}\\s*[:–-]\\s*${DS}\\s*\\.?$`, 'i')
export const SHAPES = [
  'FIND <n> | TODAY | <who is signed in> ; <on which screen> ; <what they press, in order>',
  "FIND <n> | NOT TODAY <a name from the list's first part>",
  'FIND <n> | NO PRESSES KNOWN | <a hand-made command, or what was tried>',
  'FIND <n> or <n>-<m> | NOT THE APP | <the test, script or document it is in>',
  'HIS TO DECIDE: <one line>        (optional: something that is his to decide and that nobody has asked him)',
]
const LABEL = '[A-Za-z]{0,2}-?\\d+(?:\\.\\d+)*[A-Za-z]?'
// a line that is about a find: "FIND 3", "FIND A1", "FIND 4-5", whatever follows
const ABOUT = new RegExp(`^FIND\\s+#?(${LABEL})(?:\\s*[-–]\\s*(${LABEL}))?(?![\\w-])\\s*(.*)$`)
/** A find's name made plain: "F-3", "f3" and "3" are one name, "A1" and "B1" two. */
const label = (x) => String(x).toUpperCase().replace(/-/g, '').replace(/^F(?=\d)/, '')
const nameOf = (m) => label(m[1]) + (m[2] ? '-' + label(m[2]) : '')
/** "A1" to "A3", or "A1" to "3": every name between, or null where they cannot be counted. */
function between(a, b) {
  const x = /^([A-Z]*)(\d+)$/.exec(a), y = /^([A-Z]*)(\d+)$/.exec(b), n = x && y ? +y[2] - +x[2] : -1
  return n < 0 || n > 100 || (y[1] && y[1] !== x[1]) ? null : Array.from({ length: n + 1 }, (_, i) => x[1] + (+x[2] + i))
}
/** Every name a stored `n` stands for: "4-5" is 4 and 5, "A1-A3" three; a range that cannot be counted is its two ends. */
export function labelsOf(n) { const [a, b] = String(n).split('-'); return b ? between(a, b) ?? [a, b] : [a] }
/** One `FIND` line that holds a "|": { n, state, name, rulings, problem }. */
function findLine(l, list) {
  const m = ABOUT.exec(l)
  const f = { n: nameOf(m), state: '', name: '', rulings: [], line: l }
  const wrong = (why) => ({ ...f, state: 'UNSORTED', problem: `"${cut(l, 90)}": ${why}` })
  if (!m[3].startsWith('|')) return wrong('it is not in one of the four shapes')
  const fields = m[3].slice(1).trim().split(/\s*\|\s*/), own = /^NOT TODAY\b/.test(fields[0]) ? 1 : 2
  // what follows a line's own fields is about rulings: one that cannot be read there is said, or its mark would be lost in silence
  for (const extra of fields.splice(own).filter(Boolean)) {
    const s = SAYS.exec(extra), t = s ? null : TURNED.exec(extra)
    if (!s && !t && !/\bD\d+\b|not built|breaks it|means it so/i.test(extra)) { fields.push(extra); continue }
    if (!s && !t) return wrong('after a ruling write "breaks it", "ruled, not built" or "means it so", as in "D12, D34: ruled, not built"')
    for (const d of (s?.[1] ?? t[2]).match(/D\d+/gi)) f.rulings.push({ d: d.toUpperCase(), says: (s?.[2] ?? t[1]).toLowerCase() })
  }
  const state = fields.shift().trim(), rest = fields.join(' | ').trim()
  if (m[2] && state !== 'NOT THE APP') return wrong('only NOT THE APP takes a range of numbers')
  if (state === 'TODAY') {
    // the first two ";" part the fields: later ones belong to the presses
    const [who, screen, ...presses] = rest.split(';')
    if (![who, screen, presses.join(';')].every((x) => String(x ?? '').trim())) return wrong('TODAY needs who is signed in ; on which screen ; what they press')
    return { ...f, state }
  }
  if (/^NOT TODAY\b/.test(state)) {
    const name = /^NOT TODAY\s+([a-z][a-z0-9]*(?:-[a-z0-9]+)+)/.exec(state)?.[1] ?? ''
    // no list to read: a name cannot be held against it, and the guard never stops work for that
    if (!name || (list && !list.cannot.some((x) => x.name === name))) return wrong(`"${name || 'no name'}" is not on the list of what nobody can do today`)
    return { ...f, state: 'NOT TODAY', name }
  }
  if (state === 'NO PRESSES KNOWN' || state === 'NOT THE APP') return rest ? { ...f, state } : wrong('say after the second "|" what was tried, or where it is')
  return wrong('it is not in one of the four shapes')
}
/** A report read by its shape alone: { problems, finds, decide }. A line about a find that holds a "|" is a line of the form, right
 *  or wrong. One that holds none is a sentence: no fault where a line of the form covers its name, by itself or in its range, and
 *  an unsorted find of its own where none does, said once. */
export function readReport(message, list) {
  const lines = String(message ?? '').split(/\r?\n/).map(bare), about = lines.flatMap((l) => { const m = ABOUT.exec(l); return m ? [{ l, m }] : [] })
  const formed = about.filter((x) => x.l.includes('|')).map((x) => findLine(x.l, list)), held = new Set(formed.flatMap((f) => labelsOf(f.n)))
  const loose = lines.filter((l) => /^FIND\s+#?[A-Za-z]{1,2}\s*\|/.test(l)).map((l) => ({ n: '?', state: 'UNSORTED', name: '', rulings: [], line: l, problem: `"${cut(l, 90)}": give it a number` }))
  for (const { l, m } of about.filter((x) => !x.l.includes('|'))) {
    const n = nameOf(m), miss = labelsOf(n).filter((x) => !held.has(x))
    if (!miss.length) continue
    for (const x of miss) held.add(x)
    loose.push({ n, state: 'UNSORTED', name: '', rulings: [], line: l, problem: `"${cut(l, 90)}": FIND ${miss.join(', ')} has no line in one of the four shapes` })
  }
  const finds = [...formed, ...loose], decide = lines.map((l) => /^HIS TO DECIDE:\s*(.+)$/.exec(l)?.[1]).filter((x) => x && !/^none\b/i.test(x))
  const problems = finds.filter((f) => f.problem).map((f) => f.problem)
  if (!finds.length && !lines.some((l) => /^FINDS:\s*none\b/i.test(l))) problems.push('It has neither "FINDS: none" nor a "FIND" line.')
  return { problems, finds: finds.map(({ problem, ...f }) => f), decide }
}

/** The last report of each helper: what it said before is not its word any more. Lines that wait for him stay. */
export function lastOf(finds) {
  const at = new Map()
  for (const f of finds) if (f.state !== 'HIS TO DECIDE') at.set(f.agent, Math.max(f.at, at.get(f.agent) ?? 0))
  return finds.filter((f) => f.state === 'HIS TO DECIDE' || (f.state !== 'NONE' && f.at === at.get(f.agent)))
}

/* ---------- the list ---------- */
const CELL = '\u0000'
const cells = (l) => l.trim().replace(/\\\|/g, CELL).replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.replaceAll(CELL, '|').trim())
/** The two parts of docs/cannot-happen-today.md: a line's cells, its items, and the phrases that give it away; `bad`, what is
 *  wrong with the page itself, for the document check: a line it cannot read is one no helper is handed. */
export function readList(md) {
  const out = { cannot: [], ruled: [], tests: [], bad: [] }
  if (!md) return null
  let into = null, row = 0
  for (const raw of String(md).split(/\r?\n/)) {
    const l = raw.trim()
    if (/^## /.test(l)) into = /^## Part 1/.test(l) ? out.cannot : /^## Part 2/.test(l) ? out.ruled : /^## The test/.test(l) ? out.tests : null
    row = l.startsWith('|') ? row + 1 : 0
    if (row === 1 && !into) out.bad.push(`a table outside its three tables: "${cut(l, 80)}"`)
    if (row < 3 || !into) continue   // a table's head, and the line under it
    const c = cells(l), name = /^`([a-z][a-z0-9]*(?:-[a-z0-9]+)+)`$/.exec(c[0])?.[1], want = into === out.cannot ? 5 : into === out.ruled ? 4 : 3
    if (!name) { out.bad.push(`a line it cannot read: "${cut(l, 80)}" — it opens with its name in backticks, small words parted by hyphens, one at least`); continue }
    if (c.length !== want) { out.bad.push(`\`${name}\` has ${c.length} cells, not ${want}`); continue }
    if ((into === out.tests ? into : [...out.cannot, ...out.ruled]).some((x) => x.name === name)) out.bad.push(`\`${name}\` stands twice`)
    if (into === out.tests) { into.push({ name, file: c[1].replace(/`/g, ''), title: c[2].replace(/^`|`$/g, '') }); continue }
    into.push({ name, what: c[1], why: c[2], ends: c.at(-1), items: [...c.at(-1).matchAll(/\[([A-Z0-9-]+)\]/g)].map((m) => m[1]), rulings: [...c.join(' ').matchAll(/\bD\d+\b/g)].map((m) => m[0]), gives: into === out.cannot ? [...c[3].matchAll(/`([^`]+)`/g)].map((m) => phrase(m[1])) : [] })
  }
  return out
}
/** `another/other man's change/edit`: the words that may stand in one place are parted by "/". */
const phrase = (p) => new RegExp('(?<![a-z0-9])' + plainLine(p).split(' ').map((w) => '(?:' + w.split('/').map((x) => x.replace(/[.+?^${}()[\]\\]/g, '\\$&')).join('|') + ')').join(' ') + '(?![a-z0-9])')
/** The names of the list whose give-away words a line holds. */
export const givesAway = (line, list) => (list?.cannot ?? []).filter((x) => x.gives.some((r) => r.test(plain(line)))).map((x) => x.name)
const unmark = (s) => String(s).replace(/\*\*|`/g, '')
export const listLines = (list, part) => !list ? ['the list could not be read'] : list[part].map((x) => part === 'cannot' ? `${x.name}: nobody can ${unmark(x.what)}` : `${x.name}: ${unmark(x.what)}. Today ${unmark(x.why)}`)

/* ---------- what binds the main chat to those lines ---------- */
/** What a stored find is known by, when the main chat must answer for it: its list name, or each ruling not built yet. */
export const marksOf = (f) => f.state === 'NOT TODAY' ? [f.name] : f.state === 'UNSORTED' ? [] : (f.rulings ?? []).filter((r) => r.says === 'ruled, not built').map((r) => r.d)
export const marked = (f) => marksOf(f).length > 0
const PATHS = /((?:\b[A-Za-z]:[\\/]|(?<![\w.~:/\\-])\/(?=[\w.]))[^\s"'`<>|*?()]+?\.(?:[mM][dD]|[tT][xX][tT])\b)|`([\w.-]+\.(?:[mM][dD]|[tT][xX][tT]))`/g
/** The .md files a text names by full path, and a bare name in backticks after one, looked for in that one's folder. Each
 *  with the line it stands on. */
export function namedFiles(text) {
  const out = []
  let dir = null
  for (const line of String(text).split(/\r?\n/)) for (const m of line.matchAll(PATHS)) {
    const path = m[1] ? m[1].replace(/\\/g, '/') : dir && `${dir}/${m[2]}`
    if (!path) continue
    if (m[1]) dir = path.slice(0, path.lastIndexOf('/'))
    out.push({ path, line })
  }
  return out
}
const GUIDES = /\/(?:\.claude|raptor-port\/docs)\/|\/(?:HANDOFF|OUTSTANDING|DECISIONS)[\w-]*\.md$|\/(?:CLAUDE|AGENTS)\.md$/
const guide = (p) => GUIDES.test(p)
/** Every file an order names, and those the first three of them name in turn, twelve and twelve at most; `read(path)` gives a
 *  text, or null. Capped before they are opened: an order may name a hundred. */
export function reach(prompt, read) {
  const take = (named, skip = []) => {
    const by = new Map(skip.map((f) => [f.path, f]))
    for (const { path, line } of named) {
      if (guide(path)) continue
      if (by.has(path)) by.get(path).lines.push(line); else if (by.size - skip.length < 12) by.set(path, { path, lines: [line] })
    }
    return [...by.values()].slice(skip.length).map((f) => ({ ...f, text: read(f.path) })).filter((f) => f.text !== null)
  }
  const one = take(namedFiles(prompt))
  return [...one, ...take(one.slice(0, 3).flatMap((f) => namedFiles(f.text)), one)]
}
const NAME = '[a-z]{0,2}-?\\d+(?:\\.\\d+)*[a-z]?'
const NUMBERS = new RegExp(`\\b(f(?=\\d)|find(?:ing)?s?\\s*#?\\s*)(${NAME})((?:(?:\\s*,\\s*(?:and\\s+)?|\\s+and\\s+|\\s*&\\s*|\\s*\\/\\s*|\\s+to\\s+|\\s*[-–]\\s*)(?:f(?=\\d)|find(?:ing)?\\s*)?${NAME})*)(?![\\d\\w]|\\.[a-z])(?:\\s+([a-z]+))?`, 'gi')
const FOLLOWS = /^(?:of|in|and|is|are|was|were|by|from|at|on|with|as|only|first|yourself|too|now|again|itself|to|for|here|there|alone|before|after|then|which|that|it|the|a|nothing|not|but)$/i
/** The finds a line speaks of, by their names made plain ("F1", "FIND 1 to 3", "findings 4, 2, and 1", "FIND A1"), or null for none,
 *  or for one that cannot be read for certain: a count ("finds 4 faults") is no name, and "all" means all. */
function numbersIn(text) {
  const line = String(text).replace(PATHS, ' ')   // "f2.md" is no find 2
  const out = new Set()
  if (/\b(?:all|every|each|the rest|\d+ (?:faults?|finds?|findings|gaps?))\b/i.test(line)) return null
  for (const [, word, first, more, next] of String(line).matchAll(NUMBERS)) {
    if (/^finds?\b/i.test(word) && !more && next && !FOLLOWS.test(next)) return null
    let was = label(first)
    out.add(was)
    for (const [, link, n] of more.matchAll(new RegExp(`(,|and|&|\\/|to|[-–])(?:\\s|and|f(?=\\d)|find(?:ing)?)*(${NAME})`, 'gi'))) { const now = label(n); const all = /^(?:to|[-–])$/i.test(link) ? between(was, now) : [now]; if (!all) return null; for (const x of all) out.add(x); was = now }
  }
  return out.size ? out : null
}
const speaks = (f, n) => labelsOf(f.n).some((x) => n.has(x))
/** Those a line names; all of them where one line names none for certain, or no name in them is this report's ("findings 1 and 2" of
 *  one that has A1 and A2, "finding D2593"). */
const picked = (finds, lines) => { const ns = lines.map(numbersIn), named = ns.some((n) => !n) ? [] : finds.filter((f) => ns.some((n) => speaks(f, n))); return named.length ? named : finds }
const findKey = (l) => plainLine(bare(l))
/** The marked finds an order carries on, each with where it was named: { finds: [{ from, find }], known }, `known` when it names
 *  any stored report at all. `reports`: [{ agent, at, finds }], newest first; a helper may have several. */
export function findsNamed(prompt, { to = null, reports, files }) {
  const out = []
  let known = false
  const add = (from, finds) => { known = true; for (const f of finds) if (marked(f) && !out.some((x) => x.find === f)) out.push({ from, find: f }) }
  // a plain message to a reader about its own report is not stopped: it names a find only by its number
  if (to) { const r = reports.find((x) => x.agent === to), ns = numbersIn(String(prompt)); if (r && ns) add(`helper ${to.slice(0, 9)}`, r.finds.filter((f) => speaks(f, ns))) }
  for (const line of String(prompt).split(/\r?\n/)) for (const [id] of line.matchAll(/\ba(?=[0-9a-f]*\d)[0-9a-f]{7,16}\b/g)) {
    const r = reports.find((x) => x.agent.startsWith(id))   // its last one
    if (r && r.agent !== to) add(`helper ${id}`, picked(r.finds, [line]))
  }
  // a find pasted into the order itself is carried on as surely as one it points to
  const own = new Set(String(prompt).split(/\r?\n/).map(bare).filter((l) => /^FIND\s/.test(l)).map(findKey))
  if (own.size) for (const r of reports) { const held = r.finds.filter((f) => f.line && own.has(findKey(f.line)) && !out.some((x) => marksOf(x.find).join() === marksOf(f).join() && x.find.n === f.n)); if (held.length) add('the prompt', held) }
  // each file's own FIND lines, looked up among the stored ones: made plain once each, whatever a fortnight has piled up
  const holding = files.map((f) => ({ f, own: new Set(f.text.split(/\r?\n/).map(bare).filter((l) => /^FIND\s/.test(l)).map(findKey)) })).filter((x) => x.own.size)
  if (holding.length) {
    const keyed = reports.map((r) => ({ r, keys: r.finds.filter((x) => x.line).map((x) => findKey(x.line)) })).filter((x) => x.keys.length)
    for (const { f, own } of holding) {
      const held = keyed.filter((x) => x.keys.some((k) => own.has(k))), whole = held.filter((x) => x.keys.every((k) => own.has(k)))
      // two reports may share a short line ("FIND 1 | NOT TODAY others-change"): the one the file holds whole is the file's own
      for (const { r } of whole.length ? whole : held) add(f.path.split('/').slice(-2).join('/'), picked(r.finds, f.lines))
    }
  }
  return { finds: out, known }
}
const quoted = (s) => /["“]([^"”]{3,})["”]/.exec(s)?.[1]
/** The lines of an order that say what it does about a marked find: { word, names, said, line }. The names are found whatever
 *  stands round them: a full stop or a bracket never makes an answer unread. */
export const saysIn = (prompt) => String(prompt).split(/\r?\n/).map((l) => bare(l).replace(/^#+\s*/, '')).map((line) => {
  const m = /^(LEAVE|BUILDS|HIS WORD)\b\s*:?\s*(.*)$/.exec(line)
  if (!m) return null
  const his = m[1] === 'HIS WORD', head = m[2].split(his ? /[:“"]/ : ':')[0]
  return { word: m[1], names: head.match(/\bD\d+\b|\b[a-z][a-z0-9]*(?:-[a-z0-9]+)+\b/g) ?? [], said: his ? quoted(m[2]) ?? '' : '', line }
}).filter(Boolean)
const spoken = (t) => ` ${plain(t).replace(/[.,;:!?"]/g, ' ').replace(/\s+/g, ' ').trim()} `
/** Did he say these words? Three or more, whole, in a line he typed here or in his quoted words in one of `rows`. `typed` gives
 *  his lines, or null where this chat's log cannot be read, and he is then taken at the chat's word. */
export const heSaid = (said, typed, rows) => {
  const w = spoken(said)
  if (w.trim().split(' ').length < 3) return false
  const his = typed()
  return his === null || [...his, ...rows].some((t) => spoken(t).includes(w))
}
/** The marked finds this order leaves unanswered: [{ from, find, mark, unsaid }], `unsaid` where a HIS WORD names it with words he
 *  never said. A list name answers for the rulings its line rests on. `said(words, ids)`: are they his, typed here or quoted in
 *  the rows of these rulings, those the line names and those its find rests on? "All as recommended" stands in a hundred rows. */
export function unanswered(prompt, named, list, said) {
  const says = saysIn(prompt), answers = (name, mark) => name === mark || !!list?.ruled.some((x) => x.name === name && x.rulings.includes(mark))
  return named.flatMap(({ from, find }) => marksOf(find).map((mark) => ({ from, find, mark }))).flatMap((x) => {
    const own = says.filter((s) => s.names.some((n) => answers(n, x.mark)))
    const ids = (s) => [...s.names, x.mark].flatMap((n) => /^D\d+$/.test(n) ? [n] : [...(list?.cannot ?? []), ...(list?.ruled ?? [])].find((l) => l.name === n)?.rulings ?? [])
    return own.some((s) => s.word !== 'HIS WORD' || said(s.said, ids(s))) ? [] : [{ ...x, unsaid: own.length > 0 }]
  })
}

/* ---------- the look before a drawing is ordered ---------- */
// The narrow rule tried on 1,874 real orders of four days: 11 caught, all true (the design's §2). It reads the first 700
// characters of the prompt and of the first file it names. A wrong catch costs one more send.
const head = (t) => String(t).replace(/[*_`]/g, '').slice(0, 700)
const THING = '(?:(?:questions?|mock-?up|drawing)s? (?:and questions? )?page|mock-?ups?\\b|(?:short |one-question )?page (?:with|of) (?:one|two|three|four|five|\\d+) (?:short )?questions?|questions? \\d+)'
const DRAW = [
  /^#* ?(?:work )?order:? (?:draw|make|build)\b.{0,90}(?:\bpage\b|\bmock|\bquestions?\b|\bdraw)/im,
  /^#* ?work order: (?:draw|one questions page|the questions page)\b/im, /^#* ?order: draw\b/im,
  /^(?:design and )?draw (?:a|an|the|two|three|where|how)\b/im,
  new RegExp('\\b(?:you |please )?(?:make|draw|build|design)s?\\b (?:and draw |only )?(?:me )?(?:a|an|one|the|two|three|\\d+)?\\b[^.\\n]{0,30}?' + THING, 'i'),
]
const READER = /\b(?:you )?(?:did not|didn.t) (?:make|draw|write|build)\b|\bmade none\b|\b(?:fresh|one|blind) (?:reviewer|reader|checker)\b|\b(?:reading|reads?|review|check) (?:a|the|one) (?:short )?(?:mock|questions?)|\border: review\b|^#* ?review\b|^you (?:are|check|review|correct)\b[^.]{0,60}\b(?:review|check|reader|walker|correct)/im
const TITLED = /\b(?:re)?draws?\b|\bmock-?ups?\b|\b(?:draft|make|add|correct)s?\b.{0,30}\b(?:questions?|cards?|(?:owner's|his|morning) page)\b|\bpictures?\b.{0,40}\b(?:questions?|cards?|owner)/i, OTHER = /\b(?:review|check|read|walk|bug|judge|scenario|blind|fix|mend)/i
export function drawing(prompt, file, message = false, title = '') {
  // a message to a helper at work is an order to draw only when it opens as one
  if (message) { const h = head(prompt).slice(0, 200); return !READER.test(h) && DRAW.slice(0, 4).some((r) => r.exec(h)?.index === 0) }
  // its title, its prompt or the file may each make it one, and none unmakes what another says: a plan or a reader's report beside it,
  // or the word that a fresh reader reviews the page after, let real drawings by. Only a prompt to a reader silences the file it names.
  // On 3,051 real orders of twelve days (26 Dec 26) 32 are caught for 30, the two more both drawings for him
  const own = head(prompt), its = file ? head(file) : '', says = (t) => !READER.test(t) && DRAW.some((r) => r.test(t))
  // by its title too, when the prompt only names a file: a dozen real orders in six days. Any title with "page" or "design" in it
  // was tried and dropped: it stopped 65, most of them design notes and builds he never sees
  return (TITLED.test(title) && !OTHER.test(title)) || says(own) || (!READER.test(own) && says(its))
}
/** The words of an order the look searches by and knows it by: its first 1,500 characters rank his rulings best of the four
 *  lengths tried. The file it names, unless the prompt is an order of its own and the file only a how-to. */
export const orderWords = (prompt, file = null) => {
  const clean = (t) => String(t).slice(0, 1500).replace(/[A-Za-z]:[\\/]\S+|(?<!\S)\/\S+/g, ' ').replace(/[*_`#|]/g, ' ').replace(/\s+/g, ' ').trim()
  const own = clean(prompt)
  return file && !(DRAW.some((r) => r.test(head(prompt))) && own.length > 60) ? clean(file) : own
}
/** The first file an order names that is no guide of the project; a .txt, often only his words or a log, when it names no .md. */
export const orderFile = (prompt) => { const fs = namedFiles(prompt).filter((f) => !guide(f.path)); return (fs.find((f) => /\.md$/i.test(f.path)) ?? fs[0])?.path ?? null }

/* ---------- the list that goes with a drawing or a page (his D4594) ---------- */
// On 26 Dec 26 the guard named the colour ruling a drawing broke, twice, and the chat sent it again unread: he found it himself.
// A mark is one of three shapes; whatever else opens with a ruling is quoted back. An order's marks count in its prompt alone,
// anywhere in it, and they are all that is taken out of its words: whether it orders a drawing is asked as it was before there was a
// list. A page's list is a comment among what ends its file. And a list is held against what this chat was SHOWN for these words
// (`shownFor`), so that no heading, no answer and no ruling recorded meanwhile asks for a mark more (a fresh Opus, D4551).
const linesOf = (t) => String(t).split(/\r?\n/), clean = (l) => bare(l).replace(/\s+/g, ' ').trim().replace(/\.$/, ''), OPENS = /^D\d+\b/i
const MARK = /^(D\d+(?:(?:[ ,&]|\band\b)+D\d+)*) ?: ?(follows|differs|does not touch this)(?: ?: ?(.+))?$/i, SIGNED = /^Gone through for ([0-9a-f]{8})\b ?:? ?(.*)$/i
const count = (t) => (String(t).match(/[\p{L}\p{N}]+/gu) ?? []).length
function markIn(line) {
  const m = MARK.exec(clean(line)), words = (m?.[3] ?? '').trim(), says = m?.[2].toLowerCase()
  return !m || (says === 'differs' && count(words) < 3) ? null : { ids: m[1].toUpperCase().match(/D\d+/g), says, words }
}
/** The list these lines hold: { marks: [{ ids, says, words }], signed: [{ v, said }], tried: its lines that open with a ruling and are no mark }. */
export function listOf(lines) {
  const marks = lines.map(markIn), signed = lines.map((l) => SIGNED.exec(clean(l))).filter(Boolean)
  return { marks: marks.filter(Boolean), signed: signed.map((m) => ({ v: m[1].toLowerCase(), said: m[2].trim() })), tried: lines.filter((l, i) => !marks[i] && OPENS.test(clean(l))).map(clean) }
}
/** An order's own words: its prompt but for the marks, and nothing else taken out. */
export const orderOf = (prompt) => linesOf(prompt).filter((l) => !markIn(l)).join('\n').trim()
/** Of the rulings that only its files name, this many are asked for, those nearest to its words; and the words an order may gain and
 *  still be the one that was shown its look. */
export const FILED = 24, MORE = 100
/** What an order is known by when it comes again: its title, each sentence of its own words, each file it names as that file stands. */
export const orderKey = (title, own, files) => ({ of: [...new Set([`title ${words(title)}`, ...own.split(/(?<=[.!?:;])\s+|\r?\n/).map(words).filter(Boolean), ...files.map((f) => `${f.path}\n${f.text}`)])].map((x) => mark(x).slice(0, 10)), n: count(own) })
/** The rulings this chat was shown for this very thing, or null. For a page `of` is its version; an order must hold all it was shown
 *  for, with `MORE` words more at most: its marks' heading, an answer about a find, how it differs. */
export const shownFor = (looked, { of, n }) => { const has = new Set(of); return looked.filter((l) => l.ids?.length && l.of?.length && l.of.every((x) => has.has(x)) && n - l.n <= MORE).at(-1)?.ids ?? null }
/** The files an order names, read for the rulings they name: no guide of the project, but its briefs and plans; twelve at most. */
export const orderFiles = (own) => [...new Set(namedFiles(own).map((f) => f.path).filter((p) => !guide(p) || /\/raptor-port\/docs\/superpowers\//.test(p)))].slice(0, 12)
export const namedIn = (text) => String(text).match(/\bD\d+\b/g) ?? []
/** A page's list and its body. White space, `</body>`, `</html>` and comments are taken off the end of the file one by one: a comment
 *  with a line that opens with a ruling or signs a version is the list; any other, and the closers, are the page's own and stay in the
 *  body. White space between them is no part of a page. `arrow`: the list holds an arrow (--> or --!>), which would close it before its end. */
export function tailOf(text) {
  let t = String(text).replace(/^\uFEFF/, '').trimEnd(), arrow = false
  const own = [], lists = []
  for (;;) {
    const shut = /<\/(?:body|html)\s*>$/i.exec(t.slice(-30)), i = shut ? t.length - shut[0].length : t.endsWith('-->') ? t.lastIndexOf('<!--', t.length - 7) : -1
    if (i < 0) break
    const inside = shut ? [] : linesOf(t.slice(i + 4, -3)), list = inside.some((l) => OPENS.test(clean(l)) || SIGNED.test(clean(l))), early = !shut && /^-?>|--!?>/.test(t.slice(i + 4, -3))
    if (early && !list) break   // no comment ends here, but words that end in an arrow
    if (list) { lists.push(inside); arrow ||= early } else own.push(t.slice(i))
    t = t.slice(0, i).trimEnd()
  }
  return { body: [t, ...own.reverse()].join('\n'), lines: lists.reverse().flat(), arrow }
}
/** Mark lines that stand anywhere but in the list, to say where it goes. */
export const strayIn = (text) => linesOf(noData(String(text))).some((l) => markIn(l) || SIGNED.test(clean(l)))
/** What he sees of a body: one pass from the left, over whatever opens first of a comment, a script, a style and a drawing in code. */
export function seenOf(body) {
  const t = noData(String(body)), open = /<!--|<(script|style|svg)\b/gi
  // one that is never closed is a word of the text ("the <style> of the page stays"), and what follows is read; its closer is looked
  // for once, or thousands of them would hold a page up
  const unshut = new Set(), name = (m) => (m[1] ?? m[0]).toLowerCase()
  let out = '', i = 0
  for (let m; (open.lastIndex = i, m = open.exec(t));) {
    out += t.slice(i, m.index) + ' '
    if (unshut.has(name(m))) { out += m[0]; i = m.index + m[0].length; continue }
    const shut = m[1] ? new RegExp(`</${m[1]}\\s*>`, 'gi') : /--!?>|(?<=<!--)-?>/g
    shut.lastIndex = m.index + (m[1] ? m[0].length : 4)
    const end = shut.exec(t)
    if (!end) { unshut.add(name(m)); out += m[0] }
    i = end ? end.index + end[0].length : m.index + m[0].length
  }
  return out + t.slice(i)
}
// what the words after "differs" are looked for in: letters and figures alone, so that no mark, tag or line end parts them
const flat = (t) => ` ${plainLine(t).replace(/&[a-z]+;/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `
/** The words of the bodies as he sees them, with what their pictures are said to show; a Markdown link by its words. */
export const wordsIn = (seen) => flat(seen.map((t) => `${toLines(t.replace(/(\[[^\]\n]*\])\([^)\n]*\)/g, '$1 '), true).join(' ')} ${[...t.matchAll(/\balt=(?:"([^"]*)"|'([^']*)')/gi)].map((m) => decode(m[1] ?? m[2])).join(' ')}`).join(' '))
/** A page's mark: its body, line ends made one, the end trimmed, nothing else squeezed. */
export const bodyMark = (body) => mark(String(body).replace(/\r\n?/g, '\n').trimEnd())
/** One version of what is sent: every file under the name it is sent by, and every name taken away. */
export const versionOf = (files, removed = []) => mark([...files.map((f) => `${f.name}\t${f.mark}`), ...removed.map((n) => `-\t${n}`)].sort().join('\n')).slice(0, 8)
/** A page that asks nothing, known by its title or its first words, for how much is said the second time. */
export const sheetPart = (pages) => { const t = words(/<title[^>]*>([^<]*)/i.exec(pages[0])?.[1] ?? '') || words(plain(pages[0]).slice(0, 80)); return { ask: '', text: '', h: mark(pages.join(' ')), keys: [{ k: mark(`page ${t}`), short: false, marked: false, quoted: false, end: '' }], search: [] } }
/** What a list still lacks, or null: `need`, the rulings shown; a page's `within`, its words, and `version`; an order's have neither. */
export function lacksOf(need, list, { within = null, version = null } = {}) {
  const has = new Set(list.marks.flatMap((m) => m.ids)), missing = need.filter((d) => !has.has(d))
  const there = (words) => count(/^[^:]*\bpictures?\b[^:]*:(.*)$/i.exec(words)?.[1] ?? '') > 1 || [words, quoted(words) ?? '', toLines(words, true).join(' ')].some((x) => count(x) > 2 && within.includes(flat(x)))
  const unsaid = within === null ? [] : list.marks.filter((m) => m.says === 'differs' && !there(m.words))
  const own = version && list.signed.find((s) => s.v === version), stale = version && !own ? (list.signed.length ? 'other' : 'none') : version && !own.said ? 'bare' : null
  return missing.length || unsaid.length || stale || list.arrow ? { missing, odd: list.tried, unsaid, stale, version, arrow: list.arrow } : null
}

/* ---------- a second helper clears each page (his D4599) ---------- */
// With every ruling marked "follows" in one line three real pages went through (Astra, 26 Dec 26): the chat that missed a ruling was
// its own judge. So a helper that did not make the page says CLEARS or HOLDS of one exact version, and only that is read, by its shape.
// The store keeps what was seen and what was said, never what it amounts to: that is worked out anew from all of it each time (`pageOf`,
// `clearance`), and never by the clock, only by which line came first. Each version stands by itself: what was objected to in an earlier one is
// shown to the next reviewer and locks nothing. A lock carried from version to version failed three times, each time in another neighbouring case.
/** What is cleared: this version of what is sent, with every mark of its list, word for word. Where the list stands, its order and its last
 *  line are no part. Its shape is its own: the list's last line holds eight signs too, and one taken for the other would lose a verdict. */
export const clearMark = (version, list) => `P-${mark([version, ...list.marks.flatMap((m) => m.ids.map((id) => `${id}\t${m.says}\t${m.words}`)).sort()].join('\n')).slice(0, 8)}`
const VERDICT = /^(CLEARS|HOLDS) ((?:[Pp]-)?[0-9A-Fa-f]{8})\b(.*)$/, CITED = /^\s*(?:(?:[-*•]|\d+[.)])\s+)*>/
/** What a report says of pages: { said: [{ mark, says, why, no }], ids, problems }. HOLDS beats CLEARS. A CLEARS with more behind it than a full
 *  stop sets a condition, or opens a list of them, and is none: `no` says so. A line quoted from elsewhere (">") is nobody's word, nor are the
 *  rulings it names. */
export function verdictsIn(message) {
  const lines = String(message ?? '').split(/\r?\n/).filter((l) => !CITED.test(l)).map((l) => bare(l).replace(/\s+/g, ' ')), by = new Map(), problems = []
  lines.forEach((l, i) => {
    const m = VERDICT.exec(l)
    if (!m) return
    const [, says, , tail] = m, v = m[2].toLowerCase().replace('p-', 'P-'), was = by.get(v), held = was?.says === 'HOLDS', clean = /^ ?\.? ?$/.test(tail)
    const more = tail.replace(/^[ .:–—-]+/, '') || lines.slice(i + 1).filter(Boolean).slice(0, 4).join(' ')
    if (says === 'HOLDS') by.set(v, { mark: v, says, why: cut([held ? was.why : '', more].filter(Boolean).join(' | '), 600) })
    if (says === 'HOLDS' || held) return
    if (!clean) problems.push(`"${cut(l, 90)}": CLEARS stands alone on its line; if anything must change first, write HOLDS ${v}: <what>`)
    by.set(v, { mark: v, says, why: '', ...(clean ? {} : { no: `it set a condition behind its CLEARS ("${cut(more || tail, 200)}")` }) })
  })
  return { said: [...by.values()], ids: new Set(lines.join('\n').match(/\bD\d+\b/g) ?? []), problems }
}
const SIGNS = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
/** A page's address as the publishing tools take it, from that or from its link: a link ends in the same number written in 58 signs. */
export function addressOf(text) {
  const last = String(text ?? '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop()
  if (!/^[1-9A-HJ-NP-Za-km-z]{20,22}$/.test(last)) return last.toLowerCase()
  const h = [...last].reduce((n, c) => n * 58n + BigInt(SIGNS.indexOf(c)), 0n).toString(16).padStart(32, '0')
  return h.length > 32 ? last.toLowerCase() : h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}
/** One page, by the mark of any of its versions, from all the store's lines: `versions`, each with its place (`n`, the line it was first seen
 *  on) and its rulings; `said`, what helpers said of any of them, each with its place, and with why a CLEARS does not count (`no`). Two versions
 *  are the same page when they share a file, an address or, in one chat, a title, with each other or by way of a third, a draft seen before its
 *  list was whole among them. */
export function pageOf(lines, mark) {
  const all = new Map(), by = new Map(), its = new Map()
  lines.forEach((l, n) => {
    const k = l.want ?? l.seen
    if (!k) return
    if (!all.has(k)) all.set(k, { n, ids: l.ids, of: new Set(), paths: new Set() })
    const v = all.get(k)
    for (const p of l.paths) v.paths.add(p)
    for (const x of l.of) { v.of.add(x); if (!by.has(x)) by.set(x, new Set()); by.get(x).add(k) }
  })
  for (const next = [mark]; next.length;) {
    const m = next.pop()
    if (its.has(m)) continue
    its.set(m, all.get(m))
    for (const x of all.get(m).of) { for (const y of by.get(x) ?? []) next.push(y); by.delete(x) }
  }
  // a draft ties, and its file is the page's too; judged is only a version with a list
  const versions = new Map([...its].filter(([, v]) => v.ids)), files = new Set([...its.values()].flatMap((v) => [...v.paths])), said = lines.flatMap((l, n) => l.says && versions.has(l.mark) ? [{ ...l, n }] : [])
  for (const l of said) if (l.says === 'CLEARS') l.no = notCounted(l, { versions, files, said })
  return { versions, said }
}
/** A copy of a version that its order shows the reviewer: the page's words, a picture taken out of it, or a page or a style in the
 *  folder of the sending, also one that was not sent: a cure tried there. What was sent, a script too, is among the page's own files (`paths`);
 *  a script that a reviewer wrote there to serve the folder is not. */
const LAID = /\/orders\/p-([0-9a-f]{8})-(?:(?:page)?\d+\.|page\/.*\.(?:html?|md|css|svg)$)/i
const UNREAD = 'it has not read the order of this version', UNSAID = 'it has said nothing of '
/** Why a CLEARS does not count, or null. It counts from a reviewer alone: a helper whose first instruction was to do an order this checker
 *  wrote for this page (whoever drew it, or drew it again, had another), that has written no file the page was ever seen in, nor a copy of it that
 *  an order showed, whichever of its reports let that be seen, that has read the order of this very version, and that has named every ruling on its
 *  list, in that report or in one before it on this version. `run` is what its own log showed of it; without a log it is taken at its word. */
function notCounted({ no, run, mark, agent, n }, { versions, files, said }) {
  if (no) return no
  if (run?.fork) return 'it is a copy of the chat itself'
  if (run && !versions.has(run.order)) return 'its first instruction was not to do an order this checker wrote for this page, so it may have made it'
  if (said.some((l) => l.agent === agent && l.run?.wrote.some((p) => files.has(p) || versions.has(`P-${LAID.exec(p)?.[1]}`)))) return 'it wrote the page itself'
  if (run && !run.read) return UNREAD
  const named = new Set(said.filter((l) => l.agent === agent && l.mark === mark && l.n <= n).flatMap((l) => l.names ?? [])), unsaid = versions.get(mark).ids.filter((d) => !named.has(d))
  return unsaid.length ? UNSAID + unsaid.join(', ') : null
}
/** What a reviewer can still do for a CLEARS of its own that does not count: it is told of that, and of nothing it cannot put right. */
export const amend = (no, path) => no === UNREAD ? `${no}: read ${path} whole and do it, then say of that version what you find` :
  no?.startsWith(UNSAID) ? `${no}. Say for each what you saw and whether its mark is true, if you did hold it against the page` : null
/** Where this version stands: `by`, the helper that cleared it, or null, and `unread`, was there no log of it to look at; `standing`, those who hold
 *  this very version back, each by its last word on it: only that helper's own later CLEARS that counts takes it back. `earlier`, what helpers
 *  held of the page's other versions, for the next reviewer to look for: it holds nothing. `uncounted`, the CLEARS of this version that do not
 *  count; `last`, the mark of the version spoken of before this one. */
export function clearance(lines, { want: here }) {
  const { said } = pageOf(lines, here), own = said.filter((l) => l.mark === here), word = new Map(), earlier = new Map()
  for (const l of own) if (l.says === 'HOLDS' || !l.no) word.set(l.agent, l)
  for (const l of said) if (l.says === 'HOLDS' && l.mark !== here) { const k = `${l.mark} ${l.agent}`; earlier.delete(k); earlier.set(k, l) }   // said again, it is the newest
  const words = [...word.values()], by = words.filter((l) => l.says === 'CLEARS').sort((a, z) => z.n - a.n)[0]
  // taken back by its own helper since: it was mistaken
  for (const [k, o] of earlier) if (said.some((c) => c.says === 'CLEARS' && !c.no && c.agent === o.agent && c.mark === o.mark && c.n > o.n)) earlier.delete(k)
  return {
    by: by?.agent ?? null, ...(by && !by.run ? { unread: true } : {}),
    standing: words.filter((l) => l.says === 'HOLDS'), earlier: [...earlier.values()],
    uncounted: [...new Map(own.map((l) => [l.agent, l])).values()].filter((l) => l.no),
    last: said.findLast((l) => !l.no && l.mark !== here)?.mark ?? null,
  }
}
/** His own words that let a page by when no helper can be had: his whole message, no question, within the day, and for the one version this
 *  chat was last refused before he typed it (`asked`): two that wait are two that he is told of. */
export const HIS_WORDS = 'send it uncleared'
// the phone's own quotation marks and full stops may stand about it; anything else is another message, a number too: "#1" may be another page
const onlyWords = (t) => /^[\s"'“”‘’«»*_.,!]*send\s+it\s+uncleared[\s"'“”‘’«»*_.,!]*$/i.test(String(t).normalize('NFKC')) ? HIS_WORDS : null
export const letBy = (typed, lines, want, session, now) => (typed ?? []).some((h) => now - h.at < DAY && onlyWords(h.text) === HIS_WORDS && lines.filter((l) => l.asked && l.session === session && l.at < h.at).at(-1)?.asked === want.want)
const TYPES = { png: 'png', jpeg: 'jpg', jpg: 'jpg', gif: 'gif', webp: 'webp', avif: 'avif', bmp: 'bmp', 'svg+xml': 'svg' }
/** The page as a reader can read it: each picture held in it by its number. */
export const numbered = (body, held) => { const n = new Map(held.map((x, i) => [x.data, i + 1])); return body.replace(DATA, (all, kind, type, data) => kind.toLowerCase() === 'image' && n.has(data) ? `(picture ${n.get(data)})` : `(${kind}/${type} held in the page as data: no picture, not taken out)`) }
/** The pictures held inside a page as data, for a reader of its code sees none: { type, data, about }, each once; its type one of a few. */
export function picturesIn(text) {
  const t = String(text), out = new Map()
  for (const d of t.matchAll(DATA)) {
    const m = { 0: d[0], 1: d[2], 2: d[3], index: d.index }
    if (d[1].toLowerCase() !== 'image' || out.has(m[2])) continue
    // its tag is looked for in the letters just before it: back to the start of a script, for each of 4,000 pictures, took 18 seconds
    const near = t.slice(Math.max(0, m.index - 2000), m.index), from = near.lastIndexOf('<'), end = m.index + m[0].length, tag = from < 0 ? '' : near.slice(from) + t.slice(end, end + 500).split('>')[0], alt = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag)
    out.set(m[2], { type: Object.hasOwn(TYPES, m[1].toLowerCase()) ? TYPES[m[1].toLowerCase()] : 'bin', data: m[2], about: decode(alt?.[1] ?? alt?.[2] ?? '') })
  }
  return [...out.values()]
}
const TITLE = 'Check one page before he sees it (version '
/** The versions whose order this text holds, by an order's own first line: what a helper was given to read, however it opened it. */
export const ordersIn = (text) => text.includes(TITLE) ? text.split(TITLE).slice(1).flatMap((x) => /^(P-[0-9a-f]{8})\)/.exec(x)?.[1] ?? []) : []
/** Of the whole rows, this many letters at most in one order; past it a ruling is shown by its rule and the command for its row. */
const ROWS = 90e3
/** The reviewer's whole order, the same for every page, so that no chat words it its own way. `files`: { name, path, page, lost }, each where it
 *  stands under the name it is sent by; `pictures`: { path, about }; `marks`, the list's; `row(id)` and `rule(id)`; `state`, what `clearance`
 *  gives; `changed`, what the chat says it changed; `report(l)`, where all that the helper behind an objection said of that version is kept. */
export function reviewOrder({ mark: v, files, copies, was, pictures, marks, row, rule, state, changed, script, report = () => null }) {
  const cmd = `node "${script}"`, ids = [...new Set(marks.flatMap((m) => m.ids))]
  let left = ROWS
  const whole = (id) => { const r = row(id), fits = r && r.length <= left; if (fits) left -= r.length; return `### ${id}\n${fits ? r : `${rule(id)}\nIts whole row, to be opened: \`${cmd} row ${id}\``}` }
  const held = state.earlier.slice(-12).reverse(), others = files.filter((f) => !f.page || f.lost), open = files.filter((f) => f.page && !f.lost && !/\.md$/i.test(f.name)).map((f) => f.path)
  return [
    `# ${TITLE}${v})`, '',
    'He is the owner: a fighter squadron scheduler, not technical, who reads this page next, often on a phone. By his rule (D4599) it goes to him only once a helper that did not make it has cleared this very version: the page, its pictures and its list. **You are that helper.** The chat that made the page has marked each of his rulings as followed or not: those marks stand at the end of this order, and they are claims, not findings. Such marks have said "follows" of a drawing that plainly did not, and he found it himself. Read this order to its last line.', '',
    'Thinking level: high. Change nothing, not the page nor a file of it: what must change you write in your report, word for word. Start no helper, publish nothing. Never hold one step longer than 4 minutes.',
    'All you need is named here: the files, and the two search commands. Leave the project\'s notes, its branches and other chats\' folders alone: what a chat wrote there would make its opinion yours. A fact on the page that its pictures do not bear out, say so, and do not go looking for it.', '',
    ...(state.standing.length || state.last ? ['## What was said before',
      ...state.standing.map((l) => `- Helper ${l.agent.slice(0, 7)} held back this very version, and only that helper can let it go: "${l.why || 'it gave no reason'}".${report(l) ? ` Its whole report: ${report(l)}` : ''}`),
      ...held.map((l) => `- Helper ${l.agent.slice(0, 7)} held back the earlier version ${l.mark}: "${cut(l.why || 'it gave no reason', 300)}".${report(l) ? ` Its whole report: ${report(l)}` : ''}`),
      ...(state.earlier.length > held.length ? [`- And ${state.earlier.length - held.length} older ones.`] : []),
      ...(held.length ? ['Read each of these reports whole, and look for each thing it names on this version. One that is still there and that you too find a fault is a HOLDS. One that you find mistaken: say so, and why. The word on this version is yours.'] : []),
      `The chat says of this version: ${changed || 'nothing'}.`,
      'Do all of this order, also if you judged the earlier version yourself: every version gets the full check. Begin with what has changed since the version before it, and with whatever that touches.', ''] : [`The chat says of this version: ${changed || 'nothing'}.`, '']),
    '## 1. Look first, before you read any ruling',
    ...pictures.map((p, i) => `- Picture ${i + 1}, inside the page${p.about ? `, "${cut(p.about, 160)}"` : ''}: ${p.path}`),
    ...others.map((f) => `- Sent with it (${f.name}): ${f.path}${f.lost ? ' (it could not be read, or not be laid beside the page under this name, so nobody can clear it: HOLDS, and say so)' : ''}`),
    ...copies.map((f) => `- Then the page's words (${f.name}): ${f.path} (a copy: the chat's marks cut off, each picture by its number)`),
    ...(was.length ? [`- The version before it, to compare: ${was.join(', ')}`] : []),
    `**He gets the files named above and no others.** The checker has laid them in one folder, each under the name it is sent by: what the page shows there is what he will see.${open.length ? ` Open it there in a browser, on a phone's width and a desktop's, press what it lets him press, and take its picture: ${open.join(', ')}.` : ''}`,
    'What is missing there is missing for him: a picture that does not show, a look or a script that does not come, whether the page names the file or a script in it makes up the name. HOLDS, name it, and say that it goes along in the same sending. A name that only a comment or an example holds, and that the page never asks for, is no fault. Two things this PC may show and he does not get, so look for them in the code: a file the page loads from outside that folder (a drive letter, file:, localhost, ../, the web), and one whose name is written there with other capitals. (A module, or a script that fetches a file, shows only from a folder that is served over http: serve it then, and look again.)', '',
    'The pictures first: a page may say in words what its pictures do not show. Open every one with the Read tool. Cut out and enlarge what is small: a count, a button, a mark. Then read the page\'s words.',
    '**Write down for each picture, now, what stands there:** each thing the page changes, adds or takes away, and beside it its words, its place, its shape, its colour (of the words, the fill and the edge, each: grey, white, amber, blue), what it counts, and what a press of it does. Compare it with the same thing on the picture of the app today, and with the things standing beside it. You will hold the rulings against these notes, not against what the page says of itself.', '',
    '## 2. Give each ruling your own mark',
    'Take these rulings one by one, before you look at the chat\'s marks. Break each into its parts: the words, the place, the colour, the count, who sees it, when, what a press does. Hold every part against your notes, then write your own mark:',
    '- **follows**: you can point to the picture, or the words, where every part is kept. A part you cannot find on the page is not kept.',
    '- **differs**: a part is not kept, and it is a change he asked for himself, or one the page puts to him in plain words beside what he agreed.',
    '- **broken**: a part is not kept, and the page does not say so to him.',
    '- **does not touch this**: nothing on the page is what the ruling speaks of.',
    '**Where two rulings pull different ways over one thing on the page, do not settle it yourself, nor excuse the one by the other.** Name both in your report, and see that the page tells him, for he alone settles it. If it does not, the one that is not kept is broken.',
    'Two things are easily missed. **A ruling about a thing the page takes away, renames or replaces still speaks of what stands in its place,** until he says otherwise: its look, its place and what it does pass on to it. And **a colour or a look that a ruling names by another thing** ("the same as …") is compared with that thing itself: find it in the pictures, put the two side by side, and compare the words, the fill and the edge, in every picture.', '',
    ...ids.map(whole), '',
    '## 3. Look for the rulings that are not here',
    `These came from a search by words, which misses about every second one. Search yourself, once for each thing in your notes: by its name on screen, its place, its colour, and what a press of it does: \`${cmd} near "<words>"\`. Open the whole row (\`${cmd} row D<n>\`) of any that may speak of it, and of the rulings that the rows above name. Mark each as in part 2. One that the page follows or does not touch holds nothing up: name it in your report. Only one that is broken does.`, '',
    '## 4. The chat\'s marks',
    'Compare them with yours. Where they are not the same, look at the pictures once more: who is right?',
    ...marks.map((m) => `- ${m.ids.join(', ')}: ${m.says}${m.words ? `: ${m.words}` : ''}`), '',
    '## 5. The page itself',
    'Does it ask him what a ruling has settled, or about something nobody can meet in the app today? Is every fact on it borne out by its pictures? Would he understand it at one reading: short, plain, no code names, no ruling numbers?', '',
    '## 6. Your report',
    'A line for each ruling of part 2, by its number: your mark, and what you saw in which picture. Then a line for each ruling you found yourself that the page breaks. Then what should read or look otherwise, word for word.',
    ...(held.length ? ['A line for each earlier objection named above: put right, still there, or mistaken, and what you saw.'] : []),
    'Then one of these two, alone on its line, exactly so:', '',
    `    CLEARS ${v}`, `    HOLDS ${v}: <what must change before he sees it>`, '',
    'HOLDS for a broken ruling the page does not own up to, whatever the chat marked it, a false fact, or words he would not understand. A mark of the chat\'s that is wrong and hides no broken ruling ("follows" where nothing on the page is touched) holds nothing up: name it. CLEARS has no conditions: if anything must change first, it is HOLDS. A small matter of taste holds nothing up: say it, and clear.', '',
  ].join('\n')
}
const LEAD = 'You check one page before he sees it. Your whole order is the file ', DO = ': read it whole and do it.'
/** The words that start a reviewer, or send it on. */
export const askHelper = (path) => `${LEAD}${path}${DO} Thinking level high.`
/** What stands behind those words: it may ask for a thing of its own. */
export const behind = (prompt) => { const t = String(prompt ?? ''), end = t.indexOf(DO); return end < 0 ? t : t.slice(end + DO.length).replace(/^ Thinking level high\./, '') }
/** The mark of the order a prompt is to do, or null: the prompt BEGINS with the checker's own sentence, the order's file straight behind
 *  "the file", and no other before it. Nothing else in a prompt is read: a helper told to mend the page may be shown the order, or the refusal that quotes the sentence. */
export const reviewerOf = (prompt) => { const t = String(prompt ?? '').trimStart(), end = t.indexOf(DO); return t.startsWith(LEAD) && end > 0 ? /^(?:(?!\.md\b).)*[\\/]orders[\\/](P-[0-9a-f]{8})\.md$/.exec(t.slice(LEAD.length, end))?.[1] ?? null : null }
/** A file of the sending was written over while it was being read: which of the two he would get, nobody can say. */
export const MOVED = () => `ASK GATE (${FOUR}): not sent yet. A file of this sending was changed while the checker was reading it. Wait until whatever writes it is done, then send it again.`
/** A page whose list is whole, and which no second helper has cleared, or one holds back. */
export const R9 = ({ want, state, path, report = () => null }) => `ASK GATE (${FOUR}): not sent yet. Its list is whole; ${state.by ? `helper ${state.by.slice(0, 7)} has cleared this version, but another holds it back` : 'no second helper has cleared this version'}. He gets a page only once a helper that did not make it has cleared that very version: page, pictures and list.\n` + [
  ...state.standing.slice(0, 6).map((l) => `Held back by helper ${l.agent.slice(0, 7)}: "${cut(l.why || 'it gave no reason', 400)}"${report(l) ? ` (its whole report: ${report(l)})` : ''}`),
  ...(state.standing.length ? ['A version that a helper holds back goes only once that same helper clears it: no other can. Put right what it names, and it is another version, with an order of its own. Where you are sure that it is mistaken, tell that helper why, behind the words below, and it looks at this one again. If it cannot be reached any more, or was not started with the words below, only a changed page goes.'] : []),
  ...(state.standing.length > 6 ? [`And ${state.standing.length - 6} more: they stand in the order.`] : []),
  ...state.earlier.slice(-6).reverse().map((l) => `For the next helper to look for, and no hold on this version: helper ${l.agent.slice(0, 7)} held back the earlier version ${l.mark}: "${cut(l.why || 'it gave no reason', 250)}"${report(l) ? ` (its whole report: ${report(l)})` : ''}`),
  ...state.uncounted.slice(0, 6).map((l) => `The CLEARS of helper ${l.agent.slice(0, 7)} does not count: ${l.no}.`),
  `Its order is written, with the whole rows of the rulings and the page's pictures: ${path}`,
  `${state.standing.length ? 'The words for it, and for a fresh helper on another version with that one\'s own order' : 'Start a fresh helper (Agent, type lean-helper, or an ordinary one where that is not known; Opus, thinking level high; never the one that drew the page)'}, its whole prompt: "${askHelper(path)}" More may follow these words; nothing may stand before them, or its word does not count.${state.last ? ' Or send the same words to the helper that judged this page before, if it is this chat\'s own and was never asked to change the page: it reads this order, or its word does not count, and does all of it again.' : ''}`,
  'He gets only the files of this one sending: a picture, a style or a script the page takes from a file goes along in the same sending every time, or the helper must hold it.',
  `It ends its report with \`CLEARS ${want.want}\` or \`HOLDS ${want.want}: <why>\`, and that is read as it comes in. Cleared: send the page again as it is. Held back: put it right yourself or by another helper, never by the one that checks; go through its list again, run hold, and have the same helper look once more, or a fresh one: it is shown what was objected to.`,
  `Any change, to a word, a picture or a mark, is another version and is cleared again. If no helper can be started or none reports, start another; if that fails too, tell him so: only a message of his own that says "${HIS_WORDS}", and nothing else, lets it by. It counts for the one version you were last refused when you sent it, before he typed it; hold leaves no trace. So send this one, and be refused it, just before you ask him.`,
].map((l) => '  ' + l).join('\n')

/* ---------- the search: plain BM25, by words only, a help and never the catch ---------- */
const STOP = new Set(('a an and are as at be been but by can could did do does for from had has have he her him his how i if in into is it its ' +
  'may me my no not of on one or our she so than that the their them then there these they this to too up us was we were what when where which ' +
  'who why will with would you your yes also any all each only same still now new just very more most other some such own here out over').split(' '))
const stem = (w) => w.length > 4 ? w.replace(/(ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w
export const wordsOf = (t) => (String(t).toLowerCase().normalize('NFKD').match(/[a-z][a-z0-9]+|\d{3,}/g) ?? []).filter((w) => !STOP.has(w)).map(stem)
const PAGE_OF = (id) => id.split(' §')[0]
/** The list of rulings, made ready: units are { kind: 'ruling' | 'item' | 'page', id, body }; `dead`, the numbers no live row holds. */
export function search(units, dead = []) {
  const gone = new Set(dead), df = new Map()
  let total = 0
  for (const u of units) {
    const ws = wordsOf(u.body)
    u.len = ws.length; total += ws.length; u.tf = new Map()
    for (const w of ws) u.tf.set(w, (u.tf.get(w) ?? 0) + 1)
    for (const w of u.tf.keys()) df.set(w, (df.get(w) ?? 0) + 1)
  }
  const avg = total / (units.length || 1)
  const rank = (text, kinds) => {
    const q = new Map()
    for (const w of wordsOf(text)) q.set(w, (q.get(w) ?? 0) + 1)
    return units.filter((u) => kinds.includes(u.kind)).map((u) => {
      let s = 0
      for (const [w, n] of q) { const f = u.tf.get(w); if (f) { const d = df.get(w); s += Math.log(1 + (units.length - d + 0.5) / (d + 0.5)) * (f * 2.4) / (f + 1.4 * (0.25 + 0.75 * u.len / avg)) * Math.min(n, 3) } }
      return { u, s }
    }).filter((x) => x.s > 0).sort((a, z) => z.s - a.s)
  }
  /** Ruling numbers that have a row, nearest first: a ruling's place is the best of its own row and any page line naming it. */
  const has = new Set(units.filter((u) => u.kind === 'ruling').map((u) => u.id))
  const rulings = (text) => {
    const best = new Map()
    for (const { u, s } of rank(text, ['ruling', 'page'])) for (const id of u.kind === 'ruling' ? [u.id] : u.body.match(/\bD\d+\b/g) ?? []) if (has.has(id) && !gone.has(id) && !best.has(id)) best.set(id, s)
    return [...best].sort((a, z) => z[1] - a[1]).map(([id]) => id)
  }
  const items = (text) => [...new Set(rank(text, ['item']).map((x) => x.u))]
  const rows = (id) => units.filter((u) => u.kind === 'ruling' && u.id === id).map((u) => u.body)
  /** Page sections by how many of these rulings stand in them, the nearest rulings weighing a little more. */
  const sections = (ids, of = (u) => u.id) => {
    const v = new Map()
    for (const u of units) if (u.kind === 'page' && u.here !== false) { const at = of(u); if (!v.has(at)) v.set(at, new Set()); for (const d of u.body.match(/\bD\d+\b/g) ?? []) v.get(at).add(d) }
    return [...v].map(([id, has]) => ({ id, s: ids.reduce((a, d, i) => a + (has.has(d) ? 1 + (ids.length - i) / (10 * ids.length) : 0), 0) })).filter((x) => x.s > 0).sort((a, z) => z.s - a.s).map((x) => x.id)
  }
  return { units, rulings, items, rows, sections }
}
/** The rule of a ruling's row, its first 60 words: the bold text of its meaning, not a mark that it was narrowed. */
export function ruleOf(row) {
  const cell = String(row).split(' | ')[3] ?? row
  const bold = [...cell.matchAll(/\*\*([^*]{25,})\*\*/g)].map((m) => m[1]).find((t) => !/^[—(]|NARROWED|REPLACED|ANSWERED/.test(t))
  return (bold ?? cell).split(/\s+/).slice(0, 60).join(' ')
}
const ORDERED = /\b(?:once|after|until|not before|waits? for)\b.{0,90}?\b(?:live|built|merged|step|batch)\b/i
export const isOrderLine = (l) => ORDERED.test(l) && /\b(?:build|built)\b/i.test(l)
/** Four lines of his order of work, from the page most of these rulings stand on: only those that themselves begin "Once …", the
 *  nearest by words first. A built fact that holds "until" somewhere would tell a chat to stop its work. */
export function orderLines(s, ids, text) {
  const page = s.sections(ids, (u) => PAGE_OF(u.id))[0]
  const lines = s.units.filter((u) => u.kind === 'page' && u.here !== false && PAGE_OF(u.id) === page && isOrderLine(u.body)).map((u) => u.body.replace(/^\s*-\s*/, ''))
  const q = new Set(wordsOf(text)), near = (l) => wordsOf(l).filter((w) => q.has(w)).length / Math.sqrt(wordsOf(l).length + 20)
  const first = (l) => /^(?:once|after|until|not before|waits? for)\b/i.test(l)
  return [...new Set(lines.filter(first))].sort((a, z) => near(z) - near(a)).slice(0, 4)
}

/** Each search's nearest ruling first, so that no question of several goes without; then those near to most of the searches. In turn
 *  all the way, a page of 16 searches showed two of each: D2243, third by one of them, stood 28th (the meetings page, 25 Dec 26). */
export function shortList(s, texts, n) {
  const lists = texts.map((t) => s.rulings(t)), near = new Map()
  for (const l of lists) l.slice(0, 60).forEach((d, i) => near.set(d, (near.get(d) ?? 0) + 1 / (3 + i)))
  return [...new Set([...lists.flatMap((l) => l.slice(0, 1)), ...[...near].sort((a, z) => z[1] - a[1]).map(([d]) => d)])].slice(0, n)
}

/* ---------- the words a chat is given ---------- */
const block = (title, lines, whole = false) => `${title}:\n${lines.length ? lines.map((l) => '  ' + (whole ? l : cut(l))).join('\n') : '  none found'}`
/** What the look shows: `near` is { rulings, order, helpers, his, list, note }. The list whole: its bare names tell a chat
 *  nothing, and the ruling behind a thing not built yet can rank hundreds of places down by words. */
const shown = (near) => [
  block('His nearest rulings', near.rulings), block('His order of work', near.order),
  block('Nobody can do today', listLines(near.list, 'cannot'), true), block('Ruled, not built yet', listLines(near.list, 'ruled'), true),
  ...(near.helpers.length ? [block('Sorted by your helpers', near.helpers)] : []), block('His own last words here', near.his), ...(near.note ? [near.note] : []),
].join('\n')
const SEARCH = (script) => `The search goes by words only, and the ruling that settles this may not be among them (tried on past questions it was, about every second time): open the whole row of any that touches it (\`node "${script}" row D<n>\`) and search once more in other words, the thing, the place, the act (\`node "${script}" near "<words>"\`).`
/** The app may hand a chat only the head of a very long refusal: under 9,500 letters whatever is asked, by leaving out the
 *  rulings furthest down, never the list or the steps. */
export const ROOM = 9400
const fit = (say, near, room) => { let n = near; while (say(n).length > room && n.rulings.length > 1) n = { ...n, rulings: n.rulings.slice(0, -1) }; return say(n) }
/** With a list to fill in, each ruling asked for is shown if it can be: their rules are cut shorter first, and only then left out. */
const fitAll = (say, near, room) => { for (const n of [200, 160, 130, 100]) { const s = say({ ...near, rulings: near.rulings.map((r) => cut(r, n)) }); if (s.length <= room) return s } return fit(say, { ...near, rulings: near.rulings.map((r) => cut(r, 100)) }, room) }
/** Before a question: `parts`, the questions not yet shown the look. The answers stand in the order they are to be tried: on 25 Dec
 *  26 a ruling had settled the amber line AND his order of work made it wait, and its page went up as "a new case". */
// `list`: what a page's list lacks, in words (D4594): then it does not go through by being sent again
export const R1 = ({ parts, near, script, list = '' }) => list ? fitAll((n) => `${r1(parts.slice(0, 15).map((p) => cut(p, 90)), n, script, `ASK GATE (${BY}): stopped.`)}\n${list}`, near, ROOM) : fit((n) => r1(parts, n, script), near, ROOM)
const ONCE = 'ASK GATE (his D4568, D4573): stopped once. Send it again within the hour and it goes through, if each question named here stays word for word; its number, what stands beside it, the summary and the buttons may change.'
const r1 = (parts, near, script, opening = ONCE) => `${opening} ${parts.length ? 'It asks him: ' : 'No question stands in its words; what it says and shows him counts too'}${parts.slice(0, 40).map((p) => `"${cut(p, Math.max(60, Math.min(200, Math.floor(2400 / parts.length))))}"`).join(', ')}${parts.length > 40 ? ` and ${parts.length - 40} more` : ''}. Hold it first against what he has ruled and what a person can do today.\n${shown(near)}\n${SEARCH(script)}\nTake the first that fits:\n` + [
  '1. It needs something nobody can do today, or his order of work makes it wait: file it at that step, stop work on it, do not ask. If he raised it himself just now, tell him so.',
  '2. A ruling answers it, or a rule he gave for such cases: do not ask; do it and tell him in a line by which decision. The same thing in another place (another line, note, button or window) is no new case: his rule covers it.',
  '3. It is yours to decide: decide it and tell him.',
  '4. A ruling would have to be stretched to something his words do not name, and a person would see the difference: ask that, with what he ruled in plain words and both ways (a question worded anew is stopped once more); low-harm ones together in one list (D2610).',
  '5. It is his alone to decide: say beside it, before or after, in sentences of their own or in the summary, in plain words (his own words in quotation marks), the nearest thing he ruled and why it does not settle it, and send it again.',
].map((l) => '  ' + l).join('\n') + `\nIn 2 and 3, something new on screen is still drawn and shown before it is built (D1625).${near.helpers.some((h) => /^HIS TO DECIDE/.test(h)) ? ' A HIS TO DECIDE line above that is bigger than your question: ask that one instead.' : ''}`
const MEANS = 'TODAY means: people signing in one after another, in one browser, can press it in the app as the branch you read builds it. If any one road to it can be met today, write TODAY with that road. NO PRESSES KNOWN is honest: it is not told to him as a fault until its presses are known; a permission or saved-data fault is still fixed. "Ruled, not built" means his ruling already says what should happen here and the app does not do it yet: its cure is to build the ruling, never a patch.'
const FORM = `\`FINDS: none\`, or with one line for each fault, gap or wrong behaviour you found or confirmed and did not cure:\n${SHAPES.map((s) => '  ' + s).join('\n')}\nA FIND line may end with one field more, for each ruling it names: \`| D<n>: breaks it\`, \`| D<n>: ruled, not built\`, \`| D<n>: means it so\`.`
// whole, not cut at 200: what the app does today is the end of its line, and what a helper needs most
const both = (list) => [['Nobody can do today', 'cannot'], ['Ruled, not built yet', 'ruled']].map(([title, part]) => [`${title}:`, ...listLines(list, part).map((l) => '  ' + l)].join('\n')).join('\n')
export const R4 = ({ problems, list }) => `ASK GATE (his D4573): your report is not delivered yet; the next send goes through whatever it holds.\n${problems.map((p) => '  ' + p).join('\n')}\nEnd it with ${FORM}\n${MEANS}\n${both(list)}\nThen send the same report again with these lines at its end.`
/** What every helper is handed as it starts, so that its report need not be sent twice. */
export const startWords = (list) => `ASK GATE (his D4568, D4573). ${both(list)}\nEnd your final report with ${FORM}\n${MEANS}`
/** `left`: what `unanswered` gives; `unread`: the answer lines that name nothing. */
export const R5 = (left, unread = []) => `ASK GATE (his D4568, D4573): not started. This order carries on a find already sorted:\n${left.map(({ from, find, mark, unsaid }) => `  ${from}, FIND ${find.n}: ${find.state === 'NOT TODAY' ? `NOT TODAY ${mark}` : `${mark}, ruled, not built`}${unsaid ? ' (the words after its HIS WORD were not found among his)' : ''}`).join('\n')}\n` +
  'Say in the prompt itself, a line for each: `LEAVE <it>` (the helper does no work on it and reports nothing of it as a fault), `BUILDS <it>` (this order designs, tries, builds, reads or walks that step or ruling itself) or `HIS WORD <it>: "<his own words>"` (he raised or ordered it; three words or more, as he typed them here or as a ruling quotes them). `<it>` is the name or number at the end of each line above. Then send it again.' +
  (unread.length ? `\nRead, but it names none of them: ${unread.map((l) => `"${cut(l, 90)}"`).join(', ')}.` : '')
/** Before a drawing. `list`: what its list lacks, in words. */
export const R6 = (near, script, room, list) => fitAll((n) => `${r6(n, script)}\n${list}`, near, room)
const r6 = (near, script) => `ASK GATE (${BY}): not started yet. This orders a drawing for him. Look before it is drawn.\n${shown(near)}\n${SEARCH(script)}\nIf a ruling answers it and nothing new is seen on screen, draw nothing: do what it says and tell him. If something new is seen, it is still drawn before it is built (D1625), with nothing to choose: add that to the order.`
const BY = 'his D4568, D4573, D4594', FOUR = 'his D4594, D4599'
/** What a list lacks, and how it is written: the last part of a first refusal, and most of every later one. `l`: what `lacksOf`
 *  gives; `page`: a page's, not an order's. */
export const listWords = (l, page, script) => {
  // the command whole, so that no name is left out or written another way; of a very long one, its shape
  const quote = (x) => /[^\w./:=+-]/.test(x) ? `"${x}"` : x, row = (xs, shape) => { const t = xs.join(' '); return t.length > 1000 ? shape : t }
  const hold = `node "${script}" hold ${row((l.files ?? []).map((f) => quote(`${f.name}=${f.path ?? '<the file it is made from>'}`)), '<name>=<path of each file>')} ${row((l.removed ?? []).map((n) => `--remove ${quote(n)}`), '--remove <each name taken away>')}`.trim() + (l.to ? ` --to ${quote(l.to)}` : '')
  const what = page ? 'page' : 'order', said = l.unsaid.slice(0, 8).map((m) => `${m.ids.join(', ')}${m.words ? ` ("${cut(m.words, 90)}")` : ''}`)
  return [
    `Its list (D4594): it goes through once each ruling shown is held against ${page ? 'the page and its pictures' : 'the order'} and marked, ${page ? 'in a comment at the very end of the page\'s file, which he does not see (after it only </body>, </html> or another comment; no --> inside it)' : 'in the prompt itself, never in a file, so that whoever draws has it'}, several rulings on a line if marked alike:`,
    ...(page ? ['  <!--'] : []),
    '  D<n>, D<n>: follows', `  D<n>: differs: <three words or more ${page ? 'of the page that say so, or "picture 2:" and what it shows' : 'on how'}>`, '  D<n>: does not touch this',
    ...(page ? [`  Gone through for ${l.version}: <what changed since it was last gone through, or: first version>`, '  -->'] : []),
    ...(l.missing.length ? [`No mark for: ${l.missing.join(', ')}`] : []),
    ...(l.over ? [`Its files name ${l.over} more: the ${FILED} nearest to its words are asked for.`] : []),
    ...(l.arrow ? ['An arrow (-->) inside the list closes it there, and he would read the rest of it: write "to" instead.'] : []),
    ...(l.stale === 'none' && !l.missing.length && !l.stray ? ['Its last line is missing: "Gone through for", as above.'] : []),
    ...(l.stray ? [page ? 'A list stands elsewhere on the page, or its --> is missing: move the list to the very end of the file.' : `Marks stand in ${l.stray}: they count in the prompt alone.`] : []),
    ...(l.odd.length ? [`Read, but in none of the three shapes, word for word: ${l.odd.slice(0, 4).map((x) => `"${cut(x, 90)}"`).join(', ')}`] : []),
    ...(said.length ? [`"differs" gives the words that say so, three or more; not found in the ${what}: ${said.join('; ')}${l.unsaid.length > 8 ? `, and ${l.unsaid.length - 8} more` : ''}`] : []),
    ...(l.stale === 'other' ? [`The list was gone through for another version: go through each mark again, against the pictures as they are now, then write the line above with ${l.version}.`] : l.stale === 'bare' ? [`Say after ${l.version} what changed.`] : []),
    `Open a ruling's whole row before you write "follows" or "differs"; "differs" is only for what he asked for, or a design put to him beside the agreed one: anything else is corrected first. Add any other ruling you find.${page ? '' : ` Its marks and up to ${MORE} words more leave it the same order; any other change to it, its title or its files is looked up anew and may ask for a ruling more.`}`,
    ...(page ? [`${l.version} is this version: ${l.names}. A change to any of them, or to a name, makes another. After the last one: \`${hold}\`. The page's fresh reviewer checks each mark against the pictures and the full rows, and again what is changed after that.`] : []),
  ].join('\n')
}
/** Said again, short: the rulings with no mark yet, each with its rule, and what else is lacking. */
export const R7 = (near, l, page, script, room = ROOM) => fitAll((n) => `ASK GATE (${BY}): not sent yet.${n.rulings.length ? `\n${block('Rulings with no mark', n.rulings)}` : ''}\n${listWords(l, page, script)}`, { rulings: near.rulings.filter((_, i) => l.missing.includes(near.ids[i])) }, room)
/** A piece of a page he may have: the checker cannot see the page. */
export const R8 = (edit) => `ASK GATE (${BY}): not sent. ${edit ? 'An edit shows the checker a piece, never the page it changes, so no list can be held against it: send the whole page with publish_files or publish_version' : 'A picture, a style or a script changes a page he has: send the page itself along'}, with its list.`
/** The words that reach the chat straight before its closing message, when a box passes. `finds`: each helper's last report. */
export function boxContext({ finds, list }) {
  const last = 'A question you type in your reply is not checked here: hold it against his rulings by hand first (D4568).'
  const one = (f) => `FIND ${f.n} of helper ${String(f.agent).slice(0, 9)}, ${f.state === 'NOT TODAY' ? f.name : marksOf(f).join(', ') + ' ruled, not built'}`
  const sorted = finds.filter(marked).slice(-6), again = finds.filter((f) => f.state === 'TODAY').map((f) => ({ f, by: givesAway(f.line, list) })).filter((x) => x.by.length)
  return ['ASK GATE.', ...(sorted.length ? [`Sorted by your helpers in the last 12 hours, not to be told as new faults nor asked about: ${sorted.map(one).join('; ')}.`] : []),
    ...(again.length ? [`Look again at: ${again.slice(-6).map(({ f, by }) => `"${cut(f.line, 120)}" (${by.join(', ')})`).join('; ')}.`] : []), last].join(' ')
}

/* ---------- a chat's log ---------- */
const textOf = (c) => (typeof c === 'string' ? [c] : Array.isArray(c) ? c.filter((x) => x?.type === 'text').map((x) => String(x.text ?? '')) : []).filter((t) => !/^\s*<system-reminder/.test(t)).join('\n').trim()
/** What he typed or pressed himself, oldest first: { at, text }. `lines`: the log's lines, or those of them that say "human". `wordless`: a picture sent alone too, its text ''. */
export function hisLines(lines, wordless = false) {
  const out = []
  for (const l of lines) {
    let j
    try { j = JSON.parse(l) } catch { continue }
    // what he types while the chat works is kept in another shape, more than one line of his in five
    const queued = j.type === 'attachment' && j.attachment?.type === 'queued_command' ? j.attachment : null
    if ((!queued && j.type !== 'user') || (queued ?? j).origin?.kind !== 'human' || j.isMeta || j.isSidechain || j.isCompactSummary) continue
    const text = textOf(queued ? queued.prompt : j.message?.content)
    if (text || wordless) out.push({ at: Date.parse(j.timestamp), text })
  }
  return out
}
export const toolCalls = (j) => j.type === 'assistant' && Array.isArray(j.message?.content) ? j.message.content.filter((x) => x?.type === 'tool_use') : []

/* ---------- the question typed in a reply: counted, not checked (D4573) ---------- */
const TYPED = /^(?:[^:?]{1,80}:\s*)?(?:(?:so|and|or|then|\d+|[a-z])\s*[:.)]\s*)?(?:shall (?:i|we)|may (?:i|we|\S+)|should|do you want|would you like|which|keep (?:or|it|them)|can i|could i|ok(?:ay)? (?:to|if)|are you (?:happy|ok)|how (?:do you want|should)|what should)\b/i
/** The questions of a closing message that put a decision to him, by a narrow rule. Counted by `score`, and nothing else. */
export function proseQuestions(text) {
  const t = String(text).replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]*`/g, 'X').replace(/^\s*>.*$/gm, ' ').replace(/[“"][^”"\n]*[”"]/g, 'X').replace(/\*\*|__/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  return t.split('\n').filter((l) => !/^\s*(?:#|\|)/.test(l)).flatMap((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').split(/(?<=[.!?])\s+/)).map((q) => q.trim()).filter((q) => /\?\W*$/.test(q) && TYPED.test(q) && !quick(q))
}
