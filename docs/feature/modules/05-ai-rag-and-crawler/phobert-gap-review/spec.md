# PhoBERT gap review

## Objective
PhoBERT labels topic and emotion from post text only. Posts it cannot read, and confident mistakes, currently pass unchecked. Send them to the existing Codex CLI label check, and read the post image when the post has no usable text.

## Canonical actors
None directly. Internal trend pipeline (T0, T1, T2, label check). Creators and clients see better-labelled trends.

## Acceptance criteria
1. **No-text posts are not duplicates.** A post whose text is empty after T2 cleaning (no words left once URLs, HTML, hashtags, punctuation and emoji are removed) is never removed as a text duplicate in T0 or in run aggregation, and never counts as a KB6 cross-post signal in T1. URL dedup still applies.
2. **Confident topics are sampled.** A share of posts with a confident, non-`thời_sự` PhoBERT topic (setting `topic_check_sample_rate`, default 0.1) also has its topic checked. Sampling is deterministic per post ID, so retries pick the same posts.
3. **Posts PhoBERT could not label are checked.** Codex checks the topic when:
   - the topic has no softmax (Deploy fallback) or no topic at all (it assigns one);
   - the post has no usable text;
   - the cleaned text exceeds PhoBERT's 128-token input.
   Codex also checks or assigns the emotion of posts with no emotion or no usable text.
4. **Images for no-text posts.** For a post without usable text, the first attachment thumbnail (Facebook) or the cover (TikTok) is downloaded and sent to Codex with the post, which labels topic and emotion from the image plus any hashtags.
5. Adapter-known topics (seed industry, news topic) stay unchecked, as today.
6. Image-based corrections are not written to the PhoBERT retrain file (PhoBERT never sees the image).
7. Missing Codex, failed calls, invalid output or failed image download keep current labels and never stop the pipeline.

## Error handling and edge cases
- Image URL must be `https` on a known media CDN (`fbcdn.net`, `cdninstagram.com`, `tiktokcdn.com`, `tiktokcdn-us.com`); others are not fetched.
- Only `image/jpeg`, `image/png`, `image/webp` up to 5 MB; 10 s timeout; no redirects.
- Image download fails and the post has hashtags: sent as text only. No text and no image: not sent.
- At most 8 image posts per Codex call.

## Out of scope
Topics outside the 12 labels, non-Vietnamese text detection, OCR, video frames, Threads attachments, retraining PhoBERT, UI.

## Definition of done
Unit tests in `test.md` pass; existing label-check and pipeline tests still pass.
