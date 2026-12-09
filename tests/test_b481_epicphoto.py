# b481: 에픽빔은 사진. 보상 래치가 같은 보스면 맵 OCR이 8초보다 오래돼도 저장 대상을 잡고,
# 목요일 이전 메타는 지우지 않으며, 기록관 카드에 초상·아이템·보스(난이도)를 붙인다.
import os, sys, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _tutil
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('B481_OUT', '/opt/cursor/artifacts')
os.makedirs(OUT, exist_ok=True)
FAILS = []
def check(n, c, d=''):
    print(('PASS ' if c else 'FAIL ') + n + ((' — ' + str(d)[:300]) if d != '' else ''), flush=True)
    if not c: FAILS.append(n)

JS = r'''async () => {
  S.characters=[{id:'a',name:'아델',level:285,job:'아델',world:'스카니아',image:'',bosses:{},weekly:{},monthly:{},auto:{}}];
  const c=document.createElement('canvas'); c.width=640; c.height=360;
  const g=c.getContext('2d'); g.fillStyle='#201e19'; g.fillRect(0,0,640,360); g.fillStyle='#ff7429'; g.fillRect(80,40,480,40);
  const poster=await new Promise(ok=>c.toBlob(ok,'image/webp',.8));
  const id='ec'+Date.now();
  const m={id,t0:Date.now()-5000,boss:'seren',diff:'hard',item:'mitra',cid:'a',cname:'아델',format:'photo',w:640,h:360,poster,n:1,start:0,end:0,up:0};
  await ecTx(['meta','frames'],'readwrite',t=>{t.objectStore('meta').put(m); t.objectStore('frames').put({id,photo:poster});});
  const old={id:'ec'+(Date.now()-20*864e5), t0:Date.now()-20*864e5, boss:'will', diff:'hard', item:'book', cid:'a', cname:'아델', format:'photo', poster, w:64, h:36, n:1, start:0, end:0, up:0};
  await ecPutMeta(old);
  const ids=(await ecList()).map(x=>x.id);
  ARX.det={boss:'seren',diff:'hard',cid:'a',src:''};
  ARX.mapSt={kind:'r',boss:'seren',t:Date.now()-12000}; ARX.rwl=null;
  const stale=!!ecCtx(Date.now());
  ARX.rwl={boss:'seren',diff:0};
  const latched=ecCtx(Date.now());
  ARX.mapSt={kind:'r',boss:'seren',t:Date.now()}; ARX.rwl=null;
  const fresh=ecCtx(Date.now());
  ARX.rwl={boss:'lotus',diff:0}; ARX.mapSt={kind:'b',boss:'lotus',t:Date.now()};
  const other=!!ecCtx(Date.now());
  const src=document.createElement('canvas'); src.width=100; src.height=80;
  src.getContext('2d').fillStyle='#ff2020'; src.getContext('2d').fillRect(0,0,100,80);
  EC.photoSrc=src; EC.shot=null; ecShotKeep(1000); ecShotKeep(2000);
  const shot={t:EC.shot&&EC.shot.t, w:EC.shotCv&&EC.shotCv.width, r:EC.shotCv.getContext('2d').getImageData(0,0,1,1).data[0]};
  ecShotDrop();
  tab='epic'; syncTabs(); await renderEpic();
  const text=document.querySelector('#view').innerText;
  const over={sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,mobile:document.documentElement.classList.contains('is-mobile')};
  return {keptOld:ids.includes(old.id),stale,latched:latched&&latched.boss,fresh:fresh&&fresh.boss,other,shot,text,label:document.querySelector('[data-tab=epic]').textContent.trim(),over,build:document.documentElement.dataset.build};
}'''

def main():
    port = _tutil.free_port()
    srv = _tutil.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(headless=True)
            for name, w, h, ua, mobile in [
                ('pc', 1920, 1080, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36', False),
                ('mo', 390, 844, 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', True)]:
                pg = b.new_page(viewport={'width': w, 'height': h}, user_agent=ua, is_mobile=mobile, has_touch=mobile)
                errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded')
                pg.wait_for_function('typeof ecCtx==="function" && typeof renderEpic==="function"')
                r = pg.evaluate(JS)
                check(f'{name} build', r['build'] == 'b481', r['build'])
                check(f'{name} label', r['label'] == '에픽빔 기록관', r['label'])
                check(f'{name} stale map alone blocks', r['stale'] is False)
                check(f'{name} latch allows', r['latched'] == 'seren', r['latched'])
                check(f'{name} fresh map allows', r['fresh'] == 'seren')
                check(f'{name} other boss blocked', r['other'] is False)
                check(f'{name} old kept', r['keptOld'])
                check(f'{name} first frame kept', r['shot']['t'] == 1000 and r['shot']['w'] == 100 and r['shot']['r'] > 200, r['shot'])
                check(f'{name} card fields', '아델' in r['text'] and '미트라의 분노' in r['text'] and '선택받은 세렌' in r['text'] and '하드' in r['text'])
                check(f'{name} overflow', r['over']['sw'] <= r['over']['cw'] + 1, r['over'])
                check(f'{name} pageerror', not errs, errs)
                pg.locator('.eccard').first.screenshot(path=os.path.join(OUT, f'b481_{name}_epic.png'))
                pg.locator('.ecwrap').screenshot(path=os.path.join(OUT, f'b481_{name}_epic_tab.png'))
                pg.close()
            b.close()
    finally:
        srv.terminate()
    print('FAILS', FAILS)
    sys.exit(1 if FAILS else 0)

if __name__ == '__main__':
    main()
