# test_b451 (t729, t734 개정): 피씨 열·버튼 배치는 2560×1440 셸(1760)을 zoom 없이. 모바일은 그대로.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out_b451')
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:700] if d!='' else ''))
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
  return {today:dayId(Date.now()), week:weekId(Date.now())};
}"""

LAYOUT="""() => {
  const g=(sel)=>{
    const el=document.querySelector(sel); if(!el) return null;
    const cs=getComputedStyle(el), r=el.getBoundingClientRect();
    const cols=cs.gridTemplateColumns;
    const tracks=cols && cols!=='none' ? cols.split(/\\s+(?![^()]*\\))/).filter(Boolean).length : 0;
    return {display:cs.display, tracks, cols, pos:cs.position, w:Math.round(r.width), h:Math.round(r.height)};
  };
  const tb=[...document.querySelectorAll('.toolbar')].find(el=>el.querySelector('.prevall,#revAllBtn'));
  let toolbar=null;
  if(tb){
    const kids=[...tb.children].filter(el=>el.getBoundingClientRect().height>2 && (el.innerText||'').trim());
    const ys=[...new Set(kids.map(el=>Math.round(el.getBoundingClientRect().top)))];
    const r=tb.getBoundingClientRect();
    toolbar={h:Math.round(r.height), rows:ys.length, wrap:getComputedStyle(tb).flexWrap, w:Math.round(r.width)};
  }
  const vw=innerWidth;
  const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;
  const sw=Math.max(document.documentElement.scrollWidth, vw);
  let vis=0;
  for(const el of document.querySelectorAll('header,main,nav.tabs,.hwrap,.bosslay,.rcol,.foot')){
    const r=el.getBoundingClientRect();
    if(r.width>1 && (r.right>sw+2||r.left<-2)) vis++;
  }
  return {
    build: document.documentElement.dataset.build,
    vw, zoom:z,
    main:g('main'), bosslay:g('.bosslay'), rcol:g('.rcol'),
    hwrap:g('.hwrap'), stats3:g('.stats.s3'), calmsbest:g('#calMonthModal .calms-best'),
    calgrid:g('#calSchedModal .calgrid, #calSchedModal .calscgrid, .calschmd .calgrid, .calschmd .calscgrid'),
    toolbar,
    overflow: vis,
    mobileTabs: getComputedStyle(document.querySelector('nav.tabs')).display
  };
}"""

PC_VIEWS=[('1280x720',1280,720),('1440x900',1440,900),('1920x1080',1920,1080),('2560x1440',2560,1440)]

try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    def newpage(w,h):
        local_errs=[]
        pg=b.new_page(viewport={'width':w,'height':h}, locale='ko-KR', color_scheme='dark', timezone_id='Asia/Seoul')
        pg.on('pageerror', lambda e: (errs.append(str(e)), local_errs.append(str(e))))
        pg.route('https://open.api.nexon.com/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('typeof render==="function" && typeof renderCal==="function"')
        pg.wait_for_timeout(200)
        return pg, local_errs

    # --- 1920 reference on demo main ---
    layouts={}
    for name,w,h in PC_VIEWS+[('390x844',390,844)]:
        pg, local_errs=newpage(w,h)
        L=pg.evaluate(LAYOUT)
        layouts[name]=L
        check(f'{name} pageerror 0', not local_errs, local_errs)
        check(f'{name} dataset.build 있음', str(L.get('build','')).startswith('b'), L.get('build'))
        check(f'{name} 가로 넘침 0', L['overflow']<=1, L['overflow'])
        if name=='390x844':
            check('모바일 main 1열', L['main'] and L['main']['tracks']==1, L['main'])
            check('모바일 bosslay 1열', L['bosslay'] and L['bosslay']['tracks']==1, L['bosslay'])
            check('모바일 탭 격자', L['mobileTabs']=='grid', L['mobileTabs'])
            check('모바일 rcol 일반 흐름', L['rcol'] and L['rcol']['pos']=='static', L['rcol'])
            pg.screenshot(path=os.path.join(OUT,'모바일_메인.png'))
        else:
            check(f'{name} main 2열(캐릭터+본문)', L['main'] and L['main']['tracks']==2, L['main'])
            check(f'{name} bosslay 2열', L['bosslay'] and L['bosslay']['tracks']==2, L['bosslay'])
            check(f'{name} 오른쪽 열 비율=400/1760', L['rcol'] and L['main'] and abs(L['rcol']['w']/L['main']['w']-400/1760)<=0.015, (L.get('rcol'), L.get('main')))
            check(f'{name} 오른쪽 열 sticky', L['rcol'] and L['rcol']['pos']=='sticky', L['rcol'])
            if L.get('toolbar'):
                check(f'{name} 도구줄 nowrap', L['toolbar']['wrap']=='nowrap', L['toolbar'])
            if L.get('stats3'):
                check(f'{name} 통계 3열', L['stats3']['tracks']==3, L['stats3'])
            if name in ('1280x720','1920x1080','2560x1440'):
                pg.screenshot(path=os.path.join(OUT,f'{name}_메인.png'))
        # calendar + month + schedule
        pg.evaluate(SETUP)
        pg.wait_for_timeout(150)
        if pg.locator('[data-calmonth]').count():
            pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
        Lm=pg.evaluate(LAYOUT)
        check(f'{name} 월간 요약 열림', pg.locator('#calMonthModal').count()==1)
        if name=='390x844':
            check('모바일 월간 BEST 1열', Lm.get('calmsbest') and Lm['calmsbest']['tracks']==1, Lm.get('calmsbest'))
        else:
            check(f'{name} 월간 BEST 2열', Lm.get('calmsbest') and Lm['calmsbest']['tracks']==2, Lm.get('calmsbest'))
        if name in ('1280x720','1920x1080','2560x1440') and pg.locator('#calMonthModal .modal').count():
            pg.locator('#calMonthModal .modal').screenshot(path=os.path.join(OUT,f'{name}_월간요약.png'))
        if pg.locator('#calMonthModal [data-mx]').count():
            pg.locator('#calMonthModal [data-mx]').click(); pg.wait_for_timeout(80)
        if pg.locator('[data-calsched]').count():
            pg.locator('[data-calsched]').click(); pg.wait_for_timeout(200)
        check(f'{name} 파티보스 일정 열림', pg.locator('#calSchedModal').count()==1)
        if name in ('1280x720','1920x1080','2560x1440') and pg.locator('#calSchedModal .modal').count():
            pg.locator('#calSchedModal .modal').screenshot(path=os.path.join(OUT,f'{name}_파티일정.png'))
        pg.close()

    ref=layouts['1920x1080']
    for name,_,_ in PC_VIEWS:
        L=layouts[name]
        check(f'{name} main 열 수 = 1920', L['main']['tracks']==ref['main']['tracks'])
        check(f'{name} bosslay 열 수 = 1920', L['bosslay']['tracks']==ref['bosslay']['tracks'])
        check(f'{name} rcol 위치 = 2560 기준', L['rcol']['pos']==ref['rcol']['pos'])
        # 보이는 폭은 배율만큼 줄고, 레이아웃 비율은 2560과 같음
        check(f'{name} 오른쪽 열 비율 = 2560 기준', L['rcol'] and ref['rcol'] and L['main'] and ref['main'] and abs(L['rcol']['w']/L['main']['w']-ref['rcol']['w']/ref['main']['w'])<=0.015, (L.get('rcol'), ref.get('rcol')))
        # 2400 이상만 본문/뷰포트=0.6875(2560 기준). 그보다 좁으면 글씨 하한 15로 본문 1650이라 비율이 달라진다.
        vw=L.get('vw') or 0
        ref2560=layouts['2560x1440']
        if vw>=2400 and L.get('main') and ref2560.get('main') and ref2560.get('vw'):
            check(f'{name} 본문/뷰포트 비율 = 2560', abs(L['main']['w']/L['vw']-ref2560['main']['w']/ref2560['vw'])<=0.01, (L['main']['w']/L['vw'], ref2560['main']['w']/ref2560['vw']))

    check('2560 배율 1', abs((layouts['2560x1440'].get('zoom') or 1)-1)<0.001, layouts['2560x1440'].get('zoom'))

    b.close()
finally:
    pass

print('RESULT', 'FAIL' if fails else 'PASS', len(fails), 'failed')
if fails:
    print('FAILED:', *fails, sep='\n  ')
    sys.exit(1)
