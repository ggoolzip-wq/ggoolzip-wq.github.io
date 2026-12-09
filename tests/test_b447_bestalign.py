# test_b447: 월간 요약 카드는 위→아래 BEST 캐릭터, WORST 캐릭터, BEST 아이템.
# b479에서 가로 나란히(줄 y 맞춤)를 세로 순서로 바꿈. 캐릭터 카드가 아이템 카드보다 크고, 아이템 개수가 있다.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/tmp/b447_bestalign'
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:500] if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
for f in ['index.html','prices.json']:
    if os.path.exists(os.path.join(ROOT,f)): shutil.copy(os.path.join(ROOT,f),site)
for d in ['data','ocr','fonts']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src,os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
SETUP="""()=>{
  const add=(id,days)=>{const [Y,M,D]=id.split('-').map(Number);const dt=new Date(Date.UTC(Y,M-1,D+days));const p=n=>String(n).padStart(2,'0');return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth()+1)}-${p(dt.getUTCDate())}`;};
  const d0=weekId(Date.now());
  S.characters=[
    {id:'c0',name:'아델',level:285,job:'아델',world:'스카니아',ocid:'x',accId:'',image:'',bosses:{seren:{enabled:true,diff:'hard',party:2}},weekly:{},monthly:{},auto:{}},
    {id:'c1',name:'라라',level:280,job:'라라',world:'스카니아',ocid:'y',accId:'',image:'',bosses:{seren:{enabled:true,diff:'hard',party:2}},weekly:{},monthly:{},auto:{}}
  ];
  S.activeId='c0';
  window.__demoR=[
    {day:d0,id:'c0',name:'아델',m:500000000,k:'',n:0,ap:false,bs:'스우(하드)',ts:0},
    {day:add(d0,1),id:'c1',name:'라라',m:100000000,k:'',n:0,ap:false,bs:'세렌(하드)',ts:0},
    {day:add(d0,1),id:'c1',name:'라라',m:200000000,k:'eye',n:3,ap:false,bs:'진힐라(하드)',ts:0}
  ];
  const orig=calRecs; calRecs=function(D){return orig(D).concat(window.__demoR);};
  calWeek=null; calMO=null; tab='cal'; renderCal();
  const w=weekInfo(calWeek||Date.now()); calMO={y:w.y,m:w.m}; calMonthRender();
}"""
MEAS="""()=>{
  const box=(sel)=>{const e=document.querySelector(sel); if(!e) return null; const r=e.getBoundingClientRect(); return {y:+r.y.toFixed(2), h:+r.height.toFixed(2), x:+r.x.toFixed(2), w:+r.width.toFixed(2)};};
  const yOf=sel=>{const e=document.querySelector(sel); return e?e.getBoundingClientRect().y:null;};
  const hOf=sel=>{const e=document.querySelector(sel); return e?e.getBoundingClientRect().height:0;};
  const text=document.querySelector('#calMonthModal')?.innerText||'';
  return {
    order:[yOf('.calms-bestc'), yOf('.calms-worst'), yOf('.calms-bi')],
    charH:hOf('.calms-bestc'), itemH:hOf('.calms-bi'),
    items:(document.querySelector('.calms-bestc .calms-items')||{}).textContent||'',
    worstItems:(document.querySelector('.calms-worst .calms-items')||{}).textContent||'',
    cnt:(document.querySelector('.calms-bi .calms-cnt')||{}).textContent||'',
    text, build:document.documentElement.dataset.build,
    overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth
  };
}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    for name,w,h in (('pc',1440,1100),('mo',390,844)):
        pg=b.new_page(viewport={'width':w,'height':h}, locale='ko-KR', timezone_id='Asia/Seoul')
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('typeof renderCal==="function"')
        pg.evaluate(SETUP); pg.wait_for_timeout(300)
        m=pg.evaluate(MEAS)
        print(name, {k:m[k] for k in m if k!='text'})
        ys=m['order']
        check(f'{name}: BEST·WORST·아이템 위→아래', ys[0] is not None and ys[1] is not None and ys[2] is not None and ys[0]<ys[1]<ys[2], ys)
        check(f'{name}: 캐릭터 카드가 아이템 카드보다 큼', m['charH']>m['itemH']+8, (m['charH'], m['itemH']))
        check(f'{name}: BEST 아이템 개수', '아이템' in m['items'] and '개' in m['items'], m['items'])
        check(f'{name}: WORST 아이템 개수', '아이템' in m['worstItems'], m['worstItems'])
        check(f'{name}: 아이템 회수 보조 텍스트', '회' in m['cnt'], m['cnt'])
        if name=='pc':
            pg.locator('#calMonthModal .calmsmd').screenshot(path=os.path.join(OUT,'02_월간요약_pc.png'))
        else:
            pg.locator('#calMonthModal .calmsmd').screenshot(path=os.path.join(OUT,'02_월간요약_mo.png'))
        pg.close()
    check('페이지 오류 없음', not errs, errs)
    b.close()
finally:
    srv.terminate()
print('RESULT','FAIL' if fails else 'OK', len(fails))
if fails: print('FAILS:', fails)
sys.exit(1 if fails else 0)
