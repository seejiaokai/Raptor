// @vitest-environment node — reads the stylesheets off disk (the font-inherit-css.test.ts shape)
/* A RULE LOST AFTER A PAGE WRAPPER'S CLOSE ([CSS-WRAPPER-GUARD], filed 5 Nov 26 from [CSS-FONT-INHERIT]'s guard). The Leave
   War's stylesheets wrap themselves in their page — `#page-leavewar { … }`, native nesting (bidpicker.css's head: the war's
   class names collide with the scheduler's, and the wrapper's one id keeps the file's own cascade). A block appended after
   the wrapper's close lands unscoped, a step weaker than every wrapped rule, and silently loses to the older rule it was
   written to change: round 3's actions row (24 Oct 26, 9ab4c65fd — `.bidsheet-row` after bidpicker.css's wrapper, the row a
   wrapping line and the ⋯ off the window) and the joined bar and the outlined commitment (25 Oct 26, 75bc67be2 — matrix.css).
   Neither showed in a unit test (no stylesheet there); a browser test found each, a run later.

   THE RULE, in every stylesheet that wraps itself in its page (a top-level `#page-<name>` block holding rules), for every
   top-level rule after the first wrapper's close (a later wrapper block is the page's own, and is not looked into):
     1. named with its page — every selector carries `#page-<name>` outside any brackets (matrix.css's joined bar since
        75bc67be2; `:not(#page-x)` names nothing); or
     2. an at-rule that cannot sit inside a page — `@keyframes`, `@font-face`, `@property`, `@counter-style`,
        `@font-feature-values`, `@font-palette-values`, `@page`, `@view-transition`, `@position-try`: their names are the
        whole document's, not a page's; or
     3. on purpose outside the page — every selector starts at a STATE of `body` or `html` (`body.lw-bal-on`,
        `body:has(.bidsheet.raised) .airpop`, a pop-up the app draws on <body>); a bare `body .a` is the mistake again, one
        more step weaker than the wrapped rule (the code read of 6 Nov 26, F2). A state passes by this convention — a rule
        that reaches beyond the page is written so on purpose — not because it outweighs the wrapped rules; or
     4. an `@media` / `@supports` / `@container` / `@layer` block whose own rules each pass 1–3; or
     5. ONE OF THE RULES ALREADY THERE (`css-wrapper-outside.json`, taken 6 Nov 26). bidpicker.css's counter form and
        everything after it (since 19 Aug 26, 9a68c23b4), and a few blocks later, sit outside its wrapper — not on purpose:
        every one of the war's windows is drawn INSIDE the page (Sheet, FloatWin and the day panel render in place; the windows
        the top row opens are portalled onto `#page-leavewar` — Matrix.tsx `drawnOnPage`), so being outside buys them nothing.
        Their class names are the war's own and they have been walked as they stand, so they are kept as they are; moving
        them in changes which rule wins and is a walked job of its own. The list may only SHRINK: a rule moved inside (or
        named with its page) is taken off it — a stale line fails too — and its size is pinned (`KEPT_MAX`, lowered as lines
        leave). (A declaration added INSIDE one of those blocks is not seen: the list keys a block by its selector.)
        EMPTY since [LW-BIDPICKER-CSS-INSIDE] (14 Nov 26): all 202 moved inside bidpicker.css's wrapper, each place where the
        move would have changed which rule wins written to keep the walked look ("MOVED INSIDE" there; the proof,
        `scripts/handpass/lw-bidpicker-css-capture.mjs`). The list stays, empty, so a rule can never be added back to it.
   Rules BEFORE a file's first wrapper are its own head, written there on purpose (tracker.css's page state and pop-up), and
   are not judged.
   A new rule after a close fails here with its file, line and selector; move it inside the wrapper (the file's head asks
   that), or name it with the page. Comments out; strings kept whole (a brace in a string is not a block).

   THE OTHER WAY ROUND — A RULE BEGUN AT `body` INSIDE THE WRAPPER ([CSS-SCOPE-GUARD], filed 20 Nov 26). Inside
   `#page-<name> { … }` a selector with no `&` is read as `#page-<name> <selector>`, so `body.x .y`, `html .y` or `:root`
   becomes "a body inside the page": it matches nothing, and no error is raised. Met twice: 27 Oct 26 (a
   `body:has(…) .bidsheet` fix, two builds lost) and 17 Nov 26 (matrix.css's hover ring never drew, 9202f00f4).
     6. In every wrapper block of every stylesheet (a later one too, and one inside an at-rule), at any depth — nested rules,
        `@media`, `@supports` and the like — each selector of a list is judged on its own, and fails when its FIRST COMPOUND
        is `html`, `body` or `:root`, with or without a state.
        Counted as the same mistake, because each is read the same way: `& body .y` and `> body` (what the browser makes of
        `body .y`, written out); `:root` anywhere in the first compound (`.on:root .y`); and a first compound `:is(…)` /
        `:where(…)` with such an arm (`:is(body, .x) .y` — the `body` arm is lost, as in a list). An arm is judged by its
        last compound, the element it stands for: `:is(body.on .x) .y` begins at an `.x`, so it passes.
        So is a selector begun from the page that also holds a later `&` (`> body:has(&) .y`, `& body:has(&) .y`): a
        leading combinator keeps it relative to the page, whatever stands after.
        Passes: a selector with no combinator or `&` in front that holds a `&` later (`body.on &`, `body:has(&) .y`) — the
        browser then puts no page in front, so it is not this mistake; that it matches is not proved (`body& .y` does not); a
        class, id or longer name (`.body`, `bodyguard`, `html-x`); the word in a string or a comment.
        ONLY HOW A SELECTOR BEGINS IS JUDGED. `.x body`, `&:has(body)` and `&.on body .y` match nothing either, and are left
        outside the check on purpose. Names written with CSS escapes are not decoded (`b\6f dy`, `.x\;body`).
        Not looked into: `@scope`, whose rules are not read from the page. Refused although it would match: a `body` rule
        nested in a rule that itself reaches out of the page (`html:has(&) { body .y { … } }`, `:is(head, &) { + body:not(&)
        { … } }`), and a tag whose name goes on from `body` or `html` in a letter outside plain English (`bodyé-card`) — none
        exists, and each fails here in plain sight; write the first two flat (Astra's second read, 23 Dec 26).
   The two ways that work: written from the page (`&:has(…) .y` — approvals.css's slim bar), or placed after the wrapper's
   close as a state of `body` (rule 3). */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/** `raw`: the prelude as written, from its first character (which stands on `line`); `bodyLine`: the line of its `{` */
type Block = { line: number; prelude: string; body: string; raw: string; bodyLine: number }

/** comments blanked (their line breaks kept), never inside a string — `content: "/*"` opens no comment (the code read, F7) */
function blankComments(css: string): string {
  let out = ''
  for (let i = 0; i < css.length; i++) {
    const c = css[i]!
    if (c === '"' || c === "'") {
      let j = i + 1
      for (; j < css.length && css[j] !== c; j++) if (css[j] === '\\') j++
      out += css.slice(i, j + 1); i = j
    } else if (c === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2), stop = end < 0 ? css.length : end + 2
      out += css.slice(i, stop).replace(/[^\n]/g, ' '); i = stop - 1
    } else out += c
  }
  return out
}

/** the top-level blocks of a stylesheet (or of an at-rule's body): each block's opening line, its prelude (the selector or
 *  the at-rule, whitespace folded) and the text between its braces; comments blanked, strings stepped over */
function topBlocks(cssIn: string, firstLine = 1): Block[] {
  const css = blankComments(cssIn)
  const out: Block[] = []
  let depth = 0, start = 0, line = firstLine, openAt = 0, openLine = 0
  for (let i = 0; i < css.length; i++) {
    const c = css[i]!
    if (c === '\n') line++
    else if (c === '"' || c === "'") {
      for (i++; i < css.length && css[i] !== c; i++) { if (css[i] === '\\') i++; else if (css[i] === '\n') line++ }
    } else if (c === '{') {
      if (depth === 0) { openAt = i; openLine = line }
      depth++
    } else if (c === '}') {
      depth--
      if (depth === 0) {
        const pre = css.slice(start, openAt)
        const lead = (pre.match(/^\s*/)?.[0].match(/\n/g) ?? []).length
        out.push({ line: openLine - ((pre.trimEnd().match(/\n/g) ?? []).length - lead), prelude: pre.trim().replace(/\s+/g, ' '), body: css.slice(openAt + 1, i), raw: pre.trim(), bodyLine: openLine })
        start = i + 1
      }
    } else if (c === ';' && depth === 0) start = i + 1
  }
  return out
}

/** the page a wrapper block names, where the block is one: `#page-<name>` alone, holding rules (not a lone declaration) */
const wrapperPage = (b: Block): string | null => (/^#page-[a-z-]+$/.test(b.prelude) && b.body.includes('{') ? b.prelude : null)

const selectorsOf = (prelude: string): string[] => {
  const out: string[] = []
  let depth = 0, cur = ''
  for (const ch of prelude) {
    if (ch === '(' || ch === '[') depth++
    else if (ch === ')' || ch === ']') depth--
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = '' } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

/** what in one wrapped stylesheet stands after its first wrapper's close and passes none of rules 1–4: `<at-rule> » <selector>`
 *  keys, each with its line, for rule 5's list */
function strays(css: string): Array<{ key: string; line: number }> {
  const blocks = topBlocks(css)
  const first = blocks.findIndex(b => wrapperPage(b))
  if (first < 0) return []
  const page = wrapperPage(blocks[first]!)!
  /* a selector with its bracketed parts taken out: the page must be named in the selector itself */
  const bare = (sel: string) => { let s = sel, was = ''; while (s !== was) { was = s; s = s.replace(/\([^()]*\)/g, '') } return s }
  const named = (sel: string) => bare(sel).includes(page)
  const outside = (sel: string) => /^(body|html)[.:[#]/.test(sel)
  const out: Array<{ key: string; line: number }> = []
  const judge = (b: Block, within: string) => {
    if (/^@(-webkit-)?keyframes\b|^@(font-face|property|counter-style|font-feature-values|font-palette-values|page|view-transition|position-try)\b/.test(b.prelude)) return
    if (/^@(media|supports|container|layer)\b/.test(b.prelude)) {
      for (const inner of topBlocks(b.body, b.line)) judge(inner, b.prelude)
      return
    }
    if (selectorsOf(b.prelude).every(s => named(s) || outside(s))) return
    out.push({ key: within ? `${within} » ${b.prelude}` : b.prelude, line: b.line })
  }
  for (const b of blocks.slice(first + 1)) if (!wrapperPage(b)) judge(b, '')
  return out
}

/** a prelude with its strings and escapes covered, letter for letter: a `&`, a comma, a bracket or `body` in one is no syntax */
const cover = (sel: string): string => sel.replace(/"(?:\\[^]|[^"\\])*"|'(?:\\[^]|[^'\\])*'|\\[^]/g, m => '_'.repeat(m.length))

/** cuts at the characters `at` names, outside brackets; each piece with its place */
function cut(sel: string, at: RegExp): Array<{ text: string; from: number }> {
  const out: Array<{ text: string; from: number }> = []
  let depth = 0, from = 0
  for (let i = 0; i <= sel.length; i++) {
    const c = sel[i]
    if (c === '(' || c === '[') depth++
    else if (c === ')' || c === ']') depth--
    if (c === undefined || (depth === 0 && at.test(c))) { out.push({ text: sel.slice(from, i), from }); from = i + 1 }
  }
  return out.filter(p => p.text.trim())
}
const compounds = (sel: string): string[] => cut(sel, /[\s>+~]/).map(p => p.text)

/** the compound stands for the document's own html or body: named so, or by an arm of its `:is()` / `:where()` */
function isRoot(compound: string): boolean {
  let own = '', depth = 0, open = 0
  const arms: string[] = []
  for (let i = 0; i < compound.length; i++) {
    const c = compound[i]!
    if (c === '(' || c === '[') { if (depth++ === 0) open = i + 1 }
    else if (c === ')' || c === ']') {
      if (--depth === 0) { if (/:(is|where)$/i.test(own)) arms.push(...cut(compound.slice(open, i), /,/).map(p => p.text)); own += '()' }
    } else if (depth === 0) own += c
  }
  return /^(html|body)(?![\w-])/i.test(own) || /(^|[^:]):root(?![\w-])/i.test(own) || arms.some(a => isRoot(compounds(a).at(-1) ?? ''))
}

/** rule 6: the selectors begun at html, body or :root inside a page's wrapper, each with its page and its own line */
function lostRoots(css: string): Array<{ page: string; sel: string; line: number }> {
  const out: Array<{ page: string; sel: string; line: number }> = []
  const judge = (b: Block, page: string) => {
    if (/^@scope\b/i.test(b.prelude)) return
    if (!b.prelude.startsWith('@')) {
      for (const p of cut(cover(b.raw), /,/)) {
        const begun = p.text.trim(), fromPage = /^(&[\s>+~]|[>+~])/.test(begun), sel = begun.replace(/^&(?=[\s>+~])/, '')
        if ((!fromPage && sel.includes('&')) || !isRoot(compounds(sel)[0] ?? '')) continue
        const at = p.from + p.text.search(/\S/)
        out.push({ page, sel: b.raw.slice(at, p.from + p.text.trimEnd().length).replace(/\s+/g, ' '), line: b.line + b.raw.slice(0, at).split('\n').length - 1 })
      }
    }
    for (const inner of topBlocks(b.body, b.bodyLine)) judge(inner, page)
  }
  const find = (blocks: Block[]) => {
    for (const b of blocks) {
      const page = wrapperPage(b)
      if (page) for (const inner of topBlocks(b.body, b.bodyLine)) judge(inner, page)
      else if (b.prelude.startsWith('@')) find(topBlocks(b.body, b.bodyLine))
    }
  }
  find(topBlocks(css))
  return out
}
const lostSays = (name: string, css: string): string[] => lostRoots(css).map(s =>
  `${name}:${s.line} ${s.sel} — begun at body, html or :root inside the ${s.page} wrapper, so it is looked for inside the page and matches nothing: write it from the page (&…, as &:has(…) .y), or place it after the wrapper's close as a state of body (rule 3)`)

const SRC = fileURLToPath(new URL('..', import.meta.url))
/* rule 5's list, read off disk (the project reads no JSON as a module) */
const OUTSIDE: Record<string, string[]> = JSON.parse(readFileSync(join(SRC, 'ui', 'css-wrapper-outside.json'), 'utf8'))
/* rule 5's list may only shrink: lower this as its lines leave, never raise it (the code read, F8) */
const KEPT_MAX = 0
const cssFiles = (dir: string): string[] => readdirSync(dir).flatMap(n => {
  const p = join(dir, n)
  return statSync(p).isDirectory() ? cssFiles(p) : n.endsWith('.css') ? [p] : []
})
const FILES = cssFiles(SRC).map(file => ({ name: file.slice(SRC.length).replace(/\\/g, '/'), css: readFileSync(file, 'utf8') }))
const WRAPPED = FILES.filter(f => topBlocks(f.css).some(b => wrapperPage(b)))

describe('the checker itself (a broken example first — the order\'s §8.1)', () => {
  const sheet = (after: string) => `#page-x {\n.a { color: red; }\n.b { content: "}{"; }\n}\n${after}\n`
  it('a rule appended after the wrapper\'s close is caught, with its line', () => {
    expect(strays(sheet('.mx td .c { color: blue; }'))).toEqual([{ key: '.mx td .c', line: 5 }])
  })
  it('one selector of a list left unnamed is caught; one inside an @media too', () => {
    expect(strays(sheet('#page-x .a, .b { color: blue; }')).map(s => s.key)).toEqual(['#page-x .a, .b'])
    expect(strays(sheet('@media (max-width: 700px) {\n  #page-x .a { x: 1 }\n  .b { x: 2 }\n}')))
      .toEqual([{ key: '@media (max-width: 700px) » .b', line: 7 }])
  })
  it('passes by the stated rule: named with the page, @keyframes, body / html, a later wrapper, a lone #page declaration', () => {
    expect(strays(sheet([
      '#page-x .mx td:not(.sel) .c.jr { x: 1 }',
      '@keyframes ring { from { opacity: 0 } to { opacity: 1 } }',
      'body.lw-on { overflow: hidden }',
      'body:has(.s.raised) .airpop { z-index: 2 }',
      'html body #page-x .y { x: 1 }',
      '@media (hover: hover) { #page-x .a:hover { x: 1 } body.on .p { x: 2 } }',
      '#page-x {\n.later { x: 1 }\n}',
      '@font-face { font-family: x; src: url(x.woff2) }',
      '@property --a { syntax: "<length>"; inherits: false; initial-value: 0px }',
      '#page-x :is(.c.a, .c.b) { x: 1 }',
    ].join('\n')))).toEqual([])
    expect(strays('.a { x: 1 }\n#page-q{timeline-scope:--q}\n.b { x: 2 }'), 'no wrapper: not a wrapped stylesheet').toEqual([])
  })
  /* the code read of 6 Nov 26: F2 (a bare body / html passed), F7 (a page named only in brackets passed; a string's "/*" hid
     the rules after it; an @layer was not looked into) */
  it('a bare body / html, a page named only inside brackets, a rule after a string’s "/*", an @layer’s rule: caught', () => {
    expect(strays(sheet('body .bidsheet-row { x: 1 }\nhtml .mx td .c { x: 2 }\n.a:not(#page-x) { x: 3 }')).map(s => s.key))
      .toEqual(['body .bidsheet-row', 'html .mx td .c', '.a:not(#page-x)'])
    expect(strays(sheet('.q { content: "/*"; }\n.stray { x: 1 }\n/* a comment */')).map(s => s.key)).toEqual(['.q', '.stray'])
    expect(strays(sheet('@layer base { .a { x: 1 } #page-x .b { x: 2 } }')).map(s => s.key)).toEqual(['@layer base » .a'])
  })
})

describe('the checker of rule 6 itself (broken examples first)', () => {
  const lost = (inside: string) => lostRoots(`#page-x {\n${inside}\n}\n`).map(s => s.sel)
  it('the hover ring as it was first built (17 Nov 26), put back in a copy of matrix.css: caught, with file, line and both ways out', () => {
    const { name, css } = FILES.find(f => f.name === 'leavewar/ui/matrix.css')!
    const broken = css.split('  .mx-wrap:not(.selecting) .mx tbody tr').join('  body:not(.tdrag) .mx tbody tr')
    const tail = ':not(.dragover) td[data-testid^="cell-"]:not(.selcell):not(.mvland):not(.lw-ring):hover'
    const says = (sel: string) => `${name}:${broken.slice(0, broken.indexOf(sel)).split('\n').length} ${sel} — begun at body, html or :root inside the #page-leavewar wrapper, so it is looked for inside the page and matches nothing: write it from the page (&…, as &:has(…) .y), or place it after the wrapper's close as a state of body (rule 3)`
    expect(lostSays(name, broken)).toEqual([says(`body:not(.tdrag) .mx tbody tr${tail}`), says(`body:not(.tdrag) .mx tbody tr.me${tail}`)])
  })
  it('caught: each root, bare or in a state, whatever its case', () => {
    for (const s of ['body', 'body .a', 'body.on .a', 'body:has(.b.c) .a', 'body>.a', 'body#b .a', 'body[data-x] .a', 'html .a', 'html.on body .a', ':root', ':root.on .a', '.on:root .a', 'BODY .a'])
      expect(lost(`${s} { x: 1 }`), s).toEqual([s])
  })
  it('caught: the same written out from the page, and an arm of a leading :is() / :where()', () => {
    for (const s of ['& body .a', '& > body .a', '> body .a', ':is(body, .b) .a', ':where(:root) .a', ':is(.b, html.on body) .a', ':where(:is(body)) .a', '.b:is(body) .a'])
      expect(lost(`${s} { x: 1 }`), s).toEqual([s])
  })
  it('caught: begun from the page by a combinator or a written &, though a later & stands in it', () => {
    for (const s of ['> body:has(&) .a', '+ body:has(&)', '~ :root:has(&)', '& body:has(&) .a', '& > body:has(&)'])
      expect(lost(`${s} { x: 1 }`), s).toEqual([s])
    expect(lost('body:has(&) .a { x: 1 }'), 'no leading combinator').toEqual([])
  })
  it('caught: only the wrong selector of a list, on its own line', () => {
    expect(lostRoots('#page-x {\n.a { x: 1 }\n.b,\n.c:is(.d, .e),\nbody.on .f,\n.g { x: 2 }\n}')).toEqual([{ page: '#page-x', sel: 'body.on .f', line: 5 }])
  })
  it('caught: at any depth, in a later wrapper and in a wrapper inside an at-rule, with its line', () => {
    expect(lostRoots([
      '#page-x {', '.a,', '.b {', '  color: red;', '  body.on .c { x: 1 }', '}',
      '@media (hover: hover) {', '  @supports (gap: 1px) {', '    .d { :root .e { x: 1 } }', '  }', '}', '}',
      '#page-x {', 'html .f { x: 1 }', '}',
      '@media print {', '#page-y {', 'body .g { x: 1 }', '}', '}',
    ].join('\n'))).toEqual([
      { page: '#page-x', sel: 'body.on .c', line: 5 }, { page: '#page-x', sel: ':root .e', line: 9 },
      { page: '#page-x', sel: 'html .f', line: 14 }, { page: '#page-y', sel: 'body .g', line: 18 },
    ])
  })
  it('passes: begun at a root and holding a later & — the browser puts no page in front', () => {
    for (const s of ['body &', 'body.on & .a', 'html:has(&) .a', ':root &', ':is(body, .b) & .a', ':is(body, &) .a'])
      expect(lost(`${s} { x: 1 }`), s).toEqual([])
  })
  it('passes: written from the page, body later in the selector, an arm that begins at something else', () => {
    for (const s of ['&', '& .a', '&.on .a', '&:has(.b) .a', '&:has(body)', '.b body', '.b:not(body) .a', ':not(:root) .a', ':is(body.on .b) .a', '.b:not(:is(body)) .a'])
      expect(lost(`${s} { x: 1 }`), s).toEqual([])
  })
  it('passes: a class, an id or a longer name, and the word in a string, an escape or a comment', () => {
    for (const s of ['.body .a', '#body .a', '.html', 'bodyguard .a', 'body-x .a', 'html-x .a', ':root-x .a', '::root', '[title="a, body .b"] .a', '.a\\,body', '.a\\:root'])
      expect(lost(`${s} { x: 1 }`), s).toEqual([])
    expect(lost('/* body .a { x: 1 } */ .a { content: "} body .b {"; } /* html */')).toEqual([])
    expect(lost('body[title="&"] .a { x: 1 }'), 'an & in a string is no &').toEqual(['body[title="&"] .a'])
  })
  it('passes: outside any wrapper (rules 1 to 5 judge what stands after a close), and inside @scope', () => {
    expect(lostRoots('body .a { x: 1 }\n#page-x {\n.a { x: 1 }\n@scope (.b) { body.on .c { x: 1 } }\n}\nbody.on .d { x: 1 }')).toEqual([])
  })
})

describe('no rule begun at body, html or :root inside a page\'s wrapper ([CSS-SCOPE-GUARD])', () => {
  it('every selector inside every wrapper passes rule 6', () => {
    expect(FILES.flatMap(f => lostSays(f.name, f.css))).toEqual([])
  })
})

describe('no rule lost after a page wrapper\'s close ([CSS-WRAPPER-GUARD])', () => {
  it('finds the wrapped stylesheets (the scan is not empty)', () => {
    expect(WRAPPED.map(f => f.name)).toEqual(expect.arrayContaining(['leavewar/ui/bidpicker.css', 'leavewar/ui/matrix.css', 'tracker/tracker.css']))
  })

  it('every rule after a close passes the rule — or is one of the rules already there (none added)', () => {
    const kept = OUTSIDE
    const fresh: string[] = []
    for (const f of WRAPPED) {
      const left = [...(kept[f.name] ?? [])]
      for (const s of strays(f.css)) {
        const at = left.indexOf(s.key)
        if (at >= 0) left.splice(at, 1)
        else fresh.push(`${f.name}:${s.line} ${s.key} — after the #page wrapper's close: move it inside, or name it with the page`)
      }
    }
    expect(fresh).toEqual([])
  })

  it('the list of rules already there only shrinks: each line still stands outside its wrapper, and it holds no more than before', () => {
    const kept = OUTSIDE
    expect(Object.values(kept).reduce((n, v) => n + v.length, 0)).toBe(KEPT_MAX)
    const stale: string[] = []
    for (const [name, keys] of Object.entries(kept)) {
      const f = FILES.find(x => x.name === name)
      const left = f ? strays(f.css).map(s => s.key) : []
      for (const k of keys) {
        const at = left.indexOf(k)
        if (at >= 0) left.splice(at, 1)
        else stale.push(`${name}: ${k} — no longer outside its wrapper: take it off css-wrapper-outside.json`)
      }
    }
    expect(stale).toEqual([])
  })
})
