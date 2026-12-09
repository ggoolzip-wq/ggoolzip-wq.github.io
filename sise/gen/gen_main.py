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
USED_ET={'모자'}
mitra_egong=(auri('Mitras_Rage_Warrior'),'미트라 (에공삼)','미트라의 분노 : 전사 · 에공삼 추가','잠재능력','에디 공 30%',None,
 [('add','에디 공 30%','1,500억',''),('pot','전승','48.5억','')],[('총합','1,548.5억')],'')
ORDER=[mitra_egong]+[conv(it) for it in ET if it[2] not in USED_ET]
print('CARDS',[it[1] for it in ORDER])
def num(s): return float(s.replace('억','').replace(',',''))
total=sum(num(it[7][0][1]) for it in ORDER)
print('TOTAL',total,[it[7][0] for it in ORDER])
page('본섭 리프 후 아이템','메이플스토리 · 본 서버','미트라 에공삼 · 에테르넬 장갑 · 상의 · 하의 · 신발 · 망토 · 견장 7종',ORDER,4,2200,'main_after_reef_v2',41,2000)
p=B/'main_after_reef_v2.html'; h=p.read_text()
gt='''.grand{position:relative;z-index:3;margin:40px auto 0;width:1100px;display:flex;align-items:center;gap:18px;padding:16px 30px;border-radius:16px;
background:linear-gradient(180deg,#5a3d0c,#2e1f06);border:3px solid #f3c64a;box-shadow:inset 0 2px 0 rgba(255,230,150,.45),0 0 24px rgba(255,190,40,.45),0 10px 24px rgba(0,0,0,.45)}
.grand img{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(0 0 8px rgba(255,210,60,.8))}
.grand .gt{display:flex;flex-direction:column}.grand .gt span{font-weight:700;font-size:30px;color:#ffe9a8;letter-spacing:2px}
.grand .gt small{font-size:17px;color:#d9c38a;margin-top:4px}
.grand b{margin-left:auto;font-weight:700;font-size:60px;background:linear-gradient(180deg,#fffbe0 0%,#ffe07a 40%,#f6a91c 75%,#d98410 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #3a2200) drop-shadow(0 0 10px rgba(255,200,60,.5))}
'''
h=h.replace('</style>',EXTRA.replace('</style>','')+gt+'</style>',1)
h=h.replace('<span><i style="background:#5aa2ff"></i>추가옵션 전승</span>','<span><i style="background:#5aa2ff"></i>추가옵션</span><span style="color:#ffd400">★ 22성 기준</span>')
jo,rest=divmod(round(total*10),100000)
rest_s=f"{rest/10:,.1f}".rstrip('0').rstrip('.')
tot_s=f"약 {total/10000:.2f}조"
h=h.replace('✦ 스타포스 없음 ✦','✦ 에공삼 추가 ✦',1)
h=h.replace('<div class="foot">',f'<div class="grand"><img src="{D["meso"]}"><div class="gt"><span>7종 전체 총합</span><small>에테르넬 6종은 22성 총합 기준 · 미트라는 에공삼(에디 공 30% + 전승) 추가 비용</small></div><b data-eok="{total:g}">{tot_s}</b></div>\n<div class="foot">',1)
# DATE_BADGE
h=h.replace('</style>','.date{display:inline-block;margin:0 0 10px;font-weight:700;font-size:20px;color:#5a3300;padding:5px 20px 4px;border-radius:20px;background:linear-gradient(180deg,#fff3b8,#ffd25a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,0,.3)}</style>',1)
h=h.replace('<div class="kick">','<div class="date">✦ 2026.12.06 기준 ✦</div><br><div class="kick">',1)
p.write_text(h); print(tot_s)
