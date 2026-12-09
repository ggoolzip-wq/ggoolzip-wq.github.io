# 홈페이지(Pyodide)에서 챌섭 시세 사진 HTML 8장을 만든다.
# 봇이 쓰던 /workspace/maple_item_1129 생성기를 그대로 돌린다(계산·디자인 동일).
# 매번 처음 받은 원본 파일로 되돌린 뒤 돌려서, 생성기가 자기 파일을 고쳐 쓰는 방식이어도 결과가 매번 같다.
import os, re, sys, json

B = "/workspace/maple_item_1129"
OUT = "/tmp/sise_out"
HTMLS = [
    "price_change_1.html", "price_change_2.html",
    "challenger_top_v2.html", "challenger_drome_v2.html",
    "main_after_reef_v2.html", "partial_costs_v2.html",
    "day1_todo_v2.html", "day1_todo_grouped_v2.html",
]
GENS = ["gen_partial.py", "gen_top.py", "gen_main.py", "gen_drome.py",
        "gen_day1.py", "gen_day1_grouped.py", "gen_compare.py"]
_PRISTINE = {}

def _snapshot():
    if _PRISTINE:
        return
    for n in os.listdir(B):
        if n.endswith(".py"):
            with open(f"{B}/{n}", encoding="utf-8") as f:
                _PRISTINE[n] = f.read()

def _reset():
    for n, src in _PRISTINE.items():
        with open(f"{B}/{n}", "w", encoding="utf-8") as f:
            f.write(src)

def _set_d1(data, updated_kst, tag):
    os.makedirs(f"{B}/work/web", exist_ok=True)
    path = f"{B}/work/web/d1_{tag}.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False)
    p = f"{B}/load_current_d1.py"
    with open(p, encoding="utf-8") as f:
        t = f.read()
    t = re.sub(r'^D1_PATH = Path\("[^"]*"\)', lambda m: f'D1_PATH = Path("{path}")', t, count=1, flags=re.M)
    t = re.sub(r'^UPDATED_KST = "[^"]*"', lambda m: f'UPDATED_KST = "{updated_kst}"', t, count=1, flags=re.M)
    with open(p, "w", encoding="utf-8") as f:
        f.write(t)

def _run(name, extra=None):
    # 상자에서는 스크립트마다 새 python 프로세스였으므로 모듈 상태를 비운다.
    for m in ("load_current_d1", "sise_runtime", "chal_vals"):
        sys.modules.pop(m, None)
    if B not in sys.path:
        sys.path.insert(0, B)
    os.chdir(B)
    path = f"{B}/{name}"
    ns = {"__name__": "__main__", "__file__": path, "__builtins__": __builtins__}
    if extra:
        ns.update(extra)
    with open(path, encoding="utf-8") as f:
        code = compile(f.read(), path, "exec")
    exec(code, ns)
    return ns

def generate(cur_json, cur_kst, prev_json=None, prev_kst=None):
    _snapshot()
    os.makedirs("/workspace/chal_canvas", exist_ok=True)
    prev_ns = None
    if prev_json:
        _reset()
        _set_d1(json.loads(prev_json), prev_kst or "", "prev")
        prev_ns = _run("build_sise.py")
    _reset()
    _set_d1(json.loads(cur_json), cur_kst or "", "current")
    _run("build_sise.py", {"PREV_NS": prev_ns} if prev_ns else None)
    for g in GENS:
        _run(g)
    os.environ["SISE_OUT"] = OUT
    os.makedirs(OUT, exist_ok=True)
    _run("inject_mepo_tax.py")
    out = {}
    for n in HTMLS:
        with open(f"{OUT}/{n}", encoding="utf-8") as f:
            out[n] = f.read()
    _reset()
    return json.dumps(out, ensure_ascii=False)
