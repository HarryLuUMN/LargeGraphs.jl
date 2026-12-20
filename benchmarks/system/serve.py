"""Local, serial work queue. Run inside the scratch directory, separate from the repo."""
import base64, hashlib, json, os, subprocess, sys, threading, time, traceback
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from pathlib import Path
ROOT=Path(__file__).resolve().parent
PORT=int(sys.argv[1])
lock=threading.Lock()
workers={}
def task():
    if not Path("queue.json").exists():return None
    jobs=json.loads(Path("queue.json").read_text())
    if not jobs:return None
    fn=Path(jobs[0]['run'])/'samples.jsonl'
    count=sum(1 for _ in fn.open()) if fn.exists() else 0
    return jobs[count] if count<len(jobs) else None
def worker(kind,msg):
    if kind not in workers:
        cmd=([sys.executable,'-u',str(ROOT/'widget.py')] if kind=='py' else
            [os.environ['JULIA'],'--startup-file=no','--project='+os.environ['MAKIE_PROJECT'],str(ROOT/'host.jl')])
        workers[kind]=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
    p=workers[kind]
    p.stdin.write(json.dumps(msg)+'\n');p.stdin.flush()
    while True:
        line=p.stdout.readline()
        if not line:raise RuntimeError('worker exited')
        if line.startswith('{'):return json.loads(line)
        print(line[:200])
class H(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory='public',**kw)
    def log_message(self,*args):pass
    def respond(self,data,typ='application/json',headers=None):
        if type(data)!=bytes:data=json.dumps(data).encode()
        self.send_response(200);self.send_header('Content-Type',typ)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        for k,v in (headers or {}).items():self.send_header(k,str(v))
        self.end_headers();self.wfile.write(data)
    def do_GET(self):
        if self.headers['Host']!='127.0.0.1:'+str(PORT):return self.send_error(403)
        if self.path=='/trial.html':
            page=Path('public/trial.html').read_text()
            for file in ('lg.js','trial.js'):
                digest=hashlib.sha256((Path('public')/file).read_bytes())
                integrity=base64.b64encode(digest.digest()).decode()
                page=page.replace(f'src="{file}"',f'src="{file}?v={digest.hexdigest()}" integrity="sha256-{integrity}"')
            return self.respond(page.encode(),'text/html; charset=utf-8')
        if self.path=='/next':
            with lock:return self.respond(task())
        return super().do_GET()
    def do_POST(self):
        if self.headers['Origin']!='http://127.0.0.1:'+str(PORT):return self.send_error(403)
        size=int(self.headers['Content-Length'])
        if size>32000000:return self.send_error(413)
        body=self.rfile.read(size)
        with lock:
            try:
                j=task()
                if not j:return self.send_error(409)
                if self.path=='/result':
                    row=json.loads(body)
                    if any(row[k]!=v for k,v in j.items()):return self.send_error(409)
                    path=Path(j['run']);path.mkdir(exist_ok=True)
                    if 'png' in row:
                        (path/('{track}-{method}-{n}.png'.format(**j))).write_bytes(base64.b64decode(row.pop('png')))
                    with (path/'samples.jsonl').open('a') as f:print(json.dumps(row),file=f)
                    print(j,row.get('invalid') or row.get('error') or row.get('first') or row.get('total'),flush=True)
                    return self.respond(True)
                if self.path=='/layout/'+str(j['n']) and j['track'] in ('pipeline','direct'):
                    assert body==Path('public/inputs/%s.ij'%j['n']).read_bytes()
                    Path('request.ij').write_bytes(body)
                    ans=worker('jl',j)
                    if 'error' in ans:raise ValueError(ans)
                    return self.respond(Path('positions.xy').read_bytes(),'application/octet-stream',{'Layout-ms':ans['layout']})
                if self.path=='/host' and j['track']=='host':
                    ans=worker('jl' if j['method'] in ('LargeGraphs','GraphMakie') else 'py',j)
                    if 'error' in ans:raise ValueError(ans)
                    return self.respond(Path('view.html').read_bytes(),'text/html',{'X-Stats':json.dumps(ans)})
                return self.send_error(404)
            except Exception as e:
                traceback.print_exc();self.send_error(500,str(e)[:160])
ThreadingHTTPServer(('127.0.0.1',PORT),H).serve_forever()
