# test_b462: PUT /api/chal-sise 저장 후 웹훅 HMAC 검증, 비소유자·skipNotify 는 발송 없음.
import hashlib, hmac, json, os, socket, subprocess, sys, threading, time, urllib.request, urllib.error
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SERVER=os.path.join(ROOT,'server')
WRANGLER=os.environ.get('WRANGLER') or '/home/box/.npm/_npx/32026684e21afda6/node_modules/.bin/wrangler'
SECRET='test-secret-b462-please-verify-hmac'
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

    now=int(time.time()*1000)
    owner_tok='ownertoken_b462_abcdefghijklmnopqrstuv'
    other_tok='othertoken_b462_abcdefghijklmnopqrstuv'
    sql=f"""
INSERT OR IGNORE INTO users (id,created_at,last_login) VALUES ('owner-test-id',{now},{now});
INSERT OR IGNORE INTO users (id,created_at,last_login) VALUES ('other-test-id',{now},{now});
INSERT OR REPLACE INTO sessions (token_hash,user_id,created_at,last_used,expires_at,label)
  VALUES ('{sha(owner_tok)}','owner-test-id',{now+1000},{now+1000},{now+86400*1000*30},'t');
INSERT OR REPLACE INTO sessions (token_hash,user_id,created_at,last_used,expires_at,label)
  VALUES ('{sha(other_tok)}','other-test-id',{now+1000},{now+1000},{now+86400*1000*30},'t');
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

    with lock: received.clear()
    st2,j2=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body=body)
    check('owner PUT notified true', st2==200 and j2.get('notified') is True and j2.get('vals',{}).get('a1')=='128', (st2, {k:j2.get(k) for k in ('notified','updatedKst','memo')} | {'a1':j2.get('vals',{}).get('a1')}))
    hooks=wait_hooks(1, timeout=6)
    check('owner PUT sent one webhook', len(hooks)==1, hooks)
    if hooks:
        h=hooks[0]
        ok_sig, info=verify_sig(SECRET, h['body'], h['sig'])
        check('signature HMAC-SHA256 valid', ok_sig, info)
        try: payload=json.loads(h['body'])
        except Exception: payload={}
        check('webhook body event/date', payload.get('event')=='chal_sise_saved' and payload.get('date')==j['date'] and 'updated_kst' in payload, payload)
        check('content-type json', (h.get('ctype') or '').startswith('application/json'), h.get('ctype'))

    with lock: received.clear()
    body_skip=dict(body); body_skip['vals']=dict(vals); body_skip['vals']['a1']='127'; body_skip['memo']=''; body_skip['skipNotify']=True
    st3,j3=req(base+'/api/chal-sise', method='PUT', token=owner_tok, body=body_skip)
    check('skipNotify PUT notified false', st3==200 and j3.get('notified') is False and j3.get('vals',{}).get('a1')=='127', (st3, j3.get('notified'), j3.get('vals',{}).get('a1')))
    hooks=wait_hooks(1, timeout=1.5)
    check('skipNotify sends no webhook', hooks==[], hooks)
finally:
    proc.terminate()
    try: proc.wait(timeout=8)
    except Exception: proc.kill()
    log.close()
    try: httpd.shutdown()
    except Exception: pass

print('FAILS', fails)
sys.exit(1 if fails else 0)
