# 이전 시세(2026.11.29 기준) 대비 이번 시세(2026.12.01) 변동 비교표 2장
import re, json
from pathlib import Path
v2=open('/workspace/maple_item_1129/gen_v2.py').read()
exec('\n'.join(l for l in v2.splitlines() if not l.startswith('page(')))
def auri(n): return 'data:image/png;base64,'+f64(B/f'aicons/{n}.png')
def fmt(x):
    s=f"{x:,.1f}"; s=s[:-2] if s.endswith('.0') else s
    return s+'억'
P='pot';A='add';S='star';F='flame';T='sm'
# (아이콘들, 이름, [(종류, 항목, 이전, 이번)])  이전 None = 신규, 이번 None = 제외
CHAOS=[
((D['lcm'],),'루컨',[(P,'33% 전승',120,130),(A,'18%↑ 에디',330,330),(F,'160급 추옵',50,50),(T,'18성 총합',592.2,594.8)]),
((D['eye'],),'마깃',[(P,'33% 전승',145,148),(A,'렙당2+12% 에디 ※',240,240),(F,'160급 추옵',70,70),(T,'18성 총합',553.6,548.6)]),
((D['belt'],),'몽벨',[(P,'33% 전승',165,170),(A,'렙당2+12% 에디 ※',330,330),(F,'190급 추옵',185,185),(T,'18성 총합',791.3,788.7)]),
((D['terror'],),'거공',[(P,'33% 전승',168,162),(A,'렙당2+12% 에디 ※',320,310),(T,'18성 총합',573.3,552.9)]),
((D['sos'],),'고근',[(P,'33% 전승',175,172),(A,'렙당2+12% 에디 ※',320,320),(F,'160급 추옵',80,80),(T,'18성 총합',682.9,671.5)]),
((D['cfe'],),'커포',[(P,'33% 전승',165,177),(A,'18%↑ 에디',350,350),(F,'190급 추옵',111,130),(T,'18성 총합',726.1,748.9)]),
]
ETER=[
((euri('Knight_Helm'),),'모자',[(P,'4초+힘10% 전승',565,565),(A,'1초+힘12↑ 에디',480,500),(F,'206급 추옵',60,60),(T,'18성 총합',1214,1226.6)]),
((euri('Gloves'),),'장갑',[(P,'크크힘 전승',370,370),(A,'크힘13↑ 에디',800,800),(F,'206급 추옵',150,140),(T,'22성 총합',1752.8,1714.1)]),
((euri('Knight_Armor'),),'상의',[(P,'36% 전승',265,255),(A,'20%↑ 에디',550,550),(F,'206급 추옵',60,60),(T,'22성 총합',1259.3,1241)]),
((euri('Knight_Pants'),),'하의',[(P,'36% 전승',190,190),(A,'20%↑ 에디',470,460),(F,'206급 추옵',60,60),(T,'22성 총합',1104.3,1086)]),
((euri('Shoes'),),'신발',[(P,'36% 전승',270,253),(A,'20%↑ 에디',600,600),(F,'206급 추옵',140,140),(T,'22성 총합',1442.8,1397.1)]),
((euri('Cape'),),'망토',[(P,'36% 전승',215,200),(A,'20%↑ 에디',650,600),(F,'206급 추옵',145,145),(T,'22성 총합',1442.8,1349.1)]),
((euri('Shoulder'),),'견장',[(P,'36% 전승',185,175),(A,'20%↑ 에디',550,550),(T,'22성 총합',1093.3,1078)]),
]
ACC=[((auri('Noble_Bladebinder'),),'아델 보조',[(T,'공21 보30 / 공21',300,300)]),
((auri('Mitras_Rage_Warrior'),),'미트라',[(T,'챌섭 공33/공21',950,900),(A,'본섭 에디 공 30%',1500,1500),(P,'본섭 전승',53,48.5),(T,'본섭 에공삼 추가',1553,1548.5)]),
((auri('Cursed_Red_Spellbook'),),'마도서',[(T,'169급 추옵',200,135)]),
((auri('Total_Control'),),'언컨',[(T,'완제 시세',850,800),(T,'완작 (렙당2+12%)',790,670),(T,'채용 시세',790,670)]),
((auri('Meister_Ring'),),'마이링',[(P,'44%급',None,200),(S,'22성',54.4,54.4),(S,'23성',115.5,115.5),(S,'24성',318.1,318.1),(T,'22성 총합',54.4,254.4)]),
((auri('Guardian_Angel_Ring'),),'가엔링',[(P,'44%급',None,200),(S,'22성',80,80),(S,'23성',170.1,170.1),(S,'24성',467.7,467.7),(T,'22성 총합',80,280)]),
((auri('Daybreak_Pendant'),),'데브펜',[(P,'44%급',None,200),(S,'22성',54,54),(S,'23성',114.4,114.4),(S,'24성',314.8,314.8),(T,'22성 총합',54,254)])]
DROME=[((auri('Daybreak_Pendant'),),'쌍드 데브펜',[(T,'가격',60,59)]),
((auri('cfe'),),'쌍드 커포링',[(T,'가격',50,45)]),
((auri('pap_bb'),),'파풀마 / 블빈마',[(T,'드메 가격',55,50)]),
((D['lcm'],),'루컨마',[(T,'드메 가격',46,46)]),
((auri('Guardian_Angel_Ring'),),'가엔링',[(T,'드메 가격',41,42)]),
((auri('Meister_Ring'),),'마이링',[(T,'드메 가격',42,42)]),
((auri('Silver_Blossom_Ring'),),'실블링',[(T,'드메 가격',65,56)])]
DAY1=[((D['genesis'],),'창세의 뱃지',[(T,'구매 상한',180,160)]),
((auri('Master_Abandon'),),'마라벨',[(T,'가격',150,130)]),
((auri('Boutique_Action_Title'),),'부티크 칭호',[(T,'가격',85,89)]),
((auri('Pring_LunaDream'),auri('Petit_Blood_LunaPetit')),'펫',[(T,'자석펫 + D라벨',170.2,170.2)])]
SUM=[((D['meso'],),'총합',[(T,'챌섭 1순위 14종',7561.8,7925.4),(T,'본섭 리프 후 7종',9648.3,9413.8),(T,'챌섭 드메셋팅',359,340),(T,'첫날 메소 최소',4568.2,4427.7),(T,'첫날 메소 최대',7802.9,7630.6)])]
prev_top=7561.8
now_top=7925.4
CHANGES=[]
def cells(kind,lab,a,b):
    pv=f'<td class="n pv">{fmt(a)}</td>' if a is not None else '<td class="n pv dim">—</td>'
    nv=f'<td class="n nw">{fmt(b)}</td>' if b is not None else '<td class="n nw dim">—</td>'
    if a is None: ch='<td class="n df" colspan="2"><span class="bd new">신규</span></td>'
    elif b is None: ch='<td class="n df" colspan="2"><span class="bd out">목록 제외</span></td>'
    else:
        d=round(b-a,1); pc=d/a*100
        if abs(d)<1e-9: ch='<td class="n df same">-</td><td class="n pc same">-</td>'
        else:
            up=d>0; c='up' if up else 'dn'
            ch=f'<td class="n df {c}">{"▲" if up else "▼"} {fmt(abs(d))}</td><td class="n pc {c}">{"+" if up else "−"}{abs(pc):.1f}%</td>'
    return f'<td class="lb {kind}"><i></i>{lab}</td>{pv}{nv}{ch}'
def tag(name,sec):
    if sec in ('칠흑','장신구') and name in EDDY2:
        t=rk(name)
        if not t: return ''
        return f'<div class="itag rs">{t}</div>'
    return ''
def block(items,sec):
    out=''
    for icons,name,rows in items:
        n=len(rows)
        for j,(k,l,a,b) in enumerate(rows):
            if a is not None and b is not None and k!='sm' or (k=='sm' and a is not None and b is not None):
                CHANGES.append((sec,name,l,a,b))
            first=f'<td class="it" rowspan="{n}"><div class="itw"><div class="ics">'+''.join(f'<div class="sl2"><img src="{x}"></div>' for x in icons)+f'</div><div class="inm">{name}</div>{tag(name,sec)}</div></td>' if j==0 else ''
            out+=f'<tr class="{"tr" if k=="sm" else ""}{" gend" if j==n-1 else ""}">{first}{cells(k,l,a,b)}</tr>'
    return out
HEAD='<colgroup><col style="width:196px"><col style="width:290px"><col style="width:140px"><col style="width:140px"><col style="width:150px"><col></colgroup><thead><tr><th>아이템</th><th class="l">항목</th><th>이전</th><th>이번</th><th>차이</th><th>등락률</th></tr></thead>'
def win(title,items,sec): return f'<div class="win"><div class="wt"><span>{title}</span></div><table>{HEAD}<tbody>{block(items,sec)}</tbody></table></div>'
NOTE1='※ 렙당2+12% 에디는 기존 에디(또는 완제)보다 가장 많이 싸지는 5개만 채용 (언컨·마깃·거공·고근·몽벨) · 챌섭 1순위(모자·칠흑) 총합은 18성 기준'
NOTE2='※ 미트라는 챌섭 1순위에 공33/공21만, 에공삼 추가 비용은 본섭 리프 후 · 언컨은 완작 670억 채용 · 루컨·커포는 미채용'
CSS='''.itag{font-size:15px;font-weight:700;line-height:1.25;text-align:center;max-width:176px;white-space:normal}.itag.ad{color:#ffe680}.itag.rs{color:#9fb0d4}
.cols{position:relative;z-index:3;display:flex;gap:30px;align-items:flex-start}
.col{flex:1 1 0;min-width:0}
.win{position:relative;z-index:3;margin:0 0 30px;border-radius:14px;padding:3px;background:linear-gradient(180deg,#e9edf5,#8d97ab 50%,#cfd5e2);box-shadow:0 12px 30px rgba(0,0,10,.55),0 0 0 2px rgba(10,14,30,.9)}
.win table{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;background:linear-gradient(180deg,rgba(30,40,68,.97),rgba(16,20,36,.97));border-radius:0 0 11px 11px;border:2px solid #0d1222;border-top:none}
.wt{border-radius:11px 11px 0 0;border:2px solid #0d1222;border-bottom:none;padding:12px 24px;background:linear-gradient(180deg,#ff9b3d,#e05f18);box-shadow:inset 0 2px 0 rgba(255,255,255,.5)}
.wt span{font-weight:700;font-size:30px;color:#fff;text-shadow:0 2px 0 #7a2400,2px 0 0 #7a2400,-2px 0 0 #7a2400,0 -2px 0 #7a2400}
th{font-weight:700;font-size:20px;color:#cfd8ee;padding:12px 8px;text-align:center;border-bottom:2px solid rgba(255,255,255,.18);background:rgba(255,255,255,.04)} th.l{text-align:left;padding-left:16px}
td{height:48px;padding:0 8px;border-bottom:1px dashed rgba(255,255,255,.10);white-space:nowrap;overflow:hidden}
tr.gend td{border-bottom:2px solid rgba(255,255,255,.22)} tbody tr:last-child td{border-bottom:none}
td.it{border-right:1px solid rgba(255,255,255,.10);border-bottom:2px solid rgba(255,255,255,.22)!important;vertical-align:middle;padding:6px 10px}
.itw{display:flex;flex-direction:column;align-items:center;gap:6px}
.ics{display:flex;gap:6px}
.sl2{width:60px;height:60px;flex:none;border-radius:8px;border:3px solid #48d969;background:linear-gradient(180deg,#f6f8fb,#cfd6e2);box-shadow:0 0 0 2px #0b3b17,0 0 10px rgba(72,217,105,.55);display:flex;align-items:center;justify-content:center}
.sl2 img{width:46px;height:46px;object-fit:contain;image-rendering:pixelated}
.inm{font-weight:700;font-size:22px;color:#fff;text-shadow:0 2px 0 #000;text-align:center;white-space:nowrap}
td.lb{font-size:20px;color:#dfe6f5;padding-left:16px}
td.lb i{width:12px;height:12px;border-radius:3px;transform:rotate(45deg);display:inline-block;margin-right:10px;vertical-align:1px}
td.pot i{background:#4be070}td.add i{background:#34d4cc}td.star i{background:#ffd400}td.flame i{background:#5aa2ff}td.sm i{background:#f3c64a}
td.pot{color:#c9ffd4}td.add{color:#c4fbf7}td.star{color:#fff2b0}td.flame{color:#cfe2ff}td.sm{color:#ffe9a8;font-weight:700}
tr.tr td:not(.it){background:rgba(243,198,74,.10)}
td.n{text-align:center;font-weight:700;font-size:21px}
td.pv{color:#9aa6c4}td.nw{color:#fff;text-shadow:0 1px 0 #000}td.dim{color:#5b6684}
td.up{color:#ff5b5b;text-shadow:0 1px 0 #3a0000}td.dn{color:#5fb0ff;text-shadow:0 1px 0 #001a3a}td.same{color:#8e9bbb}
td.pc{font-size:20px}
.bd{display:inline-block;padding:3px 14px;border-radius:12px;font-size:18px;font-weight:700}
.bd.new{color:#3a2200;background:linear-gradient(180deg,#fff3b8,#ffc93a);box-shadow:0 2px 0 #b97a12}
.bd.out{color:#c7cfe2;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25)}
.note{position:relative;z-index:3;margin:0 auto 26px;max-width:2000px;padding:12px 24px;border-radius:12px;background:rgba(14,20,44,.82);border:2px solid rgba(255,255,255,.35);font-size:18px;color:#d6def0;text-align:center;line-height:1.5}
.date{display:inline-block;margin:0 0 10px;font-weight:700;font-size:20px;color:#5a3300;padding:5px 20px 4px;border-radius:20px;background:linear-gradient(180deg,#fff3b8,#ffd25a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,10,.3)}
'''
LEG='<div class="lg"><span style="color:#ff5b5b">▲ 오름</span><span style="color:#5fb0ff">▼ 내림</span><span style="color:#8e9bbb">- 변동 없음</span><span style="color:#ffd84a">신규 = 이전 값 없음</span><span><i style="background:#f3c64a"></i>총합 줄</span></div>'
def make(out,pg,left,right,note,seed):
    page('이전 시세 대비 변동','메이플스토리 · 시세 변동 비교',f'2026.12.01 기준 → 2026.12.06 기준 · 아이템 가격 변동 ({pg} / 2)',[],4,2200,out,seed,2400)
    p=B/(out+'.html'); h=p.read_text()
    h=h.replace('</style>',CSS+'</style>',1)
    body=f'<div class="note">{note}</div><div class="cols"><div class="col">{left}</div><div class="col">{right}</div></div>'
    h=re.sub(r'<div class="grid">\s*</div>',lambda m:body,h,count=1)
    h=h.replace('<div class="kick">','<div class="date">✦ 2026.12.06 기준 ✦</div><br><div class="kick">',1)
    h=re.sub(r'<div class="lg">.*?</div>',lambda m:LEG,h,count=1,flags=re.S)
    h=h.replace('금액 단위: 메소 · 총합 = 표시된 항목 합계','금액 단위: 메소(억) · 이전 = 2026.12.01 기준 시세 · 등락률 = 차이 ÷ 이전')
    p.write_text(h)
make('price_change_1','1',win('칠흑 장신구',CHAOS,'칠흑'),win('에테르넬 방어구',ETER,'에테르넬'),NOTE1,81)
make('price_change_2','2',win('보조 · 미트라 · 장신구',ACC,'장신구'),win('챌섭 드메셋팅',DROME,'드메')+win('첫날 추가 비용',DAY1,'첫날')+win('전체 총합',SUM,'총합'),NOTE2,83)
json.dump(CHANGES,open(B/'work/changes.json','w'),ensure_ascii=False)
print(len(CHANGES),'rows; top',prev_top,'->',now_top)
