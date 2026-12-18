# Tests — PhoBERT gap review

| # | AC | Input | Expected |
|---|---|---|---|
| 1 | 1 | T0: three posts, different URLs, texts `""`, `"#fyp 😂"`, `""` | All three kept |
| 2 | 1 | T0: two posts, different URLs, same real text | Second removed (unchanged behaviour) |
| 3 | 1 | T1: two authors, empty texts | No trend signal |
| 4 | 1 | Run store: two stored posts, different IDs/URLs, empty text | Both loaded |
| 5 | 2 | Sample rate 1.0, confident topic | Topic sent. Rate 0.0: not sent |
| 6 | 2 | Same post ID twice | Same sampling decision |
| 7 | 3 | Topic without softmax (Deploy) | Topic sent |
| 8 | 3 | No topic and no emotion | Sent as `"unknown"`; Codex labels applied |
| 9 | 3 | `over_max_len` True for a post | Topic sent |
| 10 | 4 | No text, FB attachment thumbnail on `fbcdn.net` | Separate call with one image, row has `"image": 1`; labels applied |
| 11 | 4 | No text, image on a non-allowed host | Not fetched; post not sent (no text) |
| 12 | 4 | Hashtag-only text, image download fails | Sent text-only, no image |
| 13 | 5 | Seed topic, no text | Topic not sent |
| 14 | 6 | Image-labelled correction | Not in retrain file |
| 15 | 7 | Codex raises | Labels unchanged, pipeline continues |
| 16 | — | Existing `test_label_check.py`, pipeline smoke, noun phrases | Pass |
