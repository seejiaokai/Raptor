/* MIX16 — applicable behavioural watches; see Insights build register. */
import { test, expect } from '@playwright/test'
import { login, go, settle } from './app'
import { proofSkip } from '../src/testing/proof-helper-e2e'
/* D558 MENU01–07: new phone week doors, retained calendar/desktop/Board routes. */
for(const width of [320,360,375,390,820,821,1440]){
  test(`D558 MENU01 geometry and actual menu hits at ${width}`,async({page})=>{
    await page.setViewportSize({width,height:844});await login(page)
    for(const [p,id] of [['viewsched','viewSched'],['editsched','editSched']] as const){
      await go(page,p);const more=page.locator(`#${id}More`)
      if(width>820){await expect(more).toHaveCount(0);await expect(page.locator('#insightBtn')).toBeVisible();continue}
      await expect(more).toBeVisible()
      const measure=await page.locator(`#page-${p} .filters`).evaluate(e=>{
        const r=(s:string)=>e.querySelector(s)!.getBoundingClientRect(),m=r('.schedule-more'),h=r('.hl-tog'),s=r('.searchbox'),i=r('.searchbox input'),c=r('.filt-cal')
        return {m:{x:m.x,y:m.y,w:m.width,h:m.height,right:m.right},hl:{right:h.right,y:h.y,w:h.width,h:h.height},search:{x:s.x,y:s.y,right:s.right,input:i.width},cal:{w:c.width,h:c.height},scroll:e.scrollWidth,client:e.clientWidth}
      })
      expect(measure.m.w).toBe(30);expect(measure.m.h).toBe(26);expect(measure.hl.w).toBe(30);expect(measure.hl.h).toBe(26)
      expect(measure.cal).toEqual({w:34,h:26});expect(measure.m.x).toBeGreaterThan(measure.hl.right)
      expect(Math.abs(measure.search.y-measure.m.y)).toBeLessThan(8);expect(measure.search.x).toBeGreaterThanOrEqual(measure.m.right)
      expect(measure.search.right).toBeLessThanOrEqual(width);expect(measure.search.input).toBeGreaterThanOrEqual(45)
      expect(measure.scroll).toBeLessThanOrEqual(measure.client+1)
      if(p==='editsched'){await expect(page.locator('#exportSched')).toBeVisible();await expect(page.locator('#exportPdf')).toBeVisible()}
      await more.click();const item=page.locator(`#${id}MoreInsights`)
      const box=await page.locator(`#${id}MoreMenu`).boundingBox();expect(box).not.toBeNull();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width)
      expect(await item.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===hit||e.contains(hit)})).toBe(true)
      await item.click();await expect(page.locator('#insightModal')).toBeVisible();await expect(page.locator('#insightClose')).toBeFocused()
      await page.locator('#insightClose').click();await expect(more).toBeFocused()
      await page.locator(`#page-${p} .hl-tog`).click()
      const y=await page.locator(`#page-${p} .hlrow`).evaluate(e=>e.getBoundingClientRect().top)
      expect(y).toBeGreaterThan(measure.m.y+measure.m.h)
      await page.locator(`#page-${p} .hl-tog`).click()
    }
  })
}
test.describe('D558 phone menu native flows',()=>{
  test.use({viewport:{width:390,height:568},isMobile:true,hasTouch:true})
  test('MENU02/03 keyboard, outside actions, page/Board/drawer/resize resets and both orders',async({page})=>{
    await login(page)
    for(const [p,id] of [['viewsched','viewSched'],['editsched','editSched']] as const){
      await go(page,p);const more=page.locator(`#${id}More`),menu=page.locator(`#${id}MoreMenu`),item=page.locator(`#${id}MoreInsights`)
      await more.focus();await page.keyboard.press('Enter');await expect(item).toBeFocused()
      for(const key of ['ArrowDown','ArrowUp','Home','End']){await page.keyboard.press(key);await expect(item).toBeFocused()}
      await page.keyboard.press('Escape');await expect(menu).toHaveCount(0);await expect(more).toBeFocused()
      await page.keyboard.press('Space');await expect(item).toBeFocused();await page.keyboard.press('Tab');await expect(page.locator(`#search${p==='viewsched'?'V':'E'}`)).toBeFocused();await expect(menu).toHaveCount(0)
      await more.click();await page.locator(`#page-${p} .filt-cal`).click();await expect(menu).toHaveCount(0);await expect(page.locator('#weekCal')).toBeVisible();await page.locator('#weekCal .x').click()
      await page.locator(`#page-${p} .hl-tog`).click();await more.click();await expect(menu).toBeVisible();await page.locator(`#page-${p} .hl-tog`).click();await expect(menu).toHaveCount(0)
      await more.click();await page.locator(`#search${p==='viewsched'?'V':'E'}`).click();await expect(menu).toHaveCount(0)
      await more.click();await page.locator('#burger').click();await expect(menu).toHaveCount(0);await page.locator(`#drawerNav [data-page="${p}"]`).click();await expect(menu).toHaveCount(0)
      await more.click();await go(page,'inputs');await go(page,p);await expect(menu).toHaveCount(0)
      await more.click();await page.setViewportSize({width:821,height:568});await expect(menu).toHaveCount(0);await page.setViewportSize({width:390,height:568});await expect(menu).toHaveCount(0)
      if(p==='editsched'){await more.click();await page.locator('#eWeek [data-sbday="0"]').first().click();await expect(menu).toHaveCount(0);await page.locator('#sbDone').click();await expect(menu).toHaveCount(0)}
      await more.click();await item.click();await page.locator('#insightClose').click();await more.click();await item.click();await page.locator('#insightClose').click()
    }
  })
  test('MENU04 drawer from schedule/Inputs/Leave War/Tracker; actual member and role switch/logout',async({page})=>{
    await login(page)
    for(const p of ['viewsched','inputs','leavewar','tracker'] as const){
      await go(page,p);await page.locator('#burger').click();await expect(page.locator('#drawer')).toHaveClass(/open/)
      await expect(page.locator('#drawerWeeks,#drawerPickWeek,#drawerInsights')).toHaveCount(0)
      expect(await page.locator('#drawer h4').allTextContents()).toEqual(['Menu','Account'])
      await expect(page.locator('#drawerAcct')).toBeVisible();await expect(page.locator('#drawerRole')).toBeVisible();await expect(page.locator('#drawerLogout')).toBeVisible()
      await page.locator('#drawerNav [data-page="viewsched"]').click();await page.locator('#viewSchedMore').click();await page.locator('#viewSchedMoreInsights').click();await expect(page.locator('#insightModal')).toBeVisible();await page.locator('#insightClose').click()
    }
    await page.locator('#viewSchedMore').click();await page.locator('#burger').click();await page.locator('#drawerRole').click()
    await expect(page.locator('#viewSchedMoreMenu')).toHaveCount(0);await page.locator('#burger').click();await expect(page.locator('#drawerNav [data-page="editsched"]')).toHaveCount(0)
    await page.locator('#drawerRole').click();await page.locator('#burger').click();await page.locator('#drawerLogout').click();await expect(page.locator('#loginForm')).toBeVisible()
    await login(page,'user');await page.locator('#viewSchedMore').click();await page.locator('#viewSchedMoreInsights').click();await expect(page.locator('#insightModal')).toBeVisible();await page.locator('#insightClose').click()
    await page.locator('#burger').click();await expect(page.locator('#drawerNav [data-page="editsched"]')).toHaveCount(0)
  })
  test('MENU06 dirty text saves once via native blur; unchanged Remarks silent; Enter/Escape/Tab resume',async({page})=>{
    await login(page);await go(page,'editsched')
    const f=page.locator('#eWeek [data-txt="ff:0.0.0.cs"]'),more=page.locator('#editSchedMore')
    const n=await page.evaluate(()=>(window as any).commandStreamLen())
    await f.fill('MENU TEST');await more.click();await expect(page.locator('#editSchedMoreMenu')).toBeVisible()
    expect(await page.evaluate(()=>(window as any).DAYS[0].waves[0].formations[0].cs)).toBe('MENU TEST')
    expect(await page.evaluate(()=>(window as any).commandStreamLen())).toBe(n+1)
    await page.keyboard.press('Escape');await f.fill('CANCELLED');await f.press('Escape');await expect(f).toHaveText('MENU TEST')
    await f.fill('ENTER TEST');await f.press('Enter');await expect(f).toHaveText('ENTER TEST')
    await f.focus();await f.press('Tab');await expect(page.locator('#eWeek [data-txt="ff:0.0.0.msn"]')).toBeFocused()
    const remarks=page.locator('#eWeek [data-txt="fr:0.0.0.0"]');await remarks.focus()
    const clean=await page.evaluate(()=>(window as any).commandStreamLen());await more.click()
    expect(await page.evaluate(()=>(window as any).commandStreamLen())).toBe(clean);await expect(page.locator('.mission-role-question')).toHaveCount(0)
  })
  test('MENU07 both surviving calendars exact cross-week day, Today, Escape; Board context',async({page})=>{
    await login(page)
    for(const [p,id,week] of [['viewsched','viewSched','#vWeek'],['editsched','editSched','#eWeek']] as const){
      await go(page,p);await page.locator(`#${id}More`).click();await page.locator(`#page-${p} .filt-cal`).click()
      await page.locator('[data-testid="wcal-day-2026-07-22"]').click();await page.waitForFunction(()=>(window as any).CURWEEK==='20/07/2026')
      await expect(page.locator(`#${id}MoreMenu`)).toHaveCount(0)
      await expect.poll(()=>page.locator(week).evaluate(e=>{const day=e.querySelector('.day[data-day="2"]')!.getBoundingClientRect(),w=e.getBoundingClientRect();return Math.abs(day.left-w.left)})).toBeLessThan(30)
      await page.locator(`#page-${p} .filt-cal`).click();await page.locator('#weekCal .wc-today').click();await page.waitForFunction(()=>(window as any).CURWEEK==='13/07/2026')
      await page.locator(`#page-${p} .filt-cal`).click();await expect(page.locator('#weekCal .dcal-nav').first()).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('#weekCal')).toBeHidden();expect(await page.evaluate(()=>(window as any).CURWEEK)).toBe('13/07/2026')
    }
    await page.locator('#eWeek [data-sbday="0"]').first().click();await page.locator('#sbCal').click();await page.locator('[data-testid="wcal-day-2026-07-22"]').click()
    await expect(page.locator('#schedBoard')).toBeVisible();expect(await page.evaluate(()=>(window as any).SBDAY)).toBe(2)
  })
})
for(const [name,viewport] of [['desktop',{width:1440,height:1000}],['phone',{width:390,height:844}]] as const){
  test.describe(`Insights real routes ${name}`,()=>{
    test.use({viewport,...(name==='phone'?{isMobile:true,hasTouch:true}:{})})
    test('D512/D515/D524/D532 default Off, Logic control, Board text before annotation answer',async({page})=>{
      await login(page);await go(page,'logic')
      const toggle=page.locator('#lgMissionMix');await expect(toggle).toHaveAttribute('aria-checked','false');await expect(toggle).toHaveAttribute('aria-disabled','true')
      await page.locator('#lgEdit').click();await toggle.check();await expect(toggle).toBeChecked()
      await go(page,'editsched');await page.locator('#eWeek [data-sbday="0"]').first().click()
      // The phone's approved door lives in More, keeping its action row unchanged.
      if(name==='phone')await expect(page.locator('#sbInsights')).toBeHidden()
      else await expect(page.locator('#sbInsights')).toBeVisible()
      const field=page.locator('#sbBoard [data-bfld="fr:0.0.0.0"]:visible')
      await field.fill('DS FOR EAGLE');await field.press('Tab')
      await expect(page.locator('.mission-role-question')).toHaveCount(1)
      await expect(page.locator('.mission-role-question')).toContainText('Working copy')
      expect(await page.evaluate(()=>(window as any).DAYS[0].waves[0].formations[0].aircraft[0].rmks)).toBe('DS FOR EAGLE')
      const snapshot=await page.evaluate(()=>JSON.stringify([(window as any).DAYS,(window as any).SCHED]))
      const red=page.locator('[data-role-side="red"]');await red.scrollIntoViewIfNeeded()
      expect(await red.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===hit||e.contains(hit)})).toBe(true)
      await red.click();await expect(page.locator('.mission-role-question')).toHaveCount(0)
      expect(await page.evaluate(()=>JSON.stringify([(window as any).DAYS,(window as any).SCHED]))).toBe(snapshot)
      expect(await page.evaluate(()=>(window as any).lastEnvelope().changes.some((c:any)=>c.collection==='insights.role'))).toBe(true)
      await field.focus();await expect(page.locator('[data-role-choose]')).toHaveText('Change mission role')
      await page.keyboard.press('Tab');await page.waitForTimeout(30);await expect(page.locator('.mission-role-question')).toHaveCount(0)
      if(name==='phone'){await page.locator('#sbMore').click();await page.locator('#sbMoreInsights').click()}else await page.locator('#sbInsights').click()
      await expect(page.locator('#insightModal')).toBeVisible();await expect(page.locator('#insightModal')).toContainText('Blue')
      await page.locator('#insightClose').click();await expect(page.locator('#schedBoard')).toBeVisible()
    })
  })
}
/* D536 (his find, 3 Oct 26): the Insights window's title bar and ✕ stay on screen at its longest. On his iPhone the
   sheet was taller than the visible screen and its top sat under the address bar. THIS browser has no address bar that
   shrinks the screen, so this test cannot go red on that cause (the stylesheet is pinned by modal-phone-height.test.ts);
   it guards the same promise wherever it IS measurable — a short phone, a short laptop window, the longest list. */
for(const [name,viewport] of [['short phone',{width:390,height:560}],['phone',{width:390,height:844}],['short desktop',{width:1440,height:620}]] as const){
  test.describe(`Insights window top stays reachable — ${name}`,()=>{
    test.use({viewport,...(viewport.width<821?{isMobile:true,hasTouch:true}:{})})
    test('D536 the title bar and its close button are on screen and tappable, Show all pressed',async({page})=>{
      await login(page);await go(page,'logic');await page.locator('#lgEdit').click();await page.locator('#lgMissionMix').check()
      await go(page,'editsched');await page.locator('#eWeek [data-sbday="0"]').first().click()
      if(viewport.width<821){await page.locator('#sbMore').click();await page.locator('#sbMoreInsights').click()}else await page.locator('#sbInsights').click()
      await expect(page.locator('#insightModal')).toBeVisible()
      const all=page.locator('#insightModal [data-insights-all]');if(await all.count()){await all.scrollIntoViewIfNeeded();await all.click()}
      await page.locator('#insightModal .modal-box').evaluate(e=>{e.scrollTop=0})
      const m=await page.evaluate(()=>{
        const box=document.querySelector('#insightModal .modal-box')!.getBoundingClientRect(),head=document.querySelector('#insightModal .modal-head')!.getBoundingClientRect()
        const x=document.querySelector('#insightClose')!,r=x.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return {boxTop:box.top,boxBottom:box.bottom,headTop:head.top,headBottom:head.bottom,h:innerHeight,closeHit:hit===x||x.contains(hit)}
      })
      expect(m.boxTop,'the window starts on screen').toBeGreaterThanOrEqual(0)
      // D537: on a phone a tall window runs up to a thin strip at the top — never a tenth of the screen of gap
      if(viewport.width<821)expect(m.boxTop,'no large gap above a tall window').toBeLessThanOrEqual(26)
      expect(m.headTop,'its title bar is on screen').toBeGreaterThanOrEqual(0)
      expect(m.headBottom).toBeLessThanOrEqual(m.h)
      expect(m.boxBottom,'and it ends on screen').toBeLessThanOrEqual(m.h+0.5)
      expect(m.closeHit,'the close button is the thing under a tap on it').toBe(true)
      await page.locator('#insightClose').click();await expect(page.locator('#schedBoard')).toBeVisible()
    })
  })
}
/* ── Held-by-tests cases (chat A279, 5 Dec 26, D3306 / D3307): each holds one claim of a rulings-page line whole; docs/held-by-tests.md names them ── */
type Pg=import('@playwright/test').Page
const trackingOn=async(page:Pg)=>{await go(page,'logic');await page.locator('#lgEdit').click();await page.locator('#lgMissionMix').check();await expect(page.locator('#lgMissionMix')).toBeChecked()}
/* Monday's first formation (wave 1) and the one after it, by their own ids — never by the question's place in the page */
const formationIds=(page:Pg)=>page.evaluate(()=>{const f=(window as any).DAYS[0].waves[0].formations;return [f[0].rid as string,f[1].rid as string]})
/* a cue typed in Monday's first formation's Remarks and the box left: the question opens (the Board or Edit Schedule's week) */
async function askOnMonday(page:Pg,where:'Board'|'week'){
  await login(page);await trackingOn(page);await go(page,'editsched')
  if(where==='Board')await page.locator('#eWeek [data-sbday="0"]').first().click()
  const field=where==='Board'?page.locator('#sbBoard [data-bfld="fr:0.0.0.0"]:visible'):page.locator('#eWeek [data-txt="fr:0.0.0.0"]')
  await field.scrollIntoViewIfNeeded();await field.fill('DS FOR EAGLE');await field.press('Tab')
  await expect(page.locator('.mission-role-question'),'the question opened').toHaveCount(1)
  return field
}
/* where the browser draws the question, its formation's AREA strip, the formation, the next formation and the Remarks box.
   The AREA strip: on the Board `.sb-area[data-role-formation]` (the row labelled AREA under the formation's lines); on the
   week `.form[data-role-formation] .form-area` (the row labelled AREA closing the formation's block). */
const drawn=(page:Pg,where:'Board'|'week',ids:string[])=>page.evaluate(([where,a,b])=>{
  const R=(e:Element|null)=>{if(!e)return null;const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,cx:r.x+r.width/2,cy:r.y+r.height/2}}
  const root=document.getElementById(where==='Board'?'sbBoard':'eWeek')!
  const remarks=root.querySelector<HTMLElement>(where==='Board'?'[data-bfld="fr:0.0.0.0"]':'[data-txt="fr:0.0.0.0"]')!
  const next=root.querySelector<HTMLElement>(where==='Board'?'[data-bfld="fr:0.0.1.0"]':'[data-txt="fr:0.0.1.0"]')!
  const strip=where==='Board'?root.querySelector(`.sb-area[data-role-formation="${a}"][data-role-day="0"]`):root.querySelector(`.form[data-role-formation="${a}"][data-role-day="0"] .form-area`)
  const form=where==='Board'?strip:root.querySelector(`.form[data-role-formation="${a}"][data-role-day="0"]`)
  const nextForm=where==='Board'?next.closest('.sb-line'):root.querySelector(`.form[data-role-formation="${b}"][data-role-day="0"]`)
  const r=R(remarks)!,hit=document.elementFromPoint(r.cx,r.cy)
  const qe=document.querySelector('.mission-role-question'),q=R(qe),qs=qe&&getComputedStyle(qe)
  /* Astra 7: a question kept in the layout but not drawn (hidden, see-through, no height) must not pass for one in sight */
  const qHit=!!(q&&qe&&(()=>{const h=document.elementFromPoint(q.cx,q.cy);return h===qe||qe.contains(h)})())
  const qShown=!!(q&&qs&&qs.visibility==='visible'&&qs.opacity==='1'&&q.bottom-q.top>=20)
  return {q,qHit,qShown,strip:R(strip),form:R(form),next:R(nextForm),remarks:r,remarksHit:hit===remarks||remarks.contains(hit),vw:innerWidth,vh:innerHeight}
},[where,...ids])
for(const [name,viewport] of [['phone',{width:390,height:844}],['desktop',{width:1440,height:1000}]] as const){
  test.describe(`Held by tests — ${name}`,()=>{
    test.use({viewport,...(name==='phone'?{isMobile:true,hasTouch:true}:{})})
    for(const where of ['Board','week'] as const){
      test(`D520 D529 the blue/red question is drawn and sits below its formation's AREA strip, within the formation, above the next — ${where}`,async({page})=>{
        await askOnMonday(page,where);const m=await drawn(page,where,await formationIds(page))
        expect(m.qShown,`the question is drawn: visible, opaque, a real height (${JSON.stringify(m.q)})`).toBe(true)
        expect(m.qHit,"the thing under the question's centre is the question").toBe(true)
        expect(m.q!.top,`the question's top (${m.q!.top}) is at or below the AREA strip's bottom (${m.strip!.bottom})`).toBeGreaterThanOrEqual(m.strip!.bottom-1)
        expect(m.q!.left,'the question starts inside the formation').toBeGreaterThanOrEqual(m.form!.left-1)
        expect(m.q!.right,'the question ends inside the formation').toBeLessThanOrEqual(m.form!.right+1)
        expect(m.q!.bottom,'the question ends above the next formation').toBeLessThanOrEqual(m.next!.top+1)
      })
      test(`D520 with the blue/red question drawn and open its formation's Remarks box is still in sight, uncovered — ${where}`,async({page})=>{
        await askOnMonday(page,where);const m=await drawn(page,where,await formationIds(page))
        expect(m.qShown,`the question is drawn: visible, opaque, a real height (${JSON.stringify(m.q)})`).toBe(true)
        expect(m.qHit,"the thing under the question's centre is the question").toBe(true)
        const inView=m.remarks.top>=0&&m.remarks.bottom<=m.vh&&m.remarks.left>=0&&m.remarks.right<=m.vw
        const overlaps=!(m.q!.bottom<=m.remarks.top||m.q!.top>=m.remarks.bottom||m.q!.right<=m.remarks.left||m.q!.left>=m.remarks.right)
        expect(inView,`the Remarks box ${JSON.stringify(m.remarks)} lies inside the ${m.vw}x${m.vh} screen`).toBe(true)
        expect(overlaps,`the question ${JSON.stringify(m.q)} does not overlap the Remarks box`).toBe(false)
        expect(m.remarksHit,"the thing under the Remarks box's centre is the Remarks box").toBe(true)
      })
      for(const side of ['blue','red'] as const){
        test(`D520 answering ${side==='blue'?'Blue':'Red'} removes the question's space: what sat below it moves back up to where it was — ${where}`,async({page})=>{
          await login(page);await trackingOn(page);await go(page,'editsched')
          if(where==='Board')await page.locator('#eWeek [data-sbday="0"]').first().click()
          const ids=await formationIds(page)
          /* the gap from the formation's AREA strip down to what follows it — relative, so a page scroll does not move it */
          const gap=async()=>{const m=await drawn(page,where,ids);return m.next!.top-m.strip!.bottom}
          const g0=await gap()
          const field=where==='Board'?page.locator('#sbBoard [data-bfld="fr:0.0.0.0"]:visible'):page.locator('#eWeek [data-txt="fr:0.0.0.0"]')
          await field.scrollIntoViewIfNeeded();await field.fill('DS FOR EAGLE');await field.press('Tab')
          const q=page.locator('.mission-role-question');await expect(q,'the question opened').toHaveCount(1)
          const qh=await q.evaluate(e=>e.getBoundingClientRect().height),g1=await gap()
          expect(g1-g0,`the open question pushed what follows down (gap ${g0} → ${g1}, question ${qh} high)`).toBeGreaterThanOrEqual(qh-1)
          await q.locator(`[data-role-side="${side}"]`).click();await expect(q,'the answer closes it').toHaveCount(0)
          /* focus out of every Remarks box, so the legitimate "Change mission role" line cannot stand in its place */
          await page.evaluate(()=>(document.activeElement as HTMLElement|null)?.blur())
          await expect(page.locator('.mission-role-question, .mission-role-action'),'neither the question nor the "Change mission role" line is left on the page').toHaveCount(0)
          /* Opus F8: no fixed-time readings — wait until the page has come to rest, then read ONCE. "At rest" = no change
             inside the schedule (nodes, attributes, text) and no finite animation running for 600ms, then every finite
             animation finished, then two frames. Why 600ms: the app's own save waits 300ms after a change before it sends
             and redraws (storage/postman.ts, coalesceMs), so a quiet spell twice that outlasts the answer's own follow-up
             work; any change inside it starts the spell again, so a space put back by a later redraw is waited for, not
             missed. Capped at 15s: a page that never rests fails at its own assertion below. */
          const rested=await page.evaluate(async(where)=>{
            const root=document.getElementById(where==='Board'?'sbBoard':'eWeek')!
            const live=()=>root.getAnimations({subtree:true}).filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity)
            const t0=performance.now();let last=t0
            const mo=new MutationObserver(()=>{last=performance.now()});mo.observe(root,{subtree:true,childList:true,attributes:true,characterData:true})
            const ok=await new Promise<boolean>(res=>{const tick=()=>{const now=performance.now();if(live().length)last=now
              if(now-last>=600)res(true);else if(now-t0>15000)res(false);else requestAnimationFrame(tick)};requestAnimationFrame(tick)})
            mo.disconnect()
            /* fix round 3: the 15s cap is the whole wait — a page that never rested fails at once, and the animations
               still running are waited for only in what is left of the 15s, so a long one fails here, not at the
               test's own timeout */
            if(!ok)return false
            const left=Math.max(0,15000-(performance.now()-t0))
            const done=await Promise.race([Promise.all(live().map(a=>a.finished)).then(()=>true),new Promise<boolean>(r=>setTimeout(()=>r(false),left))])
            if(!done)return false
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
            return true
          },where)
          expect(rested,'the schedule came to rest after the answer (no change and no animation for 600ms, within 15s)').toBe(true)
          const g2=await gap()
          expect(Math.abs(g2-g0),`answering ${side} removes the question's space: once the page is at rest, what follows the formation is back where it sat before the question (gap ${g0} before, ${g2} now)`).toBeLessThanOrEqual(1)
        })
      }
    }
    test("D599 on Edit Schedule's week an open blue/red question waits on its day while the week moves to another day and back",async({page})=>{
      await askOnMonday(page,'week');const ids=await formationIds(page)
      const mondayRight=()=>page.locator('#eWeek .day[data-day="0"]').evaluate(e=>e.getBoundingClientRect().right-document.getElementById('eWeek')!.getBoundingClientRect().left)
      if(name==='desktop'){
        for(let i=0;i<2;i++){await page.locator('#weekNext').click();await settle(page,'#eWeek')}
        await expect.poll(mondayRight,{message:'Monday has gone off the week'}).toBeLessThanOrEqual(0)
        for(let i=0;i<2;i++){await page.locator('#weekPrev').click();await settle(page,'#eWeek')}
      }else{
        const cdp=await page.context().newCDPSession(page)
        const swipe=async(x0:number,dx:number)=>{
          /* the finger goes on the day's heading, at the top of the page — a wave's own block can take a sideways swipe */
          const y=await page.evaluate(()=>{scrollTo(0,0);const d=document.querySelector('#eWeek .day[data-day="1"]')!.getBoundingClientRect();return Math.round(d.top+12)})
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y,id:1}]})
          for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+dx*i/10,y,id:1}]});await page.waitForTimeout(16)}
          await page.waitForTimeout(60);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        }
        const week=await page.evaluate(()=>(window as any).CURWEEK)
        /* each swipe waits for the week to leave where it stood and come to rest before the next */
        const sl=()=>page.locator('#eWeek').evaluate(e=>Math.round(e.scrollLeft))
        let at=await sl();await swipe(320,-220);await settle(page,'#eWeek',at)
        await expect.poll(mondayRight,{message:'the swipe took the week to Tuesday'}).toBeLessThanOrEqual(0)
        at=await sl();await swipe(80,220);await settle(page,'#eWeek',at)
        expect(await page.evaluate(()=>(window as any).CURWEEK),'still the same week').toBe(week)
      }
      await expect.poll(mondayRight,{message:'back on Monday'}).toBeGreaterThan(0)
      await expect(page.locator('.mission-role-question'),'the question waited on its day').toHaveCount(1)
      const m=await drawn(page,'week',ids)
      expect(m.q!.top>=m.strip!.bottom-1&&m.q!.left>=m.form!.left-1&&m.q!.right<=m.form!.right+1,"still under Monday's formation").toBe(true)
      await page.locator('.mission-role-question [data-role-side="red"]').click()
      await expect(page.locator('.mission-role-question'),'Red answers it').toHaveCount(0)
      expect(await page.evaluate(()=>(window as any).lastEnvelope().changes.some((c:any)=>c.collection==='insights.role')),'the answer was saved').toBe(true)
    })
    test('D535 D599 on the Scheduler Board moving to another day and back ends an open blue/red question',async({page})=>{
      const field=await askOnMonday(page,'Board')
      /* the phone Board steps days by its edge arrows; the desktop Board lists the seven days as chips */
      await page.locator(name==='phone'?'#sbNextDay':'#sbDays [data-sbtab="1"]').click();await expect.poll(()=>page.evaluate(()=>(window as any).SBDAY),{message:'the Board moved to Tuesday'}).toBe(1)
      await page.locator(name==='phone'?'#sbPrevDay':'#sbDays [data-sbtab="0"]').click();await expect.poll(()=>page.evaluate(()=>(window as any).SBDAY),{message:'and back to Monday'}).toBe(0)
      await expect(page.locator('.mission-role-question'),'the question ended with the day move').toHaveCount(0)
      await field.focus();await expect(page.locator('[data-role-choose]'),'Remarks still offers the role when focused').toHaveText('Choose mission role')
    })
  })
}
for(const [name,viewport] of [['short phone',{width:390,height:560}],['short desktop',{width:1440,height:620}]] as const){
  test.describe(`Held by tests — ${name}`,()=>{
    test.use({viewport,...(viewport.width<821?{isMobile:true,hasTouch:true}:{})})
    test('D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it',async({page})=>{ proofSkip();
      await login(page);await trackingOn(page);await go(page,'editsched')
      if(viewport.width<821){await page.locator('#editSchedMore').click();await page.locator('#editSchedMoreInsights').click()}else await page.locator('#insightBtn').click()
      const modal=page.locator('#insightModal');await expect(modal).toBeVisible()
      /* Show all, where the window shows it, makes the window its tallest */
      const all=page.locator('#insightModal [data-insights-all]');if(await all.isVisible()){await all.scrollIntoViewIfNeeded();await all.click()}
      const box=page.locator('#insightModal .modal-box')
      const read=()=>box.evaluate(e=>{const b=e.getBoundingClientRect(),h=e.querySelector('.modal-head')!.getBoundingClientRect(),x=e.querySelector('#insightClose')!,r=x.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return {scrollTop:e.scrollTop,offset:r.top-b.top,top:r.top,bottom:r.bottom,headTop:h.top,headBottom:h.bottom,boxTop:b.top,clientTop:e.clientTop,own:hit===x||x.contains(hit)}})
      await box.evaluate(e=>{e.scrollTop=0});const before=await read()
      await box.evaluate(e=>{e.scrollTop=e.scrollHeight});const after=await read()
      expect(after.scrollTop,'the window really scrolled').toBeGreaterThan(0)
      /* Astra 6: the title bar sits AT the window's inside top edge (its border counted), before and after — not merely below it */
      expect(Math.abs(before.headTop-(before.boxTop+before.clientTop)),`before the scroll the title bar is at the window's inside top edge (${before.headTop} vs ${before.boxTop+before.clientTop})`).toBeLessThanOrEqual(1)
      expect(Math.abs(after.headTop-(after.boxTop+after.clientTop)),`after the scroll the title bar is at the window's inside top edge (${after.headTop} vs ${after.boxTop+after.clientTop})`).toBeLessThanOrEqual(1)
      expect(Math.abs(after.offset-before.offset),`the cross keeps its place from the window's top (${before.offset} before, ${after.offset} after)`).toBeLessThanOrEqual(1)
      expect(after.top>=after.headTop-0.5&&after.bottom<=after.headBottom+0.5&&after.headTop>=after.boxTop-0.5,"the cross lies inside the title bar at the window's top").toBe(true)
      expect(after.own,"a tap at the cross's centre lands on it").toBe(true)
      if(viewport.width<821)await page.locator('#insightClose').tap();else await page.locator('#insightClose').click()
      await expect(modal,'pressing the cross closes the window').toBeHidden()
    })
  })
}
/* Astra 7 (fix round 2): the unit case holds the mixed bar's markup — its parts' order and written widths; only a browser
   holds what is PAINTED. The setup is the app's own: Monday's second formation (wave 1) is a BFM, blue by itself; a DS cue
   typed in its second aircraft's Remarks asks the blue/red question and Red answers it. Its back-seater (Relay in the demo
   week) flies four sorties, so his bar becomes three blue and one red. */
test.describe('Held by tests — desktop mixed bar',()=>{
  test.use({viewport:{width:1440,height:1000}})
  test('D512 D523 with blue/red tracking on, a man with 3 blue sorties and 1 red has his Insights bar painted as two parts: blue on the left, red on the right, widths 3 to 1, each its own colour against the track',async({page})=>{
    await login(page);await trackingOn(page);await go(page,'editsched')
    const who=await page.evaluate(()=>{const W=window as any,id=W.DAYS[0].waves[0].formations[1].aircraft[1].w as string;return {id,cs:W.PEOPLE[id].cs as string}})
    const field=page.locator('#eWeek [data-txt="fr:0.0.1.1"]')
    await field.scrollIntoViewIfNeeded();await field.fill('DS FOR EAGLE');await field.press('Tab')
    const q=page.locator('.mission-role-question');await expect(q,'the question opened').toHaveCount(1)
    await q.locator('[data-role-side="red"]').click();await expect(q,'Red answers it').toHaveCount(0)
    await page.locator('#insightBtn').click();await expect(page.locator('#insightModal')).toBeVisible()
    const row=page.locator('#insightModal .mission-mix-row').filter({has:page.locator('.nm',{hasText:new RegExp(`^${who.cs}$`)})})
    await expect(row,`${who.cs} has one row in the flying list`).toHaveCount(1)
    /* the setup itself: the counts beside his bar read 3 blue, 1 red, 4 in all */
    await expect(row.locator('.mix-count-blue'),'his blue count').toHaveText('3')
    await expect(row.locator('.mix-count-red'),'his red count').toHaveText('1')
    await expect(row.locator('.v'),'his total').toHaveText('4')
    await row.scrollIntoViewIfNeeded()
    const m=await row.evaluate(r=>{
      const part=(sel:string)=>{const e=r.querySelector<HTMLElement>(sel)!,b=e.getBoundingClientRect(),s=getComputedStyle(e),hit=b.width>0&&b.height>0?document.elementFromPoint(b.x+b.width/2,b.y+b.height/2):null
        return {left:b.left,right:b.right,w:b.width,h:b.height,shown:s.display!=='none'&&s.visibility==='visible'&&Number(s.opacity)>0,hit:!!hit&&(hit===e||e.contains(hit)),bg:s.backgroundColor}}
      /* what the bar is painted over: the track's own colour, or, if the track is see-through, the first painted one behind it */
      let t:HTMLElement|null=r.querySelector<HTMLElement>('.track'),behind='rgba(0, 0, 0, 0)'
      while(t){const c=getComputedStyle(t).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'){behind=c;break}t=t.parentElement}
      return {blue:part('.mix-blue'),red:part('.mix-red'),behind,blueWord:getComputedStyle(r.querySelector('.mix-count-blue')!).color,redWord:getComputedStyle(r.querySelector('.mix-count-red')!).color}
    })
    const d=JSON.stringify(m)
    expect(m.blue.shown&&m.blue.w>=1&&m.blue.h>=1&&m.blue.hit,`the blue part is painted: shown, a real size, the thing under its centre (${d})`).toBe(true)
    expect(m.red.shown&&m.red.w>=1&&m.red.h>=1&&m.red.hit,`the red part is painted: shown, a real size, the thing under its centre (${d})`).toBe(true)
    expect(m.blue.right,'the blue part sits left of the red').toBeLessThanOrEqual(m.red.left+0.5)
    /* 3 to 1: the browser lays out in 1/64px steps, so a true 3:1 split is off by well under a pixel; 1px allows that and
       still fails any wrong split by far (an even split of this ~300px bar is out by about 150px) */
    expect(Math.abs(m.blue.w-3*m.red.w),`the painted widths are 3 to 1, as his sorties (blue ${m.blue.w}px, red ${m.red.w}px)`).toBeLessThanOrEqual(1)
    expect(m.blue.bg,'the blue and red parts are painted in different colours').not.toBe(m.red.bg)
    expect([m.blue.bg,m.red.bg].includes(m.behind),`neither part is painted the colour of the track behind it (${d})`).toBe(false)
    /* the colours the app names Blue and Red — its own blue and red counts beside the bar — never a value written here */
    expect(m.blue.bg,'the blue part is the colour of his blue count').toBe(m.blueWord)
    expect(m.red.bg,'the red part is the colour of his red count').toBe(m.redWord)
    /* Fix round 3: every reading above is of boxes and computed styles, which stay the same when the bar is not SEEN —
       a parent at opacity 0, a cover that lets clicks through, both colours changed with their counts. So read the
       pixels actually painted: a screenshot of the page, drawn on a canvas in the page (no new dependency), the colour
       read at the centre of each part and at a point of the track outside both parts (or, if the parts fill the track,
       just above the track, on the row's own background). No colour value is written here: blue to the eye is a blue
       channel well above the red one, red to the eye the reverse. */
    const pts=await row.evaluate(r=>{
      const c=(e:Element)=>{const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}}
      const t=r.querySelector('.track')!.getBoundingClientRect(),red=r.querySelector('.mix-red')!.getBoundingClientRect()
      const spare=t.right-red.right>=4
      return {blue:c(r.querySelector('.mix-blue')!),red:c(r.querySelector('.mix-red')!),
        bg:spare?{x:(red.right+t.right)/2,y:t.y+t.height/2}:{x:t.x+t.width/2,y:t.top-3},bgOnTrack:spare,vw:innerWidth}
    })
    const shot=(await page.screenshot()).toString('base64')
    const px=await page.evaluate(async({shot,pts})=>{
      const bin=atob(shot),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i)
      const bmp=await createImageBitmap(new Blob([u],{type:'image/png'}))
      const cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height
      const g=cv.getContext('2d')!;g.drawImage(bmp,0,0)
      /* the screenshot is in device pixels: scale the page's points by its width over the viewport's */
      const k=bmp.width/pts.vw
      const at=(p:{x:number,y:number})=>{const d=g.getImageData(Math.round(p.x*k),Math.round(p.y*k),1,1).data;return {r:d[0],g:d[1],b:d[2]}}
      return {blue:at(pts.blue),red:at(pts.red),bg:at(pts.bg)}
    },{shot,pts})
    const dist=(a:{r:number,g:number,b:number},b:{r:number,g:number,b:number})=>Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b)
    const p=JSON.stringify({...px,bgOnTrack:pts.bgOnTrack})
    /* margins: the app's blue has its blue channel about 160 above its red, its red its red channel about 100 above its
       blue; 60 passes both with room and fails a grey (0), a see-through part over the track, or one hue swapped for the
       other. Distance from the background: the two parts lie about 250+ apart from it in summed channels; 90 is far above
       anti-aliasing noise and far below that */
    expect(px.blue.b-px.blue.r,`the pixel at the blue part's centre is blue to the eye (${p})`).toBeGreaterThan(60)
    expect(px.red.r-px.red.b,`the pixel at the red part's centre is red to the eye (${p})`).toBeGreaterThan(60)
    expect(dist(px.blue,px.bg),`the blue part's pixel stands clear of the background beside it (${p})`).toBeGreaterThan(90)
    expect(dist(px.red,px.bg),`the red part's pixel stands clear of the background beside it (${p})`).toBeGreaterThan(90)
  })
})
