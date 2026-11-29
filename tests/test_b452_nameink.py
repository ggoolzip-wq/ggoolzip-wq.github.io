# test_b452 (t728u): 마을(밝은 돌 배경) 상태바 닉네임을 글자 외곽만 따서 읽음.
# ① 헤네시스 실화면 4장에서 '홀드유웨이컵' 자동 확정  ② 짧은 '드' 이름(드딕이)은 OCR 투표로 안 정함
# ③ 다른 등록 캐릭터(겟로스트로바·트딕이)로 오인 0
import os, sys, tempfile, shutil, subprocess, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FX=os.path.join(ROOT,'tests','fixtures')
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:500] if d!='' else ''))
    if not c: fails.append(n)
def u(rel):
    return 'data:image/jpeg;base64,'+base64.b64encode(open(os.path.join(FX,rel),'rb').read()).decode()
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
for f in ['index.html','prices.json']: shutil.copy(os.path.join(ROOT,f),site)
for d in ['data','ocr']: shutil.copytree(os.path.join(ROOT,d),os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
SETUP="""()=>{ const all={}; for(const b of BOSSES) all[b.id]={enabled:true,party:1}; const mk=(id,n)=>({id,name:n,level:280,job:'',world:'',ocid:'',accId:'',image:'',bosses:all,weekly:{},monthly:{},auto:{},drops:{},sync:{}}); S.characters=[mk('c0','겟로스트로바'),mk('c1','홀드유웨이컵'),mk('c2','트딕이'),mk('c3','드딕이'),mk('c4','소다래버린스'),mk('c5','2터래플')]; S.activeId='c0'; save(); S.tab='auto'; renderAuto(); }"""
RUN="""async src=>{ const im=new Image(); im.src=src; await im.decode();
  ARX.det={cid:'',boss:'',diff:'',src:''}; ARX.nLock=null; ARX.nSw=null; ARX.nDrop=null;
  ARX.nameOk=false; ARX.nOkCid=''; ARX.nameSrc=''; ARX.nameText=''; ARX.nameRead='';
  ARX.nHist=[]; ARX.nLead=[]; ARX.eHist=[]; ARX.nOther=[]; ARX.unkName=0;
  ARX.nprev=null; ARX.nOcrPrev=null; ARX.nameBusy=false; ARX.nOcrT=0; ARX.nTry=0;
  ARX.mprev=null; ARX.mapOk=false; ARX.mapText=''; ARX.mapSt=null; ARX.rew=null; ARX.rwl=null;
  ARX.bbox=null; ARX.bbKey=''; ARX.geo=null; ARX.prof=null; ARX.profT=0; ARX.testSrc=im; ARX.video=im;
  await arProfDetect(im);
  const hist=[];
  const t0=Date.now(); for(let i=0;i<40 && !ARX.det.cid && Date.now()-t0<12000;i++){ const p=arNameWatch(im); if(p&&p.then) await p; await new Promise(r=>setTimeout(r,300)); hist.push(ARX.nameRead||ARX.nameText||''); }
  const c=S.characters.find(x=>x.id===ARX.det.cid);
  return {cid:ARX.det.cid, name:c?c.name:'', src:ARX.nameSrc, text:ARX.nameText, read:ARX.nameRead, hist, nameOk:!!ARX.nameOk, w:im.naturalWidth, h:im.naturalHeight}; }"""
CHROME=os.environ.get('CHROME') or '/workspace/dunkel_fix/pw/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'
CASES=[('b348/live_inv.jpg','live_inv'),('b348/live_inv_moved.jpg','moved'),('b351/live_meso_stone.jpg','stone'),('b434/live_inv_2560.jpg','2560')]
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=CHROME, args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1600,'height':1000},locale='ko-KR',color_scheme='dark')
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('https://open.api.nexon.com/**',lambda r:r.abort())
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(800)
    pg.evaluate(SETUP); pg.wait_for_timeout(300)
    pg.evaluate('()=>{ arOcrLoad(); }'); pg.wait_for_function('()=>!!window.AR.ocr',timeout=90000)
    # vote rule unit: 짧은 드 이름은 투표로 안 정함, 5글자 들드유웨미컵 은 홀드유웨이컵으로
    u1=pg.evaluate("""()=>{
      const syl=(a,b)=>arSylM(a,b);
      ARX.nHist=Array(8).fill('드딕이'); ARX.nLead=Array(8).fill(false);
      const a=arNameVote2();
      ARX.nHist=Array(8).fill('들드유웨미컵'); ARX.nLead=Array(8).fill(false);
      const b=arNameVote2();
      ARX.nHist=Array(8).fill('겟로스트로바'); ARX.nLead=Array(8).fill(false);
      const c=arNameVote2();
      ARX.nHist=Array(8).fill('흘드유워미컵'); ARX.nLead=Array(8).fill(false);
      const d=arNameVote2();
      ARX.nHist=Array(8).fill('들드유웨미험'); ARX.nLead=Array(8).fill(false);
      const e=arNameVote2();
      ARX.nHist=Array(8).fill('줄드유웨미컵'); ARX.nLead=Array(8).fill(false);
      const f=arNameVote2();
      ARX.nHist=Array(8).fill('트딕이'); ARX.nLead=Array(8).fill(false);
      const g=arNameVote2();
      return {drop:a.cid, hold:b.cid, get:c.cid, hoe:d.cid, heom:e.cid, jul:f.cid, tdic:g.cid,
        s1:syl('들드유웨미컵','홀드유웨이컵'), s2:syl('흘드유워미컵','홀드유웨이컵'),
        s3:syl('들드유웨미험','홀드유웨이컵'), s4:syl('줄드유웨미컵','홀드유웨이컵'),
        s5:syl('흘드유워미컵','겟로스트로바'), s6:syl('드딕이','트딕이')};
    }""")
    print('unit', u1)
    check('짧은 드딕이는 OCR 투표로 안 정함', u1['drop']=='', u1)
    check('들드유웨미컵 읽기 8번 → 홀드유웨이컵', u1['hold']=='c1' and u1['s1']>0, u1)
    check('겟로스트로바 정확 읽기는 겟로스트로바', u1['get']=='c0', u1)
    check('흘드유워미컵 → 홀드유웨이컵 (다른 캐릭 오인 없음)', u1['hoe']=='c1' and u1['s2']>0 and u1['s5']==0, u1)
    check('들드유웨미험 → 홀드유웨이컵', u1['heom']=='c1' and u1['s3']>0, u1)
    check('줄드유웨미컵 → 홀드유웨이컵', u1['jul']=='c1' and u1['s4']>0, u1)
    check('드딕이 읽기는 미정, 정확한 트딕이 읽기는 트딕이(드 보호 유지)', u1['drop']=='' and u1['tdic']=='c2', u1)
    for rel,tag in CASES:
      r=pg.evaluate(RUN, u(rel) if rel.endswith('.jpg') else
        'data:image/png;base64,'+base64.b64encode(open(os.path.join(FX,rel),'rb').read()).decode())
      print(tag, r)
      check(f'{tag}: 홀드유웨이컵 자동 확정', r['cid']=='c1' and r['name']=='홀드유웨이컵', r)

    MORE=[('b327/soda.jpg','soda','c4','소다래버린스'),('b327/A_041.jpg','A041','c0','겟로스트로바'),('b375/live_2terraple.png','t2','c5','2터래플')]
    for rel,tag,cid,name in MORE:
      src=('data:image/png;base64,' if rel.endswith('.png') else 'data:image/jpeg;base64,')+base64.b64encode(open(os.path.join(FX,rel),'rb').read()).decode()
      r=pg.evaluate(RUN, src)
      print(tag, r)
      check(f'{tag}: {name} 자동 확정(퇴보 없음)', r['cid']==cid and r['name']==name, r)

    # 오인 보호는 위 확정이 c1 인 것으로 충분 + 드딕이 유닛
    b.close()
finally:
  srv.terminate()
check('페이지 오류 없음', not errs, errs)
print('RESULT', 'FAIL' if fails else 'OK', len(fails)); sys.exit(1 if fails else 0)
