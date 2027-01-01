R = 'D:/raptor-work/chats/Raptor/distracted-kowalevski-71a12d/raptor-port/docs/mock/'
old = open(R + '2027-01-01-preset-renamed/index.html', encoding='utf-8').read()
style = old[old.index('<style>'):old.index('</style>') + 8]
body = '''<main>
<h1>An old PH next to a new PH</h1>
<div class="ask">
<p><b>Question 1. When an old PH and a new PH stand on next-door days, may the app treat them as two events?</b></p>
<p>I recommend <b>A: yes, as two.</b> <a href="#question">The three choices</a> are at the end.</p>
</div>
<p><b>When it happens:</b> rarely. You are Saber (142's admin). You renamed the PH preset to "Holiday". The PH events you had made before stayed public holidays, as you chose on 1 January. Later you make a new preset called PH, and put it on a day next to one of the old ones.</p>
<p><b>Why I'm asking:</b> this is in the new version I'm building, not in the app you have now. An old PH must never change because of the new preset. I have fixed that twice, and each time a fresh checker found another way for it to happen. Your rule is that I then stop and offer you a simpler way.</p>
<p><b>What you have already settled:</b> on 1 January you chose "they stay what they were", so an old PH never changes. That doesn\'t say whether it may be joined to a new one beside it. That is the question here.</p>
<p class="small">What you press has a yellow line round it. What to look at has a white line round it. The pictures are from a phone-size screen. A computer does the same.</p>

<h2>What goes wrong in the new version</h2>
<h3>Step 1. Wed 18 is an old PH. Tue 17 is from the new PH preset</h3>
<p>Both are public holidays, so both are green.</p>
<img src="img/1-before.png" alt="The grid: PH on Tue 17 and Wed 18 November, both green">
<h3>Step 2. The Events list shows them as one event. Press its pencil</h3>
<img src="img/2-one-line.png" alt="The Events list: one line, Tue 17 to Wed 18 Nov, PH, its pencil marked">
<h3>Step 3. Change the new PH to Work, press "One merged bar", then Save</h3>
<p>First press "Edit presets" and change PH to Work. This picture is after that. Then press "One merged bar" and Save.</p>
<img class="win" src="img/3-window.png" alt="The event window for 17 to 18 November; Edit presets, One merged bar and Save marked">
<h3>Step 4. The old public holiday is gone</h3>
<p>Wed 18 is now a working day too. Nothing told you that an old holiday would go. Leave on that day would now cost a day, and work on it would no longer earn OIL.</p>
<img src="img/4-after.png" alt="The grid after Save: 17 and 18 November are no longer green">
<p><b>The cause:</b> the app joins the two because they look the same. But one stands on its own, and the other follows the new preset. Saving them together mixes them up.</p>

<h2 id="question">Question 1</h2>
<p>When an old PH and a new PH stand on next-door days, may the app treat them as two events?</p>

<div class="choice fix"><p><b>A (recommended). Yes, as two events.</b></p>
<p>The Events list shows a line for each, so you open and change one at a time.</p>
<img src="img/a-two-lines.png" alt="The Events list: Tue 17 Nov PH and Wed 18 Nov PH on two lines">
<p></p><p>Change the new PH to Work, and only Tue 17 changes. Wed 18 stays a public holiday.</p>
<img src="img/a-after.png" alt="The grid: Tue 17 is a working day, Wed 18 is still green">
<p></p><p>Now say only the old PH is there, on Wed 18. You put a new PH over it, from Mon 16 to Fri 20. It goes on the Event 2 row, and the amber line says so first. <b>This changes one thing I told you on 31 December:</b> that a PH already on one of those days stays one event with the new one. With A, an old PH and a new PH stay two.</p>
<img class="win" src="img/a-bar-foot.png" alt="The amber line above Save: PH is already on 18 Nov, so Save puts this event on the Event 2 row">
<p></p>
<img src="img/a-bar-grid.png" alt="The grid: the old PH on Event 1 on Wed 18, the new one on Event 2 from Mon 16 to Fri 20">
<p></p><p><b>The cost:</b> such a holiday can show as two lines, or on two rows. To make it one again, delete the old one and make the new one longer. The same happens with a PH where you picked the kind under "Other…" and also typed its "On grid" letters yourself. A day with PH on two rows still counts as one public holiday.</p></div>

<div class="choice"><p><b>B. No new preset may use an old name.</b></p>
<p>While any old event is still called PH, in any year, the app refuses a new preset called PH. On 1 January you said no to refusing a rename. This refuses the new name instead.</p>
<img class="win" src="img/b-refused.png" alt="Edit presets refusing the name: PH is still the name of events made earlier. Choose another name.">
<p></p><p><b>The cost:</b> "Holiday" could not be changed back to PH either, except by Undo. "Reset to standard" brings PH back, so it would have to be refused as well.</p></div>

<div class="choice"><p><b>C. Keep them as one event, and try a third fix.</b></p>
<p>Astra designs it, and a fresh Opus checks it. You would still see one line:</p>
<img src="img/c-one-line.png" alt="The Events list: one line, Tue 17 to Wed 18 Nov, PH">
<p></p><p><b>The cost:</b> it takes longer, and the fault could still come back in another way.</p></div>

<h2>How the pictures were made</h2>
<p class="small">All are real pictures on a phone-size screen. Steps 1 to 4 are the new version I'm building. A and B are trial copies of it, made only for these pictures, so neither is built yet. Only the yellow and white lines are drawn in. In the trial copy of A, I tried the five ways the checker had found. The old holiday stayed as it was each time.</p>
</main>
<!--
D4970, D645, D4856: follows
D4831: differs: "Reset to standard" brings PH back, so it would have to be refused
D4832: differs: could not be changed back to PH either
D4950: differs: This changes one thing I told you on 31 December
D1500: differs: The Events list shows a line for each
D4744, D4740, D2004, D42, D1501, D4622, D2003, D638, D814, D4830, D4545, D644, D634, D888, D4591, D4951: does not touch this
Gone through for 00000000: the first checker's four changes and its small ones; the sentence on letters typed by hand put as the app works
-->
'''
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>An old PH next to a new PH</title>
<meta name="claude:search" content="A step-by-step page of phone pictures. An old public holiday and a new one with the same name stand on next-door days. One question at the top, with three choices.">
{style}
</head>
<body>
{body}</body>
</html>
'''
open(R + '2027-01-01-old-and-new-ph/index.html', 'w', encoding='utf-8', newline='\n').write(html)
print(len(html))
