# test_b455 (t734): zoom 제거, 피씨 모든 해상도·창모드가 2560×1440 셸(1760)을 실제 픽셀로 선명하게.
# 모바일 기기(터치·모바일 UA)만 기존 모바일 레이아웃.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out_b455')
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
  const zRaw=getComputedStyle(document.documentElement).zoom;
  const z=parseFloat(zRaw);
  const zoom=(Number.isFinite(z)&&z>0)?z:1;
  const g=(sel)=>{
    const el=document.querySelector(sel); if(!el) return null;
    const cs=getComputedStyle(el), r=el.getBoundingClientRect();
    const cols=cs.gridTemplateColumns;
    const tracks=cols && cols!=='none' ? cols.split(/\\s+(?![^()]*\\))/).filter(Boolean).length : 0;
    return {tracks, cols, pos:cs.position, w:Math.round(r.width), h:Math.round(r.height), x:Math.round(r.x)};
  };
  const vw=innerWidth;
  const sw=Math.max(document.documentElement.scrollWidth, vw);
  let vis=0;
  for(const el of document.querySelectorAll('header,main,nav.tabs,.hwrap,.bosslay,.rcol,.foot')){
    const r=el.getBoundingClientRect();
    if(r.width>1 && (r.right>sw+2||r.left<-2)) vis++;
  }
  let overlap=0;
  const boxes=[...document.querySelectorAll('nav.tabs button, .hbtn, .logo, .toolbar .pbtn, .toolbar .seg button')].map(e=>{
    const r=e.getBoundingClientRect(); return {e,x1:r.left,y1:r.top,x2:r.right,y2:r.bottom,w:r.width,h:r.height};
  }).filter(b=>b.w>2&&b.h>2);
  for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){
    const a=boxes[i], b=boxes[j];
    if(a.e.contains(b.e)||b.e.contains(a.e)) continue;
    const ox=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1), oy=Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1);
    if(ox>1 && oy>1) overlap++;
  }
  const main=g('main'), rcol=g('.rcol'), left=g('main > :first-child');
  return {
    build: document.documentElement.dataset.build,
    cls: document.documentElement.className,
    vw, sw, zoom, zoomRaw:zRaw,
    htmlFs: getComputedStyle(document.documentElement).fontSize,
    logoFs: document.querySelector('.logo')?getComputedStyle(document.querySelector('.logo')).fontSize:null,
    main, bosslay:g('.bosslay'), rcol, hwrap:g('.hwrap'), stats3:g('.stats.s3'),
    calmsbest:g('#calMonthModal .calms-best'),
    overflow: vis, overlap,
    mobileTabs: getComputedStyle(document.querySelector('nav.tabs')).display,
    bodyMin: getComputedStyle(document.body).minWidth
  };
}"""

PC_VIEWS=[('2560x1440',2560,1440),('1920x1080',1920,1080),('1440x900',1440,900),
          ('1280x720',1280,720),('960x800',960,800),('700x800',700,800)]

try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    def newpage(w,h, mobile=False):
        local_errs=[]
        kw=dict(viewport={'width':w,'height':h}, locale='ko-KR', color_scheme='dark', timezone_id='Asia/Seoul')
        if mobile:
            pass
        else:
            kw.update(is_mobile=False, has_touch=False)
        pg=b.new_page(**kw)
        pg.on('pageerror', lambda e: (errs.append(str(e)), local_errs.append(str(e))))
        pg.route('https://open.api.nexon.com/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('typeof render==="function" && typeof renderCal==="function"')
        pg.wait_for_timeout(250)
        return pg, local_errs

    layouts={}
    for name,w,h in PC_VIEWS:
        pg, local_errs=newpage(w,h, mobile=False)
        L=pg.evaluate(LAYOUT)
        layouts[name]=L
        check(f'{name} pageerror 0', not local_errs, local_errs)
        check(f'{name} build b455', str(L.get('build','')).startswith('b455'), L.get('build'))
        check(f'{name} html.is-pc', 'is-pc' in (L.get('cls') or '') and 'is-mobile' not in (L.get('cls') or ''), L.get('cls'))
        check(f'{name} zoom=1', abs((L.get('zoom') or 0)-1)<0.002, (L.get('zoom'), L.get('zoomRaw')))
        check(f'{name} 글자 15px', L.get('htmlFs')=='15px', L.get('htmlFs'))
        check(f'{name} main 2열', L['main'] and L['main']['tracks']==2, L['main'])
        check(f'{name} bosslay 2열', L['bosslay'] and L['bosslay']['tracks']==2, L['bosslay'])
        check(f'{name} 오른쪽 열 sticky', L['rcol'] and L['rcol']['pos']=='sticky', L['rcol'])
        check(f'{name} 문서 기준 가로 넘침 0', L['overflow']==0, L['overflow'])
        check(f'{name} 글자·버튼 겹침 0', L['overlap']==0, L['overlap'])
        if w>=1760:
            check(f'{name} 본문 1760', L['main'] and abs(L['main']['w']-1760)<=2, L.get('main'))
            check(f'{name} 머리 1760', L['hwrap'] and abs(L['hwrap']['w']-1760)<=2, L.get('hwrap'))
            check(f'{name} 오른쪽 열 400', L['rcol'] and abs(L['rcol']['w']-400)<=2, L.get('rcol'))
            check(f'{name} 여백={(w-1760)//2}', L['main'] and abs(L['main']['x']-(w-1760)//2)<=2, L['main'])
            check(f'{name} 가로스크롤 없음', L['sw']<=w+1, (L['sw'], w))
        elif w>=1280:
            check(f'{name} 본문=화면(유동)', L['main'] and abs(L['main']['w']-w)<=2, L.get('main'))
            check(f'{name} 가로스크롤 없음', L['sw']<=w+1, (L['sw'], w))
            check(f'{name} 오른쪽 열 400', L['rcol'] and abs(L['rcol']['w']-400)<=2, L.get('rcol'))
            check(f'{name} 캐릭터 열 320', '320px' in (L['main'].get('cols') or ''), L['main'])
        else:
            check(f'{name} 창모드 최소폭 1280', L['sw']>=1278, L['sw'])
            check(f'{name} 본문 1280', L['main'] and abs(L['main']['w']-1280)<=2, L.get('main'))
        if L.get('stats3'):
            check(f'{name} 통계 3열', L['stats3']['tracks']==3, L['stats3'])
        pg.evaluate(SETUP); pg.wait_for_timeout(150)
        if pg.locator('[data-calmonth]').count():
            pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
        Lm=pg.evaluate(LAYOUT)
        check(f'{name} 월간 요약 열림', pg.locator('#calMonthModal').count()==1)
        check(f'{name} 월간 BEST 2열', Lm.get('calmsbest') and Lm['calmsbest']['tracks']==2, Lm.get('calmsbest'))
        if pg.locator('#calMonthModal [data-mx]').count():
            pg.locator('#calMonthModal [data-mx]').click(); pg.wait_for_timeout(80)
        if pg.locator('[data-calsched]').count():
            pg.locator('[data-calsched]').click(); pg.wait_for_timeout(200)
        check(f'{name} 파티보스 일정 열림', pg.locator('#calSchedModal').count()==1)
        pg.close()

    ref=layouts['2560x1440']
    for name,w,h in PC_VIEWS:
        L=layouts[name]
        check(f'{name} 열 구조 = 2560', L['main']['tracks']==ref['main']['tracks'] and L['bosslay']['tracks']==ref['bosslay']['tracks'])
        if w>=1760:
            check(f'{name} 본문·오른쪽 열 폭 = 2560', abs(L['main']['w']-ref['main']['w'])<=2 and abs(L['rcol']['w']-ref['rcol']['w'])<=2, (L['main'], L['rcol'], ref['main'], ref['rcol']))
        else:
            # 유동 폭이어도 캐릭터:본문:오른쪽 열 비율은 2560과 같음
            def ratio(L):
                m=L['main']['w'] or 1; return (round(L['rcol']['w']/m,4),)
            check(f'{name} 오른쪽 열 폭 = 2560(400)', abs(L['rcol']['w']-ref['rcol']['w'])<=2, (L['rcol']['w'], ref['rcol']['w']))
        check(f'{name} 글자 크기 = 2560', L['htmlFs']==ref['htmlFs'] and L['logoFs']==ref['logoFs'], (L['htmlFs'], L['logoFs'], ref['htmlFs'], ref['logoFs']))

    # 모바일 기기
    pg, local_errs=newpage(390,844, mobile=True)
    L=pg.evaluate(LAYOUT)
    check('모바일 pageerror 0', not local_errs, local_errs)
    check('모바일 is-mobile', 'is-mobile' in (L.get('cls') or ''), L.get('cls'))
    check('모바일 zoom=1', abs((L.get('zoom') or 0)-1)<0.002, L.get('zoom'))
    check('모바일 main 1열', L['main'] and L['main']['tracks']==1, L['main'])
    check('모바일 bosslay 1열', L['bosslay'] and L['bosslay']['tracks']==1, L['bosslay'])
    check('모바일 탭 격자', L['mobileTabs']=='grid', L['mobileTabs'])
    check('모바일 rcol 일반 흐름', L['rcol'] and L['rcol']['pos']=='static', L['rcol'])
    check('모바일 가로 넘침 0', L['overflow']==0 and L['sw']<=390+1, (L['overflow'], L['sw']))
    pg.evaluate(SETUP); pg.wait_for_timeout(150)
    if pg.locator('[data-calmonth]').count():
        pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
    Lm=pg.evaluate(LAYOUT)
    check('모바일 월간 BEST 1열', Lm.get('calmsbest') and Lm['calmsbest']['tracks']==1, Lm.get('calmsbest'))
    pg.close()
    b.close()
finally:
    srv.terminate()

print('RESULT', 'FAIL' if fails else 'PASS', len(fails), 'failed')
if fails:
    print('FAILED:', *fails, sep='\n  ')
    sys.exit(1)
