/* b467: 챌섭 경험치(260→280 최단 루트) 계산기 — 순수 계산부.
   브라우저에서는 Web Worker 로, 시험에서는 node 로 같은 코드를 쓴다. 바깥 변수 없이 각 함수가 혼자 돌아가야 한다. */
const CHALEXP_DEFAULT={
  startLevel:260, startPct:0,
  day1Min:780, dayNMin:1200, limitMin:'', fixedSets:'',
  resortSpeed:2, ticksPerMinAt1x:12,
  setHuntMin:30, setBoosters:16, setZen:240, setResortMin:4, boosterMobs:190, boosterMult:10, dopingMult:10,
  bonusLv:[1,4,9], bonusMul:[1.2,1.1,1.05,1],
  fields:[
    {n:'불타는 왕립 도서관 제3구역',lo:260,hi:264,ml:264,mob:1828409,c:39},
    {n:'종착지 없는 횡단열차6',lo:265,hi:269,ml:269,mob:2174274,c:38},
    {n:'잠긴 문 뒤 실험실 3',lo:270,hi:274,ml:274,mob:2582906,c:39},
    {n:'참혹한 흔적의 겨울 3',lo:275,hi:279,ml:279,mob:3059716,c:39}],
  req:[1731919984062,1749239183902,1766731575741,1784398891498,1802242880412,2342915744535,2366344901980,2390008350999,2413908434508,2438047518853,5412465491853,5466590146771,5521256048238,5576468608720,5632233294807,11377111255510,12514822381061,13766304619167,15142935081083,16657228589191],
  tick:[482649787,489595008,496551422,503689285,511446630,575381338,583282093,591213057,600170883,608192755,683981534,694085100,703119288,712214457,722496208,812040326,822275920,833854742,844198310,855870560],
  ext:[15.31,null,15.12,null,14.94,null,14.9,null,14.72,null,10.48,null,10.35,null,10.22,null,5.99,null,5.08,null],
  ang:[null,null,null,null,null,null,null,null,null,null,92.232,null,92.934,null,93.6225,null,47.952,null,40.689,null],
  blue:[47.343,null,47.747,null,48.21,null,41.875,null,42.238,null,32.203,null,32.451,null,32.689,null,16.743,null,14.206,null],
  coup:[22.416,null,22.607,null,22.827,null,19.827,null,19.999,null,10.165,null,10.243,null,10.318,null,5.285,null,4.484,null],
  extMul:1.55, coupCount:1000, angUnlock:270, blueCount:4, blueMin:2,
  dailyMul:1.25, regionMin:0.5,
  regions:[{n:'세르니움',unlock:260,ref:260,pct:0.95},{n:'호텔 아르크스',unlock:265,ref:265,pct:0.827},{n:'오디움',unlock:270,ref:270,pct:0.429},{n:'도원경',unlock:275,ref:275,pct:0.282}],
  arcRef:260, arcPct:[0.042,0.124,0.184,0.191,0.254,0.262,0.485,0.523,0.59],
  mpCount:7, mpMul:1.55, mpMin:1,
  dungeons:[{n:'세르니움',lo:260,hi:264,exp:37474604460},{n:'호텔 아르크스',lo:265,hi:269,exp:44435446300},{n:'오디움',lo:270,hi:274,exp:52818835200},{n:'도원경',lo:275,hi:279,exp:76639838000}]
};
/* 입력 → 계산용 배열. 잘못된 값이면 {error} */
function chalExpPrep(inp){
  const num=(v)=>(typeof v==='number'?v:parseFloat(String(v).replace(/,/g,'')));
  const bad=(m)=>({error:m});
  const L0=num(inp.startLevel);
  if(!(L0>=260&&L0<=278)||L0%2) return bad('시작 레벨은 260~278 사이 짝수여야 해요');
  const nL=(280-L0)/2, base=260;
  const g=(arr,L)=>{ const v=arr[L-base]; return (v===null||v===undefined||v==='')?NaN:num(v); };
  const REQ=[],TICK=[],EXTP=[],ANGP=[],BLUEP=[],COUPP=[];
  for(let i=0;i<nL;i++){
    const L=L0+2*i;
    const r=g(inp.req,L), t=g(inp.tick,L), x=g(inp.ext,L), b=g(inp.blue,L), c=g(inp.coup,L);
    if(!(r>0)) return bad(L+'레벨의 필요 경험치를 확인해 주세요');
    if(!(t>0)) return bad(L+'레벨의 리조트 5초 경험치를 확인해 주세요');
    if(!(x>=0)) return bad(L+'레벨의 익스트림 몬스터파커 %를 확인해 주세요');
    if(!(b>=0)) return bad(L+'레벨의 블루베리 %를 확인해 주세요');
    if(!(c>=0)) return bad(L+'레벨의 교환권 %를 확인해 주세요');
    REQ.push(r);TICK.push(t);EXTP.push(x);BLUEP.push(b);COUPP.push(c);
    if(L>=num(inp.angUnlock)){ const a=g(inp.ang,L); if(!(a>=0)) return bad(L+'레벨의 앵글러 컴퍼니 %를 확인해 주세요'); ANGP.push(a); } else ANGP.push(0);
  }
  for(let i=1;i<nL;i++) if(REQ[i]<REQ[i-1]) return bad('필요 경험치는 레벨이 오를수록 같거나 커야 해요');
  const fieldOf=(L)=>{ for(const f of inp.fields){ if(L>=num(f.lo)&&L<=num(f.hi)) return f; } return null; };
  const bonusOf=(d)=>{ const a=Math.abs(d); const lv=inp.bonusLv.map(num), mu=inp.bonusMul.map(num); return a<=lv[0]?mu[0]:a<=lv[1]?mu[1]:a<=lv[2]?mu[2]:mu[3]; };
  const TPM=num(inp.resortSpeed)*num(inp.ticksPerMinAt1x);
  const BOOSTERS=Math.round(num(inp.setBoosters)), POST=Math.round(num(inp.setResortMin)*TPM);
  const SETMIN=num(inp.setHuntMin)+num(inp.setResortMin);
  if(!(TPM>0)||!(BOOSTERS>0)||!(SETMIN>0)) return bad('리조트 배속·부스터 개수·세트 시간을 확인해 주세요');
  const genPer=num(inp.setZen)/BOOSTERS;
  const CYC=[]; 
  for(let i=0;i<nL;i++){
    const L=L0+2*i, f=fieldOf(L);
    if(!f) return bad(L+'레벨에 맞는 사냥터가 없어요');
    const M=num(f.mob), ml=num(f.ml), c=num(f.c);
    if(!(M>0)||!(c>=0)) return bad('사냥터 '+f.n+'의 값을 확인해 주세요');
    CYC.push((genPer*c*M*bonusOf(L-ml)+num(inp.boosterMobs)*num(inp.boosterMult)*M)*num(inp.dopingMult));
  }
  // 일퀘
  const refReq=(L)=>{ const v=g(inp.req,L); return v; };
  const Gv=inp.regions.map(r=>{ const rq=refReq(num(r.ref)); return rq*num(r.pct)/100; });
  for(const v of Gv) if(!(v>=0)) return bad('일일퀘스트 지역의 기준 레벨·%를 확인해 주세요');
  let ARC=0; { const rq=refReq(num(inp.arcRef)); if(!(rq>0)) return bad('아케인리버 기준 레벨을 확인해 주세요'); for(const p of inp.arcPct) ARC+=rq*num(p)/100; }
  const DAILY=[],MPU=[],NREG=[],EXTU=[],ANGU=[],COUPU=[],BLUEV=[];
  for(let i=0;i<nL;i++){
    const L=L0+2*i; let s=0, n=0;
    inp.regions.forEach((r,k)=>{ if(L>=num(r.unlock)){ s+=Gv[k]; n++; } });
    DAILY.push((s+ARC)*num(inp.dailyMul)); NREG.push(n+inp.arcPct.length);
    let d=null; for(const x of inp.dungeons){ if(L>=num(x.lo)&&L<=num(x.hi)) d=x; }
    if(!d) return bad(L+'레벨에 맞는 몬스터파크 던전이 없어요');
    MPU.push(num(d.exp)*num(inp.mpMul));
    EXTU.push(EXTP[i]/100*REQ[i]*num(inp.extMul));
    ANGU.push(ANGP[i]/100*REQ[i]);
    COUPU.push(COUPP[i]/1000/100*REQ[i]);
    BLUEV.push(BLUEP[i]/100*REQ[i]);
  }
  const angIdx=Math.max(0,Math.ceil((num(inp.angUnlock)-L0)/2));
  const fv=num(inp.fixedSets);
  const day1=num(inp.day1Min), dayN=num(inp.dayNMin);
  if(!(day1>0)) return bad('1일차 플레이 시간을 확인해 주세요');
  if(!(dayN>0)) return bad('2일차 이후 하루 시간을 확인해 주세요');
  const limRaw=inp.limitMin, limBlank=(limRaw===''||limRaw===null||limRaw===undefined||(typeof limRaw==='string'&&!String(limRaw).trim()));
  let limit, limitFromDays, maxDays;
  if(limBlank){ limit=day1+dayN; limitFromDays=true; maxDays=2; }
  else { limit=num(limRaw); if(!(limit>0)) return bad('총 시간 상한을 확인해 주세요'); limitFromDays=false; maxDays=0; }
  return {nL,L0,REQ,TICK,CYC,DAILY,MPU,NREG,EXTU,ANGU,COUPU,BLUEV,TPM,BOOSTERS,POST,SETMIN,
    coupCount:Math.round(num(inp.coupCount)),angIdx,blueCount:Math.round(num(inp.blueCount)),blueMin:num(inp.blueMin),
    regionMin:num(inp.regionMin),setResortMin:num(inp.setResortMin),mpCount:Math.round(num(inp.mpCount)),mpMin:num(inp.mpMin),
    day1,dayN,limit,limitFromDays,maxDays,fixed:(inp.fixedSets===''||inp.fixedSets===null||inp.fixedSets===undefined||isNaN(fv))?0:Math.round(fv),
    e0:REQ[0]*(num(inp.startPct)||0)/100,
    /* 재생·표시에 쓰는 값 */
    fieldOfLevel:(L)=>fieldOf(L), bonusOf, genPer, boostersPerSet:BOOSTERS, dopingMult:num(inp.dopingMult),
    boosterMobs:num(inp.boosterMobs), boosterMult:num(inp.boosterMult), regionNames:inp.regions.map(r=>r.n), regionUnlock:inp.regions.map(r=>num(r.unlock)), dungeonOf:(L)=>{ for(const x of inp.dungeons){ if(L>=num(x.lo)&&L<=num(x.hi)) return x; } return null; },
    EXTP,ANGP,BLUEP,COUPP,arcN:inp.arcPct.length};
}
/* 정확 탐색: 그날 일퀘·몬파/사냥 1세트/1회성 보상/리조트의 모든 순서를 상태 탐색(지배 관계 가지치기 + 하한 가지치기).
   N = 부스터 세트 최대 수, maxDay = 최대 일수, cap = 총 시간 상한(분, 없으면 Infinity). 반환 {ok,t,over,path,expanded} */
function chalExpEngine(P,N,maxDay,cap,hooks){
  const {nL,REQ,TICK,CYC,DAILY,MPU,NREG,EXTU,ANGU,COUPU,BLUEV,TPM,POST,SETMIN,angIdx}=P;
  const BOOST=P.boostersPerSet, COUPN=P.coupCount, MPN=P.mpCount, BMIN=P.blueMin, RMIN=P.regionMin, MPMIN=P.mpMin;
  const dend=(d)=>P.day1+P.dayN*(d-1);
  const pend=(i,dd)=>dd?0:NREG[i]*RMIN+MPMIN;
  /* 하한(시간) 계산용 접미 최댓값 */
  const sufT=new Float64Array(nL+1),sufC=new Float64Array(nL+1),sufE=new Float64Array(nL+1),sufA=new Float64Array(nL+1),sufU=new Float64Array(nL+1),sufB=new Float64Array(nL+1),sufD=new Float64Array(nL+1),sufM=new Float64Array(nL+1);
  for(let i=nL-1;i>=0;i--){
    sufT[i]=Math.max(sufT[i+1],TICK[i]/REQ[i]); sufC[i]=Math.max(sufC[i+1],CYC[i]/REQ[i]);
    sufE[i]=Math.max(sufE[i+1],EXTU[i]/REQ[i]); sufA[i]=i>=angIdx?Math.max(sufA[i+1],ANGU[i]/REQ[i]):sufA[i+1];
    sufU[i]=Math.max(sufU[i+1],COUPU[i]/REQ[i]); sufB[i]=Math.max(sufB[i+1],BLUEV[i]/REQ[i]);
    sufD[i]=Math.max(sufD[i+1],DAILY[i]/REQ[i]); sufM[i]=Math.max(sufM[i+1],MPU[i]/REQ[i]);
  }
  const lb=(i,e,ns,mask,nb,day,dd)=>{
    let free=0;
    if(!(mask&1)) free+=sufE[i];
    if(!(mask&2)) free+=sufA[i];
    if(!(mask&4)) free+=COUPN*sufU[i];
    free+=nb*sufB[i];
    const dl=(dd?0:1)+Math.max(0,maxDay-day);
    free+=dl*(sufD[i]+MPN*sufM[i]);
    const X=(nL-i)-e/REQ[i]-free;
    if(X<=0) return 0;
    const rr=TPM*sufT[i];
    const ss=BOOST*sufC[i]+POST*sufT[i];
    if(ns>0&&ss/SETMIN>rr){ const s=Math.min(ns,X/ss); const rest=X-s*ss; return s*SETMIN+(rest>0?rest/rr:0); }
    return X/rr;
  };
  let ui=0,ue=0,uo=0;
  const units=(i,e,arr,n)=>{
    let over=0;
    while(n>0&&i<nL){
      const u=arr[i]; const k=Math.min(n,Math.ceil((REQ[i]-e)/u)); e+=k*u; n-=k;
      if(e>=REQ[i]-1e-6){ e-=REQ[i]; i++; }
    }
    if(i>=nL){ over=e+n*arr[nL-1]; e=0; }
    ui=i;ue=e;uo=over;
  };
  const blue1=(i,e)=>{
    let f=1.0;
    while(f>1e-12&&i<nL){
      const v=BLUEV[i], need=REQ[i]-e;
      if(f*v<need){ e+=f*v; f=0; } else { f-=need/v; e=0; i++; }
    }
    ui=i; ue=(i<nL?e:0); uo=(i>=nL?f*BLUEV[nL-1]:0);
  };
  // 노드 저장 (구조 배열)
  let cap0=1<<16;
  let nI=new Int8Array(cap0),nNs=new Int16Array(cap0),nMask=new Int8Array(cap0),nNb=new Int8Array(cap0),nDay=new Int8Array(cap0),nDd=new Int8Array(cap0),nE=new Float64Array(cap0),nT=new Float64Array(cap0),nPar=new Int32Array(cap0),nAct=new Int8Array(cap0);
  let cnt=0;
  const grow=()=>{
    const c2=cap0*2;
    const cp=(A,T)=>{ const B=new T(c2); B.set(A); return B; };
    nI=cp(nI,Int8Array);nNs=cp(nNs,Int16Array);nMask=cp(nMask,Int8Array);nNb=cp(nNb,Int8Array);nDay=cp(nDay,Int8Array);nDd=cp(nDd,Int8Array);nE=cp(nE,Float64Array);nT=cp(nT,Float64Array);nPar=cp(nPar,Int32Array);nAct=cp(nAct,Int8Array);
    cap0=c2;
  };
  // 최소 힙 (키 = t + 하한)
  let hcap=1<<16, hK=new Float64Array(hcap), hV=new Int32Array(hcap), hn=0;
  const hpush=(k,v)=>{
    if(hn>=hcap){ hcap*=2; const a=new Float64Array(hcap); a.set(hK); hK=a; const b=new Int32Array(hcap); b.set(hV); hV=b; }
    let c=hn++;
    while(c>0){ const p=(c-1)>>1; if(hK[p]<=k) break; hK[c]=hK[p]; hV[c]=hV[p]; c=p; }
    hK[c]=k; hV[c]=v;
  };
  let popK=0;
  const hpop=()=>{
    const v=hV[0]; popK=hK[0]; hn--;
    if(hn>0){
      const k=hK[hn], x=hV[hn]; let c=0;
      for(;;){ let l=2*c+1; if(l>=hn) break; if(l+1<hn&&hK[l+1]<hK[l]) l++; if(hK[l]>=k) break; hK[c]=hK[l]; hV[c]=hV[l]; c=l; }
      hK[c]=k; hV[c]=x;
    }
    return v;
  };
  const front=new Map();
  const KEY=(i,ns,mask,nb,day,dd)=>((((i*(N+1)+ns)*8+mask)*(P.blueCount+1)+nb)*(maxDay+2)+day)*2+dd;
  const dominated=(lst,t,e)=>{
    if(!lst) return false;
    for(let k=0;k<lst.length;k+=2){ if(lst[k]<=t+1e-9&&lst[k+1]>=e-1e-3) return true; }
    return false;
  };
  let bestT=Infinity,bestO=0,bestPar=-1,bestAct=-1;
  const limit=Math.min(cap,Infinity);
  const addNode=(i,e,t,ns,mask,nb,day,dd,par,act)=>{
    if(cnt>=cap0) grow();
    const id=cnt++;
    nI[id]=i;nNs[id]=ns;nMask[id]=mask;nNb[id]=nb;nDay[id]=day;nDd[id]=dd;nE[id]=e;nT[id]=t;nPar[id]=par;nAct[id]=act;
    return id;
  };
  // 자식 후보 처리 (python: succ 결과 순회)
  const child=(par,act,i2,e2,t2,ns2,mask2,nb2,day2,dd2,over)=>{
    if(i2>=nL){
      if(t2<bestT||(t2===bestT&&-over<-bestO)){ if(t2<=limit+1e-9){ bestT=t2; bestO=over; bestPar=par; bestAct=act; } }
      return;
    }
    if(day2>maxDay) return;
    const f=t2+lb(i2,e2,ns2,mask2,nb2,day2,dd2);
    if(f>limit+1e-9||f>bestT+1e-9) return;
    if(dominated(front.get(KEY(i2,ns2,mask2,nb2,day2,dd2)),t2,e2)) return;
    const id=addNode(i2,e2,t2,ns2,mask2,nb2,day2,dd2,par,act);
    hpush(f,id);
  };
  // 행동 번호: 0 ext,1 ang,2 coup,3 blue,4 dm,5 set,6 res,7 res_day
  const root=addNode(0,P.e0,0,N,0,P.blueCount,1,0,-1,-1);
  hpush(lb(0,P.e0,N,0,P.blueCount,1,0),root);
  let expanded=0;
  const report=hooks&&hooks.progress; const stop=hooks&&hooks.shouldStop;
  const maxExp=(hooks&&hooks.maxExpand)||12000000;
  while(hn>0){
    const id=hpop(); const f=popK;
    if(f>bestT+1e-9) break;
    const i=nI[id],ns=nNs[id],mask=nMask[id],nb=nNb[id],day=nDay[id],dd=nDd[id],e=nE[id],t=nT[id];
    const k=KEY(i,ns,mask,nb,day,dd);
    let lst=front.get(k);
    if(dominated(lst,t,e)) continue;
    if(!lst){ lst=[]; front.set(k,lst); }
    { let w=0; for(let q=0;q<lst.length;q+=2){ if(!(t<=lst[q]+1e-9&&e>=lst[q+1]-1e-3)){ lst[w++]=lst[q]; lst[w++]=lst[q+1]; } } lst.length=w; lst.push(t,e); }
    expanded++;
    if((expanded&32767)===0){ if(report) report(expanded,bestT); if(stop&&stop()) return {ok:false,stopped:true,expanded}; if(expanded>maxExp) return {ok:false,tooBig:true,expanded}; }
    const lim=dend(day);
    // 1회성 보상
    if(!(mask&1)){ units(i,e,EXTU,1); child(id,0,ui,ue,t,ns,mask|1,nb,day,dd,uo); }
    if(!(mask&2)&&i>=angIdx){ units(i,e,ANGU,1); child(id,1,ui,ue,t,ns,mask|2,nb,day,dd,uo); }
    if(!(mask&4)){ units(i,e,COUPU,COUPN); child(id,2,ui,ue,t,ns,mask|4,nb,day,dd,uo); }
    if(nb>0&&t+BMIN<=lim-pend(i,dd)+1e-9){ blue1(i,e); child(id,3,ui,ue,t+BMIN,ns,mask,nb-1,day,dd,uo); }
    // 그날 일퀘 + 몬파
    if(!dd){
      const m=NREG[i]*RMIN;
      units(i,e,DAILY,1); const o1=uo; let i3=ui,e3=ue,o2=0;
      if(i3<nL){ units(i3,e3,MPU,MPN); i3=ui;e3=ue;o2=uo; } else { e3=0; }
      child(id,4,i3,e3,t+m+MPMIN,ns,mask,nb,day,1,o1+o2);
    }
    // 사냥 1세트
    if(ns>0&&t+SETMIN<=lim-pend(i,dd)+1e-9){
      units(i,e,CYC,BOOST); let i2=ui,e2=ue,o=uo;
      if(i2<nL){ units(i2,e2,TICK,POST); i2=ui;e2=ue;o=uo; }
      child(id,5,i2,e2,t+SETMIN,ns-1,mask,nb,day,dd,o);
    }
    // 리조트: 레벨업까지, 또는 그날 끝(일퀘 시간 남김)까지
    const room=lim-pend(i,dd)-t;
    const need=Math.ceil((REQ[i]-e)/TICK[i]); const av=Math.floor(room*TPM+1e-9);
    if(need<=av){
      const m=need/TPM; const e2=e+need*TICK[i]-REQ[i];
      child(id,6,i+1,(i+1<nL?e2:0),t+m,ns,mask,nb,day,dd,(i+1>=nL?e2:0));
    } else {
      const av2=Math.max(av,0); let e2=e+av2*TICK[i]; let t2=t+av2/TPM; let i2=i;
      if(!dd){
        const mm=NREG[i]*RMIN; units(i,e2,DAILY,1); i2=ui; e2=ue;
        if(i2<nL){ units(i2,e2,MPU,MPN); i2=ui; e2=ue; } else e2=0;
        t2+=mm+MPMIN;
      }
      if(i2<nL&&t2<=lim+1e-6) child(id,7,i2,e2,dend(day),ns,mask,nb,day+1,0,0);
    }
  }
  if(report) report(expanded,bestT);
  if(bestPar<0) return {ok:false,expanded};
  const path=[bestAct]; let c=bestPar;
  while(nPar[c]>=0){ path.push(nAct[c]); c=nPar[c]; }
  path.reverse();
  return {ok:true,t:bestT,over:bestO,path,expanded,sets:path.filter(a=>a===5).length};
}
const CHALEXP_ACT=['ext','ang','coup','blue','dm','set','res','res_day'];
/* 경로를 1주기·1틱 단위로 독립 재생 → 일정표(행)와 총 시간 */
function chalExpReplay(P,path){
  const {nL,L0,REQ,TICK}=P;
  const lvOf=(i)=>L0+2*i;
  let L=L0,e=P.e0,t=0,day=1,dd=false,over=0;
  const rows=[];
  const mapName=(Lv)=>{ const f=P.fieldOfLevel(Lv<280?Lv:279); return f?f.n:''; };
  const mob=(Lv)=>{ const x=Lv<280?Lv:279; const f=P.fieldOfLevel(x); return f; };
  const idx=(Lv)=>(Lv-L0)/2;
  const addexp=(x)=>{
    if(L>=280){ over+=x; return; }
    e+=x;
    while(L<280&&e>=REQ[idx(L)]-1e-6){ e-=REQ[idx(L)]; L+=2; }
    if(L>=280){ over+=e; e=0; }
  };
  const nreg=(Lv)=>P.NREG[Math.min(idx(Lv),nL-1)];
  const dailyAt=(Lv)=>P.DAILY[idx(Lv)], mpuAt=(Lv)=>P.MPU[idx(Lv)];
  let Lb=L0;
  const rec=(what,m,g,extra)=>rows.push(Object.assign({day,what,minutes:m,gain:g,L,e,t,Lb},extra||{}));
  const dend=(d)=>P.day1+P.dayN*(d-1);
  let nSet=0;
  for(const a of path){
    const name=CHALEXP_ACT[a]; Lb=L;
    if(name==='set'){
      let g=0; const L0s=L; const maps=[];
      for(let k=0;k<P.boostersPerSet;k++){
        const f=mob(L); if(!maps.includes(f.n)) maps.push(f.n);
        const Lv=L<280?L:279;
        const x=(P.genPer*f.c*f.mob*P.bonusOf(Lv-f.ml)+P.boosterMobs*P.boosterMult*f.mob)*P.dopingMult; g+=x; addexp(x);
      }
      for(let k=0;k<P.POST;k++){ const x=L<280?TICK[idx(L)]:0; g+=x; addexp(x); }
      t+=P.SETMIN; nSet++; rec('set',P.SETMIN,g,{L0:L0s,maps});
    } else if(name==='res'){
      let g=0,k=0; const L0s=L;
      while(L===L0s){ const x=TICK[idx(L)]; g+=x; addexp(x); k++; }
      t+=k/P.TPM; rec('res',k/P.TPM,g,{L0:L0s});
    } else if(name==='res_day'){
      const lim=dend(day); let g=0,k=0; const L0s=L;
      const resD=!dd?(nreg(L)*P.regionMin+P.mpMin):0;
      while(t+(k+1)/P.TPM<=lim-resD+1e-9){ const x=TICK[idx(L)]; g+=x; addexp(x); k++; }
      t+=k/P.TPM; rec('res',k/P.TPM,g,{L0:L0s});
      if(!dd){
        const m=nreg(L)*P.regionMin; const lvD=L; const x=dailyAt(L); addexp(x); t+=m; rec('daily',m,x,{nreg:nreg(lvD)});
        let gg=0; const dn=P.dungeonOf(L); const lvM=L;
        for(let k2=0;k2<P.mpCount;k2++){ const y=L<280?mpuAt(L):0; gg+=y; addexp(y); }
        t+=P.mpMin; rec('mp',P.mpMin,gg,{dun:dn?dn.n:'',Lat:lvM});
      }
      t=lim; day++; dd=false;
    } else if(name==='dm'){
      const m=nreg(L)*P.regionMin; const x=dailyAt(L); const lvD=L; addexp(x); t+=m; rec('daily',m,x,{nreg:nreg(lvD),Lat:lvD});
      let gg=0; const dn=P.dungeonOf(L); const lvM=L;
      for(let k2=0;k2<P.mpCount;k2++){ const y=L<280?mpuAt(L):0; gg+=y; addexp(y); }
      t+=P.mpMin; rec('mp',P.mpMin,gg,{dun:dn?dn.n:'',Lat:lvM}); dd=true;
    } else if(name==='ext'){ const x=P.EXTU[idx(L)]; addexp(x); rec('ext',0,x);
    } else if(name==='ang'){ const x=P.ANGU[idx(L)]; addexp(x); rec('ang',0,x);
    } else if(name==='coup'){ let g=0; for(let k=0;k<P.coupCount;k++){ const y=L<280?P.COUPU[idx(L)]:0; g+=y; addexp(y); } rec('coup',0,g);
    } else if(name==='blue'){
      let f=1.0,g=0;
      while(f>1e-12&&L<280){ const v=P.BLUEV[idx(L)]; const need=REQ[idx(L)]-e; if(f*v<need){ e+=f*v; g+=f*v; f=0; } else { f-=need/v; g+=need; e=0; L+=2; } }
      t+=P.blueMin; rec('blue',P.blueMin,g);
    }
  }
  return {rows,t,L,e,over,sets:nSet,boosters:nSet*P.boostersPerSet};
}
/* 전체 계산: 입력 → 최소 세트 수(시간 상한 안) → 최단 시간 */
function chalExpSolve(inp,hooks){
  const P=chalExpPrep(inp);
  if(P.error) return {error:P.error};
  const tAll=Date.now();
  const maxDayFor=(c)=>{ let d=1; while(P.day1+P.dayN*(d-1)<c-1e-9&&d<30) d++; return d; };
  let res=null, usedN=0, tried=[];
  if(P.fixed>0){
    const md=8;
    res=chalExpEngine(P,P.fixed,md,Infinity,hooks&&Object.assign({},hooks,{progress:hooks.progress&&((x,b)=>hooks.progress(x,b,P.fixed))}));
    usedN=P.fixed; tried.push(P.fixed);
  } else {
    const cap=P.limit; if(!(cap>0)) return {error:'1일차와 2일차 시간, 또는 총 시간 상한을 확인해 주세요'};
    const md=P.maxDays>0?P.maxDays:maxDayFor(cap);
    const maxN=Math.floor(cap/P.SETMIN)+1;
    for(let N=0;N<=maxN;N++){
      const h=hooks&&Object.assign({},hooks,{progress:hooks.progress&&((x,b)=>hooks.progress(x,b,N))});
      const r=chalExpEngine(P,N,md,cap,h); tried.push(N);
      if(r.stopped||r.tooBig){ res=r; usedN=N; break; }
      if(r.ok){ res=r; usedN=N; break; }
    }
    if(!res) return {error:'시간 상한 안에 280레벨에 닿는 방법이 없어요. 상한을 늘려 주세요',tried};
  }
  if(!res.ok){ if(res.tooBig) return {error:'계산이 너무 오래 걸려요. 입력값을 줄이거나 부스터 개수를 지정해 보세요',expanded:res.expanded}; if(res.stopped) return {stopped:true}; return {error:'이 조건으로는 280레벨에 닿지 못해요. 부스터 개수나 시간을 늘려 주세요',tried}; }
  const rp=chalExpReplay(P,res.path);
  const dayUsed={};
  for(const row of rp.rows){ dayUsed[row.day]=(dayUsed[row.day]||0)+row.minutes; }
  const days=Object.keys(dayUsed).map(Number).sort((a,b)=>a-b);
  const dayLimits=days.map(d=>d===1?P.day1:P.dayN);
  const overflow=days.filter((d,i)=>dayUsed[d]>dayLimits[i]+1e-6);
  if(overflow.length) return {error:overflow.map(d=>d+'일차 플레이 시간('+((d===1?P.day1:P.dayN))+'분)을 넘겼어요').join(' · ')};
  return {P,ok:true,minSets:res.sets,boosters:res.sets*P.boostersPerSet,minutes:res.t,replayMinutes:rp.t,replayLevel:rp.L,over:res.over,path:res.path,rows:rp.rows,dayUsed,expanded:res.expanded,tried,ms:Date.now()-tAll,limit:P.limit,limitFromDays:P.limitFromDays};
}
if(typeof module!=='undefined') module.exports={CHALEXP_DEFAULT,chalExpPrep,chalExpEngine,chalExpReplay,chalExpSolve,CHALEXP_ACT};
