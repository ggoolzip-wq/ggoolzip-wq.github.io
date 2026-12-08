/* ===== b283: 게임 화면 연결 → 자동 기록 (뼈대) =====
 * 화면 공유(getDisplayMedia) 프레임을 브라우저 안에서만 분석 — 프레임은 어디에도 올리지 않음.
 *  · 아이템 = 드롭 표 아이템 아이콘(ITEM_ICONS) 템플릿 매칭 (바닥에 떨어진 아이콘 · 획득 알림 아이콘)
 *  · 보스·난이도 = 미니맵 맵 이름 OCR (tesseract.js + kor, ./ocr/ 에서 연결할 때만 불러옴)
 *  · 캐릭터 = 화면 캐릭터 이름 OCR → 등록된 캐릭터와 비슷한 이름
 *  · 인식 실패 시 패널의 수동 선택(캐릭터·보스) 사용
 * 기록은 수동 칩 누르기와 같은 changeDrop(key,+1) (같은 저장 키·시세 자동·합계). 이미 기록된 건 건드리지 않음.
 * 조정값은 전부 AR_DEF (localStorage 'mbt_autorec') — 실제 게임 화면을 받은 뒤 여기서 튜닝. */
const AR_KEY='mbt_autorec';
/* b284: 실제 화면(1920x1080, 13장) 기준으로 튜닝. 영역은 전부 화면 비율이라 해상도와 무관.
 *  1순위 = 오른쪽 아래 획득 로그 OCR ('<아이템>.. 아이템을 N 개 얻었습니다') — 자주(logFps) 잘라 읽고, 이전 프레임 줄과 맞춰 새 줄만 1번씩 셈.
 *  2순위 = 가운데 획득 배너('<아이템>를 획득했습니다.') 아이콘 매칭 + 바닥 아이콘 — 로그와 같은 아이템이면 dedup 으로 한 번만. */
const AR_DEF={on:true, nameTpl:true, /* t603: 투표로 확정된 닉네임만 이미지 학습 → 재접속·변경 시 한 번 대조로 즉시 */ fps:3, ocrEvery:3000, ocrTimeout:6000, logFps:6, stickySec:600,
  item:{x:0,y:.2,w:1,h:.76},      // 바닥·공중 아이콘 찾는 영역 (b287: 화면 전체 폭 — 왼쪽 끝 상자도)
  banner:{x:.25,y:.15,w:.5,h:.17}, // b288: 위쪽 '남은 시간' 타이머 상자(y<.145)가 불멸의 유산으로 오인식돼 제외  // 가운데 획득 배너 (아이콘)
  log:{x:.68,y:.55,w:.32,h:.33},  // 오른쪽 아래 획득 로그 (OCR, 1순위)
  map:{x:0,y:0,w:.2,h:.08},       // 왼쪽 위 미니맵 제목 '지역 맵이름 <난이도>' (b285: 미니맵 펼친 배치는 제목이 두 줄로 아래에 있음)
  name:{x:0,y:.957,w:.2,h:.026},  // 왼쪽 아래 상태바 'Lv.285 캐릭터' (이름표는 파티원도 있어서 안 씀)
  iconPx:0,       // 바닥 아이콘 템플릿 크기(px) 0 = 자동 (b287: 1080 높이에서 71px ±6% — 실제 화면 13장으로 맞춤)
  detailKeys:['eye','sos'], /* b443 (t705u·t714u 진힐라 고근 오기록): b405 안대와 같은 세부 윤곽 검사(인접 화소 변화량 ≥ 실제 아이콘의 55%) 대상 아이템. 고근은 진힐라 보상 맵 연두색 빛(번진 빛 = 윤곽 0.02~0.43)에 .75로 맞음, 진짜 고근(회전·밝기·빛 위 합성 60장) 0.69~1.31 */ groundThr:.75,  // b287: 바닥 아이콘 기준 (정답 .79~.94 / 엉뚱한 곳 ≤ .66)
  groundSad:45,   // b287: 색 차이(평균 절대값) 상한 — 실제 화면 13장: 정답 24~39 / 닮은 바닥·이펙트 47~146 (가려진 경우 ×1.4)
  air:true,       // b287: 공중(회전·눌림) 아이템도 — b289: 보상 상자 깨진 직후 위로 튀어 오른 아이템(바닥 떨어지기 전 ~1초)은 '공중 감시'가 따로 맡음
  airFps:6,       // (b292: 평소 값 — 보상 맵이거나 상자 깬 직후엔 airBurstFps)
  airBurstFps:30, // b292: 보상 맵에 있거나 상자 깬 직후(airBurstSec 초) 공중 띠를 이 fps 로 뜸 — 밀린 프레임은 버리고 최신 것만
  airBurstSec:4,  // b292: 상자 깬 순간(공중 후보·바닥 영역 변화) 뒤 몇 초 동안 full-rate
  airMaxH:720,    // b292: 공중 띠를 이 높이(화면 기준) 이하로 줄여 떠서 Worker 로 (1080p → 0.67배, 0 = 원본)
  itemBurstFps:10, // b292: 같은 구간 바닥 찾기 최대 횟수/초 (이전 것 끝나야 — 밀리면 건너뜀)
  airStale:200,   // b292: 전체 검사 안 한 띠 프레임이 최신보다 이만큼(ms) 오래되면 버림(큐에 안 쌓음)       // b289: 공중 감시 — 초당 이만큼 위쪽 띠를 떠서 큐(최신 것 위주) → Worker 매칭 (예전: 3fps 중 바닥 찾기 2회/초 → 1초 공중 구간에 1~2번만 봄)
  airBand:{x:0,y:.08,w:1,h:.64}, // b293: 바닥 바로 위(y .72)까지 확장 — 20개 영상 실측: 아이템이 y≈.46 에서 생성돼 바닥 .75 로 떨어짐. b289: 공중 아이템이 날아다니는 띠 (v01·v07·v11 실제: 1080 높이 기준 y 150~560)
  airStep:10,     // b289: 회전 간격(도) — 45도 간격이면 사이 각도에서 점수 .45~.6 으로 떨어져 놓침 (10도: v11 백옥 공중 프레임 13장 중 6장 ≥ .78, 15도: 4장)
  airCand:.7,     // b289: 전체 검사에서 이 이상이면 '후보' → 보관해 둔 앞뒤 프레임을 그 근처만 다시 봄 (기록은 airThr·airSad 넘은 것만)
  airKeep:10,     // b289: 보관할 띠 프레임 수 (airFps 6 → 약 1.7초)
  airWin:1.2,     // b289: 후보 앞뒤 몇 초까지 다시 볼지
  airThr:.73,     // b296: WZ 원본 아이콘 기준 (v01·v07·v11 백옥 .73~.91). b289: 공중 기준 (v01·v07·v11 백옥 .78~.89 / 엉뚱한 곳·다른 아이콘 ≤ .7)
  airScales:[.62,1],airKeyScales:{mc_:[.62],ipc:[1],'':[1]},airKeyThr:{mc_:.7,eye:.8}, /* b353: 마력이 깃든 안대(eye) 공중 = 데미안 붉은 불꽃 이펙트 오탐 .737~.762 (t657 데미안 80.8~81.7s, v9 40.5s .739, fp_NQ5NW .759) — 참 공중 eye 는 기준 영상에 없음, 바닥 인식(itemLog)은 그대로 */airKeySad:{mc_:30,ipc:30}, // t619: 공중 크기 배율(× 바닥 기준 px) — 영상 B 메멘토 큐브는 48px(=.65배), 주보 결정석은 1배
  airKoStep:20,airKoRef:10,airKoScales:[1],airKoVmax:24, /* b358: 결정·큐브 말고 나머지(미트라의 분노 상자·백옥·안대…) 공중 검사 — 대략 찾기 20도 간격·크기 1개(예전 10도×2크기 = 4배 일) → 정밀 단계에서 ±10도 이웃까지, 정밀 확인 자리 8→24. 미트라 영상 공중 26프레임: 맞춤 4→11장, 1회 293→131ms (t659) */
  airErode:2,     // t619: 공중 템플릿 가장자리 깎기(px) + 색 흐리기
  airRinv:true,   // t619: 회전 평균 템플릿으로 대략 찾기 (공중 1회 0.3초 → 0.1초 이하)
  airSad:40, airSad2:46, /* b429: 색 차이 40~46 '약한 맞춤'은 한 장만으론 기록 안 하고, 같은 아이템이 다른 프레임에서 움직이며 2번 이상 보이면 기록 (w03 백옥: 진짜인데 색 차이 40.9~45.3이라 실행마다 놓치던 것) */
       // b289: 공중 색 차이 상한 (정답 24~37, 빗나간 각도 ≥ 40)
  itemFps:2,      // b287: 바닥·공중 찾기 최대 횟수/초 (화면이 바뀐 때만, Worker 에서)
  prev:1,         // b287: 미리보기 갱신 횟수/초 (0 = 숨김)
  bannerPx:0,     // 배너 아이콘 템플릿 크기(px) 0 = 자동 (41px×UI배율 — b430 실영상 측정)
  margin:.04,     // 1등 아이콘이 2등보다 이만큼 높아야 인정
  ds:4,           // 대략 찾기 축소 배율
  thr:.84,        // 아이콘 일치 점수 (NCC, -1~1) 기준 — 실제 배너: 정답 .88 / 닮은 상자 .80 / 배너 없음 < .5
  confirm:1,      // b333: 아이템 인식은 보상 맵에서만 → 1번 보이면 확정 (같은 아이템 중복은 추적(arTrack)·dedupSec 으로 막음)
  shapeTol:.2,   // b436 (t586u): 최종 점수 ≤ 모양 점수(채널별 평균 뺀 NCC)+.2 — 색 치우침만 같은 곳(불멸의 유산 .80~.86 오탐, 모양 ≤.42) 차단. 진짜 아이콘은 모양 .75~.89
  bannerThr:.7,   // b286: 배너 순간 감시(바뀐 프레임만) 기준 — 보상이 한꺼번에 오면 배너 하나가 1프레임(33ms)만 보임 (v01 백옥 .76)
  watchFps:30,    // b286: 배너 변화 감시 횟수/초 (작은 축소본 비교만, 바뀐 프레임만 아이콘 매칭)
  dedupSec:120,   // 같은 아이템 다시 기록 막는 시간
  nameThr:.5, mapAlias:{}, cid:'', boss:''};
/* b291 (사용자 규칙): 보스 보상 맵 18개만 읽음 — 미니맵이 이 맵 이름(+ <난이도>)일 때만 보스를 정하고 아이템을 인식.
   입구·전투 맵·마을 등 다른 맵은 전부 무시 (보스 안 바꿈, 기록 안 함). 근거: /workspace/b287/boss_maps.md */
/* b442 (t708u): 자쿰·피에르·반반·블러디퀸·벨룸·매그너스·파풀라투스는 보상 맵 자동 인식 대상 아님 — 인식기(후보·수동 보스·맵 등록·기록)에서만 뺌. 보스 현황·수동 기록·수익·드롭표(app.js)·기존 기록은 그대로 */
const AR_SKIP=new Set(['zakum','pierre','vonbon','queen','vellum','magnus','papulatus']), arBossOn=id=>!!id&&!AR_SKIP.has(id);
const AR_REWARD=[['고요해진함선','lotus'],['세계수정상','damien'],['고요한제단','slime'],['악몽의시계탑','lucid'],['바스러지는빛','will'],['공허의눈','dusk'],
  ['욕망의제단','jinhilla'],['끝에가까운곳','dunkel'],['존재하지않는공간','blackmage'],['왕궁메인홀','seren'],['카로테마천루','kalos'],['의지가증명된자리','adversary'],
  ['빛을되찾은사계','kaling'],['잠든환상','star'],['솔라툼의유산','bellona'],['해방된나무정상','limbo'],['폭풍이사그라든여명','baldrix'],['적막한용광로','jupiter']];
/* b401: 검마 존재하지 않는 공간은 전투/보상 공용(br). b 전용이면 보상 래치가 같은 맵을 다른 맵으로 보고 반복 해제됨. */
const AR_BMAP=[["코어 입구","lotus","w"],["경계하는 코어","lotus","b"],["해방된 코어","lotus","b"],["폭주하는 함선","lotus","b"],["고요해진 함선","lotus","r"],["세계수 정상으로 가는 길","damien","w"],["세계수 정상","damien","br"],["가디언 엔젤 슬라임의 제단","slime","w"],["라무라무 신전","slime","b"],["고요한 제단","slime","r"],["악몽의 시계탑","lucid","brw"],["몽환의 숲","lucid","b"],["무너지는 시계탑","lucid","b"],["거울에 비친 빛의 신좌","will","w"],["회절의 회랑","will","b"],["깊은 거울","will","b"],["바스러지는 빛","will","br"],["공허의 눈 앞","dusk","w"],["공허의 눈","dusk","br"],["욕망의 제단 입구","jinhilla","w"],["욕망의 제단","jinhilla","br"],["끝에 가까운 곳 앞","dunkel","w"],["끝에 가까운 곳","dunkel","br"],["거인의 심장","blackmage","rw"],["어둠의 신전","blackmage","b"],["어둠의 왕좌","blackmage","b"],["시작과 끝의 경계","blackmage","b"],["존재하지 않는 공간","blackmage","br"],["왕궁 메인홀","seren","brw"],["세계의 경계","seren","b"],["마천루","kalos","w"],["카로테 마천루","kalos","br"],["격전의 마천루","kalos","b"],["의지가 시작되는 곳","adversary","w"],["물러서지 않는 용기","adversary","b"],["진실을 꿰뚫는 지혜","adversary","b"],["전설로 거듭나는 운명","adversary","b"],["의지가 증명된 자리","adversary","r"],["사계가 머무는 누각","kaling","w"],["침공 저지","kaling","b"],["생기를 잃은 봄","kaling","b"],["빛을 잃은 여름","kaling","b"],["색을 잃은 가을","kaling","b"],["참혹의 겨울","kaling","b"],["죽음을 두른 사계","kaling","b"],["빛을 되찾은 사계","kaling","r"],["현혹의 신전","star","w"],["찬란한 연회장","star","b"],["환영이 벗겨진 폐허","star","b"],["잠든 환상","star","r"],["추방자의 협곡","bellona","w"],["테네아 신전","bellona","b"],["저주받은 테네아 신전","bellona","b"],["솔라툼의 유산","bellona","r"],["눈물이 스며든 신전","limbo","w"],["재현된 진리의 공간","limbo","b"],["재현된 사념의 공간","limbo","b"],["림보의 무의식","limbo","b"],["해방된 나무 정상","limbo","r"],["밤과 환영의 성소","baldrix","w"],["침묵당한 성전","baldrix","b"],["섭리를 벗어난 성당","baldrix","b"],["적의에 물든 성소","baldrix","b"],["격동하는 마력의 서편","baldrix","b"],["격동하는 마력의 중심","baldrix","b"],["격동하는 마력의 동편","baldrix","b"],["백야로 물든 설원","baldrix","b"],["폭풍이 사그라든 여명","baldrix","r"],["질서와 혼돈의 굴레","jupiter","w"],["균형과 질서의 영역","jupiter","b"],["적막한 용광로","jupiter","r"]]; /* t538: [맵 이름(지역·<난이도> 뺌), 보스, 종류 b=전투 r=보상 w=대기] — /workspace/bossmaps/boss_maps.json 에서 생성 */
const AR_DIFFW=[['익스트림','extreme'],['카오스','chaos'],['노멀','normal'],['노말','normal'],['하드','hard'],['이지','easy']];
const ARX={logPrev:[], lastLog:0, logText:'', logBusy:false, counted:[], cfg:null, stream:null, video:null, timer:0, busy:false, ocr:null, ocrP:null, lastOcr:0, mapText:'', nameText:'',
  det:{cid:'',boss:'',diff:'',src:''}, hits:{}, recent:{}, recentVia:{}, log:[], tpl:null, tplKey:'', lastScore:[]};
try{ ARX.cfg=Object.assign({},AR_DEF,JSON.parse(localStorage.getItem(AR_KEY)||'{}')); }catch(e){ ARX.cfg=Object.assign({},AR_DEF); }
if(!ARX.cfg.v288){ ARX.cfg.v288=1; const b=ARX.cfg.banner; if(b&&b.y===.1&&b.h===.2) ARX.cfg.banner=Object.assign({},AR_DEF.banner); }
/* b297ui: 영역은 항상 고정값 — 저장된 사용자 영역 무시 */
if(!ARX.cfg.v353){ ARX.cfg.v353=1; ARX.cfg.airKeyThr=Object.assign({},ARX.cfg.airKeyThr||{},{eye:AR_DEF.airKeyThr.eye}); } /* b353: 저장된 airKeyThr 에도 eye .8 */
if(!ARX.cfg.v333){ ARX.cfg.v333=1; ARX.cfg.confirm=1; } /* b333: 저장된 confirm:2 를 1로 */
for(const k of ['log','banner','item','map','name','airBand']) ARX.cfg[k]=Object.assign({},AR_DEF[k]);
if(!ARX.cfg.v285){ ARX.cfg.v285=1; const m=ARX.cfg.map; if(m&&m.h===.045&&!m.y) m.h=AR_DEF.map.h; if(ARX.cfg.logFps===4) ARX.cfg.logFps=AR_DEF.logFps; } // b285: 예전 기본값 저장된 경우만 새 기본값으로
const arSave=()=>{ try{ localStorage.setItem(AR_KEY,JSON.stringify(ARX.cfg)); }catch(e){} };
const arNorm=s=>String(s||'').replace(/[^0-9a-zA-Z가-힣\u1100-\u11FF]/g,'');
function arLev(a,b){ const m=a.length,n=b.length; if(!m) return n; if(!n) return m; let p=[...Array(n+1).keys()];
  for(let i=1;i<=m;i++){ const q=[i]; for(let j=1;j<=n;j++) q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=q; } return p[n]; }
/* 한글을 자모로 풀어서 비교 (OCR 이 '터→더', '솔→플' 처럼 획 하나 틀리는 걸 부분 점수로) */
function arJamo(s){ let o=''; for(const ch of String(s||'')){ const c=ch.charCodeAt(0)-0xAC00; if(c>=0&&c<11172){ o+=String.fromCharCode(0x1100+Math.floor(c/588),0x1161+Math.floor(c%588/28)); if(c%28) o+=String.fromCharCode(0x11A7+c%28); } else o+=ch; } return o; }
function arSimJ(text,word){ return arSim(arJamo(arNorm(text)),arJamo(arNorm(word))); }
function arSim(text,word){ const t=arNorm(text), w=arNorm(word); if(!t||!w) return 0; if(t.includes(w)) return 1; let best=0;
  for(let L=Math.max(1,w.length-1);L<=w.length+1;L++) for(let i=0;i+L<=t.length;i++) best=Math.max(best,1-arLev(t.slice(i,i+L),w)/w.length);
  if(t.length<w.length) best=Math.max(best,1-arLev(t,w)/w.length); return best; }
/* 보스·난이도: 사용자가 묶은 맵 이름 → 보스 이름 들어 있음 → 난이도 글자 */
/* t538: 표(AR_BMAP)로 맵 이름 → {boss,diff,kind:'b'|'r'|'w'|'br'…,name}. 난이도는 줄 끝 <노멀> 같은 꺾쇠, 없으면 같은 판에서 마지막으로 읽은 난이도 */
const AR_EASYR=/^[이미0oO][지디끼피1lI|]{1,3}$/; const AR_EASYT=/\s*[<"“”:\-~] ?([이미0oO][지디끼피자다따1lI|]{0,3})\s*[>:\-”"〉\[(|]*\s*$/; /* b427 (t561u): 카링 w07 '<이지>'가 '<011>     월 이'(뒤에 큰 공백+잡글)·':011[:'·'-미1:'·'~미디:'·'<미자:'·'<미따'·'<미>'로 읽힘 → 큰 공백(3칸+) 뒤 잡글은 떼고, 여는 기호에 : - ~ 추가, 둘째 글자 자다따 추가. 한 글자('<미>')는 꺾쇠 둘 다 있을 때만. 보스에 이지가 있을 때만 */ function arEasyTag(L,b){ if(!b||!b.diffs.includes('easy')) return false; const m=String(L).match(AR_EASYT); if(!m) return false; return m[1].length>=2||(/</.test(L)&&/>\s*$/.test(L)); } /* b425 (t557u): 실영상 벨로나 v07 '<이지>' 오독 — '<미디-'·'<이1:'·'<미1:'·'"미지:'·'"미끼:'·'“011'·'011|>'·'“0||>'(꺾쇠→따옴표, 이지→숫자). 줄 끝 꺾쇠·따옴표 뒤 짧은 조각이 이 꼴일 때만 이지(보스에 이지 있을 때) */
/* b428 (t564u·t565u): 일반 난이도 판별 — 줄 끝 조각(꺾쇠·따옴표·:·ㆍ·-·~·괄호·공백 뒤 2~5글자)을 그 보스의 난이도 이름들과 자모로 비교해 가장 가까운 것(.6 이상, 다른 난이도와 .15 이상 차이). 오타마다 규칙을 더하지 않음 */
function arDiffTail(L,b){ const m=String(L||'').replace(/[\s>〉\]):\-”"|~.,_`']+$/,'').match(/(?:^|[<"“:：ㆍ·\-~(\s])\s*([^\s<"“:：ㆍ·\-~(]{2,5})$/); if(!m) return ''; const S={}; for(const [w,k] of AR_DIFFW){ if(b&&!b.diffs.includes(k)) continue; S[k]=Math.max(S[k]||0,arSimJ(m[1],w)); } const R=Object.entries(S).sort((x,y)=>y[1]-x[1]); if(!R.length||R[0][1]<.6||(R[1]&&R[0][1]-R[1][1]<.15)) return ''; return R[0][0]; }
function arTagDiff(L,b){ return arTagDiff0(L,b)||(b?arDiffTail(L,b):''); }
function arTagDiff0(L,b){ if(arEasyTag(L,b)) return 'easy'; { const m=String(L).match(/[<"“”]\s*([가-힣0-9oOlI|]{2,4})\s*[>:\-”"〉]?\s*$/); if(m&&AR_EASYR.test(m[1])&&(!b||b.diffs.includes('easy'))) return 'easy'; } const t=arNorm(L); if(!/[<>]/.test(L)){ /* b417 (t538u): 꺾쇠가 빠진 OCR('솔라톰의유산이지:') — 맵 이름 한글에 난이도 단어가 붙어 줄 끝에 있을 때만 */ const t2=t.replace(/[^가-힣A-Za-z0-9]+$/,''); for(const [w,k] of AR_DIFFW){ if(t2.endsWith(w)&&t2.length>=w.length+2&&(!b||b.diffs.includes(k))) return k; } return ''; } for(const [w,k] of AR_DIFFW) if(t.includes(w)&&(!b||b.diffs.includes(k))) return k;
  const m=L.match(/<\s*([^<>]{1,6})\s*>?\s*$/)||L.match(/<\s*([^<>]{1,6})\s*>/); if(!m) return ''; let best=null; for(const [w,k] of AR_DIFFW){ if(b&&!b.diffs.includes(k)) continue; const s=arSimJ(m[1],w); if(s>=.6&&(!best||s>best.s)) best={k,s}; } return best?best.k:''; }
/* t558: 대기맵 지역명이 전투·보상맵과 다른 보스 (루시드: '꿈의 도시 레헬른' vs '레헬른') */
const AR_WREG={lucid:'꿈의도시레헬른'};
const AR_WFULL={kalos:'카로테마천루'}; /* t585: 지역+대기맵 이름을 ':' 없이 붙인 꼴이 전투맵 이름과 같은 보스 */
/* b459: 지역명 비교는 같은 길이(±1~2)의 오탈만 허용. '레헬른'을 '꿈의도시레헬른'과 같은 대기로 보지 않음 */
function arRegMatch(a,b){ const x=arNorm(a||''), y=arNorm(b||''); if(!x||!y) return false; if(x===y) return true; const lo=x.length<=y.length?x:y, hi=x.length<=y.length?y:x; if(lo.length<6||hi.length-lo.length>2) return false; return arSimJ(x,y)>=.86; }
function arHasDiffHint(L){ const s=String(L||''); if(/<\s*[^<>]{1,8}\s*>?/.test(s)) return true; /* b459: 닫는 꺾쇠가 없거나 뒤에 잡음이 붙은 난이도 태그(<카모스:  1)도 힌트 */ try{ if(typeof arTagDiff==='function'&&arTagDiff(s,null)) return true; }catch(e){} const n=arNorm(s); if(AR_DIFFW.some(([w])=>n.includes(w))) return true; if(/카모스/.test(s)) return true; return false; }
function arCombatHudOn(now){ now=now||Date.now(); if(typeof arTimerFight==='function'&&arTimerFight(now)) return true; const last=ARX.tmLast; if(last&&last.sec>302&&now-(last.t||0)<4000) return true; const F=ARX.fight; if(F&&F.n>=2&&now-(F.t||0)<AR_FIGHT_HOLD) return true; const Q=ARX.fq; if(Q&&Q.hp&&now-Q.hp<4000) return true; return false; }
/* b459: 전투 잠금·18분 타이머가 살아 있으면 공용 맵(br/brw)도 화면 표시는 '전투 맵' */
function arMapSrcOf(kind,now,M){ now=now||Date.now(); if(!kind||(kind==='w')||(!kind.includes('b')&&!kind.includes('r'))) return '대기 맵'; if(kind.includes('r')&&kind.includes('b')&&(arCombatHudOn(now)||(typeof arFightOn==='function'&&arFightOn(M||ARX.mapSt,now)))) return '전투 맵'; if(kind.includes('r')) return '보상 맵'; if(kind.includes('b')) return '전투 맵'; return '대기 맵'; }
function arMapSrcRefresh(now){ const M=ARX.mapSt; if(!M||!M.kind) return; const src=arMapSrcOf(M.kind,now||Date.now(),M); if(M.src!==src){ M.src=src; try{ arLivePaint(); }catch(e){} } }
function arMapOcrBump(now){ now=now||Date.now(); ARX.mOcrGen=(ARX.mOcrGen||0)+1; ARX.mapAfterDark=now; ARX.mOcrT=0; ARX.mapBusy=false; } /* b459: 암전·전투 종료·전투맵 제목칸 변화 때 진행 중 글자 인식을 버리고 0.25초 간격으로 다시 읽음 */
/* b459: 난이도 태그·체력바·보스 타이머가 모두 없는 공용 맵(br/brw)은 마을·대기로 본다. 표 종류(arDetectBMap)는 그대로 두고, 상태·래치·표시에만 적용. 상속된 runDiff 난이도는 쓰지 않음(같은 이름 마을이 이전 난이도를 이어받지 않게). 보상 전용(r)은 그대로. */
function arKindWaitish(D,now){ if(!D||!D.kind) return D; if(!D.kind.includes('r')||D.kind==='r') return Object.assign({},D,{src:arMapSrcOf(D.kind,now,D)}); if(ARX.tplNoDiff||arHasDiffHint(D.raw||'')||arCombatHudOn(now)) return Object.assign({},D,{src:arMapSrcOf(D.kind,now,D)}); return Object.assign({},D,{kind:'w',src:'대기 맵'}); } /* b459: 템플릿은 난이도 글자를 안 믿으므로 대기 강등 하지 않음 */
function arRwlWaitName(boss,t){ const n=arNorm(t||'').replace(/[^가-힣]/g,''); if(!n||n.length<2||!boss) return false; return AR_BMAP.some(([nm,id,k])=>{ if(id!==boss||k!=='w') return false; return n===arNorm(nm); }); }
function arRwlIsWait(boss,t,D){ if(D&&D.kind==='w') return true; /* b459: 같은 보스든 다른 보스든 대기·마을이면 보상 래치 즉시 해제 */ if(D&&D.boss===boss&&D.kind&&!D.kind.includes('r')&&!D.kind.includes('b')) return true; if(D&&D.boss===boss&&(D.kind==='b'||D.kind==='r'||(D.kind&&D.kind.includes('b')&&!D.kind.includes('w')))) return false; return arRwlWaitName(boss,t)||arRwlWaitName(boss,(D&&D.name)||''); }
function arRwlRelease(){ const L=ARX.rwl; if(!L) return; try{ arRewOffMark(L.boss); }catch(e){} ARX.rwl=null; ARX.recPend=[]; ARX.rew=null; ARX.lock=null; ARX.box=null; ARX.mapDet=null; ARX.mapSt=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; try{ arLivePaint(); }catch(e){} }
/* b459: 닉네임 OCR 접두(Lv·ㄴ7.283)와 '이'→'01!' 흔들림을 글자열에서 먼저 고침 */
function arNameTextFix(s){ let t=String(s||''); t=t.replace(/(?:^|[\s|])(?:Lv\.?|LV\.?|lv\.?|[LlI|][vV]\.?|ㄴ\/?\.?|ㄴ)[\.\s]*[0-9OoIl|]+(?:[\.\s][0-9OoIl|]+){0,2}(?=\s|$)/g,' '); t=t.replace(/([가-힣])(?:0[1lI!]|O[1lI!]|01!|0!|[lI]!)([가-힣])/g,'$1이$2'); return t; }
/* b459: 맵 확정 문자열 — 난이도 태그 뒤 잡음 제거, 잘못된 꺾쇠 제거, 지역명 연속 중복 제거 */
function arMapTextClean(t){ let s=String(t||'').replace(/\s+/g,' ').trim(); const m=s.match(/^(.*)<\s*([^<>]{0,12})\s*>/); if(m){ const inn=arNorm(m[2]); const ok=AR_DIFFW.some(([w])=>inn===w||(inn.length>=2&&(inn.includes(w)||w.includes(inn)))); s=ok?(m[1].trim()+'<'+m[2].trim()+'>'):m[1].trim(); } else s=s.replace(/<.*$/,'').trim(); const only=s.replace(/[^가-힣]/g,''); for(let n=2;n<=6;n++){ if(only.length>=n*2&&only.slice(0,n)===only.slice(n,2*n)){ let left=n,out=''; for(const ch of s){ if(/[가-힣]/.test(ch)&&left>0){ left--; continue; } out+=ch; } s=out.replace(/\s+/g,' ').trim(); break; } } return s; }
function arTail4(w,id){ const C=ARX.tail4||(ARX.tail4={}); if(C[w]!==undefined) return C[w]; const t=w.slice(-4); return C[w]=!AR_BMAP.some(([n2,i2])=>i2!==id&&arNorm(n2).endsWith(t)); }
function arMapTailOk(nm,w,L){ /* b420 (t545u): t625를 확장. ① 꺾쇠 또는 줄 끝 난이도 단어(하드 등). ② 끝 4글자가 정확하거나, 앞 3글자(가까운)가 같고 마지막 글자만 자모 .8(곳→끗·꽃·꽂). ③ 대기맵 '…앞'은 앞을 떼고 같은 규칙. */
  const hasDiff=/<[^<>]*>?\s*$/.test(L)||AR_DIFFW.some(([dw])=>arNorm(L).endsWith(dw));
  const near=(a,b)=>{ if(a===b) return 1; if(a.length<4||b.length<4) return 0; const x=a.slice(-4), y=b.slice(-4); if(x===y) return 1; return x.slice(0,3)===y.slice(0,3)?arSimJ(x,y)>=.8:x.slice(1,3)===y.slice(1,3)&&arSimJ(x,y)>=.7; }; /* b425 (t557u): 듄켈 v04 전투 '을메 기까운 꽂'·'플매 기까운 끗'(가→기, 곳→꽂·끗 = 자모 3개, .7) — 가운데 2글자(까운)가 정확히 같으면 자모 .7까지. 꺾쇠/난이도·표에서 유일한 끝 4글자·6글자 이상 조건은 그대로 */
  if(w.endsWith('앞')&&nm.endsWith('앞')) return near(nm.slice(0,-1),w.slice(0,-1));
  return hasDiff&&near(nm,w); }
function arDetectBMap(text){ let best=null, alt=[], lc=[], near=null, AS=[]; /* b428 (t564u·t565u): 일반 판별 — 줄마다 표의 모든 맵 이름과 자모 유사도를 재서 1등·(다른 보스) 2등을 구하고, 1등이 길이별 기준(5글자+ .75, 그 밖 .85; 난이도 꼬리 없으면 +.05)을 넘고 2등과 .1 이상 차이 나면 그 맵. 아래 개별 규칙이 아무것도 못 찾았을 때 씀 */
  for(const line of String(text||'').split('\n')){ let L=line.trim(); if(!L) continue; { const g=L.split(/\s{3,}/); if(g.length>1&&(AR_EASYT.test(g[0])||/<[^<>]{1,6}>\s*$/.test(g[0]))&&(g[0].match(/[가-힣]/g)||[]).length>=5) L=g[0]; } /* b430: y19 듄켈 '에 가까운 곳 <까드>      :     벅' — <난이도> 태그 뒤 빈칸 3개 이상 + 잡글이면 태그까지만 (예전엔 태그가 이름에 섞여 9.5초까지 맵 미인식·상자 놓침) */ const eT=AR_EASYT.exec(L), Ln=eT&&!/<[^<>]*>?\s*$/.test(L)&&(L.slice(0,eT.index).match(/[가-힣]/g)||[]).length>=4?L.slice(0,eT.index):L; /* b427 (t561u): 위 AR_EASYT 꼬리(':011[:'·'-미1:')는 이름에서 떼고 봄 — 예전엔 ':' 뒤 '011['이 이름이 되어 줄 전체를 버림 */ const sg=Ln.replace(/<[^<>]*>?\s*$/,'').split(/[:：]/).filter(x=>arNorm(x).length>=2); if(sg.length>1&&AR_DIFFW.some(([dw])=>arNorm(sg[sg.length-1])===dw)) sg.pop(); /* b423 (t555u): 진힐라 '<하드>'가 ':하드-'로 읽혀(꺾쇠→':') 마지막 ':' 조각이 난이도 단어만 남아 이름이 '하드'가 됨 → 7.8초까지 맵 미인식·상자 놓침. 난이도 단어뿐인 끝 조각은 이름에서 뺌(난이도는 arTagDiff가 원문 L로) */ const nm0=arNorm(sg.pop()||''); let nm=nm0.replace(/[0-9]+$/,''); for(const [dw] of AR_DIFFW){ if(nm.endsWith(dw)&&nm.length>dw.length+2){ nm=nm.slice(0,-dw.length); break; } } /* b420 (t545u): 꺾쇠 없이 '메 가까운 끗 하드'처럼 난이도 단어가 붙어 있으면 이름 비교에서만 떼어 봄(난이도 판정 arTagDiff 는 원문 L) */ if(nm.length<2) continue; const tagE=/<[^<>]*>?\s*$/.test(L)||Ln!==L||AR_DIFFW.some(([dw])=>arNorm(L).endsWith(dw))||!!arDiffTail(L,null); /* b425 (t557u): 진힐라 v02 '혹망의 페단 :하드-'(욕→혹·제→페, 자모 3개 .77)가 실행마다 섞여 나와 맵이 3.8~7.4초로 흔들림 → 줄 끝 난이도 꼬리가 있고 5글자 이상이면 자모 .75도 후보(.75점). 단 다른 보스 이름이 .65 이상 비슷하면 버림 */ /* t579: 1366 에서 '<이지>'가 '4011:'로 읽혀 끝 ':' 때문에 이름이 비었음 */
    const NS=[]; for(const [n,id,k] of AR_BMAP){ const w=arNorm(n), tl=w.length>=5&&nm.length>w.length+2?nm.slice(-w.length):'', sJ=Math.max(arSimJ(nm,w),tl?arSimJ(tl,w):0), sc0=nm===w?2:Math.max(arSim(nm,w)>=1&&(nm.length<=w.length+3||nm.endsWith(w))?1:0,sJ>=(w.length>=5?.8:.85)?sJ:0), sc=sc0||(w.length>=6&&arTail4(w,id)&&arMapTailOk(nm,w,L)?.8:0); if(sJ>=.65) alt.push([id,sJ]); NS.push({s:sJ,w,id,k,L}); AS.push({w,id,k,L,sJ,nm}); if(!sc) continue; /* t625: 듄켈 '끝에 가까운 곳 <하드>'가 '…멘 :메 가까운 곳 <하드>'로 읽혀('끝'→':') ':' 뒤 '메가까운곳'만 남음(자모 .73) → <난이도> 태그 줄에서 끝 4글자가 표에서 유일한 이름과 정확히 같으면 .8 */ /* t602: 긴 이름은 자모 .8 (실영상 '끝에'→'글메'·'을메' 3자모 틀림) */ /* tl: 지역명+맵 이름이 ':' 없이 붙어 읽힘 → 끝부분만 비교. b416: '솔라툼골짜기술라툼의유산'처럼 접두가 길면 길이 제한(w+3)에 걸려 포함 일치가 0점이었음 → 이름이 접미이면 인정 */
      lc.push({w,id,k,L,sJ}); if(!best||sc>best.sc||(sc===best.sc&&w.length>best.w.length)) best={sc,w,id,k,L,reg:arNorm((L.split(/[:：]/).length>1?L.split(/[:：]/)[0]:'')),cont:sc0===1&&nm!==w,tagE}; }
    { NS.sort((a,b)=>b.s-a.s||b.w.length-a.w.length); const n1=NS[0], n2=(NS.find(x=>x.id!==n1.id)||{s:0}).s, n3=(NS.find(x=>x.id===n1.id&&x.k!==n1.k)||{s:0}).s; if(n1.w.length>=4&&(tagE||n1.k.includes('w'))&&n1.s>=(tagE?.58:.62)&&n1.s-n2>=.25&&n1.s-n3>=.1&&(!near||n1.s-n2>near.m)) near={...n1,m:n1.s-n2,tagE}; } }
  if(!best&&near) best={sc:.7,w:near.w,id:near.id,k:near.k,L:near.L,reg:arNorm((near.L.split(/[:：]/).length>1?near.L.split(/[:：]/)[0]:'')),cont:false,tagE:near.tagE,near:1};
  if(best&&best.sc<2){ let r=null; for(const c of AS) if(c.L===best.L&&c.id===best.id&&c.w.length>best.w.length&&c.w.startsWith(best.w)&&c.sJ>=.75&&Math.abs(c.nm.length-c.w.length)<=Math.abs(c.nm.length-best.w.length)&&(!r||c.sJ>r.sJ)) r=c; if(r) best={...best,sc:.9,w:r.w,k:r.k,cont:false}; } /* b431 (t576u·t577u): 대기 맵 = 전투·보상 공용 이름 + 꼬리('공허의 눈 앞'·'욕망의 제단 입구'·'세계수 정상으로 가는 길')인데 꼬리가 오독('엎'·'읍구'·'가는 글')되면 짧은 공용 이름이 포함 일치·자모로 이겨 대기 맵을 보상 후보로 봤음 → 같은 보스의 더 긴 이름(짧은 이름으로 시작)이 자모 .75 이상이고 읽은 글자 수가 긴 이름에 더 가깝거나 같으면 긴 이름('입구'→'입' 한 글자 빠짐도 대기)(정확 일치 2점은 그대로) */
  if(best&&best.sc===1&&best.cont&&best.tagE){ let r=null; for(const c of lc) if(c.L===best.L&&c.id===best.id&&c.w.length>best.w.length&&c.w.endsWith(best.w)&&c.sJ>=.85&&(!r||c.sJ>r.sJ)) r=c; if(r) best={...best,sc:.9,w:r.w,k:r.k}; } /* b426 (t558u): 칼로스 v03 전투 '격전의 마천루 <노멀>'이 '력전의 마천루'로 읽히면 짧은 대기 맵 '마천루'가 포함 일치(1점)로 '격전의 마천루'(자모 .94)를 이김 → 전투 맵 상자 검색이 보상 맵까지 밀림. 난이도 꼬리가 있는 줄(대기 맵엔 꼬리 없음)에서 포함 일치한 짧은 이름이 같은 보스의 더 긴 이름 끝과 같고 긴 이름이 자모 .85 이상이면 긴 이름 */ if(!best||((best.sc===.75||best.near)&&alt.some(([i2,s2])=>i2!==best.id&&(!best.near||s2>=.7)))) return null; const b=findBoss(best.id); if(!b) return null; let diff=ARX.tplNoDiff?'':arTagDiff(best.L,b); /* b380: 맵 이름 '그림' 템플릿으로 읽은 줄은 난이도 글자를 믿지 않음 (아래 arMapWatch) */
  if(!/[:：]/.test(best.L)&&AR_WFULL[best.id]===arNorm(best.L.replace(/<[^<>]*>?\s*$/,''))) best={...best,k:'w'}; /* t585: 칼로스 대기 '카로테：마천루'가 ':' 빠져 '카로테마천루'(=전투맵 이름)로 읽힘 → 대기 */
  { const M=ARX.mapSt; if(!best.k.includes('w')&&M&&M.boss===best.id&&M.kind==='w'&&AR_BMAP.some(([n2,i2,k2])=>i2===best.id&&k2==='w'&&arNorm(n2).length>best.w.length&&arNorm(n2).startsWith(best.w))&&!(best.sc>=2&&/<[^<>]*>?\s*$/.test(best.L))) return null; } /* t602: 실영상 듄켈 — 전투맵 '끝에 가까운 곳 <하드>'가 '을메 가까운 곳'으로만 읽혀 30초 넘게 대기맵에 머묾 → 보스 체력바가 보이면 꼬리 없는 읽기로 전환 */ /* t585: 대기맵 이름 = 전투·보상맵 이름 + 꼬리(데미안 '세계수 정상'+'으로 가는 길', 더스크 '앞', 진힐라 '입구', 듄켈 '앞') → 대기 중에 꼬리 잘린 읽기는 <난이도> 태그가 바로 붙은 정확한 이름일 때만 전환 */

  const R=ARX.runDiff; if(diff) ARX.runDiff={boss:best.id,diff}; else if(R&&R.boss===best.id) diff=R.diff;
  let kind=best.k; const WR=AR_WREG[best.id]; if(WR&&kind.length>1&&kind.includes('w')&&best.reg) kind=arRegMatch(best.reg,WR)?'w':kind.replace('w','')||kind; /* t558: 대기맵과 이름이 같은 전투·보상맵은 지역명으로 구분. b459: 지역명 오탈만 허용, 짧은 지명(레헬른)은 긴 대기 지역과 동일시하지 않음 */
  return {boss:best.id,diff,kind,sc:best.sc,name:best.w,src:arMapSrcOf(kind),raw:best.L}; }
function arDetectBoss(text){ if(!arNorm(text)) return null; { const T=arKindWaitish(arDetectBMap(text)); if(T&&T.kind.includes('r')) return T; if(T&&T.kind==='w') return null; } /* t558: 표에 정확히 있는 비보상 맵(대기·준비 '…입구 <하드>')은 옛 보상 규칙으로 넘기지 않음 */ /* t538: 보스(기록용)는 보상 맵만. 대기·전투는 arMapState */
  for(const line of String(text).split('\n')){ const L=line.trim(), t=arNorm(L); if(!t||!/[<>]/.test(L)) continue; // 보상 맵 제목줄엔 항상 <난이도>
    if(/(입\s*구|앞)\s*$/.test(L.replace(/<[^<>]*>?\s*$/,'').trim())) continue; /* t558: '입구 <하드>' 도 대기 */
    const diffOf=b=>{ for(const [w,k] of AR_DIFFW) if(t.includes(w)&&b.diffs.includes(k)) return k; // '<미지>'(이지)·'<노말>' 같은 OCR 변형 → 괄호 안을 자모로 비교
      const m=L.match(/<\s*([^<>]{1,6})\s*>?\s*$/)||L.match(/<\s*([^<>]{1,6})\s*>/); if(!m) return ''; let best=null;
      for(const [w,k] of AR_DIFFW){ if(!b.diffs.includes(k)) continue; const s=arSimJ(m[1],w); if(s>=.6&&(!best||s>best.s)) best={k,s}; } return best?best.k:''; };
    for(const [k,v] of Object.entries(ARX.cfg.mapAlias||{})) if(arSim(t,k)>=.8&&arBossOn(v.boss)){ return {boss:v.boss,diff:v.diff,src:'맵 등록'}; }
    for(const [m,id] of AR_REWARD) if(arSim(t,m)>=.8||arSimJ(t,m)>=.85){ const b=findBoss(id); if(b) return {boss:id,diff:diffOf(b),src:'보상 맵'}; } }
  return null; }
/* b375 (t407u): 이름 앞 숫자(2터래플) — 한글만 비교하면 '2터래플'과 '터래플'이 같은 글자가 되어 목록의 터래플로 잡혔음(숫자 이름은 OCR 투표에서 아예 빠짐).
   b284 설계대로 '앞 기호 유무'로 구분: 화면 토큰에서 한글 앞에 붙은 글자(숫자 '2' 또는 OCR 이 '2'를 읽은 '<', 'ㅇ' 등)가 있으면 lead.
   토큰 앞에 레벨 숫자 3자리('.285')가 붙어 읽힌 것은 lead 아님. 목록 이름은 한글 앞에 한글 아닌 글자가 있으면 앞 기호 이름. */
const arLeadName=n=>{ const m=String(n||'').match(/^([^가-힣]*)[가-힣]/); return !!(m&&m[1].trim()); };
function arLeadTok(tok){ const i=String(tok).search(/[가-힣]/); if(i<=0) return false; const pre=tok.slice(0,i).replace(/^[\\\/lLvVｌ|!]*[.,·]?\d{3}/,'').replace(/[\s'"“”‘’`,.·]/g,''); return pre.length>0; }
function arDetectChar(text){ text=arNameTextFix(text); const lat=arLatChar(text); if(lat) return lat; const L=String(text||'').split('\n').find(l=>/[가-힣]{2}/.test(l))||''; ARX.nameRead=''; ARX.nameLead=null;
  /* t574: 화면 닉네임이 목록 이름과 '정확히' 같을 때만 그 캐릭터. 예전(자모 유사도 .5 · b294 ㅌ↔ㄷ 느슨 비교 · 부분 문자열)은 다른 이름도 가장 비슷한 캐릭터(트딕이)로 골랐음 → 폐기.
     허용: 줄 안의 한글 토큰(앞뒤 기호·숫자 떼고) == 이름의 한글 부분. 아주 엄격한 예외 하나: 글자 수 같고 자모 1개만 다르고, 그 거리로 맞는 이름이 목록에 하나뿐일 때. */
  const raw=L.trim().split(/\s+/).map(x=>({h:x.replace(/[^가-힣]/g,''),lead:arLeadTok(x)})).filter(x=>x.h.length>=2), toks=raw.map(x=>x.h); if(!toks.length) return ''; const best=raw.reduce((a,x)=>x.h.length>a.h.length?x:a,raw[0]); ARX.nameRead=best.h; ARX.nameLead=best.lead;
  const names=S.characters.map(c=>({c,h:c.name.replace(/[^가-힣]/g,''),lead:arLeadName(c.name)})).filter(x=>x.h.length>=2);
  for(const t of raw){ const ex=names.filter(x=>x.h===t.h); const m=ex.filter(x=>x.lead===t.lead); if(m.length===1&&(ex.length===1||m.length===1)&&!(m[0].lead&&!t.lead)) return m[0].c.id; } /* b375: 앞 기호 이름(2터래플)은 앞 기호가 읽혔을 때만, 같은 한글 이름이 둘이면 앞 기호 유무로 */
  /* t578: 자모 1개 차이 예외 폐기 — 실게임 프레임에서 '드딕미' 같은 오독이 목록의 다른 이름(드딕이)으로 잡혔음(오인식 14%) */
  return ''; }
/* b294: 상태바 글꼴에서 OCR 이 거센소리↔예사소리(트↔드, 딕↔틱), 받침, ㅇ↔ㄴ 을 자주 헷갈림 → 같은 글자 수일 때 이걸 묶어서 한 번 더 비교 (드티니·드특니 → 트딕이) */
function arLoose(s){ const M={'\u1110':'\u1103','\u110F':'\u1100','\u1111':'\u1107','\u110E':'\u110C','\u110B':'\u1102'}; return [...arJamo(s)].filter(x=>!(x>='\u11A8'&&x<='\u11C2')).map(x=>M[x]||x).join(''); }
/* b285: 영문 닉네임 (예: Drcancel) — 한글이 없는 캐릭터만, 'Lv.285' 뒤 영문 토큰을 소문자로 비교 (OCR 이 l↔I/1, rn↔m 헷갈림) */
function arLatChar(text){ const fx=x=>String(x||'').toLowerCase().replace(/[1|!]/g,'l').replace(/0/g,'o').replace(/rn/g,'m').replace(/[^a-z]/g,'');
  const toks=String(text||'').split(/\s+/).map(fx).filter(x=>x.length>=3&&!/^lv/.test(x)); if(!toks.length) return ''; let best=null;
  for(const c of S.characters){ if(/[가-힣]/.test(c.name)) continue; const n=fx(c.name); if(n.length<2) continue;
    for(const t of toks){ if(t===n&&!best) best={c}; } } return best?best.c.id:''; } /* t574: 영문 이름도 정확히 같을 때만 (대소문자·1/l·0/o 같은 글자 모양만 맞춤) */
/* 지금 기록 대상 (인식 우선, 실패하면 수동 선택) */
function arTarget(){ if(arLive()&&!ARX.det.cid) return null; /* t551: 화면 공유 중 인식된 캐릭터가 목록에 없으면(또는 아직 모르면) 기록 대상 없음 — 이전·수동 캐릭터로 넘어가지 않음 */
  const c=S.characters.find(x=>x.id===(ARX.det.cid||ARX.cfg.cid))||activeChar(); if(!c) return null;
  const bid=ARX.det.boss||(arBossOn(ARX.cfg.boss)?ARX.cfg.boss:''); const b=arBossOn(bid)?findBoss(bid):null; return {c,b,diff:b?((ARX.det.boss===b.id&&ARX.det.diff)||c.bosses?.[b.id]?.diff||b.diffs[0]):''}; }
const AR_REWX=['ipc','ipcm','mc_b','mc_g','mc_s']; /* t625: 사용자 요청 '잡다한 아이템은 필요없고 드랍 테이블 아이템만' → 기본은 안 찾음(cfg.rewx=true 일 때만) */ // t619: 보상 인식 중엔 드롭 표 + 결정석·큐브 전부
function arCandidates(withE){ if(arLive()&&ARX.rwl?.mapOnly&&!ARX.det.diff) return []; let o=arCandidates0(withE); if(!(withE&&ARX.rwl&&(o.length||arLive()))) return o; /* 공중 검사만 — 바닥은 혼자면 곧 자동 줍기, 같은 워커라 공중을 늦춤 */ o=o.filter(c=>!/^(emo_|dif_)/.test(c.k)); const b=o[0]?.b||null; if(ARX.cfg.rewx===true) for(const k of AR_REWX) if(ITEM_ICONS[k]&&!o.some(c=>c.k===k)) o.push({k,b,info:false,rew:true}); return o; }
/* b401: 화면 연결 중 보스 없음 = 후보 없음. 이동 직후 남은 공중 틱이 전 보스 후보를 훑지 않게. */
function arCandidates0(withE){ if(arLive()&&(!ARX.det.boss||(ARX.rwl?.mapOnly&&!ARX.det.diff))) return []; const t=arTarget(); if(!t){ /* t613: 보상 인식 중인데 캐릭터 아직 모름 → 보스 드롭으로 찾기만 하고 기록은 보류(arRecord) */ if(!(arLive()&&ARX.rwl&&ARX.det.boss)) return []; const b=findBoss(ARX.det.boss); if(!b) return []; const out=[]; for(const d of (ARX.det.diff?[ARX.det.diff]:b.diffs)) for(const k of dropsFor(b,d)) if(ITEM_ICONS[k]&&!out.some(o=>o.k===k)) out.push({k,b,info:false}); return out; }
  const list=t.b?[[t.b,t.diff]]:BOSSES.filter(b=>arBossOn(b.id)&&t.c.bosses?.[b.id]?.enabled).flatMap(b=>t.c.bosses[b.id].diff?[[b,t.c.bosses[b.id].diff]]:b.diffs.map(d=>[b,d])); // b285: 난이도 안 정한 보스는 모든 난이도
  const out=[]; for(const [b,d] of list) for(const k of dropsFor(b,d)) if(ITEM_ICONS[k]) out.push({k,b,info:false}); // b288 사용자 규칙: 대시보드 드롭 표에서 수익 기록되는 것만 (앱솔·아케인 상자·에테르넬 조각 등 정보용은 아예 안 찾음)
  return out; }

/* b295: 해상도·창 모드 — 게임 UI '최적 비율'은 정수 배율(1080p 이하 1배, 1440p·2732x1536·4K 2배). UI 영역(이름·로그·맵·배너)은
 * 화면 모서리에 UI 픽셀 × 배율로 붙여 계산(화면 비율 아님). 월드 영역(바닥·공중)은 게임 화면 비율. 게임 화면 = 스트림 안 검은 테두리·창 제목줄 뺀 곳. */
const AR_RES=[[800,600],[1024,768],[1280,720],[1280,960],[1366,768],[1600,900],[1680,1050],[1920,1080],[1920,1200],[2560,1080],[2560,1440],[2732,1536],[3440,1440],[3840,2160]];
const AR_UI={ // 1배(UI px) 기준, 1920x1080 최적 비율 실측(b284~b294 화면 비율을 UI px 로 옮김). a=붙는 모서리
  name:{a:'bl',l:0,b:56,w:384,h:38}, log:{a:'br',r:0,b:356+130,w:614,h:356}, map:{a:'tl',l:0,t:0,w:384,h:86}, banner:{a:'tc',t:162,w:960,h:184} };
function arUiScale(gw,gh){ const o=+ARX.cfg.uiScale||0; if(o>0) return o; const P=ARX.prof; if(P&&P.gw===gw&&P.gh===gh) return P.s; return gh>=1400?2:1; }
/* t523: 해상도 프로필 5종 (사용자 기준 스크린샷 20장 실측). s=UI 배율(1920 최적 = 1). 기본 비율 = 1366x768 화면을 통째로 키운 것.
 * 고정 영역(px, 게임 화면 기준): inv=인벤토리 메소, sto=창고 메소, stoInv=창고 열었을 때 옆 인벤토리 메소. 텍스트·닉네임은 AR_UI×s, 상자(월드)는 화면 높이 비율 */
const AR_PROF=[
  {id:'1366',w:1366,h:768,s:1,lab:'1366 x 768',inv:[550,538,272,26],sto:[635,582,200,30],stoInv:[877,582,218,30]},
  {id:'1920o',w:1920,h:1080,s:1,lab:'1920 x 1080(최적 비율)',inv:[728,674,272,26],sto:[830,728,200,30],stoInv:[1072,728,218,30]},
  {id:'1920b',w:1920,h:1080,s:1.40625,lab:'1920 x 1080(기본 비율)',inv:[773,757,382,37],sto:[776,804,281,42],stoInv:[1118,804,306,42]},
  {id:'2560b',w:2560,h:1440,s:1.875,lab:'2560 x 1440(기본 비율)',inv:[1031,1009,510,49],sto:[1037,1073,375,56],stoInv:[1491,1073,408,56]},
  {id:'2560o',w:2560,h:1440,s:2,lab:'2560 x 1440(최적 비율)',inv:[100,1012,544,52],sto:[1020,1096,400,60],stoInv:[1504,1096,436,60]}];
const AR_LVTPL='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAYCAAAAAC6zXDVAAACW0lEQVQoFWXBSY9MURgG4Pc759x7q25N3apVIWLYlBpiWIgYYk6ERhohSC+wEbEgISGGBRYkxJBYCCLCgq2QIBaN8BMs/AAJCaV1tRruufecT8vpTfM81ICjfpRi6GxPAIwJlCgx807q06et1MCk7JhQOugp/MXQ5Z/6yP4Xp/qnUR1Oacu9QBlKJAAGwIiz+w6cG8nEVIez9Oz2AGQEA4wJXjuTVFc8a7KkOpzateVlnQu2vfnmz1v+KBUpjjIdI3yeT3U4iy+sKfb82bde3smdn3FIBTSWb+fbstO4QnU4C89sLnMbN/MH048/Hy9DF1o+ydaqE2mqw1lyZm0xTb09245Nv3rj1axm4HPHx9rh0nuqw2lcXD1g/PTM61fKw4d+pRE0s7a94bh3/zHV4Cy4uHFOV3ud52/7CkcKUV7LOCyeKz94WKYanEWnN5R9Ynt07sC726VuEFHw/fCO95fzlmpwKpcGvZRq5dfvzV17PTC91Pyi5K7Buy+LCdXg1E9++8XZe1+LV+VQWu4bevFEqN07R1rjIVXhTFsnlOiN/Eht4qcFtWrlxw863LIrySCmKhw/0jFEQNL0kn4bU6QyRscdoVNUxaROBsamxvs0+10BjjySsIKjDC2A4xkrYg828lSSiEBxLIygnukbpwocK6Oc5d+hihOZ1+0oMGE3SVFuNEUVOGQjH8KkY04oFio0MUsP7Sg0VIHDJDUp2ZHChqP5WAtfS5uE1kiqMEmryWP8ixkgAFS1IDAJg/8x/qJlZC0JsoSpGAQwg0D9CrGVMBJTMQTAzBJ/AFRD8y/NHqJpAAAAAElFTkSuQmCC'; // 1배 'Lv.' 글자+레벨 바 (34x24, 05번 스크린샷)
function arLvTpl(){ if(ARX.lvT) return ARX.lvT; return ARX.lvT=new Promise(res=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>res(null); im.src=AR_LVTPL; }); }
/* b415: 현재 1920 최적 비율 실영상(게임 바 캡처, 약간 흐림)에서는 예전 Lv 템플릿이 1배에서 .36, 1.406배에서 .89 가 나와 기본 비율로 오인됨.
   같은 크기(34×24)의 현재 상태바 'Lv.' 템플릿을 하나 더 두고, 배율마다 두 템플릿 점수 중 큰 값을 씀. */
const AR_LVTPL2='data:image/png;base64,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';
const arLvTpls=()=>{ if(ARX.lvTs) return ARX.lvTs; const load=src=>new Promise(res=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=()=>res(null); im.src=src; }); return ARX.lvTs=Promise.all([AR_LVTPL,AR_LVTPL2].map(load)).then(a=>a.filter(Boolean)); }
function arGray(g,w,h){ const d=g.getImageData(0,0,w,h).data, o=new Float32Array(w*h); for(let i=0;i<w*h;i++) o[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114; return o; }
/* 왼쪽 아래 'Lv.' 바를 배율 후보마다 키워 맞춰 본 최고 점수 (NCC) */
function arLvScore(src,G,im,s){ const tw=Math.max(4,Math.round(34*s)), th=Math.max(4,Math.round(24*s)), rw=Math.round(80*s), rh=Math.round(60*s);
  const tc=document.createElement('canvas'); tc.width=tw; tc.height=th; const tg=tc.getContext('2d',{willReadFrequently:true}); tg.drawImage(im,0,0,tw,th); const T=arGray(tg,tw,th);
  const rc=document.createElement('canvas'); rc.width=rw; rc.height=rh; const rg=rc.getContext('2d',{willReadFrequently:true}); rg.drawImage(src,G.gx,G.gy+G.gh-rh,rw,rh,0,0,rw,rh); const I=arGray(rg,rw,rh);
  let tm=0; for(const v of T) tm+=v; tm/=T.length; let tt=0; for(let i=0;i<T.length;i++){ T[i]-=tm; tt+=T[i]*T[i]; } let best=-1; const N=T.length;
  for(let y=0;y+th<=rh;y++) for(let x=0;x+tw<=rw;x++){ let a=0,b=0,c=0; for(let j=0;j<th;j++){ const r=(y+j)*rw+x, q=j*tw; for(let i=0;i<tw;i++){ const v=I[r+i]; a+=T[q+i]*v; b+=v; c+=v*v; } }
    const vv=c-b*b/N; if(vv>1e-6){ const n=a/Math.sqrt(vv*tt); if(n>best) best=n; } } return best; }
/* 화면 공유 영상에서 프로필 고르기: 같은 해상도면 UI 크기(Lv 바)로 기본/최적 구분, 모르는 해상도는 가장 가까운 프로필 배율로 + '(추정)' */
async function arProfDetect(src){ const sw=src?.videoWidth||src?.width, sh=src?.videoHeight||src?.height; if(!sw||!sh) return null; const ims=await arLvTpls(); if(!ims||!ims.length) return null;
  ARX.geo=null; const keep=ARX.prof; ARX.prof=null; const G=arGeom(sw,sh); ARX.prof=keep; const exact=AR_PROF.filter(p=>p.w===G.gw&&p.h===G.gh);
  const near=t=>{ let n=null,bd=1e9; for(const p of AR_PROF){ if(p.id==='1366'?(t==='o'&&G.gw>1400):p.id.slice(-1)!==t) continue; /* 1366 창고 위치는 화면이 좁아 다르게 붙음 → 큰 최적 화면은 1920 기준 */ const d=Math.abs(p.h-G.gh)+Math.abs(p.w-G.gw)*.5; if(d<bd){ bd=d; n=p; } } return n; };
  const cand=exact.length?exact.map(p=>({p,s:p.s,t:p.id==='1366'?'':p.id.slice(-1)})):[{p:near('o'),s:G.gh>=1400?2:1,t:'o'},{p:near('b'),s:+(G.gh/768).toFixed(5),t:'b'}];
  let best=null, scored=[]; for(const c of cand){ const sc=Math.max(...ims.map(im=>arLvScore(src,G,im,c.s))); scored.push({...c,sc}); if(!best||sc>best.sc) best={...c,sc}; }
  /* b422 (t551u·t552u): 1920x1080 전용 배율 인식 범위. 다른 해상도(1366·1600·2560 등)는 기존 최고점 규칙 그대로.
     실측: 최적(UI 1배) 픽스처는 Lv ≥.96(보통 .99), 1.406배는 .87 부근. 1366 UI를 키운 기본은 1.406배가 본점수(.80–.97)인데,
     1배 템플릿이 커진 'Lv' 글자 일부에 맞아 항상 .917–.922 띠에 머무름 — Lv가 흐리면 이 띠가 본점수보다 높아 최적으로 오인됨(n1·n3·n5).
     1920에서만: 1배 점수가 최적 범위(.96 이상)이면 최적, 아니면 기본 범위의 1.406배를 쓴다(.55 미만이면 기존처럼 미정). */
  if(G.gw===1920&&G.gh===1080&&exact.length>1){ const o=scored.find(c=>c.t==='o'), b=scored.find(c=>c.t==='b'); if(o&&b){ if(o.sc>=.96) best=o; else if(b.sc>=.55) best=b; } }
  if(!best||(best.sc<.55&&cand.length>1)) return null; const est=!exact.length, P=best.p;
  const lab=est?`${G.gw} x ${G.gh}(${best.t==='b'?'기본 비율':'최적 비율'})(추정)`:P.lab;
  ARX.prof={id:P.id,base:P,s:best.s,gw:G.gw,gh:G.gh,est,lab,score:+best.sc.toFixed(3)}; ARX.geo=null; return ARX.prof; }
/* 프로필 고정 영역 → 스트림 비율 rect. 추정이면 가까운 프로필의 화면 가운데 기준 UI px × 배율 */
function arProfR(k,src){ const L=ARX.mesoLoc; if(L&&src&&L.key===arMesoKey(src)) return L[k]||null; /* t565: 찾은 메소 칸 */ const sw=src?.videoWidth||src?.width||1920, sh=src?.videoHeight||src?.height||1080, G=arGeom(sw,sh); let P=ARX.prof, base=P?.base;
  if(!base){ base=AR_PROF.find(p=>p.w===G.gw&&p.h===G.gh&&p.s===G.s)||AR_PROF[1]; P={s:G.s}; } const a=base[k]; if(!a) return null; let [x,y,w,h]=a;
  if(base.w!==G.gw||base.h!==G.gh||base.s!==P.s){ const k2=P.s/base.s; x=G.gw/2+(x-base.w/2)*k2; y=G.gh/2+(y-base.h/2)*k2; w*=k2; h*=k2; }
  x+=G.gx; y+=G.gy; return {x:x/sw,y:y/sh,w:Math.min(w,sw-x)/sw,h:Math.min(h,sh-y)/sh}; }
function arProfLab(){ const P=ARX.prof; return P?P.lab:''; }
function arSnapRes(w,h){ let best=null,bd=1e9; for(const [W,H] of AR_RES){ const d=Math.abs(W-w)+Math.abs(H-h); if(d<bd){ bd=d; best=[W,H]; } } return bd<=Math.max(8,.012*(w+h))?best:null; }
function arGameRect(sw,sh,bbox){ // bbox = 검은 테두리 뺀 내용 상자(px) 또는 null
  let x=0,y=0,w=sw,h=sh; if(bbox&&bbox.w>sw*.3&&bbox.h>sh*.3&&(bbox.w<sw-24||bbox.h<sh-24)){ const S=arSnapRes(bbox.w,bbox.h); if(S) return {x:bbox.x+Math.round((bbox.w-S[0])/2),y:bbox.y+Math.round((bbox.h-S[1])/2),w:S[0],h:S[1]}; } // 큰 화면 가운데 검은 테두리(창·작은 해상도 전체화면)
  if(AR_RES.some(([W,H])=>W===sw&&H===sh)) return {x,y,w,h};
  for(const [W,H] of AR_RES) if(W<=sw&&H<=sh&&sw-W<=20&&sh-H>0&&sh-H<=64) return {x:Math.floor((sw-W)/2),y:sh-H-Math.floor((sw-W)/2),w:W,h:H}; // 창 캡처: 제목줄(위)·얇은 테두리
  if(bbox&&bbox.w>sw*.3&&bbox.h>sh*.3&&(bbox.w<sw-4||bbox.h<sh-4)){ const S=arSnapRes(bbox.w,bbox.h); if(S){ x=bbox.x+Math.round((bbox.w-S[0])/2); y=bbox.y+Math.round((bbox.h-S[1])/2); w=S[0]; h=S[1]; } } // 알려진 해상도로 맞을 때만 (어두운 맵 가장자리를 테두리로 착각 방지)
  return {x,y,w,h}; }
function arBBox(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const W=192,H=Math.max(2,Math.round(192*sh/sw));
  const c=ARX.bbc||(ARX.bbc=document.createElement('canvas')); c.width=W; c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(src,0,0,W,H); const d=g.getImageData(0,0,W,H).data;
  const lit=(i)=>d[i]+d[i+1]+d[i+2]>36; let x0=W,x1=-1,y0=H,y1=-1;
  for(let y=0;y<H;y++){ let n=0; for(let x=0;x<W;x++) if(lit((y*W+x)*4)) n++; if(n>W*.02){ if(y<y0)y0=y; y1=y; } }
  for(let x=0;x<W;x++){ let n=0; for(let y=0;y<H;y++) if(lit((y*W+x)*4)) n++; if(n>H*.02){ if(x<x0)x0=x; x1=x; } }
  if(x1<0||y1<0) return null; const kx=sw/W, ky=sh/H; return {x:Math.round(x0*kx),y:Math.round(y0*ky),w:Math.round((x1-x0+1)*kx),h:Math.round((y1-y0+1)*ky)}; }
function arGeom(sw,sh){ const G=ARX.geo; if(G&&G.sw===sw&&G.sh===sh&&G.bb===ARX.bbKey) return G; const R=arGameRect(sw,sh,ARX.bbox||null), s=arUiScale(R.w,R.h);
  return ARX.geo={sw,sh,bb:ARX.bbKey,...R,gx:R.x,gy:R.y,gw:R.w,gh:R.h,s}; }
/* 영역(스트림 비율 rect). 사용자가 바꾼 영역(기본값과 다름)은 게임 화면 비율 그대로, 기본값이면 UI 모서리 기준 */
function arR(k,src){ if(k==='inv'||k==='sto'||k==='stoInv') return arProfR(k,src); const sw=src?.videoWidth||src?.width||1920, sh=src?.videoHeight||src?.height||1080, G=arGeom(sw,sh), c=ARX.cfg[k], d=AR_DEF[k], U=AR_UI[k];
  const same=c&&d&&c.x===d.x&&c.y===d.y&&c.w===d.w&&c.h===d.h; let x,y,w,h;
  if(U&&same&&!ARX.cfg.uiProp){ const s=G.s; w=Math.min(G.gw,U.w*s); h=Math.min(G.gh,U.h*s);
    x=U.a==='bl'||U.a==='tl'?G.gx+U.l*s:U.a==='br'?G.gx+G.gw-U.r*s-w:G.gx+(G.gw-w)/2; y=U.a==='tl'||U.a==='tc'?G.gy+U.t*s:G.gy+G.gh-U.b*s; if(U.a==='br') y=G.gy+G.gh-U.b*s; }
  else { x=G.gx+c.x*G.gw; y=G.gy+c.y*G.gh; w=c.w*G.gw; h=c.h*G.gh; }
  x=Math.max(0,x); y=Math.max(0,y); return {x:x/sw,y:y/sh,w:Math.min(w,sw-x)/sw,h:Math.min(h,sh-y)/sh}; }
const arGH=(src,sh)=>{ const sw=src?.videoWidth||src?.width; return sw?arGeom(sw,sh).gh:sh; };
const arUS=(src,sh)=>{ const sw=src?.videoWidth||src?.width; return sw?arGeom(sw,sh).s:1; };
/* b430: 배너 아이콘은 실제 화면에서 41px×배율(1366 실영상 n4·v02 흑옥 .85, w03 백옥 .78 최고점 40–41px). t562 WZ 교체 때 56으로 바뀌어 배너 칸이 .31로 사실상 꺼져 있었음 */
const arIconPx=(sh,reg,src)=>reg==='banner'?(ARX.cfg.bannerPx>0?ARX.cfg.bannerPx:Math.max(16,Math.round(41*(src?arUS(src,sh):sh/1080)))):(ARX.cfg.iconPx>0?ARX.cfg.iconPx:Math.max(12,Math.round(arGH(src,sh)*40/1080))); // b295: 배너=UI(46px×배율), 바닥=월드(게임 높이 비율)
/* 획득 로그 한 줄 → {k,n} (이름은 '앱솔랩스 방어구..' 처럼 잘려 있어 앞부분으로 맞춤) */
function arLogItem(line){ const L=String(line||''); if(!/[템탬팀플].{0,4}[\d|Il]+\s*[개거]|얻었|얼었|획득|습니|슬니|있슬|었슬|줍니|니다|\(\s*[소기조][비타]|\)\s*$/.test(L)) return null; const q=+(L.match(/(\d+)\s*개/)||[])[1]||1;
  let name=L.split(/\.\s?\.|…|[,.]\s*[가-힣]?[미이비]?[이디]?[템탬팀]|[아마바미][이미디][템탬팀][을흘플즐글를]|을\s*획득|를\s*획득/)[0]; const pm=L.match(/\(([^()]*)\)\s*$/); if(/^\s*\S+\s*아이템을\s*얻었/.test(L)&&pm) name=pm[1]; // '소비 아이템을 얻었습니다 (이름)'
  const nn=arNorm(name); if(nn.length<2) return null; let best=null;
  for(const c of arCandidates()){ const full=arNorm(ITEMS[c.k]?.n), cut=full.slice(0,nn.length); const jn=arJamo(nn), jc=arJamo(full).slice(0,jn.length); const s=Math.max(arSim(nn,full), nn.length>=3?1-arLev(nn,cut)/nn.length:0, nn.length>=3?1-arLev(jn,jc)/jn.length:0); if(s>=.72&&(!best||s>best.s)) best={k:c.k,s}; }
  return best?{k:best.k,n:q,s:best.s}:null; }
/* 새 줄만 고르기: 줄은 아래로 쌓이고 위에서 사라짐 → 이전 줄 목록의 꼬리 = 이번 목록의 머리 인 가장 긴 겹침을 찾고 나머지만 새 줄 */
const arLineEq=(a,b)=>{ const x=arNorm(a),y=arNorm(b); return x===y||(x.length>4&&y.length>4&&1-arLev(x,y)/Math.max(x.length,y.length)>=.85); };
function arLogDiff(prev,cur){ for(let i=0;i<=prev.length;i++){ const tail=prev.slice(i); if(tail.length>cur.length) continue; if(tail.every((l,j)=>arLineEq(l,cur[j]))) return cur.slice(tail.length); } return cur.slice(); }
function arLogLines(text){ return String(text||'').split(/\n+/).map(x=>x.trim()).filter(x=>arNorm(x).length>=4); }
/* b291: 소울 조각 로그로 보스를 정하던 것(b285) 제거 — 보스는 보상 맵 이름으로만 정함 */
function arSoulHint(line){}
/* 로그 텍스트 한 번 처리 (테스트도 바로 부름) → 새로 센 [{k,n,line}] */
function arLogStep(text){ const cur=arLogLines(text), add=arLogDiff(ARX.logPrev,cur); ARX.logPrev=cur; ARX.logText=text; const out=[];
  for(const line of add){ arSoulHint(line); const it=arLogItem(line); if(!it) continue; out.push({...it,line}); ARX.counted.push({k:it.k,n:it.n,line,t:Date.now()}); if(ARX.counted.length>200) ARX.counted.shift(); if(ARX.cfg.on) arRecord(it.k,it.s,'로그',it.n); }
  return out; }
/* 아이콘 템플릿 (px 크기로 줄인 RGBA) */
/* b296: WZ 원본 아이콘(가로세로 26~38px, 크기 제각각)은 늘리지 않고 원래 비율·상대 크기 그대로 px×px 칸 가운데에 — px 는 '40px 칸' 기준 (투명 여백은 매칭 제외) */
const AR_WZREF=40;
/* b429: 실제 게임 화면의 '떨어진 아이템 그림'(드롭 그림) — 인벤 아이콘과 그림이 다른 아이템(연마석: 반짝이·후광 + 더 크고 매끈한 판)을 영상에서 잘라 만든 84px 칸(1080 기준) 템플릿. 공중 검사는 드롭 그림이 있으면 그걸로 맞춤. 만드는 법·출처: tools/build_dropsprites.py */
const AR_DROP_SPR=/*__DROP_SPRITES__*/{};
async function arTemplates(keys,px,drop){ px=px||32; const sig=px+'|'+keys.join(',')+(drop?'|d':''); ARX.tplC=ARX.tplC||{}; if(ARX.tplC[sig]) return ARX.tplC[sig]; const T={};
  await Promise.all(keys.map(k=>new Promise(res=>{ const im=new Image(); im.onload=()=>{ const cv=document.createElement('canvas'); cv.width=cv.height=px; const x=cv.getContext('2d',{willReadFrequently:true}); const iw=im.naturalWidth||px, ih=im.naturalHeight||px; if(iw<=AR_WZREF&&ih<=AR_WZREF){ const sc=px/AR_WZREF, w=Math.round(iw*sc), h=Math.round(ih*sc); x.imageSmoothingQuality='high'; x.drawImage(im,Math.round((px-w)/2),Math.round((px-h)/2),w,h); } else x.drawImage(im,0,0,px,px); T[k]=x.getImageData(0,0,px,px).data; res(); }; im.onerror=res; im.src=(drop&&AR_DROP_SPR[k])||ITEM_ICONS[k]; })));
  ARX.tplC[sig]=T; return T; }
/* ===== b287: 매칭 코어 — 순수 함수라 Web Worker 안에서도 그대로 돎 (화면 공유 미리보기 끊김 해결: 무거운 계산은 전부 Worker) ===== */
function arDown(d,w,h,f){ const W=Math.floor(w/f),H=Math.floor(h/f),o=new Float32Array(W*H*4); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ let r=0,g=0,b=0,a=0;
  for(let j=0;j<f;j++) for(let i=0;i<f;i++){ const p=((y*f+j)*w+x*f+i)*4, al=d[p+3]/255; r+=d[p]*al; g+=d[p+1]*al; b+=d[p+2]*al; a+=al; }
  const q=(y*W+x)*4; o[q]=a?r/a:0; o[q+1]=a?g/a:0; o[q+2]=a?b/a:0; o[q+3]=a/(f*f); } return {d:o,w:W,h:H}; }
/* 정규화 상호상관(NCC) — 배너가 반투명하게 떠오르거나 밝기가 달라도 모양·색 대비로 맞춤 (-1~1). sel=부분(가림 대비 4등분) */
function arPrepIdx(T,sel){ const idx=[],v=[]; for(let y=0;y<T.h;y++) for(let x=0;x<T.w;x++){ if(sel&&!sel(x,y)) continue; const t=(y*T.w+x)*4; if(T.d[t+3]<.8) continue; idx.push(y,x); v.push(T.d[t],T.d[t+1],T.d[t+2]); }
  const m=v.reduce((a,b)=>a+b,0)/(v.length||1); let n=0; const z=Float32Array.from(v,q=>q-m); for(const q of z) n+=q*q; return {idx,z,n:Math.sqrt(n)||1}; }
function arPrep(T){ if(T.idx) return T; Object.assign(T,arPrepIdx(T)); return T; }
function arScoreP(F,P,ox,oy){ const I=P.idx,Z=P.z,N=Z.length; if(!N) return 0; const D=F.d, w=F.w; let sf=0,sff=0,sfz=0; // 메모리 할당 없이 한 번에 (b287: 프레임마다 수만 번 불림)
  for(let i=0,j=0;i<I.length;i+=2,j+=3){ const f=((oy+I[i])*w+ox+I[i+1])*4, a=D[f], b=D[f+1], c=D[f+2]; sf+=a+b+c; sff+=a*a+b*b+c*c; sfz+=a*Z[j]+b*Z[j+1]+c*Z[j+2]; }
  const den=sff-sf*sf/N; return den>1e-6?sfz/(Math.sqrt(den)*P.n):0; } // Z 합이 0 이라 Σ(f-m)z = Σfz
/* 색 차이(평균 절대값) — 바닥 아이템은 불투명하게 그려져서 정답이면 작음. 스킬 이펙트처럼 모양만 닮은 곳은 큼 */
function arSad(F,T,ox,oy){ let s=0,n=0; for(let y=0;y<T.h;y++) for(let x=0;x<T.w;x++){ const t=(y*T.w+x)*4; if(T.d[t+3]<.8) continue; const f=((oy+y)*F.w+ox+x)*4; s+=Math.abs(F.d[f]-T.d[t])+Math.abs(F.d[f+1]-T.d[t+1])+Math.abs(F.d[f+2]-T.d[t+2]); n+=3; } return n?s/n:255; }
function arScore(F,T,ox,oy){ return arScoreP(F,arPrep(T),ox,oy); }
/* 회전(공중에서 빙글빙글) · 세로 눌림(튀어 오를 때) 템플릿 */
function arXform(src,px,ang,sq){ if(!ang&&sq===1) return {d:src,w:px,h:px}; const a=ang*Math.PI/180, c=Math.cos(a), s=Math.sin(a);
  const W=Math.ceil(Math.abs(c)*px+Math.abs(s)*px*sq), H=Math.ceil(Math.abs(s)*px+Math.abs(c)*px*sq), o=new Uint8ClampedArray(W*H*4);
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const dx=x+.5-W/2, dy=y+.5-H/2, u=c*dx+s*dy+px/2, v=(-s*dx+c*dy)/sq+px/2, sx=Math.floor(u), sy=Math.floor(v);
    if(sx<0||sy<0||sx>=px||sy>=px) continue; const p=(sy*px+sx)*4, q=(y*W+x)*4; o[q]=src[p]; o[q+1]=src[p+1]; o[q+2]=src[p+2]; o[q+3]=src[p+3]; } return {d:o,w:W,h:H}; }
const AR_XC=typeof WeakMap!=='undefined'?new WeakMap():null;
/* t619: 공중 아이템은 영상에서 테두리가 번지고(압축·보라 광택) 서로 겹쳐서 가장자리가 안 맞음 → 알파 er 픽셀 깎고 색 3×3 흐리게 (영상 B 큐브 .73 → .85) */
function arErode(tv,er){ let w=tv.w,h=tv.h,d=Uint8ClampedArray.from(tv.d); for(let it=0;it<er;it++){ const a=new Uint8Array(w*h); for(let i=0;i<w*h;i++) a[i]=d[i*4+3]>=204?1:0;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ if(!a[y*w+x]) continue; let ok=1; for(let j=-1;j<=1&&ok;j++) for(let i=-1;i<=1;i++){ const X=x+i,Y=y+j; if(X<0||Y<0||X>=w||Y>=h||!a[Y*w+X]){ ok=0; break; } } if(!ok) d[(y*w+x)*4+3]=0; } }
  const o=Uint8ClampedArray.from(d), S=tv.d; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const q=(y*w+x)*4; if(o[q+3]<204) continue; let r=0,g=0,b=0,n=0; for(let j=-1;j<=1;j++) for(let i=-1;i<=1;i++){ const X=x+i,Y=y+j; if(X<0||Y<0||X>=w||Y>=h) continue; const p=(Y*w+X)*4; if(S[p+3]<128) continue; r+=S[p]; g+=S[p+1]; b+=S[p+2]; n++; } if(n){ o[q]=r/n; o[q+1]=g/n; o[q+2]=b/n; } }
  return {d:o,w,h}; }
function arXcache(src,px,ang,sq,f,er){ let M=AR_XC&&AR_XC.get(src); if(!M&&AR_XC){ M=new Map(); AR_XC.set(src,M); } const key=px+'|'+ang+'|'+sq+'|'+f+'|'+(er|0); let X=M&&M.get(key); if(X) return X;
  let tv=arXform(src,px,ang,sq); if(er) tv=arErode(tv,er); const Tf={d:Float32Array.from(tv.d,(v,i)=>i%4===3?v/255:v),w:tv.w,h:tv.h}, Tc=arDown(tv.d,tv.w,tv.h,f); X={Tf,Tc,Pc:arPrepIdx(Tc)}; M&&M.set(key,X); return X; }
/* t619: 회전 불변 대략 찾기 — 0~330° 12각을 평균낸 원형 템플릿으로 전체 1번 → 상위 J.rtop 자리(겹침 제거)만 모든 각도로 대략 점수 → V */
function arRinvT(src,px,f){ let M=AR_XC&&AR_XC.get(src); if(!M&&AR_XC){ M=new Map(); AR_XC.set(src,M); } const key='r|'+px+'|'+f; let X=M&&M.get(key); if(X) return X;
  const D=Math.ceil(px*1.42), acc=new Float32Array(D*D*4); let n=0; for(let a=0;a<360;a+=30){ const t=arXform(src,px,a,1), ox=Math.floor((D-t.w)/2), oy=Math.floor((D-t.h)/2); n++;
    for(let y=0;y<t.h;y++) for(let x=0;x<t.w;x++){ const i=(y*t.w+x)*4, al=t.d[i+3]/255, o=((y+oy)*D+x+ox)*4; acc[o]+=t.d[i]*al; acc[o+1]+=t.d[i+1]*al; acc[o+2]+=t.d[i+2]*al; acc[o+3]+=al; } }
  const u=new Uint8ClampedArray(D*D*4); for(let i=0;i<D*D;i++){ const a=acc[i*4+3]; if(a>0){ u[i*4]=acc[i*4]/a; u[i*4+1]=acc[i*4+1]/a; u[i*4+2]=acc[i*4+2]/a; } u[i*4+3]=a/n*255; }
  const Tc=arDown(u,D,D,f); X={Tc,Pc:arPrepIdx(Tc),D}; M&&M.set(key,X); return X; }
function arRinvCoarse(J,Fc,src,px,angs,f,V,k){ const R=arRinvT(src,px,f), Tc=R.Tc; if(Tc.w>Fc.w||Tc.h>Fc.h) return;
  const g=k&&(J.groups||[]).find(g=>g.includes(k)), gk=(g?g.find(x=>J.keys.includes(x)):k)+'|'+px, TC=J._tops||(J._tops={}); let top=TC[gk]; // t619: 모양 같은 묶음(큐브 3색)은 자리 찾기를 1번만 하고 색·각도는 키마다 따로 (속도)
  if(!top){ const S=[]; for(let y=0;y+Tc.h<=Fc.h;y++) for(let x=0;x+Tc.w<=Fc.w;x++){ const s=arScoreP(Fc,R.Pc,x,y); if(s>=(J.rmin??.35)) S.push([s,x,y]); }
    S.sort((a,b)=>b[0]-a[0]); top=[]; const md=px*.5/f; for(const t of S){ if(top.length>=(J.rtop||16)) break; if(!top.some(o=>Math.abs(o[1]-t[1])<md&&Math.abs(o[2]-t[2])<md)) top.push(t); } TC[gk]=top; }
  const na=J.rang||3, PA=TC[gk+'|a']||(TC[gk+'|a']=[]); top.forEach((t,ti)=>{ const cx=(t[1]+Tc.w/2), cy=(t[2]+Tc.h/2), A=[], st=angs.length>1?angs[1]-angs[0]:10;
    const AS=PA[ti]?[...new Set(PA[ti].flatMap(a=>[a-st,a,a+st]).map(a=>(a+360)%360))]:angs; // 묶음 둘째부터는 대표가 고른 각도 ±1칸만
    for(const ang of AS){ const X=arXcache(src,px,ang,1,f,J.er), Tk=X.Tc, TF=J.erF!=null&&J.erF!==J.er?arXcache(src,px,ang,1,f,J.erF).Tf:X.Tf; /* b358: 자리·각도는 깎은 템플릿, 최종 점수는 원본(erF) — 깎으면 줄 선 다른 아이템도 .77 */ const bx=Math.round(cx-Tk.w/2), by=Math.round(cy-Tk.h/2); let best=null;
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const x=bx+dx, y=by+dy; if(x<0||y<0||x+Tk.w>Fc.w||y+Tk.h>Fc.h) continue; const s=arScoreP(Fc,X.Pc,x,y); if(!best||s>best.s) best={s,cx:x,cy:y,Tf:TF,ang,sq:1,px}; }
      if(best) A.push(best); }
    A.sort((a,b)=>b.s-a.s); const pick=[]; for(const a of A){ if(pick.length>=na) break; if(!pick.some(p=>{ const d=Math.abs(p.ang-a.ang)%360; return Math.min(d,360-d)<20; })) pick.push(a); } if(!PA[ti]) PA[ti]=pick.map(a=>a.ang); V.push(...pick); }); } // 대략 각도는 부정확 → 서로 다른 각도 3개까지 정밀 확인
/* J={img:{data,width,height}, keys, T:{px:{k:RGBA}}, pxs:[..], thr, margin, ds, f, angles, sq, tiles, multi}
   → {hits:[{k,score,x,y,w,h,ang,sq,occ}], scores:[[k,best]]}  (multi=바닥/공중: 여러 개·여러 종류, 아니면 배너: 1등만) */
/* b405: 안대 NCC가 흐린 붉은 배경/암전 압축 잡음에도 .70~.75. 같은 불투명 마스크의 인접 픽셀 변화량이 실제 모양의 55% 이상이어야 함. 다른 아이템에는 미적용. */
function arEyeDetail(F,T,ox,oy){ let a=0,b=0,n=0; for(let y=1;y<T.h;y++) for(let x=1;x<T.w;x++){ const t=(y*T.w+x)*4,up=t-T.w*4,left=t-4; if(T.d[t+3]<.8||T.d[up+3]<.8||T.d[left+3]<.8) continue; const f=((oy+y)*F.w+ox+x)*4; for(let c=0;c<3;c++){ a+=Math.abs(F.d[f+c]-F.d[f-F.w*4+c])+Math.abs(F.d[f+c]-F.d[f-4+c]); b+=Math.abs(T.d[t+c]-T.d[up+c])+Math.abs(T.d[t+c]-T.d[left+c]); } n++; } return n>=20&&b>0&&a>=b*.55; }
/* b436 (t586u 대적자 '불멸의 유산' 오기록): 모양 점수 — 채널마다 평균을 뺀 NCC. 기존 NCC 는 세 채널 공통 평균 하나만 빼서 '색 치우침'(금색 = R·G 높고 B 낮음)만 같아도 높게 나옴
 * (불멸의 유산 템플릿은 분산의 75% 가 색 치우침 → 노란 글자·이펙트·금색 훈장 어디서나 .80~.86). 최종 점수는 모양 점수 + shapeTol 을 넘지 못함 — 모든 아이템·보스·난이도 공통.
 * 색 치우침이 작은 아이콘은 두 점수가 거의 같아 영향 없음. */
function arShapeP(F,T,ox,oy,q){ const ck='PS'+(q==null?'':q); let P=T[ck]; if(!P){ const idx=[],v=[]; const m=[0,0,0], hw=T.w/2, hh=T.h/2; for(let y=0;y<T.h;y++) for(let x=0;x<T.w;x++){ const t=(y*T.w+x)*4; if(T.d[t+3]<.8) continue; if(q!=null&&((x>=hw)!==!!(q&1)||(y>=hh)!==!!(q&2))) continue; idx.push(y,x); for(let c=0;c<3;c++){ v.push(T.d[t+c]); m[c]+=T.d[t+c]; } }
    const N=idx.length/2||1; for(let c=0;c<3;c++) m[c]/=N; let n=0; const z=Float32Array.from(v,(q,i)=>q-m[i%3]); for(const u of z) n+=u*u; P=T[ck]={idx,z,n:Math.sqrt(n)||1}; }
  const I=P.idx,Z=P.z,N=I.length/2; if(!N) return 0; const D=F.d,w=F.w; let s0=0,s1=0,s2=0,q0=0,q1=0,q2=0,sfz=0;
  for(let i=0,j=0;i<I.length;i+=2,j+=3){ const f=((oy+I[i])*w+ox+I[i+1])*4, a=D[f], b=D[f+1], c=D[f+2]; s0+=a;s1+=b;s2+=c;q0+=a*a;q1+=b*b;q2+=c*c; sfz+=a*Z[j]+b*Z[j+1]+c*Z[j+2]; }
  const den=(q0-s0*s0/N)+(q1-s1*s1/N)+(q2-s2*s2/N); return den>1e-6?sfz/(Math.sqrt(den)*P.n):0; }
function arMatchCore(J,TS){ const img=J.img, pxs=J.pxs||[J.px], angs=J.angles||[0], sqs=J.sq||[1], W=img.width, H=img.height;
  const pmin=Math.min(...pxs), f=J.f||Math.max(1,Math.min(J.ds|0||4,Math.round(pmin/10))); // 작은 아이콘은 덜 줄여서 대략 찾기가 놓치지 않게
  const Fc=arDown(img.data,W,H,f), Ff={d:(()=>{ const S=img.data, o=new Float32Array(S.length); for(let i=0;i<S.length;i+=4){ o[i]=S[i]; o[i+1]=S[i+1]; o[i+2]=S[i+2]; o[i+3]=1; } return o; })(),w:W,h:H}, all=[], scores=[];
  const KS=(J.rinv&&J.collapse)?J.keys.filter(k=>{ const g=(J.groups||[]).find(g=>g.includes(k)); return !g||g.find(x=>J.keys.includes(x))===k; }):J.keys; // t619: 모양 같은 묶음(큐브 3색·결정석 2종)은 대표 1개로 찾고 arVariant 가 색으로 고름
  for(const k of KS){ const V=[];
    for(const px of pxs){ const src=TS?.[px]?.[k]; if(!src) continue; if(J.kpx&&J.kpx[k]&&!J.kpx[k].includes(px)) continue; // t619: 키별 크기(큐브 .62·결정석 1)만
      if(J.rinv&&angs.length>1){ arRinvCoarse(J,Fc,src,px,angs,f,V,k); continue; } // t619: 회전 평균 템플릿으로 1번만 훑고 → 상위 자리에서만 각도 고르기 (공중 0.3초 → 0.1초 이하)
      for(const ang of angs) for(const sq of sqs){ if(ang&&sq!==1) continue; const X=arXcache(src,px,ang,sq,f,J.er), Tf=X.Tf, Tc=X.Tc; // b289: 회전 템플릿 캐시 (공중 감시: 24각 × 초당 여러 번)
        if(Tc.w>Fc.w||Tc.h>Fc.h||Tf.w>W||Tf.h>H) continue; const Pc=X.Pc; let top=[];
        for(let y=0;y+Tc.h<=Fc.h;y++) for(let x=0;x+Tc.w<=Fc.w;x++){ const s=arScoreP(Fc,Pc,x,y); if(top.length<6||s>top[top.length-1][0]){ top.push([s,x,y]); top.sort((a,b)=>b[0]-a[0]); if(top.length>6) top.pop(); } }
        for(const t of top) V.push({s:t[0],cx:t[1],cy:t[2],Tf,ang,sq,px}); } }
    V.sort((a,b)=>b.s-a.s); if(J.rinv){ const U=[]; for(const v of V){ if(v.s<(J.rcut??.3)) break; const cx=v.cx+v.Tf.w/f/2, cy=v.cy+v.Tf.h/f/2, r=v.px*.5/f; if(U.filter(u=>Math.abs(u.x-cx)<r&&Math.abs(u.y-cy)<r).length>=(J.rang||3)) continue; U.push({x:cx,y:cy,v}); } V.length=0; V.push(...U.map(u=>u.v)); } // t619: 크기·각도 섞어 같은 자리는 상위 3개만 정밀 확인
    const ref=[];
    const VV=V.slice(0,(J.kvmax&&J.kvmax[k])||J.vmax||(J.multi?8:6)); /* b429: 드롭 그림 키(얇고 대비 낮은 판)는 대략 찾기 후보를 더 많이 정밀 확인 */ if(J.aref&&!J.rinv){ const add=[]; for(const v of VV) for(const d of [-J.aref,J.aref]){ const ang=(v.ang+d+360)%360, X=arXcache(TS[v.px][k],v.px,ang,v.sq,f,J.er), cx=Math.round(v.cx+(v.Tf.w-X.Tf.w)/f/2), cy=Math.round(v.cy+(v.Tf.h-X.Tf.h)/f/2); add.push({s:v.s,cx,cy,Tf:X.Tf,ang,sq:v.sq,px:v.px}); } VV.push(...add); } // b358: 대략 찾기는 aref*2 도 간격(비용 절반) → 정밀 단계에서 ±aref 도 이웃 각도도 확인
    for(const v of VV){ const P=v.Tf.P||(v.Tf.P=arPrepIdx(v.Tf)); let best=null; const tryAt=(x,y)=>{ if(x<0||y<0||x+v.Tf.w>W||y+v.Tf.h>H) return; const s=arScoreP(Ff,P,x,y); if(!best||s>best.s) best={s,x,y}; };
      if(J.multi&&f>2){ for(let y=v.cy*f-f;y<=v.cy*f+f;y+=2) for(let x=v.cx*f-f;x<=v.cx*f+f;x+=2) tryAt(x,y); if(best){ const b0=best; for(let y=b0.y-1;y<=b0.y+1;y++) for(let x=b0.x-1;x<=b0.x+1;x++) tryAt(x,y); } }
      else for(let y=Math.max(0,v.cy*f-f);y<=Math.min(H-v.Tf.h,v.cy*f+f);y++) for(let x=Math.max(0,v.cx*f-f);x<=Math.min(W-v.Tf.w,v.cx*f+f);x++) tryAt(x,y);
      if(!best) continue; let score=best.s, occ=false;
      if(J.tiles&&score<J.thr&&score>=J.thr-.15){ const hw=v.Tf.w/2, hh=v.Tf.h/2, q4=[[0,0],[1,0],[0,1],[1,1]].map(([a,b],qi)=>[arScoreP(Ff,arPrepIdx(v.Tf,(x,y)=>(x>=hw)===!!a&&(y>=hh)===!!b),best.x,best.y),qi]).sort((a,b)=>b[0]-a[0]), q=q4.map(z=>z[0]);
        const o=(q[0]+q[1]+q[2])/3*.97; if(o>score&&q[2]>=J.thr){ score=o; occ=q4.slice(0,3).map(z=>z[1]); } } // 다른 아이템·캐릭터에 일부 가려져도 4등분 중 3칸이 맞으면 (b287: 영상에서 하늘·기둥 오인식 → 3칸 모두 기준 이상, 색 차이 완화 없음)
      if((J.detK||['eye']).includes(k)&&!arEyeDetail(Ff,v.Tf,best.x,best.y)) score=Math.min(score,J.thr-.01); /* b443: b405 안대 세부 윤곽 검사를 아이템 표(cfg.detailKeys)로 — 고근 추가 */
      let shp=null; if(J.shapeTol!=null&&J.shapeTol>=0){ shp=occ?occ.reduce((t,qi)=>t+arShapeP(Ff,v.Tf,best.x,best.y,qi),0)/3*.97:arShapeP(Ff,v.Tf,best.x,best.y); if(score>shp+J.shapeTol) score=shp+J.shapeTol; } occ=!!occ; /* b436: 모양 점수 상한 (가림 판정이면 같은 3칸으로) */
      const sad=J.sad?arSad(Ff,v.Tf,best.x,best.y):0; if(J.sad&&sad>J.sad) score=Math.min(score,J.thr-.01);
      ref.push({k,score,x:best.x,y:best.y,w:v.Tf.w,h:v.Tf.h,ang:v.ang,sq:v.sq,px:v.px,occ,sad:+sad.toFixed(1),...(shp!=null?{shp:+shp.toFixed(3)}:{})}); }
    ref.sort((a,b)=>b.score-a.score); const keep=[], nd=r=>J.rinv&&r.px?r.px*.5:null; for(const r of ref) if(!keep.some(o=>Math.abs(o.x+o.w/2-r.x-r.w/2)<(nd(r)??r.w*.6)&&Math.abs(o.y+o.h/2-r.y-r.h/2)<(nd(r)??r.h*.6))) keep.push(r); // t619: 공중은 회전 상자(w)가 커서 붙어 있는 큐브(41px 간격)까지 지워짐 → 중심·아이콘 크기 기준
    scores.push([k,keep[0]?+keep[0].score.toFixed(3):0]); all.push(...(J.multi?keep:keep.slice(0,1))); }
  all.sort((a,b)=>b.score-a.score);
  if(!J.multi){ const s2=scores.map(x=>x[1]).sort((a,b)=>b-a); const h=all[0]; return {hits:h&&h.score>=J.thr&&(h.score-(s2[1]||0)>=J.margin||(J.groups||[]).some(g=>g.includes(h.k)&&all.slice(1).every(o=>o.score<h.score-J.margin||g.includes(o.k))))?[arVariant(Ff,TS,h,J)]:[],scores}; }
  // 바닥/공중: 같은 자리에 닮은 아이콘(무기/방어구 상자)이 있으면 1등이 2등보다 margin 이상일 때만
  const hits=[]; for(const h of all){ if(h.score<J.thr) continue; const nr=J.rinv&&h.px?h.px*.5:null, near=all.filter(o=>o!==h&&(nr?Math.abs(o.x+o.w/2-h.x-h.w/2)<nr&&Math.abs(o.y+o.h/2-h.y-h.h/2)<nr:Math.abs(o.x-h.x)<h.w*.6&&Math.abs(o.y-h.y)<h.h*.6));
    if(near.some(o=>o.score>h.score)) continue; const grp=(J.groups||[]).find(g=>g.includes(h.k)); if(near.some(o=>o.k!==h.k&&!(grp&&grp.includes(o.k))&&h.score-o.score<J.margin)) continue; hits.push(arVariant(Ff,TS,h,J)); }
  return {hits,scores}; }
/* b288: 기록 가능한 아이템 전체 (모든 보스·난이도의 드롭 표 ∩ 아이콘) — 템플릿은 이 안에서만 */
function arRecordable(){ if(ARX.recSet) return ARX.recSet; const S0=new Set(); for(const b of BOSSES) for(const d of b.diffs||[]) for(const k of dropsFor(b,d)) if(ITEM_ICONS[k]) S0.add(k); return ARX.recSet=S0; }
/* b288: 모양은 같고 색·문양만 다른 아이콘 묶음 (아이콘 96개 전부 비교: 모양 NCC ≥ .8·알파 IoU ≥ .93) — 1등 모양 찾은 뒤 묶음 안에서 색으로 다시 고름 */
const AR_VAR=[['h_face','h_eye','h_belt','h_ear','h_pocket','h_pendant'],['mc_b','mc_s','mc_g'],['ab_w','ab_a'],['ar_w','ar_a'],['r_green','r_red'],['r_white','r_life'],['g_life','g_faith'],
  ['b_adv','b_bellona','b_kaling','b_baldrix','b_kalos','b_limbo'],['ipc','ipcm'],['se3','se4'],['twilight','papmark']];
/* 색 단계: 같은 자리에서 묶음의 각 아이콘과 (밝기 맞춘) 색 차이 + 색상(hue) 히스토그램 거리 → 1등이 2등보다 확실히 작을 때만 그 아이콘, 아니면 amb(직접 고르기) */
function arVarDist(Ff,T,ox,oy){ let s=0,n=0,fs=[0,0,0],ts=[0,0,0]; const hf=new Float32Array(12),ht=new Float32Array(12);
  for(let y=0;y<T.h;y++) for(let x=0;x<T.w;x++){ const t=(y*T.w+x)*4; if(T.d[t+3]<.8) continue; const f=((oy+y)*Ff.w+ox+x)*4; for(let c=0;c<3;c++){ fs[c]+=Ff.d[f+c]; ts[c]+=T.d[t+c]; } n++; }
  if(!n) return 999; const g=[0,1,2].map(c=>fs[c]>1?ts[c]/fs[c]:1), G=(g[0]+g[1]+g[2])/3; // 밝기만 맞춤 (색 비율은 그대로)
  const hue=(r,gg,b,H)=>{ const mx=Math.max(r,gg,b), mn=Math.min(r,gg,b); if(mx-mn<24) return; let h=mx===r?(gg-b)/(mx-mn):mx===gg?2+(b-r)/(mx-mn):4+(r-gg)/(mx-mn); h=(h*2+12)%12; H[h|0]+=1; };
  for(let y=0;y<T.h;y++) for(let x=0;x<T.w;x++){ const t=(y*T.w+x)*4; if(T.d[t+3]<.8) continue; const f=((oy+y)*Ff.w+ox+x)*4; const a=Ff.d[f]*G,b=Ff.d[f+1]*G,c=Ff.d[f+2]*G;
    s+=Math.abs(a-T.d[t])+Math.abs(b-T.d[t+1])+Math.abs(c-T.d[t+2]); hue(a,b,c,hf); hue(T.d[t],T.d[t+1],T.d[t+2],ht); }
  let sf=0,st=0; for(let i=0;i<12;i++){ sf+=hf[i]; st+=ht[i]; } let hd=0; for(let i=0;i<12;i++) hd+=Math.abs(hf[i]/(sf||1)-ht[i]/(st||1));
  return s/(3*n)+20*hd; } // 평균 색 차이(0~255) + 색상 분포 차이(0~2 → ×20)
function arVariant(Ff,TS,h,J){ const grp=(J.groups||[]).find(g=>g.includes(h.k)); if(!grp||!h.px) return h; const d=[];
  for(const m of grp){ const src=TS?.[h.px]?.[m]; if(!src) continue; const tv=arXform(src,h.px,h.ang||0,h.sq||1); d.push([m,arVarDist(Ff,{d:Float32Array.from(tv.d,(v,i)=>i%4===3?v/255:v),w:tv.w,h:tv.h},h.x,h.y)]); }
  if(d.length<2) return h; d.sort((a,b)=>a[1]-b[1]); h.vd=d.slice(0,3).map(x=>[x[0],+x[1].toFixed(1)]);
  if(d[1][1]-d[0][1]<Math.max(J.varAbs??3,(J.varRel??.12)*d[1][1])){ h.amb=d.slice(0,2).map(x=>x[0]).filter((x,i,a)=>a.indexOf(x)===i); return h; } // 확실하지 않음 → 직접 고르기
  if(d[0][0]!==h.k){ h.from=h.k; h.k=d[0][0]; } return h; }
/* Worker: 위 함수들 그대로 넣어서 Blob 으로 띄움. 화면은 ImageBitmap(영역만 잘라서)으로 넘김 */
function arWorker(lane){ const S=lane?((ARX.wl||(ARX.wl={}))[lane]||(ARX.wl[lane]={})):ARX; if(S.wk!==undefined) return S.wk; S.wk=null; if(ARX.wkOff||ARX.cfg.worker===false||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined') return null;
  try{ const src='const AR_XC=new WeakMap();\n'+[arDown,arPrepIdx,arScoreP,arShapeP,arSad,arXform,arErode,arXcache,arRinvT,arRinvCoarse,arVarDist,arVariant,arEyeDetail,arMatchCore].map(f=>f.toString()).join('\n')+`
const TC={}; onmessage=e=>{ const J=e.data; try{ if(J.T) TC[J.sig]=J.T; if(J.bmp){ const oc=new OffscreenCanvas(J.bmp.width,J.bmp.height), g=oc.getContext('2d',{willReadFrequently:true}); g.drawImage(J.bmp,0,0); J.img=g.getImageData(0,0,oc.width,oc.height); J.bmp.close(); J.bmp=null; }
  const t0=performance.now(), r=arMatchCore(J,TC[J.sig]); r.ms=performance.now()-t0; r.id=J.id; postMessage(r); }catch(err){ postMessage({id:J.id,err:String(err),hits:[],scores:[]}); } };`;
    const w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'}))); S.wkP={}; S.wkSig=new Set(); S.wkId=0;
    w.onmessage=e=>{ const r=e.data, cb=S.wkP[r.id]; delete S.wkP[r.id]; cb&&cb(r); }; w.onerror=()=>{ S.wk=null; for(const cb of Object.values(S.wkP)) cb({hits:[],scores:[],err:'worker'}); S.wkP={}; }; S.wk=w; }catch(e){ S.wk=null; } return S.wk; }
/* 영역 잘라 넘길 것: Worker 있으면 ImageBitmap(메인 스레드에서 픽셀 안 읽음), 없으면 ImageData */
async function arGrab(src,r){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, x=Math.round(r.x*sw), y=Math.round(r.y*sh), w=Math.max(1,Math.min(sw-x,Math.round(r.w*sw))), h=Math.max(1,Math.min(sh-y,Math.round(r.h*sh)));
  if(arWorker()&&typeof createImageBitmap==='function'){ try{ return {bmp:await createImageBitmap(src,x,y,w,h),ox:x,oy:y,w,h}; }catch(e){} }
  const cv=arCrop(src,sw,sh,r,1); return {img:cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height),ox:x,oy:y,w:cv.width,h:cv.height}; }
async function arMatchRun(G,keys,pxs,opt){ const rec=arRecordable(), groups=AR_VAR.filter(g=>g.some(k=>keys.includes(k))).map(g=>g.filter(k=>ITEM_ICONS[k]&&(rec.has(k)||keys.includes(k)))), tk=[...new Set([...keys,...groups.flat()])];
  const dr=!!(opt&&opt.drop), TS={}; for(const px of pxs) TS[px]=await arTemplates(tk,px,dr); const sig=pxs.join(',')+'|'+tk.join(',')+(dr?'|d':'');
  const J=Object.assign({keys,pxs,groups,thr:ARX.cfg.thr,margin:ARX.cfg.margin,ds:ARX.cfg.ds,shapeTol:ARX.cfg.shapeTol,detK:ARX.cfg.detailKeys||AR_DEF.detailKeys},opt), S=opt&&opt.lane==='air'&&ARX.cfg.airWorker!==false&&ARX.cfg.worker!==false&&ARX.wk!==null?(arWorker(opt.lane2||'air'),ARX.wl[opt.lane2||'air']):ARX, w=S===ARX?arWorker():S.wk, /* t619: 공중은 전용 워커 — 바닥 검사(0.23초) 뒤에 줄 서지 않게 */ t0=performance.now();
  if(w&&(G.bmp||G.img)){ J.id=++S.wkId; J.sig=sig; if(!S.wkSig.has(sig)){ J.T=TS; S.wkSig.add(sig); } if(G.bmp) J.bmp=G.bmp; else J.img=G.img;
    const r=await new Promise(res=>{ S.wkP[J.id]=res; try{ w.postMessage(J,G.bmp?[G.bmp]:[]); }catch(e){ delete S.wkP[J.id]; res({err:String(e)}); return; } setTimeout(()=>{ if(S.wkP[J.id]){ delete S.wkP[J.id]; res({err:'timeout'}); } },8000); }); if(!r.err) return r; S.wkSig.delete(sig);
    ARX.wkFail=(ARX.wkFail||0)+1; if(ARX.wkFail>=2||r.err==='worker'){ try{ w.terminate(); }catch(e){} S.wk=null; ARX.wkOff=r.err; } if(G.bmp) return {hits:[],scores:[],ms:0}; } // b288: Worker 실패 → 메인 스레드(b286 방식)로
  let img=G.img; if(!img&&G.bmp){ const cv=document.createElement('canvas'); cv.width=G.bmp.width; cv.height=G.bmp.height; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(G.bmp,0,0); img=g.getImageData(0,0,cv.width,cv.height); }
  J.img=img; const r=arMatchCore(J,TS); r.ms=performance.now()-t0; return r; }
/* 영역 이미지(ImageData)에서 아이콘 찾기 → [{k,score,x,y}] (배너: 1등만) */
async function arFindIcons(img,px,thr,opt){ const C=arCandidates(); if(!C.length) return []; const keys=[...new Set(C.map(c=>c.k))], G=img&&img.data?{img}:img;
  const r=await arMatchRun(G,keys,opt?.pxs||[px],Object.assign({thr:thr??ARX.cfg.thr},opt||{})); ARX.lastScore=r.scores; ARX.lastMs=r.ms; return r.hits; }
/* b287: 바닥·공중 아이템 — 파티 격파는 자동으로 안 주워져 바닥에 깔림. 바닥 아이콘은 인벤토리 아이콘보다 ~1.11배 (1080p 에서 64→71px, 상자류 67px).
   공중(튀어 오를 때)은 회전·세로 눌림. 프레임 사이 추적해서 같은 자리면 1번, 배너·로그와는 arRecord 에서 중복 제거 */
function arGroundPx(sh){ const b=ARX.cfg.iconPx>0?ARX.cfg.iconPx:Math.round(sh*84/1080); return [Math.round(b*.97),b,Math.round(b*1.03)]; }
async function arItemScan(src){ const C=arCandidates(true); if(!C.length) return []; const sh=src.videoHeight||src.height, keys=[...new Set(C.map(c=>c.k))], G=await arGrab(src,arR('item',src)), pxs=arGroundPx(arGH(src,sh));
  const opt={multi:true,tiles:true,sad:ARX.cfg.groundSad,thr:ARX.cfg.groundThr,f:Math.max(2,Math.round(pxs[1]/9)),angles:[0],sq:[1],pxs,drop:ARX.cfg.groundDropSpr!==false}; /* b430: 바닥도 실제 드롭 그림(있는 키만) — 연마석은 바닥에 잠깐 놓일 때 인벤 아이콘과 모양이 달라 놓침 */ // b289: 공중(회전)은 arAirScan 으로 옮김
  const r0=await arMatchRun(G,keys,pxs,opt); const hits=[...r0.hits];
  ARX.lastScore=r0.scores; ARX.itemMs=r0.ms||0; return hits.map(h=>Object.assign(h,{x:h.x+G.ox,y:h.y+G.oy})); }
/* b289: 공중 아이템 — 보상 상자를 부순 순간 아이템들이 한 줄로 위로 튀어 올라 빙글빙글 돌다 0.4~1초 뒤 바닥에 떨어짐(솔로는 곧 자동 줍기라 바닥엔 거의 안 보임).
   놓친 이유(영상 20개 프레임 단위로 확인): ① 3fps·바닥 찾기 2회/초 → 공중 구간에 1~2번만 봄, 연속 2번 확인을 못 채움 ② 회전 45도 간격 → 사이 각도에서 .45~.6
   ③ 공중 회전 단계가 보스 모를 때 모든 아이콘으로 돌아 엉뚱한 아이콘이 이김. 그래서: 위쪽 띠를 airFps 로 떠서 최근 airKeep 장 보관 → 최신 것 전체 검사(회전 airStep 도) →
   후보(airCand 이상)가 보이면 보관해 둔 앞뒤 프레임을 그 자리 근처만 다시 검사 → 기준(airThr·airSad) 넘는 것만 추적, 같은 아이템 2번 보이면 1번 기록 */
function arAirAngles(step){ const st=Math.max(5,+(step||ARX.cfg.airStep)||10), a=[]; for(let x=0;x<360;x+=st) a.push(x); return a; }
async function arAirScan(G,sh,ox,oy,thr){ const C=arCandidates(true); if(!C.length){ G.bmp&&G.bmp.close&&G.bmp.close(); return []; } const keys=[...new Set(C.map(c=>c.k))], gp=arGroundPx(sh), px=gp[1], sc=ARX.cfg.airScales&&ARX.cfg.airScales.length?ARX.cfg.airScales:[.97,1], pxs=[...new Set(sc.map(k=>Math.round(px*k)))], KSc=ARX.cfg.airKeyScales||{}, kpx={}; for(const k of keys){ const pf=Object.keys(KSc).find(p=>k.startsWith(p)); if(pf) kpx[k]=KSc[pf].map(v=>Math.round(px*v)); }
  const kx=keys.filter(k=>AR_REWX.includes(k)), ko=keys.filter(k=>!AR_REWX.includes(k)), G2=(kx.length&&ko.length&&G.bmp)?{bmp:await createImageBitmap(G.bmp)}:G;
  /* t619: 결정·큐브(REWX)만 회전 불변 빠른 검사, 나머지(백옥 등)는 b289 방식 그대로 — 섞으면 백옥 놓침 */
  const AS=kx.length&&ko.length&&ARX.cfg.worker!==false&&!!ARX.wk&&ARX.cfg.airKoAsync!==false, okF=h=>{ Object.assign(h,{x:h.x+ox,y:h.y+oy,air:true,ok:h.score>=arAirK('airKeyThr',h.k,ARX.cfg.airThr)&&h.sad<=arAirK('airKeySad',h.k,ARX.cfg.airSad)}); h.soft=!h.ok&&arAirSoft(h); return h; };
  /* t619: 결정·큐브가 후보일 때(보상 맵) 나머지 아이콘(0.3초)은 두 번째 공중 워커에서 따로 — 기다리지 않고, 끝나면 추적으로 (밀리면 그 프레임은 건너뜀) */
  const c=ARX.cfg, KP=[...new Set((c.airKoScales&&c.airKoScales.length?c.airKoScales:null)?.map(v=>Math.round(px*v))||[gp[0],px])], KO={multi:true,tiles:true,sad:thr<c.airThr?999:Math.max(c.airSad,c.airSad2||0),thr:thr??c.airThr,f:Math.max(2,Math.round(Math.min(...KP)/9)),angles:arAirAngles(c.airKoStep),aref:c.airKoRef>0&&c.airKoStep>c.airStep?c.airKoRef:0,vmax:c.airKoVmax||8,sq:[1],lane:'air',lane2:'air2',drop:c.airDropSpr!==false,kvmax:c.airDropSpr!==false?Object.fromEntries(ko.filter(k=>AR_DROP_SPR[k]).map(k=>[k,c.airDropVmax||80])):null}; // b358 · b429 drop=드롭 그림 템플릿
  let P2=null; if(ko.length){ if(AS){ if(ARX.koBusy){ G2!==G&&G2.bmp&&G2.bmp.close&&G2.bmp.close(); } else { ARX.koBusy=true; const t0=Date.now(); arMatchRun(G2,ko,KP,KO).then(r2=>{ const hs=(r2.hits||[]).map(okF).filter(h=>h.ok||h.soft); arPf().koN=(arPf().koN||0)+1; if(hs.length&&ARX.cfg.on!==undefined){ ARX.airLog=(ARX.airLog||[]).concat([{t:-1,loc:false,ko:true,hits:hs.map(h=>[h.k,+h.score.toFixed(3),h.x,h.y])}]).slice(-60); arTrack(hs,sh,t0); } }).catch(()=>{}).finally(()=>{ ARX.koBusy=false; }); } } else P2=arMatchRun(G2,ko,KP,KO); }
  const r=kx.length?await arMatchRun(G,kx,pxs,{multi:true,tiles:true,sad:thr<ARX.cfg.airThr?999:ARX.cfg.airSad,thr:Math.min(thr??ARX.cfg.airThr,...Object.values(ARX.cfg.airKeyThr||{})),f:Math.max(2,Math.round(Math.min(...pxs)/(ARX.cfg.airDiv||9))),angles:arAirAngles(),sq:[1],rinv:ARX.cfg.airRinv!==false,er:ARX.cfg.airErode??2,rtop:ARX.cfg.airTop||14,rang:ARX.cfg.airRang||1,vmax:64,kpx,lane:'air'}):{hits:[],scores:[],ms:0};
  if(P2){ const r2=await P2; r.hits=r.hits.concat(r2.hits); r.scores=(r.scores||[]).concat(r2.scores||[]); r.ms=(r.ms||0)+(r2.ms||0); }
  ARX.airScore=r.scores; ARX.airMs=r.ms||0; return r.hits.map(h=>Object.assign(h,{x:h.x+ox,y:h.y+oy,air:true,ok:h.score>=arAirK('airKeyThr',h.k,ARX.cfg.airThr)&&h.sad<=arAirK('airKeySad',h.k,ARX.cfg.airSad)})).map(h=>(h.soft=!h.ok&&arAirSoft(h),h)).filter(h=>thr<ARX.cfg.airThr||h.score>=arAirK('airKeyThr',h.k,ARX.cfg.airThr)); }
function arAirSoft(h){ return !AR_REWX.includes(h.k)&&h.score>=arAirK('airKeyThr',h.k,ARX.cfg.airThr)&&h.sad>arAirK('airKeySad',h.k,ARX.cfg.airSad)&&h.sad<=(ARX.cfg.airSad2||0); } /* b429 약한 맞춤 */
function arAirK(n,k,d){ const M=ARX.cfg[n]||{}, p=Object.keys(M).find(p=>k.startsWith(p)); return p?M[p]:d; } // t619: 키별 공중 기준; }
async function arAirCrop(e,x,y,w,h){ x=Math.max(0,Math.round(x)); y=Math.max(0,Math.round(y)); w=Math.round(Math.min(w,e.w-x)); h=Math.round(Math.min(h,e.h-y)); if(w<8||h<8) return null;
  if(e.bmp) return {bmp:await createImageBitmap(e.bmp,x,y,w,h)};
  const S=e.img.data, o=new Uint8ClampedArray(w*h*4); for(let j=0;j<h;j++) o.set(S.subarray(((y+j)*e.w+x)*4,((y+j)*e.w+x+w)*4),j*w*4); return {img:{data:o,width:w,height:h}}; }
/* 매 프레임 불림 — airFps 간격으로 띠를 떠서 보관(최근 airKeep 장) → arAirPump */
/* b292: 지금 full-rate 구간인지 (보상 맵에 있거나 상자 깬 직후 airBurstSec 초) */
function arHot(at){ const c=ARX.cfg; return !!(c.airBurstFps>0&&(ARX.det?.src==='보상 맵'||ARX.det?.src==='보상 상자'||(at??Date.now())<(ARX.burstUntil||0))); }
function arBurst(at){ ARX.burstUntil=Math.max(ARX.burstUntil||0,(at??Date.now())+(ARX.cfg.airBurstSec||0)*1000); }
function arAirWatch(src,now,at){ if(!ARX.cfg.air||!(ARX.cfg.airFps>0)) return false; now=now??performance.now(); const hot=ARX.airHot=arHot(at), fps=hot?Math.max(ARX.cfg.airFps,ARX.cfg.airBurstFps):ARX.cfg.airFps;
  if(now-(ARX.airT||0)<1000/fps-2) return false;
  const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return false; ARX.airT=now; const r=arR('airBand',src), pf=arPf();
  const x=Math.round(r.x*sw), y=Math.round(r.y*sh), w=Math.min(sw-x,Math.round(r.w*sw)), h=Math.min(sh-y,Math.round(r.h*sh)), k=ARX.cfg.airMaxH>0?Math.min(1,ARX.cfg.airMaxH/sh):1; // b292: 줄여서 뜸
  const e={sh:Math.round(sh*k),osh:sh,k,x:Math.round(x*k),y:Math.round(y*k),w:Math.round(w*k),h:Math.round(h*k),t:src.currentTime??null,at:at??Date.now(),done:false,loc:[]};
  if(typeof createImageBitmap==='function'&&ARX.cfg.worker!==false) e.bmpP=(k<1?createImageBitmap(src,x,y,w,h,{resizeWidth:e.w,resizeHeight:e.h,resizeQuality:'medium'}):createImageBitmap(src,x,y,w,h)).then(b=>e.bmp=b).catch(()=>null);
  else { const cv=document.createElement('canvas'); cv.width=e.w; cv.height=e.h; const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingEnabled=true; g.drawImage(src,x,y,w,h,0,0,e.w,e.h); e.img=g.getImageData(0,0,e.w,e.h); }
  arAirPush(e); pf.airCap=(pf.airCap||0)+1; return arAirPump(); }
function arAirPush(e){ const B=ARX.abuf=ARX.abuf||[]; B.push(e); while(B.length>Math.max(2,ARX.cfg.airKeep|0||10)){ const o=B.shift(); if(!o.done) arPf().airDrop=(arPf().airDrop||0)+1; if(o.bmpP) o.bmpP.then(()=>{ if(!o.busy) o.bmp&&o.bmp.close(); }); } }
async function arAirPump(){ if(ARX.apBusy) return ARX.apP; ARX.apBusy=true; ARX.apP=(async()=>{ try{ while(await arAirStep()); } finally{ ARX.apBusy=false; } })(); return ARX.apP; }
/* 한 건 처리 (없으면 false) — 테스트는 이걸 직접 불러 처리 시간을 흉내 냄 */
async function arAirStep(){ { const B=ARX.abuf||[], pf=arPf();
      // 1) 후보 근처 다시 보기(보관해 둔 앞뒤 프레임) 2) 아직 안 본 최신 프레임 전체
      let job=null; const fr=B.length&&!B[B.length-1].done&&!B[B.length-1].busy&&ARX.cfg.airFresh!==false; // t619: 공중 검사가 0.1초 안에 끝나므로 새 프레임 전체 검사가 먼저, 근처 다시 보기는 쉴 때만
      if(!fr) for(const L of ARX.alocs||[]){ const e=B.find(e=>!e.loc.includes(L.id)&&Math.abs(e.at-L.at)<=ARX.cfg.airWin*1000); if(e){ job={e,L}; break; } }
      if(!job){ const nt=B.length?B[B.length-1].at:0; ARX.alocs=(ARX.alocs||[]).filter(L=>nt-L.at<3000); const e=[...B].reverse().find(e=>!e.done); if(!e) return false; job={e};
        for(const o of B) if(o!==e&&!o.done&&e.at-o.at>=(ARX.cfg.airStale||0)){ o.done=true; pf.airDrop=(pf.airDrop||0)+1; } } // b292: 밀린 옛 프레임은 전체 검사 안 하고 버림(후보 근처 다시 보기용으로만 보관)
      const e=job.e, tw0=performance.now(); e.busy=true; if(e.bmpP) await e.bmpP; pf.airWait=(pf.airWait||0)+performance.now()-tw0; if(!e.bmp&&!e.img){ e.done=true; e.loc.push(job.L?.id); e.busy=false; return true; }
      let hits=[];
      const K=e.k||1, OS=e.osh||e.sh, un=hs=>hs.map(h=>Object.assign(h,{x:Math.round(h.x/K),y:Math.round(h.y/K),w:Math.round(h.w/K),h:Math.round(h.h/K)})); // b292: 줄인 좌표 → 원래 화면 좌표
      if(job.L){ e.loc.push(job.L.id); const R=job.L.r*K, lx=job.L.x*K, ly=job.L.y*K; const G=await arAirCrop(e,lx-e.x-R,ly-e.y-R,2*R,2*R);
        if(G) hits=un((await arAirScan(G,e.sh,e.x+Math.max(0,Math.round(lx-e.x-R)),e.y+Math.max(0,Math.round(ly-e.y-R)),ARX.cfg.airThr)).filter(h=>h.k===job.L.k)); pf.airLoc=(pf.airLoc||0)+1; }
      else { e.done=true; const G=await arAirCrop(e,0,0,e.w,e.h); hits=G?un(await arAirScan(G,e.sh,e.x,e.y,ARX.cfg.airCand)):[]; pf.airWall=(pf.airWall||0)+performance.now()-tw0; pf.air=(pf.air||0)+1; pf.airMs=(pf.airMs||0)+(ARX.airMs||0); if(hits.length) arBurst(e.at);
        for(const h of hits) if(!(ARX.alocs||[]).some(L=>L.k===h.k&&Math.abs(L.at-e.at)<1500&&Math.hypot(L.x-h.x-h.w/2,L.y-h.y-h.h/2)<300*OS/1080)){ // 후보 → 이 자리 근처를 앞뒤 프레임에서
          ARX.alocs=(ARX.alocs||[]).concat([{id:(ARX.alocId=(ARX.alocId||0)+1),k:h.k,x:h.x+h.w/2,y:h.y+h.h/2,r:Math.round(300*OS/1080),at:e.at}]); e.loc.push(ARX.alocId); } }
      e.busy=false; const ok=hits.filter(h=>h.ok);
      if(ok.length){ if(!job.L) ARX.airOkT=Date.now(); ARX.airLog=(ARX.airLog||[]).concat([{t:e.t,loc:!!job.L,hits:ok.map(h=>[h.k,+h.score.toFixed(3),h.x,h.y,h.w,h.h,h.ang,h.sad])}]).slice(-300); for(const h of ok) (ARX.found=ARX.found||[]).push([h.k,'공중',+h.score.toFixed(3)]); }
      // b289: 공중은 0.4초뿐일 때가 있어 — 전체 훑기 후보(airCand)+근처 확인(airThr) 두 번 보인 걸로 친다
      if(job.L&&ok.length&&!job.L.seed){ job.L.seed=true; const h=ok[0]; arTrack([Object.assign({},h,{air:true})],OS,Math.min(e.at,job.L.at)); }
      const okB=ok.filter(h=>AR_REWX.includes(h.k)); if(!job.L) arAirBatch(okB,e.at); // t619: 큐브·결정석은 같은 게 여러 개 붙어 튀어서 자리 추적이 하나로 합쳐짐 → 한 프레임에 동시에 보인 최대 개수로 셈
      arTrack(ok.filter(h=>!okB.includes(h)).concat(hits.filter(h=>h.soft)).map(h=>Object.assign({},h,{air:true})),OS,e.at); return true; } }
function arAirBatch(hits,now){ const M=ARX.airMax=ARX.airMax||{}, C={}; for(const h of hits) (C[h.k]=C[h.k]||[]).push(h);
  for(const k of Object.keys(M)) if(now-M[k].t>(ARX.cfg.airBatchMs||4000)) delete M[k];
  for(const [k,L] of Object.entries(C)){ const st=M[k]=M[k]||{n:0,seen:0,rec:0,s:0}; st.t=now; st.seen++; st.n=Math.max(st.n,L.length); st.s=Math.max(st.s,...L.map(h=>h.score));
    if(st.seen>=arNeed()&&st.n>st.rec){ const d=st.n-st.rec; st.rec=st.n; if(ARX.cfg.on) for(let i=0;i<d;i++) arPick(Object.assign({},L[0],{score:st.s}),'공중'); } } }
/* b333: 1번 확정은 지금 왼쪽 위 맵 이름이 보상 맵으로 읽힐 때만 — 맵 이동 중(이름 빈 칸, v9 대기맵 넘어가며 데미안 눈 오탐 .739)엔 예전처럼 2번 */
function arNeed(){ const c=ARX.cfg.confirm||1; if(c>=2) return c; const M=ARX.mapSt; return (M&&/r/.test(M.kind||'')&&(ARX.mapText||'').trim())?c:2; }
/* 추적: 같은 아이템이 비슷한 자리(바닥 80px·공중 250px, 1080p 기준)에 2.5초 안에 다시 보이면 같은 것 → confirm 번 보이면 1번 기록 */
function arTrack(hits,sh,now){ now=now||Date.now(); const k1=sh/1080; ARX.tracks=(ARX.tracks||[]).filter(t=>now-t.t<5000); const rec=[];
  for(const h of hits){ const R=(h.air?250:80)*k1; let t=ARX.tracks.find(t=>t.k===h.k&&now-t.t<2500&&Math.hypot(t.x-h.x,t.y-h.y)<R);
    if(!t){ t={k:h.k,x:h.x,y:h.y,t:now,n:0,done:false,air:!!h.air}; ARX.tracks.push(t); } t.x=h.x; t.y=h.y; t.t=now; if(h.soft){ (t.sp=t.sp||[]).push([h.x,h.y,now]); } else t.n++; t.s=Math.max(t.s||0,h.score);
    /* b429: 약한 맞춤(색 차이 40~46)은 다른 시각 2번 이상 + 그 사이 움직임(1080 기준 8px 이상)일 때만 = 날아가는 진짜 아이템. 한 장짜리 이펙트·제자리 배경은 안 됨 */
    const sv=t.sp&&t.sp.length>=2&&new Set(t.sp.map(p=>p[2])).size>=2&&t.sp.some(p=>t.sp.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=8*k1));
    if(!t.done&&(t.n>=arNeed()||sv)){ t.done=true; rec.push(t); if(ARX.cfg.on) arPick(Object.assign({},h,{score:t.s}),h.air?'공중':'바닥'); } }
  return rec; }
/* OCR (연결할 때만 ./ocr/ 에서 불러옴, 다른 곳으로 보내지 않음) */
/* b296: 이름·미니맵 감시 전용 두 번째 워커 — 로그 OCR(초당 6번) 뒤에 줄 서지 않게 */
function arOcrFLoad(){ if(ARX.ocrFP) return ARX.ocrFP; ARX.ocrFP=arOcrLoad().then(()=>window.Tesseract?Tesseract.createWorker('kor',1,{workerPath:new URL('ocr/worker.min.js',location.href).href,corePath:new URL('ocr/',location.href).href,langPath:new URL('ocr',location.href).href,gzip:false,workerBlobURL:false}):null)
  .then(w=>ARX.ocrF=w).catch(e=>{ ARX.ocrFP=null; }); return ARX.ocrFP; }
/* t586: 영문 닉네임 전용 워커 — kor 모델은 'Drcancel' 을 '마08008' 처럼 읽어 영문 이름을 영영 못 잡음. 목록에 영문 이름이 있을 때만 띄움 (ocr/eng.traineddata, tessdata_fast) */
function arOcrELoad(){ if(ARX.ocrEP) return ARX.ocrEP; ARX.ocrEP=arOcrLoad().then(()=>window.Tesseract?Tesseract.createWorker('eng',1,{workerPath:new URL('ocr/worker.min.js',location.href).href,corePath:new URL('ocr/',location.href).href,langPath:new URL('ocr',location.href).href,gzip:false,workerBlobURL:false}):null)
  .then(w=>ARX.ocrE=w).catch(e=>{ ARX.ocrEP=null; }); return ARX.ocrEP; }
function arOcrLoad(){ if(ARX.ocrP) return ARX.ocrP; ARX.ocrP=new Promise((res,rej)=>{ if(window.Tesseract) return res(); const s=document.createElement('script'); s.src='ocr/tesseract.min.js'; s.onload=res; s.onerror=rej; document.head.appendChild(s); })
  .then(()=>Tesseract.createWorker('kor',1,{workerPath:new URL('ocr/worker.min.js',location.href).href,corePath:new URL('ocr/',location.href).href,langPath:new URL('ocr',location.href).href,gzip:false,workerBlobURL:false}))
  .then(w=>ARX.ocr=w).catch(e=>{ ARX.ocrP=null; ARX.ocrErr=String(e); }); return ARX.ocrP; }
function arCrop(src,sw,sh,r,scale=1){ const cv=document.createElement('canvas'); const x=Math.round(r.x*sw),y=Math.round(r.y*sh),w=Math.max(1,Math.round(r.w*sw)),h=Math.max(1,Math.round(r.h*sh));
  cv.width=w*scale; cv.height=h*scale; const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingEnabled=scale>1; g.drawImage(src,x,y,w,h,0,0,w*scale,h*scale); return cv; }
async function arOcr(cv,thr=150,fast){ await arOcrLoad(); if(fast==='e') await arOcrELoad(); else if(fast) await arOcrFLoad(); const KW=fast==='e'?'ocrE':fast&&ARX.ocrF?'ocrF':'ocr'; if(!ARX[KW]) return ''; const g=cv.getContext('2d',{willReadFrequently:true}), im=g.getImageData(0,0,cv.width,cv.height), d=im.data;
  if(!(thr<0)){ for(let i=0;i<d.length;i+=4){ const v=Math.max(d[i],d[i+1],d[i+2]); const o=v>thr?0:255; d[i]=d[i+1]=d[i+2]=o; } g.putImageData(im,0,0); } // 밝은 글자 → 흰 바탕 검은 글자. thr<0 이면 이미 흰 바탕 검정 획(b452 닉 외곽)
  const pc=document.createElement('canvas'); pc.width=cv.width+24; pc.height=cv.height+24; const pg=pc.getContext('2d'); pg.fillStyle='#fff'; pg.fillRect(0,0,pc.width,pc.height); pg.drawImage(cv,12,12); // 흰 여백 (tesseract 가 가장자리 글자를 덜 놓침)
  const w=ARX[KW], T=+ARX.cfg.ocrTimeout||6000; let to; // b296: tesseract 가 응답 안 하면(멈춤) 끝없이 기다리지 않음 → 시간 초과 시 워커를 버리고 다음에 새로 띄움
  try{ const r=await Promise.race([w.recognize(pc),new Promise((_,rej)=>{ to=setTimeout(()=>rej(new Error('ocr timeout')),T); })]); return (r?.data?.text||'').trim(); }
  catch(e){ if(String(e).includes('ocr timeout')&&ARX[KW]===w){ ARX.ocrHang=(ARX.ocrHang||0)+1; ARX[KW]=null; if(KW==='ocr') ARX.ocrP=null; else if(KW==='ocrE') ARX.ocrEP=null; else ARX.ocrFP=null; setTimeout(()=>{ try{ w.terminate?.(); }catch(_){} },50); } return ''; /* 멈춤은 빈 결과로 (다음에 새 워커) */ } finally{ clearTimeout(to); } }
/* 한 프레임 처리 (src = video 또는 canvas) — 테스트도 이걸 바로 부름 */
async function arLogFrame(src){ if(ARX.logBusy) return; ARX.logBusy=true; try{ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return;
    return arLogStep(await arOcr(arCrop(src,sw,sh,arR('log',src),arSc(sh,2,src)),170)); } finally{ ARX.logBusy=false; } }
const arSc=(sh,k,src)=>Math.max(1,Math.min(4,Math.round(k/(src?arUS(src,sh):sh/1080)))); // b295: UI 배율 기준 (2배 UI = 글자도 2배 → 덜 키움)  // 작은 화면일수록 더 키워서 OCR
function arFrame(src,force){ return arFrame2(src,force); }
async function arFrame2(src,force){ if(ARX.busy) return; ARX.busy=true; try{ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return;
    if(force||Date.now()-ARX.lastOcr>ARX.cfg.ocrEvery){ ARX.lastOcr=Date.now();
      if(force||!ARX.nTimer){ ARX.mapText=await arOcr(arCrop(src,sw,sh,arR('map',src),arSc(sh,3,src))); arLockCheck(src,ARX.mapText); arMapState(ARX.mapText,Date.now()); } /* b296: 연결 중엔 arMapWatch 가 0.2초마다 따로 봄 */ if(force||!ARX.nTimer) ARX.nameText=await arOcr(arCrop(src,sw,sh,arR('name',src),arSc(sh,3,src))); /* b294: 연결 중엔 arNameWatch 가 0.2초마다 따로 봄 */
      const b=ARX.nTimer&&!force?null:arDetectBoss(ARX.mapText), cid=ARX.nTimer&&!force?'':arDetectChar(ARX.nameText), now=Date.now(), stale=now-(ARX.detT||0)>ARX.cfg.stickySec*1000;
      // b285: 화면이 번쩍이거나 컷신이라 못 읽은 프레임은 직전 인식을 유지 (stickySec 지나면 비움)
      if(b) arMapHit(b,now); else if(stale&&!ARX.lock&&!(ARX.nTimer&&!force)&&arNorm(ARX.mapText||'').length>=2){ /* t556: 못 읽음이면 유지 */ if(arBoxNeed()) ARX.mapDet=null; else { ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; } }
      if(cid){ ARX.det.cid=cid; ARX.cidT=now; } else if(!(ARX.nTimer&&!force)&&arUnkName(ARX.nameText)) ARX.det.cid=""; /* t552 */ }
    const found=[], seen=new Set(); ARX.found=[]; ARX.scores=ARX.scores||{};
    if(!(ARX.stream&&ARX.cfg.watchFps>0)){ // 배너는 연결 중엔 배너 순간 감시(매 프레임)가 맡음 — 여기선 테스트·감시 없음일 때만
      const cv=arCrop(src,sw,sh,arR('banner',src),1), img=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height);
      const hs=await arFindIcons(img,arIconPx(sh,'banner')); ARX.scores.banner=ARX.lastScore; for(const h of hs){ h.reg='banner'; found.push(h); ARX.found.push([h.k,'banner',+h.score.toFixed(3)]); } }
    for(const h of found){ seen.add(h.k); ARX.hits[h.k]=(ARX.hits[h.k]||0)+1; if(ARX.hits[h.k]>=arNeed()&&ARX.cfg.on) arPick(h,'배너'); }
    for(const k of Object.keys(ARX.hits)) if(!seen.has(k)) delete ARX.hits[k];
    if(force!=='noitem'){ await arBoxStep(src,force); if(arBoxOk()) await arItemStep(src,sh); } /* b300: 상자 보이기 전엔 아이템 안 찾음 */
    arLivePaint(); } finally{ ARX.busy=false; } }
/* b287: 바닥·공중 — 아이템 영역이 바뀐 프레임만, itemFps 이하, 이전 것이 끝나야 (밀리면 건너뛰고 '건너뜀'에 셈) */
async function arItemStep(src,sh,now){ const pf=arPf(), r=arR('item',src); now=now||Date.now();
  const sm=ARX.ism||(ARX.ism=document.createElement('canvas')); sm.width=48; sm.height=24; const g=sm.getContext('2d',{willReadFrequently:true}), sw=src.videoWidth||src.width; g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,48,24);
  const d=g.getImageData(0,0,48,24).data, p=ARX.iprev; let diff=0; if(p) for(let i=0;i<d.length;i+=4) diff+=Math.abs(d[i]-p[i])+Math.abs(d[i+1]-p[i+1])+Math.abs(d[i+2]-p[i+2]);
  const changed=!p||diff/(48*24*3)>=1.5; if(p&&diff/(48*24*3)>=6) arBurst(now); // b292: 바닥 영역이 크게 바뀜(상자 깨짐 등) → full-rate if(!changed&&now-(ARX.itemT||0)<3000&&!(ARX.tracks||[]).some(t=>!t.done&&now-t.t<2500)) return []; /* 확인 중인 아이템이 있으면 화면이 그대로여도 다시 봄 */ ARX.iprev=Uint8ClampedArray.from(d);
  if(ARX.itemBusy||now-(ARX.itemT||0)<1000/Math.max(.2,arHot(now)?Math.max(ARX.cfg.itemFps,ARX.cfg.itemBurstFps||0):(arBossState()==='rew'?10:ARX.cfg.itemFps))){ pf.iskip++; return []; } /* t603: 보상 인식 중엔 0.1초 */ ARX.itemBusy=true; ARX.itemT=now;
  try{ const hits=await arItemScan(src); pf.items++; ARX.itemHits=hits; if(hits.length) ARX.itemLog=(ARX.itemLog||[]).concat([{t:src.currentTime??null,at:now,hits:hits.map(h=>[h.k,+h.score.toFixed(3),h.x,h.y,h.w,h.h,h.ang,h.sq,h.occ?1:0])}]).slice(-300); for(const h of hits) ARX.found.push([h.k,h.air?'공중':'바닥',+h.score.toFixed(3)]); arTrack(hits,sh); return hits; } finally{ ARX.itemBusy=false; } }
function arPf(){ return ARX.pf||(ARX.pf={t0:performance.now(),frames:0,watched:0,missed:0,bannerMs:0,banners:0,items:0,iskip:0,last:null}); }
/* b286: 배너 순간 감시 — 매 프레임 배너 영역을 아주 작게 줄여 이전 프레임과 비교, 바뀐 프레임만 잘라 큐에 넣고 차례로 아이콘 매칭 (1프레임만 떠도 셈, 바쁠 때도 안 버림) */
function arBannerWatch(src,meta){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return false; const r=arR('banner',src), pf=arPf(), t0=performance.now();
  if(meta&&meta.presentedFrames){ if(pf.lastPF&&meta.presentedFrames>pf.lastPF+1) pf.missed+=meta.presentedFrames-pf.lastPF-1; pf.lastPF=meta.presentedFrames; } pf.watched++;
  const sm=ARX.bsm||(ARX.bsm=document.createElement('canvas')); sm.width=64; sm.height=16; const g=sm.getContext('2d',{willReadFrequently:true}); g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,64,16);
  const d=g.getImageData(0,0,64,16).data, p=ARX.bprev; let diff=0; if(p) for(let i=0;i<d.length;i+=4) diff+=Math.abs(d[i]-p[i])+Math.abs(d[i+1]-p[i+1])+Math.abs(d[i+2]-p[i+2]);
  ARX.bprev=Uint8ClampedArray.from(d); pf.watchMs=(pf.watchMs||0)+performance.now()-t0; if(p&&diff/(64*16*3)<4) return false;
  // 바뀐 프레임: 배너 영역만 지금 바로 떠 둠 (ImageBitmap — 메인 스레드에서 픽셀 안 읽음) → 큐 → Worker 에서 아이콘 매칭
  ARX.bq=ARX.bq||[]; const px=arIconPx(sh,'banner',src), x=Math.round(r.x*sw), y=Math.round(r.y*sh), w=Math.round(r.w*sw), h=Math.round(r.h*sh);
  const item=(arWorker()&&typeof createImageBitmap==='function')?{bmpP:createImageBitmap(src,x,y,w,h).catch(()=>null),px}:{img:arCrop(src,sw,sh,r,1).getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h),px};
  ARX.bq.push(item); if(ARX.bq.length>40){ const o=ARX.bq.shift(); pf.bdrop=(pf.bdrop||0)+1; o.bmpP&&o.bmpP.then(b=>b&&b.close()); }
  return arBannerPump(); }
async function arBannerPump(){ if(ARX.bpBusy) return ARX.bpP; ARX.bpBusy=true; ARX.bpP=(async()=>{ try{ while(ARX.bq&&ARX.bq.length){ const q=ARX.bq.shift(), pf=arPf();
    const G=q.bmpP?{bmp:await q.bmpP}:{img:q.img}; if(!G.bmp&&!G.img) continue; const C=arCandidates(); if(!C.length){ G.bmp&&G.bmp.close(); continue; }
    const r=await arMatchRun(G,[...new Set(C.map(c=>c.k))],[q.px],{thr:ARX.cfg.bannerThr}); pf.banners++; pf.bannerMs+=r.ms||0; ARX.lastScore=r.scores;
    for(const h of r.hits){ ARX.bannerHits=(ARX.bannerHits||[]).concat([[h.k,+h.score.toFixed(3)]]).slice(-20); if(h.score<(AR_BANNER_KTHR[h.k]||0)) continue; if(ARX.cfg.on) arPick(h,'배너 순간'); } } } finally{ ARX.bpBusy=false; } })(); return ARX.bpP; }
/* b410 (t693 p17 데미안 하드): 배너 띠 아래로 떨어지는 붉은 불씨가 안대(eye)로 .716 (실제 배너는 앱솔랩스 방어구/무기 상자) → 배너 순간 감시의 eye 만 .8 (공중 eye .8 과 같음, b353). 실제 배너 아이콘 점수 .76~.87 (백옥) */
const AR_BANNER_KTHR={eye:.8};
/* b300 (사용자 규칙 t504u): 보상 맵에서 현재 보스의 원본 보상 상자(WZ Mob 원본 · 일부 영상 크롭)가 보이면 그때부터 아이템 기록. 상자 전엔 어떤 아이템도 기록 안 함.
   1/8 크기로 거칠게 찾고(색 3채널 마스크 NCC = OpenCV TM_CCOEFF_NORMED+mask) 상위 3곳을 1/4 크기에서 다시 맞춤. 템플릿 = 1080p 화면 크기의 1/4 (src/boxicons.json). */
const AR_BOX=/*__BOX_ICONS__*/{};
function arBoxNeed(){ return ARX.cfg.boxGate!==false&&Object.keys(AR_BOX).length>0; } // t522: 상자 템플릿이 있으면 보스=상자
function arBoxOk(){ if(!arBoxNeed()) return true; if(ARX.rwl&&ARX.rwl.boss===ARX.det.boss) return true; /* t603: 보상 맵 래치 중 */ const L=ARX.lock; if(L&&L.boss===ARX.det.boss) return true; /* t537: 맵 이름 고정 중엔 시간 제한 없음 */ const B=ARX.box; if(B&&Date.now()-B.t>=(ARX.cfg.boxHoldSec||180)*1000){ ARX.box=null; if(ARX.det.src==='보상 상자'){ ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; } return false; } return !!(B&&B.boss===ARX.det.boss); }
function arBoxTpl(k,D){ const c=ARX.boxT||(ARX.boxT={}), id=k+'/'+D; if(c[id]) return c[id]; const a=AR_BOX[k]; return c[id]=new Promise(res=>{ const im=new Image(); im.onload=()=>{ const w=Math.max(4,Math.round(im.width*4/D)), h=Math.max(4,Math.round(im.height*4/D)), cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0,w,h); const d=g.getImageData(0,0,w,h).data;
  const idx=[]; for(let i=0;i<w*h;i++) if(d[i*4+3]>200) idx.push(i); const n=idx.length; const m=[0,0,0]; for(const i of idx) for(let ch=0;ch<3;ch++) m[ch]+=d[i*4+ch]; for(let ch=0;ch<3;ch++) m[ch]/=n||1;
  const t=new Float32Array(n*3); let tt=0; idx.forEach((i,j)=>{ for(let ch=0;ch<3;ch++){ const v=d[i*4+ch]-m[ch]; t[j*3+ch]=v; tt+=v*v; } }); res({w,h,n,t,tt,ox:Int32Array.from(idx.map(i=>i%w)),oy:Int32Array.from(idx.map(i=>(i/w)|0))}); }; im.onerror=()=>res(null); im.src=a.u; }); }
function arNcc(I,W,H,T,x0,x1,y0,y1){ const C=arNcc._off||(arNcc._off=new WeakMap()); let c=C.get(T); if(!c||c.W!==W){ const O=new Float64Array(T.n); for(let j=0;j<T.n;j++) O[j]=(T.oy[j]*W+T.ox[j])*4; c={W,O}; C.set(T,c); } const O=c.O,out=[],xe=Math.min(W-T.w,x1),ye=Math.min(H-T.h,y1); for(let y=Math.max(0,y0);y<=ye;y++) for(let x=Math.max(0,x0);x<=xe;x++){ const base=(y*W+x)*4; let st=0,s0=0,s1=0,s2=0,q=0; for(let j=0;j<T.n;j++){ const p=base+O[j],a=I[p],b=I[p+1],c=I[p+2]; st+=T.t[j*3]*a+T.t[j*3+1]*b+T.t[j*3+2]*c; s0+=a;s1+=b;s2+=c;q+=a*a+b*b+c*c; } const vi=q-(s0*s0+s1*s1+s2*s2)/T.n,den=Math.sqrt(Math.max(0,vi)*T.tt);out.push([den>1e-6?st/den:0,x,y]); }return out; }
function arBoxGrab(src,D,k){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, r=arR('item',src), s=1080/arGH(src,sh)/D, C=arBoxGrab._cv||(arBoxGrab._cv={}), cv=C[D]||(C[D]=document.createElement('canvas'));
  if(k==='blackmage'){ const y=Math.min(r.y,Math.max(0,arGeom(sw,sh).gy/sh)); r.h+=r.y-y; r.y=y; }
  const w=Math.round(r.w*sw*s),h=Math.round(r.h*sh*s); if(cv.width!==w) cv.width=w; if(cv.height!==h) cv.height=h;
  const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.clearRect(0,0,cv.width,cv.height); g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,cv.width,cv.height); return {d:g.getImageData(0,0,cv.width,cv.height).data,w:cv.width,h:cv.height}; }
/* t625: 상자 일부 템플릿(위·아래·왼·오른쪽 절반) — 진힐라(영상 v3)·듄켈(v4·v5) 보상 상자가 캐릭터·날개 이펙트·데미지 숫자에 반쯤 가려
   전체 NCC .53~.72 로 문턱(.75) 미달, 가려지지 않은 절반은 .80~.87. 절반 점수는 AR_BOX_PART_PEN(.1) 빼서 전체와 같은 문턱으로 비교 */
const AR_BOX_PART_PEN=.1;
function arBoxPart(T,f){ const id=[]; for(let j=0;j<T.n;j++) if(f(T.ox[j],T.oy[j],T.w,T.h)) id.push(j); const n=id.length; if(n<20) return null; const m=[0,0,0]; for(const j of id) for(let c=0;c<3;c++) m[c]+=T.t[j*3+c]; for(let c=0;c<3;c++) m[c]/=n;
  const t=new Float32Array(n*3); let tt=0; id.forEach((j,i)=>{ for(let c=0;c<3;c++){ const v=T.t[j*3+c]-m[c]; t[i*3+c]=v; tt+=v*v; } }); return {w:T.w,h:T.h,n,t,tt,ox:Int32Array.from(id.map(j=>T.ox[j])),oy:Int32Array.from(id.map(j=>T.oy[j]))}; }
const AR_BOX_PARTS=[(x,y,w,h)=>y<h/2,(x,y,w,h)=>y>=h/2,(x,y,w,h)=>x<w/2,(x,y,w,h)=>x>=w/2];
function arBoxParts(T){ return T.parts||(T.parts=AR_BOX_PARTS.map(f=>arBoxPart(T,f)).filter(Boolean)); }
/* b418: 상자 하단 30%(발) — 캐릭터·이펙트가 몸통을 가려 전체·절반 NCC 가 문턱(.75) 미달일 때.
   단일 프레임 문턱은 낮추지 않음. 발 점수 ≥.72 가 0.8초 안에 3틱 이어지면 같은 자리 가림으로 인정. */
function arBoxFoot(T){ return T.foot||(T.foot=arBoxPart(T,(x,y,w,h)=>y>=h*.7)); }
function arBoxFootSc(G8,G4,T8,T4){ const F8=arBoxFoot(T8),F4=arBoxFoot(T4); return (F8&&F4)?arBoxFind(G8,G4,F8,F4):0; }
const AR_BOX_ACC_THR=.72, AR_BOX_ACC_N=3, AR_BOX_ACC_WIN=800;
function arBoxAccPush(k,foot,now){ const acc=ARX.boxAcc||(ARX.boxAcc={}); if(!(foot>=AR_BOX_ACC_THR)){ acc[k]=[]; return null; }
  const a=(acc[k]||[]).filter(x=>now-x.t<AR_BOX_ACC_WIN); a.push({t:now,sc:foot}); acc[k]=a;
  return a.length>=AR_BOX_ACC_N?{k,sc:Math.min(...a.map(x=>x.sc)),via:'가림누적'}:null; }
/* b419: 보상 맵 배경 지형(벨로나 금빛 나무). 상자가 캐릭터에 가려져도 수관은 보임. 문턱 .78 — 가림 프레임 .88~.90, 다른 맵·대기·스우 ≤.52.
   듄켈은 같은 맵 이름이 전투·보상을 공유하고, 보유 보상 프레임 2장이 서로 .38(전투 .44)라 일반화 안 돼 미적용. */
const AR_SCENE=/*__SCENE_ICONS__*/{};
function arSceneGrab(src,D){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, s=1080/arGH(src,sh)/D, G=arGeom(sw,sh);
  const r={x:G.gx/sw,y:(G.gy+G.gh*.12)/sh,w:G.gw/sw,h:(G.gh*.6)/sh}; /* 수관·상단 지형: 아이템 칸(y.2)보다 조금 위 */
  const w=Math.round(r.w*sw*s),h=Math.round(r.h*sh*s), C=arSceneGrab._cv||(arSceneGrab._cv={}), cv=C[D]||(C[D]=document.createElement('canvas'));
  if(cv.width!==w) cv.width=w; if(cv.height!==h) cv.height=h;
  const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.clearRect(0,0,w,h); g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,w,h);
  return {d:g.getImageData(0,0,w,h).data,w,h}; }
function arSceneTpl(k,D){ const c=ARX.sceneT||(ARX.sceneT={}), id=k+'/'+D; if(c[id]) return c[id]; const a=AR_SCENE[k]; if(!a||!a.u) return c[id]=Promise.resolve(null);
  return c[id]=new Promise(res=>{ const im=new Image(); im.onload=()=>{ const w=Math.max(4,Math.round(im.width*4/D)), h=Math.max(4,Math.round(im.height*4/D)), cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0,w,h); const d=g.getImageData(0,0,w,h).data;
    const idx=[]; for(let i=0;i<w*h;i++) if(d[i*4+3]>200) idx.push(i); const n=idx.length; if(!n) return res(null); const m=[0,0,0]; for(const i of idx) for(let ch=0;ch<3;ch++) m[ch]+=d[i*4+ch]; for(let ch=0;ch<3;ch++) m[ch]/=n;
    const t=new Float32Array(n*3); let tt=0; idx.forEach((i,j)=>{ for(let ch=0;ch<3;ch++){ const v=d[i*4+ch]-m[ch]; t[j*3+ch]=v; tt+=v*v; } }); res({w,h,n,t,tt,ox:Int32Array.from(idx.map(i=>i%w)),oy:Int32Array.from(idx.map(i=>(i/w)|0))}); }; im.onerror=()=>res(null); im.src=a.u; }); }
function arSceneCyan(src,a){ /* b420 (t545u): 듄켈 보상 청록 빛줄기 비율. 전투(붉은 구체)와 같은 지형이라 회색 NCC 는 겹침(.38 vs .44). 가운데 띠(x.25–.75, y.15–.65) 청록 픽셀 비율. */
  const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return 0;
  const x=Math.round(sw*(a.x??.25)), y=Math.round(sh*(a.y??.15)), w=Math.round(sw*(a.w??.5)), h=Math.round(sh*(a.h??.5));
  if(w<8||h<8) return 0;
  const cv=arSceneCyan._cv||(arSceneCyan._cv=document.createElement('canvas'));
  if(cv.width!==w) cv.width=w; if(cv.height!==h) cv.height=h;
  const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(src,x,y,w,h,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data; let cy=0,n=w*h;
  for(let i=0;i<d.length;i+=4){ const r=d[i],g1=d[i+1],b=d[i+2], mx=Math.max(r,g1,b), mn=Math.min(r,g1,b), s=mx?(mx-mn)/mx:0, v=mx/255;
    let hh=0, df=mx-mn; if(df){ if(mx===r) hh=60*((g1-b)/df); else if(mx===g1) hh=60*((b-r)/df+2); else hh=60*((r-g1)/df+4); if(hh<0) hh+=360; }
    const H=hh/2; if(H>=75&&H<=110&&s>=80/255&&v>=80/255) cy++; }
  return cy/n; }
async function arSceneScore(src,k){ const a=AR_SCENE[k]; if(!a) return 0; if(a.mode==='cyan') return arSceneCyan(src,a);
  const T8=await arSceneTpl(k,8), T4=await arSceneTpl(k,4); if(!T8||!T4) return 0;
  return arBoxFind(arSceneGrab(src,8),arSceneGrab(src,4),T8,T4); }
function arBoxFind(G8,G4,T8,T4){ const r=arNcc(G8.d,G8.w,G8.h,T8,0,1e9,0,1e9).sort((a,b)=>b[0]-a[0]), top=[]; for(const c of r){ if(c[0]<.4||top.length>=3) break; if(top.every(t=>Math.abs(t[1]-c[1])>2||Math.abs(t[2]-c[2])>2)) top.push(c); }
  let best=0; for(const [,x,y] of top) for(const c of arNcc(G4.d,G4.w,G4.h,T4,2*x-3,2*x+3,2*y-3,2*y+3)) best=Math.max(best,c[0]); return best; }
/* b403: 검마 상자의 상단 안내판·하단 캐릭터가 기존 4개 절반까지 가림. 원본 중앙 30~60% 띠는 엄격 .90 + 같은 위치 전체 .60을 동시에 요구. */
function arBoxMid(T){ return T.mid||(T.mid=arBoxPart(T,(x,y,w,h)=>y>=h*.3&&y<h*.6)); }
function arBoxBlackmage(G8,G4,T4,B8,B4){ if(!B8||!B4) return 0;
  const top=[]; for(const c of arNcc(G8.d,G8.w,G8.h,B8,0,1e9,0,1e9).sort((a,b)=>b[0]-a[0])){ if(c[0]<.4||top.length>=3) break; if(top.every(t=>Math.abs(t[1]-c[1])>2||Math.abs(t[2]-c[2])>2)) top.push(c); }
  let best=0; for(const [,x,y] of top) for(const c of arNcc(G4.d,G4.w,G4.h,B4,2*x-3,2*x+3,2*y-3,2*y+3)){
    if(c[0]<.90||c[0]-.15<=best) continue; const full=arNcc(G4.d,G4.w,G4.h,T4,c[1],c[1],c[2],c[2])[0]; if(full&&full[0]>=.60) best=c[0]-.15; }
  return best; }
/* b366: 상자 NCC(arBoxFind — 보상 맵에서 0.1초마다 1회 50~110ms, 메인 스레드 20초 중 5초)를 Worker 로. 같은 함수 문자열 그대로 → 점수 동일. Worker 못 쓰면 예전처럼 메인 */
const AR_BXW={w:null,off:false,id:0,cb:new Map(),sent:new Set()};
function arBoxW(){ if(AR_BXW.w||AR_BXW.off) return AR_BXW.w; if(ARX.cfg.boxWorker===false||typeof Worker==='undefined'){ AR_BXW.off=true; return null; }
  try{ const code=arNcc.toString()+'\n'+arBoxFind.toString()+'\n'+arBoxBlackmage.toString()+`\nconst TP={};onmessage=e=>{const d=e.data;if(d.tp){TP[d.k]=d.tp;return;}const P=TP[d.k];let best=d.k==='blackmage'?arBoxBlackmage(d.G8,d.G4,P.T4,P.B8,P.B4):0;if(best<d.thr)best=arBoxFind(d.G8,d.G4,P.T8,P.T4);if(!(best>=d.thr)&&d.part){for(let i=0;i<Math.min(P.P8.length,P.P4.length);i++)best=Math.max(best,arBoxFind(d.G8,d.G4,P.P8[i],P.P4[i])-d.pen);}postMessage([d.id,best]);};`;
    const w=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'}))); w.onmessage=e=>{ const f=AR_BXW.cb.get(e.data[0]); if(f){ AR_BXW.cb.delete(e.data[0]); f(e.data[1]); } };
    w.onerror=()=>{ AR_BXW.off=true; AR_BXW.w=null; for(const f of AR_BXW.cb.values()) f(null); AR_BXW.cb.clear(); }; AR_BXW.w=w; }catch(e){ AR_BXW.off=true; AR_BXW.w=null; } return AR_BXW.w; }
function arBoxScoreSync(G8,G4,T8,T4,k){ let best=k==='blackmage'?arBoxBlackmage(G8,G4,T4,arBoxMid(T8),arBoxMid(T4)):0; if(best>=AR_BOX[k].thr){ ARX.boxFootSc=0; return best; } best=arBoxFind(G8,G4,T8,T4); if(best>=AR_BOX[k].thr||ARX.cfg.boxPart===false){ ARX.boxFootSc=best>=AR_BOX[k].thr?0:arBoxFootSc(G8,G4,T8,T4); return best; }
  const P8=arBoxParts(T8), P4=arBoxParts(T4); for(let i=0;i<Math.min(P8.length,P4.length);i++) best=Math.max(best,arBoxFind(G8,G4,P8[i],P4[i])-AR_BOX_PART_PEN); ARX.boxFootSc=best>=AR_BOX[k].thr?0:arBoxFootSc(G8,G4,T8,T4); return best; }
async function arBoxScore(src,k){ const T8=await arBoxTpl(k,8), T4=await arBoxTpl(k,4); if(!T8||!T4) return 0; const G8=arBoxGrab(src,8,k), G4=arBoxGrab(src,4,k);
  const w=arBoxW(); if(w){ if(!AR_BXW.sent.has(k)){ AR_BXW.sent.add(k); w.postMessage({k,tp:{T8,T4,P8:arBoxParts(T8),P4:arBoxParts(T4),B8:k==='blackmage'?arBoxMid(T8):null,B4:k==='blackmage'?arBoxMid(T4):null}}); } const id=++AR_BXW.id;
    const r=await new Promise(res=>{ AR_BXW.cb.set(id,res); w.postMessage({id,k,G8,G4,thr:AR_BOX[k].thr,part:ARX.cfg.boxPart!==false,pen:AR_BOX_PART_PEN},[G8.d.buffer,G4.d.buffer]); });
    if(r!==null){ if(!(r>=AR_BOX[k].thr)){ const g8=arBoxGrab(src,8,k),g4=arBoxGrab(src,4,k); ARX.boxFootSc=arBoxFootSc(g8,g4,T8,T4); } else ARX.boxFootSc=0; return r; } return 0; }
  return arBoxScoreSync(G8,G4,T8,T4,k); }
/* b331 (t633): 상자 처치 시스템 메시지 '선택받은 <보스>의 보물상자를 처치하여 …' — n4 세렌처럼 상자가 캐릭터·소환수·데미지 숫자에 끝까지 가려져
   그림 점수가 문턱 못 넘어도 인식. 보물상자 위 이름표는 실제 영상 25개 어디에도 없음 → 화면 위쪽 보라 시스템 메시지를 실제 프레임에서 자른 글자 템플릿으로 정확히 대조.
   '선택받은'·'의 보물상자를 처치하여' 둘 다 + 그 사이 보스 이름(번들 템플릿 / 처음 보는 보스는 맵 보스로 받고 localStorage arBoxMsgTpl 에 자동 학습) 일치해야 함.
   배경 최고 .64 (25개 영상), 실제 메시지 .83~1.0 → 문턱 .8 */
const AR_BOXMSG=/*__BOX_MSG__*/{};
const AR_BOXMSG_THR=.8, AR_BOXMSG_PRE=.75, AR_BOXMSG_NAME=.75, AR_BOXMSG_BAND={t:90,h:240,w:1400};
function arBmLearned(){ try{ return JSON.parse(localStorage.getItem('arBoxMsgTpl')||'{}')||{}; }catch(e){ return {}; } }
function arBmNames(){ return Object.assign({},AR_BOXMSG.names||{},arBmLearned()); }
function arBmTpl(u,D){ const c=ARX.bmT||(ARX.bmT={}), id=D+'|'+u; if(c[id]) return c[id]; return c[id]=new Promise(res=>{ const im=new Image(); im.onload=()=>{ const w=Math.max(3,Math.round(im.width/D)), h=Math.max(3,Math.round(im.height/D)), cv=document.createElement('canvas'); cv.width=w; cv.height=h; const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.drawImage(im,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data, n=w*h, t=new Float32Array(n); let m=0; for(let i=0;i<n;i++){ t[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2]; m+=t[i]; } m/=n; let tt=0; for(let i=0;i<n;i++){ t[i]-=m; tt+=t[i]*t[i]; } res({w,h,n,t,tt}); }; im.onerror=()=>res(null); im.src=u; }); }
function arBmGray(src,D){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, G=arGeom(sw,sh), s=G.s||1, B=AR_BOXMSG_BAND, w=Math.min(G.gw,B.w*s), h=Math.min(G.gh-B.t*s,B.h*s), x=G.gx+(G.gw-w)/2, y=G.gy+B.t*s;
  const f=s/(AR_BOXMSG.s||1.40625), cw=Math.max(1,Math.round(w/f/D)), ch=Math.max(1,Math.round(h/f/D)) /* 템플릿은 1920 기본 비율(UI 1.40625배) 실제 화면에서 자름 */, cv=document.createElement('canvas'); cv.width=cw; cv.height=ch; const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.drawImage(src,x,y,w,h,0,0,cw,ch);
  const d=g.getImageData(0,0,cw,ch).data, a=new Float32Array(cw*ch); let pu=0; for(let i=0;i<cw*ch;i++){ const r=d[i*4],gg=d[i*4+1],b=d[i*4+2]; a[i]=.299*r+.587*gg+.114*b; if(b>200&&r>140&&r<235&&gg>90&&gg<190&&b-gg>50) pu++; } return {a,w:cw,h:ch,pu,x,y,f,D}; }
/* b385: immutable grayscale captures share summed-area statistics. Same NCC,
   same candidate pixels/thresholds; only the redundant sum/square loops disappear. */
const AR_GRAY_SUMS=new WeakMap();
function arGraySums(a,w,h){let out=AR_GRAY_SUMS.get(a);if(out)return out;const stride=w+1,s=new Float64Array(stride*(h+1)),q=new Float64Array(s.length);
  for(let y=0;y<h;y++){let sm=0,sq=0;for(let x=0;x<w;x++){const v=a[y*w+x],k=(y+1)*stride+x+1;sm+=v;sq+=v*v;s[k]=s[k-stride]+sm;q[k]=q[k-stride]+sq;}}
  out={s,q,stride};AR_GRAY_SUMS.set(a,out);return out;
}
function arBmNcc(I,T,x0,x1,y0,y1){const P=arGraySums(I.a,I.w,I.h),{s,q,stride}=P;let best=-1,bx=0,by=0;
  for(let y=Math.max(0,y0);y<=Math.min(I.h-T.h,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(I.w-T.w,x1);x++){
    const a=y*stride+x,b=a+T.w,c=(y+T.h)*stride+x,d=c+T.w,sm=s[d]-s[b]-s[c]+s[a],sq=q[d]-q[b]-q[c]+q[a];let st=0;
    for(let j=0;j<T.h;j++){const ro=(y+j)*I.w+x,to=j*T.w;for(let i=0;i<T.w;i++)st+=I.a[ro+i]*T.t[to+i];}
    const vi=sq-sm*sm/T.n,den=Math.sqrt(Math.max(0,vi)*T.tt),sc=den>1e-6?st/den:0;if(sc>best){best=sc;bx=x;by=y;}
  }return {sc:best,x:bx,y:by};
}
function arBmTop(I,T,k,min){ const out=[]; for(let y=0;y<=I.h-T.h;y++) for(let x=0;x<=I.w-T.w;x++){ const r=arBmNcc(I,T,x,x,y,y); if(r.sc>=min) out.push(r); } out.sort((a,b)=>b.sc-a.sc); const top=[]; for(const c of out){ if(top.length>=k) break; if(top.every(t=>Math.abs(t.x-c.x)>3||Math.abs(t.y-c.y)>2)) top.push(c); } return top; }
async function arBoxMsgScan(src,mapBoss){ if(!AR_BOXMSG.phrase||!AR_BOXMSG.pre) return null; const I4=arBmGray(src,4); if(I4.pu<25) return null; /* 보라 글자 거의 없음 → 건너뜀 (대부분 프레임) */
  const P4=await arBmTpl(AR_BOXMSG.phrase,4), P2=await arBmTpl(AR_BOXMSG.phrase,2), Q2=await arBmTpl(AR_BOXMSG.pre,2); if(!P4||!P2||!Q2) return null;
  const top=arBmTop(I4,P4,4,.5); if(!top.length) return null; const I2=arBmGray(src,2), nm=arBmNames(); let bestM=0, learn=null; ARX.boxMsgDbg=[];
  for(const c of top){ const ph=arBmNcc(I2,P2,2*c.x-3,2*c.x+3,2*c.y-3,2*c.y+3); bestM=Math.max(bestM,ph.sc); if(ph.sc<AR_BOXMSG_THR) continue; /* 메시지 여러 줄 — 빛 이펙트가 한 줄을 가려도 다른 줄로 */
    const pr=arBmNcc(I2,Q2,ph.x-Q2.w-100,ph.x-Q2.w-8,ph.y-2,ph.y+2); ARX.boxMsgDbg.push([+ph.sc.toFixed(3),+pr.sc.toFixed(3),ph.x-pr.x-Q2.w]); const noPre=pr.sc<AR_BOXMSG_PRE; if(noPre&&ph.sc<.9) continue; /* b331: 빛이 '선택받은'을 가리면 문구 .9 + 이름 .85 로 대신 */ /* '선택받은' 이 같은 줄 왼쪽에 있어야 */
    const xs=pr.x+Q2.w, xe=ph.x; let hit=null; const nThr=noPre?.85:AR_BOXMSG_NAME;
    for(const [b,u] of Object.entries(nm)){ const T=await arBmTpl(u,2); if(!T||!noPre&&Math.abs(T.w-(xe-xs))>5) continue; const r=noPre?arBmNcc(I2,T,xe-T.w-6,xe-T.w+4,ph.y-2,ph.y+2):arBmNcc(I2,T,xs-3,xe-T.w+3,ph.y-2,ph.y+2); ARX.boxMsgDbg.push([b,+r.sc.toFixed(3)]); if(r.sc>=nThr&&(!hit||r.sc>hit.sc)) hit={boss:b,sc:r.sc}; }
    if(hit){ ARX.boxMsgSc=+bestM.toFixed(3); return {boss:hit.boss,sc:Math.min(ph.sc,pr.sc,hit.sc),src:'템플릿'}; }
    if(!learn&&!noPre&&mapBoss&&!nm[mapBoss]&&xe-xs>=6&&ph.sc>=.9&&pr.sc>=.85) /* 학습은 깨끗이 보일 때만 */ learn={ph,pr,xs,xe}; }
  ARX.boxMsgSc=+bestM.toFixed(3); if(!learn) return null; /* 이 보스 템플릿이 있는데 안 맞음 = 다른 글자 → 거절 (정확히 일치만) */
  const {ph,pr,xs,xe}=learn;
  try{ const s=I2.f, cw=Math.round((xe-xs)*2), chh=Math.round(P2.h*2), cv=document.createElement('canvas'); cv.width=cw; cv.height=chh; cv.getContext('2d').drawImage(src,I2.x+xs*2*s,I2.y+ph.y*2*s,(xe-xs)*2*s,P2.h*2*s,0,0,cw,chh);
    const L=arBmLearned(); L[mapBoss]=cv.toDataURL('image/png'); localStorage.setItem('arBoxMsgTpl',JSON.stringify(L)); arLog(`보물상자 메시지 보스 이름 템플릿 학습: ${mapBoss}`); }catch(e){}
  return {boss:mapBoss,sc:Math.min(ph.sc,pr.sc),src:'학습'}; }
const AR_BOX_REW_MS=100; /* t547 → t603: 0.1초, 보상 맵 게이팅 없이 상시 */
/* b402: 보상 맵 확정 뒤에는 시간/해시/못 읽음으로 끄지 않는다. 다른 맵 이름 연속 확인은 arRwlCheck 한 곳에서 처리. */
function arRewardMapStart(T,now){ if(!T||T.kind!=='r'||T.sc<.8) return; /* br/wr 공용 맵은 상자로 전투/대기와 구분하는 기존 확인 유지 */
  if(ARX.rwl&&ARX.rwl.boss!==T.boss) return;
  const keep=ARX.det.boss===T.boss?ARX.det.diff:''; ARX.det.boss=T.boss; ARX.det.diff=T.diff||keep||''; ARX.det.src='보상 맵'; ARX.det.diffSrc=ARX.det.diff?'맵 이름':'';
  if(!ARX.rew) ARX.rew={boss:T.boss,diff:ARX.det.diff,hash:null,t:now};
  if(!ARX.rwl) ARX.rwl={boss:T.boss,diff0:ARX.det.diff,names:AR_BMAP.filter(r=>r[1]===T.boss&&r[2].includes('r')).map(r=>r[0]),diff:0,t:now,lock:ARX.lock,mapOnly:true}; }
function arRewCheck(T,src){ const R=ARX.rew; if(!R) return; if(ARX.rwl){ R.pend=0; R.n=0; return; } if(!R.pend) return; if(T&&T.kind.includes('r')&&T.boss===R.boss){ R.pend=0; R.n=0; R.other=''; return; }
  if(T&&T.sc>=.8){ const k=T.boss+'|'+T.name; if(R.other===k){ arRewOffMark(R.boss); ARX.rew=null; } else R.other=k; } }
function arRewOn(){ return ARX.cfg.rewGate===false||!!ARX.rew; }
/* b431 (t576u·t577u, 모든 보스): 인식은 '보상 맵'에서만. 예전엔 전투 맵(b)도 읽은 뒤 60초 동안 그 보스 상자를 0.1초마다 찾아
   (세렌 하드 '세계의 경계' 전투 화면에서 발 부분 닮음 .74로 상자 오감지 → 보상 인식 → 같은 보스 다른 맵 이름 2번에 해제 → 1초마다 반복, 렉).
   ① 상자 찾기는 맵 이름 표에서 보상 맵(r)일 때만 — 전투·대기 전용 맵은 0회.
   ② 전투·대기와 이름을 함께 쓰는 보상 맵(세렌 왕궁 메인홀·윌 바스러지는 빛·더스크·듄켈·진힐라·데미안·칼로스·루시드·검마 등 'br/brw/rw')은
      이름만으론 전투인지 모름 → 0.25초마다(가볍게) 찾고, 후보가 보이면 0.1초로 올려 '이어서' 확인(arBoxGate): 온전한 상자 그림/처치 메시지는
      0.2초 넘게 2번, 약한 근거(발 부분 누적·배경 — 세렌·칼로스·윌·듄켈 실제 보상도 이것뿐인 경우 있음)는 0.7초 넘게 3번, 사이 끊김 0.4초 이하.
      한 틱 번쩍이는 오감지는 진입 못 함. 보상 전용 이름(r)은 예전처럼 0.1초·1번.
   ③ 보상 인식이 풀린 뒤 15초 안 같은 보스 재진입은 맵 종류와 상관없이 ②의 엄격한 확인(깜빡임 반복 원천 차단). */
/* b439 (t679u 듄켈 보상상자가 보이는데도 미인식): 상자가 캐릭터·이펙트 때문에 '온전히(≥문턱 .75)' 보이는 시간이 0.2~0.3초뿐인 보상 맵이 있다(듄켈 y19 실측: 상자 .80~.86 이 0.21초, 이어서 초록 선택 테두리·가림으로 .62~.69 가 0.3초 더).
   전투·보상 공용 맵의 확인(arBoxGate)은 온전한 그림 2번 + 0.2초 이상을 요구해 틱 2~3번 안에 끝나야 했고, 처음 후보를 찾는 틱도 0.25초 간격이라 통째로 놓치기도 했다(같은 영상 3번 중 1번만 인식).
   ① 문턱 바로 아래(문턱-.1, 절반 가림 감점과 같음) 점수는 '가까이 닮음' → 그것만으론 후보를 만들지 않고 검사 간격만 0.1초로 당겨 이어지는 프레임을 놓치지 않음.
   ② 이미 온전한 그림 후보(strong)가 있고 같은 상자가 0.4초 안에 이어서 문턱-.1 이상이면 '이어짐'으로 셈 — 이어짐이 끼어도 2번 이상·0.15초 이상(온전 1 + 이어짐 1)(문턱 .75 자체와 첫 후보 조건은 그대로).
   ③ 후보 확인 시간 0.2→0.15초(AR_BOX_CONF_GAP): 인식 틱이 0.1초 간격이라 두 번 다 온전하면 서로 다른 프레임 — 한 프레임 번쩍임(16~50ms)은 여전히 못 들어옴. */
const AR_BOX_NEAR_PEN=.1, AR_BOX_CONT_N=2, AR_BOX_BURST_MS=500, AR_BOX_BURST_STEP=40;
/* b439 ④ 온전한 그림 후보가 막 생겼을 때만(공용 맵에서 한 번 ≥문턱) 0.5초 동안 새 프레임이 올 때마다(40ms~) 같은 상자를 바로 다시 잰다 — 인식 틱(0.1초+처리 시간)만 기다리면 0.2초뿐인 상자가 틱 사이로 빠짐.
   프레임이 안 바뀌면(같은 비트맵·같은 시각) 세지 않음 → 한 프레임을 두 번 세는 일 없음. 연속 2번 문턱-.1 미만이면 바로 중단. 평소(후보 없음) 비용은 0. */
function arBoxFrameId(s){ return s&&s.arSnap?s:(s&&s.currentTime); }
async function arBoxBurst(k,RM){ const t0=Date.now(), wait=ARX.burstWait||(ms=>new Promise(r=>setTimeout(r,ms))); let id0=arBoxFrameId(arSrc()), miss=0, n=0;
  while(Date.now()-t0<AR_BOX_BURST_MS){ await wait(AR_BOX_BURST_STEP); const s=arSrc(); if(!s) return null; const id=arBoxFrameId(s); if(id===id0) continue; id0=id; n++;
    ARX.boxFootSc=0; const sc=await arBoxScore(s,k), now=Date.now(), thr=AR_BOX[k].thr; ARX.boxBurstN=(ARX.boxBurstN||0)+1;
    const b=sc>=thr?{k,sc}:(sc>=thr-AR_BOX_NEAR_PEN?{k,sc,cont:true}:null); if(!b){ if(++miss>=2) return null; continue; } miss=0; ARX.boxLast=[k,+sc.toFixed(3)]; if(arBoxGate(b,now,RM)) return b; }
  return null; }
const AR_BOX_SHARED_MS=150, AR_BOX_CONF_N=2, AR_BOX_CONF_GAP=150, AR_BOX_CONF_GAPMAX=400, AR_BOX_WEAK_MS=700, AR_BOX_CONF_WIN=1000, AR_REW_FLAP_MS=15000;
/* b460: 맵 이름 전체가 깨져 보스를 못 골라도, (1) 미니맵 난이도 태그가 보이고 전투 잠금이 꺼져 있거나 (2) 남은 시간 5분 이하 + 체력바 없음이 명확하면 상자 탐색을 연다.
   마을·대기(난이도 태그 없음·대기 맵)·전투 전용(kind b)·체력바·5분 초과 타이머가 켜진 동안은 열지 않음(세렌 발 오탐·부하 0).
   타이머가 UI에 가려져 잠깐 안 읽혀도 그 이유만으로 탐색을 닫지 않음. 맵 이름이 맞으면 그 보스 상자만, 보스를 못 고른 채 태그/5분 이하만 있으면 상자 그림으로 보스를 확정하고 감지 난이도를 붙인다. */
function arTimerOver5(now){
  /* 명확히 5:02 초과로 읽힌 전투 타이머. 가려져 못 읽은 프레임은 여기 안 들어옴(정상 상자 탐색을 닫지 않음). */
  now=now||Date.now();
  try{ if(typeof arTimerFight==='function'&&arTimerFight(now)) return true; }catch(e){}
  const last=ARX.tmLast; return !!(last&&last.sec>302&&now-(last.t||0)<4000);
}
function arTimerRewOn(now){
  /* 명확히 5:02 이하(보상 맵 제한시간). 기존 코드·회귀 영상에서 보상 맵 타이머가 5분을 넘는 보스 예외는 없음(세렌·윌·듄켈 등 전투만 16~18분). */
  now=now||Date.now();
  if(ARX.tmRew&&now-ARX.tmRew<=8000) return true;
  const last=ARX.tmLast; return !!(last&&last.sec<=302&&now-(last.t||0)<4000);
}
function arHpBarLive(now,M){
  now=now||Date.now(); M=M||ARX.mapSt;
  try{ if(typeof arFightOn==='function'&&arFightOn(M,now)) return true; }catch(e){}
  const F=ARX.fight; if(F&&F.n>=2&&now-(F.t||0)<(typeof AR_FIGHT_HOLD==='number'?AR_FIGHT_HOLD:25000)) return true;
  const Q=ARX.fq; return !!(Q&&Q.hp&&now-Q.hp<4000);
}
function arBoxCombatLock(now,M){
  now=now||Date.now(); M=M||ARX.mapSt;
  if(M&&M.kind==='b') return true; /* 전투 전용 맵: 상자 탐색 잠금(세렌 발 오탐·전투 렉 차단). 처치 후 맵이 바뀌면 kind 가 바뀜 */
  if(arHpBarLive(now,M)) return true;
  if(arTimerOver5(now)) return true; /* 명확히 5분 초과 타이머만 전투로 잠금 */
  return false;
}
function arTagDiffLive(text){
  const t=text||ARX.mapText||'';
  try{ const d=typeof arTagDiff==='function'?arTagDiff(t,null):''; if(d) return d; }catch(e){}
  return '';
}
function arNameLooksNonReward(text){
  const raw=String(text||ARX.mapText||'');
  let n=arNorm(raw.replace(/<[^<>]*>?\s*$/,''));
  try{ for(const [dw] of AR_DIFFW){ if(n.endsWith(dw)&&n.length>dw.length+2){ n=n.slice(0,-dw.length); break; } } }catch(e){}
  n=n.replace(/[0-9]+$/,'');
  if(n.length<2) return false; /* 이름 조각이 거의 없고 태그만 있으면 탐색 허용 */
  let bestR=0, bestN=0;
  for(const [w0,id,k] of AR_BMAP){
    const w=arNorm(w0); if(w.length<2) continue;
    let s=0;
    try{ s=Math.max(arSimJ(n,w), (w.length>=5&&n.length>w.length)?arSimJ(n.slice(-w.length),w):0); }catch(e){}
    if(k&&k.includes('r')&&k!=='w'){ if(s>bestR) bestR=s; }
    else if(s>bestN) bestN=s;
  }
  if(bestN>=.55&&bestN>=bestR+.08) return true;
  if(bestN>=.7&&bestN>=bestR) return true;
  return false;
}
function arLiveMapDiff(boss){
  const b=boss?findBoss(boss):null;
  const ok=d=>d&&(!b||b.diffs.includes(d))?d:'';
  if(ARX.mapDet&&ARX.mapDet.boss===boss&&ok(ARX.mapDet.diff)) return ARX.mapDet.diff;
  if(ARX.mapSt&&ARX.mapSt.boss===boss&&ok(ARX.mapSt.diff)) return ARX.mapSt.diff;
  const tag=ok(arTagDiffLive(ARX.mapText||'')); if(tag) return tag;
  if(ARX.tagSeek&&ok(ARX.tagSeek.diff)&&(!ARX.tagSeek.t||Date.now()-ARX.tagSeek.t<30000)) return ARX.tagSeek.diff;
  if(ARX.runDiff&&ok(ARX.runDiff.diff)&&(ARX.runDiff.boss===boss||!ARX.runDiff.boss||(ARX.mapSt&&ARX.mapSt.tagOnly))) return ARX.runDiff.diff;
  if(ARX.mapSt&&ARX.mapSt.tagOnly&&ok(ARX.mapSt.diff)) return ARX.mapSt.diff;
  return '';
}
function arRewMap(now){
  now=now||Date.now();
  const M=ARX.mapSt;
  if(arBoxCombatLock(now,M)){ ARX.tagSeek=null; return null; }
  if(M){
    const W=(typeof arKindWaitish==='function')?arKindWaitish(M,now):M;
    if(W&&W.kind==='w'){ ARX.tagSeek=null; return null; } /* 마을·대기: 탐색 안 함 */
    if(M.kind&&M.kind.includes('r')){ ARX.tagSeek=null; return M; } /* 맵 이름 확정 → 그 보스 상자만 */
    if(M.kind==='b'){ ARX.tagSeek=null; return null; }
  }
  const raw=ARX.mapText||'';
  const d=arTagDiffLive(raw)||(M&&M.diff)||'';
  /* b460: 5분 이하 + 체력바 없음이 명확하면, 맵 이름이 깨져도 상자 탐색을 적극적으로 연다. 타이머를 못 읽은 프레임만으로는 닫거나 열지 않음. */
  if(arTimerRewOn(now)&&!arHpBarLive(now,M)&&!arNameLooksNonReward(raw)){
    ARX.tagSeek={diff:d||undefined,t:now,via:'timer'};
    return {boss:(M&&M.boss)||'',diff:d,kind:'r',src:'남은 시간',tagOnly:!(M&&M.boss),name:(M&&M.name)||''};
  }
  if(!d||arNameLooksNonReward(raw)){ ARX.tagSeek=null; return null; }
  ARX.tagSeek={diff:d,t:now};
  return {boss:'',diff:d,kind:'r',src:'난이도 태그',tagOnly:true,name:''};
}
function arRewStrict(M,now){ const F=ARX.rewOff; return !M||M.kind!=='r'||!!(F&&F.boss===M.boss&&now-F.t<AR_REW_FLAP_MS); }
function arBoxGate(best,now,M){ ARX.gateN=(ARX.gateN||0)+1; if(!arRewStrict(M,now)) return true; if(arShared(M)&&arFightOn(M,now)){ ARX.boxCand=null; ARX.fightBlk=(ARX.fightBlk||0)+1; if(!ARX.fight.blkLog){ ARX.fight.blkLog=1; try{ arLog(`상자 후보(${best.k} ${(+best.sc).toFixed(2)}${best.via?' '+best.via:''}) — 보스 체력바(전투) 중이라 보상 진입 안 함`); }catch(e){} } return false; } /* b433 */
  const strong=(!best.via||best.via==='메시지')&&!best.cont; let C=ARX.boxCand;
  if(best.cont&&(!C||C.k!==best.k||!C.st||now-C.t>AR_BOX_CONF_GAPMAX)) return false; /* b439: 이어짐은 이미 있는 온전한 그림 후보에만 붙음 (혼자서는 후보가 못 됨) */
  if(!C||C.k!==best.k||now-C.t>AR_BOX_CONF_GAPMAX) C=ARX.boxCand={k:best.k,t0:now,t:now,n:1,st:strong}; /* 사이가 0.4초 넘게 끊기면 처음부터 (한 틱 번쩍임 무시) */
  else if(now>C.t){ C.n++; C.t=now; if(best.cont) C.cont=(C.cont||0)+1; else C.st=C.st||strong; }
  if(arShared(M)&&M.kind.includes('b')&&arTimerFight(now)&&ARX.cfg?.fightGate!==false){ ARX.boxCand=null; ARX.tmBlk=(ARX.tmBlk||0)+1; if(!ARX.tmBlkLog||now-ARX.tmBlkLog>10000){ ARX.tmBlkLog=now; try{ arLog(`상자 후보(${best.k} ${(+best.sc).toFixed(2)}${best.via?' '+best.via:''}) — 남은 시간이 5분 넘음(전투)이라 보상 진입 안 함`); }catch(e){} } return false; } /* b440 */
  let ok=C.st?(C.n>=(C.cont?AR_BOX_CONT_N:AR_BOX_CONF_N)&&now-C.t0>=AR_BOX_CONF_GAP):(C.n>=3&&now-C.t0>=AR_BOX_WEAK_MS);
  if(best.via==='배경') C.bg=1; if(!C.st&&arShared(M)&&M.kind.includes('b')&&ARX.tmKill&&now-ARX.tmKill<15000&&!(ARX.fq&&ARX.fq.dk>ARX.tmKill)){ ARX.quietBlk=(ARX.quietBlk||0)+1; if(!C.kLog){ C.kLog=1; try{ arLog(`상자 후보(${best.k} ${(+best.sc).toFixed(2)}${best.via?' '+best.via:''}) — 처치 직후 전투 맵이라 맵 이동 기다림`); }catch(e){} } ok=false; } /* b440: 처치(남은 시간 5:00으로 바뀜) 뒤 같은 이름 전투 맵에서 약한 근거로 미리 들어가지 않음 (15초 넘게 맵 이동이 안 보이면 허용) */
  else if(!C.st&&!C.bg&&arShared(M)&&M.kind.includes('b')&&!(ARX.tmRew&&now-ARX.tmRew<=3000)){ const q=arFightQuiet(M,now); if(q<arFightQuietMs()){ ARX.quietBlk=(ARX.quietBlk||0)+1; if(!C.qLog){ C.qLog=1; try{ arLog(`상자 후보(${best.k} ${(+best.sc).toFixed(2)}${best.via?' '+best.via:''}) — 약한 근거라 체력바 없는 ${(arFightQuietMs()/1000).toFixed(0)}초 확인 중 (전투 시작·체력바 공백 구분)`); }catch(e){} } ok=false; } } /* b440 */ /* 온전한 그림·메시지: 0.2초 이상 2번 / 약한 근거(발 누적·배경)만: 0.7초 넘게 3번 이상 이어져야 */
  if(!strong) ARX.gateWeak=(ARX.gateWeak||0)+1; if(ok){ ARX.boxCand=null; return true; } if(C.n===1){ try{ arLog(`상자 후보(${best.k} ${(+best.sc).toFixed(2)}${best.via?' '+best.via:''}) — ${M&&M.kind==='r'?'재진입':'전투·보상 공용 맵'}이라 이어서 확인`); }catch(e){} } return false; }
/* b433 (t579 z01·z05, 모든 보스): 전투·보상 이름 공용 맵(세렌 메인홀·윌 바스러지는 빛·진힐라·듄켈·더스크·데미안·칼로스·루시드·검마 등 kind 'br/brw/rw')에서
   전투 화면이 상자 발 부분 누적(.72~.83)을 0.7초 넘겨 '보상 인식'이 켜짐(z01 세렌 1페이즈 30초 내내, z05 윌 11초 일찍).
   전투 신호 = 화면 맨 위 가운데 '보스 체력바'(밝은 위·아래 테두리 + 가로로 고른 안쪽 줄, 높이 10~32px×UI배율, 게임 폭 가운데 60%).
   공용 맵에서 체력바를 0.25초 간격 2번 보면 '전투 잠금' → 보상 진입(arBoxGate) 막음. 풀림: 맵 이동 검은 화면(보상 맵으로 넘어갈 때 항상 0.4초쯤)
   · 맵 이름이 다른 맵으로 1.5초 넘게 바뀜 · 체력바 마지막으로 본 뒤 25초. 보상 래치 중 체력바가 1초 넘게 3번 이상 보이면 보상 인식 해제(같은 이름 전투 재진입).
   처리: 공용 맵·잠금 중일 때만, 체력바 = 가로 96칸 줄 띠 0.25초마다, 검은 화면 = 16×9 0.1초마다 (가벼움). 해상도·UI 배율·테두리 무관(arGeom). */
const AR_FIGHT_BAR_MS=250, AR_FIGHT_HOLD=25000, AR_FIGHT_NC=96, AR_FIGHT_QUIET_MS=5000;
/* b440 (pt702u, 세렌 등 전투·보상 이름 공용 9보스 전부): 전투 시작 직후(체력바 아직 없음)·체력바가 잠깐 사라질 때(페이즈 전환·연출, 검은 화면이 잠금을 풀기도 함)는
   b433 '전투 잠금'이 없어 약한 근거(발 부분 누적·배경)가 0.7초 만에 '보상 인식'을 켰음(z01 체력바 가린 합성 5.6초·공백 9.96초 재현).
   보상 맵은 들어온 뒤 체력바가 다시 나오지 않음 → 공용 전투 맵(kind에 b)에서 발 부분 누적(가림누적)만으로 들어가려면 '체력바 없는 시간'이 5초 이어져야 함.
   보상 맵 전용 배경 그림(sceneicons: 듄켈 청록 등, 전투 화면 0회 확인 — z04 체력바 가린 합성 0~12.7초 후보 0)이 함께면 그대로(z04 14.3초 유지).
   기준 시각 = 이 공용 맵을 처음 읽은 때 · 맵 이동 검은 화면 · 체력바를 마지막으로 본 때(한 번이라도) 중 가장 늦은 것. 온전한 상자 그림·처치 메시지(강한 근거)는 그대로(b439 듄켈 빠른 확인 유지).
   끄기/조절: ARX.cfg.fightQuiet=0 / ms. 검은 화면 확인은 공용 맵에서만 16×9 (가벼움). */
/* b440: '남은 시간' 타이머(화면 위 가운데 노란 숫자) 읽기 — 보상 맵은 항상 5:00부터 줄어듦(처치 순간 5:00으로 바뀜, 66영상 보상 화면 전부 4:xx·0:01),
   전투는 그보다 큼(세렌 18분·윌 16분·듄켈 18분 등). 남은 시간 > 5:02 이 2번 맞으면 '전투 시간' → 같은 이름 보상 맵 진입 안 함(체력바 없어도). 풀림: 5:02 이하 2번(처치·보상 맵) · 20초 동안 다시 못 읽음.
   찾기: 게임 폭 가운데 24%·위 20%에서 진한 노랑(숫자 아래쪽) 줄 띠 → 초(두 자리)·분 묶음 → 숫자 높이(위쪽 흰빛까지) 비례 칸 7획 판독. 숫자 높이 비례라 해상도·UI 배율 무관. */
const AR_TM_SEG=[[.25,.75,0,.12],[.75,1,.12,.42],[.75,1,.58,.88],[.25,.75,.88,1],[0,.25,.58,.88],[0,.25,.12,.42],[.25,.75,.42,.58]], AR_TM_DIG={'1111110':0,'0110000':1,'1101101':2,'1111001':3,'0110011':4,'1011011':5,'1011111':6,'1110000':7,'1110010':7,'1111111':8,'1111011':9}, AR_TM_MS=500, AR_TM_HOLD=20000;
function arTmDigit(br,W,x1,x2,y1,y2){ let k=''; for(const [u0,u1,v0,v1] of AR_TM_SEG){ const X1=Math.round(x1+(x2-x1)*u0), X2=Math.max(X1+1,Math.round(x1+(x2-x1)*u1)), Y1=Math.round(y1+(y2-y1)*v0), Y2=Math.max(Y1+1,Math.round(y1+(y2-y1)*v1)); if(X1<0||X2>W||Y1<0) return null; let n=0,c=0; for(let y=Y1;y<Y2;y++) for(let x=X1;x<X2;x++){ n++; c+=br[y*W+x]; } k+=c/n>=.35?'1':'0'; } if(k==='0000000') return -1; const d=AR_TM_DIG[k]; return d===undefined?null:d; }
function arTimerScan(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const G=arGeom(sw,sh);
  const x0=Math.round(G.gx+G.gw*.38), W=Math.round(G.gw*.24), y0=Math.max(0,Math.round(G.gy)), h=Math.round(G.gh*.2); if(W<60||h<30) return null;
  const cx=arFightCv('tm',W,h); cx.imageSmoothingEnabled=false; cx.drawImage(src,x0,y0,W,h,0,0,W,h); const d=cx.getImageData(0,0,W,h).data;
  const ys=new Uint8Array(W*h), br=new Uint8Array(W*h), rc=new Uint16Array(h);
  for(let i=0,p=0;p<W*h;p++,i+=4){ const r=d[i],g=d[i+1],b=d[i+2]; if(r>=190&&g>=130&&b<=125&&r-b>=100){ ys[p]=1; rc[(p/W)|0]++; } if(r>=130&&g>=110&&r+8>=b) br[p]=1; }
  let best=null;
  for(let i=0;i<h;){ if(rc[i]<3){ i++; continue; } let j=i; while(j+1<h&&(rc[j+1]>=3||(j+2<h&&rc[j+2]>=3))) j++; const t=i, bm=j+1, BH=bm-t; i=j+1; if(BH<12||BH>60) continue;
    const grp=[]; let k=0; while(k<W){ let on=false; for(let y=t;y<bm;y++) if(ys[y*W+k]){ on=true; break; } if(!on){ k++; continue; } const s=k; for(;k<W;k++){ let o=false; for(let y=t;y<bm;y++) if(ys[y*W+k]){ o=true; break; } if(!o) break; } if(grp.length&&s-grp[grp.length-1][1]<=BH*.85) grp[grp.length-1][1]=k; else grp.push([s,k]); }
    for(let q=0;q+1<grp.length;q++){ const A=grp[q], B=grp[q+1], gap=B[0]-A[1], swd=B[1]-B[0]; if(gap<.5*BH||gap>2.6*BH||swd<.8*BH||swd>2*BH) continue; /* 사이 2.6배: 분·초 앞자리가 좁은 1이면 노란 묶음 사이가 넓어 보임 (진힐라 17:12) */
      let top=t; while(top>0){ let n=0; for(let x=B[0];x<B[1];x++) n+=br[(top-1)*W+x]; if(n<2) break; top--; }
      const DH=bm-top, cw=DH*.55, pt=DH*.72, sr=B[1], mr=A[1];
      const s0=arTmDigit(br,W,sr-pt-cw,sr-pt,top,bm), s1=arTmDigit(br,W,sr-cw,sr,top,bm), m0=arTmDigit(br,W,mr-pt-cw,mr-pt,top,bm), m1=arTmDigit(br,W,mr-cw,mr,top,bm);
      if(s0==null||s1==null||m1==null||s0<0||s1<0||m1<0||s0>5) continue; const sec=((m0>0?m0:0)*10+m1)*60+s0*10+s1; if(!best||DH>best.DH) best={sec,DH}; } }
  return best; }
function arTimerWatch(src,now){ if(now-(ARX.tmT||0)<AR_TM_MS-5) return; ARX.tmT=now; let r=null; try{ r=arTimerScan(src); }catch(e){} ARX.tmN=(ARX.tmN||0)+1; if(!r) return; ARX.tmHits=(ARX.tmHits||0)+1;
  const P=ARX.tmLast; ARX.tmLast={sec:r.sec,t:now};
  if(r.sec>302){ if(P&&P.sec>302&&now-P.t<=2500&&Math.abs((P.sec-r.sec)-(now-P.t)/1000)<=4){ if(!arTimerFight(now)){ try{ arLog(`남은 시간 ${Math.floor(r.sec/60)}분 ${r.sec%60}초 — 보상 맵(5분부터)이 아니라 전투 시간: 같은 이름 보상 맵 진입 막음`); }catch(e){} } ARX.tmFight=now; ARX.boxCand=null; try{ arMapSrcRefresh(now); }catch(e){} } }
  else if(P&&P.sec<=302&&now-P.t<=3000){ if(arTimerFight(now)){ ARX.tmKill=now; try{ arLog(`남은 시간 ${Math.floor(r.sec/60)}분 ${r.sec%60}초로 바뀜 — 보스 처치로 봄: 맵 이동(검은 화면) 뒤 보상 맵 확인`); }catch(e){} try{ arMapOcrBump(now); }catch(e){} } ARX.tmRew=now; try{ arMapSrcRefresh(now); }catch(e){} } } /* 5:02 이하도 2번 맞아야 (한 번 오독으로 안 풀림) */
function arTimerFight(now){ return !!(ARX.tmFight&&now-ARX.tmFight<=AR_TM_HOLD&&!(ARX.tmRew>ARX.tmFight)); } /* 한 번 '전투 시간'이면 5:02 이하를 2번 읽거나 20초 동안 다시 못 읽을 때까지 (연출·가림으로 못 읽는 틈 메움) */
function arFightQuietMs(){ const v=ARX.cfg?.fightQuiet; return v===0||v===false?0:(+v>0?+v:AR_FIGHT_QUIET_MS); }
function arFightQuiet(M,now){ if(ARX.cfg?.fightGate===false) return Infinity; const k=M.boss+'|'+M.kind; if(!ARX.fq||ARX.fq.key!==k){ ARX.fq={key:k,t:now}; return 0; } const Q=ARX.fq; return now-Math.max(Q.t,Q.dk||0,Q.hp||0); } /* b440: 체력바 감시가 아직 안 돌았으면 지금부터 셈 (영영 0으로 막히지 않게) */
function arShared(M){ return !!(M&&M.kind&&M.kind.includes('r')&&M.kind!=='r'); }
function arFightCv(k,w,h){ const C=ARX.fcv||(ARX.fcv={}); let c=C[k]; if(!c){ c=C[k]=document.createElement('canvas'); } if(c.width!==w) c.width=w; if(c.height!==h) c.height=h; return c.getContext('2d',{willReadFrequently:true}); }
function arHpBarScan(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const G=arGeom(sw,sh), s=G.s||1;
  const x0=Math.round(G.gx+G.gw*.2), w=Math.round(G.gw*.6), y0=Math.max(0,Math.round(G.gy)-4), h=Math.min(sh-y0,Math.round(Math.min(G.gh*.08,80*s))+4); if(w<50||h<14) return null;
  const NC=AR_FIGHT_NC, cx=arFightCv('hp',NC,h); cx.imageSmoothingEnabled=true; cx.drawImage(src,x0,y0,w,h,0,0,NC,h); const d=cx.getImageData(0,0,NC,h).data;
  const sm=new Float32Array(h), lum=new Float32Array(h), sat=new Float32Array(h);
  for(let y=0;y<h;y++){ let ok=0,L=0,S=0; for(let x=0;x<NC;x++){ const i=(y*NC+x)*4, r=d[i],g=d[i+1],b=d[i+2]; L+=(r+g+b)/3; S+=Math.max(r,g,b)-Math.min(r,g,b); if(x){ const j=i-4; if(Math.abs(r-d[j])+Math.abs(g-d[j+1])+Math.abs(b-d[j+2])<24) ok++; } } sm[y]=ok/(NC-1); lum[y]=L/NC; sat[y]=S/NC; }
  const edge=y=>sm[y]>=.8&&lum[y]>=140&&sat[y]<60, gmin=Math.round(10*s), gmax=Math.round(32*s);
  for(let T=0;T<h;T++){ if(!edge(T)) continue; for(let g=gmin;g<=gmax&&T+g<h;g++){ const B=T+g; if(!edge(B)) continue; let n=0,a=0,l=0; for(let y=T+3;y<B-2;y++){ n++; a+=sm[y]; l+=lum[y]; } if(n<4) continue; a/=n; l/=n; if(a>=.8&&l<Math.min(lum[T],lum[B])-40) return {T:T+y0,B:B+y0,sm:+a.toFixed(2)}; } }
  return null; }
function arDarkScan(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return false; const G=arGeom(sw,sh), cx=arFightCv('dk',16,9); cx.drawImage(src,G.gx,G.gy,G.gw,G.gh,0,0,16,9); const d=cx.getImageData(0,0,16,9).data; const v=[]; for(let i=0;i<d.length;i+=4) v.push((d[i]+d[i+1]+d[i+2])/3); v.sort((a,b)=>a-b); const m=v.reduce((a,b)=>a+b,0)/v.length; return m<20&&v[Math.floor(v.length*.9)]<45; }
function arFightOff(why){ const F=ARX.fight; if(!F) return; ARX.fight=null; if(F.n>=2) try{ arLog(`전투 잠금 풀림(${why}) → 보상 상자 확인 다시 허용`); }catch(e){} try{ arMapSrcRefresh(); }catch(e){} try{ arMapOcrBump(); }catch(e){} }
function arFightOther(F,M,now){ /* 맵 이름 한 번 오독(z03 '의지가 시작되는 곳')으론 안 풀림 — 다른 맵 이름이 1.5초 넘게 이어져야 */ if(!(M&&F.key&&M.name&&M.name!==F.key)){ F.oT=0; return false; } if(!F.oT) F.oT=now; return now-F.oT>=1500; }
function arFightOn(M,now){ const F=ARX.fight; if(!F||F.n<2) return false; if(arFightOther(F,M,now)){ arFightOff('다른 맵'); return false; } if(now-F.t>AR_FIGHT_HOLD){ arFightOff('체력바 25초 없음'); return false; } return true; }
function arFightWatch(src){ if(!src||ARX.cfg?.fightGate===false) return; const M=ARX.mapSt, now=Date.now(), F=ARX.fight; if(!arShared(M)&&!F) return; ARX.fightN=(ARX.fightN||0)+1;
  if(arShared(M)){ const k=M.boss+'|'+M.kind; if(!ARX.fq||ARX.fq.key!==k) ARX.fq={key:k,t:now}; } /* b440: 체력바 없는 시간 기준 */
  if(F&&F.n>=2){ if(arFightOther(F,M,now)){ arFightOff('다른 맵'); return; } let dk=false; try{ dk=arDarkScan(src); }catch(e){} if(dk){ if(ARX.fq) ARX.fq.dk=now; arFightOff('맵 이동 화면'); return; } if(now-F.t>AR_FIGHT_HOLD){ arFightOff('체력바 25초 없음'); return; } }
  else if(arShared(M)&&ARX.fq){ let dk=false; try{ dk=arDarkScan(src); }catch(e){} if(dk){ ARX.fq.dk=now; ARX.boxCand=null; } } /* b440: 잠금 전에도 검은 화면(맵 이동·연출) 뒤엔 체력바 없는 시간을 처음부터 */
  if(arShared(M)&&M.kind.includes('b')) arTimerWatch(src,now); /* b440 */
  if(!arShared(M)||now-(ARX.fightBarT||0)<AR_FIGHT_BAR_MS-5) return; ARX.fightBarT=now; let hp=null; try{ hp=arHpBarScan(src); }catch(e){} ARX.fightBarN=(ARX.fightBarN||0)+1; if(!hp) return; ARX.fightHits=(ARX.fightHits||0)+1; if(ARX.fq) ARX.fq.hp=now;
  let G=ARX.fight; if(!G||G.boss!==M.boss||now-G.t>1000&&G.n<2){ G=ARX.fight={boss:M.boss,key:M.name||'',t0:now,t:now,n:1,s0:now}; return; }
  if(now-G.t>1000) G.s0=now; G.t=now; G.n++; if(G.n===2){ try{ arLog(`보스 체력바 보임(${M.boss}) → 전투 중: 같은 이름 보상 맵 진입 막음 (맵 이동 화면 뒤 풀림)`); }catch(e){} ARX.boxCand=null; }
  const R=ARX.rwl||ARX.rew; if(R&&R.boss===M.boss&&G.n>=3&&now-G.s0>=1000){ /* 보상 래치 중인데 체력바가 1초 넘게 계속 = 같은 이름 전투 */ arRewOffMark(R.boss); try{ arLog(`보스 체력바 1초 넘게 보임 → 전투라 보상 인식 해제: ${R.boss}`); }catch(e){} ARX.rwl=null; ARX.recPend=[]; ARX.rew=null; ARX.lock=null; ARX.box=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; try{ arLivePaint(); }catch(e){} } try{ arMapSrcRefresh(now); }catch(e){} }
function arRewOffMark(boss){ if(boss) ARX.rewOff={boss,t:Date.now()}; ARX.rewFlips=(ARX.rewFlips||0)+1; try{ arLog(`보상 인식 해제: ${boss||''} → 15초 안 같은 보스 재진입은 상자 연속 확인`); }catch(e){} }
async function arBoxStep(src,force){ if(!arBoxNeed()) return; if(arBoxOk()&&!(ARX.rwl?.mapOnly&&!ARX.box)){ const B=ARX.box, n=Date.now(); /* t537: 상자는 봤는데 그때 맵 이름이 없었으면 상자가 보이는 동안 다시 확인 */
    if(B&&!ARX.lock&&ARX.mapDet&&ARX.mapDet.boss===B.boss&&(force||n-(ARX.boxScanT||0)>=1000/(ARX.cfg.boxFps||2))){ ARX.boxScanT=n; if(await arBoxScore(src,B.key)>=AR_BOX[B.key].thr) arLockTry(src,B.boss,n); } return; } const now=Date.now(), RM=arRewMap(now), RK=RM?Object.keys(AR_BOX).filter(k=>(AR_BOX[k].boss||k)===RM.boss):[]; if(!RM&&!force) return; /* t579: 보상 상자는 보상 맵이 감지됐을 때만 찾음 (다른 맵 0회 — 예전엔 1초마다 모든 상자를 돌아가며) */ /* t547: 보상 맵이면 그 보스 상자만 0.2초마다, 다른 맵은 1초마다 돌아가며 */
  if(!force&&now-(ARX.boxScanT||0)<(RK.length?(RM.kind==='r'||(ARX.boxCand&&now-ARX.boxCand.t<AR_BOX_CONF_WIN)||(ARX.boxNear&&now-ARX.boxNear<AR_BOX_CONF_WIN)?AR_BOX_REW_MS:AR_BOX_SHARED_MS):1000/(ARX.cfg.boxFps||1))-5) return; if(ARX.boxBusy) return; ARX.boxScanT=now; ARX.boxBusy=true; try{
  const K=RK.length?RK:Object.keys(AR_BOX), R=force||RK.length?1:Math.max(1,ARX.cfg.boxRounds||3), per=Math.ceil(K.length/R), st=(ARX.boxRR||0)%R; ARX.boxRR=st+1; // 한 번에 1/R 씩 돌아가며 (상자는 몇 초 이상 보임)
  if(RK.length&&ARX.cfg.boxMsg!==false){ const M=await arBoxMsgScan(src,RM.boss); if(M&&M.boss===RM.boss){ ARX.boxLast=[RK[0],+M.sc.toFixed(3)]; if(!arBoxGate({k:RK[0],sc:M.sc,via:'메시지'},now,RM)) return; arLog(`보물상자 처치 메시지 인식: ${M.boss} (${M.sc.toFixed(2)}, ${M.src})`); arBoxHit({k:RK[0],sc:M.sc,via:'메시지'},now,src); ARX.box.via='메시지'; return; } } /* b331 */
  let best=null, cont=null, nearK=null; for(const k of K.slice(st*per,st*per+per)){ ARX.boxFootSc=0; const sc=await arBoxScore(src,k); if(sc>=AR_BOX[k].thr){ if(!best||sc-AR_BOX[k].thr>best.sc-AR_BOX[best.k].thr) best={k,sc}; if(ARX.boxAcc) ARX.boxAcc[k]=[]; }
    else { if(sc>=AR_BOX[k].thr-AR_BOX_NEAR_PEN){ ARX.boxNear=now; nearK=k; const C0=ARX.boxCand; if(C0&&C0.k===k&&C0.st&&now-C0.t<=AR_BOX_CONF_GAPMAX&&(!cont||sc>cont.sc)) cont={k,sc,cont:true}; } /* b439 */
      const acc=arBoxAccPush(k,ARX.boxFootSc||0,now); if(acc&&(!best||best.via==='가림누적')&&(!best||acc.sc>best.sc)) best=acc;
      if(AR_SCENE[k]&&(!best||best.via)){ const ss=await arSceneScore(src,k); ARX.sceneLast=[k,+ss.toFixed(3)]; if(ss>=(AR_SCENE[k].thr||.78)&&(!best||best.via)&&(!best||ss>best.sc)) best={k,sc:ss,via:'배경'}; } } }
  if(cont&&(!best||best.via)) best=cont; /* b439: 이어짐이 발 누적·배경보다 강한 근거 */
  if(!best&&nearK&&!force&&arRewStrict(RM,now)&&now-(ARX.boxBurstT||0)>1000){ ARX.boxBurstT=now; const b2=await arBoxBurst(nearK,RM); if(b2){ arBoxHit(b2,Date.now(),src); return; } } /* b439 ⑤ 문턱 바로 아래만 보여도(.65~.75) 0.5초 새 프레임 확인 — 처음 온전한 순간이 틱 사이로 빠진 경우 */
  ARX.boxLast=best?[best.k,+best.sc.toFixed(3)]:null; if(!best) return;
  if(!force&&!arBoxGate(best,now,RM)){ const C=ARX.boxCand; if(!(C&&C.st&&C.k===best.k&&!best.via)) return; const b2=await arBoxBurst(best.k,RM); if(!b2) return; best=b2; } /* b439 ④ */
  arBoxHit(best,now,src); if(best.via) ARX.box.via=best.via; } finally{ ARX.boxBusy=false; } }
function arBoxHit(best,now,src){
  const boss=AR_BOX[best.k].boss||best.k, b=findBoss(boss), m=arLiveMapDiff(boss); /* b427: 같은 보스 맵 읽기 난이도. b460: 맵 이름이 깨져 보스를 못 골라도 미니맵 난이도 태그(또는 탐색 때 고정한 값)를 상자에 붙임 */
  ARX.box={boss,key:best.k,t:now,score:best.sc}; if(!ARX.rew){ let h=null; try{ h=arMapHash(src); }catch(e){} ARX.rew={hash:h,t:now,n:0,boss}; } /* t580: 보상 맵+상자 → 배너·공중 감시 켬 (맵 이름 칸 그림이 바뀔 때까지 유지) */ ARX.det.boss=boss; ARX.det.diff=m; ARX.det.diffSrc=m?'맵 이름':'캐릭터 설정'; ARX.det.src='보상 상자'; ARX.detT=now; arClrFinish(boss,m||ARX.det.diff,now); arLockTry(src,boss,now);
  arLog(`보상 상자 감지: ${b?.name||boss} (${best.sc.toFixed(2)}${best.via?' '+best.via:''}) → 현재 보스로 정하고 아이템 기록 시작${m?' · 난이도 '+({easy:'이지',normal:'노멀',hard:'하드',chaos:'카오스',extreme:'익스트림'}[m]||m)+' (맵 이름)':' · 난이도는 캐릭터 설정'}`); }
function arPendFlush(){ const P=ARX.recPend; if(!P||!P.length||!ARX.det.cid||!S.characters.some(c=>c.id===ARX.det.cid)) return; ARX.recPend=[]; for(const x of P){ if(x.boss!==ARX.det.boss) continue; arLog(`보류 득템 → ${S.characters.find(c=>c.id===ARX.det.cid).name}`); arRecord(x.item,x.score,x.via+' 보류',x.n); } }
function arRecord(item,score,via='',n=1){ if(!ARX.det.boss||!arBossOn(ARX.det.boss)) return; if(!arBoxOk()){ if(!ARX.noBoxT||Date.now()-ARX.noBoxT>5000){ ARX.noBoxT=Date.now(); arLog(`보상 상자 확인 전이라 기록 안 함: ${ITEMS[item]?.n||item} [${via}]`); } return; } /* b300 */ /* b291: 보상 맵에서 보스를 읽었을 때만 기록 */ const t=arTarget(); if(!t){ /* t613: 캐릭터 확정 전 보상 맵 득템 → 보류, 목록과 정확히 일치하는 캐릭터가 확정되면 그 캐릭터로 기록 (다른 캐릭터로 대신하지 않음) */ if(arLive()&&ARX.rwl&&arCandidates(true).some(c=>c.k===item)){ const P=ARX.recPend=ARX.recPend||[]; if(!P.some(x=>x.item===item&&x.boss===ARX.det.boss)){ P.push({item,score,via,n,boss:ARX.det.boss,t:Date.now()}); arLog(`캐릭터 확인 전 득템 보류: ${ITEMS[item]?.n||item} [${via}]`); } } return; } const C=arCandidates(true).filter(c=>c.k===item); if(!C.length) return;
  const b=C.find(c=>t.c.weekly?.[c.b.id]===false)?.b||C[0].b, key=b.id+'|'+item, now=Date.now();
  if(ARX.recent[key]&&now-ARX.recent[key]<ARX.cfg.dedupSec*1000){ if(via) ARX.recentVia[key]=(ARX.recentVia[key]||'')+'+'+via; return; } ARX.recent[key]=now; ARX.recentVia[key]=via;
  if(C.find(c=>c.b===b)?.info){ arLog(`획득 감지(정보 칩, 기록 안 함): ${ITEMS[item]?.n} · ${b.name}${n>1?' ×'+n:''} [${via}]`); ARX.infoSeen=(ARX.infoSeen||[]).concat(key); arPanelPaint(); return; }
  if((+dropMap(t.c,b.type)[key]||0)>=1){ arLog(`이미 기록됨: ${ITEMS[item]?.n} · ${b.name}`); return; } // 다시 누르면 취소되는 수동 칩과 달리 건드리지 않음
  if(S.activeId!==t.c.id){ S.activeId=t.c.id; render(); }
  recAuto(()=>{ if(!arSaleTake(t.c,b,key,item)) changeDrop(key,+1); }); (ARX.runRec=ARX.runRec||[]).unshift({k:item,b:b.name,c:t.c.name,t:new Date().toTimeString().slice(0,5)}); ARX.runRec.length=Math.min(ARX.runRec.length,30); arSessAdd(item,b.name,t.c.name); arLog(`자동 기록: ${ITEMS[item]?.n} · ${b.name}${n>1?' ×'+n:''} [${via} ${(+score).toFixed(2)}]`); arToast(item,b,key,t.c.id); }
/* b288: 색까지 봤는데도 닮은 두 아이콘 중 확실하지 않으면 자동 기록 안 하고 '직접 고르기' 칩 */
function arPick(h,via){ if(!ARX.det?.boss){ if(!ARX.noBossT||Date.now()-ARX.noBossT>5000){ ARX.noBossT=Date.now(); arLog(`보스 확인 전이라 기록 안 함: ${ITEMS[h.k]?.n||h.k} [${via}]`); } return; } // b288: 보스 모를 땐 모든 보스 아이콘 후보 → UI·글자 오인식
  if(!h.amb||h.amb.length<2) return arRecord(h.k,h.score,via); const C=arCandidates(), am=h.amb.filter(k=>C.some(c=>c.k===k)); if(am.length===1) return arRecord(am[0],h.score,via+' 색');
  if(!am.length) return; const key=am.join('/'); if((ARX.amb||[]).some(a=>a.key===key&&Date.now()-a.t<ARX.cfg.dedupSec*1000)) return;
  ARX.amb=[{key,ks:am,via,score:h.score,t:Date.now()}].concat(ARX.amb||[]).slice(0,5); arLog(`닮은 아이템 — 직접 고르기: ${am.map(k=>ITEMS[k]?.n).join(' / ')} [${via}]`); arPanelPaint(); }
function arLog(s){ ARX.log.unshift(new Date().toTimeString().slice(0,8)+' '+s); ARX.log.length=Math.min(ARX.log.length,20); }
function arToast(item,b,key,cid){ let el=$('#arToast'); if(!el){ el=document.createElement('div'); el.id='arToast'; el.className='ar-toast'; el.setAttribute('role','status'); document.body.appendChild(el); }
  el.innerHTML=`<span>${itemIcon(item)}</span><span>자동 기록: <b>${esc(ITEMS[item]?.n||item)}</b> · ${esc(b.name)}</span><button type="button" class="ar-undo">취소</button>`; el.classList.add('show');
  el.querySelector('.ar-undo').onclick=()=>{ const c=S.characters.find(x=>x.id===cid); if(typeof closeRing==='function'&&ringPending?.key===key) closeRing(); else if(c&&(+dropMap(c,b.type)[key]||0)>=1){ if(S.activeId!==cid){ S.activeId=cid; } changeDrop(key,-1); } arLog('취소: '+(ITEMS[item]?.n||item)); el.classList.remove('show'); arPanelPaint(); };
  clearTimeout(arToast._t); arToast._t=setTimeout(()=>el.classList.remove('show'),8000); }
/* 연결 / 끊기 */
/* b288: 연결 — 클릭 바로 getDisplayMedia (await 전에 호출해야 크롬이 선택 창을 띄움). 끊긴 스트림이 남아 있으면 정리하고 다시, 실패하면 이유를 패널에 */
/* t551: 'Lv.285 이름'처럼 이름이 읽혔는지 (빈 글자·잡음은 아님) */
function arUnkName(t){ const m=String(t||'').match(/lv\.?\s*\d{2,3}\s*([가-힣A-Za-z0-9]{2,})/i); return !!m; }
function arLive(){ const t=ARX.stream?.getVideoTracks?.()[0]; return !!(ARX.stream&&ARX.video&&(!t||t.readyState==='live')); }
async function arConnect(){ if(arLive()) return arPanel(true); if(ARX.stream||ARX.video){ try{ arDisconnect(); }catch(e){ ARX.stream=null; ARX.video=null; } }
  const md=navigator.mediaDevices; if(!md?.getDisplayMedia){ ARX.connErr='이 브라우저는 화면 공유를 지원하지 않아요 (PC 크롬·엣지 권장, https 주소).'; arPanel(true); return; }
  ARX.connErr=''; let fr=Math.max(+ARX.cfg.fps||0,+ARX.cfg.watchFps||0); if(!(fr>0)) fr=30; let p;
  try{ p=md.getDisplayMedia({video:{frameRate:{ideal:fr}},audio:false}); }catch(e){ p=Promise.reject(e); }
  try{ arOcrLoad(); }catch(e){} // b294: 화면 고르는 동안 OCR 모델 미리 불러옴
  try{ ARX.stream=await p; }catch(e){ ARX.stream=null;
    if(e&&(e.name==='OverconstrainedError'||e.name==='TypeError')){ try{ ARX.stream=await md.getDisplayMedia({video:true,audio:false}); }catch(e2){ e=e2; } }
    if(!ARX.stream){ ARX.connErr=e?.name==='NotAllowedError'?'화면 공유가 취소됐거나 브라우저·윈도우 설정에서 막혀 있어요. (다시 눌러 주세요)':`화면 공유 실패: ${e?.name||''} ${e?.message||e}`; console.warn('[화면 공유]',e); arPanel(true); return; } }
  try{ const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1'; v.dataset.arsrc='1'; /* b359: 화면 밖(-9999px)·opacity 0 이면 크롬이 그리기를 건너뛰어 프레임 콜백이 멈출 수 있음 → 화면 안 2px·.01 */ document.body.appendChild(v); v.srcObject=ARX.stream; v.play().catch(()=>{});
    ARX.stream.getVideoTracks()[0]?.addEventListener('ended',arDisconnect); arStart(v); try{ arPipAuto(); }catch(e){} }
  catch(e){ console.warn('[분석 시작 실패 → 메인 스레드로]',e); try{ ARX.wkOff=String(e); try{ ARX.wk?.terminate(); }catch(_){ } ARX.wk=null; arStart(ARX.video||document.querySelector('video[data-arsrc]')); }catch(e2){ ARX.connErr='분석 시작 실패: '+(e2?.message||e2); try{ arDisconnect(); }catch(_){ } arPanel(true); } } }
/* b294: 상태바 이름 빠른 감시 — 0.2초마다 이름 영역 축소본(96x12)만 비교, 바뀌었거나(캐릭터 접속·변경) 아직 못 읽었으면 바로 OCR 1번.
   예전: 맵+이름 OCR 을 3초(ocrEvery)마다 한 번, 보스·아이템 처리 뒤에 → 접속 후 이름 인식까지 7~9초 */
/* t520u: 보유 메소 — 프로필 고정 영역(인벤 'inv' / 창고 열림 'sto'+'stoInv')에서 읽음. 닉네임 → 메소 → 닉네임 순서, 앞뒤 닉네임이 같을 때만 저장 */
function arMesoParse(t){ if(/[?]/.test(String(t||''))) return null; /* b434: 못 읽은 글자(?)가 있으면 버림 — '4492'를 '449?'로 읽고 ?만 지워 449 로 저장하던 것 */ let s=String(t||'').replace(/[Oo○◯]/g,'0').replace(/[Il!]/g,'1').replace(/[역얻억엌먹]/g,'억').replace(/[민많안믄맨반]/g,'만').replace(/[죠즈]/g,'조').replace(/[^0-9조억만]/g,'');
  const m=s.match(/^(?:(\d{1,4})조)?(?:(\d{1,4})억)?(?:(\d{1,4})만)?(\d{1,4})?$/); if(!s||!m||!/\d/.test(s)) return null;
  return (+m[1]||0)*1e12+(+m[2]||0)*1e8+(+m[3]||0)*1e4+(+m[4]||0); }
/* t565: 메소 칸 위치 찾기 — 고정 좌표 대신 게임 화면 전체에서 '인벤토리 메소 칸(동전+흰 칸)'·'창고 옆 인벤 메소 칸(< 동전 버튼)' 모양을 찾음.
 * 템플릿 = UI 배율 1 실측(1920 최적 화면), 프로필 배율 s 로 키움. 찾은 위치는 ARX.mesoLoc 에 두고 1초마다 그 자리에서 읽음.
 * 그 자리에서 메소 칸이 안 보이면(창 이동·닫힘) 지우고 다시 찾기 — 전체 찾기는 최소 2초 간격(느린 주기). 창고 메소 = 창고 옆 인벤 칸에서 프로필 간격(-242×s)만큼 왼쪽 */
const AR_MESOTPL={inv:['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAaCAIAAAB+V0iAAAAEwklEQVR42q2XS3McSxGFv8yq7lbPe6yRbJnA1yh4BDjY8C/48QQsiGBBcMEGhC3LerVnpqe7KpNFj+41bNUVtaiIroo6nXny5Cn5w5/+EmNUVSO7m6uIulphXamupp1rj/RggLiqK4g44Ehy7U2Si2I1Hnj2iLEQ6Hszd8+4ouLiRiAKqGOueEAUAHN3cMcQg2TuLo4/zecDQvtsPYJKCLEA3EUcCa24CiYCyNP+QKFPa4NSxABQEWWMEc2Tu4mIBsTpza3LTo4qCriCfgMId/txjYCID1AyMkaEMo6KuFjW1OecLYjGovy6vUVMLKorXvxwIJP9CZ644lFdEDfpxgEkMvxl9KyevSDO59PpYvbu/BeGBR8AHe9ygcAP1w4kO35SbJSUqUQzDq1hcrba/OT1y6oG4eBZpVRBBTHcEQUh/3g255QG2mEIOgqJYs6eDz6tF6/PXr9YlwC5Q7oySCanQ65CJJSiSs6HrqumMx80AAkh4PkYK9dvmPYMQH2fF5PFxdmb9VJx8IQ+ElqhjVisBIZkRGJZFRXsoVQKAxXFHE/o/5TiswCVIW425+ulYpAysSE8wJf+4UO7u8v7fRXK+mROuaBaU2yIL8S1tyBBj0TygI8EB+Lp6Xo+rZ9kpUMb8oftxz8WXM9lT+UkT3d99nm1/Bmb30CJTiRrToQA4KYjaRBAPD87rSQMmofsSdfp8a/58PcT/7S9fb9vmrIo6mohYd3sH7rr29N3v6dYxjjLCRMUMh4ZK2PEMgYFEmAc7trm/W7/fcn1/b/+XB3ua2vTLt20qc3Tavlucja1L+/11Rkyk1AhGHho0AAVxOcDUkeygYNkQl9p4+3H7c3fyrQtUx8POT/udp/22+ubtP1nYTfNl+/Z30Efjp3LdLx8AdoRW45Bp/Dm+sNpsfPH/6TdTqx++KT3V0w0TIS+uSr9+vDwgSqTCVmCQdIgM6eE6PD8qQ4uJDtyIIpiOSJi4etj37WhKtZVsQDMrO8zDN3tuN8cUKEYjdSDgAz9gxwzdcqLWJ1//XxVpBzrImqw0MV6PVm/LiZvpbsgz9BAJAvJsxKG9juODikOIgqmWJFl3tqK8tzjrWhP9LY/oNTri5PV5eNhVi2/Q2eouuAkgjvB/s8SPB8QgChxWs1/2jb3HZ83b97m7VV3aMVEi5N6+dKKV812+d3Zz9EZoj0deGBUSkMEU9QMMddQ15vL1D/sm3svast1Me2mZexy3OVVDJfri1/L/C1MMmS6QObJWMpYSn13e7tavggh5mxKRXk2Wf0y6vzrx38Ilyp7EzkInSzK+rfLV78jbNxxQQlKFkzdBcFBRjAg8fPHT5PJZBJmaHALovMwv6znb+qTX3XN3V1z1dLO1qvTxUWYvSUuEJLhSqAQLACW0Thayvq+v/18EzZFXVfimBUqSxDWm3LFS+3RDkAiXgFZEDnWVPCKwdEOrB6DT7EIsWmavvPT0/PVciqKI/2BshhKuUAKMEdNjl5xYEsYhMx0vD42VJnGlNI2bXP+tD+8mM+XJ5WEExIGBzv60uMbSBnMmQZO8PitfQR8FEDZiLF0aNt2t/v33d3DcnU6X5xUE3NsiA2EJ93rhYMQ3AqxeEQrINg4zzL+C9JjfkFL0rYBAAAAAElFTkSuQmCC',272],stoInv:['data:image/png;base64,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',218]};
/* b387: exact-order arithmetic; async compilation and safe JS fallback. */
const OrderedNcc = (()=>{
 const B64="AGFzbQEAAAABEgFgDX9/f39/f39/f39/fHwBfAMCAQAFBQEBAYAIBgsCfwFBfwt/AUF/CwcaBAZtZW1vcnkCAAF4AwABeQMBBW1hdGNoAAAKtQMBsgMCCn8HfEF/JABBfyQBRAAAAAAAAPC/IRcgBiAHbLghHQJAA0AgDiAHaiAFSw0BQQAhDQJAA0AgDSAGaiAESw0BAkAgACAOIApqIARsIA1qIAlqQQRsaioCALsgC2MNACAOIAhsIA1qIREgESAGaiESIA4gB2ogCGwgDWohEyATIAZqIRQgAiAUQQhsaisDACACIBJBCGxqKwMAoSACIBNBCGxqKwMAoSACIBFBCGxqKwMAoCEYIAMgFEEIbGorAwAgAyASQQhsaisDAKEgAyATQQhsaisDAKEgAyARQQhsaisDAKAhGUQAAAAAAAAAACEaQQAhDwJAA0AgDyAHTw0BIA4gD2ogBGwgDWohFSAPIAZsIRZBACEQAkADQCAQIAZPDQEgGiABIBYgEGpBBGxqKgIAuyAAIBUgEGpBBGxqKgIAu6KgIRogEEEBaiEQDAALCyAPQQFqIQ8MAAsLIBkgGCAYoiAdo6EhGyAbRI3ttaD3xrA+ZARAIBogGyAMop+jIRwgHCAXZARAIBwhFyANJAAgDiQBCwsLIA1BAWohDQwACwsgDkEBaiEODAALCyAXCw==", LIMIT=64*1024*1024;
 let instance=null, pending=null;
 function bytes(){const s=atob(B64),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
 function ready(sync=false){
  if(instance)return sync?true:Promise.resolve(true);
  if(typeof WebAssembly!=="object")return sync?false:Promise.resolve(false);
  if(sync){try{instance=new WebAssembly.Instance(new WebAssembly.Module(bytes()));return true;}catch(_){return false;}}
  if(!pending)pending=WebAssembly.instantiate(bytes()).then(r=>{instance=r.instance;return true;},()=>false);
  return pending;
 }
 function match(I,W,H,T,tw,th,sums,bx,by,bright,tt){
  try{
   if(!(I instanceof Float32Array)||!(T instanceof Float32Array)||!sums||!(sums.s instanceof Float64Array)||!(sums.q instanceof Float64Array))return null;
   const stride=sums.stride;
   if(![W,H,tw,th,stride,bx,by].every(Number.isSafeInteger)||W<1||H<1||tw<1||th<1||stride<W+1||bx<0||bx>=tw||by<0||by>=th||typeof bright!=="number"||typeof tt!=="number")return null;
   const ni=W*H,nt=tw*th,ns=stride*(H+1);
   if(![ni,nt,ns].every(Number.isSafeInteger)||I.length<ni||T.length<nt||sums.s.length<ns||sums.q.length<ns)return null;
   const ip=0,tp=ni*4,sp=Math.ceil((tp+nt*4)/8)*8,qp=sp+ns*8,end=qp+ns*8;
   if(!Number.isSafeInteger(end)||end>LIMIT)return null;
   if(!instance){ready();return null;}
   if(tw>W||th>H)return {best:-1,xy:null};
   const memory=instance.exports.memory;
   if(end>memory.buffer.byteLength)memory.grow(Math.ceil((end-memory.buffer.byteLength)/65536));
   new Float32Array(memory.buffer,ip,ni).set(I.subarray(0,ni));
   new Float32Array(memory.buffer,tp,nt).set(T.subarray(0,nt));
   new Float64Array(memory.buffer,sp,ns).set(sums.s.subarray(0,ns));
   new Float64Array(memory.buffer,qp,ns).set(sums.q.subarray(0,ns));
   const best=instance.exports.match(ip,tp,sp,qp,W,H,tw,th,stride,bx,by,bright,tt);
   const x=instance.exports.x.value,y=instance.exports.y.value;
   return {best,xy:x<0?null:[x,y]};
  }catch(_){return null;}
 }
 return {match,ready,byteLength:B64.length*3/4-(B64.endsWith("==")?2:B64.endsWith("=")?1:0)};
})();

function arMesoTpl(){ if(ARX.mtplP) return ARX.mtplP; return ARX.mtplP=Promise.all(Object.entries(AR_MESOTPL).map(([k,[u]])=>new Promise(r=>{ const im=new Image(); im.onload=()=>r([k,im]); im.onerror=()=>r([k,null]); im.src=u; }))).then(a=>ARX.mtpl=Object.fromEntries(a)); }
function arMesoKey(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; return [sw,sh,ARX.prof?.id||'',ARX.prof?.s||'',ARX.bbKey||''].join('|'); }
/* b434 (t582u '메소 기록 못 함'): 메소 칸 배율을 HUD 프로필 배율과 따로 찾음. 원모님 실화면(1920 최적, 현재 상태바 Lv 1배 .99)은 인벤 창이 옛 템플릿(UI 1배 실측)의
   약 1.4배라, b415 에서 프로필이 1배로 바르게 잡힌 뒤로 메소 칸을 1배로만 찾아 영영 못 찾음(why:'closed' → 저장 0). b359 는 프로필을 1.406배로 잘못 잡아 우연히 맞았음.
   이제 여러 UI 배율(마지막으로 찾은 배율 → 프로필 배율 → 1·1.406·1.875·2·높이/768·프로필×1.406 등)로 찾고 가장 잘 맞는 배율을 칸 크기·창고 간격에 씀.
   처음(화면 키 바뀔 때)엔 전부 한 번, 그 뒤엔 마지막·프로필 배율 + 돌아가며 하나씩만(2초 간격 찾기라 가벼움). */
function arMesoScales(s,G){ const o=[]; for(const v of [s,s*1.40625,s/1.40625,1,1.40625,1.875,2,G.gh/768,G.gh/768*1.40625]){ const x=+(+v).toFixed(4); if(x>=.7&&x<=3&&!o.some(y=>Math.abs(y-x)<.03)) o.push(x); } return o; }
/* b437 (t638u '가끔 메소 대신 오른쪽 메이플포인트를 읽음'): 인벤 메소 칸 바로 오른쪽 메이플포인트 칸도 '동전 + 흰 칸' 모양이라 회색조 NCC 가 .84(기준 .8 넘음)로 맞음.
 * 메소 칸이 잠깐 가려지면(아이템 설명창·마우스) 다시 찾기에서 포인트 칸이 1등 → 그 칸도 흰 바탕+숫자라 창이 안 움직이면 계속 그 자리(포인트)를 메소로 읽었음.
 * 이제 모양 점수와 별도로 '동전 자리가 금색인지'(메소 동전 = 금색, 메이플포인트 = 회색 P)를 확인 — 금색 아니면 그 후보를 지우고 다음 후보를 찾음(최대 4번).
 * 찾아 둔 자리를 계속 쓸 때도(arMesoLocate) 동전이 금색일 때만 유지. 해상도·UI 배율과 무관(템플릿 배율 m 기준 상대 위치). */
const AR_MESOCOIN={inv:[5,9,12,13],stoInv:[18,11,14,13]}; /* 템플릿(UI 1배) 안 메소 동전 칸 x,y,w,h */
function arMesoGold(src,x,y,m,k){ const b=AR_MESOCOIN[k]; if(!b) return 1; const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, X=Math.max(0,Math.round(x+b[0]*m)), Y=Math.max(0,Math.round(y+b[1]*m)), W=Math.max(2,Math.min(sw-X,Math.round(b[2]*m))), H=Math.max(2,Math.min(sh-Y,Math.round(b[3]*m))); if(W<1||H<1) return 0;
  const c=ARX.mgc||(ARX.mgc=document.createElement('canvas')); c.width=W; c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(src,X,Y,W,H,0,0,W,H); const d=g.getImageData(0,0,W,H).data; let n=0;
  for(let i=0;i<d.length;i+=4){ const R=d[i],Gc=d[i+1],B=d[i+2]; if(R>=160&&R-B>=60&&Gc>=80) n++; } return n/(W*H); }
function arMesoGoldOk(v){ return v>=(+ARX.cfg.mesoGoldThr||.2); }
function arMesoGoldAt(src,k){ const L=ARX.mesoLoc, r=L&&L[k]; if(!r) return false; const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; return arMesoGoldOk(arMesoGold(src,r.x*sw,r.y*sh,r.m,k)); }
function arMesoFind1(src,T,G,m){ const f=Math.max(1,m*1.5), W=Math.max(8,Math.round(G.gw/f)), H=Math.max(8,Math.round(G.gh/f)), c=ARX.mfc||(ARX.mfc=document.createElement('canvas')); c.width=W; c.height=H;
  const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(src,G.gx,G.gy,G.gw,G.gh,0,0,W,H); const I0=arGray(g,W,H), out={rej:[]}, sums0=arGraySums(I0,W,H), fthr=+ARX.cfg.mesoFindThr||.8;
  for(const k of ['inv','stoInv']){ const im=T[k]; if(!im) continue; const tw=Math.max(4,Math.round(im.width*m/f)), th=Math.max(4,Math.round(im.height*m/f)); if(tw>=W||th>=H) continue;
    const tc=document.createElement('canvas'); tc.width=tw; tc.height=th; const tg=tc.getContext('2d',{willReadFrequently:true}); tg.drawImage(im,0,0,tw,th); const Tp=arGray(tg,tw,th), N=tw*th;
    let tm=0; for(const v of Tp) tm+=v; tm/=N; let tt=0, bi=0, bv=-1; for(let i=0;i<N;i++){ Tp[i]-=tm; tt+=Tp[i]*Tp[i]; if(Tp[i]>bv){ bv=Tp[i]; bi=i; } }
    const bx=bi%tw, by=(bi/tw)|0, bright=tm+bv-40; let I=I0, sums=sums0;
    for(let tr=0;tr<4;tr++){ const fast=OrderedNcc.match(I,W,H,Tp,tw,th,sums,bx,by,bright,tt); let best=fast?fast.best:-1, bxy=fast?fast.xy:null; /* 템플릿에서 가장 밝은 점(흰 칸)이 화면에서도 밝은 곳만 비교 → 빠름 */
      if(!fast) for(let y=0;y+th<=H;y++) for(let x=0;x+tw<=W;x++){ if(I[(y+by)*W+x+bx]<bright) continue; const z=y*sums.stride+x,z1=z+tw,z2=(y+th)*sums.stride+x,z3=z2+tw,b=sums.s[z3]-sums.s[z1]-sums.s[z2]+sums.s[z],cc=sums.q[z3]-sums.q[z1]-sums.q[z2]+sums.q[z]; let a=0; for(let j=0;j<th;j++){ const r=(y+j)*W+x, q=j*tw; for(let i=0;i<tw;i++){ const v=I[r+i]; a+=Tp[q+i]*v; } }
        const vv=cc-b*b/N; if(vv>1e-6){ const n=a/Math.sqrt(vv*tt); if(n>best){ best=n; bxy=[x,y]; } } }
      if(!bxy) break; const X=G.gx+bxy[0]*f, Y=G.gy+bxy[1]*f, gd=arMesoGold(src,X,Y,m,k);
      if(arMesoGoldOk(gd)){ out[k]={x:X, y:Y, sc:best, m, gold:+gd.toFixed(2)}; break; }
      out.rej.push({k,x:X,y:Y,w:im.width*m,h:im.height*m,sc:+best.toFixed(3),m,gold:+gd.toFixed(2)}); if(best<fthr) break; /* 금색 동전이 아님(메이플포인트 등) → 그 자리 지우고 다음 후보 */
      if(I===I0) I=I0.slice(); for(let y=Math.max(0,bxy[1]-(th>>1));y<Math.min(H,bxy[1]+th);y++) for(let x=Math.max(0,bxy[0]-(tw>>1));x<Math.min(W,bxy[0]+tw);x++) I[y*W+x]=0; sums=arGraySums(I,W,H); } }
  return out; }
function arMesoFind(src){ const T=ARX.mtpl; if(!T){ arMesoTpl(); return null; } const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, G=arGeom(sw,sh), s=ARX.prof?.s||G.s||1, t0=performance.now(), key=arMesoKey(src);
  const all=arMesoScales(s,G), thr=+ARX.cfg.mesoFindThr||.8; let order;
  if(ARX.mesoAllKey!==key){ ARX.mesoAllKey=key; order=all; } else { const rest=all.filter(x=>x!==s&&x!==ARX.mesoS); ARX.mesoRR=((ARX.mesoRR||0)+1)%Math.max(1,rest.length); order=[...new Set([ARX.mesoS,s,rest[ARX.mesoRR]].filter(x=>x>0))]; }
  const best={}, rej=[]; for(const m of order){ const o=arMesoFind1(src,T,G,m); for(const r of o.rej) if(r.sc>=thr) rej.push(r); for(const k of ['inv','stoInv']) if(o[k]&&(!best[k]||o[k].sc>best[k].sc)) best[k]=o[k]; if(best.inv&&best.inv.sc>=.93||best.stoInv&&best.stoInv.sc>=.93) break; }
  const out={}, P=ARX.prof?.base||AR_PROF[1];
  for(const k of ['inv','stoInv']){ const B=best[k]; if(!B||B.sc<thr) continue; const R=P[k]||AR_PROF[1][k]; out[k]={x:B.x,y:B.y,w:R[2]*B.m/P.s,h:R[3]*B.m/P.s,sc:+B.sc.toFixed(3),m:B.m}; }
  if(out.stoInv){ const R=P.sto, m=out.stoInv.m, d=(P.stoInv[0]-P.sto[0])*m/P.s; out.sto={x:out.stoInv.x-d,y:out.stoInv.y+(R[1]-P.stoInv[1])*m/P.s,w:R[2]*m/P.s,h:R[3]*m/P.s,sc:out.stoInv.sc,m}; }
  const fm=(out.stoInv||out.inv||{}).m; if(fm) ARX.mesoS=fm;
  const N2=r=>r&&({x:r.x/sw,y:r.y/sh,w:Math.min(r.w,sw-r.x)/sw,h:Math.min(r.h,sh-r.y)/sh,sc:r.sc,m:r.m});
  ARX.mesoLoc={key,inv:N2(out.inv),sto:N2(out.sto),stoInv:N2(out.stoInv),rej:rej.map(N2),ms:+(performance.now()-t0).toFixed(1),tried:order.length}; return ARX.mesoLoc; }
/* 1초 판독 전에: 찾은 자리가 없거나 그 자리에서 칸이 안 보이면 (최소 2초 간격으로) 전체에서 다시 찾기 */
function arMesoLocate(src,now){ now=now||Date.now(); const L=ARX.mesoLoc, key=arMesoKey(src);
  const okAt=L&&L.key===key&&((L.stoInv&&L.sto&&arMesoPanel(src,'sto')&&arMesoPanel(src,'stoInv')&&arMesoGoldAt(src,'stoInv'))||(L.inv&&arMesoPanel(src,'inv')&&arMesoGoldAt(src,'inv'))); /* b437: 동전이 금색일 때만 그 자리 유지 */
  if(okAt) return L; if(ARX.mesoLocT&&now-ARX.mesoLocT<(+ARX.cfg.mesoFindMs||2000)&&L&&L.key===key) return L; ARX.mesoLocT=now; return arMesoFind(src); }
function arMesoPanel(src,k){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, r=arR(k,src); if(!sw||!sh||!r) return false; const cv=arCrop(src,sw,sh,{x:r.x+r.w*.18,y:r.y+r.h*.15,w:r.w*(k==='inv'?.5:.8),h:r.h*.7});
  const d=cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height).data; let wh=0,dk=0,n=d.length/4; for(let i=0;i<d.length;i+=4){ const lo=Math.min(d[i],d[i+1],d[i+2]), hi=Math.max(d[i],d[i+1],d[i+2]); if(lo>205) wh++; else if(hi<120) dk++; }
  return wh/n>.55&&(k==='sto'||dk/n>.01); } // 흰 바탕 + 어두운 숫자 = 메소 칸
/* b434 (t582u): 메소 글자 칸 오른쪽 끝을 화면에서 찾음 — 예전엔 템플릿 폭의 고정 비율(.17~.70)만 잘라, 칸이 더 넓은 화면(y17 1366: '659억 6392만 4492')에서
   '659억 6392' 까지만 읽고 659억 0만 6392 로 '틀린 값'을 저장했음. 흰 칸이 끝나는 곳(흰 화소 15% 미만 세로줄이 2×배율 이상 이어짐)까지 자르고,
   그래도 글자가 자른 끝에 닿아 있으면(잘린 숫자) 그 읽기는 버림(edge). */
function arMesoSpan(src,k){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, r=arR(k,src), x0=r.x+r.w*.17, base=r.w*(k==='inv'?.53:.79), m=ARX.mesoLoc?.[k]?.m||ARX.prof?.s||1;
  const X0=Math.round(x0*sw), X1=Math.min(sw,Math.round((r.x+r.w*1.9)*sw)), Y0=Math.round((r.y+r.h*.1)*sh), Y1=Math.min(sh,Math.max(Y0+2,Math.round((r.y+r.h*.9)*sh))), W=X1-X0, H=Y1-Y0; if(W<8||H<2) return {x:x0,w:base,edge:false};
  const c=ARX.msc||(ARX.msc=document.createElement('canvas')); c.width=W; c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(src,X0,Y0,W,H,0,0,W,H); const d=g.getImageData(0,0,W,H).data;
  const wf=new Float32Array(W), dk=new Uint8Array(W); for(let x=0;x<W;x++){ let w=0,k2=0; for(let y=0;y<H;y++){ const i=(y*W+x)*4, lo=Math.min(d[i],d[i+1],d[i+2]), hi=Math.max(d[i],d[i+1],d[i+2]); if(lo>=236) w++; else if(hi<120) k2++; } wf[x]=w/H; dk[x]=k2>0?1:0; } /* 칸 안 = 거의 흰색(≥236), 칸 사이 바탕 = 연회색(≈205~220) */
  const gapN=Math.max(2,Math.round(2*m)); let end=W, gap=0, seen=0; for(let x=0;x<W;x++){ if(wf[x]<.15){ if(seen>=gapN&&++gap>=gapN){ end=x-gap+1; break; } } else { gap=0; seen++; } } /* 앞쪽 흰 칸이 시작되기 전(창고 칸 앞 테두리 등)은 끝으로 안 봄 */
  let e=end; while(e>1&&wf[e-1]<.15) e--; const edge=dk[Math.max(0,e-1)]||dk[Math.max(0,e-2)]; /* 칸 끝 바로 앞 세로줄에 글자 화소 = 잘림 */
  if(!seen||e<base*sw*.5) return {x:x0,w:base,edge:false}; /* 칸을 못 찾음 → 예전 고정 폭 */
  return {x:x0,w:Math.max(4,e)/sw,edge:!!edge&&end===W}; }
/* b438 (t677u '메소 칸 일부를 마우스 커서가 가리면 가린 자리를 빼고 기록'): 1층 = 가림 감지. 메소 글자는 칸 가운데 가로 띠(칸 높이 .30~.80)에만 있음(실화면 1920·1366: 글자 어두운 화소가 이 띠 밖에 0개).
 * 칸 안(흰 바탕) 띠 밖에 어두운 화소가 cfg.mesoOcclPx(4)개 넘으면 커서·설명창 조각 등 '글자가 아닌 것'이 칸을 덮은 것 → 읽지도 저장도 않고 보류(마지막 정상값 유지, 치워지면 바로 이어서 읽음). 해상도·UI 배율 무관(칸 높이 비율). */
function arMesoOccl(src,k){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, r=arR(k,src); if(!sw||!sh||!r) return 0; const fx=r.x+r.w*.17, X0=Math.max(0,Math.round(fx*sw)), W=Math.min(sw-X0,Math.round(r.w*(k==='inv'?.53:.79)*.9*sw)), /* 글자 칸 고정 범위(arMesoSpan 끝 찾기는 세로로 긴 커서 선을 칸 끝으로 착각해 짧아짐) */ Y0=Math.round((r.y+r.h*.06)*sh), H=Math.min(sh,Math.round((r.y+r.h*.94)*sh))-Y0; if(W<8||H<4) return 0;
  const c=ARX.msc2||(ARX.msc2=document.createElement('canvas')); c.width=W; c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(src,X0,Y0,W,H,0,0,W,H); const d=g.getImageData(0,0,W,H).data, ya=Math.round((r.y+r.h*.30)*sh)-Y0, yb=Math.round((r.y+r.h*.80)*sh)-Y0; let n=0;
  for(let y=0;y<H;y++){ if(y>=ya&&y<=yb) continue; for(let x=0;x<W;x++){ const i=(y*W+x)*4; if(Math.max(d[i],d[i+1],d[i+2])<120) n++; } } return n>=(+ARX.cfg.mesoOcclPx||4)?n:0; }
/* b438 2층 = 직전 정상값 비교. 새로 읽은 값이 직전 저장값에서 '글자가 빠진 모양'(0이 아닌 자리묶음[조·억·만·일]을 차례로 놓았을 때 새 묶음이 옛 묶음의 일부 글자열)이면 가려진 읽기로 보고 보류
 * (151억 7721만 4644 → 7721만 4644 / 151억 7721만 / 151억 4644 / 51억…). 진짜 변화일 수도 있으니 같은 값이 cfg.mesoDmgReads(8)번 연속 읽히면 받아들임. */
function arMesoGroups(v){ return [Math.floor(v/1e12),Math.floor(v/1e8)%1e4,Math.floor(v/1e4)%1e4,v%1e4].map(String); }
function arMesoDamaged(nv,ov){ if(nv==null||ov==null||nv>=ov) return false; /* 가려지면 글자가 빠지므로 값은 항상 작아짐 */ const A=arMesoGroups(nv).filter(x=>x!=='0'), B=arMesoGroups(ov).filter(x=>x!=='0'); if(!A.length) return false; const sub=(a,b)=>{ let j=0; for(const ch of b) if(j<a.length&&a[j]===ch) j++; return j===a.length; };
  let j=0; for(const a of A){ while(j<B.length&&!sub(a,B[j])) j++; if(j>=B.length) return false; j++; } return A.join('').length<B.join('').length; }
async function arMesoRead1(src,k,sc,thr){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, r=arR(k,src), sp=arMesoSpan(src,k); if(sp.edge) return {t:'',v:null,edge:1}; const cv=arCrop(src,sw,sh,{x:sp.x,y:r.y,w:sp.w,h:r.h},sc);
  const g=cv.getContext('2d',{willReadFrequently:true}), im=g.getImageData(0,0,cv.width,cv.height), d=im.data; for(let i=0;i<d.length;i+=4){ d[i]=255-d[i]; d[i+1]=255-d[i+1]; d[i+2]=255-d[i+2]; } g.putImageData(im,0,0); // 어두운 글자 → 밝게 (arOcr 는 밝은 글자용)
  const t=await arMesoOcr(cv,thr); return {t,v:arMesoParse(t)}; }
/* 메소 읽기 — b434 (t582u): 예전처럼 글자 진하기 기준(thr) 100 으로 배율 3·4 가 같으면 바로 인정(hi).
   아니면 배율 2 와 기준 80 으로 더 읽고 6번 중 가장 많은 값이 3번 이상이며 2등의 2배 이상일 때만 인정(아니면 버림 → 틀린 값 0).
   흐린 1366 영상(x06 '581억 6443만 3608', v09 '520억 2129만 8608')은 기준 100 에선 8 이 0·1 로 깨져 세 배율이 다 달라 영영 못 읽었고 기준 80 에선 세 배율 모두 정답.
   기준 80 을 먼저 쓰면 창고 옆 '<' 버튼 테두리를 '1' 로(122564211971), 2560 '225억' 앞 2 를 빼고(25억) 같은 값 두 번이 나와 틀림 → 100 먼저, 80 은 다수결에만. */
async function arMesoRead(src,k){ const tl=ARX.cfg.mesoThr?[+ARX.cfg.mesoThr]:[100,80], sl=ARX.cfg.mesoSc?[+ARX.cfg.mesoSc]:[3,4,2], V=[]; let t='';
  for(let ti=0;ti<tl.length;ti++){ const g=[]; for(const sc of sl){ const r=await arMesoRead1(src,k,sc,tl[ti]); t=t||r.t; g.push(r.v); if(r.v!=null) V.push(r.v); if(sl.length===1&&tl.length===1) return {t:r.t,v:r.v,hi:false};
      if(ti===0&&g.length===2&&g[0]!=null&&g[0]===g[1]) return {t,v:g[0],hi:true}; } } /* 첫 기준의 배율 3·4 가 처음부터 같음 = 신뢰도 높음(t554 와 같은 뜻) */
  const C=new Map(); for(const v of V) C.set(v,(C.get(v)||0)+1); const L=[...C].sort((a,b)=>b[1]-a[1]), a=L[0], b=L[1];
  if(a&&a[1]>=Math.min(3,tl.length*sl.length)&&a[1]>=2*(b?b[1]:0)) return {t,v:a[0],hi:false};
  return {t,v:null}; }
/* 메소 전용 워커: 숫자·조억만만 허용(한 줄) → '억'을 '먹', '만'을 '반'으로 읽는 일 줄임 */
function arMesoWLoad(){ if(ARX.ocrMP) return ARX.ocrMP; ARX.ocrMP=arOcrLoad().then(()=>window.Tesseract?Tesseract.createWorker('kor',1,{workerPath:new URL('ocr/worker.min.js',location.href).href,corePath:new URL('ocr/',location.href).href,langPath:new URL('ocr',location.href).href,gzip:false,workerBlobURL:false}):null)
  .then(async w=>{ if(w) await w.setParameters({tessedit_char_whitelist:'0123456789조억만 ',tessedit_pageseg_mode:'7'}); return ARX.ocrM=w; }).catch(e=>{ ARX.ocrMP=null; }); return ARX.ocrMP; }
async function arMesoOcr(cv,thr){ await arMesoWLoad(); if(!ARX.ocrM) return arOcr(cv,thr,1); const k=ARX.ocrF; ARX.ocrF=ARX.ocrM; try{ return await arOcr(cv,thr,1); } finally{ ARX.ocrF=k; } }
/* b436 (t589u): 닉네임 '지금 확정' — 화면 닉네임 칸을 읽어(이미지 대조·OCR) 이 캐릭터로 정한 뒤 닉네임 칸 그림이 그대로이고(바뀌면 nameOk=false)
 * 그 사이 캐릭터 전환 신호(검은 화면·맵 이름 칸 바뀜 → nResetT)가 없을 때만 참. 예전에 정해진 캐릭터(det.cid 유지·nLock)를 그대로 쓰지 않음. */
function arNameFresh(cid){ return !!(cid&&ARX.det.cid===cid&&ARX.nOkCid===cid&&ARX.nameOk&&(ARX.cidT||0)>=(ARX.nResetT||0)); }
function arNameReset(now,why){ ARX.nameOk=false; ARX.nResetT=now; ARX.nResetWhy=why; }
async function arMesoNow(src){ const cid0=ARX.det.cid; if(!cid0) return {why:'nocid'}; if(!ARX.nameOf&&!arNameFresh(cid0)) return {why:'nameWait',cid0}; /* b436: 닉 미확정이면 메소 읽기·저장 보류 */ if(!ARX.mtpl) await arMesoTpl(); arMesoLocate(src); const stoOpen=arMesoPanel(src,'sto')&&arMesoPanel(src,'stoInv'), invOpen=!stoOpen&&arMesoPanel(src,'inv'); if(!stoOpen&&!invOpen) return {why:'closed'};
  { const oc=arMesoOccl(src,stoOpen?'stoInv':'inv')||(stoOpen?arMesoOccl(src,'sto'):0); if(oc){ ARX.mesoSus=null; return {why:'occluded',px:oc}; } } /* b438: 커서 등이 칸을 덮음 → 보류 */
  const a=await arMesoRead(src,stoOpen?'stoInv':'inv'), b=stoOpen?await arMesoRead(src,'sto'):null; if(a.v==null) return {why:'ocr',t:a.t};
  /* b351 (t657): 예전엔 이름 칸 전체(밝은 돌 배경 포함)를 다시 OCR 해 arDetectChar 와 같아야 저장 → 홀드유웨이컵 실화면은 '.280 900 아오 오우' 로 읽혀 영원히 why:'name'. 이제 고정된 캐릭터(det.cid/nLock)가 읽는 동안 그대로면 저장. nameOf: 테스트용 */
  const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height, cid1=ARX.nameOf?ARX.nameOf(await arOcr(arCrop(src,sw,sh,arR('name',src),arSc(sh,3,src)),150,1)):ARX.det.cid;
  if(cid1!==cid0||ARX.det.cid!==cid0||(!ARX.nameOf&&!arNameFresh(cid0))) return {why:'name',cid0,cid1}; // 메소 읽는 동안 캐릭터가 바뀌었거나 닉 확정이 풀렸으면 버림 (b436)
  const res={cid:cid0,inv:a.v,sto:b&&b.v!=null?b.v:null,src:stoOpen?'storage':'inventory'};
  /* t554/t555: 단일 판독 즉시 확정 — 판독 신뢰도(배율 3·4 가 전 자리 일치)만 봄. 직전값 대비 급증 상한은 안 둠(결정석 판매로 한 번에 50억+ 가능).
   * 신뢰도 낮은 판독만 다음 판독과 같으면 확정. (t550 '3번 연속 같은 값'은 사냥 중 메소가 계속 변하면 영영 저장 안 돼서 폐기) */
  const hi=a.hi&&(!b||b.hi), VK=cid0+'|'+res.inv+'|'+res.sto+'|'+res.src, Q=ARX.mesoSus;
  if(!hi){ if(Q&&Q.k===VK){ ARX.mesoSus=null; res.why2='recheck'; } else { ARX.mesoSus={k:VK}; return {...res,why:'suspect'}; } } else ARX.mesoSus=null;
  { const G=ARX.mesoGood; if(G&&G.cid===cid0&&(arMesoDamaged(res.inv,G.inv)||(res.sto!=null&&arMesoDamaged(res.sto,G.sto)))){ const D=ARX.mesoDmg; if(D&&D.k===VK) D.n++; else ARX.mesoDmg={k:VK,n:1}; if(ARX.mesoDmg.n<(+ARX.cfg.mesoDmgReads||8)) return {...res,why:'damaged'}; } ARX.mesoDmg=null; } /* b438: 직전 정상값에서 글자가 빠진 모양 → 보류 */
  ARX.mesoGood={cid:cid0,inv:res.inv,sto:res.sto}; arMesoSave(cid0,res.inv,res.sto,Date.now()); return res; }
/* t554: 서버 호출 폭증 방지 — 값이 바뀌었을 때만, 최소 1분 간격으로 저장(그 사이 값은 보류했다가 다음 틱/연결 끊김 때 저장) */
function arMesoSave(cid,inv,sto,now){ ARX.mesoPend={cid,inv,sto}; arMesoFlush(now); }
function arMesoFlush(now,force){ const q=ARX.mesoPend; if(!q) return; if(!force&&ARX.mesoSaveT&&now-ARX.mesoSaveT<(+ARX.cfg.mesoSaveMs||60000)) return; ARX.mesoPend=null;
  if(typeof saveMeso==='function'&&saveMeso(q.cid,q.inv,q.sto)){ ARX.mesoSaveT=now; arLog(`보유 메소 저장: ${(S.characters.find(c=>c.id===q.cid)||{}).name||''} ${fmtMesoFull(q.inv)}${q.sto!=null?` · 창고 ${fmtMesoFull(q.sto)}`:''}`); } }
function arMesoTick(src,now){ arMesoFlush(now); if(ARX.mesoBusy||now-(ARX.mesoT||0)<(+ARX.cfg.mesoEvery||1000)) return; ARX.mesoT=now; ARX.mesoBusy=true; arMesoNow(src).then(r=>{ ARX.mesoLast=r; if(r&&r.inv>=0) ARX.mesoSeen={cid:r.cid,inv:r.inv,sto:r.sto,at:Date.now()}; /* b351: PIP 보유 메소 칸 */ }).catch(()=>{}).finally(()=>{ ARX.mesoBusy=false; }); }
function arNameWatch(src){ if(!src) return; const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return; const r=arR('name',src), now=Date.now(); if(!ARX.bbT||now-ARX.bbT>3000){ ARX.bbT=now; const b=arBBox(src); const k=b?[b.x,b.y,b.w,b.h].map(v=>Math.round(v/16)).join(','):''; if(k!==ARX.bbKey){ ARX.bbox=b; ARX.bbKey=k; ARX.profT=0; } }
  if(!ARX.profBusy&&(!ARX.profT||now-ARX.profT>(ARX.prof?15000:(ARX.profN||0)<20?500:3000))){ ARX.profT=now; if(!ARX.prof) ARX.profN=(ARX.profN||0)+1; /* b410 (t693 p22): 시작 화면이 흰/검은 화면이면 첫 확인이 실패 → 3초 뒤에야 UI 배율을 알아 그동안 닉네임 칸을 잘못 자름(3.2초) → 못 찾았을 땐 처음 20번(10초)은 0.5초마다 */ ARX.profBusy=true; const was=ARX.prof?.lab; arProfDetect(src).then(P=>{ ARX.profBusy=false; if(P&&P.lab!==was){ arLog(`해상도 프로필: ${P.lab} (UI 배율 ${P.s}, 일치 ${P.score})`); try{ arPanel(); }catch(e){} } }).catch(()=>{ ARX.profBusy=false; }); }
  const sm=ARX.nsm||(ARX.nsm=document.createElement('canvas')); if(sm.width!==96)sm.width=96; if(sm.height!==12)sm.height=12; const g=sm.getContext('2d',{willReadFrequently:true}); g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,96,12);
  const d=g.getImageData(0,0,96,12).data, p=ARX.nprev; let diff=0; if(p) for(let i=0;i<d.length;i+=4) diff+=Math.abs(d[i]-p[i])+Math.abs(d[i+1]-p[i+1])+Math.abs(d[i+2]-p[i+2]);
  try{ arBlackTick(src,now); }catch(e){} const changed=!p||diff/(96*12*3)>=3; ARX.nprev=Uint8ClampedArray.from(d); if(changed){ ARX.nChgT=now; if(!(ARX.nLock&&ARX.det.cid&&ARX.nLock.cid===ARX.det.cid)) ARX.nameOk=false; } /* b459: 픽셀이 흔들려도 같은 닉 잠금이면 확정(nameOk)을 바로 끄지 않음 */
  /* t578: 0.2초 틱마다 항상 확인 (확인 뒤 3초로 늦추던 것 폐기). ① 학습한 실제 화면 닉네임 이미지와 바로 대조(~1ms) ② 대조로 못 정하면 OCR —
     단 마지막 OCR 때와 픽셀이 같고 그 결과로 이미 정해졌으면 OCR 생략(워커 밀림 방지) */
  let T=null; try{ T=arNameSylTick(src,sw,sh,r,now)||arNameTplTick(src,sw,sh,r,now); }catch(e){}
  if(ARX.nameBusy&&now-(ARX.nOcrT||0)>(+ARX.cfg.ocrTimeout||6000)+2000) ARX.nameBusy=false; /* b296: 바쁨 표시가 안 풀리면 강제로 풂 */ if(!ARX.ocr){ if(!ARX.ocrP) try{ arOcrLoad(); }catch(e){} return; } /* b296: 워커가 죽었으면 다시 띄움 */
  /* t603: 사용자 결정 — 클리어 시간 측정(남은시간 읽기·체력바·PRACTICE 검사) 완전히 제거 */
  arMesoTick(src,now); /* t520u: 인벤·창고 창이 열려 있으면 보유 메소 읽기 */
  if(T&&(T.cid||T.blank)) return; /* 이미지 대조로 정해짐 / 검은 화면 → 유지 */
  let od=1e9; const q=ARX.nOcrPrev; if(q&&q.length===d.length){ od=0; for(let i=0;i<d.length;i+=4) od+=Math.abs(d[i]-q[i])+Math.abs(d[i+1]-q[i+1])+Math.abs(d[i+2]-q[i+2]); od/=96*12*3; }
  const rew=!!(ARX.rew||(typeof arRewMap==='function'&&arRewMap(now))); const due=now-(ARX.nOcrT||0)>(rew?0:1000); /* t733u: 비보상맵(마을) 닉네임 OCR 1초 */
  const need=(!ARX.nameOk&&(rew||due||od>=3))||od>=3; if(!need||ARX.nameBusy) return; ARX.nameBusy=true; ARX.nOcrT=now; ARX.nOcrPrev=Uint8ClampedArray.from(d); ARX.nOcrHp=T&&T.hp||null; ARX.nOcrHp2=ARX.lastHp2||null;
  const HN=T&&T.hp||(()=>{ try{ return arNameHp(src,sw,sh,r); }catch(e){ return null; } })();
  const eng0=S.characters.some(c=>/^[A-Za-z0-9]{2,}$/.test(c.name)), kor0=S.characters.some(c=>/[가-힣]/.test(c.name));
  ARX.nTry=(ARX.nTry||0)+1; /* 원래 arCrop 인자에서 증가 — 배율·eng 교대에 같은 값 사용 */
  const eng=eng0&&(!kor0||ARX.nTry%2===0); /* t586: 영문 이름이 있으면 번갈아 eng 모델 */
  /* b418: 영문 틱은 'Lv.NNN' 뒤 닉네임만 잘라 eng 모델에 넣음(kor 는 zetking 을 26100 으로 읽음). 한글 틱·자르기 기준은 그대로. */
  /* b452: 한글은 외곽 획 그림(이미 흰 바탕 검정)을 OCR. 영문은 예전처럼 이름만 잘라 eng 모델. */
  const cropName=()=>{ const pad=((ARX.nTry||0)%3===2?0:30); let r2=r; if(HN&&HN.x1>0){ const tw=Math.min(1,(HN.x1+pad)/384); if(tw<1) r2=Object.assign({},r,{w:r.w*tw}); }
    if(eng&&HN&&HN.x0>0&&HN.x1>HN.x0){ const a=HN.x0/384,b=Math.min(1,(HN.x1+8)/384); r2=Object.assign({},r,{x:r.x+r.w*a,w:r.w*(b-a)}); }
    return arCrop(src,sw,sh,r2,arSc(sh,[3,4,2][ARX.nTry%3],src)); };
  let cv=null; if(!eng){ try{ const Hp=ARX.lastHp2||HN||arNameHp(src,sw,sh,r,2); cv=arNameInkCv(Hp, (Hp&&Hp.k>=2)?[2,3,2][ARX.nTry%3]:[3,4,2][ARX.nTry%3]); }catch(e){} }
  if(!cv) return arOcr(cropName(),150,eng?'e':1).then(t=>arNameRes(t,eng)).catch(()=>{}).finally(()=>{ ARX.nameBusy=false; });
  /* 외곽 읽기가 목록 이름과 음절로 안 맞으면(짧은 '터래플'을 '허래플'로만 읽음) 같은 틱에서 예전 자른 칸으로 한 번 더 읽음. 마을 긴 이름(들드유웨미험 등)은 이미 맞아서 추가 OCR 없음 */
  const hit=()=>{ const t=ARX.nameRead||''; return S.characters.some(c=>{ const X=c.name.replace(/[^가-힣]/g,''); return X.length>=2&&arSylM(t,X); }); };
  return arOcr(cv,-1,1).then(t=>{ arNameRes(t,false); if(ARX.nameOk||ARX.det.cid||hit()) return; return arOcr(cropName(),150,1).then(t2=>arNameRes(t2,false)); }).catch(()=>{}).finally(()=>{ ARX.nameBusy=false; }); }
/* t578: 닉네임 이미지 대조 — 상태바 이름 영역을 UI 1배(384×28)로 줄이고 고역 통과(글자 획만). OCR 이 목록 이름과 정확히 같게 두 번 읽은 화면을
   그 캐릭터의 템플릿으로 저장(localStorage) → 다음부턴 매 틱 NCC 대조. 1등 ≥ .88 이고 2등보다 .08 이상 높을 때만 (템플릿 뒤 빈칸 8px 포함) 채택.
   (글꼴 렌더 템플릿은 실게임 프레임에서 정답 평균 .57, 다른 이름 최대 .76 이라 못 씀 — 실제 화면 템플릿은 정답 .98~1.00, 다른 이름 .20~.24) */
const AR_NT_W=384, AR_NT_H=28;
/* b451 (t728u): 닉네임 칸 글자 외곽 — 불멸의 유산(b436 arShapeP: 채널 평균을 뺀 모양)과 같은 구조.
   전역 밝기 기준(maxRGB>150)은 마을 돌 같은 밝은 배경도 글자로 잡아 OCR 이 깨짐.
   ① 왼쪽이 어두운 가로 띠(상태바)를 찾고 ② 그 안에서 고역(로컬 평균을 뺀 획)으로 이름 끝을 잡으며 ③ 글자 줄만 남기고 오른쪽 끝 돌 덩어리를 뺀 뒤, 흰 바탕 검정 획으로 OCR. */
function arNameBar(a,W,H,k){ k=k||1; const mid=Math.max(8,W/3|0), row=new Float32Array(H);
  for(let y=0;y<H;y++){ let s=0; for(let x=0;x<mid;x++) s+=a[y*W+x]; row[y]=s/mid; }
  let lo=255,hi=0; for(let y=0;y<H;y++){ if(row[y]<lo)lo=row[y]; if(row[y]>hi)hi=row[y]; }
  if(hi-lo<80) return {y0:0,y1:H}; /* 왼쪽이 전부 상태바(돌이 오른쪽에만 있거나 어두운 맵) → 전 높이 */
  const T=Math.min(150,lo+(hi-lo)*.45); let best=0,bs=-1,st=-1;
  for(let y=0;y<=H;y++){ const dark=y<H&&row[y]<=T; if(dark){ if(st<0)st=y; } else if(st>=0){ if(y-st>best){ best=y-st; bs=st; } st=-1; } }
  return (bs>=0&&best>=8*k)?{y0:bs,y1:bs+best}:{y0:0,y1:H}; }
function arNameInkCv(H,sc){ if(!H||!H.rgb) return null; const W=H.W, Ht=H.H, k=H.k||1, rgb=H.rgb;
  /* 띠(y0/y1)는 x0·x1 을 잡을 때만 쓰고, 획 그림은 전 높이에서 왼쪽 기준선으로 줄을 자름 — 2560 처럼 띠가 글자 윗부분을 자르면 안 됨 */
  const xx1=Math.min(W,(H.x1>0?H.x1:W)+8*k), hh=Ht; if(xx1<16||hh<6) return null;
  const ink=new Uint8Array(hh*xx1); for(let y=0;y<hh;y++) for(let x=0;x<xx1;x++){ const i=(y*W+x)*4; ink[y*xx1+x]=Math.max(rgb[i],rgb[i+1],rgb[i+2])>150?1:0; }
  const cc=(mask,w,h)=>{ const vis=new Int32Array(w*h), C=[]; let id=0; for(let i=0;i<w*h;i++){ if(!mask[i]||vis[i]) continue; id++; const st=[i]; vis[i]=id; let x0=i%w,x1=x0,y0=(i/w)|0,y1=y0,n=0;
    while(st.length){ const p=st.pop(), x=p%w, y=(p/w)|0; n++; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y;
      if(x+1<w&&mask[p+1]&&!vis[p+1]){ vis[p+1]=id; st.push(p+1); } if(x>0&&mask[p-1]&&!vis[p-1]){ vis[p-1]=id; st.push(p-1); }
      if(y+1<h&&mask[p+w]&&!vis[p+w]){ vis[p+w]=id; st.push(p+w); } if(y>0&&mask[p-w]&&!vis[p-w]){ vis[p-w]=id; st.push(p-w); } }
    C.push({id,x0,x1,y0,y1,n,w:x1-x0+1,h:y1-y0+1}); } return {C,vis,id}; };
  let {C,vis}=cc(ink,xx1,hh);
  const refs=C.filter(c=>c.x1<90*k&&c.h>=7*k&&c.h<=26*k); const refs2=refs.length?refs:C.filter(c=>c.x0<80*k&&c.h>=7*k&&c.h<=26*k);
  let rt=2*k, rb=24*k; if(refs2.length){ const ys=refs2.map(c=>c.y0).sort((a,b)=>a-b), ye=refs2.map(c=>c.y1).sort((a,b)=>a-b); rt=ys[(ys.length/2)|0]; rb=ye[(ye.length/2)|0]; }
  const yt=Math.max(0,rt-2*k), ye=Math.min(hh,rb+2*k+1), clip=new Uint8Array(hh*xx1);
  for(let y=yt;y<ye;y++) for(let x=0;x<xx1;x++) clip[y*xx1+x]=ink[y*xx1+x];
  ({C,vis}=cc(clip,xx1,hh)); const keep=new Uint8Array(C.length+1);
  for(const c of C){ if(c.n<2) continue; if(c.x1>=xx1-1&&c.x0>(H.x1>0?H.x1-6*k:xx1)) continue; if(c.h>26*k||c.w>32*k) continue; keep[c.id]=1; }
  const out=new Uint8Array(hh*xx1); for(let i=0;i<clip.length;i++) if(keep[vis[i]]) out[i]=1;
  let inkN=0; for(let i=0;i<out.length;i++) if(out[i]) inkN++; if(inkN<24) return null; /* 획이 거의 없으면 예전 자른 칸(thr 150)으로 넘김 — 단순 그린 글자·실패한 외곽 */
  sc=Math.max(1,sc||3); const cv=document.createElement('canvas'); cv.width=xx1*sc; cv.height=hh*sc; const g=cv.getContext('2d');
  const im=g.createImageData(cv.width,cv.height), d=im.data; for(let y=0;y<hh;y++) for(let x=0;x<xx1;x++){ const v=out[y*xx1+x]?0:255; for(let j=0;j<sc;j++) for(let i=0;i<sc;i++){ const o=((y*sc+j)*cv.width+x*sc+i)*4; d[o]=d[o+1]=d[o+2]=v; d[o+3]=255; } }
  g.putImageData(im,0,0); return cv; }
function arNameHp(src,sw,sh,r,k){ k=k||1; /* t620: k=2 → 768×56 (음절 대조용, 원본 화소 손실 적게) */ const W=AR_NT_W*k, H=AR_NT_H*k, c=k===1?(ARX.ntc||(ARX.ntc=document.createElement('canvas'))):(ARX.ntc2||(ARX.ntc2=document.createElement('canvas'))); c.width=W; c.height=H; const g=c.getContext('2d',{willReadFrequently:true}); g.imageSmoothingQuality='high'; g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,W,H);
  const D=g.getImageData(0,0,W,H).data, a=new Float32Array(W*H); for(let i=0;i<a.length;i++) a[i]=Math.min(D[i*4],D[i*4+1],D[i*4+2]);
  const I=new Float64Array((W+1)*(H+1)); for(let y=0;y<H;y++){ let s=0; for(let x=0;x<W;x++){ s+=a[y*W+x]; I[(y+1)*(W+1)+x+1]=I[y*(W+1)+x+1]+s; } }
  const R=4*k, o=new Uint8ClampedArray(W*H), col=new Uint16Array(W); let E=0; for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const x0=Math.max(0,x-R),x1=Math.min(W,x+R+1),y0=Math.max(0,y-R),y1=Math.min(H,y+R+1); const m=(I[y1*(W+1)+x1]-I[y0*(W+1)+x1]-I[y1*(W+1)+x0]+I[y0*(W+1)+x0])/((x1-x0)*(y1-y0)); const v=Math.max(0,a[y*W+x]-m-6); o[y*W+x]=v; if(v>40&&y>=3*k&&y<H-3*k){ col[x]++; E++; } }
  const bar=arNameBar(a,W,H,k); if(bar.y0>0||bar.y1<H){ for(let x=0;x<W;x++) col[x]=0; E=0; for(let y=bar.y0;y<bar.y1;y++) for(let x=0;x<W;x++){ if(o[y*W+x]>40){ col[x]++; E++; } } } /* 왼쪽이 전부 상태바라 띠가 전 높이이면 기존 열 합(위아래 3px 제외)을 유지 — 음절 템플릿 x0 가 밀리지 않게. 돌이 띠 위에 있을 때만 띠 안에서 다시 셈 */
  let x0=-1, x1=-1, gap=0, seen=0; for(let x=8*k;x<W;x++){ if(col[x]){ if(seen&&x0<0&&gap>=10*k&&x>=45*k) x0=x; seen=1; if(x0>=0) x1=x; gap=0; } else { gap++; if(x0>=0&&gap>=14*k) break; } } /* x0 = 'Lv.NNN' 뒤 빈칸(≥10px, 레벨 숫자 사이 빈칸은 ≤8px) 다음 = 닉네임 시작. t620: 'Lv.281' 의 '1' 앞 빈칸 6~8px 을 닉네임 시작으로 잡아 x0=-1 되던 것 수정 */
  if(x0<45*k||x0>140*k) x0=-1; return {d:o,rgb:D,E:E/(k*k),x0,x1,W,H,k,y0:bar.y0,y1:bar.y1}; }
function arNcc1(hp,T,xa,xb){ const W=AR_NT_W; let best=-1,bx=0; for(let y=0;y+T.h<=AR_NT_H;y++) for(let x=Math.max(0,xa);x<=xb&&x+T.w<=W;x++){ let a=0,q=0,b=0; for(let j=0;j<T.h;j++){ const ro=(y+j)*W+x, to=j*T.w; for(let i=0;i<T.w;i++){ const v=hp[ro+i]; a+=v; q+=v*v; b+=v*T.t[to+i]; } }
    const n=T.w*T.h, va=q-a*a/n; if(va<=1e-6) continue; const sc=b/(Math.sqrt(va)*T.n); if(sc>best){ best=sc; bx=x; } } return {sc:best,x:bx}; }
function arNtMake(H){ if(H.x0<0||H.x1-H.x0<6) return null; const w=Math.min(AR_NT_W-H.x0,H.x1-H.x0+10), /* 뒤 빈칸 8px 포함 → '트딕' 템플릿이 '트딕이' 화면에 안 맞음 */ x=Math.max(0,H.x0-1), h=AR_NT_H-4, t=new Float32Array(w*h), raw=new Uint8Array(w*h); let m=0; for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const v=H.d[(j+2)*AR_NT_W+x+i]; raw[j*w+i]=v; t[j*w+i]=v; m+=v; } m/=t.length; let n=0; for(let i=0;i<t.length;i++){ t[i]-=m; n+=t[i]*t[i]; } return n>0?{w,h,t,n:Math.sqrt(n),raw}:null; }
function arNtLoad(){ if(ARX.ntpl) return ARX.ntpl; ARX.ntpl={}; try{ const J=JSON.parse(localStorage.getItem('arNTpl')||'{}'); if(localStorage.getItem('arNTplV')!=='375'){ const hb=n=>n.replace(/[^가-힣]/g,''); for(const k of Object.keys(J)) if(S.characters.some(c=>c.name!==k&&hb(c.name)===hb(k))) delete J[k]; localStorage.setItem('arNTpl',JSON.stringify(J)); localStorage.setItem('arNTplV','375'); } /* b375: 예전에 '2터래플' 화면으로 잘못 배운 '터래플' 틀 등 — 한글이 같은 이름 짝의 틀은 한 번 지우고 다시 배움 */ for(const [k,v] of Object.entries(J)){ const raw=Uint8Array.from(atob(v.d),c=>c.charCodeAt(0)), t=new Float32Array(raw.length); let m=0; for(let i=0;i<raw.length;i++){ t[i]=raw[i]; m+=raw[i]; } m/=raw.length; let n=0; for(let i=0;i<t.length;i++){ t[i]-=m; n+=t[i]*t[i]; } ARX.ntpl[k]={w:v.w,h:v.h,t,n:Math.sqrt(n),raw}; } }catch(e){} return ARX.ntpl; }
function arNtSave(){ try{ const J={}; for(const [k,v] of Object.entries(ARX.ntpl||{})){ let s=''; for(const b of v.raw) s+=String.fromCharCode(b); J[k]={w:v.w,h:v.h,d:btoa(s)}; } localStorage.setItem('arNTpl',JSON.stringify(J)); }catch(e){} }
/* t613: 첫 캐릭터용 글꼴 템플릿 — 굴림 20px(획 1px)로 상태바 'Lv.xxx 이름'을 384×28 에 그려 같은 고역 처리.
   실영상 대조 결과 굴림 20px/획1/세로중심 4px 가 최고(정답 .63~.69). 전체 NCC 만으론 한 글자 다른 이름과 차이가 작아서
   ① 화면 이름 폭(x1-x0)과 렌더 폭 차 ≤ 4px ② 글자(음절)별 NCC 최소값 ≥ .45 ③ 2등과 글자별 최소값 차 ≥ .1 일 때만 채택 */
const AR_NF={fs:20/28,y:4/28,lw:1,faces:['Gulim','Dotum']};
function arNfHas(face){ ARX.nfh=ARX.nfh||{}; if(face in ARX.nfh) return ARX.nfh[face]; const g=document.createElement('canvas').getContext('2d'), t='가나다라마바사Lv.282'; g.font='20px monospace'; const a=g.measureText(t).width; g.font='20px "'+face+'",monospace'; return ARX.nfh[face]=Math.abs(g.measureText(t).width-a)>.5; }
function arNtFont(name,face){ const k=face+'|'+name+'|'+AR_NF.fs+'|'+AR_NF.lw+'|'+AR_NF.y; ARX.nfc=ARX.nfc||{}; if(k in ARX.nfc) return ARX.nfc[k]; if(!arNfHas(face)) return ARX.nfc[k]=null;
  const W=AR_NT_W,H=AR_NT_H,c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.fillStyle='#24222a'; g.fillRect(0,0,W,H); g.font=(AR_NF.fs*H).toFixed(1)+'px "'+face+'"'; g.textBaseline='middle'; g.fillStyle=g.strokeStyle='#e8e8ea'; g.lineWidth=AR_NF.lw;
  const lv='Lv.282', x=Math.round(6+g.measureText(lv).width+12), y=H*AR_NF.y; g.fillText(lv,6,y); g.fillText(name,x,y); if(AR_NF.lw>0) g.strokeText(name,x,y);
  const cut=[]; let acc=x; for(const ch of name){ const w=g.measureText(ch).width; cut.push([Math.round(acc),Math.round(acc+w)]); acc+=w; }
  const Hp=arNameHp(c,1,1,{x:0,y:0,w:W,h:H}), T=arNtMake(Hp); if(T){ T.x0=Hp.x0; T.span=Hp.x1-Hp.x0; T.cut=cut.map(([a,b])=>[a-Math.max(0,Hp.x0-1),b-Math.max(0,Hp.x0-1)]); } return ARX.nfc[k]=T; }
function arNccSub(hp,T,x,y,a,b){ const W=AR_NT_W; a=Math.max(0,a); b=Math.min(T.w,b); if(b-a<3) return 0; let s1=0,s2=0,t1=0,t2=0,st=0,n=0; for(let j=0;j<T.h;j++) for(let i=a;i<b;i++){ const v=hp[(y+j)*W+x+i], u=T.raw[j*T.w+i]; s1+=v; s2+=v*v; t1+=u; t2+=u*u; st+=v*u; n++; } const va=s2-s1*s1/n, vb=t2-t1*t1/n; return va>1e-6&&vb>1e-6?(st-s1*t1/n)/Math.sqrt(va*vb):0; }
function arNtFontScore(H,name){ let best=null; for(const f of AR_NF.faces){ const T=arNtFont(name,f); if(!T) continue; const dw=Math.abs((H.x1-H.x0)-T.span); const xa=Math.max(0,H.x0-5), xb=H.x0+3; let bb={sc:-1,x:0,y:0}; for(let y=0;y+T.h<=AR_NT_H;y++){ const m=arNcc1(H.d.subarray? H.d:H.d,{...T,h:T.h},xa,xb); if(m.sc>bb.sc) bb={sc:m.sc,x:m.x,y:0}; break; }
    let yb=0,ys=-2; for(let y=0;y+T.h<=AR_NT_H;y++){ const v=arNccSub(H.d,T,bb.x,y,0,T.w); if(v>ys){ ys=v; yb=y; } }
    let mn=1; for(const [a,b] of T.cut){ mn=Math.min(mn,arNccSub(H.d,T,bb.x,yb,a,b)); } const r={face:f,sc:bb.sc,mn,dw}; if(!best||r.mn>best.mn) best=r; } return best; }
function arNtFontTick(H){ if(H.x0<0||H.x1-H.x0<6) return null; const sc=[]; for(const c of S.characters){ const r=arNtFontScore(H,c.name); if(r) sc.push([r.dw<=4?r.mn:-1,c.id,r]); } sc.sort((a,b)=>b[0]-a[0]); ARX.nFontSc=sc.slice(0,3).map(x=>[x[1],+x[0].toFixed(3),x[2].dw]);
  return sc.length&&sc[0][0]>=.45&&(sc.length<2||sc[0][0]-sc[1][0]>=.1)?sc[0][1]:null; }
/* t620: 음절 템플릿 — 실게임 프레임(영상 A·B 의 겟로스트로바, 사용자 스크린샷의 소다래버린스)에서 이름 영역 고역 이미지(768×56, k=2)의
   음절 칸(28×44)을 잘라 평균. 상태바 닉네임은 고정폭 비트맵 글꼴이라 한글 칸 간격이 일정(≈28.6px@k2). 목록 이름의 모든 글자가 한글이고 템플릿이 다 있을 때만 대조:
   ① 칸마다 NCC(±3px/±2px) ≥ .85 ② 그 칸에서 다른 모든 아는 음절보다 .04 이상 높음(스/소 처럼 비슷한 글자 구분) ③ 마지막 글자 뒤 칸이 비어 있음(앞부분만 같은 이름 차단)
   ④ 조건 통과 이름이 정확히 하나. 없는 글자가 있는 이름은 OCR 투표·학습 이미지로. 편집거리 허용 없음.
   검증(영상 A·B 79프레임+소다 스샷, 한 글자 바꾼/앞뒤 자른 이름 ~4천 후보): 정답 79/79 채택, 오채택 0 */
const AR_SYL={"겟": "BAQEAwMDAwMDAwQDAwMDAwMDAwMDBAQEAwMEBAwMCwsLCwsLCwwMCwwMDAwMCwwMDAwMCwwLCwsFBQUFBQUFBQUFBQYGBQUFBQUFBQYFBQUGBQUFAgICAQEBAQICAgICAgICAgICAgICAgICAgEBAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwYEAgEAAAAAAAAAAAAAAAMFAwEHDRIVAAAAARohHRkXFRMQDgsJAAAAAAUaHhUHEyEtMQkAAAY0S1JOS0lHREE+OCQJAAAIJy4fBhUpPEENAAAFMklSTktJRkdMU084FAAAByo0IQMTKT9HDAAAABAVEw4MCggSJ0FJMQoAAAUnMx8BDyM4RgoAAAAAAAAAAAAAAh0/QSoHAAADIS0aAAsfNEIFAAAAAAAAAAAAAAEUPjsmCgAABR4oFgAHGy89AQAAAAAAAAAAAAAADz03KRQBAw8gJhIABBcqOQAAAAAAAAAAAAAAARRBPjozLCwtMCwSAAIUKDcAAAAAAAAAAAAAAAMhPSofFxMaIispEAACEyc3AAAAAAAAAAAAAAIbMDYPAAAAAAwgJBAAAhQoOAAAAAAAAAAAAAIaMjkvAQAAAAADGiMQAAMXLDsBAAAAAAAAAxkuPD0vFgAAAAAAAx0mFAAEGS8/BAAAAAkTGio/SkQzGQAAAAAAAAMeKBYABRoyQgcAAAstQEpRUUUsEgAAAAAAAAADGycVAAUbM0IIAAAMLUFJPzMjEQAAAAAAAAAAAQ0SBgADGC88BQAABR4qKRoLAAAAAAAAAAADAAAAAAAAARInMgEAAAAICQEAAAAAAAAAAAEPIQsAAAAAAAAEFB4AAAAAAAAAAAAAAAAAAAADIDkaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDyxCIwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAx82RS4NAAAAAAAAAAAAAAAAAAAAAAAAAAAAARUuPkU7IwYAAAAAAAAAAAAAAAAAAAAAAAADFCo5PDcsOD0zIxAAAAAAAAAAAAAABQkNEhccKThEQDQhDiU7Qz8zIBIKBAEAAAEAECg8RElLSElKRTAZBQAFIjdFSkdDQkE4IRYbAhw1SE5PTEVBOi0VAwAAAA0dLDhAREtOQyweHgIaMD49ODEnHRMIAAAAAAAAAAMPHSgyOTYmGhUBDx4lHxcOBAAAAAAAAAAAAAAAAAAEDRUbEwwGAAABAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "다": "AAAAAAAAAAAAAQECAwMCAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARYfGgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwrOTQKAAAAAAAROEFCPjg7Pj0+REhANCEBAAAMMklKGQAAAAAAI1tlZl5PVFZUWF5gWUo0DwAABzRRUx4AAAAAAB5ZWVdKLC0uKzI3ODguIAsAAAAxT1EWAAAAAAAbVlZMNg4LCwwRFhYWDwUAAAAELElLEAAAAAAAF1NVQyMAAAAAAAAAAAAAAAAABChGSQsAAAAAABNRVT0TAAAAAAAAAAAAAAAAAAMmRkoIAAAAAAAQTlY8DwAAAAAAAAAAAAAAAAAFKEVFAgAAAAAADUxVOg0AAAAAAAAAAAAAAAAAAyZDRAYAAAAAAAxMVTsOAAAAAAAAAAAAAAAAAAEjQkgSAAAAAAAOTVY9EgAAAAAAAAAAAAAAAAADJkRNIggAAAAAEVBXQBYAAAAAAAAAAAAAAAAACCVDUj86NzMAABNSWEMaAAAAAAAAAAAAAAAAAAsoQ1BAOTY0AAASUVhEHAAAAAAAAAAAAAAAAAAHL0dIHQAAAAAAEE9XQhoAAAAAAAAAAAAAAAAACitGSAwAAAAAAA5NVUEYAAAAAAAAAAAAAAAAAAcrR0YDAAAAAAAMSlRAFwAAAAAAAAAAAAAAAAAGLklGAAAAAAAACUhRPBIAAAAAAAAAAAAAAAAABS5JRAAAAAAAAAhJUz0TAAAAAAAAAAAAAAAAAAUqR0QAAAAAAAAKTFU/FgAAAAAAAAAAAAAAAAAHK0dGAAAAAAAADlNZQBkAAAAAAAAAAAAADAAADS5KSgQAAAAAAAxPWlREKzA1OTw/QkhFREgAAAw0UE8HAAAAAAASUllaVUlNUVJUU09RTktIAAAMN1NSCgAAAAAAGlZVU05DPjw8OTAjIB0cGQAADjdUUwwAAAAAAAk7NDU2MCcfHBwXDQgEAAAAABI1UVINAAAAAAAABgIDBQIAAAAAAAAAAAAAAAAOM0I7DQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAyUmGAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "래": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA0LAAAADhQOAAAAAAACAQABAAAAAAAAAAAAARgjIgAAABMjHgAAAAAdP0dGSEI/Qjk0NjMAAAcmODsAAAAVMDAMAAAAJ1BcXF1XVFhRUlhUDQAGKD5GAAAAEjM3DwAAAAwnMTAvKygnKzNCTgcAARs0QwAAAAouMwgAAAAADQ4HCAgFBRMkN0YAAAAYMUAAAAADKi8AAAAAAAAAAAAAAAAAFzJEAAAAEys5AAAAASYoAAAAAAAAAAAAAAAAAA4sQwAAAA0kMAAAAAAiIgAAAAAAAAAAAAAAAAANJDYAAAANIysAAAAAHiEAAAAAAAAAAAAAAAAADiY4AAAADycyAAAAABseAAAAAAAAAAAAAAAAABAoPQAAAA4pNQAAAAAbHAAAAAAAAAAAAAAAAAAQKDsAAAANICsAAAAGHRoAAAAAACkzLzAuKSIsMThBAAAAECc9JSUrJy8gAAAAABlNWFBJRkE8Ny8sNAAAABQuQy0sMCwzIQAAAAAgTEkwHhQRFAgAAA0AAAAWLTkLAAAMJB0AAAAAFklEJQsAAAAAAAAAAAAAEyw7AAAAAR8fAAAAAA5EPhoAAAAAAAAAAAAAABAoOAAAAAAdHwAAAAAKQDoUAAAAAAAAAAAAAAAOJjQAAAAAGx8AAAAAC0E9GAAAAAAAAAAAAAAAESg0AAAAAB0fAAAAAAtAOxUAAAAAAAAAAAAAABYtOAAAAAAfIQAAAAALQDsXAAAAAAAAAAAAAAIeMzwAAAAAIyUAAAAAD0REJwcAAAAAAAAAAAAOJjlAAAAAACUnAAAAABpRUDw3NzY0MzU8NiMXHTFCRwAAAActMQIAAAAeVFZKTlJSTUdGSj8mGCI2RksAAAALMzcKAAAAHU5XUE5HPCweGhwWBQIhNUZMAAAAEDc7DgAAAA86QTctKCEYCgAAAAAAGC1ASgEAABI2OAsAAAAACQ0JAwAAAAAAAAAAAAwlMzYAAAAbMCsFAAAAAAAAAAAAAAAAAAAAAAAAFB0WAAAAGB8VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "로": "AwMCAgICAgICAwMDAwMDAwMDAwMDAwMDAwICAgkJCQgICAgICAgICAgICAgICAkICAgICAgIBwcDBAMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAQEBAQEAAAAAAAAAAAABAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQkODw4NCwkIBwYGBQQEBAYICgsNCwYCAAAAABYtPUJDQT89Ozo6Ojk4ODk6PT9APjckEQUAAAoXLz5ERURCPz49PT08PDs8PkFETlRONhkJAAATBAcJCgsJBwUEAwQEBAMDAwUIDSpISzUXBgAAEQAAAAAAAAAAAAAAAAAAAAAAAAIcQUgyFgUAABAAAAAAAAAAAAAAAAAAAAAAAAABFTpDLBMDAAAOAAAAAAAAAAAAAAAAAAAAAAAAARU2PicRAgAADA4bKzIyLy0qKCcnKCgnJyksMDI7QzwjEAEAAAsUKTk6MSkmIh8eHh8fHh4gIyYpKioiEAgAAAAJFiw2KxUFAgAAAAAAAAAAAAABAwQFBQIAAAAACRkxNiMLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAkbNTYfCQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJHDc7KQ4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAChs4R0QzKSgoJycoKSkpKiosLzIzMi4gEgUAAAoTJjIyLCclJCMjJSgoKCcmKCotLy8tHxEEAAAJBg4UFBEOCwkICxEUExEODA4RFBYXFw0IAAAACAAAAAAAAAAAAAAFBwQBAAAAAAAAAAAAAAAAAAgAAAAAAAAAAAACGCwjCwAAAAAAAAAAAAAAAAAJAAAAAAAAAAAAAx44LhAAAAAAAAAAAAAAAAAACwAAAAAAAAAAAAQhPDIUAgAAAAAAAAAAAAAAAQ0AAAAAAAAAAAAGIz40FwQAAAAAAAAAAAAAAAEQAAAAAAAAAAABDy1BOCILAAAAAAAAAAAAAAABEBwfHhwaFxYVGSg9SEM0IRYVFRcZGxwaFg8GCR1ASUlHRUNCQUFFS05NSUVBQEFDREZHQjoqEBQrOkNCQD48Ozo5Ojw+Pj07Ozo7PT4/QTsxIAkNIBkcGxkXFRQTExMTFBQUFBQUFRYXGRoXEwsCBAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "린": "AAAAAAAAAAAAAAAAAAEBAgMDBAIBAgQDAwEBAQAAAAAAAAAAAAECAQEBAgQGBgUDBAUGBwYFBQUAAAAAAAAAAQIDAwMDAQEBAQECAAECAwQEAwQFAAAAAAAAAAEBAwICAgAAAAAAAQABAgIEBAMDBAEBAQAAAAABAAEBAAEAAAAAAgIBAQMEBAQEBAMDAgAAAAAAAAAAAAAAAAAAAAAAAAAAAQICAgUEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEHBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbJBwHAAAAAAoJCAkJBgQDBAkLCgcCAAAAAAANN0I2FgAAAAs2PD4+PTk1NDY5Ozk0IgAAAAAAE0ZXSSEAAAAHMjs9Pz05NTE0OUJMSTIBAAAAABNKXVImAAAAAAAAAAAAAAAAAAAVOT0rAAAAAAAQQ1dUJQAAAAAAAAAAAAAAAAAAAi47KwAAAAAADEFUUSMAAAAAAAAAAAAAAAAAAAAoNicAAAAAAAk9TkoeAAAAAAAAAAAAAAAAAAAGLTQiAAAAAAAJO0lEFwAAAAAiJS0wKSspJSgwOUU3GgAAAAAABDhIQxYAAAAANjg4MyYlIh4gJCswIwwAAAAAAAI5TEUXAAAAADk1KhsCAAAAAAACCgQAAAAAAAADO09HFwAAAAI7LyMNAAAAAAAAAAAAAAAAAAAACTxMQxQAAAADQTYdAAAAAAAAAAAAAAAAAAAAAAk8S0QWAAAAAkM4IQgAAAAAAAAAAAAAAAAAAAAJPE5HGAAAAANENTQyJS4uKSkwOT8+OjYdBQAACT5WTBkAAAACPTIwMi4wLSssMTc5NjMuEQAAAAw+TUUVAAAAAC4oJyonIRsYFxkbGhURDAAAAAAIPEpBEQAAAAAbHB0eFwsAAAAAAAAAAAAAAAAAAzpMQA4AAAAAAAEKCgAAAAAAAAAAAAAAAAAAAAk9Tz8NAAAAAAAFFBIAAAAAAAAAAAAAAAAAAAAEMT4zCQAAAAAAEiUgAAAAAAAAAAAAAAAAAAAAACYuIwIAAAAAACM0KgMAAAAAAAAAAAAAAAAAAAAfIBMAAAAAAAAkNiwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKEA9IAQAAAAAAAAAAAAAAAAAAAAAAAAAAAoABS9MVko/OTk+P0BAQkE/PD0+RUhIQzUUAAYdAAksQ09OSkhGRklMTEtJR0pNTk9OTE1DIAAEGQAKIDE6PDo5ODc6PD08Ozk+QEE+PD0/MxsAAAYABAwWHRsaGhkYGRwdHh0cHyIiHR8gIRUJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "바": "AQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQUFBQUFBQUFBQQEBQUFBAQEBAQDAwMDAwMCAwMBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEBQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEOIBwRAwAAAAAAAwAAAAAAAAAAAAQFAAAAAAALJT8zHgcAAAAAAC4ZAAAAAAAAAA0rLxsBAAAADjFUPyEFAAAAAABHKAMAAAAAAAAZQ0ksBgAAAA00XUIfAwAAAAAARiQBAAAAAAAAE0NLKgQAAAAJMl09GQEAAAAAAEMhAAAAAAAAAA8/RyUBAAAABS1ZOBYAAAAAAABAHgAAAAAAAAANPEMhAAAAAAIpVDUTAAAAAAAAPh0AAAAAAAAADTo+HAAAAAABJU8zEgAAAAAAADwiCQAAAAAAAA03OhkAAAAAASNOMRAAAAAAAABCMB8NBAMEBw8gPzoVAAAAAAEhTC8RAAAAAAAASD01KCEhIictNUk8EgAAAAABHkowFwsDAAAAAEhAPTEqKCovNTtMPRMAAAAAABxHNiYfGA0BAAA+KRUDAAAAAAkbPDkUAAAAAAAfTUpHRzsiAwAANxoAAAAAAAAABjA1FQAAAAAAH05LSEg9IgEAADQTAAAAAAAAAAMrMRIAAAAAAB1IMx8VEQUAAAAxEAAAAAAAAAADKS8PAAAAAAEeSS8TAgAAAAAALw0AAAAAAAAAAyguDgAAAAABHkksDgAAAAAAAC4MAAAAAAAAAAIpLg8AAAAAAR5ILA0AAAAAAAAwDwAAAAAAAAADKjAQAAAAAAEfSSwNAAAAAAAANRMAAAAAAAAABC40FAAAAAABIUotDgAAAAAAADkYAAAAAAAAAAw1OBkAAAAAASRNLxAAAAAAAAA7HAEAAAAAAAMbPDwcAAAAAAMoUDMTAAAAAAAARjYtKysrLTM7QVBDHwAAAAAHLFQ2FgEAAAAAAEtCQUJBPz9BQ0ZSRSIBAAAACjBWOBkCAAAAAABJPzw2MCgkIyYwRUElBQAAAA0yVzoaBAAAAAAANiokHxgPCgoOGC0sFwIAAAAQM1g6GwUAAAAAAAgCAAAAAAAAAAAEBAAAAAAACSNBMBkGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEMIRwRBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "버": "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAwIDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwUGRsAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAARJDA1AAAAABIqMykAAAAAAAAAFig5DgAAAAAAFjJHVwUAAAAmRlBDAgAAAAAABiZBWB4AAAAAABY1TmMHAAAAIkFIPQAAAAAAAAAeOlcYAAAAAAASLEJZAAAAACE/RTsAAAAAAAAAGDZTEQAAAAAACyY/VgAAAAAgPkE2AAAAAAAAABMyUQ8AAAAAAAQhOlQAAAAAHzs9MQAAAAAAAAAQMFAPAAAAAAAAHDZPAAAAABc1OjMGAAAAAAAAES5KCQAAAAAAAB04TQAAAAASMzw4HAQAAAACDh8xRQQAAAAAAAAbNEsAAAAADzRCPzAgGR0dICUsNEAFAAAAAAAAGjNHAAAAAA83Skk7LSkrKScpKzE/EgAAAAAACiA1RQAAAAALLz0zDgAAAAAAARQqSC8dHx8eIS86REkAAAAADC03KQAAAAAAAAAHJkg2KCkqLDE4PkZJAAAAAA8zPTEAAAAAAAAACSY9HAAAAAAFGCY2RAAAAAAOMz0tAAAAAAAAAAcmRwwAAAAAAAoiOUkAAAAADjE5KAAAAAAAAAAGJUkEAAAAAAACHzhJAAAAAA8vNSUAAAAAAAAABiZGAQAAAAAAAB84RwAAAAAQMjssAAAAAAAAAAkpSQUAAAAAAAAhOkkAAAAAEzY/LwAAAAAAAAANKkgFAAAAAAAAITtKAAAAABg6QjEAAAAAAAAAEi5KCAAAAAAAACI+TAAAAAAdPkMwAAAAAAAAABw2UREAAAAAAAAlQVAAAAAAHzxDPCwkLjEyNkJLVF0WAAAAAAANL0pZAAAAACI/SURDQ0lIRkZOUldeGgAAAAAAFTVNXQMAAAAjRE9FQzwyKCEhKzdFVhwAAAAAABg1TF8HAAAADyw3KiggFBMOChIdLUEPAAAAAAAYM0leCAAAAAAAAwAAAAAAAAAAAAELAAAAAAAAFiw7RAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA0dJB8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "소": "AAACAQAAAQIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAUJAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACx4jKQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACJBSUkLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAtUltZEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKVBYWA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAACdLVFkMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApTVlZEQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL1NgWx0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAL0VTWl5BGQAAAAAAAAAAAAAAAAAAAAAAAAAAHElEQUBARjoWAAAAAAAAAAAAAAAAAAAAAAARIjhOMSIbGDpMOCcQAAAAAAAAAAAAAAAAAAEXL0RJPhUAAAAkQ0RHMQgAAAAAAAAAABgtNDQ+RkpFMRIAAAAAACA4T1BBOC8nGQAAAAAtTFhXUEY6KA0AAAAAAAAAFzBCT1JPSD4AAAAAOVNQRycIAAAAAAAAAAAAAAAAAB80PEFGAAAAAB80NSMLAAAAAAAAAAAAAAAAAAAAEx4kKAAAAAAACQcAAAAAAAAAABMaGgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABI8SUQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPOUZDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFTxHSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABo/Sk8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAaQU9UAgAAAAAAAAAAAAAAAAoKBwEAAAAAAAAALEtWVxoAAAAAAAAAAAAAAAkiLS8qJyIeGxoZHUFUWVYzGRkdHhwhIyMdDwAQNExZXVpUTkxLS0tWW1pUTEhMTkxKVllYTygJCilGUVFPSkM/Pj5CQUJDREI+OkFDQUpLSUYnCQAQICUiIBwWExESFBISExQUEg8UFhcbGxoYCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "스": "AwMDAwMDAwMDAwMDAwMCAgICAgICAgICAgICAgoKCgoKCQkKCQkJCQkJCAgICAgICAgICAgICAgEBAQEBAQEBAQDAwQDAwMDAwMDAwMDAwMDAwMDAQEBAQEBAAABAQEBAQAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAxARCwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8mKyADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMkRk47CwAAAAAAAAAAAAAAAAEAAAAAAAAAAAAELFZfSBAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAydVXUYQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMmU1tEDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAADJlJaRBEAAAAAAAAAAAAAAAAAAAAAAAAAAAAABitSWkcaAAAAAAAAAAAAAAAAAAAAAAAAAAAACipDWltQOhoAAAAAAAAAAAAAAAAAAAAAAAAAAyU5REtJRkQyGAAAAAAAAAAAAAABAAAAAAAADSY8PzkxLDBAQzYfAwAAAAAAAAAAAQAAAAADGC5CS0IuGBAZN0lLPh8MAgAAAAAAAAEBESIxO0dOTzoiDAAAARQyRlJJPzQpGQcAAAABEzBFUlVSSz0eBgAAAAABES1FUFNQSzsiBgAAASFETUlBLxwKAAAAAAAAAAAADiY4RVFMMxEAAAETKCwnHRACAAAAAAAAAAAAAAADFCIwLh4IAAABAAIDAQAAAAAAAAAAAAAAAAAAAAAAAgIAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAgIDAgICAgICAgICAgICAgICAgEAAAAAAB8jJigoKCgnJycoKCgoKCgoKCkpKSglHxYQDhI/SE1QUFBQT09PT1BPT09QUFBQUVJSTUIzIyArOEFFR0hIR0ZGRkZGRkZHR0dHR0hJS0Y5JxkYJBccHh4fHh4dHR0dHR0dHR4eHh4fICEeGA8JCA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", "트": "AgICAgICAgICAgICAgICAgICAgICAgICAgICAggICAgICAgHBwcHBwcHBwcHBwcGBwcHBwcHBwcDAwMDAwMDAwICAgICAgICAgICAgICAgICAgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACxIUEA0LCAUEBAQEBAQFBgkLDRAPDQcAAAAAACw9R0ZEQT06OTg4ODk5Ojs+QUNEPjMhAAAAAAkvQEtJR0RAPTw8PD0+Pj9BQ0ZISEI2IwAAAAAJDRISDwwKBwQDAwQFBQYHCAsOEBIQDQgAAAAAAAQIBwQCAQAAAAAAAAAAAAACBAYHBwYEAAAAAAADBwUCAAAAAAAAAAAAAAAAAAIEBQUEAwAAAAAAChEQDAkGAwEAAAEBAgMDBgkMDxAPCwQAAAAAAB8xPjw5NjIvLi4wMTIzNDc6PkFCOSkTAAAAAAIlOUQwIRsXFBMUFRcYGBkcICQnKSEUBAAAAAADJzpBFQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAytARQgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQuQ0YIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGL0VMFgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACC9HVzciHBoYGBkaHB0dHiAjJignKScaAAAAAAcrPkY8NDAsKikpKiwtLS4wMzU3ODg2LQAAAAADIjM5NzQxLisqKywuLi8wMTQ3OTo5Ni0AAAAAARIhJiUkIR4cHBweHyAgISMlKCorKycdAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB0fHx4dGxoYGBcXGBgYGBobHR4gHx4dDwsOEhpFSktKSUdGRUVFRUVFRUVGR0lJSkpJRCsgISo5P0RERENCQUBAQEBAQEBAQUJDQ0RFRD8jFxgjMxweHx4eHhwcHBwcHBwcHBwdHh4fHx8cDggJDhYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA="}, AR_SYL_W=28, AR_SYL_H=44, AR_SYL_Y=6, AR_SYL_P=28.6;
function arSylLoad(){ if(ARX.sylT) return ARX.sylT; const o={}; let U={}; try{ U=JSON.parse(localStorage.getItem('arSyl')||'{}'); }catch(e){} for(const [k,v] of Object.entries(Object.assign({},U,AR_SYL))){ const raw=Uint8Array.from(atob(v),c=>c.charCodeAt(0)); let m=0; for(const b of raw) m+=b; m/=raw.length; const t=new Float32Array(raw.length); let n=0; for(let i=0;i<raw.length;i++){ t[i]=raw[i]-m; n+=t[i]*t[i]; } o[k]={t,n:Math.sqrt(n)}; } return ARX.sylT=o; }
function arSylAt(H,T,x,y){ const W=H.W, w=AR_SYL_W, h=AR_SYL_H; if(x<0||y<0||x+w>W||y+h>H.H) return -1; const hp=H.d; let a=0,q=0,b=0; for(let j=0;j<h;j++){ const ro=(y+j)*W+x, to=j*w; for(let i=0;i<w;i++){ const v=hp[ro+i]; a+=v; q+=v*v; b+=v*T.t[to+i]; } } const n=w*h, va=q-a*a/n; return va>1e-6&&T.n>0?b/(Math.sqrt(va)*T.n):-1; }
function arSylCell(H,i,ch,C){ const k=i+'|'+ch; if(k in C) return C[k]; const T=arSylLoad()[ch], x=Math.round(H.x0+i*AR_SYL_P)-1; let b=-1; for(let dx=-3;dx<=3;dx++) for(let dy=-2;dy<=2;dy++){ const v=arSylAt(H,T,x+dx,AR_SYL_Y+dy); if(v>b) b=v; } return C[k]=b; }
function arSylBand(H,x){ x=Math.round(x); let s=0; for(let j=6;j<50&&j<H.H;j++) for(let i=Math.max(0,x);i<x+20&&i<H.W;i++) s+=H.d[j*H.W+i]; return s; }
function arSylScore(H,name,C){ const L=arSylLoad(), ch=[...name]; if(!ch.length||ch.some(c=>!L[c])) return null; let mn=1, mg=1, ce=1e18;
  for(let i=0;i<ch.length;i++){ const s=arSylCell(H,i,ch[i],C); if(s<mn) mn=s; if(mn<.85) return {mn,mg:-1,tail:0}; for(const u in L){ if(u===ch[i]) continue; const d=s-arSylCell(H,i,u,C); if(d<mg) mg=d; if(mg<.04) return {mn,mg,tail:0}; } ce=Math.min(ce,arSylBand(H,H.x0+i*AR_SYL_P)); }
  const tail=arSylBand(H,H.x0+ch.length*AR_SYL_P)/Math.max(ce,1); return {mn,mg,tail}; }
function arNameSylTick(src,sw,sh,r,now){ if(ARX.cfg.nameSyl===false) return null; const t0=performance.now(), H=arNameHp(src,sw,sh,r,2); ARX.lastHp2=H; if(H.E<40||H.x0<0) return null; const C={}, sc=[], ok=[];
  for(const c of S.characters){ const q=arSylScore(H,c.name,C); if(!q) continue; sc.push([c.id,+q.mn.toFixed(3),+q.mg.toFixed(3),+q.tail.toFixed(2)]); if(q.mn>=.85&&q.mg>=.04&&q.tail<=.25) ok.push(c.id); }
  ARX.nSylSc=sc.sort((a,b)=>b[1]-a[1]).slice(0,3); ARX.nSylMs=performance.now()-t0; if(ok.length!==1) return null; const cid=ok[0]; ARX.nameOk=true; ARX.cidT=now; ARX.unkName=0; ARX.nOther=[]; ARX.nameSrc='음절';
  arCidPut(cid,now,'음절'); return {cid,hp:null,x1:-1}; }
/* t622: OCR 정확 일치로 확정된 이름 → 그 화면(k=2 고역)에서 음절 칸을 잘라 음절 템플릿에 추가(localStorage 'arSyl', 서버 호출 없음).
   깨끗하게 잘릴 때만: ① 이름 전부 한글 ② x0 있음, 잉크 끝(x1)이 글자 수×칸 간격과 맞음 ③ 칸마다 잉크 있고 마지막 칸 뒤는 빔 ④ 이미 아는 음절 칸은 기존 템플릿 NCC ≥ .85(정렬 확인)
   ⑤ 새 음절이 다른 아는 음절과 NCC ≥ .9 로 닮으면 그 음절은 저장 안 함(스/소 구분 유지) ⑥ 같은 이름 OCR 확정 2번, 두 번의 잘라낸 칸이 서로 NCC ≥ .9 일 때만 저장. 인식 판정 조건(.85/.04/꼬리/유일)은 그대로 */
function arSylCut(H,i){ const w=AR_SYL_W,h=AR_SYL_H,x=Math.round(H.x0+i*AR_SYL_P)-1,y=AR_SYL_Y; if(x<0||x+w>H.W||y+h>H.H) return null; const raw=new Uint8Array(w*h); for(let j=0;j<h;j++) for(let k=0;k<w;k++) raw[j*w+k]=H.d[(y+j)*H.W+x+k]; return raw; }
function arRawNcc(a,b){ let ma=0,mb=0; for(let i=0;i<a.length;i++){ ma+=a[i]; mb+=b[i]; } ma/=a.length; mb/=b.length; let s=0,qa=0,qb=0; for(let i=0;i<a.length;i++){ const u=a[i]-ma,v=b[i]-mb; s+=u*v; qa+=u*u; qb+=v*v; } return qa>0&&qb>0?s/Math.sqrt(qa*qb):-1; }
function arSylLearn(cid){ if(ARX.cfg.nameSyl===false) return; const H=ARX.nOcrHp2, c=S.characters.find(x=>x.id===cid); if(!H||!c||H.x0<0||H.E<40) return; const ch=[...c.name], n=ch.length; if(!n||ch.some(x=>!/[가-힣]/.test(x))) return;
  const L=arSylLoad(), nw=ch.filter(x=>!L[x]); if(!nw.length) return;
  const end=H.x0+n*AR_SYL_P; if(H.x1<end-AR_SYL_P*.6||H.x1>end+2) return; /* 폭(글자 수) 불일치 */
  let ce=1e18,cm=0; for(let i=0;i<n;i++){ const e=arSylBand(H,H.x0+i*AR_SYL_P); ce=Math.min(ce,e); cm=Math.max(cm,e); } if(ce<=0||ce<cm*.4||arSylBand(H,end)/ce>.25) return; /* 흐린 칸(이펙트에 가린 글자) / 빈 칸 / 뒤에 글자 더 있음 */
  const C={}; for(let i=0;i<n;i++) if(L[ch[i]]&&arSylCell(H,i,ch[i],C)<.85) return; /* 아는 음절로 정렬 확인 */
  const cut={}; for(let i=0;i<n;i++){ if(L[ch[i]]) continue; const r=arSylCut(H,i); if(!r) return; cut[i+'|'+ch[i]]=r; }
  const P=ARX.sylPend; if(!P||P.name!==c.name){ ARX.sylPend={name:c.name,cut}; return; } ARX.sylPend=null;
  let U={}; try{ U=JSON.parse(localStorage.getItem('arSyl')||'{}'); }catch(e){} const got=[];
  for(const [k,r] of Object.entries(cut)){ const u=k.split('|')[1]; if(U[u]||AR_SYL[u]) continue; const q=P.cut[k]; if(!q||arRawNcc(q,r)<.9) continue; const avg=new Uint8Array(r.length); for(let i=0;i<r.length;i++) avg[i]=(r[i]+q[i]+1)>>1;
    let clash=false; for(const v of Object.values(L)){ /* v.t 는 평균 뺀 값 */ let s=0,qa=0,am=0; for(let i=0;i<avg.length;i++) am+=avg[i]; am/=avg.length; for(let i=0;i<avg.length;i++){ const a=avg[i]-am; s+=a*v.t[i]; qa+=a*a; } if(qa>0&&v.n>0&&s/(Math.sqrt(qa)*v.n)>=.9){ clash=true; break; } } if(clash) continue;
    let b=''; for(const x of avg) b+=String.fromCharCode(x); U[u]=btoa(b); got.push(u); }
  if(!got.length) return; try{ localStorage.setItem('arSyl',JSON.stringify(U)); }catch(e){ return; } ARX.sylT=null; arLog(`음절 학습: ${got.join(' ')} (${c.name})`); }
function arNameTplTick(src,sw,sh,r,now){ if(ARX.cfg.nameTpl!==true) return null; /* t583: 오인식 0 조건 — 실게임 측정에서 OCR 오독(트딕이→드딕이)을 학습해 오인식을 늘려 기본 끔 */ const H=arNameHp(src,sw,sh,r); ARX.nTplT=now; if(H.E<40) return {blank:true,hp:H,x1:H.x1}; const L=arNtLoad(), sc=[];
  for(const c of S.characters){ const T=L[c.name]; if(!T) continue; const m=arNcc1(H.d,T,40,150); sc.push([H.x0>=0&&Math.abs(m.x-(H.x0-1))>3?-1:m.sc,c.id]); } /* b375: 이름 시작(x0)에 맞을 때만 — '터래플' 틀이 '2터래플' 화면의 '터' 자리에 맞던 것 막음 */
  sc.sort((a,b)=>b[0]-a[0]); ARX.nTplSc=sc.slice(0,3).map(x=>[x[1],+x[0].toFixed(3)]); const ok=sc.length&&sc[0][0]>=.88&&(sc.length<2||sc[0][0]-sc[1][0]>=.08);
  if(ok){ const cid=sc[0][1]; ARX.nameOk=true; ARX.cidT=now; ARX.unkName=0; ARX.nOther=[]; ARX.nameSrc='이미지'; arCidPut(cid,now,'이미지'); return {cid,hp:H,x1:H.x1}; }
  return {hp:H,x1:H.x1}; }
function arNtLearn(cid){ if(ARX.cfg.nameTpl!==true) return; const H=ARX.nOcrHp, c=S.characters.find(x=>x.id===cid); if(!H||!c) return; const T=arNtMake(H); if(!T) return; const L=arNtLoad(); if(L[c.name]) return;
  for(const [k,o] of Object.entries(L)) if(k!==c.name&&S.characters.some(x=>x.name===k)&&arNcc1(H.d,o,40,150).sc>=.8) return; /* 다른 캐릭터 템플릿과 닮았으면 저장 안 함 */
  const P=ARX.ntPend; if(P&&P.name===c.name&&arNcc1(H.d,P.T,40,150).sc>=.95){ if(++P.n>=3){ L[c.name]=P.T; ARX.ntPend=null; arNtSave(); arLog(`닉네임 이미지 학습: ${c.name}`); } } else ARX.ntPend={name:c.name,T,n:1}; } /* OCR 정확 일치 3번(같은 화면)일 때만 학습 — 트딕이 화면을 OCR 이 가끔 '드딕이'로 읽어 다른 캐릭터로 학습되는 것 방지 */
/* t551/t552: 상태바 OCR 결과 처리 — 목록 캐릭터면 대상, 이름은 읽혔는데 목록에 없으면 '-', 못 읽으면(검은 화면 등) 직전 유지 */
/* t583: 오인식 0 — 실게임 OCR 은 '트딕이' 화면을 '드딕이'로 더 자주 읽음(base: 드 19회 / 트 13회). 그래서 한글 이름은
   ① 최근 6번 읽기 중 정확히 3번 이상 ② 그 사이에 헷갈리는 짝(거센↔예사소리·받침·ㅇ↔ㄴ 만 다른 다른 글자열: 트딕이↔드딕이)이 한 번도 안 읽혔을 때만 채택.
   짝이 읽혔으면 지금 그 이름이 떠 있어도 '-' 로 (확실하지 않으면 안 띄움) */
function arNameAmb(cid){ const c=S.characters.find(x=>x.id===cid); if(!c) return 0; const X=c.name.replace(/[^가-힣]/g,''); if(X.length<2) return 0; const H=ARX.nHist||[], lx=arLoose(X);
  const jx=arJamo(X); if(H.some(t=>{ if(!t||t===X||t.length!==X.length) return false; const dl=arLev(arLoose(t),lx); return dl<=1&&arLev(arJamo(t),jx)>dl; })) return 2; /* 헷갈리는 짝 글자(트↔드 등)가 섞여 읽힘 */
  return H.filter(t=>t===X).length>=3?0:1; } /* 실게임 OCR 기록 시뮬레이션: 2번이면 오인식 1건, 3번이면 0건 */
/* t584: 닉네임 음절 투표 — 실게임 OCR 은 거센소리를 예사소리로 자주 읽지만(트 화면 → 드 40%) 반대는 없음(드 화면 54장×배율 3: 트 0번).
   그래서 최근 10번 읽기 중 목록 이름과 같은 꼴(arLoose, ㅁ↔ㅇ 첫소리 무시)인 읽기 ≥3번을 음절마다 투표:
   거센/예사 자리 = 거센 비율 ≥.3 이면 거센, ≤.2 면 예사(딕→틱 헛읽기 ~8%), 사이는 미정 / 나머지(받침·ㅇ↔ㄴ) = 목록 글자가 다수.
   모든 음절이 목록 이름과 맞을 때만 그 캐릭터(둘 이상이면 없음). 다수 읽기가 확실히 다르면 no(지금 캐릭터 해제). */
const AR_ASP={'\u1110':'\u1103','\u110F':'\u1100','\u1111':'\u1107','\u110E':'\u110C'};
function arSyl(ch){ const c=ch.charCodeAt(0)-0xAC00; return c>=0&&c<11172?[Math.floor(c/588),Math.floor(c%588/28),c%28]:null; }
function arNameVote(){ const H=(ARX.nHist||[]).filter(Boolean), ok=[], no=[]; const ASP={16:3,15:0,17:7,14:12}; const pl=j=>ASP[j]??j;
  for(const c of S.characters){ const X=c.name.replace(/[^가-힣]/g,''); if(X.length<2||/[A-Za-z]/.test(c.name)) continue; const xs=[...X].map(arSyl);
    const R=H.filter(t=>t.length===X.length&&[...t].every((ch,i)=>{ const s=arSyl(ch), x=xs[i]; return s&&s[1]===x[1]&&(pl(s[0])===pl(x[0])||[s[0],x[0]].every(j=>j===11||j===6)||[s[0],x[0]].every(j=>j===11||j===2)); }));
    if(R.length<3) continue; let good=true, bad=false; const lx=arLoose(X), O=H.filter(t=>!R.includes(t)&&t.length===X.length&&arLev(arLoose(t),lx)<=1).length; if(O*2>=R.length) good=false; /* 다른 꼴(ㄴ↔ㄷ 등)로 읽힌 게 절반 이상이면 미정 */
    xs.forEach((x,i)=>{ const S2=R.map(t=>arSyl(t[i]));
      if(x[0] in ASP||Object.values(ASP).includes(x[0])){ const pr=S2.filter(s=>pl(s[0])===pl(x[0])), ra=pr.filter(s=>s[0] in ASP).length/Math.max(1,pr.length);
        if(x[0] in ASP){ if(ra<.3){ good=false; if(ra<.05&&pr.length>=4) bad=true; } } else if(ra>.2){ good=false; if(ra>=.5) bad=true; } }
      else { const sup=S2.filter(s=>s[0]===x[0]).length, mm=S2.filter(s=>s[0]!==x[0]&&!(s[0]===6&&x[0]===11)&&!(s[0]===11&&x[0]===6)).length; if(sup<=mm){ good=false; if(mm>=3&&!sup) bad=true; } }
      const js=S2.filter(s=>s[2]===x[2]).length; if(js*2<=S2.length){ good=false; if(!js&&S2.length>=4) bad=true; } });
    if(!R.some(t=>t===X)&&!xs.some((x,i)=>x[0] in ASP)) good=false; /* 정확히 한 번은 읽혀야 (거센소리 이름은 투표로 충분) */
    if(good) ok.push(c.id); else if(bad) no.push(c.id); }
  return {cid:ok.length===1?ok[0]:'', no}; }
/* t586: 실플레이에서 캐릭터가 늘 '-' 였던 원인 — ① 실게임 OCR 은 이 글꼴의 ㅌ 을 대부분 ㄷ 으로, 이 를 미·니·비 로 읽어 '정확히 같음'·옛 음절 투표(≥3 같은 꼴)가 거의 안 맞음(측정 13%)
   ② 밝은 배경 프레임은 트 → 드 가 거의 100% 라 옛 투표가 목록의 '드딕이' 를 골라 오인식 ③ kor 모델은 영문 이름을 못 읽음(Drcancel 0%).
   새 규칙(음절마다): 첫소리 묶음(ㄷㅌㄹ / ㄱㅋ / ㅇㅁㄴㅂㅍ / ㅈㅊ) 같고 모음 같음 = 맞는 읽기(받침 무시, 모음 1자 틀림 허용) · 받침·첫소리 묶음까지 같은 '강한 읽기' ≥1.
   최근 읽기 중 맞는 읽기 ≥3 이고 다른 목록 이름과 겹치면 없음. 거센소리(ㅌ 등) 자리는 거센 읽기 ≥1 필요(실측: ㄷ 화면이 ㅌ 으로 읽힌 적 0번) ·
   예사소리 자리는 최근 20번 중 거센 읽기가 하나라도 있으면 없음(그 화면은 ㅌ 일 수 있음). */
const AR_ICL={16:3,5:3,15:0,6:11,2:11,7:11,17:11,18:11,14:12} /* b348: ㅎ(18)도 ㅇ 묶음 — 실화면 '홀' 을 올·몰 로 읽음 */, AR_ASPI={16:1,15:1,17:1,14:1};
function arSylM(t,X,w){ if(t.length!==X.length) return 0; let vm=0, im=0, strong=1; for(let i=0;i<X.length;i++){ const s=arSyl(t[i]), x=arSyl(X[i]); if(!s||!x) return 0; const ic=j=>AR_ICL[j]??j; if(ic(s[0])!==ic(x[0])){ if(X.length<5||++im>(X.length>=6?2:1)) return 0; } /* b351: 5글자 이상은 첫소리 1자 틀림. b452: 6글자 이상은 2자(마을 돌에 '컵'이 '험'·'홀'이 '들'로 같이 깨짐) */ if(s[1]!==x[1]&&!(w&&x[1]===13&&s[1]===8&&x[2]&&s[2]===x[2])){ if(++vm>(X.length>=6?2:1)) return 0; strong=0; } /* b452: 6글자 이상은 모음 2자 틀림 허용(마을 고해상 외곽에서 '웨'를 '워'로 읽음). 5글자 이하·첫소리 규칙은 그대로 */ /* b410 (t693): 실화면 받침 있는 ㅜ(웃)를 ㅗ(못·옷)로 읽음(p16 4.2초 동안 웃 1번) — 받침까지 같을 때 화면 ㅜ↔읽기 ㅗ 는 같은 모음 (w: 이름 투표에서 같은 꼴 짝 이름이 목록에 없을 때만) */ if(s[2]!==x[2]) strong=0; } return strong?2:1; }
function arNameVote2(){ const NH=ARX.nHist||[], NL=ARX.nLead||[], off=NH.length-NL.length, AL=NH.map((t,i)=>({t,l:i-off>=0?NL[i-off]:null})).filter(x=>x.t), A=AL.map(x=>x.t), H=A.slice(-10), HL=AL.slice(-10), ok=[], no=[];
  for(const c of S.characters){ const X=c.name.replace(/[^가-힣]/g,''); if(X.length<2||/[A-Za-z]/.test(c.name)||/[0-9]/.test(c.name.replace(/^[^가-힣]+/,''))) continue; const pw=!S.characters.some(d=>{ if(d===c) return false; const Y=d.name.replace(/[^가-힣]/g,''); return Y.length===X.length&&arSylM(Y,X,1); }), R=H.filter(t=>arSylM(t,X,pw)), st=R.filter(t=>arSylM(t,X,pw)===2).length; /* b410 */
    /* b375: 앞 기호 이름(2터래플) = 맞는 읽기 중 앞 기호 읽힘이 절반 이상(≥2), 같은 한글 꼴 '앞 기호 없는' 짝이 목록에 있으면 그 짝은 앞 기호 읽힘 20% 이하일 때만 */
    { const ld=arLeadName(c.name), RL=HL.filter(x=>arSylM(x.t,X)), kn=RL.filter(x=>x.l!==null), yes=kn.filter(x=>x.l).length, pair=S.characters.some(d=>d!==c&&arLeadName(d.name)!==ld&&(()=>{ const Y=d.name.replace(/[^가-힣]/g,''); return Y.length===X.length&&arSylM(Y,X); })());
      if(ld&&!(yes>=2&&yes*2>=kn.length)){ if(kn.length>=4&&!yes) no.push(c.id); continue; }
      if(!ld&&pair&&yes>kn.length*.2){ if(kn.length>=4&&yes*2>=kn.length) no.push(c.id); continue; } }
    const sylAll=!st&&[...X].every((ch,i)=>{ const x=arSyl(ch); return R.some(t=>{ const y=arSyl(t[i]); return y&&(AR_ICL[y[0]]??y[0])===(AR_ICL[x[0]]??x[0])&&y[1]===x[1]&&y[2]===x[2]; }); }); /* b428 (t564u·t566u): 일반화 — '강한 읽기'를 한 번의 읽기가 아니라 음절마다 봄. 실영상 x03~x08 '랑트킹'을 람르킴·랑르킴·람르킹(받침이 자리마다 번갈아 틀림)으로만 읽어 한 번도 전부 맞는 읽기가 없었음 → 맞는 읽기 ≥3 이고 이름의 모든 음절이 어느 읽기에서든 받침까지 맞게 한 번 이상 나오면 강한 읽기와 같게 봄. 림강몬망 읽기로 릴캉혼망(릴 음절이 한 번도 안 나옴)은 여전히 안 됨 */
    if(R.length<3||(!st&&!sylAll&&X.length<5)){ if(H.length>=6&&!R.length) no.push(c.id); continue; } /* b452: 5글자 이상은 약한 읽기 ≥3 으로도 확정(마을 돌 위 '홀드유웨이컵'을 '들드유웨미컵'으로만 읽음 — 홀의 ㅗ 가 한 번도 안 나와 강한 읽기·음절완전이 영원히 실패). 짧은 이름·드 규칙은 그대로. b421: 4글자 이하는 강한 읽기 또는 음절완전 유지 */
    let good=true; [...X].forEach((ch,i)=>{ const x=arSyl(ch); if(!(x[0] in AR_ICL)&&!Object.values(AR_ICL).includes(x[0])) return; const asp=t=>{ const s=arSyl(t[i]); return s&&AR_ASPI[s[0]]; };
      if(AR_ASPI[x[0]]){ const noPair=!S.characters.some(d=>{ if(d===c) return false; const Y=d.name.replace(/[^가-힣]/g,''); return Y!==X&&Y.length===X.length&&arSylM(Y,X); }); /* b428: 한글이 똑같은 짝(2터래플·터래플)은 거센소리가 아니라 앞 기호로 가름(b375 위 규칙) → 거센소리 짝으로 치지 않음 */ const kEx=x[0]===15&&X.length>=4&&noPair, tEx=x[0]===16&&X.length>=3&&noPair&&R.some(tt=>{ const s=arSyl(tt[i]); return s&&s[0]===5; }); if(!R.some(asp)&&!kEx&&!tEx) good=false; /* b409 (t692): 실화면 '콜더쇼츠'의 콜을 골·폴·갈로만 읽음(p10 4.9초 동안 콜 0번) — ㄱ↔ㅋ 은 양쪽으로 헛읽어(겟→켓) 거센 읽기가 증거가 못 됨. ㅋ 자리·4글자 이상·같은 꼴 짝 이름이 목록에 없을 때만 거센 읽기 없이 인정 */ /* b417 (t538u): 실화면 '2터래플'의 터를 러로만 읽음(v1 15초 동안 터 0번). ㅌ↔ㄹ 은 AR_ICL 같은 묶음. ㅌ 자리·3글자 이상·ㄹ 읽기·같은 꼴 짝 이름이 없을 때만 거센 읽기 없이 인정. 드딕이→트딕이(ㄷ 읽기)는 기존대로 거센 읽기 필요 */ } else if(x[0]===3||x[0]===0||x[0]===12||x[0]===7){ const M=A.slice(-20).filter(t=>arSylM(t,X,pw)); if(M.filter(asp).length>=Math.max(1,M.length*(x[0]===0?.8:.2))) good=false; /* t602: 실영상 '겟로스트로바' — 화면 겟 을 켓 으로 ~50% 읽음(ㄱ→ㅋ 헛읽기는 흔함, ㄷ→ㅌ 은 0번) → ㄱ 자리는 거센 읽기 80% 이상일 때만 미정 */ /* 딕→틱 헛읽기(~8%)는 허용 */ } });
    if(good&&X.length<=3&&[...X].some(ch=>{ const x=arSyl(ch); return x&&x[0]===3&&x[1]===18; })) good=false; /* b351: 4글자 이상 이름은 '트' 짝 이름이 목록 밖에 있을 일이 사실상 없어 허용(홀드유웨이컵 실화면 = 들드유웨미컵·돌드유웨미컵 읽기로 확정). 짝 이름이 목록에 있으면 아래 규칙이 막음 */ /* t586: 실측 v06 — 진짜 '트' 화면을 18번 중 15번 '드', '트'는 0번 → '드' 글자가 든 이름은 OCR 로 정하지 않음 (오인식 0) */
    if(good&&S.characters.some(d=>{ if(d===c) return false; const Y=d.name.replace(/[^가-힣]/g,''); if(Y.length!==X.length||!arSylM(Y,X)) return false; return [...X].some((ch,i)=>{ const x=arSyl(ch), y=arSyl(Y[i]); return !AR_ASPI[x[0]]&&AR_ASPI[y[0]]&&(AR_ICL[y[0]]??y[0])===x[0]; }); })) good=false; /* 실측: 밝은 배경에선 진짜 ㅌ 화면이 20번 연속 ㄷ 으로 읽힘 → 거센소리 짝(트딕이)이 목록에 있으면 예사소리 이름(드딕이)은 OCR 로 정하지 않음 */
    if(good) ok.push(c.id); }
  return {cid:ok.length===1?ok[0]:'', no}; }
/* t586: 영문 — eng 모델 읽기에서 'Lv.NNN' 뒤 영문 토큰. 목록 이름과 대소문자 무시 '정확히' 같은 읽기 ≥2 이고 다른 영문 목록 이름은 0번일 때만 (Drcancel↔Drcance1↔Dreancel 처럼 l/1, c/e 헷갈리는 짝도 안전) */
function arLatEq(tok,name,key){ const a=key(tok),b=key(name); if(a===b) return 1; return b.length>=5&&Math.abs(a.length-b.length)<=1&&arLev(a,b)<=1?1:0; } /* b418: 기존 arLev. 5글자 이상만 1글자 OCR 오독 허용(zetkina↔zetking). 짧은 이름은 기존처럼 정확 일치 */
function arLatVote(){ const H=(ARX.eHist||[]).filter(Boolean).slice(-8), L=S.characters.filter(c=>/^[A-Za-z0-9]{2,}$/.test(c.name)); if(!L.length) return {cid:'',no:[]};
  const key=x=>x.toLowerCase().replace(/^[d0]/,'o').replace(/rn/g,'m').replace(/[1|!iI]/g,'l').replace(/0/g,'o').replace(/e/g,'c'), cnt=L.map(c=>H.filter(t=>arLatEq(t,c.name,key)).length), ok=L.filter((c,i)=>cnt[i]>=2&&cnt[i]*2>=H.length&&cnt.every((n,j)=>j===i||!n)&&!L.some(d=>d!==c&&(key(d.name)===key(c.name)||(c.name.length>=5&&arLev(key(d.name),key(c.name))<=1)))); /* t586: 비교는 혼동키로. 헷갈리는 짝이 목록에 같이 있으면 정하지 않음. b418: 1글자 차 짝도 동일 */
  return {cid:ok.length===1?ok[0].id:'', no:H.length>=6?L.filter((c,i)=>!cnt[i]).map(c=>c.id):[]}; }
/* t603: 실영상(겟로스트로바) — 밝은 배경·이펙트에서 OCR 이 연속으로 엉뚱하게 읽어 확정된 캐릭터를 지움(B 영상 46%) → 확정 때의 이름 칸 그림(96x12)과 지금 그림이 같으면 같은 캐릭터로 유지.
   진짜로 캐릭터가 바뀌면 이름 칸 글자 픽셀이 달라짐(다른 이름) → 그때만 OCR 판정대로 비움. 새 캐릭터로 정하는 건 여전히 OCR 투표만 (오인식 0 유지) */
function arNameSame(){ const a=ARX.cidImg, b=ARX.nprev; if(!a||!b||a.length!==b.length) return false; let x=0,n=0; for(let i=0;i<a.length;i+=4){ const da=(a[i]+a[i+1]+a[i+2])/3, db=(b[i]+b[i+1]+b[i+2])/3; if(da>140||db>140){ n++; if(Math.abs(da-db)>60) x++; } } return n>=20&&x/n<.25; }
/* b351 (t657): 로그인 세션 동안 캐릭터 고정 — 한 번 인식되면(음절·OCR·이미지·직접) ARX.nLock 에 묶고, 순간적인 OCR 실패·이펙트·UI 숨김으로는 절대 안 풀림.
   ① 다른 '목록' 캐릭터가 3번 이상, 2초 넘게 이어서 확정될 때만 바꿈(arCidPut)
   ② '-' 로 비우는 건 강한 증거만(arCidDrop): 고정 뒤 검은 화면(로그아웃·캐릭터 선택·채널 이동 로딩)이 1.5초 이상 있었고, 그 뒤 다른 이름이 4번·3초 넘게 확실히 읽힘.
      검은 화면 뒤 같은 이름(음절/OCR)이 다시 맞으면 증거 초기화. 메소 저장도 이 고정 캐릭터 기준(arMesoNow). */
function arCidPut(cid,now,src){ const L=ARX.nLock; ARX.nDrop=null; ARX.nOkCid=cid; /* b436: 화면에서 방금 읽힌 캐릭터 (det.cid 는 전환 확인 중이면 예전 값) */
  if(!ARX.det.cid||!L||L.cid===cid||!S.characters.some(c=>c.id===L.cid)){ if(L&&L.cid===cid){ L.seen=now; ARX.nSw=null; } if(cid!==ARX.det.cid){ ARX.det.cid=cid; ARX.nameMs=now-(ARX.nChgT||now); ARX.nLock={cid,t:now,seen:now,src}; ARX.nSw=null; arLivePaint(); } else if(!L||L.cid!==cid) ARX.nLock={cid,t:now,seen:now,src}; return true; }
  const w=ARX.nSw; if(!w||w.cid!==cid) ARX.nSw={cid,n:1,t0:now}; else { w.n++; if(w.n>=3&&now-w.t0>=2000){ ARX.det.cid=cid; ARX.nLock={cid,t:now,seen:now,src}; ARX.nSw=null; ARX.nameMs=now-w.t0; arLog(`캐릭터 바뀜(${src} ${w.n}번 확인)`); arLivePaint(); return true; } }
  ARX.cidT=L.seen; return false; }
function arCidDrop(now,why){ if(!ARX.det.cid) return; const L=ARX.nLock; if(!L){ ARX.det.cid=''; ARX.nameOk=false; arLivePaint(); return; }
  const blk=ARX.blackEnd&&ARX.blackEnd>(L.seen||0)&&ARX.blackLen>=1500; if(!blk){ ARX.nDrop=null; return; }
  const d=ARX.nDrop; if(!d) { ARX.nDrop={n:1,t0:now,why}; return; } d.n++; if(d.n>=4&&now-d.t0>=3000){ arLog(`캐릭터 해제: 검은 화면 ${(ARX.blackLen/1000).toFixed(1)}초 뒤 다른 이름 ${d.n}번`); ARX.det.cid=''; ARX.nLock=null; ARX.nDrop=null; ARX.nameOk=false; arLivePaint(); } }
function arBlackTick(src,now){ const c=ARX.bkc||(ARX.bkc=document.createElement('canvas')); c.width=32; c.height=18; const g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(src,0,0,32,18); const d=g.getImageData(0,0,32,18).data; let s=0; for(let i=0;i<d.length;i+=4) s+=d[i]+d[i+1]+d[i+2]; const dark=s/(32*18*3)<14;
  if(dark){ if(!ARX.blackT0) ARX.blackT0=now; arNameReset(now,'검은 화면'); /* b436: 캐릭터 전환 신호 */ } else if(ARX.blackT0){ const len=now-ARX.blackT0; ARX.blackT0=0; if(len>=1500){ ARX.blackEnd=now; ARX.blackLen=len; } } }
function arNameRes(t,eng){ ARX.nameText=t; const n2=Date.now(); ARX.nRes=(ARX.nRes||0)+1; let cid='';
  if(eng){ const toks=String(t||'').split(/\s+/).map(x=>x.replace(/[^A-Za-z0-9]/g,'').toLowerCase()).filter(x=>x.length>=3&&!/^l?v\d*$/.test(x)&&!/^\d+$/.test(x)); ARX.nameRead=''; (ARX.eHist=ARX.eHist||[]).push(toks.reduce((a,x)=>x.length>a.length?x:a,'')); if(ARX.eHist.length>8) ARX.eHist.shift(); }
  else { arDetectChar(t); (ARX.nHist=ARX.nHist||[]).push(ARX.nameRead||''); if(ARX.nHist.length>20) ARX.nHist.shift(); (ARX.nLead=ARX.nLead||[]).push(ARX.nameRead?!!ARX.nameLead:null); if(ARX.nLead.length>20) ARX.nLead.shift(); } /* b375: 읽기마다 앞 기호 유무(뒤쪽 정렬로 nHist 와 짝) */
  { const v=arNameVote2(), e=arLatVote(); cid=v.cid&&e.cid&&v.cid!==e.cid?'':(v.cid||e.cid); const no=[...v.no,...e.no]; if(!cid&&ARX.det.cid&&no.includes(ARX.det.cid)&&!arNameSame()) arCidDrop(n2,'vote'); }
  if(cid){ ARX.cidImg=ARX.nprev?Uint8ClampedArray.from(ARX.nprev):null; ARX.nameOk=true; ARX.cidT=n2; ARX.unkName=0; ARX.nOther=[]; ARX.nameSrc='OCR'; try{ arNtLearn(cid); }catch(e){} try{ arSylLearn(cid); }catch(e){} arCidPut(cid,n2,'OCR'); return; }
  if(ARX.nLock&&ARX.nLock.cid){ const Lc=S.characters.find(x=>x.id===ARX.nLock.cid), H=Lc?Lc.name.replace(/[^가-힣]/g,''):'', tok=ARX.nameRead||''; if(H&&tok&&arSylM(tok,H,1)) ARX.nameOk=true; } /* b459: 잠긴 닉과 음절이 가까우면(이/미·비/바 등) 확정 유지 */
  /* t574/t576: 목록과 정확히 같은 이름 → 그 캐릭터. 아니면 '다른 닉네임이 확실히 읽혔을 때만' '-' : ① 'Lv.NNN 이름' 꼴로 읽힘 ② 연속 두 번 비슷하게 읽힌 한글 이름이 지금 캐릭터 이름과 확실히 다름.
     검은 화면·잡음·한 번만 이상하게 읽힘 → 지금 캐릭터 유지 (근사 매칭으로 다른 캐릭터를 고르는 일은 없음) */
  const tok=ARX.nameRead||'', cur=S.characters.find(x=>x.id===ARX.det.cid), curH=cur?cur.name.replace(/[^가-힣]/g,''):'';
  const differs=tok.length>=2&&(!curH||arSimJ(tok,curH)<.5)&&!(curH&&tok.includes(curH)), hist=(ARX.nOther||[]).slice(-5); ARX.nOther=[...hist,differs?tok:null];
  const sure=differs&&(arUnkName(t)||hist.some(h=>h&&arSimJ(tok,h)>=.6)); /* 최근 6번(약 1.2초) 중 2번 비슷하게 읽힘 — 배율 3·4·2 를 돌아가며 읽어서 연속이 아닐 수 있음 */
  if(sure&&(ARX.nChgT||0)>(ARX.cidT||0)&&!arNameSame()){ if(ARX.det.cid) arCidDrop(n2,'other'); if(!ARX.det.cid) ARX.unkName=1; } }
/* b296: 미니맵 제목 감시 — 0.2초마다 작게 떠서 바뀌면 바로 OCR (예전: 3초마다 + 바닥 찾기 끝난 뒤라 보스 바뀌는 데 3~10초).
   보상 맵이면 보스 바로 바꿈. 다른 맵 제목이 2번 연속 읽히면(맵 옮김) 이전 보스를 비움 → 다음 보상 맵에서 새 보스. */
/* t522: 맵 이름 인식 결과 반영 — 상자 게이트가 켜져 있으면 보스는 안 바꾸고 난이도 보조(mapDet)만, 다른 보스 보상 맵이면 상자 해제. 바뀌었으면 true */
/* t529~t531: 보스 클리어 시간 — 위 가운데 '남은시간' 타이머(7세그먼트 숫자)를 보일 때마다 읽어 입장 시각 = 지금 − (제한 − 남은). 제한은 AR_CLR_LIM 또는 첫 읽은 값을 분 단위로 올림.
 * 계속 줄어드는 값만, 갑자기 늘면(클리어 시 5:00 리셋) 그 뒤는 무시. 여러 번 읽은 입장 시각의 중앙값. 끝 = 그 보스 보상 상자 감지.
 * 상자 전 타이머를 한 번도 못 읽었으면 보스 맵 이름 인식 시각을 시작으로 쓰고 (추정) 표시. PRACTICE MODE 면 기록 안 함, 상자 없이 맵을 나가면 버림. */
const AR_CLR_LIM={}; /* 'bossId|diff' → 초 (보스별 예외만) */
/* t584: 2026-06-18 클라이언트 1.2.416 패치노트 '주간·월간 보스 제한시간 20분으로 변경' (인벤·maple.gg 공지 원문 확인). 일간 보스는 확인 안 됨 → 0(모름: 첫 읽은 값 분 단위 올림, 추정 표시) */
function arClrLimFor(boss,diff){ const v=AR_CLR_LIM[boss+'|'+diff]; if(v) return v; const b=typeof findBoss==='function'?findBoss(boss):null; return b&&(b.type==='weekly'||b.type==='monthly')?1200:0; }
const AR_SEG={'1110111':0,'0010010':1,'1011101':2,'1011011':3,'0111010':4,'1101011':5,'1101111':6,'1010010':7,'1110010':7,'1111111':8,'1111011':9};
/* 게임 화면 위 가운데 560×220(UI 배율 1 기준)을 1배로 줄여 읽음 → {m,s,sec} 또는 null */
function arClrParse(d,W,H){ const N=W*H, Y=new Uint8Array(N), L=new Uint8Array(N);
  for(let i=0;i<N;i++){ const r=d[i*4],g=d[i*4+1],b=d[i*4+2]; Y[i]=(r>125&&g>75&&r-b>45)?1:0; L[i]=(Y[i]||(r+g+b)/3>130)?1:0; }
  const rc=new Int32Array(H); for(let y=0;y<H;y++){ let c=0; for(let x=0;x<W;x++) c+=Y[y*W+x]; rc[y]=c; }
  const fr=(y0,y1,x0,x1)=>{ let n=0,c=0; for(let y=y0;y<Math.max(y1,y0+1);y++) for(let x=x0;x<Math.max(x1,x0+1);x++){ n++; c+=L[y*W+x]; } return n&&c/n>.3?1:0; };
  /* t602: 실영상 — 옆의 노란 데미지 숫자가 윗줄에 있으면 '전체 행 시작' 조건 때문에 타이머 줄을 통째로 건너뜀 → 덩어리별로 시작 행을 확인 */
  const CP=new Int32Array((H+1)*W); for(let y=0;y<H;y++) for(let x=0;x<W;x++) CP[(y+1)*W+x]=CP[y*W+x]+Y[y*W+x];
  const cnt=(x,a,b)=>CP[b*W+x]-CP[a*W+x];
  for(let y0=6;y0<H-36;y0++){ if(rc[y0]<2) continue;
    const cs=[]; for(let x=0;x<W;x++){ if(cnt(x,y0,y0+36)>=2) cs.push(x); } if(!cs.length) continue;
    const runs0=[]; let st=cs[0],pv=cs[0]; for(const c of cs.slice(1)){ if(c>pv+3){ runs0.push([st,pv]); st=c; } pv=c; } runs0.push([st,pv]);
    const runs=runs0.filter(([a,b])=>{ let up=0,top=0; for(let x=a;x<=b;x++){ up+=Y[(y0-1)*W+x]; top+=cnt(x,y0,y0+2); } return up===0&&top>0; }); if(!runs.length) continue;
    /* t602: 실영상 — 타이머 옆 노란 데미지 숫자·이펙트도 같은 줄에 잡혀 덩어리가 5개 이상 → 예전엔 통째로 버림. 붙어 있는 3~4개 묶음을 하나씩 시험 */
    let cand=null; for(const nn of [4,3]) for(let i0=0;i0+nn<=runs.length;i0++){ const RS=runs.slice(i0,i0+nn); const dg=[]; let bad=false;
    for(const [c0,c1] of RS){ const w=c1-c0+1; if(w>34){ bad=true; break; }
      if(w<8){ dg.push(fr(y0-6,y0-1,Math.max(0,c1-20),c1-6)?7:1); continue; } /* 좁으면 1 (7은 위 가로줄이 흰색이라 노란 칸이 좁음) */
      const X=(a,b)=>[c0+Math.floor(a*w),c0+Math.floor(b*w)];
      const k=[fr(y0-6,y0-1,...X(.3,.7)),fr(y0+1,y0+10,...X(0,.25)),fr(y0+1,y0+10,...X(.75,1)),fr(y0+13,y0+18,...X(.3,.7)),fr(y0+20,y0+29,...X(0,.25)),fr(y0+20,y0+29,...X(.75,1)),fr(y0+31,y0+35,...X(.3,.7))].join('');
      if(AR_SEG[k]==null){ bad=true; break; } dg.push(AR_SEG[k]); }
    if(bad) continue; const n=RS.length, g1=RS[n-2][0]-RS[n-3][1], g2=RS[n-1][0]-RS[n-2][1];
    if(g1<30||g2>27||dg[n-2]>5) continue; /* 분↔초 사이엔 '분' 글자(≈43px), 초 두 자리는 붙어 있음 */
    const m=n===4?dg[0]*10+dg[1]:dg[0], s=dg[n-2]*10+dg[n-1]; if(m>30) continue; const cx=(RS[0][0]+RS[n-1][1])/2, dd=Math.abs(cx-W*.55); if(!cand||(nn>cand.nn)||(nn===cand.nn&&dd<cand.dd)) cand={m,s,sec:m*60+s,dd,nn}; }
    if(cand) return {m:cand.m,s:cand.s,sec:cand.sec,nn:cand.nn,dd:cand.dd/W}; }
  return null; } /* t602: 여러 묶음이 맞으면 화면 가운데(타이머 칸)에 가장 가까운 것 */
function arClrCanvas(src,k){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const G=arGeom(sw,sh), s=k||G.s||1, W=560, H=220;
  const cv=ARX.clrCv||(ARX.clrCv=document.createElement('canvas')); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true});
  g.drawImage(src,G.gx+(G.gw-W*s)/2,G.gy,W*s,H*s,0,0,W,H); return cv; }
function arClrRead(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const G=arGeom(sw,sh), S=[ARX.clrS||G.s||1]; for(const x of [G.s||1,1]) if(!S.includes(x)) S.push(x);
  let best=null,bk=0; for(const k of S){ const cv=arClrCanvas(src,k); const r=arClrParse(cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height); if(r&&(!best||r.nn>best.nn||(r.nn===best.nn&&r.dd<best.dd-.02))){ best=r; bk=k; } if(best&&best.nn===4&&k===S[0]) break; } if(!best) return null; const tn=Date.now(); if(best.nn===4) ARX.clr4T=tn; else if(ARX.clr4T&&tn-ARX.clr4T<15000) return null; /* t602: 방금까지 mm:ss(4자리)였는데 3자리면 앞자리 하나를 놓친 것 */ ARX.clrS=bk; return {m:best.m,s:best.s,sec:best.sec}; } /* t602: 배율 여러 개 시도 — 4자리(mm:ss) 우선, 없으면 가운데 가까운 쪽 */ /* t602: 실게임 1920x1080 기본 배율(UI 1.406)인데 남은시간 숫자는 1배 크기(36px) → UI 배율·1배 둘 다 시도, 맞은 배율 기억 */
/* t586: 보스 체력바 (화면 맨 위 가로 막대). 맨 위 60줄(1배)에서 '빨강 채움 + 어두운 빈칸'이 300px 이상 이어진 줄 → {frac:채움 비율} 또는 null(막대 없음). 실제 프레임 검증 전 — 보수적으로 막대가 확실할 때만 값 */
function arBossHpRead(src){ if(typeof window!=='undefined'&&window.arBossHpMock) return window.arBossHpMock(); const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const G=arGeom(sw,sh), s=G.s||1, W=Math.round(G.gw/s), H=60;
  const cv=ARX.hpCv||(ARX.hpCv=document.createElement('canvas')); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(src,G.gx,G.gy,G.gw,H*s,0,0,W,H); const d=g.getImageData(0,0,W,H).data; let best=null;
  for(let y=0;y<H;y++){ let st=-1,red=0,dark=0,gp=0; for(let x=0;x<=W;x++){ const o=(y*W+x)*4, r=d[o],gg=d[o+1],b=d[o+2], R=x<W&&r>150&&gg<90&&b<120, D=x<W&&((r<60&&gg<60&&b<70)||(r<115&&Math.max(r,gg,b)-Math.min(r,gg,b)<16)); /* t602: 실게임 빈 칸은 회색(77~87) — 예전엔 빈 칸에서 끊겨 47% 막대를 0 으로 읽음 */
      if(R||D){ if(st<0){ st=x; red=0; dark=0; } R?red++:dark++; gp=0; } else if(st>=0&&x<W&&++gp<=4){ /* t602: 빨강↔회색 경계의 섞인 색 몇 px 은 허용 */ } else if(st>=0){ const n=x-st-(x<W?gp-1:0); if(n>=300&&n<W*.97){ const sc=n+red; if(!best||sc>best.sc) best={n,sc,frac:red/n}; } st=-1; } } }
  return best?{frac:best.frac}:null; } /* t602: 화면 끝까지 이어지는 어두운 배경 줄(빨강 0)이 가장 길어서 0% 로 읽던 문제 — 화면 폭 전체 줄은 막대 아님, 빨강 많은 줄 우선 */
function arIsLastPhase(M){ if(!M||!M.kind||!M.kind.includes('b')) return false; const L=AR_BMAP.filter(([n,id,k])=>id===M.boss&&k.includes('b')).pop(); return !!L&&arNorm(L[0])===M.name; }
/* 체력 0 후보: 마지막 페이즈 전투맵에서 막대가 비면(≤1%) 후보 시각. 다음 맵(다음 페이즈 전투맵)이나 막대 재등장(>5%)이면 취소 — 같은 맵에서 페이즈가 이어지는 보스(데미안·루시드 등) 대비 */
function arHpTick(src,now){ const C=ARX.clr; if(!C||ARX.clrHold) return; let h=null; try{ h=arBossHpRead(src); }catch(e){} const M=ARX.mapSt;
  if(C.hp0&&(!M||M.name!==C.hp0.map||(h&&h.frac>.05))){ arLog(`체력 0 후보 취소 (${h&&h.frac>.05?'체력바 다시 나타남':'맵 바뀜'})`); C.hp0=null; }
  if(h&&h.frac<=.01&&!C.hp0&&C.hpSeen&&arIsLastPhase(M)){ C.hp0={t:now,map:M.name}; arLog('마지막 페이즈 체력 0 → 클리어 후보 (5:00 카운트다운·보상으로 확정)'); }
  if(h&&h.frac>.05) C.hpSeen=1; }
/* t587: 클리어 측정은 전투맵(진행 중)에서만 — 대기·준비맵에선 타이머·숫자를 읽어도 무시 */
function arClrRun(){ const M=ARX.mapSt; return !!M&&!!M.kind&&M.kind.includes('b')&&!M.kind.includes('w')&&arBossState()==='run'; }
function arClrNew(now){ return ARX.clr={boss:'',diff:'',reads:[],mapT:0,practice:false,jump:0,up:0,lim:0,t0:now}; }
function arClrTick(src,now){ if(!src||ARX.cfg.clrOff) return; if(now-(ARX.clrT||0)<1000) return; ARX.clrT=now;
  const r=arClrRead(src); ARX.clrLast=r; try{ arHpTick(src,now); }catch(e){} if(!r) return; ARX.clrSeen=now; if(ARX.clrHold) return; if(!ARX.clr&&!arClrRun()) return; if(ARX.clr&&ARX.mapSt&&ARX.mapSt.kind==='w') return; /* 상자 뒤(5:00 리셋 타이머)는 맵 나갈 때까지 무시 */
  const C=ARX.clr||arClrNew(now); if(C.jump||C.hp0){ if(!C.cd&&r.sec<=300&&r.sec>=240&&(C.jump||now-C.hp0.t<60000)){ C.cd={t:now,at:now-(299-r.sec)*1000}; if(C.hp0) C.hp0.ok=1; } if(C.jump) return; } /* t586: 메보스 방식 — 리셋 뒤 5:00 카운트다운에서 역산 clearAt=판독-(299-초) */ const last=C.reads[C.reads.length-1];
  if(!C.lim){ const L=arClrLimFor(C.boss||ARX.det.boss,C.diff); if(L&&r.sec<=L){ C.lim=L; C.limEst=false; } else if(!last){ C.lim=Math.ceil((r.sec+1)/60)*60; C.limEst=true; } } const lim=C.lim; /* 표 값보다 큰 남은시간이 보이면 표가 틀림 → 첫 값 올림 */ let ok, up;
  if(C.reads.length>=3){ const st=arMedian(C.reads.map(x=>x.t-(lim-x.rem)*1000)), ex=lim-(now-st)/1000; ok=Math.abs(r.sec-ex)<=3; up=r.sec>ex+3; /* t586: 작은 점프도 (2번 연속이면) 리셋 */ if(!ok&&r.sec<ex-3){ const d=C.dn; if(d&&Math.abs(r.sec-(d.sec-(now-d.t)/1000))<=2){ C.jump=now; C.upT=d.t; arLog(`남은시간이 갑자기 줄어듦 (${r.m}:${String(r.s).padStart(2,'0')}) → 클리어(5:00 리셋) 신호`); return; } C.dn={t:now,sec:r.sec}; return; } C.dn=null; } /* 잘못 읽은 값 하나는 버림 */
  else { if(last&&last.rem-r.sec>(now-last.t)/1000+5){ if(C.e0&&Math.abs(r.sec-(C.e0.sec-(now-C.e0.t)/1000))<=2&&++C.e0.n>=3){ C.reads=[]; C.e0=null; } else { if(!C.e0||Math.abs(r.sec-(C.e0.sec-(now-C.e0.t)/1000))>2) C.e0={t:now,sec:r.sec,n:1}; return; } } /* t602: 초반 잘못 읽은 값(이펙트) 하나는 버림, 2번 연속 맞으면 그쪽으로 다시 시작 */ if(last&&r.sec>last.rem+10){ if(C.e1&&Math.abs(r.sec-(C.e1.sec-(now-C.e1.t)/1000))<=2&&++C.e1.n>=2){ C.reads=[]; C.e1=null; if(C.limEst) C.lim=0; } else { if(!C.e1||Math.abs(r.sec-(C.e1.sec-(now-C.e1.t)/1000))>2) C.e1={t:now,sec:r.sec,n:1}; return; } } /* t602: 읽기 3번 미만에서 늘어나면 클리어 아님 — 첫 읽기가 틀린 것(실영상 571→1176) */ ok=true; up=false; }
  if(ok){ C.up=0; C.upT=0; C.reads.push({t:now,rem:r.sec}); } else if(up&&!C.up){ C.upT=now; C.up=1; } /* t586: 예전엔 C.up 을 안 올려 두 번째 늘어난 읽기에서도 점프로 안 잡혔음 */ /* t584: 처음 늘어난 읽기 시각 (클리어 순간 = 마지막 감소 읽기와 이 사이) */
  else if(up&&++C.up>=2){ C.jump=now; C.upT=C.upT||now; arLog(`남은시간이 갑자기 늘어남 (${r.m}:${String(r.s).padStart(2,'0')}) → 클리어 신호, 이후 값 무시`); return; }
  if(!C.practice&&!ARX.clrPBusy&&now-(ARX.clrPT||0)>5000&&typeof arOcr==='function'&&ARX.ocr){ ARX.clrPT=now; ARX.clrPBusy=true; const cv=document.createElement('canvas'), s0=ARX.clrCv; cv.width=s0.width*2; cv.height=s0.height*2; cv.getContext('2d').drawImage(s0,0,0,cv.width,cv.height);
    arOcr(cv,150,1).then(t=>{ if(/PRACT[I1l]CE|MODE\s*PRA/i.test(t||'')&&ARX.clr===C){ C.practice=true; arLog('PRACTICE MODE — 클리어 시간 기록 안 함'); } }).catch(()=>{}).finally(()=>{ ARX.clrPBusy=false; }); } }
function arClrMap(){ } /* t603 */
function arClrMapOld(b,now){ if(!b||!b.boss||ARX.clrHold||!b.kind||!b.kind.includes('b')||b.kind.includes('w')) return; const C=ARX.clr||arClrNew(now); if(!C.mapT) C.mapT=now; if(!C.boss) C.boss=b.boss; if(b.diff) C.diff=b.diff; }
function arClrLeave(now){ if(ARX.clrSeen&&now-ARX.clrSeen<3000) return; /* 타이머가 아직 보이면 같은 보스 맵 */ if(ARX.clr&&!ARX.clrHold) arLog('보상 상자 없이 맵을 나감 — 클리어 시간 버림'); ARX.clr=null; ARX.clrHold=false; }
const arMedian=a=>{ const b=[...a].sort((x,y)=>x-y), n=b.length; return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2; };
function arClrFinish(boss,diff,now){ ARX.clr=null; return null; } /* t603: 제거 */
function arClrFinishOld(boss,diff,now){ const C=ARX.clr; ARX.clr=null; ARX.clrHold=true; if(!C) return null; if(C.practice){ arLog('PRACTICE MODE 라 클리어 시간 기록 안 함'); return null; }
  if(arLive()&&!ARX.det.cid){ arLog('캐릭터 목록에 없는 캐릭터라 클리어 시간 기록 안 함'); return null; } /* t551 */
  { const bt=typeof findBoss==='function'?findBoss(boss):null; if(!bt||bt.type!=='weekly'&&bt.type!=='monthly'){ arLog(`${bt?.name||boss}: 일간 보스는 클리어 시간 기록 안 함`); return null; } } /* t586: 사용자 결정 — 주간·월간만 (일간 보스는 목록에 없음 → findBoss 없음도 기록 안 함) */
  if(C.boss&&C.boss!==boss&&!C.reads.length) return null; diff=diff||C.diff||''; let start, est=false;
  let end=now, endSrc='상자'; if(C.reads.length){ const L0=arClrLimFor(boss,diff), lim=(L0&&C.reads.every(x=>x.rem<=L0)?L0:0)||C.lim||Math.ceil((C.reads[0].rem+1)/60)*60; start=arMedian(C.reads.map(x=>x.t-(lim-x.rem)*1000)); C.limEst=!(L0&&lim===L0)&&C.limEst!==false;
    const la=C.reads[C.reads.length-1]; if(C.hp0) { end=C.hp0.t; endSrc=C.hp0.ok?'체력 0+5:00':'체력 0+보상'; } else if(C.cd&&C.cd.at>=la.t-2000&&C.cd.at<=C.cd.t) { end=C.cd.at; endSrc='5:00 카운트다운'; } else if(C.jump&&C.upT&&C.upT>=la.t) { end=(la.t+C.upT)/2; endSrc='타이머 리셋'; } else if(lim>300+3&&C.reads.length>=3){ const cx=start+(lim-300)*1000; /* t586: 클리어하면 남은시간이 5:00 으로 리셋 — 원래 남은시간이 5:00±3초면 점프가 안 보임. 5:00 을 지난 뒤에도 끊김 없이 읽혔으면(그 뒤 클리어였다면 ±3초 넘는 점프가 보였어야 함) 클리어 = 5:00 지난 순간 (추정) */
      if(la.t>cx+2000&&cx<now) { end=cx; endSrc='5:00 리셋(추정)'; est=true; } else if(C.rwT&&C.rwT>la.t){ end=C.rwT; endSrc='보상맵'; } else if(now-la.t<=15000){ end=la.t+500; endSrc='마지막 타이머'; } } else if(C.rwT&&C.rwT>la.t){ end=C.rwT; endSrc='보상맵'; est=true; } else if(now-la.t<=15000){ end=la.t+500; endSrc='마지막 타이머'; } if(endSrc==='상자') est=true; /* 끝을 하나도 못 잡음 → 추정 */ } /* t584: 끝 = 타이머가 갑자기 늘어난 순간(리셋) → 마지막 감소 읽기 → 상자 감지 순 */
  else if(C.mapT){ start=C.mapT; est=true; } else return null;
  const sec=Math.round((end-start)/1000); if(!(sec>0&&sec<4*3600)) return null; const b=findBoss(boss), id=b?.id||boss;
  if(!diff){ const c=S.characters?.find(x=>x.id===ARX.det.cid); diff=c?.bosses?.[id]?.diff||b?.diffs?.[0]||''; }
  S.clears=S.clears||{}; S.clears[id+'|'+diff]={sec,at:now,est,n:C.reads.length,end:endSrc,limEst:!!C.limEst}; try{ save(); }catch(e){} try{ if(typeof render==='function') render(); }catch(e){}
  arLog(`클리어 시간: ${b?.name||boss} ${diff} ${Math.floor(sec/60)}분 ${sec%60}초${est?' (추정 · 맵 이름 기준)':` (남은시간 ${C.reads.length}번 읽음)`}`); return S.clears[id+'|'+diff]; }
/* t537: 보스 확정 = 미니맵 맵 이름 + 보상 상자가 동시에 보일 때. 그때의 맵 이름 글자(정규화)와 글자 픽셀 지문을 저장하고,
 * 맵 이름이 그대로면 상자가 안 보여도 계속 인식·기록. 글자가 한 자라도 달라지고 픽셀 지문도 달라지면 즉시 중단
 * (글자만 다르고 픽셀이 같으면 OCR 흔들림으로 보고 무시, 픽셀만 다르면 바로 다시 읽어 확인). */
const AR_LOCK_DIST=.02;
function arMapKey(t){ return arMapTextClean(t).replace(/\s+/g,'').trim(); } /* b459: 태그 뒤 잡음·지역명 중복 정리 후 확정 문자열 */
function arMapHash(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const r=arR('map',src), W=Math.max(48,Math.min(480,Math.round(r.w*sw))), H=Math.max(8,Math.round(W*r.h*sh/(r.w*sw)));
  const cv=ARX.mhc||(ARX.mhc=document.createElement('canvas')); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data, m=new Uint8Array(W*H); for(let i=0;i<W*H;i++) m[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3>170?1:0; m.W=W; m.H=H; return m; }
/* 글자 픽셀 지문 차이 = 다른 픽셀 / 글자 픽셀 합집합 (같은 화면이면 0 근처, 받침·모음 하나만 바뀌어도 수 %) */
function arHashDist(a,b){ if(!a||!b||a.length!==b.length) return 1; let x=0,o=0; for(let i=0;i<a.length;i++){ if(a[i]!==b[i]) x++; if(a[i]|b[i]) o++; } return o?x/o:0; }
function arLockTry(src,boss,now){ const M=ARX.mapDet, k=arMapKey(ARX.mapText);
  if(!M||M.boss!==boss||!k||now-(M.t||0)>Math.max(3000,(ARX.cfg.ocrEvery||0)+2000)) return false; /* 맵 이름이 지금 안 보이면 확정 안 함 */
  ARX.lock={boss,diff:ARX.det.diff,text:k,hash:arMapHash(src),t:now}; arLog(`보스 확정(맵 이름+상자): "${k}" — 맵 이름이 바뀔 때까지 유지`); return true; }
function arLockStop(why){ if(!ARX.lock) return; if(ARX.rwl&&ARX.rwl.boss===ARX.lock.boss) return; /* t613: 보상 맵 래치 동안 락 유지 (맵 그림 흔들림으로 풀리던 것) */ arLog(`맵 이름 바뀜 → 보스 인식 중단 (${why})`); ARX.lock=null; ARX.box=null; ARX.mapDet=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; arClrLeave(Date.now()+1e7); try{ arLivePaint(); }catch(e){} }
/* OCR 결과와 현재 프레임으로 고정 검사. 'stop'|'keep'|'jitter'|'' */
function arLockCheck(src,text){ const L=ARX.lock; if(!L) return ''; const k=arMapKey(text), dist=arHashDist(arMapHash(src),L.hash);
  if(!k) return dist>AR_LOCK_DIST*3?(arLockStop('맵 이름 사라짐'),'stop'):'keep'; /* 못 읽은 프레임: 픽셀도 크게 다를 때만 */
  if(k===L.text) return 'keep'; if(dist<=AR_LOCK_DIST) return 'jitter'; arLockStop(`"${L.text}" → "${k}"`); return 'stop'; }
/* t585: 읽은 줄이 현재 맵 이름(ARX.mapSt.name)의 앞부분·비슷한 조각인지 */
function arSameMapFrag(text){ const M=ARX.mapSt; if(!M||!M.name) return false; const w=M.name;
  for(const line of String(text||'').split('\n')){ const L=line.trim(); if(!L) continue; const nm=arNorm(L.replace(/<[^<>]*>?\s*$/,'').split(/[:：]/).filter(x=>arNorm(x).length>=2).pop()||'').replace(/[0-9]+$/,''); if(nm.length<2) continue;
    if(w.startsWith(nm)||nm.endsWith(w)||(nm.length>=3&&nm.startsWith(w.slice(0,Math.min(w.length,3)))&&arSimJ(nm,w)>=.6)) return true; } return false; }
/* t538/t541: 표로 읽은 맵 상태 (보스 기록과 별개). 대기 맵 = 진행 중 클리어 시간 버림·(고정 아니면) 상자 해제, 전투 맵 진입 = 클리어 시간 시작 */
function arMapState(text,now){ arRwlCheck(text); const T=arKindWaitish(arDetectBMap(text),now); const RW=ARX.rew&&!ARX.rew.pend; /* t584: 보상 래치 중이고 맵 이름 칸 그림이 그대로면 OCR 잡음 → 무시 */ /* b459: 공용 맵은 태그·HUD 없으면 대기로 */
  if(RW&&(!T||T.boss!==ARX.rew.boss||!T.kind.includes('r'))) return T&&T.boss===ARX.rew.boss?T:null;
  if(T&&ARX.mapSt&&(ARX.mapSt.boss!==T.boss||ARX.mapSt.kind!==T.kind)&&!(ARX.mapSt.boss===T.boss&&T.kind==='r'&&T.sc>=1&&!ARX.mapSt.kind.includes('r'))){ /* t625: 같은 보스 전투→보상 맵(정확 일치)은 바로 — 대적자 상자가 13.6~14.5초에만 보였는데 2번째 읽기(15.9초)까지 기다려 놓침 */ const k=T.boss+'|'+T.kind, P=ARX.mapPend; if(!P||P.k!==k){ ARX.mapPend={k,n:1}; if(ARX.mapSt.boss===T.boss&&T.kind.includes('r')&&!ARX.mapSt.kind.includes('r')) ARX.mOcrT=0; /* b424 (t556u): 같은 보스 전투→보상 맵을 비슷하게 읽은 첫 번째(대적자 '의지가 증명된 파리', 벨로나 '솔라톰의 유난')는 2번째 확인 읽기가 ocrEvery(3초) 뒤라 보상 맵 확정이 2.6초 늦었음 → 확인 읽기만 바로 다음 틱에. 2번 확인 규칙 그대로 */ return T; } ARX.mapPend=null; } else ARX.mapPend=null; /* t584: 맵 종류(대기↔전투↔보상) 바뀜은 2번 연속 같게 읽혔을 때만 (한 번 잘못 읽어 진행 중↔대기 중 왕복 방지) */
  if(!T&&arSameMapFrag(text)) return null; /* t585: 지금 맵 이름의 조각(끝 잘림·태그 없음)은 '다른 맵'이 아님 → 상태 유지, 무관 카운트 안 올림 */
  if(!T){ if(arNorm(text).length>=2&&(ARX.mOffN=(ARX.mOffN||0)+1)>=2&&!(ARX.mapSt&&(ARX.mOffN<4||now-(ARX.mapSt.t||0)<4000||(ARX.clrSeen&&now-ARX.clrSeen<3000)))){ /* t587: 실플레이 영상(t601) — 같은 듄켈 맵에서 '-'↔진행 중 깜빡임: 보스 맵 상태는 무관 읽기 4번 연속+4초 넘게 못 읽음+타이머 안 보일 때만 해제 */ ARX.mapSt=null; if(ARX.det.boss||ARX.lock){ ARX.lock=null; ARX.box=null; ARX.mapDet=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; } ARX.mapOff=now; } return null; } ARX.mOffN=0; /* t556 (무관한 맵 2번 연속이면, 잡음 1번은 무시): 맵 이름을 실제로 읽었는데 보스와 무관 → 현재 보스 '-'. 검은 화면·못 읽음(글자 <2)은 직전 상태 유지 */ ARX.mapSt={...T,t:now}; arRewardMapStart(T,now);
  if(T.kind.includes('r')&&ARX.clr&&!ARX.clr.rwT) ARX.clr.rwT=now; /* t586: 보상맵 진입 = 끝 폴백 */
  if(T.kind==='w'){ if(ARX.clr) arClrLeave(now); if(!ARX.lock&&ARX.box){ ARX.box=null; ARX.mapDet=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; } }
  else if(T.kind.includes('b')&&!T.kind.includes('r')) arClrMap(T,now); return T; }
/* '현재 보스' 상태: rew=보상 인식 중(상자/고정), run=진행 중, wait=대기 중 */
/* t603: 보상 맵 래치 — 보상 상자로 처음 '보상 인식 중'이 되면 그 보상 맵 이름을 잡아 두고, 왼쪽 위 맵 이름이 '다른 맵 이름'으로 연속 2번 읽힐 때까지 유지.
   검은 화면·잘린/짧은 읽기·오독(자리→파리)은 유지 (보상 맵 이름 2글자 묶음의 30% 이상이 보이면 같은 맵) */
function arBig(t){ const n=arNorm(t||'').replace(/[^가-힣A-Za-z0-9]/g,''), o=new Set(); for(let i=0;i+1<n.length;i++) o.add(n.slice(i,i+2)); return o; }
function arRwlSim(t){ const L=ARX.rwl; if(!L) return 1; { let D=null; try{ D=arKindWaitish(arDetectBMap(t)); }catch(e){} if(arRwlIsWait(L.boss,t,D)) return 0; if(D&&D.boss===L.boss&&D.kind.includes('r')) return 1; } /* t625: 세렌 '세르니움 왕궁 메인홀'이 '르니움 황궁 메민홀'로 읽히면 두 글자 묶음 일치 .25 → 래치가 1~2초 만에 풀리고 보스 모름(후보 130개, 바닥 찾기 1.6초)으로 백옥 반지 상자 놓침. 맵 이름 인식(자모 유사도)으로 같은 보스 보상 맵이면 유지 */ /* b459: 같은 보스 대기맵(마천루 ⊂ 카로테마천루 같은 접미·부분 일치 포함)은 묶음 유사도로 보상맵을 유지하지 않음 */ const b=arBig(t), bc=arBigCho(t); let best=0; for(const nm of L.names){ const a=arBig(nm); let h=0; for(const x of a) if(b.has(x)) h++; best=Math.max(best,a.size?h/a.size:0);
    /* b430: OCR 은 모음을 자주 틀리고 자음 뼈대는 남김(w03 '솔라툼의 유산'→'술라톰믹 유산', 글자 묶음 .2 → 래치 풀려 보스 모름 5초 → 백옥 놓침). 초성 2글자 묶음 60% 이상 + 실제 글자 묶음도 하나 이상(15%) 같으면 같은 맵 */
    const ac=arBigCho(nm); if(ac.size>=3){ let hc=0; for(const x of ac) if(bc.has(x)) hc++; if(hc/ac.size>=.6&&a.size&&h/a.size>=.15) best=Math.max(best,.3); } } return best; }
function arBigCho(t){ const n=arNorm(t||'').replace(/[^가-힣]/g,''), C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', c=[...n].map(ch=>C[Math.floor((ch.charCodeAt(0)-0xAC00)/588)]).join(''), o=new Set(); for(let i=0;i+1<c.length;i++) o.add(c.slice(i,i+2)); return o; }
function arRwlCheck(t){ const L=ARX.rwl; if(!L) return; const n=arNorm(t||'').replace(/[^가-힣]/g,''); if(n.length<3) return;
  { let D0=null; try{ D0=arKindWaitish(arDetectBMap(t)); }catch(e){} if(arRwlIsWait(L.boss,t,D0)){ arRwlRelease(); return; } } /* b459: 같은 보스 대기·마을이면 보상 래치를 즉시 해제(연속 2번 기다리지 않음) */
  if(arRwlSim(t)>=.3){ L.diff=0; L.other=''; return; }
  const D=arKindWaitish(arDetectBMap(t)), other=D&&D.sc>=.8?D.name:arMapKey(String(t||'').split('\n').filter(x=>arNorm(x).length>=3).pop()||'');
  if(!other||other.length<3) return; if(L.other!==other){ L.other=other; L.diff=1; return; }
  if(++L.diff>=2){ arRewOffMark(L.boss); ARX.rwl=null; ARX.recPend=[]; ARX.rew=null; ARX.lock=null; ARX.box=null; ARX.mapDet=null; ARX.mapSt=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; try{ arLivePaint(); }catch(e){} } }
function arBossState(){ { const L=ARX.rwl; if(L){ if(ARX.det.boss&&ARX.det.boss!==L.boss&&ARX.rew&&ARX.rew.boss!==L.boss){ ARX.rwl=null; } else { { const M=ARX.mapSt; if(!L.diff0&&M&&M.boss===L.boss&&M.diff){ L.diff0=M.diff; if(ARX.det.boss===L.boss&&!ARX.det.diff) ARX.det.diff=M.diff; if(ARX.rew&&ARX.rew.boss===L.boss&&!ARX.rew.diff) ARX.rew.diff=M.diff; } } /* t630b: 전투 맵에서 상자를 먼저 찾으면(난이도 모름) 래치가 난이도 없이 잡혀 세렌 하드 백옥 반지 상자를 후보에서 뺐음 → 뒤에 읽은 같은 보스 맵의 난이도로 채움 */ if(!ARX.det.boss){ ARX.det.boss=L.boss; ARX.det.diff=L.diff0||ARX.det.diff; } if(!ARX.rew) ARX.rew={boss:L.boss,diff:L.diff0||'',hash:null}; if(!ARX.lock&&L.lock) ARX.lock=L.lock; return 'rew'; } } }
  const st=arBossState0(); if(st==='rew'&&ARX.det.boss&&!ARX.rwl&&ARX.cfg.rewLatch!==false) ARX.rwl={boss:ARX.det.boss,diff0:ARX.det.diff,names:AR_BMAP.filter(r=>r[1]===ARX.det.boss&&r[2].includes('r')).map(r=>r[0]),diff:0,t:Date.now(),lock:ARX.lock}; return st; }
function arBossState0(){ if(ARX.det.boss&&ARX.rew&&ARX.rew.boss===ARX.det.boss) return 'rew'; /* t584: 보상 맵+상자로 한 번 '보상 인식 중'이면 맵 이름 칸 그림이 실제로 바뀔 때까지 유지 (스우 떨림) */ if(ARX.det.boss&&(!arBoxNeed()||(ARX.box&&arBoxOk()))) return 'rew'; const M=ARX.mapSt; if(!M) return ''; return M.kind.includes('w')?'wait':'run'; } /* t558: 대기맵과 이름이 같은 맵(세렌 왕궁 메인홀·검마 거인의 심장)은 상자 보이기 전까지 대기 중 */
function arMapHit(b,now){ const o=ARX.det.boss+'|'+ARX.det.diff;
  if(!b.kind||b.kind.includes('b')) arClrMap(b,now);
  if(arBoxNeed()){ ARX.mapDet={...b,t:now}; const B=ARX.box; if(ARX.lock){ if(b.diff&&b.boss===ARX.lock.boss){ ARX.det.diff=b.diff; ARX.det.diffSrc='맵 이름'; } } else if(B&&B.boss!==b.boss){ ARX.box=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; } else if(B&&b.diff){ ARX.det.diff=b.diff; ARX.det.diffSrc='맵 이름'; } }
  else { const keep=b.boss===ARX.det.boss?ARX.det.diff:''; ARX.det.boss=b.boss; ARX.det.diff=b.diff||keep; ARX.det.src=b.src; ARX.detT=now; }
  return o!==ARX.det.boss+'|'+ARX.det.diff; }
/* t602: 실게임 1920x1080(기본 배율 1.40625) 원본 녹화 — 맵 이름 OCR 이 미니맵 아이콘·뒤 게임 화면(스킬 이펙트·색 글자)까지 읽어 줄이 뒤섞였음(맞게 읽힘 ~30%).
   왼쪽 아이콘·-/+ 단추 폭(57 UI px)을 빼고, 채도 높은 색 픽셀(이펙트)은 지움 → 흰 글자만 남김 */
function arMapCrop(src,sw,sh,r){ const s=arUS(src,sh), dx=Math.min(r.w*.5,57*s/sw), cv=arCrop(src,sw,sh,{...r,x:r.x+dx,w:r.w-dx},arSc(sh,3,src)); const g=cv.getContext('2d',{willReadFrequently:true}), D=g.getImageData(0,0,cv.width,cv.height), d=D.data;
  for(let k=0;k<d.length;k+=4){ const a=d[k],b=d[k+1],c=d[k+2]; if(Math.max(a,b,c)-Math.min(a,b,c)>60) d[k]=d[k+1]=d[k+2]=0; } g.putImageData(D,0,0); return cv; }
/* t627: 맵 이름 이미지 템플릿 — 보상 맵 이름을 OCR 대신 그 맵 이름 칸 그림(흰 글자만)으로 바로 확정.
   ① 템플릿 없는 맵은 예전처럼 OCR(+b328 완화 규칙)로 읽음 ② 그 맵이 확정되면(OCR 이름이 표와 정확 일치 + 같은 보스 보상 상자 인식) 이름 줄 그림을 잘라 둠
   ③ 깨끗하게 잘린 같은 맵 그림이 2번(0.5초 이상 간격, 서로 NCC ≥ .9) 모이면 localStorage 'arMapTpl' 에 저장 (다른 맵 템플릿과 NCC ≥ .85 로 닮으면 저장 안 함)
   ④ 다음부터 그 맵은 템플릿 NCC ≥ .88, 다른 맵 템플릿보다 .05 이상 높고 통과가 하나일 때만 즉시 확정 → 표준 이름 '맵이름 <난이도>' 로 기존 맵 상태 처리에 넘김.
   새 보스 맵도 같은 방식으로 저장됨. AR_MAPTPL = t625/t602 영상에서 같은 규칙으로 만든 기본 템플릿. cfg.mapTpl===false 로 끔 */
const AR_MAPTPL=[{"text":"의지가 증명된 자리 <이지>","boss":"adversary","w":285,"h":17,"d":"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"},{"text":"빛을 되찾은 사계 <이지>","boss":"kaling","w":217,"h":17,"d":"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"},{"text":"왕궁 메인홀 <하드>","boss":"seren","w":201,"h":17,"d":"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"},{"text":"욕망의 제단 <하드>","boss":"jinhilla","w":220,"h":17,"d":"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"},{"text":"끝에 가까운 곳 <하드>","boss":"dunkel","w":144,"h":17,"d":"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"},{"text":"고요한 제단 <카오스>","boss":"slime","w":256,"h":17,"d":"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"},{"text":"공허의 눈 <카오스>","boss":"dusk","w":199,"h":17,"d":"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"},{"text":"바스러지는 빛 <하드>","boss":"will","w":216,"h":17,"d":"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"},{"text":"세계수 정상 <하드>","boss":"damien","w":236,"h":17,"d":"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"}]; /*@MAPTPL t627: t625/t602 영상 9개 보상 맵에서 같은 저장 규칙(2번 확인)으로 자동 생성 */
/* b404: 새 영상 30개에서 검수한 15장 추가. 그림은 이름만, 난도/OCR/상자 게이트는 기존 규칙 유지. */
const AR_MAPTPL_MORE=/*__MAP_TEMPLATES__*/[];
const AR_MAPTPL_NEAR=['공허의눈','공허의눈앞','욕망의제단','욕망의제단입구','끝에가까운곳','끝에가까운곳앞','어둠의신전','어둠의왕좌'];
function arMapTplMin(T){ const n=arNorm(T.text.replace(/<[^<>]*>/g,'').split(/[:：]/).pop()); return AR_MAPTPL_NEAR.includes(n)?.95:T.extra?.90:AR_MAPTPL_MIN; }
const AR_MAPTPL_MIN=.8, AR_MAPTPL_MG=.05; /* t630: 다른 영상 같은 맵 .82~.90, 다른 맵 ≤.52 */
function arMapTplImg(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null; const r=arR('map',src), s=arUS(src,sh), q=1.0667, dx=Math.min(r.w*sw*.5,57*s); /* 글자 픽셀 크기는 화면 그대로(UI 배율 추정이 영상마다 흔들려 같은 맵이 17/23px 로 저장됐음) */
  const W=Math.max(8,Math.round((r.w*sw-dx)*q)), H=Math.max(8,Math.round(r.h*sh*q)); const cv=ARX.mtCv||(ARX.mtCv=document.createElement('canvas')); cv.width=W; cv.height=H; const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingEnabled=true; g.drawImage(src,r.x*sw+dx,r.y*sh,r.w*sw-dx,r.h*sh,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data, v=new Uint8Array(W*H); for(let i=0,k=0;i<v.length;i++,k+=4){ const a=d[k],b=d[k+1],c=d[k+2], mn=Math.min(a,b,c); v[i]=Math.max(a,b,c)-mn>60?0:Math.max(0,Math.min(255,(mn-130)*2)); } return {v,W,H}; }
function arMapTplBands(I){ const {v,W,H}=I, rows=[]; for(let y=0;y<H;y++){ let n=0; for(let x=8;x<W;x++) if(v[y*W+x]>60) n++; rows.push(n); } const out=[]; let y=0;
  while(y<H){ if(rows[y]<2){ y++; continue; } let e=y; while(e<H&&(rows[e]>=2||(e+1<H&&rows[e+1]>=2)||(e+2<H&&rows[e+2]>=2))) e++; const h=e-y; if(h>=8&&h<=24){ const col=new Array(W).fill(0); for(let j=y;j<e;j++) for(let x=8;x<W;x++) if(v[j*W+x]>60) col[x]++;
      let x0=col.findIndex(c=>c>0); if(x0>=0){ let x1=x0, gap=0; for(let x=x0;x<W;x++){ if(col[x]){ x1=x; gap=0; } else if(++gap>32) break; } if(x1-x0>=30) out.push({x0,x1,y0:y,y1:e-1}); } } y=e+1; }
  /* b405: 좁은 미니맵 오른쪽의 밝은 하늘이 행 전체를 이어 제목 밴드가 24px 초과로 사라질 때만, 왼쪽 200px에서 재분리. 그림/경쟁 점수 문턱은 그대로. */
  if(!out.length&&W>200){ const v2=new Uint8Array(200*H); for(let j=0;j<H;j++) v2.set(v.subarray(j*W,j*W+200),j*200); const B=arMapTplBands({v:v2,W:200,H}); if(B.length){ I.narrowBand=true; return B; } } return out; }
function arMapTplCut(I,b){ const w=b.x1-b.x0+3, h=b.y1-b.y0+3, o=new Uint8Array(w*h); for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const x=b.x0-1+i, y=b.y0-1+j; o[j*w+i]=x>=0&&y>=0&&x<I.W&&y<I.H?I.v[y*I.W+x]:0; } return {d:o,w,h}; }
function arMapTplPrep(o){ if(o.t) return o; const n=o.d.length; let m=0; for(const b of o.d) m+=b; m/=n; const t=new Float32Array(n); let q=0; for(let i=0;i<n;i++){ t[i]=o.d[i]-m; q+=t[i]*t[i]; } o.t=t; o.n=Math.sqrt(q); return o; }
function arMapTplAt(I,T,x,y){ const {w,h}=T; if(x<0||y<0||x+w>I.W||y+h>I.H) return -1; let a=0,q=0,b=0; for(let j=0;j<h;j++){ const ro=(y+j)*I.W+x, to=j*w; for(let i=0;i<w;i++){ const p=I.v[ro+i]; a+=p; q+=p*p; b+=p*T.t[to+i]; } } const n=w*h, va=q-a*a/n; return va>1e-6&&T.n>0?b/(Math.sqrt(va)*T.n):-1; }
function arMapTplLoad(){ if(ARX.mtT) return ARX.mtT; let U=[]; try{ U=JSON.parse(localStorage.getItem('arMapTpl')||'[]'); }catch(e){} const o=[]; for(const x of [...(typeof AR_MAPTPL!=='undefined'?AR_MAPTPL:[]),...AR_MAPTPL_MORE,...U]){ try{ o.push(arMapTplPrep({text:x.text,boss:x.boss,w:x.w,h:x.h,d:Uint8Array.from(atob(x.d),c=>c.charCodeAt(0)),extra:!!x.extra,user:!!x.user||U.includes(x)})); }catch(e){} } return ARX.mtT=o; }
function arMapTplScore(I,bands,T){ let best=-1; for(const b of bands){ const bw=b.x1-b.x0+3, bh=b.y1-b.y0+3; if(bw<T.w-4||bh<T.h-3) continue; const xa=b.x0-4, xb=b.x1+5-T.w, ya=b.y0-3, yb=b.y1+4-T.h; let bx=xa,by=ya,bs=-1; for(let y=ya;y<=yb;y+=2) for(let x=xa;x<=xb;x+=2){ const s=arMapTplAt(I,T,x,y); if(s>bs){ bs=s; bx=x; by=y; } } for(let y=by-1;y<=by+1;y++) for(let x=bx-1;x<=bx+1;x++){ const s=arMapTplAt(I,T,x,y); if(s>bs) bs=s; } if(bs>best) best=bs; } return best; } /* 앞의 지역명은 있다 없다 함(흐려짐·줄 나눔)·줄 높이도 화질 따라 다름 → 이름 줄 안을 2px 간격으로 훑고 최고점 주변 1px 다듬기 */
function arMapTplMatch(src){ ARX.mtLast=null; if(ARX.cfg.mapTpl===false) return null; const t0=performance.now(), L=arMapTplLoad(); if(!L.length) return null; const I=arMapTplImg(src); if(!I) return null; const B=arMapTplBands(I); ARX.mtLast={I,B}; if(!B.length) return null;
  const sc=L.map(T=>[T,arMapTplScore(I,B,T)]).sort((a,b)=>b[1]-a[1]); ARX.mtSc=sc.slice(0,3).map(([T,s])=>T.text+':'+s.toFixed(3)); ARX.mtMs=performance.now()-t0; const [T,s]=sc.find(([T,s])=>s>=arMapTplMin(T))||[];
  ARX.mtNear=!T&&sc.length>0&&sc[0][1]>=.8; /* b409: 문턱 근처(.80~) = 제목이 막 나타나는 중 → arMapWatch 가 그림만 다시 봄 */
  if(!T||s<arMapTplMin(T)) return null; const s2=sc.find(([U])=>U.text!==T.text); if(s2&&s-s2[1]<AR_MAPTPL_MG) return null; return {text:T.text,boss:T.boss,sc:s,ms:ARX.mtMs}; }
function arMapCanon(T){ const r=AR_BMAP.find(([n,id])=>id===T.boss&&arNorm(n)===T.name); if(!r) return null; const dw=T.diff?(AR_DIFFW.find(([w,id])=>id===T.diff)||[])[0]:null; const s=r[0]+(dw?' <'+dw+'>':''); const D=arDetectBMap(s); return D&&D.boss===T.boss&&D.diff===T.diff&&D.kind===T.kind?s:null; }
/* b405: 좁은 제목 줄의 그림을 엄격 .95 이상 확인한 경우만 같은 실제 픽셀 줄을 OCR. 난도는 템플릿 라벨에서 가져오지 않음. */
function arMapTplOcrLine(src,H){ const L=ARX.mtLast; if(!L?.I.narrowBand||H.sc<.95) return null; let band=null,best=.95;
  for(const T of arMapTplLoad().filter(T=>T.text===H.text)) for(const B of L.B){ const sc=arMapTplScore(L.I,[B],T); if(sc>=best){ best=sc; band=B; } } if(!band) return null;
  const sw=src.videoWidth||src.width,sh=src.videoHeight||src.height,r=arR('map',src),q=1.0667,dx=Math.min(r.w*sw*.5,57*arUS(src,sh)),pad=3,w=band.x1-band.x0+pad*2+1,h=band.y1-band.y0+pad*2+1,cv=document.createElement('canvas'); cv.width=w*3;cv.height=h*3;
  cv.getContext('2d').drawImage(src,r.x*sw+dx+(band.x0-pad)/q,r.y*sh+(band.y0-pad)/q,w/q,h/q,0,0,cv.width,cv.height); return cv; }
function arMapTplDiff(t,H,src){ if(!H||H.sc<.95||ARX.mapSt?.boss!==H.boss) return false;
  const raw=String(t||''), tag=raw.match(/<\s*(이지|노멀|노말|하드|카오스|익스트림)\s*>\s*$/m)||raw.match(/[가-힣](이지|노멀|노말|하드|카오스|익스트림)[:：>]?\s*$/m),d=tag&&AR_DIFFW.find(([w])=>w===tag[1]),b=findBoss(H.boss); if(!d||!b?.diffs.includes(d[1])) return false; /* b417 (t538u): 꺾쇠 없이 맵 이름에 붙어 읽힌 '유산이지:' 도 인정. 띄어 쓴 '끗 하드'(b405)는 그대로 거부 */
  ARX.runDiff={boss:H.boss,diff:d[1]}; ARX.mapSrc='템플릿+난도OCR'; ARX.tplNoDiff=true; try{ arMapGot(H.text,src); }finally{ ARX.tplNoDiff=false; } return true; }
function arMapTplLearn(I,B,text,now){ if(ARX.cfg.mapTpl===false||!I||!B) return false; const T=arDetectBMap(text); if(!T||!T.kind.includes('r')||!(T.sc>=.8)) return false; /* 오독 저장 방지: 맵 표에서 인정된 이름 + 같은 보스 보상 상자 확정(독립 확인) — 저장 이름은 OCR 글자가 아니라 표의 정식 이름 */
  if(!((ARX.rwl&&ARX.rwl.boss===T.boss)||(ARX.lock&&ARX.lock.boss===T.boss))) return false; const canon=arMapCanon(T); if(!canon) return false; const L=arMapTplLoad(); if(L.some(x=>x.text===canon)) return false;
  const cand=B.filter(b=>b.y1-b.y0>=12&&b.x1-b.x0>=60); if(cand.length!==1) return false; /* 깨끗한 잘림: 이름 줄이 하나 */ const c=arMapTplCut(I,cand[0]); let ink=0; for(const p of c.d) if(p>60) ink++; if(ink<c.d.length*.04||ink>c.d.length*.6) return false;
  const P=ARX.mtPend||(ARX.mtPend={}), p=P[canon]; if(!p||now-p.t<500){ if(!p) P[canon]={...c,t:now}; return false; }
  if(Math.abs(p.w-c.w)>1||Math.abs(p.h-c.h)>1){ P[canon]={...c,t:now}; return false; } const w=Math.min(p.w,c.w), h=Math.min(p.h,c.h), A=new Uint8Array(w*h), Bq=new Uint8Array(w*h); for(let j=0;j<h;j++) for(let i=0;i<w;i++){ A[j*w+i]=p.d[j*p.w+i]; Bq[j*w+i]=c.d[j*c.w+i]; }
  if(arRawNcc(A,Bq)<.9){ P[canon]={...c,t:now}; return false; } const avg=new Uint8Array(w*h); for(let i=0;i<avg.length;i++) avg[i]=(A[i]+Bq[i]+1)>>1; const N=arMapTplPrep({d:avg,w,h});
  for(const X of L){ if(Math.abs(X.w-w)>4||Math.abs(X.h-h)>3) continue; const J={v:avg,W:w,H:h}; let s=-1; for(let dx=-3;dx<=3;dx++) for(let dy=-2;dy<=2;dy++){ const Y={...X}; s=Math.max(s,arMapTplAt({v:J.v,W:J.W,H:J.H},X,dx,dy)); } if(s>=.85) return false; }
  let U=[]; try{ U=JSON.parse(localStorage.getItem('arMapTpl')||'[]'); }catch(e){} let bin=''; for(const b of avg) bin+=String.fromCharCode(b); U.push({text:canon,boss:T.boss,w,h,d:btoa(bin),user:true}); try{ localStorage.setItem('arMapTpl',JSON.stringify(U)); }catch(e){ return false; } ARX.mtT=null; delete P[canon]; try{ arLog('맵 이름 템플릿 저장: '+canon); }catch(e){} return true; }
function arMapWatch(src){ if(!src) return; const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return; const r=arR('map',src), now=Date.now();
  const sm=ARX.msm||(ARX.msm=document.createElement('canvas')); if(sm.width!==96)sm.width=96; if(sm.height!==16)sm.height=16; const g=sm.getContext('2d',{willReadFrequently:true}); g.drawImage(src,r.x*sw,r.y*sh,r.w*sw,r.h*sh,0,0,96,16);
  const d=g.getImageData(0,0,96,16).data, p=ARX.mprev; let diff=0; if(p) for(let i=0;i<d.length;i+=4) diff+=Math.abs(d[i]-p[i])+Math.abs(d[i+1]-p[i+1])+Math.abs(d[i+2]-p[i+2]);
  if(!p||diff/(96*16*3)>=3){ ARX.mChgT=now; ARX.mapOk=false; if(p) arNameReset(now,'맵 이름 칸 바뀜'); /* b436: 맵 이동 = 닉 다시 확정 */ if(p&&ARX.mapSt&&ARX.mapSt.kind==='b') arMapOcrBump(now); } /* b459: 전투 전용 맵에서 제목칸이 바뀌면 짧은 간격으로 다시 읽음 */ if(ARX.lock&&now-(ARX.lhT||0)>=200){ ARX.lhT=now; if(arHashDist(arMapHash(src),ARX.lock.hash)>AR_LOCK_DIST){ ARX.mapOk=false; ARX.mChgT=now; } } /* t537 */ if(ARX.rew&&ARX.rew.hash&&!ARX.rew.pend&&now-(ARX.rhT||0)>=200){ ARX.rhT=now; if(arHashDist(arMapHash(src),ARX.rew.hash)>AR_LOCK_DIST){ if(++ARX.rew.n>=2){ ARX.rew.pend=now; ARX.mapOk=false; ARX.mChgT=now; } } else ARX.rew.n=0; } /* t580: 맵 이름 칸 그림이 바뀜 → 바로 OCR 로 맵 이름 확인 (arRewCheck) */ ARX.mprev=Uint8ClampedArray.from(d);
  if(ARX.mapBusy&&now-(ARX.mOcrT||0)>(+ARX.cfg.ocrTimeout||6000)+2000) ARX.mapBusy=false;
  { let dk=false; try{ dk=arDarkScan(src); }catch(e){} if(dk) ARX.mapDarkT=now; else if(ARX.mapDarkT&&now-ARX.mapDarkT<800){ if(!ARX.mapAfterDark||now-ARX.mapAfterDark>400) arMapOcrBump(now); } } /* b459: 암전→밝아진 직후 맵 OCR을 0.25초 간격으로 약 2.5초 동안 재시도(상자 검색 문턱·전투 전용 맵 금지는 그대로) */
  const gap=(ARX.mapAfterDark&&now-ARX.mapAfterDark<2500)?250:(ARX.cfg.ocrEvery||3000);
  const need=(!ARX.mapOk&&now-(ARX.mChgT||0)<6000)||now-(ARX.mOcrT||0)>gap;
  /* b409 (t692): 맵 이름 그림(≈5ms)은 OCR 과 따로 — ① OCR 이 도는 중(p04: 2초 동안 그림 대조 막힘) ② 직전 그림 점수가 문턱 근처(p06: 제목이 나타나는 중 .86~.89 에서 멈추고 OCR 오독 '대기 맵'으로 확정 → 3초 뒤에야 다시 봄) 이면 0.2초마다 그림만 다시 대조. OCR·문턱·경쟁차 그대로 */
  if((need&&ARX.mapBusy)||(!need&&ARX.mtNear)){ if(now-(ARX.mtRetryT||0)<200) return; ARX.mtRetryT=now; let H=null; try{ H=arMapTplMatch(src); }catch(e){} ARX.mtLast=null; if(H){ ARX.mOcrT=now; ARX.mapSrc='템플릿'; ARX.mapTplHit=H; ARX.tplNoDiff=true; try{ arMapGot(H.text,src); } finally{ ARX.tplNoDiff=false; } const R=ARX.runDiff; if(!ARX.mapBusy&&!(R&&R.boss===H.boss)) ARX.mOcrT=0; /* 난도 모르면 다음 틱 기존 경로(그림+난도 OCR) */ } return; }
  if(!need||ARX.mapBusy) return;
  let mapLine=null,mapHint=null; { let H=null; try{ H=arMapTplMatch(src); }catch(e){} if(H){ ARX.mOcrT=now; ARX.mapSrc='템플릿'; ARX.mapTplHit=H; ARX.tplNoDiff=true; try{ arMapGot(H.text,src); } finally{ ARX.tplNoDiff=false; } const R=ARX.runDiff; if(R&&R.boss===H.boss) return; mapLine=arMapTplOcrLine(src,H); if(mapLine) mapHint=H; } } /* b380 (t416·t418): 템플릿은 '맵 이름'만 확정 — 벨로나 이지 판에서 배운 '솔라툼의 유산 <이지>' 그림이 하드 화면에도 .906 으로 맞아(난이도 두 글자만 다름) 하드인데 이지로 정해짐 → 하드 드롭(신념의 연마석·광기의 방어구 상자·혼돈의 칠흑 상자·생명 반지 상자) 후보에서 빠져 기록 안 됨. 난이도는 같은 판 전투 맵 OCR(runDiff), 없으면 이번 한 번 OCR 로 읽음 */ /* t627: 저장된 맵 이름 그림과 정확히 맞으면 OCR 없이 즉시 */
  if(!ARX.ocr){ if(!ARX.ocrP) try{ arOcrLoad(); }catch(e){} return; }
  ARX.mapBusy=true; ARX.mOcrT=now; const gen=ARX.mOcrGen||0; const cv=mapLine||arMapCrop(src,sw,sh,r); const LI=ARX.mtLast||(()=>{ try{ const I=arMapTplImg(src); return I&&{I,B:arMapTplBands(I)}; }catch(e){ return null; } })(); ARX.mtLast=null;
  return arOcr(cv,150,1).then(t=>{ if(gen!==(ARX.mOcrGen||0)) return; ARX.mapSrc='OCR'; arMapGot(t,src); if(mapHint) arMapTplDiff(t,mapHint,src); try{ if(LI) arMapTplLearn(LI.I,LI.B,t,Date.now()); }catch(e){} }).catch(()=>{}).finally(()=>{ if(gen===(ARX.mOcrGen||0)) ARX.mapBusy=false; }); }
function arMapGot(t,src){ { ARX.mapText=t; let MS=null; try{ MS=arMapState(t,Date.now()); }catch(e){} arRewCheck(MS,src); if(ARX.rwl&&(!MS||MS.boss!==ARX.rwl.boss||!MS.kind.includes('r'))) return; if(ARX.lock){ const r=arLockCheck(src,t); if(r){ if(r!=='stop'){ ARX.mapOk=true; ARX.mOther=0; const b=arDetectBoss(t); if(b) arMapHit(b,Date.now()); } return; } } const b=arDetectBoss(t), n2=Date.now();
    if(b){ ARX.mapOk=true; ARX.mOther=0; const ch=arMapHit(b,n2); if(ch){ ARX.mapMs=n2-(ARX.mChgT||n2); arLivePaint(); } }
    else if(arNorm(t).length>=2){ ARX.mapOk=++ARX.mOther>=2; if(ARX.mOther>=2){ ARX.mapDet=null; if(!ARX.mapSt) arClrLeave(Date.now()); /* t602: 맵 상태가 남아 있으면(잡음 읽기) 측정 유지 — 예전엔 전투 중 잡음 2번에 진행 시간이 0초로 되돌아감 */ if(ARX.det.boss){ ARX.box=null; ARX.det.boss=''; ARX.det.diff=''; ARX.det.src=''; arLivePaint(); } } /* t522: 보상 맵 나가면 상자도 해제 */ } } }
/* b287: 연결된 영상 분석 시작 (테스트는 <video src=mp4> 로 바로 부름). 메인 스레드엔 64x16 배너 비교만 매 프레임 — 나머지는 바뀐 프레임만·예산 안에서·Worker */
/* b359: 인식 시계 = Worker 안 setInterval → postMessage. 브라우저 탭이 뒤로 가거나 최소화돼도(크롬은 숨은 탭 타이머를 1초에 1번으로 묶음) 0.1초 그대로.
   Worker 를 못 만들면 그냥 setInterval. arTick 은 숫자 id, arUntick 으로 멈춤 (예전 clearInterval 숫자도 그대로 받음) */
const AR_TK={w:null,f:new Map(),n:0,off:false};
function arTickW(){ if(AR_TK.w||AR_TK.off) return AR_TK.w; try{ const u=URL.createObjectURL(new Blob(['const T={};onmessage=e=>{const[c,i,ms]=e.data;if(c==="s")T[i]=setInterval(()=>postMessage(i),ms);else{clearInterval(T[i]);delete T[i];}}'],{type:'text/javascript'}));
  AR_TK.w=new Worker(u); AR_TK.w.onmessage=e=>{ const f=AR_TK.f.get(e.data); if(f) try{ f(); }catch(err){ console.warn('[arTick]',err); } }; }catch(e){ AR_TK.off=true; AR_TK.w=null; } return AR_TK.w; }
function arTick(fn,ms){ const w=arTickW(); if(!w) return setInterval(fn,ms); const id=1e6+(++AR_TK.n); AR_TK.f.set(id,fn); w.postMessage(['s',id,ms]); return id; }
function arUntick(id){ if(!id) return; if(AR_TK.f.has(id)){ AR_TK.f.delete(id); try{ AR_TK.w.postMessage(['c',id]); }catch(e){} } else clearInterval(id); }
/* b470: 전투 분석 창. 오른쪽(또는 옮겨 둔) BATTLE STATISTICS.
 * 버튼이 빨강(측정종료)이면 측정 중이라 기록하지 않음. 연두(측정시작)이고 글자도 시작일 때만, 같은 전투 시간·총합 데미지가 두 번 맞으면 그 캐릭터의 보스 줄에 저장.
 * 몬스터 처치·획득 경험치는 읽지 않음. OCR 은 전용 워커라 맵·닉 워커를 막지 않음. */
function arBtPx(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height; if(!sw||!sh) return null;
  const cv=ARX.btCv||(ARX.btCv=document.createElement('canvas')); const sc=sh>1400?2:1; cv.width=Math.round(sw/sc); cv.height=Math.round(sh/sc);
  const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(src,0,0,cv.width,cv.height); return {cv,sc,w:cv.width,h:cv.height}; }
function arBtCol(r,g,b){ if(g>=140&&b<110&&g>r+5&&g>b+60&&r>60&&r<230) return 'g'; if(r>=115&&r<=220&&g<85&&b>=40&&b<=160&&r>g+60&&r>b+15) return 'r'; return ''; }
function arBtFind(src){ const P=arBtPx(src); if(!P) return []; const {w,h,sc}=P, d=P.cv.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data, k=h/1080, step=2;
  const minW=180*k|0, maxW=340*k|0, rows=[];
  const pix=(x,y)=>{ const i=(y*w+x)*4; return [d[i],d[i+1],d[i+2]]; };
  for(let y=40*k|0;y<h-30*k;y+=step){ let x=0; while(x<w-40){ const p=pix(x,y), col=arBtCol(p[0],p[1],p[2]); if(!col){ x+=4; continue; }
    let x0=x, last=x, gap=0, nb=0, nl=0, xx=x; while(xx<w&&gap<12){ const q=pix(Math.min(xx,w-1),y), c2=arBtCol(q[0],q[1],q[2]);
      if(c2===col){ nb++; last=xx; gap=0; } else if(Math.min(q[0],q[1],q[2])>155||q[0]+q[1]+q[2]>500){ nl++; last=xx; gap=0; } else { gap+=step; if(gap>=12) break; } xx+=step; }
    const width=last-x0; if(width>=minW&&width<=maxW&&nb>=(width/step)*0.35) rows.push({c:col,x0,x1:last,y,nb,nl}); x=width<=maxW?Math.max(x+6,last+4):x0+8; } }
  const bands=[]; for(const r of rows){ let hit=null; for(const b of bands) if(b.c===r.c&&Math.abs((b.x0+b.x1)/2-(r.x0+r.x1)/2)<40&&r.y-b.y1>=0&&r.y-b.y1<=10){ hit=b; break; }
    if(hit){ hit.y1=r.y; hit.x0=Math.min(hit.x0,r.x0); hit.x1=Math.max(hit.x1,r.x1); hit.n++; hit.nl+=r.nl; } else bands.push({c:r.c,x0:r.x0,x1:r.x1,y0:r.y,y1:r.y,n:1,nl:r.nl}); }
  const out=[]; for(const b of bands){ const hh=b.y1-b.y0+step, ww=b.x1-b.x0; if(hh<(28*k|0)||hh>(58*k|0)||b.n<8||b.nl<2) continue;
    const yA=b.y0-(140*k|0), yB=b.y0-(8*k|0); if(yA<0) continue; let dark=0, tot=0;
    for(let yy=yA;yy<yB;yy+=3) for(let xx=b.x0+6;xx<b.x1-6;xx+=4){ if(xx<0||xx>=w) continue; tot++; const q=pix(xx,yy); if(Math.max(q[0],q[1],q[2])<96) dark++; }
    const frac=tot?dark/tot:0; if(frac<0.55) continue;
    out.push({c:b.c,x:Math.round(b.x0*sc),y:Math.round(b.y0*sc),w:Math.round(ww*sc),h:Math.round(hh*sc),sc:frac}); }
  return out; }
function arBtCrop(src,x,y,w,h,s){ const cv=document.createElement('canvas'); cv.width=Math.max(1,Math.round(w*s)); cv.height=Math.max(1,Math.round(h*s));
  const g=cv.getContext('2d',{willReadFrequently:true}); g.imageSmoothingEnabled=true; g.drawImage(src,x,y,w,h,0,0,cv.width,cv.height); return cv; }
function arBtInk(cv){ const g=cv.getContext('2d',{willReadFrequently:true}), im=g.getImageData(0,0,cv.width,cv.height), d=im.data;
  for(let i=0;i<d.length;i+=4){ const o=Math.min(d[i],d[i+1],d[i+2])>165?0:255; d[i]=d[i+1]=d[i+2]=o; } g.putImageData(im,0,0); return cv; }
function arBtWLoad(){ if(ARX.btWP) return ARX.btWP; ARX.btWP=arOcrLoad().then(()=>window.Tesseract?Tesseract.createWorker('kor',1,{workerPath:new URL('ocr/worker.min.js',location.href).href,corePath:new URL('ocr/',location.href).href,langPath:new URL('ocr',location.href).href,gzip:false,workerBlobURL:false}):null).then(w=>ARX.btW=w).catch(()=>{ ARX.btWP=null; }); return ARX.btWP; }
async function arBtOcr(cv,thr){ await arBtWLoad(); const w=ARX.btW; if(!w) return ''; const g=cv.getContext('2d',{willReadFrequently:true}), im=g.getImageData(0,0,cv.width,cv.height), d=im.data;
  if(!(thr<0)){ for(let i=0;i<d.length;i+=4){ const v=Math.max(d[i],d[i+1],d[i+2]), o=v>thr?0:255; d[i]=d[i+1]=d[i+2]=o; } g.putImageData(im,0,0); }
  const pc=document.createElement('canvas'); pc.width=cv.width+24; pc.height=cv.height+24; const pg=pc.getContext('2d'); pg.fillStyle='#fff'; pg.fillRect(0,0,pc.width,pc.height); pg.drawImage(cv,12,12);
  let to; try{ const r=await Promise.race([w.recognize(pc), new Promise((_,rej)=>{ to=setTimeout(()=>rej(new Error('bt timeout')),6000); })]); return (r?.data?.text||'').trim(); }
  catch(e){ if(String(e).includes('bt timeout')&&ARX.btW===w){ ARX.btW=null; ARX.btWP=null; setTimeout(()=>{ try{ w.terminate?.(); }catch(_){} },50); } return ''; } finally{ clearTimeout(to); } }
function arBtKind(t){ const s=String(t||'').replace(/\s+/g,''); if(/종료|종로/.test(s)) return 'stop'; if(/시작|측정/.test(s)) return 'start'; return ''; }
function arBtParse(text){ const lines=String(text||'').replace(/([:：])\s*-/g,'$1').split(/\n/).map(s=>s.trim()).filter(Boolean);
  const tm=lines.join('\n').match(/(\d{1,2})\s*[:：]\s*(\d{2})\s*[:：]\s*(\d{2})/);
  let time=null; if(tm){ const h=+tm[1],m=+tm[2],s=+tm[3]; if(h<24&&m<60&&s<60&&typeof fightFmtTime==='function') time=fightFmtTime(h*3600+m*60+s); }
  let di=lines.findIndex(s=>/데미|대미|해미/.test(s)&&!/경험/.test(s)); let blob=di>=0?lines[di]+' '+(lines[di+1]&&!/경험|처치/.test(lines[di+1])?lines[di+1]:''):'';
  if(!/[조억]/.test(blob)){ const cand=lines.find(s=>/[조억]/.test(s)&&!/경험|처치/.test(s)); if(cand) blob=cand; }
  const dmg=/[조억만]/.test(blob)&&typeof fightParseDmg==='function'?fightParseDmg(blob):null;
  return {time,dmg:dmg>0?dmg:null}; }
function arBtNote(o){ const v=ARX.video, t=v&&isFinite(v.currentTime)?+v.currentTime.toFixed(2):0; (ARX.btLog=ARX.btLog||[]).push(Object.assign({t},o)); if(ARX.btLog.length>500) ARX.btLog.splice(0,ARX.btLog.length-400); }
function arBtRemember(now){ const M=ARX.mapSt, boss=(M&&M.boss)||ARX.det.boss||''; if(!boss) return;
  const kind=String((M&&M.kind)||''), on=kind.includes('b')||kind.includes('r')||ARX.det.boss===boss;
  if(!on&&!(ARX.btLatch&&ARX.btLatch.boss===boss)) return;
  ARX.btLatch={boss,diff:(M&&M.diff)||ARX.det.diff||'',cid:ARX.det.cid||(ARX.btLatch&&ARX.btLatch.cid)||'',t:now}; }
/* b473 (원모님 규칙 2026-12-08): 전투 분석 창의 시간은 '그 보스의 보상 맵에서 보상 상자를 인식 중'(보상 세션, arBossState()==='rew')일 때만 읽고,
 * 그 세션의 보스에만 붙인다. 세션 밖(전투 맵·대기 맵·이동 중·다른 보스 맵)에서는 읽지도 저장하지도 않는다.
 * (예전: 맵 이름만 보상·대기를 겸해도(검마 거인의 심장·루시드 시계탑) 또는 남아 있던 옛 보스(det.boss·래치)만 있어도 대상이 되어,
 *  창에 남은 옛 시간이 다음 보스(세렌·검마·루시드)에 덮어 쓰였다) */
function arBtTarget(){ let st=''; try{ st=arBossState(); }catch(e){ st=''; } if(st!=='rew') return null;
  const L=ARX.rwl, R=ARX.rew, boss=(L&&L.boss)||ARX.det.boss||(R&&R.boss)||''; if(!boss) return null;
  const same=ARX.det.boss===boss;
  return {boss,diff:(same&&ARX.det.diff)||(L&&L.diff0)||(R&&R.boss===boss&&R.diff)||'',cid:ARX.det.cid||''}; }
/* 조 앞자리가 한 글자 빠진 읽기(386조→86조)는, 억 이하가 같고 조 숫자가 더 길며 그 끝과 같으면 더 온전한 값 */
function arBtLongerJo(prev,next){ const U=1e12; if(!(next>prev)||Math.round(prev%U)!==Math.round(next%U)) return false; const a=String(Math.floor(prev/U)), b=String(Math.floor(next/U)); return b.length>a.length&&b.endsWith(a); }
/* 파티 1인이면 총합 데미지는 저장하지 않음. 캐릭터·보스를 모르면 파티로 보고 데미지도 남김 */
function arBtIsSolo(cid,boss){ try{ const c=(S.characters||[]).find(x=>x.id===cid); if(!c||!boss||typeof curParty!=='function') return false; return curParty(c,boss)<2; }catch(e){ return false; } }
function arBtCommit(r){ const T=arBtTarget(); if(!T||!T.boss){ arBtNote({color:'g',why:'noboss',time:r.time,dmg:r.dmg}); return; }
  const cid=ARX.det.cid||T.cid; if(!cid){ arBtNote({color:'g',why:'nocid',boss:T.boss,time:r.time,dmg:r.dmg}); return; }
  const solo=arBtIsSolo(cid,T.boss);
  const sec=fightParseTime(r.time); const dmg=solo?0:r.dmg;
  if(!(sec>0)||(!solo&&!(dmg>0))){ arBtNote({color:'g',why:'parse',boss:T.boss,time:r.time,dmg:r.dmg,solo}); return; }
  const sig=sec+'|'+dmg; if(ARX.btSig&&ARX.btSig.sig===sig&&ARX.btSig.boss!==T.boss){ arBtNote({color:'g',why:'stale',boss:T.boss,from:ARX.btSig.boss,time:r.time,dmg,solo}); return; } /* b473: 이미 다른 보스에 쓴 옛 창 값은 새 측정(빨강)이 있기 전엔 다른 보스에 쓰지 않음 */
  const key=T.boss+'|'+sec+'|'+dmg; if(ARX.btWrote){ const bits=ARX.btWrote.split('|'); const longer=!solo&&bits[0]===T.boss&&+bits[1]===sec&&arBtLongerJo(+bits[2],dmg); if(!longer){ arBtNote({color:'g',why:ARX.btWrote===key?'same':'held',boss:T.boss,time:r.time,dmg,solo}); return; } }
  let ok=false; try{ ok=fightLive(cid,T.boss,sec,dmg); }catch(e){ ok=false; }
  if(ok){ ARX.btWrote=key; ARX.btSig={sig,boss:T.boss}; if(solo) ARX.btSoloDone=T.boss; try{ arLog(`전투 시간 기록: ${(findBoss(T.boss)||{}).name||T.boss} ${r.time}${solo?'':(' '+fightFmtDmg(dmg))}`); }catch(e){} }
  arBtNote({color:'g',why:ok?'saved':'keep',boss:T.boss,cid,time:r.time,dmg,solo,saved:!!ok}); }
async function arBtRead(src,hit,solo){ const btn=await arBtOcr(arBtInk(arBtCrop(src,hit.x,hit.y,hit.w,hit.h,3)),-1); const kind=arBtKind(btn);
  if(kind!=='start') return {kind,btn};
  const ph=Math.round(hit.w*0.72), y=Math.max(0,hit.y-ph), vh=hit.y-y;
  const text=await arBtOcr(arBtCrop(src,hit.x,y,hit.w,vh,3),145); const p=arBtParse(text);
  if(solo&&p.time) return {kind,btn,text,time:p.time,dmg:null};
  const vx=Math.round(hit.w*0.46), values=await arBtOcr(arBtCrop(src,hit.x+vx,y,hit.w-vx,vh,3),140); const pv=arBtParse(values);
  const time=p.time||pv.time;
  if(solo) return {kind,btn,text,time,dmg:null};
  const dmg=(pv.dmg&&(!p.dmg||pv.dmg===p.dmg||arBtLongerJo(p.dmg,pv.dmg)))?pv.dmg:p.dmg;
  return {kind,btn,text,time,dmg}; }
function arBtWatch(src){ if(!src||ARX.cfg.btOff) return;
  /* b473: 보상 세션 밖이면 OCR 은 안 하고 빨강(새 측정) 픽셀 검사만 1.5초에 한 번. 1인 저장 뒤에도 같은 방식 */
  const T0=arBtTarget(); let hold=false;
  if(ARX.btSoloDone&&T0&&T0.boss!==ARX.btSoloDone){ ARX.btSoloDone=''; ARX.btWrote=''; ARX.btPend=null; }
  if(!T0||ARX.btSoloDone){ hold=true; if(!T0) ARX.btPend=null; if(Date.now()-(ARX.btT||0)<1500) return; }
  const now=Date.now(); if(ARX.btBusy||now-(ARX.btT||0)<350) return;
  let hits=[]; try{ hits=arBtFind(src); }catch(e){ return; } ARX.btT=now; if(!hits.length) return;
  if(hits.some(h=>h.c==='r')){ if(ARX.btMode!=='r') ARX.btSig=null; ARX.btMode='r'; ARX.btPend=null; if(ARX.btSoloDone){ ARX.btSoloDone=''; ARX.btWrote=''; } ARX.btRedN=(ARX.btRedN||0)+1; if(ARX.btRedN>=2) ARX.btWrote=''; arBtNote({color:'r',n:hits.length}); return; }
  if(hold){ ARX.btMode='g'; return; } /* 초록(측정 끝)만 보임: 새 측정 판별용 상태만 갱신 */
  if(ARX.btSoloDone){ const T=arBtTarget(); if(!T||T.boss===ARX.btSoloDone) return; ARX.btSoloDone=''; ARX.btWrote=''; ARX.btPend=null; }
  ARX.btRedN=0; const hit=hits.filter(h=>h.c==='g').sort((a,b)=>b.sc-a.sc)[0]; if(!hit) return;
  const Tg0=arBtTarget(), soloGuess=!!(Tg0&&arBtIsSolo(ARX.det.cid||Tg0.cid,Tg0.boss));
  if(soloGuess&&typeof ARX.btPend==='string'&&ARX.btPend.startsWith('t|')){ ARX.btBusy=true;
    const ph=Math.round(hit.w*0.72), y=Math.max(0,hit.y-ph);
    arBtOcr(arBtCrop(src,hit.x,y,hit.w,hit.y-y,3),145).then(text=>{ const time=arBtParse(text).time, want=String(ARX.btPend||'').slice(2); const Tg=arBtTarget(), solo=!!(Tg&&arBtIsSolo(ARX.det.cid||Tg.cid,Tg.boss));
      if(!(solo&&want)){ arBtNote({color:'g',kind:'start',why:'ocr',text:String(text||'').slice(0,40),solo}); return; }
      if(time&&time!==want){ ARX.btPend='t|'+time; arBtNote({color:'g',kind:'start',why:'wait',time,dmg:0,solo:true}); return; }
      arBtCommit({time:want,dmg:null});
    }).catch(()=>{}).finally(()=>{ ARX.btBusy=false; }); return; }
  ARX.btBusy=true;
  arBtRead(src,hit,soloGuess).then(r=>{ if(!r) return; if(r.kind!=='start'){ ARX.btMode=r.kind==='stop'?'r':''; ARX.btPend=null; arBtNote({color:'g',kind:r.kind||'',why:'btn',btn:r.btn||''}); return; }
    const Tg=arBtTarget(), solo=!!(Tg&&arBtIsSolo(ARX.det.cid||Tg.cid,Tg.boss));
    if(!r.time||(!solo&&!(r.dmg>0))){ arBtNote({color:'g',kind:'start',why:'ocr',text:(r.text||'').slice(0,80),solo}); return; }
    const key=solo?('t|'+r.time):(r.time+'|'+r.dmg); ARX.btMode='g'; if(ARX.btPend===key){ arBtCommit(r); ARX.btPend=null; } else { ARX.btPend=key; arBtNote({color:'g',kind:'start',why:'wait',time:r.time,dmg:solo?0:r.dmg,solo}); }
  }).catch(()=>{}).finally(()=>{ ARX.btBusy=false; }); }
function arStart(v){ /* b385: reconnect/restart must own exactly one set of clocks. */
  for(const k of ['nTimer','timer','wTimer','boxTimer','logTimer','pfTimer','uiTick','btTimer']){arUntick(ARX[k]);ARX[k]=0;}
  const gen=ARX.startGen=(ARX.startGen||0)+1; ARX.btSig=null; ARX.video=v; ARX.sessRec=[]; ARX.rewOff=null; ARX.boxCand=null; ARX.rewFlips=0; /* b431 */ ARX.fq=null; ARX.tmLast=null; ARX.tmFight=0; ARX.tmRew=0; ARX.tmKill=0; ARX.fight=null; ARX.fightHits=0; ARX.fightBlk=0; ARX.fightN=0; ARX.fightBarN=0; /* b433 */ /* b335: 라이브 시작마다 PIP 득템 목록 새로 */ ARX.lastOcr=0; ARX.pf=null; arPf(); ARX.btPend=null; ARX.btWrote=''; ARX.btMode=''; ARX.btLatch=null; ARX.btLog=[]; ARX.btBusy=false; ARX.btRedN=0; ARX.btSoloDone=''; try{ arOcrLoad(); }catch(e){ ARX.ocrErr=true; } try{ arWorker(); }catch(e){ ARX.wk=null; ARX.wkOff=String(e); }
  ARX.nprev=null; ARX.nameOk=false; arUntick(ARX.nTimer); ARX.mprev=null; ARX.mOther=0; ARX.nTimer=arTick(()=>{ if(ARX.video){ const sv=arSrc(); arNameWatch(sv); arMapWatch(sv); try{ arFightWatch(sv); }catch(e){} try{ arPendFlush(); }catch(e){} } },100); /* t603: 0.1초. 전투 분석은 아래 별도 시계라 맵 인식을 늦추지 않음 */
  ARX.btTimer=arTick(()=>{ if(ARX.video){ try{ arBtWatch(arSrc()); }catch(e){} } },400);
  ARX.timer=arTick(()=>{ if(!ARX.video) return; const n=Date.now(); if(arBossState()!=='rew'&&n-(ARX.frT||0)<1000/Math.max(.5,ARX.cfg.fps)-20) return; ARX.frT=n; arFrame(arSrc()); },100); /* t603: 보상 맵(보상 인식 중)이면 0.1초마다, 아니면 설정 fps */
  if(ARX.cfg.watchFps>0){ if(v.requestVideoFrameCallback){ const loop=(now,meta)=>{ if(ARX.video!==v||ARX.startGen!==gen) return; ARX.rvfcT=performance.now(); arPf().frames++; if(arRewOn()){ arBannerWatch(v,meta); arAirWatch(v); } if(ARX.airHot&&!ARX.itemBusy){ const sh=v.videoHeight; if(sh) arItemStep(v,sh); } v.requestVideoFrameCallback(loop); }; v.requestVideoFrameCallback(loop); ARX.wTimer=arTick(()=>{ if(ARX.video!==v||performance.now()-(ARX.rvfcT||0)<250) return; if(arRewOn()){ arBannerWatch(v); arAirWatch(v); } if(ARX.airHot&&!ARX.itemBusy){ const sh=v.videoHeight; if(sh) arItemStep(v,sh); } },Math.round(1000/ARX.cfg.watchFps)); /* b359: 탭이 뒤로 가면 프레임 콜백이 멈춤 → 0.25초 넘게 안 오면 Worker 시계로 대신 */ } else ARX.wTimer=arTick(()=>{ if(ARX.video&&arRewOn()){ arBannerWatch(ARX.video); arAirWatch(ARX.video); } },Math.round(1000/ARX.cfg.watchFps)); }
  ARX.boxTimer=arTick(()=>{ if(ARX.video&&!ARX.boxBusy&&(ARX.cfg.boxAlways!==false||arRewMap(Date.now()))&&(!arBoxOk()||(ARX.rwl?.mapOnly&&!ARX.box))) arBoxStep(arSrc(),false).catch(()=>{}); },AR_BOX_REW_MS); /* t547: 보상 맵에선 프레임(1/fps)과 별도로 0.2초 */
  ARX.logTimer=arTick(()=>{ if(ARX.ocr&&ARX.video) arLogFrame(arSrc()); },Math.round(1000/Math.max(1,ARX.cfg.logFps)));
  ARX.pfTimer=arTick(()=>{ try{ arPerfPaint(); }catch(e){} },1000); arUntick(ARX.uiTick); ARX.uiTick=arTick(()=>{ try{ arPipLive(); }catch(e){} },200); /* b359: 다른 탭이어도 PIP 0.2초마다 갱신 */ arBtnPaint(); arPanel(true); }
function arDisconnect(){ ARX.startGen=(ARX.startGen||0)+1; ARX.btSig=null; ARX.btBusy=false; ARX.btSoloDone=''; arUntick(ARX.btTimer); ARX.btTimer=0; try{ arSnapStop(); }catch(e){} ARX.rew=null; ARX.rwl=null; ARX.recPend=[]; try{ arMesoFlush(Date.now(),true); }catch(e){} arUntick(ARX.nTimer); ARX.nTimer=0; arUntick(ARX.uiTick); ARX.uiTick=0; ARX.nLock=null; ARX.nSw=null; ARX.nDrop=null; /* b351: 연결 끊김 = 세션 끝 */ arUntick(ARX.pfTimer); arUntick(ARX.logTimer); arUntick(ARX.wTimer); arUntick(ARX.boxTimer); ARX.bq=[]; (ARX.abuf||[]).forEach(e=>e.bmp&&e.bmp.close()); ARX.abuf=[]; ARX.alocs=[]; ARX.airT=0; ARX.bprev=null; ARX.logPrev=[]; arUntick(ARX.timer); ARX.timer=0; ARX.stream?.getTracks().forEach(t=>t.stop()); ARX.stream=null; ARX.video?.remove(); ARX.video=null; ARX.tracks=[]; ARX.iprev=null; ARX.hits={}; ARX.det={cid:'',boss:'',diff:'',src:''}; ARX.box=null; arBtnPaint(); arPanelPaint(); }
function arBtnPaint(){ const b=$('#tabs [data-tab="auto"]'); if(b) b.classList.toggle('arlive',!!ARX.stream); arPanelPaint(); } // b294: 헤더 버튼 대신 탭에 초록 점
/* 패널: 상태 · 인식 결과 · 수동 선택 · 영역 맞추기(미리보기 드래그) · OCR 미리보기 */
let arRegionSel='item';
/* b294: 패널 = '보스 득템 자동 기록' 탭 내용 (예전 오른쪽 위 작은 떠 있는 패널 대신). 탭이 아닐 땐 그리지 않음 */
function renderAuto(){ const v=$('#view'); v.innerHTML='<div id="arPanel" class="ar-dash"></div>'; ARX.liveSig=''; if(!ARX.uiTimer) ARX.uiTimer=setInterval(()=>{ try{ arLivePaint(); }catch(e){} },200); /* t567: 탭 열려 있으면 0.2초마다 바뀐 칸만 갱신 */ arPanelBind(v.firstChild); arPanelPaint(); }
function arPanel(open){ if(open&&typeof tab!=='undefined'&&tab!=='auto'&&typeof render==='function'){ tab='auto'; render(); return; } arPanelPaint(); }
function arPanelBind(p){ {
    p.addEventListener('click',e=>{ const a=e.target.closest('[data-ar]')?.dataset.ar; if(!a) return;
      if(a==='guide') return; if(a==='stop') arDisconnect(); else if(a==='connect') arConnect(); else if(a.startsWith('pick:')){ const [,i,k]=a.split(':'), A=(ARX.amb||[])[+i]; if(A){ ARX.amb.splice(+i,1); arRecord(k,A.score,A.via+' 직접 고름'); arPanelPaint(); } }
      else if(a==='bindmap'){ const t=arNorm(ARX.mapText), bid=ARX.cfg.boss; if(t&&bid){ ARX.cfg.mapAlias[t]={boss:bid,diff:''}; arSave(); arLog(`맵 등록: ${ARX.mapText} → ${findBoss(bid)?.name}`); } }
      else if(a==='reset'){ const keep=ARX.cfg.mapAlias; ARX.cfg=Object.assign({},AR_DEF,{mapAlias:keep}); arSave(); }
      arPanelPaint(); });
    p.addEventListener('change',e=>{ const n=e.target.name; if(!n) return; if(n==='on') ARX.cfg.on=e.target.checked; else if(n==='prevOn') ARX.cfg.prev=e.target.checked?(ARX.cfg.prev||1):0; else if(n==='air') ARX.cfg.air=e.target.checked; else if(n==='cid'||n==='boss') ARX.cfg[n]=e.target.value; else ARX.cfg[n]=+e.target.value; arSave(); arPanelPaint(); });
    }
  }
/* t565: 캐릭터·현재 보스·해상도 칸만 따로 그림 — 0.2초 감시(nTimer)마다 바뀌었으면 바로 (전엔 패널 전체 다시 그리기가 '포커스 있으면 건너뜀'+서명에 보스 상태 없음 → 버튼 눌러야 갱신) */
/* t567: 자동 기록 탭에 방금 읽은 메소(저장은 1분 간격이어도 표시는 즉시)·클리어 시간(진행 중 경과 / 최근 기록) */
/* b351 (t657): PIP 보유 메소 칸 — 머리줄 '보유 메소 (MM/DD HH:MM)' = 마지막으로 인식한 시각, 아래 줄 금액(인벤+창고). 이번 연결에서 읽은 값(mesoSeen) 우선, 없으면 저장된 값(mesoOf), 없으면 '-' */
function arPipMesoHtml(c){ let v=null, at=0; const m=ARX.mesoSeen; if(c&&m&&m.cid===c.id){ v=(+m.inv||0)+(+m.sto||0); at=m.at; } else if(c&&typeof mesoOf==='function'){ const o=mesoOf(c); if(o&&o.inv>=0){ v=(+o.inv||0)+(+o.sto||0); at=o.at||0; } }
  const p2=n=>String(n).padStart(2,'0'), d=at?new Date(at):null, ts=d?` (${p2(d.getMonth()+1)}/${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())})`:'';
  return `<div class="ar-pmh muted">보유 메소${ts}</div><div class="ar-pmv">${v!=null?esc(fmtMesoFull(v).replace(/메소$/,'')):'-'}</div>`; }
function arMesoLine(){ const m=ARX.mesoLast; if(!m||!(m.inv>=0)||(ARX.det.cid&&m.cid!==ARX.det.cid)) return ''; return `<div class="ar-meso muted">보유 메소(인식): <b>${fmtMesoFull((+m.inv||0)+(+m.sto||0))}</b>${m.sto!=null?' · 인벤+창고':''}</div>`; }
function arClrLine(){ return ''; } /* t603: 자동 기록 탭 '클리어 시간' 줄 제거 */
function arClrLineOld(){ const C=ARX.clr, now=Date.now(), mmss=t=>`${Math.floor(t/60)}분 ${String(t%60).padStart(2,'0')}초`; if(C&&!C.practice&&arClrRun()){ let st=null; if(C.reads?.length){ const lim=C.lim||Math.ceil((C.reads[0].rem+1)/60)*60; st=arMedian(C.reads.map(x=>x.t-(lim-x.rem)*1000)); } else if(C.mapT) st=C.mapT; if(st) return `<div class="ar-clr muted">클리어 시간: 진행 ${mmss(Math.max(0,Math.round((now-st)/1000)))}</div>`; }
  const b=ARX.det.boss||ARX.mapSt?.boss, d=ARX.det.boss?ARX.det.diff:ARX.mapSt?.diff; const k=b&&Object.keys(S.clears||{}).find(x=>x.startsWith(b+'|')&&(!d||x===b+'|'+d)), ck=k&&S.clears[k]; return ck&&ck.sec>0?`<div class="ar-clr muted">최근 클리어: ${mmss(ck.sec)}${ck.est?' (추정)':''}</div>`:''; }
/* t567: 공통 실시간 갱신 — 칸마다 HTML 이 바뀌었을 때만 씀(포커스·스크롤·열림 유지). 패널 전체 그리기를 0.2초마다 돌려도 바뀐 칸만 DOM 변경 → 앞으로 추가되는 표시도 arPanelPaint 안에서 그리면 자동 실시간 */
function arSetH(el,h){ if(!el) return false; if(el._arH===h) return false; const a=document.activeElement; if(a&&el.contains(a)&&el.closest('.ar-cset')) return false; const op=[...el.querySelectorAll('details')].map(d=>d.open); el.innerHTML=h; el._arH=h; el.querySelectorAll('details').forEach((d,i)=>{ if(op[i]) d.open=true; }); return true; }
/* b359: 대시보드 탭이 안 보여도(#arPanel 없음) PIP 창은 갱신 — 예전엔 arPanelLive 가 #arPanel 없으면 바로 끝나 PIP 캐릭터·보스·득템 목록이 멈춤 */
function arPipLive(){ if(!ARX.pip) return; const p=$('#arPanel'); if(p&&!p.hidden&&p.querySelector('.ar-g')) return; arPanelLive(document.createElement('div'),true); }
function arPanelLive(p,pipOnly){ p=p||$('#arPanel'); if(!p||(!pipOnly&&(p.hidden||!p.querySelector('.ar-g')))) return; const c=ARX.cfg, on=arLive(), q=s=>p.querySelector(s);
  const detC=S.characters.find(x=>x.id===ARX.det.cid), bst=arBossState(), detB=(ARX.det.boss&&findBoss(ARX.det.boss))||(bst&&bst!=='rew'&&ARX.mapSt&&findBoss(ARX.mapSt.boss)), detD=ARX.det.boss?ARX.det.diff:(ARX.mapSt?.diff||''), mapN=(AR_REWARD.find(m=>m[1]===ARX.det.boss)||[''])[0], acc=detC&&typeof accOf==='function'?accOf(detC):null;
  arSetH(q('.ar-cchar .ar-b'),(detC?`<div class="ar-who">${typeof avatar==='function'?avatar(detC):''}<div><div class="ar-big">${esc(detC.name)}</div><div class="muted">Lv.${esc(detC.level||'-')} ${esc(detC.job||'')}${acc?.name?' · '+esc(acc.name):''}${detC.world?' · '+esc(detC.world):''}</div></div></div>`
    :`<div class="ar-big dim">${on&&!ARX.unkName?'인식 중…':'-'}</div>`+arTeachHtml(on))+arMesoLine());
  /* b349: PIP 창 맨 위 현재 캐릭터 한 줄 (대시보드와 같은 내용, 0.2초마다 바뀐 것만) */
  if(ARX.pip){ const pd=ARX.pip.win.document, pc=pd.querySelector('.ar-pipchar'); if(pc) arSetH(pc,(detC?`${typeof avatar==='function'?avatar(detC):''}<b class="ar-pcn">${esc(detC.name)}</b>`:`<span class="muted">${on&&!ARX.unkName?'인식 중…':'미인식'}</span>${arTeachHtml(on)}` /* b351: PIP 에도 [이 캐릭터예요] (보상 맵에서 끊겨도 바로) */)+arPipStopBtn()+arPipMinBtn() /* b435 t585u: [화면 공유 종료] = 최소화 왼쪽 · b376: 레벨·직업·월드 빼고 오른쪽 위 [최소화]/[최소화 해제] */);
    arSetH(pd.querySelector('.ar-pipmeso'),arPipMesoHtml(detC)); }
  /* t603: '현재 보스' → '보상 맵 인식' — 대기/진행 상태 없음. 보상 상자로 보상 맵이 잡힌 동안만 초록 '보상 인식 중' + 보스, 아니면 '-' */
  { const cb=arPipCard(p); if(cb) arPipBind(cb); }
  if(ARX.pip&&ARX.pip.min){ const bb=ARX.pip.card.querySelector('.ar-b'); if(bb) arSetH(bb,arPipMinRow(bst==='rew',detB,detD)); } /* b376: 최소화 = 보상 맵 한 줄 (+ 득템 있으면 선홍 ·득템 기록 확인) */
  else if(arPipQ(p,'.ar-cboss .ar-b')) arSetH(arPipQ(p,'.ar-cboss .ar-b'),((bst==='rew'?`<div class="ar-bst rew"><i class="ar-dot"></i>보상 인식 중</div>`:'')+(bst==='rew'&&detB?`<div class="ar-big ar-bline">${typeof bossIcon==='function'?bossIcon(detB):''}<span class="ar-bn">${esc(detB.name)}</span>${detD?' '+(typeof diffImg==='function'?diffImg(detD):esc(D[detD])):''}</div>`
    :`<div class="ar-big dim">-</div>`))+arClrLine()); const bc=arPipQ(p,'.ar-cboss .ar-b'); if(bc&&bc._arFit!==bc._arH){ bc._arFit=bc._arH; arFitBoss(); } if(ARX.pip) arPipRec();
  if(pipOnly) return; { const pl=q('.ar-prof'); if(pl){ const L=arProfLab(); pl.textContent=L?L:(ARX.stream?'해상도 확인 중…':''); pl.title=L?'화면 공유 영상에서 자동 감지한 해상도·UI 비율':''; } } 
  }
function arPanelPaint(){ const p=$('#arPanel'); if(!p||p.hidden) return; const c=ARX.cfg, t=arTarget(), on=arLive(), dn=k=>({log:'획득 로그',banner:'획득 배너',item:'바닥 아이콘',map:'맵 이름',name:'상태바 이름'})[k];
  const detC=S.characters.find(x=>x.id===ARX.det.cid), bst=arBossState(), detB=(ARX.det.boss&&findBoss(ARX.det.boss))||(bst&&bst!=='rew'&&ARX.mapSt&&findBoss(ARX.mapSt.boss)), detD=ARX.det.boss?ARX.det.diff:(ARX.mapSt?.diff||''), mapN=(AR_REWARD.find(m=>m[1]===ARX.det.boss)||[''])[0], acc=detC&&typeof accOf==='function'?accOf(detC):null;
  if(!p.querySelector('.ar-g')){ p.innerHTML=`<div class="ar-g ar-home">
    <section id="arGuideInline" class="ar-guide ar-guide-inline">${arGuideHtml()}</section>
    <div class="card ar-c ar-crec"><h2>현재까지 기록</h2><div class="ar-b"></div></div>
    <div class="ar-piphost" hidden><div class="card ar-c ar-cboss"><h2>보상 맵 인식 <span class="hspace"></span><button type="button" class="btn sm ar-pipb" title="작은 창으로 항상 맨 위에 띄우기 (크롬/엣지 116+)">PIP</button></h2><div class="ar-pipmsg" hidden></div><div class="ar-b"></div></div></div>
    <div class="card ar-c ar-cset" hidden><div class="ar-b"></div></div></div><div class="ar-sbar ar-connectbar"></div>`; }
  const q=s=>p.querySelector(s);
  arSetH(q('.ar-sbar'),`<span class="ar-st ${on?'on':''}">${on?'● 연결됨':'○ 끊김'}</span><span class="hspace"></span>
    <label class="ar-sw"><input type="checkbox" name="on" ${c.on?'checked':''}> 자동 기록</label>${ARX.connErr?`<div class="ar-err" role="alert">${esc(ARX.connErr)}</div>`:''}
    <button type="button" class="neonBtn ${on?'nb-crimson':'nb-cyan'} ar-maple-connect" data-ar="${on?'stop':'connect'}">${on?'메이플 연결 해제':'메이플 연결'}</button>`);
  arPanelLive(p);
  const R=ARX.runRec||[]; arSetH(q('.ar-crec .ar-b'),`${(ARX.amb||[]).map((A,i)=>`<div class="ar-amb">닮은 아이템 — 직접 고르기 ${A.ks.map(k=>`<button type="button" class="chipb" data-ar="pick:${i}:${k}">${ITEM_ICONS[k]?`<img src="${ITEM_ICONS[k]}" alt="">`:''}${esc(ITEMS[k]?.n||k)}</button>`).join('')}</div>`).join('')}
    ${R.length?`<ul class="ar-recl">${R.map(r=>`<li>${ITEM_ICONS[r.k]?`<img src="${ITEM_ICONS[r.k]}" alt="">`:''}<span><b>${esc(ITEMS[r.k]?.n||r.k)}</b><small class="muted">${esc(r.b)} · ${esc(r.c)}</small></span><time>${r.t}</time></li>`).join('')}</ul>`:'<div class="muted ar-empty">아직 기록 없음<small>연결 후 인식된 아이템이 여기에 표시돼요.</small></div>'}`);
  arSetH(q('.ar-cset .ar-b'),`<details class="ar-dbg"><summary>수동 선택 · 조정 · 디버그</summary>
    <div class="ar-row"><select name="cid" aria-label="수동 캐릭터"><option value="">(수동) 캐릭터: 현재 선택</option>${S.characters.map(x=>`<option value="${esc(x.id)}" ${x.id===c.cid?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
    <select name="boss" aria-label="수동 보스"><option value="">(수동) 보스: 자동</option>${BOSSES.filter(b=>arBossOn(b.id)&&(DROPS[b.id]||Object.values(RING_DROPS).some(m=>m[b.id]))).map(b=>`<option value="${b.id}" ${b.id===c.boss?'selected':''}>${esc(b.name)}</option>`).join('')}</select></div>
    <div class="ar-grid">${[['thr','아이콘 일치 기준',.5,1,.01],['groundThr','바닥 아이콘 기준',.5,1,.01],['itemFps','바닥 찾기(회/초)',.2,5,.2],['iconPx','아이콘 크기(px, 0=자동)',0,64,1],['logFps','로그 읽기(회/초)',1,6,1],['ds','대략 찾기 축소',1,8,1],['confirm','연속 프레임',1,5,1],['fps','초당 프레임',1,4,1],['dedupSec','중복 막기(초)',10,600,10]].map(([n,l,a,b,s])=>`<label>${l}<input type="number" name="${n}" min="${a}" max="${b}" step="${s}" value="${c[n]}"></label>`).join('')}</div>
    <label class="ar-sw"><input type="checkbox" name="air" ${c.air?'checked':''}> 공중 아이템(회전)도 찾기</label>
    <div>맵 OCR: <code>${esc(ARX.mapText||'-')}</code> ${ARX.cfg.boss&&ARX.mapText?'<button type="button" class="btn sm" data-ar="bindmap">이 맵 = 선택한 보스로 등록</button>':''}</div>
    <div>로그 OCR: <code>${esc((ARX.logText||'-').slice(-200))}</code></div><div>이름 OCR: <code>${esc(ARX.nameText||'-')}</code></div>
    <div>아이콘 점수: <code>${ARX.lastScore.map(([k,s])=>`${esc(ITEMS[k]?.s||ITEMS[k]?.n||k)} ${s}`).join(' · ')||'-'}</code></div>
    <button type="button" class="btn sm" data-ar="reset">조정값 처음으로</button><ul class="ar-log">${ARX.log.slice(0,8).map(s=>`<li>${esc(s)}</li>`).join('')}</ul></details>
    ${ARX.ocrErr?'<p class="ar-err">글자 읽기(OCR) 불러오기 실패</p>':''}`);
  arPrev(); }
function arPrev(){ const cv=$('#arPanel .ar-prev'); if(!cv) return; const g=cv.getContext('2d'); g.clearRect(0,0,cv.width,cv.height); const src=ARX.stream?null:ARX.testSrc;
  if(src&&(src.videoWidth||src.width)) g.drawImage(src,0,0,cv.width,cv.height); } /* b363: '영역 보기' 겹쳐 그리기 제거 (인식 영역 arR 은 그대로) */
/* b287: 분석 상태 — 분석 fps(배너 감시) · 놓친 프레임(영상 프레임 중 감시 못 한 것) · 바닥 찾기 횟수·건너뜀 · 1회 시간 */
function arPerfText(){ const f=ARX.pf; if(!f||!ARX.video) return '분석 fps - · 놓친 프레임 -'; const s=Math.max(.001,(performance.now()-f.t0)/1000), L=f.last||{watched:0,missed:0,t:f.t0}, ds=Math.max(.001,(performance.now()-L.t)/1000);
  const fps=(f.watched-L.watched)/ds; return `분석 fps <b>${fps.toFixed(0)}</b> · 놓친 프레임 <b>${f.missed}</b>${f.watched?` (${(100*f.missed/(f.watched+f.missed)).toFixed(1)}%)`:''} · 배너 매칭 ${f.banners}회${f.banners?` (${(f.bannerMs/f.banners).toFixed(0)}ms)`:''} · 바닥/공중 ${f.items}회${ARX.itemMs?` (${ARX.itemMs.toFixed(0)}ms)`:''}${f.iskip?` · 건너뜀 ${f.iskip}`:''} · 공중 ${f.air||0}회${f.air?` (${((f.airMs||0)/f.air).toFixed(0)}ms)`:''}${f.airDrop?` · 버린 프레임 ${f.airDrop}`:''}${ARX.airHot?' · <b>full-rate</b>':''}${ARX.wk?'':' · Worker 없음'}`; }
function arPerfPaint(){ const f=ARX.pf; const el=$('#arPanel .ar-perf'); if(el) el.innerHTML=arPerfText(); if(f) f.last={watched:f.watched,missed:f.missed,t:performance.now()}; }
/* 프레임마다 패널 전체를 다시 그리지 않음 (입력·스크롤 유지, 가벼움) — 인식 결과만 */
/* b348: 닉네임 직접 알려주기 — OCR 이 정할 수 없는 이름(예: '드' 가 든 이름은 t586 오인식 0 규칙상 OCR 로 안 정함, 밝은 배경 뒤 상태바)이라
   음절 템플릿도 영영 안 생기던 문제. 연결 중·미인식이면 '캐릭터 정보' 칸에 [캐릭터 고르기][이 캐릭터예요] → 사용자가 정한 캐릭터로 바로 설정 +
   지금 화면(0.1초 간격 두 장)에서 음절 템플릿 학습(arSylLearn, 깨끗하게 잘릴 때만 저장) → 다음부터 음절 대조로 0.1초 안에 자동 인식. */
function arTeachHtml(on){ if(!on||ARX.det.cid||!S.characters.length) return ''; return `<div class="ar-teach"><select class="ar-tsel" aria-label="지금 캐릭터">${S.characters.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select><button type="button" class="btn sm ar-tbtn">이 캐릭터예요</button></div>`; }
async function arNameTeach(cid){ const c=S.characters.find(x=>x.id===cid); if(!c) return false; ARX.det.cid=cid; ARX.nOkCid=cid; ARX.nameOk=true; ARX.cidT=Date.now(); ARX.unkName=0; ARX.nOther=[]; ARX.nameSrc='직접'; ARX.nLock={cid,t:Date.now(),seen:Date.now(),src:'직접'}; ARX.nSw=null; ARX.nDrop=null; ARX.cidImg=ARX.nprev?Uint8ClampedArray.from(ARX.nprev):null; ARX.teachT=Date.now();
  const v=ARX.video||ARX.testSrc; for(let i=0;i<2;i++){ try{ if(v){ const sw=v.videoWidth||v.width, sh=v.videoHeight||v.height; ARX.nOcrHp2=arNameHp(v,sw,sh,arR('name',v),2); arSylLearn(cid); } }catch(e){} if(!i) await new Promise(r=>setTimeout(r,120)); }
  arLog(`캐릭터 직접 설정: ${c.name}`); try{ arLivePaint(); }catch(e){} return true; }
function arTeachClick(e){ const b=e.target.closest&&e.target.closest('.ar-tbtn'); if(!b) return; const sel=b.parentNode.querySelector('.ar-tsel'); if(sel) arNameTeach(sel.value); }
document.addEventListener('click',arTeachClick);
window.arNameTeach=arNameTeach;
function arLivePaint(){ const p=$('#arPanel'); if(!p||p.hidden) return; arPanelPaint(); } /* t567: 0.2초마다 탭 전체를 그리되 바뀐 칸만 DOM 변경(arSetH) — 서버 호출 없음 */
/* b397: 연결 안내를 홈페이지에 인라인 표시. 화면 공유·PIP 연결 경로는 기존 arConnect 그대로. */
function arGuideHtml(){ return `<div class="ar-gh"><b>게임 화면 연결 전에</b></div>
    <ul><li>오른쪽 아래 <b class="ar-pk">획득 로그</b>를 읽어야 하니 파티 목록 등으로 가리지 마세요.</li><li>캐릭터 능력치·장비창·인벤토리 등 <b class="ar-or">아이템 인식</b>을 방해하는 창은 띄우지 마세요.</li><li>보상 상자를 크게 가리면 인식이 안돼요. 상자와 캐릭터가 겹친 상태, 어센트로 보상 까기 등의 행위를 하지 마세요.</li></ul>
    <details class="ar-example"><summary>인식 영역 예시 보기 <small>획득 로그 · 아이템</small></summary><div class="ar-gimg"><img src="data/ar_guide_07.webp" alt="예시: 분홍 = 획득 로그, 주황 = 아이템 떨어지는 곳" width="640" height="360"><img src="data/ar_guide_01.webp" alt="예시 2" width="640" height="360" loading="lazy"></div>
    <small class="muted">분홍 = 획득 로그 · 주황 = 아이템 떨어지는 곳</small></details>`; }
function arGuide(){ arPanel(true); document.getElementById('arGuideInline')?.scrollIntoView({block:'nearest'}); }
window.arNameWatch=arNameWatch; window.arNameRes=arNameRes; window.arMesoFlush=arMesoFlush; window.arTarget=arTarget; window.arClrFinish=arClrFinish; window.arMapWatch=arMapWatch; window.arGuide=arGuide; window.renderAuto=renderAuto; window.AR=ARX; window.arSessAdd=arSessAdd; window.arPipRec=arPipRec; window.arDisconnect=arDisconnect; window.arFrame=arFrame; window.arBannerWatch=arBannerWatch; window.arLogFrame=arLogFrame; window.arLogStep=arLogStep; window.arStart=arStart; window.arItemScan=arItemScan; window.arTrack=arTrack; window.arMatchCore=arMatchCore; window.arDetectBoss=arDetectBoss; window.arLogItem=arLogItem; window.arOcrLoad=arOcrLoad; arBtnPaint();

/* b297ui: 현재 보스 1줄 고정 — 넘치면 글씨 크기 자동 축소(최소 .8rem) */
function arFitBoss(){requestAnimationFrame(arFitBoss0);arFitBoss0();}
let arFitRO=null;
function arFitBoss0(){const el=document.querySelector('#arPanel .ar-bline')||(ARX.pip&&ARX.pip.card.querySelector('.ar-bline'));if(!el)return;
  if(!arFitRO&&window.ResizeObserver){arFitRO=new ResizeObserver(()=>arFitBoss0());}
  if(arFitRO&&el.parentElement&&!el.parentElement._ro){el.parentElement._ro=1;arFitRO.observe(el.parentElement);}
  if(!el.clientWidth)return;el.style.fontSize='';
  let f=parseFloat(getComputedStyle(el).fontSize)||22;const min=12.8;
  while(el.scrollWidth>el.clientWidth+1&&f>min){f-=0.5;el.style.fontSize=f+'px';}}
window.addEventListener('resize',()=>{try{arFitBoss()}catch(e){}});
// b321: 이 스크립트는 첫 화면을 그린 뒤 따로 실행됨 → 자동 기록 탭으로 시작했으면 여기서 다시 그림
try{ if(typeof tab!=='undefined'&&tab==='auto') render(); }catch(e){ console.error('render@autorec',e); }

/* b332 t636: '보상 맵 인식' 칸 PIP — Document Picture-in-Picture(크롬/엣지 116+)로 칸 자체를 항상 맨 위 작은 창으로 옮김.
   arPanelLive 가 arPipQ 로 옮겨진 칸을 계속 arSetH → 실시간(서버 호출 없음). 창 닫으면 자리표(.ar-pipph)로 되돌림. */
/* b335 t639: PIP 창 '보상 맵 인식' 칸 아래 = 이번 라이브 시작 뒤 자동 기록된 아이템 목록 (시각·아이콘·이름·캐릭터). ARX.sessRec(arStart 에서 비움, 최대 500)
 * PIP 를 중간에 열어도 전체 목록. arRecord 마다 + arPanelLive 마다 arSetH(같으면 안 그림). 서버 호출 없음. */
function arSessAdd(k,bn,cn){ (ARX.sessRec=ARX.sessRec||[]).unshift({k,b:bn,c:cn,t:new Date().toTimeString().slice(0,8)}); ARX.sessRec.length=Math.min(ARX.sessRec.length,500); arPipRec(); }
function arPipRecH(){ const R=ARX.sessRec||[]; return `<div class="ar-prh"><span>이번 라이브 득템</span><b>${R.length}개</b></div>`+(R.length?`<ol class="ar-prl">${R.map(r=>`<li><span class="ar-prt">${esc(r.t)}</span>${ITEM_ICONS[r.k]?`<img src="${ITEM_ICONS[r.k]}" alt="" width="22" height="22">`:''}<span class="ar-prn">${esc(ITEMS[r.k]?.n||r.k)}</span><span class="ar-prc">${esc(r.c||'')}</span></li>`).join('')}</ol>`:`<div class="ar-pre muted">아직 기록된 아이템이 없어요</div>`); }
function arPipRec(){ const P=ARX.pip; if(!P||!P.win||!P.win.document) return; const d=P.win.document; let el=d.querySelector('.ar-piprec');
  if(!el){ el=d.createElement('div'); el.className='card ar-c ar-piprec'; P.card.after(el); } arSetH(el,arPipRecH()); arPipSale(); }
/* b342: PIP 열려 있으면 득템 시 모달 대신 PIP 아래 칸에서 수익 기록 (반지·칠흑 상자는 고르는 창이 필요해서 원래대로) — 여러 개면 줄 세워 하나씩 */
function arSaleTake(c,b,key,ik){ return recAuto(()=>arSaleTake0(c,b,key,ik)); } // b360: 자동 기록 = 바로 확정
function arSaleTake0(c,b,key,ik){ if(!ARX.pip||!ARX.pip.win) return false; const m=dropMap(c,b.type); if((+m[key]||0)>=1) return false;
  if(isRing(ik)||ik==='chaosbox'){ pendStart(); (ARX.saleQ=ARX.saleQ||[]).push({cid:c.id,bid:b.id,key,ik,pick:ik==='chaosbox'?'cb':'ring',u:key+'@'+Date.now(),diff:liveRecDiff(b)||undefined}); arPipSale(); return true; } // b344: 무엇이 나왔는지 PIP 에서 고른 뒤 기록 — b460: 연 순간 감지 난이도 고정
  pendStart(); m[key]=1; const pty=curParty(c,b.id); if(pty>1) modeMap(c,b.type)[key]='s'; save(); render(); // 2인 이상 = 자동 분배
  (ARX.saleQ=ARX.saleQ||[]).push({cid:c.id,bid:b.id,key,ik,u:key+'@'+Date.now()}); arPipSale(); return true; }
function arSaleCtx(q){ const c=S.characters.find(x=>x.id===q.cid), b=c&&findBoss(q.bid); if(!c||!b||(!q.pick&&!((+dropMap(c,b.type)[q.key]||0)>=1))) return null; const pty=curParty(c,b.id), md=modeMap(c,b.type)[q.key]||'', div=pty>1&&md!=='w'&&md!=='n'?pty:1; return {c,b,div}; }
const arIkName=ik=>{ const r=/^ring:(\w+)$/.exec(ik); if(r) return OUT_NAME[r[1]]||ik; const k=String(ik).replace(/^cb:/,''); return ITEMS[k]?.n||ik; }; // b344
function arPipSaleH(q,x){ const fs=revFeeGet(), ap=admPriceOf(q.ik), row=(k,lab)=>`<div class="rvfrow" data-frow="${k}"><span class="rvflab">${lab} :</span>${[0,3,5].map(v=>`<button type="button" class="rvfbtn${fs[k]===v?' on':''}" data-fee="${k}" data-v="${v}" aria-pressed="${fs[k]===v}">${v}%</button>`).join('')}</div>`, n=ARX.saleQ.length;
  return `<div class="ar-psh"><span>수익 기록</span>${n>1?`<b>대기 ${n}개</b>`:''}</div><div class="ar-psi"><span class="rvico">${lootIco(q.ik)}</span><b class="ar-psn">${esc(arIkName(q.ik))}</b><span class="muted ar-psb">${esc(x.b.name)}${x.div>1?` · ${x.div}인 분배`:''}</span></div>
  <label class="rvin ar-psin"><span class="muted">최저가</span><input class="ar-psamt" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0" aria-label="판매 금액 (억 메소)"${ap?` value="${Math.round(ap.p/1e4)/1e4}"`:''}><span>억 메소</span></label>
  <div class="rvfee">${row('s','판매 수수료')}${x.div>1?row('d','분배 수수료'):''}</div><small class="ram ar-psram"></small><div class="rverr ar-pserr" role="alert"></div>
  <div class="ar-psbtn"><button type="button" class="btn rvok" data-ps="ok">기록하기</button><button type="button" class="btn plain rvno" data-ps="no">기록하지 않기</button></div>`; }
function arPipSale(){ const P=ARX.pip; if(!P||!P.win||!P.win.document) return; const d=P.win.document, Q=ARX.saleQ=ARX.saleQ||[]; let el=d.querySelector('.ar-pipsale');
  while(Q.length&&!arSaleCtx(Q[0])) Q.shift(); d.body.classList.toggle('ps-on',!!Q.length); /* b347: 수익/고르기 칸이 떠 있는 동안 득템 목록 자리 대신 씀 */ if(!Q.length){ if(el) el.remove(); return; }
  if(!el){ el=d.createElement('div'); el.className='card ar-c ar-pipsale'; (d.querySelector('.ar-piprec')||P.card).after(el); el.onclick=arSaleClick; el.oninput=()=>arSalePrev(el); el.onkeydown=e=>{ if(e.key==='Enter'&&e.target.classList.contains('ar-psamt')){ e.preventDefault(); arSaleDo(el,'ok'); } }; }
  else if(el.previousElementSibling!==d.querySelector('.ar-piprec')) (d.querySelector('.ar-piprec')||P.card).after(el);
  if(el._u===Q[0].u){ const h=el.querySelector('.ar-psh'); if(h) arSetH(h,`<span>${Q[0].pick==='cb'?'어떤 장신구를 획득하셨나요?':Q[0].pick?'상자에서 무엇이 나왔나요?':'수익 기록'}</span>${Q.length>1?`<b>대기 ${Q.length}개</b>`:''}`); return; } // 같은 아이템이면 다시 그리지 않음 (입력 중 포커스 유지)
  el._u=Q[0].u; el._fs=revFeeGet(); el.innerHTML=Q[0].pick?arPipPickH(Q[0],arSaleCtx(Q[0])):arPipSaleH(Q[0],arSaleCtx(Q[0])); arSalePrev(el); }
/* b344: 반지 상자 = 페이지 반지 창과 같은 고르기(리4·컨4·생명의 연마석(생명 반지만)·꽝), 칠흑 상자 = CHAOS_PICK 아이콘 목록 */
function arPipPickH(q,x){ const n=ARX.saleQ.length, d=q.diff||x.c.bosses[x.b.id]?.diff||'', hd=`<div class="ar-psh"><span>${q.pick==='cb'?'어떤 장신구를 획득하셨나요?':'상자에서 무엇이 나왔나요?'}</span>${n>1?`<b>대기 ${n}개</b>`:''}</div><div class="ar-psi"><span class="rvico">${itemIcon(q.ik)}</span><b class="ar-psn">${esc(ITEMS[q.ik]?.n||q.ik)}</b><span class="muted ar-psb">${esc(x.b.name)}${d?` ${dlvHtml(d)}`:''}${curParty(x.c,x.b.id)>1?` · ${curParty(x.c,x.b.id)}인 분배`:''}</span></div>`;
  const opts=q.pick==='cb'?CHAOS_PICK.map(k=>[k,itemIcon(k),ITEMS[k].n]):[['r4',outIcon('r4'),'리스트레인트 링 4레벨'],['c4',outIcon('c4'),'컨티뉴어스 링 4레벨']].concat(q.ik==='r_life'?[['gl',outIcon('gl'),'생명의 연마석']]:[]).concat([['x','<span class="ricx">✕</span>',q.ik==='r_life'?'셋 다 못 먹었어요':'둘 다 못 먹었어요']]);
  return hd+`<div class="ar-pkg ar-pk-${q.pick}">${opts.map(([k,ic,nm])=>`<button type="button" class="ar-pko" data-pk="${k}">${ic}<span>${esc(nm)}</span></button>`).join('')}</div><div class="ar-psbtn"><button type="button" class="btn ghost" data-ps="skip">기록하지 않기</button></div>`; }
function arSalePick(q,k){ return recAuto(()=>arSalePick0(q,k)); } // b360
function arSalePick0(q,k){ const x=arSaleCtx(q); if(!x) return; if(q.diff) applyLiveDiff(x.c,x.b,q.diff); let ik;
  if(q.pick==='ring'){ if(!(k in OUT_LABEL)) return; ik=ringApply(x.c,x.b,q.key,k); } // = chooseRing
  else { if(!CHAOS_PICK.includes(k)) return; pendStart(); chaosApply(x.c,x.b,q.key,k); if(curParty(x.c,x.b.id)>1) modeMap(x.c,x.b.type)[q.key]='s'; save(); render(); ik='cb:'+k; } // = openChaos (2인 이상 = 자동 분배)
  if(!ik){ ARX.saleQ.shift(); return arPipSale(); } // 꽝 = 수익 없음
  Object.assign(q,{pick:'',ik,u:q.u+'/'+k}); arPipSale(); }
function arSaleV(el){ return parseFloat(String(el.querySelector('.ar-psamt')?.value||'').replace(',','.')); }
function arSalePrev(el){ const q=ARX.saleQ?.[0], x=q&&arSaleCtx(q), r=el.querySelector('.ar-psram'); if(!x||!r) return; const v=arSaleV(el), fs=el._fs; r.innerHTML=v>0&&v<=100000?ramHtml(Math.round(revNet(v*1e8,x.div,fs.s,x.div>1?fs.d:0))):''; }
function arSaleClick(e){ const el=e.currentTarget, f=e.target.closest('[data-fee]'); if(f){ el._fs[f.dataset.fee]=+f.dataset.v; el.querySelectorAll(`[data-fee="${f.dataset.fee}"]`).forEach(b=>{ const on=b===f; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); arSalePrev(el); return; } const pk=e.target.closest('[data-pk]'); if(pk&&ARX.saleQ?.[0]?.pick) return arSalePick(ARX.saleQ[0],pk.dataset.pk); const t=e.target.closest('[data-ps]'); if(t) arSaleDo(el,t.dataset.ps); }
function arSaleDo(el,act){ const q=ARX.saleQ?.[0], x=q&&arSaleCtx(q); if(!x){ ARX.saleQ?.shift(); return arPipSale(); }
  if(act==='skip'||q.pick){ ARX.saleQ.shift(); if(pend&&pendSig(S)===pendSig(pend.base)){ pend=null; render(); } return arPipSale(); } // b344: 고르기 전 [기록하지 않기] = 모달 닫기와 같음 (아무것도 기록 안 함)
  if(act==='ok'){ const v=arSaleV(el); if(!(v>0)||v>100000){ el.querySelector('.ar-pserr').textContent='금액을 입력해주세요.'; el.querySelector('.ar-psamt').focus(); return; } recAuto(()=>revWrite(x.c,x.b,q.key,q.ik,v,x.div,el._fs)); } // = askRev [기록하기]
  ARX.saleQ.shift(); arPipSale(); } // [기록하지 않기] = 득템만 저장 (askRev '기록 없이 저장')
function arPipCard(p){ return (ARX.pip&&ARX.pip.card)||(p||document).querySelector('.ar-cboss'); }
function arPipQ(p,s){ return (ARX.pip&&ARX.pip.card.querySelector(s.replace('.ar-cboss ','')))||(p||document).querySelector(s); }
function arPipBind(cb){ const b=cb.querySelector('.ar-pipb'); if(!b||b._pip) return; b._pip=1; b.addEventListener('click',e=>{ e.preventDefault(); e.stopPropagation(); ARX.pip?arPipClose():arPipOpen(cb); }); }
function arPipOk(){ return !!(window.documentPictureInPicture&&typeof documentPictureInPicture.requestWindow==='function'); }
async function arPipOpen(cb){ cb=cb||arPipCard(); if(!cb||ARX.pip) return false; const m=cb.querySelector('.ar-pipmsg');
  if(!arPipOk()){ if(m){ m.hidden=false; m.textContent='PIP 창은 크롬/엣지 최신 버전(116 이상)이 필요해요'; clearTimeout(m._t); m._t=setTimeout(()=>{ m.hidden=true; },4000); } return false; }
  const W0=320, H0=AR_PIP_H; /* b341: 처음 크기 = 최소 크기. b347: 촘촘한 PIP 전용 배치(.arpipw) — 상태 칸 + 아래 한 칸(득템 목록 ↔ 수익/고르기 칸이 자리 바꿔 씀) */
  let w; try{ w=await documentPictureInPicture.requestWindow({width:W0,height:H0}); }catch(err){ if(m){ m.hidden=false; m.textContent='PIP 창을 열지 못했어요: '+(err&&err.message||err); } return false; }
  if(m) m.hidden=true; arPipStyles(document,w.document); const ph=document.createElement('div'); ph.className='ar-pipph card ar-c ar-cboss-ph'; ph.style.cssText='grid-column:1;grid-row:2;display:flex;align-items:center;justify-content:center;opacity:.6;min-height:'+(cb.offsetHeight||120)+'px'; ph.innerHTML='<span class="muted">PIP 창에 표시 중 · <button type="button" class="btn sm ar-pipback">되돌리기</button></span>';
  cb.replaceWith(ph); ph.querySelector('.ar-pipback').onclick=()=>arPipClose(); const pc=w.document.createElement('div'); pc.className='ar-pipchar'; const pm=w.document.createElement('div'); pm.className='ar-pipmeso'; w.document.body.append(pc,pm,cb); w.document.addEventListener('click',arTeachClick); /* b351: PIP 문서에도 [이 캐릭터예요] 클릭 */ cb.classList.add('ar-inpip');
  const b=cb.querySelector('.ar-pipb'); if(b){ b.textContent='닫기'; b.title='PIP 창 닫고 페이지로 되돌리기'; }
  ARX.pip={win:w,card:cb,ph,minW:W0,minH:H0}; arPipMinCss(w.document,W0,H0); w.addEventListener('resize',()=>arPipMin(w,W0,ARX.pip&&ARX.pip.win===w?ARX.pip.minH:H0)); w.document.addEventListener('click',arPipMinClick); ARX.pip.min=false; ARX.pip.seen=(ARX.sessRec||[]).length; if(arPipMinGet()) arPipSetMin(true,1); w.addEventListener('pagehide',()=>arPipBack()); arPipRec(); try{ arPanelLive(); }catch(e){} arFitBoss(); arPipAskHide(); arPipPlace(w,W0,H0); return true; }
/* b341: Document PiP 는 최소 크기를 못 정함 → resize 때 더 작아지면 처음 크기로 resizeTo (안 되는 환경이면 CSS 최소 크기 = 줄지 않고 스크롤) */
/* b376 (t409u): PIP 최소화 — 1줄 닉네임 + [최소화 해제], 2줄 보상 맵 인식. 메소·득템 목록·수익 칸은 숨김(수익 칸 대기 줄은 그대로 남음).
 * 최소화 중 새 득템(ARX.sessRec 가 최소화할 때보다 늘었거나 수익/고르기 대기 ARX.saleQ 가 있으면) → 보스 옆 선홍 '·득템 기록 확인' + 보스 칸(.ar-pminrow.ar-pmwarn) 훈장경고 애니. 해제하면 확인한 것으로 봄. 상태 = localStorage 'arPipMin' */
const AR_PIP_HMIN=88;
function arPipMinGet(){ try{ return localStorage.getItem('arPipMin')==='1'; }catch(e){ return false; } }
function arPipMinBtn(){ const m=!!(ARX.pip&&ARX.pip.min); return `<button type="button" class="neonBtn nb-cyan nb-sm ar-pipminb" data-pipmin="${m?0:1}" aria-pressed="${m}" title="${m?'PIP 창 전체 보기':'PIP 창을 두 줄로 작게'}">${m?'최소화 해제':'최소화'}</button>`; }
/* b435 (t585u): PIP [화면 공유 종료] — 최소화 버튼 왼쪽, 공유 중일 때만. 누르면 기존 [메이플 연결 해제]·브라우저 공유 중지와 같은 arDisconnect() 그대로 + t588u: 그 뒤 PIP 창 닫기(arPipClose) */
function arPipStopBtn(){ return ARX.stream?'<button type="button" class="neonBtn nb-crimson nb-sm ar-pipstopb" data-pipstop="1" title="화면 공유를 끝내고 인식을 멈춰요">화면 공유 종료</button>':''; }
function arPipMinNew(){ const P=ARX.pip; return !!(P&&P.min&&(((ARX.sessRec||[]).length>(P.seen||0))||(ARX.saleQ||[]).length)); }
function arPipMinRow(rew,b,d){ const nw=arPipMinNew(), r0=(ARX.sessRec||[])[0];
  const bl=rew&&b?`<span class="ar-bline ar-pmb">${typeof bossIcon==='function'?bossIcon(b):''}<span class="ar-bn">${esc(b.name)}</span>${d?' '+(typeof diffImg==='function'?diffImg(d):esc(D[d])):''}</span>`:(nw&&r0&&r0.b?`<span class="ar-pmb ar-pmlast">${esc(r0.b)}</span>`:`<span class="dim ar-pmb">-</span>`);
  return `<div class="ar-pminrow${nw?' ar-pmwarn':''}"><span class="ar-pml${rew?' rew':''}"><i class="ar-dot"></i>보상 맵</span>${bl}${nw?'<span class="ar-pmnew">·득템 기록 확인</span>':''}</div>`; }
function arPipMinClick(e){ if(e.target.closest&&e.target.closest('[data-pipstop]')){ e.preventDefault(); arDisconnect(); arPipClose(); /* t588u: 공유 종료 뒤 PIP 창도 닫음 */ return; } const t=e.target.closest&&e.target.closest('[data-pipmin]'); if(!t){ const r=e.target.closest&&e.target.closest('.ar-pminrow'); if(r&&ARX.pip&&ARX.pip.min&&arPipMinNew()){ e.preventDefault(); arPipSetMin(false); } return; } /* b381 (t422): 득템 기록 확인 중일 때만 보스 칸 눌러 최소화 해제 */ e.preventDefault(); arPipSetMin(t.dataset.pipmin==='1'); }
function arPipSetMin(on,init){ const P=ARX.pip; if(!P) return; on=!!on; if(!init&&P.min===on) return; P.min=on; if(!on) P.seen=(ARX.sessRec||[]).length; else if(!init) P.seen=(ARX.sessRec||[]).length; try{ localStorage.setItem('arPipMin',on?'1':'0'); }catch(e){}
  const w=P.win, d=w.document; d.body.classList.toggle('pip-min',on); P.minH=on?AR_PIP_HMIN:AR_PIP_H; const st=d.querySelector('style.ar-pipmin'); if(st) st.textContent=`html,body{min-width:${P.minW}px;min-height:${P.minH}px}`;
  const bb=P.card.querySelector('.ar-b'); if(bb){ bb._arH=null; bb._arFit=null; } const pc=d.querySelector('.ar-pipchar'); if(pc) pc._arH=null;
  try{ const dw=Math.max(0,(w.outerWidth||w.innerWidth)-w.innerWidth), dh=Math.max(0,(w.outerHeight||w.innerHeight)-w.innerHeight); w.resizeTo(Math.max(w.innerWidth,P.minW)+dw,P.minH+dh); }catch(e){}
  try{ const ap=$('#arPanel'); arPanelLive(ap&&ap.querySelector('.ar-g')?ap:document.createElement('div'),true); }catch(e){} arFitBoss(); }
const AR_PIP_H=368; /* b351: +10 캐릭터 줄 28→38(얼굴 보이는 34px 아바타) +40 보유 메소 칸(36+4) */ const AR_PIP_H_OLD=318; /* b347: 630 → 286 (2인 수익 칸까지 스크롤 없이). b349: +32 맨 위 캐릭터 줄(.ar-pipchar 28px + 간격 4) */
function arPipMinCss(d,W,H){ const st=d.createElement('style'); st.className='ar-pipmin'; st.textContent=`html,body{min-width:${W}px;min-height:${H}px}`; d.head.append(st); }
function arPipMin(w,W,H){ const iw=w.innerWidth, ih=w.innerHeight; if(iw>=W-1&&ih>=H-1) return; const dw=Math.max(0,(w.outerWidth||iw)-iw), dh=Math.max(0,(w.outerHeight||ih)-ih); try{ w.resizeTo(Math.max(iw,W)+dw,Math.max(ih,H)+dh); }catch(e){} }
function arPipStyles(src,dst){ const d=dst.documentElement, s=src.documentElement; for(const a of s.attributes) if(a.name!=='style') d.setAttribute(a.name,a.value); d.style.cssText=s.style.cssText; for(const a of src.body.attributes) dst.body.setAttribute(a.name,a.value);
  for(const ss of [...src.styleSheets]){ try{ const st=dst.createElement('style'); st.textContent=[...ss.cssRules].map(r=>r.cssText).join('\n'); dst.head.append(st); }catch(e){ if(ss.href){ const l=dst.createElement('link'); l.rel='stylesheet'; l.href=ss.href; dst.head.append(l); } } }
  const st=dst.createElement('style'); st.textContent='html,body{margin:0;background:var(--bg,#0b0f1a);min-height:100%}body{padding:8px;box-sizing:border-box}.ar-inpip{margin:0!important;width:100%;box-sizing:border-box}'; dst.head.append(st); dst.body.classList.add('arpipw'); }
function arPipBack(){ const P=ARX.pip; if(!P) return; ARX.pip=null; const cb=P.card; cb.classList.remove('ar-inpip'); const b=cb.querySelector('.ar-pipb'); if(b){ b.textContent='PIP'; b.title='작은 창으로 항상 맨 위에 띄우기 (크롬/엣지 116+)'; }
  if(P.ph&&P.ph.isConnected) P.ph.replaceWith(cb); else { const g=document.querySelector('#arPanel .ar-piphost')||document.querySelector('#arPanel .ar-g'); if(g){ if(g.classList.contains('ar-piphost')) g.querySelector('.ar-cboss')?.remove(); g.append(cb); } } try{ arPanelLive(); }catch(e){} }
function arPipClose(){ const P=ARX.pip; if(!P) return; try{ P.win.close(); }catch(e){} arPipBack(); }

/* b346: 화면 공유 시작하면 PIP 기본으로 열기 + 메이플 창 오른쪽 가운데 위치.
 * 1) 공유 고르는 동안 클릭의 사용자 동작(약 5초)이 남아 있으면 바로 requestWindow, 없으면(공유 창에서 오래 고름) 눈에 띄는 한 번 클릭 안내(#arPipAsk).
 * 2) 위치: 공유 해상도(track settings width/height, 실제 픽셀) ÷ devicePixelRatio = 메이플 창 CSS 크기. 모니터 공유 = 그 화면(screen.availLeft/Top) 왼쪽 위부터,
 *    창 공유 = 창 위치를 알 수 없어 화면 가운데에 있다고 가정. 목표 x = 왼쪽+폭-PIP폭, y = 위+(높이-PIP높이)/2 (화면 안으로 자름).
 * 3) 크롬은 Document PiP 의 moveTo/moveBy 를 막아 둠(스펙 3.2.1, 위치 옵션 없음). 그래도 moveTo 시도(b347: 안 움직여도 안내 없음).
 *    preferInitialWindowPlacement 를 안 쓰므로 크롬이 사용자가 끌어 둔 마지막 위치·크기를 다음에 다시 씀. */
function arPipTarget(W,H){ const t=ARX.stream?.getVideoTracks?.()[0], st=(t&&t.getSettings&&t.getSettings())||{}, dpr=window.devicePixelRatio||1, sc=window.screen||{};
  const aL=+sc.availLeft||0, aT=+sc.availTop||0, aW=+sc.availWidth||innerWidth, aH=+sc.availHeight||innerHeight;
  let gw=(+st.width||ARX.video?.videoWidth||aW*dpr)/dpr, gh=(+st.height||ARX.video?.videoHeight||aH*dpr)/dpr; gw=Math.min(gw,aW); gh=Math.min(gh,aH);
  const mon=st.displaySurface==='monitor'||(Math.abs(gw-aW)<2&&gh>=aH-2), gx=mon?aL:aL+(aW-gw)/2, gy=mon?aT:aT+(aH-gh)/2;
  const x=Math.round(Math.max(aL,Math.min(aL+aW-W,gx+gw-W))), y=Math.round(Math.max(aT,Math.min(aT+aH-H,gy+(gh-H)/2)));
  return {x,y,gx:Math.round(gx),gy:Math.round(gy),gw:Math.round(gw),gh:Math.round(gh),surf:st.displaySurface||(mon?'monitor':'window')}; }
function arPipPlace(w,W,H){ const ow=Math.max(W,w.outerWidth||W), oh=Math.max(H,w.outerHeight||H), T=arPipTarget(ow,oh); 
  try{ w.moveTo(T.x,T.y); }catch(e){} ARX.pipPos=T;
  setTimeout(()=>{ if(ARX.pip?.win!==w) return; const ok=Math.abs((w.screenX||0)-T.x)<4&&Math.abs((w.screenY||0)-T.y)<4; T.moved=ok; },120); /* b347: 막혀도 안내 없음 (위치 안내 칸 없앰) */ return T; }
function arPipAskHide(){ const a=document.getElementById('arPipAsk'); if(a) a.hidden=true; }
function arPipAsk(){ let a=document.getElementById('arPipAsk'); if(!a){ a=document.createElement('div'); a.id='arPipAsk'; a.className='ar-pipask'; a.setAttribute('role','dialog');
    a.innerHTML='<b>PIP 창 띄우기</b><span>게임 위에 항상 떠 있는 작은 창으로 득템·수익을 기록해요.</span><button type="button" class="btn primary" data-pa="ok">PIP 창 열기</button><button type="button" class="ar-x" data-pa="x" aria-label="닫기">✕</button>';
    a.addEventListener('click',e=>{ if(e.target.closest('[data-pa="ok"]')){ arPipOpen(arPipCard()).then(ok=>{ if(ok) a.hidden=true; }); } else if(e.target.closest('[data-pa="x"]')) a.hidden=true; }); document.body.appendChild(a); }
  a.hidden=false; return a; }
async function arPipAuto(){ if(ARX.pip||!arPipOk()) return 'skip'; const cb=arPipCard(); const act=navigator.userActivation; ARX.pipAuto=act?(act.isActive?'gesture':'expired'):'unknown';
  if(cb&&(!act||act.isActive)){ if(await arPipOpen(cb)) return 'open'; }
  arPipAsk(); return 'ask'; }
window.arPipAuto=arPipAuto; window.arPipTarget=arPipTarget; window.arPipOpen=arPipOpen;
