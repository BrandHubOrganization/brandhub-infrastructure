set -eu
bucket=$(docker exec brandhub-business-service sh -ec 'printf "%s\n" "${REPOSITORY_STORAGE_SYSTEMS3_BUCKET:-${AWS_S3_BUCKET:-${S3_BUCKET:-brandhub-media}}}"')
docker logs --since 2h --tail 30000 brandhub-api-gateway 2>&1 | awk '/RATE_LIMIT_EXCEEDED|[ =]429[ ,]/{n++} END {print n+0}'
rows=$(docker exec brandhub-business-service sh -ec 'test -n "$MONGODB_URI" && printf "%s\n%s\n" "$MONGODB_URI" "${MONGODB_DATABASE:-brandhub}"' |
docker run --rm -i --read-only --tmpfs /tmp:rw,noexec,nosuid,size=32m --cap-drop ALL --security-opt no-new-privileges --user 1000:1000 -e HOME=/tmp --entrypoint mongosh mongo:7.0 --quiet --norc --nodb --eval "$(cat <<'JS'
try {
const [uri, database] = require('fs').readFileSync(0, 'utf8').trim().split('\n');
if (!uri || !database) throw Error();
const catalog = new Mongo(uri).getDB(database);
const list=[];
for (const [workspace_id,names] of [
 ["0fadf9bd-5a73-4ec0-9729-efe5767f3684",["fpt_water_scene1.mp4","fpt_water_scene2.mp4","fpt_water_scene3.mp4"]],
 ["b47477c4-13ad-44ff-8c49-f73f1837461b",["fptu-workshop-4x5.webp"]]
]){
 for(const name of names){
 const files=catalog.materials.find({workspace_id,$or:[{name},{original_name:name}]}).limit(6).toArray();
 for(const f of files){
 const id=String(f._id);
 const add=(r,type)=>list.push({name,id:String(r._id),type,key:r.s3_key,size:Number(r.file_size),ws:workspace_id,state:r.status,deleted:!!r.deleted_at});
 add(f,"current");
 for(const v of catalog.material_versions.find({material_id:id}).limit(6).toArray())add(v,"version");
 if(f.content_hash)for(const copy of catalog.materials.find({workspace_id,content_hash:f.content_hash,_id:{$ne:f._id}}).limit(5).toArray())add(copy,"sameHash");
 }
 }
}
print(JSON.stringify(list));
} catch(e){print("audit-error-"+e.name+"-"+e.code);quit(2)}
JS
)")
printf '%s' "$rows" | python3 -c '
import sys,json,subprocess,shutil,re,os
rows=json.load(sys.stdin)
bucket=sys.argv[1]
def call(*args):
    r=subprocess.run(["aws","s3api",*args,"--output","json","--region","ap-southeast-2"],capture_output=True,text=True,env=dict(os.environ,AWS_MAX_ATTEMPTS="1"))
    if r.returncode:
        m=re.search(r"\(([A-Za-z0-9]+)\)",r.stderr)
        return {"error":m[1] if m else "unknown"}
    return json.loads(r.stdout)
keys=[]
prefixes=set()
print("CLI",bool(shutil.which("aws")))
for row in rows:
    k=row.pop("key",None)
    if row["type"]=="sameHash" or not k: continue
    ws=row.pop("ws")
    if ws+"/" in k:
        prefixes.add(k.split(ws+"/",1)[0]+ws+"/")
    if k not in keys: keys.append(k)
    print(json.dumps(row),"keyGroup",keys.index(k))
if shutil.which("aws"):
    print("Scoped prefixes",len(prefixes))
    for prefix in sorted(prefixes):
        if prefix.startswith("-") or ".." in prefix: continue
        result=call("list-objects-v2","--bucket",bucket,"--prefix",prefix,"--max-items","3000")
        objects=result.get("Contents",[])
        print("Object count",len(objects),result.get("error"),"partial",bool(result.get("NextToken")))
        for o in objects:
            key=o["Key"]
            if o["Size"] in (210208,262152,210608,4616) or re.search("fpt_water_scene|fptu-workshop-4x5",key,re.I):
                import hashlib
                print("Candidate",hashlib.sha256(key.encode()).hexdigest()[:16],o["Size"])
    for i,k in enumerate(keys):
        if k.startswith("-") or ".." in k: continue
        for b in [bucket,"brandhub-media-134875421878"]:
            h=call("head-object","--bucket",b,"--key",k)
            v=call("list-object-versions","--bucket",b,"--prefix",k,"--max-items","20")
            print(i,b,"head",h.get("ContentLength",h.get("error")),"versions",v.get("error",[a["Size"] for a in v.get("Versions",[]) if a["Key"]==k]),"markers",len(v.get("DeleteMarkers",[])))
' "$bucket"
