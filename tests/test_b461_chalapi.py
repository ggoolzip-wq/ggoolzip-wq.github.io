# test_b461 API: 로컬 Worker에서 미로그인 401, 다른 계정 404, 소유자 조회·저장·재조회, 끝나면 값 복구(시드는 로컬만).
import hashlib, json, os, socket, subprocess, sys, time, urllib.request, urllib.error

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVER=os.path.join(ROOT,'server')
WRANGLER=os.environ.get('WRANGLER') or '/home/box/.npm/_npx/32026684e21afda6/node_modules/.bin/wrangler'
fails=[]
def check(n,c,d=''):
    print(('PASS ' if c else 'FAIL ')+n+(' — '+str(d)[:800] if d!='' else ''))
    if not c: fails.append(n)

def sha(s):
    return hashlib.sha256(s.encode()).hexdigest()

def req(url, method='GET', token=None, body=None, timeout=8):
    headers={'Content-Type':'application/json'}
    if token: headers['Authorization']='Bearer '+token
    data=None if body is None else json.dumps(body).encode()
    r=urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as resp:
            raw=resp.read().decode()
            return resp.status, json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        raw=e.read().decode()
        try: j=json.loads(raw) if raw else {}
        except Exception: j={'raw':raw}
        return e.code, j

def free_port():
    s=socket.socket(); s.bind(('127.0.0.1',0)); p=s.getsockname()[1]; s.close(); return p

env=os.environ.copy()
env.pop('CLOUDFLARE_API_TOKEN', None)
env.pop('CLOUDFLARE_API_TOKEN_NEW', None)
env['WRANGLER_CACHE_DIR']='/tmp/wrcache'
env['ADMIN_USER']='owner-test-id'
# also write .dev.vars (gitignored)
devvars=os.path.join(SERVER,'.dev.vars')
open(devvars,'w').write('ADMIN_USER=owner-test-id\nALLOW_LOCALHOST=1\n')

def wrangler(*args):
    return subprocess.run([WRANGLER, *args], cwd=SERVER, env=env, capture_output=True, text=True)

# apply schema locally
r=wrangler('d1','execute','ggoolzip-sync','--local','--file=schema.sql')
check('local schema', r.returncode==0, r.stderr[-400:]+r.stdout[-200:])

PORT=free_port()
log=open('/tmp/chalapi_wrangler.log','w')
proc=subprocess.Popen([WRANGLER,'dev','--local','--ip','127.0.0.1','--port',str(PORT)], cwd=SERVER, env=env, stdout=log, stderr=subprocess.STDOUT)
base=f'http://127.0.0.1:{PORT}'
try:
    ok=False
    for _ in range(40):
        try:
            st,j=req(base+'/api/health', timeout=2)
            if st==200: ok=True; break
        except Exception:
            time.sleep(0.5)
    check('wrangler dev up', ok)
    if not ok:
        print(open('/tmp/chalapi_wrangler.log').read()[-2000:])
        raise SystemExit(1)

    st,j=req(base+'/api/chal-sise')
    check('no auth 401', st==401, (st,j))

    st,j=req(base+'/api/chal-sise', token='x'*24)
    check('bad token 401', st==401, (st,j))

    now=int(time.time()*1000)  # created_at 은 auth_epoch 보다 뒤여야 함. d1 execute 가 1초를 넘기면 now+1초 세션은 첫 요청의 epoch 정리에 지워진다.
    owner_tok='ownertoken_b461_abcdefghijklmnopqrstuv'
    other_tok='othertoken_b461_abcdefghijklmnopqrstuv'
    sql=f"""
INSERT OR IGNORE INTO users (id,created_at,last_login) VALUES ('owner-test-id',{now},{now});
INSERT OR IGNORE INTO users (id,created_at,last_login) VALUES ('other-test-id',{now},{now});
INSERT OR REPLACE INTO sessions (token_hash,user_id,created_at,last_used,expires_at,label)
  VALUES ('{sha(owner_tok)}','owner-test-id',{now+600000},{now+600000},{now+86400*1000*40},'t');
INSERT OR REPLACE INTO sessions (token_hash,user_id,created_at,last_used,expires_at,label)
  VALUES ('{sha(other_tok)}','other-test-id',{now+600000},{now+600000},{now+86400*1000*40},'t');
"""
    r=wrangler('d1','execute','ggoolzip-sync','--local','--command',sql)
    check('insert sessions', r.returncode==0, r.stderr[-300:]+r.stdout[-200:])

    st,j=req(base+'/api/me', token=other_tok)
    check('other /api/me chalOwner false', st==200 and j.get('chalOwner') is False, (st,j))
    st,j=req(base+'/api/chal-sise', token=other_tok)
    check('other GET 404', st==404, (st,j))
    st,j=req(base+'/api/chal-sise', method='PUT', token=other_tok, body={'date':'x','vals':{},'groups':[{'g':'g','items':[{'n':'n','i':'','f':[{'id':'a1','l':'l'}]}]}]})
    check('other PUT 404', st==404, (st,j))

    st,j=req(base+'/api/me', token=owner_tok)
    check('owner /api/me chalOwner', st==200 and j.get('chalOwner') is True, (st,j))
    st,j=req(base+'/api/chal-sise', token=owner_tok)
    check('owner GET 200 seed', st==200 and j.get('vals',{}).get('a1')=='127' and j.get('vals',{}).get('e4')=='185.2', {k:j.get(k) for k in ('date','updatedKst','chalOwner')} | {'a1':j.get('vals',{}).get('a1'),'nvals':len(j.get('vals') or {}), 'ngroups':len(j.get('groups') or [])})
    if st!=200 or 'groups' not in j:
        raise SystemExit('owner GET unexpected: %s %s'%(st,j))
    groups=j['groups']; vals=dict(j['vals']); vals['a1']='128'
    st2,j2=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals,'groups':groups,'memo':'시험'})
    check('owner PUT 200', st2==200 and j2.get('vals',{}).get('a1')=='128' and '시험' in (j2.get('memo') or '') and j2.get('updatedKst'), {k:j2.get(k) for k in ('updatedKst','memo')} | {'a1':j2.get('vals',{}).get('a1')})
    st3,j3=req(base+'/api/chal-sise', token=owner_tok)
    check('owner re-GET keeps 128', st3==200 and j3.get('vals',{}).get('a1')=='128', j3.get('vals',{}).get('a1'))
    # restore
    vals['a1']='127'
    st4,j4=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals,'groups':groups,'memo':''})
    check('owner restore 127', st4==200 and j4.get('vals',{}).get('a1')=='127', j4.get('vals',{}).get('a1'))
    def fields(js, name):
        for g in js.get('groups') or []:
            for it in g.get('items') or []:
                if it.get('n')==name:
                    return [(f.get('id'), f.get('l'), bool(f.get('r'))) for f in it.get('f') or []]
        return None
    expect44=[('c6_44','44%급',False),('c8','22성',False),('c9','23성',False),('c10','24성',False)]
    check('GET 마이링 44%급 칸', fields(j,'마이링')==expect44, fields(j,'마이링'))
    check('GET 가엔링 44%급 칸', [t[1] for t in (fields(j,'가엔링') or [])]==['44%급','22성','23성','24성'], fields(j,'가엔링'))
    check('GET 데브펜 44%급 칸', [t[1] for t in (fields(j,'데브펜') or [])]==['44%급','22성','23성','24성'] and 'c21' not in [t[0] for t in (fields(j,'데브펜') or [])], fields(j,'데브펜'))
    check('GET 드메 마이링 그대로', fields(j,'드메 마이링')==[('d6','가격',False)], fields(j,'드메 마이링'))
    g0=(j.get('groups') or [{}])[0]
    check('GET 맨 위 메포 · 전승권', g0.get('g')=='메포 · 전승권' and [it.get('n') for it in g0.get('items') or []]==['메포 시세','잠재 전승권','추옵 전승권'], g0)
    check('GET 메포 시세 빈 칸, 전승권 53·26', j.get('vals',{}).get('x0','MISSING')=='' and j.get('vals',{}).get('x1')=='53' and j.get('vals',{}).get('x2')=='26', {k:j.get('vals',{}).get(k) for k in ('x0','x1','x2')})
    check('GET 메포 시세 칸 라벨', fields(j,'메포 시세')==[('x0','1억 메소당',False)], fields(j,'메포 시세'))
    old_groups=json.loads(json.dumps(groups))
    for g in old_groups:
        for it in g.get('items') or []:
            if it.get('n')=='마이링':
                it['f']=[{'id':'c6','l':'33% 전승'},{'id':'c7','l':'18%↑ 에디','r':True},{'id':'c8','l':'22성'},{'id':'c9','l':'23성'},{'id':'c10','l':'24성'}]
    st5,j5=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals,'groups':old_groups,'memo':''})
    check('PUT 옛 칸을 새 칸으로', st5==200 and fields(j5,'마이링')==expect44, fields(j5,'마이링'))
    st6,j6=req(base+'/api/chal-sise', token=owner_tok)
    check('재조회도 새 칸', st6==200 and fields(j6,'마이링')==expect44, fields(j6,'마이링'))
    st7,j7=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals,'groups':groups,'memo':''})
    check('형식 복구', st7==200 and j7.get('vals',{}).get('a1')=='127', j7.get('vals',{}).get('a1'))
    vals_m=dict(j7.get('vals') or vals); vals_m['x0']='2316'; vals_m['x1']='53'; vals_m['x2']='27'
    st8,j8=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals_m,'groups':j7.get('groups') or groups,'memo':''})
    check('PUT 메포 시세 저장', st8==200 and j8.get('vals',{}).get('x0')=='2316' and j8.get('vals',{}).get('x2')=='27', {k:j8.get('vals',{}).get(k) for k in ('x0','x1','x2')})
    st9,j9=req(base+'/api/chal-sise', token=owner_tok)
    check('재조회 메포 시세 유지', st9==200 and j9.get('vals',{}).get('x0')=='2316' and j9.get('vals',{}).get('x2')=='27', {k:j9.get('vals',{}).get(k) for k in ('x0','x1','x2')})
    # b475: 바뀐 저장이면 이전 current 를 prev 로. 같은 값 다시 저장이면 prev 유지. GET 에도 prev.
    vals_p=dict(j9.get('vals')); vals_p['x0']='2317'
    stp,jp=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals_p,'groups':j9.get('groups'),'memo':''})
    check('b475 PUT 응답 prev = 직전 저장', stp==200 and (jp.get('prev') or {}).get('data',{}).get('vals',{}).get('x0')=='2316' and jp['prev'].get('updatedKst'), (jp.get('prev') or {}).get('updatedKst'))
    stp2,jp2=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':vals_p,'groups':j9.get('groups'),'memo':''})
    check('b475 같은 값 재저장은 prev 유지', stp2==200 and (jp2.get('prev') or {}).get('data',{}).get('vals',{}).get('x0')=='2316')
    stp3,jp3=req(base+'/api/chal-sise', token=owner_tok)
    check('b475 GET prev', stp3==200 and (jp3.get('prev') or {}).get('data',{}).get('vals',{}).get('x0')=='2316' and jp3.get('vals',{}).get('x0')=='2317')
    bare=[g for g in (j9.get('groups') or []) if g.get('g') not in ('메포 · 전승권','전승권')]
    bare_vals={k:v for k,v in (j9.get('vals') or {}).items() if k not in ('x0','x1','x2')}
    st10,j10=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body={'date':j['date'],'vals':bare_vals,'groups':bare,'memo':''})
    check('옛 저장에도 맨 위 칸 복구', st10==200 and (j10.get('groups') or [{}])[0].get('g')=='메포 · 전승권' and j10.get('vals',{}).get('x1')=='53' and j10.get('vals',{}).get('x2')=='26' and j10.get('vals',{}).get('x0','MISSING')=='', {'g':(j10.get('groups') or [{}])[0].get('g'), 'x0':j10.get('vals',{}).get('x0'), 'x1':j10.get('vals',{}).get('x1'), 'x2':j10.get('vals',{}).get('x2')})
finally:
    proc.terminate()
    try: proc.wait(timeout=8)
    except Exception: proc.kill()
    log.close()

print('FAILS', fails)
sys.exit(1 if fails else 0)
