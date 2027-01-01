# D4971: its full row, the notes on D4950 and D1500, the page's lines. Run once its words are checked by a fresh Opus (D4349); then backlog-archive.mjs --rulings.
R = 'D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/'
RULE = ('On the Leave War an event that stands on its own (its kind and letters both written on it, as when its preset was renamed, deleted or reset away) and one that follows a preset '
        'are two events, even if they look the same: a line each in the lists, and one saved over the other goes on a free Event row, the amber line saying so first.')
assert len(RULE) <= 350, len(RULE)
ROW = ('| D4971 | 1 Jan 27 | *"As recommended"* (1 Jan 27, about 20:50, to chat 725), to Question 1 of the page https://claude.ai/artifact/5XwJXTQhi1NbKxsybdYo5M, version 1798806781-f719, '
  'kept in `raptor-port/docs/mock/2027-01-01-old-and-new-ph/`: "When an old PH and a new PH stand on next-door days, may the app treat them as two events?" A, recommended: "Yes, as two events"; '
  'B: no new preset may use an old name; C: keep them as one event, a fresh Astra designs a third fix. All he was told: `question.md` there. | '
  '**' + RULE + '** It is the simpler way offered by D4856: an old event was changed by a new preset of its old name (D4970) after one mend and a Fable\'s redesign, each time because the app joined two events '
  'that look the same but store different things. Told to him: the Events list shows a line for each, opened and changed one at a time; a new PH from Mon 16 to Fri 20 over an old PH on Wed 18 goes on the '
  'Event 2 row; the cost, that such a holiday can show as two lines or on two rows; to make it one, he deletes the old and makes the new one longer; a day with PH on two rows still counts as one public holiday; '
  'the same happens with a PH whose kind he picked under "Other…" and whose "On grid" letters he typed himself. It changes what he was told on 31 Dec 26 (D4950), that the same event already on a day of that row '
  'stays one event there: that holds only where both stand on their own or neither does. The agent\'s readings, not told one by one: every preset, not PH alone; a day\'s word and a merged bar alike; '
  'the Holidays list of the Calendar window the same as the Events list. (Rule sentence by Opus; checked by a fresh Opus, D4349.) | '
  '`.claude/rules/decisions/leave-war.md` §Not built yet; what to build: `raptor-port/docs/mock/2027-01-01-old-and-new-ph/question.md`; filed as [EVENT-WINDOW-LEADS] 45 and 57, to be built in pull request 1122; not built yet |')
def edit(path, pairs):
    s = open(R + path, encoding='utf-8', newline='').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:80])
        s = s.replace(a, b)
    open(R + path, 'w', encoding='utf-8', newline='').write(s)
    print(path)
F = '.claude/decisions-full/leave-war.md'
s = open(R + F, encoding='utf-8', newline='').read()
def note(num, text):
    global s
    i = s.index(f'\n| {num} |') + 1; e = s.index('\n', i); row = s[i:e]
    k = row.index(' | **', row.index('|', 12)) + 3
    s = s[:i] + row[:k] + text + ' ' + row[k:] + s[e:]
note('D4950', '**— NARROWED 1 Jan 27 BY D4971: "the same event already on a day of that row" is the same only where both stand on their own (kind and letters written on them) or neither does; else it is another event, and in the way.**')
note('D1500', '**— NARROWED 1 Jan 27 BY D4971: next-door days of which one stands on its own and the other follows a preset are two lines, though they look the same.**')
i = s.index('\n| D4970 |') + 1
s = s[:i] + ROW + '\n' + s[i:]
open(R + F, 'w', encoding='utf-8', newline='').write(s); print(F)
edit('.claude/rules/decisions/leave-war.md', [
 ('nor is the same event already on a day of that row, unless something else is too:', 'nor is the same event already on a day of that row (one of the two standing on its own, they are two events: D4971), unless something else is too:'),
 ('the app is to ask first. Not built — [EVENT-WINDOW-LEADS] [D4970, D4831, D4744].', 'the app is to ask first. Not built — [EVENT-WINDOW-LEADS] [D4970, D4831, D4744].\n- '
  + RULE[:-1] + '. A day with a public holiday on two rows still counts one. Not built — [EVENT-WINDOW-LEADS] [D4971, D4970, D4950, D1500].'),
 ('over the period in View, one line each by date, several days one line, its kind\'s mark', 'over the period in View, one line each by date, several days one line (save D4971\'s two), its kind\'s mark'),
])
p = 'raptor-port/scripts/docsize.mjs'
s = open(R + p, encoding='utf-8', newline='').read()
n = len(open(R + '.claude/rules/decisions/leave-war.md', encoding='utf-8', newline='').read().encode('utf-8')) + 8
why = f'{n},   // 149060 -> {n} (1 Jan 27, chat 725): his D3601, named to him - his D4971, unbuilt, nothing trimmed; '
for a in ["['.claude/rules/decisions/leave-war.md', 2, 149060],   // ", "['.claude/rules/decisions/leave-war.md', 121825, 149060, 'D3601'],   // "]:
    assert s.count(a) == 1, a
s = s.replace("leave-war.md', 2, 149060],   // ", f"leave-war.md', 2, {n}],   // 149060 -> {n} (1 Jan 27, chat 725): his D3601, named to him - his D4971, unbuilt, nothing trimmed; ")
s = s.replace("leave-war.md', 121825, 149060, 'D3601'],   // ", f"leave-war.md', 121825, {n}, 'D3601'],   // 149060 -> {n} (1 Jan 27, chat 725): his D3601, named to him - his D4971, unbuilt, nothing trimmed; ")
open(R + p, 'w', encoding='utf-8', newline='').write(s); print(p, n)
