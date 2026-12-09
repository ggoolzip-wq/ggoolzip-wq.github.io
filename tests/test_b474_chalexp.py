# test_b474 (b468 시험을 이어받음, 목표 문구·16개 묶음 내림 확인 추가): 소유자 전용 챌섭 경험치(260→280). 입력 4칸(부스터·추가 경험치·4배·5배 쿠폰)·계산(기본값 208개 → 12월 18일 오후 5시 9분)·쿠폰 사용 시점·자동 저장·예전 저장값 불러오기·창 안쪽 스크롤(휠·터치·뒤 페이지 잠금)·비소유자 숨김·PC/모바일.
import os, sys, tempfile, shutil, subprocess, time, json, re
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
def tswipe(cdp,x,y0,dy,steps=14):
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y0}]})
    for i in range(1,steps+1):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y0-dy*i/steps}]}); time.sleep(0.016)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); time.sleep(0.5)
SC_INFO="()=>{ const s=document.getElementById('cxScroll'); const r=s.getBoundingClientRect(); const rows=document.querySelectorAll('#cxResult .cxt tbody tr'); const last=rows[rows.length-1].getBoundingClientRect(); return {st:s.scrollTop,sh:s.scrollHeight,ch:s.clientHeight,py:window.scrollY,lastBottom:last.bottom,scBottom:r.bottom,scTop:r.top,lock:document.documentElement.classList.contains('cxlock'),modalSt:document.querySelector('#chalExpModal .modal').scrollTop}; }"
def wait_result(page, timeout=120000):
    page.wait_for_function("()=>document.querySelector('#cxResult .cxhero')!==null && !document.getElementById('cxCalc').disabled && /저장했어요|저장하지 못했어요/.test(document.getElementById('cxNote').textContent)", timeout=timeout)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
        page=browser.new_page(viewport={'width':1440,'height':900}); attach(page,'pc')
        page.goto(URL, wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function("()=>document.documentElement.dataset.build==='b474'")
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
        # 페이지 뒤쪽 스크롤 잠금 시험용: 페이지를 일부러 길게
        page.evaluate("()=>{ document.body.style.minHeight='3000px'; window.scrollTo(0,300); }"); page.wait_for_timeout(100)
        y0=page.evaluate("()=>window.scrollY")
        check('창 열기 전 페이지는 스크롤됨(시험 준비)', y0>=250, y0)
        ex.click(); page.wait_for_function("()=>document.getElementById('chalExpModal').classList.contains('show')"); page.wait_for_timeout(500)
        r=page.evaluate("""()=>{ const m=document.querySelector('#chalExpModal .modal').getBoundingClientRect(); return {cx:m.x+m.width/2, cy:m.y+m.height/2, w:m.width, h:m.height, vw:innerWidth, vh:innerHeight}; }""")
        check('PC: 창이 화면 가운데', abs(r['cx']-r['vw']/2)<4 and abs(r['cy']-r['vh']/2)<r['vh']*0.08, r)
        check('GET 한 번 불러옴', page.evaluate("()=>window.__cxGets")==1)
        keys=page.evaluate("()=>[...document.querySelectorAll('#chalExpModal [data-cx]')].map(e=>e.getAttribute('data-cx'))")
        check('입력칸은 4개뿐', keys==['fixedBoosters','extraPct','coup4','coup5'], keys)
        check('입력칸 말고 다른 입력·표 없음', page.evaluate("()=>document.querySelectorAll('#chalExpModal input,#chalExpModal select,#chalExpModal textarea').length")==4 and page.locator('#cxForm table').count()==0 and page.locator('#cxForm details').count()==0)
        v=page.evaluate("""()=>{ const g=p=>document.querySelector('[data-cx="'+p+'"]')?.value; return {fx:g('fixedBoosters'),ex:g('extraPct'),c4:g('coup4'),c5:g('coup5')}; }""")
        check('기본값: 부스터 208 · 추가 700% · 쿠폰 0/0', v=={'fx':'208','ex':'700','c4':'0','c5':'0'}, v)
        lab=page.evaluate("()=>[...document.querySelectorAll('#cxForm .cxf')].map(l=>({t:l.querySelector('span').textContent,y:Math.round(l.getBoundingClientRect().y),x:Math.round(l.getBoundingClientRect().x)}))")
        check('입력칸 이름·순서', [l['t'] for l in lab]==['부스터 개수 (꼭 적기)','추가 경험치 (쿠폰 제외)','4배 쿠폰 개수','5배 쿠폰 개수'], lab)
        check('PC: 4칸이 한 줄, 쿠폰칸이 추가 경험치 칸 바로 옆', len({l['y'] for l in lab})==1 and lab[1]['x']<lab[2]['x']<lab[3]['x'], lab)
        page.screenshot(path=os.path.join(OUT,'b468_pc_modal_open.png'))
        # ---- 계산 (기본값) ----
        t0=time.time(); page.click('#cxCalc')
        page.wait_for_function("()=>document.getElementById('cxCalc').disabled===true")
        wait_result(page)
        el=time.time()-t0
        hero=page.inner_text('#cxResult .cxhero')
        check('기본값 계산: 부스터 208개 13세트', '208개' in hero and '13세트' in hero, hero)
        check('기본값 계산: 12월 18일(금) 오후 5시 9분에 280 달성', '12월 18일(금) 오후 5시 9분' in hero and '280레벨 달성' in hero, hero)
        check('결과에 총 시간(○시간) 표시 안 함', '30시간' not in page.inner_text('#cxResult .cxhero') and '총 시간' not in page.inner_text('#chalExpModal'), '')
        box=page.inner_text('#cxResult')
        check('검산 일치(1808.54분 = 30시간 9분, 지난 계산과 같음)', '일치' in box and '1808.54' in box, box[:600])
        check('기본값: 쿠폰 안 씀', '쓰지 않음' in hero, hero)
        puts=page.evaluate("()=>window.__cxPuts")
        check('계산하면 자동 저장(PUT 1번)', len(puts)==1 and puts[0]['result']['boosters']==208 and abs(puts[0]['result']['minutes']-1808.5416666666665)<1e-9 and puts[0]['inputs']=={'v':2,'fixedBoosters':'208','extraPct':'700','coup4':'0','coup5':'0'}, puts[0]['inputs'] if puts else '')
        check('저장 안내 문구', '저장했어요' in page.inner_text('#cxNote'), page.inner_text('#cxNote'))
        rows=page.evaluate("()=>[...document.querySelectorAll('#cxResult .cxt tbody tr')].map(tr=>[...tr.children].map(td=>td.innerText.trim()))")
        check('일정표 행(끝난 시각 열 포함)', len(rows)>=15 and rows[0][1].startswith('사냥 3세트') and any(r[1].startswith('일일퀘스트') for r in rows) and all(re.search(r'\d+일\(.\) 오[전후] \d+:\d\d',r[2]) for r in rows if True), {'n':len(rows),'head':rows[:3]})
        days=page.evaluate("()=>[...document.querySelectorAll('#cxResult .cxday')].map(d=>d.innerText)")
        check('일차 제목에 날짜·시각', len(days)==2 and days[0].startswith('1일차 · 12월 17일(목) 오전 11시 부터 12월 18일(금) 오전 12시') and days[1].startswith('2일차 · 12월 18일(금) 오전 12시 부터 12월 18일(금) 오후 5시 9분 까지'), days)
        txt=page.inner_text('#chalExpModal')
        check('undefined 없음', 'undefined' not in txt and 'null' not in txt and 'NaN' not in txt, '')
        eng=sorted(set(re.findall(r'[A-Za-z\u3040-\u30ff]+', txt)))
        check('화면 글씨에 영어·일본어 없음', not eng, eng)
        print('기본값 계산 시간(초)', round(el,1))
        page.screenshot(path=os.path.join(OUT,'b468_pc_result_default.png'))
        # ---- 쿠폰 예시: 추가 588%, 4배 2장, 5배 2장 ----
        page.fill('[data-cx="extraPct"]','588'); page.fill('[data-cx="coup4"]','2'); page.fill('[data-cx="coup5"]','2')
        t0=time.time(); page.click('#cxCalc'); page.wait_for_function("()=>document.getElementById('cxCalc').disabled===true"); wait_result(page); el2=time.time()-t0
        hero=page.inner_text('#cxResult .cxhero')
        print('쿠폰 예시 계산 시간(초)', round(el2,1))
        check('쿠폰 예시: 몇 초 안에 계산', el2<10, el2)
        check('쿠폰 예시: 4배 2장 · 5배 2장 모두 사용, 12월 18일(금) 오후 6시 3분', '4배 2장 · 5배 2장' in hero and '12월 18일(금) 오후 6시 3분' in hero and '208개' in hero, hero)
        cpl=page.evaluate("()=>[...document.querySelectorAll('#cxResult .cxcpbox .cxcpl')].map(d=>d.innerText)")
        check('쿠폰 사용 시점 4줄(시각·레벨·사냥터)', len(cpl)==4 and all(re.search(r'\d일차 · \d+월 \d+일\(.\) 오[전후] \d+시( \d+분)? ~ 오[전후] \d+시( \d+분)? \(30분\)',c) and '레벨에서 시작' in c for c in cpl), cpl)
        check('표에 쿠폰 사용 줄 색 표시', page.locator('#cxResult tr.cxrow4').count()>=1 and page.locator('#cxResult tr.cxrow5').count()>=1)
        puts=page.evaluate("()=>window.__cxPuts")
        check('쿠폰 예시 저장', len(puts)==2 and puts[1]['inputs']=={'v':2,'fixedBoosters':'208','extraPct':'588','coup4':'2','coup5':'2'} and abs(puts[1]['result']['minutes']-1862.5833333333335)<1e-9, puts[1]['inputs'] if len(puts)>1 else '')
        box=page.inner_text('#cxResult')
        check('쿠폰 예시: 검산 일치·배율 8.88/9.88/10.88', '일치' in box and '8.88배' in box and '9.88배' in box and '10.88배' in box, box[:700])
        page.screenshot(path=os.path.join(OUT,'b468_pc_result_coupon.png'))
        # ---- b474: 목표 문구·16개 묶음 내림 ----
        hint=page.inner_text('#cxForm')
        check('목표 문구: 입력 개수 이하로 280레벨에 가장 빨리', '280레벨에 가장 빨리 도달하는 루트' in hint and '많이는 쓰지 않아요' in hint, hint[:300])
        check('결과 칸에 입력 이하 중 가장 빠른 길 표시', '입력 208개 이하 중 가장 빠른 길' in page.inner_text('#cxResult .cxhero'))
        fl=page.evaluate("()=>[350,352,15,16,17,208].map(n=>{const b=chalExpBuildInput({fixedBoosters:n,extraPct:700,coup4:0,coup5:0});return [b.fixedSets,b.fixedLeft];})")
        check('부스터 개수는 16개 묶음으로 내림(지정보다 많이 안 씀)', fl==[[21,14],[22,0],[0,15],[1,0],[1,1],[13,0]], fl)
        # ---- PC 스크롤: 휠로 창 맨 아래 결과까지, 뒤 페이지는 잠김 ----
        i0=page.evaluate(SC_INFO)
        check('창 안쪽이 스크롤 영역(내용이 창보다 김)', i0['sh']>i0['ch']+300 and i0['lock'], i0)
        check('창은 화면 안에 들어옴(아래가 잘리지 않음)', page.evaluate("()=>{ const m=document.querySelector('#chalExpModal .modal').getBoundingClientRect(); return m.top>=0 && m.bottom<=innerHeight+1; }"))
        page.mouse.move(r['cx'],r['cy'])
        page.mouse.wheel(0,500); page.wait_for_timeout(250)
        i1=page.evaluate(SC_INFO)
        check('PC 휠: 창 안쪽이 내려감', i1['st']>=400, i1)
        for _ in range(40):
            page.mouse.wheel(0,600); page.wait_for_timeout(40)
        page.wait_for_timeout(300)
        i2=page.evaluate(SC_INFO)
        check('PC 휠: 맨 아래까지 내려감', i2['st']+i2['ch']>=i2['sh']-1.5, i2)
        check('PC 휠: 마지막 결과 줄이 창 안에 보임', i2['lastBottom']<=i2['scBottom']+1 and i2['lastBottom']>i2['scTop'], i2)
        check('PC 휠: 뒤 페이지는 안 움직임', i2['py']==y0 and i2['modalSt']==0, {'y0':y0,'now':i2['py']})
        page.mouse.move(6,6); page.mouse.wheel(0,800); page.wait_for_timeout(200)
        check('PC: 창 밖(배경)에서 휠을 굴려도 뒤 페이지는 안 움직임', page.evaluate("()=>window.scrollY")==y0)
        page.mouse.move(r['cx'],r['cy'])
        for _ in range(12):
            page.mouse.wheel(0,-700); page.wait_for_timeout(30)
        page.wait_for_timeout(250)
        i3=page.evaluate(SC_INFO)
        check('PC 휠: 다시 맨 위까지 올라옴', i3['st']<=1 and i3['py']==y0, i3)
        page.keyboard.press('PageDown'); page.wait_for_timeout(300)
        # 키보드(스페이스/PageDown): 입력칸에서 벗어나 창 안쪽 스크롤
        page.evaluate("()=>document.getElementById('cxScroll').focus()"); page.keyboard.press('PageDown'); page.wait_for_timeout(300)
        i4=page.evaluate(SC_INFO)
        check('PC 키보드 PageDown: 창 안쪽이 내려감, 뒤 페이지는 그대로', i4['st']>200 and i4['py']==y0, i4)
        page.evaluate("()=>document.getElementById('cxScroll').scrollTo(0,0)")
        # 닫기·바깥 클릭·Escape
        page.mouse.click(8,8); page.wait_for_timeout(150)
        check('바깥 클릭으로 안 닫힘', modal_open(page))
        page.keyboard.press('Escape'); page.wait_for_timeout(200)
        check('Escape로 닫힘', not modal_open(page))
        check('닫으면 뒤 페이지 잠금 풀림·스크롤 위치 그대로', page.evaluate("()=>!document.documentElement.classList.contains('cxlock')") and page.evaluate("()=>window.scrollY")==y0)
        page.mouse.wheel(0,200); page.wait_for_timeout(250)
        check('닫은 뒤에는 페이지가 다시 스크롤됨', page.evaluate("()=>window.scrollY")>y0)
        ex.click(); page.wait_for_timeout(300)
        check('다시 열면 지난 결과가 그대로', '4배 2장 · 5배 2장' in page.inner_text('#cxResult .cxhero'))
        check('다시 열면 입력값 그대로', page.evaluate("()=>[...document.querySelectorAll('[data-cx]')].map(e=>e.value)")==['208','588','2','2'])
        page.click('#cxClose'); page.wait_for_timeout(150)
        check('닫기 단추로 닫힘', not modal_open(page))
        # ---- 잘못된 값 ----
        ex.click(); page.wait_for_timeout(300)
        n0=len(page.evaluate("()=>window.__cxPuts"))
        page.fill('[data-cx="fixedBoosters"]',''); page.click('#cxCalc'); page.wait_for_timeout(300)
        check('부스터 개수 비움: 안내만, 저장 안 함', '부스터 개수를 16개 이상 적어' in page.inner_text('#cxNote') and len(page.evaluate("()=>window.__cxPuts"))==n0, page.inner_text('#cxNote'))
        page.fill('[data-cx="fixedBoosters"]','208'); page.fill('[data-cx="extraPct"]',''); page.click('#cxCalc'); page.wait_for_timeout(300)
        check('추가 경험치 비움: 안내만, 저장 안 함', '추가 경험치' in page.inner_text('#cxNote') and len(page.evaluate("()=>window.__cxPuts"))==n0, page.inner_text('#cxNote'))
        page.click('#cxReset'); page.wait_for_timeout(200)
        check('처음 값으로: 입력 복구·결과 비움', page.evaluate("()=>[...document.querySelectorAll('[data-cx]')].map(e=>e.value)")==['208','700','0','0'] and page.locator('#cxResult .cxhero').count()==0)
        # 부스터 개수 160 · 추가 300% · 4배 1장 → 새로고침 뒤에도 유지
        page.fill('[data-cx="fixedBoosters"]','160'); page.fill('[data-cx="extraPct"]','300'); page.fill('[data-cx="coup4"]','1')
        page.click('#cxCalc'); page.wait_for_function("()=>document.getElementById('cxCalc').disabled===true"); wait_result(page)
        hero2=page.inner_text('#cxResult .cxhero')
        check('160개(10세트) 계산됨', '10세트' in hero2 and '160개' in hero2, hero2)
        store=page.evaluate("()=>window.__cxStore")
        page2=browser.new_page(viewport={'width':1440,'height':900}); attach(page2,'pc2')
        page2.goto(URL, wait_until='domcontentloaded', timeout=60000)
        page2.wait_for_function("()=>document.documentElement.dataset.build==='b474'")
        page2.evaluate(SETUP_CHARS); page2.evaluate(MOCK, store); page2.evaluate(LOGIN, {'tok':'ownertok','own':True}); page2.wait_for_timeout(250)
        page2.click('#svChalExpHdr'); page2.wait_for_function("()=>document.querySelector('#cxResult .cxhero')!==null")
        check('새로고침 뒤: 고친 값 유지', page2.evaluate("()=>[...document.querySelectorAll('[data-cx]')].map(e=>e.value)")==['160','300','1','0'])
        check('새로고침 뒤: 저장된 결과 바로 보임', page2.inner_text('#cxResult .cxhero')==hero2)
        page2.close()
        # ---- 예전 형식(b467) 저장값을 불러와도 깨지지 않음 ----
        old={'inputs':{'startLevel':'260','startPct':'0','day1Min':'780','dayNMin':'1200','limitMin':'','fixedBoosters':'208','dopingMult':'10','fields':[{'n':'가','lo':'260','hi':'280','ml':'260','mob':'1','c':'1'}],'fixedSets':13},'result':{'minSets':13,'boosters':208,'minutes':1808.5,'over':0,'path':[5,5,5,6,7],'tried':[1,2],'expanded':5},'updatedAt':1,'updatedKst':'2026-12-06 03:33:00','chalOwner':True}
        page3=browser.new_page(viewport={'width':1440,'height':900}); attach(page3,'pc3')
        page3.goto(URL, wait_until='domcontentloaded', timeout=60000)
        page3.wait_for_function("()=>document.documentElement.dataset.build==='b474'")
        page3.evaluate(SETUP_CHARS); page3.evaluate(MOCK, old); page3.evaluate(LOGIN, {'tok':'ownertok','own':True}); page3.wait_for_timeout(250)
        page3.click('#svChalExpHdr'); page3.wait_for_function("()=>/예전 형식/.test(document.getElementById('cxNote').textContent)", timeout=10000)
        check('예전 저장값: 새 기본값으로 열림(안 깨짐)', page3.evaluate("()=>[...document.querySelectorAll('[data-cx]')].map(e=>e.value)")==['208','700','0','0'] and page3.locator('#cxResult .cxhero').count()==0, page3.inner_text('#cxNote'))
        page3.click('#cxCalc'); page3.wait_for_function("()=>document.getElementById('cxCalc').disabled===true"); wait_result(page3)
        check('예전 저장값 뒤에 계산·저장하면 새 형식으로 저장', page3.evaluate("()=>window.__cxPuts[0].inputs.v")==2 and page3.evaluate("()=>window.__cxPuts[0].result.v")==2)
        page3.close()
        # ---- 모바일 ----
        ctx=browser.new_context(viewport={'width':390,'height':844}, user_agent=MOBILE_UA, is_mobile=True, has_touch=True, device_scale_factor=2)
        pm=ctx.new_page(); attach(pm,'mobile'); cdp=ctx.new_cdp_session(pm)
        pm.goto(URL, wait_until='domcontentloaded', timeout=60000)
        pm.wait_for_function("()=>document.documentElement.dataset.build==='b474'")
        pm.evaluate(SETUP_CHARS); pm.evaluate(MOCK, None); pm.evaluate(LOGIN, {'tok':'ownertok','own':True}); pm.wait_for_timeout(300)
        ovh=pm.evaluate("()=>({iw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth})")
        check('모바일: 헤더에서 페이지 가로 넘침 없음', ovh['sw']<=ovh['iw']+1 and ovh['bw']<=ovh['iw']+1, ovh)
        pm.evaluate("()=>{ document.body.style.minHeight='3000px'; window.scrollTo(0,200); }"); pm.wait_for_timeout(250)
        my0=pm.evaluate("()=>window.scrollY")
        check('모바일: 창 열기 전 페이지는 스크롤됨(시험 준비)', my0>=150, my0)
        pm.click('#svChalExpHdr'); pm.wait_for_function("()=>document.getElementById('chalExpModal').classList.contains('show')"); pm.wait_for_timeout(500)
        ov=pm.evaluate("""()=>{ const m=document.querySelector('#chalExpModal .modal'); const r=m.getBoundingClientRect(); return {sw:m.scrollWidth,cw:m.clientWidth,x:r.x,right:r.right,top:r.top,bottom:r.bottom,vw:innerWidth,vh:innerHeight}; }""")
        check('모바일: 창 가로 넘침 없음·화면 안', ov['sw']<=ov['cw']+1 and ov['x']>=0 and ov['right']<=ov['vw']+1 and ov['top']>=0 and ov['bottom']<=ov['vh']+1, ov)
        lab=pm.evaluate("()=>[...document.querySelectorAll('#cxForm .cxf')].map(l=>({y:Math.round(l.getBoundingClientRect().y),x:Math.round(l.getBoundingClientRect().x)}))")
        check('모바일: 입력칸 2칸씩 두 줄(쿠폰 두 칸이 한 줄)', len(lab)==4 and lab[2]['y']==lab[3]['y'] and lab[0]['y']==lab[1]['y'] and lab[2]['y']>lab[0]['y'], lab)
        pm.screenshot(path=os.path.join(OUT,'b468_mobile_modal_open.png'))
        pm.fill('[data-cx="extraPct"]','588'); pm.fill('[data-cx="coup4"]','2'); pm.fill('[data-cx="coup5"]','2')
        pm.click('#cxCalc'); pm.wait_for_function("()=>document.getElementById('cxCalc').disabled===true"); wait_result(pm)
        mh=pm.inner_text('#cxResult .cxhero')
        check('모바일: 계산 결과 12월 18일(금) 오후 6시 3분 · 4배 2장 · 5배 2장', '12월 18일(금) 오후 6시 3분' in mh and '4배 2장 · 5배 2장' in mh, mh)
        ov=pm.evaluate("""()=>{ const m=document.querySelector('#chalExpModal .modal'); return {sw:m.scrollWidth,cw:m.clientWidth,iw:innerWidth,dsw:document.documentElement.scrollWidth}; }""")
        check('모바일: 결과 뒤에도 가로 넘침 없음', ov['sw']<=ov['cw']+1 and ov['dsw']<=ov['iw']+1, ov)
        pm.screenshot(path=os.path.join(OUT,'b468_mobile_result.png'))
        # 터치(손가락) 스크롤: 창 안쪽
        j0=pm.evaluate(SC_INFO)
        check('모바일: 창 안쪽이 스크롤 영역', j0['sh']>j0['ch']+300 and j0['lock'], j0)
        tswipe(cdp,195,600,300)
        j1=pm.evaluate(SC_INFO)
        check('모바일 터치: 창 안쪽이 내려감', j1['st']>=150, j1)
        for _ in range(14): tswipe(cdp,195,650,450,10)
        j2=pm.evaluate(SC_INFO)
        check('모바일 터치: 맨 아래까지 내려감', j2['st']+j2['ch']>=j2['sh']-1.5, j2)
        check('모바일 터치: 마지막 결과 줄이 창 안에 보임', j2['lastBottom']<=j2['scBottom']+1 and j2['lastBottom']>j2['scTop'], j2)
        check('모바일 터치: 맨 아래에서 더 밀어도 뒤 페이지는 안 움직임', j2['py']==my0 and j2['modalSt']==0, {'my0':my0,'now':j2['py']})
        pm.screenshot(path=os.path.join(OUT,'b468_mobile_result_bottom.png'))
        tswipe(cdp,195,300,-500)
        tswipe(cdp,195,300,-500)
        tswipe(cdp,195,300,-900)
        j3=pm.evaluate(SC_INFO)
        check('모바일 터치: 위로 밀면 다시 올라오고 뒤 페이지는 그대로', j3['st']<j2['st']-100 and j3['py']==my0, j3)
        for _ in range(8): tswipe(cdp,195,300,-700,10)
        j4=pm.evaluate(SC_INFO)
        check('모바일 터치: 맨 위에서 더 당겨도 뒤 페이지는 그대로', j4['st']<=1 and j4['py']==my0, j4)
        tswipe(cdp,195,4,-300); tswipe(cdp,195,4,300)
        check('모바일 터치: 창 밖(배경) 가장자리에서 밀어도 뒤 페이지는 그대로', pm.evaluate("()=>window.scrollY")==my0)
        pm.click('#cxClose'); pm.wait_for_timeout(200)
        check('모바일: 닫으면 뒤 페이지 잠금 풀림', pm.evaluate("()=>!document.documentElement.classList.contains('cxlock')"))
        browser.close()
finally:
    srv.terminate()
check('pageerror 0', not errors, errors)
print('FAILS:', fails)
sys.exit(1 if fails else 0)
