# test_b345 (t649): 캘린더 탭 아이콘(SVG), 탭 열면 '이번 달 합계' 기본 선택, 아래 목록 항목 오른쪽 날짜·시간(정확 'M/D HH:MM', 추정 '≈M/D'), 열 정렬. cal_v3.png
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
    pg=b.new_page(viewport={'width':1600,'height':1150},locale='ko-KR',color_scheme='dark'); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://open.api.nexon.com/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(800)
    pg.evaluate(SETUP); pg.locator('#tabs [data-tab=cal]').click(); pg.wait_for_timeout(300)
    import re
    check('탭 버튼 SVG 아이콘(캘린더 앞)',pg.evaluate("()=>{const b=document.querySelector('#tabs [data-tab=cal]');const s=b.querySelector('svg.calico');return !!s && b.textContent.trim().startsWith('캘린더') && b.firstElementChild===s}"))
    check('탭 열면 이번 주 기본 표시',pg.evaluate("calWeek===weekId()") and '주차' in pg.locator('.caltit').inner_text())
    cal_goto_week(pg,'2026-10-30'); pg.wait_for_timeout(200); pg.locator('button.calsum').click(); pg.wait_for_timeout(200)
    pg.locator('[data-calmd="2026-10-30"]').click(); pg.wait_for_timeout(200)
    ts=pg.evaluate("()=>[...document.querySelectorAll('.calml .calmr:not(.calmrh) .calmrt')].map(e=>e.textContent.trim())")
    check('정확 시각 M/D HH:MM','10/30 21:10' in ts,ts)
    check('모든 날짜칸 형식',ts and all(re.fullmatch(r'\d{1,2}/\d{1,2} \d{2}:\d{2}|≈\d{1,2}/\d{1,2}',x) for x in ts),ts)
    cal_goto_week(pg,'2026-10-22'); pg.locator('button.calsum').click(); pg.wait_for_timeout(200)
    pg.locator('[data-calmd="2026-10-22"]').click(); pg.wait_for_timeout(200)
    ts2=pg.evaluate("()=>[...document.querySelectorAll('.calml .calmr:not(.calmrh) .calmrt')].map(e=>e.textContent.trim())")
    check('추정 날짜는 ≈M/D, 시간 없음',ts2 and all(re.fullmatch(r'≈\d{1,2}/\d{1,2}',x) for x in ts2),ts2)
    xs=pg.evaluate("()=>[...document.querySelectorAll('.calml .calmr')].map(r=>[...r.children].map(c=>Math.round(c.getBoundingClientRect().left)))")
    check('열 정렬 유지',all(x==xs[0] for x in xs),xs)
    cal_goto_week(pg,'2026-10-30', sel='2026-10-30'); pg.wait_for_timeout(200)
    dt=pg.evaluate("()=>[...document.querySelectorAll('#calDet .calmrt, #calDet .cald-meta, #calDet h3, #calDet')].map(e=>e.textContent).join(' ')")
    check('날짜 상세에도 그 날 기록','10월 30일' in dt and ('21:10' in dt or '억' in dt),dt)
    pg.locator('#tabs [data-tab=cal]').screenshot  # noop
    pg.evaluate("document.querySelector('#tabs [data-tab=char],#tabs button').click()"); pg.wait_for_timeout(150)
    pg.locator('#tabs [data-tab=cal]').click(); pg.wait_for_timeout(300)
    check('다시 열어도 기본 = 이번 주',pg.evaluate("calWeek===weekId()"))
    pg.locator('[data-calmd]').first.click() if pg.locator('[data-calmd]').count() else None; pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT,'cal_v3.png'),full_page=True)
    check('페이지 오류 없음',not errs,errs)
    b.close()
finally:
  srv.terminate()
print('RESULT','FAIL' if fails else 'OK',len(fails)); sys.exit(1 if fails else 0)
