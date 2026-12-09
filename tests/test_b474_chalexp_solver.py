# test_b474: 챌섭 경험치 계산부(node) — 목표 = 지정한 부스터 개수 이하로 280레벨에 가장 빨리.
# ① 저장값(352개·625%·4배 20·5배 2)에서 지정 개수가 늘수록 도달 시간이 줄기만 한다(단조) ② 지정 개수 이하만 쓴다 ③ 하한 가지치기를 끈 전수 탐색과 최적 시간이 같다 ④ 16개 묶음 내림.
import os, subprocess, json, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS=r"""
const fs=require('fs'); const P0=process.argv[1]+'/src/chalexp.js';
const src=fs.readFileSync(P0,'utf8'); const C=require(P0);
const s2=src.replace("const lb=(i,e,ns,mask,nb,day,dd,c4,c5)=>{","const lb=(i,e,ns,mask,nb,day,dd,c4,c5)=>{ return 0;"); if(s2===src) throw 'patch';
const m={exports:{}}; new Function('module',s2+'\n')(m); const C0=m.exports;
const out={mono:[],used:[],brute:[],floor:null};
const u={extraPct:625,coup4:20,coup5:2};
let prev=Infinity;
for(let n=1;n<=22;n++){ const r=C.chalExpSolve(C.chalExpBuildInput({...u,fixedBoosters:n*16})); out.mono.push(r.ok&&r.minutes<prev-1e-9); prev=r.minutes; out.used.push(r.ok&&r.minSets<=n&&r.boosters<=n*16); }
const cases=[]; for(const n of [1,2,3,4]) for(const ex of [300,625]) for(const [c4,c5] of [[0,0],[2,1]]) cases.push({fixedBoosters:n*16,extraPct:ex,coup4:c4,coup5:c5});
for(const x of cases){ const a=C.chalExpSolve(C.chalExpBuildInput(x)); const P=C0.chalExpPrep(C0.chalExpBuildInput(x)); const b=C0.chalExpEngine(P,P.fixed,2,Infinity,{maxExpand:3e7}); out.brute.push(a.ok&&b.ok&&Math.abs(a.minutes-b.t)<1e-6); }
const a350=C.chalExpSolve(C.chalExpBuildInput({...u,fixedBoosters:350})), a336=C.chalExpSolve(C.chalExpBuildInput({...u,fixedBoosters:336}));
out.floor=a350.ok&&a350.boosters<=350&&Math.abs(a350.minutes-a336.minutes)<1e-9;
const s=C.chalExpSolve(C.chalExpBuildInput({...u,fixedBoosters:352})); out.saved=[s.minutes,s.minSets];
console.log(JSON.stringify(out));
"""
r=subprocess.run(['node','-e',JS,ROOT],capture_output=True,text=True,timeout=1500)
if r.returncode: print(r.stderr[-800:]); sys.exit(1)
o=json.loads(r.stdout.strip().splitlines()[-1]); fails=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d) if d!='' else ''))
    if not c: fails.append(n)
check('부스터가 늘수록 도달 시간이 줄기만 함(1~22세트)', all(o['mono']), o['mono'])
check('지정 개수 이하만 사용', all(o['used']))
check('하한 끈 전수 탐색과 최적 시간 일치(%d건)'%len(o['brute']), all(o['brute']), o['brute'])
check('350개 = 16개 묶음 21세트(336개)와 같음', o['floor'])
check('저장값 352개·625%·4배20·5배2 = 1464.5분 22세트', abs(o['saved'][0]-1464.5)<1e-9 and o['saved'][1]==22, o['saved'])
print('실패',len(fails)); sys.exit(1 if fails else 0)
