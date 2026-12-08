# b470: 전투 분석(전투 시간·총합 데미지) 라이브 인식, 보스 줄 수정, 인분, 결정석 진행도 예상
import os, sys, json, time
from collections import Counter
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import unquote, urlparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _tutil
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDDIR = os.environ.get('B470_VIDDIR', '/home/ubuntu/.cursor/projects/agent-repos-ggoolzip-wq-github-io/uploads')
OUT = os.environ.get('B470_OUT', '/tmp/b470_shots')
os.makedirs(OUT, exist_ok=True)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
FAILS = []
def check(name, ok, extra=''):
    print(('PASS' if ok else 'FAIL'), name, extra, flush=True)
    if not ok: FAILS.append(name)

VIDS = [
    ('boss_1_b682.mp4', 'dusk', '더스크', '00:02:54', 86*10**12 + 1740*10**8),
    ('boss_2_82ae.mp4', 'lucid', '루시드', '00:02:02', 88*10**12 + 2486*10**8),
    ('boss_3_fc79.mp4', 'lotus', '스우', '00:00:53', 23*10**12 + 1196*10**8),
    ('boss_4_481d.mp4', 'blackmage', '검은 마법사', '00:05:56', 171*10**12 + 6633*10**8),
    ('boss_5_f63d.mp4', 'kalos', '감시자 칼로스', '00:07:51', 242*10**12 + 4221*10**8),
    ('boss_6_de03.mp4', 'adversary', '최초의 대적자', '00:10:36', 386*10**12 + 5960*10**8),
    ('boss_7_d49f.mp4', 'will', '윌', '00:03:25', 103*10**12 + 6375*10**8),
    ('boss_8_5b11.mp4', 'dunkel', '듄켈', '00:02:06', 110*10**12 + 2009*10**8),
    ('boss_9_d3c1.mp4', 'damien', '데미안', '00:00:36', 24*10**12 + 8741*10**8),
]
_only = [x for x in os.environ.get('B470_ONLY','').split(',') if x]
if _only:
    VIDS = [v for v in VIDS if any(x in v[0] for x in _only)]

class H(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = unquote(urlparse(path).path)
        if p.startswith('/vids/'):
            return os.path.join(VIDDIR, p[len('/vids/'):].lstrip('/'))
        return super().translate_path(path)
    def log_message(self, fmt, *args):
        pass

SETUP = """() => {
  const all = {};
  for (const b of BOSSES) {
    const d = b.diffs.includes('chaos') ? 'chaos' : (b.diffs.includes('hard') ? 'hard' : b.diffs[0]);
    all[b.id] = {enabled:true, party:6, diff:d};
  }
  const mk = (id,n) => ({
    id, name:n, level:280, job:'', world:'스카니아', ocid:'', accId:'', image:'',
    bosses: JSON.parse(JSON.stringify(all)), weekly:{}, monthly:{}, mdate:{}, auto:{}, drops:{}, sync:{}
  });
  S.characters = [mk('c0','콜더쇼츠')];
  S.activeId = 'c0'; save(); render();
}"""
PLAY = """async (src) => {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.src = src;
  v.style.cssText = 'position:fixed;left:0;top:0;width:320px;z-index:1';
  document.body.appendChild(v);
  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error('video timeout')), 20000);
    v.onloadeddata = () => { clearTimeout(t); res(); };
    v.onerror = () => { clearTimeout(t); rej(new Error('video error')); };
  });
  await v.play();
  window._v = v; ARX.testSrc = v;
  try { ARX.stream = v.captureStream(); } catch (e) {}
  arStart(v);
  return {w:v.videoWidth, h:v.videoHeight, d:v.duration};
}"""

def serve():
    os.chdir(ROOT)
    httpd = ThreadingHTTPServer(('127.0.0.1', 0), H)
    import threading
    th = threading.Thread(target=httpd.serve_forever, daemon=True)
    th.start()
    return httpd, httpd.server_address[1]

def run_videos(pg):
    rows = []
    for fn, boss, label, expect_time, dmg in VIDS:
        pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded', timeout=60000)
        pg.evaluate('localStorage.clear()')
        pg.reload(wait_until='domcontentloaded')
        pg.wait_for_timeout(400)
        pg.evaluate(SETUP)
        info = pg.evaluate(PLAY, f'/vids/{fn}')
        print('PLAY', fn, info, flush=True)
        t0 = time.time()
        while True:
            st = pg.evaluate("() => ({vt:+(_v.currentTime||0).toFixed(2), ended:!!_v.ended})")
            if st['ended'] or st['vt'] >= (info.get('d') or 31) - 0.05 or time.time()-t0 > 55:
                break
            pg.wait_for_timeout(400)
        data = pg.evaluate("""() => {
          const c = S.characters[0];
          const log = ARX.btLog || [];
          return {fight:c.fight||{}, cid:ARX.det.cid, name:c.name, log};
        }""")
        fight = (data['fight'] or {}).get(boss) or {}
        red_saved = [x for x in data['log'] if x.get('color')=='r' and (x.get('saved') or x.get('why')=='saved')]
        saved = [x for x in data['log'] if x.get('why')=='saved']
        reds = [x for x in data['log'] if x.get('color')=='r']
        ok_red = len(red_saved)==0 and len(reds)>0
        hh,mm,ss = [int(x) for x in expect_time.split(':')]
        sec = hh*3600+mm*60+ss
        ok_val = fight.get('sec')==sec and fight.get('dmg')==dmg and data['cid']=='c0'
        check(f'{fn} 빨간 측정종료 중 기록 없음 ({len(reds)}프레임)', ok_red, str(red_saved[:2]))
        check(f'{fn} 초록 측정시작 기록 {label} {expect_time} {dmg}', ok_val, json.dumps(fight, ensure_ascii=False))
        rows.append({'file':fn,'boss':boss,'label':label,'reds':len(reds),'saved':saved[:2],'fight':fight,'ok':ok_red and ok_val})
    return rows

def ui(browser):
    pg = browser.new_page(viewport={'width':1440,'height':900}, locale='ko-KR')
    pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded', timeout=60000)
    pg.evaluate('localStorage.clear()'); pg.reload(wait_until='domcontentloaded')
    pg.wait_for_timeout(400)
    pg.evaluate("""() => {
      const mk=(id,name)=>{
        const bosses={};
        for (const b of BOSSES) if (['dusk','lucid','lotus','blackmage','kalos','slime'].includes(b.id)) {
          const d=b.id==='dusk'?'chaos':b.id==='kalos'?'easy':b.id==='slime'?'chaos':(b.diffs.includes('hard')? 'hard':b.diffs[0]);
          bosses[b.id]={enabled:true, party:b.id==='dusk'?6:(b.id==='slime'?2:1), diff:d};
        }
        return {id,name,level:280,job:'',world:'스카니아',ocid:'',accId:'',image:'',bosses,weekly:{},monthly:{},mdate:{},auto:{},drops:{},sync:{},fight:{}};
      };
      S.characters=[mk('c0','콜더쇼츠'), mk('c1','파티원')];
      S.activeId='c0';
      const A=86174000000000, B=40000000000000;
      S.characters[0].fight={dusk:{sec:174,dmg:A,src:'live',at:1}, lucid:{sec:122,dmg:88248600000000,src:'live',at:1}, lotus:{sec:53,dmg:23119600000000,src:'live',at:1}, blackmage:{sec:356,dmg:171663300000000,src:'live',at:1}, kalos:{sec:471,dmg:242422100000000,src:'live',at:1}};
      S.characters[1].fight={dusk:{sec:170,dmg:B,src:'manual',at:1}};
      S.characters[1].bosses.dusk.party=6;
      const wk=S.period.week, prev=dayAdd(wk,-7);
      const fights={dusk:{sec:174,dmg:A}, lucid:{sec:122,dmg:1}, lotus:{sec:53,dmg:1}, blackmage:{sec:356,dmg:1}, kalos:{sec:471,dmg:1}, slime:{sec:90,dmg:1}};
      S.history=(S.history||[]).filter(h=>h.week!==prev);
      S.history.push({week:prev, weeklyOnly:true, total:0, cleared:5, crystals:5, items:0, perChar:[
        {id:'c0', name:'콜더쇼츠', meso:0, count:5, bosses:[], bvals:[], items:{}, fights},
        {id:'c1', name:'파티원', meso:0, count:5, bosses:[], bvals:[], items:{}, fights}
      ]});
      S.characters[0].weekly={dusk:true};
      S.characters[1].weekly={dusk:true};
      save(); tab='boss'; render();
    }""")
    blob=pg.evaluate("() => localStorage.getItem('mapleBossTracker.v1')")
    pg.wait_for_timeout(300)
    g=pg.evaluate("""() => {
      const el=document.querySelector('.rp-gauge.rpg-w');
      const ib=[...document.querySelectorAll('.bfinbun')].map(e=>e.textContent);
      const row=id=>[...document.querySelectorAll('.boss')].find(e=>e.querySelector('[data-ftime="'+id+'"]'));
      const dusk=row('dusk'), luc=row('lucid');
      const di=dusk&&dusk.querySelector('.dimg'), hp=dusk&&dusk.querySelector('.bfhp');
      const inp=dusk&&dusk.querySelector('input[data-ftime]');
      const card=inp&&inp.closest('.bfight');
      const cs=card&&getComputedStyle(card), ci=inp&&getComputedStyle(inp);
      return {mode:weekGaugeData(activeChars()).mode, xy:el&&el.querySelector('.rpg-xy').textContent, title:el&&el.getAttribute('title'), inbun:ib, build:document.documentElement.dataset.build,
        duskHp:hp&&hp.textContent, hpAfterDiff:!!(di&&hp&&(di.compareDocumentPosition(hp)&Node.DOCUMENT_POSITION_FOLLOWING)),
        duskDmg:!!(dusk&&dusk.querySelector('[data-fdmg]')), lucDmg:!!(luc&&luc.querySelector('[data-fdmg]')), lucInbun:!!(luc&&luc.querySelector('.bfinbun')), lucTime:!!(luc&&luc.querySelector('[data-ftime]')), lucHp:luc&&luc.querySelector('.bfhp')&&luc.querySelector('.bfhp').textContent,
        cardBorder:cs&&cs.borderTopWidth, cardRadius:cs&&cs.borderTopLeftRadius, inAlign:ci&&ci.textAlign, inWeight:ci&&ci.fontWeight, inRadius:ci&&ci.borderTopLeftRadius};
    }""")
    print('GAUGE', g, flush=True)
    check('진행도 라벨 예상', g['xy'] and g['xy'].startswith('이번 주 결정석 진행도 예상'))
    check('지난주 시간으로 계산', g['mode']=='time' and '지난주 전투 시간' in (g['title'] or ''))
    check('인분 표기 6.01인분', '6.01인분' in g['inbun'], str(g['inbun']))
    check('체력은 난이도 그림 바로 뒤', g['hpAfterDiff'] and g['duskHp']=='체력86조', str(g['duskHp']))
    check('파티 줄은 데미지 칸', g['duskDmg'])
    check('솔로 줄은 시간만', g['lucTime'] and not g['lucDmg'] and not g['lucInbun'] and (g['lucHp'] or '').endswith('87조 7320억'), str(g['lucHp']))
    check('입력 카드 틀', g['cardBorder']=='1px' and g['inAlign']=='right' and str(g['inWeight']) in ('800','bold') and g['cardRadius'] not in (None,'0px'), str({k:g[k] for k in ('cardBorder','cardRadius','inAlign','inWeight','inRadius')}))
    # scroll the dusk row into view
    pg.evaluate("""() => { const row=[...document.querySelectorAll('.boss')].find(e=>e.querySelector('[data-ftime="lucid"]')); row&&row.scrollIntoView({block:'start'}); }""")
    pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(OUT,'pc_table_times.png'))
    pg.evaluate("() => { bossFilter='monthly'; render(); }")
    pg.wait_for_timeout(200)
    pg.evaluate("""() => { const row=[...document.querySelectorAll('.boss')].find(e=>e.innerText.includes('검은 마법사')); row&&row.scrollIntoView({block:'center'}); }""")
    pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(OUT,'pc_blackmage_time.png'))
    pg.evaluate("() => { bossFilter='weekly'; render(); }")
    pg.wait_for_timeout(150)
    # manual edit of lucid time
    pg.fill('input[data-ftime="lucid"]', '00:03:10')
    pg.locator('input[data-ftime="lucid"]').dispatch_event('change')
    pg.wait_for_timeout(200)
    edited=pg.evaluate("() => (S.characters.find(c=>c.id==='c0').fight.lucid||{})")
    check('전투 시간 직접 수정', edited.get('sec')==190 and edited.get('src')=='manual', str(edited))
    pg.screenshot(path=os.path.join(OUT,'pc_edit_time.png'))
    # manual entry on slime (empty)
    pg.fill('input[data-ftime="slime"]', '1:05')
    pg.locator('input[data-ftime="slime"]').dispatch_event('change')
    pg.fill('input[data-fdmg="slime"]', '12조 3000억')
    pg.locator('input[data-fdmg="slime"]').dispatch_event('change')
    pg.wait_for_timeout(200)
    slime=pg.evaluate("() => (S.characters.find(c=>c.id==='c0').fight.slime||{})")
    check('빈 보스에 시간·데미지 직접 입력', slime.get('sec')==65 and slime.get('dmg')==12*10**12+3000*10**8, str(slime))
    pg.evaluate("""() => { const row=[...document.querySelectorAll('.boss')].find(e=>e.innerText.includes('가디언')); row&&row.scrollIntoView({block:'center'}); }""")
    pg.wait_for_timeout(150)
    pg.screenshot(path=os.path.join(OUT,'pc_manual_entry.png'))
    # gauge shot
    pg.evaluate("() => document.querySelector('.rp-gauge.rpg-w').scrollIntoView({block:'center'})")
    pg.wait_for_timeout(1600)
    pg.screenshot(path=os.path.join(OUT,'pc_gauge_time.png'))
    # fallback: drop one last-week time
    pg.evaluate("""() => {
      const prev=dayAdd(S.period.week,-7);
      const h=S.history.find(x=>x.week===prev);
      for (const p of h.perChar) delete p.fights.lucid;
      pend=null; save(); render();
    }""")
    pg.wait_for_timeout(200)
    g2=pg.evaluate("""() => { const el=document.querySelector('.rp-gauge.rpg-w'); return {mode:weekGaugeData(activeChars()).mode, xy:el&&el.querySelector('.rpg-xy').textContent, title:el&&el.getAttribute('title')}; }""")
    print('FALLBACK', g2, flush=True)
    check('시간 하나 없으면 개수로 되돌림', g2['mode']=='count' and '결정석 개수' in (g2['title'] or '') and (g2['xy'] or '').startswith('이번 주 결정석 진행도 예상'))
    solo=pg.evaluate("""() => {
      const c=S.characters.find(x=>x.id==='c0');
      c.bosses.will=c.bosses.will||{enabled:true,party:1,diff:'hard'};
      c.bosses.will.party=1; c.bosses.will.diff='hard';
      delete c.fight.will; ARX.btWrote='';
      ARX.det.cid=c.id; ARX.det.boss='will'; ARX.mapSt={boss:'will',diff:'hard',kind:'r'}; ARX.rwl={boss:'will',diff0:'hard',names:[],diff:0,t:Date.now()}; ARX.rew={boss:'will',diff:'hard',hash:null}; /* b473: 보상 상자 인식 세션 안에서만 기록 */
      arBtCommit({time:'00:03:25', dmg:103637500000000});
      const one=Object.assign({}, c.fight.will||{});
      c.bosses.dusk.party=6; delete c.fight.dusk; ARX.btWrote='';
      ARX.det.boss='dusk'; ARX.mapSt={boss:'dusk',diff:'chaos',kind:'r'}; ARX.rwl={boss:'dusk',diff0:'chaos',names:[],diff:0,t:Date.now()}; ARX.rew={boss:'dusk',diff:'chaos',hash:null};
      arBtCommit({time:'00:02:54', dmg:86174000000000});
      const six=Object.assign({}, c.fight.dusk||{});
      return {one, six, solo:arBtIsSolo(c.id,'will')};
    }""")
    print('SOLOREC', solo, flush=True)
    check('솔로 인식은 시간만', solo.get('solo') and solo.get('one',{}).get('sec')==205 and not solo.get('one',{}).get('dmg'), str(solo))
    check('파티 인식은 데미지도', solo.get('six',{}).get('sec')==174 and solo.get('six',{}).get('dmg')==86174000000000, str(solo))
    pg.evaluate("() => document.querySelector('.rp-gauge.rpg-w').scrollIntoView({block:'center'})")
    pg.wait_for_timeout(1600)
    pg.screenshot(path=os.path.join(OUT,'pc_gauge_fallback.png'))
    pg.close()
    # mobile
    mo=browser.new_page(viewport={'width':390,'height':844}, locale='ko-KR', user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    mo.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded', timeout=60000)
    mo.evaluate("(raw) => localStorage.setItem('mapleBossTracker.v1', raw)", blob)
    mo.reload(wait_until='domcontentloaded')
    mo.wait_for_timeout(500)
    mo.evaluate("() => { tab='boss'; bossFilter='weekly'; S.activeId='c0'; render(); }")
    mo.wait_for_timeout(300)
    mob=mo.evaluate("() => document.documentElement.classList.contains('is-mobile')")
    check('모바일 레이아웃 클래스', mob)
    mo.evaluate("""() => { const row=[...document.querySelectorAll('.boss')].find(e=>e.querySelector('[data-ftime="lucid"]')); row&&row.scrollIntoView({block:'start'}); }""")
    mo.wait_for_timeout(200)
    mo.screenshot(path=os.path.join(OUT,'mo_table_times.png'))
    mo.close()

def main():
    global PORT
    httpd, PORT = serve()
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=CHROME, args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
            pg=browser.new_page(viewport={'width':1280,'height':800}, locale='ko-KR')
            errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e)[:180]))
            rows=run_videos(pg) if os.environ.get('B470_SKIP_VIDEO')!='1' else []
            check('pageerror 0', not errs, str(errs[:3]))
            pg.close()
            ui(browser)
            browser.close()
            open(os.path.join(OUT,'rows.json'),'w').write(json.dumps(rows, ensure_ascii=False, indent=2))
    finally:
        httpd.shutdown()
    print('FAILS', len(FAILS))
    sys.exit(1 if FAILS else 0)

if __name__=='__main__':
    main()
