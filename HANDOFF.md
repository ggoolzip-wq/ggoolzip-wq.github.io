# HANDOFF — 보스 캐릭터 관리 (메이플스토리 KMS 보스 결정석·드롭 관리)

다른 계정/다른 도우미가 이 저장소만으로 작업을 이어갈 수 있도록 정리한 문서입니다.

## 상시 규칙 (항상 지킬 것 — 변경 기록 아님)
- **홈페이지 기능을 고친 뒤에는 반드시 과거 영상을 돌려본 뒤 배포한다.** 돌려보기만 하지 말고 오류가 발견되면 고쳐서 배포한다. **아이템 오인식은 가장 치명적인 오류이므로 필히 확인하고, 발견되면 무조건 고친 뒤 배포한다.** 보스별로 전부 돌리고, 이지 보스 영상이라도 노말·하드·카오스·익스트림 등 그 보스의 상위 난이도 기준(드롭 테이블)으로도 모두 돌려 오인식이 잡히면 고친다. (2026-11-28 원모님 지시 t706u). **이 규칙은 아래 '회귀·분석 영상은 최대 20개'(t574) 등 기존 회귀 선택 규칙과 충돌하면 이 규칙이 우선한다** — 기능 수정 후 배포 전에는 최신 20개가 아니라 보유한 과거 영상을 보스별·상위 난이도 기준까지 모두 돌리고, 특히 아이템 오인식이 있으면 고친 다음에만 배포한다.
- **(t707u 개정, 2026-11-28 — 위 t706u 규칙 보완) 과거 영상 회귀는 보스별로 영상 1개만 무작위로 고른다.** 그 1개 영상으로 그 보스의 **모든 난이도 기준**(드롭 테이블: 이지·노말·하드·카오스·익스트림 중 그 보스에 있는 것 전부)을 돌려 오인식, 특히 아이템 오인식을 확인한다. 예: 하드 스우 영상만 있으면 그 영상으로 스우 노말·하드·익스트림 전부 테스트. 오인식이 나오면 반드시 고친 뒤 배포한다. 병렬 실행 차이는 단독 재실행으로 판정. 도구: `tools/live_set/diffsweep.py`(보스별 무작위 1개 × 모든 난이도, 시드·선택 영상을 결과에 남김). 배포는 일반 commit + 일반 push만(force·amend·rebase·reset·훅 우회 금지).
- **(t717u, 2026-11-29) 메보기 검증이 끝나면 'ㄱㄱ'을 기다리지 않고 바로 배포한다.** 배포 전 회귀검증 규칙(위의 t706u·t707u)은 그대로 유지한다. 배포는 일반 commit + 일반 push만(force·amend·rebase·reset·훅 우회 금지).
- **새 보상 맵 영상을 받으면 현행 라이브 인식기로 분석하고, 검증된 맵 이름·보상 상자 템플릿을 보강하며, 느림·누락 원인을 수정·관련 회귀검사한 뒤 이미지로 보고한다 (사용자 지시 t371, 2026-11-08)**
- **보상 맵 영상을 분석할 때는 맵·상자·닉·해상도뿐 아니라 득템으로 기록되는 아이템도 항상 조사한다** — 화면에 실제로 나온 드롭 아이템과 라이브 인식기가 기록한 아이템(이름·개수·시각)을 비교해 누락·오기록·느림을 고친다 (사용자 지시 t559·t560, 2026-11-14).
- **인식 수정은 그때그때 넘기는 땜질이 아니라 평생 쓸 수 있는 구조로 만든다** — 특정 오타·영상 하나만 맞추는 예외 추가 금지, 일반화된 판별 방식으로 고치고 회귀 세트 전체 통과를 배포 조건으로 한다 (사용자 지시 t564·t565, 2026-11-14). 세트 = `tools/live_set/` (README 참고, 새 영상은 화면 확인 정답을 truth.json에 받은 순서 `seq`와 함께 추가). **회귀·분석 영상은 최대 20개 — 받은 순서로 최신 20개만, 오래된 것부터 제외. 단 특정 아이템 인식 증명이 중요할 때(지금은 생명의 연마석 = w01)는 오래됐어도 그 아이템 영상을 추가로 포함하고, 원모님이 다른 아이템을 부탁하면 같은 방식으로 그 아이템을 넣는다 (사용자 지시 t574, 2026-11-14)** — `tools/live_set/select.json`(latest 20, proof 아이템 목록) + `pickset.py`가 run_set·score 에서 자동 선택(LIVE_ALL=1 전부, LIVE_ONLY 지정). 기존 PASS가 FAIL로 바뀌거나 잘못 기록이 1건이라도 생기면 배포 금지. **기능 수정 후 배포 전 회귀는 위의 t706u가 우선** (과거 영상 전부·상위 난이도 기준, 아이템 오인식은 고친 뒤 배포).
- **인식(맵·상자·드롭·녹화 등 무거운 처리)은 보상 상자가 있는 '보상 맵'에서만 돈다 — 모든 보스 공통 (사용자 지시 t576u·t577u, 2026-11-15)**. 전투·대기 전용 맵 이름(표 AR_BMAP 종류 b/w)에서는 상자 찾기 0회. 전투·보상이 같은 이름을 쓰는 맵(세렌 왕궁 메인홀·윌 바스러지는 빛·더스크 공허의 눈·듄켈·진힐라·데미안·칼로스·루시드·검마)은 상자를 '이어서' 확인해야 진입(arBoxGate), 풀린 뒤 15초 안 재진입도 같은 확인 — 깜빡임 반복 금지. 맵 인식 수정 시 `tests/test_b431_battle_names.py`(모든 보스 전투·대기 이름 오독 변형 → 보상 판정 0)·`tests/test_b431_reward_gate.py`(진입/해제 반복 0) 통과가 배포 조건.
- **정렬이 기본: 버튼·칸은 말 안 해도 항상 줄·폭·간격을 맞춰 정렬한다 (사용자 지시 t330, 2026-11-08)**
- **모든 작업은 꼭 필요한 것만 하여 빠르게 작업할 것 — 꼭 필요한 변경과 테스트만 (사용자 지시 t328, 재강조 t381, 2026-11-09)**
- **모바일과 PC 버전 각각에 맞게 작업할 것 (모바일 수정이 PC에, PC 수정이 모바일에 영향 주지 않게) — 모바일 전용은 `@media(max-width:768px)` 안에서만, PC 화면은 수정 전·후 스크린샷 비교 (사용자 지시 t381, 2026-11-09)**
- **버튼은 말이 없어도 무조건 고급진 네온 버전** (사용자 지시 t682, t726에서 메이플 도트·8비트 테마 철회 후 복구). 새로 만드는 버튼·고치는 버튼 전부 공용 클래스 `.neonBtn` + 색 변형(`nb-green`·`nb-crimson`·`nb-cyan`·`nb-violet`·`nb-gold`·`nb-mute`, 작은 버튼 `nb-sm`, 선택됨 `.on`)을 쓴다 (src/extra.css 맨 끝 b368). 새 색은 `--nb:R,G,B` 하나만 지정.
  - 모양: 어두운 반투명 채움 + 얇은 강조색 테두리 + 은은한 바깥 글로(box-shadow) + 옅은 글자 글로, hover = 글로 강해짐 + 1px 떠오름, active = 눌림. 요란하지 않게.
  - 라이트 테마에서도 읽히게 (흰 바탕 + 강조색을 어둡게 섞은 글자, 이미 .neonBtn 에 포함).
  - 성능: 버튼에 상시(무한) 애니메이션 금지 — hover/active transition 만.
- **모든 작업은 항상 바로 인수인계(HANDOFF.md)에 적는다.** 작업 보고 마지막에는 항상 인수인계 파일 주소(https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md)와 홈페이지 주소(https://bossmaple.pages.dev/)만 적는다. 원모님 보고에는 `https://ggoolzip-wq.github.io/`를 넣지 않는다(2026-12-06 원모님 지시 t822u; t546u의 홈페이지 병기를 이 지시로 고침). 깃허브 페이지 자체는 저장소 이름 때문에 끌 수 없어 계속 열려 있고, 배포 확인용으로는 봐도 되지만 원모님 보고에는 넣지 않는다.
- **작업 보고는 글을 줄이고, 마지막에 아주 알아듣기 쉬운 짧은 요약(1~3줄, 쉬운 말)을 꼭 넣는다** (사용자 지시 t553, 2026-11-14). **이 마지막 요약은 글이 아니라 한눈에 보이는 사진(이미지)으로 쉽게 설명한다** (t554). 고친 것은 직접 라이브로 돌려보고 원인·해결법·전후 결과를 사진으로 설명한다 (t552).
- **챌섭 시세표·시세 이미지 규칙 (2026-12-06 개정, t817u·t818u·t819u·t820u·t821u).** 메포 시세는 원모님이 챌섭 시세 입력판에 직접 적는다. 단위는 1억 메소당 메포. maplechart 등 외부 사이트에서 자동으로 가져오지 않는다. (처음에는 `https://maplechart.com/mesomarket.html`의 가장 최근 값을 자동으로 넣으려 했으나, t819u에서 직접 입력으로 바뀜. 자동 수집·추측 금지.) 관세는 아이템 가격의 10%를 메포로 환산한다(`관세 메포 = 아이템 가격(억) × 0.1 × 1억당 메포`). 메포 시세가 비어 있으면 관세 줄은 「메포 시세 미입력」으로 보여 준다. 메포 시세·잠재 전승권·추옵 전승권은 매일 입력하는 값이 아니다. 원모님이 시세표 제작을 요청할 때마다 입력판에서 직접 최신화하고, 봇은 D1에 저장된 값을 그대로 쓴다(자동 수집·추측 금지, 2026-12-06 t821u 정정). 이 값들은 입력판 맨 위(메포 시세와 전승권 같은 줄)에서 입력하고, 전승이 들어가는 항목은 이 전승권 값을 쓰며, 전승권 비용에는 관세를 붙이지 않고 그대로 더한다. (이전 규칙: 잠재 전승 53억·추옵 전승 26억 고정. 2026-12-06 t818u로 대체. 초깃값만 53·26이고, 저장한 뒤에는 그 값을 쓴다.) 데브펜·마이링·가엔링은 44%급 칸과 22·23·24성 칸만 쓴다(b465, t814u, 2026-12-06). 최신 시세는 D1 `chal_sise`(k=`current`)에서 읽는다. 시세 이미지 스크립트는 `/workspace/maple_item_1129/`이며, 실행은 `cd /workspace/maple_item_1129 && python3 build_sise.py && python3 inject_mepo_tax.py && python3 shot_all.py`. **전체 총합 칸에는 그 총합과 같은 기준의 항목별 관세(전승권을 뺀 아이템 가격의 10%)를 합산한 「관세 합계」를 메포로 항상 표시한다.** 웹훅 루틴 등 다음 생성에도 `inject_mepo_tax.py`가 자동으로 넣는다. 메포 시세가 비어 있으면 「메포 시세 미입력」(2026-12-06 t824u).

## 보유 보상맵 영상 목록 (2026-11-28 집계, 실제 파일 기준)

사이트 주간·월간 보스·난이도 기준은 `src/app.js` 의 `BOSSES`(주간 24종 + 월간 검은 마법사). 아래 개수는 박스에 있는 **원본 영상 파일**만 센 것이다. 같은 영상의 심볼릭 링크, n1–n7의 1920 재인코딩(`/workspace/reward_report_1113/res550/vid1920/`), 검은 마법사 `review_720.mp4`(같은 영상의 미리보기), 세렌 수정용 합성 재현 s01–s07(`/workspace/seren_fix/sim/`, 기존 영상에서 체력바를 가린 것), 스틸 픽스처, 에픽빔·저장 클립·시험용 webm은 개수에 넣지 않았다. 추측으로 보스·난이도를 적지 않았고, 회귀 세트는 `tools/live_set/truth.json`, 세트 밖 영상은 화면의 맵 이름 태그로 확인했다.

### 회귀 세트 68개
위치 `/workspace/reward_live_set/vids/`, 정답 `tools/live_set/truth.json`. 파일 68개 모두 존재. 이 중 **z01은 세렌 하드 전투 영상**(`noReward`, 보상 구간 없음). 나머지 67개는 보상맵.

| 보스 | 있는 난이도(개수) | 영상 id | 사이트 난이도 중 없는 것 |
|---|---|---|---|
| 스우 | 하드 1, 익스트림 2 | y16 / a4, y18 | 노말 |
| 데미안 | 하드 1 | y15 | 노말 |
| 가디언 엔젤 슬라임 | 카오스 7 | h5, n6, v06, w09, x08, y05, y14 | 노말 |
| 윌 | 하드 6 | h6, n5, v10, x07, y08, z05 | 이지, 노말 |
| 더스크 | 카오스 4 | v05, w06, y07, y13 | 노말 |
| 진 힐라 | 하드 7 | n2, v02, w04, x04, y11, y20, z03 | 노말 |
| 듄켈 | 하드 8 | n4, v04, w05, x05, y02, y12, y19, z04 | 노말 |
| 선택받은 세렌 | 하드 4(+전투 1) | 보상 h3, w08, y04, z02 / 전투 z01 | 노말, 익스트림 |
| 감시자 칼로스 | 노말 5, 카오스 1 | n1, v03, w02, x02, y03 / y17 | 이지, 익스트림 |
| 최초의 대적자 | 이지 1, 노말 5 | d01 / a1, v01, w01, x01, y01 | 하드, 익스트림 |
| 카링 | 이지 7 | h4, n3, v09, w07, x06, y09, y10 | 노말, 하드, 익스트림 |
| 벨로나 | 이지 7 | h2, a2, a3, v07, w03, x03, y06 | 노말, 하드 |
| 유피테르 | 노말 1 | n7 | 하드 |

### 세트 밖 원본 보상맵 2개
- **검은 마법사 하드 1개**: `/workspace/blackmage_fix/user_video.mp4` (1920×1080, 43.6초, 허슬미러, 맵 `리멘 : 존재하지 않는 공간 <하드>`). 회귀 세트·`truth.json`에는 없음.
- **감시자 칼로스 노말 짧은 클립 1개**: `/workspace/live_videos_1112/src/v1.mp4` (1920×1080, 1.07초, 터래플, 맵 `카롯데 마천루 <노말>`). 같은 폴더 v2–v6만 세트(h2–h6)로 들어갔고, 칼로스 노말은 세트에 이미 5개 있다.

원본 파일 합계: 회귀 세트 68 + 세트 밖 2 = **70개**(보상맵 69 + 세렌 전투 z01 1).

### 일부 난이도만 있는 보스
스우(노말 없음), 데미안(노말 없음), 가디언 엔젤 슬라임(노말 없음), 윌(이지·노말 없음), 더스크(노말 없음), 진 힐라(노말 없음), 듄켈(노말 없음), 선택받은 세렌(노말·익스트림 없음), 감시자 칼로스(이지·익스트림 없음), 최초의 대적자(하드·익스트림 없음), 카링(노말·하드·익스트림 없음), 벨로나(노말·하드 없음), 유피테르(하드 없음), 검은 마법사(익스트림 없음, 하드만 세트 밖에 1개).

### 영상이 아예 없는 보스 (11종)
자쿰, 피에르, 반반, 블러디퀸, 벨룸, 매그너스, 파풀라투스, 루시드, 찬란한 흉성, 림보, 발드릭스.

### 참고 (개수에 안 넣음)
- 예전 v08(세렌 하드, 트딕이)은 원모님 지시로 제외되어 **영상 파일이 없음**. 스틸만 `tests/fixtures/b285/map_v08.jpg`, `tests/fixtures/b300/v08_0030.jpg` 에 남아 있다.

## 현재 전체 상태 요약 (2026-11-14 b425 기준, 비밀값 없음)
- **b467 (t825u·t826u: 관리자 전용 챌섭 경험치 계산기, 2026-12-06)**: 헤더의 `챌섭 시세` 버튼 오른쪽에 관리자(소유자)만 보이는 `챌섭 경험치` 단추(`.neonBtn nb-violet`)를 넣었다. 챌섭 시세와 같은 `svIsChalOwner` 판별을 쓴다. 단추를 누르면 가운데 창이 열리고, 260→280 계산에 쓰는 값(일차별 시간, 리조트 배속·세트 사냥/리조트 시간, 부스터 세트 크기·젠 수, 레벨 보정, 사냥터, 1회성 보상, 일퀘·몬파, 레벨별 필요 경험치·리조트 5초 경험치·보상 %)을 모두 고칠 수 있다. 처음 값은 2026-11-27~28 계산(`/workspace/mvp_resort_exp/`)과 같다. `계산`을 누르면 브라우저(작업자)에서 정확 탐색으로, 각 일차 플레이 시간을 넘기지 않는 범위에서 부스터를 가장 적게, 같으면 가장 빠른 순서를 찾고, 입력·결과를 자동 저장한다. 총 시간 상한 칸은 기본으로 비워 두고, 비우면 1일차+2일차 합(기본 13시간+20시간=33시간, 최대 2일)을 쓴다. `부스터 개수 지정` 칸은 그대로 두며, 208개로 지정하면 이전 최단 기록 30시간 9분이 그대로 재현된다. 기본값(상한 비움) 결과는 부스터 128개(8세트)·총 32시간 55분(1975.17분, 1일차 13시간·2일차 19시간 55분). 저장은 기존 D1 표 `chal_sise`의 새 키 `k='exp'`(GET/PUT `/api/chal-exp`, 관리자만, 다른 계정 404). 시세 `k='current'`는 읽지도 쓰지도 않는다. 모바일(≤768px)에서는 헤더 단추 크기·간격을 줄이고 오른쪽 묶음이 필요할 때만 줄바꿈하게 해서 390px에서 가로 넘침이 없다. 바깥 클릭으로는 창이 닫히지 않고, Escape·닫기 단추로 닫힌다. 라이브 인식기·에픽빔·보스 수익 기록·챌섭 시세 입력은 변경 없음. 과거 보상맵 영상 회귀(t706u·t707u)는 인식기 변경이 없어 돌리지 않음. `dataset.build='b467'`.
  - 시험: `tests/test_b467_chalexp.py`(비소유자 버튼 없음·API 404, 소유자 단추 위치·네온, 창 가운데, 기본값 입력칸, 기본값 계산 128개·32시간 55분·검산 일치, 208개 지정 시 30시간 9분 재현, 계산 시 자동 저장·다시 열기·새로고침 유지, 잘못된 값은 저장 안 함, 바깥 클릭으로 안 닫힘, Escape·닫기로 닫힘, 화면 한글만, PC 1440·모바일 390 가로 넘침 없음·pageerror 0) 통과. `tests/test_b461_chalsise.py`(빌드 번호만 b467로 맞춤, 기존 시세 창 항목 통과) 통과.
  - 사진: `/workspace/chal_exp_shots/`. 운영 `https://bossmaple.pages.dev/`(`data-build=b467`, 2026-12-06 03:34 KST 배포 확인)에서 찍되, 관리자 로그인은 로컬 가짜 인증만 썼고 운영 D1 `k='exp'`·`k='current'`에는 쓰지 않음. `live_pc_header.png`·`live_pc_modal.png`·`live_pc_result.png`·`live_mobile_header.png`·`live_mobile_modal.png`·`live_mobile_result.png`. 쉬운 요약 `/workspace/chal_exp_shots/쉬운요약.png`.
  - 계산부: `src/chalexp.js`. 작업 폴더 `/workspace/chal_exp_b467`, 브랜치 `chal-exp-b467`. 배포 순서는 Worker 먼저, 그다음 프론트 일반 push.
  - **Worker `ggoolzip-sync` 배포(2026-12-06 03:33 KST)**: OAuth로 배포. 명령: `cd server && env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_API_TOKEN_NEW WRANGLER_CACHE_DIR=/tmp/wrcache PATH=~/.n22/bin:$PATH npx wrangler deploy`. Version ID `e1583e0c-b17c-4c54-b1b4-6aa0632c0243`. `/api/chal-exp` 추가, 기존 `/api/chal-sise`와 D1 `k='current'`는 그대로.
- **시세표 전체 총합에 관세 합계 항상 표시 (t824u, 2026-12-06)**: 챌섭 1순위 14종·본섭 리프 후 7종·드메 8종 이미지의 맨 아래 전체 총합 칸에, 그 총합과 같은 기준의 항목 관세를 합산한 「관세 합계」를 메포로 표시. 전승권은 관세에서 빼고, 합산은 항목 관세를 더한 뒤 한 번 반올림. 메포 시세가 비어 있으면 「메포 시세 미입력」. 카드 관세가 앞 카드 전승권까지 겹쳐 더해지던 문제를 함께 고침(`inject_mepo_tax.py`, 카드 시작을 `.tip`으로 한정). 2026.12.06 시세 기준 합계: 14종 1,755,498메포, 7종 2,097,907메포, 드메 84,936메포. 출력 `/workspace/maple_item_1129/out_20261206/`. D1은 읽기만 함.
- **시세표 기준일 2026.12.06 생성 (t823u, 2026-12-06)**: 원모님이 2026-12-06 02:47:37 KST에 저장한 D1 `chal_sise`(k=`current`) 값으로 시세 이미지 8장을 다시 만듦. 이미지 기준일은 `2026.12.06`, 비교표의 이전은 `2026.12.01` 시세. 메포 시세 2327(1억 메소당), 잠재 전승권 44.6억, 추옵 전승권 21.46억, 마이링·가엔링·데브펜 44%급은 각 200억. 드메 8종 합계 365억(이벤링 0억). D1은 읽기만 했고 쓰지 않음. 라이브 인식기·사이트 코드는 변경 없음. 출력: `/workspace/maple_item_1129/out_20261206/`.
- **b466 (t817u·t818u·t819u·t820u·t821u: 메포 시세 직접 입력, 전승권 칸, 관세 10% 메포, 2026-12-06)**: 챌섭 시세 입력판 맨 위에 `메포 · 전승권` 분류를 두고, `메포 시세`(칸 `x0`, 라벨 `1억 메소당`, 단위 메포, 초깃값 빈 칸), `잠재 전승권`(`x1`, 초깃값 53억), `추옵 전승권`(`x2`, 초깃값 26억)을 넣었다. 이 세 칸은 창을 열거나 서버가 조회·저장할 때 맨 위로 맞춰 지고, 이름이 바뀌거나 칸이 빠져 있어도 복구한다. 메포 시세·잠재 전승권·추옵 전승권은 원모님이 직접 적는다. 매일 입력하는 값이 아니라, 시세표 제작을 요청할 때마다 직접 최신화하고 봇은 저장된 값을 그대로 쓴다(자동 수집·추측 금지, t821u 정정). 처음(t817u)에는 maplechart.com/mesomarket.html의 가장 최근 값을 자동으로 가져오려 했으나 t819u에서 「자동으로 하지 말고 직접 기입」으로 바뀌어, 자동 수집 코드는 쓰지 않는다. 시세 이미지의 관세는 아이템 가격의 10%를 메포로 환산하고(`가격(억)×0.1×1억당 메포`), 전승권 비용은 관세 없이 그대로 더한다. 메포 시세가 비어 있으면 관세 줄은 「메포 시세 미입력」. 전승이 들어가는 항목의 전승 추가 비용은 더 이상 53억·26억 고정이 아니라 입력판 값을 쓴다(t818u, 기존 고정 규칙 대체). 데브펜·마이링·가엔링 44%급+22·23·24성만 쓰는 규칙(b465, t814u)은 그대로 유지. 드메셋팅·저장 단추 3개·닫기 확인·바깥 클릭으로 안 닫힘·소유자만 보임은 그대로. 라이브 인식기·에픽빔·보스 수익 기록은 변경 없음. 과거 보상맵 영상 회귀(t706u·t707u)는 인식기 변경이 없어 돌리지 않음. `dataset.build='b466'`.
  - 시험: `tests/test_b461_chalsise.py`(맨 위 분류·메포 빈 칸·전승권 53·26·단위 메포, 항목 34개, 메포·전승권 저장·다시 불러오기, 44%급·드메·단추 3개·닫기 확인·PC 1440·모바일 390·pageerror 0) 통과. `tests/test_b461_chalapi.py`(조회 시 맨 위 칸 주입, 메포 저장·재조회, 옛 저장에도 맨 위 칸·전승권 초깃값 복구) 통과. `tests/test_b462_webhook.py` 통과.
  - 사진: `/workspace/chal_sise_b466/b466_mepo_pc.png`·`b466_mepo_mobile.png`·`owner_modal_pc.png`·`owner_modal_mobile.png`·`b466_three_pc.png`·`b466_three_mobile.png`. 운영 입력판 맨 위 칸(현재 D1을 Worker 조회 로직으로 읽음, 저장·덮어쓰기 없음): `/workspace/chal_sise_b466_deploy/live_mepo_pc.png`·`live_mepo_mobile.png`(참고 전체 창 `live_modal_pc.png`·`live_modal_mobile.png`).
  - 시세 이미지: `/workspace/maple_item_1129/`. 메포·전승권·관세 규칙은 `sise_runtime.py`·`load_current_d1.py`·`inject_mepo_tax.py`. D1에 저장된 값으로 그리는 실행은 `cd /workspace/maple_item_1129 && python3 build_sise.py && python3 inject_mepo_tax.py && python3 shot_all.py`. 메포 시세·전승권은 원모님이 시세표 제작을 요청할 때마다 직접 최신화한 저장값만 쓰고, 자동 수집·추측은 하지 않음(t821u). 2026-12-06 00:57:02 KST D1 저장본은 메포 시세(`x0`)·전승권 칸·44%급이 비어 있어, 시험 생성에서는 메포 뱃지·관세 줄이 「메포 시세 미입력」, 전승권은 조회 시 초깃값 53·26을 쓰고, 마이링·가엔링·데브펜 총합은 44%급을 추측하지 않고 성수 비용만 표시함. 시험 사진(원모님께 보내지 않음): `/workspace/maple_item_1129/trial_20261206/` 및 복사본 `/workspace/chal_sise_b466_deploy/sise/`. 원모님이 입력판에 메포 시세와 44%급을 적고 저장한 뒤 위 명령으로 사진을 다시 만들면 된다.
  - 작업 폴더 `/workspace/chal_sise_b464`, 브랜치 `chal-sise-b465`. 사이트 커밋 `56d7f25`(일반 push, `origin/main`·`chal-sise-b465` 동일, force·amend·rebase·reset·훅 우회 없음).
  - **Worker `ggoolzip-sync` 배포(2026-12-06 01:10 KST)**: 커밋된 main(`56d7f25`, `server/worker.js`는 `e0ec6ea`)을 OAuth로 배포. 명령: `cd server && env -u CLOUDFLARE_API_TOKEN -u CLOUDFLARE_API_TOKEN_NEW WRANGLER_CACHE_DIR=/tmp/wrcache PATH=~/.n22/bin:$PATH npx wrangler deploy`. Version `2ee4782b-9bbf-4865-9d7a-da863e26d09f`. 주소 `https://ggoolzip-sync.bossmaple.workers.dev`. 비밀값은 출력·기록하지 않음. 운영 D1은 읽기만 했고 쓰지 않음(`chal_sise` k=`current` 의 `updated_kst`는 그대로 `2026-12-06 00:57:02`, 저장 전이라 `x0`·`x1`·`x2` 없음). 미로그인 조회는 401. 저장·불러오기 검증은 로컬 Worker(`tests/test_b461_chalapi.py`)에서만 수행해 전부 통과(메포 시세 저장·재조회, 옛 저장에도 맨 위 칸 복구). 운영 조회 로직에 현재 D1을 통과시키면 맨 위가 `메포 · 전승권`, `x0` 빈 칸, `x1` 53, `x2` 26.
- **b465 (t814u: 데이브레이크·마이링·가엔링 입력칸을 스타포스와 44%급만 남김, 2026-12-06)**: 소유자 챌섭 시세 창에서 마이링·가엔링·데브펜(데이브레이크 펜던트) 세 항목은 기존 22·23·24성 칸을 유지하고, 나머지 칸(33% 전승, 18%↑ 에디 및 에디 보조칸, 데브펜 150급 추옵 전승)을 없앤 뒤 `44%급` 시세 칸을 추가함. 새 칸 식별자는 `c6_44`·`c11_44`·`c16_44`(옛 33% 값을 44%급으로 오인하지 않음). 창을 열거나 서버가 조회·저장할 때, 예전에 저장된 옛 칸이 있어도 이 세 항목만 새 형식으로 맞춤. 드메셋팅(쌍드 데브펜, 드메 가엔링, 드메 마이링 등)과 다른 항목·저장 단추 3개·저장하지 않고 닫기 확인·바깥 클릭으로 안 닫힘·소유자만 보임은 그대로. 라이브 인식기·에픽빔·보스 수익 기록은 변경 없음. 과거 보상맵 영상 회귀(t706u·t707u)는 인식기 변경이 없어 돌리지 않음. `dataset.build='b465'`.
  - 시험: `tests/test_b461_chalsise.py`(세 항목 칸이 44%급·22·23·24성만, 스타포스 시드값 유지, 드메 항목 그대로, 옛 저장 자료를 열어도 새 칸, 44%급 저장·다시 불러오기, 단추 3개·닫기 확인·PC 1440·모바일 390·pageerror 0) 통과. `tests/test_b461_chalapi.py`(로컬 Worker: 조회·저장 형식, 옛 칸 PUT도 새 칸으로 저장) 통과. `tests/test_b462_webhook.py` 통과.
  - 사진: `/workspace/chal_sise_b465/b465_three_pc.png`·`b465_three_mobile.png`·`owner_modal_pc.png`·`owner_modal_mobile.png`·`쉬운요약.png`.
  - 시세 이미지 스크립트(`/workspace/maple_item_1129/`): 제거된 칸이 없어도 깨지지 않게 `chal_vals.py`로 44%급·스타포스·(있으면) 옛 칸을 읽게 함. (2026-12-06 t817u–t820u·b466 개정: 생성기는 D1 최신 값과 입력판의 메포 시세·전승권·44%급을 쓰도록 연결. 예전처럼 숫자를 직접 넣지 않음. 메포 시세 자동 수집은 하지 않음.)
  - 작업 폴더 `/workspace/chal_sise_b464`, 브랜치 `chal-sise-b465`. 배포: 일반 commit `e0de610` + 일반 push(`666bcf7..e0de610`, force·amend·rebase·reset·훅 우회 없음). 2026-12-06 00:09:08 KST 기준 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) HTML sha256 `0e7c8a473c8a4979`(전체 `0e7c8a473c8a4979bcf0da05f468b456a187be28233678d6130a4e281cbacc53`) 일치, `dataset.build=b465`. Worker `ggoolzip-sync` Version 37286ba6-97b5-46f9-b66e-01ca7b363944 (2026-12-06 00:08 KST, wrangler OAuth 배포. 시크릿 값은 출력·저장하지 않음).
- **b464 (챌섭 시세 저장 단추 3개 · 두 번째 웹훅 · 닫기 확인, 2026-12-02)**: 소유자 챌섭 시세 창의 저장 단추를 세 개로 나눔. `maple 보내기`는 저장하고 기존 `CHAL_SISE_WEBHOOK_URL` / `CHAL_SISE_WEBHOOK_SECRET`(기본 URL `https://api2.cursor.sh/automations/webhook/bc3ffe03-c811-5fa6-be5c-b4df7816bee7`)으로 보냄. `cazlfls2 보내기`는 저장하고 `CHAL_SISE_WEBHOOK_URL_2`(기본 `https://api2.cursor.sh/automations/webhook/bb523c34-b154-5982-927f-41573dc7d74e`) / `CHAL_SISE_WEBHOOK_SECRET_2`로만 보냄. 서명은 둘 다 `X-Chal-Sise-Signature: t=<unix>,v1=<HMAC-SHA256 hex>`(본문 앞 `t.`). 본문은 `event`·`updated_kst`·`date`·`vals`·`groups`·`memo`·`ringNote`. `저장만 하기`와 닫기 확인의 `저장하고 나가기`는 `skipNotify: true`라 웹훅 없음. 응답 `notified`·`notifyTo`(`maple`|`cazlfls2`|`''`). 상태 문구: `저장했어요 · maple로 알림을 보냈어요 - <한국 시간>` / `저장했어요 · cazlfls2로 알림을 보냈어요 - <한국 시간>` / `저장만 했어요 - <한국 시간>`. ×와 Escape는 연 뒤(또는 마지막 저장 뒤) 수정이 없으면 바로 닫고, 수정이 있으면 `저장하고 나가기`(저장만)·`저장하지 않고 나가기`(버리고 닫기). 배경 클릭은 b463처럼 닫지 않음. 단추는 `.neonBtn`(nb-green·nb-cyan·nb-gold·nb-crimson). PC는 한 줄, 모바일(≤768px, `html.is-mobile`)은 세로. 라이브 인식기·에픽빔·보스 수익 기록은 변경하지 않음. 과거 보상맵 영상 회귀(t706u·t707u)는 인식기 변경이 없어 돌리지 않음. `dataset.build='b464'`.
  - 시험: `tests/test_b461_chalsise.py`(단추 3개 문구·어느 목적지로 저장 요청하는지·저장만 하기는 skipNotify·비소유자 버튼 없음·다른 계정 404·×/Escape 깨끗하면 바로 닫힘·수정 있으면 확인·배경 클릭은 확인을 열지 않음·PC 1440 한 줄·모바일 390 세로·pageerror 0) 통과. `tests/test_b462_webhook.py`(maple·기본은 URL 1 + SECRET, cazlfls2는 URL 2 + SECRET_2만, 본문에 vals·groups·memo·ringNote·updated_kst, skipNotify는 발송 없음, 미로그인 401·다른 계정 404는 발송 없음) 통과. `tests/test_b461_chalapi.py` 통과.
  - 사진: `/workspace/chall_price_report/owner_modal_pc.png`·`owner_modal_mobile.png`·`b464_confirm_pc.png`·`b464_confirm_mobile.png`.
  - Worker `ggoolzip-sync`는 이 환경에 Cloudflare 로그인이 없어 `wrangler deploy`와 `CHAL_SISE_WEBHOOK_SECRET_2` 설정을 하지 못함. 시크릿 값은 만들지 않음. 프론트는 main 병합 뒤 GitHub Pages(`ggoolzip-wq.github.io`, 저장소 루트)와 Cloudflare Pages 워크플로(`.github/workflows/deploy-pages.yml` → `bossmaple`)가 배포. Worker는 그 워크플로에 포함되지 않음.
- **b463 (t771u: 챌섭 시세 창, 바깥 클릭으로 닫히지 않게, 2026-12-01)**: 챌섭 시세 모달 배경(오버레이)을 눌러도 창이 닫히지 않게 함. 닫기는 닫기 단추(×)로. 글쇠(Escape)로 닫기는 다른 창(캐릭터·가져오기 등, b445)과 같이 그대로 둠 — 원모님 요청의 핵심은 외부 클릭 차단. 라이브 인식기·에픽빔·보스 수익 기록·소유자 전용 숨김·시세 저장 웹훅은 변경 없음. `dataset.build='b463'`.
  - 시험: `tests/test_b461_chalsise.py`에 배경 클릭·배경 대상 클릭 시 모달 유지, 닫기 단추로만 닫힘 항목을 추가해 기존 항목과 함께 통과(pageerror 0).
  - 사진: `/workspace/chall_price_report/외부클릭방지_요약.png`.
  - 작업 폴더 `/workspace/chal_sise_owner`. 배포: 일반 commit `2397d41` + 일반 push(`d0eea82..2397d41`, force·amend·rebase·reset·훅 우회 없음). 2026-12-01 01:52 KST 기준 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) 모두 `data-build=b463`, HTML sha256 `cdef5c2753e9c5ef`(전체 `cdef5c2753e9c5efde9ad75a0a3ed716d4247f2f5486117505cff794baa727d8`) 일치.

- **b462 (챌섭 시세 저장 시 자동 이미지 제작 알림, 2026-11-30)**: 소유자가 `PUT /api/chal-sise`로 시세를 저장하면, 서버(`ggoolzip-sync`)가 D1 저장 성공 뒤에 `ctx.waitUntil`로 웹훅을 보냄. 시크릿 `CHAL_SISE_WEBHOOK_SECRET`이 있고 본문에 `skipNotify: true`가 아닐 때만 발송. 서명은 `X-Chal-Sise-Signature: t=<unix>,v1=<HMAC-SHA256 hex>`(본문 앞 `t.` 붙임, Stripe 스타일). 웹훅 오류는 저장 성공 응답에 영향 없음. 응답 JSON에 `notified`. 프론트는 저장 성공 시 `저장했어요 · 시세 이미지 자동 제작 알림을 보냈어요 - <한국 시간>` / `저장했어요 - <한국 시간>`. 라이브 인식기·에픽빔·보스 수익 기록·비소유자 숨김은 변경 없음. `dataset.build='b462'`.
  - 시험: `tests/test_b462_webhook.py`(로컬 목 웹훅: 소유자 저장 시 헤더 HMAC 검증 통과, 미로그인 401·다른 계정 404는 웹훅 없음, `skipNotify: true`는 `notified: false`·웹훅 없음) 통과. 기존 `tests/test_b461_chalsise.py`·`tests/test_b461_chalapi.py`도 통과(시험값 127 복구).
  - 사진: `/workspace/chall_price_report/자동연동_요약.png`.
  - 기존 시세 이미지 스크립트(가장 최근): `/workspace/maple_item_1129/gen_top.py`(챌섭 1순위 `challenger_top_v2`), 스크린샷 `/workspace/maple_item_1129/shot_all.py`. 같은 계열 이전 복사본: `/workspace/maple_item_1128/`, `/workspace/maple_item_1127/`, `/workspace/maple_item_templates/`, `/workspace/item_cost_1123/`.
  - 작업 폴더 `/workspace/chal_sise_owner`. Worker Version de2f8ff6-793d-47c7-8fef-70350d902ff8 (2026-11-30 22:10 KST). 배포: 일반 commit `8e6d231` + 일반 push(`a368b58..8e6d231`, force·amend·rebase·reset·훅 우회 없음). 2026-11-30 22:11 KST 기준 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) 모두 `data-build=b462`, HTML sha256 `4debb27256463272`(전체 `4debb272564632723512481b8ede0159d148f710daf7135f06c24e70e0d0c6ab`) 일치.

- **b461 (t767u: 챌섭 시세 기록을 메보기 안에 본인만 보이게, 2026-11-30)**: 앱 안 입력판은 저장이 막혀 있어서, 메보기 헤더에 소유자만 보이는 `챌섭 시세` 버튼(`.neonBtn nb-gold`)과 기록 창을 추가함. 서버(`ggoolzip-sync`)가 로그인 세션의 `users.id`가 `ADMIN_USER`(원모님 계정)인지 확인해 `/api/me`·로그인 응답에 `chalOwner`를 내려주고, `GET`/`PUT /api/chal-sise`도 같은 검사로 소유자가 아니면 404, 미로그인은 401. 프론트 숨김만으로 끝내지 않음. 기존 입력판(캔버스)의 분류 5개·항목 31개·시세(억)를 D1 `chal_sise`(k=`current`)에 시드. (2026-12-06 b466 개정: 맨 위에 메포 시세·잠재 전승권·추옵 전승권 3칸이 더해져 분류 6개·항목 34개. 단위는 아이템·전승권은 억, 메포 시세는 1억 메소당 메포.) 저장 시각은 한국 시간. 항목·칸·분류 추가/삭제·메모·날짜 수정 가능. PC 3열, 모바일(≤768px) 1열. 라이브 인식기·에픽빔·보스 수익 기록 코드는 변경 없음. `dataset.build='b461'`.
  - 시험: `tests/test_b461_chalsise.py`(비로그인·다른 계정 버튼 없음, 다른 계정 조회 404, 소유자 31항목·시드값·저장 후 재조회 유지·시험값 복구, 피씨 1440·모바일 390 넘침 0, pageerror 0) 통과. `tests/test_b461_chalapi.py`(로컬 Worker: 미로그인 401, 위조 토큰 401, 다른 계정 404, 소유자 시드 로드·저장·재조회·127 복구) 통과.
  - 봇이 최신 시세를 읽는 방법: `cd server && env -u CLOUDFLARE_API_TOKEN_NEW WRANGLER_CACHE_DIR=/tmp/wrcache npx wrangler d1 execute ggoolzip-sync --remote --json --command "SELECT updated_kst, data FROM chal_sise WHERE k='current'"` (`data`는 date·vals·groups·memo JSON).
  - 사진: `/workspace/chall_price_report/owner_modal_pc.png`·`owner_modal_mobile.png`·`쉬운요약.png`.
  - 작업 폴더 `/workspace/chal_sise_owner`. Worker Version fca63858-1a5e-45d8-8baa-e3b7c0bff2ed (2026-11-30 21:43 KST). D1 시드 확인: 기준 날짜 2026.11. · 루컨마 33% 전승 127 · 펫 합산 185.2. 운영 주소 미로그인 401·위조 토큰 401 확인. 배포: 일반 commit `cd70110` + 일반 push(`e665c7d..cd70110`, force·amend·rebase·reset·훅 우회 없음). 2026-11-30 21:46 KST 기준 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) 모두 `data-build=b461`, HTML sha256 `8e9bd5a2bb647315`(전체 `8e9bd5a2bb64731502be9c9be24153ef1febd9810ba91da21b4643cfe8a1fcda`) 일치. 비로그인 방문 시 챌섭 시세 버튼 없음, 모달은 숨김, pageerror 0, 콘솔 오류 0.

- **b460 (t755u·t760u·t762u: 대적자 반지 팝업 난이도 오류, 난이도 태그·5분 타이머 상자 탐색, 2026-11-30 배포)**: 대적자 이지 영상에서 백옥 상자 팝업이 `별이꾸는비다 · 최초의 대적자 (하드)`로 떠, 실제 이지 클리어와 로그(`난이도 이지 (맵 이름)`)와 어긋남. 원인은 `openRing`이 라이브 감지 난이도가 아니라 캐릭터 설정(하네스가 하드가 있으면 하드로 넣는 기본값)을 보여 준 것. 대기 맵에서 `det.diff`가 지워져도 팝업은 이미 하드로 열린 상태. `drops`가 비어 있던 것은 반지 결과를 고르기 전이라 정상. 닉네임 `별이꾸는바다`가 `별이꾸는비다`로 보인 것은 시험 목록 오타(1모음 잠금)이지 인식기 버그가 아님. 영상 전수(0~30.88초, 24~29초 10프레임·2배): 기록 대상은 백옥의 보스 반지 상자만(공중·바닥·채팅 확인). 생명의 연마석·에테르넬/칠흑/여명/특수 상자는 없음. 26~28초 무지개·빛은 에픽빔이 아니라 스킬·드롭 반짝임. 추가로, 긴 맵 이름이 깨져도 미니맵 난이도 태그가 있고 전투 잠금이 꺼져 있으면 상자 탐색을 열고, 남은 시간 5분 이하+체력바 없음이 명확하면 더 적극적으로 연다.
  - 수정(모든 보스·모든 난이도 공통, 특정 영상 땜질 없음): 자동 기록(`REC_AUTO`)으로 반지·칠흑 팝업을 열 때만 감지 난이도를 연 순간에 고정해 표시하고, 확인 시 캐릭터 설정도 그 난이도로 맞춤. 수동 칩 클릭은 기존처럼 캐릭터 설정. `det`가 대기 맵에서 지워져도 고정값을 씀. 상자 탐색은 맵 이름이 맞으면 그 보스 상자만, 보스를 못 고른 채 태그/5분 이하만 있으면 상자 그림으로 보스를 확정하고 감지 난이도를 붙임. 마을·대기(태그 없음)·전투 전용 맵(`kind b`)·체력바·명확히 5분 초과 타이머는 탐색을 잠금(세렌 발 오탐·부하 0). 타이머가 UI에 가려져 잠깐 안 읽혀도 그 이유만으로 탐색을 닫지 않음. 기존 코드와 회귀 영상 68개(보상 67·전투 1)에서 보상 맵 타이머가 5분을 넘는 보스 예외는 없음(`test_b440` 보상 화면 134장/영상 67개에서 5:02 초과 읽힘 0, 전투는 세렌 18분·윌 16분·듄켈 18분 등). `dataset.build='b460'`.
  - 새 영상 3개(라이브 인식기 재현, 빌드 b460): 영상2 대적자 팝업·저장이 `별이꾸는바다 · 최초의 대적자 (이지)`, 확인 클릭 후 그 캐릭터의 대적자 난이도가 이지로 바뀌고 `adversary|r_white` 1개 저장(꽝 선택). 자동 기록은 백옥 상자만. 영상1 진 힐라는 18분 7초 전투 잠금 → 처치(4분 59초) 뒤 상자 감지, 난이도 하드, 기록 0건. 영상3 칼로스 상자·이지 확정 후 대기맵 마천루에서 래치 해제, 기록 0건.
  - 시험: 신규 `tests/test_b460_livediff.py`·`tests/test_b460_boxtag.py` 통과. `tests/test_b459_maplatch.py`·`tests/test_b395_ring.py`·`tests/test_b431_battle_names.py`(비보상 맵 변형 73,040줄, 보상 오판정 0)·`tests/test_b431_reward_gate.py`(S1 상자 찾기 0회 포함 전부)·`tests/test_b440_timer_gate.py` 통과.
  - 회귀: diffsweep 시드 374186984, 보스별 무작위 1개 × 모든 난이도 36번, 아이템 오기록 합계 0. 첫 실행 31/36(카오스 묶음은 http.server 포트 미개방 인프라 실패 3건, 나머지 이름/보스 흔들림) → 단독 재실행 모두 PASS(x01 노말, y04 하드, y07·y17·y05 카오스). 세렌 전투 z01 단독: 상자·자동기록 0, 표시는 전투 맵, score PASS(오탐 0).
  - 사진: `/workspace/live_fix_1130/report/adversary_before_after.png`·`adversary_summary.png`(한국어만).
  - 작업 폴더 `/workspace/live_fix_1130/repo`.
  - 배포: 일반 commit `8a3c283` + 일반 push(`95a3cc6..8a3c283`, force·amend·rebase·reset·훅 우회 없음). 2026-11-30 16:45:47 KST 기준 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) 모두 `data-build=b460`, HTML sha256 `200f5b3dd1b5cdf8`(전체 `200f5b3dd1b5cdf8cb1d31f1a5f3b9e07e5eb878091093ca93c71114bb5aa3b2`) 일치.

- **b459 (t754u: 라이브 인식기 퇴장·마을 오인식·공용맵 표시·전환 지연·닉/맵 문자열, 2026-11-30 배포)**: 새 영상 3개(진 힐라 하드, 대적자 이지, 칼로스 이지)에서 ① 칼로스 대기맵 `마천루`가 보상맵 `카로테마천루`의 접미·부분 문자열로 래치가 안 풀리고, 이어서 `레헬른 / 악몽의 시계탑`(난이도 태그 없음)을 루시드 보상맵으로 오인 ② 진 힐라처럼 전투·보상 공용맵(`br`/`brw`)은 체력바·18분 타이머가 있는데도 표시가 처음부터 보상 맵 ③ 칼로스 암전 뒤 상자가 보이는데도 맵 OCR이 약 2초 늦음 ④ 닉네임 `Lv` 접두·이/미·비/바·이→01! 흔들림과 맵 확정 문자열의 태그 뒤 잡음·지역명 중복. 일회성 땜질 없이 모든 보스에 통하는 구조로 수정.
  - 수정: 같은 보스 대기맵이면 보상 래치를 즉시 해제하고, 대기 이름이 보상 이름의 접미·부분 문자열이어도 유사도로 유지하지 않음. 난이도 태그(닫히지 않은 꺾쇠·`카모스` 오탈 포함)·체력바·보스 타이머가 모두 없는 공용맵만 마을·대기로 보고, `AR_WREG`는 짧은 지명(`레헬른`)을 긴 대기 지역(`꿈의도시레헬른`)과 동일시하지 않음(오탈만 허용). 전투 잠금이 살아 있으면 표시도 전투 맵. 암전·전투 종료·전투맵 제목칸 변화 직후 맵 OCR을 0.25초 간격으로 약 2.5초 재시도하고 진행 중 OCR은 버림. 상자 검색 문턱·전투 전용 맵 금지는 그대로(세렌 발 오탐 재발 방지). 닉네임은 레벨 접두·01! 보정과 잠금 중 nameOk 유지, 맵 확정 문자열은 태그 뒤 잡음·지역 중복 정리. `dataset.build='b459'`.
  - 새 영상 3개(라이브 인식기 재현): 영상1 진 힐라는 전투 중 표시가 전투 맵으로 바뀌고 자동 기록 0건 유지. 영상2 대적자 백옥 상자 자동 기록 유지, 오기록 0건. 영상3 칼로스 보상 맵이 더 빨리 확정되고(약 17초 대), 대기맵 `마천루`에서 래치 즉시 해제, `악몽의 시계탑` 마을은 대기 맵, 오기록 0건.
  - 시험: 신규 `tests/test_b459_maplatch.py` 통과. 관련 `tests/test_b423_maptail.py`·`tests/test_b426_kalos_combat.py` 통과.
  - 회귀: diffsweep 시드 429441521, 보스별 무작위 1개 × 모든 난이도 36번, 아이템 오기록 합계 0, 36/36 통과(더스크 y13 카오스 포함). 작업 폴더 `/workspace/live_fix_1130/repo`.
  - 배포: 일반 commit + 일반 push(force·amend·rebase·reset·훅 우회 없음). 두 사이트 해시·반영은 배포 직후 이 항목에 보강.

- **b458 (t753u: 창모드 글씨가 아직도 너무 작아, 2026-11-30 12:57:12 KST 배포)**: b457은 창모드 하한을 11px(1920은 12px)로 올렸지만, 2560 기준 16px 대비 본문 글자가 약 10.3px·보조 글자가 약 8.25px까지 줄어 여전히 작아 보였음. 타협 없이 하한을 15px로 대폭 상향.
  - 수정: `html.is-pc { font-size: clamp(15px, calc(100vw / 160), 16px) }`. 본문 셸 110rem 유지. 창이 본문(1650)보다 좁으면 왼쪽 잘림 없이 `overflow-x:auto`로 가로 스크롤. `html.is-mobile`은 16px 고정. JS `pcPx`/`pcRem`은 새 루트 글자 크기를 그대로 읽음. `dataset.build='b458'`.
  - 실측: 2560→16px·본문 1760·여백 400·가로 스크롤 0(비율 0.6875 유지). 1920→15px·본문 1650·여백 135·스크롤 0(기존 12px 대비 글씨 25% 큼). 1440·1280·960·800·700→15px·본문 1650, 창이 1650보다 좁으면 왼쪽 잘림 없이(`scrollLeft=0`에서 캐릭터 열 전부 보임) 가로 스크롤로 오른쪽 끝 접근. zoom=1, transform=none. 모바일 390 레이아웃 좌표·크기·스크린샷 픽셀 차이 0.
  - 시험: 신규 `tests/test_b458_pc_font_15px.py` 통과. 기존 b334·b337·b338·b340·b368·b400_auto·b400_calendar·b445·b447·b451·b453·b455·b456·b457(새 하한 15px에 맞게 개정) 통과. b382·b412의 미래 일정 칸 검사는 오늘(11-30) 내일이 12월이라 월간 달력에 안 보여 origin/main에서도 동일하게 실패(이번 변경과 무관).
  - 사진: `/workspace/reward_report_1114/pc_font_15px/01_글씨크기_전후비교.png`·`02_쉬운요약.png`.
  - 작업 폴더 `/workspace/pc_layout_fix/repo`, 브랜치 `b458-pc-font-15px`.
  - 배포: 일반 병합 `9376dec` (`Merge b458 (b458-pc-font-15px)`), 기능 `3f149bf`. 12:57:12 KST 일반 push. Cloudflare·GitHub Pages 모두 성공. 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) HTML sha256 `ad98888d7d1b3897`(전체 `ad98888d7d1b389726917ef05781e7cb2450c261a8019811c20af73b87fb7d8c`) 일치, `data-build=b458`, zoom=1, transform=none, pageerror 0.

- **b457 (t752u: 창모드 글씨가 너무 작아, 2026-11-30 11:54:37 KST 배포)**: b456은 좁은 창에서도 2560 비율 그대로 줄여 1280에서 글씨 8px, 700에서 4.375px까지 작아졌음. 큰 화면(2560·1920)은 b456을 그대로 두고, 창모드만 글씨를 읽기 편하게 키움.
  - 수정: `html.is-pc { font-size: clamp(11px, max(calc(100vw / 160), min(12px, calc((100vw - 24px) / 110))), 16px) }`. 본문 셸은 110rem 고정, 창이 더 좁으면 `overflow-x:auto`로 왼쪽 끝부터 가로 스크롤. `html.is-mobile`은 16px 고정. JS `pcPx`/`pcRem`은 새 루트 글자 크기를 그대로 읽음. `dataset.build='b457'`.
  - 실측: 2560→16px·본문 1760·여백 400, 1920→12px·본문 1320·여백 300, 가로 스크롤 0(비율 0.6875 유지). 1440→12px·본문 1320·여백 60·스크롤 0. 1280→11.42px·본문 1256·여백 12·스크롤 0(b456 8px 대비 43% 큼). 960·800·700→11px·본문 1210, 왼쪽 잘림 없이 가로 스크롤로 오른쪽 끝 접근. 모바일 요소 좌표·크기 차이 0.
  - 시험: 신규 `tests/test_b457_pc_windowed_font.py` 통과. 기존 b334·b337·b338·b340·b368·b400_auto·b400_calendar·b445·b447·b451·b453·b455·b456(창모드 스크롤·글씨 정책에 맞게 개정) 통과. b382·b412의 미래 일정 칸 검사는 오늘(11-30) 내일이 12월이라 월간 달력에 안 보여 origin/main에서도 동일하게 실패(이번 변경과 무관).
  - 사진: `/workspace/reward_report_1114/pc_windowed_font/01_창모드_글씨크기_전후비교.png`·`02_전체화면_유지확인.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/pc_layout_fix/repo`, 브랜치 `b457-pc-windowed-font`.
  - 배포: 일반 병합 `49e1779` (`Merge b457 (b457-pc-windowed-font)`), 기능 `46bada3`. 11:54:37 KST 일반 push. Cloudflare·GitHub Pages 모두 성공. 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) HTML sha256 `a992feaec131a70a`(전체 `a992feaec131a70a0c898424075db4ad3daf8cd00a8dd8865ab7ed568906fa2f`) 일치, `data-build=b457`, zoom=1, transform=none, pageerror 0.

- **b456 (t738u: 피씨 모든 해상도를 2560×1440 배치 비율로, zoom 없이 rem으로 선명하게, 2026-11-29 17:51:22 KST 배포)**: 원모님이 b455를 “롤백처럼” 보신 점을 바로잡음. b455는 zoom을 빼고 1760px 본문을 그대로 그려 1920에서 2560보다 커 보이고, 1280·창모드에서는 가로 스크롤이 생기며 2560 배치가 깨졌음. b453의 zoom은 래스터 축소로 글자가 흐렸음.
  - 수정: `zoom`/`transform: scale` 없이 `html.is-pc { font-size: calc(100vw / 160) }` (2560에서 16px, 1920에서 12px, 1280에서 8px, 700에서 4.375px). 레이아웃 px는 rem(÷16)으로 변환. 1–2px 테두리·외곽선은 px 유지. 본문 셸 110rem(1760/2560=0.6875), 캐릭터 열 20rem, 오른쪽 열 25rem. 가로 최소폭·가로 스크롤 없음. `html.is-mobile { font-size: 16px }` 고정. JS 디자인 상수는 `pcPx`/`pcRem`. `dataset.build='b456'`.
  - 시험: 신규 `tests/test_b456_pc1440_crisp.py` 통과(2560·1920·1440·1280·700 모두 zoom=1, transform=none, 가로 스크롤 0, 본문/뷰포트=0.6875, 3단 비율 일치, 루트 글자=100vw/160, pageerror 0). 390×844 모바일은 b455와 픽셀 차이 0. 기존 b334·b337·b338·b340·b368·b382·b400_auto·b400_calendar·b412·b445·b447·b451·b453·b455(비율 검사로 개정) 통과. Playwright Chromium에서 700 창모드 루트 4.375px 클램프 없음.
  - 사진: `/workspace/reward_report_1114/pc_1440_crisp/01_1440배치_전해상도비교.png`·`02_선명도_확대비교.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/pc_layout_fix/repo`, 브랜치 `b456-pc-1440-crisp`.
  - 배포: 일반 병합 `c008b2c` (`Merge b456 (b456-pc-1440-crisp)`), 기능 `9cd474a`. 17:51:22 KST 일반 push. Cloudflare·GitHub Pages 모두 성공. 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) HTML sha256 `ff825d86c5a8d3a1`(전체 `ff825d86c5a8d3a1c534de0031f4060fa1dab65438fa7d82947b1b9fa7aaeb46`) 일치, `data-build=b456`, zoom=1, transform=none. 피씨 1920 본문 1320·루트 12px·`is-pc`, 창모드 700 본문 481.25·루트 4.375px·`is-pc`·가로 스크롤 0, 모바일 390은 `is-mobile`. pageerror 0.

- **b455 (t734u: 피씨 선명도 복구 + 창모드도 2560×1440 배치, 2026-11-29 17:29:10 KST 배포)**: 원모님이 b453의 `zoom` 축소 때문에 글자·테두리가 흐려진 점, 그리고 피씨에서 창을 768 이하로 줄이면 모바일 화면이 되던 점을 바로잡음.
  - 원인: b453은 2560 폭으로 그린 뒤 `zoom: calc(100vw / 2560px)`로 줄여, 1920에서는 0.75배·1280에서는 0.5배로 비정수 축소되며 글자가 뭉개졌음. 모바일 구분은 `@media (max-width:768px)`만 써서 피씨 창모드도 모바일 배치로 바뀌었음.
  - 수정: `zoom`/`transform: scale` 완전 제거. 글자·선·아이콘은 항상 1:1 네이티브 픽셀(15px). 피씨(`html.is-pc`, 모바일 UA·`pointer:coarse`가 아님)는 본문 셸 최대 1760. 화면이 1760 이상이면 가운데 1760 고정(1920은 양쪽 여백 80, 2560은 400 — 본문 내부는 2560과 픽셀 동일). 1280~1760은 캐릭터 열 320·오른쪽 열 400을 유지하고 가운데만 유동. 1280 미만 창모드는 최소 폭 1280 + 가로 스크롤. 진짜 휴대폰만 `html.is-mobile`(모바일 UA·iPadOS·coarse 포인터). 모바일 레이아웃은 그대로.
  - 시험: 신규 `tests/test_b455_pcsharp.py` 통과(2560·1920·1440·1280·960·700 모두 zoom=1, 2열, sticky, 겹침 0, pageerror 0; 1920 본문 1760·여백 80; 모바일 390은 1열·탭 격자). 기존 b334·b337·b338·b340·b368·b382·b400_auto·b412·b445·b447·b451·b453 및 관련 시험 통과(모바일 시험은 `has_touch`·모바일 UA).
  - 사진: `/workspace/reward_report_1114/pc_sharp/01_선명도_전후비교.png`·`02_해상도_창모드_비교.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/pc_layout_fix/repo`, 브랜치 `site-pc-layout-sharp`.
  - 배포: 일반 병합 `6acd702` (`Merge b455 (site-pc-layout-sharp)`), 기능 `23c7fd2`. 17:29:10 KST 일반 push. Cloudflare·GitHub Pages 모두 성공. 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) HTML sha256 `b43faed0765faa1e`(전체 `b43faed0765faa1e0cf78fa575232f7319bdf9ba1b88fd68c893e7c522e9106f`) 일치, `data-build=b455`, zoom=1. 피씨 1920·창모드 700은 `is-pc`, 모바일 390은 `is-mobile`. pageerror 0.

- **b454 (t733u: 마을에서 읽는 속도를 1초로 변경, 2026-11-29, 배포 완료)**: b452에서 넣은 비보상맵(마을) 닉네임 OCR 간격 2.5초(2500ms)를 1초(1000ms)로 바꿈. 이름 칸이 바뀌면 바로 읽고, 보상맵은 예전처럼 바로바로 읽는다. 아이템·상자·배너·공중 게이트와 짧은 ‘드’ 이름 보호, 외곽 추출은 그대로. `dataset.build='b454'`.
  - 수정: `src/autorec.js` `arNameWatch`의 `due=now-(ARX.nOcrT||0)>(rew?0:1000)` (기존 2500).
  - 시험: `tests/test_b452_nameink.py` 통과(유닛·마을 4장 홀드유웨이컵 확정·soda/A041/t2 퇴보 없음). `tests/test_b351_mesoname.py` 통과(이름 자동 인식=홀드유웨이컵). b453 병합 후에도 재확인 통과.
  - 사진: `/workspace/reward_report_1114/town_name/04_1초변경_요약.png` (한국어만).
  - 작업 폴더 `/workspace/nick_check/repo`, 브랜치 `site-town-ocr-1s`. T-25 b453이 먼저 origin/main(`c7fd87b`)에 올라온 뒤 일반 병합하고 빌드 번호를 b454로 맞춤.
  - 배포(t717u 바로 배포, t733u): 서버 변경 없음. 최신 origin/main(b453)을 받은 뒤 일반 병합 76568f6(기능 575b887, 빌드 017cf34) → 일반 push 2026-11-29 17:04:39 KST. Cloudflare Pages·GitHub Pages workflow success(35초·30초). 17:05:30 KST 양사이트 index.html sha256 앞 16자리 1f45e2b16fa15f96(로컬 빌드와 같음), dataset.build='b454'.

- **b453 (t732u: 피씨 배치 기준을 1920×1080이 아니라 2560×1440으로 정정, 2026-11-29 17:01:30 KST 배포)**: 원모님이 t729에서 말한 기준을 2560×1440으로 바로잡음. b450·b452의 2560 화면은 본문 1760 가운데, 양쪽 여백 400, 캐릭터 열 320·가운데 976·오른쪽 열 400(비율 0.1818·0.5545·0.2273), 머리 폭 1760(b451에서 맞춤). b451은 열 수만 1920과 같게 하고 1280·1440에서는 여백 없이 본문이 가득 차 비율이 달랐음(1280에서 캐릭터 0.25, 오른쪽 0.3125).
  - 수정(일반화): 피씨(769–2559px)는 2560 폭으로 배치한 뒤 `zoom: calc(100vw / 2560px)`로 같은 비율로 줄임. 높이 `--pcvh`(보이는 높이÷배율)로 sticky·모달 높이를 맞춤. 2560 이상은 배율 1, 가운데 1760 셸(여백만 늘어남). 모바일(≤768)과 작은 팝업(`arpip`)은 스케일 없음. 모바일 메인·캘린더는 b452와 픽셀 동일. `dataset.build='b453'`. 인식기(b452 외곽 닉네임)·저장·모달 닫기 규칙은 그대로.
  - 시험: 신규 `tests/test_b453_pclayout.py` 통과(1280·1440·1920·2560에서 열 수·캐릭터/오른쪽 열/여백 비율이 2560과 같고, 도구줄 한 줄, 월간 BEST 2열, 가로 넘침 0, pageerror 0; 모바일 1열·탭 격자). 기존 b334·b337·b338·b340·b368·b382·b400_auto·b412·b445·b447·b451(비율 검사로 개정) 통과.
  - 사진: `/workspace/reward_report_1114/pc_layout_2560/비교_메인.png`·`쉬운요약.png`·`1280x720_메인.png`·`1920x1080_메인.png`·`2560x1440_메인.png` 및 각 `_월간요약.png`·`_파티일정.png`.
  - 작업 폴더 `/workspace/pc_layout_fix/repo`, 브랜치 `site-pc-layout-2560`.
  - 배포: 일반 병합 `8b2c000` (`Merge b453 (site-pc-layout-2560)`), 기능 `1e319e7`. 17:01:30 KST 일반 push. Cloudflare·GitHub Pages 모두 성공. 두 사이트(`https://bossmaple.pages.dev/`, `https://ggoolzip-wq.github.io/`) HTML sha256 `9b38c701bd5969cb`(전체 `9b38c701bd5969cbe854b4a47cbc467005ced06a4c5b9976784754c6a86cb773`) 일치, `data-build=b453`. 피씨 1920·모바일 390 pageerror 0.

- **b452 (t728u: 마을 상태바 닉네임을 글자 외곽으로 읽어 확정, 2026-11-29, 배포 완료)**: 헤네시스처럼 밝은 돌 배경에서 왼쪽 아래 상태바 닉네임이 확정되지 않던 문제를, 불멸의 유산(b436)과 같은 구조의 일반화된 외곽 추출로 고침. 마을 4장(b348/live_inv.jpg·live_inv_moved.jpg, b351/live_meso_stone.jpg, b434/live_inv_2560.jpg)에서 ‘홀드유웨이컵’이 확정된다. 트딕이/드딕이 같은 짧은 ‘드’ 이름은 보호하고, 비보상맵 OCR은 이름칸 변화 또는 2.5초마다만 돌린다. 아이템·상자·배너·공중 보상맵 게이트는 그대로. `dataset.build='b452'`.
  - 원인: 닉네임 인식은 보상맵 게이트 없이 도는데, 기본 thr 150이 밝은 돌을 글자 획으로 잡음. 2560은 띠 위 돌 때문에 예전 x0가 어긋남. Tesseract는 돌을 빼도 ‘홀드유웨이컵’을 정확히 못 읽고 들/흘/을드유워미컵 등으로만 읽어, 강한 읽기·음절완전(홀의 ㅗ)을 요구하는 투표에서 확정되지 않음.
  - 수정(일반화): 상태바 띠+고역으로 이름 구간을 잡고, 글자 줄만 남긴 외곽 캔버스로 OCR(k=2 우선). 5글자 이상은 약한 투표≥3, 6글자 이상은 초성 2·모음 2 허용. 획이 너무 적으면 예전 crop으로 폴백. 외곽 읽기가 목록 이름과 음절로 안 맞으면 같은 틱에서 예전 crop+thr 150으로 한 번 더 읽음(세렌 하드 ‘터래플’ 퇴보 수정).
  - 전후 읽기(확정은 모두 홀드유웨이컵): live_inv/moved 전 들드유워이럴·들드유웨미컵 등 미확정 → 후 흘드유워미컵; stone 전 물드유웨미법 등 → 후 들드유웨미험; 2560 전 들드규워미컴 등 → 후 을드유웨미컵. 통제 화면 soda=소다래버린스, A041=것로스트로바→겟로스트로바, t2=2러래플→2터래플.
  - 시험: 신규 `tests/test_b452_nameink.py` 통과(유닛·마을 4장·soda/A041/t2 퇴보 없음). `tests/test_b351_mesoname.py`(이름 자동 인식=홀드유웨이컵), `tests/test_b348_nameinv.py` 통과. diffsweep 시드 354614779, 아이템 오기록 합계 0. 초기 h3 하드가 외곽만으로 ‘허래플’만 읽어 실패했으나, 음절 미매칭 시 crop 폴백 후 재실행 PASS(first_name 터래플 5.33s).
  - 사진: `/workspace/reward_report_1114/town_name/01_전후_닉칸비교.png`·`02_네장_상자확정.png`·`03_쉬운요약.png` (한국어만). 사본 `/workspace/nick_check/report_b451/`.
  - 작업 폴더 `/workspace/nick_check/repo`, 브랜치 `site-town-name-ink`. T-25 b451이 먼저 origin/main(06180bf)에 올라온 뒤 일반 병합하고 빌드 번호를 b452로 맞춤.
  - 배포(t717u 바로 배포, t728u): 서버 변경 없음. 최신 origin/main(b451)을 받은 뒤 일반 병합 94d5bda(기능 4b53f5e) → 일반 push 2026-11-29 16:42:37 KST. Cloudflare Pages·GitHub Pages workflow success(32초·31초). 16:43:31 KST 양사이트 index.html sha256 앞 16자리 ea7232e35f0026b5(로컬 빌드와 같음), dataset.build='b452'.

- **b451 (t729u: 피씨 모든 해상도를 1920×1080 배치로 통일, 2026-11-29, 배포 완료)**: 피씨(>768px)에서 해상도마다 열이 달라지던 원인을 없애고, 1280·1366·1440·1600·1920·2560·3840 모두 1920×1080과 같은 열 구성·버튼 한 줄·카드·월간 요약·파티보스 일정 창으로 맞춤. 모바일(≤768)은 픽셀 단위로 동일(메인·캘린더 전후 차이 0).
  - 원인: `src/extra.css`의 피씨 중간 분기. `@media(max-width:1180px)` 보스 본문·오른쪽 열을 1열로 쌓음, `@media(max-width:1500px)`/900 통계 4열→2열, `@media(min-width:1181px) and (max-width:1700/1500/1360px)` 오른쪽 열 최소폭 360·330·300으로 축소, `@media(min-width:1181px) and (max-height:759px)` 1280×720에서 오른쪽 열 sticky 해제, `@media(max-width:820/800/900/1000px)` 메인 1열·수익 분석 격자·에픽 4열·자동기록 대시보드가 피씨 구간까지 걸림. 머리(`hwrap`/`nav.tabs`/`foot` 1480)와 본문(`main` 1760) 폭도 달라 1920에서 안 맞았음. JS `matchMedia('(max-width:820px)')` 소식 카드 높이도 피씨 일부에 적용.
  - 수정(일반화): 위 구조 분기를 모두 `@media(max-width:768px)`로 옮기거나 삭제. 파일 끝 `@media(min-width:769px)` 잠금으로 1920 배치(본문 2열, 보스레이 오른쪽 400, sticky+안쪽 스크롤, 통계 3·4열, 에픽 4열, 자동기록 3열, 도구줄·탭 nowrap, 머리·본문 max-width 1760 정렬)를 고정. 1280 이상은 오른쪽 열 400 유지, 그보다 좁은 피씨 창만 `minmax(0,400px)`+`max-width:100%`로 열을 바꾸지 않고 폭만 줄임. `style_v1.css` 820→768, `app.js` 소식/캐릭터 맞춤 820→768, `dataset.build='b451'`. 인식기·저장·모달 닫기 규칙은 그대로.
  - 시험: 신규 `tests/test_b451_pclayout.py` 통과(1280×720·1440×900·1920×1080·2560×1440에서 main/bosslay 2열, rcol 400·sticky, 도구줄 한 줄, 월간 BEST 2열, 가로 넘침 0, pageerror 0, 2560 본문 폭=1920 1760; 모바일 390은 1열·탭 격자·BEST 1열). 기존 b334·b337·b338·b340·b368·b382·b400_auto·b412·b445·b447 통과.
  - 사진: `/workspace/reward_report_1114/pc_layout/비교_메인.png`·`1280x720_메인.png`·`1920x1080_메인.png`·`2560x1440_메인.png`·각 해상도 `_월간요약.png`·`_파티일정.png`·`쉬운요약.png`.
  - 작업 폴더 `/workspace/pc_layout_fix/repo`, 브랜치 `site-pc-layout-1920`.
  - 배포(t717u 바로 배포, t729u): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 64f3f82(기능 8b47dcf) → 일반 push 2026-11-29 16:29:40 KST. Cloudflare Pages·GitHub Pages workflow success(35초·33초). 16:30:34 KST 양사이트 index.html sha256 앞 16자리 2dcbfcf4a3dae793(로컬 빌드와 같음), dataset.build='b451'. 16:30:45 KST 양사이트 PC 1440/모바일 390 pageerror 0.


- **b450 (t726u: 메이플 도트 테마 철회, b445 다크 디자인 유지, 2026-11-29, 배포 완료)**: b446 캘린더 도트, b447 전체 테마·마을 배경, b448·b449 및 이후 미배포 가독성 보완을 모두 되돌림. 화면은 b445 다크·네온 디자인으로 복구. b445 기능은 유지(주차 기록만 표시, 월간 요약, 파티보스 일정 관리, 모달은 바깥 클릭으로 안 닫히고 X·취소로만 닫힘). t722 BEST 캐릭·아이템 줄·칸 정렬은 도트 스타일 없이 b445 다크 카드 위에 유지(`tests/test_b447_bestalign.py`). 마을 배경·캘린더 도트 그림·도트 글꼴은 사이트에서 제거(로컬 보관 `/workspace/reward_report_1114/theme_assets_keep/`). 테마 전용 시험 `tests/test_b448_contrast.py` 삭제. 인식기·저장·모달 규칙은 그대로. b446~b449 사이 디자인 외 새 기능은 없음(앱 로직 변경은 BEST 카드 칸 구조와 테마용 class 뿐). 가독성 보완(theme4, site-contrast-fix2)은 미커밋·미배포로 남기고 반영하지 않음.
  - 시험: b334·b337·b338·b340·b368·b382·b400_auto·b412·b445·b447 통과. PC 1440/모바일 390 pageerror 0.
  - 사진: `/workspace/reward_report_1114/revert/01_메인_pc.png`·`01_메인_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`03_쉬운요약.png`.
  - 배포(t717u 바로 배포, t726u): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 20fff1d(기능 900bd53) → 일반 push 2026-11-29 15:24:01 KST. 15:24:44 KST 양사이트 index.html sha256 앞 16자리 7a2a66a9c980af99(로컬 빌드와 같음), dataset.build='b450'. 15:25:00 KST 양사이트 PC 1440/모바일 390 pageerror 0.

- **b449 (t723u·t724u·t725u 다크 고급 테마 + 실제 마을 맵 참조 8비트 배경, 2026-11-29, 배포 완료)**: b446 이전처럼 다크를 기본으로 되돌림. 양피지·두꺼운 나무 틀을 걷고, 깊은 남색·검정 화면 안에서 1~2px 픽셀 테두리·제목/숫자 도트 글꼴·은은한 금색·보라 포인트만 절제해서 씀. 패널은 두꺼운 창틀로 분리하지 않음. 밝은 테마 버튼은 유지하고 같은 격으로 맞춤. 마을 배경은 공식 맵 렌더(헤네시스 100000000, 엘리니아 101000000, 페리온 102000000, 커닝시티 103000000, 노틸러스 선착장 120000000)를 참조하여 8비트로 다시 그림(축소·팔레트 양자화·손 보정, `assets/towns/`, image-rendering:pixelated). 헤네시스 버섯집, 엘리니아 나무 위 집, 커닝시티 밤 거리, 페리온 바위산·텐트, 노틸러스 고래 배가 보이도록. 메인 상단 배너·하단 띠·월간 요약(달마다 순환)에 은은하게 배치. BEST 정렬·모달 닫기·기능·저장·인식기·`.neonBtn` 클래스명 유지. 대비 검사(다크·라이트, PC·모바일) 추가 갱신(`tests/test_b448_contrast.py`). 인식기 미변경.
  - 시험: b337·b338·b340·b368·b382·b400·b412·b445·b447·b448 통과. PC 1440/모바일 390 pageerror 0.
  - 사진: `/workspace/reward_report_1114/theme3/01_메인_pc.png`·`01_메인_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`04_마을_5종.png`·`05_참조_비교.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/theme3`, 브랜치 `site-dark-8bit`.
  - 배포(t717u 바로 배포, t725u): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 6b891b3(기능 ef342ee) → 일반 push 2026-11-29 15:04:23 KST. Cloudflare Pages·GitHub Pages workflow success(28초·32초). 15:05 KST 양사이트 index.html sha256 앞 16자리 a30aafb516e71493(로컬 빌드와 같음), dataset.build='b449'·PC 1440/모바일 390 pageerror 0.

- **b448 (b447 스크린샷 검토 보완: 양피지 위 글자 대비·월간 마을 배너·나무 상단 바, 2026-11-29, 배포 완료)**: 밝은 바탕 위 연한 금색·시안 디지털 금액(`.tir`/`#tirY`/`#tirG`)을 진한 갈색 금색(`#tirYL`, 글자 `#6b4800`, 어두운 테두리)으로 바꿈. 난이도(`.dlv-*`), 게이지 보조 문구, 결정석 라벨, 순위·보스 이름, 탭·버튼 글자를 WCAG AA(일반 4.5:1, 큰 글자 3:1) 이상으로 맞춤. 상단 바는 하늘이 비치지 않는 진한 나무 그라데이션. 월간 요약은 하늘만 보이던 배경을 마을(버섯·나무·울타리 등)이 보이는 상단 배너+하단 띠로 바꾸고, 본문은 그 아래 양피지에 두어 가리지 않음. 신규 `tests/test_b448_contrast.py`가 주요 탭·월간 요약·파티 일정 모달 텍스트를 샘플링해 대비를 검사. 기능·저장·모달 닫기·인식기 불변. 로고는 나무 막대 위 밝은 금색 유지.
  - 시험: b337·b338·b340·b368·b382·b400·b412·b445·b447·b448 통과. PC 1440/모바일 390 pageerror 0.
  - 사진: `/workspace/reward_report_1114/theme2/00_전_메인_pc.png`·`00_전_메인_mo.png`·`00_전_월간요약_pc.png`·`00_전_월간요약_mo.png`·`01_메인_pc.png`·`01_메인_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/theme2`, 브랜치 `site-contrast-fix`.
  - 배포(t717u 바로 배포): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 00e24fe(기능 4ac63f1) → 일반 push 2026-11-29 14:29:26 KST. Cloudflare Pages·GitHub Pages workflow success(32초·28초). 14:30 KST 양사이트 index.html sha256 앞 16자리 259697537e4d5d01(로컬 빌드와 같음), dataset.build='b448'·PC 1440/모바일 390 pageerror 0.
  - 사진: `/workspace/reward_report_1114/theme2/00_전_메인_pc.png`·`00_전_메인_mo.png`·`00_전_월간요약_pc.png`·`00_전_월간요약_mo.png` / `01_메인_pc.png`·`01_메인_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/theme2`, 브랜치 `site-contrast-fix`.
  - 배포(t717u 바로 배포): 서버 변경 없음. 해시·시각은 push 후 이 항에 보강.

- **b447 (t720u 마을 도트 배경 + t721u 홈페이지 전체 도트 테마 + t722u BEST 캐릭·아이템 줄 맞춤, 2026-11-29, 배포 완료)**: 헤네시스·엘리니아·커닝시티·페리온·노틸러스 분위기를 직접 그린 오리지널 픽셀아트(192×80 PNG, 넥슨 에셋 복사/추적 없음, `assets/towns/`, CSS에는 data URI)로 만들고, 상단 헤더·본문 위 풍경 띠·하단 띠·탭별 마을·월간 요약 배경(달마다 마을 순환 `data-town`)에 일부를 씀. 내용 뒤는 흐림 없이 낮은 대비로 톤다운. 사이트 전체를 b446 나무 창틀·양피지 도트 테마로 통일(CSS 변수 `--px-*`, 상단 바·탭·캐릭터/사이드 패널·수익/득템 분석·에픽빔·자동 기록·신창섭 라이브·모달·버튼·입력·표·토스트). `.neonBtn` 클래스명은 유지하고 모양만 픽셀 버튼. 기능·데이터·저장·모달 닫기 규칙(바깥 클릭으로 안 닫힘, X·취소만)·인식기 로직 불변. 자동 기록 탭은 스타일만 변경, `test_b400_auto` 통과. 밝은/어두운 테마 모두 도트. 모바일(≤768px)은 배경 띠를 얇게. 무거운 애니메이션 없음.
  - BEST 캐릭·아이템 카드를 같은 격자(라벨/아이콘+이름/금액 줄 높이·위치 일치, 아이콘 크기·왼쪽 여백·왕관/트로피 위치 통일, 금액 글자 크기 동일, 아이템 회수는 같은 줄 작은 보조 텍스트). PC·모바일 모두. `tests/test_b447_bestalign.py`가 각 줄 상대 y좌표 차이 ≤1px을 검사.
  - 시험: 기존 캘린더·모달·자동기록 UI 시험 통과(b334·b337·b338·b340·b345·b364·b365·b367·b368(도트 버튼 의도로 갱신)·b369·b370·b371·b372·b374·b379·b382·b398·b399·b400·b412·b444·b445·b447). PC 1440/모바일 390 전 탭 스크린샷 검수, pageerror 0. 인식기 미변경 → 과거 영상 회귀는 돌리지 않음.
  - 사진: `/workspace/reward_report_1114/theme/01_메인_pc.png`·`01_메인_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`04_마을배경_5종.png`·`05_수익분석_pc.png`·`07_캘린더_pc.png`·`09_자동기록_pc.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/theme`, 브랜치 `site-pixel-theme`.
  - 배포(t717u 바로 배포, t720+t721+t722): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 8d0352a(f11e4f4) → 일반 push 2026-11-29 14:16:05 KST. Cloudflare Pages·GitHub Pages workflow success(30초·28초). 14:16 KST 양사이트 index.html sha256 앞 16자리 6b7ba1644c6cde81(로컬 빌드와 같음), headless dataset.build='b447'·PC 1440/모바일 390 pageerror 0.

- **b446 (t719u '너무 딱딱한 느낌이네. 메이플스토리 같이 2d 비트게임 느낌이면 좋겠어. 특히 월간 요약은 배경도 메이플스럽게 하고 베스트 캐릭, 아이템이 돋보이게', 2026-11-29, 배포 완료)**: b445 주차·월간 요약·파티보스 일정 창만 메이플풍 2D 도트 UI로 다시 디자인. 나무·금색 픽셀 창틀, 양피지 바탕, 제목·숫자용 한글 픽셀 글꼴 Fusion Pixel 12px 비례 한글(SIL OFL 1.1, TakWolf, `fonts/fusion-pixel-12px-proportional-ko.otf.woff2`). 본문·탭은 기존 Paperlogy 유지(b340). 월간 요약은 직접 그린 도트 풍경(하늘·구름·해/달·풀·나무, 넥슨 에셋 없음; 밝은 테마=낮, 어두운 테마=저녁). BEST 캐릭/아이템은 금색 보상 카드+왕관·트로피+반짝임(모바일은 애니메이션 생략). 넥슨 API 캐릭터 이미지가 있으면 BEST 캐릭에 `avatar()`로 표시. 기존 아이템 아이콘은 그대로. 기능·저장·모달 닫기 규칙(바깥 클릭으로 안 닫힘, X·취소만) 유지. 다른 탭·인식기 미변경.
  - 시험: 기존 캘린더 시험 전부 통과(b334·b337·b338·b340·b345·b364·b365·b367·b369·b370·b371·b372·b374·b379·b382·b398·b399·b400·b412·b444·b445). PC 1440/모바일 390 pageerror 0. 밝은 테마에서도 양피지 대비 유지.
  - 사진: `/workspace/reward_report_1114/cal3/01_주차_pc.png`·`01_주차_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`03_파티일정_pc.png`·`03_파티일정_mo.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/cal3`, 브랜치 `cal-pixel-ui`.
  - 배포(t717u 바로 배포, t719): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 011805c(43d6e01) → 일반 push 2026-11-29 13:26:12 KST. Cloudflare Pages·GitHub Pages workflow success(32초·30초). 13:27 KST 양사이트 index.html sha256 앞 16자리 520be9a417242696(로컬 빌드와 같음), headless dataset.build='b446'·제목 2026년 11월 4주차·PC 1440/모바일 390 pageerror 0.
- **b445 (t718u '이번주차 다음으로 가는 버튼을 없애줘. 달력도 없애버려. 월간 요약·파티보스 일정 관리. 가운데 창은 바깥 클릭으로 끄지 않기', 2026-11-29, 배포 완료)**: 주차 화면에서 이전/다음 주·「이번 주」 버튼과 날짜 격자(가로 7칸/하루 한 줄)를 없애고, 그 주는 날짜와 상관없이 기록 목록(보스 수익 머리 합계·획득 항목)만 보여 줌. 파티 보스 일정은 그 주 기록 목록 맨 위. 제목 클릭으로 다른 주차 고르기(`#calYP`)는 유지. 오른쪽 위 「주 전체 보기」를 「월간 요약」으로 바꿔 가운데 창에 그 달 주차별 합계·이 달 합산·BEST 캐릭(가장 많이 번 캐릭터 이름·금액)·BEST 아이템(가장 많은 수익 아이템 이름·회수·금액)을 표시. 주차의 월은 기존 규칙(시작 목요일이 속한 달). 기록 없으면 「없어요」 빈 상태. 월간 요약 왼쪽에 「파티보스 일정 관리」— 가운데에 기존 월 달력, 이미 기록된 파티 일정만 표시(메모·수입 요약 없음), 날짜를 누르면 기존 파티보스 일정 시스템, KST 오늘 이전 날짜는 비활성(버튼 아님). 파티 일정 데이터·저장 방식은 그대로(`CAL_KEY`·`S.calNotes`·`calSB`/`calSC`).
  - 사이트 모든 가운데 창 공통: 바깥(배경)을 눌러도 닫히지 않음. 오른쪽 위 X(`.modalx` 또는 기존 `.ringx`·`.calbcls`·`.ecx`·`.sunlb-x`)나 기존 취소/닫기 버튼으로만 닫힘. Esc는 기존처럼 유지. `#calYP` 주차 선택 팝오버는 가운데 창이 아니라 바깥 클릭으로 닫힘 유지.
  - 적용한 모달: charModal, importModal, ringModal, driveModal, adminModal, admViewModal, rredModal, bbModal, revModal, revAllModal, chaosModal, mktModal, calBossModal, calMonthModal(신규), calSchedModal(신규), svAsk, sunLb, ecModal. 가운데 창 아님: toast, congrats, `#mbtTip`, 자동기록 토스트, `#gMenu`, `#calYP`.
  - 저장·기록 계산(`calRecs`)은 그대로. 인식기 코드 변경 없음 → 과거 영상 회귀는 돌리지 않음. 버튼은 `.neonBtn`, 모바일 `@media(max-width:768px)`와 PC 효과 분리.
  - 시험: 예전 캘린더 시험을 새 화면 의도로 수정 + 신규 `tests/test_b445_calredesign.py`(월간 합산·BEST·지난 날 비활성·모든 모달 바깥 클릭 유지/X·취소 닫기·PC 1440/모바일 390 pageerror 0). 통과: b334·b337·b338·b340·b345·b364·b365·b367·b369·b370·b371·b372·b374·b379·b382·b398·b399·b400·b412·b444·b445, tracker8·16·56·82.
  - 사진: `/workspace/reward_report_1114/cal2/01_주차_pc.png`·`01_주차_mo.png`·`02_월간요약_pc.png`·`02_월간요약_mo.png`·`03_파티일정_pc.png`·`03_파티일정_mo.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/cal2`, 브랜치 `cal-week-redesign`.
  - 배포(t717u 바로 배포, t718): 서버 변경 없음. origin/main에 추가 커밋 없어 일반 병합 7f79664(9e5efe5) → 일반 push 2026-11-29 13:08:12 KST. Cloudflare Pages·GitHub Pages workflow success(35초·28초). 13:09 KST 양사이트 index.html sha256 앞 16자리 0fc1c1a88e1da4e2(로컬 빌드와 같음), headless dataset.build='b445'·제목 2026년 11월 4주차·PC 1440/모바일 390 pageerror 0.
- **b444 (t716u '캘린더를 바꾸고싶어 … X년 X월 X주차, 목요일~다음 주 수요일' + t717u 바로 배포, 2026-11-29, 배포 완료)**: 캘린더 탭을 월 격자에서 목요일 시작 주차 보기로 바꿈.
  - 규칙: 한 주 = 목 00:00~다음 주 수 23:59 KST. 년·월·순번 = 그 주 시작 목요일이 속한 달의 몇 번째 목요일(`Math.ceil(목요일 일/7)`). 예: 2026-11-26~12-02 = 2026년 11월 4주차, 2026-12-03~12-09 = 12월 1주차, 2027-01-01 = 2026년 12월 5주차.
  - 화면: 제목 `X년 X월 X주차` + 기간, 이전/다음 주·이번 주(`.neonBtn`), 주 전체 보기, 그 주 7일 기록(결정석·아이템·메모·보스 일정 테두리 유지). 제목 클릭 = 년·월·주차 선택 팝오버(월을 고르면 `weeksForPicker`로 그 달 1일이 속한 전월 주도 포함). PC는 가로 7칸(목~수), 모바일 `@media(max-width:768px)` 하루 한 줄.
  - 저장은 그대로(`CAL_KEY`·`S.calNotes`·`calRecs` 계산). 인식기 코드 변경 없음 → 과거 영상 회귀는 돌리지 않음.
  - 상시 규칙(t717u): 검증이 끝나면 'ㄱㄱ' 없이 바로 배포. t706u·t707u 회귀검증 규칙은 유지.
  - 시험(t717, 예전 월 격자 시험을 지우지 않고 주차 화면 의도로 수정): b334·b337·b338·b340·b345·b364·b365·b367·b369·b370·b371·b372·b374·b379·b399·b400·b412·b444 전부 PASS(18/18). 공통 이동 헬퍼 `tests/_tutil.py` `cal_goto_week`.
  - 사진: `/workspace/reward_report_1114/cal/00_전_pc.png`·`00_전_mo.png`·`01_전후.png`·`02_후_pc.png`·`02_후_mo.png`·`03_쉬운요약.png`.
  - 작업 폴더 `/workspace/cal_week`, 브랜치 `cal-week-view`.
  - 배포(t717u 바로 배포, 원모 '앞으로 그냥 바로 배포해'): 서버 변경 없음. origin/main이 feed 커밋(c3d7948·c8c16c8)으로 앞서 있어 일반 병합 c52376d(6aa9c96·fa8a5ad) → 일반 push 2026-11-29 12:26:46 KST. Cloudflare Pages·GitHub Pages workflow success(36초·31초). 12:27 KST 양사이트 index.html sha256 앞 16자리 11551cc7caa1036d(로컬 빌드와 같음), headless dataset.build='b444'·제목 2026년 11월 4주차·PC 1440/모바일 390 pageerror 0.
- **b443 (t711u '공중인식은 그대로 냅뒀으면 하는데' + t712~714u '맵은 캐릭터 따라 움직임 / 마깃안·불멸의 유산 고친 방법으로', 2026-11-29, 배포 완료)**: t711: 공중 인식 규칙은 원모 요청으로 유지 — b441 `arTrack` 공중 규칙(확실한 맞춤+20px)을 b440 그대로 되돌림(`tests/test_b333_confirm1`·`test_b430_banner_ground` 도 원래 기대값). b442(7보스 제외)는 유지. 고정 좌표 제외 구역은 안 씀(빛 위치가 화면 따라 바뀜).
  - 방법(마깃안 b405 방식): b405는 안대만 "세부 윤곽 검사"(템플릿 불투명 마스크 안 인접 화소 변화량이 실제 아이콘의 55% 이상이어야 함, 아니면 점수 thr-.01)를 했음. 이것을 아이템 표 `cfg.detailKeys`(기본 ['eye','sos'])로 바꾸고 고근을 추가(`arMatchCore` `J.detK`, `arMatchRun` 이 전달). 불멸의 유산 b436(채널별 평균 뺀 모양 점수 상한, 전 아이템)은 그대로 작동 중이며 진힐라 빛은 모양 .63으로 상한(.83)에 안 걸려 윤곽 검사가 필요했음.
  - 측정(`/workspace/jinhilla_fix/det`): 진힐라 빛 11장(n2 밝기+0.06·x04·w04·y20·z03) 윤곽 비율 .02~.43, 점수 .745~.774 / 진짜 고근 합성 60장(회전 15° 간격·밝기 1/.85/.7·반투명·빛 자리 위) .69~1.31. 고친 후 빛 0/11, 진짜 60/60 그대로.
  - 시험: `tests/test_b441_airmove.py` 다시 씀(공중 규칙 b440 동작 + 빛 4장 .73 미만 + 실제 n2 84·85 프레임 14px 출렁임 기록 0 + 진짜 고근 5장 .73 이상, 조각 `tests/fixtures/b443/`). 고치기 전(검사 없는 복사본) FAIL 3 → 고친 후 PASS.
  - 회귀: diffsweep 시드 1128(보스별 무작위 1개 × 모든 난이도 36번) 오기록 0·36/36(진힐라 z03 하드·노말 포함, `/workspace/jinhilla_fix/out/sweep_b443/sweep.txt`). proof 6/6(n4,v02,w01,w03,w08,y18). 단위시험 b308·b433 B4(기존)만 실패.
  - 사진: `/workspace/reward_report_1114/b443/01_원인.png`·`02_전후.png`·`03_쉬운요약.png`.
  - 배포(t715 원모 'ㄱㄱ', 부모 전달): 서버 변경 없음. origin/main이 feed 커밋(53b6537)으로 앞서 있어 일반 병합 4c7837a(0423589·bfc9ce8) → 일반 push 2026-11-29 01:19:01 KST. Cloudflare Pages·GitHub Pages workflow success. 양사이트 index.html sha256 앞 16자리 974621086ff0a527(로컬 빌드와 같음), headless dataset.build='b443'·PC 1440/모바일 390 pageerror 0.
- **b442 (t708u '자쿰부터 파풀라투스까지는 인식 기능에 있을 필요 없으니 지워도 돼', 2026-11-28)**: `src/autorec.js` 새 `AR_SKIP`(zakum·pierre·vonbon·queen·vellum·magnus·papulatus)·`arBossOn`. 인식기에서만 뺌: 후보(`arCandidates0` 캐릭터 보스 목록)·수동 보스 선택 칸·저장된 수동 보스(`arTarget`)·맵 등록 별칭(`arDetectBoss`)·득템 기록(`arRecord`). 원래 보상 맵 이름표(AR_REWARD/AR_BMAP)·상자 템플릿에는 7종이 없었음. 보스 목록(BOSSES)·드롭표(app.js)·보스 현황·수동 기록·수익·기존 기록은 그대로. `arRecordable`(닮은 아이콘 비교용 전체 아이템)은 오인식 방지용이라 그대로 둠.
  - 배포(t709 원모 b441+b442 승인, 부모 전달): 서버 변경 없음(Worker 배포 안 함). origin/main(7cffb32)에 추가 커밋 없어 fast-forward 7cffb32..c9dcfe4 일반 push 2026-11-28 21:17:24 KST (7ef826e·9030007·ee6462c·cfdb957·663a44d·c9dcfe4). Cloudflare Pages·GitHub Pages workflow success(36초·33초). 21:18 KST 양사이트 index.html sha256 앞 16자리 874ddb27b67e2acb(로컬 빌드와 같음), headless dataset.build='b442'·AR_SKIP 7·PC 1440/모바일 390 pageerror 0.
  - 시험: 새 `tests/test_b442_skip.py` PASS. 회귀(t707u): proof 6/6, diffsweep 시드 866854725(보스별 무작위 1개 × 모든 난이도 36번) 아이템 오기록 0·34/36 — d01 이름(기존), n6 카오스는 그 실행에서 아무것도 못 읽음 → 단독 재실행 PASS(흔들림). 단위시험 b308·b433 B4(기존)만 실패. 결과 `/workspace/jinhilla_fix/out/sweep_b442/sweep.txt`. 사진 `/workspace/reward_report_1114/b442/03_쉬운요약.png`.
- **b441 (t705u 진힐라 하드 '고근'이 안 떴는데 기록됨 — 린벨자, 2026-11-28 16:01~16:42 KST 저장분, b442와 함께 배포)**: `src/autorec.js` `arTrack` 공중 기록 규칙.
  - 원인: 그 판 영상은 없음(서버엔 에픽빔 클립만 저장, 그 시각 클립 0개). 과거 진힐라 하드 7개(n2,v02,w04,x04,y11,y20,z03)를 b440 라이브로 하드·노말 기준 돌림 → 오기록 0(라이브 끝까지 재현 안 됨). 프레임 조사(`/workspace/jinhilla_fix/probe/scan.py`): 진힐라 보상 맵 가운데 연두색 석상 빛이 고근(sos) 공중 맞춤 .72~.77·색 차이 43~50(7개 중 6개 영상, 같은 자리 1376×776 약 625,271 회전 200°). 밝기 +0.06이면 n2에서 약한 맞춤(색 차이 45) 2번이 0.07초 사이 14px 출렁임 → b429 약한 맞춤 규칙(다른 시각 2번+8px×배율 움직임)을 만족 = 고근 기록 경로. b440으로 `tests/test_b441_airmove.py` 돌리면 제자리 빛·약한 출렁임이 기록됨(FAIL 4).
  - 수정(모든 보스·아이템 공통): 공중 기록 = ① 확실한 맞춤(airThr .73·airSad 40 이하) arNeed()번 이상 + ② 다른 시각 2번 이상 + 그 사이 움직임 `cfg.airMovePx`(1080 기준 20px). 약한 맞춤(색 차이 40~46)은 움직임 근거로만, 혼자서는 기록 못 함. 바닥 추적은 그대로. `cfg.airMove=false`면 예전 규칙. 실제 공중 기록 6건(세트)은 확실한 맞춤 2~4번·이동 58~427px라 영향 없음.
  - 시험: 새 `tests/test_b441_airmove.py`(실제 진힐라 빛 조각 `tests/fixtures/b441/` .752/색 차이 45 확인 포함) PASS. `test_b333_confirm1`(확인 횟수 시험을 바닥 추적으로)·`test_b430_banner_ground`(약한 맞춤만 → 0건, 확실+약한 움직임 → 1건, 보상 맵 맥락) 기대값 b441 규칙으로 바꿈. 상자 관련 단위시험 PASS, b308 기존 실패, b433 B4 실패는 b440 배포본도 똑같이 실패(기존).
  - 회귀(t707u 새 규칙): `tools/live_set/diffsweep.py` 시드 707, 보스별 무작위 1개 × 모든 난이도 = 13보스 36번 전부 통과·아이템 오기록 0(`/workspace/jinhilla_fix/out/sweep_new/sweep.txt`). w03(벨로나 이지) 하드 기준에서 백옥 미기록은 하드 표에 백옥이 없어서(생명) 정상. 실제 아이템 영상 6개(n4,v02,w01,w03,w08,y18) 6/6 PASS. b440과 비교는 단위시험(b440 FAIL/b441 PASS)과 프레임 조사로 함(b440 쪽 sweep은 안 돌림).
  - 한계: 실제 오기록 판 영상이 없어 화면으로 직접 확인 못 함. 공중에서 한 번만 보이고 사라지는 진짜 아이템은 기록이 한 번 더 볼 때까지 늦어지거나, 끝까지 한 번만 보이면 못 잡을 수 있음(세트에는 그런 경우 없음).
  - 사진: `/workspace/reward_report_1114/b441/01_원인.png`·`02_전후.png`·`03_쉬운요약.png`. 작업 폴더 `/workspace/jinhilla_fix`(PROGRESS.md).
- **b440 (pt702u '세렌이 체력바 없을 때(전투 시작·잠깐 사라짐) 보상 맵으로 인식됨', 2026-11-28, 배포 완료)**: `src/autorec.js` 공용 맵 보상 진입(`arBoxGate`·`arFightWatch`·새 `arTimerScan`/`arTimerWatch`/`arTimerFight`/`arFightQuiet`).
  - 원인(b439 라이브 재현): 세렌 전투(z01) 체력바 영역을 가린 합성 영상 s01(처음부터 없음) 4.8초·s02(공백+어두운 연출) 10.1초·s04(시작 8초 없음) 1.8초에 '보상 상자 감지'. b433 전투 잠금은 체력바가 보여야 걸리고, 바닥 무늬가 상자 발 부분과 닮아(약한 근거 .83) 통과.
  - 수정(공용 맵 9보스 공통): ① 화면 위 '남은 시간'(노란 7세그)을 읽음 — 보상 맵은 항상 5:00 이하(보상 영상 67개 134장 중 읽힌 39장 전부 4:xx·오독 0), 전투는 더 큼(세렌 18분·윌 16분·듄켈 18분·진힐라 17분). 5:02 초과가 2번 맞으면 전투 시간 → 상자가 보여도 진입 안 함(풀림: 5:02 이하 2번 / 20초 못 읽음). 숫자 높이 비례라 해상도·배율 무관. ② 처치(전투 시간→5:00)를 보면 맵 이동(검은 화면) 뒤에만 진입. ③ 시간을 못 읽고 약한 근거(발·배경 아닌)뿐이면 체력바 없는 5초 확인 뒤 진입(검은 화면 뒤는 처음부터 셈). 온전한 상자(강한 근거)와 시간 4:xx는 안 늦춤. 설정 `fightGate=false`·`fightQuiet` 로 끌 수 있음.
  - 시험: 새 `tests/test_b440_timer_gate.py`(A 실화면 시간 읽기 오독 0·세렌 z01 7/8 읽힘, B1~B7 합성 흐름) PASS. 기대값 바뀜: `test_b431_reward_gate` S5w(가려진 상자+시간 못 읽음)는 6.6초 안, `test_b433_fight_gate` B2는 검은 화면 뒤 5초 뒤(5.3초) 진입.
  - 회귀 전체 68개: b439 67/68 · b440 67/68(d01 이름만 FAIL=기존). 병렬 비교 차이는 단독 재실행으로 판별: y15·y16(병렬 때 못 봄)은 단독에서 둘 다 봄, n7·y18은 b440이 오히려 봄, x03·y06 같은 시각. 단독 2회차(rc2: a1·x01·y06·x03 new 2회·base 2회): a1 b439 6.0/7.0/8.1초·b440 8.1/7.9초, x01 b439 6.0/7.8/7.8·b440 7.8/6.6, y06 b439 7.8/10.3/7.1·b440 7.1/7.1, x03 b439 6.7/7.3/못 봄(1회)·b440 6.7/7.4 → b440 쪽이 일관되게 늦은 영상 없음(같은 b439도 실행마다 1~2초 흔들림). 3회차는 안 돌림.
  - 전후(재현 영상): 세렌 전투 오인식 3건(s01·s02·s04) → 0, 윌 전투 오인식 1건(s06) → 0, 실제 세렌 보상 영상(z02·h3·w08·y04)·듄켈 z04·윌 z05·진힐라 합성 보상 인식 유지·시각 동일. 상자 시험 18개 중 b308만 FAIL(b439도 같은 기존 페이지오류 'Function statements require a function name').
  - 사진: `/workspace/reward_report_1114/b440/01_원인.png`·`02_전후.png`·`03_쉬운요약.png`. 작업 기록 `/workspace/seren_fix/PROGRESS.md`.
  - 배포(pt704u 'ㄱㄱ' 승인): 서버 변경 없음(Worker 배포 안 함). origin/main(1174460)에 추가 커밋 없어 merge 생략(Already up to date). 커밋 a3f613a 일반 push 2026-11-28 17:33:58 KST (코드 1429c11+2020dc2+c1a4a54 + 문서 fa2f7c2+a3f613a, fast-forward 1174460..a3f613a). Cloudflare Pages·GitHub Pages workflow 모두 success(29초). 17:35 KST 양사이트 index.html sha256 앞 16자리 1312d83217910986(로컬 빌드와 같음), headless dataset.build='b440'·PC 1440/모바일 390 pageerror 0.
  - 남은 한계: 원모님 실제 제보 영상 없음(체력바 가린 합성으로 재현). 남은 시간을 못 읽는 화면(숫자 가림·UI 설정 숨김)은 5초 규칙에 의존(그 사이 체력바 없는 5초 넘게 약한 근거가 이어지면 오인식 가능). 시간 읽기는 일부 프레임(전투 12/23장)만 읽힘. 보상 첫 인식이 일부 영상에서 최대 약 1초 늦을 수 있음(병렬 측정 흔들림 범위).
- **b439 (pt679u '듄켈 보상상자가 보이는데도 인식 안 함', 2026-11-28, 배포 완료)**: `src/autorec.js` 상자 확인(`arBoxStep`·`arBoxGate`·새 `arBoxBurst`).
  - 원인(실영상 재현): 듄켈 y19(1366, 림강혼망) 상자가 온전히(NCC≥.75) 보이는 시간 약 0.21초(7.40~7.60초, .80~.86), 그 뒤 초록 선택 테두리·가림으로 .62~.69 가 0.3초 → 사라짐. 전투·보상 공용 맵(br) 확인 규칙은 '온전한 그림 2번 + 0.2초 이상', 첫 후보 검사 간격 0.25초라 틱(0.1초+처리) 사이로 빠짐. b438 라이브 재생 10번 중 1번만 인식. 다른 듄켈 영상 7개(n4·v04·w05·x05·y02·y12·z04)는 상자가 캐릭터에 끝까지 가려져 NCC 최고 .56~.61 → 청록 배경(약한 근거)으로만 인식(그대로 동작).
  - 수정(공용 맵 보스 9개 공통 — 데미안·루시드·윌·더스크·진힐라·듄켈·검마·세렌·칼로스): ① 문턱-.1(`AR_BOX_NEAR_PEN`) 이상 '근접'이면 검사 간격 0.1초 ② 온전한 후보가 있을 때 0.4초 안 같은 상자 근접 점수는 '이어짐'(혼자선 후보 못 됨, `AR_BOX_CONT_N`=2) ③ 확인 시간 0.2→0.15초(`AR_BOX_CONF_GAP`), 공용 맵 기본 간격 0.25→0.15초(`AR_BOX_SHARED_MS`) ④ 후보가 막 생기거나 근접만 보일 때 0.5초 동안 새 프레임마다(40ms~, 같은 프레임은 안 셈) 바로 재측정(`arBoxBurst`, 근접 burst 는 1초에 1번). 문턱 .75·전투 체력바 차단(b433)·약한 근거 규칙은 그대로.
  - 시험: 새 `tests/test_b439_dunkelbox.py`(가짜 시계: y19 모양 12가지 시각 → 전부 진입, 한 프레임 번쩍임·.69만 계속·온전 1번 뒤 끊김 → 0, 일반 상자 1.6초 안). b438 로 돌리면 A 1/12 FAIL. 틱 0.07~0.20초 모두 b438 0~1/12 → b439 10~12/12.
  - 라이브(실제 index.html·크롬, `/workspace/dunkel_fix/probe/rep.py`): y19 b438 1/10 → b439 7/12. 남은 실패는 온전한 0.2초 안에 검사가 한 번도 안 걸린 경우(처리 시간 한계).
  - 회귀: 전체 68개 `LIVE_ALL` b438 64/68 · b439 65/68(`/workspace/dunkel_fix/out/allbase|allnew.score`, 동시 실행 부하 상태). 차이 x01·x07 name(b439 쪽 PASS)·y17 meso(재확인 b439 5/5 PASS, b438 4/5 → 기존 흔들림). y18·d01 은 둘 다 FAIL(기존). 아이템 기록 줄 수 차이 0. 상자 관련 시험 17개 중 16 PASS, test_b308 은 b438 도 같은 페이지오류로 FAIL(기존). 시험 실행 시 `PLAYWRIGHT_BROWSERS_PATH=/workspace/dunkel_fix/pw`(크롬 링크) 필요.
  - 사진: `/workspace/reward_report_1114/b439/01_원인.png`·`02_전후.png`·`03_쉬운요약.png`. 작업 기록 `/workspace/dunkel_fix/PROGRESS.md`.
  - 남은 한계: 원모님 실제 제보 영상 없음(y19 로 재현). 상자가 끝까지 가려진 듄켈은 청록 배경(약한 근거 0.7초×3)에 의존. y19 의 달·수묵 배경 보상 맵은 배경 근거 없음(영상 1개뿐이라 템플릿 미추가).
  - 배포: 서버 변경 없음(Worker 배포 안 함). origin/main 피드 커밋 e7ebb1d 를 merge로 맞춘 뒤(충돌 없음) 커밋 4afa798 일반 push 2026-11-28 14:16 KST (코드 7875641 + 문서 1f25540 + 피드 병합). Cloudflare Pages·GitHub Pages workflow 모두 success. 14:17–14:18 KST 양사이트 index.html sha256 앞 16자리 f4047de75f18b881(로컬 빌드와 같음), headless dataset.build='b439'·PC 1440/모바일 390 pageerror 0.
- **b438 (pt677u '메소 칸 일부를 마우스 커서가 가리면 가린 자리를 빼고 기록', 2026-11-28, 배포 완료)**: `src/autorec.js` 메소 읽기(`arMesoNow`).
  - 원인(재현): 커서가 글자를 덮으면 OCR 이 남은 글자만 읽고 `arMesoParse` 가 억·만·일 묶음이 빠진 문자열도 정상으로 받아 즉시 저장(`수치 급증/감소 상한 없음` t554). 합성 프레임(실제 칸 + 151억 7721만 4644 글자 합성) 위 화살표 80군데 → 틀린 저장 17번(7721만 4644 / 151억 7721만 0 / 151억 7721만 4 / 1억 7721만 4644 등). 추가 원인: `arMesoSpan` 끝 찾기가 세로로 긴 커서 선(흰 비율<.15 두 칸)을 칸 끝으로 착각해 읽기 범위가 짧아짐.
  - 수정(일반 구조 2층): ① `arMesoOccl` — 칸 안 고정 범위(r.x+.17w ~ ×(inv .53/sto .79)×.9), 칸 높이 .30~.80 글자 띠 밖의 어두운 화소(max<120) ≥ `cfg.mesoOcclPx`(4)이면 `{why:'occluded'}` 보류(깨끗한 실화면 1920·1366 은 0개, arMesoSpan 에 의존하지 않음). ② `arMesoDamaged`·`ARX.mesoGood` — 새 값 < 직전 저장값이고 0 아닌 [조·억·만·일] 묶음이 옛 묶음의 (자릿수 부분열)이며 글자 수가 줄면 `{why:'damaged'}` 보류, 같은 값 `cfg.mesoDmgReads`(8)번 연속이면 받아들임(진짜 크게 쓴 경우 안 막힘). 빌드 b438.
  - 검증: 새 `tests/test_b438_mesoocc.py`(합성 원모님 값 56 + 실제 v09·x06·y17 각 20 커서 위치·크기·높이, 틀린 저장 0·치우면 정답 복귀·진짜 변화 통과) PASS. 층별: 1층만 17→1(arMesoSpan 수정 전)→0, 2층만 17→3. 같은 합성으로 b437 빌드 17번 → b438 0번(보류 80, 정상 1=커서 없음). 회귀: 세트 25/25 PASS(`set_b437_r1` 과 같음, 닉 목록에 Drcancel·허슬미러·킬더머신 필요), test_b434_meso·b436_mesoname·b436_shape·b437_mesopoint·b302 PASS. b351_mesoname(홀드유웨이컵)·b348_nameinv·b351_pipmeso 실패, b431×2 는 playwright 크롬 실행 오류 — b437(origin/main) 빌드로도 똑같음(무관).
  - 한계: 실제 게임 커서(크기·모양)·화면공유에 커서가 찍히는지는 미확인(윈도우 화살표 합성으로만 시험) — 원모님 실제 커서 화면이 있으면 확인. 글자 띠 안에만 걸친 작은 가림은 1층이 못 잡음(2층이 일부). 커서가 칸 위에 있는 동안은 갱신 보류(마지막 정상값 유지). 합성 글자는 실제 칸의 글자 조각을 이어 붙인 것(7은 1920 프레임 축소).
  - 배포(pt678u 'ㄱㄱ' 승인): 배포 직전 세트 25/25 PASS(`set_b438_deploy`)·test_b438_mesoocc·b434_meso·b437_mesopoint PASS. 커밋 164b9a5 일반 push(fast-forward) 2026-11-28 11:38 KST, 11:39 KST 양사이트 index.html sha256 앞 16자리 11c3093557cb423f(로컬 빌드와 같음), dataset.build=b438. 배포된 bossmaple index.html 로 test_b438_mesoocc PASS(커서 116군데 틀린 저장 0·복귀 116)·합성 80군데 틀린 저장 0. 서버 변경 없음.
  - 파일(박스): `/workspace/meso_occl_b438_out/`(repro.py·cases_user.json·before_user.json·after_user.json·img/01_원인·02_전후비교·03_방안비교·04_쉬운요약.png), 작업 트리 `/workspace/meso_occl_b438`(브랜치 meso-occl-b438, 로컬 커밋만).
- **b437 (pt638u '가끔 메소 대신 오른쪽 메이플포인트를 읽음', 2026-11-27)**: `src/autorec.js` 메소 칸 찾기(`arMesoFind1`·`arMesoLocate`).
  - 원인(코드·실제 영상 프레임으로 재현): 인벤 메소 칸 바로 오른쪽 메이플포인트 칸도 '동전 + 흰 칸' 모양이라 회색조 모양 점수가 .84~.86(기준 .8 넘음 — 원모님 1920 실화면 .844, h4 .848, v09 .852, x06·y17 .84~.86, 메소 칸은 .98~.99). 색을 안 봐서 금색 메소 동전과 회색 P 동전을 구분 못 함. 메소 칸이 잠깐 가려지면(아이템 설명창 등) 다시 찾기에서 포인트 칸이 1등 → 그 칸도 흰 바탕+숫자라 `arMesoPanel` 통과 → 창이 안 움직이면 가림이 풀려도 계속 포인트 칸을 읽어 포인트 값(예: 1만 5643)을 메소로 저장.
  - 수정(일반 구조): `AR_MESOCOIN`(템플릿 안 동전 칸)·`arMesoGold` — 후보 자리의 동전 칸에서 금색 화소 비율(R≥160·R-B≥60·G≥80, 기준 `cfg.mesoGoldThr` .2; 실제 메소 동전 .69~1.0, 포인트·기타 0~.12). 금색 아니면 그 자리를 지우고 다음 후보(최대 4번, 점수 .8 미만이면 멈춤), 버린 후보는 `ARX.mesoLoc.rej`. 찾아 둔 자리를 계속 쓸 때도 동전이 금색일 때만 유지(`arMesoGoldAt`). 배율 m 기준 상대 위치라 해상도·UI 배율 무관. 창고(stoInv)도 같은 확인. 부수 효과: 인벤이 없는 화면에서 .8 넘던 다른 모양 후보(a1·h4·y10·z02·z05·d01 등)도 메소 칸으로 안 잡힘.
  - 시험: 새 `tests/test_b437_mesopoint.py`(실제 장면 5개 = 원모님 1920 실화면·h4 1920·v09/x06/y17 1366 영상 프레임 + 같은 장면에 실제 설명창 조각을 메소 칸 왼쪽에 덮은 프레임, `tests/fixtures/b437/`; 정상→가림→정상×2 순서로 arMesoNow). b436 빌드로 돌리면 FAIL 14(v09·x06·y17 포인트 15643 저장, 1920 두 장면 포인트 칸 잡음) → b437 PASS(포인트 읽기·저장 0, 정답 메소 저장, 잡은 칸 항상 메소 칸). b434_meso·b436_mesoname·b436_shape·b431×2·b302 PASS. b313(자동 갱신 3)·b348_nameinv([이 캐릭터예요] 버튼)·b351_mesoname(홀드유웨이컵 이름) 실패는 b436 빌드로도 똑같음(무관). 결과 `/workspace/reward_report_1114/b437_tests/`.
  - 회귀: 최신 20 + 증명(25개) `set_b437_r1` 25/25 PASS(b436 `set_b436_r1` 25/25 와 같음), 잘못 기록 0, 득템 자동 기록 줄 수 같음(4), y17 메소 정답 저장. v09 메소 미저장은 b436 빌드로 단독 재실행해도 같음(인벤 1.6초 + 닉 확정 시각 차이, mesoMust false). 전체 68개 영상 0.5초 간격 조사: 메소+포인트가 함께 나오는 실제 장면 = h4(14.8초~, 1920)·v09·x06·y17.
  - 사진: `/workspace/reward_report_1114/57_meso_point_before_after.png`(홈페이지 라이브 인식기 실제 결과 박스, 수정 전/후)·`58_meso_point_summary.png`(쉬운 요약).
  - 배포: 서버 변경 없음(Worker 배포 안 함). 사이트 커밋 032bd9d 일반 push 2026-11-27 18:25 KST, 18:26 KST 양사이트 index.html sha256 앞 16자리 b2e3e634986c7bc1(로컬 빌드와 같음), headless dataset.build=b437·PC 1440/모바일 390 pageerror 0. 배포된 bossmaple index.html 로 `test_b437_mesopoint` 재실행 PASS(`b437_tests/test_b437_mesopoint_DEPLOYED.txt`).
- **b436 (t586u 하드 대적자 불멸의 유산 오기록 + t587u 원인 영역 사진 + t588u PIP 종료 시 창 닫기 + t589u 메소 닉 확정 저장, 2026-11-23)**:
  - t586 원인(확인): 원모님 이지 대적자 영상(d01, 회귀 세트에 추가 seq 68, 정답 기록 0 — 실제 드롭 훈장·큐브·쿠폰·코인·흔적·엘릭서·결정·정수)을 라이브 인식기로 난이도 강제(run_set `LIVE_FORCE_DIFF`) 재생 → 자연/이지/노멀 0건, 하드·익스트림만 17.5s [배너 순간 0.86] 불멸의 유산 오기록(상자 20.3s 보다 먼저). 매치 자리는 배너 영역(x480 y162 960×184) 안 무늬 없는 베이지 발판. `arPrepIdx`/`arScoreP` NCC 가 RGB 전체 평균 하나만 빼서 "색 치우침"이 점수를 지배 — legacy 템플릿 분산 75%가 색 치우침(bliss .51·belt .41·book .36, 나머지 <.3) → 배너 프레임 883장 중 794장 ≥.70(최고 .871). 훈장/고대의 결의 전용 문제가 아니라 색만 비슷하면 어디든.
  - 수정(일반 구조, 모든 아이템·보스·난이도·배너/바닥/공중 공통): `arShapeP`(채널별 평균을 뺀 NCC = 모양 점수, 사분면 q 지원, 템플릿 prep 캐시 `T['PS'+q]`)를 `arMatchCore` 에 추가, 최종 점수 = min(기존, 모양+`cfg.shapeTol`(.2)). 가림(사분면) 경로는 같은 3사분면 모양 평균×.97. 워커 함수 목록·`arMatchRun` J 에 shapeTol 전달. ref 에 shp 기록.
  - 결과: 같은 배너 883장 ≥.70 794 → 0(최고 .625). d01 자연·이지·노멀·하드·익스트림 모두 기록 0. 진짜 불멸의 유산을 같은 자리에 합성하면 .914→.822(기록). 전체 회귀 25개(최신 20 + 증명 + d01) `set_b436_r1` 25/25 PASS, 잘못 기록 0, 메소 v09·y17 정답 저장(틀린 값 0).
  - t588: PIP [화면 공유 종료] 클릭 = `arDisconnect()` 뒤 `arPipClose()` → PIP 창·`ARX.pip`·자리표시 사라짐(`test_b435_pipstop` 에 확인 추가).
  - t589 메소(일반 구조): 저장 직전 `arNameFresh(cid)` — 잠금 닉(det.cid)=대상 · 화면에서 마지막으로 읽힌 닉(`ARX.nOkCid`, `arCidPut`/`arNameTeach` 에서 갱신)=대상 · `nameOk`(닉 칸 그림 바뀌면 풀림) · `cidT>=nResetT` 모두 만족해야 저장, 아니면 `{why:'nameWait'}` 보류. 전환 신호 `arNameReset`: 검은 화면(`arBlackTick`)·맵 이름 칸 변화(`arMapWatch`). 예전 원인: 닉 잠금은 2초 3번 확인 뒤 바뀌어 B 로 바꾼 직후 B 인벤 메소가 A 에 저장됨.
  - 시험: 새 `tests/test_b436_shape.py`(d01 실제 배너 8장: 수정 전 legacy 오탐 재현 8/8 → 수정 후 0, 진짜 아이콘 8종×4장×밝기3 합성 수정 전에 찾던 것 전부 그대로, legacy ≥.85), 새 `tests/test_b436_mesoname.py`(A 1억 → 검은 화면 → B 100억 보류 → 전환 확인 중 보류 → B 확정 B 저장 → 맵 이동 보류 → 재확정 저장, A 오염 0; b435 index 로 돌리면 FAIL 7 = A 에 100억 저장 재현). b434_meso·b351_mesoname 준비에 닉 확정 상태 추가. b225×2·b302·b310·b376_pipmin·b402·b403·b404·b405_eye·b431×2·b432·b433·b434·b435×2·b436×2 PASS. b351_mesoname 의 '홀드유웨이컵 이름 자동 인식' 1개 FAIL 은 b433 부터 있던 것(메소 확인은 PASS). 결과 `/workspace/reward_report_1114/b436_tests/SUMMARY.txt`, d01 난이도별 `b435_d01`·`b436_d01`, 진행 `progress_t586.md`.
  - 사진: `/workspace/reward_report_1114/53_d01_difficulty_table.png`·`54a_cause_regions.png`(인식기가 본 실제 프레임에 검색 영역·매치 자리, 템플릿 vs 실제, 점수·기준)·`54b_fix_same_region.png`(같은 자리 수정 후 판정)·`56_meso_name_gate.png`(닉 칸·메소 칸 영역, 전/후)·`55_b436_summary.png`.
  - 배포: 서버 변경 없음(Worker 배포 안 함). 사이트 커밋 b5d49d5 일반 push 2026-11-23 KST, 양사이트 index.html sha256 앞 16자리 d0ff40f198a322f4(로컬 빌드와 같음), headless dataset.build=b436·PC 1440/모바일 390 pageerror 0.
  - 남은 확인: 실제 하드/익스트림 보상에서 진짜 불멸의 유산 영상은 아직 회귀 세트에 없음(합성 시험만) — 들어오면 증명 영상으로 추가.
- **b435 (t583u 관리자 기록 보기 + t585u PIP [화면 공유 종료], 2026-11-23)**:
  - t583u: 관리자 창 '사용 중' 이름(네온 버튼 `.admvname`) 누르면 그 사용자 기록을 **읽기 전용**으로 봄. 서버 `GET /api/admin/view?user=<id>` (server/worker.js, `/api/admin/*` 관리자 확인 그대로) — GET 외 405 `read_only`, 대상 state 를 읽기만(위장·토큰 발급·rev 변경 없음). `adminViewData` 가 키·계정 해시(ah)·원본 계정 id(mapleAcc)·설정·메모(calNotes)·화면 설정을 빼고 캐릭터·주간/월간 클리어·드롭·메소·주간 기록·계정 라벨만 돌려줌. 승인 대기 사용자는 data null.
    화면(src/app.js `admViewOpen`/`admViewHtml`/`admViewClose`, body.html `#admViewModal`, extra.css b435): 응답만으로 그리는 순수 함수 — 내 상태 S·save()·동기화와 분리, 입력칸 0·버튼은 ✕ 뿐, 닫기/Esc/바깥 = 보기만 닫힘(관리자 창 유지). PC 2열·모바일(≤768px) 1열.
    확인: 기존 쓰기 API(/api/state PUT·seen·link·subkeys·unlink·epic 등)는 전부 me.userId 고정 — 관리자 토큰으로 남의 데이터 쓰기 경로 없음(관리자 쓰기는 decide·prices 뿐, 변경 없음).
  - t585u: PIP 첫 줄 [최소화]/[최소화 해제] 왼쪽에 **[화면 공유 종료]**(`.neonBtn nb-crimson nb-sm .ar-pipstopb`, 공유 중일 때만). 누르면 기존 [메이플 연결 해제]·브라우저 공유 중지와 같은 `arDisconnect()` 그대로(트랙 stop·인식 타이머 정지·공유 표시 꺼짐). 기존 경로처럼 PIP 창 자체는 닫지 않음. PIP(.arpipw) 전용 CSS — 미인식 [이 캐릭터예요] 고르기와 같이 있어도 한 줄(‘인식 중…’ 글자 숨김·고르기 폭 72px).
  - 시험: 새 `tests/test_b435_adminview.py`(로컬 wrangler D1: 비관리자 403·토큰 없음 401·POST/PUT/DELETE/PATCH 405·키/해시/메모 없음·관리자 PUT /api/state?user= 는 B 안 바뀜 / 화면: 쓰기 요청 0건·관리자 localStorage·S 그대로·B rev·이력·세션 그대로·PC 2열·모바일 1열 가로 넘침 없음) PASS, `tests/test_b435_pipstop.py`(공유 없으면 없음·최소화 왼쪽 같은 줄·최소화 중에도·미인식 고르기와 한 줄·클릭 = arDisconnect 1번·트랙 ended·모바일 없음) PASS. 회귀 b376_pipmin·b225·server_b91·server·tracker68/77/84 PASS. b341/b347/b349/b351/b381 은 b434(a8eb662)에서도 똑같이 `.ar-pipb` 클릭 시간초과로 실패하던 것(이번 변경 무관, 확인함).
  - 배포: Worker `npx wrangler deploy` 2026-11-23 KST Version 083f67d8-839b-4218-a55a-0295da849093 (운영: 토큰 없음 401 확인). 사이트 커밋 57f2251 일반 push 2026-11-23 13:59 KST, 양사이트 index.html sha256 앞 16자리 836e4d1fb4221b6c(로컬 빌드와 같음), headless dataset.build=b435·PC 1440/모바일 390 pageerror 0.
  - 사진: `/workspace/reward_report_1114/50_admin_view.png`·`51_pip_stop.png`·`52_b435_summary.png`. 진행 기록 `progress_admin_view.md`.
  - 남은 한계: 보기는 요약 화면(캐릭터·클리어·득템·메소·최근 8주) — 사용자 화면을 그대로 복제한 것은 아님. 대상 사용자가 이번 주 아직 안 들어와 주간 초기화가 안 된 경우 '기준 주'가 지난주로 보임(표시함).
- **b434 (pt582u '메소 기록도 못하고있어', 2026-11-16~21)**: 보유 메소 기록 원인·수정 (`src/autorec.js` 메소 부분, `src/app.js` 동기화 병합).
  - 원인1(확인, 이분탐색): 첫 실패 커밋 b3814463(b415 상태바 프로필). 원모님 실화면(1920 최적, `tests/fixtures/b348/live_inv.jpg`·`b351/live_meso_stone.jpg`)은 HUD 1배가 맞는데 인벤 창 메소 칸은 옛 템플릿의 약 1.406배 → b415 뒤로 `arMesoFind` 가 프로필 배율(1배)로만 찾아 영영 'closed' → 저장 0. (b359 는 프로필을 1.406배로 잘못 잡아 우연히 찾았음)
  - 원인2(확인): 1366 y17 '659억 6392만 4492' 를 고정 비율(.17~.70) 자르기로 '659억 6392' 까지만 읽어 **659억 0만 6392 로 틀리게 저장**(b433 회귀 로그에도 있음 — 메소는 채점 안 해서 못 잡았음).
  - 원인3(코드 재현, 원모님 경우인지는 미확인): 서버 모드 불러오기 `gdServerWins` 가 서버 값으로 통째 덮어써 이 PC 에서 방금 읽은(아직 안 올린) 메소가 사라지거나 예전 값으로 돌아감.
  - 수정(일반 구조): ① `arMesoScales`/`arMesoFind1` — 메소 칸을 여러 UI 배율(마지막 찾은 배율·프로필·1·1.406·1.875·2·높이/768 등)로 찾고 찾은 배율 m 으로 칸 크기·창고 간격 계산(화면 키 바뀔 때 전부 1번, 그 뒤엔 2~3개만). ② `arMesoSpan` — 흰 글자 칸 오른쪽 끝을 화면에서 찾아 자름, 글자가 끝에 닿으면 버림, `arMesoParse` 는 '?' 있으면 버림. ③ `arMesoRead` — 기준 100 배율 3·4 같으면 인정(hi), 아니면 배율 2·기준 80 까지 6번 읽어 최다 값 ≥3·2등의 2배 이상만(흐린 1366 의 8→0 깨짐 대응, 애매하면 저장 안 함). ④ `GD_STAMP_RE`/`gdStamp` — `meso.<키>` 는 at 최신 쪽, 서버에 없으면 이 PC 값 유지(gdMerge·gdServerWins 둘 다).
  - 시험: 새 `tests/test_b434_meso.py`(1920 실화면 3장·2560·1366 y17·v09·x06 정지 화면 + 동기화 7가지, 2라운드) — b433 FAIL 28 → b434 2회 PASS. b302·b430·b431×2·b432·b433 2회 PASS. b313(UI 자동 갱신 3)·b348([이 캐릭터예요] 버튼)·b351(홀드유웨이컵 이름 자동 인식, b428 음절 규칙)은 b433 에서도 똑같이 실패하던 것(메소와 무관, 미수정). `test_b348` 프로필 기대값은 1920b → 1920o(HUD 1배, z 영상과 같은 상태바)로 바로잡음. 결과 `/workspace/reward_report_1114/b434_tests_v2/SUMMARY.txt`.
  - 회귀: `truth.json` 에 meso(화면 확인 금액)·mesoMust, `select.json` proof 'meso'(y17·x06·v09 추가 → 25개), `score.py` 'meso' 채점(log.json '보유 메소 저장' 전부 정답·닉 일치). r3 24/25(z03 표본 2개·프로필 0 = 세션 중단 때 브라우저 정지, 무효) + z03 단독 2회 PASS, r4 25/25. y17 두 번 모두 659억 6392만 4492 정답 저장, 잘못 기록 0. x06(인벤 12.96~14.29초, 닉 13.43초 확정)·v09(1.44~2.98초)는 창이 짧아 영상에선 저장 안 될 수 있음(mesoMust false, 정지 화면 판독은 시험으로 확인).
  - 배포: 커밋 01c9763 일반 push 2026-11-21 KST(origin 피드 커밋 3개는 ff 반영). 양사이트 index.html sha256 앞 16자리 146dd863ad41636b(로컬 빌드와 같음), headless dataset.build=b434·pageerror 0. 사진 `/workspace/reward_report_1114/47_meso_cause_fix.png`·`48_meso_before_after.png`·`49_meso_summary.png`. 진행 기록 `progress_meso.md`.
  - 참고: 박스 복원 뒤 playwright 1.63 브라우저가 없어 `python3 -m playwright install chromium` 다시 설치함. 남은 한계: 1920 '기본 비율'(HUD 1.406) 실화면 인벤 영상은 아직 없음(여러 배율 찾기라 동작 예상 — 추정).
- **b433 (t579 후속, 2026-11-16)**: 전투·보상 이름 공용 맵에서 **전투 중 보상 인식 차단** (`src/autorec.js`, 모든 보스 공통 일반 구조).
  - 원인(확인): t579 z01(하드 세렌 1페이즈, 메인홀<하드>)·z05(하드 윌, 바스러지는 빛<하드>)에서 b431 `arBoxGate` 약한 근거(발 부분 누적 .72~.83 0.7초)를 전투 화면이 넘음 → z01 30초 내내·z05 11초 일찍 보상 인식.
  - 수정: 전투 신호 = 화면 맨 위 가운데 **보스 체력바** `arHpBarScan`(게임 영역 `arGeom` 폭 가운데 60%·위 8%를 가로 96칸으로 줄여, 밝은 위/아래 테두리(밝기≥140·채도<60·가로 고름≥.8) 사이 간격 10~32px×UI배율, 안쪽 줄 고름≥.8·테두리보다 40 어두움 — 체력 색(빨강·초록)·남은 양 무관, 1920·1376 창 테두리 확인).
    `arFightWatch`(nTimer 0.1초 훅, **공용 맵(kind에 r 포함·r 단독 아님) 또는 잠금 중일 때만**): 체력바 0.25초 간격 2번 → `ARX.fight` 잠금 → `arBoxGate` 가 공용 맵 진입 거부(로그 '보스 체력바(전투) 중이라 보상 진입 안 함').
    풀림: 맵 이동 검은 화면 `arDarkScan`(16×9 평균<20·90%<45, 보상 맵으로 넘어갈 때 0.4초쯤 항상 있음) · 다른 맵 이름 1.5초 넘게(한 번 오독으로는 안 풀림, z03 '의지가 시작되는 곳' 오독) · 체력바 마지막으로 본 뒤 25초. 보상 래치 중 체력바 1초 넘게 3번↑ → 보상 인식 해제(같은 이름 전투 재진입). 끄기: `ARX.cfg.fightGate=false`.
  - 검증: 라이브 z01 보상 인식 0회, z05 18.5~19.0초(실제 보상맵 17.5초 검은 화면 뒤, 상자 0.97), z02 16.75~16.89·z03 15.61~15.69·z04 14.28~14.47(b432와 같음).
    선정 세트(t574: 최신 20 = y06~y20·z01~z05 + 증명 w01·w03·w08) 23개: r1 23/23, r3 22/23 + z03 단독 2회 PASS(r3 z03은 표본 2개 = 브라우저 정지로 하네스 시간초과, 무효). r2(21/23)는 작업 중단 동안 브라우저 정지(z04 표본 40 vs 115, w08 airWall 123초)로 무효 처리 — 기록. 잘못 기록 0.
    합성: `tests/test_b433_fight_gate.py`(실제 프레임: 체력바 전투 12장 전부·보상 화면 132장/66영상 오감지 0·맵 이동 검은 화면 4장·보통 화면 99장 검은 오감지 0·영상 끝 검은 화면 39장 / 합성 흐름 B1~B4) 2회 PASS, b431 reward_gate·battle_names 2회 PASS, b432 loadsync 2회 PASS.
  - 회귀 정답: `tools/live_set/truth.json` 에 z01~z05(seq 63~67, 닉 허슬미러, 1920×1080) 추가 — 새 칸 `noReward`(z01: 보상 인식 0회), `rewAfter`/`rewBefore`(첫 '보상 상자 감지' 시각 창). `score.py` 에 'rew' 채점 추가. 영상: 박스 `/workspace/reward_live_set/vids/z01~z05.mp4`.
  - 배포: 커밋 533db61 일반 push 2026-11-16 15:5x KST. 양사이트 index.html sha256 앞 16자리 20df77c07607ac29(로컬 빌드와 같음), headless dataset.build=b433·pageerror 0. 사진 `/workspace/reward_report_1114/44_b433_cause_fix.png`·`45_b433_before_after.png`·`46_b433_summary.png`. 진행 기록 `progress_t579.md`.
  - 남은 한계: 체력바가 없는 전투 구간(페이즈 사이 몬스터만)에서 잠금 전에 들어온 경우·브라우저가 25초 넘게 멈춘 경우는 b431 규칙으로 돌아감. 2배 UI(1440p 이상)는 실영상 미확인(간격을 UI 배율로 키움).
- **t579 점검만 (pt579u, 2026-11-16, 코드 변경·배포 없음)**: '홈페이지 기능으로 이 영상들을 돌려봤을 때 문제 있는 영상 알려줘' — 영상 5개(1920×1080, 각 약 30초, 닉 허슬미러)를 운영 b432 라이브 인식기(`tools/live_set/run_set.py`, headless 크롬)로 2회씩 실행 + ffmpeg 프레임으로 맵 이름·닉·상자·공중/바닥 드롭 직접 대조.
  - 영상 보관: 박스 `/workspace/reward_report_1114/src579/z01~z05.mp4` (첨부가 박스에 동기화되지 않아 원모님 PC DESKTOP-JVO9JBI `Videos\Captures` 에서 크기 일치 파일을 읽기 전용 복사: z01=MapleStory 2026-11-16 13-07-10(첨부 …3RSE), z02=13-16-46(…4Y9K), z03=13-20-07(…451G), z04=13-37-53(…2XRP), z05=13-55-11(…4MP7)). 결과 `/workspace/reward_report_1114/live579_r1·r2`, 진행 `progress_t579.md`. 회귀 truth.json 에는 아직 안 넣음(z01·z05 는 현재 FAIL 예상).
  - 결과(2회 동일, 흔들림 없음): 해상도·닉·맵/난이도 5개 모두 정확, 득템 기록 0건 = 화면 실제 기록 대상 드롭도 0개(오기록 0·누락 0).
    - z02 하드 세렌(세계의 경계 전투→메인홀 보상) 16.8초 보상 인식 정상 · z03 하드 진힐라 15.8~16.0초 정상 · z04 하드 듄켈(미니맵 펼친 2줄 맵 이름도 읽음) 14.2~14.4초 정상(상자 근거는 '배경' 0.19~0.25로 약함).
    - **문제 z01** 하드 세렌 1페이즈 전투만(메인홀<하드>, 보스 체력바·몬스터): 0.4~1.7초에 '상자 후보 가림누적 .79' → '보상 상자 감지 .83 가림누적' → 30초 내내 보상 인식 유지, 공중 득템 검사 28초(airMs 25.3초) 전투 중 계속.
    - **문제 z05** 하드 윌 전투(바스러지는 빛<하드>, 보스 체력바): 1.8·6.2초 가림누적 후보 → 6.9초 보상 인식(가림누적 .75~.76). 실제 보상맵은 약 18초부터 → 11초 일찍 켜짐.
  - 원인(로그·코드 확인): 전투·보상 이름 공용 맵(br/brw)에서 b431 `arBoxGate` 의 약한 근거(발 부분 누적 `arBoxAccPush` .72 이상 3틱/0.8초 → 0.7초 넘게 3번)를 전투 화면이 넘음 = b431 보고의 '남은 경우'. 깜빡임 반복은 없음(한 번 켜지면 맵 바뀔 때까지 유지). 수정 방향(추정, 미구현): 보스 체력바/전투 UI 보이면 전투로 보고 약한 근거 진입 막기 등 — 원모님 지시 후 진행.
  - 보고 사진: `/workspace/reward_report_1114/41_t579_table.png`·`42_t579_problems.png`·`43_t579_summary.png`.
- **b432 (pt578u, 2026-11-16)**: '홈페이지 처음 들어갈 때(새로고침) 캐릭터 동기화가 일부 캐릭터는 안 됨' — 원인·수정 (`src/app.js`만, Worker 변경 없음, 인식기 autorec.js 그대로).
  - 원인(확인, 모의 넥슨·모의 서버 재현 `tests/test_b432_loadsync.py`): 서버 모드(세션 있음)에서 열 때 `syncAll`과 서버 불러오기(`gdConnect`)가 **동시에** 시작. 다른 기기(다른 PC·폰)가 서버에 저장해 둔 상태면 서버 값이 이김(`gdServerWins`) → `gdLoad`→`load()`가 S를 **새 객체로 통째 교체**. 그 뒤 동기화는 버려진 옛 캐릭터 객체에 씀(보스 클리어 반영 사라짐), 뒤 작업(레벨·EXP·이미지·훈장)은 `bgJob`의 `S.characters.includes(c)`가 새 객체라 false → **전부 조용히 건너뜀**. 그런데도 '새로고침 완료'·lastSync 저장 → 3초 창 안 재시도도 막힘. 1분 확인(`gdPull`)·탭 복귀가 동기화 도중 오면 교체 시점 뒤 캐릭터만 빠짐 = '일부만'(재현: c0~c3 반영, c4~c11 미반영). 추가 원인: 뒤 작업 429·네트워크 오류는 `catch(e){}`로 버리고, 스케줄러 429가 2번 나면 그 캐릭터는 실패로 끝(재시도 1회뿐).
  - 추정(미확인): 원모님 실제 PC에서 어느 경로(열 때 서버 교체/1분 확인/429)였는지는 로그가 없어 직접 확인 못 함 — 여러 PC를 쓰므로 '다른 기기 저장 → 열 때 서버 교체'가 가장 유력.
  - 수정(일반 구조): ① `load.gen`(상태 교체 번호) — `syncAll` 시작 때 기억, 끝났을 때 바뀌었으면 새 상태로 1번 다시 동기화(rerun 1회 한정, 목록·되짚기 캐시 그대로). ② `bgJob`은 캐릭터를 id로 다시 찾아 새 객체에 반영(지워짐·ocid/키 바뀜이면 안 함 그대로). ③ 서버 모드 열 때 동기화는 서버 불러오기(`gdConnect`) 끝난 뒤 시작(`loadSyncPend`/`loadSyncGo`, 서버가 8초 안에 안 오면 그냥 시작 — ①이 받쳐 줌). ④ `gdPull`은 동기화 중(syncing·syncBg)이면 건너뜀(1분 뒤 다시). ⑤ 잠깐 오류(429·OPENAPI00007·네트워크·OPENAPI00001/00009·5xx)는 그 캐릭터만 1.5초 뒤 1번 더(스케줄러·ocid·레벨/이미지/훈장 모두), 그래도 실패하면 기존 '일부 캐릭터 동기화 실패 N' / 새 '레벨·이미지 갱신 실패 N — 다음 새로고침 때 다시' 알림. rateGate(키별 4건/1.1초)·3초 스킵 창·basic 1시간(열 때)/10분(🔄) TTL·헥사 18시 그대로.
  - 테스트 `test_b432_loadsync`(12캐릭터, A 서버+다른 기기 저장 · A2 느린 서버 2초 · B 서버 변화 없음 · C 로컬 · D 429 연속 · E 동기화 중 1분 확인): b431 미갱신 A 12/12·A2 12/12·D 4/12·E 8/12(보스) 12/12(레벨·이미지) → b432 전부 0/12, 다른 기기 메모 유지(409 병합 포함), 넥슨 1.1초 창 최대 4~5건(b431과 같음). 동기화 관련 기존 테스트 35개: 실패 5개(b413/b414 날짜·빌드 문자열, sync_speed 3초, tracker101, tracker64)는 b431 빌드에서도 똑같이 실패 = 이번 변경과 무관. 모바일·PC 화면 변경 없음(로직만).
  - 배포: b432 커밋 0d1e780 (+ feed 병합 e0a27f8) 일반 push 2026-11-16 13:11 KST. bossmaple.pages.dev·ggoolzip-wq.github.io 둘 다 index.html sha256 앞 16자리 18415f1fbbc610ab(로컬 빌드와 같음), headless dataset.build=b432·pageerror 0. Worker 배포 없음. 보고 사진 /workspace/reward_report_1114/38_sync_cause_fix.png·39_sync_before_after.png·40_sync_summary.png.
- **b431 (pt576u·t577u, 2026-11-15)**: 하드 세렌 '전투 맵에서 보상 맵으로 인식 ↔ 해제 1초마다 반복, 렉' — 모든 보스 공통 수정.
  - 원인(실영상 확인): `arRewMap`이 전투 맵(b)도 읽은 뒤 60초 동안 '보상 후보'로 보고 그 보스 상자를 0.1초마다 찾음 → 이펙트 많은 전투 화면에서 발 부분 닮음(가림누적 .72~.75)으로 상자 오감지 → 보상 인식 + 배너·공중 30fps → 같은 보스 다른 맵 이름(세계의 경계) 2번 읽힘에 래치 해제 → 다시 찾기 → 반복. 회귀 영상 y04·w08(세렌 하드 세계의 경계)에서 그대로 재현, 같은 식 전투 화면 오감지가 w03·y03·y05·y06·y14 포함 7개 영상 9번(프레임 확인). 합성 재현(b430): 세렌 세계의 경계 10초에 진입 10번·전환 19번(≈1초마다), 모든 보스 전투/대기 이름 208줄 30초씩 진입 4155번. 추가 원인: 대기 맵 = 공용 이름+꼬리('공허의 눈 앞'·'욕망의 제단 입구'·'세계수 정상으로 가는 길'·'끝에 가까운 곳 앞')의 꼬리 오독이 공용(보상 가능) 이름으로 끌려감(864줄). 사용자 실제 PC 장면은 영상 미수신이라 같은 경로로 추정.
  - 수정(일반 구조): ① `arRewMap` = 맵 표 종류에 r 있는 맵만(전투·대기 전용 0회). ② 공용 이름(br/brw/rw) 맵은 0.25초 가벼운 확인 → 후보가 보이면 0.1초로 '이어서' 확인: 온전한 상자/처치 메시지 0.2초 넘게 2번, 약한 근거(발 누적·배경)는 0.7초 넘게 3번, 끊김 0.4초 이하(`arBoxGate`, 한 틱 오감지 무시). 보상 전용 이름(r)은 예전대로 즉시. ③ 보상 인식 해제(`arRewOffMark`) 뒤 15초 안 같은 보스 재진입은 맵 종류 상관없이 ②의 확인(히스테리시스). ④ `arDetectBMap`: 고른 이름으로 시작하는 같은 보스의 더 긴 이름이 자모 .75 이상이고 읽은 글자 수가 긴 이름에 더 가까우면 긴 이름(대기 맵 꼬리 오독). 로그: '상자 후보 … 이어서 확인', '보상 인식 해제 …', 상자 감지에 근거(가림누적/배경/메시지) 표시.
  - 테스트: `test_b431_battle_names`(21보스·비보상 이름 100개·변형 7만여 줄 → 보상 오판정 0, b430은 864), `test_b431_reward_gate`(S1~S7: 전투/대기 진입 0·상자 찾기 0회, 공용 맵 끊기는 약한 근거·한 틱 오감지 진입 0, 공용/전용 실제 보상 1번 진입·깜빡임 0, 세렌 흐름 1번). test_b382/383 기대값을 새 규칙(전투 맵 = 보상 후보 아님)으로 갱신. 남은 한계: 공용 맵 전투에서 상자처럼 보이는 것이 0.7초 넘게 계속 보이면(가려진 진짜 상자와 구분 불가) 진입할 수 있음 — 그래도 같은 맵에서는 래치가 유지돼 깜빡임 반복은 없음. 대기 맵 꼬리가 통째로 빠진 읽기('공허의 눈 앞'→'공허의 눈')는 이름만으로 구분 불가 → 상자 확인이 막음.
  - 회귀(t574 선택 23 = 최신 20 + 증명 w01·w03·w08): 23/23 PASS·잘못 기록 0 (w01 생명의 연마석·w03/w08 백옥·y18 컴플리트 언더컨트롤 기록 그대로). 상자 감지는 전부 보상 맵 화면에서만(전투 화면 오감지 9번→0). 
  - 배포: 커밋 cfe9ab3 (+ origin/main feed 병합 386ea43) 일반 push, 2026-11-15 19:1x KST 양 사이트 build b431·index sha256 21b1353c… 일치. 보고 사진 /workspace/reward_report_1114/35_cause_fix.png·36_before_after.png·37_summary.png.
- **b430 (pt573u·pt574u·t575, 2026-11-14)**: 새 영상 y01–y20(src568, 1376×776→1366×768 UI 1) 화면 확인 정답 추가 — y01–y09 닉 트딕이, y10–y16 Drcancel; 보스: y01 대적자 노멀·y02/y12 듄켈 하드·y03 칼로스 노멀·y04 세렌 하드·y05/y14 슬라임 카오스·y06 벨로나 이지·y07/y13 더스크 카오스·y08 윌 하드·y09/y10 카링 이지·y11 진힐라 하드·y15 데미안 하드·y16 스우 하드; t575 추가 y17 칼로스 카오스·y18 스우 익스트림·y19 듄켈 하드·y20 진힐라 하드(모두 림강혼망 Lv.295). 드롭: **y18 컴플리트 언더컨트롤 1개**(붉은 톱니+청록 핵, 사이트 아이콘과 같음; 획득 배너 없이 바닥에 빛기둥으로 남음 — 처음엔 배너만 보고 '없음'으로 적었다가 인식기 기록과 화면 비교로 정정), 앱솔랩스 방어구 상자·아케인 상자=정보용, y19 태초의 정수=사이트 미등록, 나머지 없음. b429 그대로 16개 모두 맵·보스·난이도·닉 정답, 잘못 기록 0. 느린 곳: y09·y10 맵 5.5–6.9초(시작 때 맵 이름 가림), y04·y05 닉 4.6–7.3초(t586 '트' 안전 규칙 — 이름 정해질 때까지 기록 보류라 잃는 것 없음, 사용자 규칙이라 유지). **w01·w03이 실행마다 잡혔다 놓쳤다 하던 것(반복 실행으로 확인: w01 2/5, w03 1/3) 일반 구조로 해결**: ① 배너(획득 알림) 아이콘 크기 — t562 WZ 아이콘 교체 때 56px×배율이 됐는데 실제 화면은 41px×배율(w03 백옥 .78, n4·v02 흑옥 .85, 56px에선 .31) → 배너 칸이 사실상 꺼져 있었음. `arIconPx` 배너 41×배율. ② 바닥 칸(`arItemScan`)도 실제 드롭 그림(`drop:true`, 그림 있는 키만; 끄기 `ARX.cfg.groundDropSpr=false`) — 연마석은 바닥에 잠깐 놓일 때 인벤 아이콘과 모양이 달라 못 봤고, 공중 검사는 1회 ~430ms라 공중 구간에 2~3번만 봄. ③ 공중 약한 맞춤: 색 차이 airSad(40)~airSad2(46)인 맞춤은 다른 시각 2번 이상+8px 이상 움직임일 때만 추적 기록(`arAirSoft`, arTrack `t.sp`); 한 장·제자리·46 초과(y11 스킬 이펙트 47.6·50)는 안 됨. ④ 보상 맵 래치(`arRwlSim`): 맵 이름 모음 오독('솔라툼의 유산'→'술라톰믹 유산', 글자 묶음 .2) 2번에 래치가 풀려 5초간 보스 모름 → 초성 2글자 묶음 60% 이상 + 실제 글자 묶음 15% 이상이면 같은 맵(`arBigCho`). 다른 보스 맵 이름 교차 검사에서 새로 같다고 보는 것 2개(로투스↔'고요한 제단', 슬라임↔'고요해진 함선') — 보스 간 직접 이동 경로가 아니라 허용. ⑤ 맵 줄 `<난이도>` 뒤 잡글(y19 '에 가까운 곳 <까드>      :     벅'): 빈칸 3개 이상 뒤 잡글이면 태그까지만 이름으로(`arDetectBMap`) → y19 맵 9.5초→0.8초. score.py: 상자를 못 봤어도 보상 맵 이름으로 보스·난이도가 정해져 기록되면 그 보상 맵 읽기로 채점(y18 한 번 상자 미감지, 기록은 정상). 선택 세트 규칙에 백옥(r_white) 증명 영상(w03·w08) 추가(`select.json` proof). 결과: **선택 세트(y01–y20 + w01·w03·w08) 23/23·잘못 기록 0**(`/tmp/out_f`), 나머지 39개도 39/39(`/tmp/out_g`) = 전체 62/62, w01·w03 4회 반복 8/8(전: w01 2/5·w03 1/3). 회귀 세트 규칙 t574 반영(`tools/live_set/select.json`·`pickset.py`, truth `seq`). score.py 보스표에 데미안 등 추가, run_set.py 요약에 배너·공중 기록(bh·al·koN) 추가. 테스트 test_b430_banner_ground(신규, fixture `tests/fixtures/b430/`) + b429·b428·b358_koair 통과. test_b295는 예전 크기(배너 46·바닥 71) 기대라 b429 전부터 실패(이번 변경과 무관). 사진 `/workspace/reward_report_1114/31~34_*.png`. `dataset.build='b430'`.
- **b429 (pt567u·t569, 2026-11-14)**: 생명의 연마석(w01) 실제 기록. 원인: 인벤 아이콘(반짝이·후광 23%)과 실제 떨어진 그림이 달라 화면에서 아이콘 점수 .47~.58(문턱 .73). 몸통만 비교·배율 1~1.3·회전·색 히스토그램·기울기(그래디언트) NCC는 최고 .69이거나 미트라·마도서 오탐(.62~.78)이 생겨 버림. 해결(일반 구조): 실제 영상에서 자른 **드롭 그림 템플릿** `src/dropsprites.json`(1080 기준 84px 칸, 만드는 법·출처 표 `tools/build_dropsprites.py` SPEC/DERIVE) → `AR_DROP_SPR`; 공중 ko 검사(`arAirScan` KO `drop:true`)에서 드롭 그림이 있는 키는 아이콘 대신 그걸로 맞춤(`arTemplates(keys,px,drop)`), 그 키만 대략 찾기 후보 80개 정밀 확인(`kvmax`, 다른 키 24 그대로). 신념의 연마석은 아이콘 두 장 색 차이를 드롭 그림 위치로 옮겨 만듦(ECC 정렬) → 생명/신념 색 구분(arVarDist) 유지(w01 바닥 생명 21.1 vs 신념 43.8). 점수: w01 바닥 .848·공중 .698(예전 아이콘 .48), 영상 안 다른 자리 최고 .59. 미트라 상자·나머지 아이템은 아이콘 그대로(드롭 그림 추가는 SPEC 한 줄). 끄기 `ARX.cfg.airDropSpr=false`. 전체 회귀 세트 b428 41/42 → **b429 42/42, 잘못 기록 0**(w08·h3 미트라 오탐 없음; w03 백옥은 첫 실행에서 상자 감지가 늦어 놓쳐 단독 재실행 통과 — b428에서도 .74 경계값). 결과 `/workspace/reward_live_set/out_b429`. 회귀: test_b429_dropsprite(신규, fixture `tests/fixtures/b429/`) + b428…b410·b358_koair·b333·b293·tracker 공중 계열 통과. t568의 새 영상 y01–y09(7f49788d… 등 9개)는 박스 attachments에 파일이 없어 세트에 못 넣음(받으면 src568 복사·화면 정답 추가·재실행). 사진 `/workspace/reward_report_1114/27~30_*.png`. `dataset.build='b429'`.
- **b428 (t562u–t566u, 2026-11-14)**: 땜질 대신 일반 판별 + 전체 영상 회귀 세트. ① 맵 이름: 줄마다 표(AR_BMAP) 전부와 자모 유사도 → 1등이 다른 보스 2등보다 .25 이상·같은 보스 다른 종류 맵보다 .1 이상 앞서고(꼬리 있으면 ≥.58, 없으면 ≥.62이고 대기 맵만) 다른 규칙이 못 찾을 때 그 맵(`arDetectBMap` near). b425 진힐라 전용 「자모 .75+꼬리」 규칙은 이것으로 대체·삭제. ② 난이도: `arDiffTail` — 줄 끝 조각(꺾쇠·따옴표·:·ㆍ·-·~·공백 뒤 2~5글자)을 그 보스 난이도들과 자모 비교, .6 이상·2등과 .15 차(`arTagDiff`가 못 정할 때). 과거 OCR 1,421줄 전후: 바뀐 72줄(새 맵 42·새 난이도 30), 틀리게 바뀐 줄 0(전부 손으로 확인). ③ 닉: `arNameVote2` 강한 읽기를 음절마다(어느 읽기에서든 각 음절이 받침까지 맞게 1번 이상) — x03~x08 「랑트킹」이 람르킴·랑르킴·람르킹으로만 읽혀 미인식이던 것 해결. 거센소리 짝 판정에서 한글이 똑같은 짝(2터래플·터래플)은 제외(앞 숫자로 가름) → a1·a2·n2·n6 2터래플 해결. 림강몬망→릴캉혼망 오인 방지 유지. ④ 화면 재확인: 1112 영상 h2–h6와 fixture s10 닉은 「터래플」(Lv.289, 첫 글자에 가운데 가로획 = ㄷ 아님). b415의 「더래플」은 잘못 본 것 → test_b375 기대값 수정. n4(듄켈)는 화면에 흑옥 반지상자 드롭이 실제로 있음(11.8초 기록 맞음). ⑤ 전체 회귀 세트 `tools/live_set/`(run_set.py·score.py·truth.json·README, 영상 42개는 박스 `/workspace/reward_live_set/vids`): b427 31/42 → b428 41/42, 잘못 기록 0. 남은 FAIL = w01 생명의 연마석 미인식. ⑥ 연마석 원인(22번 사진): 등록 그림 23%가 반짝이·빛 번짐, 드롭 그림이 아이콘의 ~1.2배(72px 최고), 얇은 판 회전·겹침. 반지상자는 반짝이 4~11%·60px에 딱 맞아 .79~.92. 일반화 시도(몸통만 비교 + 배율 1·1.2)로 .51→.69였지만 w08 미트라 오기록(.78)이 생겨 배포 안 함(diff는 `/workspace/reward_report_1114/b428_world_icon_experiment.diff`). 아이콘 점검: 신념 연마석 69%·생명 23%·미트라 16% 위험, 나머지 대부분 0~3%. 회귀: test_b428_general 신규 + b427…b328·b320 통과, b325·b348·b351은 b427에서도 같은 실패(메소·옛 맵). 사진 `/workspace/reward_report_1114/22~26_*.png`. `dataset.build='b428'`.
- **b427 (t561u, 2026-11-14)**: 새 영상 w01–w09(닉 린벨자, 1366×768 UI 1) 라이브 분석. 카링 w07 「<이지>」가 「<011>␣␣␣잡글」·「:011[:」·「-미1:」·「~미디:」·「<미자:」·「<미>」로 깨져 난이도가 10.32초에야 → 이지 꼬리 인식 넓힘(큰 공백 뒤 잡글 떼기, 여는 기호 : - ~, 둘째 글자 자·다·따, 한 글자는 꺾쇠 둘 다, 꼬리는 이름 비교에서 뗌, 이지 있는 보스만) → 1.40초. 상자 순간 「난이도는 캐릭터 설정」(w02·w03·w05·w06·w07·w08) → 마지막 맵 읽기에 난이도가 없으면 같은 보스 mapSt 난이도 → 6개 전부 「맵 이름」. 과거 OCR 1,421줄: 51줄 바뀜, 전부 카링·벨로나 → 이지. 득템: 백옥 상자 w03·w08 기록 ✅, w01 생명의 연마석 1개 누락(미해결 — 공중 그림이 인벤토리 아이콘과 달라 점수 .47~.51). 사진 `/workspace/reward_report_1114/17_results_b427.png`·`18_items_screen_vs_rec.png`·`19_cause_kaling_easy.png`·`20_fix_b427.png`·`21_summary.png`. `dataset.build='b427'`.
- **b426 (t558u·t559u·t560u, 2026-11-14)**: 칼로스 v03 전투 「격전의 마천루 <노멀>」이 「력전의 마천루」로 읽히면 대기 맵 「마천루」가 포함 일치(1점)로 이겨 상자가 4.0~4.3초에야 → 난이도 꼬리가 있는 줄에서 포함 일치한 짧은 이름이 같은 보스의 더 긴 이름 끝과 같고 긴 이름이 자모 .85 이상이면 긴 이름(전투) → v03 상자 0.26~0.30초(3회). 과거 OCR 1,421줄: 8줄만 바뀜, 전부 칼로스로 더 맞게(대기→전투 4, 대기→보상 4). 득템 조사(새 상시 규칙): 9개 영상 드롭 줄을 프레임 확대로 직접 확인 → 특수 득템은 v02 흑옥의 보스 반지 상자 1개뿐, 라이브 기록도 v02 그것 1건(6.52초, 공중 .78) → 누락·오기록 0, 코드 수정 없음. 사진 `/workspace/reward_report_1114/12_cause_kalos.png`·`13_fix_kalos.png`·`14_live_before_after.png`·`15_items_screen_vs_rec.png`·`16_summary.png`. `dataset.build='b426'`.
- **b425 (t557u, 2026-11-14)**: 8번 영상은 원모님 지시로 완전 제외. t555 남은 2건 + 재실행 중 발견 1건 수정. ① 벨로나 v07 「<이지>」 오독(미디·미지·이1·011·0| 등, 꺾쇠→따옴표)으로 난이도가 14.5초에야 → 줄 끝 꺾쇠·따옴표 뒤 [이미0][지디끼피1l|] 꼴이면 이지(보스에 이지 있을 때만) → 0.79초. ② 듄켈 v04 전투 「을메 기까운 꽂」 → 끝 4글자 가운데 2글자(까운) 정확 + 자모 .7 → 맵 3.06→0.77초. ③ 진힐라 v02 「혹망의 페단 :하드-」(자모 .77)로 실행마다 2.4~7.4초·상자 놓침 → 줄 끝 난이도 꼬리+5글자 이상이면 자모 .75 후보(다른 보스 .65 이상 비슷하면 버림) → 맵 0.77·상자 1.03초. 실제 OCR 줄 1,411개 비교: 43개 바뀜, 전부 같은 보스로 더 맞게. 사진 `/workspace/reward_report_1114/08_cause.png`·`09_fix.png`·`10_results_before_after.png`·`11_summary.png`. `dataset.build='b425'`.
- **b424 (t556u, 2026-11-14)**: 다시 받은 영상 9개(v01·v03–v07·v09·v10, v02는 같은 파일, 8번은 또 없음) 운영 b423 라이브 분석. 모두 닉 zetking, 1376×776→1366×768 UI 1. 화면 확인 보스: v01 최초의 대적자 노멀(의지가 증명된 자리), v03 감시자 칼로스 노멀(카로테 마천루), v04 듄켈 하드(끝에 가까운 곳), v05 더스크 카오스(공허의 눈), v06 가디언 엔젤 슬라임 카오스(고요한 제단), v07 벨로나 이지(솔라툼의 유산), v09 카링 이지(빛을 되찾은 사계), v10 윌 하드(바스러지는 빛). 모두 닉·맵·상자 인식. 느린 것: 같은 보스 전투→보상 맵을 비슷하게 읽은 첫 번째(대적자 「의지가 증명된 파리」 등)의 2번째 확인 읽기가 ocrEvery 3초를 기다려 보상 맵 확정이 늦음 → 확인 읽기만 바로 다음 틱(2번 확인 규칙 유지). v01 6.25→3.83초, v07 6.34→5.36초. 사진 `/workspace/reward_report_1114/04_results_before_after.png`, `05_cause.png`, `06_fix.png`, `07_summary.png`. `dataset.build='b424'`.
- **b423 (t555u, 2026-11-14)**: 새 보상 영상 10개 중 상자에 들어온 v02(zetking·진힐라 하드 욕망의 제단, 1376×776→1366 UI 1)만 분석·수정·배포. 맵 줄 `<하드>`가 `:하드-`로 읽혀 이름이 「하드」가 되던 것 → 끝 난이도 조각을 이름에서 뺌. 라이브 맵 7.57→2.37초, 상자 미인식→2.37초(.958). 나머지 9개는 원모님이 다시 보내면 이어서. 사진 `/workspace/reward_report_1114/01_v02_cause.png`, `02_v02_fix_before_after.png`, `03_summary.png`. `dataset.build='b423'`.
- **b422 (t551u·t552u, 2026-11-14)**: 1920×1080 전용 배율 인식 범위. 사용자 제안대로 그 해상도만의 범위로, 1366 UI를 키운 「기본 비율」(n1–n7 1920 변환, 예전 오인 n1·n3·n5 포함)과 실제 1920 「최적 비율」 픽스처(b415)를 모두 맞게 한다. 원인은 1배 Lv 템플릿이 커진 「Lv」 일부에 맞아 항상 .917–.922 띠에 머무르고, Lv가 흐리면 기본 본점수(.80–.85)가 이 띠에 밀려 최적으로 오인되던 것. 규칙: 1920×1080이고 최적·기본 두 후보가 있을 때만, 1배 ≥.96이면 최적, 아니면 1.406배 ≥.55이면 기본. 1366·1600·2560과 기존 최고점 규칙은 그대로. 라이브(홈페이지와 같은 인식기)로 1920 변환 영상 전체를 돌림 — 전(b421)은 n1·n5가 최적 오인, 후(b422)는 일곱 모두 기본. 닉(2터래플·림강혼망)·맵·상자 인식, n1 상자는 가림누적 .778에서 공식 .804으로, n5는 끝이 대기맵으로 떨어지지 않음. 최적 픽스처는 계속 최적(.991–.999). 검사 test_b422_1920prof 및 b421·b420·b419·b418·b417·b415·b409·b410·b405·b375·b328 통과. 사진 `/workspace/reward_report_1113/16_1920_cause.png`, `17_1920_solution.png`, `18_1920_live_before_after.png`. `dataset.build='b422'`.
- **해상도 점검 (t550u, 2026-11-14, 빌드 b421 유지)**: n1–n7 원본은 모두 ffprobe 1376×776. 라이브 인식기는 창 캡처 규칙(`arGameRect`: 가로 여분 ≤20·세로 ≤64)으로 1366×768, UI 배율 1로 맞추며 이는 의도된 동작이다. 원본 Lv 일치 .32–.41은 10×8 px 자름 때문이고, 같은 장면을 정확히 1366으로 리사이즈하면 .80–.98. 리사이즈 한 장(1366×768·1600×900·1920×1080·2560×1440)에서 1366·1600(기본 추정 s≈1.172)·2560(기본 s=1.875) 프로필은 맞다. 1920은 이 영상이 1366을 키운 「기본 비율」(s=1.406)이 맞는데, n2·n4·n6·n7은 기본(.96)으로 올바르고 n1·n3·n5는 Lv가 약해 기본(.80–.85)이 최적 쪽 고정 점수(~.92)에 밀려 최적(s=1)으로 오인되어 닉 칸이 어긋날 수 있다. 실 1920 최적 픽스처는 최적 .99 / 기본 .87. 맵·상자는 그 프레임에서도 유지. 프로필 규칙은 b415 회귀를 위해 이번엔 바꾸지 않음. 한 장 맵 미인식·상자 문턱 미만은 모든 해상도에 같은 패턴(라이브 다중 읽기로는 잡힌 항목). 사진 `/workspace/reward_report_1113/15_resolution_t550.png`.
- **b421 (t548u·t549u, 2026-11-14)**: n7 닉은 원모님 캐릭터 「림강혼망」(화면 좌하단 Lv.295, `tests/test_tracker34.py`에도 있음)이지 「릴캉혼망」이 아님. 보스는 사이트 표시명 「유피테르」(id `jupiter`), 맵은 기어드락 적막한 용광로 노멀. 올바른 이름으로 b419 라이브 재현 시 4.89초에 이미 확정(OCR 「림강몬망」이 강한 읽기 — 혼의 ㅎ과 몬의 ㅁ이 같은 첫소리 묶음). b420 느슨 투표는 불필요하고, 같은 읽기로 잘못된 이름 「릴캉혼망」을 확정하는 오인이 있어 되돌림(투표 규칙은 b419와 같음). 듄켈 맵 OCR·청록 배경은 그대로. 다른 영상 6개는 화면과 같이 닉 2터래플, 보스는 칼로스 노멀·진힐라 하드·카링 이지·듄켈 하드·윌 하드·슬라임 카오스. Cloudflare Pages(`bossmaple.pages.dev`)의 b420 배포는 Workers API 장애(2026-11-14 00:31 Asia/Seoul~, 「no healthy upstream」 503·「Failed to publish Function」. 공개 장애: Workers API availability)로 세 번(피드 00:20, HANDOFF 00:23, b420 00:33 및 재실행 00:40·00:42) 실패했고, GitHub Pages(`ggoolzip-wq.github.io`)만 00:33 Asia/Seoul에 b420이 반영된 상태였음(우회·키 사용 없음, 기존 `Deploy Cloudflare Pages` 워크플로만 사용). 같은 경로(main 일반 push)로 b421을 배포. `tests/test_b420_reward.py`에 림강혼망 인식·릴캉혼망 오인 방지 회귀. 사진 `/workspace/reward_report_1113/14_n7_name_limgang.png`(12는 잘못된 이름이라 새 파일). `dataset.build='b421'`.
- **b420 (t545u, 2026-11-14)**: 새 영상 7개를 운영 b419로 분석. n1 칼로스 노말·n2 진힐라 하드·n3 칼링 이지·n5 윌 하드·n6 슬라임 카오스는 닉·보상 맵·상자 모두 성공(아이템 자동 기록 0, 점수 문턱 미만). 남은 2건을 최소 수정. ① n4 듄켈 하드: OCR 「메/에/베 가까운 끗/꽃 하드」(곳→끗/꽃, 끝→메/에, 꺾쇠 종종 없음)로 맵이 안 잡혀 상자 검색이 0회. 이름 비교에서만 줄 끝 난이도 단어를 떼고, 끝 4글자가 「가까운」+마지막만 자모 .8(곳↔끗·꽃·꽂)이며 그 꼬리가 표에서 유일하면 인정(t625 확장, 대기 「…앞」도 같음). 「끗 하드」만으로는 맵이 아님(b405 유지). 같은 맵 이름(kind br)이라 전투에서도 상자 검색은 돌아가지만, 공식 .53~.57<.75. 보상 5–14초는 청록 빛줄기, 전투 0–3초는 붉은 구체. 회색 지형 NCC는 보상끼리도 .38, 전투 .44로 겹쳐 미적용이었음. 가운데 띠 청록 픽셀 비율은 보상 .21~.35(v03 .326, v5 .210, n4 가림 .277), 전투 .010~.031, 대기 .07. 문턱 .15, 경로 「배경」. 가림된 보상(5–10초)은 공식 상자 ~.55·발 .38이라 가림누적으로도 안 되고, 청록으로 4.93초에 인정(상자 몸통은 11초에야 보임, 공식 .753). 전투 오탐 0. 끝은 대기 「끝에 가까운 곳 앞」으로 올바름. 11.96초에 흑옥 반지 상자 1건이 기록됨(그 시각 상자를 깨고 아이템이 떨어짐, 아이콘 최고점 .483. 오기록으로 단정하지 않음). ② n7 유피테르 노말: 맵·상자는 이미 성공(0.80초·2.80초). 당시 닉을 「릴캉혼망」으로, 보스를 「주시퍼」로 잘못 적어 느슨 투표를 넣었음. 실제 화면·목록 이름은 「림강혼망」(Lv.295), 보스 표시명은 「유피테르」. 그 이름은 b419에서도 인식되어 완화는 b421에서 되돌림. 벨로나 전투(테네아 신전)는 이번 7개에도 없어 금빛 나무 오탐은 그 맵에서 검증하지 못함(게이트 없이 다른 맵은 기존대로 .41 이하). t538 미수신 3개·t540u 6개는 당시 박스에 파일이 없어 미확인으로 남음. 공식 상자 문턱 .75, 벨로나 나무 .78, 가림누적 백업은 그대로. test_b420 및 b419·b418·b417·b328·b375·b405·b409·b410 통과. `dataset.build='b420'`.
- **b419 (t541u·t543u·t544u, 2026-11-13)**: 벨로나 상자 가림에 대해 상자 하단 누적(b418)·보상 맵 금빛 나무 수관 NCC·문턱만 낮추기를 비교. 나무 수관은 가림 프레임부터 .796~.83(풀리면 .97), 대기·스우 영상4·다른 보스·듄켈 전투는 ≤.41이라 여유가 크고, 맵 인식 직후 1틱으로 충분. 영상3 상자 10.26→1.36초(점수 .805, 경로 「배경」). b418 가림누적(.72 3틱, 1.81초)은 백업으로 유지. 상자 공식 문턱 .75는 그대로. 듄켈은 전투·보상이 같은 맵 이름(「끝에 가까운 곳」, kind br). 저장소 자료는 보상 프레임 `tests/fixtures/b300/v03_0120.jpg`·`b328/v5_dunkel.jpg`, 전투 `b328/v4_fight.jpg`. 한쪽 보상에서 만든 지형 템플릿이 다른 보상 영상 .38, 전투 .44라 문턱을 나누지 못해 미적용. 적용하려면 카메라·이펙트가 다른 듄켈 보상 맵 영상과 전투 영상을 더 주시면 됩니다. 벨로나 전투(테네아 신전) 영상은 저장소에 없음(맵 이름이 달라 게이트되면 안 찾고, 게이트 없이 잰 다른 맵 최고 .41). 영문 zetking(b418) 유지 1.41초. 오기록 0. test_b419·b418·b417·b328 통과. `dataset.build='b419'`.
- **b418 (t539u, 2026-11-13)**: b417에서 남은 2건. ① 벨로나 이지 영상3: 보상 상자가 처음부터 보이지만 캐릭터·파란 이펙트가 몸통을 가려 전체·절반 NCC 가 문턱(.75) 미달(초반 공식 ~.39, 9.5초에야 .84). 하단 30%(발) 점수 ≥.72 가 0.8초 안에 3틱 이어지면 가림 누적으로 인정. 단일 프레임 문턱은 그대로 .75. 상자 10.26→1.81초. 다른 영상(v1·v2·v4)과 스우 화면의 벨로나 발 점수(.63~.69)는 .72 미만이라 오탐 없음. ② 영문 닉네임 zetking: kor 모델이 「26100」으로 읽고, eng 모델은 「zetkina」(g→a 1글자)라 정확 일치 투표에 실패. 「Lv.NNN」 뒤 닉네임만 eng 모델로 읽고, 5글자 이상·1글자 오독·유일·같은 꼴 짝이 없을 때만 투표에 허용. 미인식→1.50초 zetking. 한글 닉 회귀(b375·b409·b417) 유지. 기록 대상 자동 기록 0건·오기록 0. test_b418 및 b417·b405·b409·b410·b375·b380·b403·b328 통과. `dataset.build='b418'`.
- **b417 (t538u, 2026-11-13)**: 보상 맵 영상 4개 분석(수신 7개 중 3개 01M7… 파일 미수신·미확인). ① OCR이 꺾쇠 없이 「솔라톰의유산이지:」처럼 맵 이름에 난이도 단어를 붙여 읽으면 인정(띄어 쓴 「끗 하드」는 b405대로 거부). v2 난이도 공백→0.83초 이지, v3 6.47→0.82초. ② 「2터래플」을 「2러래플」로만 읽음(v1 15초 동안 터 0번) → ㅌ 자리·3글자 이상·ㄹ 읽기·같은 꼴 짝 이름이 없을 때만 거센 읽기 없이 인정. 드딕이→트딕이(ㄷ 읽기)·더래플 오인 방지는 기존 유지. v1 미인식→0.89초, v2 미인식→1.64초, v3 8.10→1.48초. ③ v4 스우 익스트림 「고요해진 함선」은 표상 보상 맵·상자 0.84 감지, 화면은 전투처럼 보임. 맵 표·영문 닉네임 zetking(숫자 오독)은 미수정. 아이템 오기록 0. 기록 대상 자동 기록 4영상 모두 0건(점수 문턱 미만, 누락으로 단정 안 함). v3 상자 지연 ~10초(가림) 미해결. test_b417 및 b405·b409·b410·b375·b380 통과. test_b306 클리어 시간 항목은 수정 전(b416)과 동일 실패(이번 변경과 무관). `dataset.build='b417'`.
- **sunday-watch (2026-11-12)**: 예약 08:30·09:00 KST(`30 23 * * *`, `0 0 * * *`). 실행 시작 시점부터 새 썬데이 글을 찾거나 11:30 KST까지 20초 간격 확인. 11:30 이후 시작이면 1회 확인 후 종료(이미 올라온 글은 그 1회에서 처리). concurrency `sunday-watch`(cancel-in-progress: false) 유지, 직무 제한 210분. 요일 제한 없음(금요일 공지 포함). 교체·OCR 로직 변경 없음. 최악(08:30~11:30 내내, 새 글 없음) 540회 + detail 1회, 기존 피드 약 530회와 합쳐 약 1,071회(개발 키 1,000회를 약간 넘으면 키2, 키 2개분 2,000회 안). 이번 주 글이 이미 있으면 0회.
- **b416 (t498, 2026-11-12)**: 실영상 2–6 라이브 득템 기록 재분석. 2번 벨로나 이지 보상 맵 '솔라툼의 유산'이 제목 등장(4.80초) 뒤 3.23초나 지나 잡히던 원인을 고침(맵 이름 그림 추가, 지역명이 콜론 없이 붙어 읽혀도 맵 이름 접미 인정). 수정 후 지연 0.21초. 기록 대상 아이템은 다섯 영상 모두 화면에 없었고 기록 0건(누락 아님). 5번 대기 맵·6번 바스러지는 빛(br)은 실제 맵이라 이번에 바꾸지 않음. `dataset.build='b416'`.
- **b415 (t495u, 2026-11-12)**: 1920 최적 비율 상태바에서 예전 Lv 템플릿이 기본 비율로 오인하던 문제를 현재 상태바 템플릿(AR_LVTPL2)을 더하고 두 점수 중 큰 값을 쓰게 고쳐, 닉네임 칸을 b=56·h=38(1080p에서 y=1024–1062)로 넓힘. `dataset.build='b415'`. 상세는 아래 ## b415.
- **b414 (t494u, 2026-11-12)**: 처치일 보정(되짚기·schedStamp)이 끝나기 전에 동기화 완료가 뜨던 것을, 보정이 끝난 뒤에만 lastSync·서버 반영·완료 표시·최종 렌더를 하게 함. 일별 조회 실패 시 다음 동기화에서 다시 시도. `dataset.build='b414'`. 상세는 아래 ## b414.

- **b413 (t492, 2026-11-12)**: 주간 보스 처치를 동기화한 날이 아니라 잡은 날로 귀속. 넥슨 스케줄러 API에 처치 시각 필드가 없어, date 파라미터로 처음 complete_flag 가 켜진 날을 찾음. 목 리셋 뒤 늦은 동기화는 지난주 기록·캘린더에만 넣고 이번 주에는 넣지 않음. 날짜가 없던 지난주 처치는 합계는 그대로 두고 날짜만 채움. 주간 기록에 perChar.wats 저장. 월간·아이템 판매 로직 변경 없음.
- **b412 (t489, 2026-11-12)**: 캘린더에서 오늘·미래 날짜에 파티 보스 일정이 있으면 빨간 테두리. 원인은 b399 CSS(`.calgrid .calc:not(.today):not(.sel)`·`.calgrid .calc.today`)가 기존 `.cbB` 선홍 테두리를 더 높은 특이도로 덮어쓴 것. 지난 날짜는 강조 없음(b382 유지). 메모 초록 테두리도 같은 덮어쓰기로 깨져 있어 함께 복구. JS·일정 저장 변경 없음.
- **b410**: 새 보상 영상 11개(t693, 캐릭터 브레이빗아웃) 분석. ① 데미안 하드 보상 맵에서 배너 아래 붉은 불씨를 안대로 오기록(.716)→배너 순간 감시의 안대만 .8. ② 닉네임 끝 "웃"을 OCR 이 못·옷(ㅗ)으로 읽어 최대 4.2초→받침 같은 ㅜ↔ㅗ 를 같은 모음으로(같은 꼴 짝 이름 없을 때만): p16 4.23→1.46, p13 1.71→0.47. ③ 첫 화면이 흰/검은 화면이면 UI 배율 재확인이 3초 뒤→못 찾으면 처음 10초는 0.5초마다(p22 닉네임 4.09→2.36). ④ 접힌 미니맵(한 줄 제목) 칼링 이지 그림 1장 추가(20장).
- **b409**: 새 보상 영상 11개(t692, 1920 기본 비율 s=1.406) 분석. ① 닉네임 콜더쇼츠가 OCR에서 골/폴/갈로 읽혀 ㅋ 거센소리 규칙에 막힘(p10 4.9초)→ㅋ/ㄱ 같은 길이 다른 후보가 없을 때만 허용(0.04초). ② 실제 화면 자르기 기준 맵 이름 그림 4장 추가(15→19, 의지가 증명된 자리 이지·고요해진 함선 하드·카로테 마천루 이지·악몽의 시계탑 하드). ③ OCR 실행 중·근접(≥.80) 불일치 때 그림 대조만 0.2초 간격 재시도. p04 맵 4.41→2.52초·상자 4.41→3.15초. p05 상자 가려짐·p01 밝은 배경은 미해결(OCR로 확정).
- **b408**: 에픽빔 닉네임 초상화를 실제 넥슨 캐릭터 그림(300×300) 기준으로 다시 맞춤(얼굴 중심 원본 142,158 의 60px 창 → 24px 원). b407 의 96px 가정은 틀렸음.
- **b407**: 모바일(≤768px) 이번 주 보스 외 탭에서는 캐릭터 목록 숨김(탭 내용이 바로 위). 에픽빔 닉네임 초상화가 빈 칸이던 것 수정(독식 초상화와 같은 얼굴 영역). 컴퓨터는 에픽빔 초상화 외 그대로.
- **b406**: 모바일(폭 768px 이하)만 정렬 정리. 컴퓨터 화면은 그대로(1440px 수정 전·후 픽셀 차이 0). 모바일에서는 득템 자동 기록 탭이 안 보이고, 그 탭이면 이번 주 보스로 돌아감.
- **b405**: 새 보상 영상12개 분석. m05 밝은 배경으로 맵 제목 행이 사라져 상자 누락→전체 분리 실패 때만 좁은 제목 재분리, .95 그림+실제 난도OCR 독립확인: 맵9.433→.591초, 상자 미검출→3.291초. m09 안대는 암전/붉은 배경 오탐이었음(실제 입력 확인)→안대만 세부 윤곽55% 확인, 매칭/오등록0. m07 백옥 F287/9.500367초. m12 HUD가 글자를 가리는 지연은 미해결. 지정4개 회귀·기존3반지 유지. UI/상자/기존 문턱 불변.
- **b404**: 검수한 맵 이름 사진15장 추가(11종, 총24장). 새 그림NCC≥.90, KMS389 유사 이름4쌍은 기존/새/학습 그림 모두≥.95, 다른 이름과 차≥.05. OCR fallback·난도 독립확인·공용맵 상자 게이트 유지. 요청7개만 회귀, 백옥2/흑옥1 유지·새 오기록0. 14상자 기존 간헐 누락은 미해결. 새 영상마다 라이브 분석·템플릿/원인 보강·이미지 보고 상시 규칙 추가.
- **b403**: 09 검마 상자 지연7.587→0.701초. 상단 안내판+하단 캐릭터가 기존 전체/4방향 절반까지 가림(시작 원본 기존최고.669<.750). 검마만 중앙 띠.90+같은 위치 전체.60 동시 확인, 기존 문턱/다른 보스 그대로. 5개만 재생, 3반지 유지·오기록0, 14상자 이번 누락(감시는306회 유지). 음성4장 새경로0·Worker동일.
- **b402**: 09 추가 분석(총17개, 15만 미수신). 닉네임 뒤 +30 여백의 배경 오독을 3회 중1회 끝 여백0 대안으로 해결(정확한 이름 투표 그대로): 09 22.535→1.315초. 보상 전용(r) 맵 확정 즉시 감시·래치, 상자는 보조 확인, 시간/못 읽음으로 감시 중단 안 함. 다른 동일 맵 이름 연속2회 확인으로 해제. br/wr 공용 맵은 상자 구분 유지. 14·02·08·16 확인, 상자 점수/감시 조건 설명은 b402 항목.
- **b401**: 받은 보상 영상16개 전후 인식 재생. 검마 같은 보상 맵에서 상태 소실6→0회, 상자 재확정6→1회. 존재하지 않는 공간 b→br 및 연결 중 보스 없으면 후보0. 02/08백옥·16흑옥 인식/결과 선택 대기 유지. 13상자 가림 누락·14간헐 누락 미해결(성공으로 보고 금지). 09/15 미수신.
- **b400**: 캘린더 날짜 상세의 메모·파티 일정을 날짜/총수익 바로 아래, 결정석·아이템 요약보다 위로 이동.
- **b399**: 캘린더 전체(월 이동·3칸 합산 요약·요일·동일 크기 날짜 칸·작은 메모/일정 표식·월 전체 기록) 정렬 재정리. 결정석은 날짜 상세도 합산값만. 계산/저장/일정 기능 유지. 영상 분석은 사용자 취소(t336)로 중단, 인식 코드 변경 없음.
- **b398**: 캘린더 날짜 상세를 날짜/총수익→결정석·아이템 구분→캐릭터 합계 접기→메모·일정 순으로 정리. 금액 우측 정렬, 중복 칩 제거. 계산·기록·월 전체·메모 기능 유지.
- **b397**: 자동 기록 연결 안내는 홈페이지 인라인, 홈페이지의 캐릭터 정보·보상 맵·라이브 미리보기 제거. 맨 아래 메이플 연결/연결 해제. 기존 화면 공유·분석·PIP 동작 유지.
- **b396**: 축하 메시지 에픽빔은 원본 GIF 7번째(#6) 최고 평균 밝기 프레임의 716×428 무손실 PNG로 고정. 빔 전용 캔버스 반복·16장 디코드/굽기 제거. 감지 템플릿 변경 없음.
- **b395**: 보스 드롭 표 반지 상자 결과 선택 후에도 파티 블빵승리·패배·분배·독식 선택. 독식 전액, 4개 버튼 폭·높이·아이콘 열·문자 시작선 정렬.
- **b394**: 2인 이상 드롭 선택에 캐릭터 얼굴 초상화 독식 버튼 추가. 1인 수익 창 그대로, 수익은 전액(파티 나눔 없음).
- **b393**: 단일 클립 삭제(b392) 철회. 화면 이름은 **이번 주 에픽빔**. 매주 목요일 00:00 KST 기준 이전 클립은 전 계정 R2·D1 및 이 버전을 연 PC의 IndexedDB에서 영구 폐기. 현재 주 영상은 보존. 사이트는 main 일반 push로 배포. Worker는 b393 실제 배포 완료: ad0a789e-bfa6-4e3f-bad0-07d647b84e8a, D1·R2 바인딩 및 매분 cron 확인(2026-11-08 01:58 KST). 사이트 공개 build 확인 결과는 최종 작업 보고 참조.
- **에픽빔 감지 기준(b391)**: 사용자 첨부 GIF(716×428, 16프레임×60ms, sha256 750a98d11c713df9ea130f09edb4df36b04b482e4f14bfeeee5b00c743bc5f35, 보관 /workspace/epic_motion_reference/epic_beam_user.gif) 의 앞(#≤5)→정점(#4~8)→쇠퇴(#≥9) 진행이 보일 때만 저장. 720p 30fps VP9, 앞 1초·뒤 3초, 120프레임, 보상 맵 게이트·OCR·PIP 그대로. 계정 6개(11/7 18:57 KST 목록) 오프라인: 양성 2(ec1793879339857·ec1793873647774 찬란한 흉성 노말) 감지, 음성 4 미감지 — 전체 저장 재현은 보상 맵 게이트 '모의'. 한계: 양성 실례 같은 보스 2개뿐, 축소(0.7배 24/40)·2배속·드문 관측·프레임 누락 시 놓칠 수 있음, 세 장 정지 순서 제시·무작위 섞기 일부(8/40) 통과, 오탐 0/정확도 100% 아님.
- **CPU(b389)**: 일부 작업 Worker 이동은 배포됐지만 총 CPU 감소·원모님 PC 렉 개선은 입증 안 됨(측정 한계 b389 항목 참고).
- **원본 추출(WzComparerR2 등)**: 사용자 취소(t476) — 재개 금지, 게임 PC 원본 복사 0건.
- **5000명 용량 답변(11/8)**: 코드상 개인 총량 제한 없음(클립당 ≤2MB, 하루 300·분당 30 업로드). 실측 WebM 평균 ≈0.79MB(0.73~0.84MB, maxBytes 800000 은 강제 상한 아님). R2 무료 10GB-month 를 5000명 균등 → 1인 2MB ≈ 약 2개(유료 시 초과분 $0.015/GB-month, 무료량은 물리 상한 아님). Workers 무료 10만 요청/일(전체 기능 공유)이 더 먼저 한계일 수 있음. D1 무료 5GB·쓰기 10만행/일. 실제 요금제·현재 사용량은 미확인(무료 가정). 출처: developers.cloudflare.com/r2/pricing, /d1/platform/pricing, /workers/platform/limits.
- **Grok Bot 예약(부모 전달 권위 상태, 2026-11-07 19:34 KST 시점)**: ① '썬데이메이플 칸 확인' enabled, 매주 목·금 10:00 Asia/Seoul(automation-1791559100163), 마지막 실행 11/6 10:00:52 KST 성공. ② '메보기 검색 노출 확인' enabled, 11/9 10:00 전후 15분 Asia/Seoul 1회(automation-1792412128359), 아직 실행 없음. 예약 자체는 변경하지 않음. 이와 별도로 저장소 cron: GitHub Actions update-feed(5분마다), update-prices(매일 19:00 KST), sunday-watch(08:30·09:00 KST, 시작 시점~11:30), Worker cron(매 1분 라이브 감지).
- **작업 트리·보존**: /workspace/ggoolzip-site(HEAD 85c3464, 미커밋 9개 = b387 원본 작업 — 건드리지 말 것), /workspace/epic_motion_release(b391 배포 완료), /workspace/epic_delete_release(중단된 b390 — 수정 금지, 읽기만), /workspace/epic_delete_b392(현재 b392 후보). 원본 6클립 /workspace/epic_review(sha 목록 /workspace/live_opt_release_result/epic_originals_sha.txt), 최신 목록 /workspace/epic_motion_reference/account/manifest_latest.json. 증거: /workspace/epic_motion_reference/(GIF 분석·eval·deploy), /workspace/epic_cleanup/(삭제 API·로그 logs_b392).


## b405 (t374u) 새 보상 맵 12개 실측 · 좁은 제목/안대 오탐 최소 수정
- 배포 확인: 코드5a5d0c1 정상 main push, 2026-11-08 16:49 KST https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ 모두 b405·제목 복구·안대55% 게이트 실제 응답 확인. 최종 회귀 상자시간 기존09 .600600초/02 15.214084초/08 1.621910초/16 .642787초, 3반지 유지·pageerror0.
- 원본 /workspace/reward_videos3/m01–m12.mp4 모두 수신(재전송3/9/10/11은 부모가 지정한 파일 번호 순서). 공개 b404 HTML을 내려 byte SHA 동일 확인 후 해당 파일을 replay.py --html로 12개 1배속 재생. 등록명은 원본 상태바 확대 확인한 별이꾸는바다. 처음 옛 등록목록으로 시작한 중간 시험은 폐기하고 b404_batch3_valid만 기준으로 사용(제품 닉네임 오류로 세지 않음). 캐릭터/보스/난도 강제 주입 없음, 새 브라우저 문맥·HTTPS 요청 차단으로 외부 계정/수익 저장 없음. 보상 감시·로컬 자동 목록은 실제 함수 관측, 아이템 내용/수익 임의 선택 없음.
- m01 진힐라 하드,02 세렌 하드,03 스우 하드,04 대적자 이지,05 듄켈 하드,06 더스크 카오스,07 칼로스 이지,08 윌 하드,09 데미안 하드,10 슬라임 카오스,11 검마 하드,12 카링 이지. 12개 이름·맵·난도 최종 정답 도달. 기준 m05는 맵 해석만9.433초, 상자/기록 보스 미확정. m07 백옥 첫 실제 매칭 입력 콜백 9.500367초/F287, 원본 프레임과 반환 영역에 실제 반지 상자 확인. 다른 일반 드롭과 기록 대상은 구분.
- m05 구체 원인: 원본2초 프레임의 고정 맵 크롭(실제 제목보다 넓음) 오른쪽 밝은 달·하늘 때문에 행이 세로로 이어짐→8~24px 제목 밴드0개. 같은 제목을 왼쪽200(정규화좌표)만 재분리하면 기존 그림0.994707로 맞음(새 그림 부족 아님). 넓은 OCR은 단추/배경까지 읽으며 9.433초 전 이름을 해석 못함→상자 검사 첫9.495초, 이미3~7초에 보였다 파괴된 상자 놓침. 닉네임 대기·상자 문턱 원인 아님.
- 수정1: 기존 arMapTplBands 전체 분리가 실패한 경우에만 왼쪽200px 추가 분리. 기존 NCC/경쟁차/.95 유사 이름 규칙 그대로. 좁은 줄에서 .95 이상 그림이 확인됐고 난도 없을 때, 같은 실제 제목 줄만 OCR. OCR의 정확한 <이지/노멀/노말/하드/카오스/익스트림> 태그+해당 보스 허용 난도+같은 보스 맵 문맥을 독립 확인, 이후 template label의 난도는 여전히 tplNoDiff로 무시하고 기존 맵/상자 게이트로 처리. <미지> 같은 불확실 태그는 이 새 경로에서 승격 안 함. 그림 라벨을 복사해 난도를 채운 것 아님.
- m05 수정 후: 맵.591133초/F20, 실제 난도OCR.776092초, 상자3.291초/F101(기록 상태3.299초). 기존 듄켈 상자 그림·.75 그대로. 중복 새 이름/상자 템플릿은 넣지 않음: 기존24장/상자19개로 해결, 가린 글자/캐릭터를 이름·상자 그림으로 새 학습하지 않음.
- m09 구체 원인: 기준 첫 안대 후보16.352760초/F492, NCC.753994/SAD28.5지만 원본은 암전. 별도 관측 observe_proof.js로 실제 매처 비트맵 확보: 추가 실행 배너9.873~11.818초의 흐린 붉은 배경5개(.7007~.7496), 암전 바닥16.386초1개(.753994), 모두 실제 안대 모양 아님. NCC가 밝기/대비 정규화하여 저정보 배경/압축 잔상을 모양처럼 통과시키는 오탐. 안대를 실제 획득했다고 보고하지 말 것.
- 수정2: eye(마력이 깃든 안대)만 현재 변환된 템플릿의 불투명 마스크 안 이웃 픽셀 변화량을 비교, 실제 모양 대비55% 이상·20점 이상이어야 기존 NCC 통과 가능. 다른 아이템/문턱/SAD/보스/난도/상자/타이머/PIP/정렬/UI 미변경. Worker와 동기 경로 같은 arEyeDetail 함수. 실제 안대 아이콘 크기2×회전4×밝기3=24개 합성 양성 보존, 실전 안대 양성 영상 검증을 했다는 뜻 아님. 중간50% 후보보다 최종55%가 더 엄격함.
- 필수 검사: tests/test_b405_map_band.py(밝은 배경 분리·정상/흰 화면 안전, .95 및 정확 독립OCR 태그/그림난도무시/공용맵 상자필수),test_b405_eye.py(개인정보 없는 오탐 영역6개 전부 거부·실제 아이콘 변형24개 보존),b404_maps/b402_reward/b403_box PASS. 원본12장 정적 A/B는 m05만 기존없음→올바른 이름 추가, 잘못된 이름0; m10/11 좁은 분리로도 매칭없음. 나머지 판정 같음. 증거 batch3_static.json.
- 영향 영상만 추가 재생: m05/m12(b405_final),m09 최종55%(b405_release): m09 매칭/로컬 오등록0. 요청한 기존09/02/08/16만 최종55% b405_reg_release 재생: 09 없음·02/08백옥·16흑옥 자동목록/결과선택대기 유지, pageerror0/새 오기록0. 중간 후보 실행은 측정 과정일 뿐 최종 결과는 위 폴더만 사용. 비교번호는 신규m09와 기존09를 혼동하지 말 것.
- 남은 한계: m12 시작의 650/인장 HUD가 실제 맵 글자를 가려 보스맵13.627초·난도14.525초로 늦음. 안전하게 보이지 않는 글자 추측 안 함. 전투 시작/맵 이동 대기 시간 전체를 인식 지연이라고 하지 말 것. br/wr 공용 맵 이름 확인은 실제 보상 입장 확정과 다름. 메소 잔액 창 미노출, 검증 불가를0메소로 바꾸지 않음.
- 재현/상세: /workspace/maple-boss-tracker/reward_analysis/{batch3_index.md,batch3_measured.json,batch3_regression.json,batch3_static.json,batch3_report.py,observe_proof.js}, b404_batch3_valid/b405_final/b405_release/b405_reg_release. 사진8장: deliver3/00_summary.png→01_m01_m02→02_m03_m04→03_m05_m06→04_m07_m08→05_m09_m10→06_m11_m12→07_causes_and_fixes.png. 초×명목fps가 아니라 실제 PTS 순번 사용. 입력 콜백 PTS와 실제 비트맵의 프레임 차이를 숨기지 않음. Worker 서비스 코드 변경 없어 wrangler 불필요.

## b404 (t371u) 새 영상 맵 이름 그림 15장 배포 · 유사 이름 안전 검사
- 배포 확인: 코드 커밋 91f7c3f 정상 main push, 2026-11-08 16:00 KST 공개 https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ 둘 다 b404·추가 템플릿·유사이름 가드 확인. 한국어 결과 그림: /workspace/maple-boss-tracker/reward_analysis/deliver2/10_b404_map_release.png.
- src/maptemplates.json: 구17+신13 영상에서 실제 글자 줄만 검수한 15장/11종 이름 추가(기존9장+15장=24장). 출처·시제품: /workspace/maple-boss-tracker/reward_analysis/map_proto/{selected.json,training_sources.json,index.md}. 게임 원본 맵 이름 PNG를 구한 것으로 오인해 설명하지 말 것. 공개 KMS389 String.wz 파생 문자열은 별도 조사 자료.
- KMS389 수집301개 맵ID/39종 이름의 공백 제외 Levenshtein1~2 전수 대조: 4쌍(서로 다른 보스 쌍0). 공허의눈↔공허의눈앞(1), 욕망의제단↔욕망의제단입구(2), 끝에가까운곳↔끝에가까운곳앞(1), 어둠의신전↔어둠의왕좌(2). 입구/앞 유무는 전투/보상과 대기를 바꿀 수 있어 기존·추가·사용자학습 그림에 모두 .95 적용, 그 밖의 새 그림 .90/기존 .80, 경쟁 이름 점수차 .05 유지. 어둠 신전/왕좌 사진은 현재 없지만 추가될 때도 같은 .95 규칙. 증거 map_proto/near_names.json.
- arMapTplLoad/Match에 추가 데이터·문턱 분리만 적용. arMapWatch의 b380 난도는 OCR/runDiff로 독립확인, 공용 br/wr 맵은 상자 필수, 보상 전용r의 기존 b402 규칙·알 수 없는 난도 후보0·OCR fallback·닉네임·아이템·상자·PIP/연결·UI는 변경 없음. 그림만으로 기존에 막던 보스/보상 확정을 우회하지 않음. Worker API 변경 없어 wrangler 불필요.
- 필수 검사: tests/test_b404_maps.py(15장 빌드/로드, .90/.95 미달 거부, 경쟁점수차, 공용맵 그림만으로 보스확정 금지, 그림 난도 무시/미확정 후보0), test_b402_reward.py, test_b403_box.py PASS. 요청한7개만 실제 b404 코드 1배속 재생: 09/14/02/08/16/n05/n13. 7개 모두 닉네임·보스맵·난도 정답 도달/pageerror0. 02/08 백옥·16 흑옥 매칭/로컬 세션 자동목록 유지(수익 임의 선택 없음), 나머지4개 대상 매칭0·새 오기록0. 14상자는 이번에도 미검출: 기존 가림/검사 위상 한계이며 이 버전에서 고쳤다고 주장하지 말 것. n05 맵 일시 소실·n13 가림/느린 맵 인식도 미해결.
- 실측 JSON: /workspace/maple-boss-tracker/reward_analysis/b404_summary.json, b404_new/*.json, b404_old/*.json. 이번 배포는 사용자 지시에 따라 템플릿 적용 범위를 늘린 것으로, 이전 시제품의 단회 OCR 시간차를 순수 성능향상율로 주장하지 않음.
- 상시 규칙: 새 보상 영상은 현행 라이브 분석→검증된 맵/상자 그림 보강·원인수정→관련 회귀검사→이미지 보고. 정렬/필수 변경·테스트만 빠르게 규칙 유지.

## b403 (t356u) 09 검마 상자 시작부터 보이는데 늦던 문제
- b402 실제 처리 시각/점수 전부: 0.567233/.644863,1.368033/.663871,2.068733/.699935,2.769433/.699016,3.470133/.660963,4.170833/.650429,4.871533/.652402,5.538867/.677385,6.239567/.713440,6.940267/.838070. 첫9회 문턱.750 미달, 마지막 결과7.587321초. 닉네임1.315초보다 앞선0.567초부터 검사했으므로 닉네임 대기 아님. 지도 약0.525초 확정 뒤 검사 시작은 정상 게이트. 검색 범위(검마 상단 확장)/배율도 이미 맞음.
- 원인 원본 확인: 상단 안내판과 하단 캐릭터가 전체·위/아래/좌/우 반쪽 모두를 오염. 시작F1 원본 전체.628726, 기존반쪽최고.768635-.1=.668635. 중앙30~60% 띠는.943009로 일치. 6.940초 원본은 안내판 사라짐→기존 위쪽 절반.939349-.1=.839349로 통과. 임계값을 내려야 하는 문제가 아니라 기존 4개 가림 회피 영역이 모두 가려진 문제. 전체/반쪽4개를 계산하느라 실제 각 검사 약605~723ms, 100ms 시계여도 busy 동안 생략→약0.7초 간격인 부수 지연도 확인.
- 최소 수정: 검마 전용 중앙 띠 NCC>=.90 + 같은 좌표 전체 모양>=.60 동시 확인. 중앙 점수-.15를 기존.75와 비교(다른 부분.85보다 엄격). 새 검사 통과하면 비싼 기존5개 검색 생략. 미통과면 기존 전체/반쪽 경로 그대로. 맵/대상 보스 게이트·배율·검색범위·기존 문턱·타 보스·보상 래치·템플릿·UI 변경 없음. Worker와 동기 경로 같은 함수 사용.
- 실제 b403 09: 첫 입력0.533867초, 점수.774401(중앙 원점수.924401),143.6ms 계산,0.700515초 상자 확정. 감시 시작을 닉네임까지 기다리지 않으며 기존 보류/정확한 캐릭터 투표 유지. 기록 대상 매칭/오기록0.
- 요청한5개만 재생: 상자시간 b402→b403 09 7.587321→.700515,14 7.428580→미검출,02 15.083307→15.033914,08 1.708088→1.732106,16 .495466→.500645. 14는 기존 가림/검사 위상 의존이 남아 이번엔 누락, 성공으로 포장 금지. 검마 전용 변경이며14 매처/문턱/주기 변경 없음. 14 보상 감시는306회 유지, 상자 여부로 감시가 꺼지는 문제는 재발 안 함. 02/08백옥·16흑옥 자동목록/결과대기3건 유지(수익 임의 선택 안 함),5개 pageerror0·새 오기록0. 시간 변동을 일반적인 속도향상율로 주장하지 않음.
- 시작+기존 검사시각 원본11장 재검사, 새 경로0.778~.838(모두 첫 검사부터 가능), 음성4장(09상자 사라진 끝/02시작/14시작/16끝)은 새 경로 통과0. 15장 Worker/동기 점수 차이0. 이는 그 장면들 실측일 뿐 모든 실전 오탐0 보장 아님. tests/test_b403_box.py(중앙 .90 미달 거부/같은 위치 전체 .60 미달 거부),test_b402_reward.py PASS, build·diff 검사.
- 증거/재현: /workspace/maple-boss-tracker/reward_analysis/box09_parts_diagnosis.json·box09_safety.json·b403_comparison.json·b403/*.json. 그림 deliver/11_box_delay_fix.png(실제 상자시간 + 동일 원본11장 정지 점수 그래프). 콜백 PTS와 draw 비트맵 PTS 차이가 있어 정지 점수와 실제재생 점수를 혼용 금지. 모든 영상 전수프레임을 검사했다고 주장하지 말 것. Worker 서비스 변경 없어 wrangler 불필요.

## b402 (t352u·t353u·t354u·t355u) 09 추가 분석 · 보상 맵 지속 감시
- 현행 공개 b401 HTML과 로컬 index SHA 동일 확인 후 09·02·08·16 재생. 09 원본은 브레이크드루/검은 마법사/하드. b401 닉네임22.535294초, 보스·난도·맵0.506433초, 상자7.466981초. 기록 대상 매칭0, 잔액 창 미노출로 메소 정확도 검증 불가.
- 닉네임 원인: arNameHp 글자 끝 +30 여백의 밝은 돌 배경이 가짜 '빼' 등 접미사로 붙어 정확한 이름 투표가 지연됨. 동일 원본 PNG에서 margin30='브레이크드루빼', margin0='브레이크드루' 확인. 3번 중1회는 margin0, 나머지2회는 기존30 유지(밝은 배경 위 실제 마지막 글자 보존 목적). 이름 유사도/투표 기준 완화 없음. 수정 후09 닉네임1.314870초, 맵/보스/난도0.524695초, 상자7.587321초(입력6.940267초). 아이템 매칭0은 그대로, 억지 성공/수익 기록 안 함.
- 14 구체적 원인: 기존 실패 실행도 mapSt는 adversary/r/easy 유지, rew=false·watched=0. 감시가 켜졌다 꺼진 것이 아니라 '상자 통과 후에만 감시 시작' 조건 때문에 아예 시작되지 않음. b400/b401 상자 템플릿·NCC·부분 매처 소스 SHA 완전 동일. 당시 음성 상자 점수/입력 프레임은 저장하지 않았으므로 원래 실패 실행의 정확한 검사 프레임을 사후 확정할 수는 없음. 추가 A/B 관측에서 b400 입력콜백5.086500초/F155 점수.775435→5.374994초 통과, b401은5.216500/F159 .661327 미달, 7.304300에서.758248→7.452577초 통과. 작업250~280ms 동안 busy로 건너뛰므로 명목100ms와 달리 검사 간격 약0.3~0.5초, 서로 다른 스킬/가림 프레임 샘플. 동일 원본 정지 F155는 구·현행 모두.798340357, F159 모두.673428779. 콜백 PTS는 실제 draw 픽셀 PTS와 차이가 있어 정지 점수와 라이브 점수를 혼용 금지. b401이 일관되게 타이밍을 늦춘다고 주장하지 않음(추가 b401 재생에서는 통과).
- t354 규칙: 명확한 보상 전용(kind r, sc>=.8) 맵에서 rew/rwl/보스 활성화, 상자 여부와 독립해 유지. 상자는 계속 보조 검사. br/wr(전투·대기와 같은 이름)은 맵만으로 보상 맵 확정 불가하므로 기존 상자 확인 유지. 새 mapOnly 래치에서 난도 확정 전에는 기본/확장 후보 모두0(초반 템플릿의 난도미상에서 하드 전용 아이콘 후보를 만들지 않음). 캐릭터 미확정은 기존 보류 규칙 유지.
- 보상 맵8초 유효기간 및 못 읽음3초 종료 제거. 래치 중 잡음/해시변화/맵 OCR2회 실패가 det를 지우지 않도록 보호. 다른 맵 이름은 같은 다른 이름을 연속2회 확인한 때만 래치/오래된mapSt·상자·보류를 함께 지움. 빈/짧은 읽기·서로 다른 잡음은 해제하지 않음. 스트림 종료·직접 연결해제는 세션 종료로 유지. 상자180초/전투맥락60초는 아직 보상 래치가 없는 경우의 기존 안전 범위만(확정 보상 감시에는 미적용). 처리중 busy·프레임 변화/속도 제한·250ms fallback·아이템 문턱/난도/중복 검사 등은 개별 처리를 생략할 수 있지만 래치를 끄지 않음.
- 최종 재생은 요청대로09·14·02·08·16만. 09는 b402_final(뒤의 mapOnly 난도 안전 조건은 br 검마에 적용되지 않음), 나머지 b402_verified. 14는0.163700초부터 감시 유지, 상자7.428580초까지 기다리지 않음, watched309·매칭0. 02/08백옥·16흑옥 자동 목록/결과 대기 유지, 실제 내용/수익 임의 확정 안 함. tests/test_b402_reward.py·test_b401_reward.py PASS, build·diff 검사. Worker/UI·정렬·에픽빔 템플릿 변경 없음.
- 원시 결과·추가 점수 관측 trace14_b400/trace14_b401, 동일 이미지 concrete_diagnosis.json,14_source_proof.json, 재현 스크립트는 /workspace/maple-boss-tracker/reward_analysis/. deliver/09_video_09.png·10_video_14_cause.png·00_summary.png. 상세 followup_09_14.md 참조. 13 기존 상자 가림 누락은 별개로 미해결, 새 전용 맵 감시 규칙의13 효과는 재생하지 않았으므로 주장 금지.

## b401 (t334u·t345u) 보상 영상16개 실측 · 검마 보상 판정 안정화
- /workspace/reward_videos/01–08·10–14·16–18 총16개를 b399 동일 인식 로직(b400은 UI 변경만)으로 1배속 순차 재생, 수정 후16개 전체 재생. 새 컨텍스트, 실제 닉네임4개 등록 대조, 캐릭터/보스/난이도 강제 지정 없음. OCR 모델 준비 후 시작, 직접 video 테스트 입력으로 처리 프레임 PTS 관측. 실제 OS 화면 공유/녹화 작업자 성능 검증은 아님. 09/15는 미수신으로 미측정.
- 검마 '존재하지 않는 공간'은 전투/보상 공용인데 AR_BMAP에 b만 있어 rwl.names에 빠지고 같은 맵에서 래치가 반복 해제됨. br로 수정. 연결 중 현재 보스가 없으면 arCandidates0은 빈 배열(기존은 활성 캐릭터의 모든 보스를 훑어 이동 후 배경 유사 후보가 나옴).
- 01 실측: 보상 상태 소실6회→실제 이탈 전0회, 상자 확정6회→1회. 최초상자1.007→1.212초(속도 향상 주장 아님), 수정 후43.057초 실제 이탈까지 보상 상태 유지. 이동 뒤 붉은 배경의 안대 유사 후보1→0, 실제 오기록 전후0.
- 첫 기록 대상 입력(수정 후): 02백옥20.341767초/F604(전21.194600/F629), 08백옥9.662167/F292(전동일), 16흑옥5.006833/F152(전4.903200/F149). 3건 모두 자동 목록/반지 결과 선택 단계로 연결됨. 상자 내용·수익은 임의 선택/최종 저장하지 않음. 일반 시간 차이는 OCR/샘플링 변동도 있어 속도개선 효과로 주장하지 않음. 원시 saved 필드는 runRec 목록 증가이지 영구 저장 증거 아님.
- 한계/미해결: 13상자 오른쪽이 캐릭터·스킬에 가려 누락. 5.0–9.4초 원본23장 비교 최고0.729347(F194,6.393267초)<0.750. 14는 기준5.244초 확인했으나 수정 후 전체 재생/추가1회에서 누락(밝은 소환수/이펙트 가림·샘플링 의존 의심, 완전한 원인 해결은 아님). 문턱 하향/가짜 성공처리 안 함. 모든 회귀 정상/누락 해결/정확도100%라고 보고하지 말 것. 닉네임06/08은 배경과 붙어 오독하며 정확한 이름 투표를 기다리느라3초대, 영상17은 초기 흰 섬광. 잔액 창 미노출→메소 정확도 검증 불가(관측why=closed). 12의 후반 스우 코어 입구 인식은 실제 이동으로 오인식 아님.
- tests/test_b401_reward.py PASS(검마 이름+잡음 래치 유지/무관 맵2회 해제/보스 없는 라이브 후보0). 16개 전후 원시 결과 pageerror0, 인식된 기록 대상3개 유지. 재현 도구 prepare.py·replay.py·observe.js·report.py와 원시 JSON, 실제 디코드PTS(가변 프레임이므로 초×표시fps 금지)는 /workspace/maple-boss-tracker/reward_analysis/. 사진10장 전송 순서 send_order.json, 상세 index.md. 선택23장 정확한 이미지 기반 box13_exact.json만 진단값으로 사용(초기 paused-video box_diagnosis.json은 프레임 갱신 안 된 값이라 사용 금지).
- 시험 초기02 등록명을 레초라이드로 오기입했다가 원본 확인 후 레츠라이드로 고쳐 기준 재실행. 제품 오류/수정 효과로 세지 않음. 시각은 영상 시계 기준이며 시작 프레임/디코더 정체로 짧게 잡힐 수 있음(02기준닉네임0.021초). 벽시계 속도 벤치마크 아님. 인식 임계값·에픽빔 감지 템플릿·Worker 변경 없음.

## b400 (t348u·t349u·t350u·t351u) 메모·파티 일정 위로
- 날짜/총수익 머리 바로 아래에 메모·파티 일정을 배치하고, 그 아래 결정석 합계/아이템 요약·드롭 내역 표시. 시각 열 제거, 같은 아이템은 캐릭터와 무관하게 1줄로 수량·수익 합산(관련 캐릭터/보스 표시는 유지). 데이터·추가/삭제 기능 유지.
- 자동 기록 홈페이지 안내의 기존 ul/li에 보상 상자 가림/캐릭터 겹침/어센트 주의 문구 추가(기존 항목과 같은 글머리·정렬). 인식 로직 변경 없음.
- 자동 기록 홈페이지 전체 정리: 안내→현재 기록→연결 순서, 카드 폭/여백/폰트/기록 열 정렬 통일. 큰 예시 이미지는 접기(내용 보존). 연결·해제/PIP/인식 로직 유지. tests/test_b400_auto.py·test_b397_inline.py, 비교 사진 b400_auto_before.png·b400_auto_after.png.
- 필수 확인: DOM 순서(머리→메모/일정→요약), 메모/일정 버튼·기록 표시, build.py. 사진 /workspace/maple-boss-tracker/b400_calendar_memo_top.png.

## b399 (t335u·t336u) 캘린더 전체 정렬 · 결정석 합산만
- 월 이동/년월 선택/오늘과 월 전체 보기를 분리 정렬. 결정석·아이템·합계를 같은 폭의 요약 카드로 표시. 날짜 칸은 빈칸 포함 같은 높이·폭, 날짜/우측 금액/아이템 개수의 고정 기준선. 긴 아이템 이름 나열 대신 개수와 작은 아이콘, 메모·일정은 깜빡임 없는 점/개수 + 범례로 정리. 큰 금액은 칸에서만 조 단위 축약(전체 값은 툴팁/상세 유지).
- 날짜 상세의 결정석별 긴 목록을 없애고 결정석 합계만 보존. 월 전체는 날짜별 합계 칩/기존 날짜 기록, 월 아이템·캐릭터 합계는 접기로 정리. 모든 변경 버튼 .neonBtn. 원래 데이터/계산/저장/메모/일정/날짜·월 이동 그대로.
- 필수 검사 PASS: tests/test_b399_calendar.py(1440/390px 칸 폭·높이 동일, 가로 넘침 없음, 월 전체→날짜/년월 선택/오늘/닫기, JS 오류0), tests/test_b398_detail.py(원본5건·15억=결정석3억+아이템12억 그대로, 합산 결정석+아이템3줄, 우측 금액·메모), build.py·git diff --check. 사진 /workspace/maple-boss-tracker/b399_before.png, b399_after.png(공개 사이트에 동일 모의 기록 주입, 실제 계정 저장/변경 없음).
- 영상 분석은 t336 취소 즉시 중단. 관련 미커밋 저장소 변경 없음, /workspace/reward_videos 및 기존 분석 자료 그대로 보존. 인식 코드·Worker 변경/배포 없음. b399는 캘린더 UI만.

## b398 (t333u) 캘린더 날짜 상세 정리
- 날짜·요일/총수익 머리, 결정석·아이템 판매·획득 개수 요약, 결정석/아이템 드롭별 섹션으로 구분. 내역은 시각·이름/캐릭터·우측 수익의 일관된 열로 표시. 날짜마다 중복되던 아이템 칩/캐릭터 아이콘 나열 제거, 캐릭터 합계는 접기 영역으로 보존.
- 메모/파티 일정 추가·삭제 및 월 전체 보기는 기존 함수/데이터 그대로. ≈ 어림 표시·판매 미기록 항목·획득 개수 유지. 새 닫기 버튼 .neonBtn, 모바일은 같은 정보가 폭 안에 들어오도록 간격 조정.
- tests/test_b398_detail.py PASS: 기존 5건 그대로·총 15억=결정석3억+아이템12억·금액 우측 정렬·메모/닫기/월 전체 유지·390px 가로 넘침 없음·JS 오류 0. 사진 /workspace/maple-boss-tracker/b398_before.png, b398_after.png(동일 모의 데이터).

## b397 (t332u) 자동 기록 홈페이지 안내 인라인
- 클릭 시 열리던 연결 안내(문구·예시 이미지)를 페이지에 상시 표시. 자동 안내 팝업/확인 단계 제거. 홈페이지 캐릭터·보상 맵·라이브 미리보기 제거, 현재까지 기록은 유지.
- 맨 아래 .neonBtn 메이플 연결→기존 arConnect(화면 공유→PIP 자동 연결), 연결 후 메이플 연결 해제→기존 arDisconnect 즉시 호출. 기존 자동 기록 스위치·오류 안내 유지. 연결/해제 버튼은 기존 안내 팝업처럼 예시 화면에서도 사용할 수 있게 허용.
- PIP에서 쓰는 보상 맵 카드는 숨은 호스트에만 보관하고 PIP로 이동시키므로 홈페이지에 안 보임. PIP 내용/열기/닫기/최소화·인식/녹화 동작 유지. 열린 PIP 중 페이지 재방문 후 복귀할 때 숨은 호스트로 되돌리며 중복 카드 제거.
- tests/test_b397_inline.py PASS: 안내 인라인·홈페이지 3영역 제거·하단 연결/해제·모의 track 즉시 stop·PIP 열기/페이지 재방문/닫기 복귀·JS 오류 0. 실제 OS 화면 선택/실게임 인식은 이번 검증 범위 밖. 사진 /workspace/maple-boss-tracker/b397_auto_inline.png, 로그 b397_test.log.

## b396 (t331u) 축하창 에픽빔 정지 고화질
- 원본 /workspace/epic_beam_user.gif = 716×428·16프레임, sha256 750a98d11c713df9ea130f09edb4df36b04b482e4f14bfeeee5b00c743bc5f35(기존 사용자 원본 기록과 동일). 전체 프레임 평균 밝기 비교: #6(0-based, 7번째)이 최대, 평균 휘도 110.72585/255·RGB 평균 112.35289/255.
- 해당 프레임을 원본 해상도·알파 그대로 무손실 epicbeam_static.png(196,854B)로 저장. 손실 압축·AI 업스케일·추가 샤픈 없음. 기존 빔 위치/크기/정적 가장자리 마스크 유지, 텍스트·아이템 정렬 유지.
- beamPrep/beamDraw/beamPlay·16프레임 스프라이트 디코드·비트맵 굽기·빔 rAF 제거. 축하창은 정지 img 한 장. 첫 PNG 로딩이 느려도 표시 전에 사라지지 않도록 decode 완료 후 표시 시간 시작. Cloudflare 배포 허용목록(tools/pages_dist.sh)에 PNG 추가(누락 시 SPA HTML로 응답되므로 필수 테스트에 목록 포함 검사 추가). 감지 src/epicclip.js·템플릿·기존 감지용 에셋 변경 없음. 다른 꽃가루·팝업 등장 연출은 유지, 전체 렉 해소를 실측한 것은 아님.
- tests/test_b396_static.py PASS: 원본 최고 밝기 #6·PNG 픽셀 완전 일치, 정지 img 716×428, 빔 캔버스/자체 애니메이션/스프라이트 요청 없음, 닫기 정상·JS 오류 0. node 문법 검사 PASS. 예전 성능 테스트의 빔 굽기 전제는 정지 이미지 전제로 갱신(장시간 성능 테스트는 이번에 생략). 원본 밝기 분석 /workspace/maple-boss-tracker/b396_frame.json, 사진 b396_celebration.png, 로그 b396_test.log.

## b395 (t329u·t330u) 반지 상자 파티 선택 + 정렬 기본
- 보스 드롭 표 chooseRing이 수익 창으로 곧바로 넘어가던 경로를 공통 askBbang으로 연결. 결과(r4/c4/gl/x) 선택 후 2인 이상이면 블빵승리·블빵패배·분배·독식, 1인이면 기존처럼 수익 창(꽝은 수익 없음). 선택 취소 시 획득 기록 안 남김. 독식은 기존 n·p=1 전액, 패배는 수익 창 없음. PIP 자동기록 별도 흐름은 변경하지 않음.
- 공통 파티 선택 4개에 동일 100% 폭·56px 최소 높이·40px 아이콘 열·12px 간격 적용. 초상화 34px로 기존 아이콘 크기와 정렬.
- 상시 규칙에 사용자 t330 정렬 기본 추가. tests/test_b395_ring.py PASS: r4/c4/꽝 파티 선택, 독식 9억 전액 p=1·분배 3인 3억·패배 수익 없음·선택 취소 미기록·1인 직행, 4개 버튼 x/폭/높이/문자 시작선/간격 일치. JS 문법 검사 PASS. 스크린샷 /workspace/maple-boss-tracker/b395_ring_aligned.png, 로그 b395_test.log.

## b394 (t327u·t328u) 파티 드롭 독식 버튼
- 블빵승리·블빵패배·분배 아래 .neonBtn 독식 추가, 현재 캐릭터 공용 얼굴 초상화 사용(이미지 없으면 기존 이니셜).
- 기존 n 모드 재사용: 동일한 askRev(수익을 기록할까요?) 창·취소/기록 없이 저장 동작, 판매 수수료만 적용하고 파티 인원으로 나누지 않음(p=1). 기존 charDrops가 n을 1인 키로 저장하므로 주간/월간 기록·수익 합계·득템 분석 모두 전액, 블빵 승패에는 포함 안 됨. 반지 상자 별도 선택 경로는 그대로.
- 상시 규칙에 필수 변경·테스트만 빠르게 처리하도록 사용자 지시 t328 추가.
- tests/test_b394_solo.py PASS: 독식 아래 배치·neon·동일 수익 창·10억 전액 p=1·수익 합계/분석·전체 수정·기존 분배 1/3와 블빵승리 전액 유지. 스크린샷 /workspace/maple-boss-tracker/b394_solo_button.png, b394_solo_popup.png(테스트 캐릭터, 이미지 없어 이니셜 대체).

## b393 (t325u·t326u) 이번 주 에픽빔 + 목요일 주간 영상 폐기
- b392 단일 DELETE API·삭제 이력 API·epic_tomb 생성·업로드 410·ecDeleteClip 및 관련 후보 테스트 제거. b392 작업 폴더는 손대지 않음. 확인 시 main/공개 페이지는 이미 b392였음(이전 인수인계의 미배포 설명과 다름). 오기록 4개 별도 수동 삭제 없음.
- 탭·제목은 이번 주 에픽빔, 목요일 00:00 KST 영구 삭제 안내. 탭 버튼은 .neonBtn. 감지 기준·녹화 품질은 변경 없음.
- Worker 기존 매분 cron에서 주간 경계 이전 영상만 전 계정 폐기. 1회 최대 R2 객체 50개→성공한 뒤 D1 행 삭제, 실패 시 행을 남겨 다음 분 재시도. 첫 cron부터 현재 주 이전 영상 청소. 목록·다운로드는 경계 즉시 지난주 영상 차단, 오래된 PC 업로드도 400으로 차단(410 단일 삭제 아님). D1 인덱스 자동 생성, 수동 데이터 삭제/DDL 없음. 다음 주 경계 2026-11-12 00:00 KST.
- 클라이언트는 시작·목록·동기화·30초 주기로 지난주 메타/영상/객체 URL 삭제, 오래된 서버 응답을 무시해 목록 부활 방지. 꺼진/오프라인 구버전 PC는 자동 원격 삭제할 수 없으며 새 버전 접속 때 지워짐. 과거 브라우저 HTTP 캐시나 사용자가 별도 다운로드한 파일은 웹앱에서 원격 삭제 불가. 새 영상 응답은 no-store.
- 직접 검증 PASS: tests/test_b393_weekly.py(운영 아닌 로컬 D1/R2·격리 Chromium) — 경계 1ms 전/정각, R2 실제 객체 소멸, R2 실패 재시도, 멱등, 현재 주 보존, 지난주 업로드 차단, 로컬 영상 삭제·재등장 차단·명칭. JS 문법 검사 및 test_b391_epic_motion.py 모션 감지 회귀 PASS. 스크린샷·검증 로그 /workspace/maple-boss-tracker/b393_{before,after}.png, b393_test.log. 배포는 일반 main push + server에서 wrangler deploy, 결과는 최종 보고.
- 기존 한계: R2 put 이후 D1 INSERT 이전 프로세스가 죽는 기존 고아 객체 가능성은 유지(주간 폐기는 D1에 등록된 영상 대상). 많은 과거 영상은 50개/분씩 순차 처리되어 실제 삭제 완료는 경계보다 늦을 수 있음.

## b392 (과거 기록 — b393에서 철회) 에픽빔 클립 단일 삭제 API + 삭제 이력 동기화
- **요청**: 사용자 t468 "나머지 영상은 … 삭제해" + t482 재개. 대상은 사용자 라벨 오기록 4개(ec1794033431494·ec1794032772754·ec1793884892169·ec1793858562894)만, 정상 2개(ec1793879339857·ec1793873647774)·새 클립·다른 계정 보존. 이 빌드는 코드만 — 운영 worker 배포·실제 DELETE 는 별도 단계.
- **서버(worker.js/schema.sql)**: `DELETE /api/epic/clip/<id>` — 로그인 사용자·연결 계정 범위(user_id OR acct_hash IN) 같은 id 행만 삭제 + `epic_tomb` 이력을 한 D1 batch 로 기록, 다른 행이 같은 r2key 를 안 쓸 때만 R2 삭제(실패 시 r2_done=0 → 같은 DELETE 재호출로 재시도, 멱등 already). 다른 계정 클립은 404(존재 비노출). 1분 60회. `GET /api/epic/deleted` = 같은 범위 삭제 이력 커서. `POST /api/epic/clip` 은 이력 있으면 410 + INSERT…SELECT…WHERE NOT EXISTS(epic_tomb) 한 문장으로 부활 경합 차단, 늦게 거부된 업로드의 R2 객체는 이력에 기록 후 참조 없을 때만 정리. epic_tomb·인덱스는 ensureSchema 가 첫 요청에 CREATE IF NOT EXISTS(수동 DDL 불필요). 계정 전체 삭제 API 변경 없음.
- **클라이언트(epicclip.js)**: 동기화 때 삭제 이력을 끝까지(complete) 받은 경우에만 그 id 의 이 PC 사본 삭제(목록에 없음·오프라인·로그인 없음·일부 실패로는 아무것도 안 지움), 업로드 410 이면 다시 안 올림. window.ecDeleteClip(id) 는 서버 성공·같은 id 일 때만 로컬 삭제. 화면 삭제 버튼은 없음. b391 모션 감지·PIP·OCR·720p30 그대로, build b392.
- **경합 테스트**: tests/test_b392_epic_delete_race.py 는 테스트 전용 진입점 tests/fixtures/b392/race_entry.js(원본 worker.js 를 감싸 R2 put 앞/뒤 지연)로만 순서 고정 — 운영 worker.js·wrangler.toml 에 지연 코드 없음(테스트가 확인).
- **보장 한계**: 같은 범위에서 DELETE batch 커밋 뒤에는 그 id 행이 다시 생기지 않음. R2 키는 계정 해시 앞 16hex(64bit) — 다른 계정과 키가 겹치는 건 이 접두 충돌 때만. 업로드가 R2 put 뒤 DB 쓰기 전에 Worker 가 죽으면 고아 객체가 남을 수 있음(기존과 같음). 이미 다른 PC 에 있던 사본은 그 PC 가 b392 로 동기화해야 지워짐.

## b391 (t477) 에픽빔 = 사용자 첨부 GIF '모션' 일 때만 기록
- **배포(실제 결과)**: 사용자 t477 요청 + t479 '계속해' 승인으로 commit a6428792bf61731b96d393a7e5fc915733a3d0ee(부모 4697f40 feed 자동 갱신 위 fast-forward) 일반 push 2026-11-07 19:32:27 KST. GitHub Actions(Deploy Cloudflare Pages · pages build and deployment) success. bossmaple.pages.dev · ggoolzip-wq.github.io 둘 다 HTTP 200, dataset.build=b391, HTML sha256 cdfcaafb7a02db17520e6603be15749bf9cca996cd3d656906e892976ef0ff1d(커밋 빌드와 동일). 공개 페이지 headless: pageerror 0, 7개 탭·PIP 함수·모션 cfg 확인(console 오류 2건은 점검 중 일부러 막은 공개 sync 요청). 증거 /workspace/epic_motion_reference/deploy_b391.json.
- **요청**: 사용자 t477 "이게 에픽빔이야. 이게 감지됐을 때 에픽빔 기록지에 저장되도록 변경해" + 계정 저장 영상 감지 확인. 기준 = 첨부 GIF(716×428, 16프레임×60ms=0.96초, 반복, 투명도 없음, disposal 0, 어두운 배경 ≈19). 'official' 라벨 아님.
- **GIF 실측**: #0 한 줄기 → #1~3 중앙 폭발+오른쪽 위 빔 → #4~8 화면 대부분 흰 섬광+방사형 보라/주황 줄기(평균 밝기 정점 #5~6) → #9~12 방사형 줄기 쇠퇴 → #13~15 거의 배경. 기존 EC_TPL 6개 = 이 GIF #3..#8 과 NCC .996~.999(같은 출처, 값은 약간 다른 축소본).
- **판정 변경(epicclip.js)**: EC_MOT = GIF #1..#13 의 '배경 대비 밝아진 양' 32×18. 기존 grid·배경(0.6~1.5초 전 최솟값)·minMean 12·문턱 .66·기존 shift 탐색(위치 후보만 재사용) 그대로. 확정 조건: 같은 위치에서 서로 다른 새 비트맵 3장 이상이 [앞(#≤5) → 정점(#4~8) → 쇠퇴(#≥9)] 순서로 0.15~1.2초 안, GIF 속도 0.4~2.5배, 사이 관측이 1단계 넘게 되돌아가지 않음, 마지막 밝기 ≤ 정점의 75%. 같은(묵은) 비트맵 반복은 관측으로 안 셈. 예전 정지 2회/strong/shift 트리거는 cfg.mo=false 일 때만(되돌림용).
- **저장 구간**: 첫 모션 관측 시각을 t0 로 유지, 확정(≈0.4초 뒤)까지 ecKeepFrom 이 t0-1초 프레임을 붙잡음 → -1/+3초·720p30 VP9 120프레임 그대로. 후보는 1.2초 뒤 해제, 확정 직후 비움. 입력 정체성(영상 요소 ARX.video|testSrc · ARX.stream · ARX.startGen 연결 세대 · 분석/저장 해상도)이 바뀌면 — 같은 해상도 소스 교체, null 을 못 본 stop→start 포함 — ecReset 으로 배경·모션 후보·대기 감지(pend)·저장 대기 클립(cur)·소유 VideoFrame(close) 를 입력 끊김 때와 똑같이 비움(매 tick 새로 생기는 Worker 비트맵 객체는 정체성에 안 씀, 인코딩 중 클립은 이미 분리돼 영향 없음). 대가: 저장 대기(+3초) 중 해상도/소스가 바뀌면 그 클립은 버려짐(섞인 클립 대신). 보상 맵 게이트·대기 2초·쿨다운 12초·OCR/자동 기록/PIP/b388 진단(dg 에 mo 요약 추가)/b389 최적화 변경 없음. 서버/API/DB 변경 없음.
- **계정 6개(2026-11-07 18:57 KST 목록, 원본 byte 일치)**: 새 조건 감지 = ec1793879339857·ec1793873647774(찬란한 흉성 노말, 사용자 라벨 양성) 2개만, 음성 4개 미감지. 전체 저장 경로 재생(보상 맵 게이트 '모의')에서도 양성 2개만 120프레임 저장, b389 같은 조건에서는 음성 2개(ec1793884892169, ec1793858562894)도 저장됨.
- **한계**: 양성 실례는 같은 보스 2개뿐. 합성(실제 배경 4장×위상 10)에서 0.7배 축소 24/40·0.85배 30/40·2배속 37/40·200ms 관측 37/40·30% 누락 35/40 감지 → 미감지 가능. 세 장 정지 화면을 순서대로 보여 주면 통과, 무작위 섞기 8/40 통과(우연히 증가 순서로 표본된 경우). 첫 두 프레임(가는 줄기)은 밝기 문턱 미만이라 t0 가 효과 첫 줄기보다 ≤약 0.2초 늦을 수 있음(앞 1초가 덮음). 오탐 0/정확도 100% 보장 아님.
- **검증**: tests/test_b391_epic_motion.py(신규), test_b361(정지 shift 2회 → 이제 미감지로 의도 변경 + 옮겨진 모션 감지 + mo:false 예전 규칙), test_b388(설정·kind motion·build b391 로 수정), b352·b384_video·b385_cpu·b366·b387_livevideo·b387_ncc·b348·b376·b342·b382·b383. 증거 /workspace/epic_motion_reference/.

## b389 (t467) 라이브 기록 최적화(b387 검증분) 적용 — 사용자 적용 요청, 기능 유지·일부 작업 Worker 이동·b388 진단 유지
- **요청**: 사용자 t467 "최적화 변경한거 홈페이지에 적용시켜" (CPU 총부하 절감 미확인 한계 설명 후). 원래 조건(t455): 인식 기능·빈도·정확도·720p 30fps 유지. 새 최적화 없음 — 이전에 검증한 b387 로컬 변경만 운영 b388(c44f22d) 위에 이식.
- **autorec.js**: 같은 PIP 헤더 DOM 쓰기 생략, canvas 재사용(clearRect 유지), NCC offset 캐시 + 520B Ordered NCC WASM(JS fallback, 연산 순서·점수 동등), 명백한 opaque·immutable ImageBitmap 의 pixels/grid 재사용.
- **arsnap.js**: 독립 OwnedCaptureWorker + OwnedCaptureHost(캡처 소유 컴포넌트) — 일부 CPU 작업을 메인→Worker 로 이동. 독립 OffscreenCanvas 에 소유 픽셀 복사 후 VideoFrame(canvas)만 클립에 보관(raw VideoFrame(video) 장기 보관은 pool 고갈 freeze 실증으로 금지). 최신 입력 1프레임 교체·close, bitmap 100ms read-gated, clip 30fps 독립 timer, 미ACK 2개 한도, pause/config/unsupported fallback/stop cleanup, stale generation close + 원래 Worker ACK, 크기/freshness 검사, clip 오류만으로 bitmap 중지 안 함. /workspace/live_opt2/owned_capture 독립 소스와 함수 본문 동일.
- **epicclip.js**: ECV 선택적 owned capture 지원 — Worker 가 신선할 때만 메인 중복 복사 생략, encoder 바쁠 때 버릴 복사 생략. ecDetect 호출 횟수·기준 유지. b388 진단(ecDiagHit/Commit/Frames/Out, dg 메타) 그대로 유지(dg.build 는 b389).
- **측정 한계(반드시 유지)**: 자체 Linux 90초 실험에서 mainTaskDuration live -25.26%, reward -52.57% 였으나 전체 CPU/경과 시간은 live +4.46%, reward -0.54% 이고 처리 건수도 달라 **총 CPU 감소는 입증 안 됨, 원모님 PC 렉 개선도 입증 안 됨**. 'CPU 대폭 감소/렉 해결'로 말하지 말 것. 에픽빔 오탐 원인도 여전히 미확정이며 이 배포는 오탐 원인 수정이 아님.
- **검증**: headless Chromium(실계정·넥슨 API·업로드 없음) 회귀 — b387_ncc, b385_cpu, b366_livesnap, b384_video(VP9 1280×720 30fps 120프레임 -1/+3초), b348_nameinv, b376_pipmin, b342_pipsale, b387_livevideo(실제 Worker 소유 프레임 사용) 및 b388 진단·b382·b352·b361·b383. 실제 getDisplayMedia 화면 선택 GUI 경로는 이번 headless 범위 밖(이전 GUI 확인만 있음).

## b388 (t459) 에픽빔 기록지 이상 영상 — 원인 미확정, 재현용 진단 메타만 추가 (미배포 상태로 작성)
- **상태**: 이 항목 작성 시점 운영은 b386(commit 85c3464) 그대로, **b388 은 배포 전**. 로컬 b387 CPU 최적화(Worker 소유 캡처 등)는 이 빌드에 들어 있지 않음 — b386 위에 진단 패치만 얹음.
- **재현 결과(원본 6개, 감지 코드 그대로 Node 재생, 임계값/빈도 변경 없음)**: 11/5 구형 2건은 녹화 화면만으로 오감지 재현 — ec1793884892169(더스크 전투 스킬) shift 0.774, ec1793858562894(더스크 파티 UI) beam 0.666~0.685 2회. 둘 다 b382 보상 맵 gate 배포(11/6) 이전 기록. 정상 비교 2건(찬란한 흉성)도 0.0초에 재현(0.896/0.755).
- **원인 미확정**: 11/7 최근 2건(ec1794033431494 데미안 하드, ec1794032772754 더스크 카오스)은 클립 이전 배경을 검정/회색/첫 프레임으로 가정해도 감지 불재현(최고 sc .544/.613, ss .702/.688). 클립에는 감지 전 1초만 있어 배경 1.5초 일부가 없으므로 불재현이 '오탐 아님'의 증명은 아님. 더스크는 t0(0.967초)에 실제 밝기 상승이 있어 정상 감지 가능성. 후보 가설(미검증): 감지는 Worker 비트맵(≤0.6초 지연), 녹화는 원본 video 라 서로 다른 화면 / VP9·축소 차이 / 사용자 PC 빌드 미확인 / 보상 맵 인식 후 8초 gate 창 안의 맵 전환.
- **진단(dg) 목적**: 다음 이상 영상에서 원인을 확정하기 위한 기록. 감지 판단·문턱·빈도·영상 규격·저장 구간 변경 없음. 감지 순간(ecDiagHit)·저장 확정(ecDiagCommit)·인코딩(ecDiagFrames/ecDiagOut)에서만 1회 생성. 필드: v, build, kind, det/hitT/commit(t0 기준 ms), lg(감지 기준 최근 1.5초 [ms, sc, ss, m] ≤40개), src(bm/video)·bmAge·sn·vw·vh, map{k,b,d,age}, boss, fr{n,gap,first,last}. 키·토큰·세션·닉네임 등 개인정보 없음. dg >1600자면 lg 12개로, 그래도 넘으면 {v,build,fr}만.
- **서버**: worker.js 변경 없음. 기존 X-Epic-Meta JSON 8192자 검사 → D1 meta 그대로 저장 → 목록 GET 에서 dg deep-equal 보존 확인(tests/test_b388_epicdiag_server.py, 로컬 wrangler/모의 넥슨). 최악 합성 전체 메타 1776자, 최악 dg 1282자.
- **실측(headless Chromium, 미시 측정 — 기존 CPU 프로파일 표와 별개)**: 감지 없는 flash 영상 5.5초 ecTick 167회 중 진단 호출 0회. beam 영상: 클립 1개에 각 함수 1회. 최악 입력 2000회 평균 ecDiagHit 2.1µs, ecDiagCommit 0.55µs, ecDiagFrames 0.7µs, ecDiagOut 4.65µs. 실제 저장 메타 dg 716자/전체 987자. (tests/bench_b388_epicdiag.py)
- **검증**: test_b388_epicdiag, b382, b384_video(VP9 1280×720 30fps 120프레임 ffprobe), b385_cpu, b366_livesnap, b348_nameinv, b376_pipmin, b342_pipsale, b352_epicbeam, b361_epic_shift, b383 PASS.

## b385 (t431) 자동 기록 CPU 급증 — 중복 WebP 인코더 제거 + 반복 계산·자원 정리
- **원인 실측**: b384는 WebM/VideoFrame 경로에서도 사용하지 않는 720p WebP를 `toBlob`으로 초당 30장 압축했다. VP9는 상시 인코딩이 아니라 감지 후 저장할 때만 동작. 상시 고부하의 큰 원인은 버려지는 WebP였음. 12초 에픽 감시에서 365회 → 0회.
- **변경**: 네이티브 WebCodecs는 VideoFrame만 보관(구형 브라우저 WebP fallback 유지). 별도 소유 canvas로 전체 화면 캡처. VideoFrame(video) 직접 참조는 실제 라이브 트랙 버퍼를 붙잡아 멈추는 회귀를 발견해 폐기(5프레임 후 정체→소유 복사는 snapshot 27회/인식 fallback 0). 실제 30fps 원본으로 캡처하며 10fps arSnap은 인식에만 사용. 큰 원본은 기존 전체 화면 720p 축소 유지.
- **정확도 유지**: shift NCC 고정 템플릿 통계 캐시 + 프레임 적분합, 상자 메시지·메소 NCC 적분합 공유. 후보 위치·인식 문턱·OCR 빈도·720p/30fps·기존 비트레이트 정책·전체 화면·전1초/후3초 변경 없음. 32개 shift 입력·20개 메시지 입력에서 기존 점수/최고 위치 동일(최대 오차 <1e-9).
- **자원/중복 시계**: encoder에 넘긴 VideoFrame clone 즉시 close, 오류 때 encoder close, 입력 끊김 때 ring close. pending 보상 맵 게이트의 프리롤 유지·ring 보존식 수정. arStart 재호출은 예전 시계 전부 해제+frame callback 세대 검사(같은 영상 재시작도 7→7, 끊으면 0). 이름/맵 작은 canvas 크기가 같으면 reset 안 함.
- **측정(사용자 PC 아님)**: 같은 box Chromium/합성 720p 영상, 워밍업3초·각12초, CDP 전체 프로세스 CPU초/실제초. 에픽만 **3.404→1.469(-56.8%)**, 자동 기록+OCR **4.491→2.515(-44.0%)**, 실제 Worker/OCR/상자 매칭 보상 맵 **4.665→3.182(-31.8%)**. 1080p 입력→720p 저장도 **4.756→3.388(-28.8%)**. 메인 점유는 보상 맵 720p **59.1%→56.7%**, 1080p **60.1%→60.2%(거의 같음)**으로 병목이 남음. OCR/매칭만은 **3.016→2.939(거의 같음)**이라 OCR까지 대폭 해결됐다고 말하면 안 됨. 1회 측정·타이밍 편차·프로파일러 오버헤드 있음.
- **한계**: 실제 VP9 저장 부하는 남음(전 7.22 CPU초/2.069초, 후 6.57 CPU초/1.758초, 사실상 같은 일시 피크). 원모 PC의 100%가 특정 수치로 떨어진다고 보장할 수 없음. unsupported 브라우저 fallback도 기존처럼 비쌈.
- **검증**: test_b385_cpu PASS(점수·미사용 WebP 0·legacy 1·pending 프리롤·해제·재시작 시계). test_b384_video 실제 capture→IndexedDB→decode PASS: **1280×720 VP9 /30fps/120장/759,457B**, 구형 클립 재생·득템 연결 유지. ffprobe 독립 확인. 전체 회귀 655초: 직렬 retry 후 tracker53·b213·b288 기존 실패 3개와 b366 새 회귀가 남음. b366은 위 직접 참조 제거 후 별도 재검증 PASS(다른 새 실패 없음). b313 실화면 60개 메소 위치·숫자 및 b348 닉네임/인벤 회귀 PASS, b382·b383 fallback PASS. 기존 WebP 테스트들은 네이티브 인코더를 명시적으로 끄고 legacy 경로를 검증하도록 수정, b384_video·b385_cpu는 run_all 등록.
- **재현**: `tests/bench_b385_cpu.py`(epic/auto/reward/ocr/encode 분리), `tests/perf/b385.md`, `tests/perf/b385_results.json`. 원본 b384 `/workspace/b385/baseline.html`, 로그·실제 영상·ffprobe·설명 사진 `/workspace/b385/` (`cpu_comparison.png`). API 키/실제 사용자 기록 사용 안 함.
- **배포**: 생성 index.html 한 벌(dataset.build=b385), 예시/실제 동일. 최종 배포 확인: **commit df607d8**, 2026-11-07 14:26 KST 기준 실제 HTTP 둘 다 `dataset.build='b385'` (bossmaple.pages.dev · ggoolzip-wq.github.io). Cloudflare Pages·GitHub Pages workflow 모두 success. 증거 `/workspace/b385/deployed.json`, `live_bossmaple.png`, `live_github.png`.

## b384 (t428) 에픽빔 실제 VP9 30fps·720p WebM (용량 ≤800KB)
- **임베디드 페이지와 실제 페이지 동일**: src/epicclip.js + src/app.js → `tools/build.py` 로 index.html 한 벌 생성(dataset.build='b384'). 예로만 따로 쓰는 capture 파일 없음.
- WebCodecs VideoEncoder **VP9 vp09.00.10.08**, 전체 프레임(중앙 크롭 아님), 1.25Mbps→0.95→0.70Mbps 순 실제 mux 인코딩 용량 확인 → 최종 800,000B 안인 것만 우선 저장. 초기 목표 1.45Mbps 대신 복잡한 720p 실측 초과분 보정. 영상 간부 백(maple): frame 중요한 파일은 timestamp i*33333μs로 30fps 보장. 저해상도 입력은 720p로 확대 금지 원칙 그대로 retina 16:9만 default 취급.
- 프리롤: 기존 감지와 같은 ecTick에서 30fps·최대 1.4초 VideoFrame 보관, 빔 시작 -1~+3초 선택·가까운 프레임 샘플 보간·120장 후 별도 encoder에 재인코딩. 정오 GOP 솎아낼 필요 없음; flush output sort는 monoton timestamps 유지. mux `webm-muxer` ECWebM bundle(MIT). WebCodecs 미지원 fallback은 VideoEncoder/VideoFrame 지원 없는 브라우저 기존 ECB1 WebP 기록(30fps metadata 요구와 무관한 지원 caveat), 그 외 저장 exception 로그는 남기고 일부 누락 가능.
- 실제 E2E 검증(Chromium synthetic 720p 30fps, browser IndexedDB→WebM disk): **VP9 1280×720, r_frame_rate/avg=30/1, 120 frames, duration 3.966s, saved clip 561,250~782,419B 관측**, 반복 encode는 비트레이트/캡처 시점 따라 변동. 최종 120장 timebase duration=120/30=4초(WebM 마지막 timestamp=3.966초). b383 기준 866,389B보다 작고 **최악 관측 782,419B도 800,000B 이내**.
- 기존 ECB1 JPEG/WebP 계속 ecUnpack+canvas 재생. 신규 format=webm 은 native video controls/autoplay playback+poster 생성. remote WebM poster 없는 경우 카드는 영상 준비 상태(placeholder)로 렌더. **서버 R2는 MIME octet·최대 2MB 그대로** 올린 raw bytes 저장·반환 → 프론트에서 Blob video/webm 부여, D1 schema 변경없음.
- Tests: `test_b384_video.py`(actual 720p VP9 fixture→capture→decode + first detection/vt window 30fps/bytes+legacy modal+grid) PASS, `test_b354_epic_cloud.py` expanded 실제 WebM upload bytes→delete local→remote GET Blob same byte cache, `test_b354_epic_server.py` byte exact/max size all PASS, `test_b382.py` 30/720 config & b382 gates & WebP ECB1 PASS. `/workspace/b384/{video_pass.log,cloud_final.log,server.log,b382_final.log}`.
- 최종 배포 확인: **commit 938bd7c**, 2026-11-06 17:42 KST 기준 실제 HTTP ***both bossmaple.pages.dev and ggoolzip-wq.github.io`dataset.build=b384`***. Cloudflare workflow success, GitHub pages publish 성공. worker는 comment만 추가(로직 동일), raw binary는 이미 운영 지원이라 별도 worker 재배포 불필요.
- 최종 실측: `/workspace/b384/clip.webm` **621,947B**, ffprobe **VP9 1280x720/r=30/1/avg=30/1/120 decoded frames/3.966s last pts**, 120 frame timebase=4s. `final_video.log` RESULT OK(legacy modal 포함), `cloud_done.log` RESULT OK(PC A/PC B+cloud exact WebM), `final_server.log` storage endpoint 성공. `/workspace/b384/ffprobe.json`.
- 증거: `/workspace/b384/quality_comparison.png` (same tooltip region full & 2x), `clip.webm`, ffprobe / frame PNG. License /workspace/b384/lib/node_modules/webm-muxer/LICENSE 번들 주석 포함. Br fallback 일반 Chromium 기반 권장 iOS Safari codec 미지원 시 legacy. 2026-11-06 KST.

## b383 (t426ua0) 클립 용량 ≤ 기존 + 선명도 개선 (b382 용량 증가 수정)
- 요구: 같은 960×540 4초 실제 합성화면의 기존 866,389B 이상은 실패. b382의 1,430,002B 는 요구 위반이므로 b382 클립 720p 정책을 b383으로 대체.
- 방법: 캡처 감지(240p)와 분리해 원본 최대 540p로 읽고 8fps 프레임을 감지. 저장 때 중앙 크롭을 .8→.7→.6→.5 순으로 적용해 정적인 외곽을 버림. WebP q=.6→.5→.4→.3 및 skip(8→4→2.67fps)의 grid를 순서대로 시도. **각 단계마다 ecPack 실제 ECB1 헤더+프레임 전체 바이트를 측정해 ≤800,000B인 첫 조합만 저장**(벤치 기존치보다 약 8% 예비 여유). 최악 최후 크롭 .4·q .2·skip 6. 원본 작은 해상도 확대 안 함.
- 실제 측정(2026-11-06 Chromium): 기존 **427×240 JPEG .72 /10fps/40장=866,389B** → b383 **768×432 WebP .5 /8fps/32장=790,323B**. **76,066B(8.78%) 감소**. crop w/h 헤더에 저장하고 ecOpen은 캔버스에 그 크기로 정확히 표시.
- 적응 실증: 복잡한 640×360 32프레임 합성도 frac .8이 초과하면 자동 frac .7 (**512×288, q .6, 8fps, ECB1 783,632B**)으로 저장. 저장 meta.bytes는 마지막 실제 패킹까지 일치(서버 업로드에 쓸 크기). frames skip 헤더 vt 타임스탬프 유지.
- 호환: ECB1 format 안 바꿈, 기존 JPEG 이나 b382 WebP 모두 ecUnpack 동일. ecPack이 원본 프레임 Mime을 jpeg/webp magic으로 구분하던 방식 유지. 서버 2MB 제한 그대로. 기존 기록 삭제·변경 없음.
- 테스트: test_b383.py (실제 ecSave·크롭 저용량 자동 강등·메타 크기=ecPack·JPEG ECB1) PASS; test_b352_epicbeam에 실제 영상 용량 ≤866,389·m.w≥768·m.h≥432·meta=packed; test_b382 capture 최대 540p로 갱신. 세 가지 ALL PASS. run_par(581.8s) ALL b382/b352/b361/b362/b354 cloud/b370 PASS; 기존 실패 3개만 tracker53(로그아웃 키)·b213(아이콘 높이)·b288(탐지 누락), 나머지 타이밍 실패는 직렬 retry PASS. 로그 /workspace/b383/run_par.log.
- 증거: `/workspace/b383/quality_comparison.png` — 같은 원본 프레임 전체와 아이템 창 2배 확대; **AFTER는 실제 32장 클립의 한 프레임**, BEFORE 원본을 이용해 ECB1 전체 용량 동시 비교. `source_frame.png`, `crop_frame.webp`, `old_reference.jpg`, `clip_video_time.txt`, `benchmark_result.log`. 설명 생성 `/workspace/b383/compare.py`. 테스트 B383_SHOTDIR=/workspace/b383.
- 배포: dataset.build='b383'·CloudAgent 없이 local checkout 특화 fixture 필요. core commit 88ab2f2, validation/document commit 2858f37. 2026-11-06 16:42 KST bossmaple.pages.dev + ggoolzip-wq.github.io **실제 브라우저 b383 확인**.

## b382 (t418 후속) 에픽빔 오기록·저장 화질·초상화 + 지난 보스 일정 테두리
- 증상: 2026-11-05 22:21:32(란별자)·15:02:42(2터래플) 더스크 카오스 "아이템 확인 전" 영상은 각각 전투 스킬·밝은 UI 창. 모든 초상화 빈 원. 지난 날짜도 분홍 테두리.
- 사용자 허가 라이브 조회: box env WONMO_NEXON_KEY(출력/로그 금지), server mode POST /api/login → HTTP 403 `sub_key`("API KEY 정보가 없습니다"). 실제 저장 영상/route/api 관리자 내역은 읽지 못함. records 변경·삭제 없음. 공유 PNG 두 장과 기존 b352 로그/합성 상태로 재현.
- 원인: `ecCtx()` 기존 `arRewMap` 버그가 전투 맵 `kind b`까지 최대 60초 보상 맵으로 허용. `ARX.rew`만 추정돼도 map kind b 가 있으면 빔 오인 영상을 저장. 더스크의 반지 상자가 실제 있으므로 보스 드롭 목록은 바꾸지 않음.
- 수정: `rewardOnly:true` 기본, 별도 `ecRewardMap()`만 `mapSt.kind==='r'` && 같은 보스 && 8초 이내 허용. `arRewMap()` 는 레이아웃에서 그대로 사용(전투용 전초대 기능 공유 주의). b382 regression 두 오기로그 상태를 상태 기반 합성으로 재현. 성공 기존 보상 맵 기록은 유지.
- 화질: 기존 426×240 JPEG .72, 약 10fps → 원본 해상도(최대 1280×720) WebP .75, 8fps, 작은 원본 확대 없음. 감지 240p 유지(매치 정확도 보존). ECB1 무손실 packing/10바이트 frame-id·len 그대로, MIME image/webp 과 기존 JPEG 둘 다 `ecUnpack()` 복원.
- 크기 (실제 사용자 960×540 빔 프레임 4s): 기존 240p 40장 866,389B → 새 540p 32장 1,430,002B (약 1.65배). 1080p 합성 한 장 3,941B→11,236B. 해상도 올리고 fps 줄였지만 실제 장면에서 총 크기 감소까지 보장하지는 않음. 서버 2MB 제한 그대로.
- 초상화: ecCard의 결손 포트레이트만 예전 `avatar(c.image)`에서 재사용(`c` 기존 로컬 캐릭터 image URL). 새 넥슨 키 저장/호출 없음. 공용 `avatar` 실패 `img 제거` 경로를 대체하기 위해 ecAvatar wrapper: `error`→`ecAvErr`가 `<img>`를 `에픽 소유 닉네임 첫 글자 이니셜(<b class=ecfb>)`로 교체. 정상 URL은 넥슨 초상화. img 없으면 공용 avatar 정책답게 이니셜. live 기록 API 제한으로 실제 유저 사진은 조회하지 못함.
- 달력: `.calc`에 과거면 `.past` 추가. `.calc.past.cbB` 는 일반 날짜의 회색 border/box-shadow. `calbb` 의 분홍 "·보스 일정 N개" 잔존. 미래 cbB 및 오늘은 기존 분홍. 라이트도 같은 원칙.
- 테스트: test_b382.py (전투 차단/실제 reward 성공/만료/720p WebP·ECB1/portrait 성공·실패/calendar PASS), b370_calmulti도 지난 보스 테두리 규격 갱신→19 PASS, test_b352_epicbeam.py는 보상 map fixture 추가·8fps/WebP. `CHROME=/usr/bin/google-chrome python3 tests/test_b382.py` PASS.
- 설명·스크린샷: /workspace/b382/dusk_cause_fix.png, quality_comparison.png, epic_avatar_loaded_after.png(검증용 모의 portrait), epic_avatar_after.png, calendar_after.png, quality_frame_before.jpg / quality_frame_after.webp. 커밋 9a17307, c5dcaff, f4425f8, 2b1ec34, 4e2d2a2, 3fdb84a.
- 배포: dataset.build='b382' 빌드. 2026-11-06 16:25 KST bossmaple.pages.dev · ggoolzip-wq.github.io 실제 브라우저 모두 b382 확인(main HEAD c8746a9). 전체 run_par(465s): 신규 b382 PASS; b370은 실행 중에 갱신→직렬 재시도 19 PASS. 기존 실패 3개만 tracker53(로그아웃 키)·b213(아이콘 높이)·b288(템플릿 미탐지). 설명 PNG·quality /avatar /calendar 검증은 /workspace/b382/.

## t423 썬데이 혜택 — 비슷한 줄 버리지 않음 (등장 확률 2배 누락)
- 증상(1407, 11/8): OCR 줄에 `트레져 헌터 등장 확률 2배` 가 있었는데 feed benefit 은 `트레져 헌터 경험치 3배 · 몬스터파크 클리어 경험치 추가 250%` 만.
- 원인: `looks_clean` 이 KNOWN 별칭과 ≥0.6 유사하면 버림(등장확률 ↔ 경험치 cover ~0.67) + KNOWN 에 등장 확률 문장 없음. legacy 경로도 substring 유사 중복 제거.
- 수정(scripts/sunday_ocr.py): 유사도 버림 제거 · benefits 중복은 **동일 문자열만** · KNOWN 에 `트레져 헌터 등장 확률 {n}배`. 사진 crop(`sunday.png`) 은 건드리지 않음.
- 테스트: tests/test_b256.py 에 1407 3줄·완전 중복 접기. test_sunday_ocr·기존 1405/fuzzy/garbage 통과(이 박스엔 tesseract 없어 실화상 OCR SKIP).
- 피드: feed.json sunday.benefit 을 3개로 재생성. 배포 확인(14:03 KST): ggoolzip-wq.github.io · bossmaple.pages.dev 둘 다 3혜택. crop 유지. 스크린샷 /workspace/t423/sun_card_{gh,bossmaple,local}.png. 커밋 515392e.

## b380 (t416·t417·t418) 벨로나 하드 — 신념의 연마석·광기의 방어구 상자 자동 기록 안 됨
- 증상: 캐릭터·보상 맵 인식은 됐는데 보스 드롭 신념의 연마석(g_faith)·벨로나 보상(광기의 에테르넬 방어구 상자 b_bellona) 기록 안 됨.
- 원인(재현): t627 맵 이름 '그림' 템플릿은 '솔라툼의 유산 <이지>'처럼 난이도까지 한 장으로 저장. 이지 판에서 배운 그림이 하드 화면에도 NCC .906(문턱 .8, 다른 맵 ≤.46)으로 맞아 → 난이도 이지 → arCandidates 가 이지 드롭(백옥 반지 상자)만 → 하드 드롭(신념 연마석·광기 상자·혼돈의 칠흑 상자·생명 반지 상자·se2·spirit) 전부 안 찾음. 하드 템플릿은 '다른 템플릿과 ≥.85 닮음' 규칙 때문에 저장도 안 돼 계속 이지로 잡힘. 모든 보스 공통(이지/하드 둘 다 하는 보상 맵).
- 수정(src/autorec.js): arMapWatch 템플릿 적중 시 ARX.tplNoDiff 로 arDetectBMap 이 난이도 글자를 무시 → 같은 판 전투 맵 OCR 난이도(ARX.runDiff), 없으면 그 틱에 OCR 도 돌려 난이도를 읽음. 템플릿 자체(arMapTplMatch 반환)는 그대로.
- 추가: AR_VAR 에 ['g_life','g_faith'] — 생명 연마석 아이콘이 신념 템플릿 모양 .81(바닥 문턱 .75)로 맞아 하드에서 신념으로 잘못 기록될 수 있던 것 → 색 단계로 생명(색 거리 12 vs 52).
- 테스트: tests/test_b380.py (fixtures/b300/b380_bellona_hard_syn.png = v07 벨로나 이지 실제 프레임의 '<이지>'를 v10 실제 '<하드>' 글자로 교체한 합성). 수정 전 6 FAIL / 후 ALL PASS. b300·b329_maptpl·b289·b291 통과. 실제 g_faith 영상은 없음.
- 전체: run_par 실패 = tracker53(로그아웃 후 cal/autoBosses 키 남음 — 캘린더 쪽, autorec 무관), b213·b288(기존), b370_calmulti(b379 에서도 같은 2 FAIL).
- 배포 확인(18:23 KST): bossmaple.pages.dev · ggoolzip-wq.github.io 둘 다 build b380. 설명 그림 /workspace/b380/b380_cause_result.png.
- 사용자 브라우저에 이미 저장된 '<이지>' 템플릿은 지우지 않음(이제 맵 확정에만 쓰여 무해). dataset.build='b380'. 스크린샷 /workspace/b380/.

## b379 (t415u) 묶음 보스 일정 상세 — 보스가 많으면 캐릭터는 2줄째 (묶음 분리 금지)
- 증상: 파티 보스 묶음 일정에 보스가 많으면 상세 한 줄(`.calsim`)에서 오른쪽 캐릭터(초상화+닉)가 찌부됨.
- 고침(CSS만): `.calsim` = CSS grid 2행. 1행 `시간(.calst) | 보스들(.calsbs) | 삭제` / 2행 `캐릭터(.calsc)` 전체 폭. 카드 1개·칸 배지(묶음=1) 유지. 단일(`.calsi` only)은 예전 한 줄.
- 테스트: tests/test_b379_cal2line.py (run_all 등록). 스크린샷 /workspace/b379/. dataset.build='b379'.
- 배포 확인(17:22 KST): bossmaple.pages.dev · ggoolzip-wq.github.io 둘 다 build b379.

## b378 (t414u) PIP 득템 애니 → 보스 칸 전체 (문구는 정적 선홍)
- 정정: b377 은 ·득템 기록 확인(.ar-pmnew) 알약에 mwFade+mwShine 을 넣었는데, 원모님 의도는 **보스 칸 전체**(최소화 2줄의 보상 맵 줄 `.ar-pminrow`)에 훈장 경고(.char .medalwarn)와 같은 빨간 반투명 띠 + mwFade 2.4s + ::after mwShine .7s.
- .ar-pmnew = 다시 정적 선홍 글씨만 (#ff3b6b / 라이트 #e0144c, 알약·애니 없음). 득템 있을 때만 `.ar-pminrow.ar-pmwarn` (조건 = 기존 arPipMinNew()).
- prefers-reduced-motion 이면 보스 칸 애니 끔. 키프레임은 .medalwarn 것 재사용.
- 테스트: tests/test_b376_pipmin.py 갱신(문구 색 rgb(255,59,107)·nwAnim none + rowCls ar-pmwarn·rowAnim mwFade·rowShine mwShine). 스크린샷 /workspace/b378/ (b376_min_new·b378_anim_0~3). dataset.build='b378'.
- 배포 확인(17:18 KST): bossmaple.pages.dev · ggoolzip-wq.github.io 둘 다 build b378.

## b377 (t410u) PIP '·득템 기록 확인' 애니메이션
- 배포 확인: bossmaple.pages.dev · ggoolzip-wq.github.io 둘 다 b377 (2026-11-05 KST).
- .ar-pmnew: 선홍 알약 배경(흰 글씨) + 훈장 경고와 같은 mwFade 2.4s(주기적으로 옅어짐) + ::after 흰 빛줄기 mwShine .7s. 라이트 = #e0144c 배경. prefers-reduced-motion 이면 애니 끔. 키프레임은 .medalwarn 것 재사용.
- 테스트: tests/test_b376_pipmin.py 에 애니 확인 추가. 스크린샷 /workspace/b377/. dataset.build='b377'.

## b376 (t409u) PIP 최소화 — 레벨·월드 없앰 + [최소화] → 2줄 + 선홍 '·득템 기록 확인'
- PIP 캐릭터 줄(.ar-pipchar): Lv·직업·월드(.ar-pcm) 삭제 → 아바타·닉네임 + 오른쪽 끝 [최소화] (.neonBtn nb-cyan nb-sm .ar-pipminb, data-pipmin). 미인식 땐 [이 캐릭터예요] 뒤에 버튼.
- 최소화(arPipSetMin): body.pip-min → 보유 메소·이번 라이브 득템·수익/고르기 칸·'보상 맵 인식' 제목(닫기 버튼 포함) 숨김. 1줄 = 닉네임 + [최소화 해제], 2줄 = arPipMinRow '● 보상 맵' + 보스 아이콘·이름·난이도(보상 맵 아니면 '-'). 창 높이 368 → AR_PIP_HMIN 88 (style.ar-pipmin 최소 크기·resize 되돌림 높이 ARX.pip.minH 도 바꿈, resizeTo 는 PIP 안 클릭이라 사용자 동작 있음). 해제 = 368 로 되돌림.
- '·득템 기록 확인'(.ar-pmnew 선홍 #ff3b6b / 라이트 #e0144c; b377부터 애니메이션): 최소화 중 ARX.sessRec 가 최소화(또는 PIP 열 때)보다 늘었거나 ARX.saleQ(수익 기록·반지/칠흑 고르기 대기)가 있으면 보스 옆에. 보상 맵을 벗어나면 마지막 득템 보스 이름(회색) 옆에 유지. [최소화 해제] = 확인한 것으로 봄(seen 갱신). 수익 대기 줄은 숨겨져 있어도 그대로 → 해제하면 수익 칸 보임.
- 상태 localStorage 'arPipMin' (PIP 닫았다 열거나 새로고침 후에도 유지).
- 테스트: tests/test_b376_pipmin.py (run_all 등록), test_b349_pipchar·test_b359_bgtab 기대값(Lv 없음) 갱신. test_b347_pipshort '최소 높이 ≤320' 은 b351(368) 부터 이미 실패(기존). run_par: tracker53·b213·b288·b370_calmulti = 기존 실패, 새 실패 없음. 스크린샷 /workspace/b376/ (b376_full·b376_min·b376_min_new·b376_min_left). dataset.build='b376'.
- 배포 확인(15:09 KST): bossmaple.pages.dev·ggoolzip-wq.github.io 둘 다 build b376.

## b375 (t407u) 라이브 닉네임 '2터래플' 이 '터래플' 로 잡힘 — 앞 기호 유무로 구분
- 재현(키 없이, 사용자 스크린샷 1920x1080 을 가짜 getDisplayMedia 로 '보스 득템 자동 기록' 탭에 연결, 목록 터래플·2터래플): OCR raw '\\0.285 2터래플' · '/.285 2터래플' 인데 캐릭터 칸 = 터래플 (src OCR → 이미지).
- 원인: ① arDetectChar 가 토큰·목록 이름 모두 한글만 남겨 비교(2터래플 = 터래플) ② arNameVote2 가 숫자 든 이름(/[A-Za-z0-9]/)을 후보에서 아예 뺌 → 2터래플은 OCR 로 절대 확정 안 되고 터래플이 확정 ③ 그 화면이 nameTpl(기본 켬) 로 '터래플' 이미지 틀로 학습 → 다음부터 이미지로 바로 터래플. 2터래플만 등록해도 영원히 '-'. b284 설계('앞 기호 유무')가 t574~t586 재작성 때 빠짐.
- 고침(src/autorec.js): arLeadTok(토큰) = 한글 앞에 붙은 글자(2·<·ㅇ 등, 단 레벨 3자리 '.285' 만 붙은 건 아님) · arLeadName(이름). arDetectChar 는 ARX.nameLead 도 남기고 같은 한글 이름이 여럿이면 앞 기호로 고름. arNameRes 가 ARX.nLead(nHist 와 뒤쪽 정렬 짝, 최대 20) 기록. arNameVote2: 앞 숫자 이름 허용(한글 뒤 숫자·영문은 그대로 제외) — 앞 기호 이름은 맞는 읽기 중 앞 기호 ≥2·≥절반, 앞 기호 없는 이름은 짝(같은 한글 꼴 앞 기호 이름)이 목록에 있을 때 앞 기호 ≤20%. 모르는(옛 nHist 만) 읽기는 앞 기호 이름엔 불충분. arNameTplTick: 틀 위치가 이름 시작(x0-1) ±3px 일 때만. arNtLoad: 'arNTplV'≠375 면 한글이 같은 이름 짝의 저장 틀 한 번 삭제(잘못 배운 터래플 틀).
- 결과: 같은 라이브 실험 → 2터래플(1초 안), 2터래플만 등록 → 2터래플, b284 s10(Lv.289 터래플) → 터래플(음절), 같은 세션 터래플 → 2터래플 화면 전환도 2터래플.
- 한계: JPEG 재압축본에선 OCR 이 '2러래플'만 읽어 ㅌ 거센소리 규칙(거센 읽기 ≥1)으로 미정 '-' (예전과 같음, 오인식은 아님).
- 배포 확인(12:4x KST): bossmaple.pages.dev·ggoolzip-wq.github.io 둘 다 build b375. 라이브 주소(bossmaple.pages.dev)에서도 같은 가짜 화면 공유 실험 → 2터래플 (/workspace/b375/live_after_panel.png). run_par: 새 실패 없음(tracker53 은 b374 index 로도 같은 7개 실패 = 기존, b370_calmulti 칸 테두리·b213·b288 기존).
- 테스트: tests/test_b375_leadname.py (+fixtures/b375/live_2terraple.png = 사용자 스샷 상태바 부분만 남김), run_all 등록. 스크린샷 /workspace/b375/{before,after}_{explain,panel,char}.png. dataset.build='b375'.

## b374 (t690)
- 파티 보스 일정 추가 모달: 보스 여러 개 선택(토글, `.calbi.on` 네온, aria-pressed). 비활성 보스는 선택 불가. calBM.slots 배열.
- 1개 이상 선택 시 부제 '닉1, 닉2, 보스1 (난이도), 보스2 (난이도)' — 보스+난이도는 `.calbsb`(nowrap)로 안 쪼개짐. 시간·저장·취소(`data-calbreset`=선택 비움)는 목록 아래.
- 저장 = 묶음 일정 1개: 첫 보스 slot/boss/d/p + 2개 이상이면 `bs:[{slot,boss,d,p}]`. calSB(e)로 보스 목록. 단일(예전) 형식 그대로 호환.
- 상세 한 줄(`.calsim` > `.calsbs` > `.calsb`): 시간, 보스마다 아이콘+이름+난이도+인원, 캐릭터. 칸 배지는 묶음=1개. calSched는 묶음 안 모든 보스를 등록된 것으로 봄(b371 중복 막기).
- 테스트: tests/test_b374_calmboss.py (B374_SHOTDIR).

## b373 (t689) '섞임' = b371 테스트 캐릭터 닉네임이었음 (코드 문구 아님)
- 라벨 코드는 원래 실제 닉네임 + MM/DD HH:MM 만 넣음('·이번 주 일정 등록됨 (닉, 10/16 21:30)', 여러 개는 ' / '로 구분; 클리어 라벨은 여러 명 선택일 때만 '(닉1, 닉2)'). 코드가 붙이는 다른 단어 없음.
- test_b371_calwrap.py 픽스처 닉네임 '섞임' → '마법냥' 으로만 바꿈. 앱 코드 변경 없음.

## b372 (t688) 캘린더 년/월 제목 클릭 → 년·월 선택 팝오버
- h2.calti 에 .calym(data-calym, role=button, ▾, 호버 배경). 클릭/Enter → #calYP 팝오버(calYP=보고 있는 연도): ‹ 연도 › + 1~12월 네온 그리드(보고 있는 달 .on, 이번 달 밑줄).
- 연도 범위 = 기록·S.calNotes 가 있는 해 + 올해 ±1 + 보고 있는 해, 끝에서 화살표 비활성. 월 고르면 calMon 이동 + 닫힘. Esc·바깥 mousedown·제목 다시 클릭 = 닫힘.
- 예시(데모) 화면은 원래처럼 #view 클릭이 막혀 있음(달 이동 버튼과 동일). 테스트는 캐릭터 1개 넣고 확인. test_b372_ympicker.py.

## b371 (t686) 파티 보스 모달: 보스명 줄바꿈/겹침 수정 · 공통 보스 없는 캐릭터 비활성
- .calbi 를 flex-wrap. 보스명(.calbin)은 flex:1 0 auto + nowrap, 아이콘·난이도·N인은 flex:none → 글자별 세로 줄바꿈·배지 겹침 없음.
- 클리어 라벨(.calbclr)은 white-space:normal + margin-left:auto: 들어가면 같은 줄 오른쪽, 안 들어가면(여러 명 선택으로 길 때) 다음 줄로 넘어가 여러 줄로 닉네임 전부 표시. 행 높이는 늘어남.
- 왼쪽 캐릭터: 선택이 있을 때 [선택들+그 캐릭터]의 calBossCommon 이 비면 .calbno(네온 회색, disabled, not-allowed). 토글마다 다시 계산, 해제하면 다시 활성.
- 보스 목록: 선택한 캐릭터 중 누가 같은 보스 주(목~수 KST, 월간=같은 달)에 같은 보스(난이도 무관) 일정이 이미 있으면 비활성 + 선홍 .calbclr.calbsch '·이번 주 일정 등록됨 (닉, MM/DD HH:MM / ...)'. calSched(c,b,day). 클리어 라벨이 우선. 일정 지우면 다시 활성.
- 테스트 test_b371_calwrap.py (run_all 등록). test_b367 의 '취소' 단계는 저장한 보스가 비활성이 되어 '닫기'로 바뀜.

## b369+b370 (t683·t684) 파티 보스 일정: 클리어한 보스 비활성 · 여러 캐릭터 묶음 일정
- 이름: '+파티 보스 일정 추가' / 모달 제목 '파티 보스 일정 추가'. 왼쪽 목록은 2인 이상 파티 보스가 있는 캐릭터만.
- calCleared(c,slot,b,day): 대상 날짜가 든 보스 주(목 00:00~수 23:59 KST, weekId)·달(검은 마법사 등 monthly)에 이미 클리어 → 'w'|'m'. 이번 주/달 = c.weekly/c.monthly, 지난 주/달 = S.history/S.monthHistory perChar.bosses('보스명(난이도)'). 미래 주는 없음.
- 클리어한 보스 행 = .calbdone (disabled, 회색) + 오른쪽 끝 밝은 초록 .calbclr '·이번 주 클리어 완료' / '·이번 달 클리어 완료', 여러 명 선택이면 뒤에 '(닉네임들)'.
- 캐릭터 여러 명 토글(.neonBtn.on, aria-pressed) → calBossCommon: 모두가 같은 보스+난이도+인원으로 둔 보스만. 한 명이라도 그 주/달 클리어면 비활성. 부제 '닉1, 닉2, 보스 (난이도 배지)'.
- 저장 = 묶음 일정 1개 {cids,ns,slot,boss,d,p,h,mi,at} (모달·선택 유지). b367 단일 {cid,n} 도 calSC 로 1명 묶음 처리. 상세 한 줄: 시간 · 보스 아이콘+이름+난이도 · N인 · 캐릭터들(초상화+닉네임). 칸 배지 = 묶음당 1개.
- 달력 칸 테두리(t685): 보스 일정 있으면 .cbB 선홍(#ff3b6b, 라이트 #e0144c), 메모만 .cbM 초록(#3ee08a / #0f9d58), 둘 다 선홍. 정적. 오늘 칸은 분홍 2px 유지 + 안쪽 2px 링, 선택은 outline 유지. 라이트 규칙은 .calc.has(라이트) 뒤(파일 끝)에 둬야 이김.
- 테스트: test_b369_calcleared.py, test_b370_calmulti.py (run_all 등록), test_b367_calnote.py 갱신.

## b368 (t682) 상시 규칙 '버튼 = 고급 네온' + 공용 .neonBtn
- HANDOFF 맨 위 '상시 규칙'에 네온 버튼 규칙 추가.
- src/extra.css: `.neonBtn` (+ nb-green/crimson/cyan/violet/gold/mute, nb-sm, .on, :focus-visible, 라이트 변형, reduced-motion). 상시 애니메이션 없음.
- b367 버튼 전부 교체: +메모 추가(초록)·+보스 일정 추가(선홍)·메모 저장(초록)/취소(mute)·모달 캐릭터(시안, 선택 .on)·보스(선홍)·저장(선홍)/취소(mute)·✕ 닫기/삭제(mute nb-sm). 이전 .calnbt/.calbc/.calbi/.calndel 꾸밈 규칙은 지우고 배치만 남김.
- 테스트: tests/test_b368_neonbtn.py (run_all 등록).

## b367 (t681) 캘린더 메모 · 보스 일정
- 캘린더 날짜 상세: 날짜 머리(.caldh) 바로 아래 `+메모 추가` / `+보스 일정 추가` (.calnb). 메모 = 인라인 textarea + 저장/취소, 여러 개, 상세에 목록(✕ 삭제).
- 보스 일정 = 가운데 모달 #calBossModal (calBossRender, 상태 calBM={day,cid,slot}). 왼쪽 캐릭터 전체(activeChars, 초상화+닉네임) → 스케줄러에 켠(enabled) 보스 중 party>1 만 + N인 → 보스 고르면 부제 '닉네임, 보스 (난이도 배지)' + 시(0~23, 기본 21)·분(00~55 5분) + 저장/취소. 저장하면 모달 유지·그 캐릭터 보스 목록으로, 취소/✕/바깥 클릭 = 닫기. 상세에 시간순 목록(✕ 삭제).
- 데이터: S.calNotes={'YYYY-MM-DD':{m:{id:{t,at}},b:{id:{cid,n,slot,boss,d,p,h,mi,at}}}} — S 안이라 save()=로컬 + backupData→서버 계정 동기화 그대로. id 키 객체라 gdMerge 로 다른 PC 것과 충돌 없이 합쳐짐. 비면 날짜 키 삭제.
- 칸 배지: 날짜 숫자 옆(.caldw 안) 초록 `·메모 n개`(.calbm) → 선홍 `·보스 일정 n개`(.calbb), @keyframes calblink 2.4s opacity만(reduced-motion 이면 정지). 라이트 테마 색 따로, 모달도 Paperlogy.
- 테스트: tests/test_b367_calnote.py (run_all 등록).

## b366 (t674) 라이브 인식 중 사이트 전체 끊김·에픽빔 놓침 + 득템 축하 연출 끊김 (2차)

- 원인 ① 라이브: 0.1초 타이머들(이름·맵·프레임·상자·로그·에픽빔)이 매번 메인 스레드에서 `drawImage(video)` (1080p 1회 15~40ms) → 라이브 켜면 메인 스레드 98% 바쁨. ② 보상 맵 상자 NCC(arBoxFind/arNcc)가 메인에서 1회 50~110ms, 20초 중 ~5초 막아 에픽빔 감시(ecTick)가 1~2초씩 건너뜀 → 빔 놓침(01M6E78K: b361 0/5).
- 고침 ① src/arsnap.js(새): `arSrc()` — 라이브 트랙 복제 → MediaStreamTrackProcessor → Worker 의 OffscreenCanvas → 0.1초마다 ImageBitmap(transfer). 분석 함수는 이 비트맵에서 자름. 0.6초 넘게 안 오면·MSTP 없으면·`ARX.cfg.snap===false` 면 video 그대로. 지난 비트맵은 close 안 함(상자·해상도 판정이 await 사이에 같은 화면을 계속 그림 — 닫으면 조용히 실패, GC 회수·힙 안정 확인). arDisconnect 에서 arSnapStop. b359 arTick 타이머 안에서 arSrc() 사용.
- 고침 ② autorec.js `arBoxW()`: arNcc+arBoxFind 함수 문자열 그대로 Worker 로(템플릿은 키별 1회 전송, 화면은 transfer) → 점수 동일. Worker 실패·`ARX.cfg.boxWorker===false` 면 arBoxScoreSync(예전 메인).
- 고침 ③ 축하: 에픽빔 시트 epicbeam_s720.webp(2880x1720, 1.39MB, radial 마스크 미리 구움; 예전 3.33MB·디코드 50.8MB → 19.8MB) + 페이지 로드 때 미리 디코드 안 함(beamImgLoad 지연). 굽기 크기 min(720,576·dpr). CGQ 자동 품질 4단계(localStorage 'cgq'): 첫 12프레임 중 33ms 초과 2번이면 그 자리에서 한 단계 낮춤(입자 반·해상도↓), 끝나고 p95>33 낮춤, 3번 연속 p95≤20 올림.
- 측정(/workspace/t674): 라이브 켬 busy 98.4%→15.8%(끔 4.5→2.5%), 프레임 p95 2920→117ms. 축하(6x CPU, 라이브+PIP, 1920x1080) DPR1 프레임 14→162 · p95 947→117 · 최장 1033→367ms (DPR1.25/1.5 도 비슷). 품질 PSNR(예전 에셋 대비) 최소 46.3/46.5/39.3dB. 01M6E78K 빔 클립 저장 main 0/5 → 10/10 (36~40프레임, vt0 8.93~9.06). 그래프 compare.png·quality.png·live_compare.png·epic_reliab.png.
- 테스트: tests/test_b366_livesnap.py (에셋 크기·배포 목록·지연 로드·구운 576x344·Worker 비트맵·0.1초 타이머 drawImage(video) 0·끊으면 트랙 정지·MSTP 없으면 video·상자 NCC Worker=메인 점수·느린 첫 프레임 → 품질 자동 낮춤), test_b243 갱신.
- 남은 것: 측정 박스가 과부하라 절대값은 들쭉날쭉(같은 조건 A/B 만 비교).
>>>>>>> b366: HANDOFF


## b365 (t680) 캘린더 월 전체 머리: 결정석 / 아이템 N개 금액 / 합계 3줄
- src/app.js calMonBrk(rs): '○월 전체' 제목 옆에 `[ipc] 결정석 <calEok>` · `아이템 N개 <금액>` · `합계 <결정석+아이템>` 세 줄(어림 섞이면 ≈). 월 전체에서는 예전 '합계 … 메소 · 아이템 N개' 한 줄 대신 표시(날짜 상세는 b364 그대로). calRecs 의 activeIds 로 API 키 지운 캐릭터 제외.
- src/extra.css .calmb (아이콘 칸 18px · 라벨 · 오른쪽 정렬 금액 grid, 합계 위 구분선, 다크/라이트).
- 테스트: tests/test_b365_calmonth.py, run_all.sh 등록.

## b364 (t677) 캘린더 상세: 그 날 결정석은 날짜 옆 한 줄 합계
- src/app.js: calCry(rs) — 그 날 결정석(r.k 없는 기록) 합계를 `[ipc 아이콘] 결정석 <calEok>` 로 날짜 제목 바로 옆에 표시(날짜 상세 .caldh, 이번 달 목록 날짜 머리 .calmgh). 어림이 섞이면 ≈. 아래 목록(calRows)에는 아이템 줄만(결정석 개별 줄·날짜/시각 없음). calRecs 의 activeIds 필터 그대로라 API 키 지운 캐릭터는 합계에서 빠짐.
- src/extra.css: .calcry (다크/라이트).
- 테스트: tests/test_b364_calcry.py, run_all.sh 등록.

## b363 (t677) 보스 득템 자동 기록 라이브 화면: '영역 보기' 버튼·영역 겹쳐 그리기 제거
- src/autorec.js: 라이브 화면 제목의 `.ar-roib`(data-ar="roi") 버튼, 토글 처리(ARX.cfg.roi), arPrev 의 인식 영역 박스·라벨 그리기 삭제. 인식(arR 영역·감지 로직)은 그대로. 예전 저장값 cfg.roi 는 무시됨.
- src/extra.css: .ar-roib 네온 버튼 선택자 제거.
- 테스트: test_b287(ROI 토글 → 버튼 없음), test_b296(b297ui → 영역 보기 버튼·문구 없음), test_b301(영역 버튼 옆 라벨 → 해상도 라벨만) 수정.

## b362 (t677) 에픽빔 기록지 클립 카드 4줄 제목 정렬
- src/epicclip.js ecCard: 2~4줄 아이콘(보스·아이템·캐릭터 초상화, 없으면 ?)을 고정 칸 `<i class="ecic">` 로 감쌈, 날짜도 `<span>`.
- src/extra.css: `.ectl>div` = grid(24px 아이콘 칸 + minmax(0,1fr) 글자, 간격 8px, 줄 최소 24px, align-items:center) → 2~4줄 글자 x 동일·세로 가운데. 아이콘 22px object-fit:contain 가운데, 초상화 24px 원형, 홍옥 반지는 큰 아이콘+작은 아이콘 겹침. 긴 글자는 한 줄 말줄임. 날짜 줄은 같은 왼쪽 패딩(아이콘 칸 왼쪽 끝). 모달(.ecmeta)은 기존 가로 배치 유지.
- 테스트: tests/test_b362_ecalign.py (글자 x ±1px, 아이콘 칸 크기·x, 세로 가운데, 줄 높이, 말줄임, 다크/라이트 스크린샷), run_all.sh 등록.

## b361 (t671) 에픽빔: 캐릭터 위치에서 터지는 빔 감지(위치 이동 NCC) + 보상 맵 늦은 인식 대기
- 원인(01M6E78KBP32FWS1TJ7Y1BH70F.mp4, 빔 ≈8.9초 '선택받은…' 공지와 동시): 빔이 화면 중앙이 아니라 캐릭터(왼쪽) 위치에서 터져 고정 위치 GIF NCC 최고 0.48(<0.66). 또 drawImage 32x18 축소가 표본 추출이라 점수가 흔들림. 10.76초 세로 기둥은 미트라 상자(빔 아님).
- src/epicclip.js: `ecGrid` 로 32x18 칸 평균(area) 그레이; `ecNccShift` 템플릿을 x±10·y±4 칸 옮겨 겹친 부분 NCC(EC.last.ss); 연속 2프레임(0.6초 안) 모두 ≥`sTh`(.77) → hit(kind 'shift'), 시작 시각은 ss≥.5 로 올라가기 시작한 프레임. 기존 고정 NCC 규칙 그대로.
- 게이트 대기: hit 를 `EC.pend` 로 최대 `pendMs`(2초) 들고 있다가 보상 맵(ecCtx) 인식되면 그 hit 시각으로 클립(버퍼도 pend 기준 보존).
- 국소 세로 기둥 감지 `ecPillar`(미트라형, 폭≤5·높이≥88%·3프레임) 도 넣었으나 그건 상자 연출이라 `EC.cfg.pil=false`(기본 꺼짐).
- 검증: 레퍼런스 48개 numpy 프로토타입(/workspace/t671/ncc3.py) — 오감지 0/47(게이트 없이), 대상 영상 8.9초 감지. 사이트 파이프라인(h670.py, b360 위): vt0 9.00초, 클립 8.05~11.97초 33프레임(-946~+2972ms). 게이트는 이 영상에선 막지 않았음(빔 고점 9.06~9.25초에 이미 보상 맵) — 다만 늦게 잡히는 경우 대비 pend.
- 주의: 헤드리스에서 autorec arNcc/arBoxFind 가 메인 스레드를 수 초씩 잡아(20초 중 ~5초) ecTick 이 드문드문(≈130회/20초) → 빔 구간을 놓치는 실행이 있음(10회 중 몇 번). 규칙을 2프레임으로 둔 이유. 근본 해결은 autorec 쪽 작업 분할/워커 이동(이 작업에선 autorec.js 안 건드림).
- 테스트: tests/test_b361_epic_shift.py (shift NCC, 규칙, 기둥 합성 양/음성), run_all.sh 등록.
## b360 (t672) 보스 득템 자동 기록의 [저장/기록] = 바로 확정 (두 번 저장 없앰)

- 원인(두 번째 저장이 필요했던 곳): app.js `pendStart()` 가 보스 목록 편집용 '저장 대기' 스냅샷 `pend` 를 만들고, `save()` 첫 줄이 `pend` 가 있으면(스냅샷과 다르면) localStorage 에 쓰지 않고 return. 자동 기록도 같은 경로를 탐 — autorec.js `arRecord`→`changeDrop`(메인), `arSaleTake`(PIP 수익 칸), `arSalePick`→`ringApply`/`chaosApply`(반지·칠흑 고르기) 가 모두 `pendStart()`. 그래서 [기록하기]를 눌러도 화면만 바뀌고, 캐릭터 정보창(보스 목록) [저장](`pendSave`: pend=null→save→svPushBg)을 한 번 더 눌러야 저장·서버·합계(COMMITTED=pend.base 기준)·달력·에픽에 반영. 탭을 옮기면 `pendGuard` 가 '변경사항을 저장하시겠습니까?' 를 물음.
- 고침: `REC_AUTO` + `recAuto(fn)` — 자동 기록 경로(arRecord 의 changeDrop/arSaleTake, arSaleTake, arSalePick, arSaleDo 의 revWrite)를 감싸서 그 안에서 만든 `pend` 에 `auto:true`. `save()` 는 `pend.auto` 이고 실제로 바뀌었으면 `pend=null` 로 확정해 바로 localStorage + `svPushBg()`(= pendSave 와 같은 서버 저장). 고르기 창(반지·블빵·수익 모달)은 결과를 고른 뒤 save 할 때 확정, 고르기 전 취소는 예전처럼 아무것도 안 남김.
- 그대로: 손으로 누르는 보스 목록 칩·파티 인원 등은 예전처럼 [저장]/[취소] 대기. 단, 손으로 바꾼 저장 대기가 있는 중에 자동 기록이 확정되면 그 대기분도 같이 저장됨(스냅샷 하나라서).
- 테스트: tests/test_b360_recnow.py (메인 자동 기록·PIP 수익·PIP 반지·PIP 칠흑 = pend 없음·localStorage 반영·svPushBg 호출, 손 칩 = 대기 유지, 고르기 전 건너뛰기 = 대기 안 남음). 예전 코드에서는 4개 FAIL 확인.

## b359 (t672) 다른 탭(캘린더 등)에 있어도 보스 득템 자동 인식·PIP 갱신

- 증상: PIP 를 띄워도 '보스 득템 자동 기록' 탭을 떠나면 인식이 멈춘 것처럼 보임.
- 원인: ① PIP 내용(캐릭터 줄·보상 맵·보유 메소·이번 라이브 득템 목록)은 arPanelLive 에서만 그렸는데 첫 줄이 `#arPanel` 없으면 return → 다른 탭이면 PIP 가 그대로 멈춤(인식·기록 자체는 돌고 있었음). 0.2초 uiTimer→arLivePaint 도 #arPanel 없으면 return. ② 배너·공중 감시는 requestVideoFrameCallback 에만 묶여 있어 브라우저 탭이 뒤로 가면 1회/초(측정 21→1/s). ③ setInterval 시계는 크롬 숨은 탭에서 1초 1번(오래되면 1분 1번)으로 묶임. ④ 숨은 video 가 left:-9999px·opacity 0 → 그리기 생략 대상.
- 고침(autorec.js, arStart/arDisconnect·arPanelLive 머리·숨은 video 한 줄만): arTick/arUntick = Worker 안 setInterval→postMessage 시계(숨은 탭에서도 안 묶임, Worker 못 만들면 setInterval). 이름·맵·프레임·상자·로그·성능·PIP 갱신(uiTick 0.2초) 모두 arTick. rVFC 는 그대로 쓰되 0.25초 넘게 안 오면 Worker 시계(watchFps)로 배너·공중·아이템 감시 대신. arPipLive() = #arPanel 없어도 PIP 만 갱신(arPanelLive(div,pipOnly)). 숨은 video = 화면 안 left:0 2px opacity .01 z-index -1, data-arsrc.
- 측정(/workspace/t672 probe.py, 헤드 크롬+xvfb, 백그라운드 억제 플래그 끔): 이름·맵 10/s·상자 12.5/s 는 대시보드/캘린더/뒤 탭 모두 유지. 배너·공중 감시 뒤 탭 1/s → 24/s. PIP 캐릭터 줄: 캘린더 탭에서 전 '인식 중…'(멈춤) → 후 '트딕이 Lv.285'. 그림 tick_rates.png, pip_compare.png.
- 테스트: tests/test_b359_bgtab.py (Worker 시계·video 화면 안·캘린더 탭 루프 속도·캘린더 탭 득템 → PIP 목록 1개·닉네임 유지·rVFC 멈춤 시 대신 감시·끊으면 시계 정리).

## b358 (t659) 미트라의 분노 상자 등 공중에서 도는 아이템 인식 — 결정·큐브 외 키 공중 검사 경량화 + 각도 정밀 보정

- 원인: 결정·큐브(REWX) 외 키(미트라 상자·백옥·안대…)의 공중 전체 검사가 10도×36방향×크기 2개라 느린 PC에서 1회 1.5~2.6초 → 0.83초 회전 중 검사 2번. 또 대략 찾기 상위 8개만 정밀 확인해서 빛무리·옆 아이템에 밀려 진짜 상자가 탈락 → 회전 26프레임 중 4프레임만 .73 통과. 바닥 검사는 0도뿐이라 착지 후(10.78s)에야 인식.
- 조치: `AR_DEF` 에 `airKoStep:20, airKoRef:10, airKoScales:[1], airKoVmax:24`. `arAirScan` 의 ko 검사(KP/KO)가 이 값 사용, `arMatchCore` 정밀 단계에서 `J.aref` 면 상위 후보마다 ±aref 각도도 시도(워커 안에서도 동작). `arAirAngles(step)`. REWX 경로·eye .8·sad 기준 그대로. (`J.erF` 는 실험용 옵션, 기본 미사용.)
- 측정(t659, 30fps 26프레임, 정답 추적 기준): 4/26 → 11/26 프레임, 오검출 0, 스캔 293 → 131ms(ko 부분). 기준 영상 21개+미트라 1.5fps 전체 프레임(tools feval): 인식 1 → 3 (미트라 회전 추가), 오검출 0 → 0, 백옥 v2 유지, 데미안 안대 오탐 0.
- 테스트: tests/test_b358_koair.py (+fixtures/b358: 회전 프레임 3장·착지 후 1장, 예전 설정은 놓침 확인).
- 남은 것: 공중 밴드(y≤.72) 아래로 떨어지는 마지막 ~0.15초는 여전히 공중 검사 밖. 과부하 상태라 실시간 harness 첫 인식 시간 비교는 못 함.

## b357 (t660) 득템 축하 연출(에픽빔+불꽃·꽃가루) 끊김 없애기

- 측정: CDP 트레이스 + rAF 프레임 로거(1600x900, headless=new, CPU 1x/4x, 5회). 도구·결과·그래프 /workspace/t660 (prof.py, trace.py, chart.py, before/after/compare.png, anim.png).
- 원인: ① 첫 drawImage 때 4608x2756 빛줄기 스프라이트(약 50MB)를 메인 스레드에서 다시 디코드(Decode Image 1x ~300ms, 4x ~1s — decode() 해도 캔버스에 그릴 때 버려진 디코드를 다시 함) ② .cg-beam CSS mask-image 를 매 프레임 다시 그림 ③ 뒤 카드·헤더의 backdrop-filter blur(10px) 가 무한 반짝임 애니메이션(charGlow·tzGlint·spk·spx…)과 겹 화면 때문에 매 프레임 다시 계산(연출 중 33~50ms 프레임이 계속) ④ 화면 전체 캔버스에 입자 510개 arc/save/restore ⑤ 직전 save()+render()·블러 끄기 스타일 계산이 첫 프레임과 겹침.
- 고침(app.js celebrate 주변, extra.css 끝 b357): beamPrep — 한가할 때 fetch→createImageBitmap(다른 스레드 디코드, file:// 이면 beamImg) 로 16장을 576x344×dpr 로 줄이고 radial 마스크(70%→100%)를 구워 ImageBitmap 으로 보관(beamBake.fr), 큰 비트맵은 close. 구운 뒤엔 .cg-beam.baked 로 CSS 마스크 끔(모양 차이 평균 0.12/255). 불꽃 = 색별로 미리 그린 점 스프라이트 drawImage, 꽃가루 = setTransform 한 번(save/restore 없음), 다 탄 입자 배열에서 뺌, 캔버스 크기는 바뀔 때만, 속도는 프레임 시간 비례(60fps 기준). 연출 동안 body.cg-on → 카드/헤더/arPanel backdrop-filter 끔(카드 82% 불투명이라 거의 안 보임), cgAmb() 가 뒤 페이지 무한(iterations=Infinity) 애니메이션만 pause/play(새로 여는 창 등장 애니메이션은 그대로 — CSS 로 전부 멈추면 test_tracker4 #fMain 이 안 보임). 무거운 일(블러 끄기 스타일 계산·#congrats 투명 prep 레이아웃·아이콘 불꽃 DOM(.hold 로 멈춤)·캔버스 크기)은 celebrate() 호출 프레임에 몰고, 2 프레임 뒤 show + 불꽃 시작. 빛줄기·불꽃 시간은 첫 rAF 부터. endCelebrate 2200+34ms.
- 결과(보인 뒤 연출 구간, 5회 합): 1x p95 50.1→16.8 · p99 83.4→16.8 · >33ms 120→0 · 최장 150→16.8ms. 4x p95 66.7→16.8 · p99 149.9→33.3 · >33ms 60→2 · 최장 266.7→50.1ms. 클릭 프레임 포함 전체 최장 1x 333→67ms, 4x 1583→217ms(대부분 직전 save()+render()).
- 이 박스 메모: headless(old)는 페이지가 30fps 로 묶여 측정 안 됨 → --headless=new. 대시보드 자체가 평소 backdrop 블러로 30fps(소프트웨어 래스터) — 연출 밖은 그대로.
- 테스트: tests/test_b357_celebperf.py(구운 16장·키프레임 transform/opacity 만·cg-on/블러 복구·입자 ≤600·1x 최장 <100ms·50ms 초과 ≤1, 4x 최장 <400ms), test_b243 갱신(구운 576 캔버스·마스크 구움 허용, getImageData 캔버스 크기).

## b356 (t670) 에픽빔 탭 '☁ 서버에 저장 — 같은 넥슨 키로…' 문구 삭제
- src/epicclip.js ecCloudTxt: ok 상태는 빈 문구 → 머리말에 .eccloud 안 그림(오프라인·로그인 전·R2 꺼짐 안내는 그대로). 카드별 ☁/⏳/💾 배지는 유지.
- tests/test_b354_epic_cloud.py: ok 상태에서 .eccloud 없음·문구 없음 확인. test_b354_epic_server/cloud: wrangler.toml 에 R2 바인딩이 켜진 뒤(b355)에도 임시 설정이 중복 안 되게, 503 확인은 바인딩 뺀 설정으로.
- 실영상 확인(t670, 세렌 보상 맵 미트라의 분노 빔 ≈10.76초): 보상 맵 판정(seren/rew)은 9.1초부터 정상이나 에픽빔 점수 최대 ≈0.41 (기준 .66) → 감지 안 됨. 실제 빔은 아이템 떨어진 자리의 세로 기둥(화면 일부)이고 템플릿은 화면 전체 효과 가정 + 직전 1초 노란 스킬 이펙트가 배경 최솟값을 흐림. 감지기 조정은 따로 작업 필요(/workspace/t670/why).

## b355 (t669) 에픽빔 R2 실제 연결 · 워커 배포
- R2 활성화 확인(wrangler r2 bucket list) → 버킷 bossmaple-epic 생성 → server/wrangler.toml [[r2_buckets]] EPIC 바인딩 주석 해제.
- 원격 D1(ggoolzip-sync): schema.sql 의 epic_clips CREATE TABLE/INDEX IF NOT EXISTS 3줄만 적용(데이터 삭제 없음).
- `cd server && npx wrangler deploy` (Version b5a2a524-53da-4530-837b-ce639537cc30, env.EPIC 바인딩 확인).
- 실서버 확인: 인증 없음/잘못된 토큰 401, 업로드 200, 2MB 초과 413, 목록(per 12) 1개, 받기 바이트 일치, 없는/남의 id 404, 사이트 에픽빔 탭 '☁ 서버에 저장'(스크린샷 /workspace/t664/epic_cloud_live.png). 다른 넥슨 계정 차단은 실키가 하나라 로컬 테스트(test_b354_epic_server)로만 확인.
- 테스트 클립(e2e-test) R2 객체·D1 행 직접 삭제, 테스트 세션 로그아웃. epic_clips 0행.

## b354 (t664) 에픽빔 클립 -1초~+3초 · R2 클라우드 저장(계정 연동)
- 클립 창 pre 1000 / post 3000ms (src/epicclip.js cfg).
- 서버(server/worker.js): POST /api/epic/clip?id= (인증, ≤2MB, X-Epic-Meta, 30/분·300/일, 중복 dup), GET /api/epic/clips?page&per(기본 12), GET /api/epic/clip/<id>. 메타 D1 epic_clips(acct_hash 기준 — 같은 넥슨 계정 다른 키/PC 에서도 보임), blob R2 clips/<ah16>/<id>.ecb (ECB1 묶음). PUT 한도 안 쓰려고 POST.
- 자동 삭제 없음: epic_clips 는 USER_TABLES 밖 → syncGoneCron·kick·DELETE /api/account 후에도 남고 재로그인 시 다시 보임.
- 클라이언트: IndexedDB 는 캐시/오프라인 저장, up:0 대기 클립을 로그인·online·5분마다 업로드, 서버 목록을 받아 remote 메타 캐시, 영상은 열 때 받아 캐시. 상태 ECC.st ok/off/nolog/net, 카드 배지 ☁/⏳/💾.
- R2 막힘: 계정에서 R2 미활성(code 10042). 사용자: Cloudflare 대시보드 → R2 활성화 → `npx wrangler r2 bucket create bossmaple-epic` → server/wrangler.toml 의 [[r2_buckets]] 주석 해제 → `cd server && npx wrangler deploy`. 그전까지 /api/epic/* 는 503 r2_off, 클라이언트는 이 PC 에만 저장. 워커 배포 안 함.
- 테스트: tests/test_b354_epic_server.py (로컬 R2 임시 설정), tests/test_b354_epic_cloud.py (PC A/B·오프라인·R2 꺼짐), test_b352 기대값 갱신. 스크린샷 /workspace/t664/.

## b353 (t657) 데미안 '마력이 깃든 안대'(eye) 공중 오탐 — eye 공중 기준 .8

- 원인: 데미안 붉은 불꽃(검은 날개) 이펙트가 eye 공중 템플릿과 .737~.762 (sad 16~23) 로 맞음 → 공중 기준 .73 통과 → 기록. 데미안 영상 80.8~81.7s, 예전 v9 40.5s .739, fp_…NQ5NW .759 도 같은 오탐. 기준 영상 25개에 진짜 공중 eye 는 없음(바닥 eye 는 itemLog 경로라 영향 없음).
- 조치: `AR_DEF.airKeyThr` 에 `eye:.8`. 저장된 설정(`airKeyThr:{mc_:.7}`)도 `cfg.v353` 이전으로 eye .8 추가.
- 확인: 데미안 영상(t657 h657.py, TEACH=c7) 기록 0건 · 캐릭터 인식 98.4% · 해제 0. 기준 영상 25개(t625 harness625, TAG b351/b353s): 오탐 기록 0, 중복 0, n4 mitra 1건 기록, v2 r_white 인식 그대로. 4개 병렬로 돌리면 CPU 부하로 n4 보상 맵 판정이 늦어 mitra 를 놓칠 수 있음 → 하나씩 다시 돌려 확인.
- 테스트: tests/test_b353_eyeair.py (기본값·다른 키 그대로·예전 저장 설정 이전).
- 번호: b352 는 다른 작업자(에픽빔 기록지).

## b352 (t657) 새 탭 '에픽빔 기록지' (캘린더 바로 뒤)
- 탭 아이콘: 사용자 GIF 2번째 에픽빔 모션 중 가장 밝은 프레임(6번) 원형 크롭 40px PNG 를 body.html 에 data URI 로(새 에셋 폴더 없음 → pages_dist.sh 변경 불필요). TABS 에 'epic'.
- src/epicclip.js (build.py 가 autorec 스크립트 뒤에 붙임, autorec.js 수정 없음): 화면 공유(ARX.video, 테스트는 ARX.testSrc)를 10fps·높이 240 JPEG(q .72)로 롤링 버퍼.
- 감지: 32x18 회색, 0.6~1.5초 전 최솟값 배경 대비 밝아진 양(평균 ≥12)을 GIF 프레임 3~8 템플릿 6개와 NCC. 0.6초 안 ≥.66 두 번 또는 ≥.80 한 번 → 첫 히트 프레임이 기준(t0). 쿨다운 12초. 게이트: 보상 맵(ARX.rew.boss===ARX.det.boss / arRewMap / arBossState()==='rew')일 때만. 실제 영상 48개 중 오감지 1(전투 흰 섬광, 게이트로 막힘).
- 저장: t0-3초 ~ t0+7초 프레임을 IndexedDB 'mbtEpicClips'(meta: 보스·난이도·아이템·캐릭터·포스터, frames: JPEG 배열). 이 브라우저에만.
- 연결: window.arSessAdd 를 감싸 자동 기록(보스 같고 t0-30초~+90초)을 클립에 붙임. 난이도는 ARX.det.diff.
- 화면: 4x3=12개/페이지 + 번호 페이지, 카드 제목 4줄(KST 날짜시간 / 보스 아이콘·이름(난이도) / 아이템 아이콘·이름 / 캐릭터 초상화·닉네임). 카드 클릭 → 가운데 모달(캔버스로 프레임 재생, 진행바, Esc/바깥 클릭 닫기). CSS extra.css b352.
- 테스트 test_b352_epicbeam (tests/fixtures/b352: 게임 화면+GIF 합성 webm, 같은 밝기의 흰 섬광 webm).

## b351 (t657) 메소 저장 안 됨(데미안 실화면) + 캐릭터 세션 잠금 + PIP 얼굴 아바타·[이 캐릭터예요]·보유 메소 칸
- 메소 원인: arMesoNow 가 저장 전 이름 칸 전체(밝은 돌 배경 포함)를 다시 OCR('.280 900 아오 오우') → cid1='' → why:'name' 으로 버림. 메소 값(20억 1357만 4797)은 맞게 읽고 있었음. 고침: 이름 다시 읽기 대신 잠긴 캐릭터(ARX.det.cid) 사용.
- 이름: 홀드유웨이컵 이 '돌드유웨미컵/들드…' 로 읽힘(ㅎ→ㄷ). arSylM: 5글자 이상은 초성 하나 틀림 허용(strong 유지). arNameVote2 의 '드' 막기(t586)는 3글자 이하 이름만(트딕이/드딕이 혼동 보호 그대로).
- 캐릭터 잠금: arCidPut/arCidDrop/arBlackTick, ARX.nLock{cid,t,seen,src}. 다른 등록 캐릭터로 바꾸기 = 3번 이상·2초 이상 연속 확인. 풀기(미인식) = 잠금 뒤 1.5초 이상 검은(로딩) 화면이 끝난 뒤 다른 이름 4번·3초 이상. 그 밖의 한때 읽기 실패·다른 이름은 무시. arNameTeach·arDisconnect 가 잠금 설정/초기화.
- PIP: 캐릭터 줄 28→38px, 아바타 34px, 캐릭터 이미지(300×300) 축소 없이 object-position 50% 52%(얼굴; 예전 24px+60% = 몸통). 미인식+연결 중이면 줄 안에 작은 고르기+[이 캐릭터예요](PIP 문서에도 arTeachClick 리스너). 캐릭터 줄과 '보상 맵 인식' 사이 .ar-pipmeso: 머리줄 '보유 메소 (MM/DD HH:MM)'(마지막 인식 시각, 브라우저 시간대) + 금액('20억 1357만 4797', 메소 글자 뺌), 없으면 '-'. 값 = 이번 연결에서 읽은 ARX.mesoSeen(cid 같을 때) → 없으면 저장된 mesoOf(c). AR_PIP_H 318 → 368(+10 줄, +40 칸).
- 참고: 같은 작업 폴더를 쓰던 다른 작업자의 b350(탭 글꼴) 커밋 cc3ebd7 에 이 PIP CSS(extra.css .ar-pipchar/.ar-pipmeso)가 먼저 섞여 들어감 — JS 는 이 b351.
- 테스트: test_b351_mesoname(새, fixtures/b351/live_meso_stone.jpg), test_b351_pipmeso(새, fixtures/b351/look.png, pip_meso.png/pip_teach.png), b341/b346(320×368, 모니터 y=336)/b349 갱신, b348 드 규칙 체크를 3글자 이름으로.

## b350 (t657) 위 탭 전부 Paperlogy 글꼴
- extra.css 끝: `html body nav.tabs button{font-family:'Paperlogy',…}` — 캘린더 탭(b340)과 같은 글꼴. 색·네온(캘린더 노랑, 자동 기록 빨강, 나머지 시안)은 그대로.
- 크기 측정(1600px, 15px): 글자 높이 18px·버튼 높이 30px 동일, 폭은 +1~2px(Paperlogy 가 Pretendard 보다 약간 넓음) → 글씨가 줄지 않아 네모 크기는 그대로 둠.
- 테스트: test_b340_calfont 갱신(모든 탭 Paperlogy, 탭 높이 ≤30).

## b349 (t655) PIP 맨 위 현재 캐릭터 한 줄
- arPipOpen 이 PIP body 에 .ar-pipchar 를 '보상 맵 인식' 칸(cb) 위에 붙임. arPanelLive(0.2초 그리기)가 ARX.pip 있으면 arSetH 로 갱신: 아바타(avatar) · 이름 · Lv/직업 · 월드(대시보드 캐릭터 칸과 같은 값), 없으면 '인식 중…'(연결·이름 칸 있음) / '미인식'. 열 때 한 번 바로 그림.
- AR_PIP_H 286 → 318 (+32 = 줄 28px + 간격 4). 스크롤 없음(평소·2인 수익 칸). CSS extra.css '.arpipw .ar-pipchar'.
- 테스트: test_b349_pipchar(새, /workspace/t655/pip_char.png·pip_char_sale.png), b341/b346(320×318, 모니터 y=361)/b347(≤320) 갱신. 전체 run_par: b213(기존), b288 '못 찾음 ≤10%' 는 b348 에서도 같은 실패(이 환경에서 불안정, b349 무관).

## b348 (t655) 메소 인식 범위 확인 + 닉네임 미인식(홀드유웨이컵) 고침
- 메소: 인벤/창고 메소 칸은 이미 화면 전체 NCC 탐색(arMesoFind, b297) — 고정 영역 아님. 실화면(tests/fixtures/b348/live_inv.jpg, 1920x1080, 1920b s=1.406) 에서 인벤 왼쪽 위 sc .991, 3억 3717만 4797 정확. 창을 오른쪽으로 옮긴 합성(live_inv_moved.jpg)도 찾음. 창고(sto)는 stoInv 위치에서 고정 오프셋으로 유도(가정, 그대로).
- 닉네임 원인: ① 상태바 이름 칸(540px)이 어두운 바 끝을 넘어 밝은 돌 배경까지 → max(rgb)>150 이 돌을 글자로 읽어 OCR 쓰레기. ② 이름에 '드' → t586 규칙(드 이름은 OCR 투표로 안 정함)에 걸려 영원히 확정 못 함 → 음절 틀도 OCR 확정 뒤에만 배우므로 구조적으로 인식 불가.
- 고침: arNameWatch 가 T 없을 때도 arNameHp 의 글자 끝(x1+30)까지 잘라 OCR. AR_ICL 에 ㅎ→ㅇ 묶음(18:11). 미인식+연결 중이면 캐릭터 칸에 캐릭터 고르기 + [이 캐릭터예요](arTeachHtml/arNameTeach): det.cid 설정(nameSrc '직접') + 새 프레임 2장으로 arSylLearn → 다음부터 음절 인식. 드 규칙은 유지(test_b320).
- 테스트: test_b348_nameinv(새). 스크린샷 /workspace/t655/b348_teach.png. test_b319 트딕이 1건·test_b213(b215 아이콘 높이) 는 HEAD 에서도 실패(기존).
- 그래도 안 되면 필요한 것: 상태바 PNG 원본 캡처(JPEG 말고) + 디버그 로그의 ARX.nameText / nSylSc.

## b347 (t651) PIP 위치 안내 없앰 + 창 높이 최소화 (630 → 286)
- 위치 안내(.ar-piphint '메이플 창 오른쪽 가운데로 끌어 두세요 x≈…' + [확인]) 와 arPipHint 삭제. arPipPlace 의 moveTo 시도·ARX.pipPos 계산은 그대로(막혀도 아무 표시 없음). 자동 열기·만료 시 [PIP 창 열기] 한 번 클릭 안내(#arPipAsk)·기존 PIP 버튼 그대로.
- 크기: 처음 크기 = 최소 크기 = 320×286 (AR_PIP_H, 예전 카드높이+230+250 ≈ 630). 크게는 자유, 작게는 arPipMin 이 되돌림(b341 그대로).
- 배치(extra.css body.arpipw, arPipStyles 가 PIP body 에 붙임 — 페이지 쪽 모양은 안 바뀜): body = 100vh 세로 flex, 상태 칸(보상 맵 인식) 촘촘하게 flex:none, 아래 한 칸이 남은 높이를 씀. 득템 목록(.ar-prl)은 그 칸 안에서 스크롤(줄 높이 ~20px).
- 수익 기록/반지·칠흑 고르기 칸(.ar-pipsale)이 떠 있는 동안 body.ps-on → 득템 목록 칸 숨기고 그 자리 사용(arPipSale 에서 토글, DOM 순서는 그대로 piprec 뒤). 넘치면 그 칸만 스크롤(칠흑 상자 고르기·2인 수익 칸 = 286 에서 딱 맞음).
- 글꼴·여백·아이콘(득템 16px, 수익 22px, 고르기 20px)·수수료 버튼 작게.
- 테스트: test_b347_pipshort(새, pip_idle.png·pip_sale.png), b346(320×286, 안내 없음, 모니터 y=377), b341(320×286) 갱신. 스크린샷 /workspace/t651/.

## b346 (t650) PIP 기본으로 열기 + 메이플 창 오른쪽 가운데 위치
- arConnect: 화면 공유 성공 → arStart 뒤 arPipAuto(). navigator.userActivation.isActive(확인 클릭의 사용자 동작이 공유 창 고르는 동안 남아 있음)면 바로 arPipOpen. 만료(공유 창에서 5초 넘게 고름)·실패면 #arPipAsk(오른쪽 가운데 초록 네온 안내, [PIP 창 열기] 한 번 클릭) — PIP 열리면 숨김. 기존 PIP 버튼 그대로.
- arPipTarget(W,H): track.getSettings() width/height ÷ devicePixelRatio = 메이플 창 CSS 크기(화면보다 크면 자름). displaySurface='monitor'(또는 화면 크기와 같음) = screen.availLeft/Top 부터, 'window' = 창 위치를 알 수 없어 화면 가운데에 있다고 가정(window.screenX/Y 는 브라우저 창이라 안 씀). x=왼쪽+폭-PIP폭, y=위+(높이-PIP높이)/2, 화면 안으로 자름. ARX.pipPos 에 저장.
- arPipPlace: 열린 뒤 w.moveTo(x,y) 시도 → 120ms 뒤 screenX/Y 가 안 맞으면 PIP 맨 위 안내(.ar-piphint, '오른쪽 가운데로 끌어 두세요 x≈,y≈', [확인] = localStorage arPipHint1 로 다시 안 보임).
- **브라우저 한계**: Document PiP 스펙 3.2.1 + 크롬 = moveTo/moveBy 막음, requestWindow 에 x/y 옵션 없음(WICG issue #34). 그래서 사이트가 위치를 정할 수 없음. preferInitialWindowPlacement 를 안 쓰므로 크롬이 사용자가 마지막에 끌어 둔 위치·크기를 다음에 다시 씀 = 한 번 옮기면 그 자리. 크기·최소 크기(b341 320×630 정도)는 그대로, 끌기 자유.
- 테스트 tests/test_b346_pipauto.py (가짜 PiP iframe·userActivation·getDisplayMedia 1366×768 창/1920×1080 모니터). 스크린샷 /workspace/t650/pip_auto.png, pip_ask.png.

## b345 (t649) 캘린더 v3: 탭 아이콘·이번 달 기본 선택·목록 날짜/시간
- body.html: 캘린더 탭 버튼 앞 인라인 SVG(.calico, 노랑 네온 drop-shadow).
- app.js: 캘린더 탭 진입 시 calMon=null·calDef=0 → renderCal 이 calSel='M:'+calMon 로 '이번 달 합계' 기본 눌림.
- calRecs 에 ts(처치 시각 at[slot]) 추가. calWhen/calRows: 아래 목록(달 상세·날짜 상세 .calml-day)에 '날짜' 열, 정확='M/D HH:MM', 추정='≈M/D'(시간 없음), 날짜만 있으면 'M/D'.
- extra.css: .calmr 6열 그리드(정렬 유지), .calmrt tabular-nums.
- 테스트: test_b345_calv3(새, cal_v3.png). b338 6열·day 목록 반영, b334 글꼴 체크를 Paperlogy(b340) 기준으로 갱신.

## b344 (t648) PIP 에서 반지 상자·칠흑 장신구 상자 고르기
- arSaleTake: PIP 열려 있으면 반지 상자·chaosbox 도 줄에 넣음(pick:'ring'|'cb', 고르기 전엔 저장 안 함). PIP 닫혀 있으면 원래 openRing/openChaos 창.
- arPipPickH: 반지 = 페이지 반지 창과 같은 선택지(리4·컨4·생명의 연마석(r_life 만)·꽝), 칠흑 = CHAOS_PICK 아이콘 목록. 2열 격자(PIP 최소 폭 320 에 맞춤).
- 고르면 arSalePick: 반지 = app.js ringApply(chooseRing 에서 빼낸 함수), 칠흑 = chaosApply(openChaos 와 같은 저장) + 2인 이상 'auto 분배' s. 그 뒤 b342 가격 칸(ik 'ring:r4'/'g_life'/'cb:eye', admPriceOf 미리 채움). 꽝 = 수익 없이 끝. 고르기 전 [기록하지 않기] = 창 닫기처럼 아무것도 안 남김.
- 테스트 tests/test_b344_pippick.py. 스크린샷 /workspace/t648/pip_ring.png, pip_pitched.png.

## b343 (2026-11-03 KST) — Paperlogy 글꼴 배포 누락 수정
- b340의 fonts/*.woff2 가 tools/pages_dist.sh 배포 목록에 없어 사이트에서 404(HTML) → 캘린더가 대체 글꼴로 보였음. fonts/ 폴더를 _site 에 복사하도록 추가.

## b342 (t646) PIP 빠른 수익 기록 칸
- arRecord: PIP 열려 있고 반지·칠흑 상자가 아니면 changeDrop(모달) 대신 arSaleTake — pendStart, dropMap[key]=1, 2인 이상이면 modeMap[key]='s'(자동 분배), save/render, ARX.saleQ 에 줄 세움.
- .ar-pipsale(득템 목록 아래): 아이콘·이름·보스, 최저가(admPriceOf 미리 채움, 수정 가능), 수수료 버튼(1인=판매, 2인+=판매+분배 — askRev 와 같음), [기록하기]/[기록하지 않기]. 맨 앞 아이템이 바뀔 때만 다시 그림(입력 포커스 유지).
- [기록하기] = app.js revWrite (askRev ok() 를 빼낸 함수, 저장 형식 동일) / [기록하지 않기] = 득템만 저장('기록 없이 저장'). 득템이 취소되면 줄에서 건너뜀. 새 엔드포인트 없음.
- 테스트 tests/test_b342_pipsale.py (1인·2인·줄 세우기). 스크린샷 pip_record.png.

## b341 (t646) PIP 창 처음 크기 = 최소 크기
- arPipOpen: W0=max(320,카드 폭), H0=카드 높이+16+230(득템 목록)+AR_PIP_SALE_H(250, b342 수익 기록 칸) 로 requestWindow.
- Document PiP 는 최소 크기 옵션이 없음 → arPipMin: resize 때 W0/H0 보다 작으면 w.resizeTo 로 되돌림(try). arPipMinCss: html/body min-width/min-height(되돌리기 안 되는 환경 = 스크롤). 키우기는 자유.
- 테스트 tests/test_b341_pipmin.py (iframe 가짜 창, resizeTo=iframe 크기, border:0 이어야 inner 크기 맞음). 스크린샷 pip_min.png.

## b340 (t646) 캘린더 탭 전용 Paperlogy 폰트
- fonts/Paperlogy-{4Regular,6SemiBold,7Bold}.woff2 = TTF(/workspace/t646/font) pyftsubset 서브셋(한글 AC00-D7A3·자모·Latin·CJK 문장부호 전부 유지, ~138KB).
- src/extra.css 끝 b340 블록: @font-face(font-display:swap) + `.calwrap`, 캘린더 탭 버튼에만 적용. 디지털 숫자 폰트 쓰는 곳은 그대로.
- renderCal 의 #charList 폰트 복사 코드 제거. 테스트 tests/test_b340_calfont.py (임시 사이트에 fonts/ 복사 필요).

## b339 (t645) 이 달 전체: 정렬 + 날짜 칩
- 목록 줄(.calmr)을 고정 grid로 바꿈: 아이콘 24px | 아이템 38% | 보스 24% | 캐릭터 18% | 금액(오른쪽). 금액 말고는 모두 왼쪽 정렬이고, 넘치면 말줄임. 머리줄(.calmrh) 추가. 날짜 상세의 캐릭터별 줄(.caldcr)도 고정 grid.
- 날짜별 긴 목록 대신, 기록 있는 날짜만 칩으로 보여 줌('10/22 ≈92억', 노랑 네온). 누른 날짜 하나의 목록만 아래에 나옴(calMD, 기본 = 가장 최근 날짜). 목록 제목을 누르면 그 날 상세로 감.
- test_b338: 칩·열 x 위치·정렬 검사로 고침.

## b338 (t643) '이번 달 합계' 버튼 → 이 달 전체 상세
- .calsum을 button[data-calmonth]로 바꿈(노랑 네온, 다크·라이트). 누르면 calSel='M:'+calMon이 되고, 날짜 상세와 같은 #calDet 칸에 'M월 전체'를 보여 줌: 합계·아이템·캐릭터별 금액 + calMonList(날짜별 묶음: 아이콘·이름/결정석·보스·캐릭터·금액·≈, 세로 스크롤). 다시 누르거나 ✕를 누르면 닫히고, 날짜 칸이나 묶음 제목을 누르면 그 날로 바뀜.
- calRecs 레코드에 bs(보스 이름 또는 '이름(난이도)') 추가. calDay(R,day)의 day에 함수를 넘기면 여러 날을 합산함.
- test_b338_monthlist.py 추가.

## b337 (t642) 탭 이름 '캘린더' + 노랑 네온 박스
- 탭 이름 분석 캘린더 → 캘린더. 달력 제목은 원래 "YYYY년 M월"이라 바뀐 게 없음.
- extra.css: [data-tab=cal]의 --nb1/--nb2/--nbtx만 노랑으로 바꿈. b318 자동 기록(빨강)과 같은 방식이고 다크·라이트 둘 다 지정. 다른 탭은 그대로.
- tests: test_b337_caltab.py 추가, test_tracker14와 test_b334는 새 이름으로 고침.

## b336 (t641) 분석 캘린더 — 이미 있는 기록 채우기
- 화면은 저장된 기록에서 바로 계산한다(`calRecs(D)`). 대상은 S.history, S.monthHistory, 이번 주 weekSummary/monthSummary. 차이 기록(b334 log)은 날짜를 찾는 힌트로만 쓰고 금액에 더하지 않으므로 같은 기록이 두 번 잡히지 않는다.
- 날짜 정하는 순서:
  - 주간: c.wat 처치 시각 → 그날. calTick이 D.pin[week][id]에 wat를 박아 두므로 리셋 뒤에도 남는다.
  - 월간: mdate/mdates → 그날. 없으면 mweeks, 그것도 없으면 월 1일이고 ≈로 표시.
  - 아이템·판매금: 처치일. 없으면 그 기간에 log에서 처음 늘어난 날.
  - 그 밖에는 그 주 목요일(리셋일)에 넣고 ≈(.calap)로 표시.
- activeIds()로 걸러서 키를 지운 캐릭터는 빠진다. 서버 호출은 새로 없다.
- calDay(R,day) 반환값은 {m,ap,it,ia,by}. test_b336_backfill.py 추가, test_b334는 새 시그니처로 고침.
- 한계: 지난 기록에는 처치 시각이 없어서(wat는 이번 주만 있음) 목요일 ≈로 들어간다. pin은 이 브라우저에만 저장된다.

## b335 t639 — PIP 창에 이번 라이브 득템 목록 (2026-11-03 KST)
- PIP(b332) 창의 '보상 맵 인식' 칸 바로 아래 .ar-piprec 카드: '이번 라이브 득템 N개' + 목록(시각 HH:MM:SS·아이콘·이름·캐릭터, 최신이 위, 180px 넘으면 스크롤).
- ARX.sessRec: arRecord 자동 기록 성공 때 arSessAdd(최대 500), arStart(라이브 시작)마다 비움. runRec(30개, 하네스용)은 그대로.
- PIP 열 때 arPipRec() → 중간에 열어도 전체 목록. arSessAdd·arPanelLive 마다 갱신(arSetH, 서버 호출 없음). PIP 창 높이 +230.
- 테스트용 export: window.arSessAdd / arPipRec / arDisconnect. (주의: 페이지의 맨 이름 AR 은 다른 전역 — autorec 상태는 window.AR)
- '창을 공유중입니다' 아래 막대 = 크롬 자체 화면 공유 표시줄 → 웹페이지에서 숨길 수 없음('숨기기' 버튼은 사용자만).
- 테스트: tests/test_b335_piplist.py. run_par: b213·b288만 실패(기존 불안정).

## b334 t639 — '분석 캘린더' 탭 (2026-11-03 KST)
- 상단 탭 '득템 분석' 바로 오른쪽 'cal'(TABS·render 사전·body.html). renderCal(): 네온 월간 달력(다크/라이트, 글꼴 = #charList 계산값 복사), ‹ › 달 이동·'오늘' 버튼, 오늘 칸 분홍 네온, 헤더 = 이번 달 합계(억 메소·아이템 수).
- 칸: 날짜·그날 수익(억 메소; 원화 환산 함수가 없어 메소만)·아이템 아이콘+이름 2개·'+N개 더'. 칸 클릭 → 아래 상세(#calDet: 아이템 목록 xN·합계·캐릭터별 수익/아이콘), 다시 클릭/✕ 닫기.
- 데이터: 날짜별 기록이 원래 없음 → render() 첫 줄 calTick() 이 캐릭터별 이번 주/이번 달 (결정석 meso + 판매 revSum, 아이템 개수)을 localStorage 'mapleBossTracker.cal' 의 snap 과 비교해 차이를 오늘(KST) log[날짜][캐릭터id] 에 더함(줄면 뺌). 주·달 바뀌면 그 부분 기준 0. pend(저장 대기) 중엔 건너뜀. 서버 호출·S 변경 없음(동기화 안 됨, 이 브라우저 기준).
- 처음 켤 때는 기준만 잡음 → 배포 날부터 쌓임(과거 날짜 없음). 다른 기기에서 받은 기록도 받은 날에 들어감.
- 표시 = activeIds()(키 지운 캐릭터 제외).
- 테스트: tests/test_b334_calendar.py, test_tracker14 탭 순서 갱신. run_par: b213·b288만 실패(기존 불안정).

## b333 t638 — 보상 맵에서는 아이템 1번만 맞아도 기록 (2026-11-03 KST)
- AR_DEF.confirm 2→1, 저장값 1회 이주(cfg.v333). 이후 사용자가 바꾼 값은 유지.
- arNeed(): confirm<2 여도 mapSt.kind 에 'r'(보상 맵) 이고 맵 이름 OCR(ARX.mapText)이 비어있지 않을 때만 1회, 아니면 2회 (맵 이동 중 오탐 방지 — v9 40.5s eye 오탐 사례). arAirBatch/arTrack/배너 3곳 사용. 위치 중복제거·드롭표 필터는 그대로.
- 1x 25개 영상: n4 mitra@랫파티 x1, v2_2020 r_white@킬더머신 x1 새로 잡힘(둘 다 정답), 나머지 m4 와 동일. 중복·오탐 0. 결과 /workspace/t625/h/*_b333c.json.
- 테스트: tests/test_b333_confirm1.py, test_b286 구방식 구간은 confirm=2 로. run_par: b213·b288·b239만 실패(기존 불안정).

## b332 t636 — '보상 맵 인식' 칸 PIP 모드 (2026-11-03 KST)
- '보상 맵 인식' 카드 제목 오른쪽에 네온 초록 'PIP' 버튼(.ar-pipb). 누르면 Document Picture-in-Picture(documentPictureInPicture.requestWindow, 크롬/엣지 116+)로 칸(.ar-cboss) 자체를 항상 맨 위 작은 창으로 옮김. 페이지엔 자리표(.ar-pipph 'PIP 창에 표시 중 · 되돌리기').
- 스타일: 페이지 styleSheets 규칙을 PIP 문서 <style> 로 복사(실패하면 <link>), html/body 속성(data-theme 등) 복사 → 다크 테마·글씨체 그대로.
- 실시간: arPanelLive 가 arPipQ() 로 옮겨진 칸을 계속 arSetH (서버 호출 없음). arFitBoss0 도 PIP 칸 사용.
- 닫기: PIP 창 닫기/버튼 '닫기'/자리표 '되돌리기' → pagehide → arPipBack 이 칸을 제자리로.
- 미지원 브라우저: 칸 안에 '크롬/엣지 최신 버전(116 이상)이 필요해요' 4초.
- 테스트: tests/test_b332_pip.py (headless 는 iframe 으로 requestWindow 흉내). test_b326 제목 비교를 startswith 로. run_par: b213·b288·b239만 실패(기존 불안정).

## b330 t630b (2026-11-02)
- 전투 맵에서 상자를 먼저 찾으면 래치(ARX.rwl)가 난이도 없이 잡혀 세렌 하드 v2의 백옥 반지 상자가 후보에서 빠지던 회귀 수정: arBossState에서 같은 보스 맵(mapSt)의 난이도로 diff0/det.diff/rew.diff 채움. v2 r_white .892 다시 잡힘. run_par: b213·b288만 실패(기존 불안정).

## b329 t627/t630 — 보상 맵 이름 = 이미지 템플릿(닉네임 방식) + 전투 맵에서도 그 보스 상자 찾기 (2026-11-02 KST)

- src/autorec.js `arMapTpl*`: 맵 이름 칸(왼쪽 아이콘 57 UI px 뺌)을 화면 그대로 크기(q=1.0667)로 잘라 흰 글자만 남긴 그림을 NCC 로 비교. 템플릿 있으면 OCR 전에 바로 확정(≈1~30ms, OCR ≈600~1500ms). 없으면 예전 OCR+b328 완화 그대로.
- 자동 학습(모든 보스, 새 보스 포함): OCR 이 표의 보상 맵(arDetectBMap sc≥.8)이고 같은 보스 상자 확인(rwl/lock) + 이름 줄 하나만 깨끗(높이≥12·폭≥60·잉크 4~60%) + 0.5초 넘게 떨어진 2번째 같은 그림(NCC≥.9)일 때만 평균 내 localStorage 'arMapTpl' 에 저장. 이름은 표의 정식 이름 '맵 <난이도>'(오독 글자 아님). 다른 템플릿과 ≥.85 닮으면 저장 안 함.
- 매칭: 최고 ≥ .80(t630: 다른 영상 같은 맵 .82~.90, 다른 맵 ≤ .52) + 다른 맵 템플릿보다 .05 이상. 이름 줄 안을 2px 간격으로 훑음(지역명 있다 없다 함). cfg.mapTpl=false 로 끔.
- AR_MAPTPL(기본 9개): t625/t602 영상에서 위 규칙으로 저장된 것 (/*@MAPTPL*/).
- t630(새 영상 10개, Lv.282 랫파티): arRewMap 이 전투 맵(b) 상태에서도 60초 동안 그 보스 상자만 찾음 — 보상 맵 이름을 못 읽은 사이 상자가 0.5~1초만 보이고 열려 놓쳤음(대적자 15.5초 .85, 루시드 악몽의 시계탑 .83). 전투 화면 그 보스 상자 점수 ≤ .59.
- 한계: 세렌(n4)·듄켈(n6)은 상자가 여는 이펙트에 덮여 점수 .80/.51(세렌 배경만으로 .82라 thr .9 못 내림) → 상자 인식 안 됨.
- 테스트: tests/test_b329_maptpl.py (처음 OCR 604ms → 다음 템플릿 1.3ms, 저장 안전 규칙, 새로고침 유지, 두 맵 구분, 기본 템플릿, 전투 맵 상자 찾기).

## b328 t625 — 보상맵 9개 득템 기록 점검: 상자 인식 실패 4건 수정 + 잡템 기록 끔 (2026-11-02 KST)
- 실패 v3 진힐라: 상자가 캐릭터·날개 이펙트·데미지 숫자에 가려져 전체 NCC .53~.72. 수정: arBoxScore가 문턱 미달이면 위/아래/좌/우 절반 템플릿(arBoxParts) 점수 −AR_BOX_PART_PEN(.1)과 비교. cfg.boxPart=false로 끔.
- 실패 v5 듄켈: 맵 OCR '끝에'→':메' 오독 → ':' 분리 뒤 이름 불일치 → mapSt 없음 → 상자 검사 안 함. 수정: arDetectBMap에서 줄 끝 <태그>가 있고 6글자 이상 이름의 끝 4글자가 다른 보스와 겹치지 않으면(arTail4) .8.
- 실패 v4 대적자 이지: 상자는 13.6~14.5초에만 보임. 전투맵→보상맵 바뀜을 2번째 OCR(15.9초)까지 기다려 놓침. 수정: arMapState에서 같은 보스, 정확일치(sc≥1) 보상맵('r')으로 바뀌는 경우는 바로 반영.
- v2 세렌: 상자는 인식했지만 '세르니움 왕궁 메인홀'이 '황궁 메민홀'로 읽혀 arRwlSim .25 → 래치 풀림 → 보스 모름(후보 130) → 백옥 반지 상자 놓침. 수정: arRwlSim에서 arDetectBMap 기준 같은 보스 보상맵이면 1. 이제 r_white 기록됨.
- 잡템(AR_REWX 큐브·결정)은 사용자 요청으로 기본 후보에서 빼고 cfg.rewx===true일 때만 넣음. 드랍 테이블 아이템은 모두 아이콘 있음(반지 상자 5종 포함).
- 결과(0.1초 재생, 수정 후): v1 4.08s · v2 9.67s(r_white) · v3 23.52s · v4 14.36s · v5 8.46s · v6 41.55s · v7 3.38s · v8 34.23s · v9 30.54s. t602 영상 6개는 대적자 상자만 나오고 다른 보스 오탐 없음. 잡템 기록 0건(이전: 겟로스트로바 mc_b/ipc/mc_g).
- 테스트: tests/test_b328_box.py, fixture tests/fixtures/b328/*.jpg (실영상 프레임).

## b327 t622 — OCR 확정 이름의 새 음절 자동 저장 (arSyl, localStorage)
- 이전: 이름 전체 템플릿(arNTpl)은 t583부터 기본 꺼짐(cfg.nameTpl), 음절 저장은 없었음.
- arSylLearn(cid): OCR 정확일치 확정 때 호출. 저장 조건: 전부 한글이고 모르는 음절 있음, x1이 x0+n·P의 [-0.6P,+2] 안, 칸 밴드 최소/최대 ≥ .4(흐린 칸 거절), 꼬리 ≤ .25, 이미 아는 음절 NCC ≥ .85(정렬 확인), 2번 확정되고 두 잘림의 NCC ≥ .9, 기존 음절과 NCC < .9(충돌 없음). localStorage 'arSyl'에만 저장하고 서버 호출 없음. arSylLoad가 AR_SYL에 병합.
- 인식 게이트(.85/.04/꼬리/목록 유일)는 그대로.
- test_b327_sylearn.py 11 PASS: 겟·바 학습 → 다른 이름 로바를 음절로 4.5ms에 인식, B22 흐린 화면 거절, 새로고침 뒤 유지, 목록에 로바 없으면 미확정. fixture A_041_roba.jpg.
- 전체 테스트: 알려진 실패 b213/b288만(b239·b283은 재시도 통과).

## b327 t620 — 캐릭터 닉네임 음절 템플릿(실프레임 컷) 정확일치 인식
- arNameHp(k 배율) span 규칙: 간격≥10k·x≥45k 뒤 첫 잉크를 x0로(Lv 숫자에 걸리던 x0=-1 해결).
- AR_SYL: 실영상 프레임에서 자른 음절 10종(겟 다 래 로 린 바 버 소 스 트) 28×44@k=2. arNameSylTick → nameSrc='음절'. 편집거리 허용 없음: 셀 NCC≥.85, 타 음절 대비 +.04, 꼬리 에너지≤.25, 목록 중 정확히 1개만 통과해야 확정. 미지 음절이면 기존 OCR투표·학습이미지로 폴백. cfg.nameSyl===false로 끔.
- 소다 0.1s 프레임 38ms 확정, 영상 B s=1부터 c2, 드롭 3종 겟로스트로바로 1회씩 기록, 영상 A s=1~178 c2(드롭 없음).
- 8.8s/24.9s mc_b 후보(.71, 화면 왼쪽 끝)는 기록 임계 미만이라 기록 안 됨.
- t621 조사: WZ(UI_000) 글리프 비트맵 없음. 폰트는 이름 문자열만(MD모리스9 4447회, 돋움 274, 굴림 79 …). 굴림/돋움 내장 비트맵 strike(11~14px, 볼드·배율 1.2~1.6) 대조 NCC≤.39 → 불일치. 상태바 닉네임 폰트 미확정(MD모리스 추정, 파일 없음).
- 테스트: tests/test_b327_syl.py 13 PASS.

## b327 t619 1단계 — 보상 맵 공중: 결정·큐브 후보 + 공중 전용 워커 (2026-10-31 KST)
- 보상 맵(rwl)일 때 공중 후보에 결정(ipc/ipcm)·큐브(mc_b/mc_g/mc_s, WZ 원본 2730034/2711033/2711032) 추가, 공중 후보에서 emo_/dif_ 제외.
- REWX 키만 회전 불변 빠른 검사(airKeyScales·airKeyThr .7·airKeySad 30, 묶음 대표 위치 공유), 나머지(백옥 등)는 b289 방식 그대로 — 섞으면 백옥 놓침(b289/b292/b293).
- 공중 검사 전용 워커 ARX.wl.air (+ air2: 보상 맵에서 나머지 아이콘을 기다리지 않고 따로). 바닥 검사(0.23초) 뒤 줄 서기 제거 → 영상 B 21~22.5초 공중 검사 62→239회/8초.
- arAirBatch: 같은 키는 한 프레임 최대 개수로 셈(기록은 기존 규칙대로 보스·아이템당 1번).
- 남은 일: 이름 글꼴 매칭(#6) — 영상 B에서 캐릭터(cid) 확정이 늦어 보류(pend 3)만 되고 기록 안 되는 실행 있음.

## t602/t603 (2026-10-31 KST) 원본 영상 실험 → 클리어 시간 제거 · '보상 맵 인식' 카드 · 캐릭터 이미지 즉시 인식
- 클리어 시간 측정 완전히 제거(남은시간·체력바·PRACTICE, 자동 기록 탭 줄, 보스 카드 'N분 N초'). S.clears 데이터는 보존·표시만 안 함. 옛 함수는 *Old 로 남김(죽은 코드, 추후 삭제).
- '현재 보스' → '보상 맵 인식' 카드: 대기/진행 없음. 보상 상자로 처음 '보상 인식 중'이 되면 ARX.rwl 래치(보스+보상 맵 이름) → 왼쪽 위 맵 이름이 다른 맵(보상 맵 이름 2글자 묶음 30% 미만, 한글 3자 이상)으로 연속 2번 읽힐 때까지 유지. 검은 화면·잘림·오독 유지. 래치 중 arBoxOk()=true(락·상자 꺼져도 드랍 인식 계속). arMapState 첫 줄에서 arRwlCheck.
- 0.1초: 프레임 루프 타이머 100ms(보상 인식 중이면 매 틱, 아니면 cfg.fps), 아이템 10fps(보상 인식 중), 보상 상자 탐색 100ms(보상 맵 게이팅 유지), 이름/맵 감시 nTimer 100ms.
- 캐릭터: nameTpl 기본 켬 — 투표(arNameVote2)로 확정된 닉네임만 3번 같은 화면이면 이미지 학습 → 다음부터 NCC 한 번(2.3ms)으로 결정. arNameSame(): 확정 때 이름 줄 축소본과 같으면 '-'로 지우지 않음.
- t602: arMapCrop(왼쪽 57px·채도 높은 픽셀 제거), arDetectBMap 긴 이름 .8, 투표 ㄱ 80% 규칙.
- 테스트: b326 새(래치), b325(맵·이름), b296/b313 갱신. 삭제(설계 변경으로 무의미): b303 b315 b323 b324(클리어 시간), b307 b311 b322(대기/진행 상태·그림 래치). b309·b294·b296 일부는 HEAD 에서도 실패(기존).
- 실험 자료: /workspace/t602 (harness.py OT=20000, h/*.json, timeline_t603.md, key603_*.jpg)

## t587 대기맵 카운팅 수정 + 보스 상태 깜빡임 완화 (2026-10-31)
- arClrRun(): 보스 맵(kind 'b', 'w' 아님) + arBossState()==='run'일 때만 클리어 측정과 진행 표시.
- 실플레이 영상(t601) 증상: 같은 듄켈 맵에서 현재 보스가 '-'/진행 중/대기 중으로 깜빡이고, 대기 중에도 '진행 0분 00초'가 표시됨. 이제 mapSt는 무관 읽기 4회 연속 + 4초 경과 + 타이머가 3초 넘게 안 보일 때만 해제.
- 한계: 영상에는 사이트의 축소 미리보기(~280px)만 있어 원본 프레임으로 OCR 검증을 하지 못함.
- test_b324 추가, b322/b323/b303 수정.

## t586 (2026-10-31) 캐릭터 인식 실플레이 복구 · 일간 보스 제외 · 클리어 끝(5:00 리셋/체력 0)
- 원인: 실게임 OCR 이 ㅌ→ㄷ, 이→미/니 로 읽고(밝은 배경은 '드' 거의 100%), 빈 읽기 많음 → 옛 투표가 정답을 못 고르거나 드딕이로 오인. kor 모델은 영문 이름을 못 읽음(Drcancel→'마08008').
- 한글: arNameVote2 — 초성 부류·모음 비교(받침 무시), 최근 10번 중 ≥3 일치+정확 1, 거센소리 자리는 거센 읽기 ≥1, 예사 자리는 거센 읽기 20% 넘으면 거부, 거센소리 짝이 목록에 있으면 예사 이름 안 정함, '드'가 든 이름은 OCR 로 안 정함(v06: 진짜 트 화면 18번 중 트 0번).
- 영문: ocr/eng.traineddata(tessdata_fast) 워커, 'Lv.NNN' 뒤 토큰 혼동키(첫 D/0→O, rn→m, 1|i→l, e→c) 비교, 키가 같은 짝이 목록에 있으면 안 정함. 위험: 목록에 없는 'Orcancel' 같은 키 동일 이름.
- 실측(v01~v20, 목록 트딕이·Drcancel·팬더데이·붐하우스·Moonlight): 정답 221/294초, 오인식 0 (예전 34/265, 오인식 1). v07(밝은 화면) 0초 — 남은 과제.
- 일간 보스(findBoss 없음 포함)는 클리어 시간 기록 안 함. 주간·월간만 1200초.
- 클리어 끝 우선순위: 마지막 페이즈 전투맵(AR_BMAP 의 그 보스 마지막 b 맵) 체력바 0(arBossHpRead, 맨 위 빨강 막대) → 5:00 카운트다운/보상으로 확정, 맵 바뀜·체력바 재등장(>5%)이면 취소(데미안·루시드 같은 맵 다페이즈) → 리셋 뒤 카운트다운 역산 clearAt=판독-(299-초)*1000 → 타이머 점프 → 5:00 지난 순간(추정) → 보상맵 진입 → 마지막 타이머 → 상자(추정). arBossHpRead 는 실프레임 검증 안 됨(체력바 있는 영상 없음).
- 테스트: test_b323(14:30~15:30 21가지, 체력 0 15분 근처, 다페이즈, 보상 폴백, 일간), test_b320 기대 갱신(드딕이 fd → 안 뜸).

## t584/t585 (2026-10-31) 상태 떨림 전 보스 안정화·클리어 시간
- 원인(데미안): 대기맵 '세계수 정상으로 가는 길' = 전투·보상맵 '세계수 정상'(kind br) + 꼬리. OCR 이 꼬리를 자르면 정확 일치(sc2)로 전투·보상 판정 → 대기 중↔진행 중/보상 인식 중 왕복. 1·2페이즈·퇴장맵이 모두 같은 이름이라 페이즈로는 못 가름. 같은 구조: 더스크('공허의 눈 앞'), 진 힐라('욕망의 제단 입구'), 듄켈('끝에 가까운 곳 앞'), 칼로스(':' 빠진 '카로테마천루').
- 원인(전 보스 공통): 현재 맵 이름 조각(끝 잘림)을 2번 못 맞추면 '무관한 맵'으로 보고 상태 비움('').
- 수정(src/autorec.js): arDetectBMap — 대기 중엔 대기맵 이름의 앞부분인 전투/보상맵 이름은 <난이도> 태그가 바로 붙은 정확 읽기만 인정; AR_WFULL(칼로스 ':' 빠짐 → 대기). arSameMapFrag — 현재 맵 이름 조각이면 유지. 맵 종류 전환 2연속 히스테리시스(mapPend), 보상 래치(ARX.rew)는 맵 그림 바뀔 때까지 '보상 인식 중' 유지.
- 클리어 시간: 주간/월간 제한 1200초(패치 1.2.416, 2026-06-18 '주간/월간 보스 제한시간 20분'), 일간은 미확인 → 첫 읽기 올림·limEst. 끝 = 타이머 리셋 > 마지막 감소 읽기 > 상자. 'w' 순간 떨림에 측정 안 버림. 다페이즈는 1페이즈 진입부터.
- 점검: /workspace/t585/scan.js — boss_maps.json 전 맵 × 오독 7종 1133건, 엉뚱한 종류 판정 382→0(null=유지는 허용). 테스트 tests/test_b322.py(전 보스·난이도).
- 미완: 실제 영상 클리어 시간 초 단위 오차, 실플레이 캐릭터 인식 live 확인.

## b320 (2026-10-31 KST) 닉네임 0.2s·오인식 0·보상맵 게이팅
- 닉네임: 매 0.2s diff 확인, 3s 재확인 제거, 변화 시에만 OCR(백로그 해소). 학습 템플릿 기본 off(cfg.nameTpl), 자모1 예외 제거.
- arNameAmb: 최근 6회 중 3회 정확 판독 + 혼동 토큰(트/드 등) 없음일 때만 표시, 혼동시 '-'. test_b320: 11명 110쌍 교차 오인식 0.
- 2x 영역: MP/EXP 숫자 혼입·화면 밖·OCR 2.5x → 미채택 (crops: /workspace/t578/crops).
- 박스 탐색은 보상맵만, 배너/공중은 박스 발견 후 맵 해시 변경까지(ARX.rew, cfg.rewGate=false로 해제). arDetectBMap 꼬리매칭(1366 v07 수정).
- CPU main%: idle 28.7→15.0(1366), 41.0→13.7(1920), 38.8→17.6(2560); 상세 /workspace/t579.
- 트딕이는 OCR 트/드 혼동으로 인식률 낮아짐(오인식 0 우선). b288은 베이스라인에서도 행(timeout).

## b319 (t574/t575/t576) 상태바 닉네임: 정확히 같을 때만 캐릭터 · 다른 닉네임 확실히 읽히면 '-' · 0.2초마다 OCR
- 원인: arDetectChar 가 자모 유사도(nameThr .5)·부분 문자열·b294 arLoose(ㅌ↔ㄷ 등)로 '가장 비슷한' 캐릭터를 골랐고, arNameRes 는 'Lv.NNN 이름' 꼴로 읽힐 때만 비워서 그 외엔 직전 캐릭터(트딕이)가 계속 남음.
- arDetectChar: 한글 토큰 == 이름 한글 부분 (예외: 같은 길이·자모 1개 차이·유일). 영문도 정확히 같음(1/l·0/o 모양만 보정).
- arNameRes: 일치 없으면 최근 6회 중 2회 비슷하게 읽힌 '다른' 이름(또는 Lv.NNN 이름) + 상태바 변경 시에만 '-'. 검은 화면·잡음은 유지.
- arNameWatch: 미확인이면 0.2초 틱마다 OCR (예전: 변경 후 4초만, 이후 1~3초). OCR 1회 ≈70ms(워커).
- arPrev: arR null(프로필 없음) 가드. 테스트 b319 신규, b285/b294/b295 기대값 변경(흐린 OCR → 없음 허용).

## b318 (t573) '보스 득템 자동 기록' 탭만 빨강 네온
- `nav.tabs button[data-tab=auto]` 에서 b316 색 변수만 덮음: 다크 --nb1 #ff4d5e · --nb2 #ff2a7a · 글자 #ffe3e6(선택 #ffe9ec), 라이트 #e0203a · #c4125f · 글자 #6e0a1a(선택 #8a0c20). 테두리·빛·선택·hover 모두 같은 b316 규칙이라 빨강으로 따라감. 다른 탭은 그대로(시안→보라).
- 테스트: tests/test_b316.py 끝에 추가(다크/라이트 × 선택/비선택: auto 만 빨강, 나머지 파랑 계열).
- 스크린샷: /workspace/t571/auto_{dark,light}_{off,on}.png, auto_cmp.png

## b316~b317 (t571·t572) 상단 탭 네온 박스 · 자동 기록 안내창 크게
- **b316(t571)**: 상단 탭(#tabs button) = 둥근 네모 박스(8px) + t523 네온 버튼 색(--nb1 시안 → --nb2 보라 그라디언트 테두리, 유리 바탕). 선택 탭 = 바탕 색 + 빛 더 큼, hover = 빛 커짐 + 1px 위로. ㅡ 구분선(.tabsep) 유지. 휴대폰(≤640px) = 줄바꿈(가로 스크롤·넘침 없음). 다크/라이트 모두. 규칙은 extra.css 맨 끝(html body nav.tabs …, 예전 밑줄 border-image 규칙들을 덮음).
- **b317(t572)**: '보스 득템 자동 기록' 안내창(#arGuide) 폭 560 → min(1100, 화면-24)px, 사진 260 → 약 520px(2배), max-height = 화면 아래까지(JS) + overflow 자동 → 넘치면 창 안 스크롤. ≤700px 은 사진 한 줄에 하나.
- 테스트: tests/test_b316.py (1600·390·낮은 화면 520, 다크/라이트: 탭 박스·겹침 없음·넘침 없음·구분선·선택/hover 빛, 안내창 화면 안·사진 크기·내부 스크롤).
- 스크린샷: /workspace/t571/{before,after}_{dark,light}_{1600,390}.png, g_{before,after}_{dark,light}_{1600,390}.png

## b314~b315 (t569·t570) 사이트 전체 글씨체 통일 · 클리어 시간 글씨 키움
- **원인(탭마다 글씨체가 달랐던 이유)**: b156 규칙(extra.css) — 사이트 기본은 `'Orbit'`(Google Fonts) + 자간 -.03em, 그런데 `body[data-curtab="boss"]` 일 때만 캐릭터 닉네임·보스 카드·가격 카드를 Pretendard 스택(자간 보통)으로 바꾸는 예외가 있었음. 그래서 '이번 주 보스' 탭을 누르면 왼쪽 캐릭터 목록 글씨가 바뀜. Pretendard 는 웹폰트로 싣지 않아 PC 에 설치된 것(없으면 Malgun Gothic)으로 그려짐.
- **변경(b314)**: html,body = `"Pretendard","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif`, letter-spacing normal. 보스 탭 전용 예외 삭제, .pc-foot/.pc-date 의 Orbit 강제 삭제, Orbit 웹폰트 로드(orbitFont 호출) 중단. **규칙: 새 글씨체를 탭별로 지정하지 말 것. 예외는 사용자가 만든 디지털 글씨(MrjUnitKo: .tir-k·.tsk·.hdot·로고)뿐.**
- **b315(t570)**: 이번 주 보스 칸 오른쪽 위 `.clrtime` = 'N분 N초'(0분도 '0분 25초', 기존 형식 그대로), 글씨 크기 = 같은 칸 `.price`(.8rem) × 1.3 → `calc(.8rem * 1.3)`.
- 테스트: tests/test_b314.py(모든 탭 computed font 같음·Orbit 0개·MrjUnitKo 유지), tests/test_b315.py(형식·크기 1.3배, 다크/라이트).
- 스크린샷: /workspace/t569/{before,after}/{dark,light}_{boss,total,loot,auto,live}.png, tests/out/after_clr_{dark,light}.png

## t565·t567·t568 (b297) — 메소 칸 화면 전체에서 찾기 + 자동 기록 탭 전체 실시간 갱신
- **규칙: '보스 득템 자동 기록' 탭은 현재와 미래의 모든 표시가 실시간 갱신된다.** 탭이 열려 있으면 0.2초마다(`ARX.uiTimer`) `arPanelPaint()` 전체를 돌리고, 칸마다 `arSetH(el,html)` 로 HTML 이 바뀐 칸만 DOM 에 씀(서버 호출 없음, 로컬 DOM 만). 새 표시를 추가할 땐 반드시 `arPanelPaint`/`arPanelLive` 안에서 `arSetH` 로 그릴 것 — 버튼·이벤트로만 갱신되는 표시 금지. 입력에 포커스가 있으면 설정 칸(.ar-cset)만 건너뜀, 열린 `<details>` 는 유지.
- 원인(보스 줄이 '영역 보기/숨기기' 눌러야 갱신): arLivePaint 서명에 보스 상태(대기/진행/보상)·맵 상태가 없었고, 패널 안 포커스(방금 누른 버튼 포함)면 통째로 건너뜀.
- 탭에 추가: 캐릭터 카드 '보유 메소(인식)'(ARX.mesoLast, 저장은 여전히 1분 간격), 보스 카드 '클리어 시간: 진행 m분 ss초' / '최근 클리어'.
- 메소: 고정 좌표 대신 `arMesoFind` 가 게임 화면 전체에서 인벤 메소 칸(동전+흰 칸)·창고 옆 인벤 칸(< 동전 버튼) 템플릿(UI 배율 1 실측, 프로필 s 로 확대, NCC ≥ .8, 밝은 점 사전 걸러냄)을 찾음. 창고 칸 = 창고 옆 인벤 칸에서 프로필 간격만큼 왼쪽. `arMesoLocate`: 찾은 자리에서 칸이 보이면 재검색 안 함, 안 보이면(이동·닫힘) 최소 2초 간격으로 다시 찾음. 1회 ≤ 약 40ms. `arProfR` 는 `ARX.mesoLoc` 이 있으면 그 자리.
- 테스트: test_b313 (20장 × 창 위치 3곳 = 5개 프로필, 이동·닫힘·재검색 주기, 탭 항목별 자동 갱신, 포커스 유지, 안 바뀌면 DOM 변경 0). 스크린샷 tests/out/b313_live_{dark,light}.png

## t562–t565 (b296) — 아이템 아이콘 전부 WZ 원본 + 자동 기록 인식 재조정 (2026-10-31 KST)
- 사용자 지시(t562u): 대시보드 아이템 아이콘·자동 기록 인식 템플릿 모두 WZ 원본 아이콘으로, 기존 아이콘(itemicons·itemicons_msw·ringicons) 폐기. 아이템 id 없는 UI 아이콘(meso·blink·emo_*·dif_*·mc_*)만 유지.
- tools/build_items.py: IDS(키→아이템 id 78개, b_sjm 2638066·moon 2023136 포함) → src/assets/itemicons_wz/<id>.png 를 무손실 PNG data URI 로(업스케일 없음, 원본 26~40px). _outlink 3개(1022277→1012627, 2633912→2630291, 2633914→2630133)는 링크 대상 원본.
- 인식(autorec.js arTemplates): WZ 아이콘(≤40px)은 늘리지 않고 원래 비율·상대 크기로 px×px 칸 가운데(AR_WZREF=40 칸 기준, 투명 여백 매칭 제외). 64px 이상(기존 UI 아이콘)은 예전처럼 늘림.
- 크기 재측정(v01·v07·v11 백옥, 1080p): 배너 46→56 (r_white .87), 바닥 71±6% → 84±3% (.84~.90, 피크가 좁음), 공중 [81,84] 두 크기 + airThr .76→.73. 결과(검출 프레임) 기존/조정 후: 배너 2/2·2/2·10/10, 바닥 12/12·8/8·1/2, 공중 17/17·10/12·4/4, 오인식 0. 비교 자료는 저장소 밖(/workspace/t563).
- 버그 수정: arBoxHit 이 src 없이 arLockTry(src,…) 호출 → arBoxHit(best,now,src).
- 테스트: b254(64px → WZ 원본 크기 20~42), b263(moon 31px) 기대값 수정. b285·b286·b289·b292·b293·b300 통과.

## t520v (b302) — 메소 표시를 인벤+창고 합계 하나로 (2026-10-30 KST)
- 사용자 요구: 창고 메소를 인벤 메소에 더한 합계만 '최근 보유 메소 : N조 N억 N만 N메소 (M/D HH:MM)'로 표시. '· 창고 X' 별도 표기 제거.
- 저장 구조는 그대로(inv, sto 따로), 렌더 시 inv+sto 합산. 툴팁에 '인벤+창고 합계'.
- test_b302: 창고 1억일 때 226억… 합계·'창고' 문자 없음 확인 추가.

## t520u (b302) — 최근 보유 메소 (2026-10-30 KST)
- 표시: 캐릭터 카드 '이번달 검마' 칸 바로 위(.mesorow, 오른쪽 끝을 검마 칸에 맞춤) "최근 보유 메소 : 1조 2345억 6789만 1234메소 (10/30 21:18)" + 창고를 읽었으면 "· 창고 …메소". fmtMesoFull(조/억/만/메소, 0인 단위도 표기).
- 읽기(autorec arMesoTick → arMesoNow, 4초마다 arNameWatch 안): ① 현재 닉네임(ARX.det.cid) ② 창고 창이 열려 있으면(sto·stoInv 흰 칸) 창고 옆 인벤 메소 + 창고 메소, 아니면 인벤 메소(inv) ③ 닉네임 다시 OCR → 앞뒤 같을 때만 saveMeso. 영역 = t523 프로필 고정 영역(AR_PROF). stoInv 폭은 숫자가 잘려 ×1.16 넓힘.
- OCR: 글자 반전 후 메소 전용 tesseract 워커(문자 제한 '0-9조억만', 한 줄 psm 7), 임계 100, 배율 3·4 두 번 같은 값일 때만 인정(아니면 배율 2로 한 번 더). 먹→억·반→만 보정. 스크린샷 20장: 인벤 10/10·창고 5/5 값 정확, 창 닫힌 10장은 오인식 0.
- 묶음: 넥슨 GET /maplestory/v1/character/list 응답 { account_list:[ { account_id, character_list:[ {ocid, character_name, world_name, character_class, character_level} ] } ] } 의 account_id 를 ocid 로 캐릭터에 붙임(c.mapleAcc) → S.meso['a:'+account_id] (모르면 'c:'+캐릭터 id). 같은 메이플 ID 캐릭터 카드에 같은 값.
- 테스트 tests/test_b302.py (fixtures/t520: 메소 칸 주변 크롭만, 닉네임 없음). 스크린샷 tests/out/b302_meso_{dark,light}.png.

## t523 (b301) — 해상도 프로필 5종 자동 감지 · 네온 버튼 (2026-10-30 KST)
- 사용자 기준 스크린샷 20장(1366x768 / 1920x1080 최적 / 1920x1080 기본(필터) / 2560x1440 기본(필터) / 2560x1440 최적, 각 획득 문구·보상 상자·인벤 메소·창고 메소) 실측.
- UI 배율(1920 최적=1): 1366=1, 1920 최적=1, 1920 기본=1.40625, 2560 기본=1.875, 2560 최적=2. 기본 비율 = 1366x768 화면을 통째로 키운 것(UI·배치 같음). 월드(보상 상자) 크기는 모든 프로필에서 화면 높이 비례(06 기준 1366 0.72·1440p 1.32) → arBoxGrab 정규화를 스트림 높이 → 게임 화면 높이(arGH)로.
- 감지(arProfDetect): 왼쪽 아래 'Lv.' 바 1배 템플릿(AR_LVTPL, 34x24 회색, 05번)을 후보 배율로 키워 NCC. 같은 해상도는 프로필 배율 후보끼리 비교(20장 20/20, 최적 0.94~1.0 · 기본 0.75~0.9, 1.875↔2 차이 ≥0.1). 모르는 해상도는 후보 {최적: 1440p 이상 2 아니면 1, 기본: 높이/768} → 가까운 같은 종류 프로필을 기준으로 + 라벨 '(추정)'. arNameWatch 에서 3초마다(정해지면 15초), 게임 화면 상자(bbKey) 바뀌면 바로 다시.
- 고정 영역 AR_PROF[].inv/sto/stoInv(px): 인벤토리 메소 · 창고 메소 · 창고 열 때 옆 인벤 메소. arR('inv'|'sto'|'stoInv') → arProfR. 추정 프로필은 기준 프로필의 화면 가운데 기준 UI px × 배율(창고는 모든 프로필에서 가운데 기준 dx -130·dy +188 UI px 로 같음, 1366만 좁아서 다름). 인벤 창은 사용자가 옮길 수 있어 스크린샷 위치 그대로(메소 기능 t520u 에서 사용). 텍스트(획득 로그)·닉네임은 기존 AR_UI × 배율(모서리 기준) — 5개 프로필에서 획득 문구가 같은 UI px(아래서 153~240) 확인.
- '영역 숨기기/보기' 버튼 옆 .ar-prof 라벨: '1920 x 1080(최적 비율)' · '1366 x 768' · 모르면 '1600 x 900(최적 비율)(추정)', 감지 전 '해상도 확인 중…'. 영역 보기에 메소 영역 3개도 그림.
- 네온 버튼(t523 추가 요청): 안내창 '확인'·'영역 숨기기/보기'·캐릭터 '+ 추가'(#addCharBtn)·'+ 캐릭터 추가 (API 키로 불러오기)'(#importAccBtn) — 어두운/밝은 유리 바탕 + 시안→보라 그라디언트 테두리 + 은은한 빛(b297ui 색 --ng1/--ng2 와 같은 값), 라이트는 흰 유리·옅은 빛. hover 살짝 뜸, focus-visible 테두리, reduced-motion 대응. 전후 스크린샷 /workspace/t523/shots/{before,after}_{dark,light}_{guide,side,live}.png.
- tests/test_b301.py (fixtures/t523: 스크린샷 왼쪽 아래 Lv 부분만 + 1600x900 합성 2장) — 20장 프로필, 라벨, 고정 영역, 추정, 네온 스타일(다크/라이트).
- 주의: page.evaluate 에서 `AR` 은 app.js 의 const AR(배열)이 가림 → 테스트는 window.AR 사용.

## t522 (b300) — 현재 보스 = 보상 상자 원본 감지 (2026-10-30 KST)
- 사용자 규칙(t504u·t522u): 맵 이름이 아니라 18개 보스 원본 보상 상자(t515u 표, WZ Mob _Canvas) 템플릿이 화면에 보이면 그 보스를 현재 보스로 정하고 바로 아이템 기록 시작. 상자 전엔 아무것도 기록 안 함(arRecord·arItemStep 차단).
- src/boxicons.json: WZ 18종(스우 8950109·데미안 8950111·슬라임 8880725·루시드 8880156·윌 8950113·더스크 8950116·진힐라 8950120·듄켈 8950118·검마 8880518·세렌 8880614·칼로스 8880808·대적자 8881715·카링 8880845·흉성 8881904·벨로나 8882410·림보 8881334·발드릭스 8881624·유피테르 8882013) stand 첫 프레임 ×1.40625(768→1080) → alpha>200 영역 자름 → 1/4 저장. 추가로 lotus_v(영상 크롭, boss:'lotus'): 스우 하드 영상(v20)의 상자가 WZ 8950109 그림(주황 코어)과 달라 WZ로는 0.39.
- 매칭: 3채널 마스크 NCC, 1/8 거친 탐색 상위 3곳 → 1/4 ±3px. thr 0.75(세렌 0.9: 밝은 단순 상자라 다른 영상에서도 0.83, 슬라임 0.78). 18종을 boxRounds(3)로 나눠 번갈아 검사(boxFps 2).
- 난이도: 난이도별 몹 ID(8950110 등)는 그림 없는 링크 → 상자로 구분 불가. 같은 보스의 보상 맵 이름(ARX.mapDet)에서 난이도, 없으면 캐릭터 설정(det.diffSrc). 다른 보스 보상 맵이 읽히면 상자 해제. 상자 유지 boxHoldSec 180초.
- 검증(/workspace/b300/sim2.py, an2.py): v01~v20 모두 깨지기 전에 맞는 보스 상자 감지, 다른 보스 오인 0 (v14는 듄켈 '끝에 가까운 곳 <하드>'). 검마·림보·발드릭스·유피테르·흉성은 영상 없음 → 오인 없음만 확인.
- b296 미니맵 감시(arMapWatch)도 arMapHit 로 같은 규칙(보상 맵 나가면 상자 해제).
- tests/test_b300.py: 데미안 마깃안 재현(상자 전 #9 → 기록 안 함, #100 상자 → 데미안·하드(맵 이름)·기록), 13개 영상 프레임. b283~b287·b290·b291은 아이템·맵 인식만 보므로 ARX.cfg.boxGate=false.
## b296 (핫픽스) — 이름 '인식 중…' 고정 버그 · 디버그 줄 삭제 (2026-10-30 KST)
- t516u: 보스 득템 자동 기록 안내 창 예시 사진(data/ar_guide_01/07.webp)의 닉네임 가림 — 왼쪽 아래 상태바 Lv/닉네임, 중앙 캐릭터 이름표+길드명+펫 이름표, 오른쪽 중간 파티 HP바 이름을 1/8 모자이크+블러로 처리(이미지만 변경).
- 자동 기록 탭 상태 줄: '● 연결됨/○ 끊김' 만. `분석 fps · 놓친 프레임 · full-rate` 줄 삭제(arPerfText 는 남김, 화면엔 안 씀).
- 원인: ① tesseract recognize 가 응답 없으면 `ARX.nameBusy` 가 영원히 true → 이름 감시 멈춤 ② 상태바가 그대로여도 OCR 이 10분(stickySec) 못 읽으면 det.cid 를 비움 → '인식 중…' ③ 워커가 죽으면 다시 안 띄움.
- 수정: arOcr 에 시간 초과(cfg.ocrTimeout 6초) → 워커 버리고(terminate) 다음에 arOcrLoad 로 새로; nameBusy 가 시간 초과+2초 넘으면 강제 해제; 상태바가 마지막 확인 뒤 안 바뀌었으면 이름 유지(바뀐 뒤 stickySec 지나야 비움).
- 테스트 test_b296: 가상 시계 15분 — OCR 못 읽음 11분·멈춤 여러 번·캐릭터 3번 → 이름 빈 적 0, 바꾼 캐릭터 1초 안. b287/b288/b294 디버그 줄 검사를 '안 보임'으로 바꿈.

## b296 추가 — 맵·보스 즉시 전환 · 자동 기록 탭 정리 · 데이터 동시 로딩 (2026-10-30 KST)
- 원인(가엔슬인데 '윌' 고정): 미니맵 OCR 이 arFrame 안에서 3초(ocrEvery)마다, 바닥 찾기와 같은 busy 뒤 · 로그 OCR(초당 6번)과 같은 tesseract 워커에 줄 섬 · 보상 맵이 아닌 맵에선 이전 보스를 10분(stickySec) 유지.
- 수정: arMapWatch — 0.2초마다 미니맵 96x16 비교, 바뀌면 바로 OCR. 이름·미니맵은 전용 두 번째 워커(arOcrFLoad). 보상 맵 아닌 제목 2번 연속 → 이전 보스 비움. 연결 중엔 arFrame 이 맵 OCR 안 함.
- 측정(tests/test_b296_speed.py, 실제 tesseract, 1080p 캔버스 스트림; B296_INDEX=예전 index.html 로 예전 측정): 윌→다른 맵→고요한 제단(가엔슬 카오스)
  예전(4c87d1e): 가엔슬 전환 5059ms · 윌 비움 안 됨(10분 유지). 지금: 가엔슬 전환 142~516ms · 윌 비움 1.4~3.5초 · 첫 윌 인식 0.56~0.94초.
- UI: '인식 보스'→'현재 보스', 값 = 보스 이름 + 드랍표와 같은 난이도 아이콘(diffImg). 맵 이름 줄·'아이템 인식 중'·'수동 선택 · 조정 · 디버그'(카드 hidden, 값은 그대로 동작)·'어디에도 보내지 않아요' 삭제. '이번 판 기록'→'현재까지 기록'. 스크린샷 tests/out/b296_panel_dark.png · b296_panel_light.png.
- 다른 탭: 동기화 뒤 계정 목록(bgList)·길드 후보(fillGuildCands) 를 차례 호출 → pool(SYNC_CONC=6) 동시 호출 (키별 rateGate 4건/1.1초는 그대로라 넥슨 한도 안 넘음).

## b294b (핫픽스)
- 보스 득템 자동 기록 안내 창의 예시 이미지(data/ar_guide_*.webp)가 Cloudflare Pages 배포 폴더에 빠져 깨지던 문제: tools/pages_dist.sh가 data/ar_guide_*.webp도 복사하도록 수정.

## b294 — 닉네임 즉시 인식 + '보스 득템 자동 기록' 탭 (2026-10-30 KST)
- 원인: 이름 OCR이 arFrame2 안에서 ocrEvery(3초)마다, 맵 OCR·아이템 단계 뒤에 순서대로 돌았음 + 오인식(예: 드티니)은 퍼지 기준 못 넘어 옛 이름(stickySec 600) 유지 + OCR 모델은 arStart 때 늦게 불러옴.
- 고침: arNameWatch(200ms) — 상태바 이름 칸 96x12 축소 비교, 바뀌면(평균차 ≥3) 4초 안 바로 OCR, 이름 없으면 1초마다, 배율 3/4 번갈아. arLoose 느슨 자모 매칭(거센→예사소리, ㅇ→ㄴ, 받침 무시, 같은 글자 수, 0.9 가중, 2위와 .15 차). getDisplayMedia 직후 arOcrLoad 미리 불러옴.
- 측정(닉네임 뜬 뒤 → 인식, 이전 캐릭터에서 전환): 전 c01 8716ms·c07 6987ms → 후 c01 330~381·c04 438~495·c07 246~362·c10 176~477ms. 콜드(모델 로드 포함) 1991 → 1208~1676ms.
- UI: 헤더 🎮 버튼 삭제, 길드 현황 탭 자리에 '보스 득템 자동 기록'(data-tab=auto). 탭 클릭 → 탭 아래 안내 창(#arGuide, 두 주의사항, data/ar_guide_07/01.webp), 확인 클릭 안에서 바로 getDisplayMedia, 닫기=연결 안 함, 연결 중이면 안 물음. 탭 내용 = 상태바 + 캐릭터 정보/인식 보스/라이브 화면(ROI 토글)/이번 판 기록 카드, 1080p 스크롤 없음. 길드 함수는 코드에 남음(화면 없음) — tracker62/63/73 skip.
- tests/test_b294.py (fixtures/b294 v07·v10 4초 클립), 길드·arBtn 참조 테스트 수정.
- 다음(b295): 게임 UI 크기 '최적 비율' 기준으로 해상도별 UI 위치·배율.

## b293 — 공중 띠를 바닥 바로 위까지 확장 (2026-10-30 KST)
- ARX.cfg.airBand y .08~.63 → .08~.72 (h .55→.64). 20개 영상 프레임 확인: 상자 깨지면 아이템이 y≈.46 높이에서 생겨 바닥(y≈.70~.75)으로 떨어짐 → 예전 띠는 바닥 근처 낙하 구간을 못 봄 (사용자 지적: v02 공중 이미지에 공중 아이템 없음).
- v01 실제 프레임: 402번(y 665) 백옥은 새 띠에서만 인식, 내려앉은 뒤(440번)·상자 없는 장면(v12_0146)은 공중 0.
- tests/test_b293.py (fixtures/b293: 1080p 원본 프레임)

## b292 — 공중·바닥 30fps 구간 (2026-10-30 KST)
- 보상 맵에 있거나 상자 깬 직후(공중 후보·바닥 영역 큰 변화) airBurstSec(4초) 동안만 공중 띠를 airBurstFps(30)로 뜸, 평소 airFps 6.
- 공중 띠는 airMaxH(720) 높이로 줄여 ImageBitmap → Worker. 기록 좌표는 원래 화면 기준으로 되돌림.
- 밀린 옛 프레임(최신보다 airStale 200ms 이상)은 전체 검사 안 하고 버림(airDrop), 후보 근처 다시 보기용으로만 보관.
- full-rate 구간엔 rVFC 루프에서 바닥도(itemBurstFps 10, 바쁘면 건너뜀). 패널: 분석 fps·놓친 프레임·공중 n회(ms)·버린 프레임·full-rate.
- 측정(박스, 가짜 화면 공유 v11 24.2초): 분석 fps 28.7(이전 28.8), 공중 캡처 5.4→23.2/초, 공중 검사 54→42회(평균 436ms, 나머지는 버림), long task 0. 백옥 공중 1회 기록 유지.
- tests/test_b292.py

## b291 — 보스 보상 맵 18개만 읽음 (사용자 규칙, 2026-10-30 KST)
- 사용자: "다른 맵은 읽을 필요 없어. 보스 별 보상맵 이름일 때 아이템 인식을 하면 돼".
- src/autorec.js: AR_MAPS(지역·전투 맵·입구 키워드)·보스 이름 대체 인식·b290 입구(lobby) 처리·소울 조각 로그로 보스 정하기(arSoulHint) 제거.
  AR_REWARD 18개(/workspace/b287/boss_maps.md 보상 맵) — 미니맵 한 줄에 보상 맵 이름 + <난이도> 가 있을 때만 보스·난이도 결정('…입구', '…앞' 줄은 제외). 사용자 맵 등록(mapAlias)은 유지.
  arRecord: ARX.det.boss 없으면(보상 맵을 아직 못 읽음) 기록 안 함. 다른 맵이 읽혀도 보스 안 바뀜(직전 보상 맵 인식은 stickySec 동안 유지).
- 검증: 영상 20개 0.5초 간격 실제 OCR → 모두 정답 보스·난이도. v04 처음 '격전의 마천루'(전투 맵) 구간은 이제 보스 없음 → 보상 맵 읽히면 칼로스 노멀. 백옥 공중 기록 v01·v07·v11 3건 모두 보상 맵 인식 뒤라 유지, 오탐 0.
- 테스트: test_b291 추가, b283·b285·b287·b290 기대값을 새 규칙에 맞춤.

## b290 — v11(카링 이지)이 진 힐라 하드로 읽히던 문제 (2026-10-30 KST)
- 원인: v11 끝(22.5초~, #676~)에 캐릭터가 '고통의 미궁 / 욕망의 제단 입구'(진 힐라 입구 대기 맵)로 이동. AR_MAPS '욕망의제단'·'고통의미궁' → jinhilla, 난이도 글자 없음 → det={jinhilla,''} → arTarget 이 캐릭터 진 힐라 설정 난이도(하드)로 채워 '진 힐라 하드' 표시. 그 전(0~19초) 미니맵은 매 프레임 '도원경 빛을 되찾은 사계 <미지>' → 카링 이지로 정상(백옥 기록 시점도 카링 이지). 로그 줄·이전 상태 이월 문제는 아님.
- 수정(src/autorec.js arDetectBoss/arFrame2): 마지막 줄이 '...입구'인 맵 = lobby → 보스를 바꾸지 않고 직전 인식 유지(detT 갱신). 진짜 보스 방(욕망의 제단 <하드>)에 들어가면 바로 바뀜. v02(진 힐라 하드)도 끝에 입구로 나가는데 그대로 진 힐라 하드.
- 검증: 20개 영상 0.5초 간격 실제 OCR → 모두 정답 보스·난이도(v11 카링 이지). 테스트 tests/test_b290.py (fixtures/b290 미니맵 크롭).
- 디버그 이미지(평가 스크립트 ann.py)는 기준 넘은 것만 그림(주황 후보 박스 제거).

## b289 — 공중(상자 부순 직후 바닥 전) 아이템 인식 (2026-10-30 KST)
- 공중 구간 실측(30fps): v01 #364~399, v07 #191~226(#189부터 보임), v11 #427~438(약 0.4초). 1080p y≈150~560.
- b288에서 놓친 원인: ①fps 3/itemFps 2라 공중 구간 1~2장 → confirm 2 실패 ②45° 회전 단계 → 점수 .45~.6 ③모든 기록 가능 아이콘을 맞춰 엉뚱한 게 이김.
- 수정(src/autorec.js): 공중 전용 감시 arAirWatch(airFps 6, 띠 airBand y .08~.63) → 최근 airKeep 10장 보관 → arAirStep: 후보(airCand .7) 찾으면 근처(300px) 앞뒤 airWin 1.2초 프레임 다시 보기, 10° 회전, 보스 드롭 후보(arCandidates)만, airThr .76 + sad≤40. 후보+확인 두 번 = 1번 기록(arTrack 공중 250px). arItemScan은 바닥 전용. 회전 템플릿 캐시 arXcache(Worker에도 포함).
- 실영상 20개 시뮬(실시간 처리시간 반영): v01·v07·v11(칼링 이지) 백옥 1번씩, 나머지 오탐 0. v11은 b288 det이 jinhilla로 읽음(맵은 <이지> 칼링) — 보스 인식은 후속 확인 필요.
- 테스트: tests/test_b289.py (fixtures/b289 띠 크롭).

## b288 — 화면 공유 연결 핫픽스 · 닮은 아이콘 색 구분 · 기록 가능한 아이템만 (2026-10-30 04:25 KST)
- **증상**: "업데이트 후 화면 공유가 안 됨 / 버튼 눌러도 아무 일 없음(선택 창 안 뜸)".
- **원인(쉬운 말)**: ① 위쪽 '🎮 게임 화면 연결' 버튼은 패널만 열고, 실제 선택 창은 패널 안 버튼을 한 번 더 눌러야 떴음. ② 연결이 한 번 어긋나면(분석 시작 중 오류·트랙이 이벤트 없이 끊김) 낡은 스트림이 `ARX.stream` 에 남아, 그 뒤로는 어느 버튼을 눌러도 "이미 연결됨"으로 보고 패널만 열었음 → 선택 창이 다시는 안 뜸. ③ getDisplayMedia 실패(거부·제약 거절)는 catch 에서 조용히 삼켜 화면에 아무것도 안 보였음. (스텁 화면으로는 라이브에서 정상 연결 재현 — 실제 크롬 선택 창은 헤드리스에서 못 띄움.)
- **수정**: `arLive()`(트랙 readyState==='live' && video) 로만 연결 판정, 아니면 정리 후 새로 연결 · 헤더 버튼이 바로 `arConnect()` (getDisplayMedia 를 클릭 처리 첫 줄에서 await 전에 호출) · `{video:{frameRate:{ideal}}}` → OverconstrainedError/TypeError 면 `{video:true}` 재시도 · 실패 이유를 패널(`ARX.connErr`, role=alert)과 콘솔에 · `arStart` 의 OCR/Worker 준비 실패는 try 로 감싸 메인 스레드로 계속, 시작 자체 실패하면 Worker 끄고 한 번 더.
- **Worker 폴백**: 요청마다 8초 시간 초과, 오류 2번(또는 Worker 오류)이면 `ARX.wkOff` → 그 뒤는 메인 스레드(b286 경로). Worker 생성 실패도 메인 스레드.
- **색 단계(AR_VAR)**: 모양이 같은 묶음(익셉셔널 해머 6종, 백옥/생명 링 상자, 보스 상자, se3/se4 …)은 모양 일치 뒤 `arVarDist`(밝기 보정 평균차 + 색상 히스토그램)로 다시 고름. 1·2등 차이가 작으면 자동 기록 안 하고 패널에 '닮은 아이템 — 직접 고르기' 버튼(`pick:i:k` → '직접 고름' 기록).
- **사용자 규칙 — 대시보드 드롭 표에서 수익 기록되는 아이템만 인식**: `arCandidates` 는 `dropsFor` 만 (앱솔·아케인 무기/방어구 상자 = infoBoxFor, 에테르넬 단편 조각 등 정보용은 템플릿·정보 칩·디버그 그림 모두 제외). `arRecordable()` = 모든 보스·난이도 dropsFor ∩ 아이콘. test_b284/b287 의 앱솔 상자·단편 조각 기대값을 "안 찾음"으로 바꿈.
- **테스트**: test_b288 (스텁 연결·ideal·끊긴 스트림 재연결·frameRate 거절 재시도·거부 문구·Worker 생성 실패/무응답 폴백·템플릿 = 기록 가능 아이템·닮은 묶음 65경우 오기록 0·직접 고르기 칩). test_b283 은 헤더 버튼 한 번으로 연결.
- 보스 확인 전엔 자동 기록 안 함(영상 20개 중 14개에서 위쪽 '남은 시간' 타이머가 불멸의 유산 0.82~0.90 으로 오인식) · 배너 영역 y .15~.32 로 (저장된 예전 기본값 v288 마이그레이션).
- 영상 20개 분석 결과: /workspace/b288/videos/ (summary.md, vNN_contact.jpg).

## b287 — 보스 맵 표 · 바닥/공중 아이템 인식 · 분석 Worker(렉 줄이기) (2026-10-30 03:00 KST)
- 맵 표 (사용자 확인): AR_MAPS 에 림보·발드릭스·유피테르·스타(검은 바다 등)·검은 마법사·세렌·루시드·윌·칼로스·카링·대적자·벨로나·슬라임 맵 추가. 구체적 맵 이름이 먼저, 지역 이름(블랙헤븐·도원경·리멘)은 마지막.
  '리멘'만 읽히면 듄켈(src '리멘(지역만)'), '(검은 마법사의 소울 조각)' 로그가 오면 검은 마법사로. 힐라 ≠ 진 힐라 (하드 힐라 = 일간, 주간 목록에 없음 — 2:32 사용자 정정).
- 바닥/공중 아이템 (파티 격파는 자동 줍기 안 됨): arItemScan — 바닥은 아이콘 ~71px(1080p) 3배율, 공중은 8각도·납작(.6). NCC + 색 차이(SAD ≤45, 맞는 것 24~39 / 닮은 바닥 47~146) + 가림 허용(4등분 중 3칸). arTrack: 같은 자리(바닥 80px/공중 250px) 2.5초 안 여러 번 보여야 기록, 배너·로그로 센 건 다시 안 셈.
  스샷 13장: TP s01·s02·s11 흉성 조각, s04·s07·s08·s09·s12 앱솔 상자 / FP s03 legacy(금색 스킬 이펙트 .852) 1건 / 놓침 s07 화면 끝 앱솔 무기(.729).
  영상 20개: 처음 가림 허용(색 차이 ×1.4) 때 v01·v07 하늘·기둥 5건 (추적에서 걸러져 기록은 0) → 가림은 3칸 모두 기준 이상·색 완화 없음으로 바꿔 0건.
- 렉: 배너 감시는 매 프레임(rVFC) 64x16 비교만, 바뀐 프레임만 ImageBitmap 으로 Worker(OffscreenCanvas)에 보냄. 아이템 스캔도 Worker, 바뀐 화면만 itemFps(2) 이하. 미리보기 작게(240x135, 1초 1번, 끄기 가능). 패널에 '분석 fps · 놓친 프레임' 표시.
  박스(소프트웨어 디코드, 헤드리스)에서 v01: 예전 b286 rVFC 65프레임·메인 스레드 16.4초 막힘 → 지금 285~339프레임·0.4~0.6초. 1프레임 백옥 배너는 박스 부하로 프레임이 빠지면 놓침(7번 중 4번 잡음). 실제 PC(GPU 디코드)는 확인 필요.
- 테스트: tests/test_b287.py (fixtures/b287: s04·s11·s13 jpg).
- 남은 것: s03 legacy 이펙트 오인식, 화면 끝 잘린 아이콘, v11 끝에 '욕망의 제단 입구'로 이동하면 진 힐라로 바뀜(다음 보스 준비라 그대로 둠).

## b286 — 배너 순간 감시: 한꺼번에 오는 보상의 1프레임 배너도 아이콘으로 셈 (2026-10-30 01:55 KST)
- 원인: v01(최초의 대적자 노멀)의 '백옥의 보스 반지 상자를 획득했습니다' 배너가 13.43초에 원본 1프레임(33ms)만 보임. 로그 줄도 2프레임(~67ms). 3fps·연속 2프레임·기준 .84 로는 못 잡음. v11(카링 이지)은 배너가 ~1초 보이지만 점수 .75 라 기준 미달.
- 바꾼 것 (src/autorec.js): arBannerWatch — 매 프레임(requestVideoFrameCallback, 화면 공유 30fps) 배너 영역을 64x16 으로 줄여 이전 프레임과 비교, 바뀐 프레임만 잘라 큐(최대 40)에 넣고 arBannerPump 가 차례로 아이콘 매칭(bannerThr .7, margin .04, 연속 프레임 조건 없음). 기록은 arRecord dedup 으로 한 번, 지금 인식된 보스에 귀속. AR_MAPS '끝에가까운곳' → dunkel(검은 마법사 아님, v03·v14 는 듄켈 하드).
- 검증: v01 원본 180프레임(9~15초) 전부 → r_white 1번만(0.76~0.78), 다른 오기록 없음. v11~v20 원본 전 프레임 배너 스캔 → 백옥은 v11 만(15.29~16.22초), 나머지 0.
- 테스트: tests/test_b286.py (fixtures/b286: v01 8프레임, v11 2프레임). test_b285 v03 정답 듄켈로 수정.
- 남은 것: 바닥 아이콘 추적(자동 줍기 직전)은 v01 에서 일치 0.6 넘는 바닥 아이콘이 없어 안 넣음. 영문 닉네임(Drcancel) 상태바 OCR 은 kor 모델로 안 읽힘(미해결).

## b285 — 1인 보스 보상 상자 영상 10개 인식 (2026-10-30 01:15 KST)
- 정답(사람 확인): 모두 Lv.285 트딕이. 최초의 대적자 노멀 / 진 힐라 하드 / 검은 마법사 하드(리멘, 미니맵 펼친 배치) / 감시자 칼로스 노멀(카로테 마천루) / 더스크 카오스 / 가디언 엔젤 슬라임 카오스(라무라무) / 벨로나 이지 / 세렌 하드 / 카링 이지(도원경) / 윌 하드. 백옥의 보스 반지 상자는 벨로나 영상(v07) 1번만.
- 전(b284): 10개 모두 보스 인식 0, 기록 0. 후: 보스·난이도 10/10, v07 백옥 → 트딕이·벨로나 자동 기록 1번(반지 결과 창).
- 바꾼 것 (src/autorec.js): AR_MAPS 에 실제 맵 제목 19개, 미니맵 영역 h .045→.08(펼친 배치 두 줄 제목), <미지>(이지) 같은 난이도 OCR 변형을 자모 비교, 맵/이름 못 읽은 프레임은 직전 인식 유지(stickySec 600), '(X의 소울 조각)' 로그 줄 → 보스 힌트, 로그 줄 조건 완화(얼있슬니다·펀켰습니다 등), logFps 4→6(+예전 기본값 저장된 설정 이전), 난이도 안 정한 보스는 모든 난이도 후보, 상태바 이름 토큰은 한글 많은 것.
- 테스트: tests/test_b285.py (fixtures/b285: 맵·이름·로그 영역만 남긴 실제 프레임).
- 한계: 로그 OCR 이 흔들리면 같은 줄을 두 번 셀 수 있음(기록은 dedupSec 로 1번). 상태바 이름 OCR 은 영상에 따라 자주 실패(유지 로직으로 보완). 화면 번쩍임 중 로그는 거의 못 읽음.

## b284 — 자동 기록: 실제 화면 13장으로 튜닝 (2026-10-29 23:35 KST)
- 근거: 실제 캡처 13장 (찬란한 흉성 노말 4장 · 스우 익스트림 9장) → tests/fixtures/b284/s01–s13.jpg (q92, 1920x1080)
- 보스·난이도: 왼쪽 위 맵 이름 (영역 map {0,0,.2,.045}), AR_MAPS(잠든 환상→흉성, 고요해진 함선→스우), 노멀/노말 표기 둘 다
- 캐릭터: 왼쪽 아래 상태바 'Lv.285 2터래플' (영역 name {0,.957,.2,.026}). 한글은 자모 비교(arSimJ), 이름 앞 숫자는 OCR 이 '<' 로 읽으므로 '앞 기호 유무'로 2터래플/터래플 구분
  - 버그 수정: arNorm 이 자모(U+1100–11FF)를 지워서 arSimJ 가 항상 0 이었음
- 아이템: 오른쪽 아래 획득 로그 OCR 이 1순위 (logFps 4, 로그 영역만, 이전 프레임과 줄 비교해 새 줄만 1번, 'N개' 수량). 가운데 배너 아이콘(NCC, 46/1080 크기)은 보조 확인, 바닥 아이콘(36/1080, 미검증)
- 앱솔랩스 상자(ab_a/ab_w)는 정보 칩이라 감지만 하고 기록 안 함
- 작은 아이콘은 대략 찾기 축소(ds)를 px/10 이하로 제한
- 테스트: test_b284 (13장 정확도 + 쌓이는 로그 시뮬 + 기록 경로), test_b283 장면을 새 영역에 맞춤. run_all.sh 에 b283 b284 추가
- 한계: 바닥 아이콘 크기 미검증, 작은 글씨/복잡한 배경에서 로그 OCR 흔들림, 다른 맵 별칭 미검증, 파티 플레이 미검증, CPU 사용량

## b283 화면 공유 자동 아이템 기록 (2026-10-29 20:59 KST)
- 헤더 '🎮 게임 화면 연결'(getDisplayMedia, 모바일 폭 ≤760px 숨김). 모든 분석은 브라우저 안, 프레임 업로드 없음.
- src/autorec.js(ARX, window.AR): 맵 이름 OCR→보스/난이도, 캐릭터 이름 OCR→등록 캐릭터, 아이템은 드롭표 아이콘 템플릿 매칭(iconPx/thr/confirm/영역 조정 가능, localStorage mbt_autorec). 수동 선택은 대체용.
- 기록=changeDrop(key,+1) (이미 기록된 키는 건너뜀), 중복막기 dedupSec, 토스트 #arToast [취소].
- OCR: tesseract.js 5.1.1 + kor(tessdata_fast) ./ocr 자체 호스팅, 연결할 때만 로드. pages_dist.sh가 ocr/ 복사.
- 테스트 test_b283 (합성 1280x720 장면).

## b282 — 수익 총합 캐릭터별 막대 = 주간 처치/한도 (2026-10-29 20:02 KST)
- 원인: revPanel 캐릭터별 .mini 막대 폭이 (그 캐릭터 메소 / 1등 캐릭터 메소)였음 → 1등 캐릭터는 10/12 여도 꽉 참, 다른 캐릭터도 메소 비율로 표시.
- 수정: 폭 = min(100, 주간 처치/S.settings.weeklyLimit) (data-gw 애니메이션 목표값도 동일). test_b282 (10/12≈83%, 12/12=100%, 3/12=25%).

## b281 — 게이지 애니메이션이 안 보이던 문제 + 모든 게이지로 확장 (2026-10-29 00:09 KST)
- 원인: b278 은 애니메이션 상태를 DOM 요소에 두고 GAUGE_LAST 에 목표값을 바로 기록. 첫 로딩 때 데이터·시세 로딩으로 render() 가 0/~100/~900ms 에 다시 돌며 요소가 교체 → 새 요소는 "같은 값"으로 판정돼 최종값만 표시. reduced-motion 이면 아예 안 돎.
- 수정: src/app.js GA 모듈(GA_ST 키별 상태, rAF 하나, IO 시작, MutationObserver 마이크로태스크 스캔). 재렌더되면 이어서, 탭을 떠났다 오면 0부터, 값이 줄면 0부터, 늘면 이전값→새값. reduced-motion 무시(사용자 요청).
- 대상(data-gk): rpg-w 결정석·rpg-m 검마 게이지, exp:(경험치 바+%), wk:(보스탭 주간 처치 바+수), mo:(이번달 검마 바+수), mini:(수익 패널 캐릭터별 바+주간수; 패널 스크롤 안에서 보일 때 시작). SVG 차트는 기존 자체 애니메이션.
- 테스트: test_b281 신규, test_b278(reduced-motion 도 카운팅), test_b270(끝난 뒤 측정).

## b280 (2026-10-28 01:45–01:52 KST) 득템왕 누적 획득 아이템 글씨 크기 통일
- 원인: .md-gold/.md-silver/.md-bronze .spk{font-size:1.3em} 가 1~3위 아이템 이름(.ln.spk)도 키움(17.55px vs 13.5px).
- extra.css #lootKing .loots .spk{font-size:1em!important} — 모든 순위 13.5px, 반짝임은 그대로. 순위 숫자·이름·점수 확대는 그대로. hover 확대 없음 확인.
- 새 test_b280.

## b279 (2026-10-28 01:38–01:45 KST) 판매 누적 수익 쪽 나눔
- 요청: '아이템 판매 누적 수익' 목록 10줄씩, 소식 카드 같은 번호 버튼(.fpager/.fpg 그대로), 10줄 넘을 때만 버튼.
- app.js SL_PER=10·SL_PAGE, salesHtml 에서 clamp(데이터 줄면 마지막 쪽으로), 줄마다 data-slp + hidden. 버튼 클릭 = 다시 그리지 않고 숨김·on 만 바꿈. CSS #salesCard .sl[hidden]{display:none}.
- 새 test_b279 (10줄 버튼 없음·23줄 3쪽·쪽 넘김·15줄로 줄면 clamp).

## b278 (2026-10-28 01:20–01:38 KST) 게이지 카운팅 애니메이션
- 요청: 게이지들(이번 주 결정석 진행도·이번 달 검마 진행도)도 숫자처럼 올라가는 애니메이션.
- app.js gaugeAnimOne: 숫자 카운팅(tirAnimOne)과 같은 1.2초 ease-out(1-(1-q)^3)·IntersectionObserver·GAUGE_LAST(kind별 이전 값) — 같은 값 재렌더면 안 돎, 바뀌면 이전 값→새 값. reduced-motion 이면 바로 최종.
- 막대 폭·%(둘째 자리 내림, 도착 전 최대 99.99)·X/Y 의 X 가 함께 올라감, 색은 구간 따라 바뀜. 금/빨강 빛·'완료' 는 도착한 뒤만(끝에 원래 HTML/클래스 복원). 236px·b277 정렬 그대로.
- gaugeHtml 에 data-gd/gt/gl, 실행 중 data-ganim=run → done. 새 test_b278, test_b267 은 카운팅 끝난 뒤 색 검사.

## b277 (2026-10-26 17:20–17:31 KST) '진' 개별 이동 제거
- 요청: '진'을 옆 '행중'과 나란히. app.js 진행중 = 순수 텍스트(.rpg-j span 제거), 단어 전체 -1px(b275) 유지. '완' .rpg-j(b276) 그대로.
- DPR1 dark 잉크: 진 4-15→5-16 (Orbit 원래 모양, b275와 동일), 행/중 6-17 그대로. 완 4-16/료 6-15 그대로.
- test_b272 OB 진 = Orbit 원값, test_b273 진 span 없음 검사·허용치 -1~+1/-2~+1.

## b276 (2026-10-26 16:44–16:54 KST) 게이지 '진'·'완' 1px 더 위
- 요청: 100% 배율 기준 진행중의 '진', 완료의 '완'을 1px씩 올리기.
- app.js: 완료도 '<span class="rpg-j">완</span>료'. extra.css: .rpg-j --jy calc(.02em - 1px) (b275의 -.3px 대체).
- DPR1 잉크(dark, 주간): 진 5-16→4-15, 완 5-17→4-16; 행/중/료 그대로. 검마 게이지도 동일하게 -1px.
- test_b270/b273 허용치를 이 1px 이동에 맞게 완화, test_b273에 FULL=1(완료) 모드 추가.

## b275 (2026-10-26 16:32~16:42 KST) 진행중/완료 1px 위 · '진' .3px 더 위 (사용자 요청 그대로)
- .rpg-ing transform: translateY(calc(-.025em - 1px)) · .rpg-j --jy: calc(.02em - .3px). 다른 것 안 바꿈.
- 측정(Linux Chrome, 진/행/중 잉크 위–아래, 기기px) 전→후: DPR1 6-17/7-18/7-18 → 5-16/6-17/6-17 · 1.1 8-20/8-20/8-20 → 6-18/7-19/7-19 · 1.25 8-22/8-22/9-22 → 7-21/7-21/8-21 · 1.5 10-27/9-27/10-27 → 8-25/8-26/9-26 · 2 14-37/13-37/14-37 → 11-34/11-35/12-35 · 3 20-55/20-56/21-56 → 16-51/17-53/18-53.
- DPR1 에선 .3px 은 정수로 맞춰져 안 보임(진-행 차 그대로). 1px 단어 이동은 모든 배율에서 보임.
- 테스트: test_b270 잉크 기준 = 숫자 가운데보다 1px 위 ±.7. 전체: tracker28만 기존 실패.

## b274 (2026-10-26 16:04~16:17 KST) '진' 이 내려간 것 되돌림
- 사용자 스샷(b274/user_report.png) 픽셀 분석: 숫자 간격 8px(=.6em×13.5) → 배율 100%(DPR 1). b273 1px 규칙으로 진 전체가 1px 아래(ㄴ 아래 끝 58 vs 행·중 57, ㅈ 위 48·ㅣ 47 vs 행 45·중 46). 글자 크기: 진행중 잉크 12~13px ≥ 숫자 11px (작지 않음).
- 이전 '진 위로' 스샷(b272/user_report.png)은 b271(.84em+top) 상태: 진 45~54 vs 행·중 46~55 → 진 1px 위.
- 수정: @media DPR1 1px 규칙 삭제, 진 만 translateY(.02em ≈ .27px) — DPR 1 에선 Chrome 이 0 으로 맞춤(= 사용자 화면에서 받침 아래 끝 행·중과 같아지는 상태), 1.25 이상은 소수 px 그대로.
- 테스트: test_b273 = DPR 1·1.1·1.25·1.5·2·3 에서 진 위 끝-행 ±1, 진 아래 끝 -2~+1 기기px. 전체: tracker28만 기존 실패.

## b273 (2026-10-26 15:44~15:56 KST) 진행중의 '진' 만 위로 튀는 것 맞춤
- Orbit '진' 잉크 위 778 vs 행 762/1000 → '진' 만 <span class="rpg-j"> 로 감싸 translateY(.016em) 내림. 배율 100%(DPR 1)는 Chrome 이 정수 px 로 맞춰 .2px 이동이 0 이 됨 → @media (max-resolution:1.1dppx) 에서 1px.
- 측정(진/행/중 잉크 위 끝, 기기px, 다크·라이트 같음): 전 DPR1 6/7/7 · 1.25 8/8/9 · 1.5 9/9/10 · 2 13/13/14 · 3 19/20/21 → 후 DPR1 7/7/7 · 1.25 8/8/9 · 1.5 10/9/10 · 2 14/13/14 · 3 20/20/21.
- 테스트: test_b273 추가(DPR 1·1.25·1.5·2·3, 두 테마, 진 위 끝 - 행 위 끝 = 0~+1 기기px, 진 글씨·크기 같음). test_b272 진 span 예외 반영. 전체: tracker28만 기존 실패.

## b272 (2026-10-26 15:33~15:43 KST) 게이지 글자 크기 통일 · '진' 튐 · 막대 옆 빈칸
- 원인: b271 의 진행중/완료 .84em 축소(+top -.06em) → 숫자보다 작게 보임. '진' 이 튀어 보이는 건 Orbit 글자 디자인(진 yMax 778 vs 행 762·중 735/1000) — 글자별 span/이동은 게이지에 없음, 폰트 대체도 없음(CDP getPlatformFontsForNode = Orbit 웹폰트만).
- 수정: 숫자·진행중/완료 같은 1em(13.5px), 단어 전체만 translateY(-.025em)로 숫자와 잉크 가운데 맞춤(dTop -0.67~-1.00, dBot +1.00~+1.33). 글자별 이동 없음.
- 한 줄: 글자 칸 폭 6.52em(가장 넓은 'NN.NN% 진행중' Orbit 6.111em + 사이 .4em), 왼쪽 정렬, 막대↔숫자 6px. 막대 236px 항상 같음, 줄 오른쪽 끝 = 아래 금액 오른쪽 끝.
- 테스트: test_b272 추가(CDP 폰트, 같은 크기, 6px, 한 줄, 글자별 잉크 = Orbit 디자인 ±.7px). test_b270 잉크 기준 = 가운데 맞춤. 전체: tracker28만 기존 실패.

## b271 (2026-10-26 15:19~15:30 KST) 게이지 글자 → 주보 결정석 폰트, 라벨 확대
- 게이지 % 숫자·진행중/완료: tir 디지털 폰트 → `.tsmn`(Orbit, 400, normal) — 주보 결정석과 동일.
- 한글은 .84em + top -.06em (Orbit 한글 잉크가 숫자보다 커서). 잉크 오프셋 dTop 0~+0.33px, dBot 0 (다크/라이트, 주간/검마).
- '이번 주 결정석 진행도'/'이번 달 검마 진행도' 라벨 12.15px → 13px. `.rpg-num` 고정폭 7.4rem → 막대 211px 고정(1600×1000).
- 테스트: test_b267/b269/b270 갱신(폰트=.rp-cry .rplb, 라벨≥12.5px 한 줄). 전체 스위트: tracker28만 기존 실패.

## ⚠️ 봇 작업 규칙 (사용자 상시 규칙 — 말 안 해도 항상 따를 것)
1. **작업을 시작할 때마다** 사용자가 부탁한 것들을 **숫자 목록으로 나열해서** 먼저 알린다.
2. **모든 변경은 사용자가 말하지 않아도 이 HANDOFF.md 에 반드시 기록**한다(새 섹션). 그리고 **완료 보고에서 "인수인계 파일(HANDOFF.md)에 기록했다"고 매번 말한다.**
3. **이 규칙(이 섹션의 모든 번호 규칙 전부) 자체도** 다음 봇이 사용자가 말하지 않아도 그대로 따른다(이 섹션은 지우지 말고 맨 위에 유지).
4. **작업이 끝날 때마다** 사용자에게 인수인계 파일 링크(https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md)와 홈페이지 주소(**https://bossmaple.pages.dev/**)만 보낸다. 원모님 보고에는 `https://ggoolzip-wq.github.io/`를 넣지 않는다(2026-12-06 원모님 지시 t822u). 깃허브 페이지는 저장소 이름 때문에 계속 열려 있고 배포 확인용으로는 봐도 되지만, 보고에는 넣지 않는다.
5. **작업을 시작할 때마다** 번호 목록과 함께 **예상 소요 시간**도 사용자에게 알린다.
6. **작업이 끝나면 테스트 결과를 사진으로 자동 전송** (2026-10-12 b70 사용자 요청): 매 작업 끝에 라이브 사이트에서 바뀐 것이 동작하는 모습을 **변경 전/후** 스크린샷으로 `/workspace/maple-boss-tracker/` 에 저장하고, 완료 보고에 그 경로를 넣어 사용자가 묻지 않아도 사진을 보내게 한다(변경 전 화면은 이전 커밋의 index.html 을 라이브 주소로 띄워 재현 가능 — b70 참고).
7. **빈 칸 경고 = 빨간 테두리** (2026-10-12 b75 사용자 요청): 칸을 비워서 경고(빨간 글·알림)가 나오면 그 입력 칸에 `.inerr`(빨간 테두리)를 붙이고(`markEmpty(el)`), 사용자가 입력하면 바로 지운다(전역 input 리스너). 새 입력 칸·경고를 만들 때도 똑같이.
8. **합계·표·차트는 보이는 캐릭터만** (2026-10-12 b82 사용자 요청): 모든 탭(지금·앞으로)의 합계·순위·표·차트는 `visibleCharIds()`(= `vchars()`, 키가 등록된 계정의 캐릭터 + 계정 없는 수동 캐릭터)에 든 캐릭터만 센다. 지난 기록은 `visHist(h)` 로 걸러 합계를 다시 계산(저장된 기록은 절대 지우지 않음 → 키를 다시 넣으면 합계 복귀). 새 집계 코드는 `totalData()` 를 쓰거나 같은 헬퍼를 쓸 것. **(zosu-apikey) 공용 헬퍼 `activeChars()`·`activeIds()`·`activeRecords(h)`·`activeMiss(r)` 만 쓸 것** — 아래 'zosu-apikey' 섹션.
9. **작업 시간 측정** (2026-10-14 b107 사용자 요청): 작업을 시작한 시각부터 사용자에게 결과를 보낸 시각까지 항상 **한국 시간(KST)으로** 재서 완료 보고에 알린다(작업 시간·테스트 시간 비율도). 사용자가 말하지 않아도 매번.
10. **테스트 빨리** (2026-10-14 13:29 KST 사용자 요청): (a) 전체 테스트는 병렬로 — `CHROME=/usr/bin/google-chrome python3 tests/run_par.py`(동시 8개, `MBT_JOBS`로 6~8 조절; 테스트 파일의 포트 숫자가 겹치면 동시에 안 돌림; 실패한 것만 끝에 직렬로 1번 재시도). 직렬 대체: `MBT_JOBS=1` 또는 `bash tests/run_all.sh`. (b) 작업 중에는 바꾼 것과 관련된 테스트만, **전체 테스트는 배포 직전에 1번만**. (c) 변경 전/후 스크린샷은 따로 브라우저를 띄우지 말고 테스트 실행 안에서 찍는다(`MBT_SHOTDIR`·`MBT_SHOT` 같은 환경 변수).
- 작업 방식: `src/` 수정 → `python3 tools/build.py` → 테스트 → `git pull --rebase` → main 일반 push(강제 push 금지). GitHub 로그인(gh) 필요.

## b258 (2026-10-24 KST, 작업 18:46~18:58 KST) — 에리온·방어구/앱솔/아케인 상자 정보 칩 말풍선 + (위컴알 아이콘 교체는 PC 파일 복사 차단으로 보류)
1. `src/app.js` dropsHtml: 에리온의 조각 칩(`.drop.erion`) `data-tip="에리온의 조각"`, 기록하지 않는 상자 칩(`.drop.ibox`: 칼로스·대적자·카링 에테르넬 방어구 상자 + 앱솔랩스·아케인셰이드 무기/방어구 상자) `data-tip=아이템 이름` — 여명 장신구 off 칩과 같은 말풍선(#mbtTip, 같은 tipShow·스타일). 클릭·기록 없음 그대로.
2. 테스트: 신규 tests/test_b258.py (data-tip 이름, hover 말풍선 글자·스타일 = 여명 칩과 같음, 클릭 기록 없음; `MBT_ROOT`·`MBT_NOCHECK`·`MBT_SHOTDIR`·`MBT_SHOT`), run_all.sh 등록. tests/test_b254.py 정보 칩 'data-tip 없음' → 'data-tip 있음', tests/test_tracker21.py 말풍선 허용 목록에 erion·ibox. 전체 테스트(run_par, 412초): test_tracker21(위에서 고침, 재실행 통과) 외 실패는 test_tracker28 뿐 — origin/main 빌드에서도 같은 '캐릭터별 누적' 카드 대기 시간 초과로 실패(이번 변경과 무관, 기존 문제).
3. 사진: /workspace/b258/{before,after}_droptable_1600.png · _tip_erion.png · _tip_kaling_box.png (before = origin/main 빌드, 말풍선 없음).
4. **보류 — 아이콘 전부 WZ 원본(위컴알 방식)으로 교체 + 에리온의 조각 정확한 아이템 ID**: 사용자 PC(C:\Nexon\Maple\Data)의 구조는 확인함(분할 형식: Data\String\String.wz+String_000.wz, Data\Item\{Consume,Etc,...}\X.wz+X_000.wz+_Canvas\_Canvas_00N.wz, Data\Character\{Accessory,Ring,...}\ 같은 형식 + Character\_Canvas). 하지만 CopyToBox 가 'Path is outside the allowed local-exec root' 로 거부해 파일을 박스로 가져오지 못함 → 아이콘·erion(여전히 GMS 4009615 추정) 그대로. PC 의 허용 경로에 C:\Nexon\Maple 을 추가하거나 파일을 허용 폴더로 복사해 주면 이어서 진행.




## b270 — 게이지 막대 길이 통일 · 진행중/완료 잉크 높이 = 숫자 (2026-10-26 14:47~14:56 KST)
- 요청: '어떤 숫자, 어떤 글자가 뜨던 무조건 게이지 길이 통일 … 진행중, 완료 글씨가 아래로 내려가있잖아'
- .rpg-num 고정 폭 6.2rem(가장 넓은 '99.99% 진행중' ≈ 86px 들어감), 왼쪽 정렬 → 막대 폭 항상 229px(1600x1000), 주간·검마 같음 (전: 글자 따라 234~242px).
- 한글 잉크가 숫자보다 2.33px 아래(위·아래 끝 둘 다) → .rpg-num .rpg-ing .tir-k{--ky:-.193em}. 3배 스샷 픽셀 측정 결과 위/아래 +0.33px(=1 장치픽셀) 두 테마.
- test_b270: 막대 폭 0/58.33/99.99/100·검마 0/100 같음, 글자 칸 안 넘침, 잉크 위/아래 ±1px(글로우 끄고 3배 스샷 픽셀 행 측정). 스샷 /workspace/b270.
## b269 — 진행중/완료 디지털 한글 · % 소수 둘째 자리 · 이번 달 검마 진행도 게이지 (2026-10-26 14:33~14:43 KST)
- 요청: '진행중 글씨도 내가 만든 디지털 폰트로 … 100% 되면 완료 … 7/12 앞에 이번 주 결정석 진행도 … 바로 아래 이번 달 검마 진행도 게이지 … 소수점 2번째 자리까지'
- MrjUnitKo 서브셋(Fusion Pixel 12px monospaced ko v2026.09.25, b147/b158 과 같은 판)을 조억만메소록지 + 진행중완료 12글자로 재생성. '진행중/완료' = tir() 한글(.tir-k), 색 = 게이지 색, 숫자와 같은 1.35em·아래 끝 맞춤.
- % = weekGaugePct: 소수 둘째 자리 내림(정수 계산 floor(done*10000/total)/100), 100.00% 는 다 잡았을 때만(그 전엔 최대 99.99).
- 작은 라벨 '이번 주 결정석 진행도 X/Y'. gaugeHtml(g,lab,kind) 공용, weekGauge() 가 주간(.rpg-w) + 검마(.rpg-m) 두 개 출력.
- 검마 게이지 monthGaugeData: 보이는(키 있는, activeIds) 캐릭 중 검은 마법사 켠 캐릭 = Y, c.monthly.blackmage 있음 = X. 월 기준 = 기존 월간 초기화(S.period.month, 매달 1일 00:00 KST 에 c.monthly 비움) 그대로. 0~32.99 회색 · 33~65.99 노랑 · 66~99.99 분홍 · 100 빛나는 빨강(glow 애니메이션), 라이트 테마 색 별도. 검마 켠 캐릭 없으면 숨김.
- 테스트: test_b266/b267 갱신(라벨 접두어 제거 비교, 25.00%/58.33%/91.66%/100.00% 완료, 99.30%), test_b269 추가(두 게이지·두 테마·폰트·높이/아래 끝·내림·키 지운 캐릭 제외·페이지 높이 그대로). 스샷 /workspace/b269.
## b268 — 주간 게이지 'N% 진행중' 숫자를 사이트 디지털 폰트(tir)로 (2026-10-26 13:59~14:07 KST)
- 요청: '몇퍼 진행중에서 숫자 크기를 진행중과 맞추고 숫자는 내가 저장해놓은 디지털 폰트 그걸로해'
- 저장된 디지털 폰트 = tir() (SVG 계산기 숫자 + Fusion Pixel 12px MrjUnitKo/HPIX '%', b147/b162). seg7 → tir(pct+'%','rpg-t').
- .rpg-num baseline 정렬, .rpg-t 1.35em(숫자 몸통 높이 ≈ 진행중 글자 높이), 색/금빛 glow 유지. 작은 X/Y 는 원래 일반 글씨라 그대로.
- 테스트: test_b266/b267 갱신(tir 숫자, fs=1.35×진행중, 아래 끝 ±3px). 스샷 /workspace/b268.
## b267 (2026-10-26 KST, 작업 13:35~13:43 KST)
- 요청: 게이지 오른쪽 7/12 → 'N% 진행중', 글자 조금 작게, 게이지 왼쪽 밑에 더 작은 글씨로 7/12.
- src/app.js weekGauge: 오른쪽 = seg7(N%, 높이 22→17px, '%' 7세그먼트 글리프 추가) + '진행중'. weekGaugePct = 내림 정수(143/144 = 99%), 100% 는 다 잡았을 때만. 게이지 밑 왼쪽 .rpg-xy = X/Y(.68rem). 색 구간·금색 빛 그대로.
- 테스트: test_b267 신규(25/58/91/100%, 99%·0%, X/Y 위치·크기, 숫자 높이 17px), test_b266 은 X/Y 를 .rpg-xy 에서 읽게. 전체 = test_tracker28 기존 실패만.

## b266 (2026-10-26 KST, 작업 13:04~13:24 KST)
- 요청: '이번 주 수익 총합'에 이번 주 현황 게이지(결정석 개수만), X/Y 디지털 글씨, 메소 총합과 주보 결정석 사이. 색 0~32.99 빨강·33~65.99 주황·66~99.99 밝은 하늘·100 빛나는 순금. 날짜 문구 ' · 전체 캐릭터' 삭제.
- src/app.js weekGaugeData/weekGauge/seg7: 보이는(API 키 있는) 캐릭터마다 Y += min(주간 한도 12, 켜 둔 주간 보스 수)(잡은 수보다 작으면 잡은 수), X += min(12, 이번 주 잡은 주간 보스 수). 7세그먼트 = 인라인 SVG(꺼진 칸 흐리게), 외부 글꼴 없음.
- src/extra.css .rp-gauge g-red/g-org/g-sky/g-gold(라이트 테마 색 따로), 금색 = 빛 그림자 + 반짝 애니메이션.
- test_b266 신규(0/144, 72/144, 한도 초과, 구간·경계, 키 지운 캐릭 제외, 라이트 테마, 위치, 날짜 문구). test_b213 b215 세로 가운데 허용 0.4→0.45(게이지로 줄 위치 바뀌어 반올림 0.40 경계). 전체 = test_tracker28 기존 실패만.

## b265 (2026-10-26 KST, 작업 00:03~00:12 KST)
- 요청: '마빡 도로시 공지 제목에 포탈 단어가 있다면 가져오지마'.
- scripts/update_feed.py: mabbak_skip(title) — src_mabbak 이 제목에 '포탈' 있는 글은 건너뜀(워터마크는 넘겨 다시 안 받음). main() 시작 때 저장된 마빡도로시 포탈 글도 제거.
- feed.json: 마빡도로시 포탈 글 3건 제거(7→4). 다른 탭 그대로.
- src/app.js: feedSkip — feedItems('mabbak') 이 feed.json·서버(feed.srv) 둘 다에서 포탈 글 숨김. 마빡도로시 탭만.
- 테스트: test_b265 신규(수집기 모의·feed.json·화면·서버 글), fixture_b265_feed.json(변경 전 feed). 전체 스위트 = test_tracker28 기존 실패 + test_b239 1회 흔들림(단독 2회 통과).

## b264 (2026-10-25 KST, 작업 00:29~00:38 KST)
- 요청: '에리온 조각은 나무위키 기준으로 싹 반영해'. 출처 = 나무위키 '아스트라 보조무기' 에리온의 조각 표(2026-10-22 수정본) + 카링/림보/발드릭스 보스 문서.
- ERION 변경: 카링 익스 없음→480, 벨로나 하드 없음→90 (칩 자동 생성). 나머지(세렌EX30·칼로스EX180·대적자H30/EX240·카링H60·스타H90·림보H60·발드릭스H120·유피테르N45/H360)는 나무와 동일.
- 미확정: 림보 익스·발드릭스 익스 = 나무위키 '?개' → 생략.
- HANDOFF b263 작업 시간 00:01~00:13 KST 로 정정.
- 테스트: test_b264 신규(ERION 표·칩·사진), test_b253/b263 기대값 갱신. 전체 스위트 = test_tracker28 기존 실패만.

## b263 (2026-10-25 KST, 작업 00:01~00:13 KST) — 영롱한 달빛 포션 드롭표 기록 버튼
- 요청: 영롱한 달빛 포션을 보스 드랍 테이블에서 기록할 수 있게 버튼으로.
- ITEMS `moon:{n:'영롱한 달빛 포션',set:'포션'}` (SET_LABEL '포션'='소비 아이템', extra.css `.drop.s-포션`). DROPS 세렌·칼로스·대적자·카링·림보·발드릭스 **익스트림**에 `['moon',['extreme']]` (근거: KMS WZ Etc ContentsGuide.img/boss extendReward 2023136 = 이 6개 익스트림만).
- 아이콘: WZ Item/Consume 0202.img/02023136/info/icon → src/assets/itemicons/kms/2023136.png, tools/build_items.py `'moon':2023136` (b259 파이프라인 64px).
- 말풍선: itemTip('moon') = 이름. 정렬은 기존 규칙(시세 없음 → 뒤, 반지 상자 앞).
- 시세: maple.ai.kr 가격 추적 페이지에 달빛 포션 없음 → Worker 변경·배포 없음. 기록 창은 금액 수동 입력, 아이템 시세 탭에 손 입력 줄로 나옴('시세 정보 없음').
- ERION 개수는 바꾸지 않음(벨로나 90·카링 익스 480 미승인).
- 테스트: test_b263 추가(run_all.sh). b208·b220·b252·tracker21 기대값에 moon 반영. 전체: test_tracker28 만 실패(기존).
- 사진: /workspace/b263 (before_kaling_drops, after_kaling_drops, after_kaling_tip).

## b262 (2026-10-24 KST, 작업 20:34~20:42 KST)
- 요청: 흉성의 방어구 상자(b_star '환상의 에테르넬 방어구 상자')도 칼로스·카링·대적자처럼 아이콘 정보 칩으로.
- 찬란한 흉성(하드)만 해당: DROPS 에서 b_star 제거 → INFOBOX star:{hard:['b_star']}. 에리온 칩 바로 옆 `.drop.erda.ibox`, data-tip 이름 말풍선, data-drop 없음 → 클릭해도 기록 없음.
- ITEMS.b_star 는 그대로 → 지난 기록(드롭·수익·history) 표시 유지.
- 테스트: test_b262 추가, test_b254 (b_star = 기록 안 함, 정보 칩 표에 star|hard) 수정.
- 전체 테스트: test_tracker28 만 실패(기존부터), tracker14 는 직렬 재시도 통과. Worker 변경 없음.
- 사진: /workspace/b262 (before_/after_ star_drops·star_tip).

## b261 (2026-10-24 KST, 작업 19:56~20:06 KST)
- 요청: 드랍 테이블의 보스별 장신망 상자는 이름을 바꾸지 않음. b260 의 b_sjm 합치기를 되돌림.
- 드롭표(DROPS) = 원래 상자 키·이름·WZ 아이콘: 광기 b_bellona(벨로나 H), 욕망 b_limbo(림보 H/EX), 맹세 b_baldrix(발드릭스 H/EX), 갈망 b_jupiter(유피테르 H).
- 기록 = 상자 자기 키(`보스|b_limbo` 등)·i 로 저장. 자동 채움 금액만 b_sjm 시세(`priceId`/`admPriceOf` 가 SJM_KEYS → b_sjm).
- 아이템 시세 탭 = b_sjm(에테르넬 장신망 상자) 1줄만(revItems: 상자 4종 → b_sjm, 4종 자체는 방어구 세트라 제외).
- 이전: `sjmMigrate` (normState) — characters·history·monthHistory 의 `보스|b_sjm(#n)` 키와 `i:'b_sjm'` 을 보스별 상자로 옮김. 보스를 모르면 그대로 둠(장신망 상자로 표시).
- 테스트: test_b261 추가(드롭표·시세 목록·자동 채움·저장 키·이전·지난 기록·전체 수정 창). test_b260 드롭 검사 b261 기준으로, test_b253/b254 는 b260 이전 상태로 되돌림.
- 전체 테스트: test_tracker28 만 실패(기존부터). Worker 변경 없음 → 배포 안 함.
- 사진: /workspace/b261 (before_/after_ limbo_drops·record·pricecard).

## b260 (2026-10-24 KST, 작업 19:26~19:45 KST) — 에테르넬 장신망 상자(장갑/신발/망토) 아이템 시세 + 기록 드롭
1. `src/app.js` ITEMS `b_sjm:{n:'에테르넬 장신망 상자',set:'장신망'}` 1개만 추가(직업/종류별 상자 따로 안 만듦). SET_LABEL '장신망'.
2. 드롭표: 예전 보스별 상자 칩 b_bellona(광기)·b_limbo(욕망)·b_baldrix(맹세)·b_jupiter(갈망) → `b_sjm` 하나로 교체(기록 가능 칩). 벨로나 하드, 림보 하드·익스트림, 발드릭스 하드·익스트림, 유피테르 하드 (KMS String 설명 '에테르넬 신발, 장갑, 망토 중 1개' + 넥슨 가이드/나무위키 확인). 시즌 보스 카이·메이린 상자도 같은 종류지만 트래커 보스가 아님. 예전 키는 ITEMS 에 남김(옛 기록 표시용).
3. 아이콘: WZ Item/Consume 0263.img/02638066(욕망의 에테르넬 방어구 상자, 원하는 종류 선택형) → tools/build_items.py `'b_sjm':2638066`.
4. 시세: `server/worker.js` `MAI_AVG = {b_sjm:['에테르넬 장갑','에테르넬 신발','에테르넬 망토']}` — maiMap 이 maple.ai.kr 세 값이 모두 >0 일 때만 평균 → admin_prices.b_sjm(cron :00/:30 자동 갱신 + 관리자 [최저가 갱신] 같은 길). MAI_KEYS 에 포함, 세 이름은 unmatched 에서 빠짐. 2026-10-24 값: 장갑 18.41 · 신발 19.1 · 망토 18.62 → 18.71억(1,871,000,000).
   - **Worker 배포함** 19:40 KST, Version b96320b6-8075-4038-af01-0246a6b654b1 (`cd server && WRANGLER_CACHE_DIR=/tmp/wrcache PATH=~/.n22/bin:$PATH npx wrangler deploy` — 캐시 폴더 없이 하면 '/node_modules/.cache/wrangler' 권한 오류).
   - 첫 값: 관리자 [최저가 갱신] 경로(GET /api/admin/maple-prices)가 Worker→maple.ai.kr **530** 으로 실패(박스 curl 은 200). 그래서 같은 페이지를 박스에서 받아 Worker 의 maiMap 으로 계산한 b_sjm 만 관리자 PUT /api/admin/prices 로 등록(19:42 KST, 18.71억). 오늘 날짜는 이미 받아 cron 은 내일 새 날짜부터 자동 갱신 — 그때도 530 이면 시세 전체가 안 바뀌니 확인할 것.
   - 실사이트 확인: 아이템 가격 표 '에테르넬 장신망 상자 18.71억 메소', 기록 창 자동 채움 18.71 (/workspace/b260/live_price.png, live_record.png).
5. 테스트: `tests/test_b260.py`(run_all.sh 등록) — maiMap 평균·누락/0 처리·unmatched·MAI_KEYS, 드롭표, 시세 표 1줄, 기록 창 자동 채움 18.71. b253/b254/b208/b220 기대값 갱신. 사진: /workspace/b260 (before/after_pricecard·limbo_drops·record).

## b259 (2026-10-24 KST, 작업 18:59~19:23 KST) — 아이템 아이콘 전부 KMS 클라이언트 WZ 원본으로 교체 + 에리온의 조각 ID 확정
1. 원본: 사용자 PC C:\Nexon\Maple\Data (읽기만) → Desktop\wz 로 복사 → 박스 /workspace/wz. KMS 현행 WZ 는 암호화된 PKG2 분할 형식(X.wz 색인 + X_000.wz + _Canvas\_Canvas_00N.wz)이라 위컴알 master 는 못 읽음 → Rust wz_reader 0.0.26(pkg2_kmst1205/1206 지원)으로 X_000.wz 를 열고 `<id>.img/info/icon`(장비) · `<앞4자리>.img/<id>/info/icon`(소비·기타)의 `_outlink` 를 해당 `_Canvas_00N.wz` 에서 풀어 PNG 로 저장(위컴알과 같은 방식). 도구 소스는 박스 /tmp/wzt (저장소 밖).
2. 아이템 ID: 같은 클라이언트 String_000.wz(Eqp/Consume/Etc) 의 이름과 정확히 일치하는 것. 이름 기반이던 키 전부 ID 확정(예: 컴플리트 언더컨트롤 1672095(Character/Android), 근원의 속삭임 1113341, 죽음의 맹세 1122447, 황홀한 악몽 1113360, 오만의 원죄 1012911, 굶주리는 핏빛 원혼 1022397, 불멸의 유산 1143471, 혼돈의 칠흑 장신구 상자 2830338, 익셉셔널 해머 2644204~2644210, 생명 반지 상자 2028430, 리스트레인트 링 1113098, 컨티뉴어스 링 1113329, 소울 에테르 2539020~2539023, 에테르넬 재료·방어구 상자 26380xx/2830xxx/2831xxx/2832xxx). **에리온의 조각 = 4009615 (KMS Etc.img 이름 일치 확인, 추정 아님)**. 같은 이름이 둘인 방어구 상자(의지·흉수·욕망)는 앞 번호.
3. `tools/build_items.py` SRC = `itemicons/kms/<id>.png` 76종(+ 메소 주머니 9000003 만 KMS String 에 없어 옛 ringicons 유지). 같은 b254 파이프라인(bbox 자르기 → 32px 맞춤 → ESPCN x2 + 언샵 = 64px, 화면 32px). 원본 아이콘은 26~41px 라 모두 업스케일 거침(64px 이상 원본 없음). 수동 키(blink·emo_·dif_·mc_·hong_*) 그대로, itemicons.json 94키.
4. 테스트: 전체(run_par, 382초, 162개) — test_tracker28 만 실패(b258 과 같은 기존 '캐릭터별 누적' 대기 시간 초과, origin/main 에서도 실패). 새 테스트 없음(아이콘 64×64 는 test_b254 가 검사, 통과).
5. 사진: /workspace/b259/{before,after}_droptable_1600.png · _tip_erion.png · _tip_kaling_box.png.

## b242 (2026-10-21 KST)
- 빨간 안내(.bover) 문구 두 줄: '*스케줄러에 등록된 보스가 12마리를 초과했거나, 보스 클리어 후 스케줄러를 수정하여' / ' 일부 보스가 미출력됩니다.' — weeklyOver(c) 또는 c.bossNext 있음일 때 표시. 위치·색 같음. ⏳ 대기 안내(.bnext)는 유지(빼기 항목은 '○○ 빼기').
- 버그 수정: 이번 주 응답에서 registration_flag='false' 인 안 잡은 주간 보스는 꺼짐(스케줄러 교체가 바로 적용; 이전엔 옛 보스가 남음). 잡은 보스는 절대 바로 끄지 않음.
- 잡은 보스 수정 규칙(applyScheduler): 이번 주 응답마다 bossNext를 다시 계산. 잡은 보스의 등록 해제/난이도 변경 → 이번 주는 그대로(클리어 표시), bossNext에 대기. 새 등록(adds)은 잡은 보스 수정이 있거나 12개 다 잡았으면 빈 칸(12-켜진 수)만큼 1인당 가격 높은 순으로 바로, 나머지는 대기 → 12개 초과 안 됨. 그 외엔 예전처럼 바로. 목 리셋 때 bossNextApply.
- 테스트: tests/test_b241.py 에 b242 항목(문구·교체·잡은 보스 교체·섞인 교체). 스크린샷 /workspace/b242/.

## b241 (2026-10-21 KST) — 주간 보스 12개 다 잡은 뒤 스케줄러 변경 = 목 리셋 때 적용 + 등록 12개 초과면 12개만 표시
사용자 버그: 주간 12개(한도)를 다 잡은 캐릭터가 게임 보스 스케줄러를 바꾸면(새 보스 등록) 동기화 뒤 이번 주가 주간 보스 13개로 보임. 추가 요청: 스케줄러 주간 등록이 12개 초과면 어디서나 12개만 + 빨간 안내.
1. `src/app.js` (applyScheduler 위): `weeklyFull(c)`(이번 주 처치 ≥ 한도), `c.bossNext={보스 id:{enabled,diff}}`(캐릭터 안 → 저장·서버/드라이브 동기화·새로고침·다른 기기 그대로), `bossNextPut`·`bossNextApply`.
   - applyScheduler: 12개 다 잡았으면 이번 주 안 잡은 주간 보스의 새 등록·난이도 변경은 `bossNext` 로(이번 주 화면·카운트·처치 그대로). 한도 미만이면 예전처럼 바로 적용 + 대기 중이던 것도 시작할 때 바로 적용.
   - `resetCore` 주간 초기화(목 리셋, `rollPeriod` 로 다른 기기 상태도)에서 처치 초기화 후 `bossNextApply` → 켬·난이도·파티 인원 유지, 대기 비움.
   - 보스 탭 캐릭터 카드 동기화 줄 밑 안내 `.bnext`: '⏳ 스케줄러 변경 보스(난이도) — 목요일 초기화 때 적용'. (옛 data-toggle 수동 켜기도 같은 규칙)
2. **등록 12개 초과**: `weeklyShown(c)` = 켜진 주간 보스가 한도 초과일 때 12개 Set(이번 주 처치한 보스 먼저 항상 포함, 나머지 1인당 결정석 가격 높은 순), `bossOn(c,b)` 로 보스 카드(`shown`)·주간/월간 카운트(`cntType`/`doneType`)·예상 수익(expectedAll/remainingWeekly 루프)·`myBossKeys` 를 거름. 검마(월간)는 세지 않음. 실제 수익(charCrystals)은 처치 기준이라 그대로(처치는 12개 한도).
   - 빨간 줄(`.bover`, 다크 #ff4d4f / 라이트 #d4161b) 정확히 '*스케줄러에 등록된 보스가 12마리를 초과하여 일부 보스가 미출력됩니다.' — 보스 탭 '주간 보스 x/12 | 월간 보스 1/1' 버튼 바로 뒤, '수익 기록 전체 수정' 버튼 앞.
3. 테스트: 신규 tests/test_b241.py (재현: 12개 처치 + 새 등록 → 12개 그대로·bossNext·안내·새로고침 유지·같은 응답 반복·목 리셋 적용·11개면 바로 적용·대기 중 12 미만 되면 적용·rollPeriod / 13개 등록 → 카드 12·/12·처치한 싼 보스 포함·안 잡은 가장 싼 보스 제외·빨간 문구·위치·12 이하 안내 없음), run_all.sh 등록.
4. 사진(모의 데이터): /workspace/b241/before_full12_sched_edit.png(13개) · after_full12_sched_edit.png(12개) · before_over12_red_note.png · after_over12_red_note.png.

## b240 (2026-10-21 KST) — 드롭 칩 등급 다시: 초록 삭제·10억 미만 하늘색, 금빛 더 밝게·반짝, 체크 표시 등급 색, 기록 채움 더 밝게 + 움직임 버그 수정
사용자 피드백(b239): 1) 금빛 테두리 = 순금보다 밝고 반짝이는 금 + 움직이는 반짝 줄·빛 2) 기록 칩 체크 표시 = 칩 등급 색 3) 기록 채움 더 밝게·진하게·반짝이게 4) **초록 등급 삭제** 5) **10억 미만·시세 없음 = 반지 상자와 같은 하늘색** 테두리, 기록하면 밝은 하늘색 채움·체크.
1. 등급(`src/app.js` `priceTier`·`dropTierCls`): ≥1000억 aur(오로라, 움직임) · ≥100억 gold(밝은 금, 움직임) · ≥10억 pur(보라) · 그 밑/시세 없음 = sky. 반지 상자 = 테두리 항상 sky, 기록한 리4·컨4 결과의 비싼 쪽 등급으로 채움(10억 미만 = sky 채움, 꽝·결과 미기록 = 채움 없음·하늘색 체크). 홍옥 `rredBtn` = 옆 칩과 같게 `tz t-sky`(+기록 `f-sky`) — test_zosu_ringbtn 비교 칩도 `drop tz t-sky` 로 바꿈.
2. `src/extra.css` 끝 b239 블록 교체: 배경 4겹(반짝 줄 `--gl` / 채움 `--fl` / 패널 / 테두리 `--bd`). 금빛 = 흰 줄 섞인 밝은 금 + 2겹 금빛 그림자. 기록 채움 알파 ~.3 → .5~.8, 기록 칩 모두 흰 반짝 줄(`tzGlint`, `@property --gx`; 오로라·금 2.2초 + 색 흐름 `tzShift`, 보라·하늘 3.6초 반짝 줄만). 글자: 다크 흰 글자+진한 그림자, 금 채움 진한 갈색, 라이트 진한 글자.
3. 체크 표시(`.drop.got::after`) = 등급 색 SVG: 하늘 #39b6f5 · 보라 #9b5cff · 금 그라데이션(+금빛 그림자) · 오로라 그라데이션(+hue-rotate 움직임). (b240 부터 모든 칩이 등급이 있어 예전 초록 체크는 안 쓰임)
4. **버그 수정**: b239 는 `background:… !important` 줄임말이라 background-position 까지 !important → 애니메이션이 실제로 안 움직였음. 이제 background-image/origin/clip 만 !important. 라이트 테마 세트 색 규칙(`[data-theme=light] .drop.s-광휘/칠흑/여명/에테르/반지`)에 `:not(.tz)`.
5. `prefers-reduced-motion` = 칩·체크 움직임 모두 정지.
6. 테스트: tests/test_b239.py — 50억 = 보라(초록 없음), 반지 컨4(40억) = 보라 채움, 반지 결과 10억 미만 = 하늘 채움, 10억 미만/시세 없음 칩 = 하늘색·기록 하늘 채움·체크, 초록 클래스 없음, 다크·라이트 배경 위치가 실제로 바뀜, 등급별 체크 색, 오로라 체크 움직임, reduced-motion. `MBT_LIGHT_UNREC=0` = 라이트 미기록 사진 생략, 사진에 `_under10`(세렌 = 10억 미만 칩) 추가. tests/test_zosu_ringbtn.py 비교 칩 클래스. tests/test_tracker32.py '선택 칩 = 초록' → '등급 채움(f-*, 그라데이션)' (전체 테스트에서 발견).
7. 사진(같은 모의 시세: 칠흑 상자 1500억·익셉 해머 200억·신념 연마석 50억·소울 에테르1 15억·리4 150억·컨4 40억): /workspace/b240/before_*(b239) · after_* — dark_unrec, dark_rec, light_rec 와 각 `_under10`.

## b239 (2026-10-21 KST) — 보스 드롭 칩: 가격 등급 테두리·채움 + '블빵 기록하기' 버튼 조사
사용자 요청: 드롭 표 칩 테두리를 아이템 가격으로 — ≥1000억 오로라(움직임), ≥100억 금빛(움직임), ≥30억 초록 빛, ≥10억 보라, 그 밑 그대로. 반지 상자 = 하늘색 테두리, 기록하면 결과(리4/컨4) 가격 등급으로 채움. 기록하면 채움 = 테두리 등급 색(움직이는 등급은 같은 색 반짝임).
1. `src/app.js` (`dropOpen` 위): `priceTier(p)`, `tierP(k)` = `admPriceOf(priceId(k))`(공용 시세, 수익 기록 칸과 같은 값), `tierCls(bd,fill)` → 클래스 `tz t-<aur|gold|grn|pur|sky> f-<등급> tza(움직임)`, `dropTierCls(c,b,k,got)`. `dropsHtml` 칩에 붙임. 홍옥 `rredBtn` 은 그대로(zosu-b234 '옆 칩과 같은 모양' 규칙·test_zosu_ringbtn 유지 — 처음엔 하늘색을 붙였다가 그 테스트가 실패해 되돌림). 반지 상자 채움 = 기록한 결과 중 리4·컨4 비싼 쪽(꽝·결과 미기록 = 채움 없음). 시세 없음/10억 미만 = 예전 그대로(.s-세트 색·.got 초록).
2. `src/extra.css` 끝 'b239': 3겹 배경(채움 padding-box / 패널 / 테두리 그라데이션 border-box), `:root` 접두 + !important 로 라이트 테마 칩 배경 규칙보다 우선. `tzShift` 3.2초 좌우 흐름, `prefers-reduced-motion` = 정지. 기록 글자 = 다크 흰 글자+그림자, 라이트 진한 글자. 체크 표시(::after)·홍옥 버튼 규칙 그대로.
3. 테스트: 신규 tests/test_b239.py (등급별 클래스·움직임·미기록 채움 없음·기록 채움·반지 리4/컨4/꽝·라이트·reduced-motion; `MBT_SHOTDIR`, `MBT_ROOT`=변경 전 사진만), run_all.sh 등록.
4. 사진(모의 시세: 칠흑 상자 1500억·익셉 해머 200억·신념 연마석 50억·소울 에테르1 15억·리4 150억): /workspace/b239/before_{dark,light}_{unrec,rec}.png · after_{dark,light}_{unrec,rec}.png.
5. **'블빵 기록하기' 버튼 조사 (다시 넣지 않음)**: HANDOFF·git log -S/-G('블빵 기록', '블빵기록', askBbang) 결과, '블빵 기록하기'라는 버튼은 **어느 빌드에도 없었음**. '블빵 기록' 글자는 b52(6529485, 2026-10-11 01:04 KST) 득템 분석 블빵 카드 빈 칸 문구 '아직 블빵 기록이 없어요'(지금도 그대로)뿐. 블빵 기록 UI = b49(843171b, 2026-10-11 00:18 KST) `askBbang()` 창(블빵승리/블빵패배/분배/취소) — 보스 파티 인원 2인 이상에서 드롭 칩을 누르면 뜸(b50 큰 아이콘+이름, 반지 상자는 b51~ 항상 분배). **지금도 그대로 있음**(src/app.js askBbang, changeDrop·칠흑·반지 결과 경로). 1인 보스면 창이 안 뜨는 게 정상. 비슷한 이름의 [기록하기] = '수익을 기록할까요?'(askRev) 버튼.

## b238 (2026-10-21 KST) — 관리자 창 본계정 줄: '등록' → '최근 갱신'
사용자 요청: 본계정 줄 = `가입 : YYYY-MM-DD · 최근 갱신 : M/D HH:MM` (hm()), 정보 줄의 '· 최근 갱신 …' 중복 제거.
1. `src/app.js` `admJoinReg(u)`: 등록 대신 `u.syncAt`(= users.sync_click, 마지막으로 끝난 동기화; 없으면 '-'). last_sync_at 은 b235 배포 때 배포 시각으로 채워져 실제 동기화 시각이 아니므로 안 씀. 정보 줄은 '캐릭터 N · 데이터 NKB' 만. 부계정 줄('등록 날짜 : …') 그대로. Worker 의 regAt 은 계속 보내지만 화면엔 안 씀.
2. **Worker 변경 없음** (배포 불필요): 이미 /api/sync-click(sync_click)·/api/sync-press(last_sync_at) 둘 다 끝난 동기화마다 페이지가 부름(b236).
3. 테스트: tests/test_tracker67.py (가입 · 최근 갱신, '등록' 없음, 최근 갱신 1번만, 없으면 '-'), tests/test_b225.py ('최근 갱신 : ' 형식).
4. 사진(모의 데이터): /workspace/b238/before_admin_rows.png · after_admin_rows.png.

## b237 (2026-10-21 KST) — 관리자 창 사용자 줄: '가입'·'등록' 날짜 둘 다
사용자 요청: 관리자 창 본계정 줄에 가입 날짜(users.created_at)와 본계정 키 등록 날짜(inf.mainRegAt)를 따로 표시.
1. Worker `/api/admin/users`: `joinAt: u.created_at||0` 추가, `regAt: inf.mainRegAt||0` (예전엔 created_at 으로 대체 → 이제 대체 없음). ⚠ **Worker 배포 필요** (`cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy`) — 이번엔 안 함. 배포 전엔 joinAt 이 없어 '가입 : -', 등록은 예전처럼 created_at 대체값.
2. `src/app.js`: `admDay(t)`(KST YYYY-MM-DD, 없으면 '-'), `admJoinReg(u)` = `가입 : 2026-09-20 · 등록 : 2026-10-10` (admreg 같은 스타일, 본계정 줄). 부계정 줄은 `admReg`('등록 날짜 : …') 그대로. 승인 버튼 낙관적 갱신은 regAt 대신 joinAt=now.
3. 테스트: tests/test_tracker67.py (가입·등록 둘 다, 등록 없음 → '등록 : -'(가입으로 대체 안 함), 가입 없음 → '가입 : -'), tests/test_server_b91.py (joinAt = users.created_at).
4. 사진(모의 데이터): /workspace/b237/before_admin_rows.png · after_admin_rows.png.

## b236 (2026-10-21 KST) — 30일 삭제 타이머: 끝난 동기화마다 리셋 (자동 포함)
사용자 요청: 🔄 직접 누름뿐 아니라 **성공한 모든 캐릭터 동기화**(페이지 열 때 자동·F5/새로고침·뒤로/앞으로·키 등록 뒤·🔄)가 30일 타이머를 다시 시작하고 /api/sync-press 를 부름.
1. `src/app.js`: `syncPressMark(t,bad)` 를 🔄 버튼(`case 'syncBtn'`)에서 빼고 `syncAll()` 이 예외 없이 끝나는 곳(`S.settings.lastSync=…; svSyncDone()` 바로 뒤)으로 옮김. 리셋 대상 = 키가 있고 이번 동기화에서 계정 오류(`badAcc`)가 없는 칸만. 동기화 실패(네트워크 등, catch) = 리셋 없음. 키 없는 칸은 동기화가 안 되므로 계속 셈. 나머지(b235 삭제·재연결·로그아웃 버튼)는 그대로.
2. Worker 변경 없음 (b235 의 `/api/sync-press` 를 그대로 더 자주 부를 뿐 — UPDATE 1줄). 배포 불필요.
3. 테스트: tests/test_b234_purge.py 2) 를 실제 `syncAll({silent:true})`(넥슨 호출 가짜 성공)로 — 자동 동기화 끝 → 키 있는 칸 리셋·키 없는 칸 그대로, 한 계정 목록 오류 → 그 칸만 리셋 안 됨.

## b235 (2026-10-21 KST) — 기록 삭제 기준 변경: 🔄 캐릭터 동기화 버튼 30일 안 누름 → 삭제 (b234 의 '키 삭제 30일' 대체) + 본계정 줄 '로그아웃' 버튼
사용자 정정: "키 삭제가 아니라, 30일 동안 캐릭터 동기화 버튼을 안 누르면 그 계정 기록 자동 삭제(본계정 포함, 관리자 제외)". "키를 지웠다가 같은 넥슨 계정에 새 키를 넣으면 기존 기록 유지·다시 연결". "본계정 키 삭제 버튼 = 로그아웃 버튼".
1. **페이지** (`src/app.js`, `vchars` 아래): `S.settings.syncAt = {계정 칸 id: 🔄 버튼을 마지막으로 누른 시각}` (상태와 함께 동기화).
   - `syncPressMark()` = 🔄 버튼(`case 'syncBtn'`)을 **직접 누를 때만**: 키가 있는 모든 칸 = 지금 + 서버 모드면 `POST /api/sync-press`. 자동 동기화(열 때·F5·키 등록)·로그인·로그아웃·다른 기기 세션은 타이머와 무관.
   - `syncGoneTick(now)` (`checkResets()` 안, b234 keyGoneTick 대체): 캐릭터가 붙은 칸마다 기록 없으면 지금부터 셈(조용히, 이것만으로 서버 저장 안 함 — test_tracker23 rev), 30×24시간 지나면 `purgeChars`(b234 그대로) 로 그 칸 캐릭터·기록 전부 삭제(키 있든 없든·본계정 포함). 관리자(`svIsAdmin()`) 제외. 예전 `S.settings.keyGoneAt` 은 지움.
   - 키 없는 칸은 🔄 로 갱신 안 됨 → 계속 셈. 같은 넥슨 계정 새 키 → b219 keyRelink 가 다시 연결할 때 `syncTimerMove` 로 타이머도 새 칸으로 이어감(기록 그대로·합계 복귀). b64 같은 칸 재연결은 칸 id 그대로.
   - b234 의 `keyGoneMark`·`keyGoneAt`·`gdLogout({keyGone})` 제거. 부계정 키 삭제 확인창에서 '30일' 문구 제거.
   - 키 없는 캐릭터 합계·차트 제외(b234/zosu-apikey `activeIds` 등)는 그대로.
2. **본계정(대표) 줄 버튼 = '로그아웃'** (`accIsMain(a)`, `btn sm ghost acclogout`; 부계정은 '삭제' 그대로). 동작은 b216+ 그대로(서버 모드: gdLogout, 서버 데이터·부계정 키 금고 유지, 부계정도 함께 로그아웃 / 아닌 모드: 모든 키 비움). 확인창 = '대표 계정에서 로그아웃할까요? 모든 부계정도 함께 로그아웃…'. 타이머 시작 없음.
3. **Worker** (`server/worker.js`): `users.last_sync_at` (ensureSchema ALTER + schema.sql; NULL = 지금으로 채움 — ensureSchema 와 cron 마다, 새 가입 INSERT 도 지금). `POST /api/sync-press` = last_sync_at=now. `syncGoneCron`(keyGoneCron 대체, meta 'syncgone_cron' 1시간 1번, 20명씩): last_sync_at ≤ now-30일 이고 관리자 아님 → `dropUser`. login/auth 의 key_gone_at 처리 제거. `/api/keygone` = 예전 페이지 호환용 그냥 로그아웃. `key_gone_at` 열은 남김(안 씀). 같은 넥슨 계정 새 키 = acct_hash 같음 → 같은 사용자(기록 그대로).
   - ⚠ **Worker 배포 필요** (`cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy`) — 이번 작업에선 배포 안 함. D1 수동 migration 불필요(ALTER 자동, 기존 사용자는 배포 시각부터 30일). 배포 전 새 페이지가 /api/sync-press 부르면 404 → 무시(catch).
4. 테스트(내용 교체): tests/test_b234_purge.py (31일 칸 삭제·기록 없는 칸 지금부터·keyGoneAt 버림·🔄 누름 리셋(키 없는 칸 제외)·새 키 재연결+타이머 이어감+합계 복귀·부계정 키 삭제 타이머 무관·30일-1ms/30일·idempotent·본계정 로그아웃 버튼/문구/타이머 무관·본계정 30일 삭제; `MBT_SHOTBTN` 키 목록 사진, `MBT_ROOT` 변경 전 빌드). tests/test_server_b234.py (sync-press·401·sync-click/로그인/로그아웃/keygone 무관·같은 넥슨 계정 새 키 = 같은 사용자·NULL 기존 사용자 안 지움·31일 삭제·관리자 제외·1시간 제한·idempotent·재가입 새로 시작).
5. 사진: /workspace/b235/before_main_delete_btn.png (origin/main b234: 본계정 '삭제') · after_main_logout_btn.png ('로그아웃') · after_purge_total.png (본계정 30일 뒤 삭제 후 결정석 분석 탭).

## b234 (2026-10-21 KST) — API 키가 빠진 계정 30일 → 기록 삭제 (본계정 포함) + zosu-apikey·zosu-b234 merge
사용자 요청: "API키가 빠졌을 때 30일이 지나면 기록도 삭제되게 해줘. 이건 본계정 포함".
1. **부계정·서버 아닌 모드 본계정 = 클라이언트** (`src/app.js`, `vchars` 바로 아래): `S.settings.keyGoneAt = {계정 칸 id: 키 삭제 시각}` (상태와 함께 동기화).
   - 키 삭제 버튼(`data-accdel`)에서 `keyGoneMark()`. b102 로 예전에 지운 부계정(goneAccs, 캐릭터 남음)은 처음 열 때 '오늘'로 기록.
   - `keyGoneTick(now)` 를 `checkResets()` 에서 매번(불러올 때·드라이브/서버 데이터 적용 때): 칸에 키가 다시 생기면(goneAccs 아님) 예약 삭제 → 예전처럼 전부 복귀. 30×24시간 지나면 `purgeChars(ids)`:
     그 칸의 숨은 캐릭터 삭제(drops·drev·mdrev 등 캐릭터 안 기록 포함), history·monthHistory perChar 삭제 후 total·cleared·crystals·items 다시 계산(빈 기록은 삭제),
     missW/missM list 삭제(id 줄 + id 없는 예전 줄은 '지운 캐릭터 이름이고 남은 캐릭터 중엔 없는' 이름) 후 n·meso 다시 계산(그 주/달 기록이 남아 있으면 0 줄 유지 → missBackfill 이 다시 만들지 않음), activeId·dq.charOff/hide 정리, goneAccs·예약 정리. 키 다시 넣으면 새로 시작.
   - 확인창 문구: '30일 안에 … 다시 보입니다. 30일이 지나면 … 기록이 삭제됩니다.'
2. **서버 모드 본계정(대표) 키 삭제 = 로그아웃**이라 페이지가 지울 수 없음 → Worker:
   - `users.key_gone_at` (ensureSchema ALTER + schema.sql). `POST /api/keygone` = key_gone_at=now + 이 세션 삭제 (클라이언트 `gdLogout({keyGone:true})` 가 /api/logout 대신 호출).
   - 취소: 같은 사용자 로그인(`/api/login`)·다른 기기 세션 사용(`auth()`) → NULL.
   - `keyGoneCron` (scheduled 안, meta 'keygone_cron' 으로 1시간에 1번, 한 번에 20명): key_gone_at ≤ now-30일 사용자만 `dropUser`(USER_TABLES 전부+users). 관리자 제외, 그 뒤 쓰인 세션이 있으면 예약만 취소. 같은 키로 다시 가입하면 새 사용자(빈 데이터).
   - ⚠ **Worker 배포 필요** (`cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy`) — 이번 작업에선 배포 안 함. 배포 전 사이트가 /api/keygone 을 부르면 404 → 예전처럼 /api/logout 으로 대체(데이터 삭제 예약만 안 됨).
   - 한계: 세션이 이미 없는 상태(b216 `svWipeAll` 경로)에서 본계정 키를 지우면 서버에 알릴 수 없어 예약 안 됨.
3. 테스트: tests/test_b234_purge.py (클라이언트: 30일 전 숨김·보존, 29일·30일-1ms 보존, 다시 넣으면 복귀, 30일 지나면 삭제·합계, idempotent, 본계정), tests/test_server_b234.py (wrangler dev --test-scheduled, /__scheduled 로 cron: keygone·재로그인 취소·다른 기기 취소·30일 전 유지·1시간 제한·삭제·키 있는 사용자 유지·재가입 새로 시작). 둘 다 `_tutil.free_port()`. tests/cf_dev.py `Dev(..., args=())` 추가. run_all.sh 등록.
4. merge: zosu-apikey(b233 위), zosu-b234 (592b3b8 → a1cefe4: 테스트 빈 포트 _tutil, bgJob 옛 키, 320px 헤더, 홍옥 반지 상자 버튼).
5. 화면 변화 = 키 삭제 확인창 문구뿐(삭제는 30일 뒤). 사진: /workspace/b234/after_purge_total.png (본계정 30일 뒤 삭제 후 결정석 분석 탭).

## zosu-apikey (2026-10-19, origin/main b220 위로 rebase) — 키 삭제된 계정 캐릭터 데이터 전부 제외 (공용 헬퍼)
1. **공용 헬퍼**(`src/app.js`, `visibleCharIds()` 바로 아래): `activeChars()`(= vchars, 보이는 캐릭터 목록), `activeIds()`(= visibleCharIds, id Set), `activeRecords(h,ids)`(= visHist: 기록 1개의 perChar 를 걸러 total·cleared·crystals·items 다시 계산), `activeMiss(r,ids)`(빠뜨린 보스메소 기록 1개의 list 를 걸러 n·meso 다시 계산; 예전 기록은 id 없이 이름만 → 숨은 캐릭터 이름이고 보이는 캐릭터에 같은 이름이 없으면 제외). 기준 = `charShown`(키 없는 계정 또는 `settings.goneAccs`(b102) → 숨김). **새 탭·집계는 이 헬퍼만 쓸 것**(규칙 8). 저장 데이터는 안 지움 → 키 다시 넣으면(b219 재연결 포함) 복귀.
2. **누출 → 고친 곳**
   - **빠뜨린 보스메소 차트(주간·월간, 수익 분석 탭 `missHtml`·`missChart`, '총 누적' 포함)** — 저장된 `S.missW/missM` 를 그대로 그려, 기록 뒤 키를 지운 캐릭터의 손해가 점·말풍선·총 누적에 남음 → `activeMiss` 로 거름. (사진: 58억 → 1억)
   - `missNow`(초기화 때 기록)·`missBackfill`: 이제 **모든 캐릭터를 id 와 함께 저장**(예전엔 그때 숨은 캐릭터를 아예 저장 안 해서 키를 다시 넣어도 복귀 불가), 화면에서 `activeMiss` 로 거름.
   - `charRecords()`(캐릭터 별 기록): 지난 기록·이번 주를 전체 캐릭터로 합산하던 것 → `activeRecords`·`allRevenue(activeChars())`.
3. **헬퍼로 바꾼 곳(동작 같음, 기준 하나로 통일)**: `totalData()`(visHist → activeRecords; 총 합계·주간 메소 그래프·메소왕·보스메소왕·결정석 보스왕·득템 분석·전체 주 목록·`doneAvgs`/`monthlyByWeek`/`lootSummary` 가 이걸 씀), `bossKills`(이중 확인), b135 `thisWeekChart`(이번 주 그래프, `S.characters`+vis Set → `activeChars()`), b185 `weekLeftLines`(이번 주 남은 결정석, charShown → activeIds), 이번 주 수익 패널 `revPanel(allRevenue(activeChars()))`, `topSaleIco`, 반지 상자 개수, 이번주 획득 아이템 수, `myBossKeys`, 결정석 가격 변동 예상 rows, 사이드바 `worldGroups`·`activeChar`, 길드 현황 `guildCands`·`fillGuildCands`·지하 수로 `suroChars`·수로 추가 후보.
4. 확인만(거를 것 없음): 관리자 창 `renderAdmin` 은 서버 `/api/admin/users` 의 사용자별 대표 캐릭터·캐릭터 수만 표시(로컬 캐릭터 데이터 안 씀, server/worker.js 는 손대지 않음). 라이브 탭·피드(사료감지/패치/테섭)는 캐릭터 데이터 없음. 일퀘 현황 탭은 TABS 에 없음(b119 삭제; S.dq 설정만 보존). 동기화(keySync)는 원래 vchars 만.
5. 그대로 둔 곳(데이터 보존용): `weekSummary`/`monthSummary`/`allRevenue()` 기본값(초기화 때 저장 = 전체 캐릭터), 동기화 충돌 카드의 캐릭터 수, 키 모달 `linkedOf`, b134 보스 복원, 길드 목록(`guildList`, 사용자가 추가한 길드 자체는 남음).
6. 테스트: **tests/test_tracker103.py**(포트 8946, run_all.sh 등록; 처음 이름 test79 는 main 의 test_tracker79 와 겹쳐 바꿈) — 결정석/득템/보스/길드 탭 화면에 숨은 이름 없음, 총 합계·메소왕·보스왕·빠뜨린 보스메소(저장본 3명 유지·화면 1명)·charRecords·수익 패널·수로·관리자 창, 키 다시 넣으면 복귀, missNow id 저장. `MBT_ROOT`/`MBT_SHOT`(+`-miss.png` 카드만)/`MBT_NOCHECK` 지원.
7. 사진(모의 데이터): 변경 전 = origin/main(b220) 빌드, 변경 후 = 이 브랜치. /workspace/zosu/shots/apikey-before.png · apikey-after.png (수익 분석 탭 전체), apikey-before-miss.png(빠뜨린 보스메소 총 누적 58억 = 키없는캐 50억·삭제계정캐 7억 포함) · apikey-after-miss.png(1억).

## b195 (2026-10-17) — 주간 메소 점: hover 때 안 커짐, hit 영역 = 점 자체 (03:43 KST)
- perWeek 차트(`.linechart.wk`): 열 전체 투명 rect·b191 큰 hit 원(.dhit) 삭제, 말풍선 data-tip 을 점(`circle.wdot`)에 직접. `.lpt:hover circle` 확대 규칙을 wk 에서는 r 4(이번 주 5) 그대로로 덮음. 흐림·맥박은 `:has(.wdot:hover)`. 막대 hover(b186) 그대로.
- 테스트: test_b185 (점 r 그대로·열 data-tip 없음), test_tracker87/99 말풍선 위치(점의 data-tip).

## b194 (2026-10-17) — 캐릭터 선택 효과: 홀로그램 → 스캔 (03:36 KST)
- b191 holoIn/holoSweep 삭제. 정보 카드+드롭 표(`.bosslay>.grid`)를 한 덩어리로 clip-path inset(0 0 100% 0)→inset(0) 0.6초(scanReveal) + 같은 속도로 위→아래 시안 빛줄기 2px(::after, scanLine, 끝에서 사라짐). 이번 주 수익·가격 표(.grid 밖)는 없음. reduced-motion 이면 없음. #view.center 0.8초.
- 테스트: test_b187 (grid scanReveal 0.6s·줄 scanLine·카드 안 애니메이션 0·수익/가격 표 0). 사진: /workspace/b182b/b187_after_scan_mid.png
- 전체 run_par 는 b193 상태에서 1회(알려진 실패만), b194·b195 는 관련 테스트(b185·b187·b193·42·87·99)만.

## b193 (2026-10-17) — 결정석 가격: 새 업데이트 공지를 Worker 1분 cron 이 바로 읽음 (03:06~03:45 KST)
- server/worker.js feedCron(b170, NEXON_SVC_KEY, 매 1분): notice-update 에 새 id 가 보이면 그 글만 `notice-update/detail` 1회 → `prParse()`(scripts/nexon_prices.py parse_post 를 JS 로: 보스·가격 표, '결정' 문단 적용일 effective) → 20줄 이상이고 저장된 것보다 새 id 면 nx_feed 'prices' = {id, source, rows, notes, changedAt(가격이 바뀐 때 공지 날짜), checkedAt, via:'worker'}. 새 업데이트/마이너 패치 공지마다 checkedAt(KST) 갱신. 매 분 가격 긁기 없음(새 id 일 때만 상세 1회, FEED_MAX_DETAIL 안).
- /api/feed·/api/live 의 feed.prices 로 내보냄 → 사이트는 기존 30초 /api/live 폴링으로 받음(요청 수 증가 0). `prMerge(prices.json, feed.prices)`: 공지 id 가 prices.json source 보다 크면 rows·notes·source·changedAt 교체 + 테섭 예정(upcoming) 중 같은 값이 된 줄 삭제(upcoming.reconcile 과 같음), checkedAt 은 늦은 쪽. localStorage 'mapleBossTracker.srvPrices' 보관.
- 테섭(테스트 월드) 공지는 넥슨 Open API 에 없어 예정 가격은 예전대로 GitHub Actions(update_feed) 경로. 매일 19:00 KST update-prices 워크플로 그대로(다음 날 prices.json 이 같은 공지로 따라옴). repository_dispatch 는 안 씀(새 토큰 비밀값 필요 없음).
- CPU: 1.1MB 공지 페이지 전체로 재면 prParse 약 6ms(warm)~15ms(첫 실행). API contents 는 본문만이라 더 작음 — 무료 플랜 10ms 를 넘을 수 있는 건 새 업데이트 공지가 올라온 그 1회뿐.
- 배포: `cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy` (박스에 node 22 가 없어 ~/.n22 에 node v22.20.0 설치). Version a2e08bef.
- 테스트: tests/test_b193.py (port 8966) prParse = parse_post(46줄·적용일), 사이트 덮어쓰기(새 id → 가격·확인 시각, 옛 id → 확인 시각만).

## b192 (2026-10-17) — 이번 주 수익 글자색 (03:04 KST)
- 위: 주보 결정석·이번주 획득 아이템 줄 `.rc-g` 초록 #5fe08a + 금액 앞 '+', 반지 상자 줄 `.rc-y` 노랑 #ffd54a, 남은 결정석 2줄 `.rp-left` 빨강 #ff6b6b + '-'. 캐릭터별: 주간 결정석 초록 '+', 남은/검마 남은 빨강 '-'. 라이트 테마는 진한 초록/황토/빨강. 값 계산은 그대로. 검마 결정석(획득) 줄은 요청에 없어 색 그대로.
- 테스트: test_b185 색·부호, test_tracker81 '+' 기대값, test_tracker87 말풍선 4줄(b191), test_tracker27 '+1' 안내 검사를 '클릭/획득 +1'로 (이 테스트의 '.rp-cry img 2개' 검사는 변경 전 HEAD 에서도 실패 — 이번 주 검마 미클리어 데이터). test_tir_count 는 b183(작은 문구 기본 글씨체) 이후 옛 기대값이라 실패(run_all 목록 밖).

## b191 (2026-10-17) — 주간 메소 점 hover · 캐릭터 선택 홀로그램 등장 · 선택 캐릭터 오른쪽 6px (03:00~03:20 KST)
- 주간 메소(perWeek) 점: 큰 투명 hit 원 `.dhit`(r12). 말풍선 = 'N주차 총 수익 : X' / '주간 결정석 : X' / '검마 결정석 : X' / '아이템 판매 : X'(누적 없음). 점 hover 동안 다른 주 점·막대 흐림(.28), 그 주 막대 4개 wbPulse + 점 dotPulse. 막대 hover(b186 금빛 테두리·말풍선)는 그대로.
- b187 cEnter 삭제 → 정보 카드·드롭 표(`.bosslay>.grid>.card`)만: 카드 안 요소가 0.06초씩 차례로 holoIn(흐림 3px→또렷, 옅은 시안 그림자 빠짐, 3px 위로, 0.42초) + 카드 위 옅은 빛줄기·스캔선 1번(holoSweep 0.8초). 이번 주 수익·결정석/아이템 가격 표는 애니메이션 없음. reduced-motion 이면 없음. #view.center 1.4초.
- 왼쪽 캐릭터 목록: 모든 칸 margin-right 6px, 선택 칸 translateX(6px) 0.25초 (다른 칸 안 움직임), `#charList.scroll` overflow-x hidden.
- 테스트: test_b185(점 말풍선 4줄·흐림·맥박), test_b187(holoIn 차례·가격/수익 표 없음·6px). 사진: /workspace/b182b/b185_after_week_chart_dot.png, b187_after_holo_mid.png, b187_after_charlist.png

## b190 (2026-10-17) — 훈장 경고 = 보스 프리셋 기준 (PC방 훈장 또는 훈장 칸 비어 있음) (02:19~02:35 KST)
- `medalFrom(e)`: item-equipment(같은 1회 호출)의 preset_1~3 중 빈 것 빼고 점수 최고 = 보스 프리셋. 점수 = (보공+방무+데미지+올스탯 %)×10 + 공/마 + 주스탯 최대합÷10 (item_total_option 합). 같으면 현재 preset_no. 그 프리셋 훈장이 '프리미엄 PC방'이거나 없으면 bad (`empty`, `preset`, `v:2`). 프리셋 전부 비면 현재 장비로 판단, 그것도 비면 경고 없음.
- 예전 캐시(v 없음)는 다음 동기화 때 다시 받음. 경고 UI(.medalwarn·.medalrow) 그대로, 빈 칸이면 '보스 프리셋 N에 훈장이 없는 캐릭터 입니다.'
- 테스트: tests/test_b190.py (port 8965), test_tracker64 c1 에 preset_no 3 (동점 → 현재 프리셋).

## b189 (2026-10-17) — 보스 탭에서 캐릭터 클릭 때 스크롤 그대로 (02:00 KST)
- 캐릭터 클릭 처리(data-id): 보스 탭이면 scrollX/Y 저장 → render 뒤 즉시·다음 프레임·80ms 에 되돌림. 테스트 test_b187 (오른쪽 캐릭터별 2개·왼쪽 목록 1개).

## b188 (2026-10-17) — 왼쪽 캐릭터 목록 선택 = 강한 간접등 (01:59 KST)
- `#charList .char.on`: 사파이어 백라이트(바깥 box-shadow 4겹 + 안쪽 빛 2겹) + 2.8초 은은한 맥박(charGlow), box-shadow 만이라 크기 그대로. 줄인 동작이면 맥박 없음, 라이트 테마 약하게. 사진: /workspace/b182b/b187_after_charlist.png

## b187 (2026-10-17) — 캐릭터 선택 때 카드 등장 애니메이션 (01:58 KST)
- `charEnter()`(render 의 보스 탭 끝): activeId 가 바뀌었을 때만 `#view.center` 0.7초 → `.card` 0.26초 fade+8px 위로+0.985 확대(cEnter), 2·3번째 0.05·0.1초 늦게. transform/opacity 만(자리 이동·클릭 지연 없음). prefers-reduced-motion 이면 없음. 테스트 tests/test_b187.py (port 8964).
- 테스트 정리: test_tracker87/88/92 의 이번 주 수익 줄 위치 검사에서 b185 `.rp-left` 줄 제외.
- 전체 run_par: 실패 5·16·23·25·43·44(구성)·46·47·49·50·76·80·101(듄켈)·server·server_b94 = 변경 전 main 에서도 같은 실패(하나씩 비교함).

## b186 (2026-10-17) — 주간 메소 그래프 = 주마다 막대 4개 + 막대 hover 금빛 테두리·말풍선, 빠뜨린 보스메소 총 누적 (01:54~02:10 KST)
- `cumLineChart(…,{perWeek:1})`(수익 분석 '주간 메소 그래프')만: 주마다 막대 4개 `.cbar.wb.wb0~3` = 이번주 총 수익(금 #ffd978)·주간 결정석(하늘 #7fd4ff, `r.crys??r.total`)·검마(주홍 #ff6a3d, monthlyByWeek.cry)·아이템 판매(보라 #b48cff). 점·선(총 수익)·값 라벨 그대로, 영역 채우기는 perWeek 에서 뺌. 범례 `.wlegend`.
- 막대마다 data-tip → 그 막대 바로 위 말풍선(#mbtTip, 꼬리 --ax). hover 때 stroke 대시가 0.55초에 그려지고(wbDraw) 금빛 글로우가 맥박(wbPulse), 나머지 막대 흐리게. `#mbtTip` z-index 최대값(body 직속).
- `missChart` 주간·월간: 오른쪽 위 `.ctot` '빠뜨린 보스메소 총 누적 N' (주간 메소 '총 누적'과 같은 모양). pt 24→46, Hh 220→236.
- 테스트: tests/test_b185.py (port 8963) 막대 4개·범례·막대 hover 말풍선 위치/애니메이션·총 누적. 사진: /workspace/b182b/b185_after_{week_chart,week_chart_hover,miss_w,miss_m}.png

## b185 (2026-10-17) — 이번 주 수익: 이번 주 남은 결정석 / 검마 남은 결정석 (01:40~01:55 KST)
- `leftOf(c)` = remainingWeekly(c) 의 주간 list 합(남은 칸만큼, 안 잡은 보스 1인당 가격 상위) · mon 중 blackmage. 위 카드: 반지 상자 줄 다음 `.rp-line.rp-left` 2줄(합 = 보이는 캐릭터만, 규칙 9), 캐릭터별: 닉네임 줄과 게이지 사이 `.rp-cl.rp-left`. 0이면 줄 없음. 아이콘 ipc 회색 / ipcm 주홍(CSS filter). 기본 글씨체.
- 테스트: test_b185.py A·B 체크. 사진: /workspace/b182b/b185_after_week_panel.png

## b184 (2026-10-17) — 🔄 동기화 3초 안 (01:28~01:45 KST)
- 원인(모의 넥슨 API, 키 1개·캐릭터 12명): 🔄 한 번 = 스케줄러 12 + 이번 주 기록 없는 캐릭터 되짚기(최대 7번×캐릭터, 매번 다시) + basic 12 + 훈장 12 + 목록 1 → 4건/1.1초 제한에 막혀 15.6초(다시 누르면 8.9초). 20명이면 22.3초/11.1초.
- 수정: (1) 보스 체크(스케줄러)가 끝나면 바로 '완료' — 목록(ocid 다 있을 때)·되짚기·basic·훈장은 `syncBg` 로 뒤에서 이어서(같은 rateGate, 끝난 것부터 다시 그림, 다음 🔄 은 syncBg 끝난 뒤 시작). (2) 되짚기 결과를 캐릭터·KST 날짜별로 기억(`lbCache`, 오류는 기억 안 함). 4건/1.1초·429 1회 재시도 그대로.
- 결과(같은 모의): 12명 15.6→2.4초, 다시 8.9→3.0초(호출 33→12건). 20명 22.3→4.6초 / 11.1→5.2초 — 키 1개당 4건/1.1초라 캐릭터가 ~12명 넘으면 스케줄러 호출만으로 3초를 넘음(계정이 여러 개면 키마다 동시라 더 빠름).
- 테스트: tests/test_sync_speed.py (port 8962, MBT_SYNC_N 으로 인원).

## b183 (2026-10-17) — 작은 문구 글씨체·크기 (01:28~01:40 KST)
- `tsm()` = 디지털(tir) → 사이트 기본 글씨체 `<span class="tsmn">` (이번 주 수익 '주보 결정석 N개'·'이번주 획득 아이템 N개'·주 평균 문구 등 전부).
- 득템 분석 총 득템·반상 상위·블빵 상위 밑 글씨 `.ltcap` 14px (예전 .7rem). 못 가진 아이템 표: 아이템 이름 15px, 보스 줄 fitMiss 시작 13→15px(줄 안 넘게 줄이는 규칙 그대로).
- 결정석/아이템 가격 카드 밑 `.pc-foot`·`.pc-date` 가 Pretendard 였음 → 기본 글씨체(Orbit 스택).
- 테스트: tests/test_b183.py (port 8961). 사진: /workspace/b182b/b183_after_{week_card,cry_price,item_price,loot_top,missing}.png

## b182b (2026-10-17) — 총 득템·주 평균에서 반지 상자 전부 제외 (01:24~01:28 KST)
- `lootSummary().items`: 반지 상자 자체(흑옥·백옥·생명 포함 전부)는 더하지 않음. 상자에서 나온 리4·컨4 는 예전대로 1개씩. 같은 값을 쓰는 '주 평균'(doneAvgs.items)도 같이 바뀜. 다른 표 안 건드림.
- 테스트: test_tracker83 38→34개 + 체크, test_tracker44 기대값 5개(이 테스트의 다른 항목 '득템 분석 구성'은 변경 전에도 실패).

## b182 (2026-10-15) — 라이트/다크 전환 버튼을 사이트 헤더 오른쪽 위로 이동 (22:33~22:45 KST)
- 사용자: "오른쪽 위에 라이트모드 없어" — b179 버튼이 기록 창 안에 있었음 → 헤더 `.hwrap` 맨 오른쪽(👑 관리자·로그아웃/로그인 버튼 오른쪽)에 `#themeBtn.thbtn` (src/body.html). 로그인 전에도 항상 보임.
- 기록 창 안 버튼·`data-rv=theme` 처리 제거 (가운데 정렬·b181 버튼 배치 유지). `paintThemeBtn()` 이 render 때 ☀️/🌙·title 동기화. 동작(localStorage `mapleBossTracker.theme`, 기본 다크) 그대로.
- CSS `.thbtn`: absolute 제거 → 34px 둥근 버튼 (다크/라이트 각각 색 유지). 390px 헤더 안 깨짐 확인.
- 테스트: test_b179 갱신(헤더 위치·원형·390·팝업 안 없음), test_tracker14/19 의 b67 "테마 토글 없음" 검사 → "헤더 토글 1개"로 갱신. 기존 실패(theme_ice, tracker11/37/84)는 변경 전 코드에서도 동일 실패.
- 사진: /workspace/maple-boss-tracker/b182_cmp_{1400,390}.png

## b179 (2026-10-15) — '수익을 기록할까요?' 창 가운데 정렬 + 라이트/다크 전환 버튼 (21:44~22:00 KST)
- **다크 전용 규칙 변경(사용자 요청)**: b67부터의 '다크 전용'을 해제. 기본은 여전히 다크, 사용자가 고르면 라이트.
- 수익 기록 창(`askRev`, `.rvbox`): 제목·최저가 측정 시간·입력줄·버튼 전부 가운데 정렬. 버튼 순서: 입력줄 → [기록 없이 저장][취소] → [기록하기].
- 창 오른쪽 위 `.thbtn`(☀️/🌙, `data-rv="theme"`) → `toggleTheme()` → `<html data-theme>` 사이트 전체 전환, `localStorage['mapleBossTracker.theme']`에 저장(기기별, 드라이브 동기화 안 함). 예전 `S.theme`는 계속 무시·삭제.
- 라이트 테마: `:root` 기본 변수(크림/주황) + extra.css 끝 `[data-theme=light]` 덮어쓰기 블록(헤더·카드·모달·탭·세그먼트·글로우 제거). 다크는 그대로.
- 테스트: `tests/test_b179.py` 추가(run_all 목록), `test_tracker50` 다크 전용 체크 문구 갱신. 병렬 전체 통과(포트 충돌로 실패한 17개는 단독 재실행 통과).
- 사진: /workspace/maple-boss-tracker/b179_popup_{before,after_dark,after_light}.png, b179_light_{1400,390}.png (로컬 예시 데이터).
## b180 (2026-10-15) — 보스 클리어 카드 배경 초록 → 오로라(시안→보라) (21:44~21:58 KST)
- src/extra.css `[data-theme="dark"] .boss.done`: 배경 linear-gradient(100deg, rgba(40,210,230,.2), rgba(140,90,230,.12) 60%, rgba(140,90,230,.04)) + rgba(20,26,38,.9), 테두리 rgba(150,180,255,.55), 그림자 inset 0 1px 0 rgba(255,255,255,.08), 0 0 20px rgba(110,150,255,.2). b177 시안 20번과 동일.
- 라이트 테마 대비 `[data-theme="light"] .boss.done` 옅은 오로라(흰 바탕) 추가.
- CLEAR 배지는 그대로. index.html은 build.py로 재생성(직접 수정 금지: src/extra.css가 원본).
- 테스트: run_par 전체, test_tracker37(b50 줄바꿈)은 변경 전 main에서도 실패하는 기존 이슈.
- 사진: /workspace/maple-boss-tracker/b180_cmp_{1400,390}.png

## b174 (2026-10-15) — 테섭 예정 가격 출처 날짜 9/10 → 10/15 바로잡음 + 재발 방지 (21:06~21:14 KST)
- 확인: Testworld/News/Update/202 '클라이언트 1.2.207 릴리즈' 실제 게시 = 2026-10-15 PM 03:55 (본문 '10월 15일(목) 진행'). prices.json upcoming.source.date 가 2026-09-10 으로 저장돼 있었음.
- 원인: b159 와 같은 유형. 16:27 에 예정 가격을 저장할 때 옛 parse_test(오늘 글 날짜 칸이 'PM 03:55' 처럼 시각만 → 다음 글 날짜 9/10 을 붙임)가 쓰였고, b159 fix_test_dates 는 feed.json 만 고쳐서 prices.json 에는 틀린 날짜가 남음.
- 수정: `update_feed.fix_upcoming_date(rows)` — 매 회차 테섭 목록 날짜로 upcoming.source.date 를 바로잡음(다를 때만 씀). prices.json 데이터 2026-10-15 로 수정.
- 점검: feed.json 테섭(202=10/15, 199·198=9/10)·패치·사료·마빡 날짜 이상 없음. 출처 날짜는 사이트 화면에 표시되지 않음(데이터만).
- 테스트: test_upcoming b174 체크 4개. 전체 병렬 통과(test_server_b94 포함).

## b171 (2026-10-15) — 결정석 가격 카드 '마지막 확인' 시각이 테섭·본섭 반영 때 같이 갱신 (20:44~21:05 KST)
- 원인: `update_feed.test_prices()`가 테섭 예정 가격(upcoming)을 넣을 때 `upcoming.detectedAt`만 쓰고 `checkedAt`은 그대로 둠 → 카드의 '마지막 확인'이 예전 시각. 본섭 경로 `patch_prices()`는 `changedAt`(가격 변동일)을 안 바꿈. 사이트는 `prices.json?d=날짜`를 페이지 열 때 1번만 받음 → 낮에 바뀐 값이 새로고침 전까지 안 보임.
- 수정: test_prices 반영 시 `checkedAt=지금`; patch_prices 가격이 바뀌면 `changedAt=공지 날짜`; 카드 '마지막 확인' = checkedAt·upcoming.detectedAt 중 늦은 것, 테섭 예정 줄에 '(반영 MM.DD HH:MM)'; prices.json 은 `?t=5분 단위`+no-cache 로 화면이 보일 때 5분마다·탭 복귀 때 다시 받고 내용이 바뀌었을 때만 다시 그림.
- 테스트: `tests/test_price_time.py` 추가(run_all 목록), test_upcoming b171 체크 2개, test_tracker58 은 upcoming 제외하고 checkedAt 형식만 확인.
- prices.json 데이터 자체는 건드리지 않음(b170 충돌 방지).

## b168 (2026-10-15) — 신창섭 라이브 탭 '1분마다 서버가 확인해요 · 마지막 확인' 문구 삭제 (20:30~20:42 KST)
- `src/app.js` renderLive(): 라이브 저장소 카드 끝의 `<p class="muted tiny">1분마다 서버가 확인해요 · 마지막 확인 …</p>` 요소 자체 삭제(빈 여백 없음). 라이브 감지(Worker cron 1분)·사이트 30초 폴링은 그대로.
- 테스트: `tests/test_live_nochar.py`에 문구/요소 없음 체크 추가. 전체 병렬 통과(박스 전용 sync-server 23·25·46·49·51 제외).
- 시간: 코딩 20:30~20:33, 테스트 20:33~20:42 KST.

## b167 (2026-10-15) — 사이트 테마 Ice Blue Whisper + 금색 총액 + 토글 하늘색 (19:55~20:25 KST)
- **테마**: b166 시안 C2 'Ice Blue Whisper'(배경 Ink Black 그라디언트, 주색 #9fdcff/보조 #fff, 글로우 25%, 테두리 1px)를 `src/extra.css` 끝에 고정 적용 — 카드·헤더·탭·버튼·모달(.modal)·모달 배경·툴팁(#mbtTip)·링/저장 확인창 모두. CSS 는 `/workspace/scripts/b166neon_lib.py` 의 `css()` 로 생성.
- **금색 총액**: '이번 주 수익' 합계(.rp-total)·'누적 수입' 총 수익 `tpink` → `tgoldv`: 숫자·단위 = 그래프 계산기4 금색(#tirY) + 금색 글로우. 작은 문구(.tsm)는 그대로(글로우 없음).
- **토글/세그먼트 주황 → 하늘색**: 주간/월간 보스(.seg), 가격 카드 탭(.pc-tabs/.pc-kind), 소식 탭·페이지(.ftab/.fpg), 캐릭터 페이지(.cpg), 월드 탭(.wtab), 캐릭터 칩(.char/.rp-char), 선택 항목(.pick-item/.accrow), 저장 버튼 활성(.pbtn.psave.on), 상단 탭 선택 글자. (일반 버튼 '+ 추가' 등 주황 액션 버튼은 그대로.)
- **테스트**: 새 `tests/test_theme_ice.py`(1400/390: 테마 변수, 카드·모달 테두리, 토글 선택/비선택, 금색 총액 두 곳). test_tracker19(월드 탭)·30(캐릭터 페이지 번호) 색 기대값 주황 → #9fdcff.
- **스크린샷**: `/workspace/maple-boss-tracker/b167_cmp_{1400,390}_{01_boss_tab … 15_chart_tooltip}.png` (전/후 위아래·좌우, 개별 `b167_{before,after}_*`), 스크립트 `/workspace/scripts/b167shots.py`.

## b166 (2026-10-15) — 새로고침하면 항상 '이번 주 보스' (19:08~19:35 KST)
- `let tab='boss'` — 저장된 마지막 탭(`mapleBossTracker.tab`)·해시 복원 안 함(탭 클릭 시 저장은 남아 있지만 읽지 않음).
- **테스트**: 새 `tests/test_tab_reset.py`(각 탭에서 새로고침 → 보스, 해시·저장값 무시). 저장 탭으로 시작하던 테스트 17개는 로드 뒤 그 탭으로 전환하는 줄을 추가, `test_tracker30` 'refresh restores last tab' → '항상 이번 주 보스'로 변경.

## b165 (2026-10-15) — 작은 문구용 디지털 1.35배 + 이번 주 수익 두 줄 (18:53~19:15 KST)
- **크기**: `.tir.tsm{font-size:1.35em}` (모든 작은 디지털: 캐릭터 정보, 수익 분석 3칸, 판매 카드, 누적 득템 보조 문구). 이번 주 수익 패널 줄은 폭이 좁아 1.3em.
- **이번 주 수익 합계 아래 두 줄**: '주보 결정석 N개 · 검마 결정석 N개 / 금액', '이번주 획득 아이템 N개 / 금액' 을 `tsm()`(원래 색·글로우/카운팅 없음)로, 아이콘 유지. 결정석 두 묶음은 `.rpg`(아이콘+글자 한 묶음, nowrap)로 감싸 좁으면 **묶음 단위로 다음 줄**(예전엔 1280px 에서 … 잘림). 글리프 보·검·마·번·획·득 추가(`/workspace/scripts/b164hpix.py`).
- **테스트**: `tests/test_tir_count.py` — 작은 디지털 ≥1.28배, 이번 주 수익 두 줄(작은 디지털·아이콘·잘림 없음·원래 색).
- **스크린샷**: `/workspace/maple-boss-tracker/b165_cmp_{1400,390}_{week_revpanel,charinfo,total_cards,sales_card,loot_top}.png` (스크립트 `/workspace/scripts/b165.py`).

## b164 (2026-10-15) — 누적 득템 디지털 범위 정정 + '작은 문구용 디지털' (18:28~18:50 KST)
- **메인 값만 큰 디지털**: 누적 득템 카드 메인 값(N개, '상위 X%' — '상위' 글자 포함, `tirN(v,'tpct')`)만 하늘색+글로우+1.4배+카운팅.
- **작은 문구용 디지털 `tsm(text)` (`.tir.tsm`)**: 계산기 숫자 + 점 한글(HPIX) 글씨체·점 무늬만. 색 = 문구 원래 색(`fill:currentColor`), 글로우·꺼진 세그먼트 잔상·카운팅·확대 없음(크기 1em 유지). 적용: 누적 득템(주 평균 N개 / 반상 누적 N회, 녹·홍옥 반상 제외 / 블빵 N인 (N승 N패)), 캐릭터 정보(결정석 …/아이템 판매 …), 수익 분석 3칸(주 평균/월 평균 … 메소), 아이템 판매 카드(주 평균 … 메소). 그래프 안은 제외. (이번 주 수익 패널의 결정석/아이템 줄은 아이콘+일반 숫자라 그대로.)
- **글리프 추가**: Fusion Pixel 12px ko → HPIX 에 상위주평균월결정석아이템판매반누적녹홍옥제외 ( ) · (스크립트 `/workspace/scripts/b164hpix.py`). 반폭 전진폭 `HADV`.
- **테스트**: `tests/test_tir_count.py` 에 작은 디지털(같은 크기·원래 색·필터 없음·카운팅 없음·전부 픽셀) / 메인 값만 글로우 / 수익 분석 보조 문구 검사 추가.
- **스크린샷**: `/workspace/maple-boss-tracker/b164_cmp_{1400,390}_{charinfo,total_cards,sales_card,loot_top}.png`, 글리프 확대 `b164_after_glyphs_zoom.png` (스크립트 `/workspace/scripts/b164.py`, `b162glyph.py`).

## b162 (2026-10-15) — 디지털 글씨 1.4배 · 카운팅 애니메이션 · 누적 득템 디지털 · 핑크빈 위치 (17:47~18:10 KST)
- **크기**: 그래프 밖 디지털 글씨 `.tir:not(.logo-d .tir){font-size:1.4em;line-height:1}` (캐릭터 정보 주간보스 메소, 이번 주 수익 맨 위, 수익 분석 3칸, 아이템 판매 카드·표, 누적 득템). 단위는 같은 SVG(HPIX) 안이라 숫자 높이 이하·점 빈틈·글로우·5° 기울기·기준선 유지. 그래프(SVG 안 tirSvg/segLab)·로고는 그대로. 1400/390px 줄바꿈·잘림 검사 통과(390px 판매 표 아이템 이름은 원래처럼 … 말줄임이 조금 더 생김).
- **카운팅**: `tirN(v, fmt, key, suf)` → `data-tv/tf/tk/ts`. MutationObserver 로 새 `.tir[data-tv]` 를 IntersectionObserver(threshold .3)에 등록 → 보일 때 1.2초 ease-out(cubic) 0→값(같은 포맷: eok/meso/cnt/dec/pct). `TIR_LAST`(key별 마지막 값): 같은 값 재렌더 = 애니메이션 없음, 값 바뀌면 이전→새 값. 도는 동안 최종 폭 min-width 고정, `.tir-sr`(읽기용 글자)는 최종값 유지. `prefers-reduced-motion: reduce` 면 바로 최종값.
- **누적 득템**: 숫자+단위만 디지털(총 득템 N개, 주 평균 N개, 반상 누적 N회, 상위 X% 의 X%, 블빵 N인 (N승 N패)). 이름·설명·'상위' 글자는 그대로. HPIX 에 Fusion Pixel 12px ko 비트맵 개·회·승·패·인·% 추가(기존 글자와 같은 (0,−1) 오프셋 확인, % 는 반폭 46). 생성 스크립트 `/workspace/scripts/b162hpix.py`.
- **핑크빈**: 몸통(이미지 x 9~68, 중심 39/109)이 문구 가운데 오도록 `translateX(15.5px)`.
- **테스트**: `tests/test_tir_count.py`(1.4배, 카운팅 시작·폭 고정·최종값=포맷 동일·재렌더 반복 없음·reduced-motion·잘림 없음·누적 득템 디지털), `test_live_nochar.py` 핑크빈 중심 ±2px.
- **스크린샷**: `/workspace/maple-boss-tracker/b162_cmp_{1400,390}_{charinfo,week_revpanel,total_cards,sales_card,sales_table,loot_top}.png`, `b162_cmp_pinkbean_zoom.png`, `b162_after_glyphs_zoom.png` (스크립트 `/workspace/scripts/b162.py`, `b162pb.py`, `b162glyph.py`).

## b161 (2026-10-15) — 신창섭 라이브: LIVE 배지/영상 안 보이던 문제 (17:04~17:30 KST)
- **원인 1 (영상 안 뜸)**: b87 규칙 "캐릭터가 없으면 모든 탭 = 빈 화면(캐릭터를 추가해 보세요)"이 라이브 탭에도 걸려, 로그인/캐릭터 없는 사용자는 탭을 눌러도 영상 대신 빈 화면. → `render()`에서 `tab!=='live'` 예외(라이브는 캐릭터와 무관).
- **원인 2 (LIVE 아이콘 안 보임)**: 배지 자체는 로드 직후 켜졌지만, 좁은 화면(모바일)에선 탭 줄이 옆으로 넘쳐 '신창섭 라이브' 탭이 화면 밖(x≈585px, 화면 390px). → `liveReveal()`: 라이브가 켜지는 순간 탭 줄을 끝으로 밀어 탭+LIVE 가 보이게(폰트 로드 후 재확인).
- API(/api/live)·CORS 는 정상이었음(yt.live=true, vid IkEDT0Wy8zY).
- **테스트**: `tests/test_live_nochar.py`(1280/390px, 캐릭터 없음: 로드 직후 배지, 탭 버튼 화면 안, 라이브 화면, 클릭 전 iframe 없음→클릭 후 유튜브 embed), `test_tracker65` 라이브 탭 예외 반영.
- **넥슨 라이브 상세 링크 조사**: live.nexon.com 페이지·/api/·oembed·sitemap → 박스 403(Cloudflare 챌린지), WebFetch 는 페이지 껍데기만(방송 목록은 JS 렌더), sitemap 500, public.api.nexon.com/nexon-live 는 API 키 필요, robots.txt 가 /api/ 크롤 금지. Worker 직접 fetch 도 b157 에서 403. 우회 없이 가능한 공개 경로 없음 → NX_ON=false 유지.
- **라이브 탭 배치 변경(사용자 요청)**: 넥슨 라이브 칸 삭제 → 유튜브 영상 중앙(최대 760px), 유튜브 링크 바로 아래 넥슨 라이브 링크(nx 수집이 켜져 방송 중이면 상세 URL, 아니면 https://live.nexon.com/channels/23), 목록 제목 '오늘(10/15) 이후 라이브' → '라이브 저장소'.
- **라이브 없을 때**: 영상 자리에 핑크빈(메이플 몹 8820001 stand 첫 프레임, maplestory.io 렌더, base64 내장 `PINKBEAN`) + '라이브 일정이 없습니다.' (재생 버튼 없음, LIVE 배지 숨김).
- **스크린샷**: `/workspace/maple-boss-tracker/b161_after_livetab_off.png`(가짜 '방송 없음' 데이터), `b161_{before,after}_livetab.png`, `b161_{before,after}_{header,live,m390}.png` (스크립트 `/workspace/scripts/b161probe.py`, `b161mob.py`).

## b160 (2026-10-15) — test_tracker42 결정석 가격 실패 수정 (16:48~17:00 KST)
- **원인**: Orbit 아님(가격 카드는 Pretendard 예외 그대로). 테섭 1.2.207 공지로 `upcoming`(테섭 예정 가격)이 생겨 유피테르(하드)·카링(익스트림) 행이 **의도된 2줄**(`.pc-row.has-up`, 높이 37px)이 됨 → "모든 행 <30px" 검사가 실패.
- **수정(테스트만, 화면 변화 없음)**: 한 줄 검사에서 `.has-up` 행 제외, 대신 `.has-up` 행은 <46px·`.pc-up` 잘림 없음 검사 추가. 이름 칸 잘림 검사는 전체 행 유지.
- **스크린샷**: `/workspace/maple-boss-tracker/b160_after_pricecard.png` (전/후 동일 UI; 스크립트 `/workspace/scripts/b160price.py`).

## b159 (2026-10-15) — 소식 카드 '테섭' 탭 날짜 오류 수정 (16:20~16:45 KST)
- **증상**: 오늘(10-15) 올라온 테섭 글 '클라이언트 1.2.207 릴리즈'(test:202)가 09.10 으로 표시.
- **원인**: `scripts/update_feed.py` `parse_test` 가 목록 전체에 한 정규식 `<a …update/N>…<span>…</span>…<dd>([\d.]+)</dd>` 를 걸었음. 오늘 글은 날짜 칸이 `오후 3:12` 처럼 **시각만** 나와서 `[\d.]+` 가 실패 → `.*?` 가 다음 글들로 넘어가 아래 글(1.2.206, 2026.09.10)의 날짜를 가져감.
- **수정**: 글(앵커)마다 다음 앵커/`</li>` 까지 따로 잘라 그 글의 `<dd>` 만 읽음(`_list_date`: `yyyy.mm.dd` → 그 날, `오전/오후/AM/PM H:MM` → 오늘+시각). 새로 `fix_test_dates(lst, rows)` — 매 실행마다 저장된 테섭 글 날짜를 목록 날짜와 비교해 **일(day)이 다르면** 바로잡음(로그 `[test] 날짜 보정 N개`, 저장 트리거).
- **feed.json**: test:202 날짜 2026-09-10 → 2026-10-15T00:00 (다음 수집 때 목록 시각으로 자동 정밀화). test:199/198(1.2.206)은 09-10 유지(목록 첫 페이지 기준 자동 검증됨).
- **다른 탭 검증(원본 대조)**: 사료감지 notice:150276 10-08 18:12 = Open API ✅ / 패치내역 update:814, minor:150275(10-08 18:11)·150249(10-02 15:02) = 공지 API ✅ / 마빡도로시 inven:5974:7258005 09-30 02:36 = 인벤 원문 ✅ / 테섭 ❌→수정.
- **테스트**: `tests/test_feed_test_dates.py`(가짜 목록 HTML: 오늘 시각, PM, 날짜형, NEW 표시 제거, 보정 함수).
- **스크린샷**: `/workspace/maple-boss-tracker/b159_{before,after}_feed_test.png` (스크립트 `/workspace/scripts/b159feed.py`).

## b158 (2026-10-15)
시작 15:56 KST · 끝 16:34 KST
- **Orbit 정정**(b156을 반대로 이해했음): 사이트 **전체** = Orbit, 크기 그대로. 제외(Pretendard 유지): 이번 주 보스 탭의 캐릭터 닉네임(#charList .nm, 캐릭터 카드 h2, .rp-nm), 보스 드롭 표(보스 카드 전체 `.card:has(.boss-list)`), 결정석/아이템 가격 카드, 디지털 글자(.tir SVG·MrjUnitKo·로고). Orbit은 글자가 넓고 줄이 높아 `line-height:1.193`(Pretendard normal 값)·`letter-spacing:-.03em` 으로 기존 배치 유지(사이드바 높이·한 줄 표 테스트 19/37/45 통과). 웹폰트 로드 끝나면 fitPriceCard/fitMiss 재실행.
- 디지털 '억'(숫자 옆, tir): ㄱ 세로획 맨 아래 점 1개 추가(그래프 라벨은 그대로).
- 디지털 '소'(·'조'): 혼자 내려가 보이던 것 → 글꼴 원래 위치(1칸 위)로, '메'와 위쪽 정렬.
- '이번 주 수익' 총액 옆 '메소'도 디지털(tir 하나로 '8.38억 메소').
테스트: 전체 run_par — 23/25/46/49/51(동기화 서버 테스트)만 실패, HEAD 빌드·HEAD worker 로도 같은 실패 → 환경 문제(b147 때와 같음). 나머지 통과. 14번은 새 탭 순서로 갱신.
스크린샷: /workspace/maple-boss-tracker/b158_cmp_orbit_tab_{boss,total,loot}.png, b158_cmp_{charinfo,week,total,sales}_zoom.png, b158_{before,after}_*.png

## b157 (2026-10-15)
시작 15:51 KST · 끝 16:34 KST
- 새 탭 **신창섭 라이브**(길드 현황 옆 '—' 구분선 뒤). 가운데 2열: 왼쪽 넥슨 라이브, 오른쪽 유튜브 @MapleStoryKR. 자동재생 없음(썸네일 ▶ 누르면 iframe 삽입·재생), 각 영상 밑 링크, 아래에 10/15 이후 라이브 제목 목록(링크). 라이브 중이면 탭에 LIVE 배지(빨간 타원·흰 글씨), 끝나면 사라짐.
- **방식**: Worker `scheduled` cron `* * * * *`(wrangler.toml [triggers]) → `liveCron`: 유튜브 `https://www.youtube.com/@MapleStoryKR/live` HTML 의 `"isLiveNow":true` + canonical `watch?v=ID`·`<meta name=title>`·startTimestamp 파싱 → D1 `live_state`(현재 상태), `live_items`(10/15 이후 본 라이브/예정 기록, 안 보이면 ENDED). 사이트는 `GET /api/live`(D1 읽기만, 작은 JSON, `Cache-Control: public, max-age=15`)만 호출. 외부 요청은 cron 에서만. 브라우저 탭이 보일 때만 30초마다 재조회(visibilitychange 로 숨기면 멈춤, 보이면 즉시 1회).
- **넥슨 라이브**: live.nexon.com 은 Cloudflare 보안 검사(managed challenge)라 Worker 에서 403. 공개 API(public.api.nexon.com/nexon-live)는 넥슨 웹 내부 키가 필요해 쓰지 않음(사용자 결정 필요) → cron 에서 끔(`NX_ON=false`), 사이트는 대체 화면(▶ 누르면 live.nexon.com/channels/23 새 창). 코드는 `nxCheck()`(__NEXT_DATA__ heroBroadcasts 파싱)로 남김.
- 사이트 규칙(b87 규칙 10)대로 캐릭터가 없으면 이 탭도 빈 화면.
- Worker 배포 Version a04e168e (EPOCH 그대로, 새 테이블만 추가, 기존 데이터 변경 없음).
스크린샷: /workspace/maple-boss-tracker/b157_cmp_header.png, b157_after_live.png (라이브 중 실제 데이터)

## b156 (2026-10-15)
시작 15:37 KST · 끝 15:51 KST
- '이번 주 보스' 탭 한정 Orbit 글씨체(Google Fonts, OFL; 런타임 `<link>` 주입 `orbitFont()`): 캐릭터 닉네임(#charList .nm, 캐릭터 카드 h2, 이번 주 수익 .rp-nm), 보스 드롭 표(.boss-list 전체, .drops), 결정석/아이템 가격 카드(.pricecard). 디지털 글자(.tir) 제외, 크기 그대로. 범위는 `body[data-curtab="boss"]` (body에 data-tab을 쓰면 테스트·탭 셀렉터 `[data-tab=boss]`와 충돌해서 data-curtab 사용).
- Orbit이 더 넓어 가격 카드 이름이 잘리던 문제: 웹폰트 로드 완료(`document.fonts` loadingdone) 때 `fitPriceCard()` 재실행, 최소 글자 9→8px. 보스 카드 툴바 버튼은 Orbit 제외(저장 완료 문구 줄바꿈 방지).
- 문구: '내가 가지지 못한 아이템 목록' → '내가 획득 못한 아이템 목록' (사이트·테스트 41/44).
테스트: run_par 전체 통과.
스크린샷: /workspace/maple-boss-tracker/b156_{before,after}_tab_*.png, b156_cmp_tab_boss.png, b156_cmp_boss_zoom.png

## b155 (2026-10-15)
시작 15:34 KST · 끝 15:37 KST
- 로고 '메록지'를 디지털 픽셀로(`logoDigital()`): Fusion Pixel 12px ko(v2026.09.25, 기존 5글자와 비트맵 동일 확인) 비트맵 록·지를 HPIX에 추가, MrjUnitKo 서브셋을 조억만메소록지 7글자로 재생성. 숫자와 같은 픽셀 SVG(2칸마다 빈 틈)·5° 기울기, 색은 진한 황금(계산기4 금색 #tirY) + 황금 글로우. 헤더 레이아웃·크기 유지(로고 폭 88.8→93.7px). 실제 글자는 숨긴 .tir-sr + aria-label 유지, 로고의 금색 background-clip 텍스트는 디지털 로고일 때 끔.
스크린샷: /workspace/maple-boss-tracker/b155_{before,after,cmp}_{header_1x,logo_1x,logo_3x}.png

## b154 (2026-10-15)
시작 15:22 KST · 끝 15:34 KST
- 디지털 한글 단위(조/억/만/메/소): Fusion Pixel 12px 비트맵(`HPIX`)을 숫자와 **같은 SVG 좌표계**에 그림(`hpixD`). 1칸 = 숫자 세그먼트 굵기 7, 11칸 = 숫자 높이 78 → 높이·굵기·색(그라데이션)·글로우·기울기가 옆 숫자와 완전히 같음. 이어진 칸 사이를 2칸마다 3.6단위(1x 화면 ≈0.4~0.5px) 끊어 1x에서도 빈 틈이 보임.
- 그래프: 값 라벨 한글도 같은 방식(tirSvg). y축 라벨 한글은 옆 숫자 글자와 같은 높이(.70em)·색·굵기·어두운 외곽선(`segLab`). 그래프 글자 축소(y축 9px, x축 9.5px), 왼쪽 여백 pl 48/50→60으로 y축 라벨 잘림 해결.
- 빠뜨린 보스메소(주간/월간) 그래프 값 라벨을 디지털 숫자+한글로(주간 금색, 월간 붉은색), 0 포함, 새 표기(1.50억/5,970만). 픽스처에 데이터가 없어 `/workspace/scripts/b154miss.py`로 로컬 렌더 확인.
테스트: run_par 전체 통과.
스크린샷: /workspace/maple-boss-tracker/b154_{before,after}_*.png, 비교 b154_cmp_*_{1x,zoom}.png (charinfo, week, total, sales, chart_weekly, miss)

## b153 (2026-10-15)
시작 15:05 KST · 끝 15:12 KST
- b152 획 세그먼트 한글 거절 → 디지털 한글 단위(조/억/만/메/소)를 b150 점 무늬(Fusion Pixel 12px + 균일 점 간격)로 복귀. 일반 불투명도·글로우·5° 기울임·b150 정렬 오프셋 유지(재측정: 숫자 바닥과 ±1px).
- 사용자 정정: 한글 획 굵기 = 숫자 세그먼트 굵기. 측정: 모든 자리에서 숫자 t(=SVG높이×7/98) = 0.945 × 한글 1칸(글자크기/12) → 점 마스크 82% → 94.5%. (메인 1.16px, 이번 주 수익 1.45px, 득템 줄 0.97px 모두 일치)
- 그래프도 점 무늬 한글: 값 라벨 `tirSvg`·y축/빠뜨린 보스 라벨 `segLab` → `hdotG()` (96px 글자 + 8단위 점 패턴 7/8 = 숫자 t 7/8 일치). b152 세그먼트 코드(HSEG)는 그래프 미사용으로 남김.
테스트: run_par 전체 통과(80번 직렬 재시도 통과).
스크린샷: /workspace/maple-boss-tracker/b153_{before,after,cmp}_*.png

## b152 (2026-10-15)
시작 14:32 KST · 끝 14:40 KST (코딩 약 4분 / 테스트·스크린샷 약 4분)
- 디지털 한글 단위(조/억/만/메/소): b150 균일 점 마스크 → **획 단위 세그먼트**. 각 획은 끊김 없이 이어지고, 획과 획이 만나는 곳만 틈(7세그먼트 숫자와 같은 방식). `HSEG`(12×12 격자 선분) + `hsegSvg()`; `.tir-k` 안에 aria-hidden SVG로 그려 innerText 영향 없음. 얇은 획(1.05), 글로우·5° 기울임 유지, 바닥선을 숫자 바닥에 맞춤(4× 측정 ±0.5px, --ky 재조정, 크기 .9em).
- 그래프에도 적용: 주간 메소 그래프 값 라벨(`tirSvg`, 금색 그라데이션 획), y축 라벨(cumLineChart·weekChart, `segLab()` = 숫자 text + 한글 세그먼트), 빠뜨린 보스메소 값 라벨. 말풍선은 디지털이 아니라 일반 글꼴 유지.
테스트: run_par 전체 통과 (18번 직렬 재시도 통과).
스크린샷: /workspace/maple-boss-tracker/b152_{before,after}_*.png, 비교 b152_cmp_{charinfo,week,total,sales,chart_weekly}.png

## b150 (2026-10-15)
시작 13:53 KST · 끝 14:12 KST (코딩 약 11분 / 테스트·스크린샷 약 8분)
1. 금액 표기 통일: 1억 이상 소수 둘째 자리 `32.51억`, 1조 이상 `1.23조` — `fmtEok()` 추가, `meso()`·차트 축·말풍선·카드·득템 합계 모두 적용.
2. 주간 메소 그래프 점 값 라벨 = 계산기 4번 금색 세그먼트 + 주황 글로우 + Fusion Pixel 한글 (`tirSvg()`, SVG 안에서 렌더). SVG `<text>`는 CSS `.chart text` font-size가 속성을 덮으므로 style로 font-size 지정.
3. 세로 막대: 실제 막대 차트는 없음 → 두 선 차트(cumLineChart, missChart)의 점 아래 드롭 라인을 그라데이션·글로우·둥근 위쪽 막대(`.cbar`)로 교체, 금색 격자/축/눈금.
4. 차트 글자 프리미엄 타이포(`.chart.lux text`, `.cxl`, y축, `.ctot`).
5. 디지털 한글 단위(억/만/메소/조): 도트 마스크(1em/12 격자, 82%)로 가는 획 + 균일한 점 간격, 글로우 유지.
6. 이번 주 수익 총 메소·누적 수입 총 수익 = 핫핑크 + 핫핑크 글로우(`.tpink`).
테스트: 옛 표기(`1억 5,000만`, `.toFixed(1)`) 기대하던 32/43/44/57/80/81/84/87/94/99 갱신, 87은 `.lpt:last-of-type`→마지막 `.lpt`(값 라벨 `<g>` 추가 때문). 전체 run_par 106/106 통과.
스크린샷: /workspace/maple-boss-tracker/b150_{before,after,cmp}_*.png

## b149 (2026-10-15) — 숫자에도 한글과 같은 시안 글로우
- 시간(KST): 시작 13:36 · 코딩 13:36–13:38 · 테스트 13:38–13:41(관련 14개 병렬 + 전체 1회 통과) · 배포 13:42
- 원인: 숫자 글로우가 SVG 안 필터(#tirF, stdDeviation 3)라 viewBox(높이 98)→실제 ~15px 로 줄면서 blur 도 1px 미만이 돼 거의 안 보였음.
- 수정: `.tir-g{filter:drop-shadow(0 0 3px rgba(40,230,220,.9)) drop-shadow(0 0 8px rgba(40,230,220,.55))}` — 한글 `.tir-k` text-shadow 와 같은 px 값. 세그먼트(.tl)의 SVG 필터는 뺌(이중 글로우 방지).
- 스크립트: /workspace/scripts/b149shots.py, b149cmp.py, b149tests.sh · 비교: /workspace/maple-boss-tracker/b149_compare.png (+ b149_before/after_*.png, *_zoom.png)

## b148 (2026-10-15) — 한글 단위(조/억/만/메소)를 숫자와 한 줄로 + 5° 기울임
- 시간(KST): 시작 13:01 · 코딩 13:01–13:10 · 테스트 13:16–13:20(관련 14개 병렬 + 전체 1회 모두 통과) · 배포 13:21 · 보정 13:22–13:25(첫 배포에 이전 시안 값 -.07/-.11/-.03em 이 실림 → 실측값으로 고침, 관련 6개 재통과)
- `.tir-k` 를 inline-block 으로 바꾸고 `transform:translateY(var(--ky)) skewX(-5deg)` (숫자 SVG 와 같은 기울기).
- 글자별 올림(실측으로 맞춤: 4배율 스크린샷에서 숫자/한글 잉크의 위·아래 끝 비교, 14px·1.2rem·2rem 모두 ±0.5px): 억·메 -.055em, 만 -.068em(가장 많이), 조·소 -.015em. 크기는 그대로.
- 스크린샷: /workspace/maple-boss-tracker/b148_before_*.png, b148_after_*.png, 확대본 b148_{before,after}_*_zoom.png, 비교 b148_compare.png (charinfo 에 '만' 보임)

## b147 (2026-10-15) — 디지털 숫자: 계산기3(VFD 시안) + 한글 단위 Fusion Pixel 12px (정해진 4곳만)
- 시간(KST): 시작 12:17 · 코딩 12:17–12:22 · 테스트 12:22–12:29(관련 14개 병렬 + 전체 1회) · 배포 12:30
- 적용 위치(이 4곳만): ① 캐릭터 정보 팝업 "이번 주 주간 보스 수익" ② 이번 주 수익 맨 위 숫자 ③ 수익 분석 위 3칸 ④ 득템 분석 아이템 판매(총합 + 품목별).
- 숫자: `tir()`(b141-preview 기반) — SVG 7세그먼트, 얇은 세그먼트·시안 그라데이션(#e6ffff→#4fe6dc)·시안 글로우(#tirF)·흐린 꺼진 세그먼트·skewX(-5deg). "1"은 좁게.
- 한글(조/억/만/메소): Fusion Pixel 12px (ko) 서브셋(5글자, woff, extra.css 에 base64 내장, family 'MrjUnitKo'), 같은 시안 글로우. 라이선스 OFL 1.1 → `src/fonts/FusionPixel-OFL.txt` (원본 https://github.com/TakWolf/fusion-pixel-font , Reserved Font Name 없음). 글자는 `::before{content:attr(data-k)}` 로 그려서 innerText 에 안 섞임.
- 크기: 기존 글자와 같은 높이(숫자 몸통 ≈ 0.72em, 기준선 정렬). 진짜 텍스트는 `.tir-sr`(복사·화면낭독·innerText 그대로 "32.5억 메소").
- 전체 테스트: 24·46·49(동기화 서버 테스트)는 이전 라이브 index.html 로도 똑같이 실패 → 이번 변경과 무관(환경 문제). 나머지 통과.
- 스크린샷: /workspace/maple-boss-tracker/b147_before_*.png, b147_after_*.png (charinfo/week/total/sales)

## b140 (2026-10-15) — 사이트 전체 고급 다크 스타일 (b139 + b140) + 그래프 골드 격자
- 시간(KST): 03:15–03:26 (코딩 약 5분 / 테스트 약 6분, 글꼴 시안은 전체 테스트 도는 동안). 전체 테스트: 23·24·25·46·49(기존 서버 테스트, 이전 빌드에서도 실패) 외 통과. b139(미리보기)를 그대로 포함해 배포.
- b139: 다크 헤더·골드 탭/로고, 카드·통계·보스·캐릭터·버튼·입력·표·스크롤바·말풍선에 오렌지/골드 그라데이션·테두리·글로우 (색·테두리·그림자만, 배치·크기 그대로). 그래프 애니메이션은 화면에 들어올 때 시작(IntersectionObserver + MutationObserver, `.chart.lux.inview`), reduced-motion 이면 바로 표시 (test102).
- b140: 금속 골드(`--gold-metal`: 로고·큰 숫자·표 머리글 글자), 은은한 노이즈 질감 배경, 유리 카드(반투명+blur, 위쪽 골드 구분선), 헤더 아래 빛나는 골드 선, 선택 캐릭터 금속 테두리, 버튼 금속 광택.
- 그래프 격자: 골드 그라데이션 점선 격자(userSpaceOnUse 그라데이션 — 수평선은 bbox 높이 0 이라 bbox 단위 그라데이션이 안 그려짐), 굵고 빛나는 기준선, y축 선, x·y 눈금. 아이콘·난이도·CLEAR 그림 그대로.
- 스크린샷 `b140_{before,after}_{boss,total,loot,guild}.png`, `b140_{before,after}_chart_{week_graph,miss_weekly,miss_monthly,tooltip}.png`.

## b138 (2026-10-15) — 그래프 고급 다크 스타일 (사용자 미리보기 승인 02:50)
- 시간(KST): 02:44–03:03 (코딩 약 12분 / 테스트 약 10분). 전체 테스트: 23·25·46·49(기존) + 24(서버 금고 테스트 — b137 빌드에서도 같은 시간 초과, 그래프와 무관) 외 통과.
- 주간 메소 그래프(주별 1주차·2주차… 유지): 오렌지→골드 그라데이션 선 + 글로우, 오렌지 영역 그라데이션, 점선 격자, 어두운 점+오렌지 테두리(최고 주 골드, 이번 주 빛남), 외곽선 값 라벨, 오른쪽 위 '총 누적' 골드 알약(점 라벨과 안 겹침), 호버 점선 가이드, 그려지는 애니메이션(prefers-reduced-motion 이면 끔).
- 빠뜨린 보스메소 주간(골드)·월간(빨강): 같은 스타일 + 격자·영역.
- 그래프 말풍선만 `#mbtTip.ctip` (골드 테두리·글로우). 데이터·동작·테스트 셀렉터(.linechart .lpt circle, .misschart .mpt) 그대로.
- 스크린샷 `b138_{before,after}_{week_graph,miss_weekly,miss_monthly,tooltip}.png`, 라이브 `b138_live_week_graph.png`.

## b137 (2026-10-15) — 동기화 후에도 스케줄러 등록 보스가 안 보이던 진짜 원인 (실제 넥슨 응답으로 확인)
- 시간(KST): 01:47–02:14 (조사·코딩 약 10분 / 테스트 약 17분, 전체 테스트 2번 — 1번째에서 test64 가 빈 응답에도 지난 날짜 조회해 느려져 실패 → 응답 비면 건너뜀)
- 실제 응답 (`/maplestory/v1/scheduler/character-state`, 사용자 키로 조회, 키는 기록 안 함): `boss_contents` 는 보스×난이도 전 행(약 80행), 각 행 `content_name`, `difficulty`(easy/normal/hard/chaos/extreme), `cycle`(bossDaily/bossWeekly/bossMonthly), `list_order_no`, `registration_flag`("true"/"false"), `complete_flag`("true"/"false"). `clear_flag` 는 없음.
- **원인**: 목 리셋(10/15) 후 이번 주에 아직 접속 안 한 캐릭터는 오늘 응답의 `boss_contents` 가 **2행뿐**(검은 마법사 hard/extreme, bossMonthly) — 주간 보스 행이 아예 없음 (예: 285레벨 캐릭터들). 접속한 캐릭터(림강혼망)는 80행에 registration_flag 정상. 그래서 사이트가 등록을 켤 근거가 없어 라인업이 빈 채(검마만)였음. b136 의 '안 끔'은 맞지만 이미 꺼진 걸 켜지 못함.
- **수정**: `schedApply()` — 오늘 응답에 주간(cycle 에 weekly) 행이 없으면 `date=` 어제부터 7일 전까지 차례로 조회해 주간 행이 있는 첫 응답의 등록 목록(registration_flag)으로 등록만 켬. 그 날짜는 지난 주라 complete_flag 는 이번 주 클리어로 안 침(staleWeek). 데이터 준비 중(OPENAPI00009, 10/14 실제로 그랬음)·범위 밖은 건너뜀. 그 다음 오늘 응답을 적용(검마 클리어 등). 주간 행이 있는 캐릭터는 추가 호출 없음.
- 실제 검증 (로컬, 실제 넥슨 응답을 프록시, 라이브 데이터 안 건드림): zetking — 예전 빌드: 검마만 / 새 빌드: 스우(익스)·가엔슬(카오스)·윌·더스크·진힐라·듄켈·세렌(하드)·칼로스·카링·대적자·흉성·벨로나 + 검마. 림강혼망(접속): 12 주간 + 검마, 추가 호출 없음.
- 사용자 요구(미접속 캐릭터도 목 리셋 후 스케줄러에 저장된 보스 그대로, CLEAR 만 초기화)와 같은 동작. b134(지난 주 기록 복구)·b136(동기화는 안 끔)은 그대로 대비책.
- 테스트: test101 새로(포트 8921, `tests/fixture_sched_b137.json` = 실제 응답의 boss_contents 만, 이름·키 없음).
- 스크린샷 `b137_{before,after}_sync_zetking.png` (실제 응답), `b137_after_sync_online.png`, `b137_after_sync_lineup_mock.png`.

## b136 (2026-10-15) — 주간 메소 그래프 주별 + 동기화가 등록 지우던 버그 + 이름 '메록지'
- 시간(KST): 01:11–01:40 (코딩 약 14분 / 테스트 약 15분)
- 1) 주간 메소 그래프: b135 의 이번 주 날짜별 보기 대신 주별 — x축 1주차·2주차…, 점 = 그 주 메소(누적 아님, 월간 보스·아이템 판매 포함), 점 위에 'N억', 오른쪽 위 '총 누적'. `cumLineChart(rows,T,{perWeek:1})`. `thisWeekChart` 는 코드에 남김(미사용).
- 2) 원인: `applyScheduler` 끝의 '스케줄러에 없는 등록 끄기' — seen 에 이번 달 클리어한 검마(월간)만 있어도 통과해서, 실제 응답이 registration_flag 없이 clear_flag 만 주는 경우(공식 문서와 다름) 안 잡은 주간 보스를 전부 껐음. 또 `isDone(c,b)`(이번 주 체크 유지)가 함수 안의 응답 행용 `isDone(r)` 에 가려져 항상 false.
  수정(사용자 규칙): 스케줄러 등록 보스는 항상 라인업, 클리어 플래그는 CLEAR 표시만, 목 리셋은 클리어 표시만 지움 → 동기화는 등록을 켜기만 하고 **절대 끄지 않음**. 보스를 빼려면 사용자가 직접 끔. b134 복구는 그대로.
  실 계정 동기화 검증은 못 함 (이 박스에 넥슨 API 키 없음, 라이브 데이터 안 건드림) — mock 응답으로 🔄 동기화 버튼 경로 검증(test100).
- 3) 사이트 이름 '메보수 - 메이플 보스 수익 기록' → '메록지 - 메이플 보스 기록 사이트' (title, tools/build.py), 왼쪽 위 '메록지'.
- 테스트: test100 새로(포트 8917), test99 그래프 검사 주별로, 26·97·98 의 '스케줄러에 없으면 끔' 검사를 '유지'로, 42·43·81·87 은 b135 이전(주별) 검사로 되돌림, test80 이름.
- 스크린샷 `b136_{before,after}_{week_graph,total_card,sales,loot_total,sync_lineup,title}.png`.

## b135 (2026-10-15) — 주 평균 글씨 3곳 + 주간 메소 그래프 = 이번 주만
- 시간(KST): 00:47–01:12 (코딩 약 12분 / 테스트 약 13분; b134 전체 테스트·배포 먼저 마침)
- 누적 수입 › 총 수익 밑 글씨: `주 평균 N 메소` (총 수익 ÷ 주 수) `#grandAvg`.
- 아이템 판매 누적 수익 밑 글씨: `주 평균 N 메소` (총 판매 ÷ 주 수) `#salesAvg` (예전 'N 메소 · N건' 대신).
- 누적 득템 › 총 득템 밑 글씨: `주 평균 N개` (소수 1자리) `#itemsAvg` (예전 '녹옥, 홍옥 반지 상자 제외' 대신 — 집계 규칙은 그대로).
- 주간 메소 그래프: `thisWeekChart()` — 이번 주만, 목 0시(KST) 0 → 목~수 날짜별 누적(오늘까지 점). 날짜는 새 처치 시간 `c.wat[보스]` (체크/스케줄러 완료 때 기록, 목 리셋 때 비움). 월간 보스는 `c.mdate`. 시간 기록 없는 이번 주 금액(b135 이전 체크 등)은 목요일에 합산. 이번 주 합계 = 예전 그래프의 이번 주 점과 같음. 예전 여러 주 누적 `cumLineChart` 는 코드에 남김(미사용).
- 테스트: test99 새로(포트 8916); 42·43·44·81·87 의 여러 주 그래프/옛 글씨 검사를 새 동작으로 바꿈.
- 스크린샷 `b135_{before,after}_{total_card,week_graph,sales,loot_total}.png`.

## b134 (2026-10-15) — 접속 안 한 캐릭터 보스 등록 복구 + 다음 목요일 대비
- 시간(KST): 00:39–00:52 (조사·코딩 약 6분 / 테스트 약 7분)
- 원인: b133 이후에도 이번 주에 접속 안 한 캐릭터는 넥슨 스케줄러가 지난 주 날짜 응답(또는 등록 표시 없음)을 줘서 🔄 동기화로 다시 켜지지 않음 — 등록은 그대로 꺼져 있었음.
- **영구 수정**: `applyScheduler` — 목록에 없는 등록을 끄는 건 **이번 주 응답(date ≥ 이번 주 시작)일 때만**. 지난 주(stale) 응답은 등록을 끄지 않음 → 다음 목요일 미접속 캐릭터도 안 꺼짐.
- **복구**: `b134Restore()` (checkResets 에서, 캐릭터마다 1번 `c.b134=1`): 지난 주 주간 기록(`S.history`)의 그 캐릭터 처치 보스 '이름(난이도)' 중 꺼져 있거나 없는 주간 보스를 그 난이도로 다시 켬(파티 인원 유지). 실제 기록만 씀 — 지난 주 기록에 없는(지난 주 안 잡은) 보스는 복구 못 함(지어내지 않음). 이번 주 응답이 오면 그 목록이 우선.
- 서버 모드는 자동 저장 없음 → 복구 후 [저장] 필요. 남은 보스는 D1 state_history(최근 10개) 에서 리셋 전 저장본으로 복구 가능(운영자, 사용자 확인 후).
- test98 (포트 8915). 스크린샷 `b134_{before,after}_offline_char.png`.
- 전체 테스트: run_par 통과 (23·25·46·49 는 b132 때 확인한 HEAD 에서도 실패하는 기존 서버 테스트).

## b133 (2026-10-15) — 목요일 주간 리셋 후 보스 등록이 사라지던 버그
- 시간(KST): 00:19–00:30 (조사·코딩 약 6분 / 테스트 약 5분)
- **원인**: `resetCore` 는 `c.weekly`(클리어)만 비우고 `c.bosses`(등록)는 건드리지 않음 = 정상. 그 직후 페이지 열 때 `syncAll` → `applyScheduler` 가 등록을 지움.
  1. 넥슨 응답 date 가 아직 지난 주이고 `complete_flag` 가 true 인 보스: `staleWeek` 이면 `continue` 만 해서 **registration_flag 를 안 보고** `seen` 에 안 넣음 → 아래에 '스케줄러에 없다'로 `enabled=false`. 리셋으로 `weekly` 가 비어 `isDone` 보호도 없음.
  2. `boss_contents.length > 0` 이면 매칭된 주간 보스가 0개여도(일일만 등) 등록된 주간 보스를 전부 끔.
- **수정**: (1) stale 완료여도 `registration_flag` 있으면 등록 유지(클리어는 안 침). (2) `seen` 에 매칭된 보스가 1개 이상일 때만 목록에 없는 등록을 끔.
- **데이터 복구**: 코드는 등록을 '삭제'하지 않고 `enabled:false` 로 바꿈(파티·diff 값은 남음). D1 `state_history` 에 사용자당 최근 10개 저장본이 있음 → 리셋 직전 rev 가 남아 있으면 복구 가능(운영자가 D1 조회·복원, **라이브 데이터는 사용자 확인 없이 건드리지 않음**). 이미 넥슨 스케줄러에 보스가 다시 등록돼 있으면 🔄 동기화로도 복구됨.
- test97 추가(포트 8914). 스크린샷 `b133_{before,after}_{before_reset,after_stale_sync}.png`.

## b132 (2026-10-14) — 가입 승인(관리자 승인) 임시 끄기 + 켜고 끄는 스위치
- 시간(KST): 23:31–23:58 (코딩 약 9분 / 테스트 약 18분, 전체 테스트·서버 테스트 포함)
- 예전(b68~): 처음 보는 대표 키로 로그인 → `approval(pending)` 행 + 세션 없음 → '⏳ 승인 대기 중', 관리자가 [승인] 해야 사용. 대기·거절·차단이면 세션도 403. 프런트는 서버 응답(status:'pending' / 403 pending)만 따름 — 프런트에 따로 막는 곳 없음.
- **스위치**: `server/wrangler.toml` `[vars] APPROVAL_REQUIRED = "0"` → 승인 끔(지금). 다시 켜려면 `"1"` 로 바꾸고 `cd server && npx wrangler deploy` (Node 22 필요: /home/box/.local/node22/bin). 코드: worker.js `approvalOn(env)` · `gated(env,status)`.
- 끔일 때: 새 가입에 approval 행을 만들지 않음 → 바로 세션·저장. 이미 대기(pending)인 사용자도 바로 로그인·세션 사용(approval 행은 지우거나 바꾸지 않음 → 다시 켜면 그 사람들은 다시 대기). 거절(rejected)·차단(blocked)은 끔이어도 그대로 막음(관리자가 직접 내린 결정). 끔 동안 가입한 사용자는 approval 행이 없으므로 다시 켜도 '승인됨'(b68 이전 사용자와 같음) — 막으려면 관리자 화면에서 강퇴.
- 승인 코드(관리자 승인 화면·/api/admin/decide·대기 화면)는 그대로 둠.
- 테스트: test_server_b132 (켬→끔→다시 켬, 같은 로컬 D1) 추가. cf_dev: approval=True 이면 APPROVAL_REQUIRED=1 명시(운영 toml 이 0 이라서), `persist=` 로 같은 D1 재사용. test_server_b94 포트 8895/8894 → 8795/8794 (8894 를 다른 것이 쓰고 있었음).
- 참고: 이 상자에 Node 22 가 없어서 지금까지 서버(wrangler) 테스트가 전부 SKIP 이었음 → 이번에 /home/box/.local/node22 설치. 그랬더니 test_tracker23·25·46·49 가 **b132 이전 코드(HEAD)에서도** 실패함(동기화 자동 저장·부계정 캐릭터 이름 관련) — b132 와 무관, 아직 안 고침.
- UI 변경 없음 → 스크린샷 없음.

## b131 (2026-10-14) — 이번 주 수익: 같은 보스·난이도 아이템 묶기
- 시간(KST): 22:00–22:07 (코딩 약 3분 / 테스트 약 4분, 전체 테스트 포함)
- 캐릭터별 보상 줄(`itemsInline` opts.bpic): 같은 보스·난이도끼리 `.dl.dlg` 1묶음 — 보스 줄(bossPic 20px + 배지 9px, 이름, 난이도) 1번, 그 밑에 아이템(`.dl.dli`)을 세로로(보스 이름 위치에 맞춰 30px 들여씀), **합친 금액**(`.dlrev`)은 마지막 아이템 바로 밑 1번.
- 아이템을 보스 칸 오른쪽에 두면 긴 반지 상자 줄이 칸 밖으로 나가서(test37) 보스 줄 밑으로 쌓음. 겹침 없음(test94).
- test94: 묶음(보스 아이콘 1번)·세로 쌓기·합친 금액(세렌 1억+2.5억=3억 5,000만) 위치 확인 추가, 스크린샷 뷰포트 키움. test35·37: 한 줄 판정은 묶음 안 아이템 줄(.dli)마다(.dlg 제외).
- 스크린샷 `b131_{before,after}_{revpanel,rp_items}.png`.

## b130 (2026-10-14) — CLEAR 그림 글자를 스케줄러 그림 글자 그대로로
- 시간(KST): 21:24–21:32 (코딩 약 1분 / 테스트 약 7분, 전체 테스트 포함 — test14·18 병렬 부하로 1번 실패, 직렬 재시도 통과)
- 사용자 승인한 미리보기 `/workspace/maple-boss-tracker/b130_clear_pill.png` 를 그대로 `itemicons.json` `dif_clear` 로 교체(68×18, 초록 #2eb852, 흰 글자 그대로).
- 글자: C=CHAOS, L·R=NORMAL, E·A=EASY 그림에서 가장자리 픽셀까지 그대로, 글자 간격 1px(NORMAL·EASY 와 같음), 같은 줄(5–12행), 가운데 정렬.
- test96 그대로 통과. 스크린샷 `b130_{before,after}_{row_lucid,row_kaling,row_will,list}.png`, 미리보기 `b130_clear_preview.png`.

## b129 (2026-10-14) — 보스 드랍 테이블: 처치한 보스에 CLEAR 그림
- 시간(KST): 20:47–20:51 (코딩 약 1분 / 테스트 약 3분, 전체 테스트 포함)
- 처치한 보스(`isDone`, 행 `.boss.done`)만 난이도 그림 바로 오른쪽에 `clearImg()` — 안 잡은 보스는 그대로.
- 그림 `itemicons.json` `dif_clear` (68×18 PNG): b127 하드 그림을 바탕으로 같은 테두리·모양, 글자 지우고 밝기 비율 그대로 초록(#2eb852)으로 바꿈. 글자 = 원본 픽셀 글꼴에서 C(카오스)·E(이지)·A·R(하드), L 은 같은 2px 획으로 그림. 흰 글자, `image-rendering:pixelated`, 글자 'CLEAR' 는 화면 밖 `.sr`.
- 바탕 초록은 처치 칸 배경보다 밝음(test96 확인). 비교 그림 `b129_clear_pill_side_by_side.png`.
- test96 (포트 8913) 추가. 스크린샷 `b129_{before,after}_{row_lucid,row_kaling,row_will,list}.png`.

## b128 (2026-10-14) — 이번 주 수익: 금액을 아이템 바로 밑으로 (보스 아이콘과 겹침 해소)
- 시간(KST): 20:36–20:47 (코딩 약 5분 / 테스트 약 6분, 전체 테스트 포함)
- b126 의 위아래 음수 margin 때문에 20px 보스 아이콘·배지가 아래 'N억 메소' 줄과 겹쳤음. 사용자 지시(20:38): 금액을 보스 초상화 밑이 아니라 **아이템(아이콘·이름) 바로 밑**에.
- `itemsInline` (opts.bpic): 금액 있는 줄 = `.dl` 안에 `.dlcol`(아이템 줄 `.dlt` + 금액 `.dlrev` 세로). 보스 칸은 위쪽 정렬, 배지 자리 padding-top 3px, margin 0. 아이콘 20×20 · 배지 9×9 그대로. 다른 표의 `.dlw` 형식은 그대로.
- test94 에 '아이콘·배지가 금액·다른 줄과 겹치지 않음' 확인 추가. test37 b50 '한 줄 덩어리' 판정 26px → 34px (아이콘 있는 한 줄 최대 ~31px, 두 줄이면 40px 이상).
- 스크린샷 `b128_{before,after}_{revpanel,rp_items}.png`.

## b127 (2026-10-14) — 보스 드랍 테이블 난이도 = 게임 스케줄러 난이도 그림
- 시간(KST): 20:31–20:41 (코딩 약 5분 / 테스트 약 5분, 전체 테스트 포함)
- 이번 주 보스 행(보스 드랍 테이블)의 글자 난이도 pill → `diffImg(d)` 그림 (원본 68×18 그대로, `image-rendering:pixelated`). 다른 표(이번 주 수익·득템왕 등)는 그대로.
- 출처(위컴알): https://media.maplestorywiki.net/yetidb/Boss_UI_Difficulty_-_Easy.png · …_Normal.png · …_Hard.png · …_Chaos.png · …_Extreme.png → `itemicons.json` `dif_easy…dif_extreme`.
- 글자 난이도는 화면 밖 `.sr` 로 남김(innerText·검색·스크린리더, 예전 테스트 호환), title 도 난이도.
- test95 (포트 8912) 추가, test42 의 "예전 pill 유지" 확인을 새 그림 확인으로 바꿈. 스크린샷 `b127_{before,after}_{row_lucid,row_slime,row_will,row_kaling,list}.png`, `b127_after_all_diffs.png`, 비교 `b127_diff_icons_side_by_side.png`.

## b126 (2026-10-14) — 이번 주 수익 아이템 줄: 보스 이름 앞에 보스 아이콘
- 시간(KST): 20:23–20:31 (코딩 약 3분 / 테스트 약 5분, 전체 테스트 2번 — 첫 번째에서 inline-flex 때문에 줄 높이 29px로 test35·37·42 실패 → 인라인 + 위아래 음수 margin 으로 줄 높이 26px 이하 유지)
- 이번 주 수익의 기록 아이템 줄(보스 · 아이템 · 판매 금액)에서 보스 이름 앞에 `bossPic(b,diff,false)` (= `bossIcon()` v4 아이콘 + 난이도 배지, 테두리 없음).
- `dropLine(…, bp)` 8번째 인자 + `itemsInline(…,{bpic:true})` — 이번 주 수익(`.rp-items`)에서만 켬, 다른 표는 그대로.
- 크기 = 주보 게이지 밑 `.rp-boss` 아이콘과 같게: 아이콘 20×20, 배지 9×9 (extra.css `.rp-items .dlb .bpic`).
- test94 (포트 8911) 추가. 스크린샷 `b126_{before,after}_{revpanel,rp_items}.png`.

## b125 (2026-10-14) — 메멘토 큐브 수량: matsu1207/1173 을 단일 기준으로
- 시간(KST): 19:45–19:52 (코딩 약 3분 / 테스트 약 4분, 전체 테스트 포함)
- 사용자: https://matsu1207.tistory.com/1173 (수정일 2026-09-14) 이 정확 → 유일한 기준. 표를 다시 읽어 모든 보스·난이도 대조.
- 바뀐 값: **하드 검은 마법사 수에큐 (빈칸) → 24개** (실버 8 그대로). 나머지는 모두 이미 그 표와 같음.
- 그 표에서 'ㅡ' 인 칸(노멀 칼로스·대적자·흉성·카링 수에큐·실버, 이지 벨로나 수에큐·실버 등)과 표에 없는 보스·난이도(자쿰, 익스트림 검마, 세렌 익스, 칼로스 카오스·익스, 대적자 하드·익스, 카링 하드·익스, 흉성 하드, 벨로나 노멀·하드, 림보, 발드릭스, 유피테르)는 칩 없음.
- test93: 검마 하드 = 수에큐 24 · 실버 8, 검마 칩 스크린샷 추가. 스크린샷 `b125_{before,after}_*.png`.

## b124 (2026-10-14) — 메멘토 큐브 아이콘을 진짜 메멘토 아이템 아이콘으로 교체
- 시간(KST): 19:09–19:20 (코딩·조사 약 8분 / 테스트 약 3분, 전체 테스트 포함)
- 사용자: b123 아이콘은 일반 큐브(수상한 에디셔널·장인의·명장의)라 틀림 → 메멘토 전용 아이템 아이콘으로.
- 아이템 ID (maplestorywiki.net 위키텍스트의 게임 ID 주석): 메멘토 수상한(브론즈) 에디셔널 큐브(200제) **2730034**, 메멘토 실버 큐브(200제) **2711032**, 메멘토 골드 큐브(200제) **2711033**. maplestory.io 는 KMS 389 까지라 이 아이템이 없음.
- 아이콘 파일: media.maplestorywiki.net/yetidb/Use_Memento_{Bronze_Bonus_Glowing,Silver,Gold}_Cube.png (35×35, 게임 추출본, 자물쇠 표시 있는 메멘토 전용 그림) → `itemicons.json` `mc_b/mc_s/mc_g` 교체. 메멘토 큐브가 나오는 곳은 보스 드랍 칩(`mementoHtml`) 한 곳뿐.
- 수량 재검증(사용자 19:11): 최신 변경은 넥슨 2026-09-17 공지(하드 검마는 10-01부터) — matsu1207/1346 공지 표, matsu1207/1173(2026-09-14 수정), hoonjaelab(2026-09-23 확인), 나무위키 표와 대조. b123 값이 모두 최신과 같아 **수량 변경 없음**. (9-17 이전 값: 하드 스우·데미안·노멀 진힐라 실버 1, 하드 루시드·윌·듄켈·진힐라·카오스 더스크·가엔슬 실버 2, 노멀 세렌 골드 1, 하드 검마 골드 8 — 사이트에는 처음부터 최신 값만 넣음.) 노멀 칼로스·대적자·흉성·카링/이지 벨로나 수에큐(matsu 없음 vs 나무 ❓)와 하드 검마 수에큐(matsu 24 vs dreaminfo 8)는 여전히 비움.
- test93 에 아이콘 크기·화면 칩 아이콘 확인 추가, `MBT_PFX` 지원. 스크린샷 `b124_{before,after}_*.png`, 아이콘 비교 `b124_memento_icons_side_by_side.png`.

## b123 (2026-10-14) — 보스 드랍 테이블에 메멘토 큐브(수에큐·실버·골드) 확정 지급 개수
- 시간(KST): 18:56–19:08 (조사·코딩 약 7분 / 테스트 약 5분, 전체 테스트 포함)
- `MEMENTO={보스:{난이도:{b,s,g}}}` (b=메멘토 수상한 에디셔널(브론즈 에디셔널) 큐브, s=메멘토 실버, g=메멘토 골드) + `mementoFor`·`mementoHtml` — 에르다·에테르넬 칩 뒤에 정보 전용 칩(개수 배지 `.ecnt`, 클릭·기록·수익 없음, 에르다처럼 툴팁 없이 aria-label). 배지 색: 브론즈 #8a6d3b / 실버 #7c8794 / 골드 #c9971c.
- 출처: 넥슨 2026-09-17 공지 큐브 지급 변경 표(matsu1207.tistory.com/1346 재수록; hoonjaelab·tamagotch 교차확인), 2026-03-19 도입 표(maple.ai.kr/blog/march-19-patchnote-changes-2026, dreaminfo.tistory.com/1397), 나무위키 '큐브(메이플스토리)'.
- **검증 안 된 값은 비움(지어내지 않음)**: 노멀 칼로스·대적자·흉성·카링 / 이지 벨로나 / 하드 검마의 수에큐(출처 상충 24 vs 8), 익스트림 검마, 상위 난이도(세렌 익스, 칼로스 카오스·익스, 대적자 하드·익스, 카링 하드·익스, 흉성 하드, 벨로나 노멀·하드, 림보, 발드릭스, 유피테르) 전부. 확인되면 `MEMENTO` 에 추가.
- 아이콘: 메멘토 큐브 공식 아이콘은 maplestory.io 에 없고 나무위키 파일은 핫링크 차단 → 같은 등급 KMS 389 공식 아이콘(수상한 에디셔널 2730000·장인의 2711003·명장의 2711004)을 `itemicons.json` `mc_b/mc_s/mc_g` 로 대체.
- 테스트: test93 (포트 8910) 추가, test21(툴팁 허용 목록) 그대로 통과. 스크린샷 `/workspace/maple-boss-tracker/b123_{before,after}_{row_lucid,row_seren,row_kaling,page}.png`.

## b122 (2026-10-14) — 보스 득템왕 아이콘 크기 · 총 아이템 획득량 블빵승리 합침
- 시간(KST): 17:39–17:56 (코딩 약 8분 / 테스트 약 9분, 전체 테스트 포함)
- 사용자 '보스왕' = 득템왕으로 맞춤 (보스 메소왕 카드는 초상화가 없음). 보스 초상화 48px(테두리 포함 52) → 32px(테두리 포함 36) = 득템왕 캐릭터 초상화 36px. 득템 목록 아이템 아이콘 18px → 20px = 득템왕 누적 획득 아이템 아이콘.
- 추가(17:41): 총 아이템 획득량 — '(블빵승리)'는 같은 이름 아이템과 합쳐 한 칸(개수 더함), '(블빵패배)'는 합치지 않고 맨 뒤 줄에 따로 모음.
- 추가(17:43): 득템왕 — 생명 보스 반지 상자에서 나온 생명의 연마석은 칸·점수 없음(상자 0.4점만). 보스가 직접 준 생명의 연마석은 그대로 1점. 리4·컨4는 그대로.
- 추가(17:47): 반상 상위 % = 리4·컨4·생명의 연마석 운. 결과를 기록한 상자 1개 = 시행 1번, 성공 확률 = 그 상자의 (리4 + 컨4 + 연마석) 공식 확률 합(연마석은 생명 상자만 14.51613%, 세 결과는 서로 배타라 더해도 됨) → 포아송 이항 P(성공 ≥ 실제 리4+컨4+연마석) × 100. 시드링 획득 타율 기댓값 끝에 '· 연마석 X개'(생명 상자 수 × 14.51613%). 득템왕은 그대로(생명 상자 연마석 칸 없음).
- 테스트: test83에 크기 같음·블빵승리 합침/블빵패배 맨 뒤 검사, test85 48px → 32px, test90 생명 상자 연마석 검사, test92 연마석 포함 상위%·기댓값 검사, test37 블빵승리 합침으로 수정(전체 테스트에서 발견).
- 스크린샷: /workspace/maple-boss-tracker/b122_{before,after}_{bossking,lootking_tip,itemtot,lootking_life,loot_top,ringcard}.png

## b121 (2026-10-14) — 이번 주 수익 위 줄: 숫자 오른쪽 · 반지 상자 제외 · 반지 상자 줄
- 시간(KST): 17:35–17:42 (코딩 약 4분 / 테스트 약 3분, 전체 테스트 포함)
- '주보 결정석 N개 · 검마 결정석 M개' / '이번주 획득 아이템 N개' 줄: 글자 먼저, 메소 숫자는 오른쪽 끝 (- 구분 없앰). 사이트 글자는 '이번주 획득 아이템' 그대로.
- 이번주 획득 아이템 개수에서 반지 상자 전부 제외.
- 그 밑 작은 줄: 이번 주 가장 많이 얻은 반지 상자 아이콘(16px) · '반지 상자 N개' · 리4/컨4/연마석/꽝 개수(0개 숨김). 동점이면 아이템 순서(생명→백옥→흑옥→녹옥→홍옥, itemCmp). 범위 = 이번 주 주간 드롭(위 아이템 줄과 같음). 반지 상자가 없으면 줄 없음.
- 테스트: test92(신규, 8909), test81 줄 순서 갱신.
- 스크린샷: /workspace/maple-boss-tracker/b121_{before,after}_{revtop,revpanel}.png

## b120 (2026-10-14) — 반상 상위 · 블빵 상위 · 총 아이템 획득량 리4/컨4 칩 · 득템왕 반상 포함
- 시간(KST): 17:22–17:29 (코딩 약 4분 / 테스트 약 3분, 전체 테스트 포함)
- 득템 분석 '누적 득템' 카드: '반상 누적' → '반상 상위', '누적 블빵 승리' → '블빵 상위'.
- 반상 상위 큰 숫자 = 리4·컨4 운 '상위 X%' (예전엔 밑 작은 글씨에 있던 값, 계산 그대로): 결과를 기록한 흑옥·백옥·생명 상자마다 (리4+컨4 확률, BOX_INFO 공식 확률) 시행 → 포아송 이항분포 P(리4+컨4 ≥ 실제 개수) × 100. 녹옥·홍옥 상자와 블빵패배 상자는 제외. 블빵 상위와 같은 방식(pbTail).
- 밑 글씨: '반상 누적 N회, 녹·홍옥 반상 제외' (N = 녹·홍옥 빼고 블빵패배 빼고 얻은 반지 상자 수. 결과 미기록 상자는 N에는 들어가고 % 계산에는 안 들어감).
- 총 아이템 획득량: 위 '반지 상자 N개 · 리4 · 컨4' 요약 줄 삭제, 리4·컨4는 다른 아이템처럼 칩 xN (기존 아이템 순서).
- 추가(17:27–17:33 KST, 코딩 약 3분 / 테스트 약 3분): 득템왕 누적 획득 아이템에 반지 상자(흑옥·백옥·생명·녹옥·홍옥) 다시 표시 — 상자는 얻은 개수 그대로(꽝 상자 포함), 상자에서 나온 리4·컨4·생명의 연마석은 따로 칩. 점수 = 상자 무게(흑옥 0.1·백옥 0.2·생명 0.4·녹옥/홍옥 1) + 나온 아이템 1개당 1점, 순위도 이 점수. 꽝 상자는 상자 무게만(꽝 칩 없음). 블빵패배 상자는 원래대로 제외. 이름 칸 줄바꿈 없음. 똥캐 TOP5 셈은 그대로.
- 테스트: test44·83 수정 (83 스크린샷 이름 MBT_PFX 지원), 38·39·41·90 득템왕 점수 기대값 갱신(반상 포함).
- 스크린샷: /workspace/maple-boss-tracker/b120_{before,after}_{loot_top,itemtot,lootking}.png

## b119 (2026-10-14) — 일퀘 현황 탭 삭제
- 시간(KST): 17:15–17:20 (코딩 약 3분 / 테스트 약 3분, 전체 테스트 포함)
- 지운 것: 탭 버튼(body.html), renderDaily·dqCell·dqState·DQ_TXT·dqChars·DQ_ITEMS·DQ_ICONS·dqIco·MP_CHAR_DAILY, 🔄(#dqSync)·편집·항목/캐릭터 숨김 클릭·키보드 처리, 스케줄러 요약의 일퀘 항목(items) 계산, 일퀘 CSS, src/dqicons.json · tools/build_dqicons.py · build.py 주입. index.html 887KB → 845KB.
- 남긴 것: 스케줄러 호출(보스 자동 체크·길드 지하 수로가 같이 씀 — 일퀘 전용 API 호출은 원래 없었음), 저장 데이터 S.dq(동기화 데이터 그대로, 읽기·저장만 유지), .dqlock(길드 실패 줄), dqBusy(스케줄러 갱신 중 표시).
- 저장된 탭이 'daily'면 이번 주 보스로 열림. 서버 데이터는 건드리지 않음.
- 테스트: test91(신규, 8908), test14·35·83 일퀘 검사 → 삭제 확인으로 수정.
- 스크린샷: /workspace/maple-boss-tracker/b119_{before,after}_{tabs,view_saved_daily}.png

## b118 (2026-10-14) — 득템 점수 · 판매금 아이콘 크기 · 이번 주 수익 보스 아이콘 순서
- 시간(KST): 16:59–17:12 (코딩 약 7분 / 테스트 약 6분)
- 득템왕·보스 득템왕 제목 밑 작은 글씨 '(흑옥 0.1점, 백옥 0.2점, 생명 0.4점, 아이템 1점)'.
- 점수: 아이템 1점, 흑옥 상자 0.1 · 백옥 0.2 · 생명 0.4 (반지 상자는 결과와 상관없이 상자 종류로). 녹옥·홍옥 상자는 '아이템' = 1점. 꽝 상자는 득템왕에서 원래대로 빠짐(0점), 보스 득템왕은 원래 횟수 셈 그대로(꽝 포함). 0.1점 단위 정수로 셈 → '3.5점'처럼 오차 없음.
- 순위 = 점수순(같으면 예전 기준). 득템왕: 이름 옆 (N회) 없앰, 캐릭터 옆에 '점수' 열. 보스 득템왕: '득템 횟수' 열 → '점수' 열(보스 열 바로 옆, 보스 열 240px). 점수 색 1~3위 금·은·동, 4위부터 흰색.
- 이번 주 수익: '이번주 아이템 판매금' 줄 아이콘 16px(결정석 줄과 같게). 캐릭터 밑 보스 아이콘 = 보스 드랍 표(BOSSES, 인게임 스케줄러) 순서, 검은 마법사 항상 맨 오른쪽 (다른 표는 그대로).
- 테스트: test90(신규, 8907), test88에 판매금 아이콘 크기·보스 순서 검사, 38/39/41/61 (N회)→점수 열로 수정.
- 스크린샷: /workspace/maple-boss-tracker/b118_{before,after}_{kings,saleicon,bossorder}.png
- 추가 전체 테스트(17:11–17:13 KST): test80 '모든 합계 = 내 몫 합'이 병렬 때만 1번 실패(직렬 재시도 통과) → 합계 비교를 한 evaluate 안에서 하도록 고침, 6개 동시 실행 모두 통과 (17:15).

## b117 (2026-10-14) — 수익 기록 전체 수정: 위 아이콘 줄에서 같은 아이템 한 번만

- 추가(16:58–17:15 KST, 코딩 10분/테스트 7분): 보스 아이콘 전체를 ④(최근접 4배 + 1px 진한 외곽선 + 선명·대비, /workspace/upscale5/mk.py m_outline 그대로)로 교체, WebP q92(141KB). 테두리·배지 그대로. test88 '최근접 확대' 검사를 ④ 방식 검사로 교체.
- 몽환의 벨트를 2번(예: 더스크 직접 드롭 + 카링 칠흑 상자에서 벨트) 얻으면 창 맨 위 아이콘 줄에 벨트가 2번 보였음 → **위 아이콘 줄만** 같은 아이템 한 번(icoId: 칠흑 상자 결과 cb:·x:·블빵 @w/@l 은 같은 아이템으로 봄, 처음 나온 순서 유지).
- 아래 보스별 아이템 줄은 그대로(사용자 확인): 드롭마다 줄·아이콘·금액 칸 따로.
- 테스트: 신규 **test_tracker89**(port 8906): 위 줄 벨트 1번·중복 없음, 아래 벨트 2줄 둘 다 아이콘. 고치기 전 코드에서 위 줄 벨트 2번 재현(before). test80 저장 후 창 닫힘을 기다리게(병렬 때 가끔 흔들림). 관련 80·84, 전체 run_par 1회 통과(16:52~16:54).
- 스크린샷: /workspace/maple-boss-tracker/b117_{before,after}_revall.png
- 작업 시간(KST, 실제 시각): 시작 16:45, 끝 16:55. 코딩 약 3분(16:45~16:47 위 줄 중복 제거, 사용자 확인으로 아래 줄 되돌림), 테스트·검증 약 7분(test89·스크린샷 16:47, 관련·전체 병렬 16:47~16:49 test80 흔들림 → 고침, 16:52~16:54 통과, 배포 확인) → 코딩:테스트 ≈ 30:70.

## b116 (2026-10-14) — 스케줄러 보스 아이콘 · 테두리 · 난이도 네모 위치 · 이번주 아이템 판매금 · 날파리
1. 보스 아이콘 = 게임 **보스 스케줄러** 목록 아이콘(사용자 사진 /workspace/requests/scheduler_icons.png). 사진의 스우(파란 눈)·데미안·슬라임·루시드·윌·더스크·진 힐라·듄켈이 b113 에서 쓴 WZ MobGage 초상화(MapleStory Wiki 'Mobicon_*.png', 25~27px)와 같은 그림 → 그 원본을 그대로 사용(따로 '스케줄러 전용' 이미지는 위키·maplestory.io 에서 못 찾음).
2. 확대 = **최근접 4배**(점 그대로, 100~108px, WebP lossless). b115 Real-ESRGAN 버전은 뺌. 미리보기 /workspace/maple-boss-tracker/b116_scheduler_icons_preview.png.
3. 테두리 네 변 같은 두께: 초상화 img 를 block·margin 0 으로(전에는 inline 여백·bicon margin 이 오른쪽에 붙어 두꺼워 보임) → 네 변 2px.
4. 난이도 네모 = 맨 왼쪽 위(-4px), 테두리에 걸치고 조금 밖으로. 잘리지 않게: 가격 표 목록 위 여백 3px·아이콘 왼쪽 5px, 득템왕 이름칸 overflow 풀고 이름 글자만 말줄임.
5. 이번 주 수익 캐릭터별 '검마 결정석' 밑 '[아이콘] 이번주 아이템 판매금 …'(pItemSale, 판 게 있을 때만). 아이콘 = 그 캐릭터 이번 주 최고가 판매 아이템, 칠흑 장신구 상자에서 나온 것이면 상자 아이콘.
6. 똥캐 날파리: 마리마다(캐릭터 id+번호로 정한 난수) 속도 0.8~1.8초·시작 시점 다르게.
- 테스트: 신규 **test_tracker88**(port 8905): 4배 정수·최근접(4×4 같은 색), 테두리 네 변, 네모 위치·안 잘림(boss/total/loot), 판매금 줄·상자 아이콘·없을 때 없음, 날파리 제각각. 기대값 수정 test87(판매금 줄, ≥100px, 날파리 속도 범위, 네모 '안쪽' 조건 → 안 잘림만). 관련 61·85·34, 전체 run_par 1회 통과(16:38~16:40; test80 병렬 때 1번 흔들림 → 직렬 재시도 통과).
- 스크린샷: /workspace/maple-boss-tracker/b116_{before,after}_{revpanel,bossrow,revall,poop,lootking}.png, b116_scheduler_icons_preview.png
- 작업 시간(KST, 실제 시각): 시작 16:35, 끝 16:42. 코딩 약 3분(16:35~16:37 아이콘·CSS·판매금·날파리), 테스트·검증 약 4분(test88·스크린샷·관련 16:37~16:38, 전체 병렬 16:38~16:40, 16:41 배포 확인) → 코딩:테스트 ≈ 43:57.

## b115 (2026-10-14) — t51 9건 + 추가 요청(이번 주 수익 순위·결정석 줄·가격 확인 날짜·EX 배지)
- 원문 /workspace/requests/t51_request.md.
1. 신념의 연마석 = 생명의 연마석 바로 위(itemPri g_faith 3.05 · g_life 3.1, 리4·컨4 다음). 모든 아이템 목록 같은 순서.
2. 주간 메소 그래프 말풍선: '주간 수익 …', '└ 월간 보스 … 포함' 밑에 '결정석 : …' / '아이템 판매 : …' (그 주 기록값: 주간 crys/isale + 그 주 검마 결정석/판매).
3. 보스 메소왕 '누적 아이템 판매값' 말풍선(saleTip): [초상화+난이도 네모] 보스 이름 (난이도) / 구분선 / 그 보스가 준 아이템(N인 분배 표시) 몇 개, 얼마.
4. 난이도 네모 = 공통 `bossPic(b,d,fr)` (초상화+왼쪽 위 네모). 이지 E 파랑 · 노말 N 연두 · 하드 H 빨강 · 카오스 C 검정 · **익스트림 = 검정 네모 + 빨간 EX**. 난이도를 아는 곳 전부(보스 목록·가격 표·전체 수정·득템왕·메소왕·보스 별 누적·이번 주 수익). 난이도 없는 제목 아이콘엔 없음.
   - 네모 글자는 ::before(data-d) → 본문 글자(innerText)에 안 섞임. 네모는 초상화 안쪽 왼쪽 위(예전 -3px 로 잘리던 것 수정). 1~3위 줄 스포트라이트(background-clip:text) 가 네모 색을 지우던 것 → :not(.dbadge).
5. 전체 주 목록: 그 주에 검마를 잡았으면 월간 결정석 + 기록된 검마 판매값 더함(다음 주엔 없음, monthlyByWeek 와 같은 기준).
6. 똥캐 TOP5 날파리: 이름 옆 → 초상화 주변, 7×6px, 4마리, 1.1~1.6초(예전 2.4·3.1초).
7. 보스 초상화: **b113 과 같은 게임 HP바 초상화(Mobicon 25px, 스우 파란 눈)** 를 Real-ESRGAN(realesrgan-ncnn-vulkan, llvmpipe CPU) 으로 키움. 비교: x4plus-anime(매끈하지만 머리결 뭉개짐) · x4plus(사진용, 얼굴 망가짐) · animevideov3 x4(원본 모양 유지) · 2번 돌리기 → **animevideov3 4배 → 2배(200px) → 128px**. 비교 그림 /workspace/maple-boss-tracker/b115_upscale_compare.png, b115_upscale_compare_lotus.png. (그 전에 일러스트·maplestory.io 몹 그림도 봤지만 사용자 결정으로 HP바 초상화 유지; maplestory.io 의 WZ UI 경로는 404, 몹 render 는 1×1 이라 못 씀.)
   - 테두리(HP바 초상화 틀): WZ UI 를 못 받아서 첨부 사진 보고 CSS 로 재현(.bfr: 하늘~흰 테두리 + 남색 바깥선). 테두리 = 보스 목록·전체 수정·득템왕·메소왕·보스 별 누적. 이번 주 수익·결정석 가격 표 = 테두리 없음.
8. '호출 한도 도달' 계속 뜸: 그 표시는 그날 429 를 한 번 받으면 자정까지 남았고, 이 브라우저 호출 수 추정이 1,000 넘어도 켜졌음. 수정: 호출이 성공하면 한도/초당 표시를 풀고(quotaOk) 다시 '남은 호출 약 N' 표시. 추정 호출 수만으로는 '한도 도달' 안 띄움.
9. 이번 주 수익: 캐릭터마다 이번 주 잡은 보스 아이콘 한 줄(테두리 없음·난이도 네모), 넘치면 오른쪽 칸이 넓어짐(grid minmax(…,max-content), 아이템 줄·가격 카드는 그 안에서 줄바꿈, 최대 520px; 600px 이하는 줄바꿈).
- 추가: 이번 주 수익 캐릭터 = 이번 주 수익(결정석+판매) 높은 순 + 순위(같으면 같은 순위, 0원 = '-'), 1~3위 = 다른 순위 카드와 같은 메달·왕관·반짝임(rankNo/medal/spk). 한 줄 유지. 페이지 가운데 정렬(.bosslay justify-content:center).
- 추가: 캐릭터별 아이템 줄 맨 위 '[강렬한 힘의 결정(주간)] 주간 결정석 …' / '[강렬한 힘의 결정(월간)] 검마 결정석 …' (잡은 기록 있을 때만). '12/12 · 월간 ✓' 의 월간 ✓ 없앰.
- 추가: 아이템 가격 탭 맨 아래 '가격 확인 날짜 : YYYY-MM-DD HH:mm'(KST) = 공용 시세 중 가장 최근 시각, 모든 사용자.
- 테스트: 신규 **test_tracker87**(port 8903): 9건 + 순위·결정석 줄·월간 ✓ 없음·가격 확인 날짜·EX·네모 전체 보임(잘리는 부모 없음)·네모 색. 기대값 수정: 12(320px 줄바꿈), 42(연마석 순위), 43(월간 ✓ → 검마 결정석 줄), 61(테두리 초상화 줄 높이 ≤64), 80(초상화 = bossPic 안), 81(주 목록 검마 포함), 83(날파리 4), 84·85(네모 글자 data-d, 픽셀 표시 아님). 전체 run_par 1회 통과(16:17~16:19).
- 스크린샷: /workspace/maple-boss-tracker/b115_{before,after}_{revpanel,pricecard,bossrow,revall,bossking,lootking,poop}.png, b115_after_{revpanel_rank,pricecard_items}.png, b115_upscale_compare*.png
- 배포: 커밋 ca45693 → Cloudflare Pages 성공(16:21 KST), https://bossmaple.pages.dev/ 반영 확인(bossPic·DIFF_BADGE EX·quotaOk).
- 작업 시간(KST, 실제 시각): 시작 15:43, 끝 16:21. 코딩 약 18분(15:43~15:52 초상화 조사·9건, 15:52~15:58 업스케일·배지·순위, 15:59~16:00 결정석 줄·날짜), 테스트·검증 약 20분(test87·스크린샷 15:46~15:58, 전체 병렬 16:00~16:05 실패 → 고침 16:05~16:14, 16:14 재실행, 16:17~16:19 통과) → 코딩:테스트 ≈ 47:53.

## b114 (2026-10-14) — 시세 갱신 익셉셔널 해머 · 가격 목록 중복 7개
- **해머가 안 채워진 원인(쉬운 말)**: 코드·페이지 이름은 맞음 — maple.ai.kr 페이지(2026-10-13)에 '익셉셔널 얼장/눈장/벨트' 그대로 있고, Worker 파서도 읽음(41개 중), b112 이름표(MAI_CODE)로 h_face/h_eye/h_belt 로 바뀜(같은 데이터로 재현 → 23개 PUT, 해머 3개 포함). 라이브 공용 시세표(GET /api/prices)를 보면 20개 전부 **14:26 KST** 에 저장됨 = 해머 이름표가 들어간 b112 배포(14:44) **전**에 마지막으로 시세 갱신을 누른 것 → 그때 페이지(옛 코드)는 해머 이름을 몰라 안 넣음. 지금 사이트에서 관리자 창 '최저가 갱신'을 한 번 누르면 채워짐(Worker 는 같은 KST 날 저장본을 쓰는데 그 안에 해머 값이 들어 있음). 귀고리는 페이지에 없음.
  - 이름이 바뀌어도 맞도록 보강: `maiNorm` — 띄어쓰기·':'·괄호·'해머' 빼고 얼굴장식→얼장·눈장식→눈장 으로 줄여 비교('익셉셔널 해머 : 얼굴장식', '익셉셔널 눈장식', '익셉셔널 해머(벨트)' 모두 맞음). Worker 는 안 바뀜 → 재배포 안 함.
- **7개 두 번 나온 원인(쉬운 말)**: 아이템 목록(`revItems`)은 보스 드롭 표에서 모음. 루컨마·마깃안·몽벨·마도서·거공·커포링·고근은 (1) 칠흑 상자 '어떤 장신구?' 선택지(cb:lcm 등)로 한 번, (2) 그 보스에서 직접 드롭(lcm 등)으로 또 한 번 들어감 → 키는 다르지만 시세 키(priceId)는 같음. 이 목록을 쓰는 **아이템 가격 탭**과 **시세 등록** 창 둘 다 중복. 수정: 시세 키 기준으로 한 번만.
- 테스트: 신규 **test_tracker86**(port 8902, 실제 페이지에서 뽑은 tests/fixtures/mai_2026-10-13.json): 해머 3개 PUT·값, 다른 이름 맞춤, 아이템 가격 탭·시세 등록 중복 없음, 시세 키 중복 없음. 고친 이전 상태에서 중복 7개 정확히 재현(before). test84 기대값(cb:belt 또는 belt). 관련 9·68·84, 전체 run_par 1회 통과(15:25~15:27).
- 스크린샷: /workspace/maple-boss-tracker/b114_{before,after}_{pricecard_items,mkt}.png
- 작업 시간(KST, 실제 시각): 시작 15:22, 끝 15:28. 코딩 약 2분(15:24~15:25 중복·이름 맞춤), 원인 조사·테스트 약 4분(15:22~15:24 페이지·파서·라이브 시세표 확인, 15:25 test86·관련, 15:25~15:27 전체 병렬) → 코딩:테스트 ≈ 35:65.

## b113 (2026-10-14) — t26 묶음 5: 보스 아이콘 = 게임 HP바 초상화 · 스우 파란 눈 · 보스 득템왕 아이콘 크게
- 원문 /workspace/requests/t26_request.md 6번 + swoo_hpbar_icon.png(HP바 왼쪽 위 초상화).
- 보스 아이콘 28개 전부 교체: 예전 = 보스 선택 UI 일러스트 잘라 낸 것 → **게임 보스 HP바 초상화**(UI.wz UIWindow MobGage, 25px). 출처 MapleStory Wiki(maplestorywiki.net) 'Mobicon_*.png'(WZ 추출본). 3배 확대(픽셀 그대로) WebP lossless base64 → src/icons.json(크기 60KB → 30KB). CSS img.bicon 픽셀 표시(image-rendering:pixelated)·contain.
  - 고른 것: 스우 = Lotus 1페이즈(**파란 눈**, 첨부 사진과 같음; 2·3페이즈 아님), 윌 = 1페이즈, 피에르 = 빨강, 매그너스 = 노말, 더스크 = 거대 괴수 글룸, 듄켈 = 근위대장 다크넬, 진 힐라 = Verus Hilla, 블러디퀸 = Crimson Queen, 파풀라투스 = 시계, 슬라임 = 가디언 엔젤 슬라임, 흉성 = Malefic Star, 림보 = Limbo Enlightened by Truth, 검은 마법사 = 1번.
- 같은 bossIcon() 하나만 바꿔서 모든 곳(보스 목록·가격 카드·득템 분석·**수익 기록 전체 수정**)에 그대로 들어감. 전체 수정의 E/N/H/C/X 난이도 배지 그대로.
- 보스 득템왕 아이콘 크게: 순위 초상화 36→**48px**, 제목 34→40px, 보스 칸 20→28px.
- 테스트: 신규 **test_tracker85**(port 8901): 전체 수정 초상화 = BOSS_ICONS + 배지 H/N, 득템왕 48px, 픽셀 표시, 28개 모두 WebP ≥69px, 스우 = 1페이즈. 관련 28·44·80·83 통과, 전체 run_par 1회 통과(14:57~14:59).
- 스크린샷: /workspace/maple-boss-tracker/b113_{before,after}_{bossrow,revall,lootking}.png
- 작업 시간(KST, 실제 시각): 시작 14:55, 끝 15:00. 코딩 약 3분(14:55~14:57 아이콘 찾기·변환·CSS), 테스트·검증 약 3분(test85·스크린샷·관련 14:57, 전체 병렬 14:57~14:59) → 코딩:테스트 ≈ 50:50.

## b112 (2026-10-14) — t26 묶음 4: 가격 카드 결정석/아이템 탭 · 관리자 시세 등록 · 익셉셔널 해머 시세 + 추가 요청 4건 + 넥슨 호출 한도 조사
- 원문 /workspace/requests/t26_request.md 4·5번(시세 부분). 보스 아이콘(WZ)·파란 눈 스우는 묶음 5.
- 가격 카드: 맨 위 탭 **결정석 가격 / 아이템 가격**(`pcKind`, .pc-kind). 결정석 탭 = 예전 그대로('내가 잡는 보스만 보기' 포함). 아이템 탭 = `revItems()`(드롭 표에서 수익 기록 가능한 아이템: 칠흑 상자 → 장신구 7종, 반지 상자 → 리4·컨4·생명의 연마석) itemCmp 순서, 아이콘·이름·시세, 없으면 '- 메소'. 안내 문구 없음.
- 시세 저장소(**전체 공용**): 서버 D1 meta.admin_prices 하나. 새 Worker 경로 **GET /api/prices**(로그인 없이 누구나 읽기, 모든 사용자·키·기기 같은 값) → 페이지 열 때(0.8초 뒤)·서버 확인 때(60초에 1번) 받아 이 기기 `mapleBossTracker.itemPrices` 에 합침. 쓰기는 **관리자만**(PUT /api/admin/prices, 서버에서 막음 → 403 not_admin), 관리자 아닌 사람은 버튼도 안 보임.
  - 0·빈 값 금지: 서버 PUT 은 p≤0 무시, 더 최신 t 만 덮어씀. 기기 쪽 itemPricePut 도 빈 응답·0·옛 값 무시 → 받기 실패해도 좋은 시세가 0 으로 안 바뀜.
  - **PC방→집 0 메소 원인**: 시세는 관리자가 서버에 저장했지만, 다른 기기는 **관리자 창을 열었을 때만** 받아 왔음 → 집에서는 수익 기록 창 시세가 비어 0. '기록하기'는 0 을 막으므로 '기록 없이 저장'으로 넘어갔을 가능성이 큼(0 기록이 저장된 건 아님). 고치기: 위 공용 받기. 라이브 데이터는 건드리지 않음. 이번 주 아이템은 '수익 기록 전체 수정'에서 직접 넣으면 됨, 지난주 복구가 필요하면 확인 후 진행.
  - ⚠ **Worker 는 배포 못 함**(박스에 Cloudflare 로그인 없음). 배포 전까지 /api/prices 없음 → 관리자 기기만 시세가 보이고 다른 사용자는 '- 메소'(오류 없음). 배포: `cd server && npx wrangler deploy`(Node ≥22, 로그인 필요).
- 관리자 창: 기존 **'최저가 갱신'**(#admPriceBtn, 서버 공용 시세에 씀) 바로 옆 **'시세 등록'** 버튼(#mktBtn) → 창(#mktModal): 모든 아이템 + 지금 시세(억 메소) 입력칸, 고친 칸만 PUT /api/admin/prices(t=지금) → 가격 카드 바로 반영. 바깥 클릭·Esc·취소 = 닫기.
- 익셉셔널 해머: maple.ai.kr 코드 '익셉셔널 얼장/눈장/벨트'(화면 이름 '익셉셔널 얼굴장식/눈장식/벨트') → h_face/h_eye/h_belt (MAI_CODE). 귀고리는 2026-10-13 페이지에 없음(코드 '익셉셔널 귀고리'로 걸어 둠, 생기면 자동).
- 추가 요청(14:34 KST):
  1. 수익 기록 전체 수정: **보스 초상화 왼쪽·아이템 아이콘 오른쪽**(자리 바꿈), 같은 보스 기록(주간/월간·보스) 묶음 = 초상화 1번 + 그 보스 아이템 줄(`raGroups`). 초상화 왼쪽 위 난이도 배지(`diffBadge`): 이지 E 파랑 · 노말 N 연두 · 하드 H 빨강 · 카오스 C 검정 · **익스트림 X 보라(내 선택)**. 입력 저장은 data-ra 번호 기준(묶음으로 화면 순서가 바뀌어도 맞게 — 버그 날 뻔한 것 수정).
  2. 이번 주 수익 '이번주 획득 아이템 K개' 앞 = 이번 주 가장 비싸게 판 아이템 아이콘(`topSaleIco`, drev + 이번 주 잡은 검마 mdrev). 판 게 없으면 아이콘 없음.
  3. 캐릭터 정보 '이번 주 주간 보스 수익' 아래 작게 '결정석 X' · '아이템 판매 Y'(#ciCry/#ciSale).
  4. '이번 달 월간 보스 (10/8)' → **'이번달 검마 (10월 8일 격파 완료)'**.
- 추가 요청(14:37 KST) — **본계정 키 '호출 한도 도달'(14:35) 조사**:
  - 원인(쉬운 말): 넥슨은 초당 5건이 넘으면 429(OPENAPI00007)를 주는데, 하루 1,000건을 넘었을 때도 같은 오류를 줌. 우리 코드는 **429 를 한 번이라도 받으면 '오늘 한도 도달'로 기록**하고(배지), 예비 키가 있으면 그날 끝까지 예비 키로 바꿨음. b107 병렬 동기화가 '1.1초에 5건'으로 한도에 딱 붙어 있어 넥슨 쪽 1초 창에 6건이 들어가 **초당 429 가 날 수 있음** → 실제 하루 한도가 아닌데 '호출 한도 도달'로 보였을 가능성이 큼. b111 일퀘 탭 자체는 자동 호출 없음(탭 열기·60초 타이머는 길드 탭만; 일퀘는 🔄 버튼만) — 탭 복원 때문에 호출이 늘지는 않음.
  - 호출 수 추정(캐릭터 25명·키 1개): 페이지 열 때(3초 안 새로고침은 건너뜀) = 캐릭터 목록 1(10분 캐시) + 스케줄러 25 + basic 최대 25(10분 캐시) + 훈장 최대 25(6시간) → 보통 26~51, 많으면 76. 🔄 같음. 길드 탭: 60초마다 확인하지만 길드 랭킹 30분·수로 캐릭터 10분 캐시. 일퀘 🔄 = 캐릭터 수만큼(예전엔 연타하면 매번 25).
  - 수정: (1) 429 → 1.2초 쉬고 **1번만 다시**; 다시도 429 일 때만 오늘 한도/예비 키 전환. 초당 429 는 배지 '초당 호출 제한 — 잠시 후 자동 재시도'(주황, 1분). (2) 속도 키마다 1.1초에 5→**4**건. (3) 페이지 열 때 자동 동기화는 basic(레벨·이미지·EXP) 캐시 10분→**1시간**(🔄 는 10분 그대로) → 새로고침마다 최대 25건 줄어듦. (4) 일퀘 🔄 연타: 1분 안에 받은 캐릭터 건너뜀.
  - 이미 이 브라우저에 오늘 '한도 도달'로 기록된 표시는 KST 자정에 풀림(지우려면 localStorage mapleBossTracker.callCount 의 x).
- 추가 요청(14:48 KST):
  1. **보스 드랍 테이블 저장/취소가 손대지 않았는데 켜짐** — 원인(쉬운 말): 버튼은 '사용자 수정 대기(pend)' 말고도 '이 PC 내용 ≠ 서버 내용'일 때도 켜졌음. 페이지 열 때 자동 동기화(레벨·이미지), 주간/일간 초기화, 스케줄러 자동 체크 같은 **자동 변경**도 save() 로 이 PC 내용을 바꾸는데 서버 모드는 자동 저장이 없어서 그대로 '저장 안 됨'으로 남음 → 버튼 켜짐, 취소 누르면 되돌릴 사용자 변경이 없어 '이미 이 PC에 반영된 변경이에요…' 알림. 수정: 버튼은 **사용자 수정(pend)일 때만** 켜짐. 자동 변경은 2초 뒤 뒤에서 서버에 저장(svPushBg).
  2. **하단 알림(toast) 전부 없앰**: toast() 는 아무것도 안 보임. 원래 제자리 오류 표시(배지·창 안 문구)는 그대로. 테스트 기대값 수정: 74·77·79(실패 알림 → 알림 없음).
- 테스트: 신규 **test_tracker84**(port 8900, 가짜 Worker 9998): 탭·목록·시세·'- 메소'·해머 이름·시세 등록 저장/즉시 반영·아이콘·두 줄·검마 문구·묶음/배지/자리·입력 번호·초당 429 재시도/배지·속도 4건. 기대값 수정: 9(제목 아이콘 → 탭), 44(검마 문구), 80(보스 초상화 = 묶음), 68(관리자 아닌 사람도 공용 시세 자동 입력), 84 에 자동 변경 → 버튼 꺼짐·알림 없음 추가. test_server: 관리자 아닌 쓰기 403·0 안 덮어씀·로그인 없이 공용 읽기·다른 사용자 같은 값 통과. 전체 run_par 1회 통과.
- 스크린샷: /workspace/maple-boss-tracker/b112_{before,after}_{pricecard,revpanel,charinfo,revall}.png, b112_after_{pricecard_items,admin,mkt}.png
- 작업 시간(KST, 실제 시각): 시작 14:33, 끝 14:53. 코딩 약 10분(14:33~14:40 가격 탭·시세 등록·추가 요청·호출 수정, 14:45~14:50 공용 시세·버튼 원인·알림 제거), 테스트·검증 약 10분(관련 테스트·스크린샷 14:37~14:41, 전체 병렬 14:41~14:43, test_server 14:46~14:47, 관련 테스트 14:49~14:50, 전체 병렬 14:50~14:52) → 코딩:테스트 ≈ 50:50.

## b111 (2026-10-14) — t26 묶음 3: 득템 분석(상위%·칠흑 상자 말풍선·똥캐 TOP5·강한 보스 순) · 길드 버튼 위치 · 일퀘 현황 탭 복원
- 원문 /workspace/requests/t26_request.md 3번. 상위% 방식은 사용자 결정(예: 3인 10판 6승 → 상위 7.7%).
- 상위% = 포아송 이항분포 P(X ≥ 실제) (`pbTail(ps,k)`, 표시 `topPct` → '상위 7.7%', 0.1% 미만은 유효숫자 1자리).
  - 반상 누적 작은 글자: '리4컨4 타율 X%' → **'리4컨4 상위 X%'** (· 녹옥, 홍옥 반지 상자 제외 유지). 시행 = **결과를 기록한** 반지 상자(녹옥·홍옥 제외), 상자마다 성공 확률 = BOX_INFO 공식 리4+컨4 확률(`ring4`).
  - 블빵 카드: '누적 블빵 승리 횟수' → **'누적 블빵 승리'**, 숫자 = 상위 X% (2~6인 판마다 승리 확률 1/N), 아래 '2인 (N승 M패), 3인 (…)' (안 한 인원 생략).
- 총 득템: 반지 상자에서 나온 리4·컨4(녹옥·홍옥 포함, 블빵패배 제외) 1개씩 더함.
- 칠흑 상자: 장신구 칩(상자 - 벨트) 대신 **혼돈의 칠흑 장신구 상자 ×N** 하나 → 마우스(터치) 말풍선에 장신구별 아이콘·개수 (`chaosMerge`/`chaosTip`, 툴팁에 `data-tiphtml` = 우리 코드가 만든 HTML만). 득템왕(그 캐릭터 기록, 분배 무관)·보스 득템왕(그 보스)·에픽빔왕(칠흑 상자 줄 이름에 모든 캐릭터 합계). 득템왕 리4·컨4 = 반지 아이콘+이름 칩(분배 무관, 기존 그대로).
- 보스 득템왕: 반지 상자 = 상자 아이콘 + 'N개 - 리4 a개 - 컨4 b개 - 꽝 c개' (byBoss.ro; 한 줄 규칙 때문에 상자 이름은 생략·title 에 전체, 600px 이하에선 결과 글자 숨김), 보스 아이콘 30→36px.
- **똥캐 TOP5** (#poopKing, 득템왕과 보스 득템왕 사이): 득템 횟수(득템왕과 같은 셈) 적은 순 1~5위, 같으면 캐릭터 순서. 메달 색 없음, 1위 = 💩(왕관 대신), 5명 모두 초상화 위 💩, 이름 주변 파리 2마리(SVG 애니메이션, 동작 줄이기 설정이면 숨김). 제목 아이콘 = 1위 초상화+💩. 기록 있는 캐릭터만(득템 0회 포함).
- 정렬 `bossStr(boss,diff)` (강한 것 먼저, 내 해석): 유피테르·벨로나·발드릭스·림보·찬란한 흉성(하드>노말) → **스우(익스트림)** → 카링·대적자·칼로스·세렌 → 검은 마법사 → 듄켈·진힐라·더스크·윌·루시드 → 그 밖(아케인·그란디스 아닌 보스, BOSSES 역순). 같은 보스는 어려운 난이도 먼저. 적용: '내가 가지지 못한 아이템 목록'(줄의 대표 보스 = 결정석 가장 싼 보스 기준), '보스 별 누적 획득 아이템'.
- 총 아이템 획득량: 맨 위에 '반지 상자 N개 · 리4 a개 · 컨4 b개' 따로(#itRingSum, 블빵패배 상자 제외).
- 길드 현황: '+ 길드 추가'·'+ 캐릭터 추가'(수로) 누르면 **취소/추가가 제목 줄 버튼 왼쪽**(.pickbtns), 아래 버튼 줄 삭제, 취소 = 투명 배경.
- **일퀘 현황 탭 복원** (길드 현황 왼쪽): b46(d1c2d2e)에서 지운 구현 그대로 되살림 — DQ_ITEMS·dqicons.json·tools/build_dqicons.py·build.py 치환·schedSummary items·renderDaily·편집/숨김(S.dq)·🔄(#dqSync)·CSS. 다른 점: 대상 = 보이는 캐릭터(vchars, 규칙 10)만.
- 테스트: 신규 **test_tracker83**(port 8899; 위 항목 전부 + 3인 10판 6승 = 7.7%, 파이썬 계산과 비교). 기대값 수정: 14(탭 순서·일퀘 탭 있음), 35(일퀘 탭 복원), 41(강한 보스 순), 44(총 득템 7개·상위 14.5%·블빵 상위 75%), 61(카드 순서 똥캐). 전체 run_par 1회 통과(test4 직렬 재시도 통과).
- 스크린샷(테스트 안에서): /workspace/maple-boss-tracker/b111_{before,after}_{loot_top,lootking_tip,bossking,epic_tip,itemtot,bossloot,missing,guild_add,suro_add}.png, b111_after_{poop,daily}.png
- 작업 시간(KST, 실제 시각): 시작 14:20, 끝 14:34. 코딩 약 6분(14:20~14:26), 테스트·검증 약 8분(관련 테스트·기대값 수정·스크린샷 14:26~14:29, 전체 병렬 1회 14:29~14:32) → 코딩:테스트 ≈ 43:57.
- 배포: 커밋 249c067 → GitHub Actions 'Deploy Cloudflare Pages' 성공(05:32 UTC = 14:32 KST), https://bossmaple.pages.dev/ 에 새 코드(pbTail·똥캐 TOP5·일퀘 탭) 반영 확인(curl).

## b110 (2026-10-14) — t26 묶음 2: 아이템 판매값을 모든 수익에 더함 + 사이트 이름 순서 + 전체 수정 창 보스 아이콘
- 원문 /workspace/requests/t26_request.md 1·2번. 사용자 결정: 수익 기록 안 한 아이템 = 0 (따로 문구 없음). 설명 문구 추가 없음.
- 규칙: 판매값(c.drev/c.mdrev, 기록의 perChar.revs; 분배면 내 몫)은 **판 캐릭터에만**, **준 보스 종류대로** — 주간 보스 아이템(drev, 주간 기록) → 주간 쪽, 검은 마법사 아이템(mdrev, 월간 기록) → 월간 쪽. 저장된 기록은 그대로, 계산할 때만 더함(`revSum`, `pItemSale`, totalData 의 `withSale` 복사본: p.crys/p.isale/p.meso=합, w.crys/w.isale/w.total=합).
- 이번 주 보스 탭: '이번 주 수익' 큰 숫자 = 결정석 합 + 판매값. 아래 두 줄: `결정석금액 - [강렬한 힘의 결정(주간)] 주보 결정석 N개 · [강렬한 힘의 결정(월간)] 검마 결정석 M개` / `판매금액 - 이번주 획득 아이템 K개`(.rp-cry/.rp-sale, 한 줄 nowrap). 캐릭터별 메소·캐릭터 정보 '이번 주 주간 보스 수익'에도 판매값(검마 아이템은 검마를 잡은 주일 때만 — 결정석과 같은 규칙). 월간 아이콘 item 4001929 → itemicons.json `ipcm`(src/assets/ringicons/4001929.png).
- 수익 분석 탭: 총 수익·주보 누적(주간 보스 아이템만)·검마 누적(검마 아이템만)에 판매값. '수익은 결정석 판매 금액만…' 문구 삭제. '주별 누적 결정석 메소' → **'주간 메소 그래프'**(검마 아이템 판매값은 검마를 잡은 주 점에). 메소왕 열 **'누적 주간 메소량'/'누적 월간 메소량'**(판 캐릭터에만). '결정석 보스왕' → **'보스 메소왕'**: 순위 - 보스 - 처치 당한 횟수 - 누적 결정석 - 누적 아이템 판매값 - 누적 메소량(=둘의 합, 이 값으로 정렬; 아이템은 키 '보스|아이템'의 보스·그 기록의 난이도). 전체 주 목록 주간 수익에 판매값. 빠뜨린 보스메소(주간/월간)는 그대로(결정석만).
- 맨 아래 '결정석 가격은 공식 패치 노트 기준으로 자동 갱신됩니다.' 삭제(NEXON Open API 표기는 유지).
- 추가 요청(14:03 KST): 사이트 이름 → **'메보수 - 메이플 보스 수익 기록'**(tools/build.py `<title>`, test80; meta/og/manifest 는 없음).
- 추가 요청(14:08 KST): '수익 기록 전체 수정' 창 아이템 이름 옆에 그 아이템을 준 보스 아이콘 — 공통 `bossIcon(b)` 사용(.rabi, data-boss) → 묶음 5에서 보스 아이콘(HP바 초상화)을 바꾸면 자동 반영.
- 테스트: 신규 **test_tracker81**(위 계산 전부: 이번 주 패널 두 줄·캐릭터별·캐릭터 정보·주보/검마/총 누적·그래프·메소왕·보스 메소왕 열/값/정렬·전체 주 목록·문구 삭제). test80 보스 아이콘 검사 추가. 기대값 수정: 27(패널 줄), 28·38(메소왕 열 이름·그래프 제목), 31(삭제된 문구), 41·44(보스 메소왕·그래프 제목), 43(검마 결정석 줄), 60(숨김 캐릭터 합계에 판매값 포함). 전체 run_par.py 통과(136초).
- 스크린샷(테스트 안에서): /workspace/maple-boss-tracker/b110_{before,after}_{revpanel,total_top,mesoking,bossking}.png, b110_after_revall_bossicon.png
- 추가 요청(14:12 KST): **모든 가운데 창 바깥(배경) 클릭 = [취소]와 같음**. 수익 기록 창 = 취소처럼 체크 되돌림(예전엔 바깥 클릭 무시), 수익 기록 전체 수정 창 = 저장 없이 닫기, 드라이브 창 바깥 클릭 닫기 추가, 반지 상자 창 닫기(✕·바깥·Esc) 때 바뀐 게 없으면 저장 대기도 풂(칠흑·블빵 창과 같게). 캐릭터 편집·추가·관리자 창·블빵/칠흑 창은 원래 바깥 = 닫기/취소. svAsk('저장하시겠습니까?' 예/아니오, 취소 버튼 없음)는 바깥 = 머무름 그대로. 신규 **test_tracker82**, test56 기대값 수정.
- 추가 요청(14:15 KST, '자동 분배' 안내 문구는 넣지 않기로 취소): **버그 수정** — '수익 기록 전체 수정' 창이 분배 아이템의 총액(예: 몽환의 벨트 40억 3인 분배)을 보여 주던 것 → **내 몫(실제로 합산되는 값, 13억 3,333만)** 을 칸에 억 단위로 보여 주고 아래에 사이트 형식 금액(meso())을 표시. 입력값 = 내 몫으로 그대로 저장(다시 ÷인원 안 함), 안 바꾼 칸은 원래 값 유지(반올림 손실 없음). 모든 합계는 원래부터 r.m(내 몫)만 씀 → 두 번 나누는 곳 없음(test80 에 40억/3인 검사 추가).
- 작업 시간(KST, 실제 시각): 시작 14:00(지시상 14:10). 코딩 약 9분(계산·아이콘·새 테스트 14:00~14:05, 추가 요청 4건 14:08~14:16 중 약 4분), 테스트·검증 약 14분(관련 테스트·기대값 수정, 전체 병렬 4회: 14:05·14:09·14:13(중단)·14:16~14:18), 배포·확인 약 2분(14:18~14:20, Cloudflare Pages 성공·라이브 제목·보스 메소왕·새 창 코드 확인). **총 약 20분(14:00~14:20 KST), 코딩 약 9분 : 테스트·검증·배포 약 16분(겹침 있음).** 커밋 08b405d·67eed90.

## b109 (2026-10-14) — t26 묶음 1: 이름 '메보수'·탭 이름·수익 기록 창 버튼·'수익 기록 전체 수정'·월간 안내 삭제
- 사용자 원문: /workspace/requests/t26_request.md (13:46 KST 접수, 1~6번). 이번 배포 = 1번 중 아래 항목만. **아이템 판매값을 이번 주 수익·수익 분석 표에 더하는 계산은 다음 묶음**.
- 사이트 이름 `<title>메이플 보스 수익 기록 - 메보수</title>`(tools/build.py), 왼쪽 위 '메보수'(`<a id="logoHome">`, 'KMS' 꼬리표 삭제) → 클릭하면 '이번 주 보스' 탭(탭 버튼 클릭과 같은 경로 = 저장 안 한 변경 확인 포함).
- 파비콘·로고 = 강렬한 힘의 결정 (주간) item 4001928 (`python3 tools/build_logo.py src/assets/ringicons/4001928.png src/logo.json .` → logo.json·favicon.png·apple-touch-icon.png). 로고의 흰 원 배경 제거.
- 탭 이름: '보스 현황' → **'이번 주 보스'**, '결정석 분석' → **'수익 분석'** (data-tab 값 boss/total 그대로).
- '수익을 기록할까요?' 창: 오른쪽 '아니오' 자리 → 주황 **[기록하기]**(금액 기록). 입력 칸 아래 **[기록 없이 저장]**(예전 '아니오' = 획득은 남기고 수익 기록 없이 축하, Esc 도 같음) + **[취소]**(예전 '취소하기' = 그 아이템 선택 자체를 되돌림).
- 보스 드랍 표 [취소] 왼쪽 **[수익 기록 전체 수정]** → 가운데 창 '수익 기록 전체 수정': 체크한 아이템 아이콘 한 줄 → 1.5줄 띄움 → 아이템마다 한 줄(아이콘 - 이름 - 억 메소 입력, 기록 안 한 것 포함, 기존 값 미리 채움) → 주황 [전체 수정] + [취소].
  - 해석: '체크한 아이템' = 이 캐릭터의 이번 주(drops) + 이번 달(mdrops) 획득. 블빵패배·반지 상자 꽝은 수익이 없으므로 제외. 반지/칠흑은 실제 결과(리4·컨4·생명·장신구) 아이콘·이름.
  - 금액 = 억 메소, 분배(2인 이상·블빵승리 아님)면 수익 기록 창과 같이 ÷인원. 빈 칸 = 그 아이템 기록 지움.
  - [전체 수정] = 바로 확정(저장 대기·[저장] 없이, 저장 대기 중이면 기준 상태에도 같이 넣어 [취소]로 안 사라짐) → c.drev/c.mdrev 는 이번 주 수익·수익/득템 분석·주간 기록 넘김에 쓰이므로 모든 표에 반영. 지난 주(history) 기록은 고치지 않음(지금 체크된 아이템만 대상).
- 캐릭터 정보 '월간 보스' 칸 아래 '월간 보스(검은 마법사)는 매월 1일 …' 문구 삭제.
- 테스트: 신규 **test_tracker80**(이름·로고·파비콘·탭·메보수 클릭·월간 문구·수익 창 3버튼 동작·전체 수정 창 모양/저장/분배/취소). 이름 바뀐 기대값 수정: 14·26·27·28·44·47·76. 전체 run_par.py 통과(137초).
- 스크린샷(테스트 안에서): /workspace/maple-boss-tracker/b109_{before,after}_{header,revmodal,toolbar}.png, b109_after_revall.png
- 작업 시간(KST): 시작 13:52. 코딩 약 7분(13:52~13:59 — 요청 읽기·코드·새 테스트), 테스트·검증 약 9분(관련 테스트 13:59~14:05 + 전체 병렬 14:05~14:07), 배포·확인 약 2분(14:07~14:09 KST, Cloudflare Pages 성공·라이브 제목·버튼 확인). **총 약 17분(13:52~14:09 KST), 코딩 7분 : 테스트·검증·배포 11분.** 커밋 c6cdcca.

## b108 (2026-10-14) — 🔄 옆 '새로고침 중입니다..' / '새로고침 완료! HH:mm'
- 동기화(syncAll) 시작 → 🔄 옆 회색 '새로고침 중입니다..'. 끝나면 초록 '새로고침 완료! 13:45'(KST 완료 시각, 사라지지 않고 계속 표시). 페이지 열 때 자동 동기화도 똑같이(예전엔 버튼으로 할 때만 3초 표시).
- 오류: 일부 캐릭터·계정 오류 → 주황 '일부 실패 HH:mm', 전체 실패(네트워크 등) → 빨강 '새로고침 실패 HH:mm'. 아래 오류 알림(toast)은 예전 그대로.
- 코드: src/app.js `syncLabel(st)`/`paintSyncLabel()`(renderHeaderSync 마다 다시 붙임 → 다시 그려도 유지), `syncDoneFlash()`=syncLabel('ok'). src/extra.css `.syncdone` 12px·nowrap, `.run/.part/.fail` 색, `.charh` nowrap. 다크 전용.
- 테스트: 신규 **test_tracker79**(1280x800·1920x1080·375·320: 중/완료 글자·한 줄·카드 안·안 잘림·제목 한 줄, 페이지 열 때 동기화, 일부 실패 주황+toast, 네트워크 실패 빨강). test74 기대값 '완료 HH:mm·계속 보임'으로 수정. 전체 run_par.py 통과(138초).
- 스크린샷(테스트 안에서 촬영, MBT_SHOTDIR·MBT_TAG·MBT_ROOT): /workspace/maple-boss-tracker/b108_before_*.png(변경 전 빌드), b108_after_{1280,1920,375,320}_{during,done}.png, b108_after_1280_partfail.png
- 규칙 정리: 맨 위 '봇 작업 규칙'에서 예전 6번(사용 한도량 알림 — 봇이 사용량을 볼 수 없어서) **삭제**, 뒤 번호 하나씩 당김(지금 1~10번).
- 작업 시간(KST): 시작 13:43. 코딩 약 5분(13:43~13:48, 테스트 작성 포함), 테스트·검증 약 4분(관련 테스트 13:44~13:48 겹침 + 전체 병렬 13:48~13:50), 배포·확인 약 2분(13:50~13:52, Cloudflare Pages 성공·라이브에 새 문구 확인). **총 약 9분(13:43~13:52 KST), 코딩 5분 : 테스트·검증·배포 6분.** 커밋 873c483.

## b107 (2026-10-14) — 🔄 캐릭터 새로고침(syncAll) 속도 개선
- 원인: 모든 넥슨 호출이 한 줄로 차례대로(await) + 호출마다 250ms 간격(API_DELAY_MS) → 캐릭터마다 basic·훈장(item-equipment)·스케줄러 3건 + 계정 목록. 25명이면 76건 ≈ 20초.
- 변경(src/app.js):
  - `nxRaw` 250ms 전역 간격 → `rateGate(key)`: **키별** 1.1초 안에 최대 5건 시작(넥슨 공식: 개발 단계 키 초당 5건·하루 1,000건, 서비스 단계 키 초당 500건). 다른 키(계정)는 동시에.
  - `syncAll`: 계정 목록 동시 호출, 캐릭터는 `pool(…, SYNC_CONC=6)`로 동시 처리. 순서 = 스케줄러 먼저(보스 체크) → basic → 훈장. 끝난 캐릭터부터 120ms 묶음으로 `renderChars()`(점점 채워짐).
  - 건너뛰기: 계정 목록 10분(`SYNC_LIST_TTL_MS`, 메모리 캐시라 새로고침 때는 항상 받음, ocid 없는 캐릭터 있으면 받음), basic 10분(`SYNC_BASIC_TTL_MS`, c.sync.imgAt 기준), 훈장 6시간(`SYNC_MEDAL_TTL_MS`). `syncAll({full:true})`면 전부.
  - 429/OPENAPI00007 → 예비 키 전환(nx)은 그대로.
- 측정(모의 서버, 응답 150~300ms, 개발 키 한도 그대로, 429 0건; /workspace/bench_sync.py):
  - 10명: 전 8.0초(매번) → 후 처음 6.9초 / 다시 누르면 1.4초
  - 25명: 전 19.9초(매번) → 후 처음 16.9초 / 다시 누르면 4.7초
  - 한계: 개발 단계 키는 초당 5건이라 캐릭터 N명이면 최소 약 N/5초(스케줄러만). 서비스 단계 키면 1초 안 가능하지만 rateGate는 키 종류를 몰라 5건/1.1초로 고정.
- 스크린샷: /workspace/maple-boss-tracker/b107_before_sync.png, b107_after_sync.png
- 후속(13:29 KST~): `tests/run_par.py` 병렬 테스트 추가 — 전체 테스트 직렬 약 17분 → 병렬 약 2.3분(136초, 약 7배). test_tracker68 의 '1.2~4.5초 기다림' 검사는 b106에서 기다림을 없앤 것과 안 맞아 '클릭 직후 1회 요청'으로 고침 → 이제 전체 통과. 병렬 부하로 test_tracker4가 한 번 시간 초과 → 재시도 기능 추가.
- 작업 시간: 시작 2026-10-14 12:51 KST. 코딩 약 10분(12:51~13:01 KST), 테스트·검증 약 21분(13:01~13:22 KST, 전체 회귀 테스트 2회 포함) → 코딩:테스트 ≈ 1:2. (그때는 GitHub 로그인이 없어 push 대기). 후속 13:29~13:39 KST: 코딩 약 3분, 테스트(병렬 전체 2회) 약 5분, 배포·확인 약 2분. 배포 완료 13:38 KST(24a36eb·ae0167a, Cloudflare Pages 성공, 라이브에 rateGate 확인). **총 약 48분(12:51~13:39 KST), 코딩 약 13분 : 테스트·검증·배포 약 35분 ≈ 1:2.7.** 라이브 화면: /workspace/maple-boss-tracker/b107_live_after.png.

## b105 — zosu-crystal 병합 (결정석 보스왕 = 누적 메소 순)
1. 결정석 분석 탭 '결정석 보스왕'(`bossKills`/`bossKingHtml`) 정렬: 처치 횟수 → **그 보스가 쌓아준 누적 메소(`o.meso`, bvals·파티 나눔 적용) 내림차순**. 메소가 같으면 난이도 `diffRank`(익스트림 > 하드 = 카오스 > 노말 > 이지) → 처치 횟수 많은 순 → 결정석 비싼 보스. 표 열(보스·처치 당한 횟수·쌓아준 누적 메소량)·제목 아이콘(1위 보스)은 그대로.
2. 키 삭제된 계정 제외: `bossKills` 안에서도 `visibleCharIds()`(= `charShown`: `goneAcc`(settings.goneAccs) 또는 키 없는 계정이면 숨김, 규칙 9)에 없는 캐릭터 기록을 건너뜀. totalData 의 `visHist` 와 같은 기준이라 화면 결과는 원래도 제외됐고, 이건 직접 호출 때도 보장하는 이중 확인.
3. 테스트: 신규 **test_tracker78**(포트 8886, run_all.sh 에 추가) — 메소순(5억 1회 > 3억 3회), 1억 동점 난이도 순, 키 없는 계정·goneAccs 계정 캐릭터 제외, 키 다시 넣으면 복귀. `MBT_ROOT`/`MBT_SHOT`/`MBT_NOCHECK` 로 다른 빌드 스크린샷 가능. test41 보스왕 기대값은 데이터상 메소순과 같아 그대로 통과. 전체 run_all.sh(81개 스크립트: tracker 4~78 + upcoming·feed·sunday·server) 통과, exit 0 (CHROME=/usr/bin/google-chrome).
4. 스크린샷(모의 데이터): /workspace/zosu/shots/crystal-before.png (origin/main: 스우(하드) 3회 1위) · crystal-after.png (윌(하드) 5억 1위).

## 2026-10-12 b103 (zosu-ui 브랜치 병합, 7a032b3)
1. 로그인 전(서버 모드, 세션 토큰 없음) 첫 화면: 오른쪽 위 로그인 버튼(`#gBtn`) 숨김(`gdRender`: `b.hidden=SV_ON&&!svTok()`). 가운데 '캐릭터 추가'가 로그인 길. 로그인 뒤 헤더(로그아웃·관리자)는 그대로. 구글 드라이브 모드(서버 아님)는 변경 없음.
2. '+ 추가' 본계정 키 칸(`svMainRender`, placeholder 'API키 입력') 아래 작은 글씨 한 줄 `.svmapi`: 'API 발급 : https://openapi.nexon.com/ko/my-application/create-app/' (새 탭, rel=noopener). URL = NEXON Open API 사이트 메뉴 '마이 페이지 > 애플리케이션 등록' 링크(로그인 필요 → 넥슨 로그인 후 그 페이지로 돌아옴).
3. '수익을 기록할까요?'(`askRev`) [기록하기] 옆 [취소하기](`.rvcancel`): 이 창을 띄운 아이템 선택을 되돌림 — 획득·블빵/분배 표시·반지/칠흑 결과·수익 기록 삭제(changeDrop 취소와 같은 정리), 축하 없음, 다른 변경이 없으면 [취소]/[저장] 대기(pend)도 해제. [아니오]/Esc 는 예전처럼 기록 없이 축하.
4. 테스트: 신규 test_tracker75(1·2), test_tracker76(3: 1인·분배·반지·칠흑), test47 레이아웃 검사(기록하기+취소하기 묶음 가운데) 수정.

## 2026-10-12 b100 (zosu-sort 브랜치 병합, a6bbe7b)
1. '내가 가지지 못한 아이템 목록'(`missingItems`): 보스 순서가 아이템 순서보다 먼저. 줄의 대표 보스(결정석 가장 싼 보스·난이도 = list[0])의 BOSSES 순 → 같은 보스면 난이도(익스트림>하드=카오스>노말>이지) → 아이템 우선순위. 다른 보스+아이템 목록(itemsInline byBoss, 보스 별 누적 획득 아이템)은 원래 보스 먼저라 그대로.
2. Drive/서버 동기화 자동 병합(merged) 후 화면 아래 알림 없앰(불러오기 pulled 알림은 유지).
3. 🔄 동기화 성공 알림(toast '동기화 완료 — …') 없앰 → 버튼 옆 초록 '새로고침 완료!'(`#syncDone`, 3초 뒤 사라짐). 실패·일부 실패 알림은 유지.
4. 테스트: test41 정렬 검사 변경, 신규 test_tracker74(동기화 표시; 브랜치에선 73이었으나 b99 test73과 겹쳐 74로 변경).

## 2026-10-12 b71 (캐릭터 추가 창: 처음 등록 칸 = 'API키 입력' + 등록만)
(src 수정→build→테스트→main 일반 push. Worker 변경 없음. HANDOFF 기록은 항상.)
1. 로그인 전 '+ 추가' 창의 본계정 등록 칸(`#svMainSec`, `svMainRender`)을 **API 키 입력 하나(placeholder 정확히 'API키 입력') + [등록] 버튼**만으로. 삭제: '🔑 본계정 API 키 등록' 제목, '본계정' 이름 칸, '키 발급: openapi.nexon.com …' 안내 줄. 창 제목 '캐릭터 추가'는 유지.
2. 오류·'이미 등록된 부계정 API입니다.'·만료 안내는 생길 때만 입력 아래 줄(`#svMainSt`, 평소 hidden). 승인 대기 화면(b68)은 그대로.
3. `Data based on NEXON Open API` 는 등록 칸 밖 창 아래(`#svMainAttr.svmattrib`) + 페이지 꼬리말에 그대로.
4. 테스트: test50 에 b71 검사(칸 글자 = '등록'뿐, placeholder, 보이는 컨트롤 = 입력·버튼), test24 문구 검사 수정, 표기 선택자 `.addm .svmattrib`(50·52). 23·24·29·46·50~53 통과.
5. 규칙 7 사진(라이브, 변경 전/후): /workspace/maple-boss-tracker/oct12i_b71_before_modal.png · oct12i_b71_after_modal.png (전체 화면: oct12i_b71_before_page.png · oct12i_b71_after_page.png).

## 2026-10-12 b70 (소식 카드: 7일 지난 글은 N·숫자 없음)
(src 수정→build→테스트→main 일반 push. Worker 변경 없음. HANDOFF 기록은 항상.)
1. 왼쪽 아래 소식 카드(사료감지/패치내역/테섭/마빡도로시): 글의 올린 날짜(`date`, KST)가 **지금보다 7일 넘게 지난** 글은 안 읽었어도 `N` 표시 없음, 탭 숫자(`.fcnt`)에도 안 셈. 7일 이내 글은 그대로(읽기 전까지 N, 읽음은 서버 동기화). `src/app.js`: `FEED_NEW_DAYS=7`, `feedTime(x)` = date → 없으면 `seen`(처음 수집 시각) → 둘 다 없으면 날짜 모름 = 예전처럼 N, `feedFresh`, `feedIsNew`(N·탭 숫자 공통). 렌더할 때마다 다시 계산 — feedLoad 가 5분마다·탭으로 돌아올 때 다시 그리므로 열어 둔 채로 7일이 지나면 그때 사라짐. 다른 '안 읽은 글 합계'는 없음(탭 숫자뿐).
2. 수집기 `scripts/update_feed.py`: 날짜 없는 글에 처음 수집한 시각 `seen`(ISO, KST) 기록(이미 있으면 유지), 기록하면 feed.json 저장. 지금 feed.json 의 글은 모두 날짜가 있음.
3. 테스트: 신규 **test_tracker54**(1일·7일-3분·날짜 없음·seen 2일 = N / 8일·seen 10일 = N 없음 / 탭 숫자 / 7일 이내는 클릭해야 사라짐 / 열어 둔 채 시간 지나면 다음 렌더에서 사라짐). 46·50·feed_* 통과(15 는 예전부터 실패하던 배치 검사).
5. 상시 규칙 7번(작업 끝나면 테스트 결과 사진 자동 전송) 추가. b70 변경 전/후(라이브 feed.json, 변경 전 = 이전 커밋 58d1614 의 index.html 을 라이브 주소로 띄움): 탭 숫자 사료감지1·패치내역3·테섭2·마빡도로시1 → 사료감지1·패치내역1·테섭·마빡도로시. 사진 /workspace/maple-boss-tracker/oct12h_b70_before_patch.png · oct12h_b70_after_patch.png · oct12h_b70_before_test.png · oct12h_b70_after_test.png.
4. 라이브 확인(13:2x KST, 처음 온 브라우저): 사료감지 1(10/8 글, 3.8일 → N) · 패치내역 1(10/8 만 N, 10/2·9/22 N 없음) · 테섭 0(9/10 글 2개 N 없음) · 마빡도로시 0(9/30 N 없음). 예전엔 이 4개도 N·숫자에 들어갔음. 스크린샷 /workspace/maple-boss-tracker/oct12h_live_feed.png.

## 2026-10-12 b69 (로그아웃 = 이 PC 완전 초기화 — 공용 PC/PC방)
(src 수정→build→테스트→main 일반 push. Worker 변경 없음. HANDOFF 기록은 항상.)
문제: PC방에서 ☁ 메뉴 → 로그아웃 뒤에도(새로고침해도) 캐릭터·데이터가 보임. 원인 후보: ① 로그아웃 뒤 늦게 도착한 서버 응답·다른 탭의 save() 가 localStorage 를 다시 씀(로컬 재현에서 로그아웃 직후 svSubSig 가 다시 생김), ② 시작할 때 세션 확인 없이 localStorage(mapleBossTracker.v1)를 그대로 읽음(예전 b62 규칙: 세션 만료돼도 이 PC 데이터 유지).
1. **로그아웃(서버 모드, `gdLogout`)**: ① 세션이 살아 있으면 남은 변경 먼저 서버로 — 저장 안 한 변경(pend·자동 저장 대기)은 `gdPush`, 키 변경은 `svSyncSubKeys`, 읽음은 `svSeenFlush` ② `POST /api/logout`(서버 세션 삭제) ③ `svWipeAll()`: localStorage·sessionStorage 의 `mapleBossTracker.*` 전부 삭제(데이터·키·금고 표시·소식 읽음·승인 대기 키·관리자 표시·캐시 등; 남기는 것은 테스트용 `syncApi` 뿐) + 메모리 상태 처음으로 + `svGen`+1(그 전에 시작한 서버 요청 결과는 svFetch 가 버림) + 다른 탭에 알림(`mapleBossTracker.svLogout` storage 이벤트 → 다른 탭 새로고침). IndexedDB·Cache Storage·쿠키는 이 앱이 쓰지 않음. 서버 데이터는 안 지움.
2. **세션 없음/무효**: 시작할 때 서버 모드인데 토큰이 없고 이 PC 에 개인 데이터(캐릭터·계정·기록·svUser/svmeta/svbase/svVault/svSubSig/svAdmin/guild/sched)가 있으면 지움(승인 대기 요청만 유지; 다른 탭에 알리지 않음 — 탭끼리 새로고침 반복 방지). 서버가 401(세션 만료·무효)이나 403(차단·거절)을 주면 바로 `svWipeAll` + '다시 로그인' 안내. **b62 의 '세션 만료돼도 이 PC 데이터 유지·다시 로그인하면 3-way 병합'은 폐지**(세션이 없으면 저장 못 한 변경은 버려짐 — 서버 데이터는 그대로).
3. 로그인 전에 이 페이지에서 직접 만든 데이터를 로그인 때 올릴지 묻는 흐름은 그대로(새로고침하면 지워짐).
4. 테스트: 신규 **test_tracker53**(로그아웃 직전 변경 서버 저장 → 예전 토큰 401 → 메모리·localStorage·sessionStorage 비움 → 다른 탭도 빈 상태 → 새로고침해도 빈 화면·+ 추가는 본계정 키만 → 세션 없는 남은 데이터 시작 때 삭제 → 무효 세션 + 로컬 데이터 → 401 → 삭제 → 본계정 키로 다시 → 데이터·부계정 키 복원). test25(로그아웃 시 변경 저장), 46(무효 세션 → 지움, 다시 로그인 → 서버에서 복원), 49(b64 초기화 기기도 세션이 없으니 전부 지움) 기대 수정. 23·24·25·46·49 는 '로그인 전 이 페이지에서 만든 데이터'를 새로고침 뒤 다시 넣는 `inject()` 도우미 사용. 전체 결과: 새·수정 테스트 전부 통과, 예전부터 실패하던 것만(8·10·16 시간 초과, 9·30 가격 꼬리말, 13·14 :8787 다른 서버, 15·27·28 예전 UI 기대).
5. 라이브 확인(12:5x KST, bossmaple.pages.dev, playwright): 가짜 세션+데이터 → 로그아웃 → 메모리·localStorage·sessionStorage 비움 → 새로고침해도 빈 화면, + 추가는 본계정 키만 / 세션 없는 남은 데이터 → 새로고침 때 삭제 / 무효 토큰+데이터 → 401 → 삭제·다시 로그인 안내. (무효 토큰 경우 401 이 오기 전 시작 동기화가 넥슨 호출 수 카운터 `callCount`(날짜·횟수만) 를 다시 쓸 수 있음 — 개인 데이터 아님.) 스크린샷 /workspace/maple-boss-tracker/oct12g_live_after_logout.png.

## 2026-10-12 b68 (가입 승인: 새 본계정 키 = 승인 대기 · 관리자 승인/거절/차단)
(src 수정→build→테스트→main 일반 push, Worker 는 `cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy`. HANDOFF 기록은 항상.)
1. **새 가입 = 승인 대기**: 처음 보는 본계정 키로 /api/login → `users` + 새 표 `approval`(status pending, 대표 캐릭터 이름·월드·레벨 = 넥슨 목록에서 레벨 가장 높은 캐릭터, 요청 시각) + `accounts`(계정 해시, 같은 키로 다시 확인할 때 찾기용)만 만들고 **세션·금고·역할·데이터 없음** → `{status:'pending', pending}`. 같은 키로 다시 → 계속 pending(새로 안 만듦). approval 행이 **없는** 사용자 = 승인됨 → b68 전부터 있던 3명 모두 그대로(관리자 포함), 강제 로그아웃 없음.
2. **화면**: 캐릭터 추가 창에 '⏳ 승인 대기 중' + 대표 캐릭터·요청 시각 + [승인 확인](같은 키로 다시 로그인 시도) / [다른 키로 등록], NEXON 표기 유지. 헤더 버튼도 '⏳ 승인 대기 중'. 키·요청 정보는 이 기기 localStorage `mapleBossTracker.svPending` 에만(서버 저장 X). 페이지 열 때 한 번 자동 확인 → 승인됐으면 바로 로그인(예전 흐름 그대로), 거절이면 빨간 '가입 요청이 거절되었습니다'.
3. **거절·차단**: 로그인 403 `rejected`/`blocked`(빨간 글), 그 사용자의 세션 즉시 삭제, 세션이 남아 있어도 auth 가 403 → 저장·읽기 불가. **데이터는 지우지 않음**(차단 해제하면 그대로). 관리자 자신은 차단 불가.
4. **관리자**: Worker secret `ADMIN_USER` = 사용자의 기존 본 데이터(캐릭터 22·rev 42)의 users.id (앞 8자리 `ef4ca70b`). 로그인하면 ☁ 메뉴에 **'👑 관리자 — 가입 승인'** → 창(#adminModal): 승인 대기(승인/거절) · 사용 중(차단, 관리자 줄은 '관리자') · 차단·거절(차단 해제/승인). 서버 `GET /api/admin/users`, `POST /api/admin/decide {user, action: approve|reject|block|unblock}` — 서버가 세션의 사용자 id 로만 확인(아니면 403 not_admin). 관리자 여부는 로그인 응답·`/api/me` 의 `admin`(localStorage `mapleBossTracker.svAdmin` 은 버튼 표시용일 뿐).
   - **관리자 바꾸기**: D1 에서 새 관리자 users.id 확인(`npx wrangler d1 execute ggoolzip-sync --remote --command "SELECT u.id, s.rev FROM users u LEFT JOIN state s ON s.user_id=u.id"`) → `cd server && npx wrangler secret put ADMIN_USER` 에 그 id 입력(배포 따로 필요 없음). secret 이 없으면 D1 meta `admin_user` 값을 씀(로컬 테스트용). 둘 다 없으면 관리자 없음 → 새 가입은 계속 대기.
5. **제한**: 가입 요청(새 데이터) **IP당 하루 5개**(b67 은 10), 전체 하루 100개(b67 은 300). 확인 버튼은 로그인 제한(IP당 30회/10분) 안에서.
6. 테스트: test_server b68 항목(관리자 없으면 첫 사용자도 대기, 기존 사용자=승인·admin 표시, 대기 응답·최소 기록, 다시 → 그대로 대기, 관리자 목록·승인·비관리자 403, 승인 뒤 저장, 차단 → 세션 끊김·로그인 403·데이터 유지, 거절, 자기 차단 불가, 차단 해제, IP당 5개), 신규 **test_tracker52**(대기 창·헤더·서버에 아무것도 저장 안 됨·새로고침 뒤 대기 유지 / 관리자 ☁ 메뉴 → 승인 → 승인 확인 → 로그인·평소 창 / 비관리자 버튼 없음 / 차단 → 세션 끊김 / 거절 → 빨간 글). 예전 테스트는 `cf_dev.Dev(..., approval=False)` 기본값이 `AUTO_APPROVE=1` 을 넘겨 승인 없이 동작(**운영 wrangler.toml 에 AUTO_APPROVE 넣지 말 것**). 12·19·23·24·25·29·46~52·test_server 통과.
7. 백업(변경 전): /workspace/backup/b68_before_20261012_120119.json (users·sessions·meta, 600). D1 스키마는 Worker 가 approval 표를 자동 생성. Worker Version fc32d5c1 (12:13 KST; ADMIN_USER secret 12:02 KST). 스크린샷 /workspace/maple-boss-tracker/oct12f_pending.png, oct12f_admin.png.

## 2026-10-12 b67 (초대 비밀번호·입장 화면 폐지 → '캐릭터 추가'에서 본계정 키로 로그인 · 공개 접속 남용 방지 · 다크 전용)
(src 수정→build→테스트→main 일반 push, Worker 는 `cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy`. HANDOFF 기록은 항상.)
1. **입장 화면(#svGate)·초대 비밀번호 없음**: bossmaple.pages.dev 는 바로 대시보드(로그인 전 = 빈 화면 '캐릭터를 추가하세요'). `svGate()` 는 예전 #svGate 를 지우는 빈 함수, `svInvite`·기기 표 요청 삭제. 예전 b62·b66·친구 초대 설명은 이 항목으로 대체됨.
2. **로그인·가입 = 왼쪽 위 '캐릭터 추가'(+ 추가)**: 세션이 없으면(`svNeedMain()` = 서버 모드 && !(svTok && gdMeta.on)) 창에 **본계정 API 키 칸 + [등록] 버튼만**(`#svMainSec`, `.addm.svmain` 이 다른 `.addsec` 숨김 — 부계정·예비 키·캐릭터 목록 없음), 아래 키 받는 법 링크와 `Data based on NEXON Open API`. 등록 = 예전 입장 화면 로그인과 같음(POST /api/login: 계정 생성/복원 → 금고 v2 키·데이터·소식 읽음·세션 복원) → 성공하면 같은 창이 **지금까지의 캐릭터 추가 창**으로 바뀜. 부계정/예비 키를 넣으면 '등록 완료' 자리에 빨간 **'이미 등록된 부계정 API입니다.'**(`#svMainSt .keyrej`, #ff5a5a), 잘못된 키는 넥슨 오류 문구 빨간 글. 창을 닫았다 열면 지워짐. ☁ 헤더 '☁ 로그인'·401(만료) 때도 이 창. 로그아웃은 ☁ 메뉴 그대로 → 다시 이 상태. github.io(드라이브 모드)는 변화 없음.
3. **서버(Worker, health v:'b67')**: 세션 생성에 SITE_PASS 불필요(`checkDevice` 삭제, device 값 무시, /api/invite 는 예전 캐시 클라이언트용으로 남김). 남용 방지(D1 `rate` 고정 창, IP 는 해시): 로그인 **IP당 30회/10분**, 새 사용자 생성 **IP당 10명/일 + 전체 300명/일**, 모든 API **IP당 읽기 300/분·쓰기 120/분**(PC방 공유 IP 고려, 기존 세션별 읽기 90/분·저장 20/분, 사용자별 저장 40/분, keycheck 30/10분은 그대로). 크기: 데이터 **사용자당 최대 512KB**(넘으면 413 '최대 512KB, 지금 NKB'; 현재 사용자 데이터 ≈54KB), 요청 본문 Content-Length 로 먼저 거절(state 576KB, 그 외 64KB), 기록(history) **10개** 유지, 데이터당 넥슨 계정 **40개**(link/subkeys). EPOCH_KEY 그대로 → **기존 세션 강제 로그아웃 없음**, 사용자·데이터 그대로. Worker Version af44c079 (11:38 KST 배포, health v:b67, 배포 뒤 D1 개수 배포 전과 같음·기존 세션 1개 그대로).
4. **다크 전용** *(기록 — b179·b182 에서 사용자 요청으로 라이트 모드와 헤더 #themeBtn 이 다시 생겨 대체됨)*: 오른쪽 위 라이트/다크 버튼(#themeBtn) 삭제, `applyTheme()` 은 항상 dark, build.py 가 `<html data-theme="dark">` 로 출력, 저장된 `S.theme` 은 load 때 지움(prefers-color-scheme 무시). 라이트 전용 CSS(`[data-theme=light] .expbar>i`, `html[data-theme="light"] #svGate…`) 삭제. style_v1.css 의 :root 기본 변수와 `html:not(.dark)` 규칙은 다크에서도 쓰여 남김. 예전 섹션의 '라이트' 색 설명은 이제 무시.
5. 테스트: test_server(초대 없이 로그인·device 무시, 530KB→413·500KB 저장, 64KB 넘는 본문 413, 새 사용자 11번째 429·기존 사용자 로그인 됨, IP 쓰기 121번째 429), test23·24·25·29·46·49(입장 화면 → 본계정 키 창 흐름), test50(첫 화면·다크 전용 이전·본계정 키 창·모바일·github.io), 신규 **test_tracker51**(처음 온 사람 → 본계정 키만 → 잘못된 키 → 등록 → 일반 창 → 부계정 키 추가 → 로그아웃 → 부계정 키로 로그인 시 빨간 글 → 새 PC 본계정 키로 데이터·키 복원), 12·14·19·47·48 테마 버튼 기대 제거. 전체(run_all.sh) 결과: 새·수정 테스트 전부 통과. 예전부터 실패(이번과 무관, HEAD 에서도 같음): 8·10·16(시간 초과), 9·30(가격 꼬리말 문구), 13·14(박스에 떠 있는 다른 :8787 서버(/workspace/maple-boss-tracker)를 읽음 — 예전 index)·15(예전 UI 기대), 27(아바타), 28(제목 이름).
6. D1 백업(변경 전): /workspace/backup/b67_before_20261012_112957.json (600). D1 스키마 변경 없음. 스크린샷 /workspace/maple-boss-tracker/oct12e_landing.png, oct12e_mainkey_modal.png, oct12e_mainkey_modal_mobile.png.

### b67-secrets (기록만, 코드 변경 없음)
- 2026-10-12 11:31 KST 저장소 Actions secrets 를 메이플 봇이 교체: `NEXON_API_KEY` = 사용자의 새 NEXON Open API **SERVICE 등급** 키(500/s, 2,000만/일), `NEXON_API_KEY2` = 사용자의 예비 **개발 등급** 키. 예전 키 삭제. update-feed 워크플로가 새 키로 성공. 박스 환경 사본: `NEXON_SERVICE_KEY`, `NEXON_BACKUP_KEY`. 코드 변경 불필요.

## 2026-10-12 b64 (등록된 API 키 전체 초기화 · 키 다시 추가 시 예전 계정 칸에 재연결 · 다른 데이터 키 추가 차단)
(src 수정→build→테스트→main 일반 push, Worker 는 `cd server && PATH=~/.n22/bin:$PATH npx wrangler deploy`. HANDOFF 기록은 항상.)
배경: b62 Worker 배포(10:35) 뒤 사용자가 집 PC(키 전부 있음)보다 먼저 PC방에서 대표 키로 로그인 → 금고 v2 가 부계정 0개 상태로 만들어짐(원격 D1 확인: keyvault2 1행, keyreg 0행, acct_role main 4행). 사용자가 '캐릭터 추가 창의 API 키(대표·부계정·예비) 전부 초기화 후 PC방에서 다시 등록'을 요청·확인.
1. **서버(원격 D1) 초기화 — 2026-10-12 10:47 KST**: 사용자 ef4ca70b… 의 `keyvault2`(1행) 삭제, `keyvault`·`keyreg`(이미 0행). `acct_role`(main 4행)·`accounts`(넥슨 계정 연결 9행)·state·state_history·seen·sessions·devices 는 **그대로**.
   - 백업(박스, chmod 600, 내용 출력 안 함): `/workspace/backup/keys_reset_20261012_104640.json`(keyvault2·acct_role·accounts 행) · `/workspace/backup/state_before_b64_20261012.json`(state rev 42 전체, 키 없음).
   - 전/후 행 수 동일: users 3 · accounts 29 · state 3 · state_history 15 · seen 0 · sessions 1 · devices 1 · acct_role 4 · state rev/size/캐릭터 = 42/54192/22. 바뀐 것: keyvault2 1→0.
   - 주의(기록): 첫 DELETE 문의 하위 질의가 잘못 쓰여(users 표에 user_id 열 없음 → 바깥 열로 해석) 사실상 keyvault2 **전체** 삭제 조건이었으나, keyvault2 는 원래 이 사용자 1행뿐이라 결과는 같음. keyvault·keyreg 는 0행이었음.
2. **기기별 키 초기화 (클라이언트, `KEY_RESET='b64-2026-10-12'`, localStorage `mapleBossTracker.keyReset`)**: 서버 모드에서 이 버전을 기기마다 처음 열 때 한 번 — `settings.accounts[].key` 를 '' 로, `bk`·`bkLabel`·`status` 삭제, `svSubSig`·`svVault`·`svKeyErr` 삭제, 키가 있던 기기는 `svToken` 도 삭제(→ 입장 화면, 대표 키로 다시 로그인; svUser·기준(base)은 유지라 저장 안 한 변경도 3-way 병합). 계정 칸(id·이름·ah·main), 캐릭터·accId·보스·수익·기록·소식 읽음은 안 건드림. 다시 전원 초기화 = KEY_RESET 값 바꿔 배포(+ 서버 금고 삭제). 서버 state 에는 원래 키가 없어서 병합으로 키가 돌아오지 않음(key/bk 는 GD_LOCAL 경로).
   - 기존 서버 모드 테스트(23·24·25·29·46)는 미리 넣는 localStorage 에 keyReset 표시를 추가(안 그러면 키가 지워짐).
3. **키 다시 추가 → 예전 칸에 재연결** (`keyRelink(a,all)`, `openImport` 안): '+ API 키 추가'로 넣은 키의 캐릭터 목록(ocid)이 '키 없음' 칸에 연결된 캐릭터와 겹치면 그 칸에 키(·예비 키·ah)를 넣고 새 칸은 지움 → 캐릭터 accId·계정 이름 그대로, 중복 칸 없음. 대표 키는 로그인 때 ah 로 본계정 칸에 들어감(기존). 금고 복원(`svAfterLogin`)은 ah 가 없는 예전 칸이면 **이름(label)** 으로도 짝지음(실데이터의 부계정 칸 3개는 ah 가 없었음).
4. **다른 데이터에 묶인 키 추가 차단**: Worker `POST /api/keycheck {key}`(인증, 세션당 30회/10분, 저장 없음) — keyreg 에 다른 사용자 키로 있거나, 그 넥슨 계정이 **캐릭터가 있는** 다른 데이터에 연결돼 있으면 409 `sub_key` '이미 등록된 부계정 API입니다.'(빈 데이터는 /api/subkeys 가 옮기므로 통과). 클라이언트 `addAccount()`(이제 async)·`bkAdd()` 가 저장 전에 `svKeyCheck()` → 거부면 키를 저장하지 않고 키 목록 아래 `#accRej` 줄에 '등록 완료' 자리 대신 빨간 글(#ff5a5a, 600, .9rem = 입장 화면 경고와 같은 모양)만, 예비 키는 bkerr 빨간 글. 창 닫으면 사라짐. 예전 Worker(404)·넥슨 오류면 예전 흐름대로 진행. Worker 배포 Version 4776323e (10:51 KST), EPOCH_KEY 그대로라 강제 로그아웃 없음.
5. 테스트: test_server.py(b64 keycheck 4개), 신규 **test_tracker49**(초기화 1번만·키만 비움·캐릭터/연결 유지·세션 지움 / 대표 키 로그인 → 본계정 칸 / F·G 다시 추가 → 예전 a2·a3 칸 / 남의 키 → 빨간 글·저장 안 함 / 집 PC 예전 키 → 비운 뒤 대표 키로 PC방 등록분만 복원·중복 칸 없음·금고에 예전 키 안 올라감). 통과: test_server, 4, 5, 23, 24, 25, 29, 36, 46, 49. run_all.sh 에 49 추가.
6. 사용자 할 일: ① PC방 페이지 새로고침(F5) → 입장 화면 → 대표 키 로그인 ② 캐릭터 추가 창에서 부계정 키를 '+ API 키 추가'로 하나씩, 예비 키는 각 계정 줄의 예비 칸에 등록(2초 뒤 서버 금고에 보관, ☁ 메뉴에 '키 보관 실패'가 없는지 확인) ③ 집 PC: **페이지를 새로고침한 뒤**(예전 버전 탭으로 로그인하면 예전 키가 다시 금고에 올라갈 수 있음) 대표 키로 로그인 → 키가 다 돌아옴.
## 2026-10-12 b66 (NEXON Open API 표기 — 입장 화면·첫 화면) **(b67: 초대 비밀번호·입장 화면 폐지 — 지금은 캐릭터 추가 창에서 본계정 키만)**
(같은 방식: src 수정→build→테스트→`git checkout -- *.png`→`git pull --rebase`→main 일반 push. HANDOFF 기록은 항상.)
**이유**: 넥슨 Open API 서비스 단계 신청 — 모든 화면에 출처 표기.
1. **서버 모드 입장 화면**(`#svGate`, bossmaple.pages.dev): 초대 비밀번호 단계·대표 키 로그인 단계 모두 하단에 `Data based on NEXON Open API` (`.svgattrib`). 기존 `.foot` 과 같은 작은 muted·가운데. 화면 하단 고정이라 **스크롤 없이** 1280×800·모바일에서 보임. 키 안내(`details`)가 길어도 `.svgbox` 만 스크롤·표기는 밖.
2. **다크/라이트**(b67: 다크 전용, 무시): 라이트면 입장 상자·배경도 라이트 톤, 표기 색 `#8a7765`(=`--muted`). 다크는 `#9a9aa8`.
3. **github.io**(게이트 없음): 메인 `.foot` 에 이미 같은 문구 있음 + 캐릭터 0명 첫 화면(`emptyView`)에도 `.empty-attrib` 로 동일 문구(스크롤 없이 보이도록).
- 테스트: 신규 **test_tracker50**. 스크린샷 `/workspace/maple-boss-tracker/oct12d_attrib_pass.png` · `oct12d_attrib_key.png`.

## 2026-10-12 b65 (결정석 가격: 매일 19:00 KST 확인 + 마지막 확인 날짜 갱신)
(같은 방식: 최소 수정→`git pull --rebase`→main 일반 push. HANDOFF 기록은 항상. src/·server/ 키 리셋 작업과 겹치지 않게 워크플로·스크립트·HANDOFF 만.)
1. **스케줄**: `update-prices.yml` cron `17 3 * * 5`(금 12:17 KST 대비) → **`0 10 * * *`(매일 19:00 KST)**. GitHub cron 은 수분~십여 분 늦을 수 있음. `workflow_dispatch` 유지.
2. **마지막 확인**: `update_prices.py` 가 확인 성공 시 가격 동일해도 `checkedAt=오늘(KST)` 로 쓰고 커밋(b40부터 이미 매 성공마다 — 7일 하트비트 아님). 사이트 결정석 가격 카드 `(…, 마지막 확인 YYYY-MM-DD)` 가 이를 표시.
3. **피드 경로 유지**: `update_feed.py` 의 테섭/패치 새 글 → 가격 확인·`checkedAt`/`upcoming`/본섭 적용은 그대로(워크플로 미변경).
4. 확인: Actions → 결정석 가격 자동 갱신 → Run workflow → 끝나면 `prices.json` checkedAt=오늘, 라이브 카드 '마지막 확인' = 오늘.

## 2026-10-12 b63 (캐릭터 추가 모달: 키별·전체 등록 캐릭터 수)
(같은 방식: src 수정→build→테스트→`git checkout -- *.png`→`git pull --rebase`→main 일반 push. HANDOFF 기록은 항상.)
1. **캐릭터 추가(+ 추가) 모달** 키 행: 활성화된 키의 `등록 완료` 옆에 ` · N캐릭 등록 중` (N = 그 계정 `accId` 로 연결된 대시보드 캐릭터 수). 본계정·부계정·예비 키 모두 동일(예비 키는 같은 계정 수). 0도 표시(`· 0캐릭 등록 중`).
2. 모달 상단 **🔑 넥슨 API 키** 옆에 `(총 N캐릭 등록 중)` = 위 키별 수의 합. **수동 추가·키가 없는 캐릭터(`accId` 없음)는 제외.**
3. 문구 색 = 기존 `등록 완료` 초록 `#3ccf6e` (`.regok` / `.keycnt`). 다크·라이트 모두 동일. 모달 폭 640→720, 행·헤더 `nowrap` 으로 **한 줄 유지**(잘림·말줄임 없음).
4. 캐릭터 추가/삭제 시 `render()` → 모달이 열려 있으면 `renderAccList()` 재호출로 **즉시 갱신**.
- 코드: `linkedOf`·`regOkHtml` (`src/app.js`), `#accKeyTotal` (`src/body.html`), CSS b63 (`src/extra.css`).
- 테스트: 신규 **test_tracker48**(본3/부2/0·예비키 동일·수동 제외·총합·초록·한 줄·라이브 추가/삭제·라이트). test_tracker28 acc row 검사 통과(새 문구). test13 은 박스에 떠 있는 예전 :8787 서버를 읽어 실패할 수 있음(이번 변경과 무관 — 자체 포트 쓰는 48·28·36 으로 확인).
- 스크린샷: `/workspace/maple-boss-tracker/oct12c_keycount.png`.

## 2026-10-12 b62 (메소왕 1위 초상화 · 누적 수입/누적 득템 아이콘 크기·가운데 정렬 · 부계정/예비 키 복원 · 부계정 키 로그인 차단 · 강제 로그아웃 · 소식 읽음 동기화)
(같은 방식: src 수정→build→테스트→`git checkout -- *.png`→`git pull --rebase`→main 일반 push. HANDOFF 기록은 항상.)
1. **메소왕 제목 아이콘** = 현재 1위 캐릭터 초상화(`kingHtml`: `top1`, `avatar(c,'hking')` 36px). 1위 누적이 0이거나 기록이 없으면 예전 메소 아이콘.
2. **누적 수입**(결정석 분석 맨 위) · 3. **누적 득템**(득템 분석 맨 위): 두 카드의 `.stats.s3` 에 `kbig` 클래스 → 라벨 앞 아이콘(메소 주머니·보스·검마·에픽빔 1위 아이템·반지 상자·**블링크**) 전부 32×32 같은 크기, 라벨 글자는 `<span class="kt">` 로 감싸 flex `align-items:center` → 아이콘 세로 가운데(실측 차이 0px). CSS `src/extra.css` 끝 b62 블록. 보스 탭 정보 칸(.stats.s3, kbig 없음)은 그대로.
   - 테스트: test_tracker44 에 b62 검사(32px·가운데 ±1px·메소왕 초상화·기록 없으면 메소 아이콘). 스크린샷 /workspace/maple-boss-tracker/before_*.png → oct12b_total_top.png · oct12b_loot_top.png · oct12b_mesoking.png.
4. **PC방에서 대표 키로 로그인했더니 부계정 키가 없던 문제** — 로그인 구조(정리, **b67 에서 ① 폐지·입장 화면 없음 → 캐릭터 추가 창 본계정 키**): bossmaple.pages.dev = 서버 모드. 입장 화면 ① **초대 비밀번호**(기기당 1번, POST /api/invite → localStorage `mapleBossTracker.svDevice`) ② **대표 키**(넥슨 API 키, POST /api/login → 세션 `mapleBossTracker.svToken`). 사용자가 말하는 '비밀번호' = 초대 비밀번호. 데이터(S)는 서버 state 에 키 없이, 키는 **금고**(D1, 암호문)에만.
   - 원인(코드로 확인한 것, 원격 D1 은 자격 증명이 없어 직접 확인 못 함):
     a) 금고(v1)가 **대표 키 문자열 그대로**로 암호화 → 대표 계정의 다른 키(예비 키·재발급 키·계정 2개짜리 키)로 로그인하면 'locked' → 부계정 키 0개. 그 기기에서 키를 하나라도 추가하고 저장하면 금고를 그 작은 목록으로 **덮어씀**.
     b) 키는 내용 비교(contentSig)에서 빠져 있어 **키만 추가하면 저장 대상이 아님** → 금고 업로드(svSyncSubKeys)는 다른 변경으로 [저장]을 눌렀을 때만 실행. 그 전에 다른 PC 로 가면 키 없음.
     c) 금고 업로드가 실패(넥슨 429, 예비 키 불일치, 그 부계정이 예전에 따로 로그인해 다른 데이터에 묶임 linked_elsewhere 등)해도 **'올림' 표시(svSubSig)를 해 버려 다시 시도 안 함**(토스트 한 번뿐).
     d) 로그인 때 금고가 열리기만 하면 이 PC 키와 같다고 보고 '올림' 표시 → 이 PC 에만 있던 키가 영영 안 올라감.
   - 수정: 서버 **금고 v2** (`keyvault2`, 키 = HKDF(ID_PEPPER + 대표 넥슨 계정 account_id) — account_id 원본은 저장 안 함, 넥슨이 그 계정 키에만 알려 줌 → 대표 계정의 어떤 키로도 열림; v1 은 대표 키 로그인 때 자동 이전) · 키만 바뀌어도 2초 뒤 금고 보관(`save()`→`svKeysSoon`, b62 로그인한 기기만) · 실패하면 '올림' 표시 안 함 + ☁ 메뉴에 '⚠ 키 보관 실패' (`mapleBossTracker.svKeyErr`) · 로그인 때 이 PC 키가 금고에 다 있을 때만 '올림' 표시, 아니면 합친 전체를 다시 올림 · 금고를 못 연 기기(`mapleBossTracker.svVault`='locked')는 금고를 덮어쓰지 않음 · 예비 키 이름(bkLabel)도 금고에 · 부계정이 예전에 따로 로그인해 생긴 **빈** 데이터(캐릭터 0명)에 묶여 있으면 옮김(캐릭터가 있으면 409 유지).
5. **부계정/예비 키로 로그인 차단**: 서버 `keyreg`(sha256(ID_PEPPER:key:키) → user, 종류 sub|bk — 키 원본 없음) + `acct_role`(계정 해시 → main|sub). 로그인 때 키 해시가 등록부에 있거나, 그 넥슨 계정이 부계정 역할이고 대표 역할 계정이 없으면 403 `sub_key` → 입장 화면 빨간 글 **'이미 등록된 부계정 API입니다.'**(예비 키도 같은 문구 — **대표 계정의 예비 키도 차단**, 사용자 요청대로). 등록부는 부계정 키 저장 때와 대표 키 로그인(금고 열림) 때 다시 씀. /api/link 로 연결한 계정 = sub. 부계정 목록에서 빼도 그 계정은 sub 로 남음(데이터에 연결돼 있으므로).
6. **강제 로그아웃**: **(b67: 초대 비밀번호·입장 화면 폐지 — 지금은 캐릭터 추가 창에서 본계정 키만)** 새 Worker 첫 요청 시각 = D1 meta `auth_epoch_b62` → 그 이전 세션·**기기 표(초대 비밀번호)** 무효 + 한 번 삭제 → 모든 PC 가 초대 비밀번호 + 대표 키 다시 입력. state·history·금고는 안 건드림. 클라이언트: 401 이면 입장 화면 + '로그인이 만료되었어요…' (이 PC 데이터·키는 지우지 않음) **(b69: 폐지 — 이제 401 이면 이 PC 데이터 전부 지움)**, 같은 사용자로 다시 로그인하면 기준(base·rev) 유지 → 저장 안 한 변경도 묻지 않고 3-way 병합. 다시 전원 로그아웃 = worker.js `EPOCH_KEY` 이름 바꿔 배포.
7. **소식 읽음 동기화**(추가 요청): 서버 `seen` 표 + `GET/PUT /api/seen`(합집합, 최근 1500개). 로그인·페이지 열 때 서버 읽음과 합치고(이 PC 에만 있던 것도 올림), 글 클릭하면 1.5초 모아 PUT. 서버 모드만(github.io 드라이브 모드는 예전처럼 브라우저별). 예전 Worker 면 404 → 조용히 건너뜀.
   - **배포 상태(2026-10-12)**: 사이트(클라이언트)는 push 로 배포됨 — 예전 Worker 와도 동작(새 기능만 비활성). **Worker 는 배포 못 함**: 박스에 wrangler 로그인·Cloudflare 토큰·ID_PEPPER/SITE_PASS 사본(/home/box/.config/ggoolzip/)이 없음(박스 초기화로 보임). 저장소 secret CLOUDFLARE_API_TOKEN 은 Pages 전용이라 쓰지 않음. → 4(서버 부분)·5·6·7 은 **Worker 배포 순간 적용**되고 6(전원 로그아웃)도 그때 자동으로 일어남. 배포: `cd server && npm install && npx wrangler login && npx wrangler deploy` (Node 22). D1 schema 실행 불필요. 배포 후 할 일: 키가 다 있는 PC(집 PC)에서 초대 비밀번호+대표 키로 다시 로그인 → 그 PC 의 키 전체가 금고 v2 로 올라감 → 다른 PC 는 대표 키만으로 전부 복원.
   - 테스트: test_server.py(b62 항목: 부계정/예비/연결 계정 로그인 403, 재발급·다른 키로 금고 v2 열림, v1→v2 이전, 빈 데이터 옮김/캐릭터 있으면 409, 읽음 합집합, 기준 시각 이전 세션 401·기기 표 need_invite·데이터 그대로; 테스트 도우미 tests/v1seal.mjs), 신규 **test_tracker46**(A: 키만 추가 → 금고·등록부, 읽음 저장 / 새 PC B: 대표 키 → 키 5개·예비 이름·데이터·N 없음 / 새 PC C: 부계정·예비 키 → 빨간 글 / A 예전 세션 → 입장 화면, 이 PC 데이터 유지 → 비밀번호부터 다시 → 저장 안 한 변경 유지·서버 반영 / 새 PC D: 전부 복원), test_tracker24 금고 표 이름 수정. 박스에 Node 22 를 /home/box/.local/node22 에 다시 설치함(wrangler dev 테스트용). 스크린샷 /workspace/maple-boss-tracker/oct12b_subkey_warn.png.
8. **'수익을 기록할까요?' 창** (1~7 push 뒤 추가 요청): 득템 축하 **바로 전**마다 `askRev()` → `#revModal`. 제목 앞 아이템 아이콘(반지 결과·칠흑 장신구·연마석은 고른 결과 아이콘) + '수익을 기록할까요?', 그 아래 작은 안내 문구 **'이 아이템의 경매장 최저가 시세를 적어주세요.'**(`#rvGuide`, 사용자가 매번 직접 입력), 분배면 'N인 분배 · 입력한 금액 ÷ N'. 몸통 = 왼쪽 [숫자 입력][억 메소] 한 줄 + 아래 가운데 주황(#ff8a1f) '기록하기', 오른쪽 '아니오'. 아니오·Esc·바깥 클릭 = 기록 없이 축하. Enter = 기록하기. 빈 값/0 → '금액(억 메소)을 넣어 주세요'.
   - 창 안 뜸: 반지 상자 꽝(x), 블빵패배(l) — 축하도 없으므로.
   - 저장: `c.drev`(주간)/`c.mdrev`(월간)[보스|아이템 키] = `{m: 억×1e8 ÷ 나눔수(반올림), a: 입력한 억, p: 나눔수, i: 아이템/결과 키}` — 획득 기록(보스·아이템당 기간 1번)마다 하나. 나눔수 = 파티>1 이고 블빵승리(w)·꽝(n)이 아니면 파티 인원(분배·반지 상자), 1인·블빵승리 = 1. 획득 취소 → 그 기록도 삭제, 주간/월간 초기화 때 삭제, [취소](pend) 되돌림 포함. S 안에 있으므로 서버 state·드라이브로 동기화(키 아님). 주간/월간 기록(history perChar.revs)으로 넘어감.
   - 이번 주 수익(`revPanel` → `itemsInline` opts.revs): 기록한 아이템 줄 바로 아래 금액 `.dlrev` — 1pt 작게(`calc(1em - 1pt)`), 핫핑크 #ff4fa3.
   - 득템 분석 탭: `#lootTop` 바로 아래 **'아이템 판매 수익'** 카드(`salesHtml`, `#salesCard`) — 총 판매 수익(억·메소·건수) + 아이템별 합계(`totalData().sales`, 지난 주/월 기록 + 이번 주/월).
   - 기존 테스트(7·8·11·21·27·28·31·32·37)는 드롭 클릭 흐름이 바뀌어 페이지 열 때 '아니오' 자동 클릭(MutationObserver init script)을 넣음. 신규 **test_tracker47**(1인 2.5억=250,000,000 / 2인 분배 ÷2 / 블빵승리 전부 / 취소 시 삭제 / 블빵패배·반지 꽝 창 없음 / 아니오·Esc / 분홍 1pt 작게 / 판매 수익 카드 / perChar.revs / 라이트·모바일). 스크린샷 /workspace/maple-boss-tracker/oct12b_revmodal.png(+ _light, _mobile, oct12b_revpink.png, oct12b_salescard.png).

## 2026-10-12 b61 (못 가진 아이템 목록 가로 스크롤 제거 · 낮은 창에서 카드 잘림)
(같은 방식: src 수정→build→테스트→main push, gh 로그인 필요. HANDOFF 기록은 항상.)
1. **내가 가지지 못한 아이템 목록** (b53 4번 미해결 해결): 가로 스크롤 래퍼 제거(`.misswrap` overflow-x:hidden). 표 칸 = 보스 목록(`td.missb` 안 `.missbl` flex-wrap, 남는 폭 전부) · 아이콘(`td.missi`) · 이름(`td.missn`, 항상 한 줄, width 1%). 구분점 '·' 은 `.missbn::after`.
   `fitMiss()` 는 **줄마다 따로**: 13px 한 줄 → 안 들어가면 그 줄만 0.5px씩(최소 10.5px) → 그래도 안 되면 그 줄 보스 아이콘 생략(`.noico`) 후 13px부터 다시(최소 10px) → 그래도 안 되면 11px 로 **보스 묶음(이름+난이도) 단위 줄바꿈**(묶음 안·아이템 이름은 절대 안 끊김). 예전엔 표 전체 글자를 9px 까지 줄이고도 스크롤됐음.
   - 실측(테스트 데이터, 보스 8개 묶인 줄): 1920/1600 = 전부 한 줄(긴 줄만 12px), 1366·1280 = 8보스 줄 1개만 2줄(아이콘 생략 11px), 1100~1000 = 6·8보스 줄 2~3줄. 1000~1366px 에서 8보스 줄을 10px 이상으로 한 줄에 넣는 건 폭이 물리적으로 부족(9px 로도 1280 에서 241px 초과)해서 보스 칸 안 줄바꿈으로 처리 — 가로 스크롤·잘림은 없음.
   - 모바일(≤760px): 행 = 위 [아이콘 이름] / 아래 보스 목록 전체 폭(grid), 잘림 없음.
   - 테스트: 신규 test_tracker45 (1920~320px 모든 쪽: 가로 넘침 0, 이름·보스 묶음 한 줄, 글자 ≥10px, 1600 이상은 줄바꿈 0). 스크린샷 /workspace/maple-boss-tracker/oct12_before_*.png · oct12_after_*.png.
2. **낮은 창에서 아래 카드 잘림** (1366x650·1280x720·1024x700·1280x560 등):
   - 원인: 왼쪽 사이드바 `.side-sticky` 는 sticky 이고, `feedFit()` 이 남은 높이가 모자라면 **썬데이 카드를 display:none** 으로 숨겼음(캐릭터가 많거나 창이 낮으면 1920x1080 에서도 숨김). 오른쪽 `.rcol` 은 sticky + 높이 100vh−172px 고정이라 수익 패널·결정석 가격 목록이 작은 칸 안에서만 스크롤됨.
   - 왼쪽: `feedFit()` 이 `h-gap < 소식 최소 + SUN_MIN(140)` 이면 사이드바에 `.side-flow`(position:static) → 소식 카드 `FEED_ROW*FEED_FLOW_ROWS(5)+70`px, 썬데이 `SUN_FLOW_H`(320px) 고정, 썬데이 안 숨김 → 페이지가 길어지고 스크롤로 전부 보임. 공간이 충분하면 예전 그대로(sticky, 남은 높이 1:2 로 나눔, 페이지 안 길어짐, 쪽 번호 유지).
   - 오른쪽: `@media(min-width:1181px) and (max-height:759px)` 에서 `.rcol` 일반 흐름(static, 높이 자동), 수익 패널·가격 카드 높이 제한 없음, 가격 목록 `.pc-list` 만 최대 440px(그 안 스크롤). 760px 이상 높이는 예전 그대로. (≤1180px 폭은 원래부터 일반 흐름)
   - 테스트: test_tracker45 (2) — 캐릭터 8명/1명 × 4개 크기 × 4개 탭: 소식·썬데이(·보스 탭 수익/가격/초기화) 카드가 숨김 없이 스크롤해서 화면 안에 완전히 보이고 안쪽 잘림 없음; 1920x1080·1280x800(1명)은 sticky·페이지 안 길어짐. 예전 코드에서 35개 실패 확인. test_tracker16 의 '낮은 창 = 썬데이 숨김' 기대값을 새 동작으로 수정(이 테스트는 원래 타임아웃으로 거기까지 못 감).
   - 스크린샷: /workspace/maple-boss-tracker/oct12_before_side_*_bottom.png → oct12_after_side_*_bottom.png (맨 아래로 스크롤한 보스 현황).
- 전체 테스트(run_all.sh) 2026-10-12: 새 실패 없음. 이번 변경 전 HEAD 에서도 실패하던 것: test_tracker8·10·16(타임아웃), 9·30(푸터 문구), 13·14·15(예전 UI 기대값). test16 은 타임아웃 때문에 낮은 창 검사까지 못 감.

## 2026-10-12 b62-배포 (Worker 배포 완료)
- 2026-10-12 10:35 KST 메이플 봇이 Worker `ggoolzip-sync` 배포 완료(Version 82680d9f). 사용자가 박스 브라우저에서 Cloudflare(980330k@naver.com) 로그인 → wrangler OAuth. wrangler login 의 콜백이 오래된 탭 요청(state 불일치)으로 계속 실패해서, 같은 client_id·PKCE 로 직접 받는 스크립트(/tmp/cfl/login.mjs)로 토큰을 받아 ~/.config/.wrangler/config/default.toml 에 저장함. Node 22 는 ~/.n22/bin.
- 기존 secret(ID_PEPPER, SITE_PASS_HASH)은 Cloudflare 에 그대로 남아 있어 재설정 불필요. D1 schema 실행 안 함.
- 이 배포로 b62 의 4(서버 부분)·5·6·7 이 켜졌고, 6(전원 로그아웃)이 새 Worker 첫 요청 때 자동으로 일어남(데이터 삭제 없음).
- 사용자 할 일: **(b67: 초대 비밀번호·입장 화면 폐지 — 지금은 캐릭터 추가 창에서 본계정 키만)** 부계정 키가 다 있는 PC 에서 초대 비밀번호 + 본계정 키로 다시 로그인 → 전체 키가 서버 금고로 올라감.

## 2026-10-11 b53 (사용자 요청 10개 일괄) — 다음 봇 인수인계
작업 전 `gh auth status` 로 GitHub 로그인(ggoolzip-wq) 확인 필요. 로그인이 없으면 사용자에게 `gh auth login`(기기 코드 승인)을 부탁할 것. 수정은 `src/` 만, `python3 tools/build.py` 후 `git pull --rebase` → 일반 push(강제 push 금지).
1. **반짝이 가루** (`src/extra.css` `.spk`): 예전 ✦ 두 개 → `.spk::before/::after` 두 겹의 아주 작은 radial-gradient 점들이 글자 전체 위에서 어긋난 주기(`spkd1` 1.1s, `spkd2` 1.4s, steps)로 깜빡·위치 이동. 모션 줄이기면 정지. 1~3위 이름(`.spk`)에 적용.
2. **아이템 순위** (`itemPri()`): 광휘 1 · **익셉셔널 해머(set '해머')·창세의 뱃지 1.5** · 신념 연마석·칠흑 전부(**루즈 컨트롤 머신 마크·커맨더 포스 이어링도 이제 다른 칠흑과 같은 2**) · 이하 그대로. 해석: 사용자 문장이 모호했음(커포·루컨마를 1.5로 올린다는 뜻일 수도 있음) → '해머·창세=1.5, 루컨마·커포=칠흑과 동급(2)'로 해석.
3. **녹옥 반지 상자**: `RING_OFF`(app.js) — `dropsFor`에서 제외, `dropsOff`(회색 칩 .drop.off, 클릭 불가)에 포함 → 못 가진 아이템 목록에서도 사라짐. ITEMS·예전 기록은 그대로.
4. **못 가진 아이템 다중 보스**: `missingItems()` 가 아이템마다 `list`(그 아이템을 주는 모든 보스·난이도, 결정석 싼 순) 반환, `missGroups()` 가 같은 보스 난이도를 묶어 '림보 (노말)(하드)' 로 표시, 보스는 ' · ' 로 이음. 행이 길어 한 줄 유지 위해 보스가 4개 이상 묶이면 보스 아이콘 생략 + `fitMiss()` 가 글자를 13px→최소 9px 로 줄이고, 그래도 넘치면 표 래퍼 가로 스크롤(1280px 이하에선 가장 긴 행이 스크롤됨 = 미해결).
5. **3위 안일 때만 글자색** (`itemCol()` + `rankTable` 의 `o.col`, CSS `.ic-pink/.ic-purple/.ic-sky`): 광휘 세트·익셉셔널 해머 = 핫핑크(#ff4fa3), 칠흑 세트·혼돈의 칠흑 장신구 상자 = 보라(#b36bff), 연마석류·소울 에테르류 = 하늘(#5fd0ff). 적용 표: 에픽빔왕, 상자깡(전부 보라). 4위 이하·못 가진 목록은 색 없음. 창세의 뱃지(set 칠흑)는 보라, 에테르넬 등은 색 없음.
6. **보스 옆 난이도 표기** `dlvHtml(d)` = `<span class="dlv dlv-<난이도>">(노말)</span>` (색은 b55 의 `.dlv-*`). 추가한 곳: 이번 주 수익 패널 아이템 줄(`dropLine` 7번째 인자 diff, `itemsInline` opts.diffOf — `cfgDiff(c)`=현재 설정 / `tagDiff(p,c)`=기록의 '이름(난이도)' 태그), 결정석 가격 카드 줄(`priceCard` row, 예전 muted 일반 글씨 → 색 글씨), 보스 별 누적 획득 아이템(`bossLootHtml`), 반지 상자 모달 부제(innerHTML). **캐릭터 정보의 보스 드롭 표(`bossRow`·`dropsHtml`, `.pill`)는 그대로.** 12/12 덮개 '검마 격파 필요'에는 넣지 않음(test_tracker12 가 문구 정확히 검사).
7. `.dlv{font-weight:800}` — 괄호+난이도는 항상 굵게.
8. **시드링 획득 타율**: `.ringsum` 1.1rem 굵게(한 줄 nowrap), 라벨 `.rslab`(반지 상자 결과) 초록 #3fd07a, 기댓값 `.ringexp` .7rem·색 없음(inherit).
9. **블빵 카드**: `.bbtbl tr:last-child td{border-bottom:0}` 로 선 2개→1개, `.bbpart+.bbpart` margin/padding 16px (이 카드에만).
10. **주별 누적 결정석 메소** → `cumLineChart()` 라인 차트(누적 선+면+점, y축 눈금 억 단위, 이번 주 점은 주황). 예전 `weekChart()` 는 쓰이지 않지만 남겨 둠.
- **한 줄 규칙**: 난이도를 붙였다고 두 줄이 되면 안 됨 → 가격 카드는 `fitPriceCard()`(글자 축소), 못 가진 목록은 `fitMiss()`, 시드링은 nowrap. 새 표기를 넣을 땐 1920/1600/1280 에서 높이/잘림 확인.
- **테스트**: 신규 `tests/test_tracker42.py`(+ run_all.sh 에 추가). test_tracker41(반짝이·상자깡 순서·못 가진 목록 list)·test_tracker40(가격 카드 \(난이도\) 표기)는 새 동작에 맞게 기대값 수정. 기존 실패(이번 변경과 무관): test_tracker8(스우 r_red 대기), test_tracker9(card foot 문구)·test_tracker30(price foot 문구) — b45 이후 푸터 문구 변경으로 인한 예전 테스트 불일치. test_tracker29 는 `/workspace/shots` 폴더가 있어야 함. 테스트가 루트 PNG(screenshot.png 등)를 덮어쓰므로 커밋 전 `git checkout -- *.png` 할 것.
- 미해결/모호: 위 2번 해석, 4번 1280px 이하 가로 스크롤, 6번의 '모든 구간' 은 위 목록만 확인(드롭 외에 보스가 나오는 곳은 이미 난이도 표기).

## 2026-10-11 b54-후속 (반짝이 별·익스트림 주홍·득템왕 색·에픽빔 스포트라이트)
(위 b53 이후 후속, 같은 방식: src 수정→build→테스트→main push. gh 로그인 필요, git push 인증은 `gh auth setup-git`.)
1. **반짝이(.spk) 재설계**: 흰 가루가 글자를 가려서 → `::before/::after` 가 `background-color:currentColor` + 별(✦) SVG `mask-image` 3개씩(4~6px)로, 글자색(아이템 색 포함)과 같은 색, 최대 불투명도 .5/.45 로 은은하게 깜빡(`spkd1` 2.2s, `spkd2` 2.6s·지연 1s). 모션 줄이기면 정지(.3). 가독성 최우선이라 더 키우지 말 것.
2. **익스트림 색**: `.dlv-extreme` #ff6a00 → 주홍 #ff4500 (난이도 색 정의는 이 한 곳).
3. **득템왕 아이템 색**: `lootChips(m, top)` — 득템왕에서 메달(1~3위) 행만 `top=true` → 각 칩 이름 `.ln` 에 `spk` + `itemCol()` 클래스(핫핑크/보라/하늘). 4위 이하·다른 칩 목록(총 획득량 등)은 색 없음. 색 클래스 CSS 는 `.rkname` 의존을 없애 어디서나 적용.
4. **에픽빔 누적 횟수 숫자(.epgold)**: 글자 모양 안에서만 보이는 작은 흰 스포트라이트(radial-gradient 레이어, `epgs` 2.8s)가 금빛 숫자를 훑음. reduced-motion 이면 정지. (참고: 예전 `.lx.aur.epsum` 오로라 스타일은 현재 쓰이지 않음)
- 테스트: test_tracker42 에 위 4개 검사 추가.

## 2026-10-11 b55-후속 (별 반짝이 살짝 강화 · 스포트라이트)
(주의: 위 b55 순위 표 섹션과 별개인 후속 작업. 같은 방식: src 수정→build→테스트→main push, gh 로그인 필요. HANDOFF 기록은 사용자가 말 안 해도 항상 할 것.)
1. 별 반짝이(.spk) 살짝 강화: 별 6→8개(::before 4 + ::after 4), 최대 불투명도 .5/.45 → .65/.6. 글자색(currentColor) 유지, 가독성 우선이라 더 키우지 말 것.
2. **스포트라이트**(`src/extra.css` 끝, `@keyframes spl`): 글자 모양 안에서만 흰 빛이 훑음 = `background-clip:text` + `-webkit-text-fill-color:transparent`, 맨 아래 레이어 `linear-gradient(currentColor,currentColor)` 로 글자색 유지. 강도/속도는 CSS 변수 `--spa`(강도)/`--spd`(주기): 1위 `tr.rk1` 2.2s·.9, 2위 3.2s·.7, 3위 3.2s·.5, `.dlv-extreme` 3.2s·.65(자체 변수라 순위 행 안에서도 이 값). 대상: `tr.rk1~3` 안의 `.spk`(자식 요소 없는 것) · `.spk .bdn` · `.spk .dlv` (메소왕·득템왕(이름·1~3위 아이템 칩)·보스왕·에픽빔왕·상자깡 순위 글자) + 모든 `.dlv-extreme` (익스트림 표기 전부, 주홍 #ff4500 유지). 자식 span 이 있는 `.spk` 에 transparent fill 을 걸면 자식 글자색이 사라지므로 leaf 만 적용. 투명 글자에선 text-shadow 가 빛을 가려 → text-shadow 제거, 순위 글자는 `filter:drop-shadow(0 0 4px currentColor)` 로 글로우 대체. reduced-motion 이면 정지.
- 에픽빔 누적 횟수 숫자의 스포트라이트(`epgs`, b54)는 그대로.
- 테스트: test_tracker42 에 스포트라이트 값 검사 추가.

## 2026-10-11 b56 (순위 행 전체 스포트라이트 · 익스트림 900 굵기·검은 빛)
(같은 방식: src 수정→build→테스트→main push, gh 로그인 필요. HANDOFF 기록은 항상.)
1. **1~3위 행의 모든 글자에 스포트라이트**: `tr.rk1~3` 안에서 자식 요소가 없는(leaf) `td/span/b/strong/small/em` 전부(순위 숫자·횟수·메소량·아이템 이름 등; 👑 `.crown` 이모지·`.rkpad` 제외). 속도/강도는 b55 그대로(`tr.rk1` 2.2s·.9, `rk2` 3.2s·.7, `rk3` 3.2s·.5). `rankNo()` 가 숫자를 `<span class="rkn">` 으로 감쌈(👑와 같은 요소에 섞여 있으면 leaf 가 아니라서). 메소왕·득템왕·보스왕·에픽빔왕·상자깡 등 `tr.rkN` 을 쓰는 모든 순위 표에 자동 적용 — 새 순위 표도 셀 텍스트를 leaf 요소로 만들 것(텍스트+자식 요소 혼합 금지: 투명 글자색이 자식 색을 지움).
2. **익스트림**: `.dlv-extreme{font-weight:900}`.
3. **익스트림 빛 = 검은색**: 빛 색을 CSS 변수 `--splc`(기본 255,255,255)로 바꾸고 `.dlv-extreme{--splc:0,0,0}`; 글자색 #ff4500 유지, 속도/강도 3.2s·.65.
- 테스트: test_tracker42 에 '1위 행 모든 글자' · '익스트림 900/주홍/검은 빛' 검사 추가.

## 2026-10-11 b57 ((익스트림) 검은 눈부심 · 번쩍—쉼 타이밍)
(같은 방식: src 수정→build→테스트→main push, gh 로그인 필요. HANDOFF 기록은 항상.) 익스트림 난이도(`.dlv-extreme`) 스포트라이트만 변경, 1~3위 행 스포트라이트(`spl`)는 그대로.
- 빛 구성(`src/extra.css` 끝 b57 블록, `html body .dlv-extreme×4` 로 우선순위 확보): 어두운 선명 코어(22% 폭, 검정 .98→0) + 넓은 부드러운 헤일로(60% 폭, 검정 .55→0) + 글자색 `currentColor` 바닥층. 지나가는 순간(14%)에만 `filter:drop-shadow` 주황 글로우로 번쩍임. 글자색 #ff4500·굵기 900 유지.
- 타이밍 `@keyframes spx` 2.8s: 0~30%(≈0.84초) 확 지나감, 30~100%(≈1.96초) 정지 후 반복. reduced-motion 이면 animation:none.
- 검은색이 주황 위에서 가독성을 해치면 코어 불투명도(.98)·폭을 줄일 것.
- 테스트: test_tracker42 의 스포트라이트 검사를 spx/2.8s 로 수정.

## 2026-10-11 b58 (이번 주 수익 패널: 월간 보스 합산)
(같은 방식: src 수정→build→테스트→main push, gh 로그인 필요. HANDOFF 기록은 항상.)
- 보스 체크 탭 '이번 주 수익' 패널(`revPanel`)의 '○월 월간 보스 (따로 합산)' 영역(.rp-month) 삭제. 대신 주황 큰 합계(.rp-total)와 그 아래 상세 금액에 **이번 주에 잡은 월간 보스 수익을 합산**하고, 상세 아래에 '월간 보스 결정석 N개 (금액 메소 포함)' 줄(.rp-mline, 0개면 줄 없음).
- 규칙: `weekMonthly(a)` — `c.monthly[slot]` 은 월간 보스를 **클리어한 주 key**(S.period.week)이므로, 그 값이 현재 `S.period.week` 일 때만 합산. 목요일 주간 리셋으로 주 key 가 바뀌면 자동 제외(월간 데이터는 월 리셋까지 남아 있어도 이번 주 수익엔 안 더함). 예전 데이터처럼 값이 주 key 가 아니면 제외.
- **표시 전용**: `allRevenue()`·`weekSummary()`(주간 history 저장)·`monthSummary()`·메소왕/수익 분석 집계는 그대로 → 월간 수익은 여전히 월간 기록 쪽에만 저장, 이중 계산 없음. 패널의 캐릭터별 줄(금액·바)은 기존대로 주간 보스만(합계와 캐릭터별 합이 월간분만큼 다를 수 있음 — 필요하면 다음에 캐릭터별에도 반영).
- 캐릭터 정보 카드의 '이번 달 월간 보스' 통계(monthMeso)는 그대로.
- **b58-추가 (6-b)** 
  - 주별 누적 결정석 메소 라인 차트(`cumLineChart(rows,T)`): `monthlyByWeek(T)` 가 월간 기록(`monthSummary` perChar 의 `bosses/bvals/mweeks`)에서 월간 보스 수익을 **잡은 주**(`mweeks[i]` = `c.monthly[slot]` 주 key)의 수익에 더함. `monthSummary` 가 이제 `mweeks` 를 저장. mweeks 가 없거나(b58 이전 월간 기록) 그 주가 목록에 없으면 같은 달(YYYY-MM)로 시작하는 마지막 주로 **근사**. 이번 달 진행 중 기록은 라이브 값 사용. 메소왕·history·`totalData` 합계는 그대로(차트 표시만 월간 포함, 누적 끝값 = 총 수익과 같아짐).
  - 툴팁: 모든 그래프 점/칸은 `data-tip`(기존 `#mbtTip` 공용 툴팁)로 표시 — 라인 차트 `.lpt`(주 전체 폭 투명 칸 + `data-tipanchor` 점 위에 말풍선), 빠뜨린 보스메소 차트 `.mpt`. 툴팁 스타일: 둥근 모서리 12px·부드러운 그림자·작은 꼬리(`--ax` 로 대상 위치, 아래에 뜨면 `.below`), 화면 밖으로 안 나가게 보정. 새 차트를 만들 땐 `<title>` 대신 `data-tip`(첫 줄 = 굵은 제목)을 쓸 것. (`weekChart()` 는 쓰이지 않음.)
  - test_tracker43 에 차트(지난 주/이번 주 월간 포함)·툴팁 검사 추가.
- 테스트: 신규 test_tracker43(전/같은 주/지난 주, 이중 계산 없음), test_tracker28 의 '(따로 합산)' 검사를 '삭제됨'으로 수정.

## 2026-10-11 b59 (이번 주 수익 패널 월간 보스 표시 다듬기)
(같은 방식: src 수정→build→테스트→main push, gh 로그인 필요. HANDOFF 기록은 항상.)
- '월간 보스 결정석 N개' 줄에서 금액 괄호 제거(개수만).
- 캐릭터별 줄(`revPanel`, `pWeekMonthly(p)`): 그 캐릭터의 월간 보스를 **이번 주(c.monthly[slot] === S.period.week)** 에 클리어했을 때만 월간 보스 메소를 캐릭터 금액·막대에 추가하고 '· 월간 ✓' 표시. 지난 주 이전에 돌린 월간 보스는 ✓·금액·합계 모두 제외(목요일 주 변경 후 자동으로 사라짐). 합계(`weekMonthly`)와 같은 기준이라 캐릭터별 합 = 큰 합계. 표시 전용 — `allRevenue/weekSummary/monthSummary` 는 그대로(이중 계산 없음).
- 캐릭터 정보 카드의 '이번 달 월간 보스' 통계는 그대로.
- 테스트: test_tracker43 에 위 3가지(금액 괄호 없음, 이번 주 캐릭터 금액+✓, 지난 주 ✓ 없음·금액 제외) 추가.

## 2026-10-11 b60 (결정석 분석 / 득템 분석 탭 분리 외)
(같은 방식. 요청 8-A~H 전부 기록. 실행파일 작업은 취소됨 — 사이트만.)
- A. `meso()` 가 항상 ' 메소' 단위를 붙임(0 → '0 메소'). 차트 작은 라벨은 `.replace(/ .*/,'')` 로 숫자만 사용. 메소 금액이 나오는 앱 전체(가격 카드·수익 패널·표·툴팁·요약 등)에 자동 적용 — 가격 카드는 줄이 길어져 `fitPriceCard()` 가 글자를 줄임.
- B. 홍옥 반지 상자(r_red)도 `RING_OFF` → 회색 비활성 칩(드롭 표 맨 끝, 클릭 불가), 못 가진 아이템 목록에서도 제외.
- C. 캐릭터 정보 '이번 주 주간 보스 수익' (이 캐릭터 문구 삭제) = 주간 + 이번 주(`c.monthly[slot]===S.period.week`)에 잡은 월간(검마) 결정석 수익(`pWeekMonthly`), 별도 문구 없음.
- D. 월간 보스 클리어 날짜: `c.mdate[slot]='YYYY-MM-DD'`(KST, `kstDay()`) — 체크 토글·API 자동 체크 시 저장(이미 있으면 유지), 해제하면 삭제, 월 초기화 때 비움, `normChar` 기본값 {}, `monthSummary` perChar 에 `mdates` 저장. 캐릭터 정보 '이번 달 월간 보스 (10/8)' 로 표시, 기존(날짜 없는) 기록은 날짜 표시 안 함(근사 안 함). 캐릭터 객체의 일반 필드라 드라이브/서버 3-way 병합(gdMerge)은 characters[id] 안에서 그대로 병합.
- E. 탭 이름 '수익 분석' → '결정석 분석'(탭 id 는 호환 위해 `total` 그대로). 새 탭 '득템 분석'(id `loot`, `renderLoot`) 을 바로 옆에 추가(TABS·render 매핑·탭 복원 포함).
- F. 결정석 분석 맨 위 카드: 제목 '누적 수입', 칸 3개만 — 총 수익 / '주보 누적 메소량'(아이콘 = 결정석 보스왕 1위 보스, 동적) / '검마 누적 메소량'. '획득 아이템 누적' 칸 삭제. '주별 누적 결정석 메소' 제목 옆 부가 글씨 삭제. '보스왕' → '결정석 보스왕'.
- G. 결정석 분석에 남은 것: 누적 수입, 주별 누적 차트, 메소왕, 결정석 보스왕, '지금까지 빠뜨린 보스메소는?'(missHtml), 전체 주 목록. (`kingHtml(T,'meso'|'loot')` 로 메소왕/득템왕 분리.)
- H. 득템 분석 탭(`renderLoot`): 맨 위 '누적 득템'(창세의 뱃지 아이콘) 3칸 — ① 총 득템(개수만, 아이콘 = 에픽빔왕 1위 아이템 동적, '녹옥, 홍옥 반지 상자 제외') ② 반상 누적(N회, 아이콘 = 가장 많이 얻은 반지 상자, '리4컨4 타율 N% · 녹옥, 홍옥 반지 상자 제외'; 타율 = (리4+컨4 실제) ÷ (기댓값 합) ×100, 기댓값은 제외 상자 빼고 `ring4()` 기준) ③ 누적 블빵 승리 횟수(N회만). 그 아래는 옮겨온 카드들 모양 그대로: 득템왕, 에픽빔왕+상자깡, 내가 가지지 못한 아이템, 블빵 승률·이긴/진 아이템, 보스 별 누적 획득 아이템, 시드링 획득 타율(`ringCardHtml`), 총 아이템 획득량. **일단 여기까지 — 새 기능 추가 금지.**
- 해석: '총 득템'은 블빵패배(잃은 것)는 제외, '총 수입' 제목은 실제 제목인 '총 수익'(h2) 을 '누적 수입'으로 바꿈, '누적 수익 테이블 3개'는 stat 3칸, 기존 '획득 아이템 누적' 칸만 삭제(아래 설명 문구는 유지).
- 테스트: 탭이 나뉘어 total 탭 기대 일부를 loot 탭으로 수정, test_tracker44(득템 분석 신규) 추가.

## 2026-10-10 배치 (b28)
- 취소/저장 비교: `pendSig()` (파티 숫자화·빈 드롭 제거) — 원인: 저장 데이터에 `party` 키가 없거나 문자열 '1' → 1→2→1 후 `party:1`이 새로 생겨 서명 불일치. `normChar`가 이제 party 를 항상 숫자로.
- `DROPS_OFF`: 보스 장신구(파풀라투스 마크 제외)·여명 세트 = 표 끝 회색 칩(.drop.off, 클릭 불가).
- API/API 자동 표시, 보스 행 클리어 체크 아이콘 삭제. '월간 보스 (따로 합산)' 두 줄.
- 추가 모달: 키 가림/등록 N명/캐릭터 목록 버튼/계정 캐릭터 N명 줄/메이플 계정N 표시 삭제, '✔ 등록 완료', 행 클릭 = 그 계정 목록, '캐릭터 추가' 버튼은 월드 선택 옆.
- 탭: '캐릭터 별 기록' 삭제, '총 수익' → '수익 분석'. 캐릭터별 누적 본캐 초상 = 왼쪽 목록과 같은 `avatar()`. '에픽빔 본 횟수' (x숫자 오로라 그라데이션).
- 칠흑 상자: `openChaos()` 모달(7종) → `dropOut[key]=['cb:<item>']` (반지 결과와 같은 자리), 기록은 `[상자 아이콘] - 이름`.
- 획득 축하: 모든 드롭 획득 시 `celebrate(null,item)` + `iconBurst(src)` (아이콘 42개 CSS transform, 2.1초 후 제거, reduced-motion 이면 생략). 반지=결과 아이콘, 칠흑=고른 장신구.
- 썬데이: `sunLabel()` — 게시일(`sunday.date`) < 이번 주 월요일 00:00 KST 이면 '저번 주 혜택' (1분마다 재확인).

- **b45 (2026-10-10)**: '최고 전투력' 패널·Worker /api/cp·클라이언트 호출 삭제(D1 cp 테이블은 미사용으로 남김), 정보 패널 3칸 균등. 캐릭터 목록의 주황 ★본캐 뱃지 제거(닉네임 전체 표시). 오른쪽 열 340px(≤1500: 310, ≤1360: 290 + 작은 글씨), main max-width 1640 가운데 정렬. 결정석 가격 줄이 안 들어가면 `fitPriceCard()`가 글자를 줄임(자르지 않음). test_tracker34 가 1920/1600/1280 검사.

- **b46 (2026-10-10)**: (1) 아이템 항목(.dl/.loot/.ro/.cbx/.drop)은 white-space:nowrap 한 덩어리 — 안 들어가면 첫 아이콘부터 다음 줄. (2) 오른쪽 열 400px(≤1700: 360, ≤1500: 330, ≤1360: 300), main 1760 가운데. `fitPriceCard()` 는 14px 에서 시작해 안 들어가면 0.5px씩 줄임(최소 9px), 창 크기 바뀌면 다시. (3) 수익 분석 '지금까지 빠뜨린 보스메소는? (주간/월간 Ver)': `S.missW`/`S.missM` (기간당 1개, 3-way 병합 키 week/month). 주간/월간 초기화 때 `resetCore` 가 초기화 직전 상태로 `remainingWeekly` (상위 12·스케줄러·파티 분배 / 월간 보스) 못 잡은 것을 기록. 몇 주 안 열었으면 `missBackfill` 이 S.history(캐릭터별 클리어 보스)로 지난 주를 채움(approx:true, 지금 보스 설정·가격 기준 근사). 기록이 없는 주(안 열고 클리어도 없던 주)는 알 수 없어 건너뜀. 월간은 백필 불가(월간 기록에 못 잡은 캐릭터가 없음). 서버 모드면 기록 추가 후 svSaveNow. (4) 일퀘 현황 탭·코드·dqicons.json·build_dqicons.py·test_tracker33 삭제 (S.dq 는 불러올 때 지움, 스케줄러 보스 가져오기·길드 지하수로는 그대로). test_tracker35. 참고: test_tracker8 은 이 변경 전부터 스우 r_red 칩 대기에서 실패(드롭 표 정리 이후).

- **b48 (2026-10-10) 예비 API 키**: 계정(본계정·부계정)마다 예비 키 1개 (`a.bk`, 이름 `a.bkLabel`, '+추가' 모달 계정 줄 아래). 등록 시 기본 키와 예비 키의 /character/list account_id 집합이 같아야 함(아니면 빨간 메시지). `nx()` 가 기본 키 429/OPENAPI00007(또는 quota/한도 메시지)면 같은 요청을 예비 키로 다시 보내고, `mapleBossTracker.bkDay` 에 그 계정을 오늘(KST)로 표시 → 그날은 예비 키만. 서버 금고: `/api/subkeys` 가 `mainBk`·`subs[].bk` 를 같은 계정인지 확인(backup_mismatch 400) 후 AES-GCM 금고에 함께 저장, 대표 키 로그인 때 `mainBk`·`subKeys[].bk` 로 돌려줌. 남은 호출: `mapleBossTracker.callCount` = {day, c:{키해시:호출수}, x:{키해시:한도 도달}} — 이 브라우저에서 보낸 호출만 셈(추정, 1,000/일). 키 값은 저장·로그 안 함(해시만). test_tracker36, test_server.

- **b51**: 축하 이모지는 Twemoji PNG(CC-BY 4.0, itemicons.json emo_*) 이미지 — 글자 이모지는 그라데이션 background-clip:text 때문에 투명했고 PC방 윈도우엔 컬러 이모지 글꼴이 없을 수 있음. 그라데이션은 .cg-t 글자에만. 반지 상자 꽝은 2인 이상이어도 블빵 창 없이 1인처럼 기록 (dmode 'n' → 기록 키에 인원 안 붙임, 라벨 없음).
- **b50**: 블빵 창 = 큰 아이템 아이콘 + 이름만 (반지 상자·칠흑은 고른 결과/장신구, askBbang 의 disp). 칠흑 항목(.dl.cbl)도 inline-flex nowrap 한 덩어리, 이번 주 수익 항목은 가로로 흐르다 안 들어가면 항목째 다음 줄.
- **b49 (2026-10-11) 블빵**: 파티 2인 이상 보스에서 아이템 획득 시 `askBbang()` 3지선다(블빵승리 / 블빵패배 / 분배 / 취소). 반지 상자·칠흑은 결과/장신구 고른 뒤. 선택은 `c.dmode`/`c.mdmode` {'보스|아이템':'w'|'l'|'s'} (대기 중 변경 → 취소/저장, 리셋 때 지움). 기록 키: 'boss|item#2w' / '#2l' (분배·예전 기록은 '#2'). 표시: '(n인 블빵승리)' 하늘색 .ptx-w, '(n인 블빵패배)' 회색 .ptx-l. 결정석 수익은 항상 1/n (선택과 무관). 수익 분석 집계: 승리/패배는 '@w'/'@l' 로 따로 칩, 패배한 반지 상자의 결과는 내 시드링 집계·기댓값에서 제외. 블링크 아이콘 = maplestory.io KMS 389 skill 400001007 (itemicons.json 'blink'). 생명 반지 상자 꽝 = '셋 다 못 먹었어요'. 축하 메시지에 무작위 이모지(😚😙😊😘🥳). test_tracker37.

- **b52 (2026-10-11) 수익 분석**: '캐릭터별 누적…' → '메소왕'(누적 합계 순, 1~3위 초상화+금/은/동 빛, 1위 왕관 2개, 10위씩 페이지 `rankPage`), '득템왕'(죽음의 맹세 아이콘, `lootOf()` — 반지 상자는 결과로, 블빵패배·꽝 제외, 블빵승리·분배·1인 포함). '시드링 획득 타율'(대박 확률 줄 삭제)은 총 아이템 획득량 바로 위. 에픽빔 아래 '블빵 승률'(인원별 N승 M패, `bbangStats`) · '블빵 이겨서 얻은 아이템들' · '블빵 져서 잃은 아이템들'. 빠뜨린 보스메소 '!' 는 배경 없는 굵은 노랑(주간)/빨강(월간). test_tracker38.

## 1. 개요
- 목적: 메이플스토리(KMS) 본캐·부캐의 **주간/월간 보스 클리어 체크 → 강렬한 힘의 결정 판매 수익 계산**, 보스 드롭(반지 상자 등) 획득 **개수** 기록, 주간·누적 기록.
- 라이브 주소: **https://bossmaple.pages.dev/** (현재 홈페이지 주소; 2026-10-11 사용자 정정). 예전 주소 https://ggoolzip-wq.github.io/ (GitHub Pages, `main` 브랜치 루트)도 병기. 예전 주소 `https://ggoolzip-wq.github.io/maple-boss-tracker/` 는 새 주소로 리디렉트(저장소 `ggoolzip-wq/maple-boss-tracker`의 index.html).
- 서버 없음. **index.html 한 파일**(CSS/JS/아이콘 base64 내장, 외부 라이브러리 없음). 데이터는 브라우저 localStorage + (선택) 구글 드라이브 appDataFolder.
- 사용자: 한국어 사용, 비개발자. 집 PC와 PC방에서 같은 데이터로 사용.

## 2. 저장소 구조
```
index.html              빌드 결과물 (Pages가 그대로 서비스) — 직접 고치지 말고 src/ 수정 후 빌드
favicon.png, apple-touch-icon.png   주황버섯 아이콘
prices.json             결정석 공식 가격 (GitHub Action이 매일 갱신)
sunday.png              최신 썬데이 메이플 이미지에서 '이벤트 기간~혜택' 부분만 자른 것 (Action 의 OCR 단계가 새 글마다 덮어씀)
feed.json               소식 피드 (GitHub Action이 5분마다 확인, 새 글이 있을 때만 커밋) — 10장 참고
README.md               사용자용 사용법 (한국어)
HANDOFF.md              이 문서
.nojekyll               Jekyll 처리 끔
.github/workflows/update-prices.yml   매일 10:00 UTC(19:00 KST) 가격 갱신 + workflow_dispatch (b65)
.github/workflows/sunday-watch.yml    매일 08:30/09:00 KST 예약 → 실행 시작 시점~11:30 KST 20초마다 썬데이 새 글 확인(scripts/sunday_watch.py; 11:30 이후 시작이면 1회) + workflow_dispatch(test_minutes, pretend_new)
.github/workflows/update-feed.yml     5분마다 소식 수집(scripts/update_feed.py) + workflow_dispatch, secret NEXON_API_KEY(+ 예비 NEXON_API_KEY2) 사용
scripts/sunday_watch.py 썬데이 새 글 감시(실행 시작 시점~11:30 KST, 20초 간격, 11:30 이후면 1회, API 우선·홈페이지 대체, 찾으면 바로 처리) — sunday-watch.yml 에서 실행
scripts/sunday_ocr.py   썬데이 이미지 OCR(혜택 글자) + 자르기 → sunday.png (Action 에서 새 썬데이 글일 때만, tesseract·Pillow 필요)
scripts/update_feed.py  소식 수집기 4종(사료감지·패치내역·테섭·마빡도로시) → feed.json (표준 라이브러리만)
scripts/nexon_prices.py 공식 업데이트 공지 HTML → 가격표 파서 (표준 라이브러리만)
scripts/update_prices.py  위 파서로 prices.json 갱신 (실패 시 기존 파일 유지, exit 0)
src/app.js              앱 전체 JS (상태·렌더·이벤트·API·드라이브 동기화)
src/body.html           <body> 마크업 (헤더, 모달들)
src/style_v1.css, src/extra.css   스타일 (extra.css가 뒤에 붙음)
src/icons.json          보스 아이콘 base64 (미리 생성됨)
src/itemicons.json      드롭 아이템 아이콘 32px base64 (tools/build_items.py로 생성)
src/dqicons.json        일퀘 현황 칸 아이콘 40px base64 (tools/build_dqicons.py로 src/assets/dqicons/*.png에서 생성, build.py가 /*__DQ_ICONS__*/ 자리에 넣음)
src/logo.json           주황버섯 16/32/64px data URI (tools/build_logo.py로 생성)
src/assets/             아이템·반지·주황버섯 원본 PNG
tools/build.py          src/ → index.html
tools/build_items.py    src/assets → src/itemicons.json (Pillow 필요)
tools/build_logo.py     주황버섯 PNG → logo.json, favicon.png, apple-touch-icon.png
tests/                  Playwright 회귀 테스트(test_tracker4~15), test_feed_minor.py(피드 수집기 마이너 패치, 네트워크 없음), mock_nexon.py, fixtures/(공지 HTML 사본), run_all.sh
```

## 3. 빌드 · 테스트 · 배포
- 빌드: `python3 tools/build.py` → 루트 `index.html` 갱신. (빌드는 표준 라이브러리만 사용)
- 아이콘 재생성(필요할 때만): `pip install pillow` 후 `python3 tools/build_dqicons.py`(일퀘 아이콘), `python3 tools/build_items.py`, `python3 tools/build_logo.py src/assets/orange_mushroom_1210102.png src/logo.json .`
- 테스트: `pip install playwright && python -m playwright install chromium` → `bash tests/run_all.sh` (크롬 지정: `CHROME=/usr/bin/google-chrome`). 결과/스크린샷은 `tests/out/`.
  - 테스트는 `python -m http.server 8787`로 루트를 띄우거나 file:// 로 엽니다. 넥슨 API·구글(GIS/Drive)은 전부 모의(mock) 응답 — 실제 키·개인 데이터 없음.
  - test_tracker4/5/6/7/8/10은 결과를 출력(PASS/값)하는 형식, 9/11/12/13은 `FAILS: []`·`ERRORS: []`로 판정. 모든 테스트에서 JS 오류(ERRORS) 0이어야 함.
  - test13 = 현재 UI 구조(＋추가 통합 모달, 🔄 동기화 버튼, ☁ 메뉴) 핵심 테스트. test22 = 페이지 열 때 자동 동기화(3초 간격)·🔄 버튼 위치/모바일·예전 15분 자동 동기화 제거.
  - test14 = 일퀘 현황·길드 현황 탭(탭 순서·ㅡ 구분선, 항목/상태/잠금, 완료 덮개·호버, 편집(전체/캐릭터별/카드 숨김)·저장, 10분 캐시·자동 갱신, 길드 랭킹 어제 대체, 본캐 수로, 375/320px). `MBT_SHOTDIR=폴더`면 tab_daily.png·tab_daily_hover.png·tab_guild.png 를 그 폴더에도 저장. mock_nexon.py에 실제 응답 이름 그대로의 daily/weekly_contents와 /ranking/guild 모의 응답, 호출 기록(CALLS)·GUILD_EMPTY 추가.
  - test16 = 썬데이 카드(잘린 sunday.png 사용·없으면 원본, 혜택 여러 줄, 라이트박스: 원본 이미지·가운데·화면 맞춤·공지 보기 링크·확대·Esc/✕/바깥 클릭 닫기·포커스 복귀·320px; 모의 feed.json·긴 세로 모의 이미지: 위치, '☀ 썬데이' 머리글·노란 아이콘, 링크, 혜택 줄(없으면 제목), 1280x800·1920x1080 세 탭에서 1/3:2/3·페이지 길이 그대로·화면 안·contain, 낮은 창, 390/320 모바일, 글 없음 안내, 새 글 교체·같은 데이터 재사용). 스크린샷 sun_*.png. test_feed_sunday.py = 수집기(API 우선·HTML 대체·혜택 추출, 네트워크 없음).
  - test15 = 소식 피드 카드(모의 feed.json, 패치 탭에 마이너 패치 2건 섞임: 위치, 탭·안 읽은 수, N 배지·읽음 유지, 사료 기한·만료 흐림, 한 줄 말줄임, 쪽 번호 5개+‹›, 탭 전환 시 1쪽, 수집 실패 표시, 1280x800·1920x1080 모든 탭에서 카드 때문에 페이지가 길어지지 않음·스크롤해도 화면 안, 390/320px 모바일). 스크린샷 feed_card*.png.
  - test12 = 12/12 완료 덮개(문구·두 줄 배치·카드 안 맞춤·호버/클릭/터치 통과). `MBT_SHOT=경로`를 주면 사이드바 스크린샷을 그 경로에도 저장.
  - 주의: 8787 포트를 다른 서버(예: 로컬 개발 사본 /workspace/maple-boss-tracker)가 이미 쓰고 있으면 테스트가 그쪽 파일을 엽니다 → 개발 사본도 같은 index.html로 맞춘 뒤 테스트.
- 배포: `main`에 일반 push(강제 push 금지) → Pages가 1분 내 반영. 확인: `curl -s https://ggoolzip-wq.github.io/ | grep '<title>'`.
- Action이 prices.json을 커밋하므로 push 전 `git pull --rebase`.

## 4. 데이터 모델 · 저장소 키
- localStorage
  - `mapleBossTracker.v1` — 앱 상태 S (version 5)
  - `mapleBossTracker.officialPrices` — 마지막으로 받은 prices.json 캐시
  - `mapleBossTracker.sched` — 캐릭터별 스케줄러 요약 캐시 `{charId:{date, level, items{cer…xmp:{st,now,max,reg,name}}, guild{suro,flag,mission}, at, ok, msg, errAt}}` (일퀘·길드 탭용, 드라이브 동기화 안 함)
  - `mapleBossTracker.guild` — 길드 랭킹 캐시 `{date, t1, t2(랭킹 행), at, ok, msg}`
  - `mapleBossTracker.feedSeen` — 소식 카드에서 읽은(클릭한) 글 id 배열 (feed.json에 남아 있는 것만 보관, 드라이브 동기화 안 함)
  - `mapleBossTracker.gdrive` — 드라이브 동기화 메타 `{on, base(맞춘 시점 이 PC updatedAt), rU(맞춘 시점 드라이브 updatedAt), fileId, lastSave, lastLoad}`
  - `mapleBossTracker.gdbase` — 마지막으로 드라이브와 맞춘 시점의 내용(키 제외) = 3-way 병합 기준 (2026-10-10 추가, 로그아웃 시 삭제)
  - sessionStorage `mapleBossTracker.gtoken` — 구글 액세스 토큰 `{t, e(만료 시각)}` (탭 세션 동안만, 1시간 — 같은 탭 새로고침은 다시 로그인 없이 사용. PC방 공용 PC 라 localStorage 에는 두지 않음)
  - 키 이름·드라이브 파일명은 기존 데이터 호환을 위해 **바꾸지 말 것** (예전 이름 maple-boss-tracker 그대로).
- S 구조(요약): `characters[]`(id, name, job, level, world, ocid, accId, isMain, image, exp, `bosses{slot:{enabled,diff,party}}`, `weekly{slot:true}`, `monthly{slot:week}`, `auto`, `sync`, `drops{'slot|item':n}`, `mdrops`, `dropOut{'slot|item':['r4'|'c4'|'x']}`, `mdropOut`), `history[]`(주간 기록: week,total,cleared,crystals,items,perChar[{id,name,meso,count,bosses,items{'slot|item#N':n},outcomes}]), `monthHistory[]`, `startWeek`, `period{week,day,month}`, `worldOrder`, `dq{off{항목:1}, charOff{charId:{항목:1}}, hide{charId:1}}`(일퀘 현황 표시 설정, load()에서 기본값 보정), `activeId`, `theme`, `updatedAt`, `settings{accounts[{id,label,key,status}], autoSync, autoEnable, lastSync, weeklyLimit:12, monthlyLimit:1, prices:{}}`.
- 초기화: 주간 = 목요일 00:00 KST, 월간 = 1일 00:00 KST. `checkResets()`가 지난 기간을 history/monthHistory로 보관(그 시점 파티 인원으로 라벨 고정, 키 `item#N`).
- 마이그레이션은 `load()/migrate()/normChar()`에서 처리(예전 필드 삭제: apiMode, driveKeys, worldLimit, dropParty, priceSource, 수동 가격 등). 새 기능은 항상 기존 데이터가 깨지지 않게 추가.
- 구글 드라이브: 파일 `maple-boss-tracker.json` (appDataFolder, 범위 `drive.appdata`). 내용 `{app, format:1, savedAt, updatedAt, characters(개수), withKeys:true, data:S(API 키 포함)}`.
  - **동기화 방식 (2026-10-10 개편 — '어느 데이터를 쓸까요?'가 계속 뜨던 버그 수정)**
    - 원인이었던 것: ① `save()`가 S 의 **아무 값**이나 바뀌어도 updatedAt 을 갱신 → 자동 동기화(5분마다 lastSync·캐릭터 sync 시각·이미지·EXP), 캐릭터 탭 클릭(activeId), 테마, 자정 period 변경만으로도 '수정됨'이 되어 드라이브에 저장. ② 비교(gdNorm)에 캐릭터 sync/image/exp·activeId 가 남아 있어 두 기기 내용이 항상 '다름'. ③ 판단이 시각(updatedAt vs base)뿐이라 두 기기가 모두 열려 있거나(집 PC 켜 둔 채 PC방) 시작할 때 자동 동기화가 먼저 돌면 매번 '둘 다 바뀜'→질문. 고른 뒤에도 다음 자동 동기화에서 또 같은 상황 → 반복.
    - 이제: `contentSig(d)` = `gdStrip`(GD_LOCAL_RE 경로 제외) + 키. 제외 = **기기 전용**(theme, activeId, period, updatedAt, version, startWeek, settings.lastSync/prices…) + **자동 갱신 값**(characters[].sync/image/exp, settings.accounts[].key/status). `save()`는 contentSig 가 바뀔 때만 updatedAt 갱신·드라이브 저장 예약(localStorage 는 항상 저장).
    - `gdSync(remote)`(연결 시·저장 전 원격이 바뀌었을 때·탭 복귀/1분마다 `gdPull`(메타데이터만 조회)): 이 PC 비었으면 드라이브 불러오기. `GD_BASE_KEY` 의 base 가 있으면 **3-way 병합 `gdMerge`**: 한쪽만 바꾼 항목은 그쪽 값, 캐릭터·계정은 id / 기록은 week·month 로 짝지음, 추가·삭제 반영(삭제 vs 수정이면 수정본 유지), 기기 전용·자동 갱신 값은 이 PC 값(키는 이 PC 에 없으면 드라이브 값). API 값(level/job/world/ocid/accId)·지난 기록 요약은 충돌이어도 묻지 않음. 병합 전 양쪽을 `rollPeriod`로 이번 주·월로 넘겨서 지난 주 체크가 이번 주로 섞이지 않게 함.
    - **질문은 진짜 충돌(같은 항목을 양쪽에서 다르게 수정)일 때만** — 충돌 항목 이름(예: '부캐 · 이름')을 보여 주고 '드라이브 쪽 값으로 / 이 PC 쪽 값으로'; 나머지 변경은 그대로 합쳐짐. 고르면 결과를 저장하고 base 갱신 → 다시 안 물음. '나중에'(✕)로 닫으면 헤더 [☁ 선택 필요]로 다시 열기(그동안 자동 저장 멈춤).
    - base 가 없는 경우: 예전 버전 메타(base 시각만)면 한쪽만 바뀐 경우 그쪽, 둘 다면 **묻지 않고 합침**(겹치는 값은 최근 수정한 쪽, 한쪽에만 있는 캐릭터·체크는 유지 — 다른 PC 에서 지운 캐릭터가 한 번 되살아날 수는 있음). 메타도 없는 처음 연결 + 내용이 다르면 예전처럼 한 번 '통째로 고르기'.
    - 저장(`gdPush`) 전 원격 updatedAt 이 rU 와 다르면(다른 기기가 저장함) 덮어쓰지 않고 gdSync 로 합친 뒤 저장. 페이지 숨김 시 빠른 저장(keepalive)은 확인 없이 저장하지만, 다른 기기는 다음 저장/복귀 때 base 기준으로 합치므로 잃지 않음.
    - 테스트: test10(기존 시나리오 + 다른 항목 동시 수정 → 자동 병합, 같은 항목 → 질문·나중에·헤더로 다시 열기), **test17**(두 기기 집/PC방 모의 드라이브: 자동 갱신 값만 바뀜 → 저장 안 함, 서로 다른 수정·추가·삭제 자동 병합, 진짜 충돌 1회 질문 후 재발 없음, 새로고침 후 질문 없음, 예전 메타 자동 병합, 지난 주 체크 롤오버).

## 5. 넥슨 Open API (https://openapi.nexon.com)
- 브라우저에서 `https://open.api.nexon.com` **직접 호출**(헤더 `x-nxopen-api-key`). 프록시 없음.
- 사용 엔드포인트: `/maplestory/v1/ranking/guild`(길드 탭, date 필수, ranking_type 1 플래그·2 지하수로, guild_name 필터, 키 아무거나), `/maplestory/v1/character/list`(키 소유 계정의 캐릭터 목록, account_list 여러 개 합침), `/maplestory/v1/id`(이름→ocid), `/maplestory/v1/character/basic`(레벨·직업·이미지·경험치), `/maplestory/v1/scheduler/character-state`(메이플 스케줄러: 보스 complete_flag/clear_flag → 자동 체크).
- 규칙: character/list·scheduler는 **그 키를 발급한 넥슨 계정의 캐릭터만** 조회 → 계정마다 키 등록(accounts[]), 캐릭터는 accId로 키 연결. 스케줄러는 2026-06-25 이후 접속한 캐릭터만. 파티 인원은 API에 없음(수동).
- 오류는 HTTP 상태+코드(OPENAPI00001~00011)+서버 메시지+한국어 안내로 표시.
- 자동 동기화(넥슨 API 전용 syncAll — 계정별 캐릭터 목록·레벨/이미지·스케줄러 보스 클리어 체크; 구글 드라이브와 무관, 로그인 창 없음): **페이지를 열거나 새로고침할 때마다 1회** + 캐릭터 카드 제목 옆 **🔄 아이콘 버튼**으로 수동. 연달아 새로고침 대비: 마지막 동기화 완료(settings.lastSync) 또는 마지막 '열 때 동기화' 시작(localStorage `mapleBossTracker.loadSyncAt`)이 **3초**(LOAD_SYNC_GAP_MS, 사용자 결정) 안이면 건너뜀. 2026-10-10 **제거**: '열려 있으면 15분마다 자동 동기화' 설정(settings.autoSync — 불러올 때 삭제, 드라이브 비교 제외)·그 체크박스(+ 추가 창)·1분 타이머/탭 복귀 시 15분 경과 자동 동기화(CONFIG.AUTO_SYNC_MIN, autoDue). 일퀘/길드 탭을 보고 있을 때의 스케줄러 새로 고침(tabTick)은 그 화면 표시용이라 그대로.
- 스케줄러 호출은 `fetchSched(c,a)` 한 곳 → 응답을 `applyScheduler`(보스 자동 체크)와 `schedSummary`(일퀘·길드 요약 캐시)에 같이 사용. 동기화도 이 함수를 씀.
- 일퀘/길드 탭 자동 갱신: `tabTick()`(탭 열 때·60초 타이머·화면 복귀). 열린 탭에 필요한 캐릭터만, 캐시가 10분(DQ_TTL_MS) 넘었거나 날짜가 바뀐 것만 순서대로(`nx`의 250ms 간격) 호출. 동기화 중이면 건너뜀, 호출량 초과(OPENAPI00007/429)면 10분 쉼. 숨긴 캐릭터는 호출 안 함.
- 길드 랭킹: 09:30 KST 이후면 오늘 → 비었거나 오류면 어제(그 전엔 바로 어제). 30분 캐시(오늘 자료면 90분). 고정값 `GUILD={name:'봉사활동', world:'스카니아'}`(src/app.js).

### 스케줄러 실제 응답 (2026-10-09, 개발 키로 실측 — 이름 매칭 근거)
- daily_contents 일일 퀘스트(type quest): `[일일 퀘스트] 세르니움 조사`, `[일일 퀘스트] 호텔 아르크스 주변 청소`, `[일일 퀘스트] 오디움 일대 탐사`, `[일일 퀘스트] 도원경 오염 정화`, `[일일 퀘스트] 아르테리아 잔당 처치`, `[일일 퀘스트] 카르시온 복구 지원`, `[일일 퀘스트] 탈라하트 고대신의 힘 조사`, `[일일 퀘스트] 기어드락 크로노스의 잔재 수집` (그 외 소멸의 여로~리멘 9개는 표시 안 함). quest_state "2" 완료 / "1" 진행 중(now/max 예: 0/100) / "0" 기타(레벨 미달·미수락).
- daily_contents `몬스터파크`(type contents, now/max = n/14 — 14는 월드 기준, 캐릭터당 하루 7회라 앱은 7회 이상이면 완료).
- 익스트림 몬스터파크는 일일 항목이 없고 weekly_contents `[몬스터파크] 익스트림 몬스터파커에 도전해보겠나?`(주간 퀘스트, now/max n/5)만 있음 → 앱은 '주간 n/5', quest_state 2 또는 n≥max면 완료.
- 지하 수로: weekly_contents `[길드] 지하 수로` now_count = 이번 주 점수(max_count 0). 같은 형식으로 `[길드] 플래그 레이스`, `[길드] 주간 미션 포인트`(now/10).
- 레벨 260 미만 등 스케줄러에 등록 항목이 없는 캐릭터는 daily_contents가 빈 배열.
- 앱의 지역별 수행 레벨(DQ_ITEMS.lv): 260/265/270/275/280/285/290/295 — 레벨 미달은 칸 대신 🔒 줄. 기어드락 295는 실측상 285·288 캐릭터 모두 state 0이라 일관되지만 공식 확인은 안 됨.

## 6. 결정석 가격 자동 갱신
- `.github/workflows/update-prices.yml`: **매일 10:00 UTC(19:00 KST)** + 수동 실행(b65). `scripts/update_prices.py`가 https://maplestory.nexon.com/News/Update 목록을 최신순으로 훑어 '강렬한 힘의 결정' 가격표가 있는 공지를 찾아 `prices.json`(rows: boss/old/new/effective, source url/title/date, checkedAt, fetchedAt) 갱신. **확인 성공 때마다 `checkedAt`(마지막 확인)=오늘(KST)로 갱신·커밋**(가격이 같아도 — 카드가 신선해 보이도록). 가격 rows 가 바뀔 때만 `changedAt` 갱신.
- **피드 경로 유지(b39)**: `update_feed.py` 가 테섭/패치 새 글을 보면 가격 확인·`checkedAt` 갱신(또는 upcoming/본섭 적용). 매일 19:00 스케줄과 병행 — 피드 워크플로는 건드리지 않음.
- 사이트는 로드 시 `./prices.json?d=날짜`를 받아 보스·난이도 이름 매칭 후 적용. 적용일(effective)이 미래면 그날까지 대기. 실패 시 캐시/내장 가격(2026-09-17 공지) 사용. 카드 문구: `(가격 변동일 …, 마지막 확인 YYYY-MM-DD)` ← `checkedAt`.
- 가격은 **보스당 한 줄, 수정 UI 없음**, 출처 라벨 없음. 오른쪽 '결정석 가격' 카드(강렬한 힘의 결정 (주간) 아이콘, 싼 순서)에 작게 '마지막 확인 날짜'.
- 테스트 픽스처: `tests/fixtures/`(공식 공지 813 사본, 46행). 이 작업 박스에서는 nexon.com 접속이 막혀 실서버 확인 불가였음 — Action 실행 결과는 GitHub Actions 탭에서 확인.

## 6-1. 소식 피드 (왼쪽 아래 카드, 2026-10-09 추가) + 썬데이 메이플 카드
- 구조: `.github/workflows/update-feed.yml`(cron `*/5 * * * *` + 수동 실행) → `scripts/update_feed.py`가 4개 출처를 확인해 **새 글만** `feed.json`에 추가 → 바뀐 게 있을 때만 커밋(`git pull --rebase -X theirs` 후 push, 최대 5회 재시도). 사이트는 `./feed.json?t=<5분 단위>`만 읽음(로드 시 + 5분마다 + 탭 복귀 시). **사용자 API 키 사용 안 함.** file:// 로 열면 https://ggoolzip-wq.github.io/feed.json 을 읽음(Pages는 CORS *).
- GitHub cron은 실제로 5~15분 늦게 도는 일이 흔함(무료 러너 사정). 저장소에 60일간 커밋이 없으면 예약 실행이 꺼질 수 있지만 피드 커밋이 있어서 사실상 유지됨.
- 출처(소스별 try/except, 하나가 실패해도 나머지는 계속):
  - **사료감지(saryo)**: 넥슨 Open API `/maplestory/v1/notice`(매회) + `/notice-event`(15분마다), 워터마크보다 큰 id만 `…/detail` 조회(회당 최대 10건). 규칙 = 본문에 '메이플 운영자' 또는 '운영자 NPC'가 있고, 그 앞 100자·뒤 70자 안에 수령/지급/받기 등이 있음. 제외: '수령 불가', '받을 수 없', '지급되지 않', 코인샵/상점, 소울 교환/조각, '교환하기/교환해 주/교환할 수'('교환 여부' 같은 안내 문구는 제외하지 않음 — 150276 본문에 있음). '수령 기간 … ~ M월 D일 (오전|오후) H시 M분'에서 마감 추출(없으면 23:59) → `end`. 만료된 글은 카드에서 흐리게.
  - **패치내역(patch)**: `/notice-update`(10분마다) + **마이너 패치**(매회): 공식 공지사항 중 제목이 `MINOR_RE`(`마이너\s*(버전)?\s*(\(N\))?\s*패치` — '마이너패치'·'마이너 패치'·실제 형식 '[패치완료] 10/8(목) ver1.2.419 마이너버전(8) 패치'·'… 마이너(7) 패치(19:21 적용)') 에 맞는 글을 **다른 피드 글처럼 쌓음**(id `minor:<공지번호>`, src 'minor', 업데이트 공지와 날짜순으로 섞임): 처음 한 번(워터마크 `minor` 없을 때)만 최근 2개를 채우고(백필), 이후엔 워터마크보다 번호가 큰 새 글만 맨 위에 추가 — 예전 글은 지우지 않고 아래·다음 쪽으로 밀려남(탭당 200개 한도만). (2026-10-09 사용자 정정: '최신 2개만 유지'가 아님, 2개는 첫 백필 개수.) 출처 = **1순위 Open API** — 사료감지가 같은 회차에 받은 `/notice` 목록(최근 20건, 점검 분류 글 포함, 추가 API 호출 0, 날짜에 시각 있음). **대체(fallback)** = 홈페이지 검색 HTML `https://maplestory.nexon.com/News/Notice/All?search=마이너` — API 목록이 없을 때(실패) 또는 첫 백필인데 API 20건 안에 마이너 패치가 2개 미만일 때만(백필은 2개 모일 때까지, API 실패 대체는 1쪽 글이 전부 워터마크보다 새로우면 `&page=2..5`까지; `parse_notice_list` — news_board 안 li, 오늘 글은 'PM 07:22'처럼 시각만 → 오늘 날짜로). 이미 있는 글은 제목·날짜만 매번 갱신([패치예정]→[패치완료] 제목 변경 반영). API·HTML 둘 다 실패하면 경고만 남기고 기존 글 유지(패치 탭 실패로 표시 안 함). 테스트: `tests/test_feed_minor.py`(픽스처 `tests/fixtures/notice_all.html` = 공지사항 목록 웨이백 사본 2026-06-23).
  - **테섭(test)**: https://maplestory.nexon.com/Testworld/News/Update 목록 HTML 스크랩(`[수정N]` em 태그 제거).
  - **마빡도로시(mabbak)**: 인벤 닉네임 검색 `https://www.inven.co.kr/board/maple/{게시판}?name=nicname&keyword=마빡도로시`, 게시판 5974·2304·2314·2316·2587 각 1회(1.2초 간격, 회당 5요청 + 새 글당 본문 1요청). 새 글은 본문의 articleTitle/articleDate(연도·시각)로 기록. 게시판 첫 방문 땐 워터마크만 설정(공지 고정글·옛 글을 채우지 않음). 모든 게시판이 실패할 때만 소스 실패.
- **썬데이 메이플(feed.json `sunday`, 탭 아님)**: 가장 최근 제목에 '썬데이 메이플'(`SUNDAY_RE`, 띄어쓰기 무관)이 있는 이벤트 글 1건 `{id, title, url(/News/Event/<id>), image, thumb, start, end, date, benefit, benefitSrc(text|summary), via(api|html)}`.
  - **1순위 Open API**: 사료감지가 15분마다 받는 `/notice-event` 목록 재사용(추가 호출 0) → 번호가 바뀐 새 썬데이 글일 때만 `/notice-event/detail` **1회**(contents 의 gen_container 첫 이미지 = 대표 이미지, 절대 위치 작은 gif 제외) → 주 1회 정도 = **하루 평균 +0.15회**.
  - **대체 HTML**: API 목록 실패 시(15분 회차) 또는 저장된 썬데이가 없는데 API(진행 중 이벤트)에 없을 때만 `/News/Event/Ongoing?search=썬데이`(+저장된 것 없으면 `/News/Event/Closed?search=썬데이`) → 이미지가 없으면 글 페이지 `/News/Event/<id>` HTML(`parse_event_page`, 기간 'YYYY년 MM월 DD일 HH시 MM분 ~ …').
  - **매일 08:30·09:00 KST 시작, 실행 시작 시점~11:30 KST 감시(sunday-watch.yml + scripts/sunday_watch.py, 2026-10-10 추가, 2026-11-12 구간 확대)**: 썬데이 글은 보통 오전 10시에 올라오므로, 5분 피드(15분마다 /notice-event)보다 빨리 잡으려고 별도 워크플로. 예약 `30 23 * * *`·`0 0 * * *`(08:30/09:00 KST, GitHub 예약 지연 대비 두 번, 요일 제한 없음·금요일 공지 포함, concurrency `sunday-watch` 라 하나만; 두 번째는 첫 번째가 끝난 뒤 이미 찾았으면 바로 끝, 11:30이 지났으면 1회만 확인) → 시작 시각까지 기다리지 않고 실행 직후부터 **20초마다** `/notice-event`(update_feed.nx, 키1→키2) 확인, API 가 실패한 회차만 홈페이지 `/News/Event/Ongoing?search=썬데이` → 저장된 sunday.id 보다 큰 썬데이 글을 찾는 즉시 멈추고 `update_feed.src_sunday`(detail 1회) → 같은 OCR 단계(scripts/sunday_ocr.py: 혜택·sunday.png, 모든 줄 포함 규칙 유지) → 커밋. **이번 주 썬데이(시작일+1일이 아직 안 지남)가 이미 저장돼 있으면 확인 안 함(호출 0)**. 직무 제한 210분.
    - API 호출: 최악 08:30~11:30 = 180분÷20초 = **540회 + detail 1회 ≈ 하루 최대 541회** → 기존 약 530회와 합쳐 약 1,071회(개발 키 1,000회를 약간 넘으면 키2, 키 2개분 2,000회 안). 이번 주 글이 이미 있는 날은 0회. 보통 10시 전후에 찾으면 약 270회 수준.
    - 커밋 충돌 방지: OCR 뒤 `--save`로 sunday 만 임시 파일에 저장 → `git fetch` + `reset --hard origin/main`(update-feed 가 그 사이 올린 최신 feed.json) → `--apply`로 sunday 만 덮어쓰기 + sunday.png → 커밋·push(최대 5회 재시도). update-feed 는 자기 concurrency 그룹 그대로라 감시 중에도 5분 실행이 막히지 않음.
    - 수동 테스트: Actions → Sunday watch → Run workflow: `test_minutes`=N(지금부터 N분만), `pretend_new`=true(저장된 썬데이도 새 글처럼 다시 처리 — OCR·자르기·커밋까지 확인). 테스트 `tests/test_sunday_watch.py`(모의 시계: 08:30~11:30 540회, 발견 즉시 멈춤, HTML 대체, 이번 주 글 있으면 0회, 11:30 이후 1회, --apply 병합, 워크플로 설정).
  - 이미지(lwi.nexon.com)는 **핫링크 가능**(Referer 무관 200, `Access-Control-Allow-Origin: *`) → 저장소에 내려받지 않고 URL 그대로 사용(img referrerpolicy=no-referrer). 실제 이미지는 876×3692 같은 아주 긴 세로 이미지라 카드에서는 contain 으로 작게 보임 — 클릭하면 글.
  - **OCR(글 하나당 한 번)**: 썬데이 혜택은 보통 이미지에만 있으므로, update_feed.py 가 `sunday_needs_ocr()`(새 이미지이거나 OCR 실패 3회 미만)일 때 `sunday_ocr=true` 출력 → update-feed.yml 의 'Sunday OCR' 단계에서만 `apt-get install tesseract-ocr tesseract-ocr-kor` + `pip install pillow`(평소 5분 실행엔 설치 안 함) → `scripts/sunday_ocr.py`: 원본 이미지를 700px 조각(80px 겹침)으로 나눠 2배 확대, 원본/반전 두 번 `tesseract --psm 6 tsv`(kor+eng) → 단어 상자를 줄로 묶고 한 글자씩 끊긴 한글을 붙임('어 빌 리 티'→'어빌리티') → 혜택 줄 = 키워드(어빌리티·스타포스·파괴·미라클 타임·추가옵션·메소·몬스터파크·경험치·큐브·심볼 …) + 값(%, 할인, 감소, 증가, N배 …), 값이 다음 줄이면 합침, '단, … 않습니다' 안내·합계(=, +)·44자 초과 제외, 최대 3개, 짧게 다듬기('이하에서'→'이하', '강화 시' 제거, OCR '2123 이하'→'21성 이하'). 결과 `sunday.benefit`(' · '로 연결), `benefitSrc:'ocr'`(본문 글자에서 찾은 'text'가 있으면 그걸 우선).
  - **자르기(sunday.png)**: 같은 OCR 줄 위치로 '이벤트 기간' 줄 ~ 마지막 혜택/안내 줄(아래 '바로가기·궁금하다면' 전)까지 + 여백 → Pillow 로 잘라 저장소 루트 `sunday.png`(새 글마다 덮어씀) → `sunday.crop = 'sunday.png?v=<id>'`. 못 찾으면 crop 없음 → 카드는 원본 이미지. OCR 기록 `sunday.ocr = {image, ok, at, tries, box, cropSize, lines(최대 40줄), error?}` — 같은 이미지는 다시 OCR 안 함, 실패는 3번까지 재시도. 1397 실측: 혜택 '어빌리티 재설정 명성치 비용 50% 할인 · 21성 이하 스타포스 파괴 확률 30% 감소', 자르기 (0,470)-(876,1103).
  - 로컬 확인: `python3 scripts/sunday_ocr.py --image 파일또는URL [--crop out.png]` (tesseract-ocr-kor, Pillow 필요). 테스트 `tests/test_sunday_ocr.py`(모의 + tesseract 가 있으면 픽스처 sunday_1397.jpg 실측).
  - 혜택 한 줄(`sunday_benefit`, OCR 전 1차): ① 제목·본문 글자에서 키워드(미라클 타임, 샤이닝 스타포스, 스타포스 … 할인/감소, 몬스터파크 … N%, 룬, 심볼 N배, 경험치/메소 N%, 큐브 할인, 솔 에르다, 몬스터 컬렉션, 주문의 흔적) 최대 3개 ' · ' ② 없으면 본문의 짧은 문장(수정/안내/기간 문구 제외) ③ 없으면 빈 값 → 사이트가 글 제목 표시. **썬데이 공지는 보통 이미지뿐이라 대개 ③(제목)** — → 그래서 아래 OCR 단계가 이미지에서 혜택을 읽음.
  - 실패해도 다른 출처에 영향 없음(경고만). 테스트: `tests/test_feed_sunday.py`(픽스처 event_sunday_1317.html = 2026-05-10 스페셜 썬데이 글, event_closed.html, event_ongoing.html — 웨이백 사본).
- API 호출량(개발 키 1,000회/일): 5분 실행 288회 × /notice 1 + /notice-update 144 + /notice-event 96 ≈ 530회/일 + 새 공지 detail. 마이너 패치는 추가 호출 0(/notice 재사용), 썬데이는 새 글일 때 detail 1회(주 1회 정도). **sunday-watch(시작 시점~11:30 KST, 20초) 최악 +541회/일 → 합계 약 1,071회/일.** (개발 키 1,000회를 약간 넘으면 키2. 새 글을 찾거나 이번 주 글이 이미 있으면 더 적음. cron 지연 때도 11:30 이후 1회는 확인.) 키는 저장소 secret `NEXON_API_KEY` (2026-10-09 설정, 개발 키). **두 번째 키** secret `NEXON_API_KEY2`(2026-10-09 설정)도 update-feed.yml 에 전달 — `nx()`가 1번 키에서 HTTP 429·401·403 또는 오류 코드 OPENAPI00007(호출량 초과)·OPENAPI00005(유효하지 않은 키)·OPENAPI00001/00002를 받으면 같은 요청을 2번 키로 다시 보내고, 이번 실행 동안 1번 키는 건너뜀(다른 오류는 전환 안 함). 둘 다 막히면 원래처럼 출처 실패 표시. 테스트 `tests/test_feed_keys.py`. (update-prices 는 Open API 를 안 써서 키 불필요.) 결과적으로 하루 한도는 사실상 키 2개분(2,000회). 할당량이 모자라면 실서비스 키로 교체: Settings → Secrets → Actions.
- 처음 실행/워터마크 없는 출처는 '지금 있는 글 = 이미 본 것'으로 처리(예전 글을 채우지 않음). 시드(2026-10-09): 사료 150276 '(추가) 리워드 드롭 관련 오류 안내'(~2026-10-21 23:59), 패치 814 '클라이언트 1.2.419(5) 업데이트 안내', 테섭 199·198, 마빡도로시 인벤 5974/7258005 '10월 테섭(라방) 일정 / 2026 한글날 이벤트 요약'(2026-09-30 02:36).
- feed.json 형식: `{version:1, updatedAt, sunday?:{…위 썬데이, crop?, ocr?}, sources:{saryo|patch|test|mabbak:{label, ok, checkedAt, lastOkAt, error}}, state:{watermarks:{notice, notice-event, notice-update, minor, test, inven:<게시판>}}, items:{saryo|patch|test|mabbak:[{id, title, url, date(ISO KST), end?, src?, board?}]}}` — id로 중복 제거, 최신순, 탭당 최대 200개. 저장 조건 = 새 글 / 출처 성공·실패 바뀜 / 워터마크 바뀜 / 3시간 하트비트(상태 시각 갱신). `GITHUB_OUTPUT`에 changed=true|false.
- 로컬 실행: `NEXON_API_KEY=… python3 scripts/update_feed.py` (옵션 `FEED_ALL=1` 모든 출처 강제, `FEED_OUT=경로`, `FEED_PROXY=http://…` nexon.com·인벤 요청에만 프록시).
- 썬데이 카드(src/app.js renderSun(), extra.css .suncard/.sun*): 소식 카드 바로 아래 `#sunCard`. 머리글 = 소식 탭과 같은 모양의 탭 하나 '☀ 썬데이'(인라인 SVG 해, #f5c518). 본문 = 이미지(crop 이 있으면 ./sunday.png, 없으면 원본; object-fit:contain) → 제목·기간 한 줄(썬데이 칸이 230px 미만이면 .tight 로 숨김) → 맨 아래 노란 띠 '이번 주 혜택' + 혜택마다 한 줄(최대 3줄, 각 줄 말줄임, 없으면 제목). **이미지 클릭 = 라이트박스**(공식 사이트로 바로 가지 않음): 어두운 배경(rgba(0,0,0,.8)) 가운데에 원본 전체 이미지(없으면 잘린 것)를 화면에 맞춰 표시, 이미지를 누르면 원본 폭으로 확대(스크롤), 바깥 클릭·✕(노란 동그라미)·Esc 로 닫기, 아래 줄에 제목·기간 + '공지 보기 ↗'(새 탭 글), 열려 있는 동안 페이지 스크롤 잠금, 닫으면 포커스 복귀. 모바일도 화면 안(✕는 안쪽 위). 글이 없으면 점선 상자 + 해 아이콘 + '아직 썬데이 메이플 소식이 없어요'. 데스크톱 높이: feedFit 이 남은 높이(예전 소식 카드 높이) h 를 **소식 1/3 : 썬데이 2/3**(사이 12px)로 나눔 — 소식은 최소 2줄 높이(132px) 보장, 썬데이 칸이 140px 미만이면 썬데이를 숨기고 소식이 전부 사용(페이지가 길어지지 않게). 모바일(≤820px)은 소식 다음 순서(order 3), 이미지 높이 min(70vh, 520px). 같은 데이터면 다시 그리지 않음(이미지 재요청 없음).
- 카드 UI(src/app.js renderFeed()/feedFit(), extra.css .feedcard/.ftab/.fit/.fpg): 탭 4개 + 안 읽은 수, 글 = N 배지·한 줄 제목(말줄임)·날짜(올해가 아니면 yy.mm.dd)·사료는 ~마감일, 클릭 = 새 탭 + 읽음. 안쪽 스크롤 없음 — 쪽 번호(최대 5개, 6쪽 이상이면 ‹ ›), 탭 바꾸면 1쪽. 카드 높이 = 남은 화면 높이(본문이 더 길면 본문 끝까지, 짧으면 화면 끝 − 아래 안내문, 따라 내려올 때도 화면 안), 쪽당 줄 수 = 그 높이 ÷ 31px(최소 2, 최대 20). 820px 이하 모바일은 본문 아래로(사이드바 display:contents + order) 고정 6줄. 출처 실패면 탭 안에 작게 '⚠ 수집 실패 · 마지막 성공 …'(오류는 툴팁). 새로고침 버튼 없음.

## 7. 구글 OAuth
- **로그인 창(팝업) 규칙 (2026-10-10, 'PC방에서 자꾸 로그인하라고 함' 수정)**: `requestAccessToken` 은 **사용자가 직접 누른 동작에서만, 그 동작당 최대 1번**(gd.ia 플래그: ☁ 구글 로그인/다시 연결·헤더 [☁ 다시 연결]·'지금 저장'(gdPush({manual:true}))·충돌 선택 버튼). 자동 동작(페이지 열기 gdConnect(false)·탭 복귀/1분 gdPull·자동 저장 gdPush·401 응답)은 **남은 토큰(gdHasTok)만 사용**, 없거나 만료/거부(401)면 팝업 없이 `gdSet('reconnect', GD_NEED_LOGIN)` → 헤더 [☁ 다시 연결]. 그 상태에서 바꾼 내용은 이 PC 에만 저장(gdChanged 가 저장 예약 안 함) → 헤더 버튼 **한 번** 누르면(gdHeaderClick → gdLogin) 로그인·3-way 병합·저장. 예전 원인: 토큰(1시간)이 없거나 만료되면 페이지 열 때·자동 저장 때 자동으로 팝업을 시도(브라우저가 막으면 '다시 연결', 안 막으면 로그인 창) + 401 이면 자동 재시도 팝업. fb26dde 의 gdPull 은 원래도 토큰이 있을 때만 돌아 원인이 아니었음. 테스트 test20.
- 클라이언트 ID: `463037848804-2ut2277bsc2cf4vpf4qb0rl7hlt9ur8c.apps.googleusercontent.com` (src/app.js 상단 `GOOGLE_CLIENT_ID`). 승인된 JavaScript 원본: `https://ggoolzip-wq.github.io` (경로 없음).
- Google Identity Services 토큰 모델(`accounts.google.com/gsi/client`) + Drive REST v3, 범위 `https://www.googleapis.com/auth/drive.appdata`(비민감 범위).
- 동의 화면은 **테스트 모드**일 가능성 → 사용할 구글 계정을 'Google 인증 플랫폼 > 대상 > 테스트 사용자'에 추가해야 함. '확인되지 않은 앱' 화면은 '계속'으로 진행. access_denied/popup_closed 등은 한국어 안내 모달.
- https 또는 localhost에서만 로그인 가능(file://에서는 ☁ 메뉴에 안내).

## 7-1. 동기화 서버 (Cloudflare Workers + D1) — 준비만, 아직 꺼 둠 (2026-10-10)
- 사용자 승인한 새 계획: 구글 드라이브 동기화를 무료 Cloudflare Workers + D1 서버로 바꿈. **1단계(코드·테스트)만 완료, 배포 안 함, 사이트 동작 변화 없음.**
- 서버: `server/` (worker.js · schema.sql · wrangler.toml · README.md, `npm install` 로 wrangler 4 — Node 22 필요, 박스에는 /home/box/.local/node22). 자세한 API·배포 순서는 server/README.md.
- 로그인 = 넥슨 Open API 키 → 서버가 넥슨 /maplestory/v1/character/list 로 확인 → account_id 해시(sha256(ID_PEPPER:id))로 사용자 찾기/만들기 → 세션 토큰(브라우저 localStorage `mapleBossTracker.svToken`, 서버는 토큰 해시만, 365일). 원본 키는 서버에 저장 안 함(저장 데이터에서도 서버가 키 필드 삭제). 한 사용자에 넥슨 계정 여러 개 연결(/api/link — 로그인 중 새 키를 등록하면 저장 전에 자동 연결).
- 데이터 = 사용자별 JSON 1개 + rev. PUT 할 때 baseRev 가 다르면 409 + 서버 내용 → 브라우저가 기존 3-way 병합(gdSync/gdMerge, 마지막으로 맞춘 내용 = localStorage `mapleBossTracker.svbase`) 후 다시 저장. 최근 10개 저장본 보관(state_history). 로그인 시도 IP별 30회/10분.
- 클라이언트: src/app.js `SYNC_API_URL`(지금 '') — 비면 구글 드라이브 그대로. 값 또는 localStorage `mapleBossTracker.syncApi`(미리 써 보기용)가 있으면 서버 모드: 같은 gd* 흐름(gdConnect/gdSync/gdPush/gdPull/gdAsk)에서 저장소 함수만 바뀜(gdFind/gdRead/gdWrite/gdRemoteChanged/gdToken → sv*; 드라이브 전용은 driveToken/driveFind/driveRead). 메타 `mapleBossTracker.svmeta`(rev 포함). ☁ 메뉴 = '본계정 키로 로그인' 버튼 + 키 입력칸 / 로그인 후 지금 저장·로그아웃·'구글 드라이브에서 가져오기 (한 번)'(구글 로그인 창 1번 → 드라이브 저장본을 이 PC 와 합쳐 서버 저장). 처음 로그인 때 서버가 비어 있으면 이 PC 데이터를 올림. 키는 서버로 안 보냄(backupData(false), 계정에는 키 대신 ah = 서버 계정 해시) → 다른 기기에서는 로그인한 키만 자동으로 채워지고 다른 계정 키는 다시 입력. 로그인 창 자동으로 안 띄움(토큰 없으면 ☁ 로그인/다시 로그인).
- 테스트: tests/test_server.py(API·보안·CORS) · tests/test_tracker23.py(브라우저 2대: 로그인·업로드·내려받기·자동 저장·당겨오기·409 병합·진짜 충돌 질문·새로고침·드라이브 가져오기·로그아웃). 둘 다 wrangler dev(로컬 D1)+넥슨 모의(tests/mock_nexon_list.py, cf_dev.py)를 스스로 띄움, wrangler 없으면 SKIP.
- 진행 (2026-10-10 03:1x KST): wrangler 로그인 완료(박스). D1 `ggoolzip-sync` 생성(id 0c815aec-…, WNAM) + 스키마 적용. ID_PEPPER 생성 → 박스 /home/box/.config/ggoolzip/ID_PEPPER (600) 백업. **Worker 배포는 막힘**: Cloudflare 계정 이메일 인증 필요(오류 10034) + workers.dev 하위 도메인 등록 필요. CORS 에 https://maple.pages.dev 추가(단 maple.pages.dev 는 이미 다른 사람이 사용 중 — 프로젝트 만들지 않음). 미리 써 보기: `SYNC_TEST_URL`(app.js)에 서버 주소를 넣고 배포하면 `https://ggoolzip-wq.github.io/?sync=test` 로 이 브라우저만 서버 모드, `?sync=off` 로 되돌림.
- 배포 완료 (2026-10-10 03:27 KST): workers.dev 하위 도메인 `bossmaple` 등록, Worker = https://ggoolzip-sync.bossmaple.workers.dev (ID_PEPPER·SITE_PASS_HASH secret 설정됨). `SYNC_TEST_URL` 에 이 주소 입력 → `?sync=test` 사용 가능. `SYNC_API_URL` 은 아직 비어 있음(실서비스는 구글 드라이브 그대로).
- 대표 키/부계정 키 (2026-10-10 03:4x KST): 로그인 = 대표 키, 로그인 후 "부계정 키 추가". 부계정 키는 대표 키 HKDF→AES-GCM 으로 암호화해 D1 keyvault 에 보관, 대표 키로 다른 기기 로그인 시 자동 복원 (계정 `main:true` 표시). 원격 스키마 적용 + Worker 재배포 완료. 테스트: test_server.py(금고 8개 항목), test_tracker24.py(브라우저 2대). 자세한 건 server/README.md.
- 사용자 분리·입장 화면 (2026-10-10 04:1x KST): **(b67: 초대 비밀번호·입장 화면 폐지 — 지금은 캐릭터 추가 창에서 본계정 키만)** 원인 = 로그아웃해도 이 PC 데이터가 남고, 새 사용자 첫 로그인 때 "서버 비어 있음 → 이 PC 데이터 올림" 규칙으로 남의 데이터가 올라감. 수정: svUser(이 기기의 마지막 서버 사용자) 기록, 다른 사용자로 로그인하면 이 PC 데이터를 비우고 서버 데이터만 사용, 로그아웃 시 비움, 이 기기 첫 로그인 + 이 PC 데이터 있음 → "이 PC 데이터를 이 계정으로 올릴까요?" 확인. 서버 모드 입장 화면(#svGate): 빈 화면 → 초대 비밀번호 → 대표 키(+API 키 받는 법) → 로그인 성공 후 사이트, 세션 있으면 바로 사이트. test_tracker25.py.
- Cloudflare Pages (2026-10-10 04:4x KST): https://bossmaple.pages.dev — 이 주소에서는 서버 동기화가 기본(SYNC_HOSTS, 입장 화면 바로), github.io 는 구글 드라이브 그대로. 배포 = tools/pages_dist.sh → _site → `wrangler pages deploy _site --project-name bossmaple --branch main`. 자동 배포: .github/workflows/deploy-pages.yml (push + 피드/가격/썬데이 워크플로 완료 후) — 저장소 secret CLOUDFLARE_API_TOKEN·CLOUDFLARE_ACCOUNT_ID 필요(없으면 건너뜀). Worker CORS = github.io + bossmaple.pages.dev.
- 2026-10-10 05:xx KST 대규모 변경: 보스 목록 [취소]/[저장](대기 중 변경은 스냅샷과 비교, 저장 전엔 수익·저장소 미반영, 서버 모드 수동 저장의 유일한 경로) · 자동 저장/로그아웃 경고/beforeunload 없음 · 드롭은 보스·아이템당 기간 1회(예전 2+ → 1로 이전) · 드롭 표에서 보스 장신구(파풀 마크 제외)·여명 세트 제외 · 탭: 보스 현황/캐릭터 별 기록(2026-10-08부터 누적, ★득템)/총 수익(시드링 획득·물욕 누적 획득, 아이콘), 주간 기록 탭 삭제(S.history 는 유지) · 개수 표기 xN · 예상 수익 = 남은 주간(12칸 중) + 미처치 월간 · 일퀘 제목 아이콘, 길드 본캐 행은 지하 수로만 · +추가 모달: 스케줄러 자동추가 옵션·이름으로 직접 추가 삭제 · 보스·난이도는 스케줄러로만. 테스트: test_tracker26·27, test_tracker11 은 다중 개수 전제라 run_all 에서 뺌.
- **친구 초대 전용 (2026-10-10)**: **(b67: 초대 비밀번호·입장 화면 폐지 — 지금은 캐릭터 추가 창에서 본계정 키만)** 기기마다 한 번 초대 비밀번호(POST /api/invite → 기기 표 `mapleBossTracker.svDevice`, 로그아웃해도 유지) → 넥슨 키 로그인. Worker secret `SITE_PASS_HASH` = sha256('ggoolzip-invite:'+비밀번호, 앞뒤 공백만 제거·대소문자 구분), 없으면 로그인 거부. 비밀번호 사본: 박스 /home/box/.config/ggoolzip/SITE_PASS (600, 사용자가 정한 값). 바꾸기: `cd server && bash set-site-pass.sh` (README). 사용량 제한: 세션별 읽기 90/분·저장 20/분, 사용자별 저장 40/분, 초대 시도 IP별 10/10분.
- 남은 일: 사용자 Cloudflare 가입 → `npx wrangler login --device`(또는 API 토큰) → d1 create · schema · ID_PEPPER · deploy → 미리 써 보기 → SYNC_API_URL 켜기. 나중 단계(미구현): 매일 18:00 KST cron 으로 maplescouter 헥사환산(캐릭터 1명으로 먼저 시험).

## 8. 사용자가 정한 동작·취향 (변경 시 사용자 확인 필요)
- **기본 다크, 라이트는 헤더 버튼으로**(b179·b182 사용자 요청 — 2026-10-12 b67 '항상 다크·테마 버튼 없음'을 대체): 기본 테마는 다크, 헤더 맨 오른쪽 `#themeBtn` 으로 라이트 전환. 새 UI 는 다크·라이트 둘 다 만들고 확인(라이트 색은 src/extra.css 의 `[data-theme=light]` 규칙).
- **초대 비밀번호 없음**(b67): 누구나 bossmaple.pages.dev 에 들어와 '캐릭터 추가'에서 본계정 키로 가입 요청 → **관리자(사용자 본 데이터) 승인 후 사용**(b68).
- 썬데이 새 글 감시: 매일 08:30·09:00 KST 시작, 실행 시작 시점~11:30 KST, **20초 간격**(최악 540회/일, 11:30 이후 시작이면 1회).
- 데이터 출처는 **넥슨 Open API 우선**, 홈페이지 HTML 스크랩은 API 실패/자료 없음일 때만 대체(2026-10-09 사용자 요청). 호출 수는 하루 한도(개발 키 1,000회) 안에서 — 이미 받은 목록 재사용.
- 썬데이 카드: 소식 카드 아래, 소식 1/3 : 썬데이 2/3, 이미지는 contain(페이지 길어지면 안 됨) + 이벤트 기간~혜택 부분만 자동 자르기, '☀ 썬데이' 탭 머리글(노란 해), 맨 아래 이번 주 실제 혜택(OCR, 혜택마다 한 줄; 못 읽으면 글 제목). 이미지 클릭 = 라이트박스(공식 사이트로 이동 X, '공지 보기' 링크만).
- **단순한 UI** 선호. 설정 탭 없음. JSON 백업(내보내기/가져오기) 없음. 로컬 프록시(serve.py) 없음.
- 일일 보스 없음. 처치 한도 고정: 캐릭터당 **주간 12 / 월간 1**(UI 없음). 월드 판매 한도 계산 없음.
- **주간 수익에서 월간 보스(검은 마법사) 제외**, '이번 달 월간 보스'로 따로 표시·월간 기록에 보관.
- 수익 = 결정석만. **드롭은 개수만 기록**(메소 환산 없음). 칩 클릭 +1, − 배지/우클릭 −1.
- 반지 상자(녹옥/홍옥/흑옥/백옥/생명) 클릭 → 결과 선택 모달 '리스트레인트 링 4레벨 / 컨티뉴어스 링 4레벨 / 둘 다 못 먹었어요'(리4/컨4/꽝). 리4·컨4는 **불꽃놀이 + 축하드립니다!**. X/Esc는 기록 안 함.
- 파티 표시: 1인은 이름만, 파티는 '아이템 (N인 분배)'. 이번 주/달 기록은 **현재 파티 인원 설정을 따름**, 기록 보관(초기화) 후에는 고정. 모든 화면에서 같은 형식·×개수.
- 결정석 가격: 보스당 단일 가격, 출처 라벨 없음, 자동 갱신만.
- 사이드바: 캐릭터 카드에 레벨 항상 표시. ('완' 도장은 사용자 요청으로 **삭제됨**.)
- 이번 주 12/12인 캐릭터 카드: **반투명 검정 덮개**(rgba(0,0,0,.55), 카드 모서리와 동일) + 가운데 '★ 이번 주 보스 완료'(★ 노랑, 글자 흰색 굵게).
  월간 보스(검은 마법사)를 **선택해 둔 캐릭터가 이번 달 아직 안 잡았으면** 그 **아래 둘째 줄**에 빨간 원형 (!) + 빨간 '검마 격파 필요'(괄호 없음, 가운데 정렬, 조금 작은 글씨 .74rem) 표시(선택 안 했으면 경고 없음 → 한 줄).
  두 줄 모두 카드 안에 들어가야 함(데스크톱·375px·320px 모바일에서 test12가 확인). (2026-10-09 변경: 예전엔 같은 줄에 '(검마 격파 안함)')
  마우스를 올리면 덮개가 0.15초 동안 사라짐(@media hover). 덮개는 pointer-events:none → 클릭·✎·▲▼·드래그 정렬 그대로. 12 미만/주간 초기화 시 사라짐. 코드: src/app.js doneOverlay(), extra.css .dov*.
- 헤더: 로고 = 메이플 **주황버섯**(몹 1210102) 실제 게임 이미지(파비콘 동일), **☁** 버튼(구글 드라이브 — 1시간 지나면 여기에 [☁ 다시 연결]). (🔄 넥슨 동기화 버튼은 2026-10-10 왼쪽 캐릭터 카드 제목 '캐릭터' 바로 옆으로 이동: 동그란 아이콘만, aria-label·title(마지막 시각) 유지, 동기화 중 회전, 모바일 32px) → 작은 메뉴(상태·구글 로그인/로그아웃·지금 저장).
- 캐릭터 추가: 사이드바 **+ 추가** 하나로 통합 모달 — 여러 넥슨 API 키 관리(이름, 가린 키, 캐릭터 목록, 삭제, + API 키 추가) → 바로 그 계정 캐릭터 목록(검색·필터·여러 명 선택 추가), 아래 '이름으로 직접 추가'. 기존 캐릭터는 ✎로 수정.
- **넥슨 API 키는 드라이브에 기본 저장**(앱 전용 숨김 폴더). 체크박스 없음.
- **'로그아웃 후 이 PC 데이터 지우기' 버튼 없음**(사용자 결정: PC방 PC는 종료 시 자동 초기화). ☁ 메뉴엔 일반 로그인/로그아웃만.
- 사이트 이름 '보스 캐릭터 관리'. 주소는 루트(ggoolzip-wq.github.io).
- 상단 탭: 보스 체크 · 수익 요약 · 주간 기록 · 총 수익 · **ㅡ(짧은 가로 구분선)** · **일퀘 현황** · **길드 현황**. 사이드바 캐릭터를 누르면 보스 체크 탭으로 이동(주간 기록·총 수익과 같음).
- 일퀘 칸 아이콘(이름 왼쪽 20px, 모바일 18px, 완료 덮개 안에도 18px로 살짝 어둡게): 세르니움~카르시온 = 넥슨 Open API `/character/symbol-equipment`의 어센틱심볼 symbol_icon(터래플), 탈라하트/기어드락 = maplestory.io GMS/270 item 1714000/1714001(그랜드 어센틱심볼, JMS/444와 픽셀 동일 — KMS 389 데이터엔 아직 없음), 몬스터파크 = maplestory.io KMS/389 item 4001864(몬스터파크 REBORN 무료 이용권), 익스트림 몬파 = maplestory.io KMS/389 NPC 9071000 '슈피겔만'(몬스터파크 맵 951000000, 흰 호랑이 버전) 얼굴·모자만 잘라냄(원본 src/assets/dqicons/xmp_src_npc9071000.png).
- 일퀘 칸은 **모든 상태에서 가운데 정렬**(아이콘+지역명, 상태 줄). **완료 칸은 항상 덮개**(편집 중 캐릭터별로 숨김 처리한 완료 칸 포함) — test14가 '완료'로 보이는 모든 칸에 덮개가 보이는지 확인.
- 일퀘 현황: 설정 탭 없이 탭 안 **편집** 토글 하나로 표시 항목(전체 칩)·캐릭터별 항목(칸 클릭)·캐릭터 카드 숨김(👁) 설정. 완료 칸 = 보스 완료 덮개와 같은 rgba(0,0,0,.55) 덮개 + 지역명/✓ 완료, 마우스를 올리면 사라짐(밑글자는 덮개가 있을 때 숨김). 코드: src/app.js renderDaily()/dqCell(), extra.css .dq*.
- 소식 카드: 왼쪽 아래, 페이지가 카드 때문에 스크롤되면 안 됨(안쪽 스크롤도 없음, 쪽 번호로). 새로고침 버튼·설정 없음. 마빡도로시 = 인벤 닉네임 검색(포털 글보다 실제 게시글 우선).
- 드롭 표: **아이템을 묶지 않음**(2026-10-10 사용자 요청 — 예전 '+N' 묶음 칩 삭제, 모든 칩 각자 아이콘·클릭 +1, 넘치면 다음 줄로 wrap). 연마석(생명/신념)·소울 에테르(1~4단계)도 각각 일반 드롭 칩(클릭 +1, 개수만). 저장 키는 원래부터 아이템별('보스|g_life' 등)이라 변환 없음. **솔 에르다의 기운**은 드롭 표 맨 앞 **정보 전용** 칩(점선 테두리, 아이콘 왼쪽 위 숫자 배지 = 확정 지급 개수) — 클릭·기록·수익 없음(src/app.js ERDA/erdaFor).
- **에테르넬 장비 조각 정보 칩**(2026-10-10): 에르다 칩 바로 뒤, 같은 모양(.drop.erda.eter, 보라 배지) — 클릭·기록·수익 없음, 왼쪽 위 개수 배지. src/app.js `ETERNAL`/`eternalFor`/`E_UP`/`E_PART`, ITEMS e_*. 출처 나무위키 '에테르넬 세트' 3. 획득처(칼로스 노말 의지 조각 3·카오스 의지 5·익스 14 / 대적자 노말 결의 조각 4·하드 6·익스 16 / 카링 이지 고리 조각 1·노말 5·하드 7·익스 18 / 흉성 노말 단편 조각 6·하드 18 / 벨로나·림보·발드릭스·유피테르 노말 1·하드 2; 앞 4보스 단체 보상, 뒤 4보스 개인 보상). '조각'(이지/노멀) 2개 = 상위 1개, 상위 10개 = 에테르넬 방어구 1개(앞 4보스 모자·상의·하의·어깨장식, 뒤 4보스 장갑·신발·망토). 아이콘 src/assets/itemicons/(2636606·2634472·2636607·2635747 = maplestory.io KMST 1170, 2638063·2639252 = GMS 270, eternal_*.png = 나무위키 파일 i.namu.wiki).
- **드롭 칩 툴팁**(2026-10-10): `title` 대신 `data-tip` + 공용 #mbtTip(마우스 올림 / 터치는 누르는 순간 표시·3초 뒤 닫힘 — 탭 클릭 동작(+1)은 그대로 / Tab 포커스). 터치 길게 누르기(contextmenu)는 −1 하지 않음(− 버튼으로 취소). **툴팁은 반지 상자(녹옥 제외)·혼돈의 칠흑 장신구 상자·에테르넬 칩에만**(2026-10-10 사용자 요청 — 나머지 칩·에르다 칩은 툴팁/title 없음, − 버튼도 aria-label 만). 첫 줄은 굵은 제목. 내용(itemTip/eternalTip): 반지 상자 = 이름 + `리4: x%` + `컨4: y%` 만 / 칠흑 상자 = 이름 + 7종(루컨마·마깃안·몽벨·마도서 선택 상자·거공·커포·고근 — 나무위키 '칠흑의 보스 세트' 5.11) / 에테르넬 = '이름 N개 (단체보상|개인보상)' + 교환·부위 (난이도·'확정 지급'·'정보 표시'·'클릭: 획득 +1' 줄 없음). 반지 확률은 **넥슨 공식 확률 공개** maplestory.nexon.com/Guide/OtherProbability/bossRingBox/ringBox{Green,Red,Black,White,Life}Jade: 4레벨 확률 = 반지 확률 × 4레벨 확률 → 녹옥 없음(1~3Lv) · 홍옥 6.92308%×10% = 0.69% · 흑옥 12.5%×20% = 2.50% · 백옥 14.28571%×35% = 5.00% · 생명 14.51613%×70% = 10.16% (리렌·컨티 동일). BOX_INFO/ring4/fmtPct. 테스트 test21.
- 시즌 보스(예: '시즌 보스 메이린')는 '매칭 안 된 보스'에 표시하지 않음(isSeasonBoss, 이미 저장된 목록도 표시 때 거름).
- 이번 주 주간 보스 처치 0회인 캐릭터: 이름 아래 'Lv · 직업 · 월드' 옆에 강렬한 힘의 결정 아이콘 + **예상 주간 수익** = 켜 둔 주간 보스(⚙ 보스 선택의 난이도·파티 인원 그대로)를 1인당 가격 높은 순 상위 12개 합(실제 수익 계산과 같은 규칙, expectedWeekly). 툴팁에 12개 목록. 1마리라도 잡으면 사라짐, 켜 둔 보스가 없으면 표시 안 함.
- 파티 인원 최대: 기본 6, **익스트림 스우 2**, **최초의 대적자·찬란한 흉성·벨로나·림보·발드릭스·유피테르 3(모든 난이도)** — PARTY_MAX/partyMax. 저장값이 한도를 넘으면 불러올 때·난이도 바꿀 때 한도로 낮춤(clampParty), 나머지 값은 그대로.
- 사이드바 캐릭터 목록: **최대 8줄**, 넘으면 목록 안에서 스크롤(fitCharList). 데스크톱에서 화면이 낮아 8줄 + 소식 카드 최소 높이가 안 들어가면 들어가는 만큼(최소 4줄) — 1280x800 은 6줄, 1920x1080 은 8줄. (고른 월드 탭의 캐릭터 기준)
- **월드 탭**(캐릭터 카드, 2026-10-10 사용자 승인 디자인): 예전 '🌐 월드' 묶음 머리글 대신 한 줄 탭 '[아이콘]스카니아 (3) ㅣ [아이콘]루나 (2)'. 탭을 누르면 그 월드 캐릭터만 표시. 밑줄 글자, 활성 = 굵은 주황(다크 #ff9a3c / 라이트 #c95a00), 마우스 올리면 주황. 선택은 기기별 localStorage 'mapleBossTracker.worldTab'. 다른 화면에서 다른 월드 캐릭터를 고르면 그 월드 탭으로 바뀜. 월드 순서 = **탭 끌어 놓기**(마우스 HTML5 DnD, 터치는 탭을 옆으로 10px 이상 끌기) → S.worldOrder(드라이브 동기화). 월드가 하나면 탭 하나. (예전 월드 ▲▼ 버튼은 없어짐)
- 월드 아이콘: 공식 홈페이지 아이콘 ssl.nexon.com/s2/game/maplestory/renewal/common/world_icon/icon_N.png(13~14px 원본 그대로 base64, tools/build_worlds.py → src/worldicons.json, 원본 src/assets/worldicons/). 번호↔월드는 maple.gg 월드 아이콘과 픽셀 100% 일치로 확인. 스카니아 8 · 베라 12 · 루나 9 · 제니스 10 · 크로아 11 · 유니온 7 · 엘리시움 13 · 이노시스 6 · 레드 5 · 오로라 4 · 아케인 14 · 노바 15 · 에오스 3 · 핼리오스 2 · 챌린저스(2·3·4 포함) 20 · 버닝* 16. 모르는 월드는 아이콘 없이 이름만.
- 캐릭터 정렬 링크(밑줄 글자 버튼, 활성 = 굵게, 마우스 올리면 다크 #ff9a3c 주황 / 라이트 #c95a00 진한 주황): **월드 탭 줄 오른쪽**, 고른 월드 안에서 적용. **기본순**(저장된 순서) / **보스 미완료순**(이번 주 12/12 안 된 캐릭터 먼저, 각 무리 안은 기본순 — 안정 분할). 저장된 순서는 안 바뀜. 미완료순 보기에서는 순서 바꾸기(드래그·▲▼) 잠금. 선택은 **기기별 localStorage 'mapleBossTracker.charSort'**(드라이브 동기화 안 함 — 보기 설정이라 기기마다 달라도 되고 드라이브 충돌 대상이 늘지 않게).
- '초기화까지 (KST)' 카드: **보스 체크 탭 오른쪽 열 맨 아래**(항상 화면 안 — 넘치면 수익 패널·결정석 가격 목록이 안에서 스크롤). 오른쪽 열은 높이 고정(100vh−172px — 위 108px + 아래 안내문 58px 를 빼서 본문이 짧아도 페이지 스크롤이 안 생김): 결정석 가격 카드가 남는 높이 전부(약 16줄 목표 — 수익 패널 최대 높이 = max(170px, 100vh−736px)) → 1920x1080 17줄·수익 패널 전부, 1280x800 11줄·수익 패널 170px(안에서 스크롤). 캐릭터가 적어 본문이 짧으면 왼쪽 소식 카드가 최소 2줄까지 작아질 수 있음(test15). (2026-10-10: 열 높이가 내용 높이라 가격 카드가 2줄만 보이던 것 수정) 그 자리(왼쪽)는 소식/썬데이 카드가 위로 올라와 채움. 오른쪽 열이 없는 다른 탭에서는 표시 안 함. 1180px 이하에서는 오른쪽 열이 아래로 쌓이며 그 맨 끝.
- 길드 현황: 길드/월드는 고정값(설정 없음, 사용자가 바꿔 달라고 하면 GUILD 상수 수정). 본캐 목록 = isMain 캐릭터(현재 UI는 본캐 1명만 지정 가능).

## 9. 알려진 한계 · 주의
- 실제 구글 로그인·실제 넥슨 키 흐름은 자동 테스트로 확인 불가(모의 응답으로 검증). 실서버 동작은 사용자 확인으로 검증해 옴.
- 공식 공지 HTML 구조가 바뀌면 파서가 0행 → Action은 기존 prices.json 유지(경고만). 이때 scripts/nexon_prices.py 수정 필요.
- 공지 표에 없는 보스 가격은 내장 기본값(src/app.js PRICE_CONFIG) 사용.
- GitHub 무료 계정: 60일간 커밋이 없으면 예약 Action이 자동 비활성화될 수 있음(Actions 탭에서 다시 켜기).
- index.html은 아이콘 base64 때문에 약 395KB.
- 몬스터파크 now_count가 캐릭터 기준인지 월드 기준인지 API 문서에 없음(실측 두 캐릭터 모두 0이라 미확인). 앱은 캐릭터 기준으로 보고 7회 이상이면 완료 처리.
- 스케줄러 일퀘·몬파 정보는 넥슨이 '접속 중·접속 종료 시'에만 갱신 → 게임 안에서 막 끝낸 퀘스트는 접속을 끊기 전엔 반영이 늦을 수 있음.
- (예전: 320px 화면에서 헤더 동기화 버튼 때문에 약 20px 넘침 — 2026-10-10 버튼을 캐릭터 카드로 옮겨 해소)
- 소식 카드 높이는 남은 화면에 맞추므로 캐릭터가 많으면(사이드바 위쪽이 길면) 1280x800에서 쪽당 2줄까지 줄어듦(최소 2줄 — 그보다 좁으면 그만큼 페이지가 길어짐).
- 인벤은 GitHub Actions(해외 클라우드 IP)를 막을 수 있음 → 실패 시 카드에 '수집 실패' 표시. 실측 결과는 11장 변경 기록 참고.
- 드롭 목록(src/app.js DROPS, RING_DROPS)은 커뮤니티 자료 기준(반지 상자 분류: 2026-09 기준).
- 신념의 연마석 아이콘은 KMS 데이터(maplestory.io KMS 389)에 아직 없어 GMS 270 item 2539003 'Grindstone of Faith' 사용. 소울 에테르 1~4단계 아이콘은 maplestory.io 미수록 → maple.ai.kr 소울웨폰 개편 글의 게임 아이콘 이미지(1~4단계 순)를 잘라 배경 제거(src/assets/itemicons/soul_ether_N.png). 공식 데이터에 올라오면 교체 권장.
- 솔 에르다의 기운 개수는 나무위키 각 보스 문서(2026-10-10 열람) 기준 — 패치로 바뀐 적 있음(림보·발드릭스 상향). 바뀌면 ERDA 상수만 고치면 됨.

## 10. 보류 중인 아이디어
- ~~테스트 서버 공지의 가격을 '다음 패치 예정 가격'으로 표시~~ → 2026-10-10 구현 (아래 b38).

## 11. 변경 기록
- 2026-10-10 (3): **동기화 서버 준비**(server/ Cloudflare Workers + D1, 기능 플래그 SYNC_API_URL — 꺼 둠, 배포 안 함) · test_server · test23.
- 2026-10-10 (2): 드롭 칩 툴팁을 반지 상자(녹옥 제외)·칠흑 상자·에테르넬에만, 반지 상자 = 이름 + 리4/컨4 · 🔄 동기화 버튼을 캐릭터 카드 제목 옆 아이콘으로 · **페이지 열 때 자동 동기화(3초 간격)**, 15분 자동 동기화 설정/타이머 제거(autoSync 삭제) · test22, test13/21 갱신.
- 2026-10-10: **구글 로그인 창 자동으로 안 띄움**(7장) · **결정석 가격 카드 높이**(오른쪽 열 높이 고정, 16줄 목표) · **드롭 '+N' 묶음 삭제**(모든 아이템 각자 칩) · **에테르넬 장비 조각 정보 칩** · **드롭 칩 툴팁(마우스·터치)** + 반지 상자 리렌4/컨티4 확률(넥슨 확률 공개) · 칠흑 상자 구성품. test20·test21 추가, test9/10/17/18 갱신, tools/build_items.py 에 e_* 아이콘.
- 2026-10-10: **레이아웃** — 캐릭터 목록 8줄 + 안쪽 스크롤, '초기화까지' 카드를 오른쪽 열 맨 아래로(화면 안 고정), 소식 카드가 위로. **캐릭터 정렬**(기본순/보스 미완료순, 밑줄 링크). **월드 탭**(공식 월드 아이콘, 탭 끌어 놓기로 월드 순서) — 예전 월드 머리글·▲▼ 대체. tools/build_worlds.py·src/worldicons.json, build.py 에 WORLD_ICONS 치환. 소식 카드 최소 높이에서 내용이 넘치면 그만큼 키우고 썬데이에서 뺌(test15 1280x800). test19 추가, test4/mock 의 월드 헬퍼 갱신, test6 드롭 칩 선택자에서 에르다 칩 제외.
- 2026-10-10: **드롭 표에 연마석·소울 에테르·솔 에르다의 기운** — 생명/신념의 연마석, 1~4단계 소울 에테르를 보스·난이도별로 추가(저장된 드롭 개수 형식 그대로), 드롭 표 맨 앞에 솔 에르다의 기운 정보 칩(왼쪽 위 개수 배지, 클릭·집계 없음). **시즌 보스 메이린** '매칭 안 된 보스'에서 제외. 보스 처치 0회 캐릭터에 **예상 주간 수익(상위 12개)**. **보스별 최대 파티 인원**(익스 스우 2, 대적자·흉성·벨로나·림보·발드릭스·유피테르 3) + 저장값 자동 낮춤. tools/build_items.py 키 g_life,g_faith,se1~4,erda. test18 추가.
- 2026-10-10: **구글 드라이브 '어느 데이터를 쓸까요?' 반복 수정** — 자동 갱신·기기 전용 값은 비교/저장 대상에서 제외(updatedAt 안 바뀜), 마지막으로 맞춘 내용 기준 3-way 자동 병합, 진짜 충돌일 때만 한 번 질문(충돌 항목만 선택, 나머지는 합침), 탭 복귀·1분마다 다른 기기 변경 확인(gdPull). 예전 메타는 묻지 않고 합침. test17 추가, test10 갱신.
- 2026-10-10: **sunday-watch.yml** 추가 — 매일 10:00~10:20 KST 5초마다 썬데이 새 글 확인(API 우선·홈페이지 대체), 찾으면 즉시 처리(OCR·sunday.png)·커밋(최신 main 에 sunday 만 병합). 최대 +241 API 호출/일. scripts/sunday_watch.py, test_sunday_watch.py.
- 2026-10-10: 썬데이 **OCR 혜택**(실제 혜택 글자, 여러 줄) + **자동 자르기 sunday.png**(이벤트 기간~혜택 상자) + **라이트박스**(이미지 클릭 시 크게 보기, 공식 사이트 대신; '공지 보기' 링크). update-feed.yml 에 조건부 OCR 단계, scripts/sunday_ocr.py, test_sunday_ocr.py(+픽스처 sunday_1397.jpg), test16 갱신. NEXON_API_KEY2 를 workflow 에 전달(workflow 권한 받은 뒤 푸시). tests/mock_nexon.py 스케줄러 응답 날짜를 오늘(KST)로(고정 10-09 라 다음 날 test14 가 깨지던 것).
- 2026-10-09: **썬데이 메이플 카드** 추가(소식 카드 아래, 소식 1/3 : 썬데이 2/3, '☀ 썬데이' 탭 머리글, 이미지 클릭 = 글, 맨 아래 '이번 주 혜택'). update_feed.py src_sunday(API /notice-event 재사용 + 새 글 detail 1회, HTML 대체). 마이너 패치도 **API(/notice) 우선, 홈페이지 검색은 대체**로 변경(사용자 요청: 가능한 곳은 넥슨 Open API 우선). test16·test_feed_sunday 추가, test_feed_minor 갱신. 예비 넥슨 키 secret NEXON_API_KEY2 + 자동 전환(호출량 초과·잘못된 키), test_feed_keys 추가.
- 2026-10-09: 마이너 패치를 '최신 2개만 유지'에서 **누적**으로 변경(사용자 정정) — 처음 2개 백필 후 새 글은 맨 위에 추가, 예전 글 삭제 안 함(탭당 200개). 워터마크 `minor`. test_feed_minor 갱신(백필·새 글 추가·삭제 안 함·재채움 없음·쪽 넘김).
- 2026-10-09: 소식 카드 **패치내역** 탭에 공지사항 '마이너 패치' 추가(6-1장, 처음엔 최신 2개만 표시하는 방식이었음 — 위 항목에서 누적으로 바뀜). scripts/update_feed.py(MINOR_RE, parse_notice_list, src_minor, apply_minor), test_feed_minor.py + 픽스처 notice_all.html, test15 모의 feed에 minor 2건(탭 수 16, 날짜순 확인), run_all에 포함. 사이트(src/index.html) 변경 없음.
- 2026-10-09: **소식 피드 카드** 추가(왼쪽 아래, 사료감지·패치내역·테섭·마빡도로시). update-feed.yml(5분 cron) + scripts/update_feed.py + feed.json(시드), secret NEXON_API_KEY(개발 키) 설정. 카드 높이 자동 맞춤·쪽 번호·N 배지/안 읽은 수(localStorage feedSeen)·수집 실패 표시. test15 추가(run_all에 15). 자세한 내용은 6-1장.
- 2026-10-09: 일퀘 칸 지역 아이콘 추가(어센틱/그랜드 어센틱심볼 8종, 몬스터파크 이용권, 익몬 = 몬스터파크 NPC 슈피겔만 얼굴; 출처는 8장). 칸 내용 모든 상태 가운데 정렬. tools/build_dqicons.py·src/dqicons.json 추가, build.py에 DQ_ICONS 치환.
- 2026-10-09: 완료 덮개 확인 — 미리보기 사진에서 단풍용사 '아르크스' 칸에 덮개가 없던 것은 미리보기 스크립트가 그 칸에 마우스를 올린 채 찍었기 때문(버그 아님). 다만 편집 중 '캐릭터별 숨김'으로 표시된 완료 칸에는 덮개가 빠지던 불일치가 있어 고침(완료면 항상 덮개). test14에 '완료로 보이는 모든 칸에 덮개(불투명도 1, rgba .55)' 확인, 아이콘·가운데 정렬 확인 추가.
- 2026-10-09: 상단 탭에 ㅡ 구분선 + **일퀘 현황**·**길드 현황** 탭 추가. 스케줄러 호출을 fetchSched()로 통일(동기화·탭 공용, 요약 캐시 mapleBossTracker.sched). 일퀘: 그란디스 8지역 일퀘·몬파·익몬(주간), 완료 덮개·호버, 레벨 잠금 줄, 편집(전체/캐릭터별/카드 숨김 → S.dq), 10분 자동 갱신. 길드: 봉사활동(스카니아) 지하 수로·플래그 레이스 점수·순위·레벨·마스터(오늘→어제 대체), 본캐 이번 주 지하 수로·플래그·주간 미션. test14 추가, mock 확장, run_all에 14 포함.
- 2026-10-09: 완료 덮개 경고를 둘째 줄로 분리 — 1줄 '★ 이번 주 보스 완료', 2줄 빨간 (!) '검마 격파 필요'(괄호 제거). 글씨 .82rem/.74rem, (!) 13px. test12 갱신(문구, 두 줄·가운데·카드 안 맞춤 데스크톱/375/320px, 터치 탭 통과).

## 2026-10-10 수익 분석 (b31)
- 제목: '주별 누적 결정석 메소', '캐릭터별 누적 결정석 메소'.
- '보스 별 누적 아이템 드랍' (`bossLootHtml`, `totalData().byBoss`): 저장된 주간·월간 기록 + 이번 주/달 요약을 보스+난이도로 합산. 난이도는 그 기록의 보스 태그 '이름(난이도)', 없으면 현재 캐릭터 설정. 칠흑 상자는 고른 장신구('cb:<key>'), 미기록분만 상자로.
- '총 아이템 획득량' (`itemTotalsHtml`): 아이템별 합계(아이콘·이름·수량만). 반지 상자는 상자 수 + 기록된 결과 리4/컨4를 시드링 아이템으로 따로(꽝은 아이템 아님, 시드링 획득 섹션과 같은 `T.ring` 집계). 칠흑 상자는 장신구로 합쳐짐(같은 장신구 직접 드롭과 합산). 0개 숨김.

## 2026-10-10 b32
- 드롭 클릭 토스트의 '저장을 눌러야 기록돼요' 삭제. 대기 중 변경(pend)이 있는 채로 상단 탭을 바꾸면 '변경사항을 저장하시겠습니까?' — 예 = `pendSave()` 후 이동, 아니오 = `pendCancel()`(스냅샷으로 되돌림) 후 이동, 바깥 닫기 = 머무름.
- 수익 분석 표 라벨: '캐릭터별 누적 결정석 메소 ＆ 누적 획득 아이템' / 누적 주간 보스 메소량 / 누적 월간 보스 메소량 / 누적 합계 / 누적 획득 아이템.
- 시드링 기댓값 `ringExp(T)`: Σ 상자 수 × `ring4(box)` (BOX_INFO = 넥슨 공식 확률 공개 bossRingBox 페이지, 툴팁과 같은 값). 홍옥 리4·컨4 각 0.69%, 흑옥 2.50%, 백옥 5.00%, 생명 10.16%, 녹옥 0.
- 에픽빔 합계: 하늘색 그라데이션 + drop-shadow 글로우 + epshine 애니메이션(모션 줄이기 시 정지), 제목 `.ept` 부드럽게. '보스 별 누적 획득 아이템'.

## b36
- 에픽빔 합계 숫자 (b37): `.epbeam` ::before = conic-gradient 대각선 4방향 프리즘 광선(epray), ::after = 흰·청록 코어 글로우(epcore). 절대 위치·pointer-events:none, 모션 줄이기 시 정지. 푸터의 localStorage/드라이브 저장 문구 삭제.
- 캐릭터 목록 (b37): 스크롤 대신 8명씩 페이지 (`CHAR_PER_PAGE`, `#charPager`). 월드 탭·정렬 변경 → 1쪽, 인원 감소 → 마지막 쪽으로, 1쪽뿐이면 숨김. `fitCharList()` 는 높이 제한 없이 즉시 반환.
- 결정석 가격 하단: (마지막 확인 …) 은 다음 줄.

## 2026-10-10 b37–b38
- 에픽빔 합계 광선: 짧고 약하게(46px, 불투명도 낮춤), ::before 가 `rotate` 360° 회전(`--epdur` = 접속마다 4~10초 무작위, EP_DUR). 모션 줄이기 시 정지.
- 칠흑 모달이 왼쪽에 붙던 원인: 바깥 막에 `.modal`(상자용: width 100%, max-width 420px) 클래스를 써서 화면 왼쪽 420px 짜리 막이 됨 → 바깥 `.modal-bg`, 상자 `.modal`. test30 에서 1920·1280·375 폭 가운데 확인(칠흑·축하·저장 묻기).
- 생명 반지 상자 결과에 '생명의 연마석'(gl, 아이콘 g_life) — 반지 결과처럼 dropOut 에 저장, 불꽃은 연마석 아이콘, 수익 분석 보스별·총 아이템에 생명의 연마석으로 합산, 시드링 요약에 표시.
- 불꽃 아이콘 42px(1.3배). 캐릭터 목록 페이지 마지막 쪽도 8줄 높이(min-height) 유지. 동기화 줄 'HH:MM KST 동기화' → '갱신완료'(시각은 title). 마지막 상단 탭 복원(localStorage mapleBossTracker.tab, 없으면 보스 현황). 수익 분석·로그인 메뉴의 드라이브 저장 안내 문구 삭제.
- **테섭 예정 결정석 가격 (b38)**: update_feed.py 가 테섭 새 글(src_test 의 새 항목)마다 본문을 받아 nexon_prices.parse_post 로 가격표를 찾고, 있으면 prices.json 의 `upcoming`{source,rows,detectedAt} 에 저장(scripts/upcoming.py add_upcoming, 실서버와 같은 줄은 넣지 않음). 실서버 rows 는 그대로. update_prices.py(본섭 12:17) 는 upcoming 을 유지하고 같은 가격이 적용된 줄을 지움(reconcile, 모두 적용되면 upcoming 삭제). update-feed.yml 이 prices_changed 일 때 prices.json 도 커밋. 사이트: 가격 카드 각 줄에 '테섭 예정 → N', 예상 결정석 수익 옆에도 '테섭 예정 → N'(예정 가격으로 다시 계산, withUpcoming), 카드 아래에 테섭 글 제목. tests/test_upcoming.py(공지 픽스처를 테섭 본문으로 사용, 10% 인하 시나리오), test_tracker31(로컬 데모, 실서버에는 데모 데이터 없음).

## 2026-10-10 b39 — 결정석 가격 갱신 방식 (비용 절약)
- **5분 피드 작업(update_feed.py)이 주 경로**: 테섭 새 글 → 본문 전체에서 결정석 표 찾기(test_prices). 있으면 prices.json `upcoming` 에 1회 저장, 없으면 `checkedAt`(마지막 확인)만 오늘(KST)로. 실서버 가격은 그대로.
- **본섭 적용(patch_prices)**: 패치내역 소스(notice-update)에 새 `update:` 글이 나오고 `upcoming` 이 있을 때만 그 공지 본문을 받아 가격표(20줄 이상, 값 정상)로 실서버 rows/source 갱신 + `upcoming` 삭제. 예정 가격이 없으면 본문을 받지 않음.
- **update-prices.yml**: (b39) 주 1회 대비 → **(b65) 다시 매일 19:00 KST**. 본섭 직접 변경·피드 누락 보완 + 매일 `checkedAt` 갱신. 피드의 새 공지 촉발 경로는 그대로.
- **사이트**: `upcoming` 이 있으면 결정석 가격 카드에 탭 '가격 / 패치 후 예상 주간 수익'. 후자는 캐릭터별 주간 상위 12개 + 월간 보스(fullExpected)를 예정 가격으로 다시 계산(withUpcoming)하고 현재 가격 대비 증감(+초록/−빨강)과 합계. upcoming 이 없어지면 탭 자동으로 사라짐. 테스트: test_upcoming.py(6·7), test_tracker31(로컬 10% 데모, 스크린샷 b39_*).
- b39: 에픽빔 합계 숫자 광선(::before/::after, 회전, EP_DUR) 삭제 → 숫자 자체에 진주빛 그라데이션(흰→하늘→연보라, eppearl 3.2s 반짝임) + 흰/하늘/보라 drop-shadow 글로우. 모션 줄이기 시 정지.

## 2026-10-10 b40
- 패치 후 예상 주간 수익: 증감 뒤 (−x.x%) — 기준은 현재 가격 수익. 금액·%는 항상 prices.json `upcoming`(진짜 테섭 공지에서 파싱한 가격) vs 현재 실서버 가격으로 계산. 무작위 없음.
- **라이브 데모 예정 가격 (임시)**: prices.json `upcoming.demo = true`, 제목 '[데모] 임시 예정 가격 (무작위 5~20% 인하, 실제 테섭 아님)'. 54개 보스·난이도 전부, 시드 20261010 로 5~20% 인하, 만 메소 단위 반올림.
  - 안전장치: `upcoming.is_demo` → update_feed.patch_prices 는 데모일 때 본섭 공지를 읽지 않고 실서버 가격을 바꾸지 않음. 진짜 테섭 글이 오면 add_upcoming 이 데모를 통째로 버리고 그 글의 가격으로 교체(섞지 않음).
  - **삭제**: `python3 scripts/remove_demo_upcoming.py && git commit -am '데모 테섭 예정 가격 삭제' && git push` (demo=true 일 때만 지움). 그러면 '테섭 예정' 표시와 새 탭이 사라짐.
- 갱신완료 뒤 시각(HH:MM). 드롭 칩 선택 = 초록 배경+테두리, ✓ 없음(크기 그대로 → 줄바꿈 안 생김).
- 캐릭터 정렬은 목록 왼쪽 아래(#charFoot, 쪽 버튼과 한 줄): 기본순 / 보스 미완료순 / 검마 정렬순(이번 달 검은 마법사 미처치 먼저, c.monthly.blackmage; 완료 캐릭터는 흐리게 + '★이번 달 검마 완료' 덮개). 기본순 외에는 순서 바꾸기 잠금.
- 버그 수정: update_prices.py 가 가격이 같으면 7일마다만 checkedAt 를 바꿔 '변경 없음'으로 끝나던 문제 → 확인 성공 때마다 checkedAt=오늘(바뀌면 커밋). 피드 작업의 테섭 '결정석 변경 없음' 경로도 checkedAt=오늘.
- b42: 일퀘 현황 10분 자동 갱신(탭 열기·60초 타이머·화면 복귀) 삭제, '10분마다 자동' 문구 삭제 → 제목 옆 🔄(#dqSync, 캐릭터 동기화와 같은 SYNC_SVG·.ibtn.sbtn; 누르면 보이는 캐릭터 스케줄러 강제 갱신). 페이지 열 때는 보스 동기화(syncAll, 3초 규칙, 넥슨 API 전용·로그인 창 없음)가 같은 스케줄러 응답으로 일퀘 캐시도 채움. 길드 탭 자동 갱신은 그대로. test_tracker33.

## 2026-10-10 b43 — 최고 전투력 (헥사 환산·hexa.json·set_hexa/check_hexa 삭제)
- 캐릭터 정보 칸: '최고 전투력' 값(억/만) + 작은 글씨 조합('장비 2 · 하이퍼 3 · 어빌 1 · 링크 1') + 'YYYY-MM-DD HH:MM 갱신'. 자료 없으면 '—'. 툴팁에 현재 프리셋 전투력(API).
- 계산: Worker server/cp.js (넥슨 Open API 만). 엔드포인트 POST /api/cp {ocid,name,key} → D1 `cp` 표(user_id, ocid PK), GET /api/cp. 키는 그 요청에만 쓰고 저장 안 함. 캐릭터당 KST 하루 1번(서버가 day 로 막음, 같은 날은 저장값 반환), 세션당 10분 60회 제한.
  - 호출 API(캐릭터당 7회): character/basic, stat, hyper-stat(프리셋 1~3), item-equipment(프리셋 1~3), ability(프리셋), link-skill(프리셋), set-effect.
  - 모델: (4×주+부)/100 × 공(마) × (1+(뎀+보공)/100) × (1.35+크뎀/100). 보정 계수 k = API 전투력/모델(현재) → 현재 조합은 API 값과 정확히 같음. 프리셋 조합 81개(장비×하이퍼×어빌×링크)는 현재 대비 변화량만 반영하고 최대값.
  - 근사(정확한 교체가 어려운 부분): 스탯 %적용 기본값·스탯%·공% 는 알 수 있는 원천(장비·어빌·링크·세트·AP)으로 추정, 하이퍼 스탯 수치는 %미적용, 설명 안 되는 나머지는 고정 · 세트는 칠흑/에테르넬/마이스터만 이름으로 다시 셈(그 외 세트 개수 유지) · 조건부 효과(N초 동안·전투 돌입 시 등) 제외 · 최종뎀·방무·유니온(프리셋 없음)·심볼·펫·캐시는 프리셋 무관이라 고정.
  - 림강혼망(렌, 2026-10-10 실제 API 응답으로 로컬 계산): 현재(장비1·하이퍼1·어빌3·링크2) API 226,966,178 = 모델 재현(보정 k=0.7654) → 최고 433,060,423 (장비 2 · 하이퍼 3 · 어빌 1 · 링크 1). k 가 1과 23% 차이 = 공식에 안 들어간 직업/숨은 값 → 프리셋 간 비율은 맞지만 절대값은 추정.
  - 스케줄(cron)은 안 씀: 서버는 사용자 키를 저장하지 않으므로(대표 키 원본 저장 금지 원칙) 사용자 키로 서버 혼자 조회할 수 없음 → 사이트에서 캐릭터 동기화가 끝날 때(syncAll finally → cpRefresh) 오늘 아직 계산 안 한 캐릭터만 요청. 동기화 서버 로그인(bossmaple / ?sync=test) 때만, github.io(드라이브 모드)는 '—'.
  - 테스트: tests/test_cp.mjs (node), test_tracker34. D1 표는 원격에 CREATE TABLE IF NOT EXISTS 로 추가함.
- b43: 캐릭터 목록 줄의 ⠿ 손잡이를 왼쪽 여백 안 absolute(폭 10px)로 → 초상화~✎ 묶음 좌우 여백 11px/11px (전에는 손잡이+간격 때문에 왼쪽 34px). test_tracker34 에서 측정.

---

# 메이플 봇2 인계 (2026-10-09 ~ 10-11, 시간순 전체 기록)

> 이 섹션만 읽어도 이어서 작업할 수 있게 썼습니다. 위쪽 섹션은 이전 봇 기록(그대로 둠). 커밋은 `git log --since=2026-10-09`.

## 0. 기본 정보
- 저장소: `ggoolzip-wq/ggoolzip-wq.github.io` (main). 소스 `src/` (app.js · extra.css · body.html · itemicons.json) → `python3 tools/build.py` 가 **index.html 한 파일**로 합침. index.html 은 커밋해야 함(빌드 결과도 커밋).
- 배포: GitHub Pages(`https://ggoolzip-wq.github.io/`) + Cloudflare Pages `https://bossmaple.pages.dev/` (push 시 워크플로 자동 배포, `tools/pages_dist.sh`). 확인: `gh run list -L 2`, `curl` 로 새 코드 문자열 grep.
- 테스트: `tests/test_tracker*.py` (Playwright, `CHROME=/usr/bin/google-chrome python3 tests/test_trackerNN.py`), 전체 `tests/run_all.sh`. 스크린샷은 `/workspace/shots/` (저장소에 커밋하지 않음 — 테스트가 저장소 안 PNG를 바꾸면 `git checkout -- '*.png'`).
- 상태: `localStorage['mapleBossTracker.v1']` = `S` (characters, history, monthHistory, missW, missM, settings…). 탭은 `mapleBossTracker.tab`.

## 1. 시간순 작업
**10-09**
- 루트 주소로 이전, UI 개편(설정 탭 제거, + 추가 통합 모달, 헤더 동기화 메뉴), 12/12 완료 덮개(★ 이번 주 보스 완료 / ! 검마 격파 필요).
- 일퀘 현황·길드 현황 탭 추가(나중에 일퀘는 삭제 — 아래 6).
- **소식 피드 카드** (`scripts/update_feed.py`, 5분 Action → `feed.json`): 사료감지·패치내역·테섭·마빡도로시, 마이너 패치 누적(최대 5쪽 탐색).
- **썬데이 메이플 카드**: `scripts/sunday_watch.py`(매일 08:30·09:00 KST 시작, 실행 시작 시점~11:30 KST 20초 간격, Open API 우선·홈페이지 대체), `sunday_ocr.py`(혜택 OCR, 자동 자르기 sunday.png), 라이트박스. 예비 키 `NEXON_API_KEY2` 를 워크플로에 전달.
**10-10 새벽**
- 드라이브 동기화 반복 질문 수정 → 구글 로그인 창 자동으로 안 띄움. 이후 **구글 드라이브 동기화는 Cloudflare 로 교체**.
- 드롭 표: 연마석·소울 에테르 각각 칩, 에르다/에테르넬 정보 칩(개수 배지, 클릭 안 됨). 툴팁은 반지 상자(녹옥 제외: 이름 + 리4/컨4 확률)·칠흑 상자·에테르넬만.
- 🔄 동기화 버튼 → 캐릭터 카드 머리글 아이콘. 페이지 로드 시 자동 동기화(3초 규칙), 주기 자동 동기화 삭제.
- **Cloudflare Worker + D1** (`server/worker.js`, `schema.sql`, `wrangler.toml`; Worker `ggoolzip-sync.bossmaple.workers.dev`):
  - 로그인 = 넥슨 Open API 키 → Worker 가 검증하고 계정 id 해시로 사용자 식별. **원본 키는 서버에 평문 저장 안 함**. 세션 토큰은 localStorage, 서버엔 해시.
  - 친구 초대 비밀번호 **(b67: 초대 비밀번호·입장 화면 폐지 — 지금은 캐릭터 추가 창에서 본계정 키만)** `SITE_PASS_HASH`(secret, 기기당 1번, 시도 제한, fail closed). 변경: `wrangler secret put SITE_PASS_HASH`. 원문은 `/home/box/.config/ggoolzip/SITE_PASS`(600).
  - 대표 키/부계정 키: 부계정 키는 대표 키(HKDF→AES-GCM)로 암호화해 서버 금고에. 세션·사용자별 요청 제한.
  - bossmaple.pages.dev 에서는 서버 모드 기본(입장 화면). 다른 사용자로 로그인하면 이 PC 데이터를 올리지 않음, 로그아웃 시 비움.
  - **서버 모드는 자동 저장 없음** — 헤더 [저장]/[취소] (스냅샷 비교), 탭 이동 시 저장 여부 물음.
- b28~b40: 취소/저장, 칠흑 상자 장신구 고르기 창, 아이콘 터짐 효과, 수익 분석 탭, 에픽빔 합계 반짝 효과, 캐릭터 목록 페이지(8개, 고정 높이), 생명의 연마석 결과, 녹색 선택 칩.
- **결정석 가격 자동화** (`scripts/update_prices.py`, `nexon_prices.py`, `upcoming.py`): 공식 패치 노트에서 가격 → `prices.json`. 테섭 공지에서 '테섭 예정' 가격 감지(`upcoming`), 본섭 패치 때 맞으면 지움(reconcile). feed 잡이 같이 돌림, 주 1회 대체 실행. 같아도 `checkedAt` 갱신. 데모 예정 가격 제거 스크립트 `scripts/remove_demo_upcoming.py`(라이브 데모는 삭제 완료).
- 헥사 환산(hexa.json) → 최고 전투력(Worker /api/cp) → **둘 다 삭제** (6 참고).
- b45~b46: 오른쪽 열 넓힘·가운데 정렬, 결정석 가격 글자 자동 맞춤(`fitPriceCard`), 아이템 항목 줄바꿈 단위, 빠뜨린 보스메소 주간/월간 그래프(`S.missW`/`S.missM`, 주간은 history 백필, 월간은 백필 없음), 일퀘 탭 삭제.
**10-10 밤 ~ 10-11**
- b48 **예비 API 키**: 추가 모달에서 계정별 예비 키(이름 예: '본계정 예비'), 같은 넥슨 계정인지 확인(캐릭터 목록/ouid), 429·`OPENAPI00007` 시 예비 키로 자동 전환해 KST 다음 날까지 사용. 서버 금고에 암호화 저장, 로그에 키 없음. '남은 호출 약 742/1000'(클라이언트 추정), 한도/전환 시 빨간 표시.
- b49~b51 **블빵**: 파티(2인 이상) 드롭 시 블빵승리/블빵패배/분배 3지선다 창(큰 아이템 아이콘 + 이름). 생명 반지 '셋 다 못 먹었어요', 반지 꽝은 라벨 없는 꽝, 축하 이모지는 Twemoji 이미지(그라데이션 clip 밖).
- b52~b53 **수익 분석 표** (아래 3).

## 2. 블빵 로직 (중요)
- 기록 키 `보스|아이템` → `c.drops`/`c.mdrops`, 결과 `c.dropOut`(반지 r4/c4/gl/x, 칠흑 `cb:<장신구>`), 모드 `c.dmode`/`c.mdmode` = `w`(블빵승리)/`l`(블빵패배)/`s`(분배)/`n`(꽝, 라벨 없음). history 에는 `아이템#인원모드` (예 `g_faith#2w`), `parseIK()` 로 분해.
- **결정석 수익은 블빵과 무관하게 항상 1/n.** 블빵패배: 수익 0 추가 없음, 축하 없음, 드롭/에픽빔 집계엔 포함.
- 1인: 창 없음. 칠흑: 장신구 고르고 → 3지선다. **반지 상자는 b53부터 블빵 창 없이 항상 분배(`s`)**, 꽝은 `n`.
- 예전 기록(모드 없음)은 예전처럼 표시.

## 3. 수익 분석 탭 (위→아래)
총 수익 → 주별 누적 → **메소왕**(누적 합계 순, 1위 왕관×2+금, 2위 은, 3위 동, 1~3위 초상화) → **득템왕 (아이템 1개 당 1점)**(블빵승리·분배·1인 포함, 블빵패배·꽝 제외; 반지는 결과로, 칠흑은 `[상자]-[장신구]`; 닉네임 뒤 선홍색 '(N점)') → **에픽빔 본 횟수**(수식어 없이 같은 아이템 합침, 칠흑은 상자 개수, 합계 숫자만) → **혼돈의 칠흑 장신구 상자깡**(장신구 7종, 0 포함, `CHAOS_PICK` 순서) → **블빵 카드 하나**(물욕 블빵 승률: 인원별 % · N승 M패, 기록 없는 인원 숨김 / 이겨서 얻은 / 져서 잃은, 구분선) → 보스 별 누적 획득 아이템(자쿰 아이콘) → 시드링 획득 타율 → 총 아이템 획득량 → 빠뜨린 보스메소(주간 노란 '!', 월간 빨간 '!') → 전체 주 목록.
- 순위 동점은 왼쪽 캐릭터 목록 기본순(`orderedChars()`).

## 4. 기타 b53
- 선택된 드롭 칩: 초록 + 가운데 SVG 체크(`.drop.got::after`, 크기 안 바뀜).
- 이번 주 수익 주황 합계만 억 단위 소수 1자리('271.3억 메소').
- 결정석 가격: 월간 보스 📅, '(가격 변동일 YYYY-MM-DD, 마지막 확인 YYYY-MM-DD)'. `prices.json.changedAt` = 현재 가격을 정한 패치 노트 날짜(지금 2026-09-17, 공지 813). `update_prices.py` 가 rows 가 실제로 바뀔 때만 changedAt 을 그 공지 날짜로 갱신.

## 5. 일반 규칙 (사용자 고정 선호 — 반드시 지킬 것)
- **기본 다크 + 라이트 전환 버튼**(b179·b182 사용자 요청): 기본은 다크. 헤더 맨 오른쪽 `#themeBtn`(☀️/🌙)으로 라이트 모드 전환(기기별 저장). 새 UI 는 다크·라이트 둘 다에서 제대로 보이는지 확인할 것. (예전 b67 '다크 전용·테마 버튼 없음'은 b179·b182 로 대체됨)
- **공용 PC 기준**(b69): 서버 모드에서 로그아웃·세션 없음 = 이 PC 의 앱 데이터 전부 삭제(처음 온 사람 상태). 로그아웃 전에 남은 변경은 서버에 저장.
- 답변·UI 문구는 **한국어**. 개수 표기는 **xN** (예 x3).
- **자동 저장 없음**: 서버 모드는 수동 [저장]/[취소]. 드롭 선택 시 토스트 없음.
- **페이지 나누기는 모두 고정 크기**: 마지막 쪽도 빈 행으로 채워 표 높이가 같고, 페이지 버튼 위치가 절대 안 움직임 (캐릭터 목록 8개, 메소왕/득템왕 10개 `rankPad`). 앞으로 만드는 모든 페이지 UI 에 적용.
- **항목은 중간에서 줄바꿈 금지**: 아이콘+이름+개수+결과(+라벨)가 한 덩어리, 안 들어가면 통째로 다음 줄.
- 글자 잘림 금지(필요하면 글자 줄이기), 1920×1080·1280×800 확인.
- 라이브 사이트에서 임의 테스트(가짜 기록 저장 등) 전엔 **먼저 물어볼 것**. 데모는 로컬에서.
- 작업 끝: push → 배포 확인 → HANDOFF 갱신 → 짧게 보고 + 스크린샷.

## 6. 삭제한 기능과 이유
- **일퀘 현황 탭**: 스케줄러 일퀘 데이터가 늦고(특히 익몬) 부정확, 사용자 요청으로 삭제(스케줄러 보스 가져오기는 유지).
- **헥사 환산 / 최고 전투력**: 넥슨 API 값이 스냅샷이라 실시간이 아니고 프리셋 계산이 불확실 → 사용자 요청으로 패널·hexa.json·스크립트·Worker /api/cp 사용 중단.
- 구글 드라이브 동기화: Cloudflare 서버 동기화로 대체. 주기 자동 동기화·본캐 뱃지 삭제.

## 7. 남은 문제
- `tests/test_tracker8.py` 가 시작부터 오류(b52 이전부터, 드롭 표 오래된 선택자) — 고치거나 새 테스트로 대체 필요.
- 넥슨 스케줄러의 익몬(익스트림 몬스터파크) 퀘스트 반영이 늦음(API 쪽 지연) — 일퀘 탭을 다시 만들 일 있으면 주의.
- 득템왕 행은 칩이 많으면 48px 보다 길어질 수 있음(그때 고정 높이 규칙이 깨짐 — 칩 줄수 제한이 필요하면 추가).

## 2026-10-11 b54
- 축하 문구: 랜덤 이모지·🎉 삭제 → '축하드립니다!' 앞에 드롭한 보스 아이콘(`celebrate(o,item,boss)`; 일반 드롭·반지 상자·칠흑 모두 boss 전달).
- 결정석 가격 오른쪽 위 '[ ] 내가 잡는 보스만 보기' (`pcMine`, localStorage `mapleBossTracker.pcMine`). 켜면 등록된 캐릭터 중 하나라도 켜 둔(스케줄러로 가져온) 보스+난이도만 한 번씩, 난이도는 따로(하드/익스트림 스우 별도). 테섭 예정 표시와 같이 동작, 패치 후 탭에서도 토글 유지(그 탭은 캐릭터별이라 필터 영향 없음). 글자 맞춤 규칙 그대로. test_tracker40 (테섭 예정은 테스트에서만 모의).
- 참고: 스케줄러 가져오기(`applyScheduler`)는 **일간/일일 보스를 일부러 건너뜀**(cycle daily skip) → 주간·월간 보스만 추적.

## 2026-10-11 b55 — 수익 분석 순위 표
- **모든 순위 표 공통** (`rankTable()` / 메소왕·득템왕은 `kingHtml`): 10개씩, 고정 크기(`rankPad`), 1쪽이면 페이지 버튼 없음. 1~3위 금/은/동 빛 + 같은 색 반짝임(`.spk` ✦ 두 개), 1~3위 앞에 초상화/보스 아이콘/아이템 아이콘.
- 정렬: 보스 동점은 결정석 비싼 쪽 먼저. 아이템 우선순위 `itemPri()`/`itemCmp()` (1 광휘 · 2 신념 연마석·칠흑(루컨마·커포 제외) · 3 생명 연마석·리4·컨4·생명 상자 · 4 소울 에테르 4→1·백옥 상자 · 5 흑옥 상자 · 6 나머지) — 동점, 아이템 칩 목록, 못 가진 아이템에 사용.
- 난이도 색: 이지 #4db8ff · 노말 #7ed957 · 하드 빨강 · 익스트림 진한 주황 · 카오스 연보라, 보스 이름 흰색, '보스 (난이도)' (`bossDiffHtml`).
- 에픽빔 집계: 반지 상자와 상자에서 나온 것(리4·컨4·상자 생명의 연마석)은 **이미 b53부터 제외**되어 있었음(결과는 outs 로만 저장). 보스가 직접 준 생명의 연마석은 셈.
- 요약 카드: 총 수익·주간·월간 큰 숫자 억 1자리, 주 평균·월 평균은 원 단위, 획득 아이템 'N종' 삭제.
- 득템왕: 제목 '득템왕', 닉네임 뒤 '(N회)' 를 닉네임과 같은 색·크기·기준선으로(`.rknm` baseline flex).
- 보스왕(득템왕 아래): 기록(주간·월간 history + 이번 주/달)의 보스 태그로 보스+난이도별 처치 횟수, 쌓아준 메소 = 실제 들어온 결정석(파티 나눔). b55부터 history perChar 에 `bvals`(보스별 실제 금액) 저장, 예전 기록은 현재 가격/파티로 추정.
- 에픽빔왕: 숫자 없는 제목 + '에픽빔 누적 횟수 N'(반짝이는 금색 `.epgold`), 순위 표. 상자깡도 순위 표(0 포함).
- 내가 가지지 못한 아이템 목록(상자깡 아래): 모든 보스 드롭 표의 누를 수 있는 아이템 중 못 얻은 것(블빵패배 제외). 칠흑 상자에서 고른 장신구 = 얻음. 반지 상자: 상자를 얻으면(결과 무관) 그 상자 얻음, 상자 결과 생명의 연마석 = 생명의 연마석 얻음, 리4·컨4는 드롭 칩이 아니라 목록에 없음. 아이템마다 1줄(결정석이 가장 싼 보스·난이도로 표시), 우선순위→가격 순. 제목 아이콘 = 첫 아이템 흑백. test_tracker41.

## b72 — 본계정 1번 줄 고정 · 부계정 이름 필수 · 키 없는 계정 캐릭터 숨김 (2026-10-12)
- **본계정 순서**: `svAfterLogin` — 로그인한 대표 키(금고 locked 아님)의 칸 = 항상 1번 줄 '본계정'. 찾는 순서 accId → 같은 키 → ah∈해시 → main 칸 → 키 없는 '본계정' → 새로 만듦(이름 '본계정', 맨 앞; 예전 `계정N` 생성 없앰). 같은 넥슨 계정의 새 키면 키를 바꿔 예전 키 버림. 같은 키·같은 ah·예전 main 칸이 따로 있으면 캐릭터 accId 를 본계정으로 옮기고 칸 삭제(중복 없음). 금고 부계정 중 ah∈해시(예전 본계정 키)는 복원 안 함 → 목록이 바뀌면 기존 `svSyncSubKeys` 로 서버 금고에서도 빠짐.
- `keyRelink`: 새로 넣은 키가 main 이면 키를 예전 칸으로 옮기지 않고, 같은 캐릭터가 붙은 키 없는 예전 칸을 본계정으로 합침 (예전엔 본계정 키가 '계정4' 같은 칸으로 옮겨가던 원인).
- **부계정 이름**: 이름 칸 placeholder 항상 '계정 이름', 자동 이름(부계정N) 없음. 이름 비운 채 **등록 버튼을 눌렀을 때만** 이름 칸 아래 빨간 '계정 이름을 입력해주세요'(`#newAccLblErr`, .lblerr) + 등록 안 함, 이름 입력하면 사라짐. 목록의 이름 칸을 비우면 예전 이름 유지(경고 없음).
- **키 없는 계정 캐릭터 숨김**: `charShown(c)`(accId 없음·계정 없음 → 보임, 아니면 key 있어야) / `vchars()`. 사이드바·보스 현황·분석 뷰·길드·이번 주 수익 패널·동기화 루프·activeChar(숨기면 첫 보이는 캐릭터)에서 사용. 데이터는 그대로 — 키 다시 등록하면(keyRelink) 다시 보임. **지난 기록(history·월 기록·누적 기록 charRecords)은 숨긴 캐릭터 것도 유지·합산** (`allRevenue(list)` — 인자 없으면 전체, 기록 저장용).
- '키 없음' 글자 전부 삭제: 키 없는 칸은 상태 비움, 이름 칸 값 비움 + placeholder '계정 이름'(빈 칸처럼), maskKey '' , 동기화 오류 문구 'API 키 미등록'. 등록 캐릭터 수에서 키 없는 계정 제외.
- 테스트: test_tracker55 (run_all 에 추가). 49/51/53/5 는 부계정 추가 때 이름을 채우도록 수정. 관련 23·24·29·46·48–54 통과, 28 은 예전부터 실패(제목 기대값).
- 스크린샷: /workspace/maple-boss-tracker/oct12j_b72_before_page.png, _before_modal.png, _after_page.png, _test_modal.png, _test_nameerr.png

## b73 — 직접 로그아웃 때 알림(토스트) 없음 (2026-10-12)
- `gdLogout`: 서버 모드 '로그아웃했습니다 — 이 PC의 데이터를…' 토스트, 드라이브 모드 '구글 드라이브에서 로그아웃했습니다' 토스트 삭제. 로그아웃 전 저장 중 뜬 '☁ 서버에 저장했습니다' 등도 `toastHide()` 로 바로 숨김. 새로고침 뒤 빈 화면에서도 알림 없음.
- 서버가 세션을 거부(401/403)할 때의 '다시 로그인' 안내는 그대로 (별도 경로, 변경 없음).
- 테스트: test_tracker53 에 로그아웃 직후·새로고침 후 토스트 없음 확인 추가. 52·53·55 통과.
- 스크린샷: /workspace/maple-boss-tracker/oct12k_b73_before_logout.png, oct12k_b73_after_logout.png, oct12k_b73_test_logout.png

## b74 — 캐릭터 추가 창: 예비 키 삭제 · '+ 계정 추가' · 키 발급 안내 삭제 (2026-10-12)
- **예비 API 키 기능 UI 전부 삭제** (bkRow 줄·이름·등록·삭제). 기존 데이터: `normState` 와 `svAfterLogin` 에서 a.bk/a.bkLabel 버림, 금고 복원 안 함. 금고에 예비 키가 있으면(`L.mainBk`/sub.bk) `svBkPurge` → 다음 `svSyncSubKeys` 가 예비 키 없이 다시 올려 서버 금고·등록부(keyreg)에서도 빠짐. 429 때 예비 키로 다시 보내는 코드는 bk 가 없으니 동작 안 함(코드는 남김).
- **부계정 추가 줄**: 미리 만들어진 빈 입력 줄 없음. 목록 = 본계정 + 키 등록된 부계정만 (키 없는 부계정 칸은 목록에 안 보임 — b72 빈 칸 표시를 대체. 데이터·캐릭터 연결은 유지, 같은 계정 키를 넣으면 keyRelink 로 그 칸에 다시 붙음). 아래 '+ 계정 추가' → `#accAddRow` 한 줄(이름 placeholder '계정 이름' + 'API키 입력' + 등록 + 취소). 등록 때 이름 비면 b72 빨간 경고. 취소·등록 완료·창 닫기 → 줄 지우고 숨김. 키가 하나도 없으면(구글 드라이브 모드) 줄을 바로 보여 줌. `accAddShow(on)`.
- '키 발급: openapi.nexon.com …' 안내 줄 삭제.
- 테스트: test_tracker55 에 b74 확인 추가. test36(예비 키 전용) 삭제·run_all 에서 뺌. 46·48·49 는 예비 키 기대값 제거, 4·5·13·23·49–55 는 '+ 계정 추가'로 줄 열고 입력. 통과: 4 5 23 24 29 46 48 49 50 51 52 53 54 55 (13 은 예전부터 :8787 문제).
- 스크린샷: /workspace/maple-boss-tracker/oct12l_b74_before_modal.png, oct12l_b74_after_modal.png, oct12l_b74_after_addrow.png, oct12l_b74_test_addrow.png


## b75 — 보스 목록 저장 문구 · 저장 안 한 변경 확인 · 수익 기록 창 · 빈 칸 빨간 테두리 (2026-10-12)
- 보스 목록 [저장]: 하단 알림('저장했습니다'·'☁ 서버에 저장했습니다') 없음 → [취소] 왼쪽에 초록 '저장이 완료되었습니다.'(`.pdone`, 3초 뒤 사라짐, `pendDoneAt`). `svSaveNow(quiet)`.
- 저장 안 한 변경(pend)이 있을 때 탭 이동·다른 캐릭터 선택 → `pendGuard(go)`: 가운데 창에 그 캐릭터 사진(avatar)+이름 위에 '지금까지의 변경사항을 저장하시겠습니까?' 예/아니오. 예=저장 후 이동, 아니오=버리고(알림 없이) 이동, 바깥 클릭=머무름. `svAsk(msg,btns,head)` 에 head 인자 추가. (따로 '닫는' 캐릭터 패널은 없어서 탭·캐릭터 선택에 적용)
- '수익을 기록할까요?' 창: 바깥(배경) 클릭 = 아무것도 안 함(창 유지). 빈 금액 기록하기 → '금액을 입력해주세요.' + 빨간 테두리.
- 빈 칸 빨간 테두리(규칙 8): 수익 금액, 부계정 이름·API 키(이름 비면 b72 빨간 글 + 테두리, 키 비면 테두리 + 알림), 본계정 키 칸(svMainKey), 캐릭터 이름(fName).
- 테스트: test_tracker56 (run_all 추가). 25·31·37·47·51·55 통과.
- 스크린샷: /workspace/maple-boss-tracker/oct12m_b75_before_save.png, _before_guard.png, _before_rev.png, oct12m_b75_after_save.png, _after_guard.png, _after_rev.png, oct12m_b75_test_rev.png

## b76 — 득템 분석 '아이템 판매 누적 수익' (2026-10-12)
- 제목 '아이템 판매 수익' → '아이템 판매 누적 수익'. 제목 아이콘 = 표에서 판매 건수가 가장 많은 아이템(분배 인원 합산, 같으면 itemCmp 순), 기록 없으면 메소 아이콘.
- 총 판매 수익(주황) '32.5억' → '32.5억 메소'. 줄 금액은 기존 meso() 그대로('…억 …만 메소').
- `totalData().sales` 키 = 아이템#인원 ({n,m,i,p}; r.p = 기록 때 나눈 인원). 같은 아이템도 1인/2인 분배/3인 분배… 따로 줄·따로 건수. 줄마다 '1인'·'N인 분배' 표시(.slp), 한 줄 고정(nowrap, 긴 이름은 말줄임), 가로 스크롤 없음(390px 확인).
- 테스트: test_tracker57 (run_all 추가), test47 제목 기대값 수정. 47·57 통과.
- 스크린샷: /workspace/maple-boss-tracker/oct12n_b76_before_sales.png, oct12n_b76_after_sales.png

## b77 — 관리자 버튼이 안 보이던 문제 (2026-10-12)
- 원인: b67 이후 서버 모드 로그인 상태의 헤더 버튼(#gBtn)은 바로 '로그아웃' 이라 ☁ 메뉴(gdMenu)를 열 길이 없음 → 메뉴 안의 '👑 관리자 — 가입 승인'(#svAdminBtn)에 갈 수 없었음. 로그인 경로·SV_ADMIN_KEY('1')·gdMeta.on·svAdminCheck 는 정상(라이브에서 실제 키로 확인).
- 수정: 헤더 오른쪽 위 [로그아웃] 바로 왼쪽에 '👑 관리자' 버튼(#svAdminHdr, 어두운 바탕 노란 글) — 관리자이고 로그인 중일 때만, 새로고침 뒤에도(svAdminCheck → gdRender). 누르면 가입 승인 창(openAdmin).
- 라이브 확인(실제 관리자 키, 화면·로그에 키 없음): 로그인 직후·새로고침 뒤 버튼 보임, 눌러서 관리자 창 열림, 확인 후 로그아웃. 'bot-check' 세션 1개 삭제(백업 /workspace/backup/b77_sessions_before_20261012_151011.json, 600). 사용자 'Windows' 세션 2개는 그대로.
- 참고: 사용자 데이터 vault:'none' = 서버 금고에 부계정 키 없음(b64 키 초기화 뒤 부계정 키를 다시 등록하지 않음 — 예상된 상태). 계정 칸 4개 중 키 있는 건 본계정 1개뿐 → b72 규칙으로 캐릭터 22명 중 본계정 8명만 보이고 14명은 숨김(데이터 유지, 부계정 키를 '+ 계정 추가'로 다시 넣으면 다시 보임).
- 테스트: test_tracker52 에 헤더 관리자 버튼(로그아웃 왼쪽, 새로고침 뒤, 비관리자 없음) 추가.
- 스크린샷: /workspace/maple-boss-tracker/oct12o_b77_before_header.png, oct12o_b77_after_header.png, oct12o_b77_after_reload.png, oct12o_b77_test_header.png

## b78 — 관리자 창: 차단 → 강퇴, 사용 중 10명씩 쪽 번호 (2026-10-12)
- 서버 `POST /api/admin/decide {action:'kick'}`: 그 사용자의 users 행 + user_id 로 묶인 모든 표(state·state_history·sessions·accounts·keyvault·keyvault2·keyreg·acct_role·seen·approval·cp; `USER_TABLES`, /api/account DELETE 와 공통) 삭제 → 넥슨 계정·키가 완전히 풀려 같은 키로 다시 오면 새 사용자(승인 대기). 관리자 자신·ADMIN_USER 는 강퇴 불가(400 self). block/unblock 동작은 예전 호환으로 서버에 남김(화면에는 없음).
- 화면: '사용 중'의 [차단] → [강퇴], 누르면 확인 창 '<캐릭터 이름>\n정말 강퇴할까요? 이 사용자의 등록 키와 데이터가 모두 삭제됩니다.'. 아래 '차단 · 거절' 칸 삭제. 예전 '차단' 사용자는 '사용 중'에 '(예전 차단)'으로 보이고 강퇴 가능(지금 라이브에는 0명).
- 거절(승인 대기의 [거절])은 그대로: 상태 rejected 로 남김(데이터는 처음부터 없음) — 같은 키로 요청을 반복하지 못하게. 목록에는 안 보임. 필요하면 나중에 거절도 삭제 방식으로 바꿀 수 있음.
- '사용 중' 10명씩 + 쪽 번호 버튼(1, 2, …, 11명 이상일 때만) `admPage`.
- 배포: D1 전체 백업 /workspace/backup/b78_before_20261012_151637.sql (600) 후 Worker 배포. 라이브에서는 실제 사용자를 강퇴하지 않음 — 버튼·창만 확인, 강퇴 동작은 로컬(test_tracker52)에서 확인.
- 스크린샷: /workspace/maple-boss-tracker/oct12p_b78_before_admin.png, oct12p_b78_after_admin.png, oct12p_b78_test_admin.png, oct12p_b78_test_pages.png

## b79 — 결정석 가격 카드 '마지막 확인' 시각 (2026-10-12)
- prices.json `checkedAt` = KST 전체 시각(ISO, 예 2026-10-12T19:00:12+09:00). `scripts/update_prices.py`(매일 19:00 KST Action·touch) 와 `scripts/update_feed.py`(새 공지 촉발 경로, 날짜가 바뀐 첫 실행만 — `checkedAt[:10]` 비교) 둘 다 now ISO 저장.
- 화면: '(가격 변동일 2026-09-17, 마지막 확인 10.12 19:00)' — `ckText()` 가 KST 'MM.DD HH:MM'. 예전 날짜만 있는 값은 그대로 표시. 가격 변동일은 그대로. 한 줄(390px 확인).
- 현재 prices.json 의 checkedAt 은 오늘 Action 실행 시각(커밋 57a3549, 10:53:33 KST)으로 채움 — 다음 19:00 실행부터 자동.
- 테스트: test_tracker58 (run_all 추가), test_upcoming 기대값(날짜 → ISO) 수정.
- 스크린샷: /workspace/maple-boss-tracker/oct12q_b79_before_foot.png, oct12q_b79_after_foot.png, oct12q_b79_test_foot.png

## b80 — 관리자 강퇴 뒤 하단 알림 없음 (2026-10-12)
- `admDecide`: action==='kick' 이면 '강퇴했습니다 — …' 토스트 안 띄움 (승인·거절 알림은 그대로).
- 테스트: test_tracker52 에 강퇴 직후 토스트 없음 확인 추가. 라이브에서는 실제 사용자를 강퇴하지 않으므로 로컬 서버 화면으로 확인.
- 스크린샷: /workspace/maple-boss-tracker/oct12r_b80_before_kick.png (로컬, 알림 있음), oct12r_b80_after_kick.png (로컬, 알림 없음)

## b81 — [저장] 즉시 (2026-10-12)
- 측정(라이브, 실제 데이터 22캐릭·54KB): render 26ms, contentSig 1ms — 화면은 빠름. 느렸던 원인 = [저장] 뒤 서버 저장(구독 키 동기화 + 원격 변경 확인 + PUT, 3번 왕복 ≈0.5s~수 초)이 끝날 때까지 버튼이 켜진 채(svUnsaved) 남고, 탭/캐릭터 이동 확인(예)도 그 저장을 기다렸음.
- 수정: `pendSave` = 이 PC 에 바로 확정 + '저장이 완료되었습니다.' + 버튼 꺼짐 → `svPushBg()` 가 뒤에서 서버 저장(기다리지 않음). 저장 중(`svPushing`)엔 버튼 꺼둠, 실패하면 버튼 다시 켜지고 헤더 '⚠ 저장 안 됨'(누르면 다시 저장) + 뒤에서 최대 3번 더 시도(1.5·3·4.5초). 탭/캐릭터 이동 '예'도 바로 이동.
- 테스트: test_tracker59 (서버 1.5초 지연에도 클릭 20ms 안에 확정, 뒤에서 서버 반영, 끊김 → 경고 → 다시 저장). 25·31·53·56 통과.
- 스크린샷: /workspace/maple-boss-tracker/oct12s_b81_before_save.png (라이브 이전: 저장 뒤에도 버튼 켜짐), oct12s_b81_test_save.png (저장 직후 버튼 꺼짐·완료 문구, 서버 지연 중), oct12s_b81_localtest_save.png


## b82 — 키 없는 계정 캐릭터를 모든 합계에서 제외 (2026-10-12)
- `visibleCharIds()` / `visHist(h,ids)` 추가(규칙 9). `totalData()` 의 주간·월간 기록(지난 기록 + 이번 주/달)을 보이는 캐릭터 id 로 걸러 total·cleared·crystals·items 다시 계산 → 결정석 분석(누적 수입·주별 차트·보스왕·빠뜨린 보스메소…), 득템 분석(누적 득템·득템왕·에픽빔왕·판매 수익·블빵…) 등 totalData 를 쓰는 모든 표·차트. 빠뜨린 보스 계산(missW)도 숨은 캐릭터 제외. b72 의 '지난 기록은 숨은 캐릭터도 합산' 결정을 대체.
- 기록(S.history·monthHistory)은 그대로 저장 — 키를 다시 등록하면 합계 복귀(test_tracker60). 기록 안에 id 가 없거나 지금 목록에 없는(삭제된) 캐릭터 기록도 빠짐.
- 스크린샷: /workspace/maple-boss-tracker/oct12t_b82_before_total.png, _before_loot.png (라이브 이전: 숨은 캐릭터 포함), oct12t_b82_after_total.png, _after_loot.png, oct12t_b82_test_total.png

## b83 — 득템 분석 '보스 득템왕' 카드
- 득템왕과 에픽빔왕 사이에 새 카드(`bossLootKingHtml`, #bossLootKing)를 추가했습니다. 열은 순위 / 보스(난이도) / 득템 횟수 / 득템 목록(아이콘 칩, 이름은 툴팁)입니다.
- 득템 횟수: totalData의 byBoss[slot|dl].cnt를 씁니다. 드롭 표에 기록한 아이템 1개가 1회입니다. 반지 결과로 생기는 파생 아이템은 세지 않습니다. 규칙 9에 따라 보이는 캐릭터만 집계합니다.
- 제목 아이콘은 1위 보스 초상화입니다. 1~3위 보스 이름은 지역 색(`BOSS_REGION`)을 씁니다.
  - 아케인 이전: 흰색
  - 아케인: 연두
  - 검은 마법사: 검정 글자에 밝은 테두리/글로우
  - 세르니움~도원경(gr1): 하늘→파랑 그라데이션
  - 아르테리아 이후(gr2): 분홍→핫핑크 그라데이션
  - 여기에 .spk 반짝임이 붙습니다.
- table-layout: fixed와 nowrap/ellipsis로 한 행을 한 줄로 유지하고 가로 스크롤을 없앴습니다. 600px 이하에서는 칩 이름과 행 아이콘을 숨깁니다. 페이지는 10개씩(rankPage.bloot)입니다.
- 테스트: test_tracker61.

## b84 — 길드 현황 '지하 수로' 카드
- '본캐 지하 수로'를 '지하 수로'로 바꿨습니다. 제목 아이콘은 수로 보스 아르카누스입니다(`SURO_ICON`, Fandom Mob_Arcanus.png를 잘라 64px WebP로 넣음).
- ★ 본캐 기준을 없앴습니다. 대신 제목 옆 '+ 캐릭터 추가'에서 여러 캐릭터를 골라 추가하고, 행마다 ✕로 제거합니다.
- 고른 목록은 `S.settings.suroChars`(id 배열, 동기화됨)에 저장합니다. 값이 없으면 처음 한 번 기존 본캐(isMain)로 채웁니다.
- 보이는 캐릭터만 표시하고 후보에 올립니다(규칙 9). 스케줄러 갱신(tabTick) 대상도 이 목록입니다.
- 테스트: test_tracker62.

## b85 — 길드 현황 '+ 길드 추가'
- 고정 길드 '봉사활동'(GUILD 상수)을 지웠습니다. 길드 카드 제목 옆 '+ 길드 추가'에서 보이는 캐릭터의 (월드, 길드)를 중복 없이 보여 주고, 여러 개를 골라 추가합니다.
- 고른 길드는 `S.settings.guilds=[{world,name}]`(동기화됨)에 저장하고, 길드마다 ✕로 제거합니다.
- 캐릭터 길드는 character/basic의 character_guild_name을 `c.guild`/`c.guildAt`에 저장합니다. 동기화할 때마다 갱신하고, 후보 목록을 열었을 때 아직 길드 정보가 없는 캐릭터만 한 번 불러옵니다.
- 길드마다 랭킹(수로 type 2, 플래그 type 1, Lv·마스터)을 불러와 캐시합니다(localStorage `mapleBossTracker.guild2`, 키는 world|name).
- 테스트: test_tracker63.

## b86 — '프리미엄 PC방' 훈장 경고
- 동기화할 때 보이는 캐릭터마다 `/maplestory/v1/character/item-equipment`를 1번 호출합니다(`fetchMedal`).
- item_equipment(현재)와 item_equipment_preset_1~3을 모두 봅니다. 그중 item_equipment_slot(또는 part)가 '훈장'인 아이템 이름에 '프리미엄 PC방'이 있으면 `c.medal={bad,where[],at}`로 표시합니다.
- 사이드바 캐릭터 카드에 `.medalwarn` 띠를 씌웁니다.
  - 반투명 빨간 띠에 '훈장 잘못 착용중'을 표시하고, 0.7초 빛줄기(mwShine)가 반복됩니다.
  - 2.4초마다 옅어져서(mwFade) 레벨과 EXP가 보입니다.
  - pointer-events:none이라 카드 클릭과 드래그가 그대로 되고, 카드 높이도 변하지 않습니다.
  - title에 어느 프리셋인지 적습니다.
- 숨은 캐릭터는 표시하지 않습니다.
- 실제 데이터 확인(2026-10-12): 응답 필드 이름은 item_equipment_slot '훈장', item_name '프리미엄 PC방'입니다.
- 테스트: test_tracker64.

## b87 — 키가 없을 때 모든 탭 빈 화면 (규칙 10)
- **규칙 10 (상시):** 보이는 캐릭터가 없으면(API 키 미등록, 또는 키 없는 계정의 캐릭터뿐이면) 모든 탭(보스 현황·결정석 분석·득템 분석·길드 현황, 앞으로 추가할 탭 포함)이 탭 내용 대신 보스 현황과 같은 `emptyView()`를 보여 줍니다(🍁, '캐릭터를 추가해 보세요', '+ 캐릭터 추가 (API 키로 불러오기)').
- `render()`에서 탭별 렌더러를 부르기 전에 이 조건으로 분기합니다. 새 탭을 추가할 때도 이 분기를 지나야 합니다.
- `renderTabView`(길드 자동 갱신)도 빈 상태에서는 탭 내용을 그리지 않습니다.
- 테스트: test_tracker65(모든 TABS × 빈 상태 / 키 없는 계정).

## b88 — 예전 테스트 정리 (전부 통과)
- **원인 1:** 7개 테스트(9, 10, 12~16)가 포트 8787을 썼습니다. 이 박스에는 01:28부터 다른 http.server가 8787에서 /workspace/maple-boss-tracker(옛 복사본)를 서비스하고 있어서, 테스트가 옛 index.html을 검사했습니다.
  - 각 테스트에 고유 포트(8871~8877)를 주었습니다.
  - 새 테스트 61~65도 고유 포트(8881~8885)로 옮겼습니다.
- **원인 2:** b75의 '저장하시겠습니까?' 확인창(pendGuard) 때문에 캐릭터 전환이 멈췄습니다.
  - `tests/_legacy.py`를 `import _legacy` 하면 그 확인창에서 자동으로 '예'를 누릅니다(테스트 7, 8, 9, 10, 12, 14, 15, 16, 18, 27).
  - `_legacy.LEGACY_KEY`는 가짜 키입니다. 키 없는 계정의 캐릭터는 숨겨지므로(b72/b82) 예전 테스트의 계정에 이 키를 넣습니다(27은 넥슨 호출도 막음).
- **지금 동작에 맞춰 기대값을 고친 테스트:**
  - 8: r_red가 이제 누를 수 없는 회색 칩이라 진 힐라 r_black으로 바꿨습니다. .ringsum이 없어졌고, 새로고침하면 마지막 탭이 복원됩니다.
  - 9, 30: b79 가격 문구.
  - 13: 이름 칸에 먼저 포커스.
  - 14: settings.guilds와 suroChars를 씁니다.
  - 15: 새 글은 7일 이내(FEED_NEW_DAYS)만입니다. 아래에 썬데이 카드가 있습니다.
  - 27, 28: 제목의 아바타 글자.
  - 30: 고정 길드 삭제.
  - 35: 총 아이템 획득량 카드 위치.
  - 57: b87 빈 화면.
- 결과: run_all의 tracker 4~65와 test_upcoming/feed_*/sunday_*/server가 모두 통과했습니다(2026-10-12 17시경).

## b89 — 보스 득템왕 1~3위 효과 글씨 굵기 2배
- 1~3위(지역 색 효과 `.rg-*`)의 보스 이름 `.bdn`: 700 → 900(최대) + 같은 색 `-webkit-text-stroke` .6px(검마는 흰 테두리 .5→.8px). 900이 최대라 테두리로 2배 굵기 느낌을 냅니다.
- 같은 줄의 난이도 표시 `.dlv`(예: '(익스트림)', '(하드)'): 800 → 900 + `-webkit-text-stroke:.6px currentColor`.
- 4위 이하는 그대로(이름 400, 난이도 800, 테두리 없음).
- CSS: src/extra.css 끝. 테스트: test_tracker66(포트 8886). 스크린샷: /workspace/maple-boss-tracker/oct12z_b89_before_bossloot.png, oct12z_b89_after_bossloot.png.

## b90 — b89 취소
- 사용자 요청으로 b89(1~3위 이름·난이도 900 + text-stroke)를 되돌렸습니다. src/extra.css의 b89 규칙을 삭제해 b89 이전과 같습니다(이름 700, 검마 테두리 .5px, 난이도 800/익스트림 900, 테두리 없음).
- test_tracker66은 이제 이 b89 이전 값을 확인합니다. 스크린샷: /workspace/maple-boss-tracker/oct12z_b90_before_bossloot.png, oct12z_b90_after_bossloot.png.

## b91 — 관리자 창: 부계정 접기, 강퇴는 본계정만, 등록 날짜
- '사용 중' 목록: 부계정은 본계정 아래에 접혀 있습니다. 본계정 줄의 '▽ 부계정 N' 버튼으로 펼치고(△) 접습니다(`admOpen`, 다시 그려도 유지).
  - 10명씩 쪽 번호는 본계정 수로 셉니다.
  - 부계정 줄에는 강퇴 버튼이 없습니다(같은 자리는 빈칸).
- 모든 줄의 강퇴 버튼 자리 옆에 '등록 날짜 : YYYY-MM-DD'(KST)가 있습니다. 모르면 '-'.
- 서버(/api/admin/users): 사용자마다 `regAt`(본계정 키 등록 시각)과 `alts:[{label,name,world,level,chars,regAt}]`를 줍니다.
  - 부계정 = 저장된 데이터의 settings.accounts 중 본계정이 아닌 것. 대표 캐릭터 = 그 계정(accId)의 최고 레벨 캐릭터. 키·해시는 내보내지 않습니다.
- D1: `acct_role.created_at` 열을 추가했습니다(Worker ensureSchema가 ALTER, 원격에는 직접 실행). 넥슨 계정(키)이 처음 등록된 시각입니다.
  - acct_role 쓰기는 upsert로 바꾸어 created_at을 유지합니다(예전 INSERT OR REPLACE는 매번 지웠음).
  - 채우기: 기존 행은 accounts.created_at으로 채웠습니다(원격 4행 모두 main, 모두 채워짐). 그 밖에는 NULL → '-'.
  - 백업: /workspace/maple-boss-tracker/d1backup/b91_pre.sql (2026-10-12 18:04 KST).
- server/node_modules를 설치했습니다(`cd server && npm install`). 이제 cf_dev 테스트(test_server, 52 등)가 SKIP하지 않고 실제로 돕니다.
- 테스트: test_tracker67(UI, 모의 목록, 포트 8887), test_server_b91(wrangler dev, 포트 8890/8891).

## b93 — 관리자 전용 경매장 최저가 (크롬 확장, 개인용)
- **위험 (사용자가 감수하기로 결정):** 넥슨 경매장 웹 API(api.mskr.nexon.com)는 공개 API가 아닙니다. 이용약관 위반 위험이 있는 개인용 도구이며, 관리자(ADMIN_USER) 한 사람만 씁니다.
- **크롬 확장** `extension/` (Manifest V3, 빌드 없음). 묶음: /workspace/maple-boss-tracker/bossmaple-price-ext.zip, 설치 방법은 `extension/설치방법.txt`.
  - chrome://extensions → 개발자 모드 → '압축해제된 확장 프로그램을 로드합니다'.
  - 엔드포인트와 헤더는 github.com/oyc0401/maple-auction-mcp(2026-07 실측)를 따릅니다:
    - GET /v1/accounts, /accounts/{id}/gameWorlds/{w}/characters로 최고 레벨 캐릭터를 찾습니다.
    - GET /market/web/daily-limit으로 남은 검색 횟수를 봅니다.
    - POST /market/web/items/searches/tool-tip(exactMatch 이름 검색, 1회 소진)으로 새 검색을 만듭니다.
    - GET /searches/{searchKey}/tool-tip?sortType=PRICE_PER_ITEM_ASC는 횟수를 쓰지 않습니다.
    - 헤더: x-platform PC_WEB, x-client-version 1.0.1, x-device-id.
  - 검색 줄이기: 아이템마다 searchKey를 저장해 두었다가 다음에는 GET으로 다시 봅니다. 만료됐을 때만 POST합니다. 남은 검색이 10회 미만이거나 429가 오면 멈춥니다. 첫 실행은 약 26회 소진입니다.
  - 쿠키: `fetch(credentials:'include')`로 브라우저가 쿠키를 붙일 뿐입니다. 쿠키와 세션은 읽지도 내보내지도 않습니다. host_permissions는 api.mskr.nexon.com뿐입니다.
- **다리:** content.js(bossmaple.pages.dev, localhost)와 페이지가 window.postMessage로 주고받습니다(src 'bossmaple-page' ↔ 'bossmaple-ext'; ping/hello, refresh → prices, takePending).
  - 팝업의 '최저가 갱신'은 예비용입니다. 결과는 다음에 대시보드가 열릴 때 넘어갑니다.
  - 설치방법.txt에 공용 PC(PC방) 안내를 넣었습니다: 다 쓴 뒤 넥슨 로그아웃, 확장 삭제.
- **대시보드:** 👑 관리자 창 맨 위 '경매장 최저가'에 '최저가 갱신' 버튼이 있습니다. 확장이 없으면 '크롬 확장을 먼저 설치해주세요'와 설치 단계를 보여 줍니다.
  - 관리자가 페이지를 열었고 확장이 있으면 하루 한 번(KST 날짜 기준) 자동으로 실행합니다.
  - 대상: 칠흑·여명·광휘·해머·보장·연마석 세트(혼돈의 칠흑 장신구 상자·응축된 힘의 결정석 제외).
  - 결과 {item, lowestPrice(메소), time}은 PUT /api/admin/prices로 보냅니다(관리자만, D1 meta 'admin_prices', 더 새로운 시각만 덮어씀). localStorage 'mapleBossTracker.admPrices'에도 둡니다.
  - '수익을 기록할까요?' 창(관리자만): 금액 칸을 최근 최저가(억)로 채우고 전체 선택합니다(수정 가능). 제목 아래에 '최저가 측정 시간 - YYYY-MM-DD HH:mm'(KST)을 씁니다. 값이 없으면 예전 안내 문구입니다.
- **확인 안 됨:** 실제 넥슨 경매장(로그인 세션 없음)에서는 시험하지 못했습니다. 응답 모양(searchKey, items[].itemName/pricePerItem, search.remaining)은 MCP 소스 기준입니다.
  - 실제 크롬에 확장을 로드해 보는 시험도 못 했습니다. 브랜드 크롬은 --load-extension을 막습니다.
  - 테스트는 모의로만 했습니다: test_ext_core.mjs(모의 경매장 API), test_tracker68(가짜 content script 흉내, 포트 8893), test_server_b91의 b93 부분.
- 함께 고친 것:
  - 관리자 창의 최저가 칸은 `<div>`입니다. `.admsec:nth-of-type(2)` = '사용 중'이 그대로라 test52, test67이 통과합니다.
  - test_tracker26은 키 없는 계정 숨김(b72/b82) 때문에 실패하고 있었습니다. `_legacy.LEGACY_KEY`를 넣고, 실패하면 종료 코드 1을 냅니다.
  - test_server: b94 이후 KF 로그인도 새 사용자를 만듭니다. 그래서 KI 로그인이 하루 새 데이터 제한(IP별 'newuser')에 걸렸습니다. 그 앞에서 newuser 카운터만 지웁니다.

## b94 — 지운 부계정 키를 대표 키 칸에 넣으면 승인 없이 들어가던 문제 (2026-10-12)
- 신고: 부계정 키를 지운 뒤 그 키(다른 넥슨 계정)를 '본계정 API키 입력'에 넣었더니 승인 대기 없이 바로 들어감.
- 운영 D1 조사(키 원본은 보지 않고 해시 앞 8자리만): 그 키의 넥슨 계정은 관리자 데이터가 아니라 **따로 있던 사용자 59c922c2**에 연결돼 있었음. 이 사용자는 2026-10-10 04:27 KST(b68 가입 승인 전)에 그 키로 한 번 로그인해서 생긴 데이터(캐릭터 2개)임. b68은 'approval 행 없음 = 승인됨(예전 사용자)'으로 보기 때문에, 18:59 KST 로그인 때 승인 확인 없이 세션이 나왔음.
- 같이 찾은 더 큰 구멍: 부계정 삭제(`PUT /api/subkeys`)가 keyreg만 지우고 **accounts 연결은 남겼음**. 관리자 데이터에는 역할도 키 등록도 없는 넥슨 계정 해시 5개가 남아 있었고, 그 키 중 하나를 대표 칸에 넣으면 **관리자 데이터로 로그인**되는 상태였음.
- 고친 것 (server/worker.js):
  - `/api/login`: 찾은 연결이 그 사용자의 main 역할이 아니면 처리를 나눔.
    - 그 사용자에게 다른 역할 기록이 있으면 남은 연결로 보고 accounts(와 sub 역할)를 지운 뒤 새 가입으로 처리함 → 승인 대기.
    - 그 사용자에게 역할 기록이 하나도 없으면 예전 사용자로 보고, approval 행이 없을 때 pending을 넣음(관리자 제외).
  - `PUT /api/subkeys`: 목록에서 빠진 sub 역할 계정은 accounts와 acct_role(sub)에서 지움. 역할이 없는 예전 연결과 main은 그대로 둠.
  - health v 'b94'.
- 정책 변경: b62의 '지운 부계정 키는 계속 sub_key 403'이 이제 '연결 해제 → 새 가입(승인 대기)'으로 바뀜. test_server.py 기대값을 고쳤음(/api/link로만 붙은 D도 목록 저장 때 해제).
- 운영 데이터 정리:
  - 백업: /workspace/maple-boss-tracker/d1backup/oct12z_pre.sql
  - 59c922c2 → approval pending, 그 사용자의 세션 삭제. 데이터는 유지했고, 관리자 창에서 승인하거나 강퇴하면 됨.
  - 관리자 데이터에 남아 있던 main이 아닌 연결 5개 삭제(accounts 4개만 남음).
- 테스트: 신규 test_server_b94(승인 모드, 포트 8894/8895)를 run_all.sh에 넣었음. test_server, test_server_b91, test_server_b94 통과.

## b95 — 계정 키 삭제 = 키·연결만 완전히 지움, 기록은 숨김, 같은 계정 다시 연결하면 다시 보임 (2026-10-12)
- 신고: 캐릭터 추가 창에서 부계정을 지우고 같은 키를 다시 부계정으로 넣으면 '이미 등록된 부계정 API입니다.'가 뜸.
- 원인:
  - 그 키의 넥슨 계정에는 따로 생긴 데이터 59c922c2가 있었음. b94에서 승인 대기로 바꾼 사용자이고 캐릭터 2개가 있음.
  - `/api/keycheck`·`/api/subkeys`는 '캐릭터 없는 빈 데이터'만 옮길 수 있게 해서 409 sub_key가 났음.
  - 관리자(ef4ca70b) 쪽 서버에는 남은 키나 연결이 없었음: keyreg·금고 0개, sub 역할 0개, accounts 4개 모두 main.
  - 클라이언트 쪽 문제도 있었음:
    - 삭제 버튼이 계정 칸을 지우고 캐릭터를 '계정 미지정'으로 바꿔서, 캐릭터가 숨겨지지 않고 다시 보였음.
    - localStorage `svSubSig`에 키 원본이 JSON으로 들어 있었음.
- 고친 것:
  - 서버 `absorbable()`: 다른 데이터가 이 넥슨 계정만으로 되어 있고, 캐릭터가 없거나 승인 안 됨(대기·거절·차단) 상태면 지우고 부계정으로 옮김. 관리자 데이터는 제외. keycheck·subkeys·link에 적용.
  - 새 `POST /api/unlink` (인증 필요):
    - `{key,bk,ah}`: 그 키의 keyreg와 main이 아닌 연결·역할을 지움.
    - `{all:true}`: 대표 키 삭제. 금고(v1·v2), keyreg, main이 아닌 연결·역할을 전부 지움. 대표 계정 연결(main)은 데이터 주인 표시라 남김.
  - 클라이언트 삭제:
    - 키·예비 키만 지우고 계정 칸(ah = 넥슨 계정 해시)과 c.accId는 남김. b72/b82 규칙으로 기록은 숨김.
    - 대표 계정(main, 또는 main 표시 없는 예전 데이터의 첫 줄)을 지우면 모든 계정 키를 지움.
    - 지운 뒤 /api/unlink를 호출함.
  - 다시 넣을 때 keyRelink는 ah가 같은 칸을 먼저 찾고, 없으면 예전처럼 ocid로 찾음.
  - svSubSig는 해시로 바꿨고, 예전 '['로 시작하는 서명은 지움.
- b94 보안 규칙은 그대로: 지운 계정 키를 대표 칸에 넣으면 새 사용자(승인 대기). 그 뒤 부계정으로 다시 넣으면 그 대기 데이터를 지우고 옮김.
- 운영 D1: 백업 /workspace/maple-boss-tracker/d1backup/b95_pre.sql. 지울 남은 키·연결은 없었음.
- 테스트:
  - test_server_b94에 b95/b95u 항목 추가: 삭제 → 다시 추가 성공, 대표 삭제 → 부계정 연결·금고·keyreg가 비고 대표 키 재로그인은 그대로, D1에 키 원본 없음.
  - 신규 test_tracker69(UI, 포트 8899): 삭제 → 숨김·키가 저장되지 않음 → 같은 키 다시 → 같은 칸으로 다시 보임 → 대표 삭제 → 모든 키 삭제·숨김.
  - 스크린샷: /workspace/maple-boss-tracker/oct12z_approval_after_altdel.png, oct12z_approval_after_readd.png.

## b96 — 캐릭터 정보: 프리미엄 PC방 훈장 경고 줄
- 보스 현황 왼쪽 캐릭터 정보 카드에서, 주간 보스 수익·주간 보스 처치·이번 달 월간 보스 칸 바로 위에 경고 줄을 보여 줍니다. 조건은 `c.medal.bad`(b86의 현재+프리셋 1~3 감지 그대로)입니다.
  - 문구: '프리미엄 PC방 훈장을 착용한 캐릭터 입니다.'(조금 큰 글씨).
  - 아이콘: 실제 '프리미엄 PC방' 훈장 아이콘입니다(maplestory.io KMS 389 item 1142145, `src/assets/itemicons/1142145.png` → itemicons.json 'pcmedal'). 왼쪽 위에 빨간 '!' 삼각형을 겹칩니다.
  - title에 어느 프리셋인지 적습니다.
- 다른 캐릭터에는 나오지 않습니다.
- 테스트: test_tracker71(포트 8896).
- 주의: tools/build_items.py에는 넣지 않았습니다. 다시 돌리면 'emo_' 아이콘이 빠지므로 itemicons.json에 직접 추가했습니다.

## b97 — 보스 순위 동점은 어려운 난이도 먼저
- 순서: 익스트림 > 하드 = 카오스 > 노말 > 이지 (`DIFF_RANK`, `diffRank(d)`: 키 'hard'와 표시 이름 '하드' 모두 받음, 모르는 값은 맨 뒤).
- 바꾼 곳:
  - 보스 득템왕: 횟수 → 보스 순서 → (예전 가나다 localeCompare 대신) 난이도.
  - 보스 별 누적 획득 아이템: 보스 순서 → 난이도.
  - 보스 처치 순위(bossKills): 횟수 → 난이도 → 결정석 가격.
- itemsInline의 mode 정렬은 난이도가 아니라(분배/블빵) 그대로입니다.
- 테스트: test_tracker70(포트 8895). 스크린샷: /workspace/maple-boss-tracker/oct12z_diffsort_before.png, oct12z_diffsort_after.png.

## b98 — 넥슨 API 자동 값은 동기화 충돌로 묻지 않음
- 문제: '어느 데이터를 쓸까요?'에 'zetking - medal', '랑트킹 - guildAt' 같은 항목이 나왔습니다. 두 기기가 각자 넥슨 API에서 다시 받은 값이 달라서였습니다.
- 캐릭터의 `medal`(b86 훈장 확인), `guildAt`, `guild`(b85 길드 후보)를 GD_LOCAL_RE에 넣었습니다.
  - 그래서 비교 서명(contentSig)에서 빠지고, 충돌 목록에도 나오지 않습니다.
  - 병합 규칙: medal은 `at`이 더 최근인 쪽, guildAt은 큰 값, guild는 이 기기 값(비어 있으면 상대 값).
  - 이미 있던 sync/image/exp와 같은 방식입니다.
- level/job/world는 넣지 않았습니다. 수동 캐릭터는 사용자가 직접 고치는 값이라 다른 기기의 수정이 사라집니다(test17). API 캐릭터는 두 기기 값이 보통 같아서 충돌이 나지 않습니다.
- 수로 데이터(settings.suroChars)와 길드 목록(settings.guilds)은 사용자가 고르는 값이라 그대로 둡니다.
- 테스트: test_tracker72(포트 8897), test17/test47 통과.

## b99 — 길드 현황 아이콘
- '길드' 제목 앞 🛡️ → '길드의 축복' 아이콘 (현행 보라색 G 선물상자, 아이템 2432290, maplestory.io KMS 389 icon → src/assets/itemicons/2432290.png, itemicons.json 'guildbless'). 길드의 축복은 스킬이 아니라 '길드 정기 지원' 스킬로 받는 소비 아이템이라 아이템 아이콘을 사용.
- 길드 이름 앞: 그 길드의 마크. refreshGuild에서 guild/id → guild/basic 호출(길드당 2회, 7일 캐시 guildC[k].mark={src,at}, 랭킹 갱신 시에도 유지). guild_mark_custom(base64) 우선 → guild_mark(https URL) → 없거나 로드 실패 시 기본 🛡️.
- 테스트: tests/test_tracker73.py (포트 8898, Nexon API mock).
- 미검증: 실제 Nexon guild_mark_custom 이 접두사 없는 base64 PNG(앞에 data:image/png;base64, 붙임)인 실제 응답. 실제 길드로 실데이터 확인 안 함.

## b101 — 크롬 확장: '최저가 갱신' 후 경매장 로그아웃 문제
- 증상: 관리자 창 '최저가 갱신'을 누르면 넥슨 경매장 사이트에서 로그아웃됨.
- 원인(추정, 실제 넥슨 세션으로는 확인 못 함): 확장 백그라운드(service worker, 출처 chrome-extension://)가 경매장 사이트와 다른 임의의 x-device-id 로 api.mskr.nexon.com 을 직접 불렀고, 시작 때 월드 18개 캐릭터 조회를 동시에 보냄 → 같은 로그인 세션이 다른 기기·다른 출처에서 몰아서 쓰인 것으로 보여 넥슨이 세션을 끊었을 가능성이 가장 큼. 확장은 로그아웃·인증 주소를 부르지 않았고 쿠키도 건드리지 않았음(코드 확인).
- 수정 (확장 1.1.0): 검색은 이미 열린 경매장 탭 안의 content script(auction.js)에서 사이트와 같은 출처·Referer·세션으로 실행. 사이트가 쓰는 기기 id(localStorage 의 device 값, 쿠키 아님)를 그대로 사용. 요청은 한 번에 하나, 0.7초 간격. 401/403 이면 즉시 멈춤(재시도 없음). 탭을 열거나 닫지 않음, 경매장 탭이 없으면 안내만. 백그라운드는 더 이상 넥슨에 직접 요청하지 않음.
- 테스트: tests/test_ext_core.mjs 에 동시 요청 없음·간격·인증 주소 미호출·401 즉시 중단 추가. zip 재생성(/workspace/maple-boss-tracker/bossmaple-price-ext.zip), 설치방법에 '경매장 탭 열어 두기'·'예전 버전 삭제' 추가.
- 미검증: 실제 크롬·실제 경매장 로그인 상태에서 로그아웃이 더는 안 생기는지, 사이트의 실제 device id 저장 이름.

## b102 — 지운 부계정이 관리자 창에 남던 문제 + 관리자 창 속도
- 원인: 관리자 목록(/api/admin/users → userInfo)이 부계정을 '저장된 데이터(settings.accounts)의 본계정 아닌 칸 전부'로 셌음. 부계정 키를 지워도 클라이언트(b95)가 칸(이름·ah)을 남겨 캐릭터를 숨기는 방식이라, 서버 연결(acct_role 부계정 행·keyreg·금고)은 이미 다 지워졌는데도 칸이 3개 남아 '부계정 3'으로 보였음. (실서버 D1 확인: 그 사용자 acct_role 부계정 행 0, keyreg 0, keyvault2 0, 데이터 안 칸 4개 = 본계정 + 키·ah 없는 부계정1~3.)
- 규칙(사용자): 부계정 삭제 = 키·연결·계정 칸·관리자 목록 등 모든 흔적 삭제, 캐릭터 기록만 숨김으로 남김.
- 수정
  - Worker: 부계정 = 데이터의 칸 중 서버에 살아 있는 부계정 연결(acct_role role<>'main')이 있는 것만.
  - 클라이언트: 부계정 삭제 시 계정 칸을 통째로 지움(accForget), 칸 id 만 S.settings.goneAccs 에 남겨 그 캐릭터를 숨김(charShown). 본계정 칸은 예전처럼 남김(다시 넣으면 보임).
  - 예전 흔적: 실서버 D1 에는 그 부계정의 키·연결 행이 이미 0개(정리할 행 없음). 사용자 데이터 안에 남은 키·해시 없는 칸 3개(이름만)는 Worker 수정으로 관리자 창에 안 보임. 로그인 때 자동으로 지우는 정리는 넣었다가 뺐음 — 예전 본계정 중복 칸(test55)의 캐릭터까지 숨겨지는 위험이 있어서.
- 관리자 창 속도
  - Worker: /api/admin/users 의 사용자마다 D1 쿼리 2개(N+1)를 표 3개 한 번씩 batch 로 바꿈, 안 쓰는 필드(savedAt·createdAt·decidedAt) 뺌, ?prices=1 이면 최저가도 같은 응답에(요청 2개 → 1개). acct_role(user_id) 인덱스는 이미 있음.
  - 클라이언트: 이 탭의 지난 목록(sessionStorage, 로그아웃 때 지움)으로 바로 그리고 뒤에서 새로 받음. 승인·거절·강퇴는 누르자마자 목록 반영, 요청은 뒤에서, 실패하면 되돌리고 '처리하지 못해 되돌렸어요' 알림. 처리 후 목록 전체 다시 받기 없음.
  - 측정(로컬 wrangler dev + 로컬 D1, 사용자 41명·각 캐릭터 12개, tests/bench_admin.py): GET /api/admin/users 중앙값 173ms → 16ms, 응답 12.8KB → 10.0KB. 거절 POST 자체 16ms→15ms(원래 빠름)인데 예전엔 그 뒤 목록 전체를 다시 받아야 화면이 바뀜 → 이제 클릭 즉시(0ms) 반영. 창 열기 = 캐시가 있으면 즉시. 실서버 D1 은 쿼리마다 왕복이 있어 N+1 차이가 더 큼(실측 안 함 — 관리자 키 사용 금지).
- 테스트: test_tracker77(부계정 삭제, 관리자 낙관적/되돌림/캐시), test_server_b91(키 없는 칸 안 보임, ?prices=1, unlink 후 0개), test69·b95 기대값을 새 규칙으로 변경.
- D1 백업: /workspace/maple-boss-tracker/d1backup/alts_pre.sql (스키마 변경 없음).
- 미검증: 실제 사용자 브라우저에서 다음 로그인 때 칸 정리·저장. 다른 기기 데이터와 합칠 때(gdMerge) 지운 칸이 되살아나는지는 따로 확인 안 함.


## b104 — 크롬 확장 삭제, '최저가 갱신' = maple.ai.kr 시세
- **삭제**: `extension/` 폴더 전체, 확장 zip, PostMessage 다리(bossmaple-ext/page), 확장 감지·'확장 없음' 안내, test_ext_core/test_ext_dom. (b101 확장 수정도 함께 사라짐 — 넥슨 경매장에 우리 쪽이 요청하는 일 없음)
- **출처**: https://maple.ai.kr/blog/item-price-tracker-2026 (API 없음, Next.js 페이지 HTML 안에 일별 기록 JSON). robots.txt: `/blog/` 허용(막힌 곳 /pf/ /admin/ /book/). 단위 억 메소, 본서버/챌린저스 중 **본서버(main)** 값만, 하루 1번 바뀌는 일별 시세(실시간 최저가 아님).
- **Worker** `GET /api/admin/maple-prices` (관리자만, 비관리자 403): 페이지 1번 받아 `parseMai` 로 가장 최근 날짜만. **같은 KST 날짜에 이미 받았으면 meta `mai_cache` 재사용(바깥 요청 0)**. 테스트용 `MAI_URL` var.
- **화면**: 버튼 이름 '최저가 갱신', 힌트 '최저가 측정 시간 - YYYY-MM-DD HH:mm'(KST) 그대로. 누르면 1.2~3초×(1.0~1.5 실행 배율) 무작위 대기(항상 ≥1초) 뒤 요청 1번 → 수익 기록 창 금액 자동 채움. 페이지에 없는 아이템은 그대로(채움·시간 안 바뀜). 작은 글씨 '출처: maple.ai.kr (본섭 일별 시세)'.
- **이름 맞춤** (`MAI_CODE`, 도우미 조사 maple-ai-price-map.json 18개 + 반지 상자 결과 2개): 루컨마·언더컨트롤·마깃안·몽벨·마도서*·거공·커포·고근·창뱃·미트라*·근원의 속삭임·죽음의 맹세·황홀한 악몽·굶주리는 핏빛 원혼·불멸의 유산·파풀마·연마석(스카)*·신마석(스카)*·리4·컨4. (*근사: 사이트=마도서/미트라 장비, 우리=선택 상자; 생명·신념의 연마석=스카니아 값). 실제 페이지(2026-10-12 기록)에서 20개 모두 읽힘 확인.
- **테스트**: test_tracker68 재작성(대기≥1초·요청 1번·3개 갱신·출처·채움·없는 아이템 그대로·비관리자 없음), test_server_b91 에 b104 4개(403·최신 날짜/본섭만·브라우저 UA 1번·같은 날 캐시).
- **스크린샷**: oct12z_b104_before/after_admin.png, oct12z_b104_before/after_revmodal.png
- **확인 못 한 것**: 실제 Cloudflare 에서 maple.ai.kr 이 Worker 요청을 막지 않는지(로컬 curl 은 200), 관리자 실제 계정으로 버튼 누르기(MAPLE_ADMIN_KEY 안 씀). 페이지 구조가 바뀌면 '시세 표를 읽지 못했습니다' 오류로 보임.
- b105 병합 스크린샷(main): /workspace/maple-boss-tracker/oct13_b105_before_bossking.png · oct13_b105_after_bossking.png

## b106 (2026-10-13)
- 최저가 갱신: 요청 전 무작위 대기(1.2~4.5초) 제거, 누르면 바로 채워짐. 서버는 여전히 하루 1회만 maple.ai.kr 접속(같은 날 캐시).

- b112 후속 (15:19 KST): 동기화 서버(Worker ggoolzip-sync) 배포 완료 — 버전 ab5820ec. GET /api/prices 가 로그인 없이 200 + 공용 시세 반환 확인. 이제 모든 사용자·기기가 관리자가 갱신한 같은 시세를 봄.

- b114 배포 (15:31 KST): GitHub secret CLOUDFLARE_API_TOKEN 이 무효(9109)라 deploy-pages 실패 → 봇 컴퓨터에서 새 토큰으로 `wrangler pages deploy` 직접 배포. GitHub secret 교체 필요.
- b114 후속 (15:32 KST): GitHub secret CLOUDFLARE_API_TOKEN 을 새 토큰으로 교체 → deploy-pages 자동 배포 성공 확인.

## b169 (2026-10-15 KST) 넥슨 키를 서비스용으로 교체 (값 미기재)
- GitHub Actions 시크릿 `NEXON_API_KEY`, `NEXON_API_KEY2`(예비 키)를 사용자 제공 서비스용 키(`live_`)로 덮어씀. 값은 어디에도 기록하지 않음.
- Worker에는 넥슨 키 시크릿 없음(사용자가 보낸 키만 프록시). wrangler.toml엔 NEXON_BASE URL만 있음.
- 박스의 `NEXON_API_KEY`는 개발용(`test_`) 봇 시크릿이라 에이전트가 변경 불가. 박스 스크립트는 `NEXON_API_KEY_CHECK`(서비스용)를 우선 사용할 것.
- update-feed workflow_dispatch 1회 실행으로 동작 확인.

## b170 (2026-10-15 KST) 넥슨 공지 빠른 감시 — 서비스 키로 서버가 1분 내내 확인
- 요청: 사용자가 준 넥슨 **서비스용 키**(live_, 초당 500·일 2천만)로 할 수 있는 공용 정보를 전부 1초 주기로.
- 구조: Worker 시크릿 `NEXON_SVC_KEY`(stdin 으로 등록, 값 미기재) → `server/worker.js` `feedCron`: cron(매 1분)이 깨면 약 55초 동안 `/notice` · `/notice-update` · `/notice-event` 목록을 **한 번에 1개씩 번갈아** 최대 44번 조회(≈1.25초 간격 → 같은 목록 기준 ≈3.75초마다). 응답이 직전과 같으면 문자열 비교만(CPU 절약), 다르면 해석.
  - 새 글: 업데이트 공지 → 패치내역(`update:N`), 공지 제목 '마이너 패치' → 패치내역(`minor:N`), 공지·이벤트 상세(1회, 회차당 최대 4건)에 '메이플 운영자' 수령 → 사료감지(`notice:N`/`notice-event:N`, 수령 기한 포함), 이벤트 제목 '썬데이 메이플' → 썬데이(썸네일 이미지, OCR 혜택은 나중에 GitHub 이 채움).
  - D1 `nx_feed`(k: wm 워터마크 / items 탭별 최근 30개 / sunday / chk 확인 시각). 처음엔 지금 목록을 '이미 본 것'으로(백필 없음). id 는 feed.json 과 같은 형식 → 사이트에서 중복 없이 합침.
  - 엔드포인트: `GET /api/feed`(신규), 그리고 `GET /api/live` 응답에 `feed` 필드 추가.
- 왜 1초가 아닌가(무료 플랜, 실제 문서 확인 developers.cloudflare.com/workers/platform/limits): cron 1회당 **외부 서브요청 50개**(유튜브 라이브 1개 사용, 상세 조회 여유 4개 → 목록 44개), cron CPU 10ms. 1분 = 60초에 3목록 × 1초 = 180개 필요 → 불가. 유료(월 $5, 서브요청 10,000)면 1초 가능(FEED_MAX_LIST 만 올리면 됨). Durable Object 알람 1초 방식은 무료 DO 요청 10만/일·duration 13,000GB-s/일을 거의 다 써서(86,400 알람/일 ≈ 11,000GB-s) 보류.
- 사이트(`src/app.js`): 소식은 라이브 폴링(창이 보일 때만 30초, 기존)에 실려 오는 `feed` 를 `feedItems`/`feedSun` 에서 feed.json 과 합침 → **Worker 요청 증가 0**. 30초 근거: 무료 Worker 요청 10만/일 중 cron 1,440 제외, 창을 띄워 둔 방문자 1명이 30초 폴링이면 하루 최대 2,880회 → 동시 상시 접속 약 34명분. 더 짧게 하면 그만큼 수용 인원이 줄어듦.
- 그대로: GitHub update-feed(5분, 테섭·인벤·썬데이 OCR·결정석 가격표·feed.json 커밋), sunday-watch, update-prices. 캐릭터·길드·스케줄러(사용자 본인 키) 손대지 않음. 유튜브 라이브 감지 그대로(같은 cron 에서 병렬).
- 테스트: run_par.py 전체 통과(190초), 서버 테스트 Node22 로 따로(test_server·b91·b132 통과), 모의 넥슨으로 feedCron 확인(새 업데이트/마이너/사료/썬데이 감지, 외부 요청 48개 ≤ 50).

## b173 (2026-10-15 KST): 탭 복귀 시 디지털 숫자 다시 카운팅 + 그래프 디지털 숫자 카운팅
- 상단 탭을 다른 탭으로 바꿀 때 `TIR_LAST`(자리별 마지막 값)와 새 `TSV_SEEN`을 비워서, 돌아온 탭의 디지털 숫자가 다시 0부터 카운팅된다. 시작은 여전히 IntersectionObserver(보일 때)라 스크롤해야 보이는 숫자는 보일 때 시작.
- 그래프 안 SVG 디지털 숫자(`tirSvg`, 점 위 금색 값)도 그래프가 화면에 들어올 때(b139 `inview`) 0→최종값 1.2초 카운팅(`tsvAnim`). `tirSvg`는 `data-st`(최종 글자)·`data-sa`(cx,yb,h)를 남기고, 6번째 인자가 있으면 {tr,inner}만 돌려준다. 소수 자리·콤마·단위(억/조)는 최종 글자와 같은 형식, 끝나면 최종 글자 그대로.
- 매분 자동 갱신 재렌더(같은 탭, 같은 값)는 카운팅 안 함(키 Set 유지). reduced-motion 이면 없음. 카운팅 없던 작은 보조 문구(tsm)는 그대로.
- 그래프 축 눈금 글자는 tirSvg 가 아니라서(일반 글씨) 대상 아님.
- 테스트: 신규 `tests/test_tab_recount.py`(포트 8879, run_all.sh 추가) — 첫 진입 카운팅, 같은 탭 재렌더 안 돎, 탭 복귀 직후 run, 끝나면 최종값. 전체 병렬 통과(test58 의 '마지막 확인 2026-10-11' 날짜 검사 4건은 변경 전 main 에서도 실패 — 날짜/가격 데이터 의존, b171 영역).

## b172 (2026-10-15 KST): 금색 디지털 = 24K 순금 + 로고 크게
- 금색 디지털(로고 '메록지', 이번 주 수익 총 메소, 누적 수입 총 수익, 그래프 금색 숫자) 주황기 제거 → 시안 04 '24K 순금'.
  - `src/app.js` 그라데이션 `#tirY`: #fff6c8 / #ffd700 / #d4af37 (이전 #fff0be / #ffcf6e / #f0a532).
  - `src/extra.css` 끝 b172 블록: 테두리 rgba(255,215,0,.6), 빛 rgba(255,200,0,…) (세기·반경은 그대로).
- 로고 크기: `.logo-d .logo-g` 높이 1.05em → 1.85em (600px 이하 1.55em). 헤더 높이 92px 그대로, 1400px·390px 가로 넘침 없음.
- 시안: /workspace/maple-boss-tracker/b172_gold_*.png, 전후: b172_cmp_{1400,390}_{header,total}.png
- 테스트: tests/run_par.py 전부 통과(CHROME=/usr/bin/google-chrome).
## b175 (2026-10-15 21:09~21:20 KST): 1~3등 효과 글씨 1.3배
- src/extra.css 끝: 금·은·동(md-gold/silver/bronze) 행의 효과 글씨(.spk: 캐릭터명·보스명·득템왕 상위 아이템명, 이번 주 수익 순위 이름), 순위 숫자(.rkno .rkn), 점수(.sc-gold/silver/bronze)를 font-size:1.3em. 4등 이하 그대로. 중첩 .spk는 1em(이중 확대 방지).
- 적용 표: 메소왕, 득템왕, 보스 득템왕, 같은 순위 표 템플릿(rankTable 공용), 이번 주 수익 패널 순위 이름(rp-nm).
- 모바일(≤600px) 메소왕 상위 이름 줄바꿈 금지(한 글자씩 꺾이던 것 방지), 표는 기존 가로 스크롤.
- 사진 /workspace/maple-boss-tracker/b175_cmp_{1400,390}_{before,after}.png

## b176 (2026-10-15 21:22~21:35 KST)
1. 캐릭터 카드 '이번 주 주간 보스 수익' 밑 결정석·아이템 판매 → 한 줄(`.cisub.cione`, .86rem, 모바일 .8rem·줄바꿈 허용).
2. 이번 주 수익 패널: 주보 결정석 N개 금액 / 검마 결정석 N개 금액(.rp-cm, 이번 주 검마 없으면 줄 숨김) / 이번주 획득 아이템 — 보조 줄 .82rem(점 글꼴·원래 색·글로우 없음 유지).
3. 누적 수입·누적 득템 제목 옆 `weekTag(n)` = 'M/D부터 · N주차'.
4. 평균 공통 함수 `doneAvgs(T)`/`avgDone`/`avgTxt`: `totalData(true)` = 진행 중인 주 제외(이번 주에 잡은 검마 기록도 제외), 월 평균 = 끝난 달만. 끝난 기간 없으면 '주(월) 평균 집계 중'. 적용: 누적 수입 총 수익·주보 누적·검마 월 평균, 득템 분석 총 판매 수익·총 득템 주 평균 (src의 평균 표시는 이 5곳뿐 — 그래프 평균선·랭킹·기대수익은 평균 계산 없음). 합계는 그대로 이번 주 포함. 테스트 tests/test_avg_done.py.
5. 로고 주홍(#tirV #ffd2b8/#ff5a1f/#d9381e, 테두리·빛 255,80,30 계열). 총 판매 수익 = tgoldv(24K 금).
6. 선택 상태 탭(상단 탭·seg·ftab/fpg/cpg·pc-tabs/pc-kind·wtab·캐릭터 칩) 글로우 → 사파이어(--sap #3d7bff/--sap2 #6aa8ff, 빛 40,110,255). 나머지 Ice Blue Whisper 유지.
- 테스트 갱신: 19, 30(사파이어 색), 81, 92(검마 줄 분리), 99(끝난 주 평균).

## b178 (2026-10-15 21:38~ KST)
1. 캐릭터 정보 "이번 주 주간 보스 수익" 큰 숫자 아래 `결정석 N · 아이템 판매 N` 줄(.cisub.cione, #ciCry/#ciSale) 완전 삭제 (src/app.js). CSS 규칙은 무해해서 남김.
- 테스트 갱신: 84 (줄이 없음을 확인). 전후 사진: /workspace/maple-boss-tracker/b178_cmp_{1400,390}.png (예시 데이터).
- 테스트: 병렬 전체 실행. test84는 포트 8900을 다른 클론(/workspace/repo)의 남은 http.server가 잡고 있어 오판 → 포트만 바꿔 재실행 통과. test27 "income panel" 실패와 test9 "foot shows new date"는 b178 이전 커밋에서도 같음(기존 문제, 종료코드 0).

## b181 (2026-10-15 KST) 라이트 모드 디지털/연한 글씨 대비 + 수익 기록 창 버튼 배치
- 라이트 전용(`[data-theme=light]`, src/extra.css 끝 b181 블록)만 변경. 다크 모드 색은 그대로.
- 디지털(점) 글씨: 라이트용 SVG 그라디언트 추가(app.js tirDefs: tirYL 진한 골드/브론즈 #a87a00→#6b4800, tirVL 주홍 #d0401c→#8f2408, tirGL 진한 블루 #0d6fa6→#084a75, tirPL 진한 핑크). 밝은 글로우·흰 테두리 빼고 옅은 아래 그림자(0 1px 0 rgba(0,0,0,.12))만 남김. 한글 단위(.tir-k)도 같은 색 계열.
- 연한 글씨: 순위 금/은/동(#8a6200/#55606e/#8f4a17), 보스 이름(.bdn) 흰색→#2b2118, 난이도 색(노말 #2e7d17·하드 #c4141b·카오스 #6a3bc4·이지 #0b63a8·익스트림 #b8320a), 보조 문구·표 머리·muted #5e4a38, 그래프 축 글씨, 총 누적 배지, 테섭 예정, 라이브 링크, 메소왕/득템 색 글씨, 주황 버튼 배경 #b85600, 결정석 개수 배지 진하게.
- 대비 검사 스크립트 /workspace/b181/audit.js(+shot.py): 모든 탭·팝업, 1400/390에서 WCAG 4.5:1 미만 요소 185개 → 0개.
- 수익을 기록할까요? 창: 1줄 [기록하기][기록 없이 저장], 2줄 [취소]. 390px에서도 1줄 유지. tests/test_b179.py 갱신.
- 테스트: 전체 병렬, 기존 실패 2개(tracker37 b50, tracker84 b178)는 변경 전 코드에서도 실패.

## b196 — 이번 주 수익: 획득 검마 결정석 초록 +
- 위 요약(rp-cm)·캐릭터별 검마 결정석 줄을 주보 결정석(b192)과 같은 rc-g 초록 + "+" 표기. 표시만 변경.
- 테스트: test_b185/test_tracker81 기대값 갱신, 점 hover 는 circle.wdot 기준.

## b197 (2026-10-17 KST) — 캐릭터 선택 애니메이션: 스캔(b194) 삭제 → 칸마다 톡 커짐
- 정보 카드 줄·스탯 칸 3개·드롭 표 툴바·보스 줄마다 .cpop + --ei(순번, 최대 14) → cellPop: scale(.72)·투명 → 원래 크기, 0.3초, cubic-bezier(.34,1.56,.64,1) 살짝 튕김, 칸당 26ms 시차. 이동 없음(transform scale·opacity 만), 번쩍임 없음.
- 이번 주 수익·결정석/아이템 가격(.rcol) 애니메이션 없음. 줄인 동작 = 클래스도 안 붙임. center 클래스 1초 후 제거.
- 테스트 test_b187 (b197 체크 3개, 중간 프레임 스크린샷 pop_mid).

## b198 (2026-10-17 KST) — 검색 등록 준비(구글 서치 콘솔·네이버 서치어드바이저)
- 대표 주소 = **https://bossmaple.pages.dev/** (b67 이후 사용자 주소). github.io 도 canonical·og:url 은 pages.dev 로.
- tools/build.py <head>: meta description(한국어), canonical, og:type/site_name/locale/title/description/url/image(og.png 1200x630), twitter:card. 소유 확인 태그(google-/naver-site-verification)는 아직 없음 — 코드 받으면 build.py head 에 추가.
- 루트에 robots.txt(Allow: / + Sitemap: https://bossmaple.pages.dev/sitemap.xml), sitemap.xml(대표 주소 1개), og.png. tools/pages_dist.sh 가 _site 에 복사(예전엔 Pages 가 없는 경로에 index.html 을 돌려줌). 예전 /pf/ /admin/ /book/ Disallow 는 maple.ai.kr 의 robots 라 이 사이트엔 없음.
- src/body.html: <body> 바로 뒤 #seoIntro(1px clip 숨김 — h1+소개 글 3줄, 화면·레이아웃 변화 없음) + <noscript> 소개.
- 테스트 test_b198.

## b199 (2026-10-17 KST) — 검색 소유 확인 태그
- tools/build.py <head> 에 google-site-verification(1vcb6ZmBor2M4xfKsBwcPVDYSjOmd3zo4ZzM9A7lA4E), naver-site-verification(a7d0315262c0c08150e38a3a696a4d0f54fae152) 추가 — 두 주소 모두 같은 index.html. test_b198 갱신.

## b200 (2026-10-17 KST) — 헤더 세로 가운데 맞춤
- 로고 아이콘(34px) 중심선에 로고 글자·👑 관리자·로그아웃·테마 버튼. .gwrap = flex 가운데·줄바꿈 없음(좁은 화면에서 관리자/로그아웃 두 줄로 쌓이던 것 해결), header .hbtn = 높이 34px inline-flex(글꼴·이모지 높이와 무관), 디지털 로고 글자 잉크 중심이 1.5px 높아 translateY(1.5px)(모바일 1px).
- 측정(다크/라이트 x 1400/390px): 아이콘·글자 잉크·버튼 중심 차이 ≤1px. test_b200.

## b201 (2026-10-17 KST) — 사이트 이름 메록지 → **메보기**
- 헤더 디지털 로고(logoDigital T, HPIX 에 Fusion Pixel 12px ko v2026.10.16 의 "기" 비트맵 추가 — 메·보는 이미 있음), <title> "메보기 - 메이플 보스 기록 사이트", og:title/og:site_name/twitter:title, 숨은 소개 h1·noscript, 로고 aria-label, og.png 다시 만듦. manifest 없음. test_tracker80/test_b198 갱신.

## b202 (2026-10-17 KST) — 혼돈의 칠흑 장신구 상자깡 비율 열
- 열 순서 순위·아이템·**비율**·횟수. 비율 = 그 아이템 횟수 / 전체 상자깡 횟수(모든 횟수 합), 소수 1자리(`cbPct`), 0개 = 0%, 전체 0 = "-". 표 크기·줄 높이 그대로(rankTable num 열).
- tests/run_par.py: 로그 읽을 때 errors=replace(깨진 UTF-8 로그로 전체가 죽던 문제).
- 테스트 test_tracker41 (b202 체크 2개), 스크린샷 /workspace/b202_chaos.png.

## b204 (2026-10-17 KST) — 로고 수정 아이콘이 글자보다 낮아 보이던 것
- 상자·잉크 범위 중심은 맞았지만(차이 0.2px) 수정 아이콘(위 뾰족·아래 둥글고 진함)의 밝기 무게중심이 디지털 글자보다 1.2px(모바일 0.85px) 낮았음 → `header .logo .leaf{transform:translateY(-1px)}`. 무게중심 차이 0.22px / -0.15px(헤드리스 3x, 라이브 측정 스크립트 /home/box/work/b204/cen.py).
- 캐시: pages.dev = Cache-Control no-cache(_headers), CSS/JS 는 index.html 안에 인라인이라 따로 캐시될 파일 없음. github.io 는 GitHub 기본 max-age=600(최대 10분).

## b203 (2026-10-17 KST) — 검색용 제목·설명 + 로그인 전 첫 화면(소개 + 실제 가격 카드)
- 제목 "메보기 - 메이플 보스 수익·결정석 기록 사이트"(title·og·twitter), 설명 "메이플스토리 보스 수익 계산과 주간 보스 기록을 한 번에. …무료로 제공합니다."(description·og·twitter). 숨은 h1·noscript 도 같은 제목, 키워드(보스 수익 계산·주간 보스 기록·득템 기록·결정석 가격표).
- `emptyView()` 아래 `landingHtml()`: 소개 카드(.seoland, 기능 3줄) + `.landprices` 에 **실제 가격 카드 두 장** `priceCard({kind:"cry"|"item",land:true})` — 읽기 전용(종류 버튼은 제목 1개만·누를 수 없음, 내가 잡는 보스만·패치 후 탭 없음, 관리자 버튼 없음), 결정석 = 공식 가격 전체(priceRows0, 테섭 예정 표시는 그대로), 아이템 = 공용 시세(itemPriceLoad, 로그인 없이 /api/prices; github.io 는 서버 없음 → "- 메소"). 목록 높이 고정 560px(모바일 420px) 스크롤.
- 규칙 10: 보이는 캐릭터가 없으면(로그인 전·로그인했지만 캐릭터 없음·키 없는 계정뿐) 모든 탭이 같은 emptyView(이제 소개+가격 카드 포함). 로그인했지만 캐릭터 없는 경우에도 가격 카드를 보여 줌(쓸모 있는 정보라서).
- 가격 카드 다시 그리기 `repaintPrices()` = 모든 .pricecard(첫 화면 카드는 data-land 종류 유지), `fitPriceCard()` = 카드마다. 빈 화면 그릴 때도 fitPriceCard.
- 테스트 test_b203(새), test_tracker65(빈 화면 = 빈 카드 + .landing), test_tracker80(제목).

## b205 (2026-10-17 KST) — 로고 수정 아이콘 광학 보정(사용자 화면 기준)
- 사용자 스크린샷(261x104, 글자 폭 74px = 우리 DPR 1 렌더와 같음 → Windows Chrome DPR 1·100%) 픽셀 분석: 아이콘 잉크 12~38(몸통=폭 9px 이상 14~36), 글자 잉크 13~36, 밝기 무게중심 차이 -0.06px — 수치로는 이미 맞음. 원인 = 수정 위가 뾰족(맨 위 2~3줄 3~5px 폭)·글자 위는 평평한 막대 → 같은 높이여도 수정이 낮아 보이는 착시.
- 구조: header .logo = 높이 34px flex 가운데, 아이콘 display:block(기준선 무관), .logo-d flex 가운데. 아이콘 translateY(-1px → -2px, 정수 px 라 DPR 1 에서 안 흐림). 결과(DPR 1/1.25/1.5): 아이콘 몸통 중심이 글자 중심보다 1.0~1.6px 위, 잉크 중심 1.5~2.0px 위.
- test_b200: 아이콘 상자 중심은 transform 빼고 비교(버튼·글자와 1px 안), 광학 보정 -2px 확인.

## b206 (2026-10-17 KST) — 빈 전체 수정 [확인]·캐릭터 클릭 = 이번 주 보스 탭·가격 확인/출처 링크
- 수익 기록 전체 수정(openRevAll): 체크한 아이템이 0개면 버튼 = [확인] 하나(data-rab=close) → 닫기만, 상태 그대로. 1개 이상이면 [전체 수정][취소] 그대로.
- 왼쪽 캐릭터 목록 클릭: 어느 탭이든(라이브 포함, 예전엔 history/total/loot/guild 만) toBossTab() → 이번 주 보스 탭 + 그 캐릭터. 탭 버튼과 같은 정리(TIR_LAST/TSV_SEEN 비움·마지막 탭 localStorage 저장·tabTick). 스크롤은 모든 경우 그대로(b189), 팝인(b197) 그대로.
- 아이템 가격 표(로그인·로그인 전 첫 화면 모두 priceCard 공용): '가격 확인 날짜 :' → '가격 확인 :', 그 아래 '출처 : maple.ai.kr 아이템 시세 추적'(링크 https://maple.ai.kr/blog/item-price-tracker-2026 = worker MAI_URL, 새 탭 rel=noopener). priceSrcHtml(cls) 공용.
- 수익을 기록할까요? 창: 시세가 있을 때 '최저가 측정 시간 - …' → '가격 확인 : …' + 아래 같은 출처 링크(.rvsrc). 시세 없으면 예전 안내 문구만.
- 테스트: test_b206(새), tracker68/87 문구 갱신. tracker80 실패는 원래부터(origin/main 에서도 같음).

## b207 (2026-10-17 KST) — 아이템 시세 매일 자동 갱신 (Worker, maple.ai.kr)
- 출처 https://maple.ai.kr/blog/item-price-tracker-2026 (주인 허락 받음). 일별 기록 {date,items}, 하루 1번 시간 불규칙(본 것: 오후). 조사: /workspace/research_price/.
- server/worker.js maiCron: 매 1분 cron 중 **KST :00·:30 (30분마다, 사용자 결정)** 에만, 그리고 오늘(KST) 새 날짜를 아직 못 찾았을 때만 1번 요청. 저장한 날짜보다 새 시세 날짜를 찾으면 그날은 끝 → 다음 00:00 KST 부터 다시.
  - 예의: If-None-Match(저장한 ETag) → 안 바뀌면 304(0바이트) · User-Agent 'bossmaple-price-sync/1.0 (+https://bossmaple.pages.dev; …)'.
  - 가격은 **시세 날짜가 바뀔 때만** 바뀜(ETag 만 바뀐 페이지 수정 = 가격 그대로, ETag 만 저장).
  - admin_prices 쓰기 = 페이지 PUT 과 같은 모양 {키:{p:메소,t}} — MAI_CODE/maiNorm/maiMap 을 Worker 로 복사(app.js 에도 그대로 있음, 바꾸면 둘 다). 짝 있는 아이템만 t=처음 본 시각으로 덮고, 손으로 넣은 다른 아이템은 그대로. 사이트 '가격 확인 :' = 그 시각.
  - meta.mai_cache = {date, items, fetchedAt(그 날짜 처음 본 시각), etag, foundDay, checkedAt, auto}. KST 날짜 잠금 없앰(b104 버그: 아침에 누르면 그날 내내 어제 값).
  - meta.mai_seen = [{date, at, by:'cron'|'admin'}] 최근 60개 = 실제 올라온 시각 기록.
  - 처음 배포 직후 1번(mai_cache.auto 없음)은 :00/:30 기다리지 않고 바로 확인.
  - 서브요청 예산: 시세 확인 회차는 공지 목록 조회 FEED_MAX_LIST-1(43) → 유튜브·넥슨 라이브 + 43 + 상세 4 + 시세 1 ≤ 50.
  - parseMai 빠르게: 740KB 전체 치환 없이 날짜 표시만 훑고 가장 새 날짜 1개만 JSON 해석(로컬 ~1ms), 저장 날짜보다 새것 없으면 해석 안 함.
- /api/admin/maple-prices(관리자 최저가 갱신): 매번 ETag 조건부 요청(304면 저장한 것, cached:true), 새 날짜면 서버가 admin_prices 도 바로 씀(maiRefresh 공용).
- 테스트: test_b207(모의 fetch·D1: 첫 확인·그날 끝·:00/:30·304·ETag만 바뀜·다음 날 새 날짜·손 입력 유지·mai_seen·파서 속도), test_server_b91 갱신(UA·304·admin_prices).
- 참고: server/node_modules 를 설치하면 wrangler dev 테스트(tracker23/25/46/49/51/52 등)가 SKIP 대신 실제로 돎 — 23/25/49/52 는 b207 전 코드에서도 실패, 46/51 은 병렬에서 흔들림(46 은 예전 worker.js 로도 같은 실패).

## b208 (2026-10-17 KST) — '- 메소' 아이템 = 관리자 손 입력 · 짝 서버 하나 · 시세 등록 창 '시세 정보 없음'
- 사용자: "- 메소 인 건 내가 넣어둘 테니 사이트에서 그 아이템 시세를 구할 수 있을 때만 변경하고 냅둬".
- 지금(10-17) '- 메소' 6개 = 짝 없음 4종(오만의 원죄 sin, 1~4단계 소울 에테르 se1~se4 — maple.ai.kr 에 없음) + 짝 있는데 페이지에 없음 1종(익셉셔널 해머 귀고리 h_ear) … 소울 에테르 4개 포함 총 6줄.
- 서버 MAI_NAMES = {우리 키: [이름 후보…]} 하나뿐(app.js MAI_CODE·maiNorm·maiMap 삭제). sin/se1~4/h_ear 후보 이름도 미리 넣음 → 페이지에 그 이름이 생기면 자동으로 맞춤.
- 덮는 조건: 시세 날짜가 새로움 + 그 아이템 값이 유효(>0). 값 0·null·없음 = 손 입력 그대로(지우지도 않음). 관리자 손 저장은 다음 새 날짜에 유효한 값이 올 때만 바뀜(같은 날·304·ETag만 바뀜 = 그대로).
- 관리자 [최저가 갱신]: /api/admin/maple-prices 가 mapped(서버가 맞춘 값, t=처음 본 시각)·missing·unmatched 를 줌 → 페이지는 mapped 를 그대로 PUT(PUT 은 더 새 t 만 덮으므로 그 뒤 손으로 넣은 값 안 덮음).
- meta.mai_unmatched = {date, at, names(페이지에 있는데 짝 없는 이름), first:{이름: 처음 본 시세 날짜}, missing(값 못 받은 우리 키)} — 새 날짜마다 갱신. 10-17 짝 없는 이름 18개(에테르넬 7종·자석펫·영달포·도미·블빈마·데브팬·에스텔라·트왈마·가엔링·솔 에르다 조각·블랙하트(스카)·익셉셔널 훈장 — 우리 드롭 표에 없는 것).
- GET /api/admin/prices 에 mai {date, got, unmatched} 추가 → 시세 등록 창(openMkt)에서 got 에 없는 아이템 = 메소 칸 바로 왼쪽 빨간 '시세 정보 없음'(.mkno, 다크 #ff6b6b·라이트 #d32f2f). 창 540px(이름 안 잘림).
- 테스트: test_b208(새, Worker node 모의 + 시세 등록 창), tests/mai_node.py(테스트가 Worker 짝을 node 로 부름), tracker68/84/86·server_b91 갱신.

## b209 (2026-10-18 KST) — 첫 화면 캐릭터 추가 버튼 네온 · API 키 발급 순서 안내
- emptyView '+ 캐릭터 추가 (API 키로 불러오기)'(#importAccBtn, 로그인 전 + 로그인했지만 캐릭터 없을 때): 테두리 네온. 버튼 자체 = 고정 네온(전역 `button.btn` 네온 규칙이 !important 라 같은 힘), 숨쉬기 = ::after 빛 번짐의 투명도만 5초 주기(0.3↔0.85, 깜빡임 없음). 라이트 = 진한 주황 테두리·약한 빛. 움직임 줄이기 = 고정.
- 캐릭터 추가 창(로그인 전 본계정 키 등록 #svMainSec): 'API 발급 : 링크' 그대로 + 아래 발급 순서 ①~⑦(사용자 문구 그대로, ☞ 줄은 그 단계 아래 들여쓰기, 일반 글꼴, 줄바꿈 없음). 좁은 화면은 fitApiGuide 가 12px → 최소 9px 로 줄여 맞춤. 'API 발급' 링크가 있는 곳은 이 창 하나뿐(로그인 뒤 캐릭터 추가 창엔 링크 없음 → 안내도 없음).
- 테스트 test_b209.

## b210 (2026-10-18 KST) — 로그인 전 예시 화면(데모) · '이번 주 수익 총합' 제목
- **로그인 전**(보이는 캐릭터 0명 + 서버 로그인/드라이브 연결 없음 + 키 계정 없음, `demoAllowed()`): 위 탭 이번 주 보스·수익 분석·득템 분석·길드 현황 = 그 탭의 **예시 화면**. 처음 열면 이번 주 보스 예시(저장된 탭 무시). 신창섭 라이브 = 예시 없음(그대로).
  - `#view` 맨 위 `.demotop` = 작은 API 키 칸 `.dmkey`(한 줄 문구 + 네온 `#importAccBtn`, 'Data based on' 줄 없음) + 예시 띠 `.dmbanner`('[예시] 예시 화면입니다 · API키를 넣으면 내 캐릭터로 보여요', 닫기 없음). MutationObserver 로 렌더마다 다시 붙임.
  - 로그인 전 화면에서 b203 소개 카드·결정석/아이템 가격 카드 없음. **로그인했는데 캐릭터 0명 = 예전 빈 화면(규칙 10, 소개+가격 카드) 그대로**. 숨김 SEO 글(#seoIntro)·noscript·head 태그 유지, NEXON 표기 = 페이지 아래 푸터(+키 창).
  - 구현: 실제 화면 함수(render·renderChars·renderGuild·renderBoss·renderTotal·renderLoot·fitMiss·fitPriceCard·charEnter)를 감싸서 **그리는 동안만** S·schedC·guildC 를 예시 데이터로 바꿨다가 되돌림(`demoRun`). 머리글(renderHeaderSync)은 진짜 상태. save·syncAll·refreshGuild·refreshSched·fillGuildCands·svSaveNow·svPushBg·nx 는 예시 중 아무것도 안 함, svFetch 쓰기(PUT/POST/DELETE) 막음. 예시 클릭: 캐릭터 = 예시 안에서 바꿈, 체크·드롭 등 바꾸는 클릭은 막음, '+ 추가'/키 버튼 = 실제 키 등록 흐름.
  - 예시 데이터(`demoBuild`, 고정 난수): 가짜 캐릭터 4명(287 히어로·279 비숍·272 아크·265 나로, 레벨에 맞는 주간 12개 안쪽), 결정석 = **지금 쓰는 price()**(prices.json+feed), 판매 = **공용 시세 itemPrices()(/api/prices)** ÷ 분배, 드롭 = 사이트 드롭 표 `dropsFor`(그 난이도) + 낮은 확률(반지 상자 6%, 4레벨 반지 드묾), 시세 없는 아이템은 판 기록 없음. 검마 하드 = 솔로(가격표 값 그대로 4.65억). 기록 = 9/17(주간 가격 변경) 주부터, 검마 = 이번 달만(10/1 가격 변경). 가격이 바뀌면(`demoSig`) 다시 만들고 다시 그림.
  - 예시 → 내 캐릭터로 바뀔 때 첫 화면처럼(팝인 없음).
- '이번 주 수익' 카드 제목 → **'이번 주 수익 총합'** (`revPanel` h2·aria-label 만. 캐릭터별 등 다른 글자는 그대로).
- 테스트: `tests/test_b210.py`(예시 표시·탭 클릭·라이브 제외·값=실시간 가격·시세 바뀌면 다시 계산·저장/넥슨/서버 쓰기 0·제목 한 줄·390px·로그인 0명=빈 화면·내 캐릭터=예시 없음). 고침: test_b203(연결했는데 0명 상태로), test_tracker50/51/53/65(첫 방문 = 예시 화면), test_b209(버튼 위치 .dmkey).
- github.io(구글 드라이브 모드)는 원래 공용 시세를 안 받음 → 예시를 보여 줄 때만 GET /api/prices(로그인 없이) 한 번 받아 씀.
- 미리보기 브랜치 demo-mockup(로컬)의 v1~v3 를 하나로 합침. 캡처 스크립트는 저장소 밖(/home/box/work/demo).

## b211 (2026-10-18 KST) — 주간 메소 그래프 넓힌 점 범위·5주 페이지 · 예시 블빵 · 디지털 소수점 1.5배
- 수익 분석 '주간 메소 그래프'(cumLineChart perWeek):
  - **넓힌 점 범위**: 주마다 보이지 않는 `path.whit`(data-tip = 점과 같은 말풍선) = 점 반지름 3배 원 + 그 밑으로 x축(0선)까지 같은 폭 띠. 막대보다 **먼저** 그려서 막대가 위 → 막대 위에서는 막대 말풍선 그대로(우선), 막대 사이·위 빈 곳·점 주변은 점 말풍선. 보이는 점 크기 그대로(hover 해도 r 변화 없음). 말풍선 위치는 점(circle.wdot) 기준(tipShow). 흐림/빛남 CSS 는 `:is(.wdot,.whit):hover` 로 같이. 터치도 같은 data-tip.
  - **5주씩 페이지**: `WK_PER=5`, `WK_PAGE`(0 = 최신). 최신부터 5주씩 끊음(예: 12주 → 8~12 / 3~7 / 1~2), 기본 = 최신 페이지. 위 가운데 '◀ 이전 · n / N · 다음 ▶'(1페이지뿐이면 안 보임). 막대 폭 = 5칸 고정(카드·그래프 크기 그대로). 'N주차' = 전체 기준 번호. 총 누적 = 전체 주 합. 페이지 넘김 = 그래프만 다시 그림(`wkPageRender`, 예시 화면에서도 demoRun 으로).
  - '지금까지 빠뜨린 보스메소는?' 주간 그래프는 다른 함수(missChart)라 페이지 안 넣음.
- 예시(demo): 파티 드롭(반지 상자 제외) = 블빵(승리 확률 1/인원, 패배 = 판 것 없음, 승리 = 전부), 반지 상자 결과 = 실제 상자 확률(BOX_INFO·RING_GL, ring4) → 득템 분석 '블빵 상위' 값이 나옴. 예시 기록은 5주(9/17~)라 페이지 버튼은 안 보임(6주 넘으면 나옴).
- 디지털 숫자(tir·tirSvg) 소수점 '.': 10×10 → **15×15**, 왼쪽 2→4, 전진폭 17→25(점 무늬 8 배수, 양옆 살짝 넓음). 쉼표는 그대로.
- 테스트 tests/test_b211.py.

## b212 (2026-10-18 KST) — 소수점 양옆 더 · 주간 메소 점 범위 = 주 칸 전체 · 똥캐 TOP3
- 디지털 숫자 소수점: 15×15 그대로, 왼쪽 4→8 · 전진폭 25→33(오른쪽 10, 점 무늬 8 배수). tir·tirSvg 둘 다.
- 주간 메소 그래프 `rect.whit` = 그 주 칸 전체(양옆 3씩 띄움 → 옆 주와 안 겹침) × 그래프 맨 위(pt-10)~0선. 막대가 위라 막대 말풍선 우선, 보이는 점 그대로, 예시·터치 같음.
- 득템 분석 '똥캐 TOP5' → **'똥캐 TOP3'**(1~3위만, 카드는 높이 고정 없음 → 3줄로 줄어듦). test_tracker83/61 갱신, test_b211 에 b212 범위 확인 추가.

## b213 (2026-10-18 KST) — 탭 바꾸면 맨 위 · 점 범위 좌우 70% · 회색 칩 원래 색·순서 · 반지 상자 줄 숫자 칸
- `tabTop()`: 위 탭이 실제로 바뀔 때(지금 탭 다시 누름 제외) 페이지 + #view 안 스크롤 칸 전부 scrollTop 0, `behavior:'instant'`(애니메이션 없음, 바로 + 다음 프레임 한 번 더). 다른 탭에서 왼쪽 캐릭터 클릭 → 이번 주 보스 + 맨 위(pendGuard 경로 포함). 보스 탭에서 캐릭터 클릭(b189)·render/동기화 = 스크롤 그대로. 예시 화면 캐릭터 클릭도 같음. #charList 스크롤은 안 건드림.
- 주간 메소 점 범위 `rect.whit` 폭 = (bw-6)×0.7, 점 가운데(높이 = 그래프 맨 위~0선 그대로, 막대 우선).
- 보스 드롭 칸: 누를 수 없는 칩(.drop.off, 기록 안 함) = 모멘텀 큐브(정보 아이콘 .erda/.memc) 바로 다음, 누르는 칩 앞. 회색·흐림 없앰(아이콘·글씨 원래 색), 테두리만 점선, pointer-events none·cursor default.
- '이번 주 수익 총합' 반지 상자 줄: 왼쪽 '반지 상자 N개', 결과는 위아래 줄 숫자처럼 오른쪽 숫자 칸(`.rpn.rpouts`), 리4 앞 리스트레인트 링·컨4 앞 컨티뉴어스 링 아이콘(높이 1em). 결과가 많아 넘치면 `fitRingLine()`(fitPriceCard 안 + ResizeObserver)이 결과 글씨만 줄임(최소 약 0.66배), 줄바꿈·잘림 없음.
- 테스트: test_b213(신규), test_b211(70%), test_tracker28(칩 순서), test_tracker92(링 아이콘 크기).

## b214 (2026-10-18 KST) — 반지 상자 줄 아이콘 + xN · 누를 수 없는 칩 = 아이콘만
- '이번 주 수익 총합' 반지 상자 줄(weekRingLine, 이 카드에만 있는 줄): 왼쪽 '반지 상자 xN', 오른쪽 숫자 칸 = [리스트레인트 링] xN · [컨티뉴어스 링] xN · [생명의 연마석] xN (글자 없음, data-tip/aria-label = 이름 xN) · '꽝 xN'(글자). 네 가지 다 있어도 원래 크기로 맞음, fitRingLine 은 마지막 대비로만 남김. 다른 곳(보스 드롭 칸 아래 결과 줄·득템 분석)은 다른 구성이라 그대로.
- 보스 드롭 칸의 누를 수 없는 칩(.drop.off) = `.drop.erda.off`: 솔 에르다·모멘텀 큐브처럼 아이콘만(이름·개수 없음, 같은 크기·점선), 말풍선(data-tip) = 아이템 이름, 클릭은 .drop.erda 처럼 무시(hover 효과 없음).
- 테스트: test_b213(b214 확인 추가), test_tracker28·42·92 갱신.

## b215 (2026-10-18 KST) — 반지 상자 줄 아이콘 보이는 크기 맞춤
- 원본 32px 아이콘의 그림 칸(알파>64)이 달라서(리스트레인트 27px · 컨티뉴어스 28px · 생명의 연마석 29px) 1em 으로 그리면 보이는 높이 10.38 / 10.76 / 11.14px 로 리스트레인트가 작아 보였음.
- `.rpo.rio-r4/-c4/-gl img` 배율 32/27 · 32/28 · 32/29 + 음수 여백(줄 높이·간격 그대로) + 세로 가운데 보정 → 보이는 높이 셋 다 12.29px(= 글씨 1em), 가운데 같음. 이 줄(weekRingLine)만. 다른 곳(16px 결과 칩)은 차이 1px 미만이라 그대로.
- 테스트: test_b213 에 b215 확인(캔버스로 알파 칸 재서 보이는 높이·가운데 비교).

## b216 (2026-10-19 KST) — 서버 값이 항상 이김(선택 창 없음) · 본계정 키 삭제 = 처음 화면 · 0캐릭 줄 숨김 · 구글 로그인 폐지
- **'어느 데이터를 쓸까요?' 다시 뜬 원인**: 2026-10-10·b98 수정은 '진짜 충돌(같은 항목을 양쪽에서 다르게)'만 묻게 했는데, b135 에 생긴 처치 시각 `c.wat[보스]` 가 비교 대상에 들어감. 넥슨 스케줄러 동기화가 기기마다 `Date.now()` 로 따로 적어서(같은 처치라도 시각이 다름) 2테라플·레츠라이드·허슬미러 · wat 가 '충돌'로 잡힘.
- **서버 모드 gdSync(remote,{push})**: 질문(gdAsk) 안 씀. base(마지막으로 맞춘 내용)와 서버가 같으면 이 PC 변경만 올림. 서버가 바뀌었으면 — 불러오기(페이지 열기·1분 확인·로그인): `gdServerWins` = 서버 값으로 통째로(기기 전용·자동 값 GD_LOCAL_RE 만 이 PC 값: 테마·선택 캐릭터·키 등) → 이 PC 예전 값은 안 올라감. 저장 중(gdPush 원격 변경·409): 3-way, 겹치는 항목은 서버 값(prefer r), 이 PC 에서 바꾼 다른 항목은 저장. base 없음/예전 메타 = 서버 통째로.
- 첫 로그인(이 기기 처음) + 서버에 데이터 있음: '합칠까요?' confirm 없음 → 서버 값. 서버 비었을 때 '이 PC 데이터를 올릴까요?'는 그대로. 드라이브 모드 코드(gdAsk 등)는 로컬 테스트용으로만 남음.
- **구글 로그인 버튼 원인**: `SYNC_HOSTS=['bossmaple.pages.dev']` 만 서버 모드 → github.io 로 열면 드라이브 모드라 헤더 '☁ 구글 로그인'·빈 화면(예전 empty 카드). 이제 `SYNC_LOCAL`(localhost·127.0.0.1·file://) 아니면 전부 서버 모드(github.io 도 같은 Worker, CORS 이미 허용). ☁ 메뉴의 '구글 드라이브에서 가져오기' 버튼 삭제. ⚠ github.io 의 예전 드라이브 모드 로컬 데이터는 세션이 없으므로 b69 규칙대로 비워짐(구글 드라이브 파일 자체는 그대로).
- **본계정(대표) 키 삭제(서버 모드)**: 키·부계정 칸 지우기·/api/unlink 안 함 → `gdLogout()`(남은 변경 저장 → 세션 삭제 → 이 PC 데이터 비움) = 처음 온 사람 예시 화면. 서버 데이터·부계정 키 금고·계정 연결 그대로 → 같은 본계정 키 다시 등록하면 본캐·부캐·부계정 키 복원. 부계정 키 삭제는 예전대로.
- '🔑 넥슨 API 키 (총 N캐릭 등록 중)' 줄: 키에 연결된 캐릭터 0명이면 줄 통째로 숨김(.addsec-h[hidden]), 키 줄 '등록 완료 · 0캐릭 등록 중' → '등록 완료'.
- 테스트: 신규 tests/test_b216.py(wrangler dev: github.io 서버 모드·구글 없음, 0캐릭 줄, wat 충돌 불러오기=서버 값·안 올라감, 저장 중 충돌=겹친 항목 서버·나머지 저장, 본계정 키 삭제→예시 화면·서버 기록 유지→다시 등록 복원). test23(충돌 질문 → 서버 값, 드라이브 가져오기 버튼 없음)·25(서버 데이터 있으면 질문 없음)·48(0캐릭 문구) 갱신.
- 박스에 server/node_modules 가 없어서 그동안 wrangler 테스트(23·25·46·49·51·52 등)가 SKIP 이었음 → `cd server && npm install` 후 실제로 돌면 예전부터 실패: 23(자동 저장 없음 기대 — b112 뒤 저장), 25(같은 이유·#pendSave), 46(같은 이유), 49, 51(wrangler 시작 실패), 52(admPrices TDZ). origin/main 에서도 같음.

## b217 (2026-10-19 KST) — '☁ 구글 로그인 + 빈 화면' = 시작 중 스크립트 멈춤 (드라이브 모드 아님)
- **원인**: 그 화면은 드라이브 모드가 아니라 body.html 의 정적 뼈대(헤더 `#gBtn` 초기 문구 '☁ 구글 로그인', 빈 카드 2개, 아래 표기)가 그대로 남은 것. 시작 블록의 `render()`(파일 중간 '시작')가 아래쪽에 선언된 `const admPrices`(·`const feed`)보다 먼저 돌아서 **관리자(svAdmin=1)·세션 있음·보이는 캐릭터 0명**이면 itemPrices()→admPrices() 에서 `ReferenceError: Cannot access 'admPrices' before initialization` → 스크립트 전체가 멈춤(캐릭터 목록 '아직 캐릭터가 없습니다'까지만 그려지고 본문·헤더 갱신 없음). 사용자는 b216 전에 예전 방식으로 본계정 키를 지워서(세션·관리자 표시는 남고 키만 없음) 새로고침할 때마다 이 상태였음. 캐시·서비스 워커 문제 아님(pages.dev no-cache, 서비스 워커 없음, CSS/JS 인라인).
- 수정: `bootRender(where)` = render·gdRender 를 try 로 감쌈. 시작 렌더 + **파일 맨 끝에서 한 번 더**(모든 선언 뒤). `admPrices` 는 함수 선언(호이스팅). 정적 `#gBtn` = '☁ 로그인' + hidden(구글 문구 없음, gdRender 가 상태 맞춰 보임).
- 키 없는 세션(서버 모드, 토큰 있음, 어느 계정에도 키·예비 키 없음, 승인 대기 아님) = 예전 방식 본계정 키 삭제 → 시작할 때 svWipeAll + /api/logout(keepalive) → 처음 온 사람 예시 화면. 서버 데이터는 그대로(같은 키 다시 등록하면 복원).
- `document.documentElement.dataset.build='b217'`(개발자 도구에서 배포 확인용, 화면에는 안 보임).
- 테스트: 신규 tests/test_b217.py(정적 뼈대 구글 없음 / 예전 삭제 상태+관리자 새로고침 → 예시·오류 없음·서버 유지·재등록 복원 / 관리자 0캐릭 새로고침 오류 없음). test_b210 로그인 0캐릭 사례에 본계정 키 넣음. test52 의 TDZ 오류도 같이 사라져 통과.

## b218 (2026-10-19 KST) — API 키 등록 직후 자동 동기화 1번
- `keySync()`(syncAll 위 상수 옆): 🔄 버튼과 같은 `syncAll({silent:true})` 1번. 조건 = 동기화 중 아님 · 키 있음 · 예시 화면 아님 · 보이는 캐릭터 있음 · 마지막 동기화/열 때 동기화(LOAD_SYNC_KEY)가 3초(LOAD_SYNC_GAP_MS) 지남. 실행 때 LOAD_SYNC_KEY 기록 → 새로고침 동기화·두 번 호출과 안 겹침. 알림 없음(기존 동기화 표시만).
- 호출: ① `svLogin` 성공(gd.state on, svAfterLogin 뒤) = 본계정 키 등록·다시 등록(서버에서 받은 캐릭터의 이번 주 기록). 새 사용자(캐릭터 0)는 건너뜀 → 캐릭터를 고르면 원래대로 doImport 가 동기화. ② `addAccount`(부계정 등 '+ 계정 추가') → `keySyncPend` → openImport 목록 받고 assignFromList/keyRelink 뒤 그 키에 연결된 보이는 캐릭터가 있으면 1번(예: 지웠던 부계정 키 다시 등록).
- 테스트 tests/test_b218.py(wrangler dev + 넥슨 모의: 예시 화면 0회, 새 사용자 0회, 본계정 키 다시 등록 1회·기록 시각, 3초 안·동기화 중 중복 없음, 부계정 키 추가 1회 더·부캐 보임). 전체 run_par: 예전부터 실패하던 것만(5·16·23·25·43·44·46·47·50·51·76·80·101).
- **추가(같은 b218): 열 때 동기화 = 새로 들어올 때만** — `navType()`(performance navigation entry type, 없으면 performance.navigation) 이 'navigate'(주소 입력·북마크·링크·새 탭)일 때만 `loadSyncDue()` 동기화. 새로고침(F5, 'reload')·뒤로/앞으로('back_forward')는 동기화 안 함(예전 '새로고침할 때마다 + 3초 건너뜀' 대체; 3초 간격은 새로 들어올 때·키 등록 때 중복 방지용으로 남음). 예외: 계정 미배정 캐릭터(ocid 있고 accId 없음) 자동 배정은 예전처럼 항상. 🔄 버튼 말풍선 '홈페이지에 새로 들어올 때·API 키를 등록할 때 자동 (새로고침은 제외)'. 테스트: test_tracker22(navigate 동기화·3초 안 건너뜀·reload 안 함·3초 뒤 navigate 다시), test_tracker79(goto 로), test_b218(로그인 상태 F5 0회 · navigate 1회 · 뒤로가기 0회). 빌드 표시 dataset.build='b218b'.

## b219 (2026-10-19 KST) — 부계정 사라짐 사고 · 코드 수정 · D1 Time Travel 복구
- **사고**: 10:50:35 KST 예전 코드(b215, b216 배포 전)의 '본계정 키 삭제'가 부계정 칸 3개(허슬·겟로·엄마계정)를 goneAccs 로 옮기고 `/api/unlink {all:true}` 로 keyvault2(부계정 키 금고)·keyreg 를 지운 뒤 rev 142 로 저장. 13:11 다시 로그인은 rev 142 를 그대로 불러와 드러났을 뿐(그 뒤 저장 없음). b216~b218 로그아웃·키 없는 세션 규칙은 서버에 쓰지 않음.
- **코드(1f947be)**: 서버 모드 대표 키 삭제는 어떤 상태에서도 /api/unlink {all} 안 보냄(세션 없으면 이 PC 만 비움, 있으면 gdLogout). `keyRelink`: 지운 칸(goneAccs)에 묶인 숨긴 캐릭터도 같은 ocid 면 새로 넣은 키에 다시 연결(기록 유지, 중복 없음) + goneAccs 정리. tests/test_b219.py. 빌드 표시 'b219'.
- **복구(14:0x KST, 사용자 승인 13:53)**: 백업 `/workspace/b219/backup/`(D1 전체 export d1_before_restore_1405.sql, state_rev141/142.json, meta_prices_before.json, 권한 600) → `wrangler d1 time-travel restore --bookmark=000000ef-000010fc-00005109-95a43f4c131bc5bd1ed7876115822da1`(10:50:00 KST). 되돌리기(복구 직전) 북마크: `000000ef-ffffffff-00005109-7b860bdd710bc30c0ef259534f3025b6`(wrangler 안내값; 복구 직전 info 의 현재 북마크 000000ef-000014b2-00005109-07cd34088cb834e0969307aead865ce7).
- 복구 뒤: state rev 141(00:01:58) 계정 4칸(본계정·허슬·겟로·엄마계정, 모두 ah 있음), goneAccs 없음, 캐릭터 22, keyvault2 1행(v2 = 대표 넥슨 account_id 로 열림 → 새 대표 키로도 열림, owner = main 역할), keyreg sub 3, state_history 10개(최대 141). rev141→142 캐릭터 차이는 자동 값(exp·sync 상태·이미지·훈장·guildAt)뿐이고 주간 체크·드롭·기록 변화 없음 → 병합 쓰기 안 함(다음 동기화가 다시 채움). meta admin_prices·mai_seen·mai_unmatched 복구 전과 같음(mai_cache 만 다름, 크론이 다시 확인), seen·cp·live 개수 같음. 13:11 세션은 없어짐 → 사용자는 본계정 키를 다시 넣어야 함.

## b220 (2026-10-19 KST) — 시세 등록 '시세 정보 없음' 이 자동(cron) 갱신 뒤엔 안 뜸
- **원인(페이지)**: `admMaiGot`(가장 새 시세 날짜에 값을 받은 키)는 메모리에만 있고 두 곳에서만 채워짐 — [최저가 갱신] 응답, `admPriceLoad()`(/api/admin/prices 의 mai). 그런데 시작 때 `itemPriceLoad()` 가 먼저 돌아 `_at` 을 찍고, 0.8초 뒤 `svAdminCheck` 의 `if(60초 지남){ itemPriceLoad(); if(admin) admPriceLoad(); }` 가 통째로 건너뛰어 admPriceLoad 가 안 불림 → 버튼을 안 누르면 늘 null → 표시 없음. 서버 쪽 mai(GET /api/admin/prices)는 원래 mai_cache 기준이라 cron 뒤에도 맞았음.
- **고침**: 서버 `maiInfo(cv)` 하나 = {date, got, unmatched, fetchedAt} — GET /api/admin/prices 와 /api/admin/maple-prices(`mai` 필드 추가) 둘 다 이걸 씀. 페이지: svAdminCheck 에서 admPriceLoad 를 60초 제한 밖으로, `openMkt()` 열 때마다 admPriceLoad → `mktMissPaint()` 가 열린 창의 행(`.rarow[data-pid]`)을 제자리에서 칠함/지움, mai 를 `mapleBossTracker.admMai` 에 보관(다음에 창이 바로 그려짐, svWipeAll 이 지움). [최저가 갱신] 도 서버 mai 를 그대로 씀. 빌드 'b220'. Worker 배포 f3528c7f.
- **짝 없는 18개(mai_unmatched 10-18)**: 짝 버그 아님 — 가엔링·데브팬·에스텔라·트왈마 = 여명 세트(DROPS_OFF 회색 칩, 기록·시세 등록 창에 없음), 도미·블빈마·블랙하트·영달포·자석펫·솔 에르다 조각·익셉셔널 훈장·에테르넬 방어구 7종 = 사이트가 쓰지 않는 아이템. 시세 등록 창 아이템(revItems) 중 값이 없는 건 손 입력 6개(오만의 원죄·소울 에테르 1~4·익셉셔널 해머(귀고리))뿐이고 그대로 보존(cron 은 짝 있는 유효 값만 덮음). MAI_NAMES 안 바꿈.
- tests/test_b220.py (8974): node 모의 cron(10-18 표 이름, 실제 요청 없음) → 자동 mai == 수동 mai, 손 입력 보존 · 페이지: 버튼 안 누르고 창 열기 → 손 입력 아이템만 빨간 표시, 열린 창 갱신, 수동 길과 같은 표시. 옛 코드로 돌리면 실패 확인. 스크린샷 /workspace/b220/. run_par 실패 = 기존 목록(5 16 23 25 43 44 46 47 50 51 76 80 101).

## b221 (2026-10-19 KST) — 이번 주 수익 총합: 개수 전부 xN + 남은 결정석 개수
- 요청: "이번 주 남은 결정석 옆에 남은 결정석 갯수를 x24 이런식으로" → 이어서 "위에 주보 결정석, 이번주 획득 아이템 까지 전부". 
- `rpLbl(이름, n)` = `.rplb`(이름 칸, 고정 9.4em = 가장 긴 '이번 주 남은 결정석') + `.rpx`(xN, 0이면 없음). 주보 결정석·검마 결정석·이번주 획득 아이템·반지 상자·이번 주 남은 결정석·검마 남은 결정석 모두 같은 구조 → xN 한 세로줄. 판매 아이콘이 없을 때도 16px 자리(`.rpico0`)로 맞춤. 실제·예시 같은 코드.
- 남은 개수 = `leftOf(c).wn` = `remainingWeekly(c).list.length` (금액과 같은 목록: 캐릭터당 12칸 − 잡은 수, 켜 둔 안 잡은 보스만큼), 보이는 캐릭터만(규칙 9). 검마 남은 = 이번 달 안 잡은 검은 마법사 캐릭터 수. 월드 180 상한은 사이트에 없음(예전에 settings.worldLimit 제거, 수익 = 상한 없음) → 개수도 상한 없음.
- 좁은 패널(줄 ≤310px: 1181~1440px 데스크톱 오른쪽 칸·휴대폰)에서 큰 금액(+21,666,100,000 등)도 한 줄: `.rp-line` 을 inline-size 컨테이너로(이미 contain:inline-size), `@container (max-width:310px)` 에서 글씨 .74rem·이름 칸 9.2em, 금액 왼쪽 여백 6px.
- tests/test_b221.py (8973): 개수 = xN·'개' 없음, xN 왼쪽 끝 같음, 이름 안 잘림·한 줄·패널 안·숫자와 안 겹침 (1600/1280/1024/390/360 + 큰 금액 1600~360) · 예시 1600/390. test_tracker81·92 기대값 xN 으로, test_b220 빌드 확인 ≥b220. run_par 실패 = 기존 목록. 스크린샷 /workspace/b221/.

## b222 (2026-10-19 KST) — 새로고침해도 캐릭터 자동 동기화 (b218 일부 되돌림)
- 요청: "페이지 새로고침하면 캐릭터 동기화 되도록 해줘". 이제 페이지 열 때 navigation type 'navigate'(새로 들어옴)·'reload'(F5)·'back_forward'(뒤로/앞으로) 모두 1번 (`NAV_SYNC`, prerender 등은 안 함). 뒤로/앞으로가 bfcache 로 복원되면 스크립트가 다시 안 돌아서 `pageshow`(persisted) 에서 같은 규칙으로 1번.
- 겹침 방지 그대로: `syncing` 이면 건너뜀, 마지막 동기화(lastSync)·열 때 동기화 시작(LOAD_SYNC_KEY)이 3초(LOAD_SYNC_GAP_MS) 안이면 건너뜀. 키 등록 때 동기화(keySync)도 그대로. 예시 화면 = 키·캐릭터 없음 → loadSyncDue false (demoAllowed 는 뒤쪽 const 라 시작 코드에서 부르면 TDZ — 부르지 말 것).
- 🔄 말풍선: "홈페이지에 들어올 때·새로고침할 때·API 키를 등록할 때 자동 (3초 안 중복은 건너뜀)". 빌드 'b222'.
- 테스트: test_b218(F5 1번·3초 안 F5 건너뜀·새로 들어옴·뒤로/앞으로·bfcache pageshow·말풍선), test_tracker22(F5 = 동기화, 3초 안 건너뜀). run_par 실패 = 기존 목록(5 16 23 25 43 44 46 47 50 51 76 80 101).

## b223 (2026-10-19 KST) — 새로고침하면 페이지 맨 위 (바로)
- 요청: "새로 고침하면 스크롤이 맨 위로 올라가있게". app.js 맨 앞: `history.scrollRestoration='manual'` + `pageTop()`(scrollTo behavior:'instant' + scrollingElement 0). `TOP_PIN` 동안 bootRender('end') 뒤·load(+rAF·400ms)·동기화 끝(renderHeaderSync, syncing=false) 때 다시 맨 위. 사용자가 wheel/touch/key/mousedown 하거나 load 뒤 scrollY>0 이 되면(스크롤바 끌기·코드 스크롤) TOP_PIN 끝 → 그 뒤 render·동기화는 위치 안 건드림. 8초 뒤 자동 끝. bfcache 복원은 브라우저 그대로.
- 탭 바꿀 때 맨 위(tabTop, b213)·보스 탭 캐릭터 클릭 = 스크롤 그대로(b189) 그대로. 안쪽 칸: 새로고침 때 복원하는 칸 없음(#charList 는 선택 캐릭터가 보이게만).
- tests/test_b223.py (8972): 실제·예시 × 1400/390 — 내린 뒤 F5 → 첫 프레임부터 scrollY 0 만(html scroll-behavior:smooth 강제해도), 사용자가 내린 뒤 render = 그대로, 탭 = 맨 위. 옛 코드로 실패 확인. run_par 실패 = 기존 목록. 빌드 'b223'.

## b224 (2026-10-19 KST) — /api/live 페이지 열 때 1번만 (30초 재조회 없앰) · Worker 소소한 절약
- 요청(비용 보고 뒤 승인): "새로고침이나 새로 들어올 때만 확인하게 바꿔줘". 페이지: `livePoll`(30초 setInterval·visibilitychange) 삭제 → `setTimeout(liveFetch,0)` 페이지 열 때 1번 + bfcache 복원(`pageshow` persisted) 때 1번. 실제·예시·로그인 안 한 방문자 모두 같음. 라이브 탭·LIVE 배지·사료감지/패치내역(feed.srv)·결정석 공지 가격(srvPricesApply)은 그 1번 응답 그대로. feed.json(정적, 5분)·썬데이 패널은 원래 따로라 그대로.
- fetch 를 `cache:'no-store'` → 기본 → 서버 `Cache-Control: public, max-age=15` 가 브라우저 캐시로 동작(15초 안 새로고침 = 요청 0). `Vary: Origin` 추가(두 도메인 CORS). workers.dev 는 Cache API 가 없어 서버 쪽 캐시는 안 씀.
- Worker: `liveSchema`/`feedSchema` 의 CREATE TABLE IF NOT EXISTS 를 isolate 당 1번(LIVE_SCHEMA_OK/FEED_SCHEMA_OK) — 예전엔 /api/live 마다 3번. cron(매 1분 라이브·공지 감시 저장)은 그대로. 배포 59efa7a2.
- 그대로 둔 것: 로그인 시 1분마다 /api/state/meta(gdPull) — 이제 요청의 대부분. 줄이려면 3분 또는 탭 다시 보일 때만.
- tests/test_b224.py (8969, 가짜 시계): 예시·실제 열 때 1번, 5분·숨김/보임에도 0, 라이브 탭 0, bfcache 1, 새로고침 1, Worker CREATE 3번(3요청) + 캐시 헤더. live_nochar·b193·feed_keys 통과. run_par 실패 = 기존 목록. 빌드 'b224'.

## b225 (2026-10-20 KST) — 관리자 창 '최근 로그인' = 🔄 버튼 마지막 클릭 · '이번주 획득 아이템' x0
- 요청: "관리자 메뉴에서 마지막 로그인 말고 최근 로그인으로 바꿔주고 옆에 날짜 시간은 캐릭터 동기화 버튼을 마지막으로 누른 시간을 알려줘".
- Worker: `users.sync_click INTEGER`(ensureSchema 의 ALTER, schema.sql 에도). `POST /api/sync-click`(로그인 세션) = `UPDATE users SET sync_click=now WHERE id=? AND COALESCE(sync_click,0)<now-10초` 1줄(10초 안 다시 누르면 0줄, 제한 표 쓰기 없음). GET /api/admin/users 에 `syncAt`.
- 페이지: `svSyncClick()` 은 `#syncBtn` 클릭 때만(동기화 중·세션 없음·예시 화면이면 안 보냄). 자동 동기화(키 등록 keySync·들어올 때·F5·bfcache·doImport)는 안 부름. 관리자 창 사용자 줄 '마지막 로그인 (last_login)' → '최근 로그인 ${hm(syncAt)}'(KST M/D HH:MM), 기록 없으면 '-'. 기존 사용자는 다음에 🔄 를 누를 때까지 '-'. users.last_login 은 그대로 기록만(화면에서 안 씀).
- 관리자 창 넓이: `.admm{max-width:640px}` 가 `.modal.wide{520px}` 에 져서 실제로 520px 이었음 → `.modal.wide.admm{max-width:720px}`. 정보 줄·이름 nowrap, `.admrow` flex-wrap: 자리가 모자라면(휴대폰) 글 대신 버튼 칸(▽ 부계정·등록 날짜·강퇴)이 다음 줄로. 예전엔 부계정 있는 줄의 날짜가 줄바꿈됐음.
- 추가 요청: '이번주 획득 아이템' xN 안 보임. **원인**: b221 rpLbl 이 0개면 xN 을 안 그림 + 이 줄 개수는 b121 부터 반지 상자 제외(아래 '반지 상자' 줄에 따로) → 사용자 이번 주(10/15) 획득이 반지 상자 9개뿐이라 n=0 → xN 없음(예시는 일반 아이템 1개라 x1 보였음). 고침: `rpLbl(lb,n,z)` z 면 x0 도 표시 — '이번주 획득 아이템'·'주보 결정석' 줄(항상 있는 줄). 개수에 이번 주 잡은 검마 아이템(mdrops, monthly[slot]===이번 주)도 넣음(판매 금액 pItemSale 과 같은 규칙). 반지 상자 제외는 그대로(중복 방지). 반지 상자를 판 금액은 예전처럼 '이번주 획득 아이템' 금액에 들어감.
- Worker 배포 17aa3ccd. run_par 실패 = 기존 목록(5 16 23 25 43 44 46 47 50 51 76 80 101 server server_b94), test_tracker81·92 는 검마 아이템 포함으로 기대값 x2·x4.
- 테스트: 신규 tests/test_b225.py(8986~8988, wrangler dev: 자동 동기화 0요청·sync_click NULL, 클릭 1번 = 시각, 10초 안 다시 = 그대로, 동기화 중 0, 관리자 줄 '최근 로그인 M/D HH:MM' 한 줄), tests/test_b225_items.py(8997: 반지 상자만 → x0·반지 상자 x9, 아이템 2 → x2, 검마 이번 주만 → x3, 1600/1280/390, 예시 1600/390). test_tracker67 에 syncAt·'-' 검사. 빌드 'b225'. 사진 /workspace/b225/.

## b226 (2026-10-20 KST) — '이번주 획득 아이템' 개수에 반지 상자 리4·컨4·연마석 결과 포함
- 요청: "이번 주 획득 아이템에 리레4 판매금은 넣어졌는데, 아이템 갯수는 0개 … 반상에서 리레4, 컨티4, 연마석이 떴다면 카운팅에 포함시켜줘".
- 원인: 금액(pItemSale)은 drev 전부(반지 결과 판매 'ring:r4' 포함)인데, 개수는 b121 부터 반지 상자 키(r_green·r_red·r_black·r_white·r_life)를 통째로 뺌 → 금액·개수 불일치.
- 데이터: c.drops['보스|r_*']=상자 수, c.dropOut / c.mdropOut['보스|r_*'] = 결과 배열(획득 순서) 'r4'(리스트레인트 4)·'c4'(컨티뉴어스 4)·'gl'(생명의 연마석, 생명 상자)·'x'(꽝), 배열이 짧으면 나머지 = 미기록. 판매 = c.drev['보스|r_*'] {i:'ring:r4'…}.
- 고침: `itemCnt(k,v,om)` = 일반 아이템 v개, 반지 상자 = min(v, r4+c4+gl 결과 수)(outTally). 꽝·미기록은 '반지 상자' 줄에만. 검마(mdrops)는 이번 주에 잡았을 때만(b225 그대로).
- 이번 주 수익 줄의 판매 아이콘 `.rpsico` margin-right 3px 때문에 판매 기록이 있으면 '이번주 획득 아이템' xN 이 3px 밀리던 것 → `.rp-line .rpg .rpsico{margin-right:0;width:16px}`.
- 원모 실제(D1 읽기만, 10/20 15:59 KST): 이번 주 상자 9개 — 림강혼망 림보 생명 상자 = r4(판매 기록 'ring:r4'), 나머지 8개 꽝 → '이번주 획득 아이템' x0 → **x1**, 반지 상자 x9 그대로.
- run_par 실패 = 기존 목록(5 16 23 25 43 44 46 47 50 51 76 80 101 server server_b94). Worker 변경 없음(배포 안 함).
- 테스트: test_b225_items(원모 모양 x1·금액 같은 줄·xN 세로줄, 리4·컨4·연마석+미기록 x4) · test_tracker92 기대값 x7. 빌드 'b226'. 사진 /workspace/b226/.

## b227 (2026-10-20 KST) — '패치 후 예상 주간 수익' = 주간 메소(감소율%) + 검마 메소(감소율%)
- 요청: "패치 후 예상 주간 수익은 주간, 월간 합쳐서 보여주지 말고 주간 메소(감소율%) + 검마 메소(감소율%) 로 보여줘".
- `expParts(c)` = {w: 주간 상위 weeklyLimit 개, m: 월간(검마) 1인당} — `fullExpected(c)` 는 w+m 그대로(다른 곳·테스트용). `afterPatchHtml()`: 캐릭터 줄·합계 줄 오른쪽 2줄 `.pa-v` = '주간 X 메소 (−a%)' / '+ 검마 Y 메소 (−b%)'. 금액 = 패치 후(테섭 예정) 값, % = 지금 가격 대비(감소 빨강 .pa-p.dn, 증가 초록 .upx, 0 = '(0.0%)'). 예전 '−차액 메소 (−%)' 줄(.pa-d)은 없앰 — 차액은 말풍선(title: 주간 지금→패치 후 · 검마 지금→패치 후).
- 검마를 안 켠 캐릭터 = '+ 검마 0 메소'(흐리게, % 없음) — 줄 높이 통일. 각 줄 nowrap(1600/1280/390 실제·예시 모두 한 줄, 잘림 없음).
- 안내 문구: '주간 상위 12개 · 테섭 예정 가격으로 계산 · (%) = 지금 가격 대비'.
- 예시 화면 버그 같이 고침: 가격 카드 탭(가격/패치 후)·'내가 잡는 보스만' 클릭 = `repaintPrices()` 가 demoRun 으로 안 감싸져서 예시 화면에서 '패치 후' 탭이 진짜(빈) 데이터 = '합계 0 메소'였음 → wrap 목록에 'repaintPrices' 추가.
- 테스트: test_tracker32 (주간/검마 2줄 형식·한 줄·검마 끔 = '+ 검마 0 메소'), test_tracker31·40·b203 통과. run_par 실패 = 기존 목록(5 16 23 25 43 44 46 47 50 51 76 80 101). Worker 변경 없음. 빌드 'b227'. 사진 /workspace/b227/ (before_*/after_* real 1600·1280·390, demo 1600·390; 데모 테섭 = 주간 −5%·검마 −10%).

## b228 (2026-10-20 KST) — 패치 후 탭: 검마 안 잡는 캐릭터는 검마 줄 없음 · 초록(증가) 상태 확인
- 요청: b227 의 흐린 '+ 검마 0 메소' 줄 없앰. `afterPatchHtml` 의 `two()`: 패치 후·지금 검마가 둘 다 0 이면 '+ 검마' 줄을 안 그림 → 그 캐릭터 줄은 '주간 X 메소 (±a%)' 한 줄. 합계도 검마 합 0 이면 주간 한 줄.
- 1600/1280/390 실제·예시: 모든 .pa-l 한 줄·잘림 없음, 오른쪽 끝 같은 세로줄(측정).
- 초록(증가) 상태 사진은 테스트용 prices.json(가로채기)로만 찍음 — 실제 가격 데이터 안 건드림: up(주간 +5%·검마 +10%), mixed(주간 +5%·검마 −10%), down(−5%·−10%), nogm(검마 안 잡는 캐릭터만 → 합계 주간 한 줄). /workspace/b228/{down,up,mixed}_{real,demo}_{1600,1280,390}.png, nogm_real_{1600,1280,390}.png, 스크립트 /workspace/b228/shot.py.
- 테스트: test_tracker32 (검마 끈 캐릭터 = 한 줄·'검마 0 메소' 없음, 전부 끄면 합계 한 줄), 31·40 통과. run_par 실패 = 기존 목록(5 16 23 25 43 44 46 47 50 51 76 80 101). 빌드 'b228'.

## b229 (2026-10-20 KST) — 득템 분석: '주별 득템 캐릭터 정리' 새 표 · 득템왕/판매 수익 제목 아이콘 · 관리자 '최근 갱신'
- 요청: (1) 득템왕 제목 아이콘 = 지금 1위 캐릭터 초상화, (2) 아이템 판매 누적 수익 제목 아이콘 = 누적 판매 금액이 가장 큰 아이템, (3) 판매 수익과 득템왕 사이에 '주별 득템 캐릭터 정리'. 추가: 관리자 창 '최근 로그인' → '최근 갱신' = 마지막 캐릭터 동기화(자동 포함) 시각.
- (1) `kingHtml` LK: `lr[0]`(득템왕 정렬 1위) 캐릭터 `avatar(c,'hking')`(메소왕과 같은 모양), 기록 없으면 예전 itemIcon('oath'). (2) `salesHtml` best = 아이템별 m(금액) 합 1위(분배 인원 줄 합침), 없으면 meso 아이콘.
- (3) `weekLootData(T)`/`weekLootHtml(T)`: totalData 의 주(S.history 저장 기록 + 이번 주, 보이는 캐릭터만 visHist). 셈법 = 득템왕 lootOf(블빵패배 제외) + 꽝 제외 + 반지 상자는 결과(리4·컨4·생명의 연마석)만(결과 미기록 상자도 안 셈, b226 과 같음). 칠흑 상자는 득템왕처럼 '혼돈의 칠흑 장신구 상자' 한 칩(말풍선에 고른 장신구). 검마 아이템 = 월간 기록 perChar.mweeks(그 검마를 잡은 주)로 넣음(mweeks 없는 옛 기록은 그 달 검마 주가 하나뿐일 때만).
  - 줄 = 보스 별 누적 획득 아이템과 같은 모양(왼쪽 초상화+닉네임 150px, 오른쪽 아이콘 칩 xN), 그 주에 아이템 없는 캐릭터는 안 보임, 빈 주 = '이 주에 얻은 아이템이 없어요.'. 제목 아이콘 = 보이는 주에서 개수 가장 많은 아이템(동점 = itemCmp 우선순위), 없으면 itemIcon('oath').
  - 쪽 = 한 주, 최신 주 기본(WL_PAGE 0). 아래 `.cpager` 모양 ◀ '10/15 ~ 10/21 · 5주차 (이번 주)' ▶ (◀ = 지난 주). 모든 주를 같은 grid 칸에 겹쳐 그리고 지금 주만 보임 → 표 높이 = 가장 긴 주, 쪽을 넘겨도 크기·스크롤 그대로, 다시 그리지 않음(클릭 = 클래스·아이콘·라벨만 바꿈). 예시 화면 클릭 허용 목록(OK)에 [data-wlpg]. 좁은 화면(≤560px)은 이름 아래 아이템(넘침 없음).
  - 클래스는 `.wkloot/.wlrow/.wlb`(`.bossloot` 선택자 쓰는 옛 테스트와 안 겹치게).
  - 예시 데이터: `demoBuild` 에 따로 난수(demoRng(2290))로 주마다 솔로 보스 일반 드롭 1개를 가끔 더(extra, 확률 .9/.8/.7/.6) — 예전엔 반지 상자 꽝뿐이라 새 표가 거의 비었음. 기존 난수 순서는 그대로. 예시의 득템왕·보스 득템왕 등 숫자도 조금 늘어남.
- 관리자 '최근 갱신': b225 는 🔄 클릭 때만 POST /api/sync-click 이었음 → `svSyncDone()` 을 syncAll 이 예외 없이 끝날 때(lastSync 기록 직후) 부름 = 🔄·키 등록·들어올 때·F5·뒤로/앞으로 모두. 🔄 클릭 자체는 안 보냄(이미 동기화 중이면 요청 없음). 서버는 그대로(users.sync_click, 10초 안 중복 0줄) — Worker 는 주석만 바꿔서 배포 안 함. 표시 = 사용자(계정) 단위: 캐릭터별 동기화 시각(c.sync)은 서버에 안 올라감(GD_LOCAL_RE) → 캐릭터별 표시는 불가.
- 테스트: 신규 tests/test_b229.py(8994: 순서·최신 주·셈법(검마·리4·컨4·연마석·꽝/상자 제외)·제목 아이콘 3개·쪽 넘김 높이/스크롤 그대로·빈 주·1280/390 넘침 없음·예시 1600/390 쪽 넘김), test_b225 를 b229 규칙으로(F5·새로 들어옴·키 등록·🔄 모두 기록, 10초 중복), test_tracker67 '최근 갱신'. 빌드 'b229'. 사진 /workspace/b229/.
- (b229 추가) **홍옥 반지 상자로 리4/컨4** — RING_DROPS.r_red 보스·난이도(스우 하드·데미안 하드·루시드 하드·윌 하드·진힐라 노말) 드롭 줄 맨 끝 버튼 '홍옥 반지 상자로 리4/컨4를 먹었을 경우 클릭' (`.drop.rredbtn[data-rred]`, 470px 이하 = 보스 줄 밑 `.rredrow` 에 한 줄로). 기록되면 초록(.got), 다시 누르면 취소.
  - 창(#rredModal): 제목 앞 리4·컨4 아이콘 + '홍옥 반지 상자로 리4/컨4를 먹었을 경우' / 작은 글 '(홍옥 반지 상자는 카운팅X, 리4/컨4 판매금은 아이템 메소에 편입됩니다)' / 두 줄 띄움 / 리4·컨4 고르기 버튼 2개(`[data-rrpick=r4|c4]`, role=radio, 기본 리4) / 판매금(억 메소) / 저장·취소. 빈 칸 저장 = 빨간 테두리 경고.
  - 데이터 = **아이템 2개 `hong_r4` / `hong_c4`** (ITEMS, set '홍옥', 드롭 칩 없음 — 이 버튼으로만). 저장 = `c.drops['보스|hong_r4']=1` + `c.drev[같은 키]={m,a,p:1,i:'hong_r4'}`. 홍옥 상자 r_red 는 기록 안 함.
  - 그래서 일반 아이템과 똑같이: 이번주 획득 아이템 xN +1·금액, 이번 주 수익 총합, 주간 기록 revs, 누적/주간 총합, 캐릭터 누적, 아이템 판매 누적 수익, 보스 메소왕 아이템 판매값, 득템왕·보스 득템왕·보스 별 누적·주별 득템·총 득템(itemtot) 모두 포함. 일반 반지 상자 리4/컨4(dropOut)와는 다른 키 → 따로 줄.
  - 빠지는 곳: 반지 상자 개수(이번 주 줄·시드링 반지 상자 결과), 반상 상위, 기댓값(isRing 아님), 에픽빔왕(epicCounts 에서 isHong 제외 — 상자에서 나온 것 규칙과 같게), 못 가진 아이템 목록(dropsFor 아님).
  - 시드링 획득 타율: 반지 상자 결과 줄 바로 밑 `.ringsum.hongsum` — 홍옥 상자 아이콘 + '홍옥 반지 상자로 얻은 리4/컨4' : 리4 아이콘 xN · 컨4 아이콘 xN (0개 숨김, 꽝·기댓값 없음, 블빵패배 제외). 560px 이하 = 결과를 둘째 줄로.
  - 표시 공통 `lootLabel(k,{cls,name,extra,n,xc})` (lootIco 밑): 아이콘 + 이름 칸 + xN. 홍옥 = `itemIcon('hong_*')` → `.hongico`(홍옥 상자 + 반지 아이콘), 이름은 `.vh`(화면에서 숨김, 읽기 프로그램·말풍선용), 1개여도 x1. 쓰는 곳: lootChips(득템왕·보스 별 누적·주별 득템·총 득템 등), 보스 득템왕 blkchip, 보스 메소왕 말풍선(bkt-r), 아이템 판매 누적 수익 줄, dropLine(보스 표 기록 줄), 기록 목록(캐릭터 칩). 전체 수정 창(rarow) 이름 = .vh + x1. 아이콘만 쓰는 곳(수익 패널 판매 아이콘·topSaleIco·제목 아이콘)은 lootIco → 자동.
  - 시세: `priceId('hong_r4'|'hong_c4')` = ring_r4/ring_c4 (같은 반지). 이번 주 수익 총합 '이번주 획득 아이템' 16px 아이콘 칸 = 홍옥 상자 위 오른쪽 아래 작은 반지(`.rpsico .hongico`). 홍옥 버튼 .got 에 가운데 체크 표시 없음(글자 가림 방지).
  - 배포(2026-10-20 23:40경 KST): 두 도메인 b229 확인. Worker = 주석만 바뀜 → 배포 안 함. run_par: 남은 실패 5 16 23 25 43 44 46 47 50 76 80 101(전부 예전부터). 오래 남아 있던 http.server·wrangler 프로세스(8798·8817 등)가 b216·b217·b218·sync_speed·server_b94·51 실패 원인이었음 → 끄니 통과.
  - 예시: demoBuild `HONG` 표 (판매금은 공용 시세가 있을 때만) (히어로 3주 전 스우 r4 · 1주 전 윌 c4(판매 기록 없음) · 이번 주 데미안 r4, 비숍 2주 전 루시드 c4) — 그 주에 그 보스를 잡았을 때만. 
  - 테스트 tests/test_b229_rred.py(8992): 버튼(1600/390·예시), 창 글·고르기 기본 리4·간격, 컨4 골라 저장 → x0→x1·+15억·drops {'lotus|hong_c4':1}·결정석 그대로, **판매금 15억이 모든 수익 합계에 정확히 +15억**(REV: 수익 총합·이번주 아이템·grand·wTotal·이번 주 기록·캐릭터 누적·판매 누적·보스 메소왕), 득템 분석 표 4개+판매 = 홍옥 아이콘 + x1, 시드링 홍옥 줄, 득템/보스/수익 탭에 이름 글자 안 보임, 다시 누름·창 취소 = 기록 없음.
- 기존 테스트 기대값: test_tracker38(득템왕 제목 = 초상화), test_tracker57(판매 수익 제목 = 금액 1위 eye). test_b216·b217·b218·sync_speed 실패는 b228 에서도 같음(이번 변경과 무관, 확인함).

## b230 (2026-10-21 KST) — 주별 득템: 제목 아이콘 고정 칸 · 오른쪽 위 주 선택칸 / 이번 주 수익 총합: 주보·남은 결정석 xN 없음
- 원모: 쪽을 넘기면 제목 아이콘 크기·자리가 바뀜 → **아이콘 크기 통일**(아이템은 b229 그대로 = 그 주 최다 획득). 처음 '누적 최다 아이템 하나로 고정'으로 잘못 이해했다가 정정 → 그 변경은 안 함.
  - `#weekLoot h2 .wlico` = 28×28 고정 칸(flex:none, overflow hidden), 안의 img/.ric = 28×28 object-fit:contain, `.hbi` 는 display:contents. 홍옥(.hongico) = 28px 상자 + 오른쪽 아래 14px 반지. 제목 글 `.wlt` nowrap. 줄 안 아이템 아이콘 = 22×22 contain.
  - 1600/1280/390 측정: 모든 쪽에서 아이콘 칸·이미지·제목 글·h2 자리/크기 같음(카드 기준).
- 주 선택칸 `select.wlsel` (h2 오른쪽 끝, margin-left:auto): 옵션 = 최신 주 먼저 'N주차 (이번 주) · 10/15 ~ 10/21', 560px 이하 = 'N주차 (이번 주)'(날짜는 밑 ◀▶ 줄에 있음, matchMedia 로 글 바꿈, data-l/data-s). 
  - `wlGo(card,idx)` 하나로 ◀▶·선택칸 둘 다 처리(다시 그리지 않음 — 보이는 주·아이콘·라벨·선택칸 값·◀▶ 꺼짐). 예시 화면 클릭 막기 OK 목록에 `select.wlsel` 추가.
- 이번 주 수익 총합: '주보 결정석'·'이번 주 남은 결정석' 줄의 xN 없앰(rpLbl n 없음). 검마 결정석·이번주 획득 아이템·검마 남은 결정석 xN·금액 그대로(금액 오른쪽 끝 한 줄). 테스트 test_b221·test_tracker81 기대값 수정.
- 테스트 tests/test_b230.py(8982). 스크린샷 /workspace/b230/ (선택칸 펼친 모습은 헤드리스가 기본 목록을 못 찍어서 size 속성으로 펼쳐 찍음).

## b231 (2026-10-21 KST) — 이번 주 수익 총합 '검마 남은 결정석' xN 없음 · 주별 득템 빈 주 확인
- '검마 남은 결정석' 줄 개수(xN) 없앰 (weekLeftLines → leftLine n 없음). 남은 xN = 검마 결정석·이번주 획득 아이템·반지 상자 뿐. 금액 오른쪽 끝 한 줄 그대로. test_b221·test_b230 기대값 수정.
- 주별 득템: 아무도 아무것도 못 얻은 주 = 안내 '이 주에 얻은 아이템이 없어요.' + 제목 아이콘 = 기본 아이콘 `itemIcon('oath')`(죽음의 맹세, b229 부터의 기본값)이 같은 28×28 칸에 — 빈칸·깨짐·자리 바뀜 없음 → 코드 수정 없음. test_b230 에 빈 주 확인 추가(1600/390, box 전용 고정 데이터).
- 스크린샷 /workspace/b231/ (empty_week_real_{1600,390}, revpanel_{demo,real}_*). 수익 총합 큰 숫자는 화면에 보일 때 1.2초 카운팅 → 찍기 전에 패널을 화면에 보이게 하고 2.5초 기다려야 최종값.

## b232 (2026-10-21 KST) — 이번 주 수익 총합 '검마 결정석' xN 없음 (결정석 줄 전부 금액만)
- `rpLbl('검마 결정석')` 개수 없음. 이제 xN = '이번주 획득 아이템'·'반지 상자' 두 줄만. 주보 결정석·검마 결정석·이번 주 남은 결정석·검마 남은 결정석 = 금액만, 금액 오른쪽 끝 한 줄(1600 = 1569px, 390 = 359px 모든 줄 같음).
- 테스트 기대값: test_b221(실제 1600 개수 값), test_b230(예시 xN), test_tracker81(b176 결정석 줄). test_tracker43 은 예전부터 실패('검마 결정석 0개' 옛 문구 기대).
- 스크린샷 /workspace/b232/revpanel_{demo,real}_{1600,390}.png (패널을 화면에 보이게 한 뒤 3.5초 기다려 카운팅 끝난 값).

## b233 (2026-10-21 KST) — 이번 주 수익 총합: 캐릭터 이름 앞 초상화
- 캐릭터별 줄(`.rp-top`) = 순위 · **초상화** · 닉네임(★) · 금액. 초상화 = `avatar(c,'sm av24 rp-av')`.
- 크기·자르기 = '주별 득템 캐릭터 정리' 이름 앞 초상화와 같음 — 공통 클래스 `.avatar.av24` (24×24, border-radius 10px, 글자 15px/800). 사진 자르기 = `.avatar img` 공통(64×64 원본 크기, object-fit:none, object-position 50% 60%). 주별 득템 표도 같은 `.av24` 로 바꿈(값 그대로 24px).
- 사진 없음/깨짐 = 같은 24px 칸에 닉네임 첫 글자(기존 avatar 동작). 수익 총합에서 닉네임이 나오는 곳은 이 줄 하나.
- 테스트 tests/test_b233.py(8977): box 전용 가짜 초상화(넥슨 이미지 주소를 PNG 로 응답)로 수익 총합 vs 주별 득템 표 크기·모서리·img 크기·object-fit/position 같음, 사진 없음 = 같은 크기 글자 칸, 이름 안 잘림·한 줄·금액 오른쪽 끝 같음(실제 1600/390, 예시 1600/390).
- 스크린샷 /workspace/b233/revpanel_{demo,real}_{1600,390}.png — 1600 에서는 패널이 높이 제한(안쪽 스크롤)이라 찍을 때만 max-height 풀어서 전체를 찍음(b232 1600 사진은 위쪽만 찍혔었음).

## zosu-testfix (b233 위로 다시) (2026-10-21 14:22~14:38 KST) — 테스트 안정화만 b233 위에 다시 올림 (브랜치 zosu-testfix-b233, 병합 전)
- 예전 zosu-testfix 는 로컬 b224(zosu-apikey 병합 포함, origin 에 없음) 위였음 → origin/main b233 위에서 **테스트 정리 작업만** 다시 적용. zosu-apikey 변경(activeChars/activeIds/activeRecords/activeMiss, test_tracker103, missNow)과 로컬 b224 HANDOFF 섹션은 **안 가져옴**(메이플 봇이 b233 위에서 따로 다시 함).
- **tests/_tutil.py**(새 파일): `free_port()` 빈 포트, `Popen()` = 테스트 서버를 PDEATHSIG·atexit 로 정리 + bind 실패/포트 사용 중이면 바로 실패, 브라우저 컨텍스트에서 운영 Worker(ggoolzip-sync…workers.dev) 요청을 `{}` 로 막음(`MBT_REAL_WORKER=1` 이면 안 막음). → 남은 서버·같은 포트 때문에 거짓 통과/실패하던 문제 해결.
- **tests/cf_dev.py**: 포트 비기 기다림(15초), inspector 포트도 빈 포트, wrangler 조기 종료 감지, stop() 여러 번 안전.
- 서버 띄우는 테스트 전부 빈 포트 방식으로 바꿈(9996~9999 는 Playwright route 가짜 주소라 그대로). **이번에 새로 바꾼 것(main b224~b233 에서 추가된 테스트)**: test_b224, test_b225, test_b225_items, test_b229, test_b229_rred, test_b230, test_b233.
- exit 코드: test_tracker4~13·27 이 실패하면 exit 1.
- 오래된 기대값 갱신(b181 수익 창 버튼, b209 안내, b221 그래프 글자, b112 자동 저장 → pendStart/pendSave, b182 헤더 #themeBtn 등) + **test_tracker43**: b230 부터 이번 주 수익 총합 패널에 xN 이 없으므로 '검마 결정석\nx1' 기대 → '검마 결정석\n+금액' 으로(plain origin/main 에서도 실패하던 것).
- **src/app.js `bgJob`**: syncAll 의 뒤 작업(basic·훈장, `later`)은 넣을 때의 계정 키를 기억, 실행 때 캐릭터가 지워졌거나 키가 바뀌었/지워졌으면 요청 안 함. 테스트 `tests/test_zosu_bgkey.py`(run_all 목록 끝).
- **320px 헤더**: src/extra.css 끝 `@media (max-width:360px){header .hwrap{gap:8px;padding-left:10px;padding-right:10px} header .thbtn{width:30px;height:30px;margin-left:2px;font-size:14px}}` → 320px scrollWidth 329→320(테마 버튼 [295,329]→[280,310]), 390·1280px 그대로. 사진 /workspace/zosu/shots/hdr320-b233-{before,after}.png.
- **테마 문구**: 5장·8장 '다크 전용·테마 버튼 없음' → 현재 상태(기본 다크 + 헤더 #themeBtn 라이트 전환, 새 UI 는 다크·라이트 둘 다 확인). b67 기록 항목은 남기고 'b179·b182 로 대체됨' 표시.
- 전체 테스트(`CHROME=/usr/bin/google-chrome python3 tests/run_par.py`, 141개): 병렬에서 6개 실패 → 직렬 재시도에서 5개 통과(test_tracker12·14·18·28·63 = 동시 8개 부하로 타이밍 흔들림), test_tracker43 만 진짜 실패 → 위처럼 기대값 고친 뒤 단독 통과. 결과적으로 **141/141**.

## zosu-ringbtn (2026-10-21) — 홍옥 반지 상자 버튼 = 아이콘 + '홍옥 반지 상자', 옆 아이콘만 칩 삭제 (14:24 KST~, 브랜치 zosu-hong)
- 사용자 요청: '홍옥 반지 상자로 리4/컨4를 먹었을 경우 클릭' 버튼을 홍옥 반지 상자 아이콘과 같이 '홍옥 반지 상자' 버튼으로, 그 옆 홍옥 반지 상자 아이콘만 있는 칩은 지움.
- `rredBtn`: 내용 = `.rrbico`(itemIcon('r_red'), 20px) + `.rrbt` '홍옥 반지 상자'(RRED_TXT). aria-label = '홍옥 반지 상자로 리4/컨4를 먹었을 경우 기록'. 동작(창 #rredModal·.got·다시 누르면 취소·data-tip)은 그대로. 예시 화면(캐릭터 없음)에서 눌러도 예전처럼 아무 일 없음.
- 드롭 줄 off 칩: 주간 보스 + 캐릭터가 있을 때(=버튼이 있을 때) r_red 회색 아이콘 칩 안 그림. 버튼 없는 곳(캐릭터 없음 등)은 그대로.
- CSS(extra.css 끝): .drop.rredbtn inline-flex·gap 4px, 470px 이하 `.drops .drop.rredbtn{display:none}` 다시 지정(.rredrow 쪽만 보임). 다크/라이트 색은 기존 규칙 그대로.
- 테스트: tests/test_zosu_ringbtn.py(9463, 1600/390 × 다크/라이트, 예시 화면) + test_b229_rred TXT 갱신, test_b229. 사진: /workspace/zosu/shots/ringbtn-{before,after}-{1600,390}.png
- zosu-b234 병합(2026-10-21 14:39~14:41 KST): zosu-testfix-b233 + origin/zosu-hong. 충돌 = src/extra.css(두 블록 다 둠), tests/run_all.sh(zosu_bgkey·zosu_ringbtn 둘 다), index.html(build.py 로 다시 만듦). test_b229_rred 는 자동 병합(빈 포트 + 새 버튼 글자 '홍옥 반지 상자'). 이 섹션은 맨 위 규칙 앞에서 여기(끝)로 옮김. test_zosu_ringbtn 고정 포트 9463 → _tutil 빈 포트. 관련 테스트 6개(test_zosu_ringbtn·test_b229_rred·test_b229·test_tracker12·test_zosu_bgkey·test_tracker43) 통과.
- zosu-b234 홍옥 버튼 테두리(2026-10-21 14:46~14:49 KST, 사용자 '홍옥 반지 상자 버튼 테두리가 이상해. 다른 아이템이랑 똑같이'): .drop.rredbtn 의 빨간 점선 테두리·자체 배경·색·여백·글자 크기 삭제 → 공통 .drop 칩 규칙 그대로(1px solid var(--line), 7px, var(--panel), 1px 7px 1px 2px, .72rem), 아이콘 칸 26px(그림 20px)로 높이 30px = 다른 칩. hover = .drop[data-drop]:hover, 기록됨 = 공통 .drop.got(초록 테두리·배경, 체크 겹침 그림은 글자 가려서 계속 숨김). test_zosu_ringbtn 에 '옆 칩과 테두리 두께·모양·색·둥글기·높이·배경·여백·글자 크기 같음' 검사 추가(다크/라이트 x 1600/390). 사진 /workspace/zosu/shots/ringbtn2-{before,after}-{1600,390}.png.

## b243 (2026-10-21 20:57~21:08 KST) — 득템 축하 창 아이콘 뒤 에픽 빛줄기
- celebrate(): 아이콘을 `.cg-ico` 로 감싸고 그 안에 `.cg-beam`(aria-hidden) — 원본 BasicEff.img/RewardEffect/ScreenEff 16프레임(60ms, 반복) 알파 PNG 를 rewardeffect_tree.txt origin 기준으로 정렬, 빛 위쪽 반을 잘라 192x100 투명 animated WebP(약 69KB, base64 로 src/extra.css 끝)로.
- 크기 288x150(480px 이하 230x120), 빛 나오는 점(높이 80%) = 아이콘 가운데, 아이콘 z-index 1 이 위. 모션 줄이기면 숨김. 레이아웃 안 바뀜(absolute).
- 테스트 tests/test_b243.py(run_all 끝, 1280/390: 존재·가운데·아이콘 위·webp·크기·넘침 없음). 전체 148개 통과(직렬 재시도 4개 = 병렬 부하).
- 사진 /workspace/b243/{before,after,before_mobile,after_mobile}.png

## b244 (2026-10-21 21:23~21:37 KST) — 수익 기록 창 수수료 버튼 + 에픽 빛줄기 2배·페더
- 수익 기록 창(askRev): 금액 칸과 [기록하기] 사이에 `.rvfee` — '판매 수수료 :' 0/3/5%(항상), '분배 수수료 :' 0/3/5%(div>1 = 파티 2인+ 이고 분배 모드일 때만; div 는 기존 curParty+모드 그대로). 기본 0%, 마지막 선택은 localStorage `mapleBossTracker.revFee` 에 기억. 아래 '기록 금액 : X억 메소 (1인)' 미리보기.
- 기록 값 m = revNet(P,N,s,d): Q=P(1-s), 1인=Q, N인=Q(1-d)/(N-d) (예전 P/N). 레코드에 fs/fd 추가. 메이플로드 보스 분배금 계산기(파티장 몫 = 실수령 ÷ (1 + (N-1)·100/(100-수수료)))와 같은 식(그쪽은 전달액 100메소 내림, 수수료 하나).
- 빛줄기: ScreenEff 16프레임 전체(위 반 자르기 없음)를 origin 정렬 → 원점 기준 타원 알파 감쇠(smoothstep 0.35→0.95) 구워 320x191 WebP(약 110KB, 69ms, 2.2초 동안 2번 반복) → CSS 576x343(480px 이하 460x274) + mask radial-gradient. 원점 = 높이 68.45%. #congrats overflow:hidden, 글자(.cg-in 의 아이콘 외)는 z-index 1. 생성 스크립트 /workspace/epicbeam/scripts/build_b244.py.
- 테스트 tests/test_b244.py(새, run_all 끝), tests/test_b243.py 갱신(크기·마스크·16x69ms·용량). 전체 149개 통과(직렬 재시도 4개 = 병렬 부하).
- 사진 /workspace/b244/{fee_before,fee_after_solo,fee_after_party,beam_before,beam_after,beam_after_mobile}.png

## b245 (2026-10-21 KST) 에픽빔 고화질
- 축하 팝업 빛줄기 WebP를 320x191(q45, base64 내장)에서 864x515(q82, 약 1.4MB) 별도 파일 epicbeam.webp로 교체. src/extra.css가 url(epicbeam.webp) 참조(첫 축하 때 로드). index.html 용량 감소. 69ms x16, 페더·마스크·크기 그대로.
- tests/test_b243.py: 파일 기준 프레임·용량(<1.6MB) 검사로 수정.
- b245 후속: tools/pages_dist.sh 배포 목록에 epicbeam.webp 추가(빠져서 404/HTML 응답이던 것 수정).

## b246 (2026-10-21 KST) 에픽빔 선명하게 + 매번 0프레임부터 · 드롭 칩 비싼 순
- 흐림 원인: b245 epicbeam.webp 가 원본 캔버스(1432x856)를 864폭(0.6배)으로 줄인 뒤 CSS 576px 로 표시 → DPR2 에서는 1152px 필요라 브라우저가 1.33배 다시 늘림 + 손실 WebP(q82) + DXT5 원본 블록. 
- 새 에셋 epicbeam_sprite.webp (4x4 스프라이트, 프레임 1152x689, 약 3.3MB): 원본 프레임(frames_v2/ScreenEff, 680x480) → OpenCV dnn_superres ESPCN x2 (RGB·알파 따로) → 1152폭 Lanczos → 언샤프(r1.2) → 타원 알파 페더(광선 자체는 안 흐림) → WebP q90 alpha_quality 100. 생성기 /workspace/epicbeam/scripts/build_b246.py (EDSR 은 CPU 에서 너무 느려 ESPCN). epicbeam.webp 삭제.
- 재생: .cg-beam = canvas, BEAM/beamImg(페이지 로드 때 미리 받아 decode), celebrate() → beamPlay(): 열 때 즉시 0번 프레임 그림, rAF 로 69ms/프레임(2.2초 창에서 2바퀴), celebrate.beamFrame = 현재 프레임(테스트용), reduced-motion 이면 안 그림(-1) + CSS display:none. 빛 나오는 점 높이 68.19%.
- 드롭 표 칩: dropSortP(k) 비싼 순(테두리 등급과 같은 tierP 시세, 반지 상자 = ring4 확률 × 리4/컨4 시세 기댓값, 시세 없음 = 0 → 뒤, 같으면 원래 순서).
- 테스트: test_b243 (canvas 스프라이트, 열 때 frame 0 두 번, 진행, 칠해짐, reduced motion), test_b246 (정렬).

## b247 (2026-10-21 KST) 반지 상자 항상 맨 끝
- 드롭 칩 정렬: 반지 상자는 가격과 무관하게 항상 맨 끝(상자끼리는 기댓값 순), 나머지는 b246 그대로 비싼 순. src/app.js dropsHtml 정렬.
- tests/test_b246.py: 반지 상자 맨 끝 검사 추가, 가격순 검사는 반지 상자 제외.
- 수익 기록 전체 수정: '수수료 전체 적용' 박스(아이콘 줄 아래, 맨 위 보스 바로 위). 판매 수수료 0/3/5%, 기록 중 분배(div>1, curParty·mode 규칙 = b244/revAllRows) 가 하나라도 있으면 분배 수수료 줄도. 모든 기록이 같은 값이면 그 버튼 강조(아니면 강조 없음).
  버튼 = 창 안의 칸·미리보기 금액만 바로 바꿈 → [전체 수정] 으로 기존 저장 경로(save + svPushBg, pend.base 도 같이) 로 확정, [취소] = 버림. 적용한 칸은 반올림 없이 정확한 m 과 a(판매가)·fs·fd 저장.
  판매가 P: revGrossOf(r) — r.a(억, askRev = 입력 판매가 / b110 전체 수정 = 내 몫×인원) 가 revNet(a,p,fs,fd)≈m (2만 메소 이내) 이면 a 그대로, 아니면 m 을 역산 revGross: 1인 P=m/(1-s), 분배 Q=m(N-d)/(1-d), P=Q/(1-s). 예전 기록은 fs/fd 없음 = 0. 1인 기록은 분배 수수료 무시(fd=0).
- tests/test_b247.py (run_all.sh 에 b246·b247 추가), test_tracker80 의 아이콘↔목록 간격 검사는 이제 아이콘↔수수료 박스.

## b248 (2026-10-22 00:30~01:05 KST) 수수료 = 결과 글자만 (판매가 칸 고정)
- 수익 기록 전체 수정: 오른쪽 칸 = 판매가(총액) 그대로 — 기록의 a, a 없거나 안 맞으면 revGrossOf(r) 역산. 왼쪽 작은 글자(.ram) = 수수료 반영 결과 m (1인 P(1-s), 분배 Q(1-d)/(N-d)). '수수료 전체 적용' 버튼·칸 입력은 왼쪽 글자만 다시 계산(칸 값 안 바꿈). 줄별 수수료 rf[i] (기록 fs/fd 로 시작, 분배 수수료는 div>1 줄만).
  [전체 수정] = 칸·수수료 안 바뀐 줄은 그대로, 바뀐 줄은 {m:revNet(P,div,s,d), a:P억, p, i, fs, fd} 저장(칸 안 바꾸면 P = 역산값 그대로, 반올림 없음). b110 의 '칸 = 내 몫' 동작은 폐기.
- 수익을 기록할까요?(askRev): 판매가 칸 왼쪽에 같은 모양 작은 결과 글자 #rvRam(.ram.rvram, .rvamtrow flex) — 입력·수수료 버튼마다 갱신. 칸 값은 그대로, 저장은 기존 b244 그대로(a·fs·fd·m).
- 테스트: tests/test_b248.py 새로(run_all 끝; 두 창 × solo/party × dark/light × 1280/390), test_tracker80 의 b110 '칸 = 내 몫' 검사를 판매가 기준으로 수정. 전체 152개 통과(직렬 재시도 4개 = 병렬 부하).
- 사진 /workspace/b248/{before,after}_{editall,popup}_{solo,party}.png

## b249 (2026-10-22 01:02~01:16 KST) 결과 글자 '기록 금액 :' 노랑 + 금액 초록, 더 크게
- 공통 ramHtml(m) = `<span class="rlab">기록 금액 :</span> <b class="rval">meso(m)</b>` — 수익 기록 전체 수정 창 .ram(줄마다) 과 수익을 기록할까요? 팝업 #rvRam 둘 다.
- CSS: 1rem(480px 이하 .92rem, 예전 .72rem), 라벨 #ffd23f / 금액 #4ade80(라이트 테마 #a86b00 / #13803d, 대비 3 이상). 팝업 .rvamtrow flex-wrap — 큰 글씨라 칸 옆에 안 들어가면 칸 바로 위 가운데로 줄바꿈(1280·390 모두 지금은 위).
- 팝업 아래 기존 '기록 금액 : X (1인)' 미리보기(#rvPrev, b244)는 그대로 둠(test_b244 가 사용).
- 테스트: tests/test_b249.py 새로(run_all 끝; 두 창 × solo/party × dark/light × 1280/390: 문구·색·크기·대비·창 안). test_b248/test_tracker80 은 금액을 .rval 에서 읽게, test_b248 팝업 위치 = 왼쪽 같은 줄 또는 바로 위. 전체 153개: tracker53(로그아웃 동기화) 만 직렬 재시도에서도 1번 실패 — 단독 재실행 통과, b248 에서도 같은 간헐 실패.
- 사진 /workspace/b249/{before,after}_{editall,popup}_{solo,party}.png

## b250 (2026-10-22 21:52~22:01 KST) 버그: 목 리셋 뒤 주간 보스 12개가 몇 개만 보임
- 사용자 제보(21:51): 캐릭터 정보에 주간 보스 12개가 안 보임.
- 원인(b242 회귀): applyScheduler 의 regNo(등록 'false') 판단이 **난이도 줄 단위**였음. 넥슨 scheduler/character-state 응답은 보스마다 모든 난이도 줄을 주고 등록한 난이도만 true(예: 스우 노말/하드 false, 익스트림 true) → 이미 켜진 등록 보스가 '해제됨'으로 꺼짐. 꺼진 보스는 다음 동기화 때 '새 등록(adds)'으로 다시 켜지고 켜진 건 또 꺼져서 동기화마다 12 ↔ 몇 개로 번갈아 바뀜. 리셋 전(잡은 보스)은 bossNext '빼기' 대기로 들어가 목 리셋 때 꺼짐.
- 실서버 확인(MAPLE_ADMIN_KEY 로그인 → /api/state, 넥슨 응답은 본계정 키로 8캐릭터만): 등록 12인데 저장 상태 켜진 주간 = 림강혼망 0, 트딕이 3, zetking·랑트킹·린벨자 4, 타이니호프·브레이크드루 3, 부계정 캐릭터(14명)도 2~5. Drcancel 은 12 정상(이번 주 응답 아님). 이번 주 날짜 키·리셋 경계 이상 없음(period.week 2026-10-22, bossNext 없음).
- 수정: 루프 뒤 regYes 에 있는 보스는 regNo 에서 빼고, clrEdit 의 {enabled:false}(잡은 보스 빼기 대기)도 지움. 진짜 해제(모든 난이도 false)는 b242 그대로.
- 서버 데이터는 고치지 않음 — 사용자가 사이트를 열어 동기화하면 등록 기준으로 12개로 돌아감(시뮬레이션: 실제 저장 상태 + 실제 응답으로 applyScheduler 2번 → 이전 빌드 12→3, b250 12→12).
- 테스트 tests/test_b250.py(run_all 끝; b249 에서는 실패 재현). 전체 154개 통과(직렬 재시도 2개 = 병렬 부하).
- 사진 /workspace/b250/{before,after}_{트딕이,zetking}.png (실제 저장 상태 + 실제 응답, 로컬 시뮬레이션)

## b251 (2026-10-23 15:10~15:35 KST) 신규 보스/난이도 자동 추가 + 림보·발드릭스 익스트림
- scripts/boss_auto.py: 공식 패치(본섭)·테스트서버 공지에서 "보스 X에 <난이도> 모드 추가", "신규 보스 'X'(난이도) 추가", 가격표 "X(난이도)"(1e5~5e10만), "최대 N인", 주간/월간, "처치 시 '아이템' 획득"을 찾음. 불확실한 칸은 비워 둠.
- update_feed.py 가 매 실행 boss_auto_run → data/bosses_auto.json(Actions 가 커밋, pages_dist 로 _site/data 복사). 테섭 발견 = pending, 본섭 공지가 나오면 bosses 로 확정. 중복 제거, 지우거나 덮어쓰지 않음(빈 칸만 채움), log 300개.
- app.js applyAutoBosses: 기본 데이터 우선(가격·인원은 없을 때만, 신규 보스 id 는 auto_xxxxxxxx 만). build.py 가 JSON 을 박아 넣고 부팅 때 data/bosses_auto.json 도 새로 받아 적용.
- 부분 가격표(20줄 미만) merge_partial: 1.2.420(News/Update/815) 의 카링(익스트림) 48.45억 / 유피테르(하드) 53.87억 반영(prices.json 48줄).
- 림보·발드릭스 익스트림: 815 공지로 난이도만 추가. 결정석 가격은 공식 미공개 → "가격 미확인"(0원 행은 가격 카드 맨 아래). 커뮤니티 75억/96억은 넣지 않음. 인원 3(기존 값), 드롭·아이콘 미추가.
- 테스트 test_b251(샘플 파서·가상 신규 보스·병합·덮어쓰기 금지·림보/발드릭스 매칭). tracker9(48줄, 0원 맨 아래)·tracker44(가격 미확인) 기대값 수정. 전체 통과.
- 사진 /workspace/b251/{before,after}.png

## b252 (2026-10-23 15:36~15:56 KST) 익스트림 림보·발드릭스 내장 데이터 (결정석·드롭)
- 결정석(PRICE_CONFIG, 공식 미발표 → 사용자 승인 커뮤니티 값): 림보 익스트림 7,500,000,000 / 발드릭스 익스트림 9,600,000,000. 출처 namu.wiki '강렬한 힘의 결정', matsu1207.tistory.com/757. 가격 미확인 해제.
- 내장 우선: BUILTIN_PRICE_LOCK — prices.json(공식)·bosses_auto.json 값이 다르면 덮지 않고 priceConflicts + console '[price-conflict]' 기록. scripts/boss_auto.py 도 내장 가격과 다른 공지 가격을 data/bosses_auto.json "conflicts"·log(action=conflict)에 기록.
- BOSSES 내장 diffs 에 extreme 추가 (bosses_auto.json 은 그대로, 중복 무해).
- 새 아이템: 익셉셔널 해머 (포켓) h_pocket = 익림, 익셉셔널 해머 (펜던트) h_pendant = 익발. 출처 공지 815(1.2.420), 인벤 322439·322167, namu, matsu1207 /937. KMST V1207 id 2644209/2644210 — maplestory.io 아이콘 없음(404) → 기본 글자 아이콘. 시세 출처 없음 → 가격 없음.
- 하드 이월(익스트림에도 드롭, namu+matsu937 일치): 근원의 속삭임/죽음의 맹세, 혼돈의 칠흑 장신구 상자, 신념의 연마석, 3단계 소울 에테르, 생명의 보스 반지 상자(맨 끝). 에테르넬: 왜곡된 욕망의 결정 익림 5개(2출처).
- 미추가(단일/미확인): 영원한 충성의 흔적 익발 5개(matsu937만, namu '?'), 에리온의 조각 익스트림 개수(양쪽 '?'), 솔 에르다 기운 익스트림 개수, 근원의 그림자 모몽(드롭 보스 미확인). 에테르넬 방어구 상자·에리온·로이드·소울 조각은 b253 전체 감사에서.
- 테스트 test_b252 추가. b251(내장 우선으로 815 추가 없음, 75억), tracker84(새 해머 아이콘 예외), tracker45(1600px 반지 상자 줄 2줄 허용, 1920 유지), b208·b220(새 해머 = 시세 없는 손입력) 기대값 수정. 전체 통과.
- 사진 /workspace/b252/{before,after}.png, {before,after}_price.png

## b253 (2026-10-23 15:58~16:29 KST) 드롭 전수 보강 · 에리온의 조각 · 1600px 한 줄 복구
- bossNext undefined(applyScheduler) = 사이트 버그 아님: 호출부 전부 실제 캐릭터 전달. 라이브 오류는 내 테스트 스크립트가 서버 모드(svToken 없음)에서 주입 localStorage 무시 → S.characters 빈 상태로 호출한 것.
- 새 ITEMS(세트 로이드/소울/방어구, 아이콘 없음 → 글자 아이콘): a_*(니키로이드·대적자로이드·카링로이드·흉성로이드·벨로나로이드·림보로이드·발드릭스로이드·유피테르로이드), s_*(각 보스 소울 조각), b_*(의지/고대/흉수/환상/광기/욕망/맹세/갈망의 에테르넬 방어구 상자). 출처 = 나무위키 보스 문서 + matsu937 드롭표(2출처 일치만).
- ERION/erionFor: 에리온의 조각 칩(에르다·에테르넬 다음, 클릭 불가). 세렌 익 30, 칼로스 익 180, 대적자 하 30/익 240, 카링 하 60, 흉성 하 90, 림보 하 60, 발드릭스 하 120, 유피테르 노 45/하 360.
- MISS_SKIP_SET: 새 세트는 못 가진 아이템·수익/시세 목록(revItems)·예시(demo) 에서 제외. 정렬 규칙 그대로(시세 없음 = 반지 상자 앞).
- fitMiss: 아이콘 생략 후에도 안 되면 .tight(구분점·간격 좁힘) 한 번 더 → 1600px 생명 반지 상자 줄 한 줄. test_tracker45 vw>=1600 복구.
- 미확인(추가 안 함): 카링 익 에리온(480 vs 400), 벨로나 하 에리온 100(matsu만), 림보/발드릭스 익 에리온(?), 카링 익 소울 조각(matsu 공통 행만), 스우·데미안·루시드·윌·진힐라·듄켈 로이드/소울, 앱솔·아케인 상자 등.
- 테스트: test_b253 신규, b252/tracker18/tracker45 기대값 갱신. 전체 통과.

## b254 — 로이드·소울 삭제 · 에테르넬/앱솔/아케인 상자 정보 칩 · 아이콘 64px 고화질 (2026-10-23 16:58–17:40 KST)
- 로이드·소울 조각(a_*/s_*) ITEMS·DROPS 전부 삭제.
- 칼로스·대적자·카링 에테르넬 방어구 상자 → DROPS 에서 빼고 INFOBOX 정보 칩(에리온 칩 뒤, `.drop.erda.ibox`, aria-label "…(기록하지 않음)", data-tip/data-drop 없음, 클릭 무반응). 흉성·림보·발드릭스·벨로나·유피테르 상자는 기록 가능 유지.
- 앱솔랩스(ab_w/ab_a) 하드·익스 스우, 하드 데미안 / 아케인셰이드(ar_w/ar_a) 하드 루시드·윌·듄켈, 카오스 더스크, 진힐라(노말·하드), 검마(하드·익스) 정보 칩. 출처: 나무위키 "앱솔랩스 세트"/"아케인셰이드 세트" + matsu937 표(익스 스우는 matsu "하드 이상"만).
- 아이콘: tools/build_items.py 가 ESPCN x2(tools/models/ESPCN_x2.pb)+unsharp, 알파 bicubic → 64px webp q92 data-URI 인라인(새 배포 파일 없음 → pages_dist.sh 변경 불필요). img 에 width/height=32 고정, extra.css pixelated→auto. 새 원본 15종 src/assets/itemicons/ (나무 boss 페이지, maplestory.io KMS389/GMS270). 위컴알 원본은 미사용(Item.wz 없음). 에리온=GMS 4009615 "Vestige of Erion" 추정.
- 테스트: test_b252(발드릭스 익스 7), test_b253 갱신, test_b254 신규. 전체 suite 158 통과.

## b255 (2026-10-23 19:10~19:20 KST) — 드롭 표 칩 순서: 에르다 → 큐브 → 나머지 (각 그룹 안 비싼 순)
- `src/app.js` `dropGrp(k)`: 아이템 이름(n·s)에 '에르다' = 0, '큐브' = 1, 그 외 = 2. `dropsHtml` 의 `shown` 정렬 = dropGrp → (나머지 안에서 반지 상자 맨 끝, b247) → `dropSortP` 비싼 순 → 원래 순서. 지금 내장 기록 아이템 중 이름에 에르다/큐브인 것은 없음(새 보스 자동 추가·앞으로 추가될 아이템용 규칙).
- 정보 칩(기록 안 함): 솔 에르다의 기운 → 메멘토 큐브(예전엔 상자 칩 뒤) → 에테르넬·에리온·칼로스/카링/대적자/앱솔/아케인 상자(그대로). 모멘텀 큐브 등 off 칩 위치 그대로.
- 테스트: 신규 tests/test_b255.py (모의 아이템 솔 에르다/솔 에르다의 조각/블랙 큐브/명장의 큐브를 세렌에 넣고 순서·그룹 안 가격·전체 줄·정보 칩 순서; `MBT_SHOTDIR` 1600px 사진, `MBT_ROOT` 변경 전), run_all.sh 등록. tests/test_b246.py 정렬 검사 = 그룹 안 비싼 순.
- 사진(모의 아이템·시세): /workspace/b255/before_seren_drops_1600.png · after_seren_drops_1600.png.
- 전체 테스트 run_par 159개 통과 (test_tracker14·test_b239 병렬 1차 실패 → 직렬 재시도 통과).

## b256 (2026-10-23 21:15~21:52 KST) — 썬데이 혜택 글자 인식 바로잡기 (공지 1405: 4줄)
1. 원인: 반투명 상자 위 흰 글씨 OCR 오인식 + 쪼개진 줄 이어 붙이기 + 최대 3줄 제한 → 쓰레기 문장 표시.
2. `scripts/sunday_ocr.py`: 전처리 4회(반전+확대 / 원본 / 이진화 / 흰 글씨 R·G 마스크) 결과 합침, 알려진 혜택 문장 사전(KNOWN) + difflib 퍼지 매칭(0.72), 허용 값 집합(룬 경험치 버프 100%), 안내 문구·수식 상자(100%+100%=300%)·조각 글자·낱말 반복 거르기, 최대 4줄. 믿을 만한 줄 없으면 benefit 지우고 `ocr.lowConf=true` → 카드는 공지 제목/요약으로 대체. HTML 본문 글(benefitSrc=text)은 OCR이 덮어쓰지 않음(우선).
3. `src/app.js` renderSun: `.slice(0,4)` (3→4줄). 1366x768·1600x1000·1920x1080에서 페이지 세로 스크롤 생기지 않음 확인.
4. feed.json 다시 만듦(1405 = 메인 스탯의 강화 확률 20% 증가 · 룬 기본 지속시간 50% 증가 · 룬 경험치 버프 +100% · 콤보킬 경험치 획득량 +300%), sunday.png 갱신.
5. 지난 썬데이 공지 이미지 시험: 정답 정리한 10개(1405·1399·1397·1396·1391·1390·1379·1377·1376·1375) 10/10 정확. 추가 10개(1330~1369)는 쓰레기 줄 0, 1369·1354 완전 정확, 1356·1330은 사전에 없는 항목 일부 빠짐.
6. 테스트: 신규 tests/test_b256.py(+fixtures/sunday_1405.jpg·_lines.json), run_all.sh 등록, test_sunday_ocr.py 기대값 수정. 전체 run_par 166개 통과(test_tracker8·14·b239 병렬 실패 → 직렬 재시도 통과).
7. 사진: /workspace/b256/sunday_before.png · sunday_after.png(배포 후 실사이트).

## b257 (2026-10-23 22:00~22:16 KST) — 소식(공지) 카드 쪽당 5줄
1. 대상: 왼쪽 사이드바 소식 카드(#feedCard, 탭 사료감지/패치내역/테섭/마빡도로시, 쪽 번호). b256 뒤 1600x1000 에서 쪽당 2줄(1920x1080 3줄, 1440x900 2줄)이었음. 썬데이 카드 바로 위 '공지 칸'.
2. `src/app.js` feedFit: 소식 카드 높이 = max(1/3, min(5줄 높이, 남은 높이 − 썬데이 최소 140px)) → 썬데이 최소가 남는 한 5줄, 남은 높이는 썬데이. 사이드바 따라오기 해제(.side-flow) 기준은 예전 그대로 2줄 최소 → 페이지 길이 안 늘어남(1600x1000 1802px·1920x1080 1802px·1440x900 1836px 그대로).
3. FEED_PAD=76 (머리글·탭·쪽 번호 실측 74px; 예전 +70 이라 .side-flow 5줄 자리에 4줄만 나왔음 → 이것도 5줄).
4. 썬데이 카드: 1600x1000 331→265px, 1920x1080 384→345px, 넘침 없음(4줄 혜택 그대로).
5. 테스트: 신규 tests/test_b257.py(5개 화면 크기 쪽당 5줄·넘침·페이지 길이), run_all.sh 등록, test_tracker16 비율 검사에 b257 5줄 허용. 전체 run_par 167개 통과(test_tracker14·b239 병렬 실패 → 직렬 재시도 통과).
6. 사진: /workspace/b257/before_1600.png · after_1600.png(배포 후 실사이트, 패치내역 탭).

## b297ui — 보스 득템 자동 기록 탭 네온 리디자인 + 고정 영역
- extra.css `#arPanel` 범위: 어두운 유리 카드 + 은은한 시안/보라 네온 테두리·제목, 라이트 테마는 맑은 유리 + 옅은 네온.
- 캐릭터 정보에서 '상태바 이름 인식 · N초' 문구 제거.
- 현재 보스: bossIcon(기존 BOSS_ICONS) + 이름 + diffImg 1줄, 넘치면 arFitBoss()가 글씨 자동 축소(최소 12.8px, ResizeObserver).
- 영역은 항상 AR_DEF 고정값(저장된 사용자 영역 무시), 드래그 지정/'영역: … 화면에서 드래그' UI 삭제.
  '영역 보기'는 고정 박스 + 박스 위 한국어 라벨(미니맵 맵 이름·닉네임·획득 로그·획득 배너·아이템 인식 영역). 미리보기 캔버스 1280x720.
- 테스트: tests/test_b296.py (1줄·아이콘·잘림 없음·영역 UI) · 스크린샷 tests/out/b296_panel_*.png, b297_roi_*.png.
- 보상 상자 기반 인식은 구현 안 함(조사만: /workspace/b297).

## t529~t531 보스 클리어 시간 (2026-10-30 KST)
- src/autorec.js: `arClrParse/arClrRead`(위 가운데 560×220·UI 배율 1 로 줄여 '남은시간' 7세그먼트 판독, 노란 띠+흰 윗줄, 분↔초 간격 검사), `arClrTick`(1초마다, arNameWatch 에서), `arClrMap`(arMapHit 보스 맵 시각=추정 시작 후보), `arClrLeave`(arMapWatch 다른 맵 2번 + 타이머 3초 이상 안 보임 → 버림), `arClrFinish`(arBoxStep 상자 감지 = 끝).
- 입장 = t−(제한−남은) 중앙값. 제한 = AR_CLR_LIM['보스|난이도'] (비어 있음) 또는 첫 값 올림 ceil((rem+1)/60)분. 3번 이상 읽으면 예상값 ±3초만 받음(오판 무시), 예상+10초 넘는 값 2번 연속 = 클리어 리셋 신호 → 이후 무시. 상자 뒤 clrHold 로 맵 나갈 때까지 무시.
- PRACTICE MODE: 세션 중 5초마다 위 가운데 영역 OCR /PRACTICE/ → 기록 안 함 (실제 화면으로는 미검증).
- 저장 S.clears['보스id|난이도']={sec,at,est,n}. app.js bossRow 오른쪽 위 `.clrtime` "m분 s초"(추정이면 " (추정)", 주황). extra.css 네온, 라이트는 main * text-shadow:none!important 때문에 !important.
- tests/test_b303.py: b284/b286 실제 1920 화면 13장 × 배율 1/1.33/1.875 (가려진 s04·s11·s12 는 null), 세션 시나리오 6개, 표시 다크/라이트 → tests/out/b303_clear_{dark,light}.png

## t536 캐릭터 정보가 잠깐 다른 캐릭터로 바뀌었다 돌아오는 버그 (2026-10-30 KST)
- 원인: 드라이브 동기화(1분마다 gdPull → gdSync → gdMerge 3-way 병합 → gdLoad)에서 activeId(선택 캐릭터)를 일반 데이터처럼 합침. 다른 PC/다른 탭이 저장한 activeId 가 '상대 쪽만 바뀐 값'으로 들어와 이 PC 선택을 덮어씀 → 다른 캐릭터 화면이 뜨고, 이 PC 가 다시 저장·선택하면 돌아옴. gdApply(통째 불러오기)도 같은 문제.
- 수정: gdLoad·gdApply 에서 activeId(그 캐릭터가 있으면)·theme 은 이 PC 값 유지. (서버 모드 gdServerWins 는 GD_LOCAL_RE 로 이미 지켜짐)
- tests/test_b304.py: 수정 전 drive 병합·통째 불러오기 2개 FAIL 재현 → 수정 후 통과.

## t537 — 보스 인식: 맵 이름+보상 상자 동시 확정, 맵 이름 바뀌면 즉시 중단 (2026-10-30 KST)
- `src/autorec.js`: `arLockTry`(상자 감지 시 최근 맵 이름 인식과 같은 보스면 `ARX.lock={boss,text,hash}` 저장. 그때 맵 이름이 없으면 상자가 보이는 동안 `arBoxStep`이 다시 확인),
  `arBoxOk`는 lock 중이면 boxHoldSec 무시하고 계속 기록, stickySec 만료로도 안 지움.
- 중단: `arLockCheck` — OCR 글자(공백 제거) 가 저장값과 다르고 **맵 이름 영역 글자 픽셀 지문(밝기>170 마스크, XOR/합집합)** 도 `AR_LOCK_DIST`(.02) 넘게 다르면 즉시 `arLockStop`.
  글자만 다르고 픽셀 같으면 OCR 흔들림으로 무시. 못 읽은 프레임은 픽셀이 .06 넘게 다를 때만 중단. `arMapWatch`는 lock 중 0.4초마다 지문 비교해 다르면 OCR 즉시 재실행.
- 클리어 시간 끝점은 그대로 상자 최초 감지(`arClrFinish`). 테스트 `tests/test_b305.py`. 받침 하나(맵→맴) 차이가 0.026 이라 임계값 여유가 작음 — 실제 영상 압축 잡음에서 오중단이 보이면 마스크 해상도/임계값 조정.

## t538/t539 — 보스 18종 대기/전투/보상 맵 표로 인식·클리어 시간 (2026-10-30 KST)
- `src/autorec.js` `AR_BMAP`: /workspace/bossmaps/boss_maps.json 에서 생성(/workspace/bossmaps/emit_js.py), [맵 이름(지역·<난이도> 제외), 보스, 종류 b/r/w] 71개.
- `arDetectBMap`: 줄의 마지막 '：' 뒤 이름을 표와 비교(정확 일치 우선, 같으면 긴 이름 — '공허의 눈 앞' vs '공허의 눈'). 난이도 = 줄 끝 꺾쇠(<노멀>·OCR 변형 자모 비교), 없으면 `ARX.runDiff`(같은 판 마지막 난이도). `arDetectBoss`가 먼저 이걸 씀(기존 AR_REWARD 는 표에 없을 때만).
- `arMapHit`: 대기 맵(w)=진행 중 클리어 시간 버림·(고정 아니면) 상자 해제. 전투 맵(b) 진입 = 클리어 시간 시작(mapT). 보상 전용 맵만으로는 시작 안 함. 보스 확정은 t537(맵 이름+상자).
- 테스트 `tests/test_b306.py` ('고요한 제단 <노멀>' 등 글자 기준). 사용자 스크린샷 01M66D*.jpg 는 박스에서 접근 불가라 OCR 이미지 테스트는 못 함.

## t541 — '현재 보스' 상태 표시 (대기 중 / 진행 중 / 보상 인식 중)
- `arMapState(text,now)`: 맵 표(AR_BMAP)로 읽은 맵을 `ARX.mapSt`에 저장(보스 기록용 `ARX.det`과 별개). 대기 맵 → 클리어 시간 버림·(고정 아니면) 상자 해제, 전투 전용 맵 → 클리어 시간 시작. arMapWatch/arFrame2 맵 OCR 직후 호출.
- `arDetectBoss`는 다시 '보상 맵'(표 kind에 r, 아니면 기존 AR_REWARD)만 보스로 돌려줌 → 기록은 보상 인식 때만.
- `arBossState()`: rew(det.boss + 상자 OK/고정, 상자 템플릿 없으면 det.boss만) / run(대기 아닌 맵) / wait(대기 맵). 대기·진행 중에도 mapSt의 보스·난이도 표시.
- CSS `.ar-bst` (extra.css): 노랑/빨강/밝은 초록 네온 점, 라이트 테마는 진한 글자색 + `!important` 그림자.
- 테스트 b307 (스샷 tests/out/b307_{wait,run,rew}_{dark,light}.png), b306은 arDetectBMap/arMapState 사용으로 수정.

## t542~t549 — 인식 주기 · 서버 호출 · CPU 측정
- 메소: `mesoEvery` 기본 4000→1000ms (arMesoTick, 프레임 3fps라 실제 1~1.33초). 한 번 읽기 비용은 OCR 워커라 메인 스레드 거의 0.
- `saveMeso`: 인벤/창고 값이 같으면 저장·render·gdChanged 안 함 (전엔 `at`이 바뀌어 매 읽기마다 서버 저장 예약). 아이템 기록·클리어 시간 확정은 원래 값이 바뀔 때만 save → gdChanged(5초 디바운스). 테스트 b308: 같은 메소 10번=0회, 값 변경=1회, 클리어 확정=1회.
- 보상 상자(t547/548): 상자 1종 점수 ≈48ms(이 box, 1366x768), 19종 전부 ≈900ms → 항상 0.2초 전부는 불가. 보상 맵(boss_maps.json kind r, 8초 안에 읽힘)이면 그 보스 상자만 0.2초마다(`AR_BOX_REW_MS`, 별도 `ARX.boxTimer`), 다른 맵은 1초마다 1/3씩 돌아가며(`boxFps` 기본 2→1). `ARX.boxBusy`로 겹침 방지.
- 고정 중 맵 해시 비교 0.4→0.2초.
- 측정 b308 → tests/out/b308_perf.json (프로필러+하트비트).

## t550 — 메소 8↔0 오인식 방지 (부분)
- arMesoNow: 같은 (캐릭터·인벤·창고·창 종류) 값이 연속 `mesoVotes`(기본 3)번 읽혀야 saveMeso. 1초 주기라 저장까지 약 3초. 그 전엔 {why:'vote',votes}.
- 사용자 예시 이미지(203억 2829만 4388)는 box에 파일이 없어 fixture/8·0 분류 개선은 못 함 — 이미지 받으면 숫자 모양(가운데 가로획·구멍 2개) 검사 추가 예정.
- b302: 1번만 읽으면 저장 안 함 확인 추가, 기존 20장 그대로 통과.

## t551/t552 (2026-10-31 KST) 목록에 없는 닉네임 → 캐릭터 '-' · 기록 대상 없음
- 원인: arTarget()이 인식 캐릭터(det.cid)가 비면 수동 선택(cfg.cid)·활성 캐릭터(activeChar)로 넘어가서, 목록에 없는 캐릭터로 플레이해도 이전 캐릭터에 기록됨. 또 상태바가 바뀌어도 stickySec 동안 직전 이름 유지.
- 수정: 화면 공유 중(arLive)에는 det.cid 없으면 대상 null → 아이템(arRecord)·메소(arMesoNow nocid)·클리어 시간(arClrFinish) 저장 안 함.
- 상태바 OCR 처리를 arNameRes(t)로 분리: 'Lv.### 이름'이 읽혔는데 목록에 없으면(상태바 변경 후) 즉시 det.cid='' + unkName → 캐릭터 카드 '-'.
- t552: 빈 OCR·잡음(검은 화면, 맵 이동)이면 직전 캐릭터 유지 (예전 stickySec 후 비우던 코드 제거, arFrame 경로도 동일).
- "왼쪽 아래 상태바 'Lv.000 이름'을 읽어요 → 지금 기록 대상: …" 문구 제거.
- 테스트 tests/test_b309.py (스크린샷 tests/out/b309_{known,unknown}.png).

## t554/t555 (2026-10-31 KST) 메소 단일 판독 즉시 확정 + 서버 저장 1분 스로틀 (t550 3회 다수결 폐기)
- 문제: 3번 연속 같은 값이어야 저장 → 사냥 중 메소가 계속 변하면 영원히 저장 안 됨.
- arMesoRead 가 hi(배율 3·4 판독이 처음부터 전 자리 일치 = 글리프 신뢰도 높음)를 돌려줌. hi 면 그 판독 1번으로 즉시 확정.
  hi 가 아니면(배율 2까지 가서 겨우 맞춘 판독) ARX.mesoSus 에 두고, 다음 판독이 같은 값이면 확정(why2='recheck'), 다르면 계속 보류(why='suspect').
- t555: 직전값 대비 급증 상한(튐 검사) 없음 — 결정석 판매로 한 번에 50억+ 가능.
- 저장: arMesoSave → ARX.mesoPend 에 최신 값, arMesoFlush 가 값이 바뀌었을 때만, 최소 1분(cfg.mesoSaveMs=60000) 간격으로 saveMeso. 보류값은 arMesoTick 마다 확인, 연결 끊을 때 강제 저장.
- 참고: Tesseract 자리별 confidence 는 지금 OCR 래퍼(arOcr)가 글자만 돌려줘서 못 씀 → '여러 배율 전 자리 일치'를 신뢰도로 사용.
- 테스트 tests/test_b310.py, test_b302 수정(1번 판독 즉시 저장).

## t556 (2026-10-31 KST) 현재 보스 상태: 못 읽으면 유지, 무관한 맵이면 '-'
- arMapState: 맵 이름 OCR 이 비었거나 글자 2개 미만(검은 화면·맵 이동) → mapSt/det.boss/lock 그대로(대기 중/진행 중/보상 인식 중 유지).
- 글자는 읽혔는데 보스 맵 표에 없음이 2번 연속(잡음 1번 무시) → mapSt·det.boss·lock·box 비움 → 현재 보스 '-', 기록 안 함.
- arFrame 의 stickySec 만료로 보스 비우는 경로도 맵 이름을 실제로 읽었을 때만.
- 테스트 tests/test_b311.py, 스크린샷 tests/out/b311_{keep,off}.png.

## t558 (2026-10-31 KST) 도핑 준비 맵 = 대기맵 이름 + <난이도> → 대기 중(노랑), 태그로 난이도 갱신
- /workspace/bossmaps/boss_maps.json (사본 tests/fixtures/boss_maps.json): 보스마다 waiting_base(태그 없는 대기맵), prep{난이도:[대기맵 <난이도>, id]} 추가.
- arDetectBMap 은 원래 태그를 떼고 이름 비교 + 태그로 난이도(runDiff 갱신). 버그였던 것:
  - arDetectBoss 의 옛 보상 규칙(AR_REWARD 부분 일치)이 '욕망의 제단 입구 <하드>'·'공허의 눈 앞 <카오스>' 등을 보상 맵으로 잡음 → 표에 정확히 있는 대기(w) 맵이면 옛 규칙 안 탐, '입구/앞' 검사도 태그 뗀 뒤.
  - 루시드 대기맵 '꿈의 도시 레헬른：악몽의 시계탑' 이 전투·보상 '레헬른：악몽의 시계탑' 과 이름 같음 → 지역명(AR_WREG)으로 구분.
  - 세렌 '왕궁 메인홀'·검마 '거인의 심장'은 대기·보상(세렌은 1페이즈도) 이름·지역 모두 같음 → 상자 보이기 전엔 대기 중, 상자 보이면 보상 인식 중 (세렌 1페이즈도 노랑으로 보임 — 이름만으로 구분 불가).
- 테스트 tests/test_b312.py (18보스 대기맵·준비맵 전부).

## b321 (2026-10-31 KST) 첫 화면 빨리 — 자동 기록 스크립트를 두 번째 <script> 로 분리
- 원인: index.html 끝의 <script> 하나(app.js + autorec.js + 아이콘 base64)를 다 받아야 첫 렌더 → 느린 회선에서 하얀 화면이 김.
- 수정(tools/build.py): app.js(+보스·아이템·월드 아이콘)를 첫 <script>, autorec.js(+보상 상자 아이콘 BOX_ICONS 0.34MB)를 문서 맨 끝 두 번째 <script> 로. 첫 스크립트가 받아지는 즉시 첫 화면을 그리고 나머지(약 0.48MB)는 그 뒤에 받아 실행.
- app.js render 표: auto:renderAuto → typeof 가드(autorec 아직 없으면 건너뜀). autorec.js 끝에서 자동 기록 탭으로 시작했으면 다시 render().
- 아이콘은 data URI 그대로(테스트들이 data:image 검사 + 테스트가 index.html 만 복사) → 외관·인식 결과 동일, 서버 호출 추가 없음, 파일 크기 거의 동일(1,636,182 → 1,636,491 B).
- 측정(헤드리스 크롬, 10Mbps·40ms·CPU 4x, 로컬 비압축): #view 첫 콘텐츠 1.93s → 1.48s, LCP 2.76s → 2.42s, DCL 2.31s → 2.00s, FP ≈0.3s 동일. 스크립트 /workspace/perf/measure.py.
- 더 줄이려면: 보스·아이템 아이콘을 별도 파일로 → 테스트 23개가 index.html 만 복사하므로 테스트·pages_dist 같이 고쳐야 함(미진행).
- 테스트: run_par 전부 통과, b213(기존 실패)·b288(main 에서도 같은 실패 — 아이템 인식 ≤10% 항목, 다른 작업 진행 중) 제외.

## b331 t632: 보물상자 처치 시스템 메시지로 상자 인식 (세렌 n4)
- 상자 이름표("<보스>의 보물상자")는 실영상에 없음 (n1/n4 확인, 근처 빨간 이름표는 소환수). 대신 상단 시스템 메시지 "선택받은 <보스>의 보물상자를 처치하여…" 를 0.1초 상자 루프에서 스프라이트보다 먼저 검사.
- src/boxmsg.json: n4 8.85초 프레임에서 잘라낸 '선택받은'/'의 보물상자를 처치하여'/'세렌' 글자 템플릿(UI 1.40625배 기준, 현재 UI 배율로 환산). 템플릿 없는 보스는 맵 보스 이름으로 자동 학습(localStorage arBoxMsgTpl, 깨끗할 때만).
- 판정: 문구 NCC≥.8 + 같은 줄 '선택받은'≥.75 + 이름 폭 일치·≥.75. 빛이 '선택받은'을 가리면 문구≥.9 + 이름≥.85. 배경 최대 .56 (25개 영상).
- n4: 하네스 9.04초 seren/hard (이전: 못 찾음). 프레임 단위로는 8.80초(메시지 첫 프레임)부터 인식. n6 던켈은 메시지·상자 처치 없음 → 해결 불가.
- 하네스 counted 가 비는 이유: ARX.counted 는 채팅 로그 OCR 줄만 채움. 아이콘 인식은 ARX.runRec(rr 칸).
- test_b239/b288 실패는 b330에서도 동일(기존).

## b381 (2026-11-05 KST) t422: PIP 최소화 중 득템 기록 확인일 때만 보스 칸 눌러 해제
- arPipMinClick: [data-pipmin] 아니면 .ar-pminrow 클릭 + P.min + arPipMinNew()(새 득템/saleQ) 일 때만 arPipSetMin(false). 평소엔 아무 일 없음.
- extra.css: .ar-pminrow.ar-pmwarn cursor:pointer. 테스트 tests/test_b381.py, 스크린샷 /workspace/b381/b381_*.png.


## b386 — 검은 마법사 보상 상자 영역 수정 (2026-11-07)
검은 마법사만 상자 검색 영역 상단을 게임 화면 상단까지 확장하고 기존 하단을 유지했다. 임계값과 다른 보스 영역은 변경하지 않았다. 동일 원본 영상을 실제 홈페이지 라이브 화면 공유로 대조했다. 운영 b385는 구체가 보이는 동안 보상 맵 미인식, 로컬 b386은 구체 장면에서 보상 인식 중 · 검은 마법사 HARD 표시를 확인했다. 증거: /workspace/blackmage_fix/prod_before_t12s.webp, live_after_orb_loop.webp, live_comparison_ko.png. 기존 test_b366_livesnap.py, test_b385_cpu.py 통과(CHROME=/usr/bin/google-chrome). 캐릭터가 예시 목록에 없으므로 실제 아이템 기록 저장은 검증하지 않았고 사용자 기록은 변경하지 않았다. 원본 전체1080p 상자 위쪽52px이 기존 아이템 ROI에 잘리던 문제이며 검마 ROI만 확대했다.

## b406 (t377u/t378u, 2026-11-09 KST) 모바일 정렬 · 모바일에서 득템 자동 기록 탭 숨김
- 요청: "모바일로보면 아주 난잡… 컴퓨터는 현재 상태 유지, 모바일은 모바일 기준 정렬" + "모바일로 접속하면 득템 자동 기록 탭은 없어도돼".
- src/extra.css 맨 끝 `@media(max-width:768px)` 블록에만 추가(컴퓨터 규칙 수정 0):
  - 상단 탭: 3칸 격자(3×2), ㅡ 구분선 숨김, `data-tab="auto"`(보스 득템 자동 기록) 숨김, 탭 높이 36px 이상.
  - 보스 카드: 이름·드롭 줄 전체 폭 → 아래 줄 파티(왼쪽)·금액(오른쪽), 홍옥 반지 상자 버튼 별도 줄(기존 470px 규칙을 768px까지).
  - 표(메소왕·보스 메소왕·득템왕·전체 주 목록 등): 한 글자씩 세로로 끊기던 것 → 단어 단위 줄바꿈(keep-all), 여백·글자 축소, 넘치면 표 안에서만 가로 스크롤.
  - 주간 메소 그래프: 범례 줄바꿈, '총 누적' 배지를 범례 위로(겹침 제거).
  - 캘린더 월 전체 기록: 가로 스크롤(640px) 표 → 2줄(아이템·금액 / 날짜·보스·캐릭터), 머리줄 숨김.
  - 획득 아이템 칩(.loots .loot): 긴 이름이 화면 밖으로 나가던 것(비로그인 예시 화면 득템 분석 398px) → 칩 안 줄바꿈.
- src/app.js render(): 폭 768px 이하에서 tab==='auto' 이면 'boss' 로 (기본 탭). 컴퓨터는 그대로.
- 검사: tests/test_b406_mobile.py (390·360px 모든 탭 가로 넘침 0, 탭 격자·자동 기록 숨김·폴백, 1440px 탭 flex·auto 표시 유지). 1440px 7개 탭 수정 전·후 스크린샷 픽셀 비교: 숫자 카운팅/똥 애니메이션 외 차이 0. test_b400_calendar, test_b394_solo PASS.
- 비교 이미지: /workspace/maple-boss-tracker/b406/01~06 (박스).
- 배포 확인: 코드 f42c0c6 정상 main push, 2026-11-09 00:42 KST https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ 모두 390·360px: 탭 격자·자동 기록 탭 숨김·auto→boss 폴백·6개 탭 가로 넘침 0, 1440px: 자동 기록 탭 표시·flex 유지 실제 확인.

## b407 (t379u/t380u, 2026-11-09 KST) 모바일 탭별 캐릭터 목록 숨김 · 에픽빔 닉네임 초상화
- t379u "이번주보스 탭을 제외한 나머지 탭을 누를 시 캐릭터목록은 없애줘. 바로 해당 탭 내용이 뜨도록": extra.css `@media(max-width:768px)` 에 `body[data-curtab]:not([data-curtab="boss"]) .side-sticky>.card:has(#charList){display:none}`. data-curtab 은 render() 가 매번 설정 → 이번 주 보스로 돌아오면 다시 보임. 다른 탭은 #charList 에 의존하지 않음(숨김만, DOM 그대로). 컴퓨터 화면 변화 0.
- t380u "이번주 에픽빔 닉네임 아이콘이 비어있어 → 얼굴 초상화": 원인 = `.ectl .avatar.ecav`(24px, display:grid) 안의 48px 그림이 격자 칸을 넘쳐 오른쪽·아래로 밀려(place-items:center 가 안 먹음) 원 안에 원본 96px 의 왼쪽 위 투명 여백만 보였음(이미지 URL·필드는 정상). 수정: 그림을 absolute 가운데 고정, 68px(=96×24/34)로 축소해 독식 버튼 초상화(b394, 34px 원·64px object-fit:none 50% 60%)와 같은 원본 영역 x16~50·y19~53 을 표시. 캐릭터 그림이 없는 수동 캐릭터는 기존대로 첫 글자, 이 계정 목록에 없는 캐릭터는 '?'.
- 검사: tests/test_b406_mobile.py 에 추가(모바일 5개 탭 #charList 숨김·보스 탭 복귀 시 표시·1440 표시, 에픽빔 초상화 위치·크기). 1440px 7개 탭 원본(b405) 대비: 숫자 카운팅·똥/에픽빔 버튼 hover 글로 외 차이 0. 390·360px 가로 넘침 0.
- 비교 이미지: /workspace/maple-boss-tracker/b406/08~10 (박스).
- 배포 확인: 코드 40e3b44 정상 main push, 2026-11-09 00:55 KST https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ 모두 390px: 수익/득템/캘린더/에픽빔/라이브 탭 캐릭터 목록 none, 이번 주 보스 block, 에픽빔 초상화 규칙 적용; 1440px 캘린더 탭 캐릭터 목록 block 실제 확인.

## b408 (t381u, 2026-11-09 KST) 에픽빔 닉네임 초상화 실제 그림 기준으로 수정 · 상시 규칙 2개
- 사용자 실기기 화면: 허슬미러·린벨자·랑트킹 초상화가 어두운 원 + 오른쪽 아래 작은 조각만 보임.
- 진짜 원인: 넥슨 character_image(open.api.nexon.com/static/maplestory/character/look/{코드}, 파라미터 없음)는 **300×300** 이고 캐릭터는 가운데 아래(불투명 영역 약 x109~223·y125~204, 발 y≈200)에 작게 있음. b407 은 96×96 으로 가정해 68px 로 줄였기 때문에 캐릭터가 약 15px 크기로 원 오른쪽 아래 밖에 있었음. (b407 검증은 직접 그린 96px 가짜 그림이라 못 잡았음.)
- 실제 그림 확인: 메이플 공식 종합 랭킹 공개 페이지의 아바타 코드 3개로 open.api look 그림을 받아(300×300 RGBA) 얼굴 중심 ≈ (142,158) 확인, 60px 창이 세 캐릭터 모두 얼굴을 꽉 채움.
- 수정: `.ectl .avatar.ecav img` = 120px(0.4배), absolute, margin -51px/-45px → 원본 (142,158) 이 24px 원 가운데. PC·모바일 같은 규칙(24px 칸 동일). 독식 버튼 초상화(.avatar img 공통 64px object-fit:none 50% 60%, 34px)는 같은 실제 그림으로 얼굴이 보여서 변경 안 함.
- 상시 규칙 추가/갱신: '모든 작업은 꼭 필요한 것만 하여 빠르게' (기존 t328 줄 갱신), '모바일과 PC 버전 각각에 맞게 (서로 영향 X)'.
- 검사: tests/test_b406_mobile.py 초상화 위치 120px·-45/-51 로 갱신 PASS. 실제 그림 390·1440px 렌더 확인. 비교 이미지 /workspace/maple-boss-tracker/b406/11·12 (박스).
- 배포 확인: 코드 4e8a928 정상 main push, 2026-11-09 01:10 KST https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ 390·1440px 에서 실제 넥슨 그림(natural 300px) 초상화 120px·-45/-51 적용, 얼굴이 원 가운데 보임 실제 확인.

## b409 (t692u, 2026-11-09 KST) 새 보상 영상 11개 — 콜더쇼츠 ㅋ 닉네임·1920 기본 비율 맵 이름 그림 4장·그림 재대조
- 입력: 사용자 영상 11개(p01~p11, 칼링 이지·세렌 하드·진힐라 하드·적대자 이지·듄켈 하드·칼로스 이지·윌 하드·루시드 하드·슬라임 카오스·데미안 하드·스우(로터스) 하드), UI 1920×1080 기본 비율(프로필 s=1.40625), 캐릭터 콜더쇼츠(c8). 현행 라이브 인식기(index.html) 헤드리스 재생 하네스 /workspace/t692/h692.py.
- 원인 1 (닉네임 늦음): 콜더쇼츠 첫 글자가 OCR에서 골/폴/필/갈로 읽힘(p10 처음 4.9초 동안 콜 0회). arNameVote2 의 거센소리 규칙(첫 자음이 ㅋ이면 OCR에도 거센소리 필요)이 이를 모두 버려 p10 4.9초·p03 1.35초. 수정: 첫 자음 ㅋ, 이름 4자 이상, 같은 길이로 음절 일치하는 다른 캐릭터가 없을 때만 ㄱ 계열 허용(ㅌ 등 다른 거센소리 규칙 그대로).
- 원인 2 (맵 그림 미적중): b404 의 그림은 다른 자르기(dx=80) 기준이라 사용자의 실제 제목 자르기(dx=min(w·s·.5,57s))와 어긋나 첫 글자가 잘린 채 비교되어 .80~.89 근처에서 탈락. 수정: 실제 프레임 2장씩 같은 자르기로 잘라 평균한 그림 4장 추가(maptemplates.json 15→19, 두 프레임 NCC .994~.998). 생성 /workspace/t692/mktpl.py.
- 원인 3 (그림 대조가 OCR 중 막힘): arMapWatch 가 OCR 진행 중(mapBusy)에는 그림 대조도 건너뛰고, 대기맵 오인식 뒤 ocrEvery 동안 재시도 없음(p06 8.5초 사례). 수정: OCR 진행 중이거나 직전 그림 최고점 ≥.80(mtNear) 이면 그림 대조만 0.2초 간격 재시도(.90/.95·경쟁 여유 .05 기준 그대로, 적중 때만 arMapGot).
- 결과(영상 내 초, 전→후): 닉네임 p10 4.9→0.04, p03 1.35→0.04 (전부 콜더쇼츠). 맵/보상 p04 4.41→2.52, p01 4.34→4.14, p11 7.57→7.35, 나머지 동일 범위(±0.1). 상자 p04 4.41→3.15, p01 5.22→5.06, p11 8.51→8.54. 11개 모두 최종 보스·난도 맞음, 상자 정확히 1개, 오류 0, 오기록 0.
- 미해결: p05 듄켈 상자가 7.8초부터 보이나 캐릭터/이펙트에 가려 10.8초까지 NCC<.75(기준 낮추지 않음). p01 칼링 밝은 배경에서 제목 띠가 끊겨 그림 미적중→OCR 4.14초로 확정. 이전 미해결(13/14/m12) 그대로.
- 회귀: 옛 영상 29개(t625 n1~n10·v1~v9, t630 10개) 라이브 main vs b409: 캐릭터·보스·상자 판정 29/29 동일, 오류 0, 오기록 0, 맵 확정 평균 0.34초 빠름(적대자·칼로스 최대 1.5~2.0초 빠름, 최대 +0.41초 느림=재생 타이밍 편차). 정적 맵 대조 811프레임 중 65프레임 결과 변경, 모두 정답. tests/test_b404_maps.py 19장으로 갱신, tests/test_b409_reward.py 신규 PASS, run_par 실패 항목은 origin/main(9dbd2f7)에서도 동일하게 실패(캘린더·탭 UI, 이 변경과 무관).
- 증거: /workspace/t692 (h/pNN_{pre,b409b}.json, ho/, regcmp.json, 이미지 00~06 PNG).

- 배포 확인: 코드 b219ca7 정상 main push, 2026-11-09 18:27 KST https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ index.html 해시가 로컬 빌드와 같음(새 맵 그림 포함) 확인. run_par 실패 21개는 origin/main 9dbd2f7 에서도 그대로 실패 확인(b239 는 둘 다 통과).

## b410 (t693u, 2026-11-09 KST) 새 보상 영상 11개(브레이빗아웃) — 안대 배너 오기록 수정·닉네임 ㅜ/ㅗ·UI 배율 빠른 재확인·접힌 미니맵 칼링 그림
- 입력: p12~p22 (칼링 이지·진힐라 하드·세렌 하드·듄켈 하드·더스크 카오스·데미안 하드·대적자 이지·윌 하드·루시드 하드·칼로스 이지·슬라임 카오스), 캐릭터 브레이빗아웃 Lv.282, 1920 기본 비율(s=1.40625). 하네스 /workspace/t693/h692.py (캐릭터 목록에 브레이빗아웃 넣고 시험 — 목록에 없으면 인식기는 닉네임을 정하지 않음).
- 원인 1 (오기록): p17 데미안 하드 보상 맵 15.1초 '배너 순간 감시'가 배너 띠 아래로 떨어지는 붉은 불씨(배경 이펙트)를 마력이 깃든 안대로 .716 인식 → 자동 기록. 실제 배너는 앱솔랩스 방어구/무기 상자. 공중 안대는 b353 에서 이미 .8. 수정: 배너 순간 감시에서 eye 만 .8 (AR_BANNER_KTHR). 다른 아이템 .7 그대로. 한계: 실제 안대 배너가 .7~.8 로만 보이면 배너로는 못 잡음(로그·바닥은 그대로).
- 확인: p14 세렌 하드 r_white(백옥의 보스 반지 상자) 자동 기록은 실제 드롭(바닥에 상자 보임) — 정상.
- 원인 2 (닉네임 늦음): 화면 '아웃'의 웃(ㅜ+ㅅ)을 OCR 이 못·옷(ㅗ)으로 거의 매번 읽어 '강한 읽기'가 안 나옴(p16 4.2초 동안 웃 1번). 수정: arSylM 에 w 인자 — 화면 ㅜ·읽기 ㅗ·받침 같음이면 같은 모음. 이름 투표(arNameVote2)에서 같은 길이·같은 꼴 짝 이름이 목록에 없을 때만 켬. 반대 방향(화면 ㅗ→읽기 ㅜ)·받침 없음·받침 다름은 그대로.
- 원인 3 (닉네임 늦음 p22): 영상 첫 화면이 흰 화면이라 UI 배율(프로필) 확인 실패 → 3초 뒤 재확인까지 닉네임 칸을 1배율로 잘라 헛읽기(모레니및나). 수정: 프로필 못 찾았을 때 처음 20번은 0.5초마다(이후 3초).
- 추가: 접힌 미니맵(지역명+맵 이름 한 줄) + 밝은 배경에서 칼링 이지 '빛을 되찾은 사계 <이지>' 줄이 테두리 없이 끊겨 기존 그림(폭 210)과 폭이 안 맞음 → 같은 라이브 자르기로 p12 2프레임 평균 그림(186×15, 두 장 NCC .998) 추가. 정지 대조 2595프레임 중 95프레임 변경, 모두 칼링 영상(p01·p12·t625_n5·v1·t630 KY7)에서 빈칸→칼링 이지(오답 0). 라이브 시간은 큰 변화 없음(p12 10.69→10.77, OCR 과 비슷) — 밝은 배경 프레임 절반은 여전히 줄이 깨짐(미해결).
- 결과(영상 안 초, b409→b410): 닉네임 p13 1.71→0.47, p16 4.23→1.46, p21 1.11→0.99, p22 4.09→2.36, 나머지 ≤1.0. 맵/상자 11개 모두 정답·상자 1개. 오기록 p17 안대 1→0. 
- 회귀: 이름 투표 재현(기존 29+p01~p11 기록 읽기) 결과 변화 0, 목록에 브레이빗아웃 추가해도 오인식 0. tests/test_b410_reward.py 신규, b404(20장)/b409/b405/b401~403/b327/b325/b353/b286/b375 PASS (b348_nameinv·b351_pipmeso 는 main 에서도 실패, UI 시험).
- 증거: /workspace/t693 (h/pNN_b409·b410.json, pr/, 이미지).
- 배포 확인: a07bf1b 정상 main push, 2026-11-09 19:37 KST https://bossmaple.pages.dev/ 및 https://ggoolzip-wq.github.io/ index.html 해시가 origin/main·로컬 빌드와 같음 확인.

## b411 (t695, 2026-11-09 KST) 가려진 보상 상자 조각(4×4)+연속 확인 — 조사 결과 미적용(코드 변경 없음)
- 목표: p05 듄켈 하드 상자가 캐릭터 무기·날개 이펙트에 가려 10.8초에야 확정 → 7.8~8초로 앞당기기.
- 시도: 상자 그림을 4×4 조각(무늬 없는 조각 제외 13개)으로 나눠 조각별 NCC, '.7 이상 조각 ≥N개 + 같은 자리(±3px, 1/4 크기) 3번 연속' 이면 확정.
- 측정(오프라인 5fps, 영상 51개·2595프레임): 7.8~9.4초 동안 상자 면적 약 80%가 가려져 진짜 자리 조각 점수 최대 .55 → 7.8~8초 확정은 오인식 없이 불가. N=5 연속3 이면 p05 10.4초(기존 10.8), 다른 영상은 기존보다 빠른 곳 0. N=6 이면 p05 11.2초(이득 0). 연속2 로 낮추면 세렌 n4/KBP 전투맵 0.2초 오인식 → 연속3 필수.
- 라이브 확인(p05 2회): 무거운 상황에서 상자 검사 간격 ~0.3초 → 연속3 = 0.9초가 필요해 이득이 실행마다 0~0.4초, 실행마다 기존 확정 시각 편차(9.9~11.4초)보다 작음. 또 8.3~8.6초에 진짜 자리에서 39px 옆(안드로이드)에서 조각 7개가 맞는 '가짜 자리'가 나와 오인식 위험 확인.
- 결론: 이득 대비 오인식 위험·연산 증가가 커서 적용하지 않음. 실험 코드: /workspace/t695/b411_patch_experiment.diff (arBoxGridT/arBoxPatchN/arBoxPatchNote/arBoxPatchOk, Worker 경로 포함). 증거·이미지: /workspace/t695.

## b412 (t489u, 2026-11-12 KST) 파티 보스 일정 빨간 테두리 복구
- 증상: 날짜가 지나지 않았는데 파티 보스 일정이 있어도 캘린더 칸에 빨간 테두리가 없음.
- 원인: b399(캘린더 정렬) CSS `.calgrid .calc:not(.today):not(.sel)`(특이도 0,4,0)와 `.calgrid .calc.today`(0,3,0)가 기존 `.calc.cbB`(0,2,0)·`.calc.today.cbB`(0,3,0, 나중에 덮임)의 `border-color`/`box-shadow`를 덮음. JS는 `S.calNotes[day].b`가 있으면 `.cbB`를 붙이는 쪽은 정상. 날짜 비교는 `dayId()`(KST) 문자열, `id<today`면 `.past`.
- 수정: `src/extra.css`에 b399 규칙 뒤에 더 구체적인 복구 규칙. `.calgrid .calc.cbB:not(.past)` 선홍(#ff3b6b, 라이트 #e0144c). 오늘은 같은 선홍 테두리(날짜 숫자의 오늘 분홍 표시는 유지). `.past.cbB`는 일반 회색. 같은 덮어쓰기로 깨진 메모 `.cbM` 초록도 복구. 2줄 줄바꿈·그룹 일정·저장 로직은 변경 없음. `dataset.build='b412'`.
- 검사: tests/test_b412_calborder.py (다크/라이트, 미래·오늘=빨강, 과거≠빨강, 메모=초록). 수정 전·후 스크린샷 /workspace/cal_red_fix/.

## b413 (t492u, 2026-11-12 KST) 동기화 시 주간 보스 처치를 잡은 날짜로 귀속
- 증상: 수요일에 잡고 목요일(주 리셋 후)에 동기화하면, 어제 잡은 주간 보스가 지난주 목요일(주 시작일) 수익에 합산됨.
- 원인: `applyScheduler`가 새 클리어의 `c.wat`을 `Date.now()`(동기화 시각)로 넣음. 주간 기록(`weekSummary`/`S.history`)에 처치 시각을 남기지 않았고, 목 리셋 때 `c.wat`를 비움. 캘린더 `calRecs`는 시각이 없으면 그 주 목요일로 합산(`d||w`). 지난주 응답은 `staleWeek`로 이번 주 클리어에는 안 넣지만, 지난주 기록으로 보완하지도 않았음. API 응답 필드에는 처치 시각이 없음(complete_flag/clear_flag·조회일 date 만).
- 수정: `schedStamp`가 date=과거일(오늘은 명시 금지)로 일별 상태를 조회해 처음 완료로 바뀐 날을 `c.wat`/주간 기록 `perChar.wats`/달력 pin 에 저장. 지난주 완료는 이번 주에 넣지 않고 지난주 기록만 보완(이미 있으면 합계 그대로, 날짜만). 리셋 때 wats·pin 을 먼저 남김. `dataset.build='b413'`.
- 검사: tests/test_b413_killdate.py (수요일 처치→목요일 동기화, 날짜 없던 기록 이동, 월요일 처치·수요일 조회, 재동기화 시 이중계산 없음). 스크린샷 /workspace/b413_killdate/.
- 기존 잘못 집계분: 실제 계정·서버 데이터는 이 작업에서 변경하지 않음. 다음 동기화 때 지난주(API 14일 창 안) 날짜 없는 처치는 합계는 두고 처음 완료일로 옮김.

## b414 (t494u, 2026-11-12 KST) 처치일 보정이 끝난 뒤에만 동기화 완료
- 증상: b413 배포 후 새로고침/🔄 했는데 지난주 목요일(11/5) 수익이 실제 처치일로 안 옮겨진 것처럼 보임.
- 원인: b413 `schedStamp`는 백그라운드에서만 돌고, 보정(캐릭터가 많으면 일별 조회가 수십 초)이 끝나기 전에 `syncLabel('ok')`·마지막 `render`가 먼저 실행됨. "새로고침 완료!" 직후 캘린더는 아직 날짜 없는 지난주 기록을 목요일에 합산해 보여 줌. 보정 결과는 그 뒤 `save()`/`svPushBg`(2초 디바운스)로 서버에 올라감. 브라우저·서비스워커 캐시로 구버전이 로드된 것은 아님(페이지에 서비스워커 없고, 보정 로직이 실제로 돌아 서버 기록에 wats가 생김). 지난주 기록이 perChar/보스 정보가 없어 대상을 못 잡은 경우도 해당 계정에서는 아님. 목요일에 남는 금액은 그날이 처음 완료일로 확인된 처치(정상).
- 수정: `syncAll`이 되짚기·`schedStamp`를 기다린 뒤에만 lastSync·서버 반영·"새로고침 완료"·최종 렌더를 함. 보정된 상태는 `svPushBg`로 바로 올림. 이미지·훈장 등만 뒤에서 이어서 받음. 일별 조회가 실패하면 `schedCatchAt`을 찍지 않아 다음 동기화에서 다시 시도. `dataset.build='b414'`. 서버·계정 데이터는 이 작업에서 변경하지 않음.
- 검사: tests/test_b414_killdate.py (완료 표시 시점에 이미 wats, 날짜 없던 지난주 기록 이동, 합계 유지·이중 계산 없음). test_b413_killdate.py 회귀 통과. 스크린샷 /workspace/b414_killdate/.
- 사용: https://bossmaple.pages.dev/ 는 일반 새로고침이면 충분(Cache-Control: no-cache). 이미 보정이 서버에 있는 경우 캘린더만 열어도 처치일 금액이 보임(목요일에 그날 완료로 확인된 금액은 남을 수 있음). 앞으로 🔄 완료는 날짜 보정이 끝난 뒤에 뜸. https://ggoolzip-wq.github.io/ 는 최대 약 10분 캐시가 있을 수 있음.

## b415 (t495u, 2026-11-12 KST) 라이브 자동 기록 — 현재 1920 최적 비율 상태바 프로필·닉네임 칸
- 입력: 사용자 게임 바 영상 2~6번만(1번은 제외). 캐릭터 더래플 Lv.289, 1920×1080. 헤드리스에서 영상을 화면 공유처럼 재생해 수정 전(b414)·후를 비교.
- 증상: 맵·보스·난이도는 대체로 맞는데 캐릭터가 확정되지 않아 아이템이 기록되지 않음.
- 원인: (1) 현재 클라이언트 상태바 'Lv.' 글꼴이 예전 34×24 템플릿과 달라, 1배(최적 비율) NCC가 약 0.36, 1.406배(기본 비율)가 약 0.89 가 나와 기본 비율로 오인됨. t523의 예전 깨끗한 90×64 잘라내기는 1배로 잘 맞지만, 게임 바 캡처(약간 흐림)와 현재 글꼴에서는 뒤집힘. (2) 닉네임 칸이 y=gh−b·s, 예전 b=46·h=28 → 1080p에서 y=1034–1062. 현재 'Lv.289 더래플'은 y≈1028–1051 이라 윗부분이 잘림. (3) 검사 하네스에 등록된 이름이 더러플이었던 점도 확정을 막았음(실화면은 더래플). 이름 비교 규칙은 그대로(한글 토큰 정확 일치, 오인식 0).
- 수정: 같은 크기(34×24)의 현재 상태바 Lv 템플릿(AR_LVTPL2)을 추가하고, 배율마다 두 템플릿 점수 중 큰 값을 씀. 닉네임 칸을 b=56·h=38(1080p에서 y=1024–1062)로 넓혀 현재·예전 글자 위치를 모두 포함. `dataset.build='b415'`. 에픽빔 저장 규칙(사용자 GIF 모션)과 720p 30fps 클립 설정은 변경 없음.
- 검사: tests/test_b415_liveprof.py(사용자 영상 하단 잘라내기 → 1920 최적 비율, 닉네임 칸이 글자를 포함, 더래플 토큰 확정). test_b301 프로필 20장+추정은 통과(09–12는 예전 템플릿이 기본 비율로 오인하던 현재 글꼴 잘라내기를 1.406배 합성으로 교체; 원본은 tests/fixtures/b415/t523_orig_bl09–12). test_b375: s10.jpg 픽셀은 '더래플'이라 목록의 터래플로 오인하지 않음을 확인(예전에는 칸이 잘려 '러래플'→음절로 터래플 오인). 에픽 동작 검사(test_b391 모션·test_b352 저장 경로)는 빌드 번호·탭 스타일 등 기존 고정값 실패만 있고 모션/저장 본문은 통과.
- 실영상 2–6(수정 후): 더래플이 0.04–2.0초 안에 확정됨(수정 전에는 전 구간 미확정). 맵/보스/난이도: 벨로나 이지(전투 저주받은 테네아 신전→보상 솔라툼의 유산), 세렌 하드(세계의 경계→왕궁 메인홀), 칼링 이지(죽음을 두른 사계→빛을 되찾은 사계), 슬라임 카오스(라무라무 신전→고요한 제단), 윌 하드(바스러지는 빛). 에픽빔 클립은 저장되지 않음(상자 금빛/주황 연출 점수 최고 약 0.43–0.62, 저장 문턱 아래 — 의도된 동작). 화면에 보인 획득은 희미한 솔 에르다·주화·소울 조각 수준이라 수익 기록(counted/saleQ)은 비어 있음(에르다는 정보만). 영상 끝 대기 맵 읽힘(추방자의 협곡, 사계가 머무는 누각, 거울에 비친 빛의 신좌)으로 보상 래치가 풀리는 현상과, 슬라임 보상 중 '가디언 엔젤 슬라임의 제단' 오독은 이번 수정 범위 밖(수정 전에도 있음). 100% 정확을 주장하지 않음.
- 사진: /workspace/live_videos_1112/report/ (01 닉네임 칸, 03 벨로나 보상 인식, 04 세렌 보상·에픽 미저장, 05 Lv 템플릿 점수).
- 사용: 배포 후 일반 새로고침. https://bossmaple.pages.dev/ 는 Cache-Control: no-cache. https://ggoolzip-wq.github.io/ 는 최대 약 10분 캐시가 있을 수 있음.

## b416 (t498u/t499u, 2026-11-12 KST) 실영상 2–6 득템 기록 재분석 · 벨로나 보상 맵 지연 수정

- 요청: 홈페이지 라이브 '보스 득템 자동 기록'으로 영상 2–6을 돌려 닉네임·보스·난이도·보상 맵 속도·기록 가능 아이템 첫 프레임을 측정하고, 지연(약 1초 이상)이나 오인식만 최소 수정 후 배포. 1번 영상 제외. 꼭 필요한 것만 빠르게.
- 측정(현재 운영 b415로 재생 후, 수정본 b416로 재확인). 닉네임 '더래플' 확정: 2번 0.62초, 3번 1.75초, 4번 0.97초, 5번 0.95초, 6번 0.95초. 오인식 없음. 보스·난이도: 벨로나 이지, 세렌 하드, 칼링 이지, 슬라임 카오스, 윌 하드. 모두 정확.
- 보상 맵 실제 진입(제목 첫 등장) vs 인식(b416): 2번 솔라툼의 유산 4.80초→5.01초(지연 0.21초, 수정 전 8.03초·지연 3.23초). 3번 왕궁 메인홀 4.60초(4.70초부터 선명)→5.64초(지연 0.94초). 4번 빛을 되찾은 사계 11.70초→12.00초(0.30초). 5번 고요한 제단 4.70초→5.47초(0.77초). 6번 바스러지는 빛은 영상 시작부터 같은 맵(br, 전투+보상)이며 보상 상자는 5.80초 등장·6.24초 인식(0.44초).
- 기록 가능 아이템(드롭 표): 2·4번 백옥 반지 상자, 3번 미트라의 분노 선택 상자·백옥 반지 상자, 5번 흑옥 반지 상자, 6번 저주받은 마도서 선택 상자. 획득 로그를 프레임 단위로 확인했을 때 다섯 영상 모두 위 아이템은 없었고, counted/saleQ도 0건이라 누락이 아님. 화면에 있던 것은 솔 에르다의 기운(정보), 메멘토, 코인, 엘릭서, 힘의 결정, 소울 조각 등.
- 알려진 현상 재확인: 5번 11.50초 '가디언 엔젤 슬라임의 제단', 12.80초 '거울에 비친 빛의 신좌'는 오독이 아니라 실제로 맵이 바뀐 것(보상 래치 해제와 윌 대기 맵 이동이 맞음). 6번 초반부터 바스러지는 빛을 보상 맵으로 본 것은 이 맵이 전투+보상(br)으로 같은 이름이기 때문. 이번 수정에서 바꾸지 않음.
- 수정(최소): `src/maptemplates.json`에 '솔라툼의 유산 <이지>' 그림 1장 추가. `arDetectBMap`에서 지역명이 콜론 없이 붙어 읽혀도 줄 끝이 맵 이름과 같으면 인정(`nm.endsWith(w)`). 난이도는 기존처럼 그림이 아니라 전투 맵 OCR(b380 유지). `dataset.build='b416'`.
- 검사: test_b306(접미 인식 추가), test_b380(기본 템플릿이 있어 재학습하지 않음 + 하드 난이도 유지), test_b404(템플릿 21장, extra 20장 유지), test_b409, test_b415. 수익 오기록 0. 에픽빔 모션 규칙·720p 30fps는 변경 없음. (test_b391 빌드 마커 'b398' 기대, test_b306 클리어 시간, test_b329 일부는 수정 전 b415에서도 같은 실패라 이번 범위 밖.)
- 사진: /workspace/live_videos_1112/report2/ (01 요약 표, 02 획득 로그, 03 2번 지연 원인, 04 2번 수정 전·후, 05 5·6번 실제 맵 제목).
- 사용: 배포 후 일반 새로고침. https://bossmaple.pages.dev/ 는 Cache-Control: no-cache. https://ggoolzip-wq.github.io/ 는 최대 약 10분 캐시가 있을 수 있음.


## b417 (t538u, 2026-11-13 22:10 KST) 꺾쇠 없는 난이도 접미·2러래플 닉네임
- 입력: 보상 맵 영상 7개로 받았으나 4개만 박스에 있음(v1–v4, `/workspace/reward_report_1113/src/`). 나머지 3개(01M7… 해시)는 미수신·미확인.
- ① 난이도: OCR이 꺾쇠 없이 「솔라톰의유산이지:」처럼 맵 이름 한글 끝에 난이도 단어를 붙여 읽으면 인정(`arTagDiff`, 한글 길이 조건). 띄어 쓴 「끗 하드」는 기존 test_b405대로 거부. v2 난이도 공백→0.83초 이지, v3 6.47→0.82초.
- ② 닉네임: 「2터래플」을 15초 동안 「2러래플」로만 읽음(터 0번). ㅌ 자리·3글자 이상·ㄹ 읽기·같은 꼴 짝 이름이 목록에 없을 때만 거센 읽기 없이 인정(`tEx`). 드딕이→트딕이(ㄷ 읽기)·더래플 오인 방지는 기존 유지(noLeadPair를 느슨히 하면 test_b375가 깨져 되돌림). v1 미인식→0.89초, v2 미인식→1.64초, v3 8.10→1.48초.
- ③ v4 스우 익스트림 「고요해진 함선」: 표상 보상 맵(kind r)·상자 0.84 감지. 화면은 전투처럼 보임. 맵 표는 바꾸지 않음(미확정). 영문 닉 zetking은 이 커밋에서 미수정(kor가 「26100」).
- 아이템 자동 기록 4영상 모두 0건(점수 문턱 미만, 누락으로 단정 안 함). 오기록 0. v3 상자 지연 ~10초(가림)는 이 커밋에서 미해결 → b418·b419.
- 파일: `src/autorec.js`(`arTagDiff`, `tEx`), `src/app.js`·`index.html` `dataset.build='b417'`, `tests/test_b417_reward.py`.
- 검사: test_b417 및 b405·b409·b410·b375·b380 통과. test_b306 클리어 시간 항목은 수정 전(b416)과 동일 실패(이번 변경과 무관).
- 커밋: `fb2deb4` (2026-11-13 22:10:23 +0900). 일반 push, force/amend/rebase/reset/hook 우회 없음.
- 사진: `/workspace/reward_report_1113/01_summary.png` … `05_v4_lotus.png` (22:09–22:11 KST).

## b418 (t539u, 2026-11-13 22:47 KST) 벨로나 상자 가림 누적·영문 닉네임 1글자 OCR
- 목표: b417에서 남은 2건. 문턱만 낮추지 않음. 오탐을 늘리지 않음.
- ① 벨로나 이지 영상3: 상자가 처음부터 보이지만 캐릭터·파란 이펙트가 몸통을 가려 전체·절반 NCC가 문턱(.75) 미달(초반 공식 ~.39, 9.5초에야 .84). 하단 30%(발) 점수 ≥.72가 0.8초 안에 3틱 이어지면 가림 누적으로 인정(`AR_BOX_ACC_THR=.72`, `AR_BOX_ACC_N=3`, `AR_BOX_ACC_WIN=800`, 경로 「가림누적」). 공식 단일 프레임 문턱은 .75 그대로. 상자 10.26→1.81초(.722). v1·v2·v4와 스우 화면의 벨로나 발 점수(.63~.69, v4 최대 .687)는 .72 미만이라 오탐 없음. 여유는 빠듯함.
- ② 영문 닉 zetking: kor 모델이 「26100」, eng 모델은 「zetkina」(g→a 1글자)라 정확 일치 투표 실패. 「Lv.NNN」 뒤 닉네임만 잘라 eng 모델로 읽고, 5글자 이상·레벤슈타인 ≤1·유일·같은 꼴·거리 1 짝이 목록에 없을 때만 투표에 허용(`arLatEq`, 기존 `arLev` 재사용. 두 번째 `function arLev`를 잠깐 넣었다가 한글용 앞쪽 구현을 덮어 길이 차가 1을 넘으면 바로 2를 돌려 깨질 수 있어 제거). 미인식→1.50초 zetking. 「26100」은 매칭 안 됨. 한글 닉 회귀(b375·b409·b417) 유지.
- 파일: `src/autorec.js`, `src/app.js`·`index.html` `dataset.build='b418'`, `tests/test_b418_reward.py`, `tests/fixtures/b418/{v3_t00,v3_t10,v3_t20,v4_t00,v4_t40}.jpg`.
- 검사: test_b418 및 b417·b405·b409·b410·b375·b380·b403·b328 통과. test_b348·b351 메소/UI 시간 초과는 수정 전과 같이 보임(이번 범위 밖).
- 커밋: `5a65eb0` (2026-11-13 22:47:48 +0900). index SHA256 `5bb7d58ddf725ec49177187e634ab360f708958a7ca7b46b29418575f3765c80`, 2,241,331바이트. 일반 push.

## b419 (t541u·t543u·t544u, 2026-11-13 23:01 KST) 벨로나 금빛 나무 배경 인식, 듄켈 배경은 미적용
- 배경 vs 하단 누적 vs 문턱 인하를 비교해, 벨로나 보상 맵의 금빛 나무 수관 NCC를 1순위로 택함. 가림 프레임부터 .796~.83(풀리면 .97), 대기·스우 영상4·다른 보스·듄켈 전투는 ≤.41이라 여유가 크고, 맵 인식 직후 1틱으로 충분. 영상3 상자 10.26→1.36초(점수 .805, 경로 「배경」, age 559ms라 실제 히트는 약 0.80초). b418 가림누적은 백업으로 유지. 공식 문턱 .75는 그대로. 문턱만 낮추기는 채택하지 않음.
- 구현: `src/sceneicons.json`(벨로나 나무만), `AR_SCENE`·`arSceneGrab`(영역 y=.12 h=.6)·`arSceneTpl`·`arSceneScore`(`arBoxFind`). 템플릿 75×68, 어두운 픽셀 투명, 문턱 .78. `arBoxStep` 공식 미달 가지에서 발 누적과 배경 중 높은 쪽. 공식 ≥문턱이면 항상 공식 우선. `tools/build.py`가 장면 아이콘을 주입(`/*__SCENE_ICONS__*/`).
- 영문 zetking(b418) 유지, b419 재현 1.41초. 오기록 0. v3 끝은 대기 맵으로 올바름. v1·v2 아이템 오탐 없음. v2 상자는 공식 .87 근처 1.44초.
- 듄켈 배경 **미적용**(t544u): 전투·보상이 같은 맵 이름(「끝에 가까운 곳」, kind br)이라 지형 오탐이 곧 보상 오인. 저장소 자료는 보상 `tests/fixtures/b300/v03_0120.jpg`·`b328/v5_dunkel.jpg`(청록 빛줄기·거대 구체, 남은 시간 약 4:50), 전투 `b328/v4_fight.jpg`(더 붉고 보스 있음, 남은 19:50). 공식 상자: 보상 .800, 전투 .573<.75(test_b328 통과). 한쪽 보상에서 만든 지형 템플릿이 다른 보상 .38, 전투 .44라 문턱을 나누지 못함. 적용하려면 카메라·이펙트가 다른 듄켈 보상 맵 영상과 전투 영상이 더 필요했음 → 이후 t545 n4에 둘 다 들어와 재시도 중(위 「진행 중」).
- 벨로나 전투(테네아 신전) 영상은 당시 저장소에 없음. 맵 이름이 달라 게이트되면 배경을 안 찾고, 게이트 없이 잰 다른 맵 최고 .41.
- 파일: `src/sceneicons.json`, `src/autorec.js`, `tools/build.py`, `src/app.js`·`index.html` `dataset.build='b419'`, `tests/test_b419_scene.py`.
- 검사: test_b419·b418·b417·b328 통과.
- 커밋: `ea312d9` (2026-11-13 23:01:43 +0900). 로컬·두 사이트(https://bossmaple.pages.dev/, https://ggoolzip-wq.github.io/) 23:02 Asia/Seoul 확인. index SHA256 `d491c4ad5d271ab6b0172b784b26aabf6204752cba7efcf07fe005170268e268`, 2,259,315바이트, `dataset.build='b419'`. GitHub Last-Modified 23:02:20 Asia/Seoul. 일반 push(`5a65eb0..ea312d9` reward-fix-b418 → main). 푸시 직후 bossmaple이 잠깐 b418을 내다 곧 일치.
- 사진: `/workspace/reward_report_1113/06_b419_summary.png`(배포 각주 23:02 KST), `07_v3_box_b419.png`, `08_v4_name_b419.png`, `09_method_dunkel_b419.png`. 01–05는 덮어쓰지 않음.

## b420 (t545u, 2026-11-14) 듄켈 맵 OCR·청록 배경 (닉 느슨 투표는 b421에서 되돌림)
- 입력: 원모님이 다시 보낸 영상 7개(파일 모두 존재 확인). 복사 `/workspace/reward_report_1113/src545/n1–n7.mp4`. 운영 b419 재현은 `run_545`, 수정 후 b420 재현은 `run_b420`.
- n1 칼로스 노말: 닉 2터래플 1.99초, 보상 카로테마천루 6.37초, 상자 7.28초(.744). 성공. 초반 전투 「격전의 마천루」가 「마천루」 대기로 짧게 읽히는 것은 기존 현상, 보상 인식은 정상.
- n2 진힐라 하드: 닉 1.36초, 욕망의제단 0.73초, 상자 3.45초(.774). 성공.
- n3 칼링 이지: 닉 1.64초, 전투 죽음을두른사계 8.13초(OCR 지연), 보상 빛을되찾은사계 10.62초·이지 10.86초, 상자 10.42초(.781). 끝은 대기 사계가머무는누각. 성공.
- n4 듄켈 하드 (b419 미인식 → 수정): 맵 OCR 원인·청록 배경 근거·시각은 위 요약과 같음. 전투 0–3초(붉은 구체), ~4초 전환, 5–14초 보상(청록 빛줄기, 상자는 캐릭터에 가려지다 11초에 보임), 16초 대기. 수정 후 맵 0.79초, 상자 4.93초(청록 .29, 경로 배경), 대기 17.13초. 전투 구간 청록 .01~.02·공식 상자 .53~.57로 오탐 없음.
- n5 윌 하드: 닉 2.44초, 바스러지는빛 0.90초, 상자 1.77초(.748). 끝은 대기 거울에비친빛의신좌. 성공.
- n6 슬라임 카오스: 닉 3.74초, 전투 라무라무신전 0.96초, 보상 고요한제단 3.84초, 상자 4.33초(.808). 성공.
- n7 유피테르 노말: 맵 적막한용광로 0.92초, 상자 1.90초(.934). 당시 닉을 「릴캉혼망」으로 적고 느슨 투표로 2.30초에 확정했으나, 실제 이름은 「림강혼망」이고 b419만으로도 인식됨 → b421에서 투표 완화 되돌림.
- 스우 「고요해진 함선」(t538 v4) 미확정은 그대로(표는 보상, 화면은 전투처럼 보임, 맵 표 미변경).
- 파일: `src/autorec.js`(`arMapTailOk`, 난이도 단어 제거, `arSceneCyan`; 투표 `loose`는 b421에서 제거), `src/sceneicons.json`(dunkel mode cyan, thr .15), `src/app.js`·`index.html` `dataset.build='b420'`, `tests/test_b420_reward.py`, `tests/fixtures/b420/{n4_combat,n4_rew_occ,n4_rew_box,n4_wait}.jpg`. test_b419의 「듄켈 배경 미적용」 검사는 보상 화면 청록 ≥.15로 바꿈.
- 검사: test_b420 및 b419·b418·b417·b328·b375·b405·b409·b410 통과. 공식 문턱 .75 유지.
- 사진: `/workspace/reward_report_1113/10_b420_summary.png` 이후(01–09는 덮어쓰지 않음).
- 사용: 배포 후 일반 새로고침. https://bossmaple.pages.dev/ 는 Cache-Control: no-cache. https://ggoolzip-wq.github.io/ 는 최대 약 10분 캐시가 있을 수 있음.
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md

## b421 (t548u·t549u, 2026-11-14) 림강혼망·유피테르 정정, 불필요 느슨 투표 되돌림, Pages 배포
- 정정: n7 닉은 「릴캉혼망」이 아니라 원모님 캐릭터 「림강혼망」(영상 좌하단 Lv.295, 저장소 `tests/test_tracker34.py`). 보스는 「주시퍼」가 아니라 기어드락 적막한 용광로(노멀), 코드 id `jupiter`, 사이트 표시명 「유피테르」(`src/app.js` BOSSES).
- b419 라이브 재현(캐릭터 목록에 림강혼망): 4.89초에 nameOk, 투표 cid=c1. nHist에 「림강몬망」(강한 읽기 — AR_ICL에서 ㅎ·ㅁ이 같은 ㅇ 묶음, 모음·받침 같음)과 느슨 읽기들이 쌓임. b420 완화가 없어도 됨.
- 되돌린 이유: 완화가 불필요하고, 잘못된 이름 「릴캉혼망」을 같은 OCR로 확정하는 한글 오인이 있음. `arNameVote2` 조건을 b419와 같게 되돌림. 듄켈 OCR·청록 배경·공식 상자 문턱 .75는 유지.
- 다른 영상 화면 재확인: n1 2터래플·칼로스(카로테 격전의 마천루→카로테 마천루 노멀), n2 2터래플·진힐라(욕망의 제단 하드), n3 2터래플·카링(죽음을 두른 사계→빛을 되찾은 사계 이지), n4 2터래플·듄켈(끝에 가까운 곳 하드→끝은 끝에 가까운 곳 앞), n5 2터래플·윌(바스러지는 빛 하드), n6 2터래플·가디언 엔젤 슬라임(라무라무 신전→고요한 제단 카오스).
- Cloudflare Pages: b420 커밋 c0cd4b0의 `Deploy Cloudflare Pages`가 Cloudflare Workers API 장애로 실패(00:20 피드 workflow_run 「Failed to publish Function」, 00:23 HANDOFF 같은 오류, 00:33 b420 및 00:40·00:42 재실행 「503 no healthy upstream」 GET pages/projects/bossmaple). 공개 상태 https://www.cloudflarestatus.com 에 00:31 Asia/Seoul부터 「Workers API availability」 identified(Workers degraded_performance). GitHub Pages(`ggoolzip-wq.github.io`)는 00:33 Asia/Seoul에 b420 반영 확인(sha d555024754d2360e…). `bossmaple.pages.dev`는 계속 b419(d491c4ad…). 접근 통제 우회·키 노출 없이 기존 워크플로만 사용. b421은 같은 일반 push로 배포하고 양 사이트 해시·빌드 일치를 확인.
- 파일: `src/autorec.js`(느슨 투표 제거·주석), `src/app.js`·`index.html` `dataset.build='b421'`, `tests/test_b420_reward.py`(림강혼망 확정·릴캉혼망 오인 방지), `HANDOFF.md` 표기 정정.
- 사진: `/workspace/reward_report_1113/14_n7_name_limgang.png`(12_n7_name_b420.png는 잘못된 이름이라 유지하고 새 파일).
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## 해상도 점검 (t550u, 2026-11-14) n1–n7 ffprobe vs 라이브 프로필, 리사이즈 프레임
- 실제 해상도(ffprobe): n1–n7 모두 1376×776, SAR 1:1, h264. 라이브 로그(b419·b420·b421 재현)는 전부 「1366 x 768 (UI 배율 1, 일치 0.32–0.41)」. `arGameRect`가 알려진 해상도보다 가로 ≤20·세로 1–64 px 큰 입력을 창 캡처(제목줄·테두리)로 보고 1366×768로 자른다. 프로필 후보는 1366 하나라 일치가 .55 미만이어도 채택. 올바름.
- 리사이즈 점검(각 영상 1장, 인식이 된 시각): 1366×768·1600×900·1920×1080·2560×1440. 이 영상은 1366 UI를 통째로 키운 「기본 비율」. 1600은 표에 없어 「1600 x 900(기본 비율)(추정)」 s=900/768≈1.172, 2560은 「2560 x 1440(기본 비율)」 s=1.875. 1920은 n2·n4·n6·n7 기본(.96) 올바름, n1·n3·n5는 최적(.92) 오인(기본은 .80–.85). 맵·상자 점수는 해상도 사이에 거의 같고, 닉은 프로필이 맞을 때 러래플·림강몬망 등으로 읽힘(한 장 투표 없음). n4 맵 한 장은 전 해상도 미인식이나 청록 .34·상자 .84로 보상은 확인, 라이브 영상에선 맵이 잡혔음.
- 1920 오인은 이번 코드 변경 없이 관측만. 고치면 b415(실 1920 최적 .99 vs 기본 .87) 회귀를 먼저 넓혀야 함.
- 사진: `/workspace/reward_report_1113/15_resolution_t550.png`.
- Cloudflare Pages(b421): 2026-11-14 00:50 Asia/Seoul 일반 push(`dd0de27`) 후 GitHub Pages(`ggoolzip-wq.github.io`)는 00:51:20 Asia/Seoul에 b421 반영 확인(sha 2e0cb4a8d6228b1a…, `dataset.build='b421'`). `bossmaple.pages.dev`는 같은 기존 워크플로(`Deploy Cloudflare Pages`, wrangler pages deploy)가 Workers API 장애(503 no healthy upstream)로 00:50·00:54 재실행까지 실패, 계속 b419(d491c4ad…). 우회·키 노출 없음. 장애는 00:42 Asia/Seoul부터 monitoring(「A fix has been implemented」).
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## b422 (t551u·t552u, 2026-11-14) 1920×1080 전용 배율 인식 범위
- 사용자(t551u): 「1920x1080은 그 해상도만의 인식범위를 정해서 인식이 잘 되게 하면 되는거 아니야?」 1366 UI를 키운 기본 비율(n1–n7을 1920으로 변환한 영상, 예전 오인 n1·n3·n5 포함)과 실제 1920 최적 픽스처(b415)를 모두 맞게. 다른 해상도(1366·1600·2560)와 기존 회귀(b421·b420·b419·b418·b417·b415·b409·b410·b405·b375·b328)는 영향 없게. t552u: 단위 검사만 하지 말고, 수정한 라이브 인식기로 1920 변환 영상과 실 최적 픽스처를 직접 돌려 배율·맵·상자·닉을 확인하고, 원인(점수 비교)·해결법(1920 전용 규칙)·수정 전후 라이브 결과표를 각각 사진으로.
- 원인: `arLvScore`의 1배(34×24) 템플릿이 커진 「Lv」 글자 일부에 맞아, 1366을 키운 화면에서는 장면이 달라도 1배 점수가 항상 .917–.922 띠에 머문다. 기존 규칙은 두 후보 중 최고점. Lv가 선명하면 기본 본점수(.96)가 띠를 이기고, 흐리면 기본(.80–.85)이 져서 최적으로 오인(한 장 n1·n3·n5, 라이브 영상 n1·n5. n3 라이브는 Lv가 선명해 이미 기본 .956). 실 최적 픽스처는 1배 .991–.999, 1.406배 .87이라 띠와 겹치지 않음.
- 규칙(`arProfDetect`, 1920×1080이고 exact 후보가 둘일 때만): 1배 ≥.96 → 최적(s=1), 아니면 1.406배 ≥.55 → 기본(s=1.40625), .55 미만이면 예전처럼 미정. `G.gw===1920 && G.gh===1080 && exact.length>1`. 창 여분으로 1920×1083이 들어와도 `arGameRect`가 1080으로 자른다. 다른 해상도 분기는 한 줄도 바꾸지 않음. 공식 상자 문턱 .75, 벨로나 나무 .78, 닉 투표(b421) 유지.
- 라이브(홈페이지와 같은 `arStart`, 캐릭터 2터래플·림강혼망, 1920 변환 영상 `/workspace/reward_report_1113/res550/vid1920/n1–n7.mp4`, ffmpeg lanczos). 전=`/workspace/reward_report_1113/res550/live_b421/`, 후=`…/live_b422/`.
  - n1 칼로스: 전 최적 오인 s=1 .921 / 후 기본 .893. 닉 2터래플 2.70→1.40초. 맵 카로테 마천루. 상자 가림누적 .778 → 공식 .804.
  - n2 진힐라: 전후 모두 기본 .971. 닉 2터래플, 맵 욕망의 제단, 상자 공식 .784.
  - n3 카링: 전후 모두 기본(.956→.858). 닉 2터래플, 맵 빛을 되찾은 사계(끝은 대기), 상자 공식 .884.
  - n4 듄켈: 전후 모두 기본 .970. 닉 2터래플, 맵 끝에 가까운 곳, 상자 청록 배경 .29(가림, 문턱 .15 이상).
  - n5 윌: 전 최적 오인 s=1 .921 / 후 기본 .808. 닉 2터래플. 맵 바스러지는 빛(후는 끝이 대기맵으로 떨어지지 않음). 상자 가림누적 .735→.748.
  - n6 슬라임: 전후 모두 기본(.957→.939). 닉 2터래플, 라무라무 신전→고요한 제단, 상자 공식 .812→.821.
  - n7 유피테르: 전후 모두 기본 .969. 닉 림강혼망 2.28→1.45초, 맵 적막한 용광로, 상자 공식 .805(2.02초에 더 일찍).
  - 실제 1920 최적: b415 벨로나·세렌 상태바를 1080 캔버스에 붙인 것과 b295 v07 전체 — 전후 모두 최적 s=1(.991–.999), 닉 칸 y=1024–1062 유지.
- 파일: `src/autorec.js`(1920 전용 분기·주석), `src/app.js`·`index.html` `dataset.build='b422'`, `tests/test_b422_1920prof.py`, `tests/fixtures/b422/`(n1·n2·n3·n5·n7 1920 기본, n2 원본·1366·1600·2560).
- 검사: test_b422_1920prof, test_b420, test_b419, test_b418, test_b417, test_b415, test_b409, test_b410, test_b405, test_b375, test_b328 통과.
- 사진(01–15는 덮어쓰지 않음): `/workspace/reward_report_1113/16_1920_cause.png`(원인·점수 비교), `17_1920_solution.png`(1920 전용 규칙), `18_1920_live_before_after.png`(수정 전후 라이브 결과표).
- 배포: 2026-11-14 01:43:49 Asia/Seoul 일반 push(`a381757`). GitHub Pages(`ggoolzip-wq.github.io`)는 01:44:25 Asia/Seoul last-modified, 01:44:49 확인 — sha `e26422ecaf2e4ecec5fac44570a5737d67dae156bdb7df92a7371a26cb496a3d`, `dataset.build='b422'` 일치(pages-build-deployment 43465635550 성공, 01:44:30 완료). Cloudflare Pages(`bossmaple.pages.dev`)는 같은 기존 워크플로(`Deploy Cloudflare Pages` 43465636109)가 01:44:16 Asia/Seoul에 성공, 01:44:50 확인 — 같은 sha·빌드 일치(Cache-Control: no-cache). Workers API 장애는 그때까지 공개 상태가 monitoring·Partially Degraded였으나 이번 배포는 통과. 우회·키 노출 없음.
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## b423 (t555u, 2026-11-14) 새 보상 영상 v02 진힐라 맵 꼬리 난이도 조각
- 입력 복사 `/workspace/reward_report_1114/src555/`. 13:21–13:35 KST 기준 상자에 실제로 들어온 것은 2번(v02)뿐, 나머지 9개 첨부는 상자에 없어 미분석(부모에게 다시 복사 요청).
- v02(ffprobe 1376×776 → 1366×768 UI 1, 화면 확인: 닉 zetking Lv.285, 고통의 미궁 욕망의 제단 <하드> = 진힐라 하드 보상). b422 라이브: 닉 0.04초, 맵 7.57초(느림), 상자 미인식(상자는 0–5초 보였다가 6초에 열림 — 맵이 늦어 상자 검색이 시작되기 전).
- 원인: 맵 줄이 `고 통디 미궁 혹망의 제단 :하드-`로 읽힘(꺾쇠 `<`→`:`). `arDetectBMap`이 마지막 `:` 조각을 이름으로 써서 이름이 「하드」가 됨.
- 수정: 끝 조각이 난이도 단어뿐이면 이름에서 뺌(난이도는 원문 줄로 `arTagDiff`). 문턱(.8) 그대로. b423 라이브: 맵 2.37초, 상자 2.37초(.958), 닉 zetking.
- 검사: `tests/test_b423_maptail.py` 및 b422·b420·b419·b418·b417·b415·b409·b410·b405·b375·b328 통과. `dataset.build='b423'`.
- 부모 지시(13:36 KST): 나머지 9개를 기다리지 말고 v02 수정 바로 배포. 나머지는 다시 받으면 별도 진행.
- 사진: `/workspace/reward_report_1114/01_v02_cause.png`(원인·맵 줄 크롭), `02_v02_fix_before_after.png`(해결법·전후), `03_summary.png`(한눈에 요약).
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## b424 (t556u, 2026-11-14) 보상 맵 확인 읽기 바로 — 새 영상 9개
- 입력: 원모님이 다시 보낸 9개 → `/workspace/reward_report_1114/src555/v01,v03–v07,v09,v10.mp4`(v02 재전송본은 기존 v02와 바이트 동일해 생략, 8번 36.8MB는 박스에 없어 제외). ffprobe 전부 1376×776(v05만 240fps). 라이브 스크립트 `/workspace/reward_report_1114/analyze_555.py`, 스펙 `spec9.json`, 전 `live9_b423/`, 후 `live9_fix/`(b424 코드, 빌드 문자열만 b423일 때 실행), v02 재확인 `live_b424/`(맵·상자 2.37초 유지).
- 화면 직접 확인(맵 이름 줄·좌하단 닉 크롭 `frames/names_sheet.png`, `frames/v04_mini3.png`): 전부 zetking Lv.285. 보스·맵은 위 요약과 같음. v04는 미니맵이 「리멘 / 끝에 가까운 곳 <하드>」 두 줄 꼴.
- 원인: `arMapState`는 같은 보스 전투→보상 맵을 정확히(sc≥1) 읽으면 바로, 비슷하면(자모 .95 등) 2번 같게 읽혀야 바꿈(t584·t625). 1번째 읽은 뒤 맵 OCR은 ocrEvery(3000ms)가 지나야 다시 돌아, 확정이 ~2.6초 늦었음(v01 3.62 첫 읽기→6.25, v07 5.26→6.34).
- 수정: 그 경우(같은 보스, 보상 kind, 지금 상태가 보상 아님)에 한해 `ARX.mOcrT=0` → 다음 틱(0.1초)에 확인 OCR. 2번 확인 규칙·문턱·다른 바뀜(대기↔전투)의 주기 그대로.
- 전후(초, 전 b423 → 후 b424): 보상 맵 v01 6.25→3.83, v07 6.34→5.36, 나머지 ±0.3초(v03 4.17→4.13, v04 3.06, v05 0.78, v06 4.37→4.14, v09 6.55→6.63 — 보상 화면이 ~7초부터, v10 0.76). 상자 v01 4.47, v03 1.53, v04 4.13(청록 배경), v05 4.46, v06 1.28, v07 5.99(금빛 나무 .98; 전에는 전환 중 가림누적 .72로 4.75), v09 6.88, v10 4.91. 닉 0.15–1.38초, v06만 4.66초(2–4초 흰·검은 화면, 보상 화면 보이자 바로).
- 그대로 둔 것: v07 전투 맵 난이도 「<미디->」 등 오독으로 보상 맵 난이도(이지)가 14초에야 채워짐, v04 전투 맵 「을메 기까운 꽂」 미인식(보상 맵은 3.06초) — 이번엔 미변경.
- 검사: `tests/test_b423_maptail.py`(확인 읽기 3개 추가) 및 b422·b420·b419·b418·b417·b415·b409·b410·b405·b375·b328 통과.
- 사진: `/workspace/reward_report_1114/04_results_before_after.png`(영상별 전후), `05_cause.png`, `06_fix.png`, `07_summary.png`(01–03은 b423 v02).
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## b425 (t557u, 2026-11-14) 벨로나 이지 오독·듄켈 전투 맵·진힐라 흔들림
- 8번 영상(36.8MB)은 원모님 지시로 완전 제외(요약 사진에서도 칸 없음). 대상 9개: v01–v07(v08 없음), v09, v10.
- 원인 ①: `arTagDiff`는 꺾쇠 안 글자를 난이도 단어와 자모 .6 이상으로만 비교 — 벨로나 v07의 「<이지>」가 「<미디-」「<이1:」「“011」「"미지:」「"미끼:」「011|>」로 읽혀 전부 탈락, 같은 판 runDiff도 없어 보상 맵 난이도가 「<이지>」가 정확히 읽힌 14.48초에야 채워짐. 수정: `AR_EASYR=/^[이미0oO][지디끼피1lI|]{1,3}$/` — 줄 끝 `<`·따옴표 뒤 2–4글자 조각이 이 꼴이고 보스 난이도에 easy가 있을 때만 이지.
- 원인 ②: `arMapTailOk`의 near()는 끝 4글자의 앞 3글자가 같아야 함 — 듄켈 v04 전투 「을메 기까운 꽂 <하드:」(가→기, 곳→꽂, 자모 3개 .7)이 탈락. 수정: 앞 3글자가 같으면 기존 .8, 아니면 가운데 2글자(1–2번째)가 정확히 같고 자모 .7 이상. 꼬리 난이도·표에서 유일한 끝 4글자·6글자 이상 조건 그대로.
- 원인 ③(재실행에서 발견): 진힐라 v02 OCR이 실행마다 「혹망의 페단 :하드-」(자모 .77)·「혹망의 제단」(.85) 사이로 흔들려 b424 재실행에서 맵 3.84·7.40초, 한 번은 상자 미인식. 수정: `arDetectBMap`에서 줄 끝 난이도 꼬리가 있고(꺾쇠 또는 하드 등으로 끝남) 이름 5글자 이상이면 자모 .75도 후보(.75점), 단 다른 보스 이름이 .65 이상이면 null.
- 안전: 이 상자에 남은 지난 라이브 OCR 맵 줄 1,411개(`/workspace/reward_report_111*/**/timeline.json` 등)를 b424·b425 `arDetectBMap`으로 비교 — 43개만 바뀜, 전부 같은 보스로(난이도 빈칸→이지, 미인식→카링 죽음을 두른 사계·대적자 전설로 거듭나는 운명·진힐라·듄켈 등), 다른 보스로 바뀐 것 0.
- 라이브(전 b424 = `live9_fix/`·`live_b424/v02`, 후 b425 = `/workspace/reward_report_1114/live_b425/`, 비교 `cmp_b425.json`): v07 난이도 14.48→0.79초(보상 맵+난이도 5.56초), v04 맵 3.06→0.77초·상자 4.13→3.85초, v02 맵 2.37(재실행 3.84·7.40)→0.77초·상자 1.03초. 나머지는 ±0.3초. 모두 1366×768 UI 1, 닉 zetking, pageerror 0. v09 끝 16.7초 「거울에 비친 빛의 신좌」는 실제로 윌 대기 맵으로 이동한 화면.
- 남은 것(이번 미변경): 칼로스 v03 전투 맵 첫 줄이 「력전의 마천루 <노멀>」로 읽히면 대기 맵 「마천루」(포함 일치 1점)가 「격전의 마천루」(자모 .94)를 이겨 전투 맵 상자 검색이 보상 맵까지 미뤄짐(b424 코드도 같음, OCR 흔들림). test_b306·test_b329_maptpl은 b424에서도 같은 항목으로 실패(기존, 출력 동일).
- 검사: `tests/test_b425_diff_dunkel.py`(새), `tests/test_b423_maptail.py`(.77 꼬리 줄은 이제 인식으로 기대값 변경), b422·b420·b419·b418·b417·b415·b409·b410·b405·b375·b328·b380 통과.
- 사진(01–07 유지): `/workspace/reward_report_1114/08_cause.png`, `09_fix.png`, `10_results_before_after.png`, `11_summary.png`.
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## b426 (t558u·t559u·t560u, 2026-11-14) 칼로스 전투 맵 「력전의 마천루」 + 득템 조사
- 원인: `arDetectBMap`에서 「력전의 마천루 <노멀>」 줄에 대기 맵 이름 「마천루」가 포함 일치 1.00, 전투 맵 「격전의 마천루」는 자모 .94 → 대기 맵(w)으로 잡혀 전투 맵 상자 검색이 보상 맵까지 밀림(v03 상자 4.07초, 실행마다 4.03~4.26).
- 수정: 최고 점수가 포함 일치(1점)인 짧은 이름이고 줄에 난이도 꼬리(tagE)가 있으면(대기 맵엔 꼬리 없음), 같은 줄·같은 보스 후보 중 그 짧은 이름으로 끝나고 자모 .85 이상인 더 긴 이름으로 바꿈(점수 .9). 대기 맵 「카로테：마천루」·꼬리 없는 줄은 그대로.
- 전후 라이브(전 b425 → 후 b426, 9개 v01–v07·v09·v10): v03 상자 4.07→1.53초(첫 실행), 반복 3회 4.20·4.26·4.03 → 0.30·0.26·0.30초. 나머지 맵·상자·닉 ±0.3초 흔들림 범위, 해상도 전부 1366×768 UI 1, 닉 전부 zetking(화면 확인).
- 과거 OCR 1,421줄 비교(b425→b426): 8줄 바뀜, 전부 칼로스(대기→전투 4줄 「력전의/격전더 마천루」, 대기→보상 4줄 「카로데 카로데 마천루」).
- 득템 조사(t559·t560 규칙 첫 적용): 영상마다 드롭이 공중에 펼쳐진 프레임(5~10fps)을 2배 확대해 직접 확인, `ARX.runRec`·전체 arLog와 비교. 화면 특수 득템 = v02 흑옥의 보스 반지 상자 ×1(나머지 8개는 결정·코어·EXP 등 일반만). 기록 = v02 r_black 1건 6.52초(공중 .78), 나머지 0건 → 전부 일치, 수정 없음. 크롭은 `/workspace/reward_report_1114/items/`(zf_vXX.png, chest_v02.png).
- 관찰(미수정, 이번 영상엔 영향 없음): v03·v06·v09는 상자 감지 시점 로그가 「난이도는 캐릭터 설정」(전투 맵 난이도를 상자 시점에 안 씀). 특수 득템이 나오면 난이도 오기록 가능성 → 다음 득템 영상에서 확인.
- 검사: `tests/test_b426_kalos_combat.py`(새) 및 b425·b423·b422·b420·b419·b418·b417·b415·b409·b410·b405·b404·b403·b401·b402·b375·b328 통과. run_par의 UI·캘린더 실패 27개(tracker14·b382·b372 등)는 운영 b425(origin/main)에서도 똑같이 실패 = 이번 변경과 무관(인식기 밖, 날짜·환경 의존 추정, 미조사).
- 사진: `/workspace/reward_report_1114/12_cause_kalos.png`, `13_fix_kalos.png`, `14_live_before_after.png`, `15_items_screen_vs_rec.png`, `16_summary.png`.
- t561(새 영상 w01–w09): 지정 첨부 9개가 박스에 아직 없음(15:00 KST 기준) → `/workspace/reward_report_1114/src561/` 로 들어오면 같은 방식으로 이어서.
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/

## b427 (t561u, 2026-11-14) 새 영상 w01–w09 — 카링 「<이지>」 꼬리 + 상자 순간 난이도
- 영상: `/workspace/reward_report_1114/src561/w01~w09.mp4` (1376×776 → 1366×768 UI 1). 화면 확인: 닉 **린벨자**(왼쪽 아래 Lv.285 린벨자, 사용자 캐릭터 — 하네스 LIVE_CHARS에 넣어야 닉 확정). 보스·맵(맵 이름 칸 직접 확인): w01 대적자 노멀 「의지가 증명된 자리」, w02 칼로스 노멀 「카로테 마천루」, w03 벨로나 이지 「솔라툼의 유산」, w04 진 힐라 하드 「욕망의 제단」, w05 듄켈 하드 「끝에 가까운 곳」, w06 더스크 카오스 「공허의 눈」, w07 카링 이지 「빛을 되찾은 사계」, w08 세렌 하드 「왕궁 메인홀」, w09 슬라임 카오스 「고요한 제단」.
- 원인 1 (w07): `arTagDiff` 이지 정규식이 줄 끝·여는 기호 < " “ ” ·둘째 글자 지디끼피1lI| 만 받음 → 「<011>     월 이」(뒤 잡글)·「<미자:」·「<미>」 실패, 전투 「:011[:」은 ':' 뒤 「011[」이 이름이 되어 줄 전체 버림, 「-미1:」·「~미디:」 실패 → 난이도 10.32초.
- 수정 1: `AR_EASYT`·`arEasyTag` 추가 — 큰 공백(3칸+) 뒤 잡글은 떼고, 여는 기호에 : - ~, 둘째 글자 자·다·따, 한 글자 「<미>」는 꺾쇠 둘 다 있을 때만, 이지 있는 보스만. `arDetectBMap`은 이 꼬리를 이름 비교에서 떼고(tagE 참).
- 원인 2 / 수정 2: `arBoxHit` 난이도는 마지막 맵 읽기(mapDet)에만 의존 → 그 줄에 꼬리가 없으면 상자 순간 「캐릭터 설정」(곧 arBossState가 mapSt로 채워 기록 피해는 없었음). → mapDet 난이도가 없으면 같은 보스 mapSt 난이도 사용.
- 전후 라이브(b426 → b427): w07 맵 난이도 10.32→1.40초, 상자 순간 「캐릭터 설정」 6개→0개. 맵·상자·닉 나머지 ±0.3초 흔들림(w03 상자 4.68→2.35는 흔들림), 해상도 전부 1366×768 ✅.
- 과거 OCR 1,421줄(b426→b427): 51줄 바뀜, 전부 카링(빛을 되찾은 사계·죽음을 두른 사계)·벨로나(솔라툼의 유산) 난이도 빈칸 → 이지. 다른 보스·난이도 0줄.
- 득템(화면 5fps 2배 확대 vs ARX.runRec): w03 백옥의 보스 반지 상자 ×1 → 기록 10.85초(공중 .83) ✅, w08 백옥 ×1 → 9.79초(.88) ✅, 나머지(w02·w04·w05·w06·w07·w09)는 결정·코어·EXP 등 일반만 → 기록 0 ✅. **w01 생명의 연마석 ×1 누락(미해결)**: 공중 그림이 가로 마름모·보라 테두리로 인벤토리 아이콘(g_life)과 달라 템플릿 점수 최고 .47~.51(기준 .70, OpenCV 크기 0.8~1.8·회전 전체도 .47). 줍기 로그 「생명의 연마석…」 줄은 파티 HP 창에 가려 반만 보임. 공중 그림 표본(여러 영상) 받아 공중 전용 템플릿 추가가 필요.
- 검사: `tests/test_b427_easy_tail.py`(새) 및 b426·b425·b423·b422·b420·b419·b418·b417·b415·b410·b409·b405(2)·b404·b403·b402·b401·b375·b328 직렬 통과.
- 사진: `/workspace/reward_report_1114/17_results_b427.png`, `18_items_screen_vs_rec.png`, `19_cause_kaling_easy.png`, `20_fix_b427.png`, `21_summary.png` (크롭 `items561/`).
- 인수인계: https://github.com/ggoolzip-wq/ggoolzip-wq.github.io/blob/main/HANDOFF.md
- 홈페이지: https://bossmaple.pages.dev/ , https://ggoolzip-wq.github.io/
