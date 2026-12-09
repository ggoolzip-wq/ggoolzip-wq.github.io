# test_b477: 소유자 챌섭 시세 창 → '시세 사진' 8장이 홈페이지에서 바로 만들어지고, 상자 생성기 스크린샷과 거의 같은지(픽셀 차이),
# 저장하면 바로 사진 창이 열리는지, 사진별 저장·전체 저장, 직전 시세(prev) 비교, PC 1440·모바일 390, pageerror 0.
# 입력: CHAL_CUR(D1 current data JSON), CHAL_PREV(직전 data JSON, 선택), CHAL_REF(같은 입력의 상자 스크린샷 폴더)
import os, sys, tempfile, shutil, subprocess, time, json, base64, io
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/workspace/sise_web/shots'; os.makedirs(OUT,exist_ok=True)
BUILD=os.environ.get('BUILD','b477')
CUR=json.load(open(os.environ['CHAL_CUR'])); CUR_KST=os.environ.get('CHAL_CUR_KST','2026-12-09 17:08:51')
PREV=json.load(open(os.environ['CHAL_PREV'])) if os.environ.get('CHAL_PREV') else None
PREV_KST=os.environ.get('CHAL_PREV_KST','2026-12-08 13:25:54')
REF=os.environ.get('CHAL_REF')
fails=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:600] if d!='' else ''))
    if not c: fails.append(n)
site=tempfile.mkdtemp()
shutil.copy(os.path.join(ROOT,'index.html'),site)
for d in ['data','fonts','sise']:
    if os.path.isdir(os.path.join(ROOT,d)): shutil.copytree(os.path.join(ROOT,d),os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
MOCK=r"""([cur,kst,prev,pkst])=>{
  window.__puts=0;
  const st={...cur,updatedAt:1,updatedKst:kst,chalOwner:true,prev:prev?{data:prev,updatedKst:pkst}:null};
  const orig=window.fetch.bind(window);
  window.fetch=async (url,opt={})=>{
    const u=String(url);
    if(u.indexOf('/api/me')>=0) return new Response(JSON.stringify({status:'ok',admin:true,chalOwner:true,user:'ef4ca70b',accounts:[],sessions:1,rev:1}),{status:200,headers:{'Content-Type':'application/json'}});
    if(u.indexOf('/api/chal-sise')>=0){
      if((opt.method||'GET').toUpperCase()==='PUT'){ window.__puts++; const b=JSON.parse(opt.body||'{}'); return new Response(JSON.stringify({...st,date:b.date,vals:b.vals,groups:b.groups,memo:b.memo,ringNote:b.ringNote,notified:false,notifyTo:''}),{status:200,headers:{'Content-Type':'application/json'}}); }
      return new Response(JSON.stringify(st),{status:200,headers:{'Content-Type':'application/json'}});
    }
    return orig(url,opt);
  };
}"""
LOGIN="""()=>{ localStorage.setItem('mapleBossTracker.svToken','ownertok'); localStorage.setItem('mapleBossTracker.svAdmin','1'); localStorage.setItem('mapleBossTracker.svChalOwner','1'); gdMeta.on=true; gd.state='on'; gdRender(); }"""
GETPNG="""async (i)=>{ const it=chalPicItems[i]; const buf=new Uint8Array(await it.blob.arrayBuffer()); let s=''; for(let k=0;k<buf.length;k+=32768) s+=String.fromCharCode.apply(null,buf.subarray(k,k+32768)); return [it.key,btoa(s)]; }"""
errors=[]
def run(p, vw, vh, tag, ua=None, mobile=False):
    ctx=p.new_context(viewport={'width':vw,'height':vh}, user_agent=ua, is_mobile=mobile, has_touch=mobile, accept_downloads=True) if ua else p.new_context(viewport={'width':vw,'height':vh}, accept_downloads=True)
    page=ctx.new_page(); page.on('pageerror', lambda e: errors.append(tag+': '+str(e)))
    page.goto(f'http://127.0.0.1:{PORT}/?sync=test', wait_until='domcontentloaded', timeout=60000)
    page.wait_for_function(f"()=>document.documentElement.dataset.build==='{BUILD}'")
    page.evaluate(MOCK,[CUR,CUR_KST,PREV,PREV_KST]); page.evaluate(LOGIN); page.wait_for_timeout(300)
    page.evaluate("()=>openChalSise()"); page.wait_for_function("()=>document.querySelector('#chalModal').classList.contains('show') && chalSrv")
    btn=page.locator('#chalPicOpen'); check(tag+' 시세 사진 버튼 보임', btn.is_visible())
    check(tag+' 버튼 neonBtn', 'neonBtn' in (btn.get_attribute('class') or ''))
    page.screenshot(path=f'{OUT}/{tag}_입력판.png')
    btn.click()
    t0=time.time()
    page.wait_for_function("()=>chalPicItems.length===8", timeout=240000)
    check(tag+' 사진 8장 생성', True, f'{time.time()-t0:.1f}초')
    page.wait_for_timeout(300)
    page.screenshot(path=f'{OUT}/{tag}_사진창.png')
    over=page.evaluate("()=>{const m=document.querySelector('#chalPicModal .modal');return m.scrollWidth>m.clientWidth+1}")
    check(tag+' 가로 넘침 없음', not over)
    txt=page.evaluate("()=>document.querySelector('#chalPicModal').innerText")
    import re
    check(tag+' 창 글자에 영어 없음', not re.search(r'[A-Za-z]{2,}', txt), re.findall(r'[A-Za-z]{2,}',txt)[:5])
    pngs={}
    for i in range(8):
        k,b64=page.evaluate(GETPNG,i); pngs[k]=base64.b64decode(b64)
    with page.expect_download() as dl:
        page.locator('#cpGrid .cpcard').first.locator('[data-cp=save]').click()
    check(tag+' 사진별 저장 파일', dl.value.suggested_filename.endswith('.png'), dl.value.suggested_filename)
    page.locator('#cpGrid .cpimg').first.click(); page.wait_for_timeout(200)
    check(tag+' 크게 보기', page.evaluate("()=>document.querySelector('#cpView').classList.contains('show')"))
    page.screenshot(path=f'{OUT}/{tag}_크게보기.png'); page.keyboard.press('Escape'); page.wait_for_timeout(100)
    check(tag+' Escape 크게보기 닫힘·사진창 유지', page.evaluate("()=>!document.querySelector('#cpView').classList.contains('show') && document.querySelector('#chalPicModal').classList.contains('show')"))
    ctx.close(); return pngs
try:
    with sync_playwright() as p:
        br=p.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
        class P:
            def new_context(self,**k): return br.new_context(**k)
        pngs=run(P(),1440,900,'pc')
        for k,b in pngs.items(): open(f'{OUT}/web_{k}.png','wb').write(b)
        if REF:
            for k,b in pngs.items():
                a=np.asarray(Image.open(f'{REF}/{k}.png').convert('RGB'),dtype=int); c=np.asarray(Image.open(io.BytesIO(b)).convert('RGB'),dtype=int)
                if a.shape!=c.shape: check(k+' 크기 같음', False, (a.shape,c.shape)); continue
                d=np.abs(a-c).max(axis=2); mean=float(d.mean()); big=int((d>48).sum())
                check(f'{k} 픽셀 거의 같음', mean<0.5 and big<0.0005*d.size, f'평균 {mean:.3f}, 큰 차이 {big}px / {d.size}')
        # 저장하면 바로 사진 창
        ctx=br.new_context(viewport={'width':1440,'height':900}); page=ctx.new_page(); page.on('pageerror', lambda e: errors.append('save: '+str(e)))
        page.goto(f'http://127.0.0.1:{PORT}/?sync=test', wait_until='domcontentloaded'); page.wait_for_function(f"()=>document.documentElement.dataset.build==='{BUILD}'")
        page.evaluate(MOCK,[CUR,CUR_KST,PREV,PREV_KST]); page.evaluate(LOGIN); page.evaluate("()=>openChalSise()"); page.wait_for_function("()=>chalSrv")
        page.locator('#chalSaveOnly').click(); page.wait_for_function("()=>document.querySelector('#chalPicModal').classList.contains('show')", timeout=20000)
        check('저장 후 사진 창 자동 열림', True)
        page.wait_for_function("()=>chalPicItems.length===8", timeout=240000)
        with page.expect_download() as d1: page.locator('#cpSaveAll').click()
        check('전체 저장 시작', d1.value.suggested_filename.endswith('.png'), d1.value.suggested_filename)
        ctx.close()
        MUA='Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'
        run(P(),390,844,'mobile',MUA,True)
        br.close()
finally:
    srv.terminate(); shutil.rmtree(site, ignore_errors=True)
check('pageerror 0', not errors, errors[:3])
print('FAILS', len(fails), fails); sys.exit(1 if fails else 0)
