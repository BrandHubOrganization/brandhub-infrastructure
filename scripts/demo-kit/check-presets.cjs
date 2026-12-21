const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "brandhub-demo-extension");
require(path.join(root, "shared/demoPresets.js"));
const { VERSION, TEXTS, DEFAULT_IDS } = globalThis.__BH_DEMO_PRESETS__;
const manifest = require(path.join(root, "manifest.json"));
const keys = new Set(["caption_v1_clean", "caption_v2_full", "client_reject_note", "video_caption_clean"]);
for (const file of fs.readdirSync(root, { recursive: true })) {
  if (!file.endsWith(".js")) continue;
  const source = fs.readFileSync(path.join(root, file), "utf8");
  for (const match of source.matchAll(/\btexts\.(\w+)/g)) keys.add(match[1]);
}
const missing = [...keys].filter(k => !String(TEXTS[k] ?? "").trim());
for (const id of ["workspace_id", "task_id", "post_id", "solo_task_id"]) {
  if (!DEFAULT_IDS[id]) missing.push(id);
}
if (manifest.version !== VERSION || missing.length) throw Error("Check demo version and presets " + missing.join(", "));
console.log("Kit", VERSION, keys.size, "local presets OK");
