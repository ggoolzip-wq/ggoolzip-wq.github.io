# 시세 이미지 공통: 메포 시세는 원모가 직접 입력한 값만 쓴다. 자동 수집 금지.
# 관세 = 아이템 가격(억) * 0.1 * (1억당 메포). 전승권 비용은 관세 없이 그대로 더한다.

MEPO = None  # 1억 메소당 메포. 없으면 None
DATE = "2026.12.06"
PREV_DATE = "2026.12.01"
UPDATED_KST = ""

def parse_eok(s):
    if s is None or s == "" or s == "—":
        return None
    try:
        return float(str(s).replace("억", "").replace(",", "").replace("+", "").strip())
    except Exception:
        return None

def fmt_mepo(v):
    n = int(round(v))
    return f"{n:,}메포"

def tax_html(tot, tickets=0):
    """tot는 '1,234억' 또는 숫자. tickets는 전승권(억). 관세는 아이템 가격에만."""
    tot_n = tot if isinstance(tot, (int, float)) else parse_eok(tot)
    if tot_n is None:
        return ""
    item = round(tot_n - (tickets or 0), 10)
    if item < 0:
        item = 0
    if MEPO is None:
        return '<div class="tax miss">메포 시세 미입력</div>'
    n=round(item * 0.1 * MEPO)
    return f'<div class="tax">관세 {n:,}메포</div>'

def tax_raw(tot, tickets=0):
    """전승권을 뺀 아이템 가격의 관세(메포, 반올림 전)."""
    tot_n = tot if isinstance(tot, (int, float)) else parse_eok(tot)
    if tot_n is None or MEPO is None:
        return None
    item = round(tot_n - (tickets or 0), 10)
    if item < 0:
        item = 0
    return item * 0.1 * MEPO

def tax_sum_html(raw_sum):
    """전체 총합 칸의 관세 합계. 메포가 없으면 미입력."""
    if MEPO is None or raw_sum is None:
        return '<div class="tax sum miss">메포 시세 미입력</div>'
    return f'<div class="tax sum">관세 합계 {fmt_mepo(raw_sum)}</div>'

def mepo_badge_css():
    return (
        ".tax{margin:6px 0 0 auto;text-align:right;font-weight:700;font-size:16px;color:#ffe9a8;letter-spacing:0}"
        ".tax.miss{color:#d9c38a;font-weight:700;font-size:16px}"
        ".trow .tax,.tot .tax{margin-left:auto}"
        ".grand .gsum{margin-left:auto;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:4px;min-width:0}"
        ".grand .gsum b{margin-left:0}"
        ".grand .tax.sum{margin:0;text-align:right;font-size:22px;line-height:1.2;color:#ffe9a8;white-space:nowrap;font-weight:700;letter-spacing:0;text-shadow:0 2px 0 #3a2200}"
        ".grand .tax.sum.miss{color:#d9c38a;text-shadow:none}"
        ".mepoline{display:inline-block;margin:0 0 10px 12px;font-weight:700;font-size:18px;color:#5a3300;padding:5px 18px 4px;border-radius:20px;background:linear-gradient(180deg,#fff8e0,#ffd98a);border:2px solid #fff;box-shadow:0 3px 0 #b97a12,0 6px 14px rgba(0,0,0,.3)}"
        ".mepoline.miss{background:linear-gradient(180deg,#efe6d2,#d9c8a0)}"
    )

def mepo_badge_html():
    if MEPO is None:
        return '<div class="mepoline miss">메포 시세 미입력</div>'
    when = f" · {UPDATED_KST} 저장" if UPDATED_KST else ""
    return f'<div class="mepoline">메포 시세 {MEPO:g} (1억 메소당){when}</div>'

def date_insert():
    return f'<div class="date">✦ {DATE} 기준 ✦</div>{mepo_badge_html()}<br><div class="kick">'
