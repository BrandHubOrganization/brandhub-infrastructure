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
profiles=$(read_pg <<SQL
SELECT coalesce(json_agg(id),'[]') FROM client_profiles WHERE user_id='$owner';
SQL
)
inventory=$(
docker exec brandhub-business-service sh -ec 'test -n "$MONGODB_URI" && printf "%s\n%s\n" "$MONGODB_URI" "${MONGODB_DATABASE:-brandhub}"' |
docker run --rm -i --read-only --tmpfs /tmp:rw,noexec,nosuid,size=32m --cap-drop ALL --security-opt no-new-privileges --user 1000:1000 -e HOME=/tmp -e REPAIR="${REPAIR:-no}" -e PROFILES="$profiles" -e AUDIT_OWNER="$owner" --entrypoint mongosh mongo:7.0 --quiet --norc --nodb --eval "$(cat <<'JS'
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
const profiles = JSON.parse(process.env.PROFILES);
const legacy = catalog.materials.find({created_by:owner,visibility:'CLIENT',scope_type:{$ne:'CLIENT_VAULT'}},
  {scope_type:1,status:1,storage_provider:1,client_profile_id:1,workspace_id:1,s3_key:1,file_size:1,owner_user_id:1}).limit(1001).toArray();
const keys = new Set(files.map(f=>f.s3_key));
const groups = {};
for (const row of legacy) {
  const group = [row.scope_type || 'unset',row.status,row.storage_provider,
    profiles.includes(row.client_profile_id)?'linked':row.client_profile_id?'different':'none',
    row.workspace_id?'workspace':'noWorkspace',row.owner_user_id?'owned':'unowned'].join('/');
  (groups[group]??=[]).push(row);
}
const summarize = groups => Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,report(v)]));
const overlap = legacy.filter(row=>keys.has(row.s3_key)).length;
print(JSON.stringify({inventory:summarize(byState),versions:report(versions),legacy:summarize(groups),overlap,distinctKeys:keys.size}));
const ids = rows => rows.map(row=>row._id.toString()).join(',');
print(ids(files));
print(ids(legacy));
if (process.env.REPAIR === 'yes') {
  const personal = byState['CLIENT_VAULT/READY/unreleased'] || [];
  const workspace = groups['WORKSPACE/READY/SYSTEM_S3/linked/workspace/unowned'] || [];
  if (files.length !== 4 || personal.length !== 4 || keys.size !== 4 ||
      files.some(f=>!f.s3_key || f.storage_provider !== 'SYSTEM_S3') ||
      files.map(f=>Number(f.file_size)).sort((a,b)=>a-b).join(',') !== '121206,189404,216408,226095' ||
      legacy.length !== 11 || workspace.length !== 11 || report(workspace).bytes !== '2294564' ||
      overlap || versions.length) quit(4);
}
if (!files.length) quit(3);
} catch (err) {
  print("Catalog read unavailable");
  quit(2);
}
JS
)" 2>/dev/null || { echo 'Catalog unavailable; verify runtime and Atlas target' >&2; exit 1; }
)
echo "$inventory" | head -n 1
vault_ids=$(echo "$inventory" | sed -n '2p')
legacy_ids=$(echo "$inventory" | sed -n '3p')
for ids in "$vault_ids" "$legacy_ids"; do
  case "$ids" in *[!a-zA-Z0-9,_:-]*|'') exit 4;; esac
  read_pg <<SQL
SELECT json_build_object('agencyEntries',count(*) FILTER (WHERE owner_user_id IS NULL),
  'agencyBytes',coalesce(sum(used_delta) FILTER (WHERE owner_user_id IS NULL),0),
  'ownerEntries',count(*) FILTER (WHERE owner_user_id IS NOT NULL))
FROM storage_usage_entries WHERE material_id=ANY(string_to_array('$ids',','));
SQL
done
after=$(ledger)
test "$before" = "$after"
echo "$after"

if [ "${REPAIR:-no}" = yes ]; then
  test "$(date -u +%F)" = 2026-12-19
  docker exec -i brandhub-postgres sh -ec 'psql -XAtq -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' <<SQL
BEGIN ISOLATION LEVEL SERIALIZABLE;
SET LOCAL lock_timeout='3s';
SET LOCAL statement_timeout='10s';
SELECT 1 FROM users WHERE id='$owner' FOR UPDATE;
INSERT INTO client_vault_storage_usage(user_id, used_bytes, reserved_bytes, version, inventory_verified_at, updated_at)
SELECT '$owner',753113,0,1,now(),now()
WHERE NOT EXISTS (SELECT 1 FROM agency_storage_reservations WHERE (owner_user_id='$owner' AND state='RESERVED') OR material_id=ANY(string_to_array('$vault_ids',',')))
AND NOT EXISTS (SELECT 1 FROM storage_usage_entries WHERE material_id=ANY(string_to_array('$vault_ids',',')))
AND NOT EXISTS (SELECT 1 FROM client_vault_quota_releases WHERE owner_user_id='$owner')
AND NOT EXISTS (SELECT 1 FROM repository_vault_migration_receipts WHERE owner_user_id='$owner')
ON CONFLICT (user_id) DO NOTHING
RETURNING 'inserted', used_bytes,reserved_bytes;
COMMIT;
SQL
  ledger
fi
