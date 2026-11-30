# test_b457 (t752): 창모드 글씨 하한 11px. 2560·1920 전체화면은 b456과 동일.
# 1440·1280은 여백을 줄여 글씨를 키우고 가로 스크롤 0. 960·700은 11px 하한 + 가로 스크롤(왼쪽 잘림 없음).
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out_b457')
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:800] if d!='' else ''))
    if not c: fails.append(n)

def expect_fs(w):
    return max(11.0, min(16.0, max(w/160.0, min(12.0, (w-24)/110.0))))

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
    return {tracks, cols, pos:cs.position, w:r.width, h:r.height, x:r.x, y:r.y, right:r.right, tf:cs.transform};
  };
  const vw=innerWidth, vh=innerHeight;
  const se=document.scrollingElement||html;
  const sw=Math.max(html.scrollWidth, body.scrollWidth, se.scrollWidth, vw);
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
  const left=document.querySelector('main > :first-child');
  const logo=document.querySelector('.logo');
  return {
    build: html.dataset.build,
    cls: html.className,
    vw, vh, sw, cw, scrollLeft: se.scrollLeft,
    zoom, zoomRaw:zRaw,
    htmlTf:getComputedStyle(html).transform,
    bodyTf:getComputedStyle(body).transform,
    htmlFs: getComputedStyle(html).fontSize,
    bodyFs: getComputedStyle(body).fontSize,
    logoFs: logo?getComputedStyle(logo).fontSize:null,
    main:g('main'), bosslay:g('.bosslay'), rcol:g('.rcol'), hwrap:g('.hwrap'),
    left: left? {w:left.getBoundingClientRect().width, x:left.getBoundingClientRect().x}:null,
    stats3:g('.stats.s3'),
    calmsbest:g('#calMonthModal .calms-best'),
    overflow: vis, overlap,
    mobileTabs: getComputedStyle(document.querySelector('nav.tabs')).display,
    bodyMin: getComputedStyle(body).minWidth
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
  calWeek=null; calMon=null; calSel=null; calDef=0; calYP=null; calPM=null; calMO=null; calSO=null; tab='cal'; renderCal();
  return {today:dayId(Date.now()), week:weekId(Date.now())};
}"""

PC_VIEWS=[('2560x1440',2560,1440),('1920x1080',1920,1080),('1440x900',1440,900),
          ('1280x720',1280,720),('960x1040',960,1040),('800x800',800,800),('700x800',700,800)]
RATIO=1760/2560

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
        fs=float(str(L.get('htmlFs') or '0').replace('px',''))
        exp=expect_fs(w)
        check(f'{name} pageerror 0', not local_errs, local_errs)
        check(f'{name} build b457', str(L.get('build','')).startswith('b457'), L.get('build'))
        check(f'{name} html.is-pc', 'is-pc' in (L.get('cls') or '') and 'is-mobile' not in (L.get('cls') or ''), L.get('cls'))
        check(f'{name} zoom===1', abs((L.get('zoom') or 0)-1)<0.002, (L.get('zoom'), L.get('zoomRaw')))
        check(f'{name} transform none', L.get('htmlTf') in (None,'none') and L.get('bodyTf') in (None,'none'), (L.get('htmlTf'), L.get('bodyTf')))
        check(f'{name} 루트 font-size={exp:.4g}px', abs(fs-exp)<0.08, (L.get('htmlFs'), exp))
        check(f'{name} main 2열', L['main'] and L['main']['tracks']==2, L['main'])
        check(f'{name} bosslay 2열', L['bosslay'] and L['bosslay']['tracks']==2, L['bosslay'])
        check(f'{name} 오른쪽 열 sticky', L['rcol'] and L['rcol']['pos']=='sticky', L['rcol'])
        check(f'{name} 3단 좌열 비율', L.get('left') and L['main'] and abs(L['left']['w']/L['main']['w']-320/1760)<=0.015, (L.get('left'), L.get('main')))
        check(f'{name} 3단 우열 비율', L.get('rcol') and L['main'] and abs(L['rcol']['w']/L['main']['w']-400/1760)<=0.015, (L.get('rcol'), L.get('main')))
        check(f'{name} 본문=110rem', L['main'] and abs(L['main']['w']-110*fs)<=2.5, (L['main']['w'] if L.get('main') else None, 110*fs, fs))
        check(f'{name} 글자·버튼 겹침 0', L['overlap']==0, L['overlap'])
        if w>=1920:
            check(f'{name} 본문/뷰포트=0.6875', abs(L['main']['w']/w-RATIO)<=0.01, (L['main']['w'], w))
            check(f'{name} 가로스크롤 0', L['sw']<=w+1, (L['sw'], w))
            want_margin=(w-110*fs)/2
            check(f'{name} 여백', abs(L['main']['x']-want_margin)<=2, (L['main']['x'], want_margin))
        elif w>=1234:
            check(f'{name} 루트 >=11.3px', fs>=11.3, fs)
            check(f'{name} 가로스크롤 0', L['sw']<=w+1, (L['sw'], w))
            check(f'{name} 본문 왼쪽 잘림 없음', L['main']['x']>=-1, L['main']['x'])
        else:
            check(f'{name} 루트 >=11px', fs>=11-0.05, fs)
            check(f'{name} 가로 스크롤 있음', L['sw']>w+10, (L['sw'], w, L['main']['w'] if L.get('main') else None))
            # 왼쪽 잘림 없이 왼쪽 끝부터 스크롤, 오른쪽 끝까지 접근
            at0=pg.evaluate("""()=>{
              const se=document.scrollingElement||document.documentElement;
              se.scrollLeft=0;
              const main=document.querySelector('main'), logo=document.querySelector('.logo');
              const mr=main?main.getBoundingClientRect():null;
              const lr=logo?logo.getBoundingClientRect():null;
              return {sl:se.scrollLeft, sw:se.scrollWidth, cw:se.clientWidth,
                      mainL: mr?mr.left:null, mainR: mr?mr.right:null, logoL: lr?lr.left:null};
            }""")
            check(f'{name} 스크롤 0에서 왼쪽 잘림 없음', at0['mainL'] is not None and at0['mainL']>=-1, at0)
            check(f'{name} 스크롤 0에서 로고 보임', at0['logoL'] is not None and at0['logoL']>=-1, at0)
            atEnd=pg.evaluate("""()=>{
              const se=document.scrollingElement||document.documentElement;
              se.scrollLeft=se.scrollWidth;
              const main=document.querySelector('main');
              const mr=main.getBoundingClientRect();
              return {sl:se.scrollLeft, sw:se.scrollWidth, cw:se.clientWidth, mainR:mr.right, mainW:mr.width};
            }""")
            # 오른쪽 끝이 뷰포트 안에 들어와야 함 (1~2px 허용)
            check(f'{name} 오른쪽 끝까지 스크롤 가능', atEnd['sl']>=atEnd['sw']-atEnd['cw']-2 and atEnd['mainR']<=atEnd['cw']+3, atEnd)
            pg.evaluate("()=>{(document.scrollingElement||document.documentElement).scrollLeft=0;}")
        pg.screenshot(path=os.path.join(OUT, f'pc_{name}.png'), full_page=False)
        # pcPx 일관성: 16 디자인 px = 1rem 실제 픽셀
        pc=pg.evaluate("()=>({px:pcPx(16), rem:pcRem(16), fs:parseFloat(getComputedStyle(document.documentElement).fontSize)})")
        check(f'{name} pcPx(16)=루트 font-size', abs(pc['px']-pc['fs'])<0.05, pc)
        check(f'{name} pcRem(16)=1rem', pc['rem']=='1rem', pc)
        pg.evaluate(SETUP); pg.wait_for_timeout(150)
        if pg.locator('[data-calmonth]').count():
            pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(200)
        check(f'{name} 월간 요약 열림', pg.locator('#calMonthModal').count()==1)
        if w>=1280:
            Lm=pg.evaluate(LAYOUT)
            if Lm.get('calmsbest'):
                check(f'{name} 월간 BEST 2열', Lm['calmsbest']['tracks']==2, Lm.get('calmsbest'))
        pg.close()

    ref=layouts['2560x1440']
    for name,w,h in [('2560x1440',2560,1440),('1920x1080',1920,1080)]:
        L=layouts[name]
        check(f'{name} 열 구조 = 2560', L['main']['tracks']==ref['main']['tracks'] and L['bosslay']['tracks']==ref['bosslay']['tracks'])
        check(f'{name} 본문 비율 = 2560', abs(L['main']['w']/w - ref['main']['w']/ref['vw'])<=0.01)

    # 모바일
    pg, local_errs=newpage(390,844, mobile=True)
    L=pg.evaluate(LAYOUT)
    pg.screenshot(path=os.path.join(OUT,'mobile_390x844.png'), full_page=False)
    check('모바일 pageerror 0', not local_errs, local_errs)
    check('모바일 is-mobile', 'is-mobile' in (L.get('cls') or '') and 'is-pc' not in (L.get('cls') or ''), L.get('cls'))
    check('모바일 html font-size 16px', L.get('htmlFs')=='16px', L.get('htmlFs'))
    check('모바일 body font-size 15px', L.get('bodyFs')=='15px', L.get('bodyFs'))
    check('모바일 main 1열', L['main'] and L['main']['tracks']==1, L['main'])
    check('모바일 bosslay 1열', L['bosslay'] and L['bosslay']['tracks']==1, L['bosslay'])
    check('모바일 탭 격자', L['mobileTabs']=='grid', L['mobileTabs'])
    check('모바일 rcol 일반 흐름', L['rcol'] and L['rcol']['pos']=='static', L['rcol'])
    check('모바일 가로 넘침 0', L['overflow']==0 and L['sw']<=390+1, (L['overflow'], L['sw']))
    pg.close()
    b.close()
finally:
    srv.terminate()

print('RESULT', 'FAIL' if fails else 'PASS', len(fails), 'failed')
if fails:
    print('FAILED:', *fails, sep='\n  ')
    sys.exit(1)
