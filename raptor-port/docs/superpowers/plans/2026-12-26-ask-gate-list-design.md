# [ASK-GATE] The list that goes with a drawing or a page (his D4594; chat 602, 26 Dec 26)
Adds to the checker's design, `2026-12-25-ask-gate-design.md` beside this file, whose §2.2 and §2.3 it changes for drawings and pages only. **Where a number comes from:** a run names its file; *estimate* means worked out, not run.

## 1. What went wrong, and what is wanted
On 26 December chat 600 ordered a drawing of what stands in place of "N new". The checker stopped the order, and later the page, and named D3964 (the count wears the colours of "N pending") both times. The chat added a sentence, sent each again 23 and 20 seconds later, and it went through. The heading was drawn grey. An update of the page 28 minutes later, its question unchanged, was not stopped at all. He found the colour himself. **Nothing proved that the comparison was made.**

His yes: an order for a drawing, or a page that shows him a drawing or a question, goes through only with a list of every ruling the checker showed for it, each marked follows, differs or does not touch this.

## 2. The list
**It travels inside what is sent,** so there is no file to name, no store to look up, and whoever gets the drawing has the list too:
- **an order to draw:** in the prompt, or in the file the prompt names (the first `.md`, as today). Whoever draws reads which rulings the drawing must follow.
- **a page:** in an HTML comment (`<!-- … -->`) on any page of the call. He does not see it; the reviewer finds it beside the pictures; it stays with the page through every update, in whichever chat makes it.

**A line of it,** several rulings together if they are marked alike:
```
D3964, D4290: follows
D3462: differs: a change put back by hand still shows the dot
D338, D4563: does not touch this
```
List marks, bold and letter case are set aside. After "differs" stand the words of the page (or of the order) that say so, three at least; **the checker looks for them there**, his D4594 being "differs, and the page says so". One ruling may stand on two lines: way A follows it, way B differs. Any other ruling the chat found may stand there too.

**What must be on it:** every ruling the checker showed for this drawing or page. The ids it printed are kept in the store beside the look (`saw`), because a search made again after the words are mended prints others, and the chat would chase it for ever.

**Refused, and the refusal says which:** a ruling with no line; a line with no mark, or a mark that is none of the three (the choice left standing, "follows / differs", is none); "differs" with no words, or words that are not there.

**One send, not two, for a list made ready:** if the first sending already holds every ruling the look would show, it goes through.

## 3. Which calls need it
| Call | Needs a list | Known again by |
|---|---|---|
| `Agent`, `SendMessage` | when it orders a drawing, by today's rule (`drawing()`) | its title, as today |
| `publish_files`, `publish_version`, `SendUserFile` | when an `.html` page of the call shows a drawing, or a page of it asks (`pageAsks`, as today) | its questions, as today; a page that asks nothing, by its title |
| `edit_version` | when a new piece asks or shows a drawing: a line for each ruling shown that the page's list does not hold yet; **and when the page it edits went up with a list** (known by its slug, or by its title in this chat's log): the edit then changes the list too | the same |
| a next-step box, a question card, a file's caption with no page, a typed question | never: as today | |

**A page shows a drawing** when its words say mock-up, drawn, drawing or "would look", or when it holds a picture beside a choice (option, choice, pick, recommend). Pictures of the built app in a page that offers nothing pass, as today.

**A page already up.** When a page goes through, the store notes two marks: one of its list, one of the rest of the page, other files of the call included. **The same list with another page is refused once:** the look is made again, new rulings are shown, and the chat goes through its marks again and says on the list what changed (`Gone through again: B's heading is now amber`). Any change inside the list counts. A resend of the same page goes through. Files that change a known page without the page itself (a picture alone) are refused: the page goes along, with its list.

**What is searched.** For a page its questions, as today, and once more by all its words. For an order, as today; and **the rulings the order names itself** are shown, and marked, too: chat 600's order named D3462, which its page broke and no search finds by the order's words.

## 4. What the checker says
The first refusal is today's look (R1, R6), its opening changed for a page, with the list asked for at its end: the shapes, where it goes, and the numbers ready to paste. Later ones are short (R7): what is missing, by number. Under 9,400 letters, as today. `score` counts R7 by itself.

**`ask-gate.mjs hold <page>`** says before the page is sent what the checker would say, and prints the list with each ruling's rule. So the list can be ready before the page's reviewer starts, who runs the same command. It notes the look, or the page would meet another one later.

## 5. When it fails
Any error lets the call through and logs `open`, as today: a page it cannot read, a store it cannot write (a look that cannot be noted must not refuse), a list of rulings that is broken. There is no way round it by sending again: a list that cannot be read is said line by line, and the numbers stand ready to paste. The guard's own switch stays the settings file.

## 6. Limits
1. **The list can be filled in wrongly, or without reading.** The checker sees that a mark is there, and that the words after "differs" are on the page; not that "follows" is true. So the page's fresh reviewer checks each mark against the pictures and the full rows.
2. **The rulings shown are found by words, and some are not found.** On chat 600's page the look shows D3964, D4290, D4299 and, by the page's own words, D3462 and D4580; not D3461, D4195 or D4569, which it broke too (`D:/raptor-work/602/recall.mjs`). So the reviewer also searches by hand.
3. A picture sent by itself (`SendUserFile`, 139 in 21 days, some of them drawings) has no list: only its order had one. A page a helper publishes, Codex and the cloud: by hand, as today.
4. An edit is checked by its new pieces alone; the words after "differs" are looked for only where the whole page is sent. An edit of a page that another chat put up, and never updated, passes unless it asks or draws.

## 7. The cost
In 21 days: 80 pages put up, 86 updates, 22 edits, 9 pages sent as files (`602/doors.mjs`), and about 3 or 4 orders to draw a day. Each first sending was already stopped once; added is the list, some 100 to 300 words, and the rows opened for it. New are the updates: one short refusal and a line or two each. *Estimate:* well under half a percent of his week; `score` tells on 8 January.

## 8. The tests
Each fails before the build. Chat 600's order and page (pictures out) are the first: sent again with a sentence added, refused; with a list that misses D3964, refused, naming it; with the list, through; the update with the same question, refused once, then through. Then each line of §2, §3 and §5, both list places, Windows line ends, and the app's own way of starting the guard.
