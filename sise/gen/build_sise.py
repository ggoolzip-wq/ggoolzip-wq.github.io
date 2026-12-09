#!/usr/bin/env python3
# -*- coding: utf-8 -*-
from pathlib import Path
import json, re
import load_current_d1

B = Path("/workspace/maple_item_1129")
POT = 53
FLAME = 26
DATE = "2026.12.06"
PREV_DATE = "2026.12.01"

def ns_book_label():
    return globals().get("BOOK_LABEL") or "173급 추옵"

def fmt(x):
    s = f"{x:,.1f}"
    s = s[:-2] if s.endswith(".0") else s
    return s + "억"

def num(x):
    return None if x in (None, "") else float(x)

# previous (2026.11.29) retained star costs
S22 = {
    "루컨": 126.3, "마깃": 191.2, "몽벨": 311.3, "거공": 314, "고근": 262.7, "커포": 202,
    "모자": 305.3, "장갑": 353.8, "상의": 305.3, "하의": 305.3, "신발": 353.8, "망토": 353.8, "견장": 305.3,
}
S18 = {
    "루컨": 13.2, "마깃": 19.6, "몽벨": 32.3, "거공": 32.3, "고근": 28.9, "커포": 21.1,
    "모자": 30, "장갑": 35.5, "상의": 30, "하의": 30, "신발": 35.5, "망토": 35.5, "견장": 30,
}

# D1 vals 2026.12.01
V = {
    "루컨": {"top": 135, "add": 330, "r": 330, "fl": 50, "fl_l": "160급 추옵 전승", "full": "루즈 컨트롤 머신 마크", "ic": "lcm"},
    "마깃": {"top": 155, "add": 330, "r": 240, "fl": 70, "fl_l": "160급 추옵 전승", "full": "마력이 깃든 안대", "ic": "eye"},
    "몽벨": {"top": 173, "add": 350, "r": 330, "fl": 185, "fl_l": "190급 추옵 전승", "full": "몽환의 벨트", "ic": "belt"},
    "거공": {"top": 170, "add": 350, "r": 320, "fl": None, "fl_l": "", "full": "거대한 공포", "ic": "terror"},
    "고근": {"top": 190, "add": 350, "r": 320, "fl": 80, "fl_l": "160급 추옵 전승", "full": "고통의 근원", "ic": "sos"},
    "커포": {"top": 190, "add": 350, "r": 350, "fl": 111, "fl_l": "190급 추옵 전승", "full": "커맨더 포스 이어링", "ic": "cfe"},
}
UNC_WANJE = 850
UNC_WANJAK = 790
load_current_d1.apply_to_build(globals())

# 채용: 절감액 큰 순 5개 (언컨 포함, 동률 같은 순위)
cands = []
for n, d in V.items():
    save = round(d["add"] - d["r"], 10)
    cands.append((n, save, d["r"]))
cands.append(("언컨", round(UNC_WANJE - UNC_WANJAK, 10), UNC_WANJAK))
cands.sort(key=lambda x: (-x[1], x[0]))
# ranks
EDDY2 = {}
i = 0
while i < len(cands):
    j = i
    while j < len(cands) and cands[j][1] == cands[i][1]:
        j += 1
    rank = i + 1
    for k in range(i, j):
        name, save, price = cands[k]
        adopted = k < 5  # top 5 by this ordered list; ties that straddle 5?
        EDDY2[name] = (rank, price, adopted, save)
    i = j

# If a tied group straddles the 5 cutoff, adopt only until 5 items total.
# Recompute adopted strictly as first 5 in sorted list (stable by name on ties).
adopted_names = {c[0] for c in cands[:5]}
for name in list(EDDY2):
    r, p, _, s = EDDY2[name]
    EDDY2[name] = (r, p, name in adopted_names, s)

print("EDDY2 채용:")
for n, (r, p, a, s) in sorted(EDDY2.items(), key=lambda x: (x[1][0], x[0])):
    print(f"  {n}: 순위{r} 렙당2 {p:g} 절감 {s:g} 채용={a}")

def eddy_price(name):
    r, p, a, s = EDDY2[name]
    return p if a else V[name]["add"]

def eddy_label(name):
    return "렙당2+12% 에디" if EDDY2[name][2] else "18%↑ 에디"

def tot_ch(name, star=None):
    d = V[name]
    t = d["top"] + POT + eddy_price(name)
    t += S22[name] if star is None else star
    if d["fl"] is not None:
        t += d["fl"] + FLAME
    return round(t, 1)

def tot_ch18(name):
    return round(tot_ch(name) - S22[name] + S18[name], 1)

# 에테르넬
ETV = {
    "모자": {"top": 565, "add": 480, "fl": 60, "top_l": "4초 + 힘10% 전승", "add_l": "1초 + 힘12↑ 에디", "gs": "윗잠 4초+힘10%<br>에디 1초+힘12↑", "file": "Knight_Helm"},
    "장갑": {"top": 370, "add": 800, "fl": 150, "top_l": "크크힘 전승", "add_l": "크힘13↑ 에디", "gs": "윗잠 크크힘<br>에디 크힘13↑", "file": "Gloves"},
    "상의": {"top": 265, "add": 550, "fl": 60, "top_l": "36% 전승", "add_l": "20%↑ 에디", "gs": "윗잠 36%<br>에디 20%↑", "file": "Knight_Armor"},
    "하의": {"top": 190, "add": 470, "fl": 60, "top_l": "36% 전승", "add_l": "20%↑ 에디", "gs": "윗잠 36%<br>에디 20%↑", "file": "Knight_Pants"},
    "신발": {"top": 270, "add": 600, "fl": 140, "top_l": "36% 전승", "add_l": "20%↑ 에디", "gs": "윗잠 36%<br>에디 20%↑", "file": "Shoes"},
    "망토": {"top": 215, "add": 650, "fl": 145, "top_l": "36% 전승", "add_l": "20%↑ 에디", "gs": "윗잠 36%<br>에디 20%↑", "file": "Cape"},
    "견장": {"top": 185, "add": 550, "fl": None, "top_l": "36% 전승", "add_l": "20%↑ 에디", "gs": "윗잠 36%<br>에디 20%↑", "file": "Shoulder"},
}
ET_ORDER = ["모자", "장갑", "상의", "하의", "신발", "망토", "견장"]
load_current_d1.apply_to_build(globals())

def tot_et(name, star=None):
    d = ETV[name]
    t = d["top"] + POT + d["add"]
    t += S22[name] if star is None else star
    if d["fl"] is not None:
        t += d["fl"] + FLAME
    return round(t, 1)

def tot_et18(name):
    return round(tot_et(name) - S22[name] + S18[name], 1)

# rings
MY = {"top": 83, "add": 280, "s22": 54.4, "s23": 115.5, "s24": 318.1, "fl": None}
GA = {"top": 100, "add": 280, "s22": 80, "s23": 170.1, "s24": 467.7, "fl": None}
DV = {"top": 100, "add": 280, "s22": 54, "s23": 114.4, "s24": 314.8, "fl": 25}
load_current_d1.apply_to_build(globals())

def ring_tot(d, star):
    # 44%급 시세가 있으면 그 값+성수(전승권 관세/합산 없음). 없으면 성수만(추측 금지).
    if d.get("g44") is not None:
        # 44%급은 전승권·추옵을 더하지 않고 성수만 합산
        return round(d["g44"] + star, 1)
    if d.get("use_pot") is False:
        return round(star, 1)
    t = d["top"] + POT + d["add"] + star
    if d["fl"] is not None:
        t += d["fl"] + FLAME
    return round(t, 1)

MY_T = {k: ring_tot(MY, MY[k]) for k in ("s22", "s23", "s24")}
GA_T = {k: ring_tot(GA, GA[k]) for k in ("s22", "s23", "s24")}
DV_T = {k: ring_tot(DV, DV[k]) for k in ("s22", "s23", "s24")}

ADELE = 300
MITRA = 950
MITRA_ADD = 1500
MITRA_EGONG = MITRA_ADD + POT  # 1553
BOOK = 200
DROME = {"쌍드 데브펜": 60, "쌍드 커포링": 50, "파풀마 / 블빈마": 55, "루컨마": 46, "가엔링": 41, "마이링": 42, "실블링": 65, "이벤링": 0}
DROME_SUM = sum(DROME.values())  # 359
BADGE = 180
MARABEL = 150
BOUTIQUE = 85
PET = 170.2
load_current_d1.apply_to_build(globals())
if "BOOK_LABEL" not in globals():
    BOOK_LABEL = "173급 추옵"
# 마지막 반영 뒤에 언컨 채용·드메 합계·에공삼을 다시 계산
cands = []
for n, d in V.items():
    save = round(d["add"] - d["r"], 10)
    cands.append((n, save, d["r"]))
cands.append(("언컨", round(UNC_WANJE - UNC_WANJAK, 10), UNC_WANJAK))
cands.sort(key=lambda x: (-x[1], x[0]))
EDDY2 = {}
i = 0
while i < len(cands):
    j = i
    while j < len(cands) and cands[j][1] == cands[i][1]:
        j += 1
    rank = i + 1
    for k in range(i, j):
        name, save, price = cands[k]
        EDDY2[name] = (rank, price, False, save)
    i = j
adopted_names = {c[0] for c in cands[:5]}
for name in list(EDDY2):
    r, pr, _, s = EDDY2[name]
    EDDY2[name] = (r, pr, name in adopted_names, s)
print("EDDY2 채용(재계산):")
for n, (r, pr, a, s) in sorted(EDDY2.items(), key=lambda x: (x[1][0], x[0])):
    print(f"  {n}: 순위{r} 렙당2 {pr:g} 절감 {s:g} 채용={a}")
DROME_SUM = sum(DROME.values())
MITRA_EGONG = MITRA_ADD + POT
EXTRA = round(MARABEL + BOUTIQUE + PET, 1)

# partial
def partial_vals(name, is_ch=True):
    if is_ch:
        d = V[name]
        add = eddy_price(name)
        top = (d["top"], POT)
        fl = None if d["fl"] is None else (d["fl"], FLAME)
    else:
        d = ETV[name]
        add = d["add"]
        top = (d["top"], POT)
        fl = None if d["fl"] is None else (d["fl"], FLAME)
    T = round(top[0] + top[1], 1)
    F = round(fl[0] + fl[1], 1) if fl else None
    v1 = round(T + add, 1)
    v2 = round(v1 + F, 1) if F is not None else None
    v3 = round(v1 + S18[name], 1)
    v4 = round(v1 + F + S18[name], 1) if F is not None else None
    return v1, v2, v3, v4

CH_NAMES = ["루컨", "마깃", "몽벨", "거공", "고근", "커포"]
chaos_top = {n: V[n]["top"] + POT for n in CH_NAMES}
chaos_p4 = {n: (partial_vals(n)[3] if partial_vals(n)[3] is not None else partial_vals(n)[2]) for n in CH_NAMES}
C_MIN = round(sum(chaos_top.values()), 1)
C_MAX = round(sum(chaos_p4.values()), 1)
HAT_MIN = partial_vals("모자", False)[0]
HAT_MAX = tot_et("모자")

LINES_MIN = round(ADELE + BOOK + DROME_SUM + MITRA + HAT_MIN + C_MIN + 0, 1)
LINES_MAX = round(ADELE + BOOK + DROME_SUM + MITRA + HAT_MAX + C_MAX + BADGE, 1)
G_MIN = round(LINES_MIN + EXTRA, 1)
G_MAX = round(LINES_MAX + EXTRA, 1)

# 챌섭 1순위 14종 (18성 for 모자·칠흑, 22성 for 링·펜)
TOP_ITEMS = {
    "아델 보조": ADELE,
    "미트라": MITRA,
    "모자": tot_et18("모자"),
    "루컨": tot_ch18("루컨"),
    "마깃": tot_ch18("마깃"),
    "몽벨": tot_ch18("몽벨"),
    "거공": tot_ch18("거공"),
    "고근": tot_ch18("고근"),
    "커포": tot_ch18("커포"),
    "마도서": BOOK,
    "언컨": UNC_WANJAK if EDDY2["언컨"][2] else UNC_WANJE,
    "마이링": MY_T["s22"],
    "가엔링": GA_T["s22"],
    "데브펜": DV_T["s22"],
}
TOP_SUM = round(sum(TOP_ITEMS.values()), 1)
MAIN_ITEMS = {
    "미트라 에공삼": MITRA_EGONG,
    "장갑": tot_et("장갑"),
    "상의": tot_et("상의"),
    "하의": tot_et("하의"),
    "신발": tot_et("신발"),
    "망토": tot_et("망토"),
    "견장": tot_et("견장"),
}
MAIN_SUM = round(sum(MAIN_ITEMS.values()), 1)

print("칠흑 22성 총합", {n: tot_ch(n) for n in CH_NAMES})
print("칠흑 18성 총합", {n: tot_ch18(n) for n in CH_NAMES})
print("에테 22성 총합", {n: tot_et(n) for n in ET_ORDER})
print("모자 18성", tot_et18("모자"), "부분완작①", HAT_MIN)
print("링총합 마이", MY_T, "가엔", GA_T, "데브", DV_T)
print("chaos_p4", chaos_p4, "C_MIN", C_MIN, "C_MAX", C_MAX)
print("DROME", DROME_SUM, "EXTRA", EXTRA)
print("LINES", LINES_MIN, LINES_MAX, "GRAND", G_MIN, G_MAX)
print("TOP14", TOP_SUM, TOP_ITEMS)
print("MAIN7", MAIN_SUM, MAIN_ITEMS)

# ---- path rewrite ----
for p in B.glob("*.py"):
    t = p.read_text()
    n = t.replace("/workspace/maple_item_1129", str(B))
    if n != t:
        p.write_text(n)
        print("path", p.name)

# ---- gen_v2.py ----
p = B / "gen_v2.py"
t = p.read_text()
eddy_src = "EDDY2={" + ",".join(
    f"'{n}':({EDDY2[n][0]},{EDDY2[n][1]:g},{EDDY2[n][2]})"
    for n in ["언컨", "마깃", "루컨", "몽벨", "커포", "거공", "고근"]
) + "}"
# keep a stable-ish order but actually use rank order for readability
order_eddy = [n for n, *_ in sorted(EDDY2.items(), key=lambda x: (x[1][0], x[0]))]
eddy_src = "EDDY2={" + ",".join(
    f"'{n}':({EDDY2[n][0]},{EDDY2[n][1]:g},{EDDY2[n][2]})" for n in order_eddy
) + "}"
t = re.sub(r"EDDY2=\{[^}]+\}", eddy_src, t, count=1)

ch_lines = []
for n in CH_NAMES:
    d = V[n]
    gs = f"윗잠 33% · 에디 {'렙당2+12%' if EDDY2[n][2] else '18%↑'}"
    rows = [f"('33% 전승','{fmt(d['top'])}','+ {POT}억')", f"('{eddy_label(n)}','{fmt(eddy_price(n))}','',rk('{n}'))", f"('22성','{fmt(S22[n])}','')"]
    if d["fl"] is None:
        rows.append("('추옵','—','')")
    else:
        rows.append(f"('{d['fl_l']}','{fmt(d['fl'])}','+ {FLAME}억')")
    ch_lines.append(
        f"(ic('{d['ic']}'),'{d['full']}','{n}','{gs}',[{','.join(rows)}],'{fmt(tot_ch(n))}')"
    )
et_lines = []
for n in ET_ORDER:
    d = ETV[n]
    rows = [f"('{d['top_l']}','{fmt(d['top'])}','+ {POT}억')", f"('{d['add_l']}','{fmt(d['add'])}','')", f"('22성','{fmt(S22[n])}','')"]
    if d["fl"] is None:
        rows.append("('추옵','—','')")
    else:
        rows.append(f"('206급 추옵 전승','{fmt(d['fl'])}','+ {FLAME}억')")
    et_lines.append(
        f"(euri('{d['file']}'),'에테르넬 {n}','{n}','{d['gs']}',[{','.join(rows)}],'{fmt(tot_et(n))}')"
    )

def replace_list(src, name, lines):
    m = re.search(rf"{name}=\[" , src)
    if not m:
        raise SystemExit(f"cannot find {name}=")
    start = m.start()
    # find matching close at beginning of line ]
    i = m.end()
    depth = 1
    while i < len(src) and depth:
        if src[i] == "[":
            depth += 1
        elif src[i] == "]":
            depth -= 1
        i += 1
    return src[:start] + name + "=[\n" + ",\n".join(lines) + ",\n]" + src[i:]

t = replace_list(t, "CH", ch_lines)
t = replace_list(t, "ET", et_lines)
p.write_text(t)
print("updated gen_v2.py")

# ---- gen_acc.py ----
p = B / "gen_acc.py"
t = p.read_text()
t = re.sub(r"UNC_WANJE=\d+", f"UNC_WANJE={UNC_WANJE:g}", t, count=1)
# AC block replacements by item
# (웹 생성기) 숫자를 글자 그대로 찾지 않고 항목별 정규식으로 바꿈 — 값이 바뀐 뒤에도 계속 맞음
t = re.sub(r"(\(auri\('Noble_Bladebinder'\),'아델 보조'[\s\S]*?\[\('총합',')[0-9.,]+억('\)\])", lambda m: m.group(1) + fmt(ADELE) + m.group(2), t, count=1)
t = re.sub(r"(\(auri\('Mitras_Rage_Warrior'\),'미트라'[\s\S]*?\[\('총합',')[0-9.,]+억('\)\])", lambda m: m.group(1) + fmt(MITRA) + m.group(2), t, count=1)
book_lab = ns_book_label()
m_book = re.search(r"\(auri\('Cursed_Red_Spellbook'\),'마도서'[\s\S]*?\),\n", t)
if not m_book:
    raise SystemExit("gen_acc 마도서 항목을 찾지 못함")
chunk = m_book.group(0)
chunk2 = re.sub(r"\[\('총합','[0-9.,]+억'\)\]", "[('총합','" + fmt(BOOK) + "')]", chunk, count=1)
chunk2 = re.sub(r"[0-9]+급 추옵", lambda m: book_lab, chunk2)
t = t[:m_book.start()] + chunk2 + t[m_book.end():]
# 마이링 / 가엔링 / 데브펜 full tuples - replace the three item entries
def g44_s(d):
    return fmt(d["g44"]) if d.get("g44") is not None else "미입력"
my_new = (
    f"(auri('Meister_Ring'),'마이링','마이스터링','잠재능력','44%급 · 스타포스',(22,24),\n"
    f" [('pot','44%급','{g44_s(MY)}',''),('star','22성','{fmt(MY['s22'])}',''),('star','23성','{fmt(MY['s23'])}',''),('star','24성','{fmt(MY['s24'])}','')],[('22성 총합','{fmt(MY_T['s22'])}'),('23성 총합','{fmt(MY_T['s23'])}'),('24성 총합','{fmt(MY_T['s24'])}')],'(+22~24)'),"
)
ga_new = (
    f"(auri('Guardian_Angel_Ring'),'가엔링','가디언 엔젤 링','잠재능력','44%급 · 스타포스',(22,24),\n"
    f" [('pot','44%급','{g44_s(GA)}',''),('star','22성','{fmt(GA['s22'])}',''),('star','23성','{fmt(GA['s23'])}',''),('star','24성','{fmt(GA['s24'])}','')],[('22성 총합','{fmt(GA_T['s22'])}'),('23성 총합','{fmt(GA_T['s23'])}'),('24성 총합','{fmt(GA_T['s24'])}')],'(+22~24)'),"
)
dv_new = (
    f"(auri('Daybreak_Pendant'),'데브펜','데이브레이크 펜던트','잠재능력','44%급 · 스타포스',(22,24),\n"
    f" [('pot','44%급','{g44_s(DV)}',''),('star','22성','{fmt(DV['s22'])}',''),('star','23성','{fmt(DV['s23'])}',''),('star','24성','{fmt(DV['s24'])}','')],[('22성 총합','{fmt(DV_T['s22'])}'),('23성 총합','{fmt(DV_T['s23'])}'),('24성 총합','{fmt(DV_T['s24'])}')],'(+22~24)'),"
)
t = re.sub(r"\(auri\('Meister_Ring'\),[^\n]*\n[^\n]*\),\n", my_new + "\n", t, count=1, flags=re.S)
t = re.sub(r"\(auri\('Guardian_Angel_Ring'\),[^\n]*\n[^\n]*\),\n", ga_new + "\n", t, count=1, flags=re.S)
t = re.sub(r"\(auri\('Daybreak_Pendant'\),[^\n]*\n[^\n]*\),\n", dv_new + "\n", t, count=1, flags=re.S)
p.write_text(t)
print("updated gen_acc.py")

# ---- gen_drome.py ----
p = B / "gen_drome.py"
t = p.read_text()
repls = {
    "('가격','63억')": f"('가격','{fmt(DROME['쌍드 데브펜'])}')",
    "('가격','50억')": f"('가격','{fmt(DROME['쌍드 커포링'])}')",
    "('가격','40억')": "PLACEHOLDER_40",
}
# 40억 appears many times - replace in order of appearance in ORDER
# 쌍드 커포링 is 50, then 파풀 40, 루컨 48, 가엔 40, 마이 40, 실블 40
# After first 50 and 63 replaced, remaining 40s and 48
t2 = t
drome_named = [
    ("쌍드 데브펜", "쌍드 데브펜"),
    ("쌍드 커포링", "쌍드 커포링"),
    ("드메 파풀마 / 블빈마", "파풀마 / 블빈마"),
    ("드메 루컨마", "루컨마"),
    ("드메 가엔링", "가엔링"),
    ("드메 마이링", "마이링"),
    ("드메 실블링", "실블링"),
]
for label, key in drome_named:
    t2, nrep = re.subn(
        rf"('{re.escape(label)}',[\s\S]*?)\('가격','[0-9.]+억'\)",
        lambda m, v=DROME[key]: m.group(1) + f"('가격','{fmt(v)}')",
        t2, count=1)
    if nrep != 1:
        raise SystemExit(f"drome price replace failed: {label} ({nrep})")
p.write_text(t2)
print("updated gen_drome.py", "price count replaced")

# ---- gen_partial.py ----
p = B / "gen_partial.py"
t = p.read_text()
chd = []
for n in CH_NAMES:
    d = V[n]
    fl = "None" if d["fl"] is None else f"({d['fl']:g},{FLAME})"
    chd.append(
        f"('{d['full']}','{n}',D['{d['ic']}'],({d['top']:g},{POT}),{eddy_price(n):g},False,{fl},{S18[n]:g},'33% 전승','{eddy_label(n)}',"
        + (f"'{d['fl_l'].replace(' 전승','')}'" if d["fl"] is not None else "''")
        + ")"
    )
# wait original: '160급 추옵' without 전승
# I used replace already
etd = []
et_flabel = {
    "모자": "4초+힘10% 전승",
    "장갑": "크크힘 전승",
    "상의": "36% 전승",
    "하의": "36% 전승",
    "신발": "36% 전승",
    "망토": "36% 전승",
    "견장": "36% 전승",
}
et_alabel = {
    "모자": "1초+힘12↑ 에디",
    "장갑": "크힘13↑ 에디",
    "상의": "20%↑ 에디",
    "하의": "20%↑ 에디",
    "신발": "20%↑ 에디",
    "망토": "20%↑ 에디",
    "견장": "20%↑ 에디",
}
for n in ET_ORDER:
    d = ETV[n]
    fl = "None" if d["fl"] is None else f"({d['fl']:g},{FLAME})"
    fll = "'206급 추옵'" if d["fl"] is not None else "''"
    etd.append(
        f"('에테르넬 {n}','{n}',euri('{d['file']}'),({d['top']:g},{POT}),{d['add']:g},False,{fl},{S18[n]:g},'{et_flabel[n]}','{et_alabel[n]}',{fll})"
    )
t = replace_list(t, "CHD", chd)
t = replace_list(t, "ETD", etd)
t = re.sub(r"✦ 2026\.\d{2}\.\d{2} 기준 ✦", f"✦ {DATE} 기준 ✦", t)
p.write_text(t)
print("updated gen_partial.py")

# ---- day1 scripts ----
def patch_day1(path):
    t = path.read_text()
    chaos_src = "chaos_top={" + ",".join(f"'{n}':{V[n]['top']}+{POT}" for n in CH_NAMES) + "}"
    p4_src = "chaos_p4={" + ", ".join(f"'{n}': {chaos_p4[n]:g}" for n in CH_NAMES) + "}  # 거공은 ③(추옵 정보 없음)"
    t = re.sub(r"chaos_top=\{[^}]+\}", chaos_src, t, count=1)
    t = re.sub(r"chaos_p4=\{[^}]+\}  # 거공은 ③\(추옵 정보 없음\)", p4_src, t, count=1)
    t = re.sub(r"\('보조 \(공21 보30 / 공21\)',[0-9.]+,[0-9.]+,", lambda m: f"('보조 (공21 보30 / 공21)',{ADELE:g},{ADELE:g},", t, count=1)
    book_lab = ns_book_label()
    t = re.sub(r"\('마도서 \([^']*추옵\)',[0-9.]+,[0-9.]+,", f"('마도서 ({book_lab})',{BOOK:g},{BOOK:g},", t, count=1)
    t = re.sub(r"바로 <b>[0-9]+급 추옵</b>", lambda m: f"바로 <b>{book_lab}</b>", t)
    t = re.sub(r"\('드메 셋팅 8종',\d+,\d+,", f"('드메 셋팅 8종',{DROME_SUM:g},{DROME_SUM:g},", t, count=1)
    t = re.sub(r"\('미트라 \(공33 / 공21\)',[0-9.]+,[0-9.]+,'원모님 제공 가격 [^']+'", f"('미트라 (공33 / 공21)',{MITRA:g},{MITRA:g},'원모님 제공 가격 {fmt(MITRA)}'", t, count=1)
    t = re.sub(r"\('에테 모자',[0-9.]+,[0-9.]+,", f"('에테 모자',{HAT_MIN:g},{HAT_MAX:g},", t, count=1)
    t = re.sub(r"\('창세의 뱃지',0,[0-9.]+,", f"('창세의 뱃지',0,{BADGE:g},", t, count=1)
    t = re.sub(r"최대 [0-9.]+억 상한", f"최대 {fmt(BADGE)} 상한", t)
    t = re.sub(r"<b>[0-9.]+억보다 낮으면</b>", f"<b>{fmt(BADGE)}보다 낮으면</b>", t)
    t = re.sub(r"'0 ~ [0-9.]+억'", f"'0 ~ {fmt(BADGE)}'", t)
    t = re.sub(r"✦ 2026\.\d{2}\.\d{2} 기준 ✦", f"✦ {DATE} 기준 ✦", t)
    t = re.sub(r"EXTRA=[0-9.+]+  # 마라벨 \+ 부티크 액션 칭호 \+ 펫\(자석펫\+D라벨\)",
               f"EXTRA={MARABEL:g}+{BOUTIQUE:g}+{PET:g}  # 마라벨 + 부티크 액션 칭호 + 펫(자석펫+D라벨)", t, count=1)
    # 에공삼 note still 1,553억
    path.write_text(t)
    print("updated", path.name)

patch_day1(B / "gen_day1.py")
patch_day1(B / "gen_day1_grouped.py")

# gen_top 의 18성 비용도 입력판 값으로
p = B / "gen_top.py"
t = p.read_text()
s18_src = "S18={" + ",".join(f"'{n}':{S18[n]:g}" for n in ["루컨","마깃","몽벨","거공","고근","커포","모자"]) + "}"
t2, nrep = re.subn(r"S18=\{[^}]+\}", s18_src, t, count=1)
if nrep != 1:
    raise SystemExit(f"gen_top S18 replace failed {nrep}")
p.write_text(t2)
print("updated gen_top S18", s18_src)

# ---- dates in remaining gens ----
for name in ["gen_top.py", "gen_main.py", "gen_drome.py"]:
    p = B / name
    t = re.sub(r"✦ 2026\.\d{2}\.\d{2} 기준 ✦", f"✦ {DATE} 기준 ✦", p.read_text())
    p.write_text(t)
    print("date", name)

# ---- gen_main 에공삼 (전승권은 입력값) ----
p = B / "gen_main.py"
t = p.read_text()
# (웹 생성기) 실제 줄 모양에 맞춘 정규식 — 에디 공 30%·전승·총합을 입력값으로 (예전 패턴은 줄 모양이 달라 안 바뀌었음)
t, _n = re.subn(
    r"\[\('add','에디 공 30%','[^']+',''\),\('pot','전승','[^']+',''\)\],\[\('총합','[^']+'\)\]",
    lambda m: f"[('add','에디 공 30%','{fmt(MITRA_ADD)}',''),('pot','전승','{fmt(POT)}','')],[('총합','{fmt(MITRA_EGONG)}')]",
    t, count=1)
if _n != 1:
    raise SystemExit("gen_main 에공삼 줄을 찾지 못함")
p.write_text(t)
print("updated gen_main 에공삼")

# day1 에공삼 안내 숫자
for name in ("gen_day1.py", "gen_day1_grouped.py"):
    p = B / name
    t = re.sub(r"에공삼 미트라 [0-9,.]+억", f"에공삼 미트라 {fmt(MITRA_EGONG)}", p.read_text(), count=1)
    p.write_text(t)
    print("egong note", name)

# ---- gen_compare.py ----
# previous = 2026.12.01 values (직전 저장 2026-12-06 00:57)
PREV = {
    "루컨": {"top": 120, "add_used": 330, "add_l": "18%↑ 에디", "fl": 50, "t18": 592.2},
    "마깃": {"top": 145, "add_used": 240, "add_l": "렙당2+12% 에디 ※", "fl": 70, "t18": 553.6},
    "몽벨": {"top": 165, "add_used": 330, "add_l": "렙당2+12% 에디 ※", "fl": 185, "t18": 791.3},
    "거공": {"top": 168, "add_used": 320, "add_l": "렙당2+12% 에디 ※", "fl": None, "t18": 573.3},
    "고근": {"top": 175, "add_used": 320, "add_l": "렙당2+12% 에디 ※", "fl": 80, "t18": 682.9},
    "커포": {"top": 165, "add_used": 350, "add_l": "18%↑ 에디", "fl": 111, "t18": 726.1},
}
PREV_ET = {
    "모자": {"top": 565, "add": 480, "fl": 60, "tot": 1214, "tot_l": "18성 총합"},
    "장갑": {"top": 370, "add": 800, "fl": 150, "tot": 1752.8, "tot_l": "22성 총합"},
    "상의": {"top": 265, "add": 550, "fl": 60, "tot": 1259.3, "tot_l": "22성 총합"},
    "하의": {"top": 190, "add": 470, "fl": 60, "tot": 1104.3, "tot_l": "22성 총합"},
    "신발": {"top": 270, "add": 600, "fl": 140, "tot": 1442.8, "tot_l": "22성 총합"},
    "망토": {"top": 215, "add": 650, "fl": 145, "tot": 1442.8, "tot_l": "22성 총합"},
    "견장": {"top": 185, "add": 550, "fl": None, "tot": 1093.3, "tot_l": "22성 총합"},
}

# ---- (웹 생성기) 직전 저장 시세 ----
# 홈페이지가 직전 저장 시세(D1 k='prev')로 같은 계산을 한 번 더 돌려 PREV_NS 로 넘겨 준다.
# 없으면 위의 예전 고정값을 그대로 쓴다.
def _g(x):
    return "None" if x is None else f"{x:g}"
PV = {
    "ADELE": 300, "MITRA": 950, "MITRA_ADD": 1500, "POT": 53, "MITRA_EGONG": 1553, "BOOK": 200,
    "UNC_WANJE": 850, "UNC_WANJAK": 790, "UNC_USED": 790,
    "MY_G44": None, "MY": {"s22": 54.4, "s23": 115.5, "s24": 318.1}, "MY_T22": 54.4,
    "GA_G44": None, "GA": {"s22": 80, "s23": 170.1, "s24": 467.7}, "GA_T22": 80,
    "DV_G44": None, "DV": {"s22": 54, "s23": 114.4, "s24": 314.8}, "DV_T22": 54,
    "DROME": {"쌍드 데브펜": 60, "쌍드 커포링": 50, "파풀마 / 블빈마": 55, "루컨마": 46, "가엔링": 41, "마이링": 42, "실블링": 65},
    "BADGE": 180, "MARABEL": 150, "BOUTIQUE": 85, "PET": 170.2,
    "TOP_SUM": 7561.8, "MAIN_SUM": 9648.3, "DROME_SUM": 359, "G_MIN": 4568.2, "G_MAX": 7802.9,
}
_PN = globals().get("PREV_NS")
if _PN:
    _pdate = _PN.get("DATE") or PREV_DATE
    PREV_DATE = "직전 저장" if _pdate == DATE else _pdate
    PREV = {n: {"top": _PN["V"][n]["top"], "add_used": _PN["eddy_price"](n), "fl": _PN["V"][n]["fl"], "t18": _PN["tot_ch18"](n)} for n in CH_NAMES}
    PREV_ET = {n: {"top": _PN["ETV"][n]["top"], "add": _PN["ETV"][n]["add"], "fl": _PN["ETV"][n]["fl"],
                   "tot": _PN["tot_et18"](n) if n == "모자" else _PN["tot_et"](n),
                   "tot_l": "18성 총합" if n == "모자" else "22성 총합"} for n in ET_ORDER}
    _pe = _PN["EDDY2"]
    PV = {
        "ADELE": _PN["ADELE"], "MITRA": _PN["MITRA"], "MITRA_ADD": _PN["MITRA_ADD"], "POT": _PN["POT"],
        "MITRA_EGONG": _PN["MITRA_EGONG"], "BOOK": _PN["BOOK"],
        "UNC_WANJE": _PN["UNC_WANJE"], "UNC_WANJAK": _PN["UNC_WANJAK"],
        "UNC_USED": _PN["UNC_WANJAK"] if _pe["언컨"][2] else _PN["UNC_WANJE"],
        "MY_G44": _PN["MY"].get("g44"), "MY": _PN["MY"], "MY_T22": _PN["MY_T"]["s22"],
        "GA_G44": _PN["GA"].get("g44"), "GA": _PN["GA"], "GA_T22": _PN["GA_T"]["s22"],
        "DV_G44": _PN["DV"].get("g44"), "DV": _PN["DV"], "DV_T22": _PN["DV_T"]["s22"],
        "DROME": _PN["DROME"],
        "BADGE": _PN["BADGE"], "MARABEL": _PN["MARABEL"], "BOUTIQUE": _PN["BOUTIQUE"], "PET": _PN["PET"],
        "TOP_SUM": _PN["TOP_SUM"], "MAIN_SUM": _PN["MAIN_SUM"], "DROME_SUM": _PN["DROME_SUM"],
        "G_MIN": _PN["G_MIN"], "G_MAX": _PN["G_MAX"],
    }

# label with ※ if adopted now
def add_l_now(n):
    return "렙당2+12% 에디 ※" if EDDY2[n][2] else "18%↑ 에디"

# If label changed between prev and now, still one row - use current label style like previous script did (each item had its then-current label, comparing prices of the used eddy)
# When adoption changes, the compared "add" values are the used prices (not always same label). We'll use now label for the row, comparing previously used price vs now used price.

chaos_src_lines = []
icons_ch = {"루컨": "D['lcm']", "마깃": "D['eye']", "몽벨": "D['belt']", "거공": "D['terror']", "고근": "D['sos']", "커포": "D['cfe']"}
for n in CH_NAMES:
    pr = PREV[n]
    rows = [f"(P,'33% 전승',{_g(pr['top'])},{V[n]['top']:g})"]
    # If both sides adopted or both not, one row. Always compare used eddy prices.
    # If labels differ, still one row with now label (and prev used value).
    rows.append(f"(A,'{add_l_now(n)}',{_g(pr['add_used'])},{eddy_price(n):g})")
    if V[n]["fl"] is not None:
        rows.append(f"(F,'{V[n]['fl_l'].replace(' 전승','')}',{_g(pr['fl'])},{V[n]['fl']:g})")
    rows.append(f"(T,'18성 총합',{_g(pr['t18'])},{tot_ch18(n):g})")
    chaos_src_lines.append(f"(({icons_ch[n]},),'{n}',[{','.join(rows)}])")

et_src_lines = []
et_icon = {
    "모자": "euri('Knight_Helm')", "장갑": "euri('Gloves')", "상의": "euri('Knight_Armor')",
    "하의": "euri('Knight_Pants')", "신발": "euri('Shoes')", "망토": "euri('Cape')", "견장": "euri('Shoulder')",
}
et_top_l = {"모자": "4초+힘10% 전승", "장갑": "크크힘 전승", "상의": "36% 전승", "하의": "36% 전승", "신발": "36% 전승", "망토": "36% 전승", "견장": "36% 전승"}
et_add_l = {"모자": "1초+힘12↑ 에디", "장갑": "크힘13↑ 에디", "상의": "20%↑ 에디", "하의": "20%↑ 에디", "신발": "20%↑ 에디", "망토": "20%↑ 에디", "견장": "20%↑ 에디"}
for n in ET_ORDER:
    pr = PREV_ET[n]
    d = ETV[n]
    rows = [f"(P,'{et_top_l[n]}',{_g(pr['top'])},{d['top']:g})", f"(A,'{et_add_l[n]}',{_g(pr['add'])},{d['add']:g})"]
    if d["fl"] is not None:
        rows.append(f"(F,'206급 추옵',{_g(pr['fl'])},{d['fl']:g})")
    now_tot = tot_et18(n) if n == "모자" else tot_et(n)
    rows.append(f"(T,'{pr['tot_l']}',{_g(pr['tot'])},{now_tot:g})")
    et_src_lines.append(f"(({et_icon[n]},),'{n}',[{','.join(rows)}])")

def _now44(x):
    return "None" if x is None else f"{x:g}"
acc_src = f"""ACC=[((auri('Noble_Bladebinder'),),'아델 보조',[(T,'공21 보30 / 공21',{_g(PV['ADELE'])},{ADELE:g})]),
((auri('Mitras_Rage_Warrior'),),'미트라',[(T,'챌섭 공33/공21',{_g(PV['MITRA'])},{MITRA:g}),(A,'본섭 에디 공 30%',{_g(PV['MITRA_ADD'])},{MITRA_ADD:g}),(P,'본섭 전승',{_g(PV['POT'])},{POT:g}),(T,'본섭 에공삼 추가',{_g(PV['MITRA_EGONG'])},{MITRA_EGONG:g})]),
((auri('Cursed_Red_Spellbook'),),'마도서',[(T,'{BOOK_LABEL}',{_g(PV['BOOK'])},{BOOK:g})]),
((auri('Total_Control'),),'언컨',[(T,'완제 시세',{_g(PV['UNC_WANJE'])},{UNC_WANJE:g}),(T,'완작 (렙당2+12%)',{_g(PV['UNC_WANJAK'])},{UNC_WANJAK:g}),(T,'채용 시세',{_g(PV['UNC_USED'])},{UNC_WANJAK if EDDY2['언컨'][2] else UNC_WANJE:g})]),
((auri('Meister_Ring'),),'마이링',[(P,'44%급',{_g(PV['MY_G44'])},{_now44(MY.get('g44'))}),(S,'22성',{_g(PV['MY']['s22'])},{MY['s22']:g}),(S,'23성',{_g(PV['MY']['s23'])},{MY['s23']:g}),(S,'24성',{_g(PV['MY']['s24'])},{MY['s24']:g}),(T,'22성 총합',{_g(PV['MY_T22'])},{MY_T['s22']:g})]),
((auri('Guardian_Angel_Ring'),),'가엔링',[(P,'44%급',{_g(PV['GA_G44'])},{_now44(GA.get('g44'))}),(S,'22성',{_g(PV['GA']['s22'])},{GA['s22']:g}),(S,'23성',{_g(PV['GA']['s23'])},{GA['s23']:g}),(S,'24성',{_g(PV['GA']['s24'])},{GA['s24']:g}),(T,'22성 총합',{_g(PV['GA_T22'])},{GA_T['s22']:g})]),
((auri('Daybreak_Pendant'),),'데브펜',[(P,'44%급',{_g(PV['DV_G44'])},{_now44(DV.get('g44'))}),(S,'22성',{_g(PV['DV']['s22'])},{DV['s22']:g}),(S,'23성',{_g(PV['DV']['s23'])},{DV['s23']:g}),(S,'24성',{_g(PV['DV']['s24'])},{DV['s24']:g}),(T,'22성 총합',{_g(PV['DV_T22'])},{DV_T['s22']:g})])]"""

drome_src = f"""DROME=[((auri('Daybreak_Pendant'),),'쌍드 데브펜',[(T,'가격',{_g(PV['DROME'].get('쌍드 데브펜'))},{DROME['쌍드 데브펜']:g})]),
((auri('cfe'),),'쌍드 커포링',[(T,'가격',{_g(PV['DROME'].get('쌍드 커포링'))},{DROME['쌍드 커포링']:g})]),
((auri('pap_bb'),),'파풀마 / 블빈마',[(T,'드메 가격',{_g(PV['DROME'].get('파풀마 / 블빈마'))},{DROME['파풀마 / 블빈마']:g})]),
((D['lcm'],),'루컨마',[(T,'드메 가격',{_g(PV['DROME'].get('루컨마'))},{DROME['루컨마']:g})]),
((auri('Guardian_Angel_Ring'),),'가엔링',[(T,'드메 가격',{_g(PV['DROME'].get('가엔링'))},{DROME['가엔링']:g})]),
((auri('Meister_Ring'),),'마이링',[(T,'드메 가격',{_g(PV['DROME'].get('마이링'))},{DROME['마이링']:g})]),
((auri('Silver_Blossom_Ring'),),'실블링',[(T,'드메 가격',{_g(PV['DROME'].get('실블링'))},{DROME['실블링']:g})])]"""

day1_src = f"""DAY1=[((D['genesis'],),'창세의 뱃지',[(T,'구매 상한',{_g(PV['BADGE'])},{BADGE:g})]),
((auri('Master_Abandon'),),'마라벨',[(T,'가격',{_g(PV['MARABEL'])},{MARABEL:g})]),
((auri('Boutique_Action_Title'),),'부티크 칭호',[(T,'가격',{_g(PV['BOUTIQUE'])},{BOUTIQUE:g})]),
((auri('Pring_LunaDream'),auri('Petit_Blood_LunaPetit')),'펫',[(T,'자석펫 + D라벨',{_g(PV['PET'])},{PET:g})])]"""

sum_src = f"""SUM=[((D['meso'],),'총합',[(T,'챌섭 1순위 14종',{_g(PV['TOP_SUM'])},{TOP_SUM:g}),(T,'본섭 리프 후 7종',{_g(PV['MAIN_SUM'])},{MAIN_SUM:g}),(T,'챌섭 드메셋팅',{_g(PV['DROME_SUM'])},{DROME_SUM:g}),(T,'첫날 메소 최소',{_g(PV['G_MIN'])},{G_MIN:g}),(T,'첫날 메소 최대',{_g(PV['G_MAX'])},{G_MAX:g})])]"""

adopted_kr = "·".join(n for n, *_ in sorted(((n, EDDY2[n]) for n in EDDY2 if EDDY2[n][2]), key=lambda x: (x[1][0], x[0])))
not_ad = "·".join(n for n, *_ in sorted(((n, EDDY2[n]) for n in EDDY2 if not EDDY2[n][2]), key=lambda x: (x[1][0], x[0])))
unc_note = f"언컨은 완작 {fmt(UNC_WANJAK)} 채용" if EDDY2["언컨"][2] else f"언컨은 완제 {fmt(UNC_WANJE)} 미채용"
NOTE1 = f"※ 렙당2+12% 에디는 기존 에디(또는 완제)보다 가장 많이 싸지는 5개만 채용 ({adopted_kr}) · 챌섭 1순위(모자·칠흑) 총합은 18성 기준"
NOTE2 = f"※ 미트라는 챌섭 1순위에 공33/공21만, 에공삼 추가 비용은 본섭 리프 후 · {unc_note} · {not_ad}는 미채용"

p = B / "gen_compare.py"
t = p.read_text()
t = t.replace("# 이전 시세(원본 템플릿, 2026.11.24 기준) 대비 이번 시세(2026.11.27) 변동 비교표 2장",
              f"# 이전 시세({PREV_DATE} 기준) 대비 이번 시세({DATE}) 변동 비교표 2장")
t = replace_list(t, "CHAOS", chaos_src_lines)
t = replace_list(t, "ETER", et_src_lines)
# ACC, DROME, DAY1, SUM are assignments starting at beginning of line
def replace_assign(src, name, new):
    m = re.search(rf"^{name}=\[", src, re.M)
    if not m:
        raise SystemExit(f"cannot find assign {name}")
    start = m.start()
    i = m.end()
    depth = 1
    while i < len(src) and depth:
        if src[i] == "[":
            depth += 1
        elif src[i] == "]":
            depth -= 1
        i += 1
    return src[:start] + new + src[i:]

t = replace_assign(t, "ACC", acc_src)
t = replace_assign(t, "DROME", drome_src)
t = replace_assign(t, "DAY1", day1_src)
t = replace_assign(t, "SUM", sum_src)
t = re.sub(r"prev_top=[0-9.]+", f"prev_top={_g(PV['TOP_SUM'])}", t, count=1)
t = re.sub(r"now_top=[0-9.]+", f"now_top={TOP_SUM:g}", t, count=1)
t = re.sub(r"NOTE1='[^']*'", f"NOTE1='{NOTE1}'", t, count=1)
t = re.sub(r"NOTE2='[^']*'", f"NOTE2='{NOTE2}'", t, count=1)
t = re.sub(r"2026\.\d{2}\.\d{2} 기준 → 2026\.\d{2}\.\d{2} 기준", f"{PREV_DATE} 기준 → {DATE} 기준", t)
t = re.sub(r"✦ 2026\.\d{2}\.\d{2} 기준 ✦", f"✦ {DATE} 기준 ✦", t)
t = re.sub(r"이전 = 2026\.\d{2}\.\d{2} 기준 시세", f"이전 = {PREV_DATE} 기준 시세", t)
p.write_text(t)
print("updated gen_compare.py")
print("NOTE1", NOTE1)
print("NOTE2", NOTE2)

# save snapshot
snap = {
    "기준_날짜": DATE,
    "저장일": "2026-12-06",
    "단위": "억",
    "채용": {n: {"순위": EDDY2[n][0], "가격": EDDY2[n][1], "채용": EDDY2[n][2], "절감": EDDY2[n][3]} for n in EDDY2},
    "총합": {"챌섭_1순위_14종": TOP_SUM, "본섭_리프_후_7종": MAIN_SUM, "드메": DROME_SUM, "첫날_최소": G_MIN, "첫날_최대": G_MAX},
    "항목": TOP_ITEMS,
    "본섭": MAIN_ITEMS,
    "부분완작_칠흑": {n: list(partial_vals(n)) for n in CH_NAMES},
}
Path("/workspace/chal_canvas").mkdir(parents=True, exist_ok=True)
json.dump(snap, open(B / "latest_prices_20261201.json", "w"), ensure_ascii=False, indent=2)
json.dump(snap, open(B / "latest_prices_20261206.json", "w"), ensure_ascii=False, indent=2)
json.dump(snap, open("/workspace/chal_canvas/latest_prices_20261201.json", "w"), ensure_ascii=False, indent=2)
json.dump(snap, open("/workspace/chal_canvas/latest_prices_20261206.json", "w"), ensure_ascii=False, indent=2)
print("wrote snapshots")
