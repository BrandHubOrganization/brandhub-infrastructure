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
print(result["StandardOutputContent"])
