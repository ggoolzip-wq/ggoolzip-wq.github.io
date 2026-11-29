# test_b364 (t677): 캘린더 상세 — 그 날 결정석은 한 줄 합계로 날짜 옆([아이콘] 결정석 N억), 결정석 개별 줄·시각 없음, 아이템 줄은 그대로, API 키 지운 캐릭터 제외.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
from _tutil import cal_goto_week
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out'); os.makedirs(OUT,exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:400] if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
for f in ['index.html','prices.json']: shutil.copy(os.path.join(ROOT,f),site)
for d in ['data','ocr']: shutil.copytree(os.path.join(ROOT,d),os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
SETUP="""()=>{ const all={}; for(const b of BOSSES) all[b.id]={enabled:true,party:1,diff:b.diffs.includes('hard')?'hard':b.diffs[0]}; const mk=(id,n,acc)=>({id,name:n,level:285,job:'',world:'스카니아',ocid:'',accId:acc,image:'',bosses:JSON.parse(JSON.stringify(all)),weekly:{},monthly:{},mdate:{},auto:{},drops:{},sync:{}});
  const T=s=>Date.parse(s+'+09:00');
  S.settings.accounts=[{id:'a1',key:''}]; const c0=mk('c0','트딕이',''), c1=mk('c1','지운캐','a1'), c2=mk('c2','부캐냥',''); S.characters=[c0,c1,c2];
  c0.weekly={lucid:true,will:true}; c0.wat={lucid:T('2026-10-30T21:10:00'),will:T('2026-11-02T22:40:00')}; c0.drops={'lucid|eye':1,'will|belt':1}; c0.drev={'lucid|eye':{m:31e8,a:31,p:1,i:'eye'}};
  c0.monthly={blackmage:S.period.week}; c0.mdate={blackmage:'2026-11-01'}; c0.mdrops={'blackmage|genesis':1};
  c2.weekly={seren:true}; c2.drops={'seren|book':1};  /* wat 없음 → 목요일 ≈ */
  c1.weekly={lucid:true}; c1.wat={lucid:T('2026-10-31T12:00:00')}; c1.drops={'lucid|cfe':1};
  S.history=[{week:'2026-10-15',perChar:[{id:'c0',name:'트딕이',bosses:['루시드(하드)','윌(하드)'],bvals:[5e8,6e8],items:{'lucid|terror':1}}]},
             {week:'2026-10-22',perChar:[{id:'c0',name:'트딕이',bosses:['선택받은 세렌(하드)'],bvals:[12e8],items:{'seren|sos':1},revs:{'seren|sos':{m:80e8,a:80,p:1,i:'sos'}}},{id:'c1',name:'지운캐',bosses:['루시드(하드)'],bvals:[5e8],items:{}}]}];
  S.monthHistory=[{month:'2026-10',perChar:[{id:'c0',name:'트딕이',bosses:['검은 마법사(하드)'],bvals:[90e8],mdates:['2026-10-11'],mweeks:['2026-10-08'],items:{'blackmage|genesis':1}}]}];
  S.activeId='c0'; save(); render(); }"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1600,'height':1150},locale='ko-KR',color_scheme='dark',timezone_id='Asia/Seoul'); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://open.api.nexon.com/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(800)
    pg.evaluate(SETUP); pg.locator('#tabs [data-tab=cal]').click(); pg.wait_for_timeout(300)
    cal_goto_week(pg,'2026-10-30', sel='2026-10-30'); pg.wait_for_timeout(300)
    pg.locator('#calDet').screenshot(path=os.path.join(OUT,os.environ.get('B364_SHOT','b364_day')+'.png'))
    if not os.environ.get('B364_SHOT'):
      for day in ['2026-10-30','2026-10-31','2026-10-22']:
        pg.evaluate("d=>{calWeek=weekInfo(d).id; calSel=d; calDef=1; renderCal();}",day); pg.wait_for_timeout(150)
        r=pg.evaluate("""d=>{ const R=calRecs(calLoad()).filter(r=>r.day===d&&!r.k), ids=new Set(activeIds()); const m=R.reduce((a,r)=>a+r.m,0);
          const box=[...document.querySelectorAll('#calDet .cald-metrics div')].find(e=>/결정석/.test(e.textContent));
          const el=document.querySelector('#calDet .calcry')||box;
          const rows=[...document.querySelectorAll('#calDet .cald-row .cald-name, #calDet .calml-day .calmr:not(.calmrh) .calmrn')].map(e=>e.textContent.trim());
          const txt=el?el.textContent.replace(/\s+/g,' ').trim():'';
          return {m, exp:m?calEok(m):'', txt, has:!!el, rows, foreign:R.some(r=>!ids.has(r.id))}; }""",day)
        if r['m']:
          check(f'{day}: 결정석 합계 = {r["exp"]}', r['exp'] in r['txt'].replace('≈','').replace(' ','') or r['exp'] in r['txt'], r)
          check(f'{day}: 결정석은 한 줄 합계로 표시', r['has'] and '결정석' in r['txt'], r)
        if day=='2026-10-31': check('2026-10-31: 키 지운 캐릭터(지운캐) 결정석만 있던 날 → 합계 없음', r['m']==0 and r['exp']=='' and '억' not in r['txt'], r)
        check(f'{day}: 결정석 개별 줄 없음', '결정석' not in r['rows'], r['rows'])
        check(f'{day}: API 키 지운 캐릭터 제외', not r['foreign'], r)
      # 이번 달 목록(날짜 칩)도 같은 규칙
      cal_goto_week(pg,'2026-10-30'); pg.locator('button.calsum').click(); pg.wait_for_timeout(200); pg.locator('[data-calmd="2026-10-30"]').click(); pg.wait_for_timeout(200)
      r=pg.evaluate("()=>({h:(document.querySelector('#calML .calmgh .calcry')||{}).textContent||'', rows:[...document.querySelectorAll('#calML .calmr:not(.calmrh) .calmrn')].map(e=>e.textContent.trim())})")
      check('주 목록: 날짜 머리에 결정석 합계, 개별 결정석 줄 없음', '결정석' in r['h'] and '결정석' not in r['rows'], r)
    check('페이지 오류 없음',not errs,errs)
    b.close()
finally:
  srv.terminate()
print('RESULT','FAIL' if fails else 'OK',len(fails)); sys.exit(1 if fails else 0)
