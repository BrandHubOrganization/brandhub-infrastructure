import json, pathlib, re, subprocess

def aws(*args):
    r = subprocess.run(["aws", *args, "--output", "json"], capture_output=True, text=True)
    if r.returncode:
        match = re.search(r"\(([A-Za-z0-9]+)\)", r.stderr)
        return {"failure": match[1] if match else "unknown"}
    return json.loads(r.stdout or "{}")

instance = "i-0a1d0f411449c4349"
script = pathlib.Path(__file__).with_suffix(".sh").read_text()
cmd = aws("ssm","send-command","--instance-ids",instance,"--document-name","AWS-RunShellScript",
          "--parameters",json.dumps({"commands":[script]}))
cid = cmd["Command"]["CommandId"]
opts = ["--command-id",cid,"--instance-id",instance]
aws("ssm","wait","command-executed",*opts)
result = aws("ssm","get-command-invocation",*opts)
if result.get("Status") != "Success":
    print(result.get("Status"),result.get("ResponseCode"),result.get("failure"),
          re.findall(r"audit-error-[\w-]+",result.get("StandardOutputContent","")),
          re.findall(r"SyntaxError|not found|permission denied|No such container|MongoServerError|TypeError|Invalid|unexpected|ReferenceError", result.get("StandardErrorContent",""))[:8])
    raise SystemExit("SSM failed "+cid)
bucket, rate, inventory = result["StandardOutputContent"].strip().splitlines()
if not re.fullmatch("[a-z0-9.-]+",bucket) or not rate.isdigit():
    raise SystemExit("Invalid metadata")
rows=json.loads(inventory)
print("Configured bucket",bucket,"Gateway matching lines",rate,"records",len(rows))
buckets = aws("s3api","list-buckets")
targets = {bucket}
for b in buckets.get("Buckets",[]):
    if re.fullmatch("brandhub[-a-z0-9.]*",b["Name"]) and re.search("media|repository|backup",b["Name"]):
        targets.add(b["Name"])
print("Bucket discovery", buckets.get("failure","ok"),sorted(targets))
for row in rows:
    key=row.pop("key",None)
    print(json.dumps(row))
    if not key or ".." in key or key.startswith("-"):
        continue
    for b in sorted(targets):
        params=["--bucket",b]
        head=aws("s3api","head-object",*params,"--key",key)
        versions=aws("s3api","list-object-versions",*params,"--prefix",key,"--max-items","50")
        print(b, "head",head.get("ContentLength",head.get("failure")),
              "versions",versions.get("failure",[v["Size"] for v in versions.get("Versions",[]) if v["Key"]==key]),
              "markers",len(versions.get("DeleteMarkers",[])))
