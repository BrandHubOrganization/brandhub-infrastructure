import json,sys,hashlib,os,urllib.request,uuid
from pathlib import Path
from app import config,jobs
source,expected,hashes,instruction=INPUT
def digest(p):
    with p.open("rb") as f:
        return hashlib.file_digest(f,"sha256").hexdigest()
folder=jobs.job_dir(source)
job=jobs.read(source)
assert job and job['status']=='COMPLETED' and job.get('owner')
assert digest(folder/'output.mp4')==expected
clips={digest(p):p for p in (folder/'clip-nguon').iterdir() if p.is_file() and not p.is_symlink()}
assert len(clips)==3 and set(clips)==set(hashes)
print("SOURCE_OK",len(clips))
root=config.DATA_DIR/"jobs"
for p in root.iterdir():
    req=p/'YEU_CAU.md'
    if req.is_file() and req.read_text()==instruction and (jobs.read(p.name) or {}).get("owner")==job["owner"]:
        print("EXISTING",p.name,jobs.read(p.name)['status'])
        sys.exit(0)
boundary=uuid.uuid4().hex
data=bytearray()
def part(name,content):
    data.extend(('--'+boundary+'\r\nContent-Disposition: form-data; name="'+name+'"\r\n\r\n').encode()+content+b'\r\n')
part('instruction',instruction.encode())
for i,h in enumerate(hashes):
    part('files"; filename="scene-'+str(i+1)+clips[h].suffix,clips[h].read_bytes())
data.extend(('--'+boundary+'--\r\n').encode())
r=urllib.request.Request('http://127.0.0.1:8095/v1/edits',data=bytes(data),headers={'X-API-Key':config.API_KEY,'X-User-Id':job['owner'],'Content-Type':'multipart/form-data; boundary='+boundary})
with urllib.request.urlopen(r,timeout=90) as response:
    new=json.load(response)['id']
assert new!=source and jobs.read(new)['owner']==job['owner']
print('NEW_EDIT',new)

