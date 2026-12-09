/* b467: 챌섭 경험치(260→280 최단 루트) 계산기 — 순수 계산부. b474: 목표 = 지정한 부스터 개수 '이하'로 280레벨에 가장 빨리 도달하는 루트(부스터 최소화 아님).
   브라우저에서는 Web Worker 로, 시험에서는 node 로 같은 코드를 쓴다. 바깥 변수 없이 각 함수가 혼자 돌아가야 한다. */
const CHALEXP_DEFAULT={
  startLevel:260, startPct:0,
  day1Min:780, dayNMin:1e9, fixedSets:'',
  resortSpeed:2, ticksPerMinAt1x:12,
  setHuntMin:30, setBoosters:16, setZen:240, setResortMin:4, boosterMobs:190, boosterMult:10, extraPct:700, coup4:0, coup5:0, coupBase:2, coup4Add:3, coup5Add:4,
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
  const extra=num(inp.extraPct);
  if(!(extra>=0)) return bad('추가 경험치(%)를 확인해 주세요');
  const c4=Math.round(num(inp.coup4)||0), c5=Math.round(num(inp.coup5)||0);
  if(c4<0||c5<0||c4>100||c5>100) return bad('쿠폰 개수는 0~100장으로 적어 주세요');
  if(extra>1e6) return bad('추가 경험치(%)를 확인해 주세요');
  /* 사냥 배율 = 1 + 추가 경험치 + 쿠폰 효과(3배 +200%, 4배 +300%, 5배 +400%). 3배는 무한이라 4·5배가 없으면 늘 3배 */
  const MULTS=[1+extra/100+num(inp.coupBase), 1+extra/100+num(inp.coup4Add), 1+extra/100+num(inp.coup5Add)];
  const CYC=[],CYC4=[],CYC5=[];
  for(let i=0;i<nL;i++){
    const L=L0+2*i, f=fieldOf(L);
    if(!f) return bad(L+'레벨에 맞는 사냥터가 없어요');
    const M=num(f.mob), ml=num(f.ml), c=num(f.c);
    if(!(M>0)||!(c>=0)) return bad('사냥터 '+f.n+'의 값을 확인해 주세요');
    const g0=genPer*c*M*bonusOf(L-ml), g1=num(inp.boosterMobs)*num(inp.boosterMult)*M;
    CYC.push((g0+g1)*MULTS[0]); CYC4.push((g0+g1)*MULTS[1]); CYC5.push((g0+g1)*MULTS[2]);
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
  return {nL,L0,REQ,TICK,CYC,DAILY,MPU,NREG,EXTU,ANGU,COUPU,BLUEV,TPM,BOOSTERS,POST,SETMIN,setHuntMin:num(inp.setHuntMin),CYCS:[CYC,CYC4,CYC5],MULTS,c4,c5,extraPct:extra,
    coupCount:Math.round(num(inp.coupCount)),angIdx,blueCount:Math.round(num(inp.blueCount)),blueMin:num(inp.blueMin),
    regionMin:num(inp.regionMin),setResortMin:num(inp.setResortMin),mpCount:Math.round(num(inp.mpCount)),mpMin:num(inp.mpMin),
    day1,dayN,fixedLeft:num(inp.fixedLeft)||0,fixed:(inp.fixedSets===''||inp.fixedSets===null||inp.fixedSets===undefined||isNaN(fv))?0:Math.round(fv),
    e0:REQ[0]*(num(inp.startPct)||0)/100,
    /* 재생·표시에 쓰는 값 */
    fieldOfLevel:(L)=>fieldOf(L), bonusOf, genPer, boostersPerSet:BOOSTERS,
    boosterMobs:num(inp.boosterMobs), boosterMult:num(inp.boosterMult), regionNames:inp.regions.map(r=>r.n), regionUnlock:inp.regions.map(r=>num(r.unlock)), dungeonOf:(L)=>{ for(const x of inp.dungeons){ if(L>=num(x.lo)&&L<=num(x.hi)) return x; } return null; },
    EXTP,ANGP,BLUEP,COUPP,arcN:inp.arcPct.length};
}
/* 정확 탐색: 그날 일퀘·몬파/사냥 1세트/1회성 보상/리조트의 모든 순서를 상태 탐색(지배 관계 가지치기 + 하한 가지치기).
   N = 부스터 세트 최대 수, maxDay = 최대 일수, cap = 총 시간 상한(분, 없으면 Infinity). 반환 {ok,t,over,path,expanded} */
function chalExpEngine(P,N,maxDay,cap,hooks){
  const {nL,REQ,TICK,CYCS,DAILY,MPU,NREG,EXTU,ANGU,COUPU,BLUEV,TPM,POST,SETMIN,angIdx}=P;
  const BOOST=P.boostersPerSet, COUPN=P.coupCount, MPN=P.mpCount, BMIN=P.blueMin, RMIN=P.regionMin, MPMIN=P.mpMin;
  const dend=(d)=>P.day1+P.dayN*(d-1);
  const pend=(i,dd)=>dd?0:NREG[i]*RMIN+MPMIN;
  /* 하한(시간) = 전부 리조트로만 갈 때의 시간 B − (공짜 보상·사냥 사이클이 줄여 주는 시간).
     어떤 행동이 레벨 j에서 시작해 경험치 G를 올리면, 리조트 시간으로 환산한 줄어듦은 많아야 G/(TPM·TICK[j]) (레벨이 오를수록 틱 경험치가 커서 환산량이 작아짐).
     레벨 j에서 시작한 사냥 사이클의 경험치 합은 REQ[j] + 사이클 한 번을 넘지 못한다(그 레벨을 떠나기 전에만 시작할 수 있으므로). 세트의 리조트 4분은 그대로 리조트 시간으로 센다. */
  const potT=new Float64Array(nL+1); /* potT[i] = 레벨 i부터 끝까지 리조트만으로 가는 시간(경험치 0에서 시작) */
  for(let i=nL-1;i>=0;i--) potT[i]=potT[i+1]+REQ[i]/(TPM*TICK[i]);
  const sE=new Float64Array(nL+1),sA=new Float64Array(nL+1),sU=new Float64Array(nL+1),sB=new Float64Array(nL+1),sD=new Float64Array(nL+1);
  for(let i=nL-1;i>=0;i--){
    const w=1/(TPM*TICK[i]);
    sE[i]=Math.max(sE[i+1],EXTU[i]*w); sA[i]=i>=angIdx?Math.max(sA[i+1],ANGU[i]*w):sA[i+1];
    sU[i]=Math.max(sU[i+1],COUPN*COUPU[i]*w); sB[i]=Math.max(sB[i+1],BLUEV[i]*w-BMIN);
    sD[i]=Math.max(sD[i+1],(DAILY[i]+MPN*MPU[i])*w-(NREG[i]*RMIN+MPMIN));
  }
  const CYCMIN=P.setHuntMin/BOOST;
  const itJ=[],itK=[],itC=[],itCap=[]; { const arr=[]; for(let j=0;j<nL;j++){ let mx=0; for(let k=0;k<3;k++) mx=Math.max(mx,CYCS[k][j]);
      for(let k=0;k<3;k++){ const c=CYCS[k][j]; arr.push([c/(TPM*TICK[j]),j,k,(REQ[j]+mx)/c]); } }
    arr.sort((x,y)=>y[0]-x[0]); for(const r of arr){ itC.push(r[0]); itJ.push(r[1]); itK.push(r[2]); itCap.push(r[3]); } }
  const itN=itC.length;
  const lb=(i,e,ns,mask,nb,day,dd,c4,c5)=>{
    let X=potT[i]-e/(TPM*TICK[i]);
    if(!(mask&1)) X-=sE[i];
    if(!(mask&2)) X-=sA[i];
    if(!(mask&4)) X-=sU[i];
    X-=nb*sB[i];
    X-=((dd?0:1)+Math.max(0,maxDay-day))*sD[i];
    if(X<=0) return 0;
    let time=0;
    if(ns>0){
      let r5=Math.min(c5,ns), r4=Math.min(c4,ns-r5), r3=ns-r5-r4; r5*=BOOST; r4*=BOOST; r3*=BOOST;
      for(let q=0;q<itN&&X>0;q++){
        const c=itC[q]; if(c<=CYCMIN) break;
        if(itJ[q]<i) continue;
        const k=itK[q]; const left=k===2?r5:k===1?r4:r3; if(left<=0) continue;
        const cy=Math.min(left,itCap[q],X/c); if(cy<=0) continue;
        if(k===2) r5-=cy; else if(k===1) r4-=cy; else r3-=cy;
        time+=cy*CYCMIN; X-=cy*c;
      }
    }
    return time+(X>0?X:0);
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
  let nI=new Int8Array(cap0),nNs=new Int16Array(cap0),nMask=new Int8Array(cap0),nNb=new Int8Array(cap0),nDay=new Int8Array(cap0),nDd=new Int8Array(cap0),nC4=new Int8Array(cap0),nC5=new Int8Array(cap0),nE=new Float64Array(cap0),nT=new Float64Array(cap0),nPar=new Int32Array(cap0),nAct=new Int8Array(cap0);
  let cnt=0;
  const grow=()=>{
    const c2=cap0*2;
    const cp=(A,T)=>{ const B=new T(c2); B.set(A); return B; };
    nI=cp(nI,Int8Array);nNs=cp(nNs,Int16Array);nMask=cp(nMask,Int8Array);nNb=cp(nNb,Int8Array);nDay=cp(nDay,Int8Array);nDd=cp(nDd,Int8Array);nC4=cp(nC4,Int8Array);nC5=cp(nC5,Int8Array);nE=cp(nE,Float64Array);nT=cp(nT,Float64Array);nPar=cp(nPar,Int32Array);nAct=cp(nAct,Int8Array);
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
  const dominated=(lst,t,e,c4,c5)=>{
    if(!lst) return false;
    for(let k=0;k<lst.length;k+=4){ if(lst[k]<=t+1e-9&&lst[k+1]>=e-1e-3&&lst[k+2]>=c4&&lst[k+3]>=c5) return true; }
    return false;
  };
  let bestT=Infinity,bestO=0,bestPar=-1,bestAct=-1;
  const limit=Math.min(cap,Infinity);
  const addNode=(i,e,t,ns,mask,nb,day,dd,c4,c5,par,act)=>{
    if(cnt>=cap0) grow();
    const id=cnt++;
    nI[id]=i;nNs[id]=ns;nMask[id]=mask;nNb[id]=nb;nDay[id]=day;nDd[id]=dd;nC4[id]=c4;nC5[id]=c5;nE[id]=e;nT[id]=t;nPar[id]=par;nAct[id]=act;
    return id;
  };
  // 자식 후보 처리 (python: succ 결과 순회)
  const child=(par,act,i2,e2,t2,ns2,mask2,nb2,day2,dd2,over,c42,c52)=>{
    if(i2>=nL){
      if(t2<bestT||(t2===bestT&&-over<-bestO)){ if(t2<=limit+1e-9){ bestT=t2; bestO=over; bestPar=par; bestAct=act; } }
      return;
    }
    if(day2>maxDay) return;
    const f=t2+lb(i2,e2,ns2,mask2,nb2,day2,dd2,c42,c52);
    if(f>limit+1e-9||f>bestT+1e-9) return;
    if(dominated(front.get(KEY(i2,ns2,mask2,nb2,day2,dd2)),t2,e2,c42,c52)) return;
    const id=addNode(i2,e2,t2,ns2,mask2,nb2,day2,dd2,c42,c52,par,act);
    hpush(f,id);
  };
  // 행동 번호: 0 ext,1 ang,2 coup,3 blue,4 dm,5 set,6 res,7 res_day
  const root=addNode(0,P.e0,0,N,0,P.blueCount,1,0,P.c4,P.c5,-1,-1);
  hpush(lb(0,P.e0,N,0,P.blueCount,1,0,P.c4,P.c5),root);
  let expanded=0;
  const report=hooks&&hooks.progress; const stop=hooks&&hooks.shouldStop;
  const maxExp=(hooks&&hooks.maxExpand)||12000000;
  while(hn>0){
    const id=hpop(); const f=popK;
    if(f>bestT+1e-9) break;
    const i=nI[id],ns=nNs[id],mask=nMask[id],nb=nNb[id],day=nDay[id],dd=nDd[id],e=nE[id],t=nT[id],c4=nC4[id],c5=nC5[id];
    const k=KEY(i,ns,mask,nb,day,dd);
    let lst=front.get(k);
    if(dominated(lst,t,e,c4,c5)) continue;
    if(!lst){ lst=[]; front.set(k,lst); }
    { let w=0; for(let q=0;q<lst.length;q+=4){ if(!(t<=lst[q]+1e-9&&e>=lst[q+1]-1e-3&&c4>=lst[q+2]&&c5>=lst[q+3])){ lst[w++]=lst[q]; lst[w++]=lst[q+1]; lst[w++]=lst[q+2]; lst[w++]=lst[q+3]; } } lst.length=w; lst.push(t,e,c4,c5); }
    expanded++;
    if((expanded&32767)===0){ if(report) report(expanded,bestT); if(stop&&stop()) return {ok:false,stopped:true,expanded}; if(expanded>maxExp) return {ok:false,tooBig:true,expanded}; }
    const lim=dend(day);
    // 1회성 보상
    if(!(mask&1)){ units(i,e,EXTU,1); child(id,0,ui,ue,t,ns,mask|1,nb,day,dd,uo,c4,c5); }
    if(!(mask&2)&&i>=angIdx){ units(i,e,ANGU,1); child(id,1,ui,ue,t,ns,mask|2,nb,day,dd,uo,c4,c5); }
    if(!(mask&4)){ units(i,e,COUPU,COUPN); child(id,2,ui,ue,t,ns,mask|4,nb,day,dd,uo,c4,c5); }
    if(nb>0&&t+BMIN<=lim-pend(i,dd)+1e-9){ blue1(i,e); child(id,3,ui,ue,t+BMIN,ns,mask,nb-1,day,dd,uo,c4,c5); }
    // 그날 일퀘 + 몬파
    if(!dd){
      const m=NREG[i]*RMIN;
      units(i,e,DAILY,1); const o1=uo; let i3=ui,e3=ue,o2=0;
      if(i3<nL){ units(i3,e3,MPU,MPN); i3=ui;e3=ue;o2=uo; } else { e3=0; }
      child(id,4,i3,e3,t+m+MPMIN,ns,mask,nb,day,1,o1+o2,c4,c5);
    }
    // 사냥 1세트
    if(ns>0&&t+SETMIN<=lim-pend(i,dd)+1e-9){
      for(let v=0;v<3;v++){
        if(v===1&&c4<=0) continue; if(v===2&&c5<=0) continue;
        units(i,e,CYCS[v],BOOST); let i2=ui,e2=ue,o=uo;
        if(i2<nL){ units(i2,e2,TICK,POST); i2=ui;e2=ue;o=uo; }
        child(id,v===0?5:v===1?8:9,i2,e2,t+SETMIN,ns-1,mask,nb,day,dd,o,v===1?c4-1:c4,v===2?c5-1:c5);
      }
    }
    // 리조트: 레벨업까지, 또는 그날 끝(일퀘 시간 남김)까지
    const room=lim-pend(i,dd)-t;
    const need=Math.ceil((REQ[i]-e)/TICK[i]); const av=Math.floor(room*TPM+1e-9);
    if(need<=av){
      const m=need/TPM; const e2=e+need*TICK[i]-REQ[i];
      child(id,6,i+1,(i+1<nL?e2:0),t+m,ns,mask,nb,day,dd,(i+1>=nL?e2:0),c4,c5);
    } else {
      const av2=Math.max(av,0); let e2=e+av2*TICK[i]; let t2=t+av2/TPM; let i2=i;
      if(!dd){
        const mm=NREG[i]*RMIN; units(i,e2,DAILY,1); i2=ui; e2=ue;
        if(i2<nL){ units(i2,e2,MPU,MPN); i2=ui; e2=ue; } else e2=0;
        t2+=mm+MPMIN;
      }
      if(i2<nL&&t2<=lim+1e-6) child(id,7,i2,e2,dend(day),ns,mask,nb,day+1,0,0,c4,c5);
    }
  }
  if(report) report(expanded,bestT);
  if(bestPar<0) return {ok:false,expanded};
  const path=[bestAct]; let c=bestPar;
  while(nPar[c]>=0){ path.push(nAct[c]); c=nPar[c]; }
  path.reverse();
  return {ok:true,t:bestT,over:bestO,path,expanded,sets:path.filter(a=>a===5||a===8||a===9).length};
}
const CHALEXP_ACT=['ext','ang','coup','blue','dm','set','res','res_day','set4','set5'];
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
    if(name==='set'||name==='set4'||name==='set5'){
      const mi=name==='set'?0:name==='set4'?1:2; let g=0; const L0s=L; const maps=[];
      for(let k=0;k<P.boostersPerSet;k++){
        const f=mob(L); if(!maps.includes(f.n)) maps.push(f.n);
        const Lv=L<280?L:279;
        const x=(P.genPer*f.c*f.mob*P.bonusOf(Lv-f.ml)+P.boosterMobs*P.boosterMult*f.mob)*P.MULTS[mi]; g+=x; addexp(x);
      }
      for(let k=0;k<P.POST;k++){ const x=L<280?TICK[idx(L)]:0; g+=x; addexp(x); }
      t+=P.SETMIN; nSet++; rec('set',P.SETMIN,g,{L0:L0s,maps,mult:[3,4,5][mi]});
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
/* 전체 계산: 입력(부스터 개수·추가 경험치·4배/5배 쿠폰) → 그 부스터 개수 이하로 280레벨까지 가장 짧은 길(쿠폰 사용 시점 포함) */
function chalExpSolve(inp,hooks){
  const P=chalExpPrep(inp);
  if(P.error) return {error:P.error};
  if(!(P.fixed>0)) return {error:'부스터 개수를 적어 주세요 (16개 이상, 16개 묶음 단위로 계산해요)'};
  if(P.fixed>32) return {error:'계산이 너무 오래 걸려서 부스터는 512개까지만 넣을 수 있어요'};
  const tAll=Date.now();
  const res=chalExpEngine(P,P.fixed,2,Infinity,hooks&&Object.assign({},hooks,{progress:hooks.progress&&((x,b)=>hooks.progress(x,b,P.fixed))}));
  if(!res.ok){ if(res.tooBig) return {error:'계산이 너무 오래 걸려요. 쿠폰 개수나 부스터 개수를 줄여 보세요',expanded:res.expanded}; if(res.stopped) return {stopped:true}; return {error:'이 조건으로는 280레벨에 닿지 못해요. 부스터 개수를 늘려 주세요'}; }
  const rp=chalExpReplay(P,res.path);
  const dayUsed={};
  for(const row of rp.rows){ dayUsed[row.day]=(dayUsed[row.day]||0)+row.minutes; }
  if(dayUsed[1]>P.day1+1e-6) return {error:'1일차 플레이 시간('+P.day1+'분)을 넘겼어요'};
  return {P,ok:true,minSets:res.sets,boosters:res.sets*P.boostersPerSet,minutes:res.t,replayMinutes:rp.t,replayLevel:rp.L,over:res.over,path:res.path,rows:rp.rows,dayUsed,expanded:res.expanded,ms:Date.now()-tAll,
    coup4Used:res.path.filter(a=>a===8).length,coup5Used:res.path.filter(a=>a===9).length};
}
/* 원모가 고르는 값은 4가지뿐. 나머지는 모두 고정 상수(CHALEXP_DEFAULT). 2일차부터는 시간 제한 없음(아주 큰 값). */
const CHALEXP_START={y:2026,mo:12,d:17,h:11,mi:0}; /* 육성 시작 = 2026-12-17 11:00 (한국시간). 1일차 13시간이면 18일 0시에 끝나 그대로 2일차 */
function chalExpBuildInput(u){
  const inp=JSON.parse(JSON.stringify(CHALEXP_DEFAULT));
  inp.day1Min=780; inp.dayNMin=1e9;
  const n=parseFloat(String(u.fixedBoosters==null?'':u.fixedBoosters).replace(/,/g,''));
  inp.fixedSets=n>0?Math.floor(n/inp.setBoosters+1e-9):''; /* b474: 지정한 개수 '이하'라서 16개 묶음은 내림 (예전엔 올림이라 지정보다 많이 쓸 수 있었음) */
  inp.fixedLeft=n>0?Math.round(n-inp.fixedSets*inp.setBoosters):0;
  inp.extraPct=u.extraPct===''||u.extraPct==null?NaN:u.extraPct;
  inp.coup4=u.coup4===''||u.coup4==null?0:u.coup4; inp.coup5=u.coup5===''||u.coup5==null?0:u.coup5;
  return inp;
}
/* b475: 레벨 구간(2레벨 단위, 260→262 … 278→280)별 정리. 저장한 경로(path)를 chalExpReplay 와 같은 순서로 다시 재생하되,
   경험치를 '지금 레벨이 받을 수 있는 만큼'씩 잘라 넣고, 그 사이 흐른 시간도 같이 더해 레벨이 오르는 순간의 시각을 잡는다.
   부스터는 16개 묶음(1세트) 단위이고, 부스터 1개는 그것을 쓴 시점의 레벨 구간에 센다.
   블루베리 한 장(2분)처럼 한 번에 여러 레벨을 넘길 수 있는 보상은, 그 장이 끝난 시각을 그 구간이 끝난 시각으로 본다. 순수 함수. */
function chalExpLevelRows(P,path){
  const {nL,L0,REQ,TICK}=P;
  const idx=(Lv)=>(Lv-L0)/2;
  let L=L0,e=P.e0,t=0,day=1,dd=false;
  const segs=[];
  const mk=()=>({lv:L,start:t,end:null,days:[],huntSets:0,boosters:0,mult:{},huntMin:0,postMin:0,resMin:0,blueMin:0,dailyMin:0,mpMin:0,daily:[],mp:[],once:[],maps:[]});
  let cur=mk();
  const day_=()=>{ if(cur&&!cur.days.includes(day)) cur.days.push(day); };
  const addT=(m,kind)=>{
    if(!cur&&m>0&&segs.length){ const ls=segs[segs.length-1]; ls.anyMin=(ls.anyMin||0)+m; if(kind==='hunt') ls.huntMin+=m; else if(kind==='post') ls.postMin+=m; else if(kind==='res') ls.resMin+=m; else if(kind==='daily') ls.dailyMin+=m; else if(kind==='mp') ls.mpMin+=m; }
    if(cur&&m>0){ cur.anyMin=(cur.anyMin||0)+m; if(kind==='hunt') cur.huntMin+=m; else if(kind==='post') cur.postMin+=m; else if(kind==='res') cur.resMin+=m; else if(kind==='daily') cur.dailyMin+=m; else if(kind==='mp') cur.mpMin+=m; else if(kind==='blue') cur.blueMin+=m; }
    t+=m;
  };
  /* 경험치 x + 시간 m 을 함께 진행. 레벨이 오르면 시간을 경험치 비율로 나눈다 */
  const gain=(x,m,kind)=>{
    let left=x, ml=m;
    if(L>=280){ t+=m; return; }
    for(;;){
      const need=REQ[idx(L)]-e;
      if(left<need-1e-6){ e+=left; day_(); addT(ml,kind); return; }
      const frac=left>0?need/left:0; const mm=ml*frac;
      day_(); addT(mm,kind); ml-=mm; left-=need; e=0; L+=2;
      if(cur){ cur.end=t; segs.push(cur); }
      cur=(L<280)?mk():null;
      if(L>=280){ if(ml>1e-12){ addT(ml,kind); const ls=segs[segs.length-1]; if(ls) ls.end=t; } return; }
      if(left<=1e-9){ if(ml>1e-12) t+=ml; return; }
    }
  };
  const nreg=(Lv)=>P.NREG[Math.min(idx(Lv),nL-1)];
  const dailyAt=(Lv)=>P.DAILY[idx(Lv)], mpuAt=(Lv)=>P.MPU[idx(Lv)];
  const CM=P.setHuntMin/P.boostersPerSet;
  const doDaily=()=>{
    const sb=cur; if(sb){ sb.daily.push(day); }
    const m=nreg(L)*P.regionMin; gain(dailyAt(L),m,'daily');
    const sb2=cur; if(sb2){ sb2.mp.push(day); }
    for(let k2=0;k2<P.mpCount;k2++){ gain(L<280?mpuAt(L):0,P.mpMin/P.mpCount,'mp'); }
  };
  for(const a of path){
    const name=CHALEXP_ACT[a];
    if(name==='set'||name==='set4'||name==='set5'){
      const mi=name==='set'?0:name==='set4'?1:2; const mv=[3,4,5][mi];
      const ss=cur; if(ss) ss.huntSets++;
      for(let k=0;k<P.boostersPerSet;k++){
        const f=P.fieldOfLevel(L<280?L:279); const Lv=L<280?L:279;
        const bs=cur;
        if(bs){ bs.boosters++; bs.mult[mv]=(bs.mult[mv]||0)+1; if(f&&f.n&&!bs.maps.includes(f.n)) bs.maps.push(f.n); }
        const x=(P.genPer*f.c*f.mob*P.bonusOf(Lv-f.ml)+P.boosterMobs*P.boosterMult*f.mob)*P.MULTS[mi];
        gain(x,CM,'hunt');
      }
      for(let k=0;k<P.POST;k++){ gain(L<280?TICK[idx(L)]:0,1/P.TPM,'post'); }
    } else if(name==='res'){
      const L0s=L;
      while(L===L0s&&L<280){ gain(TICK[idx(L)],1/P.TPM,'res'); }
    } else if(name==='res_day'){
      const lim=P.day1+P.dayN*(day-1);
      const resD=!dd?(nreg(L)*P.regionMin+P.mpMin):0;
      while(t+1/P.TPM<=lim-resD+1e-9&&L<280){ gain(TICK[idx(L)],1/P.TPM,'res'); }
      if(!dd) doDaily();
      t=lim; day++; dd=false;
    } else if(name==='dm'){
      doDaily(); dd=true;
    } else if(name==='ext'){ const sb=cur; if(sb){ sb.once.push('익스트림 몬스터파커 보상'); day_(); } gain(P.EXTU[idx(L)],0);
    } else if(name==='ang'){ const sb=cur; if(sb){ sb.once.push('앵글러 컴퍼니 경험치 2단계'); day_(); } gain(P.ANGU[idx(L)],0);
    } else if(name==='coup'){ const sb=cur; if(sb){ sb.once.push('상급 경험치 교환권'); day_(); } for(let k=0;k<P.coupCount;k++){ gain(L<280?P.COUPU[idx(L)]:0,0); }
    } else if(name==='blue'){
      const sb=cur; if(sb){ sb.blue=(sb.blue||0)+1; sb.once.push('블루베리 농장 입장권'); day_(); sb.blueMin+=P.blueMin; }
      let f=1.0; t+=P.blueMin;
      while(f>1e-12&&L<280){
        const v=P.BLUEV[idx(L)], need=REQ[idx(L)]-e;
        if(f*v<need){ e+=f*v; f=0; }
        else { f-=need/v; e=0; L+=2; if(cur){ cur.end=t; segs.push(cur); } cur=(L<280)?mk():null; }
      }
    }
  }
  if(cur){ cur.end=t; segs.push(cur); }
  return segs;
}
if(typeof module!=='undefined') module.exports={CHALEXP_DEFAULT,CHALEXP_START,chalExpBuildInput,chalExpPrep,chalExpEngine,chalExpReplay,chalExpSolve,CHALEXP_ACT,chalExpLevelRows};
