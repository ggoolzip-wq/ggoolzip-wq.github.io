"""b460: 라이브 자동 기록 반지/칠흑 팝업·확정은 캐릭터 기본 난이도가 아니라 감지 난이도를 쓴다."""
import sys, subprocess, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import _tutil
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PORT = _tutil.free_port()
srv = _tutil.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                   cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def bosses(extra):
    # 대적자 하드가 기본, 칼로스 카오스 기본 — 라이브는 둘 다 이지
    d = {
        'adversary': {'enabled': True, 'diff': 'hard', 'party': 1},
        'kalos': {'enabled': True, 'diff': 'chaos', 'party': 1},
        'kaling': {'enabled': True, 'diff': 'hard', 'party': 1},
    }
    d.update(extra)
    return d

C = {'id':'c0','name':'별이꾸는바다','level':283,'job':'히어로','world':'스카니아','isMain':True,'image':'',
     'bosses':bosses({}),'weekly':{'adversary':True,'kalos':True},'monthly':{},'auto':{},'drops':{},'sync':{}}
state={'version':5,'theme':'dark','activeId':'c0','characters':[C],'history':[],'monthHistory':[],'worldOrder':[],'settings':{'accounts':[]}}

ok=[]
def check(name, cond, detail=None):
    if cond:
        ok.append(name); print('  PASS', name)
    else:
        print('  FAIL', name, detail)
        raise AssertionError(f'{name}: {detail}')

PREP = '''() => {
  window.ARX = window.ARX || {det:{}, cfg:{}, runDiff:null};
  const c=S.characters[0];
  c.drops={}; c.dmode={}; c.drev={}; c.dropOut={};
  c.bosses.adversary={enabled:true,diff:'hard',party:1};
  c.bosses.kalos={enabled:true,diff:'chaos',party:1};
  S.activeId=c.id; render();
}'''

try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
    pg=b.new_page(viewport={'width':1280,'height':900}, locale='ko-KR')
    pg.goto(f'http://127.0.0.1:{PORT}/')
    pg.evaluate("s=>{localStorage.clear();localStorage.setItem('mapleBossTracker.v1',JSON.stringify(s))}", state)
    pg.reload(); pg.wait_for_function('typeof openRing==="function" && typeof liveRecDiff==="function"')
    build=pg.evaluate("()=>document.documentElement.dataset.build")
    check('빌드 번호', build=='b460', build)
    pg.evaluate(PREP)

    # 1) 수동(칩) 열기는 캐릭터 설정 하드를 그대로
    r=pg.evaluate('''()=>{
      ARX.det={cid:S.activeId,boss:'adversary',diff:'easy'};
      openRing('adversary|r_white');
      const sub=document.querySelector('#ringSub').innerText;
      const pend=ringPending && ringPending.diff;
      closeRing();
      return {sub,pend,cfg:S.characters[0].bosses.adversary.diff};
    }''')
    check('수동 팝업은 하드', '하드' in r['sub'] and '이지' not in r['sub'], r)
    check('수동은 감지값 고정 안 함', r['pend'] in (None,'',False) and r['cfg']=='hard', r)

    # 2) 자동 기록: 캐릭터는 하드인데 팝업은 이지. 감지값을 지운 뒤 확정해도 이지로 저장
    r=pg.evaluate('''()=>{
      ARX.det={cid:S.activeId,boss:'adversary',diff:'easy'};
      recAuto(()=>openRing('adversary|r_white'));
      const sub=document.querySelector('#ringSub').innerText;
      const pend=ringPending && ringPending.diff;
      const cfgOpen=S.characters[0].bosses.adversary.diff;
      ARX.det={cid:S.activeId,boss:'',diff:''}; // 대기 맵 진출 후 감지 소거를 흉내
      return {sub,pend,cfgOpen};
    }''')
    check('자동 팝업은 이지', '이지' in r['sub'] and '하드' not in r['sub'], r)
    check('자동은 연 순간 이지 고정', r['pend']=='easy' and r['cfgOpen']=='hard', r)
    # 확정(꽝) — 솔로는 블빵 없이 바로 저장될 수도, 블빵이 뜨면 적용 버튼
    pg.evaluate("()=>chooseRing('x')")
    pg.wait_for_timeout(200)
    if pg.locator('#bbModal').count():
        # 솔로면 없거나, 있으면 1인(n)
        if pg.locator('#bbModal [data-bb="n"]').count():
            pg.click('#bbModal [data-bb="n"]')
        pg.wait_for_timeout(200)
    r=pg.evaluate('''()=>{
      const c=S.characters[0];
      return {diff:c.bosses.adversary.diff, drop:c.drops['adversary|r_white'], out:(c.dropOut||{})['adversary|r_white']};
    }''')
    check('확정 후 캐릭터 난이도 이지', r['diff']=='easy', r)
    check('확정 후 백옥 기록', r['drop']==1 and r['out']==['x'], r)

    # 3) 칼로스: 캐릭터 카오스, 라이브 이지, 다른 보스에도 동일
    pg.evaluate(PREP)
    r=pg.evaluate('''()=>{
      ARX.det={cid:S.activeId,boss:'kalos',diff:'easy'};
      recAuto(()=>openRing('kalos|r_white'));
      const sub=document.querySelector('#ringSub').innerText;
      const pend=ringPending && ringPending.diff;
      closeRing();
      return {sub,pend,cfg:S.characters[0].bosses.kalos.diff};
    }''')
    check('칼로스 자동 팝업 이지', '이지' in r['sub'] and '카오스' not in r['sub'], r)
    check('칼로스 취소 시 설정 유지', r['pend']=='easy' and r['cfg']=='chaos', r)

    # 4) 감지값이 그 보스에 없는 난이도면 캐릭터 설정으로 폴백
    pg.evaluate(PREP)
    r=pg.evaluate('''()=>{
      ARX.det={cid:S.activeId,boss:'adversary',diff:'chaos'}; // 대적자에 카오스 없음
      recAuto(()=>openRing('adversary|r_white'));
      const sub=document.querySelector('#ringSub').innerText;
      const pend=ringPending && ringPending.diff;
      closeRing();
      return {sub,pend};
    }''')
    check('없는 난이도는 폴백', '하드' in r['sub'] and not r['pend'], r)

    # 5) det 가 비고 runDiff 만 남아도 자동 기록은 그 값을 씀
    pg.evaluate(PREP)
    r=pg.evaluate('''()=>{
      ARX.det={cid:S.activeId,boss:'',diff:''};
      ARX.runDiff={boss:'adversary',diff:'easy'};
      recAuto(()=>openRing('adversary|r_white'));
      const sub=document.querySelector('#ringSub').innerText;
      const pend=ringPending && ringPending.diff;
      closeRing();
      ARX.runDiff=null;
      return {sub,pend};
    }''')
    check('진행 난이도 보조값으로 이지', '이지' in r['sub'] and r['pend']=='easy', r)

    # 6) 칠흑 상자 자동 확정에도 감지 난이도 적용 (카링 하드 설정, 라이브 노멀)
    pg.evaluate(PREP)
    r=pg.evaluate('''()=>{
      const c=S.characters[0];
      c.bosses.kaling={enabled:true,diff:'hard',party:1};
      ARX.det={cid:c.id,boss:'kaling',diff:'normal'};
      recAuto(()=>openChaos('kaling|chaosbox'));
      const liveHeld = document.querySelector('#chaosModal') ? true : false;
      // 첫 장신구 고르기
      const btn=document.querySelector('#chaosModal [data-cbpick]:not([data-cbpick=""])');
      const pick=btn && btn.dataset.cbpick;
      if(btn) btn.click();
      return {liveHeld, pick, diff:S.characters[0].bosses.kaling.diff};
    }''')
    # applyLiveDiff happens on click before askBbang — even if bb is open, diff should already be normal
    check('칠흑 자동도 감지 난이도', r['diff']=='normal', r)
    if pg.locator('#bbModal').count():
        pg.evaluate("()=>document.querySelector('#bbModal')?.remove()")
    if pg.locator('#chaosModal').count():
        pg.evaluate("()=>document.querySelector('#chaosModal')?.remove()")

    # 7) 모달 없는 자동 기록도 감지 난이도로 맞춤
    pg.evaluate(PREP)
    r=pg.evaluate('''()=>{
      ARX.det={cid:S.activeId,boss:'adversary',diff:'easy'};
      recAuto(()=>changeDrop('adversary|g_life', +1));
      return {diff:S.characters[0].bosses.adversary.diff};
    }''')
    # g_life on easy? changeDrop doesn't check dropsFor — it will try askBbang. applyLiveDiff runs before askBbang for non-ring.
    # Wait - g_life goes through askBbang (delta>0, not ring). applyLiveDiff is called before askBbang. So diff should already be easy.
    check('일반 자동 기록도 이지', r['diff']=='easy', r)

    b.close()
    print('ALL PASS b460:', ', '.join(ok))
finally:
    srv.terminate()
