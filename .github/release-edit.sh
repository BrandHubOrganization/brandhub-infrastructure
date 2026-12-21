#!/bin/bash
set -euo pipefail
exec 2> >(sed -n 's/.*\(Error\|Exception\):.*/\1/p' >&1)
trap 'echo "FAILED_LINE $LINENO"' ERR
name=brandhub-edit-video
target=brandhub/edit-video:ad-d5e9c88
base=$(docker inspect -f '{{.Config.Image}}' "$name")
if [[ $base == "$target" ]]; then echo ALREADY_RELEASED; exit 0; fi
[[ "$base" == */brandhub/edit-video:sha-74e2ef7-codex-202612220027 ]] || exit 12
workdir=$(docker exec "$name" python -c 'import app;from pathlib import Path;print(Path(app.__file__).resolve().parent.parent)')
case "$workdir" in /service|/srv|/app) echo "Runtime: $workdir";; *) echo UNKNOWN_LAYOUT; exit 13;; esac
test "$(docker inspect -f '{{.Image}}' "$name")" = "$(docker image inspect -f '{{.Id}}' "$base")"
d=$(mktemp -d)
trap 'rm -rf -- "$d"' EXIT
mkdir "$d/app"
for f in editor.py main.py; do docker cp "$name:$workdir/app/$f" "$d/app/$f"; done
echo CHECK_COMPATIBILITY
python3 - "$d" <<'PY'
import sys,base64,json,pathlib,zlib
root=pathlib.Path(sys.argv[1])/'app'
data=json.loads(zlib.decompress(base64.b64decode('PACKAGE')))
for name in ('editor.py','main.py'):
    file=root/name
    s=file.read_text()
    for before,after in data[name]:
        if s.count(before)!=1:
            print('Incompatible edit module',name,'anchor',data[name].index([before,after]))
            sys.exit(16)
        s=s.replace(before,after)
    file.write_text(s)
(root/'ad_motion.py').write_text(data['ad_motion.py'])
PY
printf 'FROM %s\nCOPY app/ %s/app/\n' "$base" "$workdir" > "$d/Dockerfile"
docker build -q --network=none -t "$target" "$d" > /dev/null
docker run --rm --network none --read-only "$target" python -c 'from app.main import app, provenance; from app import ad_motion; assert ad_motion.requested("[ad-hf]")'
echo IMAGE_OK
python3 - "$name" "$target" <<'PY'
import json,sys,subprocess as sp,time,socket,http.client
name,target=sys.argv[1:]
def docker(*args):
    return sp.check_output(['docker',*args],stderr=sp.DEVNULL).decode().strip()
def inspect(ref):
    return json.loads(docker('inspect',ref))[0]
old=inspect(name)
host=old['HostConfig']
conf=old['Config'].copy()
assert not host['Privileged'] and not host['AutoRemove'] and not conf['Labels'].get('com.docker.compose.project')
assert len(old['NetworkSettings']['Networks'])==1
assert all(m['Type']!='volume' or m['Name'] in str(host['Binds'])+str(host.get('Mounts')) for m in old['Mounts'])
def mounts(obj):
    return sorted((m['Source'],m['Destination'],m['RW']) for m in obj['Mounts'])
assert any(d=='/data' for _,d,_ in mounts(old))
assert 'codex' in docker('exec',name,'codex','--version')
print('MOUNTS_OK')
conf.update(Image=target,HostConfig=host)
if conf['Hostname']==old['Id'][:12]:
    conf.pop('Hostname')
# Keep the same private runtime configuration in memory. Never print the environment.
conn=http.client.HTTPConnection('localhost',timeout=25)
conn.sock=socket.socket(socket.AF_UNIX,socket.SOCK_STREAM)
conn.sock.connect('/var/run/docker.sock')
backup=name+'-prior-d5e9c88'
candidate=name+'-candidate-d5e9c88'
assert not docker('ps','-aq','--filter','name=^/'+backup+'$')
conn.request('POST','/containers/create?name='+candidate,json.dumps(conf),{'Content-Type':'application/json'})
res=conn.getresponse()
print('CREATE',res.status)
assert res.status==201
cid=json.loads(res.read())['Id']
try:
    new=inspect(cid)
    assert mounts(new)==mounts(old) and new['Config']['Env']==old['Config']['Env']
    assert new['HostConfig']['PortBindings']==host['PortBindings']
    docker('exec',name,'python','-c','from app import jobs,config; assert not any((jobs.read(d.name) or {}).get("status") in ("QUEUED","RUNNING") for d in (config.DATA_DIR/"jobs").iterdir())')
    print('IDLE')
    docker('stop','-t','30',old['Id'])
    docker('rename',old['Id'],backup)
    docker('rename',cid,name)
    docker('start',cid)
    for _ in range(20):
        try:
            docker('exec',cid,'python','-c','import urllib.request,json;assert json.load(urllib.request.urlopen("http://127.0.0.1:8095/health",timeout=4))["status"]=="ok"; from app.main import provenance')
            docker('exec',cid,'codex','login','status')
            print('RELEASE_OK')
            break
        except sp.CalledProcessError:
            time.sleep(3)
    else:
        raise RuntimeError('health')
except BaseException as exc:
    print('ROLLBACK',type(exc).__name__)
    docker('rm','-f',cid)
    if inspect(old['Id'])['Name']!='/'+name:
        docker('rename',old['Id'],name)
    if not inspect(old['Id'])['State']['Running']:
        docker('start',old['Id'])
    sys.exit(22)
PY
