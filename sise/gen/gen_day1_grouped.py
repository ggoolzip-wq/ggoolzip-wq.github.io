import re
from pathlib import Path
v2=open('/workspace/maple_item_1129/gen_v2.py').read()
exec('\n'.join(l for l in v2.splitlines() if not l.startswith('page(')))
def auri(n): return 'data:image/png;base64,'+f64(B/f'aicons/{n}.png')
def fmt(x):
    s=f"{x:,.1f}"; s=s[:-2] if s.endswith('.0') else s
    return s+'억'
# 계산
chaos_top={'루컨':130.0+48.5,'마깃':148.0+48.5,'몽벨':170.0+48.5,'거공':162.0+48.5,'고근':172.0+48.5,'커포':177.0+48.5}
chaos_p4={'루컨': 594.8, '마깃': 548.6, '몽벨': 788.7, '거공': 552.9, '고근': 671.5, '커포': 748.9}  # 거공은 ③(추옵 정보 없음)
C_MIN=round(sum(chaos_top.values()),1); C_MAX=round(sum(chaos_p4.values()),1)
LINES=[ # name, min, max, basis
('보조 (공21 보30 / 공21)',300,300,'보조·장신구 표 아델 보조 총합'),
('마도서 (169급 추옵)',135,135,'보조·장신구 표 마도서 총합'),
('드메 셋팅 8종',340,340,'챌섭 드메셋팅 가격 합계'),
('미트라 (공33 / 공21)',900,900,'원모님 제공 가격 900억'),
('에테 모자',1113.5,1501,'최소 부분완작 ① 윗잠+에디 · 최대 조립식 22성 총합'),
('칠흑 6종',C_MIN,C_MAX,'최소 6종 윗잠 33% 전승만 · 최대 부분완작 ④(거공 ③)'),
('창세의 뱃지',0,160,'최소 미구매(월초 시세) · 최대 160억 상한'),
]
MIN=round(sum(l[1] for l in LINES),1); MAX=round(sum(l[2] for l in LINES),1)
print('CHAOS',C_MIN,C_MAX,'TOTAL',MIN,MAX)
TODO=[
(auri('Noble_Bladebinder'),'보조','바로 <b>공21 보30 / 공21</b> 찾아서 구매','300억'),
(auri('Cursed_Red_Spellbook'),'마도서','바로 <b>169급 추옵</b> 찾아서 구매','150억'),
(auri('Daybreak_Pendant'),'드메 셋팅','바로 구매 (챌섭 드메셋팅 8종)','339억'),
(auri('Mitras_Rage_Warrior'),'미트라','가횟 상관없이 <b>공33 / 공21</b> 먼저 구매<br>→ 나중에 본섭 리프 후 <b>에공삼 미트라</b> 구매 · <span class="warn">에공삼 미트라는 가횟 필수 확인</span>','900억'),
(euri('Knight_Helm'),'에테 모자','빠르게 만들면 좋음<br>조립식을 <b>완작 · 부분완작</b> 가격과 비교해 구매','1,303억 ~ 1,734.3억'),
(D['lcm'],'칠흑','<b>완작 · 부분완작</b> 가격 확인 → 조립식과 비교<br>메리트 없으면 일단 <b>윗잠 33%</b> 구매 후 조립','1,323억 ~ 3,905.4억'),
(D['genesis'],'창세의 뱃지','<b>160억보다 낮으면</b> 구매<br>아니면 <b>월초</b> 시세 확인 후 구매','0 ~ 160억'),
((auri('Master_Abandon'),auri('MLPlus_Pair')),'마라벨','<b>마라벨</b> · <b>마스터라벨 플러스</b> 구매',''),
((auri('Challengers_EXP_Pass'),auri('Challengers_Premium_Pass')),'패스류','각종 <b>패스류</b> 구매',''),
((auri('Boutique_Action_Title'),),'부티크 액션 칭호','부티크가 출시됐다면 <b>부티크 액션 칭호</b> 구매',''),
(auri('Meso_NoMark'),'메소 제한 사냥','<b>메소 제한</b> 사냥',''),
((auri('Pring_LunaDream'),auri('Pring_Sugar')),'D라벨 펫','<b>D라벨 펫 2마리</b>와 <b>D라벨 펫장비</b> 구매',''),
((auri('Petit_Blood_LunaPetit'),auri('Luna_Crystal_Key')),'자석펫','<b>관세가 없어지기</b>를 기다렸다가 구매<br>그 다음 <b>자석펫 펫장비</b>와 <b>루나 크리스탈 키</b> 시세를 비교해서 구매',''),
]
items=''; IH={}
for i,(ic,t,d,pr) in enumerate(TODO,1):
    ics=ic if isinstance(ic,tuple) else (ic,)
    icon='<div class="ics">'+''.join(f'<div class="slot2"><img src="{x}"></div>' for x in ics)+'</div>'
    items+=f'''<div class="td"><div class="cb"></div><div class="no">{i}</div>{icon}
<div class="tx"><div class="tt">{t}</div><div class="dd">{d}</div></div></div>'''
    IH[i]=(len(ics),f'''<div class="td"><div class="cb"></div><div class="no">{i}</div>{icon}
<div class="tx"><div class="tt">{t}</div><div class="dd">{d}</div></div></div>''')
rows=''.join(f'<tr><td class="l">{n}</td><td>{fmt(a)}</td><td>{fmt(b)}</td><td class="bs">{bs}</td></tr>' for n,a,b,bs in LINES)
calc=f'''<div class="win"><div class="wt"><span>첫날 예상 소모 메소 계산</span></div><div class="wb">
<table class="ct"><thead><tr><th class="l">항목</th><th>최소</th><th>최대</th><th class="bs">기준 (지금까지 받은 가격 자료)</th></tr></thead><tbody>{rows}
<tr class="sum"><td class="l">합계</td><td>{fmt(MIN)}</td><td>{fmt(MAX)}</td><td class="bs">검산 완료</td></tr></tbody></table>
<div class="ex"><b>제외</b> · 에공삼 미트라 1,548.5억(본섭 리프 후 추가 비용이라 첫날 제외) · 칠흑 윗잠만 산 경우 이후 조립 비용(에디·추옵·스타포스)은 첫날 이후로 봄</div></div></div>'''
GROUPS=[[('바로 구매',[1,2,3,4]),('시세 비교 후 구매',[5,6,7])],
 [('캐시 아이템',[8,9,10]),('펫',[12,13]),('사냥',[11])]]
def gwin(name,ids):
    n=max(IH[i][0] for i in ids); wpx=78*n+12*(n-1)
    inner=''.join(IH[i][1] for i in ids).replace('<div class="ics">',f'<div class="ics" style="width:{wpx}px">')
    return f'<div class="win g"><div class="wt"><span>{name}</span><em>{len(ids)}</em></div><div class="wb list">{inner}</div></div>'
body='<div class="cols">'+''.join('<div class="col">'+''.join(gwin(n,ids) for n,ids in col)+'</div>' for col in GROUPS)+'</div>' 
page('챌섭 첫날 할 일','메이플스토리 · 챌린저스 서버','첫날 구매 순서 체크리스트',[],4,2400,'day1_todo_grouped_v2',71,2000)
p=B/'day1_todo_grouped_v2.html'; h=p.read_text()
css='''.win{position:relative;z-index:3;margin:0 auto 30px;border-radius:14px;padding:3px;background:linear-gradient(180deg,#e9edf5,#8d97ab 50%,#cfd5e2);box-shadow:0 12px 30px rgba(0,0,10,.55),0 0 0 2px rgba(10,14,30,.9)}
.wt{border-radius:11px 11px 0 0;border:2px solid #0d1222;border-bottom:none;padding:12px 24px;background:linear-gradient(180deg,#ff9b3d,#e05f18);box-shadow:inset 0 2px 0 rgba(255,255,255,.5)}
.wt span{font-weight:700;font-size:30px;color:#fff;text-shadow:0 2px 0 #7a2400,2px 0 0 #7a2400,-2px 0 0 #7a2400,0 -2px 0 #7a2400}
.wb{border-radius:0 0 11px 11px;border:2px solid #0d1222;border-top:none;background:linear-gradient(180deg,rgba(30,40,68,.97),rgba(16,20,36,.97));padding:10px 26px 18px}
.td{display:flex;align-items:center;gap:18px;padding:16px 4px;border-bottom:1px dashed rgba(255,255,255,.13)}
.td:last-child{border-bottom:none}
.cb{width:34px;height:34px;flex:none;border-radius:7px;border:3px solid #ffd84a;background:rgba(255,255,255,.06);box-shadow:0 0 8px rgba(255,216,74,.4)}
.no{width:44px;height:44px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:24px;color:#5a3300;background:linear-gradient(180deg,#fff3b8,#ffc93a);box-shadow:0 3px 0 #b97a12}
.ics{width:170px;flex:none;display:flex;gap:12px}
.slot2{width:78px;height:78px;flex:none;border-radius:8px;border:3px solid #48d969;background:linear-gradient(180deg,#f6f8fb,#cfd6e2);box-shadow:0 0 0 2px #0b3b17,0 0 12px rgba(72,217,105,.6);display:flex;align-items:center;justify-content:center}
.slot2.sym{border-color:#f3c64a;background:linear-gradient(180deg,#fff7d6,#ffd36a);box-shadow:0 0 0 2px #6a4300,0 0 12px rgba(255,200,60,.6)}
.slot2.sym span{font-weight:700;font-size:21px;color:#6a3300;text-align:center;line-height:1.1;letter-spacing:-.5px}
.slot2 img{width:62px;height:62px;object-fit:contain;image-rendering:pixelated}
.tx{flex:1;min-width:0}.tt{font-weight:700;font-size:30px;color:#fff;text-shadow:0 2px 0 #000}
.dd{margin-top:6px;font-size:22px;color:#dfe6f5;line-height:1.45}.dd b{color:#7dff9a;font-weight:700}.dd .warn{color:#ff8a6a;font-weight:700}
.pr{flex:none;min-width:250px;text-align:right;font-weight:700;font-size:28px;color:#ffd447;text-shadow:0 2px 0 #5a3500,0 0 10px rgba(255,200,60,.45);white-space:nowrap}
.pr small{display:block;font-size:16px;color:#b8c3dc;font-weight:300;text-shadow:none}
.pr.na{color:#8e9bbb;text-shadow:none;font-size:22px}
.ct{width:100%;border-collapse:collapse;margin-top:6px}
.ct th{font-weight:700;font-size:20px;color:#cfd8ee;padding:10px;border-bottom:2px solid rgba(255,255,255,.18);text-align:right}
.ct td{font-size:23px;font-weight:700;color:#fff;padding:10px;border-bottom:1px dashed rgba(255,255,255,.12);text-align:right;white-space:nowrap}
.ct .l{text-align:left}.ct .bs{text-align:left;font-size:17px;font-weight:300;color:#aab6d0;white-space:normal;padding-left:28px}
.ct th.bs{font-size:18px}
.ct tr.sum td{color:#ffd447;font-size:27px;border-bottom:none;border-top:2px solid rgba(243,198,74,.6);text-shadow:0 2px 0 #5a3500}
.ct tr.sum td.bs{color:#7dff9a;font-size:17px;text-shadow:none}
.ex{margin-top:12px;font-size:18px;color:#c3cce0;line-height:1.5;padding:10px 14px;border-radius:8px;background:rgba(255,255,255,.05)}.ex b{color:#ff9d6a}
.cols{position:relative;z-index:3;display:flex;gap:30px;align-items:flex-start}
.cols{align-items:stretch!important}
.col{flex:1 1 0;min-width:0;display:flex;flex-direction:column}
.col .win:last-child{flex:1;display:flex;flex-direction:column}.col .win:last-child .wb{flex:1}
.col .win{width:100%;margin:0 0 30px}
.win.g .wt{display:flex;align-items:center;gap:12px}
.win.g .wt em{font-style:normal;font-weight:700;font-size:20px;color:#7a2400;background:#fff1c2;border-radius:14px;padding:2px 12px;box-shadow:0 2px 0 #b5520f}
.grand{position:relative;z-index:3;margin:10px auto 0;width:1500px;display:flex;align-items:center;gap:18px;padding:16px 30px;border-radius:16px;background:linear-gradient(180deg,#5a3d0c,#2e1f06);border:3px solid #f3c64a;box-shadow:inset 0 2px 0 rgba(255,230,150,.45),0 0 24px rgba(255,190,40,.45),0 10px 24px rgba(0,0,0,.45)}
.grand img{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(0 0 8px rgba(255,210,60,.8))}
.grand .gt{display:flex;flex-direction:column}.grand .gt span{font-weight:700;font-size:30px;color:#ffe9a8;letter-spacing:2px}.grand .gt small{font-size:17px;color:#d9c38a;margin-top:4px}
.grand b{margin-left:auto;font-weight:700;font-size:50px;color:#ffd447;text-shadow:0 3px 0 #3a2200,0 0 12px rgba(255,200,60,.5);white-space:nowrap}
.date{display:inline-block;margin:0 0 10px;font-weight:700;font-size:20px;color:#5a3300;padding:5px 20px 4px;border-radius:20px;background:linear-gradient(180deg,#fff3b8,#ffd25a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,0,.3)}
'''
h=h.replace('</style>',css+'</style>',1)
h=re.sub(r'<div class="grid">\s*</div>',lambda m:body,h,count=1)
h=h.replace('<div class="kick">','<div class="date">✦ 2026.12.06 기준 ✦</div><br><div class="kick">',1)
EXTRA=130+89+170.2  # 마라벨 + 부티크 액션 칭호 + 펫(자석펫+D라벨)
G_MIN=round(MIN+EXTRA,1); G_MAX=round(MAX+EXTRA,1); print('EXTRA',EXTRA,'GRAND',G_MIN,G_MAX)
grand=f'<div class="grand"><img src="{D["meso"]}"><div class="gt"><span>첫날 예상 소모 메소</span><small>약 {G_MIN/10000:.2f}조 ~ {G_MAX/10000:.2f}조</small></div><b>약 {G_MIN:,.0f}억 ~ {G_MAX:,.0f}억</b></div>'
h=re.sub(r'<div class="foot">.*?</div>\s*</div>',lambda m:grand,h,count=1,flags=re.S)
p.write_text(h)
