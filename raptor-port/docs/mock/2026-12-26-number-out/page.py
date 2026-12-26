import base64
D = 'D:/raptor-work/600/draw/'
def pic(name, alt, cap, tag=''):
    b = base64.b64encode(open(D + 'pics/' + name + '.webp', 'rb').read()).decode()
    t = f' <span class="tag{" yes" if tag.startswith("Will") else ""}">{tag}</span>' if tag else ''
    return f'<figure><figcaption>{cap}{t}</figcaption><button class="pic" aria-label="Open larger: {alt}"><img alt="{alt}" src="data:image/webp;base64,{b}"></button></figure>'
def pair(way, name, tag=''):
    # on a phone the desktop picture is folded away; on a wide screen the two stand side by side
    return ('<div class="pair"><details class="dk"><summary>Show the desktop picture</summary>' + pic(way + '-desktop', name + ', on a desktop', 'On a desktop', tag)
            + '</details>' + pic(way + '-phone', name + ', on a phone', 'On a phone', tag) + '</div>')

html = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>What stands where “N new” stood</title><meta name="claude:search" content="A page with one question and three drawings of a scheduling app’s day headings and changes window, side by side with the app today: no sign of what is new, a gold dot with a list, or the older number. The reader compares pictures, gains and costs and picks A, B or C.">
<style>
:root{--bg:#F5F6F7;--card:#FFF;--ink:#1A1E23;--soft:#555F6A;--line:#D5DAE0;--mark:#B34A00}
@media (prefers-color-scheme:dark){:root{--bg:#0F1216;--card:#191E24;--ink:#EDF0F3;--soft:#A7B1BC;--line:#323A44;--mark:#FF9A55}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 -apple-system,'Segoe UI',system-ui,sans-serif;-webkit-text-size-adjust:100%}
main{max-width:980px;margin:0 auto;padding:20px 16px 48px}
h1{font-size:26px;line-height:1.2;margin:4px 0 12px}h2{font-size:21px;line-height:1.3;margin:0 0 10px}h3{font-size:16px;margin:18px 0 4px}
p{margin:0 0 10px;max-width:68ch}ul{margin:0;padding-left:20px;max-width:68ch}li{margin:4px 0}
a{color:var(--mark)}
section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 16px;margin:18px 0}
.lead{font-weight:600}.soft{color:var(--soft);font-size:15px}
.pair{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:14px}
summary{cursor:pointer;color:var(--mark);padding:11px 0;text-decoration:underline}
@media (max-width:759px){.pair>figure{order:-1}}
@media (min-width:760px){.pair{grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);align-items:start}.dk summary{display:none}}
figure{margin:0}figcaption{font-size:15px;color:var(--soft);margin-bottom:6px}
.tag{display:inline-block;font-size:13px;font-weight:600;border:1px solid var(--line);border-radius:999px;padding:1px 9px;margin-left:6px}.tag.yes{color:var(--mark);border-color:var(--mark)}
.pic{display:block;width:100%;padding:0;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#0A0C0F;cursor:zoom-in}
.pic img{display:block;width:100%;height:auto}.one{max-width:560px;margin-top:14px}
:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.35}th,td{text-align:left;vertical-align:top;padding:7px 6px;border-bottom:1px solid var(--line)}th{font-weight:600}
.ask{border:2px solid var(--mark)}
dialog{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:#0A0C0F;overflow:auto;-webkit-overflow-scrolling:touch}
dialog img{display:block;margin:0 auto;height:auto;padding-bottom:84px}
#x{position:fixed;bottom:max(16px,env(safe-area-inset-bottom));right:12px;font:600 16px/1 system-ui,sans-serif;padding:13px 18px;border-radius:999px;border:1px solid #5A6672;background:#EDF0F3;color:#111;cursor:pointer}
</style></head><body><main>
<h1>What stands where “N new” stood</h1>
<p class="lead">Question 1: which one, A, B or C? I recommend <a href="#b">B</a>: the number goes, and a gold dot and the “New to you” list stay. <a href="#ask">Why, and the question</a></p>
<p>“3 new” on a day tells you how many changes other people made since you last marked them seen. Our new version of that number can hide an everyday change, so, as you decided, it comes out until the database step. Here are three ways to fill its place.</p>

<section><h2>The example</h2>
<p>This happens whenever one scheduler takes over a week that another has been working on.</p>
<p><b>Saber, the scheduler taking over, at 9 am:</b> on Tuesday, a draft, adds the In-time line “06:00H: IN TIME + WX/NOTAMS” to Wave 1 and presses Auto sort. Saber signs out with everything seen.</p>
<p><b>Hunter, the scheduler before, at 11 am, makes these edits:</b></p>
<ul>
<li>1. Tuesday, VL SAT take-off: 14:40 becomes <b>14:20</b>.</li>
<li>2. Tuesday, Ground, OPS BRIEFER / EP SUP: Reaper becomes <b>Reaper and Comet</b>.</li>
<li>3. Tuesday, Wave 1: Saber’s In-time line is <b>removed</b>. This is the one the new number hid.</li>
<li>4. Tuesday, RU ACM take-off: 14:40 becomes 14:30, then is typed <b>back to 14:40</b>.</li>
<li>5. Monday, already published, VL BFM take-off: 19:45 becomes <b>19:30</b>. It waits to go out.</li>
</ul>
<p style="margin-top:10px">So three things on Tuesday really changed: 1, 2 and 3. Edit 4 ended where it began. At 2 pm Saber signs in.</p>
<h3>What Saber sees, side by side</h3>
<div class="tw"><table>
<tr><th></th><th>A</th><th>B</th><th>C, and the app today</th></tr>
<tr><th>Tuesday’s heading</th><td>clock</td><td>clock, gold dot</td><td>3 new</td></tr>
<tr><th>Monday’s heading</th><td>1&nbsp;pending</td><td>1&nbsp;pending, gold dot</td><td>1&nbsp;pending, gold dot</td></tr>
<tr><th>Clock in the top bar</th><td>no mark</td><td>gold dot</td><td>4</td></tr>
<tr><th>“New to you” on Tuesday</th><td>gone</td><td>there, no number</td><td>says 5</td></tr>
<tr><th>“Mark all as seen”, NEW and OG tags</th><td>gone</td><td>there</td><td>there</td></tr>
</table></div>
@HEAD@
<p class="soft" style="margin-top:10px"><b>The same in all three:</b> “N pending” counts the same. “All changes” still lists every change the app keeps a record of, with who made it and when. The app keeps no record of a row, a flying line or a wave dragged to a new place, a red box, or “information only”, so none of the three tells Saber about those.</p>
</section>

<section><h2>The app today, to compare</h2>
<p>The live app has an older “N new”. Its day headings are also laid out the older way. Tap any picture to open it larger.</p>
@LIVE@</section>

<section id="a"><h2>A. Everything about “new” goes</h2>
<p>Tuesday shows only its History clock. The gold dot on “N pending”, the “New to you” list, “Mark all as seen” and the NEW and OG tags all go. The gold dots on the schedule while the list is open stay: they show who changed each detail, not what is new.</p>
@A@
<h3>What you gain</h3><ul><li>Nothing on screen can be wrong about what is new.</li><li>The simplest screen, with nothing to mark.</li></ul>
<h3>What it costs</h3><ul><li><b>It drops four things you agreed:</b> the gold dot on “N pending”, the OG tag, the clocks opening on what is new, and a change staying “new to you” until you mark it seen.</li><li><b>Nothing tells Saber that someone else changed something.</b> Tuesday’s heading would look the same if Hunter had not touched it.</li><li>You have said that what changed since the last look is the more useful thing to see when taking over. The live app shows it today, so this takes it away.</li><li>To find out, Saber presses the clock in the top bar and picks out Hunter’s changes from the whole week’s list by name and time. Saber’s own are in the same list.</li></ul>
</section>

<section id="b"><h2>B. The number goes; a gold dot and the “New to you” list stay</h2>
<p>The clock and its gold dot wear the amber of “N pending”. Press it, and the list opens on what others have changed since Saber last marked. The ⓘ panel’s “3 new” reads “New to you”.</p>
@B@
<h3>What you gain</h3><ul><li>Saber sees at once which days someone else has touched. One press shows what, who and when.</li><li>It shows the In-time line that the new number hid.</li><li>“Mark all as seen” clears the dots.</li></ul>
<h3>What it costs</h3><ul><li><b>The dot does not say how much.</b> Saber must open the list to know.</li><li><b>It could be lit on most days of a busy week.</b> Members’ own inputs light it too, and Saber can clear it only with “Mark all as seen”.</li></ul>
<h3>Where B differs from what you agreed</h3>
<div class="tw"><table><tr><th>You agreed</th><th>B</th></tr>
<tr><td>A change put back before Saber looks shows nothing</td><td><b>Differs.</b> Typed back by hand, it still shows the dot. Edit 4 is one. Put back with Undo, it shows nothing.</td></tr>
<tr><td>If Saber changes the same thing, Hunter’s change stops being new</td><td><b>Differs.</b> It stays until Saber marks it seen. Saber’s own man never wears the OG tag.</td></tr>
<tr><td>A day’s History clock is plain grey and always opens “All changes”</td><td><b>Differs</b> only while something is new: it turns amber with a gold dot, and opens “New to you”, as “3 new” did.</td></tr>
<tr><td>One line for each change, with a NEW tag</td><td>Not yet: the list shows every step, as today. A new Ground item, filled in, is five lines. A single line has a gold dot, and only a group has the NEW tag. This waits for the exact count, after the database step.</td></tr>
<tr><td>“Mark 2 as seen”, at the top</td><td>Not yet: “Mark all as seen”, at the foot, as today. It needs a number, so it waits too.</td></tr>
<tr><td>“New” stops two weeks after the week ends</td><td>Not yet: the dot on an old week stays until it is marked seen, as today’s number does. It is on the list for after this release.</td></tr>
</table></div>
<p>The first three are how B works. The last three are the same in C. To skip a change that was put back, the app must compare old with new, and that comparing is what hid a real change.</p>
<h3>The gap Fable found, now fixed in this drawing</h3>
<p>Hunter changes Ranger’s Thursday meeting from 09:00–10:00 to 13:00–14:00 and saves, then moves it to Friday and saves. Friday now marks both as new. Before the fix it marked only the move.</p>
<div class="one">@MOVED@</div>
</section>

<section id="c"><h2>C. The live app’s older number stays</h2>
<p>The number the app shows today, in the new day headings.</p>
@C@
<h3>What you gain</h3><ul><li>A number at a glance, and the one you already know. In this example the heading is right: 3.</li><li>It counts the In-time line that the new number hid.</li></ul>
<h3>What it costs</h3><ul><li><b>The number often reads too high.</b> One new Ground item, filled in, reads “5 new”, as pictured below. When Saber signed and published Monday, Hunter’s screen also read “5 new”.</li><li><b>The heading and the list can disagree.</b> Here Tuesday says 3 and its list says 5.</li><li><b>It can also say nothing.</b> A take-off is at 14:40. Hunter makes it 14:20, Saber makes it 14:10, then Hunter puts 14:40 back over Saber’s. The heading shows no number.</li><li><b>It goes against what you decided:</b> that the number comes out until the database step, that signing and publishing add nothing, and that a new item counts once.</li></ul>
<div class="one">@FIVE@</div>
</section>

<section class="ask" id="ask"><h2>Question 1: which one, A, B or C?</h2>
<ul style="list-style:none;padding:0"><li><b>A.</b> Everything about “new” goes. <a href="#a">See it</a></li><li><b>B.</b> The number goes; a gold dot and the “New to you” list stay. <a href="#b">See it</a></li><li><b>C.</b> The live app’s older number stays. <a href="#c">See it</a></li></ul>
<p><b>What you have already decided:</b> the number comes out; with nothing waiting and nothing new, a day shows the plain History clock; “new” follows “pending”, in its colours and in what it counts. That was all agreed with a number there. What happens to the gold dot, the list and “Mark all as seen” without one is the open question.</p>
<p><b>I recommend B.</b> A scheduler taking over still learns which days changed, and one press shows what changed. Its list comes straight from the app’s own record of changes, so it compares nothing, which is where both numbers go wrong. A leaves Saber with no sign at all. C keeps a number that often reads too high and can also show nothing.</p>
<p><b>A fresh Fable, not told my view, also picks B</b>, about 65% sure, with A as the fallback and not C. It found one gap, fixed in this drawing and pressed in the app.</p>
<p>B is only a drawing so far. It would be built, tested in the running app and checked by fresh readers before you see it. If those checks find it hides an everyday change, I would go to A, not try to mend it.</p>
</section>
<p class="soft">Drawn from the real app with its demo data. The phone pictures come from a phone-sized browser on a PC, not a real iPhone.</p>
</main>
<dialog id="big" aria-label="Picture, larger"><img alt=""><button id="x">Close</button></dialog>
<script>
const d = document.getElementById('big'), im = d.querySelector('img')
const wide = matchMedia('(min-width:760px)'), fold = () => document.querySelectorAll('.dk').forEach(e => { e.open = wide.matches })
fold(); wide.addEventListener('change', fold)
document.querySelectorAll('.pic').forEach(b => b.addEventListener('click', () => {
  const s = b.querySelector('img'); im.src = s.src; im.alt = s.alt
  // at least the screen's width, and at least the size it was drawn at, so small words can be read
  im.style.width = Math.max(document.documentElement.clientWidth < 760 ? document.documentElement.clientWidth : 0, s.naturalWidth / 2 * (document.documentElement.clientWidth < 760 ? 1 : 1.4)) + 'px'
  document.body.style.overflow = 'hidden'; d.showModal(); d.scrollTo(0, 0)
}))
document.getElementById('x').addEventListener('click', () => d.close())
d.addEventListener('close', () => { document.body.style.overflow = ''; im.removeAttribute('src') })
</script></body></html>
'''
html = (html.replace('@MOVED@', pic('B-moved', 'Friday’s list marks both changes to the meeting as new', 'Friday, on a desktop')).replace('@HEAD@', pic('head-three', 'Tuesday’s heading in each of the three ways', 'Tuesday’s heading, on a phone')).replace('@LIVE@', pair('live', 'The app today')).replace('@A@', pair('A', 'Way A', 'Not built')).replace('@B@', pair('B', 'Way B', 'Will build, if you pick B'))
        .replace('@C@', pair('C', 'Way C', 'Not built')).replace('@FIVE@', pic('C-five', 'One new Ground item reads 5 new', 'On a desktop: one new Ground item, filled in')))
assert '\u2014' not in html and '@' not in html.split('<script>')[0].replace('@media', '')
open(D + 'new-out.html', 'w', encoding='utf-8', newline='\n').write(html)
print(len(html) // 1000, 'KB')
