import base64, json, random, sys
from pathlib import Path
D=json.load(open('/workspace/reward_fix_b423/src/itemicons.json'))
B=Path('/workspace/maple_item_1129')
def f64(p): return base64.b64encode(open(p,'rb').read()).decode()
FB=f64(B/'fonts/Maplestory Bold.ttf'); FL=f64(B/'fonts/Maplestory Light.ttf')
def euri(n): return 'data:image/png;base64,'+f64(B/f'eicons/{n}.png')
LEAF='M50 2 L58 22 L70 13 L68 34 L89 26 L81 45 L97 50 L79 58 L85 73 L64 66 L57 81 L52 67 L53 98 L47 98 L48 67 L43 81 L36 66 L15 73 L21 58 L3 50 L19 45 L11 26 L32 34 L30 13 L42 22 Z'
def leaf(x,y,s,rot,col,op): return f'<svg class="lf" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;transform:rotate({rot}deg);opacity:{op}" viewBox="0 0 100 100"><path d="{LEAF}" fill="{col}" stroke="#8a3200" stroke-width="4" stroke-linejoin="round"/><path d="M50 30 L50 95" stroke="#a84300" stroke-width="3"/></svg>'
SPK='<svg viewBox="0 0 20 20"><path d="M10 0 Q11 9 20 10 Q11 11 10 20 Q9 11 0 10 Q9 9 10 0Z" fill="#fffbe0"/></svg>'
def spark(x,y,s,op): return f'<div class="spk" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;opacity:{op}">{SPK}</div>'
def stars(n=22,mx=25):
    out=''
    for line in (range(0,15),range(15,mx)):
        out+='<div class="sl">'
        for j,i in enumerate(line):
            if j and j%5==0: out+='<span class="gap"></span>'
            out+=f'<span class="{"on" if i<n else "off"}">★</span>'
        out+='</div>'
    return out
CLS=['pot','add','star','flame']

# 렙당2+12% 에디 후보 순위 (차액 작은 순, 같으면 같은 순위) : 이름 -> (순위, 렙당2 가격, 채용여부)
EDDY2={'언컨':(1,670,True),'마깃':(2,240,True),'거공':(3,310,True),'고근':(4,320,True),'몽벨':(5,330,True),'루컨':(6,330,False),'커포':(6,350,False)}
def rk(n):
    r,p,a=EDDY2[n]
    if a: return ''  # 채용 5개는 표시 없음. 예비는 6위부터 후보 1순위로
    return f'후보 {r-5}순위 (렙당2 {p:g}억)'
def rknote(nt):
    if not nt or not nt[0]: return ''
    return f'<div class="rkn rs">{nt[0]}</div>'
def card(it):
    icon,name,ab,grade_sub,rows,tot=it
    rh=''
    for i,(l,v,s,*nt) in enumerate(rows):
        none=' none' if v=='—' else ''
        rh+=f'<div class="row {CLS[i]}{none}"><span class="lab"><i></i>{l}</span><span class="val">{v}{f"<em>{s}</em>" if s else ""}</span></div>'+rknote(nt)
    return f'''<div class="tip"><div class="tin">
<div class="stars">{stars()}</div>
<div class="nm">{name} <span class="plus">(+22)</span></div>
<div class="gr">(레전드리 아이템) · <b>{ab}</b></div>
<div class="top"><div class="slot"><div class="glow"></div><img src="{icon}"><div class="lv">22★</div></div>
<div class="info"><div class="tag">잠재능력</div><div class="gs">{grade_sub}</div></div></div>
<div class="rows">{rh}</div>
<div class="tot"><img class="meso" src="{D['meso']}"><span>총합</span><b>{tot}</b></div>
{spark(-10,-10,26,.95)}{spark(None,None,0,0) if False else ''}</div></div>'''
def page(title,kicker,sub,items,cols,width,out,seed,H):
    random.seed(seed)
    deco=''
    for _ in range(22):
        deco+=leaf(random.randint(0,width-60),random.randint(0,H),random.randint(30,64),random.randint(0,360),random.choice(['#ff8a2a','#ffb03b','#f2652b','#ffcf4a']),round(random.uniform(.75,.95),2))
    for _ in range(60):
        deco+=spark(random.randint(0,width),random.randint(0,H),random.randint(8,22),round(random.uniform(.3,.9),2))
    cards=''.join(card(i) for i in items)
    html=f'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
@font-face{{font-family:MS;src:url(data:font/ttf;base64,{FB});font-weight:700}}
@font-face{{font-family:MS;src:url(data:font/ttf;base64,{FL});font-weight:300}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{width:{width}px;font-family:MS,'Noto Sans CJK KR',sans-serif;font-weight:300;color:#fff;overflow:hidden}}
.bg{{position:relative;padding:40px 54px 50px;overflow:hidden;
 background:radial-gradient(ellipse 60% 25% at 20% 8%,rgba(255,255,255,.35),transparent 70%),radial-gradient(ellipse 50% 20% at 85% 14%,rgba(255,255,255,.28),transparent 70%),
 linear-gradient(180deg,#56aef0 0%,#8fd0f6 22%,#6fb3e6 45%,#4a86c9 70%,#3a6aa8 100%)}}
.cloud{{position:absolute;border-radius:50%;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.95),rgba(255,255,255,.6) 55%,transparent 72%);filter:blur(2px)}}
.hills{{position:absolute;left:0;width:{width}px;bottom:0;height:420px}}
.lf{{position:absolute;pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.35))}}
.spk{{position:absolute;filter:drop-shadow(0 0 6px #fff6b0)}}
.spk svg{{width:100%;height:100%;display:block}}
.head{{position:relative;text-align:center;margin:6px 0 34px;z-index:3}}
.kick{{display:inline-block;font-weight:700;font-size:22px;letter-spacing:6px;color:#fff;padding:6px 26px;border-radius:30px;background:rgba(20,40,90,.55);border:2px solid rgba(255,255,255,.6);text-shadow:0 2px 0 #1b2c5c}}
.ribbon{{position:relative;display:inline-block;margin-top:16px;padding:18px 90px 22px;background:linear-gradient(180deg,#ff9b3d 0%,#f06a1f 50%,#c9450f 100%);border-radius:14px;
 box-shadow:inset 0 3px 0 rgba(255,255,255,.55),inset 0 -5px 0 rgba(120,30,0,.35),0 8px 0 #8a2c06,0 14px 30px rgba(0,0,0,.45);border:3px solid #ffe08a}}
.ribbon:before,.ribbon:after{{content:'';position:absolute;top:26px;width:80px;height:78px;background:linear-gradient(180deg,#e35a17,#a8380a);z-index:-1;border:3px solid #ffe08a}}
.ribbon:before{{left:-58px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,28% 50%)}}
.ribbon:after{{right:-58px;clip-path:polygon(0 0,100% 0,72% 50%,100% 100%,0 100%)}}
.ribbon h1{{font-weight:700;font-size:64px;color:#fff;letter-spacing:2px;
 text-shadow:0 3px 0 #7a2400,3px 0 0 #7a2400,-3px 0 0 #7a2400,0 -3px 0 #7a2400,2px 2px 0 #7a2400,-2px 2px 0 #7a2400,2px -2px 0 #7a2400,-2px -2px 0 #7a2400,0 7px 0 rgba(90,20,0,.6)}}
.ribbon .hl{{position:absolute;left:24px;right:24px;top:6px;height:22px;border-radius:10px;background:linear-gradient(180deg,rgba(255,255,255,.5),transparent)}}
.ribbon .ml{{position:absolute;top:50%;width:62px;height:62px;margin-top:-34px}}
.subt{{margin-top:22px;font-size:24px;font-weight:700;color:#fff;text-shadow:0 2px 0 #1b2c5c,0 0 10px rgba(0,0,0,.4)}}
.grid{{position:relative;z-index:3;display:flex;flex-wrap:wrap;justify-content:center;gap:34px 30px}}
.tip{{flex:0 0 calc((100% - {30*(cols-1)}px)/{cols});position:relative;border-radius:12px;padding:3px;
 background:linear-gradient(180deg,#e9edf5,#8d97ab 50%,#cfd5e2);box-shadow:0 12px 30px rgba(0,0,10,.55),0 0 0 2px rgba(10,14,30,.9)}}
.tin{{position:relative;height:100%;border-radius:9px;padding:16px 22px 20px;border:2px solid #0d1222;
 background:linear-gradient(180deg,rgba(40,52,84,.97) 0%,rgba(22,28,48,.97) 22%,rgba(16,20,36,.97) 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),inset 0 1px 0 rgba(255,255,255,.35)}}
.tin:before{{content:'';position:absolute;left:10px;right:10px;top:4px;height:40px;border-radius:8px;background:linear-gradient(180deg,rgba(255,255,255,.10),transparent);pointer-events:none}}
.tip>.tin>.spk{{z-index:5}}
.stars{{text-align:center;line-height:1.05}}
.sl{{font-size:19px;letter-spacing:.5px;white-space:nowrap}}
.sl .on{{color:#ffd400;text-shadow:0 0 4px rgba(255,200,0,.8),0 1px 0 #8a5a00}} .sl .off{{color:#4a5068}}
.gap{{display:inline-block;width:7px}}
.nm{{text-align:center;font-weight:700;font-size:31px;margin-top:10px;color:#fff;text-shadow:0 2px 0 #000}}
.plus{{color:#ffd84a}}
.gr{{text-align:center;font-size:19px;color:#b5c0d8;margin-top:4px}} .gr b{{color:#ffcc3d;font-weight:700}}
.top{{display:flex;align-items:center;gap:18px;margin:16px 0 12px;padding:12px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}}
.slot{{position:relative;width:104px;height:104px;flex:none;border-radius:8px;border:3px solid #48d969;
 background:linear-gradient(180deg,#f6f8fb,#cfd6e2);box-shadow:0 0 0 2px #0b3b17,0 0 18px rgba(72,217,105,.75),inset 0 0 10px rgba(72,217,105,.45);display:flex;align-items:center;justify-content:center;overflow:hidden}}
.slot .glow{{position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,rgba(130,255,160,.45),transparent 65%)}}
.slot img{{position:relative;width:84px;height:84px;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 2px 1px rgba(0,0,0,.35))}}
.slot .lv{{position:absolute;right:3px;bottom:1px;font-weight:700;font-size:15px;color:#ffd400;text-shadow:0 0 2px #000,0 1px 0 #000,1px 0 0 #000,-1px 0 0 #000}}
.tag{{display:inline-block;font-weight:700;font-size:18px;color:#0c2a14;background:linear-gradient(180deg,#9dff9f,#3fc75a);padding:3px 12px 2px;border-radius:6px;box-shadow:0 2px 0 #1d6a2e}}
.gs{{font-size:19px;color:#7dff9a;margin-top:8px;line-height:1.4;font-weight:700}}
.row{{display:flex;justify-content:space-between;align-items:center;padding:10px 4px;border-bottom:1px dashed rgba(255,255,255,.12);font-size:22px;white-space:nowrap}}
.lab{{display:flex;align-items:center;gap:10px;color:#dfe6f5}}
.lab i{{width:14px;height:14px;border-radius:4px;transform:rotate(45deg);display:inline-block;flex:none;box-shadow:inset 0 2px 0 rgba(255,255,255,.6),0 0 6px currentColor}}
.pot .lab i{{background:#4be070;color:#4be070}} .add .lab i{{background:#34d4cc;color:#34d4cc}} .star .lab i{{background:#ffd400;color:#ffd400}} .flame .lab i{{background:#5aa2ff;color:#5aa2ff}}
.pot .lab{{color:#c9ffd4}} .star .lab{{color:#fff2b0}} .flame .lab{{color:#cfe2ff}} .add .lab{{color:#c4fbf7}}
.val{{font-weight:700;color:#fff;text-shadow:0 1px 0 #000}}
.val em{{font-style:normal;font-weight:700;color:#9fc0ff;margin-left:7px;font-size:19px}}
.rkn{{margin:-3px 0 5px 24px;font-size:19px;font-weight:700;letter-spacing:0}} .rkn.ad{{color:#ffe680}} .rkn.rs{{color:#9fb0d4}}
.none .val{{color:#5b6684}} .none .lab{{opacity:.55}}
.tot{{position:relative;margin-top:16px;display:flex;align-items:center;gap:12px;padding:10px 18px 10px 12px;border-radius:12px;
 background:linear-gradient(180deg,#5a3d0c,#2e1f06);border:2px solid #f3c64a;box-shadow:inset 0 2px 0 rgba(255,230,150,.45),0 0 16px rgba(255,190,40,.35)}}
.tot .meso{{width:40px;height:40px;image-rendering:pixelated;filter:drop-shadow(0 0 6px rgba(255,210,60,.8))}}
.tot span{{font-weight:700;font-size:24px;color:#ffe9a8;letter-spacing:3px}}
.tot b{{margin-left:auto;font-weight:700;font-size:42px;background:linear-gradient(180deg,#fffbe0 0%,#ffe07a 40%,#f6a91c 75%,#d98410 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #3a2200) drop-shadow(0 0 8px rgba(255,200,60,.45))}}
.foot{{position:relative;z-index:3;margin:34px auto 0;width:fit-content;padding:14px 34px;border-radius:14px;background:rgba(14,20,44,.82);border:2px solid rgba(255,255,255,.45);box-shadow:0 8px 20px rgba(0,0,0,.4);text-align:center}}
.lg{{display:flex;gap:28px;font-size:20px;font-weight:700}}
.lg span{{display:flex;align-items:center;gap:8px}}
.lg i{{width:13px;height:13px;border-radius:3px;transform:rotate(45deg);display:inline-block}}
.unit{{margin-top:8px;font-size:18px;color:#b8c3dc}}
</style></head><body><div class="bg">
<div class="cloud" style="left:-80px;top:40px;width:420px;height:140px"></div><div class="cloud" style="left:{width-380}px;top:90px;width:460px;height:150px"></div>
<div class="cloud" style="left:{width//2-700}px;top:250px;width:300px;height:90px;opacity:.6"></div><div class="cloud" style="left:{width//2+420}px;top:300px;width:280px;height:80px;opacity:.5"></div>
<svg class="hills" viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 95 Q120 40 250 90 T520 80 T800 70 T1000 90 V200 H0Z" fill="#2f6f4a" opacity=".85"/><path d="M0 130 Q150 95 300 125 T620 118 T1000 115 V200 H0Z" fill="#3d9b4a"/><path d="M0 130 Q150 95 300 125 T620 118 T1000 115" fill="none" stroke="#8be36b" stroke-width="3"/><path d="M0 165 Q200 145 420 160 T1000 155 V200 H0Z" fill="#7a4a24"/><path d="M0 165 Q200 145 420 160 T1000 155" fill="none" stroke="#4f9a3a" stroke-width="5"/></svg>
{deco}
<div class="head"><div class="kick">{kicker}</div><br>
<div class="ribbon"><div class="hl"></div>
<svg class="ml" style="left:16px" viewBox="0 0 100 100"><path d="{LEAF}" fill="#ffd24a" stroke="#7a2400" stroke-width="5" stroke-linejoin="round"/></svg>
<h1>{title}</h1>
<svg class="ml" style="right:16px" viewBox="0 0 100 100"><path d="{LEAF}" fill="#ffd24a" stroke="#7a2400" stroke-width="5" stroke-linejoin="round"/></svg></div>
<div class="subt">{sub}</div></div>
<div class="grid">{cards}</div>
<div class="foot"><div class="lg"><span><i style="background:#4be070"></i>윗잠 전승</span><span><i style="background:#34d4cc"></i>에디셔널</span><span><i style="background:#ffd400"></i>22성 스타포스</span><span><i style="background:#5aa2ff"></i>추가옵션 전승</span></div>
<div class="unit">금액 단위: 메소 · 총합 = 표시된 항목 합계</div></div>
</div></body></html>'''
    (B/(out+'.html')).write_text(html)

def ic(k): return D[k]
CH=[
(ic('lcm'),'루즈 컨트롤 머신 마크','루컨','윗잠 33% · 에디 18%↑',[('33% 전승','130억','+ 48.5억'),('18%↑ 에디','330억','',rk('루컨')),('22성','130억',''),('160급 추옵 전승','50억','+ 23.0억')],'711.5억'),
(ic('eye'),'마력이 깃든 안대','마깃','윗잠 33% · 에디 렙당2+12%',[('33% 전승','148억','+ 48.5억'),('렙당2+12% 에디','240억','',rk('마깃')),('22성','178.7억',''),('160급 추옵 전승','70억','+ 23.0억')],'708.2억'),
(ic('belt'),'몽환의 벨트','몽벨','윗잠 33% · 에디 렙당2+12%',[('33% 전승','170억','+ 48.5억'),('렙당2+12% 에디','330억','',rk('몽벨')),('22성','311.1억',''),('190급 추옵 전승','185억','+ 23.0억')],'1,067.6억'),
(ic('terror'),'거대한 공포','거공','윗잠 33% · 에디 렙당2+12%',[('33% 전승','162억','+ 48.5억'),('렙당2+12% 에디','310억','',rk('거공')),('22성','313.2억',''),('추옵','—','')],'833.7억'),
(ic('sos'),'고통의 근원','고근','윗잠 33% · 에디 렙당2+12%',[('33% 전승','172억','+ 48.5억'),('렙당2+12% 에디','320억','',rk('고근')),('22성','254.5억',''),('160급 추옵 전승','80억','+ 23.0억')],'898억'),
(ic('cfe'),'커맨더 포스 이어링','커포','윗잠 33% · 에디 18%↑',[('33% 전승','177억','+ 48.5억'),('18%↑ 에디','350억','',rk('커포')),('22성','202.2억',''),('190급 추옵 전승','130억','+ 23.0억')],'930.7억'),
]
ET=[
(euri('Knight_Helm'),'에테르넬 모자','모자','윗잠 4초+힘10%<br>에디 1초+힘12↑',[('4초 + 힘10% 전승','565억','+ 48.5억'),('1초 + 힘12↑ 에디','500억',''),('22성','304.5억',''),('206급 추옵 전승','60억','+ 23.0억')],'1,501억'),
(euri('Gloves'),'에테르넬 장갑','장갑','윗잠 크크힘<br>에디 크힘13↑',[('크크힘 전승','370억','+ 48.5억'),('크힘13↑ 에디','800억',''),('22성','332.6억',''),('206급 추옵 전승','140억','+ 23.0억')],'1,714.1억'),
(euri('Knight_Armor'),'에테르넬 상의','상의','윗잠 36%<br>에디 20%↑',[('36% 전승','255억','+ 48.5억'),('20%↑ 에디','550억',''),('22성','304.5억',''),('206급 추옵 전승','60억','+ 23.0억')],'1,241억'),
(euri('Knight_Pants'),'에테르넬 하의','하의','윗잠 36%<br>에디 20%↑',[('36% 전승','190억','+ 48.5억'),('20%↑ 에디','460억',''),('22성','304.5억',''),('206급 추옵 전승','60억','+ 23.0억')],'1,086억'),
(euri('Shoes'),'에테르넬 신발','신발','윗잠 36%<br>에디 20%↑',[('36% 전승','253억','+ 48.5억'),('20%↑ 에디','600억',''),('22성','332.6억',''),('206급 추옵 전승','140억','+ 23.0억')],'1,397.1억'),
(euri('Cape'),'에테르넬 망토','망토','윗잠 36%<br>에디 20%↑',[('36% 전승','200억','+ 48.5억'),('20%↑ 에디','600억',''),('22성','332.6억',''),('206급 추옵 전승','145억','+ 23.0억')],'1,349.1억'),
(euri('Shoulder'),'에테르넬 견장','견장','윗잠 36%<br>에디 20%↑',[('36% 전승','175억','+ 48.5억'),('20%↑ 에디','550억',''),('22성','304.5억',''),('추옵','—','')],'1,078억'),
]
for i in range(len(CH)): CH[i]=(CH[i][0],CH[i][1],CH[i][2],CH[i][3].replace(' · ','<br>'),CH[i][4],CH[i][5])
page('칠흑 장비 강화 비용','MAPLESTORY · 칠흑 세트','22성 · 레전드리 윗잠·에디 · 추옵 전승',CH,3,2000,'item_costs_v2',7,1640)
page('에테르넬 장비 강화 비용','MAPLESTORY · 에테르넬 세트','22성 · 레전드리 윗잠·에디 · 추옵 전승',ET,4,2200,'eternal_costs_v2',11,1640)
