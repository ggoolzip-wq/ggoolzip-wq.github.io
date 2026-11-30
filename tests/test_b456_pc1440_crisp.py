# test_b456 (t738): zoom/transform 없이 피씨 모든 해상도·창모드가 2560×1440 배치 비율을
# 네이티브 rem(html font-size = 100vw/160)으로 선명하게. 모바일 기기는 기존과 동일.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out_b456')
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:800] if d!='' else ''))
    if not c: fails.append(n)

from playwright.sync_api import sync_playwright

site=tempfile.mkdtemp()
for f in ['index.html','prices.json']:
    if os.path.exists(os.path.join(ROOT,f)): shutil.copy(os.path.join(ROOT,f),site)
for d in ['data','ocr','fonts']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src,os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

MOBILE_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'

LAYOUT="""() => {
  const html=document.documentElement, body=document.body;
  const zRaw=getComputedStyle(html).zoom;
  const z=parseFloat(zRaw);
  const zoom=(Number.isFinite(z)&&z>0)?z:1;
  const g=(sel)=>{
    const el=document.querySelector(sel); if(!el) return null;
    const cs=getComputedStyle(el), r=el.getBoundingClientRect();
    const cols=cs.gridTemplateColumns;
    const tracks=cols && cols!=='none' ? cols.split(/\\s+(?![^()]*\\))/).filter(Boolean).length : 0;
    const parts=(cols && cols!=='none') ? cols.split(/\\s+(?![^()]*\\))/).filter(Boolean).map(s=>parseFloat(s)).filter(n=>Number.isFinite(n)) : [];
    return {tracks, cols, parts, pos:cs.position, w:r.width, h:r.height, x:r.x, y:r.y,
            tf:cs.transform, zoom:cs.zoom};
  };
  const vw=innerWidth, vh=innerHeight;
  const sw=Math.max(html.scrollWidth, body.scrollWidth, vw);
  const sh=Math.max(html.scrollHeight, body.scrollHeight);
  const cw=html.clientWidth;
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
  const cropH=vw*1440/2560;
  let bossVis=0, bossCrop=0, bossH=[];
  for(const el of document.querySelectorAll('.boss, .bosslay .brow, .blist .boss, main .boss')){
    const r=el.getBoundingClientRect();
    if(r.height<2||r.width<2) continue;
    bossH.push(Math.round(r.height*10)/10);
    if(r.bottom>0 && r.top<vh) bossVis++;
    if(r.bottom>0 && r.top<cropH) bossCrop++;
  }
  const left=document.querySelector('main > :first-child');
  const mid=document.querySelector('.bosslay > :first-child, .blist, .blwrap');
  return {
    build: html.dataset.build,
    cls: html.className,
    vw, vh, sw, sh, cw,
    zoom, zoomRaw:zRaw,
    htmlTf:getComputedStyle(html).transform,
    bodyTf:getComputedStyle(body).transform,
    htmlFs: getComputedStyle(html).fontSize,
    bodyFs: getComputedStyle(body).fontSize,
    logoFs: document.querySelector('.logo')?getComputedStyle(document.querySelector('.logo')).fontSize:null,
    main:g('main'), bosslay:g('.bosslay'), rcol:g('.rcol'), hwrap:g('.hwrap'),
    left: left? {w:left.getBoundingClientRect().width, x:left.getBoundingClientRect().x}:null,
    mid: mid? {w:mid.getBoundingClientRect().width}:null,
    stats3:g('.stats.s3'),
    calmsbest:g('#calMonthModal .calms-best'),
    overflow: vis, overlap,
    mobileTabs: getComputedStyle(document.querySelector('nav.tabs')).display,
    bodyMin: getComputedStyle(body).minWidth,
    bossVis, bossCrop, bossH: bossH.slice(0,8),
    borderSample: (()=>{ const el=document.querySelector('.card'); if(!el) return null;
      return getComputedStyle(el).borderTopWidth; })()
  };
}"""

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

PC_VIEWS=[('2560x1440',2560,1440),('1920x1080',1920,1080),('1440x900',1440,900),
          ('1280x720',1280,720),('700x800',700,800)]
RATIO=1760/2560  # 0.6875

try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    def newpage(w,h, mobile=False):
        local_errs=[]
        kw=dict(viewport={'width':w,'height':h}, locale='ko-KR', color_scheme='dark', timezone_id='Asia/Seoul')
        if mobile:
            kw.update(is_mobile=True, has_touch=True, user_agent=MOBILE_UA)
        else:
            kw.update(is_mobile=False, has_touch=False)
        pg=b.new_page(**kw)
        pg.on('pageerror', lambda e: (errs.append(str(e)), local_errs.append(str(e))))
        pg.route('https://open.api.nexon.com/**', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('typeof render==="function" && typeof renderCal==="function"')
        pg.wait_for_timeout(300)
        return pg, local_errs

    layouts={}
    for name,w,h in PC_VIEWS:
        pg, local_errs=newpage(w,h, mobile=False)
        L=pg.evaluate(LAYOUT)
        layouts[name]=L
        expect_fs=max(11, min(16, max(w/160.0, min(12.0, (w-24)/110.0))))
        html_fs=float(str(L.get('htmlFs') or '0').replace('px',''))
        check(f'{name} pageerror 0', not local_errs, local_errs)
        check(f'{name} build b45x+', str(L.get('build','')).startswith('b45'), L.get('build'))
        check(f'{name} html.is-pc', 'is-pc' in (L.get('cls') or '') and 'is-mobile' not in (L.get('cls') or ''), L.get('cls'))
        check(f'{name} zoom===1', abs((L.get('zoom') or 0)-1)<0.002, (L.get('zoom'), L.get('zoomRaw')))
        check(f'{name} html transform none', L.get('htmlTf') in (None,'none'), L.get('htmlTf'))
        check(f'{name} body transform none', L.get('bodyTf') in (None,'none'), L.get('bodyTf'))
        check(f'{name} main transform none', not L.get('main') or L['main']['tf'] in (None,'none'), L.get('main'))
        check(f'{name} 루트 font-size={expect_fs:g}px', abs(html_fs-expect_fs)<0.05, (L.get('htmlFs'), expect_fs))
        check(f'{name} main 2열', L['main'] and L['main']['tracks']==2, L['main'])
        check(f'{name} bosslay 2열', L['bosslay'] and L['bosslay']['tracks']==2, L['bosslay'])
        check(f'{name} 오른쪽 열 sticky', L['rcol'] and L['rcol']['pos']=='sticky', L['rcol'])
        check(f'{name} 문서 기준 가로 넘침 0', L['overflow']==0, L['overflow'])
        check(f'{name} 글자·버튼 겹침 0', L['overlap']==0, L['overlap'])
        expect_fs=max(11, min(16, max(w/160.0, min(12.0, (w-24)/110.0))))
        html_fs=float(str(L.get('htmlFs') or '0').replace('px',''))
        # 위에서 이미 루트 font-size를 expect_fs로 검사하지만, 창모드 하한 정책을 분명히 둔다.
        if w>=1920:
            check(f'{name} 가로스크롤 0', L['sw']<=L['cw']+1 and L['sw']<=w+1, (L['sw'], L['cw'], w))
            if L.get('main') and L['main']['w']:
                ratio=L['main']['w']/w
                check(f'{name} 본문/뷰포트={RATIO}±1%', abs(ratio-RATIO)<=0.01, (ratio, L['main']['w'], w))
            if L.get('hwrap') and L['hwrap']['w']:
                check(f'{name} 머리/뷰포트={RATIO}±1%', abs(L['hwrap']['w']/w-RATIO)<=0.01, (L['hwrap']['w'], w))
        elif w>=1234:
            check(f'{name} 가로스크롤 0', L['sw']<=L['cw']+1 and L['sw']<=w+1, (L['sw'], L['cw'], w))
            check(f'{name} 본문=110rem', L['main'] and abs(L['main']['w']-110*html_fs)<=2, (L.get('main'), html_fs))
        else:
            check(f'{name} 루트 >=11px', html_fs>=11-0.05, L.get('htmlFs'))
            check(f'{name} 본문 110rem·가로 스크롤', L['main'] and abs(L['main']['w']-110*html_fs)<=2 and L['sw']>w+10, (L.get('main'), L['sw'], w, html_fs))
        if L.get('left') and L.get('main') and L['main']['w']:
            check(f'{name} 왼쪽열/본문=320/1760±1.5%', abs(L['left']['w']/L['main']['w']-320/1760)<=0.015, (L['left']['w'], L['main']['w']))
        if L.get('rcol') and L.get('main') and L['main']['w']:
            check(f'{name} 오른쪽열/본문=400/1760±1.5%', abs(L['rcol']['w']/L['main']['w']-400/1760)<=0.015, (L['rcol']['w'], L['main']['w']))
        if L.get('stats3'):
            check(f'{name} 통계 3열', L['stats3']['tracks']==3, L['stats3'])
        if L.get('borderSample'):
            check(f'{name} 카드 테두리 1px 유지', L['borderSample']=='1px', L['borderSample'])
        pg.screenshot(path=os.path.join(OUT, f'pc_{name}.png'), full_page=False)
        pg.evaluate(SETUP); pg.wait_for_timeout(150)
        if pg.locator('[data-calmonth]').count():
            pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
        Lm=pg.evaluate(LAYOUT)
        check(f'{name} 월간 요약 열림', pg.locator('#calMonthModal').count()==1)
        if Lm.get('calmsbest'):
            check(f'{name} 월간 BEST 2열', Lm['calmsbest']['tracks']==2, Lm.get('calmsbest'))
        if pg.locator('#calMonthModal [data-mx]').count():
            pg.locator('#calMonthModal [data-mx]').click(); pg.wait_for_timeout(80)
        if pg.locator('[data-calsched]').count():
            pg.locator('[data-calsched]').click(); pg.wait_for_timeout(200)
        check(f'{name} 파티보스 일정 열림', pg.locator('#calSchedModal').count()==1)
        # 다른 탭·오버레이가 깨지지 않는지
        if pg.locator('#calSchedModal [data-cx], #calSchedModal .mclose, #calSchedModal [data-mx]').count():
            pg.locator('#calSchedModal [data-cx], #calSchedModal .mclose, #calSchedModal [data-mx]').first.click()
            pg.wait_for_timeout(80)
        for tab_sel, tab_name in [('button[data-tab="auto"], [data-tab="ar"]', '자동기록'),
                                  ('button[data-tab="rev"], button[data-tab="profit"]', '수익'),
                                  ('button[data-tab="epic"]', '에픽빔')]:
            loc=pg.locator(tab_sel)
            if loc.count():
                loc.first.click(); pg.wait_for_timeout(200)
                Lt=pg.evaluate(LAYOUT)
                if w>=1234:
                    check(f'{name} {tab_name} 가로스크롤 0', Lt['sw']<=w+1, (tab_name, Lt['sw'], w))
                else:
                    check(f'{name} {tab_name} 가로 스크롤 유지', Lt['sw']>w+10, (tab_name, Lt['sw'], w))
                check(f'{name} {tab_name} pageerror 0', not local_errs, local_errs)
        pg.close()

    ref=layouts['2560x1440']
    for name,w,h in PC_VIEWS:
        L=layouts[name]
        check(f'{name} 열 구조 = 2560', L['main']['tracks']==ref['main']['tracks'] and L['bosslay']['tracks']==ref['bosslay']['tracks'])
        if w>=1920 and ref['main']['w'] and L['main']['w']:
            check(f'{name} 본문비율 = 2560', abs(L['main']['w']/w - ref['main']['w']/ref['vw'])<=0.01,
                  (L['main']['w']/w, ref['main']['w']/ref['vw']))
        if ref['rcol'] and L['rcol'] and ref['main']['w'] and L['main']['w']:
            check(f'{name} 우열비율 = 2560', abs(L['rcol']['w']/L['main']['w'] - ref['rcol']['w']/ref['main']['w'])<=0.015,
                  (L['rcol']['w']/L['main']['w'], ref['rcol']['w']/ref['main']['w']))
        if ref['left'] and L['left'] and ref['main']['w'] and L['main']['w']:
            check(f'{name} 좌열비율 = 2560', abs(L['left']['w']/L['main']['w'] - ref['left']['w']/ref['main']['w'])<=0.015,
                  (L['left']['w']/L['main']['w'], ref['left']['w']/ref['main']['w']))
        # 16:9 화면은 한 화면에 보이는 보스 행 수가 같아야 함. 세로가 더 긴 창은 16:9 크롭 기준.
        # b457: 1920 이상은 글씨 배율이 2560과 같아 한 화면 행 수가 같다.
        # 창모드(<1920)는 글씨를 키우므로 행이 더 크고, 한 화면에 보이는 줄 수는 줄어드는 것이 정상.
        if w>=1920:
            if abs(h/w - 1440/2560)<0.02 and ref['bossVis'] and L['bossVis']:
                check(f'{name} 보스 행 수 ≈ 2560', abs(L['bossVis']-ref['bossVis'])<=2, (L['bossVis'], ref['bossVis'], L['bossH'], ref['bossH']))
        if ref['bossH'] and L['bossH'] and ref['bossH'][2] and L['htmlFs'] and ref['htmlFs']:
            sf=float(str(L['htmlFs']).replace('px',''))/float(str(ref['htmlFs']).replace('px',''))
            typ=L['bossH'][2]; typR=ref['bossH'][2]
            check(f'{name} 보스 행 높이 비율', abs(typ-typR*sf)<=3, (typ, typR*sf, typR, sf))

    # 모바일 기기: 루트 16px, 배치는 기존(본문 1열, 탭 격자), 가로 넘침 0
    pg, local_errs=newpage(390,844, mobile=True)
    L=pg.evaluate(LAYOUT)
    pg.screenshot(path=os.path.join(OUT,'mobile_390x844.png'), full_page=False)
    check('모바일 pageerror 0', not local_errs, local_errs)
    check('모바일 is-mobile', 'is-mobile' in (L.get('cls') or '') and 'is-pc' not in (L.get('cls') or ''), L.get('cls'))
    check('모바일 zoom=1', abs((L.get('zoom') or 0)-1)<0.002, L.get('zoom'))
    check('모바일 html font-size 16px', L.get('htmlFs')=='16px', L.get('htmlFs'))
    check('모바일 body font-size 15px', L.get('bodyFs')=='15px', L.get('bodyFs'))
    check('모바일 main 1열', L['main'] and L['main']['tracks']==1, L['main'])
    check('모바일 bosslay 1열', L['bosslay'] and L['bosslay']['tracks']==1, L['bosslay'])
    check('모바일 탭 격자', L['mobileTabs']=='grid', L['mobileTabs'])
    check('모바일 rcol 일반 흐름', L['rcol'] and L['rcol']['pos']=='static', L['rcol'])
    check('모바일 가로 넘침 0', L['overflow']==0 and L['sw']<=390+1, (L['overflow'], L['sw']))
    pg.evaluate(SETUP); pg.wait_for_timeout(150)
    if pg.locator('[data-calmonth]').count():
        pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
    Lm=pg.evaluate(LAYOUT)
    if Lm.get('calmsbest'):
        check('모바일 월간 BEST 1열', Lm['calmsbest']['tracks']==1, Lm.get('calmsbest'))
    pg.close()
    b.close()
finally:
    srv.terminate()

print('RESULT', 'FAIL' if fails else 'PASS', len(fails), 'failed')
if fails:
    print('FAILED:', *fails, sep='\n  ')
    sys.exit(1)
