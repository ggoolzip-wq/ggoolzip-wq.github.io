# test_b461: 소유자만 보이는 챌섭 시세 기록. 비소유자에는 버튼·화면 없음, 소유자는 기존 시세 로드·저장·새로고침 유지.
import os, sys, tempfile, shutil, subprocess, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/workspace/chall_price_report'
os.makedirs(OUT, exist_ok=True)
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

MOBILE_UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'
SETUP_CHARS="""()=>{
  S.characters=[{id:'c0',name:'별이꾸는바다',level:285,job:'아델',world:'스카니아',ocid:'x',accId:'',image:'',bosses:{seren:{enabled:true,diff:'hard',party:2}},weekly:{},monthly:{},auto:{}}];
  S.activeId='c0'; calWeek=null; calMon=null; calSel=null; calDef=0; tab='boss'; render();
}"""
MOCK=r"""(owner)=>{
  window.__chalStore=null;
  window.__chalPuts=[];
  const orig=window.fetch.bind(window);
  window.fetch=async (url,opt={})=>{
    const u=String(url);
    const tok=((opt.headers||{})['Authorization']||(opt.headers||{})['authorization']||'');
    const isOwner=tok.indexOf('ownertok')>=0;
    if(u.indexOf('/api/me')>=0){
      return new Response(JSON.stringify({status:'ok',admin:isOwner,chalOwner:isOwner,user:'ef4ca70b',accounts:[],sessions:1,rev:1}),{status:200,headers:{'Content-Type':'application/json'}});
    }
    if(u.indexOf('/api/chal-sise')>=0){
      if(!isOwner) return new Response(JSON.stringify({error:'not_found',message:'없는 주소입니다'}),{status:404,headers:{'Content-Type':'application/json'}});
      const method=(opt.method||'GET').toUpperCase();
      if(method==='PUT'){
        const body=JSON.parse(opt.body||'{}');
        const skip=body.skipNotify===true;
        const to=skip?'':(body.notifyTo==='cazlfls2'?'cazlfls2':'maple');
        window.__chalPuts.push({skip:skip,notifyTo:body.notifyTo||'',to:to,a1:(body.vals||{}).a1||''});
        window.__chalStore={date:body.date||'',vals:body.vals||{},groups:body.groups||[],memo:body.memo||'',ringNote:body.ringNote||'',unit:'억',updatedAt:Date.now(),updatedKst:'2026-12-02 18:40:00',chalOwner:true,notified:!skip,notifyTo:to};
        return new Response(JSON.stringify(window.__chalStore),{status:200,headers:{'Content-Type':'application/json'}});
      }
      const seed=CHAL_SISE_CAT;
      const data=window.__chalStore||{date:seed.date,vals:seed.vals,groups:seed.groups,memo:seed.memo||'',unit:'억',updatedAt:1,updatedKst:'2026-11-30 21:00:00',chalOwner:true};
      return new Response(JSON.stringify(data),{status:200,headers:{'Content-Type':'application/json'}});
    }
    return orig(url,opt);
  };
}"""
LOGIN="""({tok,own})=>{
  localStorage.setItem('mapleBossTracker.svToken',tok);
  localStorage.setItem('mapleBossTracker.svAdmin',own?'1':'0');
  localStorage.setItem('mapleBossTracker.svChalOwner',own?'1':'0');
  gdMeta.on=true; gd.state='on'; gdRender();
  try{ chalPicAfterSave=false; }catch(e){} /* b477: 저장 뒤 사진 창 자동 열림은 test_b477_chalpic 에서 따로 */
}"""

errors=[]
def attach(page, tag):
    def onerr(e):
        errors.append(tag+': '+e)
    page.on('pageerror', lambda e: onerr(str(e)))

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROME') or '/usr/bin/google-chrome', headless=True, args=['--no-sandbox','--disable-dev-shm-usage'])
        # --- guest PC ---
        page=browser.new_page(viewport={'width':1440,'height':900})
        attach(page,'guest')
        page.goto(f'http://127.0.0.1:{PORT}/?sync=test', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function("()=>document.documentElement.dataset.build==='b477'")
        page.evaluate(SETUP_CHARS)
        page.wait_for_timeout(200)
        btn=page.locator('#svChalHdr')
        modal=page.locator('#chalModal')
        check('guest no button', btn.count()==0 or not btn.is_visible())
        check('guest modal hidden', not modal.evaluate("e=>e.classList.contains('show')"))
        check("guest build b477", page.evaluate("() => document.documentElement.dataset.build") == "b477")
        page.screenshot(path=os.path.join(OUT,'guest_pc.png'), full_page=False)

        # --- other account ---
        page.evaluate(MOCK, False)
        page.evaluate(LOGIN, {'tok':'othertok','own':False})
        page.wait_for_timeout(150)
        check('other no button', btn.count()==0 or not btn.is_visible())
        # direct API from page should 404
        st=page.evaluate("""async ()=>{ try{ await svFetch('/api/chal-sise'); return 'ok'; }catch(e){ return String(e.status||'')+'/'+String(e.code||'')+'/'+e.message; } }""")
        check('other api blocked', st.startswith('404') or 'not_found' in st or '없는 주소' in st, st)

        # --- owner PC ---
        page.evaluate(LOGIN, {'tok':'ownertok','own':True})
        page.wait_for_timeout(200)
        check('owner button visible', page.locator('#svChalHdr').is_visible())
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(400)
        names=page.evaluate("()=>[...document.querySelectorAll('#chalList .chalname')].map(e=>e.value)")
        expect=['메포 시세','잠재 전승권','추옵 전승권','루컨마','마깃안','몽벨','거공','고근','커포','모자','장갑','상의','하의','신발','망토','견장','아델 보조','미트라','마도서','언컨','마이링','가엔링','데브펜','쌍드 데브펜','쌍드 커포링','드메 파풀마 / 블빈마','드메 루컨마','드메 가엔링','드메 마이링','드메 실블링','창세의 뱃지','마라벨','부티크 액션 칭호','펫 (자석펫 + D라벨)']
        missing=[n for n in expect if n not in names]
        check('owner all 34 items', len(names)==34 and not missing, {'count':len(names),'missing':missing,'got':names})
        a1=page.evaluate("()=>document.querySelector('[data-chal-val=\"a1\"]').value")
        e4=page.evaluate("()=>document.querySelector('[data-chal-val=\"e4\"]').value")
        a2r=page.evaluate("()=>document.querySelector('[data-chal-val=\"a2_r\"]').value")
        check('seed 루컨마 33% 127', a1=='127', a1)
        check('seed 펫 합산 185.2', e4=='185.2', e4)
        check('seed 루컨마 렙당2 330', a2r=='330', a2r)
        top=page.evaluate("""()=>{
          const g=document.querySelector('#chalList .chalgrp');
          const names=[...g.querySelectorAll('.chalname')].map(e=>e.value);
          const x0=document.querySelector('[data-chal-val="x0"]');
          const x1=document.querySelector('[data-chal-val="x1"]');
          const x2=document.querySelector('[data-chal-val="x2"]');
          const unit=x0?.closest('.chalrow')?.querySelector('.chalunit')?.textContent||'';
          const hint=g.querySelector('.chalhint')?.textContent||'';
          return {g:g.querySelector('.chalgname')?.value, names, x0:x0?.value, x1:x1?.value, x2:x2?.value, unit, hint, first:names[0]||''};
        }""")
        check('맨 위 분류 메포 · 전승권', top.get('g')=='메포 · 전승권' and top.get('names')==['메포 시세','잠재 전승권','추옵 전승권'], top)
        check('메포 시세 초깃값 비어 있음', top.get('x0')=='', top)
        check('전승권 초깃값 53·26', top.get('x1')=='53' and top.get('x2')=='26', top)
        check('메포 시세 단위는 메포', top.get('unit')=='메포', top)
        check('메포 직접 입력 안내', '직접 입력' in (top.get('hint') or '') and '1억 메소당' in (top.get('hint') or ''), top)
        tclip=page.evaluate("""()=>{
          const g=document.querySelector('#chalList .chalgrp');
          if(!g) return null;
          g.scrollIntoView({block:'start'});
          const r=g.getBoundingClientRect();
          return {x:Math.max(0,r.x-8), y:Math.max(0,r.y-8), width:Math.min(innerWidth,r.width+16), height:Math.min(innerHeight,r.height+16)};
        }""")
        if tclip and tclip.get('width')>0 and tclip.get('height')>0:
            page.screenshot(path=os.path.join(OUT,'b466_mepo_pc.png'), clip=tclip)

        def fields_of(name):
            return page.evaluate("""(name)=>{
              const cards=[...document.querySelectorAll('#chalList .chalcard')];
              const c=cards.find(el=>el.querySelector('.chalname')?.value===name);
              if(!c) return null;
              return [...c.querySelectorAll('.chalrow')].map(row=>({
                id:row.querySelector('[data-chal-val]')?.getAttribute('data-chal-val'),
                lab:row.querySelector('.challabel')?.value,
                val:row.querySelector('[data-chal-val]')?.value
              }));
            }""", name)
        expect_three=[
          ('마이링',['c6_44','c8','c9','c10'],['','54.4','115.5','318.1']),
          ('가엔링',['c11_44','c13','c14','c15'],['','80','170.1','467.7']),
          ('데브펜',['c16_44','c18','c19','c20'],['','54','114.4','314.8']),
        ]
        for name,ids,vals in expect_three:
            rows=fields_of(name)
            got_ids=[r['id'] for r in (rows or [])]
            got_labs=[r['lab'] for r in (rows or [])]
            got_vals=[r['val'] for r in (rows or [])]
            check(name+' 칸은 44%급과 22·23·24성만', got_labs==['44%급','22성','23성','24성'] and got_ids==ids, rows)
            check(name+' 옛 칸 없음', not any(x in ''.join(got_labs) for x in ['33%','에디','150급','추옵','전승']), got_labs)
            check(name+' 스타포스·44%급 값', got_vals==vals, rows)
        for name,vid,val in [('쌍드 데브펜','d1','63'),('드메 가엔링','d5','40'),('드메 마이링','d6','40')]:
            rows=fields_of(name)
            check(name+' 드메 그대로', rows==[{'id':vid,'lab':'가격','val':val}], rows)
        # 서버에 옛 칸이 남아 있어도 열면 새 칸으로 맞춤
        page.evaluate("""()=>{
          const seed=CHAL_SISE_CAT;
          const groups=JSON.parse(JSON.stringify(seed.groups));
          for(const g of groups){
            for(const it of (g.items||[])){
              if(it.n==='마이링') it.f=[{id:'c6',l:'33% 전승'},{id:'c7',l:'18%↑ 에디',r:true},{id:'c8',l:'22성'},{id:'c9',l:'23성'},{id:'c10',l:'24성'}];
              if(it.n==='가엔링') it.f=[{id:'c11',l:'33% 전승'},{id:'c12',l:'18%↑ 에디',r:true},{id:'c13',l:'22성'},{id:'c14',l:'23성'},{id:'c15',l:'24성'}];
              if(it.n==='데브펜') it.f=[{id:'c16',l:'33% 전승'},{id:'c17',l:'18%↑ 에디',r:true},{id:'c18',l:'22성'},{id:'c19',l:'23성'},{id:'c20',l:'24성'},{id:'c21',l:'150급 추옵 전승'}];
            }
          }
          window.__chalStore={date:seed.date,vals:{...seed.vals,c6:'78',c7:'250',c16:'100',c21:'25'},groups,memo:'',unit:'억',updatedAt:3,updatedKst:'2026-12-06 00:10:00',chalOwner:true};
        }""")
        page.evaluate("()=>{ closeChalSise(true); }")
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(400)
        for name,ids,vals in expect_three:
            rows=fields_of(name)
            check('옛 저장 '+name+' 도 새 칸', [r['id'] for r in (rows or [])]==ids and [r['lab'] for r in (rows or [])]==['44%급','22성','23성','24성'] and [r['val'] for r in (rows or [])]==vals, rows)
        page.fill('[data-chal-val="c6_44"]', '90')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        saved44=page.evaluate("()=>window.__chalStore && window.__chalStore.vals.c6_44")
        check('44%급 저장', saved44=='90', saved44)
        page.evaluate("()=>{ closeChalSise(true); }")
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(300)
        back=page.evaluate("()=>document.querySelector('[data-chal-val=\"c6_44\"]').value")
        check('44%급 다시 불러옴', back=='90', back)
        page.fill('[data-chal-val="c6_44"]', '')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        page.fill('[data-chal-val="x0"]', '2316')
        page.fill('[data-chal-val="x2"]', '27')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        savedm=page.evaluate("()=>window.__chalStore && window.__chalStore.vals")
        check('메포·추옵전승권 저장', (savedm or {}).get('x0')=='2316' and (savedm or {}).get('x2')=='27', savedm)
        page.evaluate("()=>{ closeChalSise(true); }")
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(300)
        backm=page.evaluate("""()=>({x0:document.querySelector('[data-chal-val="x0"]')?.value,x2:document.querySelector('[data-chal-val="x2"]')?.value})""")
        check('메포·추옵전승권 다시 불러옴', backm=={'x0':'2316','x2':'27'}, backm)
        page.fill('[data-chal-val="x0"]', '')
        page.fill('[data-chal-val="x2"]', '26')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        # save + reload
        page.fill('[data-chal-val="a1"]', '128')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSave')
        page.wait_for_function("()=>/저장했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        saved=page.evaluate("()=>window.__chalStore && window.__chalStore.vals.a1")
        check('save wrote 128', saved=='128', saved)
        page.evaluate("()=>{ closeChalSise(); }")
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function("()=>document.documentElement.dataset.build==='b477'")
        page.evaluate(SETUP_CHARS)
        page.evaluate(MOCK, True)
        page.evaluate(LOGIN, {'tok':'ownertok','own':True})
        # keep the stored value across reload (mock store is reset unless we re-set — simulate server persist)
        page.evaluate("""()=>{
          const seed=CHAL_SISE_CAT;
          window.__chalStore={date:seed.date,vals:{...seed.vals,a1:'128'},groups:seed.groups,memo:'',unit:'억',updatedAt:2,updatedKst:'2026-11-30 21:50:00',chalOwner:true,notified:true};
        }""")
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(400)
        a1b=page.evaluate("()=>document.querySelector('[data-chal-val=\"a1\"]').value")
        check('reload keeps 128', a1b=='128', a1b)
        # restore original 127 and save (as required)
        page.fill('[data-chal-val="a1"]', '127')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSave')
        page.wait_for_function("()=>/저장했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        restored=page.evaluate("()=>window.__chalStore && window.__chalStore.vals.a1")
        check('restored 127', restored=='127', restored)
        a1c=page.evaluate("()=>document.querySelector('[data-chal-val=\"a1\"]').value")
        check('form shows 127 after restore', a1c=='127', a1c)
        note=page.evaluate("()=>document.getElementById('chalNote').textContent")
        last=page.evaluate("()=>window.__chalPuts[window.__chalPuts.length-1]")
        check('maple status names destination', 'maple로 알림을 보냈어요' in (note or ''), note)
        check('maple button hits maple', bool(last) and last.get('notifyTo')=='maple' and last.get('skip') is False and last.get('a1')=='127', last)
        labels=page.evaluate("()=>['#chalSave','#chalSend2','#chalSaveOnly'].map(s=>document.querySelector(s).textContent)")
        check('three button labels', labels==['maple 보내기','cazlfls2 보내기','저장만 하기'], labels)
        lay=page.evaluate("""()=>{
          const rs=[...document.querySelectorAll('.chalsends .neonBtn')].map(b=>b.getBoundingClientRect());
          return {tops:rs.map(r=>Math.round(r.top)), heights:rs.map(r=>Math.round(r.height)), lefts:rs.map(r=>Math.round(r.left)), rights:rs.map(r=>Math.round(r.right))};
        }""")
        check('pc send buttons one row', max(lay['tops'])-min(lay['tops'])<=2 and len(set(lay['heights']))==1 and lay['rights'][0]<=lay['lefts'][1] and lay['rights'][1]<=lay['lefts'][2], lay)
        page.fill('[data-chal-val="a1"]', '131')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSend2')
        page.wait_for_function("()=>/cazlfls2로 알림을 보냈어요/.test(document.getElementById('chalNote')?.textContent||'')")
        last=page.evaluate("()=>window.__chalPuts[window.__chalPuts.length-1]")
        check('cazlfls2 button hits cazlfls2', bool(last) and last.get('notifyTo')=='cazlfls2' and last.get('to')=='cazlfls2' and last.get('skip') is False and last.get('a1')=='131', last)
        page.fill('[data-chal-val="a1"]', '132')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        last=page.evaluate("()=>window.__chalPuts[window.__chalPuts.length-1]")
        check('save only sends no notify', bool(last) and last.get('skip') is True and last.get('notifyTo')=='' and last.get('to')=='' and last.get('a1')=='132', last)
        page.fill('[data-chal-val="a1"]', '127')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        check('restored 127 after button checks', page.evaluate("()=>window.__chalStore && window.__chalStore.vals.a1")=='127')
        # b463: 바깥(배경) 클릭으로는 닫히지 않고, 닫기 단추로만 닫힘
        pt=page.evaluate("""()=>{
          const bg=document.getElementById('chalModal');
          const inner=bg.querySelector('.chalsise');
          const br=bg.getBoundingClientRect(), ir=inner.getBoundingClientRect();
          if(ir.x-br.x>24) return {x:br.x+12, y:br.y+br.height/2};
          if((br.x+br.width)-(ir.x+ir.width)>24) return {x:br.x+br.width-12, y:br.y+br.height/2};
          if(ir.y-br.y>24) return {x:br.x+br.width/2, y:br.y+12};
          return {x:br.x+8, y:br.y+8};
        }""")
        page.mouse.click(pt['x'], pt['y'])
        page.wait_for_timeout(200)
        still=page.evaluate("()=>document.getElementById('chalModal').classList.contains('show')")
        check('overlay click keeps modal open', still is True, still)
        page.evaluate("""()=>{
          const el=document.getElementById('chalModal');
          el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
        }""")
        page.wait_for_timeout(150)
        still2=page.evaluate("()=>document.getElementById('chalModal').classList.contains('show')")
        check('overlay target click keeps modal open', still2 is True, still2)
        page.click('#chalClose')
        page.wait_for_function("()=>!document.getElementById('chalModal').classList.contains('show')")
        closed=page.evaluate("()=>!document.getElementById('chalModal').classList.contains('show')")
        confirm_hidden=page.evaluate("()=>document.getElementById('chalConfirm').hidden")
        check('clean close hides modal', closed is True, closed)
        check('clean close skips confirm', confirm_hidden is True, confirm_hidden)
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(200)
        page.screenshot(path=os.path.join(OUT,'owner_modal_pc.png'), full_page=False)
        clip=page.evaluate("""()=>{
          const names=['마이링','가엔링','데브펜'];
          const cards=[...document.querySelectorAll('#chalList .chalcard')].filter(el=>names.includes(el.querySelector('.chalname')?.value));
          if(!cards.length) return null;
          cards[0].scrollIntoView({block:'center'});
          const rs=cards.map(c=>c.getBoundingClientRect());
          const x=Math.max(0, Math.min(...rs.map(r=>r.x))-8);
          const y=Math.max(0, Math.min(...rs.map(r=>r.y))-8);
          return {x,y,width:Math.max(...rs.map(r=>r.right))+8-x,height:Math.max(...rs.map(r=>r.bottom))+8-y};
        }""")
        if clip and clip.get('width')>0 and clip.get('height')>0:
            page.screenshot(path=os.path.join(OUT,'b466_three_pc.png'), clip=clip)
        ov=page.evaluate("""()=>{
          const el=document.querySelector('#chalModal .chalsise');
          const r=el.getBoundingClientRect();
          return {vw:innerWidth, right:r.right, overflow:r.right>innerWidth+2};
        }""")
        check('pc modal no overflow', not ov['overflow'], ov)
        # b464: 수정이 있으면 ×·Escape 가 확인을 연다. 배경 클릭은 여전히 닫지 않음.
        page.fill('[data-chal-val="a1"]', '129')
        page.mouse.click(pt['x'], pt['y'])
        page.wait_for_timeout(150)
        check('dirty overlay keeps modal', page.evaluate("()=>document.getElementById('chalModal').classList.contains('show')") is True)
        check('dirty overlay does not confirm', page.evaluate("()=>document.getElementById('chalConfirm').hidden") is True)
        puts_before=page.evaluate("()=>window.__chalPuts.length")
        page.click('#chalClose')
        page.wait_for_function("()=>!document.getElementById('chalConfirm').hidden")
        check('dirty close keeps modal', page.evaluate("()=>document.getElementById('chalModal').classList.contains('show')") is True)
        cleave=page.evaluate("()=>['#chalLeaveSave','#chalLeaveDiscard'].map(s=>document.querySelector(s).textContent)")
        check('confirm choices', cleave==['저장하고 나가기','저장하지 않고 나가기'], cleave)
        page.screenshot(path=os.path.join(OUT,'b464_confirm_pc.png'), full_page=False)
        page.click('#chalLeaveDiscard')
        page.wait_for_function("()=>!document.getElementById('chalModal').classList.contains('show')")
        check('discard sends nothing', page.evaluate("()=>window.__chalPuts.length")==puts_before, page.evaluate("()=>window.__chalPuts.length"))
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.querySelector('[data-chal-val=\"a1\"]') && document.querySelector('[data-chal-val=\"a1\"]').value==='127'")
        page.keyboard.press('Escape')
        page.wait_for_function("()=>!document.getElementById('chalModal').classList.contains('show')")
        check('clean escape closes', page.evaluate("()=>!document.getElementById('chalModal').classList.contains('show') && document.getElementById('chalConfirm').hidden") is True)
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(200)
        page.fill('[data-chal-val="a1"]', '130')
        page.keyboard.press('Escape')
        page.wait_for_function("()=>!document.getElementById('chalConfirm').hidden")
        check('dirty escape keeps modal', page.evaluate("()=>document.getElementById('chalModal').classList.contains('show')") is True)
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalLeaveSave')
        page.wait_for_function("()=>!document.getElementById('chalModal').classList.contains('show')")
        last=page.evaluate("()=>window.__chalPuts[window.__chalPuts.length-1]")
        check('leave-save is save only', last and last.get('skip') is True and last.get('to')=='' and last.get('a1')=='130', last)
        page.click('#svChalHdr')
        page.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        page.wait_for_timeout(150)
        page.fill('[data-chal-val="a1"]', '127')
        page.evaluate("()=>{ try{ chalPicAfterSave=false; }catch(e){} }")  # b477: 사진 창 자동 열림은 test_b477_chalpic
        page.click('#chalSaveOnly')
        page.wait_for_function("()=>/저장만 했어요/.test(document.getElementById('chalNote')?.textContent||'')")
        page.click('#chalClose')
        page.wait_for_function("()=>!document.getElementById('chalModal').classList.contains('show')")
        page.close()

        # --- owner mobile ---
        mctx=browser.new_context(viewport={'width':390,'height':844}, user_agent=MOBILE_UA, is_mobile=True, has_touch=True)
        mpage=mctx.new_page(); attach(mpage,'mobile')
        mpage.goto(f'http://127.0.0.1:{PORT}/?sync=test', wait_until='domcontentloaded', timeout=60000)
        mpage.wait_for_function("()=>document.documentElement.dataset.build==='b477'")
        mpage.evaluate(SETUP_CHARS)
        mpage.evaluate(MOCK, True)
        mpage.evaluate(LOGIN, {'tok':'ownertok','own':True})
        mpage.wait_for_timeout(200)
        check('mobile button visible', mpage.locator('#svChalHdr').is_visible())
        mpage.click('#svChalHdr')
        mpage.wait_for_function("()=>document.getElementById('chalModal').classList.contains('show')")
        mpage.wait_for_timeout(400)
        nitems=mpage.evaluate("()=>document.querySelectorAll('#chalList .chalname').length")
        check('mobile 34 items', nitems==34, nitems)
        cols=mpage.evaluate("()=>getComputedStyle(document.querySelector('.chalgrid')).gridTemplateColumns")
        # 1 column on mobile
        tracks=len([x for x in (cols or '').split(' ') if x and x!='none']) if cols and cols!='none' else 0
        check('mobile 1-col grid', tracks==1, cols)
        ov2=mpage.evaluate("""()=>{
          const el=document.querySelector('#chalModal .chalsise');
          const r=el.getBoundingClientRect();
          return {vw:innerWidth, right:r.right, overflow:r.right>innerWidth+4};
        }""")
        check('mobile modal no overflow', not ov2['overflow'], ov2)
        mlabels=mpage.evaluate("()=>['#chalSave','#chalSend2','#chalSaveOnly'].map(s=>document.querySelector(s).textContent)")
        check('mobile button labels', mlabels==['maple 보내기','cazlfls2 보내기','저장만 하기'], mlabels)
        mlay=mpage.evaluate("""()=>{
          const rs=[...document.querySelectorAll('.chalsends .neonBtn')].map(b=>b.getBoundingClientRect());
          return {tops:rs.map(r=>r.top), bottoms:rs.map(r=>r.bottom), lefts:rs.map(r=>Math.round(r.left)), widths:rs.map(r=>Math.round(r.width)), vw:innerWidth, right:Math.round(rs[rs.length-1].right)};
        }""")
        stacked=mlay['tops'][1]>=mlay['bottoms'][0]-1 and mlay['tops'][2]>=mlay['bottoms'][1]-1 and max(mlay['lefts'])-min(mlay['lefts'])<=2
        check('mobile send buttons stacked', stacked and mlay['right']<=mlay['vw']+2, mlay)
        mpage.screenshot(path=os.path.join(OUT,'owner_modal_mobile.png'), full_page=False)
        mtclip=mpage.evaluate("""()=>{
          const g=document.querySelector('#chalList .chalgrp');
          if(!g) return null;
          g.scrollIntoView({block:'start'});
          const r=g.getBoundingClientRect();
          return {x:Math.max(0,r.x-8), y:Math.max(0,r.y-8), width:Math.min(innerWidth,r.width+16), height:Math.min(innerHeight,r.height+16)};
        }""")
        if mtclip and mtclip.get('width')>0 and mtclip.get('height')>0:
            mpage.screenshot(path=os.path.join(OUT,'b466_mepo_mobile.png'), clip=mtclip)
        mclip=mpage.evaluate("""()=>{
          const names=['마이링','가엔링','데브펜'];
          const cards=[...document.querySelectorAll('#chalList .chalcard')].filter(el=>names.includes(el.querySelector('.chalname')?.value));
          if(!cards.length) return null;
          cards[0].scrollIntoView({block:'center'});
          const rs=cards.map(c=>c.getBoundingClientRect());
          const x=Math.max(0, Math.min(...rs.map(r=>r.x))-8);
          const y=Math.max(0, Math.min(...rs.map(r=>r.y))-8);
          const width=Math.min(innerWidth, Math.max(...rs.map(r=>r.right))+8)-x;
          const height=Math.min(innerHeight, Math.max(...rs.map(r=>r.bottom))+8)-y;
          return {x,y,width,height};
        }""")
        if mclip and mclip.get('width')>0 and mclip.get('height')>0:
            mpage.screenshot(path=os.path.join(OUT,'b466_three_mobile.png'), clip=mclip)
        mpage.fill('[data-chal-val="a1"]', '129')
        mpage.evaluate("()=>document.getElementById('chalClose').scrollIntoView({block:'center'})"); mpage.wait_for_timeout(150)  # b477: 버튼이 한 줄 늘어 스크롤 위치가 바뀜
        mpage.click('#chalClose')
        mpage.wait_for_function("()=>!document.getElementById('chalConfirm').hidden")
        check('mobile dirty close keeps modal', mpage.evaluate("()=>document.getElementById('chalModal').classList.contains('show')") is True)
        mpage.screenshot(path=os.path.join(OUT,'b464_confirm_mobile.png'), full_page=False)
        mpage.click('#chalLeaveDiscard')
        mpage.wait_for_function("()=>!document.getElementById('chalModal').classList.contains('show')")
        mctx.close()
        browser.close()
finally:
    srv.terminate(); srv.wait(timeout=5)
    shutil.rmtree(site, ignore_errors=True)

page_errs=[e for e in errors if e]
check('pageerror 0', len(page_errs)==0, page_errs)
print('FAILS', fails)
sys.exit(1 if fails else 0)
