# b472: 이름이 없는 보상맵 10개. 끝 감지·드롭은 b469와 같아야 하고, 초록 측정시작 시간은 기록한다. 1인은 데미지를 남기지 않는다.
import os, sys, json, time, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _tutil
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDDIR = os.environ.get('B472_VIDDIR', '/workspace/reward_regress')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
# sec = 초록 측정시작에 얼어 있는 전투 시간. det 가 있으면 그 보스·난이도여야 하고, 영상 끝이 대기 맵이면 비어 있어도 된다.
EXPECT = {
    'reward_1.mp4': ('kaling', 'easy', 712),
    'reward_2.mp4': ('jinhilla', 'hard', 122),
    'reward_3.mp4': ('seren', 'hard', 579),
    'reward_4.mp4': ('will', 'hard', 213),
    'reward_5.mp4': ('adversary', 'easy', 507),
    'reward_6.mp4': ('dunkel', '', 118),
    'reward_7.mp4': ('dusk', '', 116),
    'reward_8.mp4': ('blackmage', '', 279),
    'reward_9.mp4': ('kalos', '', 439),
    'reward_10.mp4': ('lucid', 'hard', 107),
}
FAILS = []
def check(name, ok, extra=''):
    print(('PASS' if ok else 'FAIL'), name, extra, flush=True)
    if not ok: FAILS.append(name)

class H(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = unquote(urlparse(path).path)
        if p.startswith('/vids/'):
            return os.path.join(VIDDIR, os.path.basename(p))
        return super().translate_path(path)
    def log_message(self, fmt, *args):
        pass

SETUP = r"""() => {
  const all = {};
  for (const b of BOSSES) {
    const d = b.diffs.includes('hard') ? 'hard' : b.diffs[0];
    all[b.id] = {enabled:true, party:1, diff:d};
  }
  const mk = (id,n) => ({
    id, name:n, level:282, job:'', world:'스카니아', ocid:'', accId:'', image:'',
    bosses: JSON.parse(JSON.stringify(all)), weekly:{}, monthly:{}, mdate:{}, auto:{}, drops:{}, sync:{}
  });
  S.characters = [mk('c0','브레이빗아웃')];
  S.activeId = 'c0'; save(); render();
}"""
PLAY = r"""async (src) => {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.src = src;
  v.style.cssText = 'position:fixed;left:0;top:0;width:320px;z-index:1';
  document.body.appendChild(v);
  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('video timeout')), 20000);
    v.onloadeddata = () => { clearTimeout(t); res(); };
    v.onerror = () => { clearTimeout(t); rej(new Error('video error')); };
  });
  await v.play();
  window._v = v; ARX.testSrc = v;
  try { ARX.stream = v.captureStream(); } catch (e) {}
  arStart(v);
  return {d:v.duration};
}"""
SNAP = r"""() => {
  const c = S.characters[0];
  const saved = (ARX.btLog||[]).filter(x => x && x.why==='saved' && x.color==='r');
  return {ended:!!(_v&&_v.ended), vt:+((_v&&_v.currentTime)||0).toFixed(2),
    det: ARX.det ? {boss:ARX.det.boss||'', diff:ARX.det.diff||''} : {boss:'',diff:''},
    drops:c.drops||{}, fight:c.fight||{}, redSaved:saved.length};
}"""

def main():
    missing = [fn for fn in EXPECT if not os.path.exists(os.path.join(VIDDIR, fn))]
    if missing:
        print('SKIP videos missing', missing)
        sys.exit(0)
    os.chdir(ROOT)
    httpd = ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
            for fn, (boss, diff, sec) in EXPECT.items():
                pg = browser.new_page(viewport={'width':1280,'height':800}, locale='ko-KR')
                pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded', timeout=60000)
                pg.evaluate('localStorage.clear()'); pg.reload(wait_until='domcontentloaded'); pg.wait_for_timeout(300)
                pg.evaluate(SETUP)
                info = pg.evaluate(PLAY, '/vids/'+fn)
                t0 = time.time(); st = None
                while True:
                    st = pg.evaluate(SNAP)
                    if st['ended'] or st['vt'] >= (info.get('d') or 32) - 0.05 or time.time()-t0 > 48:
                        break
                    pg.wait_for_timeout(400)
                fight = (st.get('fight') or {}).get(boss) or {}
                det = st.get('det') or {}
                check(f'{fn} 빨간 측정 중 기록 없음', st.get('redSaved')==0)
                check(f'{fn} 초록 시간 {sec}초, 데미지 없음', fight.get('sec')==sec and not fight.get('dmg'), str(fight))
                if diff:
                    check(f'{fn} 끝 감지 {boss}/{diff}', det.get('boss')==boss and det.get('diff')==diff, str(det))
                elif det.get('boss'):
                    check(f'{fn} 끝 감지는 그 보스', det.get('boss')==boss, str(det))
                if fn=='reward_3.mp4':
                    check('세렌 미트라 드롭', (st.get('drops') or {}).get('seren|mitra')==1, str(st.get('drops')))
                pg.close()
            browser.close()
    finally:
        httpd.shutdown()
    print('FAILS', len(FAILS))
    sys.exit(1 if FAILS else 0)

if __name__=='__main__':
    main()
