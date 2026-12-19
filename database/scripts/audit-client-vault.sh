set -eu
read_pg() {
  docker exec -i brandhub-postgres sh -ec 'PGOPTIONS="-c default_transaction_read_only=on -c statement_timeout=15000" exec psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
}
owner=$(read_pg <<'SQL'
SELECT id FROM users WHERE encode(sha256(convert_to(lower(email),'UTF8')),'hex')='57e7cddccd8787416d8d4ce4fc6e725e04b2bb08866aee09b8729f94c334d578';
SQL
)
test "$(echo "$owner" | wc -l)" -eq 1
echo "$owner" | grep -Eq '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' || exit 2
ledger() {
read_pg <<SQL
SELECT json_build_object('ledger',(SELECT json_build_object('used',used_bytes,'reserved',reserved_bytes,'verified',inventory_verified_at IS NOT NULL,'version',version) FROM client_vault_storage_usage WHERE user_id='$owner'),'activeReserved', (SELECT coalesce(sum(reserved_bytes),0) FROM agency_storage_reservations WHERE owner_user_id='$owner' AND state='RESERVED'),'releaseCount',(SELECT count(*) FROM client_vault_quota_releases WHERE owner_user_id='$owner'),'transferCount',(SELECT count(*) FROM repository_vault_migration_receipts WHERE owner_user_id='$owner'));
SQL
}
before=$(ledger)
echo "$before"
docker exec brandhub-business-service sh -ec 'test -n "$MONGODB_URI" && printf "%s\n%s\n" "$MONGODB_URI" "${MONGODB_DATABASE:-brandhub}"' |
docker run --rm -i --read-only --tmpfs /tmp:rw,noexec,nosuid,size=32m --cap-drop ALL --security-opt no-new-privileges --user 1000:1000 -e HOME=/tmp -e AUDIT_OWNER="$owner" --entrypoint mongosh mongo:7.0 --quiet --norc --nodb --eval "$(cat <<'JS'
try {
const [uri, database] = require('fs').readFileSync(0, 'utf8').trim().split('\n');
if (!uri || !database) throw Error();
const catalog = new Mongo(uri).getDB(database);
const owner = process.env.AUDIT_OWNER;
const files = catalog.materials.find({owner_user_id:owner},{status:1,file_size:1,scope_type:1,s3_key:1,storage_provider:1,quota_released_at:1}).limit(1001).toArray();
if(files.length>1000) throw Error('inventory limit');
const versions = catalog.material_versions.find({$or:[{owner_user_id:owner},{material_id:{$in:files.map(f=>f._id.toString())}}],object_deleted_at:null},{file_size:1,material_id:1,s3_key:1,storage_provider:1}).limit(1001).toArray();
if(versions.length>1000) throw Error('version limit');
const report = rows => {
 const sum=rows.reduce((n,r)=>r.file_size==null?n:n+BigInt(r.file_size.toString()),0n);
 return {count:rows.length,bytes:sum.toString(),missingSizes:rows.filter(r=>r.file_size==null).length,providers:[...new Set(rows.map(r=>r.storage_provider))],missingObjectKeys:rows.filter(r=>!r.s3_key).length};
};
const byState={};
for(const f of files){const k=[f.scope_type,f.status,f.quota_released_at?'released':'unreleased'].join('/');(byState[k]??=[]).push(f);}
print(JSON.stringify({inventory:Object.fromEntries(Object.entries(byState).map(([k,v])=>[k,report(v)])),versions:report(versions),legacy:catalog.materials.countDocuments({created_by:owner,visibility:'CLIENT',scope_type:{$ne:'CLIENT_VAULT'}})}));
if (!files.length) quit(3);
} catch (err) {
  print("Catalog read unavailable");
  quit(2);
}
JS
)" 2>/dev/null || { echo 'Catalog unavailable; verify runtime and Atlas target' >&2; exit 1; }
after=$(ledger)
test "$before" = "$after"
echo "$after"
