set -eu
docker exec brandhub-business-service sh -ec 'printf "%s\n" "${REPOSITORY_STORAGE_SYSTEMS3_BUCKET:-${AWS_S3_BUCKET:-${S3_BUCKET:-brandhub-media}}}"'
docker logs --since 2h --tail 30000 brandhub-api-gateway 2>&1 | awk '/RATE_LIMIT_EXCEEDED|[ =]429[ ,]/{n++} END {print n+0}'
docker exec brandhub-business-service sh -ec 'test -n "$MONGODB_URI" && printf "%s\n%s\n" "$MONGODB_URI" "${MONGODB_DATABASE:-brandhub}"' |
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
 const add=(r,type)=>list.push({name,id,type,key:r.s3_key,size:Number(r.file_size),provider:r.storage_provider});
 add(f,"current");
 for(const v of catalog.material_versions.find({material_id:id}).limit(6).toArray())add(v,"version");
 if(f.content_hash)for(const copy of catalog.materials.find({workspace_id,content_hash:f.content_hash,_id:{$ne:f._id}}).limit(5).toArray())add(copy,"sameHash");
 }
 }
}
print(JSON.stringify(list));
} catch(e){print("audit-error-"+e.name+"-"+e.code);quit(2)}
JS
)"
