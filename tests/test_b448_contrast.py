# test_b448: 밝은 바탕 위 본문 글자 대비 WCAG AA (일반 4.5:1, 큰 글자 3:1).
# 주요 탭(보스·수익·득템·캘린더)과 월간 요약·파티 일정 모달의 보이는 텍스트를 샘플링.
import os, sys, tempfile, shutil, subprocess, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import _tutil
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails=[]; errs=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+((' — '+str(d)[:500]) if d!='' else ''))
    if not c: fails.append(n)
from playwright.sync_api import sync_playwright
site=tempfile.mkdtemp()
for f in ['index.html','prices.json']:
    src=os.path.join(ROOT,f)
    if os.path.exists(src): shutil.copy(src,site)
for d in ['data','ocr','fonts','assets']:
    src=os.path.join(ROOT,d)
    if os.path.isdir(src): shutil.copytree(src,os.path.join(site,d))
PORT=_tutil.free_port(); srv=_tutil.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1'],cwd=site,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

SAMPLE="""()=>{
  const parse=s=>{
    if(!s) return null;
    const m=[...s.matchAll(/[\\d.]+/g)].map(Number);
    if(!m.length) return null;
    if(s.includes('srgb') && m.length>=3) return [m[0]*255,m[1]*255,m[2]*255, m[3]!=null?m[3]:1];
    if(s.startsWith('rgb') && m.length>=3) return [m[0],m[1],m[2], m[3]!=null?m[3]:1];
    return null;
  };
  const lum=rgb=>{
    const f=c=>{ c=c/255; return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4); };
    return 0.2126*f(rgb[0])+0.7152*f(rgb[1])+0.0722*f(rgb[2]);
  };
  const on= (fg,bg)=>{
    const a=lum(fg), b=lum(bg);
    return (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
  };
  const blend=(fg,bg)=>{
    const a=fg[3]==null?1:fg[3];
    if(a>=0.999) return fg.slice(0,3);
    return [fg[0]*a+bg[0]*(1-a), fg[1]*a+bg[1]*(1-a), fg[2]*a+bg[2]*(1-a)];
  };
  const walkBg=e=>{
    let p=e;
    while(p && p!==document.documentElement){
      const c=getComputedStyle(p);
      const img=c.backgroundImage;
      const bg=parse(c.backgroundColor);
      if(bg && bg[3]>0.6) return {rgb:bg.slice(0,3), via:(p.className||'').toString().slice(0,40), img:img&&img!=='none'};
      p=p.parentElement;
    }
    const bodyBg=parse(getComputedStyle(document.body).backgroundColor)||parse(getComputedStyle(document.documentElement).backgroundColor);
    return {rgb: bodyBg?bodyBg.slice(0,3):[11,16,32], via:'fallback-body', img:false};
  };
  const lows=[];
  const els=[...document.querySelectorAll('header, header *, #view, #view *, #side, #side *, .calwrap, .calwrap *, #calMonthModal .modal, #calMonthModal .modal *, #calSchedModal .modal, #calSchedModal .modal *')];
  const seen=new Set();
  for(const e of els){
    if(!(e instanceof HTMLElement) && !(e instanceof SVGElement)) continue;
    const r=e.getBoundingClientRect();
    if(r.width<2 || r.height<2) continue;
    const cs=getComputedStyle(e);
    if(cs.visibility==='hidden' || cs.display==='none' || +cs.opacity<0.4) continue;
    if(e.getAttribute('aria-hidden')==='true' && !e.classList.contains('tir-k')) continue;
    if(e.classList.contains('tir-sr') || e.classList.contains('calms-scene') || e.classList.contains('calms-scene-foot')) continue;
    // only nodes that themselves paint text
    let text='';
    if(e.childNodes && [...e.childNodes].some(n=>n.nodeType===3 && (n.textContent||'').trim())){
      text=(e.textContent||'').trim();
    } else if(e.matches && e.matches('b,strong,span,small,em,i,a,button,h1,h2,h3,h4,label,th,td,p,li')){
      if(e.children.length<=1) text=(e.textContent||'').trim();
    }
    if(!text || text.length>80) continue;
    let col=parse(cs.color);
    let fill=cs.webkitTextFillColor || cs.getPropertyValue('-webkit-text-fill-color');
    const fillP=parse(fill);
    if(fillP) col=fillP;
    // SVG letter fill
    if((!col || (col[3]!==undefined && col[3]<0.1) || (col[0]+col[1]+col[2]===0 && (cs.color||'').includes('0, 0, 0, 0'))) && e.classList && (e.classList.contains('tir')||e.querySelector?.('.tir-g,.tl'))){
      const tl=e.querySelector?.('.tl');
      const f=tl && (tl.getAttribute('fill')||'');
      const dark=document.documentElement.getAttribute('data-theme')!=='light';
      if(f.includes('tirYL')) col=[107,72,0,1]; // #6b4800
      else if(f.includes('tirY')) col= dark ? [232,197,90,1] : [107,72,0,1];
    }
    if(!col) continue;
    if((col[3]!==undefined && col[3]<0.12) || ((cs.color||'').includes('0, 0, 0, 0') && (!fillP || fillP[3]<0.12) && !e.closest('.tir'))) continue;
    const bg=walkBg(e);
    // skip text sitting on a non-solid (image/gradient) dark control if bg color is misleading
    if(bg.img && (bg.rgb[0]+bg.rgb[1]+bg.rgb[2])/3>200 && parse(cs.backgroundColor) && parse(cs.backgroundColor)[3]<0.2){
      // text element itself is transparent, ancestor parchment — if the element looks like a button with image, skip
      if(e.matches('button,.btn,.neonBtn,.hbtn') && cs.backgroundImage && cs.backgroundImage!=='none') continue;
    }
    const fg=blend(col.length===4?col:col.concat([1]), bg.rgb.concat([1]));
    const ratio=on(fg,bg.rgb);
    const fs=parseFloat(cs.fontSize)||16;
    const fw=parseInt(cs.fontWeight,10)||400;
    const large=fs>=24 || (fs>=18.66 && fw>=700);
    const need=large?3:4.5;
    const key=e.tagName+'|'+(e.className||'').toString().slice(0,40)+'|'+text.slice(0,24);
    if(seen.has(key)) continue;
    seen.add(key);
    if(ratio+0.02<need){
      lows.push({text:text.slice(0,40), cls:(e.className||'').toString().slice(0,50), color:cs.color, fill, bg:'rgb('+bg.rgb.map(x=>Math.round(x)).join(', ')+')', ratio:+ratio.toFixed(2), need, fs:+fs.toFixed(1), large});
    }
  }
  return {lows, n:seen.size};
}"""

def open_month(pg):
    pg.locator('#tabs [data-tab=cal]').first.click(); pg.wait_for_timeout(250)
    for cand in ('button.calsum','#calMonthBtn','[data-calmonth]'):
        if pg.locator(cand).count():
            pg.locator(cand).first.click(); pg.wait_for_timeout(350); return
def open_sched(pg):
    # close month first
    x=pg.locator('#calMonthModal .modalx')
    if x.count() and pg.locator('#calMonthModal .modal.show, #calMonthModal.show, #calMonthModal .pxwin').count():
        x.first.click(); pg.wait_for_timeout(200)
    for cand in ('button.calparty','[data-calparty]','#calSchedBtn'):
        if pg.locator(cand).count():
            pg.locator(cand).first.click(); pg.wait_for_timeout(350); return

try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME') or None, args=['--no-sandbox'])
    for w,h,lab in ((1440,900,'pc'),(390,844,'mo')):
        pg=b.new_page(viewport={'width':w,'height':h}, locale='ko-KR', timezone_id='Asia/Seoul')
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        pg.wait_for_function('typeof render==="function"')
        pg.wait_for_timeout(400)
        all_lows=[]
        for tab in ('boss','total','loot','cal'):
            loc=pg.locator(f'#tabs [data-tab={tab}]')
            if not loc.count(): continue
            loc.first.click(); pg.wait_for_timeout(350)
            r=pg.evaluate(SAMPLE)
            all_lows += [dict(x, tab=tab) for x in r['lows']]
            print(f'{lab}/{tab} sampled {r["n"]} lows {len(r["lows"])}')
        open_month(pg)
        r=pg.evaluate(SAMPLE)
        all_lows += [dict(x, tab='month') for x in r['lows']]
        print(f'{lab}/month sampled {r["n"]} lows {len(r["lows"])}')
        open_sched(pg)
        r=pg.evaluate(SAMPLE)
        all_lows += [dict(x, tab='sched') for x in r['lows']]
        print(f'{lab}/sched sampled {r["n"]} lows {len(r["lows"])}')
        # unique
        uniq=[]; seen=set()
        for x in all_lows:
            k=(x['tab'],x['text'],x['cls'],x['ratio'])
            if k in seen: continue
            seen.add(k); uniq.append(x)
        if uniq:
            for x in uniq[:25]:
                print(' LOW', x)
        check(lab+' 다크 글자 대비 AA', not uniq, uniq[:15])
        # light theme
        pg.evaluate("()=>{try{localStorage.setItem('mapleBossTracker.theme','light')}catch(e){} if(typeof applyTheme==='function') applyTheme(); document.documentElement.dataset.theme='light';}")
        pg.wait_for_timeout(300)
        lows_l=[]
        for tab in ('boss','total','loot','cal'):
            loc=pg.locator(f'#tabs [data-tab={tab}]')
            if not loc.count(): continue
            loc.first.click(); pg.wait_for_timeout(300)
            r=pg.evaluate(SAMPLE)
            lows_l += [dict(x, tab='L-'+tab) for x in r['lows']]
        open_month(pg)
        r=pg.evaluate(SAMPLE); lows_l += [dict(x, tab='L-month') for x in r['lows']]
        open_sched(pg)
        r=pg.evaluate(SAMPLE); lows_l += [dict(x, tab='L-sched') for x in r['lows']]
        uniqL=[]; seenL=set()
        for x in lows_l:
            k=(x['tab'],x['text'],x['cls'],x['ratio'])
            if k in seenL: continue
            seenL.add(k); uniqL.append(x)
        if uniqL:
            for x in uniqL[:25]:
                print(' LOW-L', x)
        check(lab+' 라이트 글자 대비 AA', not uniqL, uniqL[:15])
        pg.close()
    check('페이지 오류 없음', not errs, errs)
    b.close()
finally:
    srv.terminate(); shutil.rmtree(site, ignore_errors=True)
print('RESULT','FAIL' if fails else 'OK', len(fails)); sys.exit(1 if fails else 0)
