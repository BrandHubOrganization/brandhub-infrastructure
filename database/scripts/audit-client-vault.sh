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
docker exec -i -e AUDIT_OWNER="$owner" brandhub-db-backup python -B - <<'PY'
import json
import os
import subprocess
from urllib.parse import urlsplit

owner = os.environ["AUDIT_OWNER"]
uri = os.environ.get("MONGO_URI")
if not uri:
    raise SystemExit("Atlas connection unavailable")
database = urlsplit(uri).path.strip("/") or "brandhub"
if database == "admin":
    raise SystemExit("Application database must be verified")

def read_rows(collection, query, fields):
    result = subprocess.run(
        ["mongoexport", "--config=/dev/stdin", "--db", database, "--collection", collection,
         "--query", json.dumps(query), "--fields", fields, "--limit", "1001", "--quiet"],
        input=json.dumps({"uri": uri}), capture_output=True, text=True, timeout=20)
    if result.returncode:
        raise SystemExit("Atlas read failed for " + collection)
    rows = [json.loads(line) for line in result.stdout.splitlines() if line]
    if len(rows) > 1000:
        raise SystemExit("Inventory limit exceeded")
    return rows

files = read_rows("materials", {"owner_user_id": owner}, "_id,status,file_size,scope_type,quota_released_at")
ids = [row["_id"] for row in files]
ids.extend(item["$oid"] for item in list(ids) if isinstance(item, dict) and "$oid" in item)
versions = read_rows("material_versions", {"object_deleted_at": None,
    "$or": [{"owner_user_id": owner}, {"material_id": {"$in": ids}}]}, "file_size")
legacy = read_rows("materials", {"created_by": owner, "visibility": "CLIENT",
    "scope_type": {"$ne": "CLIENT_VAULT"}}, "_id")
def totals(rows):
    sizes = [row["file_size"] for row in rows if isinstance(row.get("file_size"), int) and row["file_size"] >= 0]
    return {"count":len(rows), "bytes":sum(sizes), "invalid":len(rows)-len(sizes)}

ready = [row for row in files if row.get("scope_type") == "CLIENT_VAULT"
         and row.get("status") == "READY" and not row.get("quota_released_at")]
print(json.dumps({"ready": totals(ready), "other":len(files)-len(ready),
                  "versions":totals(versions), "legacy":len(legacy)}))
if not ready:
    raise SystemExit("No active files, verify database target")
PY
after=$(ledger)
test "$before" = "$after"
echo "$after"

