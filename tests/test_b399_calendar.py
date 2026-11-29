"""Whole-calendar alignment/UI regression; --before captures the old layout."""
import sys,subprocess,ast
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent));import _tutil
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];PORT=_tutil.free_port();before='--before' in sys.argv
mod=ast.parse((ROOT/'tests/test_b398_detail.py').read_text());FIXTURE=next(ast.literal_eval(n.value) for n in mod.body if isinstance(n,ast.Assign) and any(getattr(t,'id','')=='FIXTURE' for t in n.targets))
srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=str(ROOT),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox']);pg=b.new_page(viewport={'width':1440,'height':2400});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('https://bossmaple.pages.dev/' if '--live' in sys.argv else f'http://127.0.0.1:{PORT}/');pg.wait_for_function('typeof renderCal==="function"');pg.evaluate(FIXTURE)
  pg.evaluate('''()=>{const days=weekDays(calWeek||weekId());const base=__rows.slice();days.forEach((d,i)=>{for(const r of base){__rows.push({...r,day:d,m:r.m*((i%3)+1),ts:r.ts?Date.parse(d+'T20:15:00+09:00'):0});}if(i%2===0)S.calNotes[d]={m:{a:{t:'메모 확인',at:Date.now()}},b:{b:{cid:'c1',n:'단풍용사',boss:'lucid',slot:'lucid',d:'hard',p:3,h:21,mi:0,at:Date.now()}}};});calWeek=days[0];calDef=1;calSel=days[0];renderCal();}''');pg.wait_for_timeout(250)
  pg.locator('.calcard').screenshot(path='/workspace/maple-boss-tracker/b399_before.png' if before else '/workspace/maple-boss-tracker/b399_after.png')
  if not before:
   assert pg.locator('.calwrecs').count()==1
   assert '억' in (pg.locator('.cal-overview').inner_text()+' '+pg.locator('.calwrecs').inner_text())
   pg.set_viewport_size({'width':1440,'height':1200})
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert pg.locator('.calgrid').count()==0
   mo=_tutil.as_mobile(b,pg,390,1200)
   mo.evaluate(FIXTURE)
   mo.evaluate("""()=>{const days=weekDays(calWeek||weekId());const base=__rows.slice();days.forEach((d,i)=>{for(const r of base){__rows.push({...r,day:d,m:r.m*((i%3)+1),ts:r.ts?Date.parse(d+'T20:15:00+09:00'):0});}if(i%2===0)S.calNotes[d]={m:{a:{t:'메모 확인',at:Date.now()}},b:{b:{cid:'c1',n:'단풍용사',boss:'lucid',slot:'lucid',d:'hard',p:3,h:21,mi:0,at:Date.now()}}};});calWeek=days[0];calDef=1;calSel=days[0];renderCal();}""")
   mo.wait_for_timeout(200)
   assert mo.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert mo.locator('.calgrid').count()==0
   pg.set_viewport_size({'width':1440,'height':2400});pg.click('[data-calmonth]');assert pg.locator('#calMonthModal').count()==1
   pg.locator('#calMonthModal [data-mx]').click()
   assert mo.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   pg.set_viewport_size({'width':1440,'height':2400})
   pg.click('[data-calym]');assert pg.locator('#calYP').count()==1
   pg.click('[data-calym2="12"]');pg.wait_for_timeout(80);wk=pg.evaluate("()=>[...document.querySelectorAll('[data-calwk]')].map(b=>b.dataset.calwk).find(id=>id.startsWith('2026-12-')||id.slice(5,7)==='12')");pg.click(f'[data-calwk="{wk}"]' if wk else '[data-calwk]');assert pg.evaluate('calMon.endsWith("-12") || weekInfo(calWeek).m===12')
   pg.evaluate('()=>{calWeek=weekId();renderCal();}');assert pg.evaluate('calWeek===weekId()')
   assert not errs,errs
   print('ALL PASS b399: week list, no grid, no overflow, monthly summary, year-month picker, JS errors=0')
  b.close()
finally:srv.terminate()
