# b482: 드랍률 분석. 보스는 게임 순서, 분배(#N)는 포함하고 블빵패배(#Nl)는 빼며, 반지 상자는 상자 드랍률.
import os, sys, tempfile, shutil, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=os.environ.get('MBT_SHOTDIR') or '/opt/cursor/artifacts'
os.makedirs(OUT, exist_ok=True)
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:500] if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
shutil.copy(os.path.join(ROOT,'index.html'), site)
for d in ['data','fonts']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src, os.path.join(site,d))
PORT=_tutil.free_port()
srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'], cwd=site, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
SETUP=r"""()=>{
  const base=(id,name,bosses)=>({id,name,level:280,job:'히어로',world:'스카니아',image:'',bosses,weekly:{},monthly:{},auto:{},drops:{},mdrops:{}});
  S.characters=[
    base('a','아델',{lotus:{enabled:true,diff:'hard',party:1}}),
    base('b','라라',{lotus:{enabled:true,diff:'hard',party:1},damien:{enabled:true,diff:'hard',party:1},kaling:{enabled:true,diff:'normal',party:1}})
  ];
  S.activeId='a';
  S.history=[
    {week:'2020-01-02',perChar:[
      {id:'a',name:'아델',bosses:['스우(하드)'],items:{'lotus|lcm#6':1}},
      {id:'b',name:'라라',bosses:['스우(하드)','데미안(하드)','카링(노말)'],items:{'lotus|lcm':2,'damien|eye':1,'kaling|chaosbox':1}}
    ]},
    {week:'2020-01-09',perChar:[
      {id:'a',name:'아델',bosses:['스우(하드)'],items:{'lotus|lcm#6l':9}},
      {id:'b',name:'라라',bosses:['데미안(하드)'],items:{'damien|eye':1}}
    ]},
    {week:'2020-01-16',perChar:[
      {id:'b',name:'라라',bosses:['데미안(하드)'],items:{'damien|eye':1}}
    ]},
    {week:'2020-01-23',perChar:[
      {id:'b',name:'라라',bosses:['데미안(하드)','선택받은 세렌(하드)'],items:{'damien|eye':1,'seren|r_white':1}}
    ]}
  ];
  S.monthHistory=[];
  dropChar=''; dropBoss='';
  tab='rate'; syncTabs(); render();
}"""
EMPTY=r"""()=>{ S.history=[]; S.monthHistory=[]; S.characters.forEach(c=>{ c.weekly={}; c.monthly={}; c.drops={}; c.mdrops={}; }); dropChar=''; dropBoss=''; tab='rate'; render(); }"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(headless=True)
    cases=[
      ('pc',1920,1080,'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36', False),
      ('mo',390,844,'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', True),
    ]
    for name,w,h,ua,mobile in cases:
      pg=b.new_page(viewport={'width':w,'height':h}, user_agent=ua, is_mobile=mobile, has_touch=mobile, locale='ko-KR')
      pg.on('pageerror', lambda e: errs.append(name+':'+str(e)))
      pg.goto(f'http://127.0.0.1:{PORT}/index.html', wait_until='domcontentloaded')
      pg.wait_for_function('typeof renderDrop==="function"')
      tabs=pg.evaluate("()=>[...document.querySelectorAll('#tabs button')].map(b=>b.dataset.tab)")
      iL,iR,iC=tabs.index('loot'),tabs.index('rate'),tabs.index('cal')
      check(f'{name}: 탭이 득템과 캘린더 사이', iL<iR<iC, tabs)
      pg.evaluate(SETUP); pg.wait_for_timeout(300)
      box=pg.inner_text('.dropwrap')
      order=pg.evaluate("()=>[...document.querySelectorAll('[data-dropboss]')].map(b=>b.dataset.dropboss)")
      check(f'{name}: 빌드', pg.evaluate("document.documentElement.dataset.build")=='b482')
      check(f'{name}: 게임 순서(처치 많은 데미안보다 스우가 앞)', order[:4]==['lotus|hard','damien|hard','seren|hard','kaling|normal'], order)
      check(f'{name}: 스우 하드 기본 선택·표본 3', '스우' in box and '하드' in box and '처치 3회' in box and '표본 3회' in box, box[:400])
      check(f'{name}: 분배 포함·블빵패배 제외 수량 3·뜬 처치 2/3·66.67%', '루즈 컨트롤 머신 마크' in box and '수량 3' in box and '뜬 처치 2/3' in box and '66.67%' in box, box)
      check(f'{name}: 스우에 홍옥 회색 칩 없음', '홍옥' not in box)
      pg.locator('[data-dropboss="damien|hard"]').click(); pg.wait_for_timeout(150)
      dbox=pg.inner_text('.dropdetail')
      check(f'{name}: 데미안 하드 100%·처치 4', '데미안' in dbox and '처치 4회' in dbox and '100' in dbox and '마력이 깃든 안대' in dbox, dbox)
      pg.locator('[data-dropboss="seren|hard"]').click(); pg.wait_for_timeout(150)
      sbox=pg.inner_text('.dropdetail')
      check(f'{name}: 백옥 상자는 상자 드랍률', '백옥의 보스 반지 상자' in sbox and '100' in sbox and '리스트레인트' not in sbox and '데이브레이크' not in sbox and '에르다' not in sbox, sbox)
      pg.locator('.dropcard').screenshot(path=os.path.join(OUT, f'b482_{name}_rate.png'))
      pg.locator('[data-dropboss="kaling|normal"]').click(); pg.wait_for_timeout(150)
      kbox=pg.inner_text('.dropdetail')
      check(f'{name}: 안 뜬 아이템 0%', '0%' in kbox and '생명의 연마석' in kbox and '뜬 처치 0/1' in kbox, kbox)
      pg.locator('[data-dropchar="a"]').click(); pg.wait_for_timeout(150)
      abox=pg.inner_text('.dropwrap')
      check(f'{name}: 아델만 스우 2회·50%', '아델' in abox and '처치 2회' in abox and '50' in abox and '데미안' not in pg.inner_text('.dropbosses'), abox[:500])
      over=pg.evaluate("()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,mobile:document.documentElement.classList.contains('is-mobile')})")
      check(f'{name}: 가로 넘침 없음', over['sw']<=over['cw']+1, over)
      if mobile: check(f'{name}: 모바일 클래스', over['mobile'] is True, over)
      pg.evaluate(EMPTY); pg.wait_for_timeout(150)
      check(f'{name}: 빈 상태', '아직 잡은 보스가 없어요' in pg.inner_text('.dropwrap'))
      pg.close()
    check('페이지 오류 없음', not errs, errs)
    b.close()
finally:
    srv.terminate()
print('RESULT','FAIL' if fails else 'OK', len(fails))
if fails: print('FAILS:', fails)
sys.exit(1 if fails else 0)
