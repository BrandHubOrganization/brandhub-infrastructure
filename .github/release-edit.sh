#!/bin/bash
set -euo pipefail
name=brandhub-edit-video
target=brandhub/edit-video:ad-d5e9c88
base=$(docker inspect -f '{{.Config.Image}}' "$name")
if [[ $base == "$target" ]]; then echo ALREADY_RELEASED; exit 0; fi
[[ "$base" == */brandhub/edit-video:sha-74e2ef7-codex-202612220027 ]] || exit 12
label() { docker inspect -f "{{index .Config.Labels \"com.docker.compose.$1\"}}" "$name"; }
dir=$(label project.working_dir)
files=$(label project.config_files)
project=$(label project)
service=$(label service)
echo "Compose project=$project service=$service"
[[ -d "$dir" && -f "$files" && "$service" == edit-video && -n "$project" ]] || exit 13
cd "$dir"
d=$(mktemp -d)
trap 'rm -rf -- "$d"' EXIT
mkdir "$d/app"
for f in editor.py main.py; do docker cp "$name:/service/app/$f" "$d/app/$f"; done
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
printf 'FROM %s\nCOPY app/ /service/app/\n' "$base" > "$d/Dockerfile"
docker build -q --network=none -t "$target" "$d" > /dev/null
docker run --rm --network none --read-only "$target" python -c 'from app.main import app, provenance; from app import ad_motion; assert ad_motion.requested("[ad-hf]")'
echo IMAGE_OK
compose() { local img=$1; shift; EDIT_VIDEO_IMAGE="$img" EDIT_IMAGE="$img" docker compose -p "$project" -f "$files" "$@"; }
compose "$target" config --images | grep -Fxq "$target" || { echo IMAGE_PINNED; exit 15; }
compose "$target" config --format json | python3 -c '
import sys,json,subprocess
live=json.loads(subprocess.check_output(["docker","inspect","brandhub-edit-video"]))[0]
cfg=json.load(sys.stdin)
service=cfg["services"]["edit-video"]
old={v["Destination"]:v["Name"] for v in live["Mounts"] if v["Type"]=="volume"}
new={v["target"]:cfg["volumes"][v["source"]]["name"] for v in service["volumes"] if v["type"]=="volume"}
assert old==new and "/data" in old and "/home/worker/.codex" in old, "Volume mismatch"
assert service["read_only"] and service["container_name"]=="brandhub-edit-video"
print("MOUNTS_OK")'
docker exec "$name" python -c 'from app import jobs,config; import sys; sys.exit(17 if any((jobs.read(d.name) or {}).get("status") in ("QUEUED","RUNNING") for d in (config.DATA_DIR/"jobs").iterdir()) else 0)'
echo IDLE
up() { compose "$1" up -d --no-deps --no-build --pull never --wait --wait-timeout 100 "$service" && docker exec "$name" codex login status >/dev/null 2>&1; }
if ! up "$target"; then echo ROLLBACK; up "$base"; exit 18; fi
echo RELEASE_OK

