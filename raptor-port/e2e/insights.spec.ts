/* MIX16 — applicable behavioural watches; see Insights build register. */
import { test, expect } from '@playwright/test'
import { login, go, settle } from './app'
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
          /* back where it was AND staying there: eight readings in a row (50ms apart) within 1px of the gap before the
             question — a space put back by a redraw a moment after the answer counts as left behind */
          let steady=0,last=0
          await expect.poll(async()=>{last=await gap();steady=Math.abs(last-g0)<=1?steady+1:0;return steady},{intervals:[50],timeout:5000,message:`answering ${side} removes the question's space: what follows the formation goes back to where it sat before the question and stays (gap ${g0} before)`}).toBeGreaterThanOrEqual(8)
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
    test('D562 with the Week Insights window really scrolled its close cross stays at the top in the title bar, takes a tap and closes it',async({page})=>{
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
