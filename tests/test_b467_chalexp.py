# test_b467: 소유자 전용 챌섭 경험치(260→280 최단 루트). 버튼·가운데 창·입력칸·계산(기본값 208개 30시간 9분)·자동 저장·다시 불러오기·비소유자 숨김·PC/모바일.
import os, sys, tempfile, shutil, subprocess, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/workspace/chal_exp_shots'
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
def modal_open(page): return page.evaluate("()=>document.getElementById('chalExpModal').classList.contains('show')")
def wait_result(page, timeout=120000):
    page.wait_for_function("()=>document.querySelector('#cxResult .cxhero')!==null && !document.getElementById('cxCalc').disabled && /저장했어요|저장하지 못했어요/.test(document.getElementById('cxNote').textContent)", timeout=timeout)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1440,'height':900}); attach(page,'pc')
        page.goto(URL, wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function("()=>document.documentElement.dataset.build==='b467'")
        page.evaluate(SETUP_CHARS); page.wait_for_timeout(200)
        check('손님: 버튼 없음', page.locator('#svChalExpHdr').count()==0 or not page.locator('#svChalExpHdr').is_visible())
        page.evaluate(MOCK, None)
        page.evaluate(LOGIN, {'tok':'othertok','own':False}); page.wait_for_timeout(150)
        check('다른 계정: 버튼 없음', page.locator('#svChalExpHdr').count()==0 or not page.locator('#svChalExpHdr').is_visible())
        st=page.evaluate("""async ()=>{ try{ await svFetch('/api/chal-exp'); return 'ok'; }catch(e){ return String(e.status||'')+'/'+String(e.code||'')+'/'+e.message; } }""")
        check('다른 계정: API 404', st.startswith('404') or 'not_found' in st or '없는 주소' in st, st)
        page.evaluate(LOGIN, {'tok':'ownertok','own':True}); page.wait_for_timeout(250)
        ex=page.locator('#svChalExpHdr'); sise=page.locator('#svChalHdr')
        check('소유자: 챌섭 경험치 버튼 보임', ex.is_visible() and ex.inner_text().strip()=='챌섭 경험치', ex.inner_text() if ex.count() else '')
        bx=ex.bounding_box(); bs=sise.bounding_box()
        check('경험치 버튼이 시세 버튼 바로 오른쪽 같은 줄', abs(bx['y']-bs['y'])<3 and 0<=bx['x']-(bs['x']+bs['width'])<24, {'ex':bx,'sise':bs})
        check('네온 버튼 클래스', 'neonBtn' in (ex.get_attribute('class') or ''))
        page.screenshot(path=os.path.join(OUT,'pc_header.png'), clip={'x':0,'y':0,'width':1440,'height':120})
        ex.click(); page.wait_for_function("()=>document.getElementById('chalExpModal').classList.contains('show')"); page.wait_for_timeout(500)
        r=page.evaluate("""()=>{ const m=document.querySelector('#chalExpModal .modal').getBoundingClientRect(); return {cx:m.x+m.width/2, cy:m.y+m.height/2, w:m.width, h:m.height, vw:innerWidth, vh:innerHeight}; }""")
        check('PC: 창이 화면 가운데', abs(r['cx']-r['vw']/2)<4 and abs(r['cy']-r['vh']/2)<r['vh']*0.08, r)
        check('GET 한 번 불러옴', page.evaluate("()=>window.__cxGets")==1)
        v=page.evaluate("""()=>{ const g=p=>document.querySelector('[data-cx="'+p+'"]')?.value; return {sl:g('startLevel'),d1:g('day1Min'),d2:g('dayNMin'),lim:g('limitMin'),fx:g('fixedBoosters'),sp:g('resortSpeed'),hunt:g('setHuntMin'),sb:g('setBoosters'),zen:g('setZen'),rs:g('setResortMin'),f0:g('fields.0.n'),f0c:g('fields.0.c'),req0:g('req.0'),tick19:g('tick.19'),ext0:g('ext.0'),ang10:g('ang.10'),arc8:g('arcPct.8'),dun3:g('dungeons.3.exp'),mp:g('mpCount')}; }""")
        check('기본값 입력칸', v=={'sl':'260','d1':'780','d2':'1200','lim':'','fx':'','sp':'2','hunt':'30','sb':'16','zen':'240','rs':'4','f0':'불타는 왕립 도서관 제3구역','f0c':'39','req0':'1731919984062','tick19':'855870560','ext0':'15.31','ang10':'92.232','arc8':'0.59','dun3':'76639838000','mp':'7'}, v)
        page.screenshot(path=os.path.join(OUT,'pc_modal_open.png'))
        # 계산 (기본값 = 시간 상한 안에서 부스터 최소)
        t0=time.time(); page.click('#cxCalc')
        page.wait_for_function("()=>document.getElementById('cxCalc').disabled===true")
        wait_result(page)
        el=time.time()-t0
        hero=page.inner_text('#cxResult .cxhero')
        check('기본값 계산: 부스터 128개', '128개' in hero and '8세트' in hero, hero)
        check('기본값 계산: 총 32시간 55분', '32시간 55분' in hero, hero)
        box=page.inner_text('#cxResult .cxbox')
        check('검산 일치', '일치' in box and '1975.17' in box, box)
        puts=page.evaluate("()=>window.__cxPuts")
        check('계산하면 자동 저장(PUT 1번)', len(puts)==1 and puts[0]['result']['boosters']==128 and abs(puts[0]['result']['minutes']-1975.1666666666667)<1e-9 and puts[0]['inputs']['day1Min']=='780' and puts[0]['inputs']['limitMin']=='', {'n':len(puts)})
        check('저장 안내 문구', '저장했어요' in page.inner_text('#cxNote'), page.inner_text('#cxNote'))
        rows=page.evaluate("()=>[...document.querySelectorAll('#cxResult .cxt tbody tr')].map(tr=>[...tr.children].map(td=>td.innerText.trim()))")
        check('일정표 행', len(rows)>=15 and rows[0][1].startswith('사냥 3세트') and any(r[1].startswith('일일퀘스트') for r in rows), {'n':len(rows),'head':rows[:3]})
        txt=page.inner_text('#chalExpModal')
        import re
        check('undefined 없음', 'undefined' not in txt and 'null' not in txt, '')
        eng=sorted(set(re.findall(r'[A-Za-z\u3040-\u30ff]+', txt)))
        check('화면 글씨에 영어·일본어 없음', not eng, eng)
        print('계산 시간(초)', round(el,1))
        page.screenshot(path=os.path.join(OUT,'pc_result.png'))
        # 결과 영역만 길게
        page.evaluate("()=>{ document.querySelector('#chalExpModal .modal').scrollTo(0,0); }")
        # 닫기·바깥 클릭·Escape
        page.mouse.click(8,8); page.wait_for_timeout(150)
        check('바깥 클릭으로 안 닫힘', modal_open(page))
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        check('Escape로 닫힘', not modal_open(page))
        ex.click(); page.wait_for_timeout(300)
        check('다시 열면 지난 결과가 그대로', '128개' in page.inner_text('#cxResult .cxhero'))
        page.click('#cxClose'); page.wait_for_timeout(150)
        check('닫기 단추로 닫힘', not modal_open(page))
        # 고친 값 저장: 부스터 개수 지정 208 (시간 상한 무시, 일수 8까지)
        ex.click(); page.wait_for_timeout(300)
        page.fill('[data-cx="fixedBoosters"]','208'); page.click('#cxCalc'); 
        page.wait_for_function("()=>document.getElementById('cxCalc').disabled===true")
        wait_result(page)
        hero=page.inner_text('#cxResult .cxhero')
        check('부스터 208개 지정도 30시간 9분', '208개' in hero and '30시간 9분' in hero, hero)
        puts=page.evaluate("()=>window.__cxPuts"); check('두 번째 저장', len(puts)==2 and puts[1]['inputs']['fixedBoosters']=='208' and puts[1]['inputs']['fixedSets']==13, puts[1]['inputs'].get('fixedSets'))
        # 잘못된 값
        page.evaluate("()=>document.querySelectorAll('#cxForm details').forEach(d=>d.open=true)")
        page.fill('[data-cx="req.4"]','')
        page.click('#cxCalc'); page.wait_for_timeout(300)
        check('잘못된 값: 안내만, 저장 안 함', '확인해' in page.inner_text('#cxNote') and len(page.evaluate("()=>window.__cxPuts"))==2, page.inner_text('#cxNote'))
        page.click('#cxReset'); page.wait_for_timeout(200)
        check('처음 값으로: 입력 복구·결과 비움', page.evaluate("()=>document.querySelector('[data-cx=\"req.4\"]').value")=='1802242880412' and page.locator('#cxResult .cxhero').count()==0 and page.evaluate("()=>document.querySelector('[data-cx=\"fixedBoosters\"]').value")=='')
        # 값 수정 → 새로고침 뒤에도 유지
        page.fill('[data-cx="day1Min"]','800')
        page.click('#cxCalc'); page.wait_for_function("()=>document.getElementById('cxCalc').disabled===true"); wait_result(page)
        hero2=page.inner_text('#cxResult .cxhero')
        check('1일차 800분으로 다시 계산됨', '개' in hero2 and '세트' in hero2, hero2)
        store=page.evaluate("()=>window.__cxStore")
        page.screenshot(path=os.path.join(OUT,'pc_result_edit.png'))
        page2=browser.new_page(viewport={'width':1440,'height':900}); attach(page2,'pc2')
        page2.goto(URL, wait_until='domcontentloaded', timeout=60000)
        page2.wait_for_function("()=>document.documentElement.dataset.build==='b467'")
        page2.evaluate(SETUP_CHARS); page2.evaluate(MOCK, store); page2.evaluate(LOGIN, {'tok':'ownertok','own':True}); page2.wait_for_timeout(250)
        page2.click('#svChalExpHdr'); page2.wait_for_function("()=>document.querySelector('#cxResult .cxhero')!==null")
        check('새로고침 뒤: 고친 값 유지', page2.evaluate("()=>[document.querySelector('[data-cx=\"day1Min\"]').value,document.querySelector('[data-cx=\"limitMin\"]').value]")==['800',''])
        check('새로고침 뒤: 저장된 결과 바로 보임', page2.inner_text('#cxResult .cxhero')==hero2)
        page2.close()
        # --- 모바일 ---
        ctx=browser.new_context(viewport={'width':390,'height':844}, user_agent=MOBILE_UA, is_mobile=True, has_touch=True, device_scale_factor=2)
        pm=ctx.new_page(); attach(pm,'mobile')
        pm.goto(URL, wait_until='domcontentloaded', timeout=60000)
        pm.wait_for_function("()=>document.documentElement.dataset.build==='b467'")
        pm.evaluate(SETUP_CHARS); pm.evaluate(MOCK, None); pm.evaluate(LOGIN, {'tok':'ownertok','own':True}); pm.wait_for_timeout(300)
        hov=pm.evaluate("()=>{ const b=document.getElementById('svChalExpHdr'); const r=b.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,vw:innerWidth,vis:!b.hidden}; }")
        ovh=pm.evaluate("()=>({iw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth})")
        check('모바일: 헤더에서 페이지 가로 넘침 없음', ovh['sw']<=ovh['iw']+1 and ovh['bw']<=ovh['iw']+1, ovh)
        check('모바일: 경험치 버튼이 화면 안', hov['vis'] and hov['x']>=0 and hov['right']<=hov['vw']+1, hov)
        pm.screenshot(path=os.path.join(OUT,'mobile_header.png'), clip={'x':0,'y':0,'width':390,'height':180})
        pm.click('#svChalExpHdr'); pm.wait_for_function("()=>document.getElementById('chalExpModal').classList.contains('show')"); pm.wait_for_timeout(500)
        ov=pm.evaluate("""()=>{ const m=document.querySelector('#chalExpModal .modal'); const r=m.getBoundingClientRect(); return {sw:m.scrollWidth,cw:m.clientWidth,x:r.x,right:r.right,vw:innerWidth}; }""")
        check('모바일: 창 가로 넘침 없음', ov['sw']<=ov['cw']+1 and ov['x']>=0 and ov['right']<=ov['vw']+1, ov)
        ovp=pm.evaluate("()=>({iw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth})")
        check('모바일: 창을 연 뒤 페이지 가로 넘침 없음', ovp['sw']<=ovp['iw']+1 and ovp['bw']<=ovp['iw']+1, ovp)
        pm.screenshot(path=os.path.join(OUT,'mobile_modal_open.png'))
        pm.click('#cxCalc'); pm.wait_for_function("()=>document.getElementById('cxCalc').disabled===true"); wait_result(pm)
        check('모바일: 계산 결과 128개 32시간 55분', '128개' in pm.inner_text('#cxResult .cxhero') and '32시간 55분' in pm.inner_text('#cxResult .cxhero'))
        ov=pm.evaluate("""()=>{ const m=document.querySelector('#chalExpModal .modal'); return {sw:m.scrollWidth,cw:m.clientWidth}; }""")
        check('모바일: 결과 뒤에도 가로 넘침 없음', ov['sw']<=ov['cw']+1, ov)
        pm.screenshot(path=os.path.join(OUT,'mobile_result.png'))
        pm.evaluate("()=>{ const m=document.querySelector('#chalExpModal .modal'); document.getElementById('cxResult').scrollIntoView(); }")
        pm.wait_for_timeout(200)
        pm.screenshot(path=os.path.join(OUT,'mobile_result_table.png'))
        browser.close()
finally:
    srv.terminate()
check('pageerror 0', not errors, errors)
print('FAILS:', fails)
sys.exit(1 if fails else 0)
