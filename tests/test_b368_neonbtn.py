# test_b368 (t682 / t721): 버튼은 도트 테마. 클래스명 .neonBtn 유지, 모양은 픽셀(모서리 직각, 상시 애니메이션 없음, hover 살짝 떠오름). 라이트 가독성.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT=os.environ.get('MBT_SHOTDIR') or os.path.join(ROOT,'tests','out'); os.makedirs(OUT,exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:400] if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
for f in ['index.html','prices.json']:
    src=os.path.join(ROOT,f)
    if os.path.exists(src): shutil.copy(src,site)
for d in ['data','ocr','fonts']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src,os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
SD=os.environ.get('B368_SHOTDIR') or OUT
STYLE="""(sel)=>[...document.querySelectorAll(sel)].map(e=>{ const c=getComputedStyle(e); return {neon:e.classList.contains('neonBtn'), sh:c.boxShadow, an:c.animationName, rad:c.borderRadius, col:c.color, bg:c.backgroundColor, tf:c.transform}; })"""
def allpixel(pg,sel,name):
    r=pg.evaluate(STYLE,sel); ok=bool(r) and all(x['neon'] and x['an']=='none' and (x['rad'] in ('0px','0') or x['rad'].startswith('0px')) for x in r)
    check(name+' 도트 버튼(.neonBtn, 직각, 상시 애니메이션 없음)', ok, r[:3])
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None,args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':1400,'height':1100},locale='ko-KR',color_scheme='dark',timezone_id='Asia/Seoul'); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://open.api.nexon.com/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_function('typeof render==="function"'); pg.wait_for_timeout(400)
    pg.locator('#tabs [data-tab=cal]').click(); pg.wait_for_timeout(300)
    allpixel(pg, '.calacts .neonBtn, button.calsum, button.calparty, [data-calparty], .calwrap .neonBtn', '주차 버튼')
    hover_sel=None
    for cand in ('button.calsum','.calacts .neonBtn','#calMonthBtn','[data-calmonth]'):
        if pg.locator(cand).count():
            hover_sel=cand; break
    if hover_sel:
        t0=pg.evaluate(f"getComputedStyle(document.querySelector({hover_sel!r})).transform")
        pg.hover(hover_sel); pg.wait_for_timeout(250)
        h=pg.evaluate(f"(()=>{{const c=getComputedStyle(document.querySelector({hover_sel!r})); return [c.transform,c.boxShadow]}})()")
        check('hover = 살짝 떠오름 + 그림자', t0=='none' and h[0]!='none' and '28px' in h[1], h)
    else:
        check('hover 대상 버튼 있음', False, 'no calsum')
    # 월간 요약 열고 닫기(X)
    opened=False
    for cand in ('button.calsum','#calMonthBtn','[data-calmonth]'):
        if pg.locator(cand).count():
            pg.locator(cand).first.click(); pg.wait_for_timeout(300); opened=True; break
    if opened and pg.locator('#calMonthModal').count():
        allpixel(pg, '#calMonthModal .neonBtn, #calMonthModal .modalx, #calMonthModal button', '월간 요약 버튼')
        pg.locator('#calMonthModal').screenshot(path=os.path.join(SD,'month_buttons.png'))
        x=pg.locator('#calMonthModal .modalx, #calMonthModal [data-close], #calMonthModal .calms-x')
        if x.count(): x.first.click(); pg.wait_for_timeout(200)
    # 파티보스 일정 관리
    for cand in ('button.calparty','[data-calparty]','#calSchedBtn'):
        if pg.locator(cand).count():
            pg.locator(cand).first.click(); pg.wait_for_timeout(300); break
    if pg.locator('#calSchedModal .modal, #calSchedModal').count():
        allpixel(pg, '#calSchedModal .calms-nav .neonBtn, #calSchedModal .modalx', '일정 관리 버튼')
        pg.locator('#calSchedModal .calschmd, #calSchedModal .modal').first.screenshot(path=os.path.join(SD,'sched_after.png'))
        x=pg.locator('#calSchedModal .modalx');
        if x.count(): x.first.click(); pg.wait_for_timeout(150)
    # 라이트 가독성: 주차 버튼 글자
    pg.evaluate("document.documentElement.dataset.theme='light'"); pg.wait_for_timeout(200)
    r=pg.evaluate(STYLE, '.calacts .neonBtn, button.calsum, button.calparty, .calwrap .neonBtn')
    def lum(s):
        import re; v=[float(x) for x in re.findall(r'[\d.]+',s.replace('srgb',''))[:3]]; v=[x*255 for x in v] if 'srgb' in s else v; return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2] if len(v)>=3 else 0
    light_bg=[x for x in r if lum(x['bg'])>=140]
    ok=(bool(light_bg) and all(lum(x['col'])<140 for x in light_bg)) or (not light_bg and bool(r) and all(lum(x['col'])>=140 and lum(x['bg'])<140 or lum(x['col'])<140 for x in r))
    check('라이트: 글자 어둡게(가독성)', ok, r)
    pg.locator('.calwrap').screenshot(path=os.path.join(SD,'light_after.png'))
    check('페이지 오류 없음',not errs,errs)
    b.close()
finally:
  srv.terminate(); shutil.rmtree(site, ignore_errors=True)
print('RESULT','FAIL' if fails else 'OK',len(fails)); sys.exit(1 if fails else 0)
