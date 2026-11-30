"""b460: 난이도 태그·5분 이하 타이머 기반 상자 탐색, 전투/대기 잠금, 상자 확정 시 감지 난이도 연결."""
import sys, os, subprocess
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import _tutil
from playwright.sync_api import sync_playwright

ROOT = os.environ.get('LIVE_ROOT', str(Path(__file__).resolve().parents[1]))
PORT = _tutil.free_port()
srv = _tutil.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                   cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
bad = []
def check(n, c, v=None):
    print(('PASS ' if c else 'FAIL ') + n, '—', v)
    if not c: bad.append(n)

JS = r'''() => {
  const now = Date.now();
  const reset = () => {
    for (const k of ['rew','rwl','box','mapSt','mapPend','lock','boxCand','rewOff','mapDet','clr','fight','fq','tmLast','tagSeek','mapText','runDiff']) ARX[k]=null;
    ARX.tmFight=0; ARX.tmRew=0; ARX.tmKill=0; ARX.tmT=0; ARX.det={boss:'',diff:'',src:'',cid:''};
    ARX.boxScanT=0; ARX.boxBusy=false;
  };
  const out = {};
  reset();
  // 1) 전투 전용 맵 + 태그, 타이머/체력바 없음 → 탐색 잠금
  ARX.mapText='전설로 거듭나는 운명 <이지>';
  ARX.mapSt={boss:'adversary',kind:'b',diff:'easy',name:'전설로거듭나는운명',src:'전투 맵'};
  out.combatOnly = arRewMap(now);

  // 2) 대기/마을, 태그 없음
  reset();
  ARX.mapText='레헬른';
  ARX.mapSt={boss:'lucid',kind:'w',diff:'',name:'레헬른',src:'대기 맵'};
  out.wait = arRewMap(now);

  // 3) 보상 맵 이름 확정 → 그 보스만
  reset();
  ARX.mapText='의지가 증명된 자리 <이지>';
  ARX.mapSt={boss:'adversary',kind:'r',diff:'easy',name:'의지가증명된자리',src:'보상 맵'};
  const r3=arRewMap(now);
  out.known = r3 && r3.boss==='adversary' && r3.kind==='r' && !r3.tagOnly && r3.diff==='easy';

  // 4) 맵 이름 깨짐 + 이지 태그, 전투 이름과 안 닮음 → 태그 탐색
  reset();
  ARX.mapText='의지갖 중명된 자리 <이지>';
  ARX.mapSt=null;
  const r4=arRewMap(now);
  out.tagOnly = r4 && r4.tagOnly && r4.diff==='easy' && ARX.tagSeek && ARX.tagSeek.diff==='easy';

  // 5) 전투 맵 오탈 + 태그 → 비보상으로 보여 잠금
  reset();
  ARX.mapText='격전의 마천루 <이지>';
  ARX.mapSt=null;
  out.looksBattle = arRewMap(now);

  // 6) 태그 없는 잡글
  reset();
  ARX.mapText='........';
  ARX.mapSt=null;
  out.noTag = arRewMap(now);

  // 7) 공용 맵 + 체력바 → 잠금
  reset();
  ARX.mapText='왕궁 메인홀 <하드>';
  ARX.mapSt={boss:'seren',kind:'br',diff:'hard',name:'왕궁메인홀',src:'전투 맵'};
  ARX.fight={n:3,t:now,boss:'seren'};
  out.hpLock = arRewMap(now);

  // 8) 명확히 18분 타이머(5분 초과) + 체력바 없음 → 잠금
  reset();
  ARX.mapText='왕궁 메인홀 <하드>';
  ARX.mapSt={boss:'seren',kind:'br',diff:'hard',name:'왕궁메인홀',src:'전투 맵'};
  ARX.tmLast={sec:18*60,t:now}; ARX.tmFight=now;
  out.over5 = arRewMap(now);
  out.over5lock = arTimerOver5(now)===true && arTimerRewOn(now)===false;

  // 9) 4:50 + 체력바 없음 + 이름 깨짐 → 적극 개방
  reset();
  ARX.mapText='의지갖 중명된 자리 <이지>';
  ARX.mapSt=null;
  ARX.tmLast={sec:290,t:now}; ARX.tmRew=now;
  const r9=arRewMap(now);
  out.rewTimer = r9 && r9.diff==='easy' && (r9.src==='남은 시간' || r9.tagOnly);

  // 10) 타이머 못 읽음 + 맵/태그 없음 → 열지 않음(못 읽은 것만으로 열지 않음)
  reset();
  ARX.mapText='';
  ARX.mapSt=null;
  out.unreadClosed = arRewMap(now);

  // 11) 타이머 못 읽음 + 보상 맵 확정 → 기존처럼 열림(못 읽어서 닫지 않음)
  reset();
  ARX.mapText='의지가 증명된 자리 <이지>';
  ARX.mapSt={boss:'adversary',kind:'r',diff:'easy',name:'의지가증명된자리',src:'보상 맵'};
  const r11=arRewMap(now);
  out.unreadKeeps = r11 && r11.boss==='adversary';

  // 12) 상자 확정 시 깨진 맵 이름에도 태그 난이도 연결
  reset();
  ARX.mapText='?????? <이지>';
  ARX.tagSeek={diff:'easy',t:now};
  ARX.mapSt=null;
  out.liveDiff = arLiveMapDiff('adversary')==='easy';
  // 칼로스 카오스 태그
  ARX.mapText='공허의눈 <카오스>';
  ARX.tagSeek=null;
  out.liveChaos = arLiveMapDiff('dusk')==='chaos';

  // 13) 4:50 + 체력바 있음 → 잠금
  reset();
  ARX.mapText='왕궁 메인홀 <하드>';
  ARX.mapSt={boss:'seren',kind:'br',diff:'hard',name:'왕궁메인홀',src:'보상 맵'};
  ARX.tmLast={sec:290,t:now}; ARX.tmRew=now;
  ARX.fight={n:3,t:now,boss:'seren'};
  out.rewButHp = arRewMap(now);

  return out;
}'''

try:
    with sync_playwright() as p:
        br=p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
        pg=br.new_page()
        pg.goto(f'http://127.0.0.1:{PORT}/')
        pg.wait_for_function("typeof arRewMap==='function' && typeof arLiveMapDiff==='function' && typeof arTimerRewOn==='function'")
        build=pg.evaluate("()=>document.documentElement.dataset.build")
        check('빌드 번호', build=='b460', build)
        o=pg.evaluate(JS)
        check('전투 전용 맵은 탐색 안 함', o['combatOnly'] is None, o['combatOnly'])
        check('대기 맵은 탐색 안 함', o['wait'] is None, o['wait'])
        check('맵 이름 확정이면 그 보스만', o['known'] is True, o.get('known'))
        check('깨진 이름+이지 태그는 탐색 개방', o['tagOnly'] is True, o.get('tagOnly'))
        check('전투 맵 오탈은 탐색 안 함', o['looksBattle'] is None, o['looksBattle'])
        check('태그 없는 잡글은 탐색 안 함', o['noTag'] is None, o['noTag'])
        check('체력바 있으면 잠금', o['hpLock'] is None, o['hpLock'])
        check('5분 초과 타이머는 전투 잠금', o['over5'] is None and o['over5lock'] is True, {k:o[k] for k in ('over5','over5lock')})
        check('5분 이하+체력바 없음+깨진 이름은 적극 개방', o['rewTimer'] is True, o.get('rewTimer'))
        check('타이머 못 읽음만으로는 열지 않음', o['unreadClosed'] is None, o['unreadClosed'])
        check('타이머 못 읽어도 보상 맵은 유지', o['unreadKeeps'] is True, o.get('unreadKeeps'))
        check('상자 확정에 태그 난이도 연결', o['liveDiff'] is True and o['liveChaos'] is True, {k:o[k] for k in ('liveDiff','liveChaos')})
        check('5분 이하라도 체력바면 잠금', o['rewButHp'] is None, o['rewButHp'])
        br.close()
finally:
    srv.terminate()
print('PASS b460 boxtag' if not bad else 'FAIL '+str(bad))
sys.exit(1 if bad else 0)
