# 생성된 시세 HTML에 메포 뱃지와 관세 줄을 넣는다.
# 메포 시세가 없으면 「메포 시세 미입력」. 관세는 전승권 비용을 뺀 아이템 가격의 10%.
# 맨 아래 전체 총합 칸에는 그 총합과 같은 기준의 항목별 관세를 합산해 「관세 합계」를 항상 표시한다.
import re, sys
import os
from pathlib import Path
import sise_runtime as sr
from sise_runtime import mepo_badge_css, mepo_badge_html, tax_html, tax_raw, tax_sum_html, parse_eok

B = Path("/workspace/maple_item_1129")
OUT = Path(os.environ.get("SISE_OUT", "/workspace/maple_item_1129/out_20261206"))
OUT.mkdir(parents=True, exist_ok=True)

HTMLS = [
    "price_change_1.html", "price_change_2.html",
    "challenger_top_v2.html", "challenger_drome_v2.html",
    "main_after_reef_v2.html", "partial_costs_v2.html",
    "day1_todo_v2.html", "day1_todo_grouped_v2.html",
]

TICKET_RE = re.compile(r"\+\s*([0-9.]+)\s*(?:<span class=\"u\">)?억")
# 라벨이 그냥 「전승」(에공삼 전승권)인 줄의 값. 「33% 전승」 같은 아이템 시세는 제외.
PASS_VAL_RE = re.compile(
    r'<span class="lab">(?:<i></i>)?전승</span>\s*<span class="val">([0-9,.]+)\s*(?:<span class="u">)?억'
)

# 카드 시작. class="it"만 쓰면 카드가 .tip 이라 문서 맨 앞부터 전승권을 누적하는 버그가 난다.
CARD_MARKERS = (
    'class="tip"', "class='tip'",
    'class="it"', "class='it'",
    'class="card"', "class='card'",
    'class="box"', "class='box'",
    "<article",
)

def tickets_in(chunk):
    s = 0
    for m in TICKET_RE.finditer(chunk):
        s += float(m.group(1))
    for m in PASS_VAL_RE.finditer(chunk):
        s += float(m.group(1).replace(",", ""))
    return s

def tickets_before(html, end):
    start = 0
    for mk in CARD_MARKERS:
        start = max(start, html.rfind(mk, 0, end))
    return tickets_in(html[start:end])

def inject_card_taxes(t):
    def add_tax(m):
        inner = re.sub(r"<[^>]+>", "", m.group(2))
        return m.group(1) + tax_html(inner, tickets_before(m.string, m.start()))
    # 카드 총합만 (전체 총합 .grand 는 합산 칸에서 따로)
    t = re.sub(
        r'(<div class="(?:tot|trow(?: big)?)">[\s\S]*?<b>([\s\S]*?)</b>\s*</div>)',
        add_tax, t)
    return t

def _tip_primary(tot_chunk):
    """한 카드(.tip)의 대표 총합(첫 칸)과 그 카드의 전승권."""
    tickets = tickets_in(tot_chunk)
    m = re.search(
        r'<div class="(?:tot|trow(?: big)?)">[\s\S]*?<b>([\s\S]*?)</b>',
        tot_chunk)
    if not m:
        m = re.search(r'<b>([\s\S]*?)</b>', tot_chunk)
    if not m:
        return None, tickets
    return parse_eok(re.sub(r'<[^>]+>', '', m.group(1))), tickets

def inject_grand_sums(t):
    """각 전체 총합 칸에, 그 앞에 있는 카드 대표 관세를 합산해 넣는다."""
    grands = list(re.finditer(r'<div class="grand">', t))
    if not grands:
        return t, []
    reports = []

    def region_sum(region):
        raw = 0.0
        parts = 0
        for tip in re.split(r'<div class="tip">', region)[1:]:
            tot, tickets = _tip_primary(tip)
            if tot is None:
                continue
            v = tax_raw(tot, tickets)
            if v is None:
                return None, parts
            raw += v
            parts += 1
        return raw, parts

    # 뒤에서부터 바꿔 위치가 밀리지 않게
    out = t
    bounds = [0] + [m.start() for m in grands]
    for i in range(len(grands) - 1, -1, -1):
        gm = grands[i]
        region = out[bounds[i]:gm.start()]
        raw, parts = region_sum(region)
        reports.append((parts, raw))
        # 카드가 없는 총합(첫날 구간 등)에는 0메포 합계를 넣지 않는다.
        if parts == 0:
            continue
        block = re.search(
            r'<div class="grand">[\s\S]*?<b([^>]*)>([^<]*)</b>\s*</div>',
            out[gm.start():])
        if not block:
            continue
        abs_start = gm.start() + block.start()
        abs_end = gm.start() + block.end()
        inner = block.group(0)
        # 이미 gsum 이 있으면 건너뜀
        if 'class="gsum"' in inner:
            continue
        inner = re.sub(
            r'<b([^>]*)>([^<]*)</b>\s*</div>\s*$',
            lambda m: f'<div class="gsum"><b{m.group(1)}>{m.group(2)}</b>{tax_sum_html(raw)}</div></div>',
            inner, count=1)
        out = out[:abs_start] + inner + out[abs_end:]
    reports.reverse()
    return out, reports

def inject(t):
    # 다시 넣기 전에 이전 삽입을 지운다.
    t = re.sub(r'<div class="mepoline[^"]*">[^<]*</div>', '', t)
    t = re.sub(r'<div class="tax[^"]*">[^<]*</div>', '', t)
    t = re.sub(r'<div class="gsum">(<b[^>]*>[^<]*</b>)</div>', r'\1', t)
    if "mepoline{" not in t and ".mepoline" not in t:
        if "</style>" in t:
            t = t.replace("</style>", mepo_badge_css() + "\n</style>", 1)
        else:
            t = mepo_badge_css() + t
    elif ".grand .gsum" not in t:
        t = t.replace("</style>", mepo_badge_css() + "\n</style>", 1)
    # 날짜 칩 뒤에 메포 시세 칩을 넣는다.
    t = re.sub(r'<div class="date">✦ ([0-9.]+) 기준 ✦</div><br><div class="kick">',
               lambda m: sr.date_insert().replace(sr.DATE, m.group(1), 1), t, count=1)
    t = inject_card_taxes(t)
    t, reports = inject_grand_sums(t)
    # 첫날 구간 총합 약 A억 ~ B억 (전체 합계와 별도)
    def add_range(m):
        a, b = parse_eok(m.group(2).replace("약","")), parse_eok(m.group(3).replace("약",""))
        if a is None or b is None:
            return m.group(1)
        if sr.MEPO is None:
            extra = '<div class="tax miss">메포 시세 미입력</div>'
        else:
            from sise_runtime import fmt_mepo
            extra = f'<div class="tax">관세 {fmt_mepo(a * 0.1 * sr.MEPO)} ~ {fmt_mepo(b * 0.1 * sr.MEPO)}</div>'
        return m.group(1) + extra
    t = re.sub(
        r'(<div class="grand">[\s\S]*?<b>(약?\s*[0-9,]+(?:\.[0-9]+)?억)\s*~\s*([0-9,]+(?:\.[0-9]+)?억)</b>\s*</div>)',
        add_range, t)
    return t, reports

def main():
    for name in HTMLS:
        src = B / name
        if not src.exists():
            print("skip missing", name)
            continue
        t, reports = inject(src.read_text(encoding="utf-8"))
        src.write_text(t, encoding="utf-8")
        (OUT / name).write_text(t, encoding="utf-8")
        has_badge = "mepoline" in t or "메포 시세" in t
        has_tax = "class=\"tax\"" in t or "메포 시세 미입력" in t
        sums = []
        for n, raw in reports:
            if raw is None:
                sums.append(f"{n}칸 미입력")
            else:
                from sise_runtime import fmt_mepo
                sums.append(f"{n}칸 {fmt_mepo(raw)}")
        print(name, "badge", has_badge, "tax", has_tax, "합계", ", ".join(sums) or "-", "mepo", sr.MEPO)
    print("MEPO", sr.MEPO, "DATE", sr.DATE, "UPDATED", sr.UPDATED_KST)

if __name__ == "__main__":
    # sise_runtime 값은 build_sise 가 이미 맞춰 두었을 수 있음. 없으면 D1에서 다시.
    if sr.UPDATED_KST == "":
        import load_current_d1
        data, vals = load_current_d1.load()
        def n(v):
            return load_current_d1._num(vals.get(v))
        sr.MEPO = n("x0")
        # 기준일은 생성기/저장 시각. 입력판 date 칸으로 덮어쓰지 않음.
        sr.UPDATED_KST = load_current_d1.UPDATED_KST
    main()
