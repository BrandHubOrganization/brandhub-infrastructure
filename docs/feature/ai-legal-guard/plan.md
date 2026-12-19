# Plan: AI legal guard

- `brandhub-ai-service/app/services/ai_guard.py` (mới): `check_input(text, moderate=moderate_text) -> GuardResult`, `GUARD_RULES`, `MARK`.
  - Luật cứng: regex trên chữ thường đã bỏ dấu (`đ` → `d`), không gọi mạng.
  - Classifier: dùng lại `text_moderation_service.moderate_text`; chỉ `BLOCKED` mới chặn.
- `app/services/server_video_edit/claude_code.py`:
  - `plan_with_claude_code`: gọi `check_input` ngay sau `ready()`; `BLOCKED` → `WorkerError('INPUT_POLICY_BLOCKED:<codes>')`. `service.py` đã lấy phần trước dấu `:` làm `error_code`.
  - `prompt()`: chèn `GUARD_RULES` trước phần KET_QUA.json.
  - `mark_ai(output, runner)`: `ffmpeg -c copy -metadata comment=MARK -movflags +use_metadata_tags`, đổi tên an toàn, file cờ `.ai-marked` để không đóng dấu lại khi resume.
- Không đổi contract BE/web. Web hiện hiện lỗi chung cho `INPUT_POLICY_BLOCKED`; thêm câu thông báo riêng là việc tiếp theo.

## Đợt 2 (2026-12-15)

- `ai_guard.py`:
  - `cli_env(keep=())`: env bỏ biến giống secret.
  - `guard_args(exe, model, tag)`: lệnh Claude phân loại không tool, dùng chung với `claude_code.claude_guard`.
  - `InputBlocked` (400) và `GuardUnavailable` (503) kế thừa `HTTPException`, nên endpoint và luồng SSE studio có sẵn xử lý.
  - `guard_input(*parts, run=subprocess.run)`.
  - `GUARD_SYSTEM` đổi thành cổng chung cho dịch vụ nội dung marketing (caption, bài đăng, ảnh, video).
- `config.py`: `ai_guard_model: str = "haiku"`.
- `llm_service._claude_cli`: chạy trong thư mục tạm, `dontAsk`, bỏ `--allowedTools Read`, env `cli_env`. `_codex_cli`: env `cli_env`.
- `freevideo_planner._plan_claude`, `ltx_director.claude_cli`: thư mục tạm, `dontAsk`, `--add-dir`, env `cli_env`.
- `agy_provider`: cwd thư mục tạm có bản sao `.agents`, env `cli_env`.
- Endpoint: gọi `guard_input` trước khi gọi model (luồng async dùng threadpool).
- `claude_code.SECRET_DENY`: `//**/...`.
