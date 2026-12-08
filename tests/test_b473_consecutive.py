# b473: 보스를 연달아 잡을 때 전투 분석 창의 옛 값이 다른 보스 줄에 덮어쓰이지 않는지 (원모님 2026-12-08 제보)
import os, sys, json, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _tutil
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
FAILS = []
def check(name, ok, extra=''):
    print(('PASS' if ok else 'FAIL'), name, extra, flush=True)
    if not ok: FAILS.append(name)
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

SETUP = """() => {
  const mk=(id,n,party)=>{ const b={}; for(const x of BOSSES) b[x.id]={enabled:true,party,diff:x.diffs.includes('hard')?'hard':x.diffs[0]};
    return {id,name:n,level:280,job:'',world:'스카니아',ocid:'',accId:'',image:'',bosses:b,weekly:{},monthly:{},mdate:{},auto:{},drops:{},sync:{},fight:{}}; };
  S.characters=[mk('solo','솔로',1), mk('party','파티',6)]; S.activeId='solo'; save();
  window.BT={kind:'g',time:'00:00:00',dmg:'1조'}; window.OCRN=0;
  window.arBtFind=()=>[{c:BT.kind==='r'?'r':'g',x:10,y:900,w:300,h:40,sc:1}];
  window.arBtOcr=async(cv,thr)=>{ OCRN++; return thr<0?(BT.kind==='r'?'측정종료':'측정시작'):('전투 시간\\n'+BT.time+'\\n총합 데미지\\n'+BT.dmg); };
  window.SRC=document.createElement('canvas'); SRC.width=1920; SRC.height=1080;
  window.tick=async(o)=>{ Object.assign(BT,o); ARX.btT=0; arBtWatch(SRC); for(let i=0;i<50&&ARX.btBusy;i++) await new Promise(r=>setTimeout(r,10)); };
  /* 세션 밖: 보상 상자 인식 없음. 맵 이름만 (kind), 옛 보스(det.boss) 가 남아 있을 수 있음 */
  window.outside=(cid,mapBoss,kind,staleBoss)=>{ ARX.det.cid=cid; ARX.rwl=null; ARX.rew=null; ARX.box=null; ARX.lock=null; ARX.mapSt=mapBoss?{boss:mapBoss,diff:'hard',kind,t:Date.now()}:null; ARX.det.boss=staleBoss||''; ARX.det.diff=staleBoss?'hard':''; };
  /* 세션 안: 그 보스 보상 맵 + 상자 인식 중 */
  window.session=(cid,boss)=>{ ARX.det.cid=cid; ARX.mapSt={boss,diff:'hard',kind:'r',t:Date.now()}; ARX.det.boss=boss; ARX.det.diff='hard';
    ARX.rwl={boss,diff0:'hard',names:[],diff:0,t:Date.now()}; ARX.rew={boss,diff:'hard',hash:null}; ARX.box={boss,key:'x',t:Date.now(),score:1}; };
  window.fight=(cid)=>{ const f=(S.characters.find(c=>c.id===cid)||{}).fight||{}; const o={}; for(const k in f) o[k]=f[k].sec; return o; };
  window.reset=(cid)=>{ S.characters.forEach(c=>c.fight={}); S.activeId=cid; ARX.btWrote=''; ARX.btPend=null; ARX.btSoloDone=''; ARX.btSig=null; ARX.btRedN=0; ARX.btMode=''; ARX.btLatch=null; OCRN=0; };
}"""

class Ctx:
    def __init__(s, pg, cid): s.pg, s.cid = pg, cid; pg.evaluate("c=>reset(c)", cid)
    def T(s, n=3, **o):
        for _ in range(n): s.pg.evaluate("async o=>{await tick(o)}", o)
    def out(s, *a): s.pg.evaluate("a=>outside(...a)", [s.cid, *a])
    def ses(s, boss): s.pg.evaluate("a=>session(...a)", [s.cid, boss])
    def f(s): return s.pg.evaluate("c=>fight(c)", s.cid)
    def ocr(s): return s.pg.evaluate("()=>OCRN")

def scen_serial(pg, cid, dm):
    """제보1: 하드 세렌 10:00 → 바로 하드 진힐라 2:02 → 세렌 칸이 2:02 로 덮임"""
    c = Ctx(pg, cid)
    c.out('seren', 'b', 'seren'); c.T(kind='r')                   # 세렌 전투(측정 중)
    c.ses('seren'); c.T(kind='g', time='00:10:00', dmg=dm(1))     # 세렌 보상 맵 상자 인식 중 → 10:00
    check(f'[{cid}] 세렌 10:00 저장', c.f().get('seren') == 600, str(c.f()))
    c.out('jinhilla', 'w', 'seren'); c.T(kind='g')               # 이동(옛 보스 세렌이 남음, 창은 그대로)
    c.out('jinhilla', 'b', 'seren'); c.T(kind='r')               # 진힐라 전투 새 측정
    c.ses('jinhilla'); c.T(kind='g', time='00:02:02', dmg=dm(2))
    check(f'[{cid}] 진힐라 2:02·세렌 10:00 유지', c.f().get('jinhilla') == 122 and c.f().get('seren') == 600, str(c.f()))
    c.out(None, '', 'seren'); c.T(6, kind='g')                    # 보상 맵을 떠남, 옛 보스 세렌 남음
    check(f'[{cid}] 세션 밖 옛 값이 세렌에 안 덮임', c.f().get('seren') == 600, str(c.f()))

def scen_adv_bm(pg, cid, dm):
    """제보2: 이지 대적자 8:54 → 20초 뒤 검마 입구(거인의 심장, 보상+대기 맵)에서 검마에도 저장됨"""
    c = Ctx(pg, cid)
    c.out('adversary', 'b', 'adversary'); c.T(kind='r')
    c.ses('adversary'); c.T(kind='g', time='00:08:54', dmg=dm(1))
    c.out('blackmage', 'rw', 'blackmage'); c.T(6, kind='g')      # 상자 없이 맵 이름만 보상 겸용
    check(f'[{cid}] 대적자 8:54·검마에 안 번짐', c.f().get('adversary') == 534 and 'blackmage' not in c.f(), str(c.f()))

def scen_dusk_lucid(pg, cid, dm):
    """제보3: 더스크 → 루시드(악몽의 시계탑=전투·보상·대기 겸용)에 더스크 시간이 붙음"""
    c = Ctx(pg, cid)
    c.out('dusk', 'b', 'dusk'); c.T(kind='r')
    c.ses('dusk'); c.T(kind='g', time='00:02:54', dmg=dm(1))
    check(f'[{cid}] 더스크 2:54 저장', c.f().get('dusk') == 174, str(c.f()))
    c.out('lucid', 'brw', 'lucid'); n = c.ocr(); c.T(6, kind='g')
    check(f'[{cid}] 세션 밖에서는 루시드에 안 붙고 OCR 도 안 읽음', 'lucid' not in c.f() and c.ocr() == n, f'{c.f()} ocr {n}->{c.ocr()}')
    c.ses('lucid'); c.T(4, kind='g')                              # 루시드 상자를 인식했지만 측정은 안 했음(창은 더스크 값)
    check(f'[{cid}] 새 측정 없이는 루시드 세션에서도 옛 값 안 붙음', 'lucid' not in c.f(), str(c.f()))
    c.out('lucid', 'b', 'lucid'); c.T(kind='r'); c.ses('lucid'); c.T(kind='g', time='00:02:05', dmg=dm(2))
    check(f'[{cid}] 루시드 새 측정 2:05는 루시드에·더스크 유지', c.f().get('lucid') == 125 and c.f().get('dusk') == 174, str(c.f()))

def scen_no_session_read(pg, cid, dm):
    """상자 인식 세션이 아니면 초록 창이 보여도 읽기·저장 없음. 맵 오인식(칼링)이어도 세션 보스(세렌)에 저장"""
    c = Ctx(pg, cid)
    c.out('seren', 'br', 'seren'); c.T(6, kind='g', time='00:09:09', dmg=dm(1))
    check(f'[{cid}] 세션 밖: 저장·OCR 0', c.f() == {} and c.ocr() == 0, f'{c.f()} ocr {c.ocr()}')
    c.out('kaling', 'b', 'kaling'); c.T(kind='r')
    c.ses('seren'); c.T(kind='g', time='00:12:44', dmg=dm(2))
    check(f'[{cid}] 세션 보스(세렌)에 12:44 (칼링 아님)', c.f().get('seren') == 764 and 'kaling' not in c.f(), str(c.f()))

def main():
    os.chdir(ROOT)
    httpd = ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox','--disable-dev-shm-usage'])
            pg = br.new_page(viewport={'width':1280,'height':800}, locale='ko-KR')
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded', timeout=60000)
            pg.evaluate('localStorage.clear()'); pg.reload(wait_until='domcontentloaded'); pg.wait_for_timeout(500)
            pg.evaluate(SETUP)
            dm = lambda n: f'{100+n}조 {1000+n}억'
            for cid in ('solo', 'party'):
                for sc in (scen_serial, scen_adv_bm, scen_dusk_lucid, scen_no_session_read): sc(pg, cid, dm)
            check('pageerror 0', not errs, str(errs[:3]))
            br.close()
    finally:
        httpd.shutdown()
    print('FAILS', len(FAILS)); sys.exit(1 if FAILS else 0)
main()
