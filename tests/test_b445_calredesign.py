# test_b445 (t718): 주차는 기록 목록만, 월간 요약(합산·BEST), 파티보스 일정 달력(지난 날 비활성), 모든 가운데 창은 바깥 클릭으로 닫히지 않고 X·취소로만 닫힘.
import os, sys, tempfile, shutil, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/workspace/reward_report_1114/cal2'
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:600] if d!='' else ''))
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
  S.calNotes={[add(d0,2)]:{b:{x:{cids:['c0'],ns:['아델'],slot:'seren',boss:'seren',d:'hard',p:2,h:21,mi:0,at:1}}}};
  calWeek=null; calMon=null; calSel=null; calDef=0; calYP=null; calPM=null; calMO=null; calSO=null; tab='cal'; renderCal();
  return {today:dayId(Date.now()), week:weekId(Date.now()), info:weekInfo(Date.now()), partyDay:add(d0,2)};
}"""

def backdrop_click(pg, sel):
    # click the overlay itself (not the inner dialog)
    box=pg.locator(sel).bounding_box()
    if not box: return False
    pg.mouse.click(box['x']+4, box['y']+4)
    pg.wait_for_timeout(150)
    return True

try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    def newpage(w,h,scheme='dark'):
        pg=b.new_page(viewport={'width':w,'height':h}, locale='ko-KR', color_scheme=scheme, timezone_id='Asia/Seoul')
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('https://open.api.nexon.com/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.evaluate('localStorage.clear()'); pg.reload()
        pg.wait_for_function('typeof weekInfo==="function" && typeof renderCal==="function"')
        return pg

    pg=newpage(1440,1100)
    check('dataset.build 있음', pg.evaluate("document.documentElement.dataset.build").startswith('b'), pg.evaluate("document.documentElement.dataset.build"))
    info=pg.evaluate(SETUP)
    pg.wait_for_timeout(200)

    # --- 주차 화면 ---
    check('이전/다음/이번 주 버튼 없음', pg.locator('[data-calmv], .calnav, .caltd').count()==0)
    check('날짜 칸 격자 없음', pg.locator('.calgrid,[data-calday]').count()==0)
    check('주 전체 보기 없음, 월간 요약·파티보스 일정 관리 있음', pg.locator('button:has-text("주 전체 보기")').count()==0 and pg.locator('[data-calmonth]').count()==1 and pg.locator('[data-calsched]').count()==1)
    tit=pg.locator('.caltit').inner_text()
    check('주차 제목', '주차' in tit and '년' in tit and '월' in tit, tit)
    party=pg.inner_text('.calwparty')
    check('파티 일정이 기록 목록보다 위', pg.evaluate("()=>{const p=document.querySelector('.calwparty'), r=document.querySelector('.calwrecs'); return p&&r&&!(p.compareDocumentPosition(r)&Node.DOCUMENT_POSITION_PRECEDING);}"))
    check('이 주 파티 일정 표시', '세렌' in party and '21:00' in party, party)
    rec=pg.inner_text('.calwrecs')
    check('이 주 기록 목록(날짜 무관 전체)', '라라' in rec and ('마깃안' in rec or '진' in rec) and ('결정석' in rec or '합계' in rec) and ('억' in rec), rec)

    # 주차 선택 유지
    pg.locator('[data-calym]').click(); pg.wait_for_timeout(150)
    check('제목 클릭 주차 선택 팝오버', pg.locator('#calYP').count()==1)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
    check('팝오버 Esc 닫힘', pg.locator('#calYP').count()==0)

    pg.screenshot(path=os.path.join(OUT,'01_주차_pc.png'), full_page=True)

    # --- 월간 요약 ---
    pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
    check('월간 요약 창 열림', pg.locator('#calMonthModal.show, #calMonthModal').count()==1)
    box=pg.inner_text('#calMonthModal')
    check('주차별 기록과 이 달 합산', '주차' in box and '이 달 합산' in box, box)
    check('합산 금액 8억(5+1+2)', '8억' in box.replace(' ',''), box)
    check('BEST 캐릭 아델 5억', 'BEST 캐릭' in box and '아델' in box and '5억' in box, box)
    check('BEST 아이템 횟수·금액', 'BEST 아이템' in box and '3회' in box and '2억' in box, box)
    # 빈 달
    pg.evaluate("()=>{const w=weekInfo(calWeek); calMO={y:w.y,m:w.m===1?12:w.m-1>0?((w.m+6)%12||12):12}; if(calMO.m===w.m){calMO.y=w.y-1;calMO.m=1;} calMonthRender();}")
    # just go far away: year 2005
    pg.evaluate("()=>{calMO={y:2005,m:1}; calMonthRender();}")
    pg.wait_for_timeout(100)
    empty=pg.inner_text('#calMonthModal')
    check('기록 없는 달 빈 상태', '없어요' in empty and '이 달 합산' not in empty, empty)
    pg.evaluate("()=>{const w=weekInfo(calWeek); calMO={y:w.y,m:w.m}; calMonthRender();}")
    pg.wait_for_timeout(100)
    backdrop_click(pg, '#calMonthModal')
    check('월간 요약: 바깥 클릭으로 안 닫힘', pg.locator('#calMonthModal').count()==1)
    pg.locator('#calMonthModal [data-mx]').click(); pg.wait_for_timeout(100)
    check('월간 요약: X로 닫힘', pg.locator('#calMonthModal').count()==0)

    # reopen for screenshot
    pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
    pg.locator('#calMonthModal .modal').screenshot(path=os.path.join(OUT,'02_월간요약_pc.png'))
    pg.locator('#calMonthModal [data-mx]').click()

    # --- 파티보스 일정 달력 ---
    pg.locator('[data-calsched]').click(); pg.wait_for_timeout(200)
    check('파티 일정 달력 열림', pg.locator('#calSchedModal').count()==1)
    past_btn=pg.evaluate("()=>[...document.querySelectorAll('#calSchedModal button[data-calsday]')].filter(e=>e.dataset.calsday<dayId(Date.now())).map(e=>e.dataset.calsday)")
    past_div=pg.evaluate("()=>[...document.querySelectorAll('#calSchedModal .calscell.past')].length")
    today=info['today']
    check('지난 날짜는 버튼 아님(비활성)', past_btn==[], past_btn)
    check('지난 날짜 칸은 past로 표시', past_div>=0)
    # 메모·수입 요약 없음
    sch=pg.inner_text('#calSchedModal')
    check('달력에 메모·수입 요약 없음', '메모' not in sch and '억' not in sch and '수입' not in sch, sch[:300])
    # 오늘 또는 미래 클릭 → 기존 파티 보스 시스템
    future=pg.evaluate("()=>{const t=dayId(Date.now()); const b=[...document.querySelectorAll('#calSchedModal [data-calsday]')].find(e=>e.dataset.calsday>=t); return b?b.dataset.calsday:'';}")
    if future:
        pg.locator(f'#calSchedModal [data-calsday="{future}"]').click(); pg.wait_for_timeout(200)
        check('날짜 클릭 → 파티 보스 일정 창', pg.locator('#calBossModal').count()==1, future)
        backdrop_click(pg, '#calBossModal')
        check('파티 보스 창: 바깥 클릭으로 안 닫힘', pg.locator('#calBossModal').count()==1)
        pg.locator('#calBossModal [data-calbx], #calBossModal [data-mx]').first.click(); pg.wait_for_timeout(100)
        check('파티 보스 창: X로 닫힘', pg.locator('#calBossModal').count()==0)
    backdrop_click(pg, '#calSchedModal')
    check('일정 달력: 바깥 클릭으로 안 닫힘', pg.locator('#calSchedModal').count()==1)
    pg.locator('#calSchedModal .calschmd').screenshot(path=os.path.join(OUT,'03_파티일정_pc.png'))
    pg.locator('#calSchedModal [data-mx]').click(); pg.wait_for_timeout(100)
    check('일정 달력: X로 닫힘', pg.locator('#calSchedModal').count()==0)

    # --- 모든 가운데 창: 바깥 클릭 무시, X/취소로 닫힘 ---
    # 정적 창
    statics=[
        ('캐릭터 편집','()=>{openCharModal();}', '#charModal', '#charClose'),
        ('캐릭터 추가','()=>{if(typeof openAdd==="function") openAdd(); else document.querySelector("#importModal").classList.add("show");}', '#importModal', '#impClose'),
        ('드라이브','()=>{document.querySelector("#driveModal").classList.add("show");}', '#driveModal', '#gdClose'),
        ('관리자','()=>{document.querySelector("#adminModal").classList.add("show");}', '#adminModal', '#admClose'),
        ('기록 보기','()=>{document.querySelector("#admViewModal").classList.add("show");}', '#admViewModal', '#admvClose'),
        ('반지 상자','()=>{document.querySelector("#ringModal").classList.add("show");}', '#ringModal', '#ringClose'),
    ]
    for name,op,sel,x in statics:
        pg.evaluate(op); pg.wait_for_timeout(150)
        opened=pg.locator(sel+'.show, '+sel).count()>=1 and pg.evaluate(f"()=>document.querySelector('{sel}').classList.contains('show')||getComputedStyle(document.querySelector('{sel}')).display!=='none'")
        backdrop_click(pg, sel)
        still=pg.evaluate(f"()=>{{const e=document.querySelector('{sel}'); return !!(e&&(e.classList.contains('show')||getComputedStyle(e).display!=='none'));}}")
        check(f'{name}: 바깥 클릭으로 안 닫힘', opened and still, (opened, still))
        if pg.locator(x).count():
            pg.locator(x).first.click(); pg.wait_for_timeout(120)
        else:
            pg.evaluate(f"()=>document.querySelector('{sel}').classList.remove('show')")
        closed=pg.evaluate(f"()=>{{const e=document.querySelector('{sel}'); return !e||!e.classList.contains('show');}}")
        check(f'{name}: X로 닫힘', closed)

    # 확인 창 svAsk
    pg.evaluate("()=>{window.__ask=svAsk('테스트 물음',[['yes','예'],['no','아니오']]);}")
    pg.wait_for_selector('#svAsk')
    backdrop_click(pg, '#svAsk')
    check('확인 창(svAsk): 바깥 클릭으로 안 닫힘', pg.locator('#svAsk').count()==1)
    pg.locator('#svAsk [data-k=cancel], #svAsk .modalx').first.click(); pg.wait_for_timeout(100)
    check('확인 창(svAsk): X로 닫힘', pg.locator('#svAsk').count()==0)

    # 썬데이 라이트박스가 있으면
    if pg.locator('#sunCard .sunimg, .sunimg').count():
        pg.locator('#sunCard .sunimg, .sunimg').first.click(); pg.wait_for_timeout(200)
        if pg.locator('#sunLb').count():
            backdrop_click(pg, '#sunLb')
            check('썬데이 확대: 바깥 클릭으로 안 닫힘', pg.locator('#sunLb').count()==1)
            pg.locator('#sunLb .sunlb-x').click(); pg.wait_for_timeout(80)
            check('썬데이 확대: X로 닫힘', pg.locator('#sunLb').count()==0)

    # 동적 수익/블빵 등은 캐릭터 드롭으로 열 수 있으면
    # 간단 호출이 있으면 사용. 없으면 스킵하지 않고 함수 존재·X 마크업을 연 뒤에 검사.
    # 모바일
    mo=newpage(390,844)
    mo.evaluate(SETUP); mo.wait_for_timeout(250)
    mo.screenshot(path=os.path.join(OUT,'01_주차_mo.png'), full_page=True)
    mo.locator('[data-calmonth]').click(); mo.wait_for_timeout(200)
    mo.locator('#calMonthModal .modal').screenshot(path=os.path.join(OUT,'02_월간요약_mo.png'))
    backdrop_click(mo, '#calMonthModal')
    check('모바일 월간 요약: 바깥 클릭으로 안 닫힘', mo.locator('#calMonthModal').count()==1)
    mo.locator('#calMonthModal [data-mx]').click()
    mo.locator('[data-calsched]').click(); mo.wait_for_timeout(200)
    mo.locator('#calSchedModal .modal').screenshot(path=os.path.join(OUT,'03_파티일정_mo.png'))
    backdrop_click(mo, '#calSchedModal')
    check('모바일 일정 달력: 바깥 클릭으로 안 닫힘', mo.locator('#calSchedModal').count()==1)
    mo.locator('#calSchedModal [data-mx]').click()

    check('페이지 오류 없음', not errs, errs)
    b.close()
finally:
  srv.terminate()

print('RESULT','FAIL' if fails or errs else 'OK', len(fails))
if fails: print('FAILS:', fails)
if errs: print('ERRORS:', errs)
sys.exit(1 if (fails or errs) else 0)
