# Task: AI legal guard

## Đợt này

- [x] Đối chiếu sheet pháp lý với code (spec.md mục 1)
- [x] `ai_guard.py`: luật cứng + classifier + GUARD_RULES + MARK
- [x] Worker dựng video: chặn input, nối rule vào prompt, đóng dấu metadata AI
- [x] Test: `tests/unit/services/test_ai_guard.py`, 2 test mới trong `tests/server_video_edit/test_claude_code.py`

## Đợt 2 (2026-12-15)

- [x] `guard_input` dùng chung + `cli_env` + `guard_args` trong `ai_guard.py`
- [x] Gắn guard vào content, caption, flow ảnh, FreeVideo, studio, Wan
- [x] Khóa quyền đọc của Claude CLI (thư mục tạm, `dontAsk`), lọc env cho Claude/Codex/agy
- [x] Sửa `SECRET_DENY` dựng video sang `//**/`
- [x] Test đơn vị + chạy thật guard trên endpoint

## Việc tiếp theo (chưa làm, cần duyệt)

| Ưu tiên | Việc | Mục sheet |
|---|---|---|
| Cao | Lọc PII ở T0 trước Chroma/Neo4j; bỏ hoặc giới hạn node `Entity:Person` (chỉ KOL công khai) | R2 |
| Cao | Publisher gửi cờ AI theo từng nền tảng (nơi có hỗ trợ) + tự thêm câu "Nội dung có sử dụng AI" khi `aiGenerated` | C2 |
| Cao | Consent: lưu bản đồng ý theo người/asset, chặn tạo avatar/ghép mặt khi chưa có | C3 |
| Cao | Guard cho Veo và product video; đóng dấu metadata cho mọi ảnh/video AI | C1, C4 |
| Cao | Audit log cho tạo prompt, duyệt, đăng; API gỡ bài trên nền tảng (kill-switch) | C5 |
| Trung bình | `SoloVideoPublishService` bắt buộc CLIENT_APPROVED (hoặc ghi rõ ngoại lệ) | C4 |
| Trung bình | Delay crawl bình luận về tối thiểu 1 s | R3 |
| Trung bình | Không lưu nguyên văn bài crawl trong Chroma (lưu tóm tắt/feature) hoặc ghi rõ cơ sở pháp lý | R1 |
| Thấp | Ký C2PA (c2patool + chứng thư) thay cho metadata thường | C1 |
| Thấp | Web: câu thông báo riêng cho `INPUT_POLICY_BLOCKED` | — |
