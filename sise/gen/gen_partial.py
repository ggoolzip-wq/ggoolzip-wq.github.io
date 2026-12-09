import re, json
from pathlib import Path
v2=open('/workspace/maple_item_1129/gen_v2.py').read()
exec('\n'.join(l for l in v2.splitlines() if not l.startswith('page(')))
def fmt(x):
    s=f"{x:,.1f}"; s=s[:-2] if s.endswith('.0') else s
    return s+'억'
# name, icon, top(a,b), add, addmax, flame(a,b) or None, s18, toplabel, addlabel, flamelabel
CHD=[
('루즈 컨트롤 머신 마크','루컨',D['lcm'],(130,48.5),330,False,(50,23.0),13.3,'33% 전승','18%↑ 에디','160급 추옵'),
('마력이 깃든 안대','마깃',D['eye'],(148,48.5),240,False,(70,23.0),19.1,'33% 전승','렙당2+12% 에디','160급 추옵'),
('몽환의 벨트','몽벨',D['belt'],(170,48.5),330,False,(185,23.0),32.2,'33% 전승','렙당2+12% 에디','190급 추옵'),
('거대한 공포','거공',D['terror'],(162,48.5),310,False,None,32.4,'33% 전승','렙당2+12% 에디',''),
('고통의 근원','고근',D['sos'],(172,48.5),320,False,(80,23.0),28,'33% 전승','렙당2+12% 에디','160급 추옵'),
('커맨더 포스 이어링','커포',D['cfe'],(177,48.5),350,False,(130,23.0),20.4,'33% 전승','18%↑ 에디','190급 추옵'),
]
ETD=[
('에테르넬 모자','모자',euri('Knight_Helm'),(565,48.5),500,False,(60,23.0),30.1,'4초+힘10% 전승','1초+힘12↑ 에디','206급 추옵'),
('에테르넬 장갑','장갑',euri('Gloves'),(370,48.5),800,False,(140,23.0),33.3,'크크힘 전승','크힘13↑ 에디','206급 추옵'),
('에테르넬 상의','상의',euri('Knight_Armor'),(255,48.5),550,False,(60,23.0),30.1,'36% 전승','20%↑ 에디','206급 추옵'),
('에테르넬 하의','하의',euri('Knight_Pants'),(190,48.5),460,False,(60,23.0),30.1,'36% 전승','20%↑ 에디','206급 추옵'),
('에테르넬 신발','신발',euri('Shoes'),(253,48.5),600,False,(140,23.0),33.3,'36% 전승','20%↑ 에디','206급 추옵'),
('에테르넬 망토','망토',euri('Cape'),(200,48.5),600,False,(145,23.0),33.3,'36% 전승','20%↑ 에디','206급 추옵'),
('에테르넬 견장','견장',euri('Shoulder'),(175,48.5),550,False,None,30.1,'36% 전승','20%↑ 에디',''),
]
RES=[]
def rows(data):
    out=''
    for name,ab,icon,top,add,mx,fl,s18,tl,al,fll in data:
        T=round(top[0]+top[1],1); F=round(fl[0]+fl[1],1) if fl else None
        v1=round(T+add,1); v2=round(v1+F,1) if F is not None else None
        v3=round(v1+s18,1); v4=round(v1+F+s18,1) if F is not None else None
        RES.append((ab,v1,v2,v3,v4))
        comp=f'<span class="c pot">윗잠 {fmt(T)}</span><span class="c add">{"렙당2+12% 에디 " if "렙당2" in al else "에디 "}{fmt(add)}</span>'+(f'<span class="c rkc rs">{rk(ab)}</span>' if (ab in EDDY2 and rk(ab)) else '')+(f'<span class="c flame">추옵 {fmt(F)}</span>' if F is not None else '<span class="c flame none">추옵 정보 없음</span>')+f'<span class="c star">18성 {fmt(s18)}</span>'
        def cell(v,cls=''): return f'<td class="v {cls}"><span class="g">{fmt(v)}</span></td>' if v is not None else f'<td class="v na {cls}"><span>—</span><small>추옵 정보 없음</small></td>'
        out+=f'''<tr><td class="it"><div class="slot2"><img src="{icon}"></div><div class="nmw"><div class="n1">{ab} <small>{name}</small></div><div class="cp">{comp}</div></div></td>
{cell(v1)}{cell(v2)}{cell(v3)}{cell(v4,'best')}</tr>'''
    return out
def section(title,data):
    return f'''<div class="win"><div class="wt"><span>{title}</span></div><table>
<thead><tr><th class="ih">아이템 · 구성 가격</th><th><b>①</b> 윗잠 + 에디</th><th><b>②</b> 윗잠 + 에디<br>+ 추옵</th><th><b>③</b> 윗잠 + 에디<br>+ 18성</th><th class="best"><b>④</b> 윗잠 + 에디<br>+ 추옵 + 18성</th></tr></thead>
<tbody>{rows(data)}</tbody></table></div>'''
body=section('칠흑 장신구',CHD)+section('에테르넬 방어구',ETD)
page('부분완작 아이템 구매 가격','메이플스토리 · 부분완작 가이드','윗잠 · 에디 · 추옵 · 18성 조합별 구매 가격',[],4,2200,'partial_costs_v2',61,2300)
p=B/'partial_costs_v2.html'; h=p.read_text()
css='''.c.rkc.ad{color:#ffe680;background:rgba(255,230,128,.12)}.c.rkc.rs{color:#9fb0d4;font-weight:300}
.win{position:relative;z-index:3;margin:0 auto 34px;border-radius:14px;padding:3px;background:linear-gradient(180deg,#e9edf5,#8d97ab 50%,#cfd5e2);box-shadow:0 12px 30px rgba(0,0,10,.55),0 0 0 2px rgba(10,14,30,.9)}
.win>table,.win>.wt{position:relative}
.win table{width:100%;border-collapse:separate;border-spacing:0;background:linear-gradient(180deg,rgba(30,40,68,.97),rgba(16,20,36,.97));border-radius:0 0 11px 11px;border:2px solid #0d1222;border-top:none}
.wt{border-radius:11px 11px 0 0;border:2px solid #0d1222;border-bottom:none;padding:12px 24px;background:linear-gradient(180deg,#ff9b3d,#e05f18);box-shadow:inset 0 2px 0 rgba(255,255,255,.5)}
.wt span{font-weight:700;font-size:30px;color:#fff;text-shadow:0 2px 0 #7a2400,2px 0 0 #7a2400,-2px 0 0 #7a2400,0 -2px 0 #7a2400}
th{font-weight:700;font-size:21px;color:#cfd8ee;padding:14px 10px;text-align:center;border-bottom:2px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04);line-height:1.3}
th b{color:#ffd84a;margin-right:4px} th.ih{text-align:left;padding-left:26px;width:46%}
th.best{color:#ffe9a8;background:rgba(243,198,74,.22)}
td{border-bottom:1px dashed rgba(255,255,255,.12);padding:12px 10px}
tr:last-child td{border-bottom:none}
.it{display:flex;align-items:center;gap:18px;padding-left:22px}
.slot2{width:74px;height:74px;flex:none;border-radius:8px;border:3px solid #48d969;background:linear-gradient(180deg,#f6f8fb,#cfd6e2);box-shadow:0 0 0 2px #0b3b17,0 0 12px rgba(72,217,105,.6);display:flex;align-items:center;justify-content:center}
.slot2 img{width:58px;height:58px;object-fit:contain;image-rendering:pixelated}
.n1{font-weight:700;font-size:28px;color:#fff;text-shadow:0 2px 0 #000}.n1 small{font-size:18px;color:#9fb0d4;font-weight:300;margin-left:6px}
.cp{margin-top:6px;display:flex;flex-wrap:wrap;gap:6px 12px;font-size:17px}
.c{padding:2px 9px;border-radius:6px;background:rgba(255,255,255,.06);white-space:nowrap}
.c.pot{color:#9dffb4}.c.add{color:#8ef5ee}.c.flame{color:#a9c9ff}.c.star{color:#ffe680}.c.none{color:#6d7894}
td.v{text-align:center;font-weight:700;font-size:28px;color:#fff;text-shadow:0 1px 0 #000;white-space:nowrap}
td.best{background:rgba(243,198,74,.12)}
td.best .g{font-size:31px;color:#ffd447;text-shadow:0 2px 0 #5a3500,1px 0 0 #5a3500,-1px 0 0 #5a3500,0 0 10px rgba(255,200,60,.55)}
td.na span{display:block;color:#5b6684;font-size:26px}td.na small{display:block;font-size:15px;color:#6d7894;font-weight:300}
.foot .lg{gap:22px}
.date{display:inline-block;margin:0 0 10px;font-weight:700;font-size:20px;color:#5a3300;padding:5px 20px 4px;border-radius:20px;background:linear-gradient(180deg,#fff3b8,#ffd25a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,0,.3)}
'''
h=h.replace('</style>',css+'</style>',1)
h=re.sub(r'<div class="grid">\s*</div>',lambda m:'<div class="tables">'+body+'</div>',h,count=1)
h=h.replace('<div class="kick">','<div class="date">✦ 2026.12.06 기준 ✦</div><br><div class="kick">',1)
h=re.sub(r'<div class="lg">.*?</div>','<div class="lg"><span><i style="background:#4be070"></i>윗잠 = 전승 두 금액 합</span><span><i style="background:#34d4cc"></i>에디 (렙당2+12% 에디 = 후보 채용)</span><span><i style="background:#5aa2ff"></i>추옵 = 전승 두 금액 합</span><span><i style="background:#ffd400"></i>18성</span></div>',h,count=1,flags=re.S)
h=h.replace('금액 단위: 메소 · 총합 = 표시된 항목 합계','금액 단위: 메소(억) · ④ 금색 = 네 가지 모두 된 가격 · 거공·견장은 추옵 정보 없음')
p.write_text(h)
json.dump(RES,open(B/'partial_results.json','w'),ensure_ascii=False)
for r in RES: print(r)
