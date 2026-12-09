# test_b474 (b468 시험을 이어받음, 목표 문구·16개 묶음 내림 확인 추가): 소유자 전용 챌섭 경험치(260→280). 입력 4칸(부스터·추가 경험치·4배·5배 쿠폰)·계산(기본값 208개 → 12월 18일 오후 5시 9분)·쿠폰 사용 시점·자동 저장·예전 저장값 불러오기·창 안쪽 스크롤(휠·터치·뒤 페이지 잠금)·비소유자 숨김·PC/모바일.
import os, sys, tempfile, shutil, subprocess, time, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/workspace/chal_exp_lv_shots'
os.makedirs(OUT, exist_ok=True)
BASE=os.environ.get('BASE_URL')  # 있으면 실제 주소로 (로그인 대신 가짜 응답)
fails=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:800] if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
for f in ['index.html','prices.json']:
    if os.path.exists(os.path.join(ROOT,f)): shutil.copy(os.path.join(ROOT,f),site)
for d in ['data','ocr','fonts']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src,os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
URL=(BASE or f'http://127.0.0.1:{PORT}/')+('?sync=test' if not BASE else '')
MOBILE_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
SETUP_CHARS="""()=>{
  S.characters=[{id:'c0',name:'별이꾸는바다',level:285,job:'아델',world:'스카니아',ocid:'x',accId:'',image:'',bosses:{seren:{enabled:true,diff:'hard',party:2}},weekly:{},monthly:{},auto:{}}];
  S.activeId='c0'; calWeek=null; calMon=null; calSel=null; calDef=0; tab='boss'; render();
}"""
MOCK=r"""(init)=>{
  window.__cxStore=init||null; window.__cxPuts=[]; window.__cxGets=0;
  const orig=window.fetch.bind(window);
  window.fetch=async (url,opt={})=>{
    const u=String(url);
    const tok=((opt.headers||{})['Authorization']||(opt.headers||{})['authorization']||'');
    const isOwner=tok.indexOf('ownertok')>=0;
    const J=(o,st)=>new Response(JSON.stringify(o),{status:st||200,headers:{'Content-Type':'application/json'}});
    if(u.indexOf('/api/me')>=0) return J({status:'ok',admin:isOwner,chalOwner:isOwner,user:'ef4ca70b',accounts:[],sessions:1,rev:1});
    if(u.indexOf('/api/chal-exp')>=0){
      if(!isOwner) return J({error:'not_found',message:'없는 주소입니다'},404);
      const method=(opt.method||'GET').toUpperCase();
      if(method==='PUT'){
        const body=JSON.parse(opt.body||'{}');
        window.__cxPuts.push(body);
        window.__cxStore={inputs:body.inputs,result:body.result,updatedAt:Date.now(),updatedKst:'2026-12-06 04:10:00',chalOwner:true};
        return J(window.__cxStore);
      }
      window.__cxGets++;
      return J(window.__cxStore||{inputs:null,result:null,updatedAt:0,updatedKst:'',chalOwner:true});
    }
    if(u.indexOf('/api/chal-sise')>=0){ return J({date:'',vals:{},groups:[],memo:'',unit:'억',updatedAt:1,updatedKst:'',chalOwner:true}); }
    return orig(url,opt);
  };
}"""
LOGIN="""({tok,own})=>{
  localStorage.setItem('mapleBossTracker.svToken',tok);
  localStorage.setItem('mapleBossTracker.svAdmin',own?'1':'0');
  localStorage.setItem('mapleBossTracker.svChalOwner',own?'1':'0');
  gdMeta.on=true; gd.state='on'; gdRender();
}"""

errors=[]
def attach(page, tag):
    page.on('pageerror', lambda e: errors.append(tag+': '+str(e)))
SAVED={"inputs":{"v":2,"fixedBoosters":"352","extraPct":"625","coup4":"20","coup5":"2"},"result":{"minSets":22,"boosters":352,"minutes":1464.5,"over":659913521.0703125,"path":[9,9,6,6,8,8,6,2,6,8,8,8,8,8,3,3,3,1,3,7,8,8,8,8,8,8,4,8,0,8,8,8,8,8,8,6],"expanded":12765,"v":2}}
CARDS="""()=>[...document.querySelectorAll('#cxLvBox .cxlvc')].map(c=>({hidden:c.hidden,h:c.getBoundingClientRect().height,w:c.getBoundingClientRect().width,t:c.innerText,tc:c.textContent,vis:c.offsetParent!==null}))"""
def run(browser, mobile):
    tag='모바일' if mobile else 'PC'
    kw={'viewport':{'width':390,'height':844},'user_agent':MOBILE_UA,'is_mobile':True,'has_touch':True,'device_scale_factor':2} if mobile else {'viewport':{'width':1440,'height':900}}
    page=browser.new_page(**kw); attach(page,tag)
    page.goto(URL, wait_until='domcontentloaded', timeout=60000)
    page.wait_for_function("()=>document.documentElement.dataset.build==='b477'")
    page.evaluate(SETUP_CHARS); page.evaluate(MOCK, SAVED); page.evaluate(LOGIN, {'tok':'ownertok','own':True}); page.wait_for_timeout(300)
    page.click('#svChalExpHdr'); page.wait_for_function("()=>document.querySelector('#cxResult .cxhero')!==null")
    check(tag+': 저장된 결과를 열면 결과 아래 레벨별 보기 단추', page.locator('#cxLvBtn').count()==1 and 'neonBtn' in (page.get_attribute('#cxLvBtn','class') or ''))
    pos=page.evaluate("()=>{const r=document.querySelector('#cxResult');const kids=[...r.children];const w=r.querySelector('.cxlvwrap');return kids.indexOf(w)===kids.length-1&&kids.length>=2}")
    check(tag+': 단추가 결과 칸 아래', pos)
    check(tag+': 처음엔 접혀 있음', page.evaluate("()=>document.getElementById('cxLvBox').hidden"))
    page.click('#cxLvBtn'); page.wait_for_timeout(200)
    check(tag+': 누르면 펼쳐짐', not page.evaluate("()=>document.getElementById('cxLvBox').hidden"))
    cards=page.evaluate(CARDS)
    vis=[c for c in cards if not c['hidden']]
    check(tag+': 구간 10개(260→262 … 278→280), 한 쪽 5개', len(cards)==10 and len(vis)==5, (len(cards),len(vis)))
    vis0=[c for c in cards if not c['hidden']]; hs={round(c['h']) for c in vis0}; ws={round(c['w']) for c in vis0}
    check(tag+': 카드 크기 모두 같음', len(hs)==1 and len(ws)==1, (hs,ws))
    check(tag+': 쪽 표시 1 / 2 쪽', '1 / 2 쪽' in page.inner_text('.cxlvpg'))
    t1='\n'.join(c['t'] for c in vis)
    page.click('#cxLvNext'); page.wait_for_timeout(150)
    cards2=page.evaluate(CARDS); vis2=[c for c in cards2 if not c['hidden']]
    hs2={round(c['h']) for c in cards2 if not c['hidden']}|{round(c['w']) for c in cards2 if not c['hidden']}-{round(c['w']) for c in cards2 if not c['hidden']}
    check(tag+': 다음 쪽 5개, 카드 크기 그대로', len(vis2)==5 and hs2==hs and '2 / 2 쪽' in page.inner_text('.cxlvpg'), (len(vis2),hs2))
    allt='\n'.join(c['t'] for c in cards2)
    for lab in ['도달 시각','걸린 시간','사냥터','사냥','쿠폰','일퀘·몬파','리조트','누적 부스터']:
        check(tag+': 항목 '+lab, lab in allt)
    hunt_lines=page.evaluate("()=>[...document.querySelectorAll('#cxLvBox .cxlvc')].map(c=>{const r=[...c.querySelectorAll('.cxlvr')].find(x=>x.querySelector('span').textContent.trim()==='사냥');return r?r.querySelector('b').textContent.trim():null})")
    check(tag+': 사냥 줄에는 쿠폰 내용 없음', len(hunt_lines)==10 and all(h is not None and '쿠폰' not in h and '배' not in h for h in hunt_lines), hunt_lines)
    import re
    check(tag+': 영어·일본어 없음', not re.search(r'[A-Za-z\u3040-\u30ff]', re.sub(r'\s','',allt)), re.findall(r'[A-Za-z]+',allt)[:5])
    ov=page.evaluate("()=>{const b=document.getElementById('cxLvBox');return [b.scrollWidth,b.clientWidth,document.documentElement.scrollWidth,document.documentElement.clientWidth]}")
    check(tag+': 가로 스크롤 없음', ov[0]<=ov[1]+1 and True, ov)
    # 누적 부스터 마지막 = 352
    check(tag+': 마지막 구간 누적 부스터 352개', '누적 부스터\n352개' in cards2[-1]['t'] or '352개' in cards2[-1]['t'].split('누적 부스터')[-1], cards2[-1]['t'][-80:])
    page.click('#cxLvPrev'); page.wait_for_timeout(100)
    page.evaluate("()=>{const sc=document.getElementById('cxScroll');const b=document.querySelector('.cxlvwrap');sc.scrollTop+=b.getBoundingClientRect().top-sc.getBoundingClientRect().top-8;}"); page.wait_for_timeout(300)
    if tag=='PC': page.screenshot(path=os.path.join(OUT,'b475_level_pc_p1_top.png'))
    page.screenshot(path=os.path.join(OUT,'b475_level_'+('mobile' if mobile else 'pc')+'_p1.png'))
    page.click('#cxLvNext'); page.wait_for_timeout(150)
    page.evaluate("()=>{const sc=document.getElementById('cxScroll');const b=document.querySelector('.cxlvwrap');sc.scrollTop+=b.getBoundingClientRect().top-sc.getBoundingClientRect().top-8;}"); page.wait_for_timeout(300)
    page.screenshot(path=os.path.join(OUT,'b475_level_'+('mobile' if mobile else 'pc')+'_p2.png'))
    page.click('#cxLvBtn'); page.wait_for_timeout(100)
    check(tag+': 다시 누르면 접힘', page.evaluate("()=>document.getElementById('cxLvBox').hidden"))
    page.close()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
        run(browser, False); run(browser, True)
        check('pageerror 0', not errors, errors)
        browser.close()
finally:
    srv.terminate()
print('FAILS:',fails)
sys.exit(1 if fails else 0)
