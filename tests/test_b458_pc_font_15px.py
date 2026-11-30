# test_b458 (t753): 피씨 루트 글자 하한 15px. 2560은 16px·본문 1760 그대로.
# 1920은 15px·본문 1650·여백 135·가로 스크롤 0. 1440 이하 창모드는 15px·본문 1650·가로 스크롤(왼쪽 잘림 없음).
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out_b458')
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:800] if d!='' else ''))
    if not c: fails.append(n)

def expect_fs(w):
    return max(15.0, min(16.0, w/160.0))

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
  const left=document.querySelector('main > :first-child');
  const logo=document.querySelector('.logo');
  let overlap=0;
  const boxes=[...document.querySelectorAll('nav.tabs button, .hbtn, .logo')].map(e=>{
    const r=e.getBoundingClientRect(); return {e,x1:r.left,y1:r.top,x2:r.right,y2:r.bottom,w:r.width,h:r.height};
  }).filter(b=>b.w>2&&b.h>2);
  for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++){
    const a=boxes[i], b=boxes[j];
    if(a.e.contains(b.e)||b.e.contains(a.e)) continue;
    const ox=Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1), oy=Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1);
    if(ox>1 && oy>1) overlap++;
  }
  return {
    build: html.dataset.build, cls: html.className,
    vw, vh, sw, cw, scrollLeft: se.scrollLeft,
    zoom, zoomRaw:zRaw,
    htmlTf:getComputedStyle(html).transform,
    bodyTf:getComputedStyle(body).transform,
    htmlFs: getComputedStyle(html).fontSize,
    bodyFs: getComputedStyle(body).fontSize,
    logoFs: logo?getComputedStyle(logo).fontSize:null,
    main:g('main'), bosslay:g('.bosslay'), rcol:g('.rcol'), hwrap:g('.hwrap'),
    left: left? {w:left.getBoundingClientRect().width, x:left.getBoundingClientRect().x}:null,
    overlap,
    mobileTabs: getComputedStyle(document.querySelector('nav.tabs')).display
  };
}"""

SETUP="""()=>{
  S.characters=[{id:'c0',name:'아델',level:285,job:'아델',world:'스카니아',ocid:'x',accId:'',image:'',bosses:{seren:{enabled:true,diff:'hard',party:2}},weekly:{},monthly:{},auto:{}}];
  S.activeId='c0'; calWeek=null; calMon=null; calSel=null; calDef=0; tab='cal'; renderCal();
  return dayId(Date.now());
}"""

PC_VIEWS=[('2560x1440',2560,1440),('1920x1080',1920,1080),('1440x900',1440,900),
          ('1280x720',1280,720),('960x1040',960,1040),('800x800',800,800),('700x800',700,800)]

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
        check(f'{name} build b458', str(L.get('build','')).startswith('b458'), L.get('build'))
        check(f'{name} html.is-pc', 'is-pc' in (L.get('cls') or '') and 'is-mobile' not in (L.get('cls') or ''), L.get('cls'))
        check(f'{name} zoom===1', abs((L.get('zoom') or 0)-1)<0.002, (L.get('zoom'), L.get('zoomRaw')))
        check(f'{name} transform none', L.get('htmlTf') in (None,'none') and L.get('bodyTf') in (None,'none'), (L.get('htmlTf'), L.get('bodyTf')))
        check(f'{name} 루트 font-size={exp:g}', abs(fs-exp)<0.08, (L.get('htmlFs'), exp))
        check(f'{name} main 2열', L['main'] and L['main']['tracks']==2, L['main'])
        check(f'{name} bosslay 2열', L['bosslay'] and L['bosslay']['tracks']==2, L['bosslay'])
        check(f'{name} 오른쪽 열 sticky', L['rcol'] and L['rcol']['pos']=='sticky', L['rcol'])
        check(f'{name} 3단 좌열 비율', L.get('left') and L['main'] and abs(L['left']['w']/L['main']['w']-320/1760)<=0.015, (L.get('left'), L.get('main')))
        check(f'{name} 3단 우열 비율', L.get('rcol') and L['main'] and abs(L['rcol']['w']/L['main']['w']-400/1760)<=0.015, (L.get('rcol'), L.get('main')))
        check(f'{name} 본문=110rem', L['main'] and abs(L['main']['w']-110*fs)<=2.5, (L['main']['w'] if L.get('main') else None, 110*fs, fs))
        check(f'{name} 글자·버튼 겹침 0', L['overlap']==0, L['overlap'])
        if w>=2400:
            check(f'{name} 본문/뷰포트=0.6875', abs(L['main']['w']/w-1760/2560)<=0.01, (L['main']['w'], w))
            check(f'{name} 가로스크롤 0', L['sw']<=w+1, (L['sw'], w))
            want_margin=(w-110*fs)/2
            check(f'{name} 여백', abs(L['main']['x']-want_margin)<=2, (L['main']['x'], want_margin))
        elif w>=1650:
            check(f'{name} 가로스크롤 0', L['sw']<=w+1, (L['sw'], w))
            want_margin=(w-110*fs)/2
            check(f'{name} 여백', abs(L['main']['x']-want_margin)<=2, (L['main']['x'], want_margin))
            check(f'{name} 본문 왼쪽 잘림 없음', L['main']['x']>=-1, L['main']['x'])
        else:
            check(f'{name} 가로 스크롤 있음', L['sw']>w+10, (L['sw'], w, L['main']['w'] if L.get('main') else None))
            at0=pg.evaluate("""()=>{
              const se=document.scrollingElement||document.documentElement;
              se.scrollLeft=0;
              const main=document.querySelector('main');
              const left=document.querySelector('main > :first-child');
              const logo=document.querySelector('.logo');
              const mr=main?main.getBoundingClientRect():null;
              const lr=left?left.getBoundingClientRect():null;
              const lo=logo?logo.getBoundingClientRect():null;
              return {sl:se.scrollLeft, sw:se.scrollWidth, cw:se.clientWidth,
                      mainL: mr?mr.left:null, mainR: mr?mr.right:null,
                      leftL: lr?lr.left:null, leftR: lr?lr.right:null,
                      logoL: lo?lo.left:null};
            }""")
            check(f'{name} 스크롤 0에서 왼쪽 잘림 없음', at0['mainL'] is not None and at0['mainL']>=-1, at0)
            check(f'{name} 스크롤 0에서 캐릭터 열 전부 보임', at0['leftL'] is not None and at0['leftL']>=-1 and at0['leftR']<=at0['cw']+1, at0)
            check(f'{name} 스크롤 0에서 로고 보임', at0['logoL'] is not None and at0['logoL']>=-1, at0)
            atEnd=pg.evaluate("""()=>{
              const se=document.scrollingElement||document.documentElement;
              se.scrollLeft=se.scrollWidth;
              const main=document.querySelector('main');
              const mr=main.getBoundingClientRect();
              return {sl:se.scrollLeft, sw:se.scrollWidth, cw:se.clientWidth, mainR:mr.right, mainW:mr.width};
            }""")
            check(f'{name} 오른쪽 끝까지 스크롤 가능', atEnd['sl']>=atEnd['sw']-atEnd['cw']-2 and atEnd['mainR']<=atEnd['cw']+3, atEnd)
            pg.evaluate("()=>{(document.scrollingElement||document.documentElement).scrollLeft=0;}")
        pg.screenshot(path=os.path.join(OUT, f'pc_{name}.png'), full_page=False)
        pc=pg.evaluate("()=>({px:pcPx(16), rem:pcRem(16), fs:parseFloat(getComputedStyle(document.documentElement).fontSize)})")
        check(f'{name} pcPx(16)=루트 font-size', abs(pc['px']-pc['fs'])<0.05, pc)
        check(f'{name} pcRem(16)=1rem', pc['rem']=='1rem', pc)
        pg.evaluate(SETUP); pg.wait_for_timeout(120)
        if pg.locator('[data-calmonth]').count():
            pg.locator('[data-calmonth]').click(); pg.wait_for_timeout(180)
            check(f'{name} 월간 요약 열림', pg.locator('#calMonthModal').count()==1)
        pg.close()

    ref=layouts['2560x1440']
    L=layouts['1920x1080']
    check('1920 열 구조 = 2560', L['main']['tracks']==ref['main']['tracks'] and L['bosslay']['tracks']==ref['bosslay']['tracks'])
    check('1920 본문 1650', abs(L['main']['w']-1650)<=2, L['main'])
    check('1920 여백 135', abs(L['main']['x']-135)<=2, L['main']['x'])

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
    check('모바일 가로 넘침 0', L['sw']<=390+1, L['sw'])
    pg.close()
    b.close()
finally:
    srv.terminate()

print('RESULT', 'FAIL' if fails else 'PASS', len(fails), 'failed')
if fails:
    print('FAILED:', *fails, sep='\n  ')
    sys.exit(1)
