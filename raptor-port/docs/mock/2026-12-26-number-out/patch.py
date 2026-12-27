"""Throwaway drawing patches for A, B and C. Usage: python patch.py A|B|C   (run on a clean src)"""
import sys
P = 'D:/raptor-work/600/fable1/raptor-port/src/'
way = sys.argv[1]

def edit(path, pairs):
    f = P + path
    s = open(f, encoding='utf-8', newline='').read()
    crlf = '\r\n' in s
    s = s.replace('\r\n', '\n')
    for a, b in pairs:
        n = s.count(a)
        if n != 1:
            raise SystemExit(f'{path}: {n} matches for {a[:70]!r}')
        s = s.replace(a, b)
    if crlf:
        s = s.replace('\n', '\r\n')
    open(f, 'w', encoding='utf-8', newline='').write(s)

MODEL = 'ui/changesmodel.ts'
WIN = 'ui/ChangesWindow.tsx'
NEWTAB = """        <button className={'win-tab' + (tab === 'new' ? ' on' : '')} role="tab" aria-selected={tab === 'new'} onClick={() => set({ tab: 'new' })}>
          New to you <span className="c">{newNo}</span>
        </button>
"""

if way == 'A':
    # nothing is ever new to anybody: no number, dot, NEW, OG
    edit(MODEL, [("v: freshOf(r => isNewToMe(r)) }", "v: freshOf(() => false) }")])
    edit(WIN, [
        (NEWTAB, ''),
        ("const newNo = (one ? dots[w.day] : weekNew()) ?? fresh.length\n", ''),
        ("import { linesFor, byWho, byItem, whoEntry, dayFresh, weekNew, weekRows,", "import { linesFor, byWho, byItem, whoEntry, dayFresh, weekRows,"),
    ])

if way in 'BC':
    # the live app's working out: every line somebody else made and you have not marked, netted among themselves
    keep = 'isNew(r) && !isQuiet(r)' if way == 'B' else 'isNew(r)'
    edit(MODEL, [
        ("function netRows(dates: string[], undone: Set<string>): ELogRow[] {\n  const rows = ELOG.rows.filter(r => dates.some(d => rowTouches(r, d)) && !r.rv && !(r.step && undone.has(r.step)))",
         "function netRows(dates: string[], undone: Set<string>, keep: IsNew = () => true): ELogRow[] {\n  const rows = ELOG.rows.filter(r => dates.some(d => rowTouches(r, d)) && !r.rv && !(r.step && undone.has(r.step)) && keep(r))"),
        ("function freshOf(isNew: IsNew): Fresh {\n", """function freshOf(isNew: IsNew): Fresh {
  const wk0 = weekDates(CURWEEK), undone = undoneSteps(), keep: IsNew = r => %s
  const net = (dates: string[]) => linesOf(netRows(dates, undone, keep), keep)
  const took = %s
  const news0: Fresh['news'] = new Map(), byDay0: Record<string, number> = {}
  for (const d of wk0) {
    const left = net([d])
    news0.set(d, new Set(%s))
    byDay0[d] = %s + (took.has(d) ? 1 : 0)
    if (took.has(d)) news0.get(d)!.add(took.get(d)!)
  }
  const og0: Fresh['og'] = new Map()
  for (const l of net(wk0)) {
    const on = l.rows.find(r => r.key === l.key)
    if (l.date && l.key && isPersonKey(l.key) && on && on.to && on.to !== '—') og0.set(l.key, { date: l.date, person: '' })
  }
  if (wk0.length) return { byDay: byDay0, news: news0, week: %s + took.size, og: og0 }
""" % (keep,
       'issueNews(isNew)' if way == 'B' else 'new Map<string, ELogRow>()',
       # B: every line not marked, a change taken back by Undo aside; C: as the live window lists them, every line not marked
       "ELOG.rows.filter(r => keep(r) && !r.rv && !(r.step && undone.has(r.step)) && rowTouches(r, d))"
       if way == 'B' else "ELOG.rows.filter(r => keep(r) && rowTouches(r, d))",
       'news0.get(d)!.size' if way == 'B' else 'left.length',
       'wk0.reduce((n, d) => n + news0.get(d)!.size, 0)' if way == 'B' else 'net(wk0).length')),
        ("return !!cell && cell.person === slotVal(key) &&", "return !!cell && (!cell.person || cell.person === slotVal(key)) &&"),
    ])

if way == 'C':
    # the tab's number is its list's length, as on the live app
    edit(WIN, [("const newNo = (one ? dots[w.day] : weekNew()) ?? fresh.length\n", "const newNo = fresh.length\n"),
               ("import { linesFor, byWho, byItem, whoEntry, dayFresh, weekNew, weekRows,", "import { linesFor, byWho, byItem, whoEntry, dayFresh, weekRows,")])

if way == 'B':
    edit(WIN, [
        ('New to you <span className="c">{newNo}</span>', 'New to you'),
        ("const newNo = (one ? dots[w.day] : weekNew()) ?? fresh.length\n", ''),
        ("import { linesFor, byWho, byItem, whoEntry, dayFresh, weekNew, weekRows,", "import { linesFor, byWho, byItem, whoEntry, dayFresh, weekRows,"),
    ])
    edit('ui/html.ts', [
        ("""<button class="dpend dpendbtn dnew" data-chgday="${di}" data-chgtab="new" aria-haspopup="dialog" title="${cc.fresh} change${cc.fresh>1?'s':''} on ${d.dow} new to you — see who made ${cc.fresh>1?'them':'it'}, and go to each">${cc.fresh}&nbsp;new</button>`""",
         """<button class="dpend dpendbtn dchg dhist" data-chgday="${di}" data-chgtab="new" aria-haspopup="dialog" title="History: something on ${d.dow} is new to you">${glyphSvg(HIST_INNER)}${dot}</button>`"""),
        ("const chg=nw?`${nw}&nbsp;new`:'';", "const chg=nw?`New to you`:'';"),
    ])
    edit('ui/Shell.tsx', [
        ("{wn ? <span className=\"chgnum\">{wn}</span> : null}</button>", "{wn ? <span className=\"chgdot\" /> : null}</button>"),
        ("title={wn ? `Changes — ${wn} new to you this week` :", "title={wn ? 'Changes: something this week is new to you' :"),
        ("aria-label={wn ? `Changes, ${wn} new to you this week` :", "aria-label={wn ? 'Changes, something this week is new to you' :"),
    ])
    edit('ui/SchedBoard.tsx', [
        ("import { withDaySnap, withVersionFlags,", "import { dayNewToYou, withDaySnap, withVersionFlags,"),
        ("<span className=\"bi\"><HistIcon /></span><span className=\"bl\"> History</span></button>",
         "<span className=\"bi\"><HistIcon /></span><span className=\"bl\"> History</span>{dayNewToYou(SBDAY ?? 0, false) ? <span className=\"chgdot\" /> : null}</button>"),
    ])
    f = P + 'ui/scheduler/20-changes-quals.css'
    s = open(f, encoding='utf-8', newline='').read()
    a = '.chgbtn.on{border-color:var(--accent)}'
    assert s.count(a) == 1
    s = s.replace(a, a + """
.chgdot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#E5C24A;margin-left:5px;flex:none}
#sbHist{position:relative}
#sbHist .chgdot{position:absolute;top:-2px;right:-2px;margin:0;box-shadow:0 0 0 1.5px var(--panel);pointer-events:none}
@media (max-width:820px){.tb-hist .chgbtn .chgdot{position:absolute;top:-2px;right:-2px;margin:0;box-shadow:0 0 0 1.5px var(--panel);pointer-events:none}}
""")
    open(f, 'w', encoding='utf-8', newline='').write(s)
print('patched', way)
