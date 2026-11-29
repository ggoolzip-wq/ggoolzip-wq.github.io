import ast,subprocess,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent));import _tutil
from playwright.sync_api import sync_playwright
m=ast.parse(Path('tests/test_b398_detail.py').read_text());fixture=next(ast.literal_eval(n.value) for n in m.body if isinstance(n,ast.Assign) and any(getattr(t,'id','')=='FIXTURE' for t in n.targets));port=_tutil.free_port();srv=_tutil.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox']);pg=b.new_page(viewport={'width':1440,'height':2000});pg.goto('https://bossmaple.pages.dev/' if '--live' in sys.argv else f'http://127.0.0.1:{port}');pg.evaluate(fixture);pg.evaluate("()=>{__rows.push({...__rows[2],id:'c2',name:'새벽마법사',n:2,m:1800000000});renderCal();}");pg.wait_for_timeout(200)
  assert pg.locator('.calwparty').count()==1 and pg.locator('.calwrecs').count()==1
  rec=pg.locator('.calwrecs').inner_text()
  assert '마력이 깃든 안대' in rec or '안대' in rec
  assert '억' in rec
  pg.locator('.calcard').screenshot(path='/workspace/maple-boss-tracker/b400_calendar_memo_top.png');mo=_tutil.as_mobile(b,pg,390,1000);mo.evaluate(fixture);mo.evaluate("()=>{__rows.push({...__rows[2],id:'c2',name:'새벽마법사',n:2,m:1800000000});renderCal();}");mo.wait_for_timeout(200);assert mo.evaluate('document.documentElement.scrollWidth<=innerWidth+1');print('PASS b400: week record list; item present; mobile no overflow');b.close()
finally:srv.terminate()
