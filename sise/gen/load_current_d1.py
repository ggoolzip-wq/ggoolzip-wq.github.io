# 원모가 저장한 D1 챌섭 시세만 읽는다. 자동 수집·추측 금지.
from pathlib import Path
import json

D1_PATH = Path("/workspace/maple_item_1129/work/auto_20261209/d1_current.json")
UPDATED_KST = "2026-12-09 17:08:51"

CHAL_TICKETS = {"x0": "", "x1": "53", "x2": "26"}
NAME_MAP = {"루컨마": "루컨", "마깃안": "마깃"}

def _num(v):
    if v is None or v == "":
        return None
    try:
        return float(str(v).replace(",", "").replace("억", "").strip())
    except Exception:
        return None

def load(path=None):
    data = json.loads(Path(path or D1_PATH).read_text())
    vals = dict(data.get("vals") or {})
    for k, d in CHAL_TICKETS.items():
        if k not in vals:
            vals[k] = d
    return data, vals

def field_map(data, vals):
    """항목명 → {라벨: 숫자 또는 None}"""
    out = {}
    for g in data.get("groups") or []:
        for it in g.get("items") or []:
            n = NAME_MAP.get(it.get("n"), it.get("n"))
            row = out.setdefault(n, {})
            for f in it.get("f") or []:
                lab = f.get("l") or ""
                vid = f.get("id")
                row[lab] = _num(vals.get(vid, ""))
                if f.get("r"):
                    row["에디채용"] = _num(vals.get(vid + "_r", ""))
    return out

def apply_to_build(ns):
    """build_sise 의 전역값을 현재 D1으로 덮어 쓴다."""
    import sise_runtime as sr
    data, vals = load()
    fmap = field_map(data, vals)
    pot = _num(vals.get("x1"))
    flame = _num(vals.get("x2"))
    ns["POT"] = pot if pot is not None else 53
    ns["FLAME"] = flame if flame is not None else 26
    def _image_date(kst, form_date=None):
        # 입력판 기준 날짜가 연.월.일까지 있으면 그 날짜를 쓴다.
        # (이번 저장: 입력판 날짜 2026.12.06, 저장 시각 2026-12-08 13:25:54)
        fd = (form_date or "").strip()
        if fd.count(".") == 2 and all(part.isdigit() for part in fd.split(".")):
            return fd
        if kst:
            d = kst.split()[0].replace("-", ".")
            if d.count(".") == 2:
                return d
        return ns.get("DATE") or "2026.12.06"
    ns["DATE"] = _image_date(UPDATED_KST, data.get("date"))
    ns["UPDATED_KST"] = UPDATED_KST
    sr.MEPO = _num(vals.get("x0"))
    sr.DATE = ns["DATE"]
    sr.PREV_DATE = ns.get("PREV_DATE") or sr.PREV_DATE
    sr.UPDATED_KST = UPDATED_KST

    if "V" not in ns:
        return {"partial": True}
    V = ns["V"]
    for short, d in V.items():
        row = fmap.get(short) or {}
        if row.get("33% 전승") is not None:
            d["top"] = row["33% 전승"]
        if row.get("18%↑ 에디") is not None:
            d["add"] = row["18%↑ 에디"]
        if row.get("에디채용") is not None:
            d["r"] = row["에디채용"]
        for lab in list(row):
            if "추옵 전승" in lab:
                d["fl"] = row[lab]
                d["fl_l"] = lab
        # 거공처럼 칸 자체가 없으면 fl 유지(원래 None)

    if "ETV" not in ns:
        return {"stage": "V"}
    ETV = ns["ETV"]
    et_top = {
        "모자": "4초+힘10% 전승",
        "장갑": "크크힘 전승",
        "상의": "36% 전승",
        "하의": "36% 전승",
        "신발": "36% 전승",
        "망토": "36% 전승",
        "견장": "36% 전승",
    }
    et_add = {
        "모자": "1초+힘12↑ 에디",
        "장갑": "크힘13↑ 에디",
        "상의": "20%↑ 에디",
        "하의": "20%↑ 에디",
        "신발": "20%↑ 에디",
        "망토": "20%↑ 에디",
        "견장": "20%↑ 에디",
    }
    for n, d in ETV.items():
        row = fmap.get(n) or {}
        if row.get(et_top.get(n, "")) is not None:
            d["top"] = row[et_top[n]]
        if row.get(et_add.get(n, "")) is not None:
            d["add"] = row[et_add[n]]
        if row.get("206급 추옵 전승") is not None:
            d["fl"] = row["206급 추옵 전승"]
        elif n == "견장":
            d["fl"] = None

    if "MY" not in ns:
        return {"stage": "ETV"}
    def ring_from(name, dest, fl_lab=None):
        row = fmap.get(name) or {}
        dest["g44"] = row.get("44%급")
        if row.get("22성") is not None:
            dest["s22"] = row["22성"]
        if row.get("23성") is not None:
            dest["s23"] = row["23성"]
        if row.get("24성") is not None:
            dest["s24"] = row["24성"]
        if fl_lab and row.get(fl_lab) is not None:
            dest["fl"] = row[fl_lab]

    ring_from("마이링", ns["MY"])
    ring_from("가엔링", ns["GA"])
    ring_from("데브펜", ns["DV"])
    # 44%급만 쓰는 항목은 입력판에 없는 옛 추옵을 더하지 않는다.
    for name, dest in (("마이링", ns["MY"]), ("가엔링", ns["GA"]), ("데브펜", ns["DV"])):
        row = fmap.get(name) or {}
        has_fl = any("추옵" in (lab or "") for lab in row)
        if dest.get("g44") is not None and not has_fl:
            dest["fl"] = None
    # 44%급이 비면 옛 33%+에디 값을 추측하지 않는다.
    for d in (ns["MY"], ns["GA"], ns["DV"]):
        d["top"] = d.get("g44") if d.get("g44") is not None else 0
        d["add"] = 0
        d["use_pot"] = d.get("g44") is not None  # 44%급은 전승권 합산 대상이 아님

    if "DROME" not in ns:
        return {"stage": "rings"}
    fmap_drome = {
        "쌍드 데브펜": "쌍드 데브펜",
        "쌍드 커포링": "쌍드 커포링",
        "드메 파풀마 / 블빈마": "파풀마 / 블빈마",
        "드메 루컨마": "루컨마",
        "드메 가엔링": "가엔링",
        "드메 마이링": "마이링",
        "드메 실블링": "실블링",
    }
    DROME = ns["DROME"]
    # 드메 항목명은 fmap 에 '드메 파풀마 / 블빈마' 등으로 들어 있음
    for src, dst in fmap_drome.items():
        row = fmap.get(src) or fmap.get(dst) or {}
        price = row.get("가격") or row.get("드메 가격")
        if price is not None:
            DROME[dst] = price

    def set_if(name, lab, dest_key=None):
        row = fmap.get(name) or {}
        v = row.get(lab)
        if v is not None:
            ns[dest_key or name] = v

    if (fmap.get("아델 보조") or {}).get("공21 보30 / 공21") is not None:
        ns["ADELE"] = fmap["아델 보조"]["공21 보30 / 공21"]
    if (fmap.get("미트라") or {}).get("33% 전승") is not None:
        ns["MITRA"] = fmap["미트라"]["33% 전승"]
    if (fmap.get("미트라") or {}).get("30% 에디") is not None:
        ns["MITRA_ADD"] = fmap["미트라"]["30% 에디"]

    # 칠흑·에테르넬 22성·18성: 입력판에 값이 있으면 그 값, 비우면 기존값 유지
    if "S22" in ns and "S18" in ns:
        for short in list(ns["S22"].keys()):
            row = fmap.get(short) or {}
            if row.get("22성") is not None:
                ns["S22"][short] = row["22성"]
            if row.get("18성") is not None:
                ns["S18"][short] = row["18성"]
    book_row = fmap.get("마도서") or {}
    book_label = None
    book_val = None
    for lab, v in book_row.items():
        if "추옵" in (lab or "") and v is not None:
            book_label = lab
            book_val = v
            break
    if book_val is not None:
        ns["BOOK"] = book_val
    if book_label:
        ns["BOOK_LABEL"] = book_label
    if (fmap.get("언컨") or {}).get("완제") is not None:
        ns["UNC_WANJE"] = fmap["언컨"]["완제"]
    if (fmap.get("언컨") or {}).get("완작 (렙당2 + 12% 에디)") is not None:
        ns["UNC_WANJAK"] = fmap["언컨"]["완작 (렙당2 + 12% 에디)"]
    if (fmap.get("창세의 뱃지") or {}).get("상한") is not None:
        ns["BADGE"] = fmap["창세의 뱃지"]["상한"]
    if (fmap.get("마라벨") or {}).get("가격") is not None:
        ns["MARABEL"] = fmap["마라벨"]["가격"]
    if (fmap.get("부티크 액션 칭호") or {}).get("가격") is not None:
        ns["BOUTIQUE"] = fmap["부티크 액션 칭호"]["가격"]
    if (fmap.get("펫 (자석펫 + D라벨)") or {}).get("합산") is not None:
        ns["PET"] = fmap["펫 (자석펫 + D라벨)"]["합산"]

    return {"data": data, "vals": vals, "fmap": fmap, "mepo": sr.MEPO, "pot": ns["POT"], "flame": ns["FLAME"]}
