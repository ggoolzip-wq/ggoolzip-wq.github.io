
import json, subprocess, time, urllib.request, sys
from playwright.sync_api import sync_playwright
ROOT='/workspace/backup_key_b1215'; PORT=8931
srv=subprocess.Popen(['python3','-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
for _ in range(50):
    try: urllib.request.urlopen(f'http://127.0.0.1:{PORT}/index.html',timeout=1); break
    except Exception: time.sleep(0.1)
QK='live_QUOTA_0123456789abcdef'; GOOD='live_GOOD_0123456789abcdefg'; OTH='live_OTHER_0123456789abcdefg'; BAD='live_BAD_0123456789abcdefgh'
def lst(oc): return {'account_list':[{'account_id':'x','character_list':[{'ocid':o,'character_name':'캐'+o,'world_name':'스카니아','character_class':'히어로','character_level':280} for o in oc]}]}
calls=[]
def nexon(route):
    k=route.request.headers.get('x-nxopen-api-key',''); calls.append(k)
    if '/character/list' not in route.request.url: return route.fulfill(status=400,content_type='application/json',body='{"error":{"name":"OPENAPI00006"}}')
    if k==QK: return route.fulfill(status=429,content_type='application/json',body='{"error":{"name":"OPENAPI00007","message":"quota"}}')
    if k==GOOD: return route.fulfill(status=200,content_type='application/json',body=json.dumps(lst(['o1','o2','o9'])))
    if k==OTH: return route.fulfill(status=200,content_type='application/json',body=json.dumps(lst(['z1','z2'])))
    return route.fulfill(status=400,content_type='application/json',body='{"error":{"name":"OPENAPI00005","message":"invalid"}}')
def ch(i,n,o): return {'id':i,'name':n,'level':280,'job':'히어로','world':'스카니아','ocid':o,'accId':'a1','isMain':i=='c1','image':'','bosses':{'lucid':{'enabled':True,'diff':'hard','party':1}},'weeklyDone':{}}
PRESET={'version':5,'theme':'dark','activeId':'c1','worldOrder':[],'history':[],'monthHistory':[],'characters':[ch('c1','단풍용사','o1'),ch('c2','부캐','o2')],'settings':{'accounts':[{'id':'a1','label':'본계정','key':QK,'main':True}]}}
res=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:200] if d!='' else '')); res.append(c)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for name,vp in (('pc',{'width':1280,'height':800}),('mobile',{'width':390,'height':780})):
        ctx=b.new_context(viewport=vp,locale='ko-KR',is_mobile=False)
        ctx.route('https://open.api.nexon.com/**',nexon); ctx.route('https://accounts.google.com/**',lambda r:r.abort())
        ctx.route('**/feed.json*',lambda r:r.fulfill(status=200,content_type='application/json',body='{"version":1,"sources":{},"items":{}}'))
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.add_init_script("if(!localStorage.getItem('mapleBossTracker.v1')) localStorage.setItem('mapleBossTracker.v1',JSON.stringify("+json.dumps(PRESET)+"));")
        pg.goto(f'http://localhost:{PORT}/index.html'); pg.wait_for_timeout(1500)
        pg.evaluate("openImport('a1')"); pg.wait_for_selector('#impMsg .bkfail',timeout=10000)
        txt=pg.inner_text('#impMsg')
        check(name+' 실패 문구 밑 예비 키 칸', '캐릭터 목록 조회 실패' in txt and '예비 키 추가' in txt, txt[:120].replace('\n',' | '))
        order=pg.evaluate("(()=>{const m=document.querySelector('#impMsg');const b=m.querySelector('b'), k=m.querySelector('.bkfail'), e=m.querySelector('.errcode');const md=document.querySelector('#importModal .modal')||document.querySelector('#importModal');const mr=md.getBoundingClientRect();return [b.getBoundingClientRect().bottom<=k.getBoundingClientRect().top+1, k.getBoundingClientRect().bottom<=e.getBoundingClientRect().top+1, k.getBoundingClientRect().right<=mr.right, [mr.left,mr.right,innerWidth].join('/')]})()")
        check(name+' 배치 순서·넘침 없음', all(order), order)
        pg.screenshot(path=f'/workspace/backup_key_b1215/shot_{name}_fail.png')
        # 다른 계정 키
        pg.fill('#impMsg .bkfin',OTH); pg.click('#impMsg [data-bkfadd]'); pg.wait_for_timeout(600)
        e=pg.inner_text('#impMsg .bkferr'); st=pg.evaluate("JSON.parse(localStorage.getItem('mapleBossTracker.v1')).settings.accounts[0].bk||''")
        check(name+' 다른 계정 키 거부', '다른 계정의 키예요' in e and not st, e)
        pg.screenshot(path=f'/workspace/backup_key_b1215/shot_{name}_reject.png')
        pg.fill('#impMsg .bkfin',BAD); pg.click('#impMsg [data-bkfadd]'); pg.wait_for_timeout(600)
        e=pg.inner_text('#impMsg .bkferr'); check(name+' 잘못된 키 거부', '거부' in e, e)
        pg.fill('#impMsg .bkfin',QK); pg.click('#impMsg [data-bkfadd]'); pg.wait_for_timeout(300)
        check(name+' 같은 키 거부', '이미 등록' in pg.inner_text('#impMsg .bkferr'))
        pg.fill('#impMsg .bkfin',GOOD); pg.click('#impMsg [data-bkfadd]'); pg.wait_for_timeout(2500)
        st=pg.evaluate("JSON.parse(localStorage.getItem('mapleBossTracker.v1')).settings.accounts[0].bk||''")
        check(name+' 같은 계정 키 저장', st==GOOD)
        msg=pg.inner_text('#impMsg'); lst_=pg.inner_text('#impList')
        check(name+' 저장 즉시 목록 조회', '조회 실패' not in msg and ('캐o9' in lst_ or '캐o1' in lst_), lst_[:80].replace('\n',' '))
        pg.screenshot(path=f'/workspace/backup_key_b1215/shot_{name}_ok.png')
        n0=len(calls); pg.evaluate("openImport('a1')"); pg.wait_for_timeout(1200)
        check(name+' 이후엔 예비 키로 바로 조회(원래 키 재호출 없음)', QK not in calls[n0:], calls[n0:])
        ctx.close()
    b.close()
srv.terminate()
print('errs',errs[:3]); print('ALLPASS' if all(res) and not errs else 'SOMEFAIL')
