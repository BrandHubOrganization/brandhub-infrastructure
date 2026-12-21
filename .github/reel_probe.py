"""Run in the editing container. Never execute or print job contents."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


def audit_job(job_id):
    if not re.fullmatch("[0-9a-f]{32}", job_id):
        raise ValueError("Invalid edit ID")
    folder = Path(os.getenv("EDIT_DATA_DIR", "/data")) / "jobs" / job_id
    if folder.is_symlink():
        raise ValueError("Unexpected job symlink")
    output = folder / "output.mp4"
    state = json.loads((folder / "job.json").read_text())
    phase = state.get("status")
    print("EDIT_STATE", phase if phase in ("RUNNING","QUEUED","FAILED","NEEDS_INPUT","COMPLETED") else "UNKNOWN")
    error = str(state.get("error"))
    if re.fullmatch(r"EDIT_[A-Z_]{1,48}",error):
        print("EDIT_ERROR", error)
    for name in ("speech.json","layers/plan.json","ad.html","render-proof.json"):
        print(name, (folder / name).is_file())
    if phase in ("RUNNING","QUEUED"):
        print("ACTIVE_EDIT", len(list(folder.glob("*-stream.jsonl"))))
        return
    if not output.is_file() or output.is_symlink():
        raise RuntimeError("No retained output")
    with output.open("rb") as f:
        digest = hashlib.file_digest(f, "sha256").hexdigest()
        print("OUTPUT_SHA256", digest)
    proof = folder / "render-proof.json"
    if proof.is_file():
        record = json.loads(proof.read_text())
        assert record["sha256"] == digest and record["motion_checked"] is True
        assert record["renderer"] == "hyperframes" and record["animation"] == "gsap"
        print("VERIFIED_HF_GSAP", *[float(record[k]) for k in ("cards","duration","lufs","peak")])
    if phase != "COMPLETED":
        raise RuntimeError("Unfinished edit")
    meta = folder / "editor.json"
    provider = json.loads(meta.read_text()).get("provider") if meta.is_file() else None
    print("EDITOR", provider if provider in ("codex", "codex2", "claude") else "unknown")
    for log in folder.glob("codex*-stream.jsonl"):
        if log.is_symlink():
            continue
        successes = []
        diagnostics = []
        with log.open(errors="replace") as stream:
            for line in stream:
                event = json.loads(line).get("event") or {}
                item = event.get("item") or {}
                if event.get("type") == "item.completed" and item.get("type") == "command_execution":
                    cmd = item.get("command", "").lower()
                    if "hyperframes" in cmd:
                        evidence = re.findall(r"\b(?:render|browser|gsap|ffmpeg|lint|snapshot|help|version|cat|head|grep|rg|find|ls|readme|skill|docs|python|node)\b", cmd)
                        print("HF_CONTEXT", item.get("exit_code"), sorted(set(evidence)))
                    diagnostics.append(str(item.get("aggregated_output", "")).lower())
                if event.get("type") == "item.completed" and item.get("type") == "command_execution" and item.get("exit_code") == 0:
                    successes.append(item.get("command", "").lower())
        print("CODEX_SUCCESSFUL_COMMANDS", len(successes))
        print("DISK_ERRORS", sum("low disk space" in s or "no space left" in s for s in diagnostics))
        for tool in ("hyperframes", "gsap", "ffmpeg", "pillow", "moviepy"):
            print(tool, "command_mentions", sum(tool in cmd for cmd in successes))
        print("HF_RENDER_COMMANDS", sum(bool(re.search(r"\bhyperframes\s+render\b", cmd)) for cmd in successes))
    for suffix in ("html", "js", "py"):
        files = [p for p in folder.rglob("*." + suffix) if "node_modules" not in p.parts and not p.is_symlink() and p.is_file() and p.stat().st_size < 2000000]
        bodies = [p.read_text(errors="ignore").lower() for p in files]
        print(suffix, len(files), "gsap_calls", sum("gsap." in s for s in bodies),
              "hf_refs", sum("hyperframes" in s or "__timelines" in s for s in bodies),
              "hf_render", sum("hyperframes" in s and "render" in s for s in bodies),
              "pillow", sum("from pil" in s for s in bodies),
              "ffmpeg", sum("ffmpeg" in s for s in bodies))


def check_render():
    root = Path(os.getenv("EDIT_WORKSPACE", "/workspace/DemoVideo"))
    modules = root / "node_modules"
    # Chromium can briefly retain the empty working directory on Windows.
    # /tmp is a 1 GiB tmpfs in production, below the CLI preflight threshold.
    volume = os.getenv("EDIT_DATA_DIR", "/data") if os.name != "nt" else None
    with tempfile.TemporaryDirectory(dir=volume, prefix="hf-check-", ignore_cleanup_errors=os.name == "nt") as tmp:
        project = Path(tmp)
        shutil.copyfile(modules / "gsap/dist/gsap.min.js", project / "gsap.min.js")
        (project / "index.html").write_text("""<!doctype html><html><head>
<style>*{margin:0}body{background:black}#box{width:60px;height:80px;background:white}</style>
<script src="./gsap.min.js"></script></head><body>
<div data-composition-id="probe" data-start="0" data-duration="1" data-width="180" data-height="320">
<div id="box"></div></div>
<script>window.__timelines = {};
window.__timelines.probe = gsap.timeline({paused:true}).to("#box",{x:120,duration:1,ease:"none"});</script>
</body></html>""")
        out = project / "test.mp4"
        result = subprocess.run([str(modules / (".bin/hyperframes.cmd" if os.name == "nt" else ".bin/hyperframes")), "render", "--fps", "30", "--workers", "1", "-o", str(out)],
                                cwd=project, env=dict(os.environ, TMPDIR=tmp), stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, timeout=150)
        if result.returncode:
            print(result.stdout.decode(errors="replace")[-800:])
            raise RuntimeError("HyperFrames render failed")
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-xerror", "-i", str(out), "-vf", "scale=18:32", "-pix_fmt", "gray", "-f", "rawvideo", "-"], timeout=20)
        info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-of", "json", str(out)], timeout=10))["streams"][0]
        if (info["width"], info["height"]) != (180, 320) or abs(float(info["duration"]) - 1) > .05 or len(raw) != 30 * 576:
            raise RuntimeError("Wrong geometry, duration or frame count")
        def center(n):
            frame = raw[n * 576:(n + 1) * 576]
            white = [i % 18 for i, pixel in enumerate(frame) if pixel > 180]
            return sum(white) / max(1, len(white))
        positions = [center(i) for i in (2, 15, 27)]
        print("GSAP_X", positions)
        if min(positions[1] - positions[0], positions[2] - positions[1]) < 3:
            raise RuntimeError("GSAP motion missing")
        print("RENDER_OK", out.stat().st_size, "180x320 30 frames")


if __name__ == "__main__":
    if os.getenv("AUDIT_JOB"):
        audit_job(os.environ["AUDIT_JOB"])
    check_render()
