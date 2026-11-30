"""b459: 대기·마을 오인식 차단, 공용맵 전투 표시, 맵 문자열 정리, 닉네임 접두/01! 보정. 일회성 땜질 없이 모든 보스 일반화."""
import sys, subprocess
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import _tutil
from playwright.sync_api import sync_playwright

port = _tutil.free_port()
srv = _tutil.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
bad = []
def check(n, c, v=None):
    print(('PASS ' if c else 'FAIL ') + n, '—', v)
    if not c:
        bad.append(n)

JS = r'''() => {
  const out = {};
  const reset = () => {
    ARX.runDiff = null; ARX.mapSt = null; ARX.mapPend = null; ARX.rwl = null; ARX.rew = null;
    ARX.lock = null; ARX.box = null; ARX.fight = null; ARX.fq = null; ARX.tmFight = 0; ARX.tmRew = 0;
    ARX.tmKill = 0; ARX.tmLast = null; ARX.det = {cid:'', boss:'', diff:'', src:''};
  };
  const D = t => { ARX.runDiff=null; const d = arDetectBMap(t); return d ? [d.boss, d.diff, d.kind, d.src] : null; };
  const W = t => { ARX.runDiff=null; const d = arKindWaitish(arDetectBMap(t)); return d ? [d.boss, d.diff, d.kind, d.src] : null; };

  // 표 종류(arDetectBMap)는 그대로 — 루시드 보상(태그 있음) / 진힐라 공용 / 칼로스 전투·대기
  out.lucidHard = D('레헬른 악몽의 시계탑 <하드>');
  out.jinhilla = D('고통의 미궁 : 욕망의 제단 <하드>');
  out.kalosB = D('격전의 마천루 <이지>');
  out.kalosW = D('카로테：마천루');
  out.kalosW2 = D('마천루');
  out.kalosW3 = D('카로테마천루');
  out.advR = D('의지가 증명된 자리 <이지>');
  out.lehelnTownDetect = D('레헬른 / 악몽의 시계탑'); // 표 종류는 brw 유지

  // 상태 경로: 태그·HUD 없는 공용맵은 대기
  out.lehelnTown = W('레헬른 / 악몽의 시계탑');
  out.clockNoTag = W('악몽의 시계탑');
  out.clockHard = W('악몽의 시계탑 <하드>');
  out.jinhillaW = W('고통의 미궁 : 욕망의 제단 <하드>');
  out.advKeep = W('의지가 증명된 자리 <이지>');

  // 지역명: 짧은 레헬른 ≠ 꿈의도시레헬른, 오탈은 허용
  out.regShort = arRegMatch('레헬른', '꿈의도시레헬른');
  out.regExact = arRegMatch('꿈의도시레헬른', '꿈의도시레헬른');
  out.regTypo = arRegMatch('꿈의도사레헬른', '꿈의도시레헬른');

  // 래치: 마천루는 즉시 해제, 묶음 유사도로 유지 금지
  reset();
  ARX.rwl = {boss:'kalos', names:['카로테 마천루'], diff:0, t:Date.now(), other:'', diff0:'easy'};
  ARX.rew = {boss:'kalos', diff:'easy', hash:null};
  const simW = arRwlSim('마천루');
  arRwlCheck('마천루');
  out.kalosLatchSim = simW;
  out.kalosLatchGone = !ARX.rwl && !ARX.rew;

  // 마을(루시드 공용, 태그 없음)도 즉시 해제 — 칼로스 래치가 시계탑을 보상으로 이어가지 않음
  reset();
  ARX.rwl = {boss:'kalos', names:['카로테 마천루'], diff:0, t:Date.now(), other:'', diff0:'easy'};
  ARX.rew = {boss:'kalos', diff:'easy', hash:null};
  arMapState('레헬른 / 악몽의 시계탑', Date.now());
  out.townAfterKalos = {
    rwl: !!ARX.rwl, rew: !!ARX.rew,
    kind: ARX.mapSt && ARX.mapSt.kind,
    src: ARX.mapSt && ARX.mapSt.src,
    boss: ARX.mapSt && ARX.mapSt.boss
  };

  // 같은 보스 보상맵은 래치 유지 (세렌 공용 + 태그)
  reset();
  ARX.rwl = {boss:'seren', names:['왕궁 메인홀'], diff:0, t:Date.now(), other:'', diff0:'hard'};
  ARX.rew = {boss:'seren', diff:'hard', hash:null};
  const simS = arRwlSim('세르니움 왕궁 메인홀 <하드>');
  arRwlCheck('세르니움 왕궁 메인홀 <하드>');
  out.serenKeep = simS >= .3 && !!ARX.rwl;

  // 대적자 보상 전용은 대기 강등 없음
  reset();
  ARX.mapSt = {boss:'adversary', kind:'b', diff:'easy', name:'전설로거듭나는운명', src:'전투 맵', t:Date.now()};
  arMapState('전설로 거듭나는 운명 <이지>', Date.now());
  arMapState('의지가 증명된 자리 <이지>', Date.now());
  arMapState('의지가 증명된 자리 <이지>', Date.now());
  out.advReward = ARX.mapSt && [ARX.mapSt.kind, ARX.mapSt.src];

  // 전투 HUD가 있으면 공용맵 표시는 전투 맵
  reset();
  ARX.mapSt = {boss:'jinhilla', kind:'br', diff:'hard', name:'욕망의제단', src:'보상 맵', t:Date.now()};
  ARX.fight = {boss:'jinhilla', key:'욕망의제단', t0:Date.now(), t:Date.now(), n:2, s0:Date.now()};
  arMapSrcRefresh(Date.now());
  out.jhFightSrc = ARX.mapSt.src;
  ARX.fight = null;
  arMapSrcRefresh(Date.now());
  out.jhRewSrc = ARX.mapSt.src;

  // 맵 확정 문자열 정리
  out.cleanDup = arMapKey('카로테카로테마천루<0||>');
  out.cleanJunk = arMapKey('고통의미궁혹망의제단<하드>12트니0어디든');
  out.cleanOk = arMapKey('카로테 마천루 <이지>');

  // 깨진 난이도 태그(<카모스:  1)는 대기로 강등하지 않음 — 더스크 보상 맵
  out.duskBroken = W('므렀| 공허의 눈 <카모스:                          1');
  out.duskClosed = W('므러| 공허의 눈 <카모스>');
  out.bossTown = (ARX.runDiff=null, arDetectBoss('레헬른 / 악몽의 시계탑'));
  out.bossDusk = (ARX.runDiff=null, arDetectBoss('므러| 공허의 눈 <카모스>'));

  // 닉네임 보정
  out.fixLv = arNameTextFix('ㄴ7.283 별이꾸는바다').trim();
  out.fix01 = arNameTextFix('별01!꾸는바다').trim();
  out.fixLv2 = arNameTextFix('Lv.283 별이꾸는비다').replace(/[^가-힣]/g,'');

  return out;
}'''

try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--no-sandbox'])
        pg = b.new_page()
        pg.route('https://**/*', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{port}')
        o = pg.evaluate(JS)
        check('루시드 하드 보상 표 종류 유지', o['lucidHard'][:3] == ['lucid', 'hard', 'brw'], o['lucidHard'])
        check('진힐라 하드 표 종류 유지', o['jinhilla'][:3] == ['jinhilla', 'hard', 'br'], o['jinhilla'])
        check('칼로스 전투 유지', o['kalosB'][:3] == ['kalos', 'easy', 'b'], o['kalosB'])
        check('칼로스 대기 콜론', o['kalosW'][:3] == ['kalos', '', 'w'], o['kalosW'])
        check('칼로스 대기 마천루', o['kalosW2'][:3] == ['kalos', '', 'w'], o['kalosW2'])
        check('칼로스 대기 붙여쓰기', o['kalosW3'][:3] == ['kalos', '', 'w'], o['kalosW3'])
        check('대적자 보상 전용 유지', o['advR'][:3] == ['adversary', 'easy', 'r'], o['advR'])
        check('마을 시계탑은 표에서 brw(상태 경로와 분리)', o['lehelnTownDetect'] and o['lehelnTownDetect'][0]=='lucid' and 'r' in o['lehelnTownDetect'][2], o['lehelnTownDetect'])
        check('마을 시계탑 상태 경로는 대기', o['lehelnTown'][2]=='w' and o['lehelnTown'][3]=='대기 맵', o['lehelnTown'])
        check('태그 없는 시계탑만 있어도 대기', o['clockNoTag'][2]=='w' and o['clockNoTag'][3]=='대기 맵', o['clockNoTag'])
        check('하드 태그 시계탑은 보상 유지', o['clockHard'][2]=='brw' and o['clockHard'][3]=='보상 맵', o['clockHard'])
        check('진힐라 태그 있으면 대기 강등 없음', o['jinhillaW'][2]=='br', o['jinhillaW'])
        check('대적자 보상 전용은 대기 강등 없음', o['advKeep'][2]=='r', o['advKeep'])
        check('레헬른 ≠ 꿈의도시레헬른', o['regShort'] is False, o['regShort'])
        check('지역명 정확 일치', o['regExact'] is True, o['regExact'])
        check('지역명 오탈 허용', o['regTypo'] is True, o['regTypo'])
        check('마천루 유사도 0 (부분 문자열로 유지 금지)', o['kalosLatchSim']==0, o['kalosLatchSim'])
        check('마천루에서 칼로스 래치 즉시 해제', o['kalosLatchGone'] is True, o['kalosLatchGone'])
        check('레헬른 마을 진입 시 래치 해제+대기 표시',
              o['townAfterKalos']['rwl'] is False and o['townAfterKalos']['rew'] is False
              and o['townAfterKalos']['kind']=='w' and o['townAfterKalos']['src']=='대기 맵',
              o['townAfterKalos'])
        check('세렌 보상(태그) 래치 유지', o['serenKeep'] is True, o['serenKeep'])
        check('대적자 전투→보상 확정', o['advReward'] and o['advReward'][0]=='r' and o['advReward'][1]=='보상 맵', o['advReward'])
        check('진힐라 전투 잠금 중 표시는 전투 맵', o['jhFightSrc']=='전투 맵', o['jhFightSrc'])
        check('잠금 해제 후 표시는 보상 맵', o['jhRewSrc']=='보상 맵', o['jhRewSrc'])
        check('지역명 중복·깨진 태그 정리', o['cleanDup']=='카로테마천루', o['cleanDup'])
        check('태그 뒤 잡음 제거', o['cleanJunk']=='고통의미궁혹망의제단<하드>', o['cleanJunk'])
        check('정상 태그 유지', o['cleanOk']=='카로테마천루<이지>', o['cleanOk'])
        check('더스크 깨진 태그 보상 유지', o['duskBroken'] and o['duskBroken'][0]=='dusk' and 'r' in o['duskBroken'][2], o['duskBroken'])
        check('더스크 닫힌 태그 카오스', o['duskClosed'] and o['duskClosed'][0]=='dusk' and o['duskClosed'][1]=='chaos' and 'r' in o['duskClosed'][2], o['duskClosed'])
        check('마을 시계탑은 보스 기록 대상 아님', o['bossTown'] is None, o['bossTown'])
        check('더스크 태그 있으면 보스 인정', o['bossDusk'] and o['bossDusk']['boss']=='dusk', o['bossDusk'])
        check('닉 접두 제거', '별이꾸는바다' in o['fixLv'] and '283' not in o['fixLv'], o['fixLv'])
        check('이→01! 복원', o['fix01']=='별이꾸는바다', o['fix01'])
        check('Lv 접두 제거', o['fixLv2']=='별이꾸는비다', o['fixLv2'])
        b.close()
finally:
    srv.terminate()
print('PASS b459' if not bad else 'FAIL '+str(bad))
sys.exit(1 if bad else 0)
