import re
from pathlib import Path
v2=open('/workspace/maple_item_1129/gen_v2.py').read()
exec('\n'.join(l for l in v2.splitlines() if not l.startswith('page(')))
acc=open('/workspace/maple_item_1129/gen_acc.py').read()
exec(acc.split("page('보조")[0])
EXTRA=re.search(r"extra='''(.*?)'''",acc,re.S).group(1)
cls=['pot','add','star','flame']
def conv(it):
    icon,name,ab,gs,rows,tot=it
    r=[(cls[i]+(' none' if v=='—' else ''),l,v,s,*nt) for i,(l,v,s,*nt) in enumerate(rows)]
    return (icon,name,f'(레전드리 아이템) · {ab}','잠재능력',gs,(22,22),r,[('총합',tot)],'(+22)')
ch={it[2]:conv(it) for it in CH}; et={it[2]:conv(it) for it in ET}; ac={it[1]:it for it in AC}
def fmt18(x):
    t=f"{x:,.1f}"; t=t[:-2] if t.endswith('.0') else t
    return t+'억'
def num18(v):
    return 0 if (not v or v=='—') else float(str(v).replace('억','').replace(',',''))
S18={'루컨':13.3,'마깃':19.1,'몽벨':32.2,'거공':32.4,'고근':28,'커포':20.4,'모자':30.1}
def to18(it,s18):
    icon,name,full,tag,spec,stars,rows,tots,plus=it
    new_rows=[]; old_star=None
    for c,l,v,s,*nt in rows:
        if l=='22성':
            old_star=num18(v); new_rows.append((c,'18성',fmt18(s18),s,*nt))
        else:
            new_rows.append((c,l,v,s,*nt))
    new_tot=round(num18(tots[0][1])-old_star+s18,1)
    return (icon,name,full,tag,spec,(18,18),new_rows,[('총합',fmt18(new_tot))],'(+18)')
ch={k:to18(v,S18[k]) for k,v in ch.items()}
et['모자']=to18(et['모자'],S18['모자'])
ORDER=[ac['아델 보조'],ac['미트라'],et['모자'],ch['루컨'],ch['마깃'],ch['몽벨'],ch['거공'],ch['고근'],ch['커포'],ac['마도서'],ac['언컨'],ac['마이링'],ac['가엔링'],ac['데브펜']]
def num(s): return float(s.replace('억','').replace(',',''))
total=sum(num(it[7][0][1]) for it in ORDER)
print('TOTAL',total,[it[7][0] for it in ORDER])
page('챌섭 1순위 아이템','메이플스토리 · 챌린저스 서버','보조 · 엠블렘 · 에테르넬 · 칠흑 · 장신구 14종',ORDER,5,2700,'challenger_top_v2',31,2500)
p=B/'challenger_top_v2.html'; h=p.read_text()
gt='''.grand{position:relative;z-index:3;margin:40px auto 0;width:1500px;display:flex;align-items:center;gap:18px;padding:16px 30px;border-radius:16px;
background:linear-gradient(180deg,#5a3d0c,#2e1f06);border:3px solid #f3c64a;box-shadow:inset 0 2px 0 rgba(255,230,150,.45),0 0 24px rgba(255,190,40,.45),0 10px 24px rgba(0,0,0,.45)}
.grand img{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(0 0 8px rgba(255,210,60,.8))}
.grand .gt{display:flex;flex-direction:column}.grand .gt span{font-weight:700;font-size:30px;color:#ffe9a8;letter-spacing:2px}
.grand .gt small{font-size:17px;color:#d9c38a;margin-top:4px}
.grand b{margin-left:auto;font-weight:700;font-size:60px;background:linear-gradient(180deg,#fffbe0 0%,#ffe07a 40%,#f6a91c 75%,#d98410 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #3a2200) drop-shadow(0 0 10px rgba(255,200,60,.5))}
'''
h=h.replace('</style>',EXTRA.replace('</style>','')+gt+'</style>',1)
h=h.replace('22성 스타포스','18성 스타포스',1)
h=h.replace('<span><i style="background:#5aa2ff"></i>추가옵션 전승</span>','<span><i style="background:#5aa2ff"></i>추가옵션</span><span style="color:#ffd400">★ 18성 기준</span><span style="color:#ff9d2e">★ 22·23·24성 단계</span>')
jo,rest=divmod(round(total*10),100000)
rest_s=f"{rest/10:,.1f}".rstrip('0').rstrip('.')
tot_s=f"약 {total/10000:.2f}조"
unc_note='언컨은 완작(렙당2+12% 에디) 기준' if EDDY2.get('언컨',(0,0,False))[2] else '언컨은 완제 시세 기준'
h=h.replace('<div class="foot">',f'<div class="grand"><img src="{D["meso"]}"><div class="gt"><span>14종 전체 총합</span><small>에테르넬 모자·칠흑 6종은 18성 총합 기준 · 마이링·가엔링·데브펜은 22성 총합 기준<br>{unc_note}</small></div><b data-eok="{total:g}">{tot_s}</b></div>\n<div class="foot">',1)
# DATE_BADGE
h=h.replace('</style>','.date{display:inline-block;margin:0 0 10px;font-weight:700;font-size:20px;color:#5a3300;padding:5px 20px 4px;border-radius:20px;background:linear-gradient(180deg,#fff3b8,#ffd25a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,0,.3)}</style>',1)
h=h.replace('<div class="kick">','<div class="date">✦ 2026.12.06 기준 ✦</div><br><div class="kick">',1)
p.write_text(h); print(tot_s)
