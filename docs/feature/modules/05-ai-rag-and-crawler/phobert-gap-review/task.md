# Tasks — PhoBERT gap review

- [x] T1 `post_model_text` in `phrase_extraction.py`; T2 uses it (plan: Usable text)
- [x] T2 T0 `_text_hash` empty for no usable text; T1 KB6 skip; run-store dedup skip (plan: Dedup)
- [x] T3 `topic_check_sample_rate` setting + deterministic sampler (plan: Sampling)
- [x] T4 `phobert.over_max_len` (plan: Long text)
- [x] T5 Label-check selection: no softmax / no topic / no emotion / no text / long / sampled (plan: Selection)
- [x] T6 Image URL, guarded download, image chunks, prompt, `generate_trend_review(images=)` (plan: Selection + images, Codex images)
- [x] T7 `append_retrain` skips posts without usable text (plan: Dedup row 3)
- [x] T8 Unit tests from `test.md`; run existing label-check and pipeline tests
