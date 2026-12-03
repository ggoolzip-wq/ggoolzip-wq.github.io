# test_b462: PUT /api/chal-sise 저장 후 웹훅 HMAC 검증.
# b464: maple(기본·notifyTo maple)은 URL 1 + SECRET, cazlfls2 는 URL 2 + SECRET_2, skipNotify 는 발송 없음.
# 본문은 date·vals·groups·memo·ringNote·updated_kst 를 포함한다. 비소유자는 발송 없음.
import hashlib, hmac, json, os, socket, subprocess, sys, threading, time, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVER=os.path.join(ROOT,'server')
WRANGLER=os.environ.get('WRANGLER') or '/home/box/.npm/_npx/32026684e21afda6/node_modules/.bin/wrangler'
SECRET='test-secret-b462-please-verify-hmac'
SECRET2='test-secret-b464-dest2-please-verify'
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

def verify_sig(secret, body, header):
    if not header: return False, 'no header'
    parts={}
    for bit in header.split(','):
        if '=' in bit:
            k,v=bit.split('=',1)
            parts[k.strip()]=v.strip()
    t,v1=parts.get('t',''), parts.get('v1','')
    if not t or not v1: return False, header
    expect=hmac.new(secret.encode(), (t+'.'+body).encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(expect, v1), {'t':t,'v1':v1,'expect':expect}

received=[]
lock=threading.Lock()
class Hook(BaseHTTPRequestHandler):
    def do_POST(self):
        n=int(self.headers.get('Content-Length') or 0)
        body=self.rfile.read(n)
        rec={
            'path':self.path,
            'sig':self.headers.get('X-Chal-Sise-Signature'),
            'ctype':self.headers.get('Content-Type'),
            'body':body.decode(),
        }
        with lock:
            received.append(rec)
        self.send_response(200)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(b'{"ok":true}')
    def log_message(self, *a):
        pass

hook_port=free_port()
httpd=ThreadingHTTPServer(('127.0.0.1', hook_port), Hook)
th=threading.Thread(target=httpd.serve_forever, daemon=True)
th.start()

env=os.environ.copy()
env.pop('CLOUDFLARE_API_TOKEN', None)
env.pop('CLOUDFLARE_API_TOKEN_NEW', None)
env['WRANGLER_CACHE_DIR']='/tmp/wrcache'
env['ADMIN_USER']='owner-test-id'
devvars=os.path.join(SERVER,'.dev.vars')
open(devvars,'w').write(
    'ADMIN_USER=owner-test-id\n'
    'ALLOW_LOCALHOST=1\n'
    f'CHAL_SISE_WEBHOOK_SECRET={SECRET}\n'
    f'CHAL_SISE_WEBHOOK_URL=http://127.0.0.1:{hook_port}/hook\n'
    f'CHAL_SISE_WEBHOOK_SECRET_2={SECRET2}\n'
    f'CHAL_SISE_WEBHOOK_URL_2=http://127.0.0.1:{hook_port}/hook2\n'
)

def wrangler(*args):
    return subprocess.run([WRANGLER, *args], cwd=SERVER, env=env, capture_output=True, text=True)

r=wrangler('d1','execute','ggoolzip-sync','--local','--file=schema.sql')
check('local schema', r.returncode==0, r.stderr[-400:]+r.stdout[-200:])

PORT=free_port()
log=open('/tmp/chalapi_b462_wrangler.log','w')
proc=subprocess.Popen([WRANGLER,'dev','--local','--ip','127.0.0.1','--port',str(PORT)], cwd=SERVER, env=env, stdout=log, stderr=subprocess.STDOUT)
base=f'http://127.0.0.1:{PORT}'

def wait_hooks(n, timeout=6):
    t0=time.time()
    while time.time()-t0<timeout:
        with lock:
            if len(received)>=n:
                return list(received)
        time.sleep(0.15)
    with lock:
        return list(received)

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
        print(open('/tmp/chalapi_b462_wrangler.log').read()[-2000:])
        raise SystemExit(1)

    now=int(time.time()*1000)  # created_at 은 auth_epoch 보다 뒤여야 함. d1 execute 가 1초를 넘기면 now+1초 세션은 첫 요청의 epoch 정리에 지워진다.
    owner_tok='ownertoken_b462_abcdefghijklmnopqrstuv'
    other_tok='othertoken_b462_abcdefghijklmnopqrstuv'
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

    with lock: received.clear()
    st,j=req(base+'/api/chal-sise')
    check('no auth 401', st==401, (st,j))
    hooks=wait_hooks(1, timeout=1.2)
    check('no auth sends no webhook', hooks==[], hooks)

    with lock: received.clear()
    st,j=req(base+'/api/chal-sise', method='PUT', token=other_tok, body={'date':'x','vals':{},'groups':[{'g':'g','items':[{'n':'n','i':'','f':[{'id':'a1','l':'l'}]}]}]})
    check('other PUT 404', st==404, (st,j))
    hooks=wait_hooks(1, timeout=1.2)
    check('other account sends no webhook', hooks==[], hooks)

    st,j=req(base+'/api/chal-sise', token=owner_tok)
    check('owner GET 200', st==200 and j.get('vals',{}).get('a1')=='127', (st, {k:j.get(k) for k in ('date','updatedKst')}))
    if st!=200 or 'groups' not in j:
        raise SystemExit('owner GET unexpected: %s %s'%(st,j))
    groups=j['groups']; vals=dict(j['vals']); vals['a1']='128'
    body={'date':j['date'],'vals':vals,'groups':groups,'memo':'웹훅시험'}

    def saved_payload(h, secret, a1, memo):
        ok_sig, info=verify_sig(secret, h['body'], h['sig'])
        try: payload=json.loads(h['body'])
        except Exception: payload={}
        full=(payload.get('event')=='chal_sise_saved' and payload.get('date')==j['date']
              and bool(payload.get('updated_kst')) and payload.get('memo')==memo
              and isinstance(payload.get('vals'), dict) and payload['vals'].get('a1')==a1
              and isinstance(payload.get('groups'), list) and len(payload['groups'])>=1
              and payload.get('ringNote')=='렙당2+12% 에디')
        return ok_sig, full, payload, info

    with lock: received.clear()
    st2,j2=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body=body)
    check('owner PUT maple default notified', st2==200 and j2.get('notified') is True and j2.get('notifyTo')=='maple' and j2.get('vals',{}).get('a1')=='128', (st2, {k:j2.get(k) for k in ('notified','notifyTo','updatedKst','memo')} | {'a1':j2.get('vals',{}).get('a1')}))
    hooks=wait_hooks(1, timeout=6)
    check('maple default sent one webhook', len(hooks)==1 and hooks[0]['path']=='/hook', [(h['path'], h.get('sig')) for h in hooks])
    if hooks:
        ok_sig, full, payload, info=saved_payload(hooks[0], SECRET, '128', '웹훅시험')
        bad2,_=verify_sig(SECRET2, hooks[0]['body'], hooks[0]['sig'])
        check('maple signature HMAC-SHA256', ok_sig and not bad2, info)
        check('maple body has full price data', full, {k:payload.get(k) for k in ('event','date','updated_kst','memo','ringNote')} | {'a1':(payload.get('vals') or {}).get('a1'), 'groups':len(payload.get('groups') or [])})
        check('content-type json', (hooks[0].get('ctype') or '').startswith('application/json'), hooks[0].get('ctype'))

    with lock: received.clear()
    body_maple=dict(body); body_maple['vals']=dict(vals); body_maple['vals']['a1']='129'; body_maple['notifyTo']='maple'
    st_m,j_m=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body=body_maple)
    check('notifyTo maple notified', st_m==200 and j_m.get('notified') is True and j_m.get('notifyTo')=='maple', (st_m, j_m.get('notifyTo')))
    hooks=wait_hooks(1, timeout=6)
    check('notifyTo maple hits hook 1 only', len(hooks)==1 and hooks[0]['path']=='/hook', [h['path'] for h in hooks])
    if hooks:
        ok_sig, full, payload, info=saved_payload(hooks[0], SECRET, '129', '웹훅시험')
        check('notifyTo maple signed with secret 1 and full body', ok_sig and full, info)

    with lock: received.clear()
    body_2=dict(body); body_2['vals']=dict(vals); body_2['vals']['a1']='130'; body_2['memo']='두번째'; body_2['notifyTo']='cazlfls2'; body_2['ringNote']='렙당2+12% 에디'
    st_c,j_c=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body=body_2)
    check('notifyTo cazlfls2 notified', st_c==200 and j_c.get('notified') is True and j_c.get('notifyTo')=='cazlfls2' and j_c.get('vals',{}).get('a1')=='130', (st_c, j_c.get('notifyTo'), j_c.get('memo')))
    hooks=wait_hooks(1, timeout=6)
    check('cazlfls2 hits hook 2 only', len(hooks)==1 and hooks[0]['path']=='/hook2', [h['path'] for h in hooks])
    if hooks:
        ok_sig, full, payload, info=saved_payload(hooks[0], SECRET2, '130', '두번째')
        bad1,_=verify_sig(SECRET, hooks[0]['body'], hooks[0]['sig'])
        check('cazlfls2 signature uses secret 2', ok_sig and not bad1, info)
        check('cazlfls2 body has full price data', full and payload.get('vals',{}).get('a1')=='130' and payload.get('memo')=='두번째', {k:payload.get(k) for k in ('event','date','updated_kst','memo','ringNote')} | {'a1':(payload.get('vals') or {}).get('a1'), 'groups':len(payload.get('groups') or [])})

    with lock: received.clear()
    body_skip=dict(body); body_skip['vals']=dict(vals); body_skip['vals']['a1']='127'; body_skip['memo']=''; body_skip['skipNotify']=True; body_skip['notifyTo']='cazlfls2'
    st3,j3=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body=body_skip)
    check('skipNotify PUT notified false', st3==200 and j3.get('notified') is False and j3.get('notifyTo')=='' and j3.get('vals',{}).get('a1')=='127', (st3, j3.get('notified'), j3.get('notifyTo'), j3.get('vals',{}).get('a1')))
    hooks=wait_hooks(1, timeout=1.5)
    check('skipNotify sends no webhook', hooks==[], [h['path'] for h in hooks])
finally:
    proc.terminate()
    try: proc.wait(timeout=8)
    except Exception: proc.kill()
    log.close()
    try: httpd.shutdown()
    except Exception: pass

print('FAILS', fails)
sys.exit(1 if fails else 0)
