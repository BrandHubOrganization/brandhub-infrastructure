Ã¯Â»Â¿- [x] General-content API explicitly uses content_llm_provider=codex_cli; legacy client hints cannot override it; existing Claude CLI fallback retained.
- [x] Package original copywriting/social/copywriting-hooks/tiktok-script sources and hashes; inject scoped writing excerpts into general/caption prompts for both CLI providers.
- [x] I2V defaults to 5 seconds only when omitted; preserve shared Veo default and explicit LTX requests. Regression coverage passes.
- [x] Runner Video API / Keys target selector maps Product20s, I2V and Edit_Video to the correct service env and restart; no real keys changed.
- [x] Verify backend: 1271 unit tests passed, 1 skipped; lint passed. Runner source/test parsing and dedicated settings + Light/Dark panel UI tests passed.
- [x] Owner canceled account-2 switch; removed CONTENT_CODEX_HOME from local environment and preserved current default credentials.
- [x] Reconcile concurrent provider refactor: content/caption Codex failures use Claude CLI, including JSON/quality validation, without Groq or paid Claude API fallback.
- [x] Focused current-provider regressions: 18 passed. Full post-merge suite and live service health results recorded in test.md.
- [x] AI restarted and /health UP. Real Codex caption and real Claude CLI fallback (simulated primary outage in separate process) both passed.
- [x] Final post-merge unit suite: 1340 passed, 1 skipped; changed-module lint passed; Runner settings/UI checks passed again.
