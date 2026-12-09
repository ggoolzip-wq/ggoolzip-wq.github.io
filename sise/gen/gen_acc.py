from pathlib import Path
src=open('/workspace/maple_item_1129/gen_v2.py').read().split("def ic(k)")[0]
exec(src)
def auri(n): return 'data:image/png;base64,'+f64(B/f'aicons/{n}.png')
def stars2(base,top,mx=25):
    out=''
    for line in (range(0,15),range(15,mx)):
        out+='<div class="sl">'
        for j,i in enumerate(line):
            if j and j%5==0: out+='<span class="gap"></span>'
            c='on' if i<base else ('up' if i<top else 'off')
            out+=f'<span class="{c}">★</span>'
        out+='</div>'
    return out
def card(it):
    icon,ab,full,tag,spec,stars,rows,tots,plus=it
    st=stars2(*stars) if stars else '<div class="nostar">✦ 스타포스 없음 ✦</div>'
    rh=''
    for c,l,v,s,*nt in rows:
        rh+=f'<div class="row {c}"><span class="lab"><i></i>{l}</span>'+(f'<span class="val">{v}{f"<em>{s}</em>" if s else ""}</span>' if v else '<span class="chk">✔</span>')+'</div>'+rknote(nt)
    th=''
    for i,(l,v) in enumerate(tots):
        big=' big' if len(tots)==1 else ''
        th+=f'<div class="trow{big}">{f"<img class=meso src={D[chr(109)+chr(101)+chr(115)+chr(111)]}>" if i==0 else "<span class=msp></span>"}<span>{l}</span><b>{v}</b></div>'
    return f'''<div class="tip"><div class="tin">
<div class="stars">{st}</div>
<div class="nm">{ab}{f' <span class="plus">{plus}</span>' if plus else ''}</div>
<div class="gr">{full}</div>
<div class="top"><div class="slot"><div class="glow"></div><img src="{icon}">{f'<div class="lv">{stars[0]}★</div>' if stars else ''}</div>
<div class="info"><div class="tag">{tag}</div><div class="gs">{spec}</div></div></div>
<div class="rows">{rh}</div>
<div class="tot">{th}</div>
{spark(-10,-10,26,.95)}</div></div>'''
# 언컨: 렙당2+12% 5개에 채용되면 완작만, 미채용이면 완제만 표시 (둘 다 적지 않음)
UNC_WANJE=800
def _fmt_eok(x):
    t=f"{x:,.1f}"; t=t[:-2] if t.endswith('.0') else t
    return t+'억'
def unc_card():
    adopted=bool(EDDY2.get('언컨',(0,0,False))[2])
    icon=auri('Total_Control')
    if adopted:
        price=EDDY2['언컨'][1]
        return (icon,'언컨','컴플리트 언더컨트롤 · 완작 구매','잠재능력','윗잠 33%<br>에디 렙당2+12%',None,
         [('pot','33%','',''),('add','완작 (렙당2+12% 에디)',_fmt_eok(price),'')],[('총합',_fmt_eok(price))],'')
    return (icon,'언컨','컴플리트 언더컨트롤 · 완제 구매','잠재능력','윗잠 33%<br>에디 18%↑',None,
     [('pot','완제',_fmt_eok(UNC_WANJE),'')],[('총합',_fmt_eok(UNC_WANJE))],'')
AC=[
(auri('Noble_Bladebinder'),'아델 보조','아델 전용 보조무기 · 브레이슬릿','잠재능력','윗잠 공21 보30<br>아랫잠 공21',None,
 [('pot','윗잠 공21 보30','',''),('add','아랫잠 공21','','')],[('총합','300억')],''),
(auri('Mitras_Rage_Warrior'),'미트라','미트라의 분노 : 전사 · 공33/공21','잠재능력','윗잠 공33%<br>아랫잠 공21',None,
 [('pot','윗잠 공33','',''),('add','아랫잠 공21','','')],[('총합','900억')],''),
(auri('Cursed_Red_Spellbook'),'마도서','저주받은 적의 마도서 (전사)','추가옵션','169급 추옵',None,
 [('flame','169급 추옵','','')],[('총합','135억')],''),
unc_card(),
(auri('Meister_Ring'),'마이링','마이스터링','잠재능력','44%급 · 스타포스',(22,24),
 [('pot','44%급','200억',''),('star','22성','54.4억',''),('star','23성','115.5억',''),('star','24성','318.1억','')],[('22성 총합','254.4억'),('23성 총합','315.5억'),('24성 총합','518.1억')],'(+22~24)'),
(auri('Guardian_Angel_Ring'),'가엔링','가디언 엔젤 링','잠재능력','44%급 · 스타포스',(22,24),
 [('pot','44%급','200억',''),('star','22성','80억',''),('star','23성','170.1억',''),('star','24성','467.7억','')],[('22성 총합','280억'),('23성 총합','370.1억'),('24성 총합','667.7억')],'(+22~24)'),
(auri('Daybreak_Pendant'),'데브펜','데이브레이크 펜던트','잠재능력','44%급 · 스타포스',(22,24),
 [('pot','44%급','200억',''),('star','22성','54억',''),('star','23성','114.4억',''),('star','24성','314.8억','')],[('22성 총합','254억'),('23성 총합','314.4억'),('24성 총합','514.8억')],'(+22~24)'),
]

page('보조·장신구 강화 비용','MAPLESTORY · 보조 · 장신구','레전드리 윗잠·에디 · 스타포스 단계별 총합',AC,4,2200,'acc_costs_v2',23,1900)
p=B/'acc_costs_v2.html'; h=p.read_text()
extra='''
.tin{display:flex;flex-direction:column}
.tot{margin-top:auto;flex-direction:column;align-items:stretch;gap:2px;padding:8px 18px 8px 12px}
.rows{margin-bottom:16px}
.trow{display:flex;align-items:center;gap:12px}
.trow+.trow{border-top:1px dashed rgba(243,198,74,.35);padding-top:2px}
.trow span{font-weight:700;font-size:22px;color:#ffe9a8;letter-spacing:1px}
.trow b{margin-left:auto;font-weight:700;font-size:32px;background:linear-gradient(180deg,#fffbe0 0%,#ffe07a 40%,#f6a91c 75%,#d98410 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #3a2200) drop-shadow(0 0 8px rgba(255,200,60,.45))}
.trow.big b{font-size:42px} .trow.big span{font-size:24px;letter-spacing:3px}
.trow .meso{width:40px;height:40px;image-rendering:pixelated;filter:drop-shadow(0 0 6px rgba(255,210,60,.8))}
.trow .msp{width:40px;flex:none}
.sl .up{color:#ff9d2e;text-shadow:0 0 5px rgba(255,140,0,.9),0 1px 0 #7a3a00}
.nostar{height:40px;display:flex;align-items:center;justify-content:center;font-size:18px;color:#8e9bbb;letter-spacing:2px}
.chk{color:#7dff9a;font-weight:700;font-size:22px;text-shadow:0 0 6px rgba(80,255,120,.6)}
.foot .lg span.upk i{background:#ff9d2e}
</style>'''
h=h.replace('</style>',extra,1)
h=h.replace('<span><i style="background:#5aa2ff"></i>추가옵션 전승</span>','<span><i style="background:#5aa2ff"></i>추가옵션</span><span style="color:#ffd400">★ 22성 기준</span><span style="color:#ff9d2e">★ 23·24성 단계</span>')
p.write_text(h)
