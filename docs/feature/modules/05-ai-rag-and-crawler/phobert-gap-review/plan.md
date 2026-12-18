# Plan — PhoBERT gap review

Repo: `brandhub-ai-service`. No DB or API change.

| Part | File | Change |
|---|---|---|
| Usable text | `app/services/pipeline/phrase_extraction.py` | `post_model_text(raw)`: the T2 cleaning (URL, HTML, hashtag strip + `model_text`). T2 uses it. |
| Dedup (AC1) | `steps/t0_ingestion_step.py` | `_text_hash` returns `""` when `post_model_text` is empty; T0 already skips falsy hashes. |
| | `steps/t1_bot_filter_step.py` | Skip posts with no usable text in KB6 grouping. |
| | `app/services/trend_post_identity.py` | No `text:` fingerprint for posts without usable text (they would all share one). |
| | `app/services/trend_run_store.py` | Run-aggregation dedup skips empty hash; `append_retrain` skips posts without usable text (AC6). |
| Sampling (AC2) | `app/core/config.py` | `topic_check_sample_rate` (0..1, default 0.1). |
| Long text (AC3) | `app/services/pipeline/phobert.py` | `over_max_len(texts)`: tokenizer length > 128; returns all False if the tokenizer is unavailable. |
| Selection + images (AC3–5,7) | `app/services/pipeline/label_check.py` | New selection rules; `"unknown"` marks a label to assign; image URL from `extra_metadata`; guarded download; image posts in separate chunks of 8 with `"image": n` rows; prompt explains both. |
| Codex images | `app/services/llm_service.py` | `generate_trend_review(..., images=())` passes images to `_codex_cli` (already supports `--image`). |

Data flow: T2 labels → LabelCheckStep picks posts → text chunks (≤50) and image chunks (≤8, images fetched in a thread) → Codex → validated corrections → retrain file (text posts only).

Cost: emotion review already sends every post (`emotion_check_all=true`), so the extra topic checks mostly add a field to rows already sent. New calls come only from image chunks.

Risks: CDN links expire (download fails → text-only or skipped); Codex image reading quality unmeasured.
