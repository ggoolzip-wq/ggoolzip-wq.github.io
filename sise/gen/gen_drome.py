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
DR=lambda: ('pot','아이템 드롭률','','')
ME=lambda: ('star','메소 획득량','','')
ORDER=[
(auri('Daybreak_Pendant'),'쌍드 데브펜','데이브레이크 펜던트 (펜던트)','잠재능력','아이템 드롭률 2줄',None,[DR(),DR()],[('가격','59억')],''),
(auri('cfe'),'쌍드 커포링','커맨더 포스 이어링 (귀고리)','잠재능력','아이템 드롭률 2줄',None,[DR(),DR()],[('가격','45억')],''),
(auri('pap_bb'),'드메 파풀마 / 블빈마','파풀라투스 마크 / 블랙빈 마크 (눈장식)','잠재능력','드롭 1줄 · 메획 1줄',None,[DR(),ME()],[('가격','50억')],''),
(D['lcm'],'드메 루컨마','루즈 컨트롤 머신 마크 (얼굴장식)','잠재능력','드롭 1줄 · 메획 1줄',None,[DR(),ME()],[('가격','46억')],''),
(auri('Guardian_Angel_Ring'),'드메 가엔링','가디언 엔젤 링 (반지)','잠재능력','드롭 1줄 · 메획 1줄',None,[DR(),ME()],[('가격','42억')],''),
(auri('Meister_Ring'),'드메 마이링','마이스터링 (반지)','잠재능력','드롭 1줄 · 메획 1줄',None,[DR(),ME()],[('가격','42억')],''),
(auri('Silver_Blossom_Ring'),'드메 실블링','실버블라썸 링 (반지)','잠재능력','드롭 1줄 · 메획 1줄',None,[DR(),ME()],[('가격','56억')],''),
(auri('Tenebris_Expedition_Ring'),'이벤링','이벤트 반지 (아이콘은 예시)','잠재능력','드 1줄',None,[DR()],[('가격','0억')],''),
]
print('CARDS',[it[1] for it in ORDER])
def num(s): return 0 if s=='—' else float(s.replace('억','').replace(',',''))
total=sum(num(it[7][0][1]) for it in ORDER)
print('TOTAL',total)
page('챌섭 드메셋팅','메이플스토리 · 챌린저스 서버','드롭 · 메획 장신구 8종',ORDER,4,2200,'challenger_drome_v2',53,1700)
p=B/'challenger_drome_v2.html'; h=p.read_text()
gt='''.grand{position:relative;z-index:3;margin:40px auto 0;width:1100px;display:flex;align-items:center;gap:18px;padding:16px 30px;border-radius:16px;
background:linear-gradient(180deg,#5a3d0c,#2e1f06);border:3px solid #f3c64a;box-shadow:inset 0 2px 0 rgba(255,230,150,.45),0 0 24px rgba(255,190,40,.45),0 10px 24px rgba(0,0,0,.45)}
.grand img{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(0 0 8px rgba(255,210,60,.8))}
.grand .gt{display:flex;flex-direction:column}.grand .gt span{font-weight:700;font-size:30px;color:#ffe9a8;letter-spacing:2px}
.grand .gt small{font-size:17px;color:#d9c38a;margin-top:4px}
.grand b{margin-left:auto;font-weight:700;font-size:60px;background:linear-gradient(180deg,#fffbe0 0%,#ffe07a 40%,#f6a91c 75%,#d98410 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 #3a2200) drop-shadow(0 0 10px rgba(255,200,60,.5))}
'''
h=h.replace('</style>',EXTRA.replace('</style>','')+gt+'</style>',1)
h=re.sub(r'<div class="lg">.*?</div>','<div class="lg"><span><i style="background:#4be070"></i>아이템 드롭률 줄</span><span><i style="background:#ffd400"></i>메소 획득량 줄</span></div>',h,count=1,flags=re.S)
h=h.replace('✦ 스타포스 없음 ✦','✦ 드롭 · 메획 잠재 ✦')
h=h.replace('금액 단위: 메소 · 총합 = 표시된 항목 합계','금액 단위: 메소 · 가격 = 해당 잠재 완제 구매가')
h=h.replace('<span class="val">—</span>','<span class="val" style="color:#5b6684">—</span>')
jo,rest=divmod(round(total*10),100000)
rest_s=f"{rest/10:,.1f}".rstrip('0').rstrip('.')
tot_s=f"{total:,.0f}억"
h=h.replace('<div class="foot">',f'<div class="grand"><img src="{D["meso"]}"><div class="gt"><span>8종 가격 합계</span><small>8종 가격을 더한 값 (이벤링 0억)</small></div><b>{tot_s}</b></div>\n<div class="foot">',1)
# DATE_BADGE
h=h.replace('</style>','.date{display:inline-block;margin:0 0 10px;font-weight:700;font-size:20px;color:#5a3300;padding:5px 20px 4px;border-radius:20px;background:linear-gradient(180deg,#fff3b8,#ffd25a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,0,.3)}</style>',1)
h=h.replace('<div class="kick">','<div class="date">✦ 2026.12.06 기준 ✦</div><br><div class="kick">',1)
p.write_text(h); print(tot_s)
