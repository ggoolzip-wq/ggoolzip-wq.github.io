"""b441→b443 (t705u 진힐라 '고근' 오기록, t711u "공중인식은 그대로", t714u 마깃안·불멸의 유산 방식으로).
1) 공중 기록 규칙은 b440 그대로(약한 맞춤 다른 시각 2번 + 8px 움직임 / 확실한 맞춤 arNeed번).
2) 진힐라 보상 맵 연두색 빛: b405 안대와 같은 세부 윤곽 검사(cfg.detailKeys 에 sos) → 고근 .73 미만, 실제 n2 약한 맞춤 14px 출렁임 2장 → 0건.
3) 진짜 고근(회전·밝기·투명·빛 자리 위 합성)은 그대로 .73 이상."""
import sys,subprocess,json,base64
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent));import _tutil
from playwright.sync_api import sync_playwright
bad=[]
def check(n,c,v):
  print(('PASS ' if c else 'FAIL ')+n,'—',v)
  if not c: bad.append(n)
T="""()=>{ const A=ARX, P=[]; const o=window.arPick; window.arPick=(h,via)=>P.push(h.k+'/'+via); A.cfg.on=true; const t0=1e6;
 A.mapSt={boss:'jinhilla',kind:'brw',diff:'hard'}; A.mapText='고통의 미궁 - 폭망의 제단 <하드>';
 const S=(x,y,sad,air=true)=>({k:'sos',x,y,w:78,h:78,score:.75,sad,air,ok:sad<=A.cfg.airSad,soft:sad>A.cfg.airSad&&sad<=A.cfg.airSad2});
 const run=(seq,sh=776)=>{ A.tracks=[]; P.length=0; for(const [h,t] of seq) arTrack([h],sh,t); return P.length; };
 const r={
  softMove:     run([[S(671,287,45),t0],[S(685,287,45),t0+67]]),     // 약한 맞춤 2번 + 14px → b440 규칙대로 1건
  softStill:    run([[S(600,300,45),t0],[S(602,300,45),t0+67]]),     // 약한 맞춤 제자리 → 0건
  softOnce:     run([[S(600,300,45),t0]]),                           // 약한 맞춤 한 번 → 0건
  strongSingle: run([[S(600,300,35),t0]]),                           // 확실한 맞춤 한 번(보상 맵 글자 읽힘, arNeed 1) → 1건
  ground:       run([[S(600,500,30,false),t0]]),
 };
 A.mapText=''; r.strongNoMap1=run([[S(600,300,35),t0]]); r.strongNoMap2=run([[S(600,300,35),t0],[S(600,300,35),t0+67]]);
 window.arPick=o; return r; }"""
M="""async ([img,pxs])=>{ const im=new Image(); im.src='data:image/png;base64,'+img; await im.decode(); const cv=document.createElement('canvas'); cv.width=im.width; cv.height=im.height; const g=cv.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0);
  const c=ARX.cfg, px=56, KO={multi:true,tiles:true,sad:999,thr:.5,f:Math.max(2,Math.round(px/9)),angles:arAirAngles(c.airKoStep),aref:c.airKoRef,vmax:c.airKoVmax||8,sq:[1],drop:true};
  const r=await arMatchRun({img:g.getImageData(0,0,cv.width,cv.height)},['sos'],pxs,KO); const h=(r.hits||[]).sort((a,b)=>b.score-a.score)[0]; return h?[+h.score.toFixed(3),h.sad]:[0,999]; }"""
port=_tutil.free_port();srv=_tutil.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--no-sandbox']);pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.route('https://**/*',lambda r:r.abort());pg.goto(f'http://127.0.0.1:{port}');pg.wait_for_timeout(800)
  r=pg.evaluate(T)
  check('공중 규칙 b440 그대로: 약한 맞춤 2번+움직임 1건 / 제자리·한 번 0건',r['softMove']==1 and r['softStill']==0 and r['softOnce']==0,r)
  check('공중 규칙 b440 그대로: 확실한 맞춤 한 번 1건(맵 글자 있음) / 맵 글자 없으면 2번째에 1건',r['strongSingle']==1 and r['strongNoMap1']==0 and r['strongNoMap2']==1,r)
  check('바닥은 한 번에 기록(그대로)',r['ground']==1,r)
  check('cfg.detailKeys 에 안대·고근',pg.evaluate("()=>JSON.stringify(ARX.cfg.detailKeys||null)")=='["eye","sos"]',pg.evaluate("()=>ARX.cfg.detailKeys||null"))
  F=Path(__file__).parent/'fixtures'/'b443'; meta=json.loads((F/'meta.json').read_text())
  sc=lambda n: pg.evaluate(M,[base64.b64encode((F/n).read_bytes()).decode(),meta['px']])
  thr=pg.evaluate("()=>ARX.cfg.airThr")
  g={n:sc(n) for n in ['glow_n2_084.png','glow_n2_085.png','glow_x04_066.png','glow_z03_001.png']}
  check(f'진힐라 보상 맵 연두색 빛 4장: 고근 {thr} 미만 (b442는 .747~.770)',all(v[0]<thr for v in g.values()),g)
  # 실제 n2 밝기+0.06 연속 2장(14px 출렁임)을 공중 규칙에 그대로 넣기 → b442는 1건, b443은 0건
  n=pg.evaluate("""([a,b,thr])=>{ const A=ARX,P=[]; const o=window.arPick; window.arPick=h=>P.push(h.k); A.mapSt={boss:'jinhilla',kind:'brw',diff:'hard'}; A.mapText='고통의 미궁 - 폭망의 제단 <하드>'; A.tracks=[];
     [[a,671,1e6],[b,685,1e6+67]].forEach(([s,x,t])=>{ if(s[0]>=thr&&s[1]<=A.cfg.airSad2) arTrack([{k:'sos',x,y:287,w:78,h:78,score:s[0],sad:s[1],air:true,ok:s[1]<=A.cfg.airSad,soft:s[1]>A.cfg.airSad}],776,t); });
     window.arPick=o; return P.length; }""",[g['glow_n2_084.png'],g['glow_n2_085.png'],thr])
  check('실제 n2(밝기+0.06) 84·85 프레임 → 고근 기록 0건 (b442는 1건)',n==0,n)
  q={k:sc(k) for k in sorted(meta) if k.startswith('sos_real')}
  check(f'진짜 고근(회전·밝기·투명·빛 자리 위) 5장: {thr} 이상 그대로',all(v[0]>=thr for v in q.values()),q)
  check('페이지 오류 없음',not errs,errs)
  b.close()
finally: srv.terminate()
print('FAILS',bad); sys.exit(1 if bad else 0)
