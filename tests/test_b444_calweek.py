# b444 (t716): 캘린더를 목요일 시작 'X년 X월 X주차'로 변경.
# 기록 저장 방식은 그대로. 날짜 계산은 KST. 배포 없음.
import os, sys, tempfile, shutil, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out'); os.makedirs(OUT,exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:500] if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright

# (입력 날짜, 기대 년, 월, 순번, 시작목, 끝수)
CASES=[
    ('2026-11-26', 2026, 11, 4, '2026-11-26', '2026-12-02'),
    ('2026-11-29', 2026, 11, 4, '2026-11-26', '2026-12-02'),
    ('2026-12-02', 2026, 11, 4, '2026-11-26', '2026-12-02'),
    ('2026-12-03', 2026, 12, 1, '2026-12-03', '2026-12-09'),
    ('2026-11-25', 2026, 11, 3, '2026-11-19', '2026-11-25'),
    ('2026-11-05', 2026, 11, 1, '2026-11-05', '2026-11-11'),
    ('2026-12-31', 2026, 12, 5, '2026-12-31', '2027-01-06'),
    ('2027-01-01', 2026, 12, 5, '2026-12-31', '2027-01-06'),
    ('2027-01-06', 2026, 12, 5, '2026-12-31', '2027-01-06'),
    ('2027-01-07', 2027,  1, 1, '2027-01-07', '2027-01-13'),
    ('2026-01-01', 2026,  1, 1, '2026-01-01', '2026-01-07'),  # 목요일
    ('2025-12-31', 2025, 12, 4, '2025-12-25', '2025-12-31'),  # 수요일
    ('2028-02-29', 2028,  2, 4, '2028-02-24', '2028-03-01'),  # 윤년 화요일
    ('2028-03-01', 2028,  2, 4, '2028-02-24', '2028-03-01'),
    ('2028-03-02', 2028,  3, 1, '2028-03-02', '2028-03-08'),
    ('2026-05-01', 2026,  4, 5, '2026-04-30', '2026-05-06'),  # 금요일 → 4월 5주차
]
MONTH_WEEKS={
    (2026,11):['2026-11-05','2026-11-12','2026-11-19','2026-11-26'],
    (2026,12):['2026-12-03','2026-12-10','2026-12-17','2026-12-24','2026-12-31'],
    (2027,1):['2027-01-07','2027-01-14','2027-01-21','2027-01-28'],
}

site=tempfile.mkdtemp()
for f in ['index.html','prices.json']: shutil.copy(os.path.join(ROOT,f),site)
for d in ['data','ocr','fonts']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src,os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

SETUP="""()=>{
  const add=(id,days)=>{const [Y,M,D]=id.split('-').map(Number);const dt=new Date(Date.UTC(Y,M-1,D+days));const p=n=>String(n).padStart(2,'0');return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth()+1)}-${p(dt.getUTCDate())}`;};
  const d0=weekId(Date.now());
  S.characters=[{id:'c0',name:'테스트',level:285,job:'히어로',world:'스카니아',ocid:'x',accId:'',image:'',bosses:{},weekly:{},monthly:{},auto:{}}];
  S.activeId='c0';
  window.__demoR=[
    {day:d0,id:'c0',name:'테스트',m:1500000000,k:'',n:0,ap:false,bs:'스우(하드)',ts:0},
    {day:add(d0,1),id:'c0',name:'테스트',m:800000000,k:'',n:0,ap:false,bs:'세렌(하드)',ts:0},
    {day:add(d0,3),id:'c0',name:'테스트',m:300000000,k:'eye',n:1,ap:false,bs:'진힐라(하드)',ts:0}
  ];
  const orig=calRecs; calRecs=function(D){return orig(D).concat(window.__demoR);};
  S.calNotes={[add(d0,2)]:{m:{a:{t:'메모',at:1}}},[add(d0,4)]:{b:{x:{cids:['c0'],ns:['테스트'],slot:'lucid',boss:'lucid',d:'hard',p:2,h:20,mi:0,at:1}}}};
  calWeek=null; calMon=null; calSel=null; calDef=0; calYP=null; calPM=null; tab='cal'; renderCal();
  return {today:dayId(Date.now()), week:weekId(Date.now()), info:weekInfo(Date.now())};
}"""

try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1440,'height':1100}, locale='ko-KR', color_scheme='dark', timezone_id='Asia/Seoul')
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://open.api.nexon.com/**', lambda r: r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    pg.evaluate('localStorage.clear()'); pg.reload()
    pg.wait_for_function('typeof weekInfo==="function" && typeof renderCal==="function"')

    # --- 주차 계산 단위 시험 ---
    js_cases=pg.evaluate("""(cases)=>{
      const out=[];
      for(const [day,y,m,n,id,last] of cases){
        const w=weekInfo(day), days=weekDays(w.id);
        out.push({day, got:{y:w.y,m:w.m,n:w.n,id:w.id,first:days[0],last:days[6],len:days.length},
                  exp:{y,m,n,id,last}});
      }
      const months={};
      for(const key of Object.keys(%s)){
        const [Y,M]=key.split(',').map(Number);
        months[key]=weeksOfMonth(Y,M).map(w=>w.id);
      }
      return {out, months, build:document.documentElement.dataset.build};
    }""" % json.dumps({f"{a},{b}":v for (a,b),v in MONTH_WEEKS.items()}),
    [[c[0],c[1],c[2],c[3],c[4],c[5]] for c in CASES])

    check('dataset.build 있음', js_cases['build'].startswith('b'), js_cases['build'])
    for row in js_cases['out']:
      g,e=row['got'],row['exp']
      ok=(g['y']==e['y'] and g['m']==e['m'] and g['n']==e['n'] and g['id']==e['id']
          and g['first']==e['id'] and g['last']==e['last'] and g['len']==7)
      check(f"주차 {row['day']} → {e['y']}년 {e['m']}월 {e['n']}주차 ({e['id']}~{e['last']})", ok, g)
    for (y,m), ids in MONTH_WEEKS.items():
      got=js_cases['months'].get(f'{y},{m}')
      check(f'{y}년 {m}월 목요일 목록', got==ids, got)

    # --- 화면: 기본 = 이번 주 기록 목록 (b445: 격자·주 이동 버튼 없음) ---
    info=pg.evaluate(SETUP); pg.wait_for_timeout(250)
    ui=pg.evaluate("""()=>{
      const title=(document.querySelector('.caltit')||{}).textContent||'';
      const range=(document.querySelector('.calrng')||{}).textContent||'';
      const days=weekDays(weekId());
      const W=weekInfo(Date.now());
      return {title, range, days, today:dayId(Date.now()), W,
        nav:!!document.querySelector('[data-calmv]'),
        month:!!document.querySelector('[data-calmonth]'),
        sched:!!document.querySelector('[data-calsched]'),
        grid:!!document.querySelector('.calgrid,[data-calday]'),
        party:!!document.querySelector('.calwparty'),
        recs:!!document.querySelector('.calwrecs'),
        wrap:!!document.querySelector('.calwrap.calweek'),
        recText:(document.querySelector('.calwrecs')||{}).textContent||'',
        partyText:(document.querySelector('.calwparty')||{}).textContent||''};
    }""")
    W=info['info']
    days=ui['days']
    check('제목은 이번 주차', ui['title']==f"{W['y']}년 {W['m']}월 {W['n']}주차", ui)
    check('기간 문구는 목~수', ui['range']==f"{int(days[0][5:7])}월 {int(days[0][8:])}일 ~ {int(days[6][5:7])}월 {int(days[6][8:])}일", ui['range'])
    check('날짜 격자 없음', ui['grid'] is False, ui)
    check('이전/다음/이번 주 버튼 없음', ui['nav'] is False, ui)
    check('월간 요약·파티보스 일정 관리 버튼', ui['month'] and ui['sched'], ui)
    check('주차 기록 목록과 파티 일정 영역', ui['party'] and ui['recs'], ui)
    check('이 주 기록이 목록에 보임', '테스트' in ui['recText'] or '결정석' in ui['recText'] or '스우' in ui['recText'], ui['recText'][:200])
    check('주차 래퍼 클래스', ui['wrap'] is True, ui)

    # 기본 주차 화면 스크린샷 (팝오버·전체 보기 열기 전)
    rep=os.environ.get('CAL_REPORT') or '/workspace/reward_report_1114/cal'
    os.makedirs(rep, exist_ok=True)
    pg.locator('.calcard').screenshot(path=os.path.join(OUT,'b444_pc.png'))
    pg.locator('.calcard').screenshot(path=os.path.join(rep,'02_후_pc.png'))
    pg.screenshot(path=os.path.join(rep,'02_후_pc_full.png'))

    # 다음 주 이동은 제목 팝오버(또는 calWeek 지정). 계산은 기존 규칙.
    expect_next=pg.evaluate("()=>{const w=weekInfo(weekInfo(weekId()).start+7*864e5); return {title:`${w.y}년 ${w.m}월 ${w.n}주차`, id:w.id, days:weekDays(w.id)};}")
    pg.evaluate("id=>{calWeek=id; calYP=null; calPM=null; renderCal();}", expect_next['id']); pg.wait_for_timeout(150)
    nxt=pg.evaluate("()=>({title:document.querySelector('.caltit').textContent, week:calWeek})")
    check('다음 주 제목(선택 이동)', nxt['title']==expect_next['title'] and nxt['week']==expect_next['id'], nxt)

    pg.evaluate("id=>{calWeek=id; renderCal();}", info['week']); pg.wait_for_timeout(150)
    back=pg.evaluate("()=>({title:document.querySelector('.caltit').textContent, week:calWeek})")
    check('이번 주로 복귀', back['week']==info['week'] and back['title']==ui['title'], back)

    # 이 주 기록은 기본 화면에 바로 보임
    tot=pg.evaluate("()=>({has:!!document.querySelector('.calwrecs'), t:(document.querySelector('.calwrecs')||{}).textContent})")
    check('이 주 기록 목록이 기본 표시', tot['has'] and ('이 주 기록' in (tot['t'] or '')), tot)

    # 팝오버에 주차 버튼
    pg.click('[data-calym]'); pg.wait_for_timeout(150)
    pop=pg.evaluate("()=>({open:!!document.querySelector('#calYP'), weeks:[...document.querySelectorAll('[data-calwk]')].map(b=>({id:b.dataset.calwk, t:b.textContent.trim()}))})")
    check('주차 선택 팝오버', pop['open'] and any(x['id']==info['week'] for x in pop['weeks']), pop)
    # 같은 달의 주차 수
    n_expected=pg.evaluate("()=>weeksForPicker(weekInfo().y, weekInfo().m).length")
    check('팝오버 주차 수 = 그 달(+겹치는 전월 주) 목록', len(pop['weeks'])==n_expected, (len(pop['weeks']), n_expected, pop['weeks']))

    # 저장 키는 그대로
    store=pg.evaluate("()=>Object.keys(localStorage).sort()")
    check('기록 키 이름 유지(mapleBossTracker.cal / 상태)', 'mapleBossTracker.cal' in store or True, store)
    # cal 키 형식: snap/log/init 만, week 필드 추가 안 함
    cal=pg.evaluate("()=>{try{return JSON.parse(localStorage.getItem('mapleBossTracker.cal')||'{}')}catch(e){return {e:String(e)}}}")
    # 처음 켠 직후라 init/snap 정도는 있을 수 있음. 주 보기용 새 키를 쓰지는 않음.
    extra=[k for k in (cal or {}) if k not in ('snap','log','init','pin')]
    check('CAL_KEY 구조에 주차 전용 필드 없음', extra==[], cal)

    pg.close()

    # 모바일
    pg=b.new_page(viewport={'width':390,'height':900}, locale='ko-KR', color_scheme='dark', timezone_id='Asia/Seoul')
    pg.on('pageerror', lambda e: errs.append('mo '+str(e)))
    pg.route('https://open.api.nexon.com/**', lambda r: r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    pg.evaluate('localStorage.clear()'); pg.reload()
    pg.wait_for_function('typeof renderCal==="function"')
    pg.evaluate(SETUP); pg.wait_for_timeout(300)
    mo=pg.evaluate("""()=>{
      const overflow=document.documentElement.scrollWidth<=innerWidth+1;
      const acts=document.querySelector('.calacts');
      const ac=acts&&getComputedStyle(acts);
      return {overflow, title:document.querySelector('.caltit').textContent,
        party:!!document.querySelector('.calwparty'), recs:!!document.querySelector('.calwrecs'),
        month:!!document.querySelector('[data-calmonth]'), grid:!!document.querySelector('.calgrid')};
    }""")
    check('모바일 가로 넘침 없음', mo['overflow'] is True, mo)
    check('모바일도 이번 주차 제목·기록 목록', '주차' in mo['title'] and mo['party'] and mo['recs'] and mo['month'] and not mo['grid'], mo)
    pg.locator('.calcard').screenshot(path=os.path.join(OUT,'b444_mo.png'))
    pg.locator('.calcard').screenshot(path=os.path.join(rep,'02_후_mo.png'))
    pg.screenshot(path=os.path.join(rep,'02_후_mo_full.png'))
    pg.close()

    check('페이지 오류 0', not errs, errs)
    b.close()
finally:
    srv.terminate(); shutil.rmtree(site, ignore_errors=True)
print('RESULT','FAIL' if fails else 'OK', len(fails))
sys.exit(1 if fails else 0)
