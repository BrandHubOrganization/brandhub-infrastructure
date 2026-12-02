# DA-D12-03 — [R3 §3.1.5] ERD Entity Descriptions (Current Sync)

> Navigation: [← Knowledge Base Hub](../../index.md) · [← Database Hub](../README.md) · [Database Strategy](./database-strategy.md)
>
> **STATUS: ACTIVE / SYNCED** — Đồng bộ trực tiếp từ codebase `brandhub-business-service` (`@Entity` + SQL repositories + `@Document` + Mongo stores), `brandhub-ai-service` (`Motor` Mongo journals), `database/init/init-postgres-v2.sql`, và `database/init/init-mongo.js`.
> **Owner:** Trung | **Updated:** 2026-12-01
> **Source ERD:** `brandhub-erd.puml` · `brandhub-dbml.dbml` · [Interactive Schema Diagram](/view?file=database/schema/brandhub-schema-diagram.html)

---

## 1. Tổng quan số lượng Entity

Hệ thống BrandHub hiện tại gồm **160 entities** trong PostgreSQL & MongoDB (cộng thêm Redis cache, ChromaDB vector collections, Neo4j graph):
- **PostgreSQL: 101 tables** (**100** domain/application tables + **1** infrastructure migration table `brandhub_schema_migrations`)
  - Trong đó có **36** JPA `@Entity` tables và **65** SQL/JDBC tables.
- **MongoDB: 59 collections** (**58** domain/application collections + **1** seed marker `seed_runs`; bao gồm 4 collection V1/seed-compat `users`, `workspaces`, `workspace_members`, `clients`)
  - Trong đó có **33** Spring Data `@Document` classes (`brandhub-business-service`) và **26** `MongoTemplate` / Python `Motor` / schema-managed collections (`21` bên `business-service`/`publisher-service` + `5` AI video execution/memory journals bên `ai-service`).

---

## 2. PostgreSQL Entities (101 tables)

### 2.1 Identity & Auth (5 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 1 | `users` | `@Entity User` | Core user account: credentials, profile, status. Anchor cho mọi identity FK. |
| 2 | `user_oauth_providers` | `@Entity UserOAuthProvider` | Liên kết user với OAuth identity ngoài (Google, Facebook; unique `(user_id, provider)`). |
| 3 | `user_refresh_tokens` | `@Entity UserRefreshToken` | Refresh token active theo device/session. |
| 4 | `user_system_roles` | `@Entity UserSystemRole` | Role hệ thống (`ADMIN`/`USER`), tách biệt khỏi role theo Workspace. |
| 5 | `account_activation_tokens` | SQL | Token kích hoạt tài khoản một lần (`Admin` tạo user / invite). |

### 2.2 Organization: Agency, Studio, Workspace & Client (8 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 6 | `agencies` | `@Entity Agency` | Công ty truyền thông hoặc Personal Studio (`company_type`: `AGENCY` \| `PERSONAL`), anchor của toàn bộ chain. Mỗi Agency có 1 `owner_id`. |
| 7 | `agency_members` | `@Entity AgencyMember` | Junction User↔Agency (quyền vận hành chi tiết nằm ở `workspace_members`). |
| 8 | `agency_invitations` | `@Entity AgencyInvitation` | Lời mời gia nhập Agency. |
| 9 | `client_profiles` | `@Entity ClientProfile` | Profile riêng của `Client` (kèm `brand_dna` JSONB cho AI trend-fit & caption), tái sử dụng xuyên nhiều Agency/Workspace. |
| 10 | `workspaces` | `@Entity Workspace` | Không gian làm việc thuộc 1 `agency_id` (FK thật), phục vụ `Client` hoặc chế độ `PERSONAL`. |
| 11 | `workspace_members` | `@Entity WorkspaceMember` | Role theo Workspace (`MANAGER`/`CREATOR`/`CLIENT`; `Owner` suy ra từ `agencies.owner_id`), liên kết `client_profiles` khi `role = CLIENT`. |
| 12 | `workspace_invitations` | `@Entity WorkspaceInvitation` | Lời mời vào Workspace. |
| 13 | `workspace_templates` | `@Entity WorkspaceTemplate` | Lưu cấu hình Workspace để tái sử dụng khi tạo Workspace mới. |

### 2.3 Commerce: Media Package & Campaign (8 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 14 | `media_packages` | `@Entity MediaPackage` | Gói mẫu (`Admin`) hoặc gói custom theo `custom_workspace_id`, hỗ trợ `share_token`/`share_enabled` cho `Guest`. |
| 15 | `workspace_media_packages` | `@Entity WorkspaceMediaPackage` | Package đã áp dụng + đàm phán 2 bên (`approved_by_agency_at`, `approved_by_client_at`), hỗ trợ `manager_led` & `preparation_status`. |
| 16 | `package_negotiation_events` | `@Entity PackageNegotiationEvent` | Lịch sử đàm phán package (`BASELINE`, `REQUEST_CHANGE`, `COUNTER_OFFER`, `MANAGER_SAVE`). |
| 17 | `media_campaigns` | `@Entity MediaCampaign` | Kế hoạch thực thi chi tiết sinh từ `workspace_media_packages` đã approve (kèm `strategy_detail`, `brand_guideline`, `timeline` JSONB). |
| 18 | `campaign_versions` | `@Entity CampaignVersion` | Snapshot version của kế hoạch chiến dịch (`content_version`). |
| 19 | `campaign_review_events` | `@Entity CampaignReviewEvent` | Lịch sử duyệt/phản hồi chiến dịch (`AGENCY` / `CLIENT`). |
| 20 | `campaign_deployments` | `@Entity CampaignDeployment` | Theo dõi triển khai campaign work items thành `tasks` trong MongoDB. |
| 21 | `content_request_completion_jobs` | SQL | Outbox durable đồng bộ hoàn thành Content Request khi campaign hoàn tất. |

### 2.4 Collaborators, Hashtags & Workspace Post Templates (4 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 22 | `third_party_collaborators` | `@Entity ThirdPartyCollaborator` | Danh bạ đối tác truyền thông ngoài (`NEWSPAPER`/`BANNER`/`TV`/`KOL`/`OTHER`) cấp Agency. |
| 23 | `campaign_collaborators` | `@Entity CampaignCollaborator` | Liên kết N-N giữa `media_campaigns` và `third_party_collaborators` kèm trạng thái hợp tác. |
| 24 | `workspace_hashtags` | `@Entity Hashtag` | Kho hashtag và metadata trend JSON theo Workspace. |
| 25 | `workspace_post_templates` | `@Entity PostTemplate` | Kho mẫu caption bài đăng mạng xã hội tái sử dụng theo Workspace (`platforms`, `hashtags`, soft-delete `deleted_at`). |

### 2.5 Task Content Sync & Legacy Task (3 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 26 | `tasks` | `@Entity Task` | Bảng task phía PostgreSQL (anchor cho collaborative canvas editing). |
| 27 | `task_content_operations` | `@Entity TaskContentOperation` | Log operation chỉnh sửa nội dung cộng tác (CRDT/OT). |
| 28 | `task_content_snapshots` | `@Entity TaskContentSnapshot` | Snapshot trạng thái nội dung cộng tác theo revision. |

### 2.6 Billing, Subscription & AI Credits (29 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 29 | `subscription_plans` | `@Entity SubscriptionPlan` | Catalog gói subscription (`BASIC`/`PRO`/`ENTERPRISE` legacy + 6 gói active qua `billing_plan_versions`). |
| 30 | `user_subscriptions` | `@Entity UserSubscription` | Subscription gắn cấp User/`Owner` (chỉ hỗ trợ nâng cấp gói `FR 3.9.1`). |
| 31 | `subscription_plan_changes` | SQL | Lịch sử yêu cầu nâng cấp gói subscription. |
| 32 | `transactions` | `@Entity Transaction` | Giao dịch thanh toán **SePay (VietQR)**, ACID (`FR 3.9.2`). |
| 33 | `billing_plan_versions` | SQL | Phiên bản giá & quyền lợi bất biến của 6 gói (`STUDIO_FREE`/`STUDIO_PLUS`/`STUDIO_PRO` và `BASIC`/`PLUS`/`ENTERPRISE`). |
| 34 | `billing_plan_cycle_prices` | SQL | Bảng giá trả trước 3/6/12 tháng gắn với từng `billing_plan_versions`. |
| 35 | `billing_plan_change_log` | SQL | Nhật ký kiểm toán chỉnh sửa gói cước của `Admin` (`NEW_VERSION`, `ENABLE_SALE`, `DISABLE_SALE`). |
| 36 | `agency_subscriptions` | SQL | Trạng thái subscription cấp Agency/Studio (Billing V3). |
| 37 | `agency_subscription_periods` | SQL | Chu kỳ hiệu lực subscription của Agency/Studio. |
| 38 | `billing_orders` | SQL | Đơn hàng thanh toán nâng cấp gói / gia hạn / nạp thêm AI Credit / Storage Add-on. |
| 39 | `billing_payment_attempts` | SQL | Lần thử thanh toán qua cổng **SePay (VietQR)**. |
| 40 | `billing_payments` | SQL | Giao dịch thanh toán đã xác nhận. |
| 41 | `billing_payment_events` | SQL | Webhook/event thanh toán thô từ SePay (idempotent). |
| 42 | `billing_order_fulfillments` | SQL | Trạng thái cấp quyền lợi sau khi đơn hàng thanh toán thành công. |
| 43 | `agency_credit_wallets` | SQL | Ví AI credit cấp Agency/Studio. |
| 44 | `credit_grants` | SQL | Lô credit được cấp (theo gói hàng tháng hoặc mua thêm), có `expires_at` và `available`/`reserved`/`consumed`. |
| 45 | `workspace_credit_limits` | SQL | Hạn mức sử dụng AI credit theo từng Workspace (`FR 3.9.6 Set Credit`). |
| 46 | `credit_usage_periods` | SQL | Kỳ tính mức dùng credit cấp Agency. |
| 47 | `workspace_credit_usage` | SQL | Mức dùng/đặt trước credit theo Workspace trong kỳ. |
| 48 | `ai_credit_operation_prices` | SQL | Bảng đơn giá credit theo loại thao tác AI (`FR 3.10.10`–`3.10.12`). |
| 49 | `ai_credit_reservations` | SQL | Giữ chỗ (reserve) credit nguyên tử trước khi chạy AI job. |
| 50 | `credit_reservation_allocations` | SQL | Phân bổ reservation vào từng `credit_grants` cụ thể. |
| 51 | `credit_operations` | SQL | Nghiệp vụ trừ/hoàn/giải phóng credit (idempotent `operation_key`). |
| 52 | `credit_entries` | SQL | Bút toán sổ cái chi tiết (`credit_operations` → `credit_grants`). |
| 53 | `billing_outbox_events` | SQL | Outbox event của module billing. |
| 54 | `billing_audit_events` | SQL | Audit log bất biến cho thay đổi billing/subscription. |
| 55 | `subscription_operational_issues` | SQL | Sự cố vận hành phát hiện bởi subscription reconciler. |
| 56 | `subscription_observation_jobs` | SQL | Lease/cursor job giám sát đồng bộ subscription. |
| 57 | `subscription_provider_checks` | SQL | Lịch sử kiểm tra đối soát đơn hàng với SePay. |

### 2.7 AI Jobs & Product Video Production (7 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 58 | `ai_caption_generations` | SQL | Lịch sử sinh caption AI và liên kết reservation credit. |
| 59 | `ai_video_jobs` | SQL | Job sinh video AI ngắn. |
| 60 | `product_video_productions` | SQL (`ProductVideoStore`) | Phiên sản xuất video sản phẩm (soft-ref `project_id` tới Mongo `video_projects`), quản lý state & worker lease. |
| 61 | `product_video_plans` | SQL (`ProductVideoStore`) | Storyboard/plan JSONB theo `revision` cho mỗi production. |
| 62 | `product_video_quotes` | SQL (`ProductVideoStore`) | Báo giá credit theo scene hoặc toàn production (`price_id` → `ai_credit_operation_prices`). |
| 63 | `product_video_attempts` | SQL (`ProductVideoStore`) | Từng lần render/generate scene gắn `reservation_id` → `ai_credit_reservations`. |
| 64 | `product_video_requests` | SQL (`ProductVideoStore`) | Idempotency request key cho thao tác sản xuất video sản phẩm. |

### 2.8 Storage, Quota & Google Drive Sync (17 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 65 | `system_storage_pools` | SQL | Pool dung lượng lưu trữ hệ thống. |
| 66 | `agency_storage_usage` | SQL | Dung lượng lưu trữ đã dùng/đang giữ chỗ của Agency. |
| 67 | `agency_storage_reservations` | SQL | Giữ chỗ dung lượng trước khi upload file lên S3. |
| 68 | `storage_usage_entries` | SQL | Bút toán tăng/giảm dung lượng lưu trữ. |
| 69 | `material_quota_releases` | SQL | Biên lai giải phóng quota khi xóa material vĩnh viễn. |
| 70 | `material_audit_receipts` | SQL | Biên nhận xử lý audit event từ `material_audit_outbox`. |
| 71 | `agency_drive_connections` | SQL | Kết nối Google Drive OAuth của Agency. |
| 72 | `workspace_drive_folders` | SQL | Ánh xạ thư mục Google Drive vào Workspace. |
| 73 | `repository_drive_objects` | SQL | Metadata file đồng bộ giữa Repository và Google Drive. |
| 74 | `repository_drive_states` | SQL | Trạng thái đồng bộ Drive theo scope. |
| 75 | `repository_drive_generations` | SQL | Thế hệ đồng bộ (generation counter) Drive. |
| 76 | `repository_drive_operations` | SQL | Hàng đợi thao tác đồng bộ Drive. |
| 77 | `storage_addon_plans` | SQL | Gói mua thêm dung lượng lưu trữ (Agency / Client Vault). |
| 78 | `storage_addon_subscriptions` | SQL | Gói addon dung lượng đang kích hoạt. |
| 79 | `client_vault_storage_usage` | SQL | Dung lượng đã dùng/giữ chỗ của Client Vault (`user_id`). |
| 80 | `client_vault_quota_releases` | SQL | Biên lai giải phóng quota của Client Vault. |
| 81 | `repository_vault_migration_receipts` | SQL | Biên nhận chuyển dung lượng khi chia sẻ/migrate giữa Agency Repository và Client Vault. |

### 2.9 Mail Sending, Newsletter & Engagement (7 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 82 | `mail_attachments` | SQL | Tệp/ảnh đính kèm email template (S3 key). |
| 83 | `mail_batches` | SQL | Lô gửi mail (`SEND`, `TEST`, `NEWSLETTER`), soft-ref `template_id` tới Mongo `mail_templates`. |
| 84 | `mail_deliveries` | SQL | Từng người nhận trong một `mail_batches` (`FOR UPDATE SKIP LOCKED`). |
| 85 | `mail_send_quota` | SQL | Bộ đếm gửi mail hàng ngày (`SYSTEM` / `WORKSPACE`). |
| 86 | `mail_suppressions` | SQL | Danh sách hủy đăng ký theo `workspace_id` / `client_profile_id` + `email_lower`. |
| 87 | `newsletter_usage` | SQL | Bộ đếm gửi Newsletter theo tháng/ngày cho từng `agency_id`. |
| 88 | `engagement_reminders` | `@Entity EngagementReminder` | Dòng nhắc tự động M1–M5 idempotent theo `(kind, recipient_id, subject_id)` kèm CAS `sent_count`. |

### 2.10 BrandHub Academy & Watch Telemetry (3 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 89 | `academy_lessons` | `@Entity AcademyLesson` | Danh mục bài học video BrandHub Academy (tỷ lệ 16:9 & 9:16, phân vai `Guest`/`Owner`/`Manager`/`Creator`/`Client`/`Admin`, cờ `editorial_only`). |
| 90 | `academy_user_progress` | `@Entity AcademyUserProgress` | Tiến độ học tập lũy kế của từng `users(id)` trên từng `academy_lessons(lesson_key)`. |
| 91 | `academy_watch_sessions` | `@Entity AcademyWatchSession` | Phiên xem video chi tiết (heartbeat telemetry cho cả `Guest` và user đăng nhập, gắn FK `lesson_key` → `academy_lessons` và `user_id` → `users`). |

### 2.11 Admin, Moderation, Notifications & Audit (9 tables)

| # | Entity | Source | Description |
|---|---|---|---|
| 92 | `audit_logs` | `@Entity AuditLog` | Nhật ký kiểm toán hành động nhạy cảm (append-only). |
| 93 | `user_strikes` | `@Entity UserStrike` | Lịch sử gậy/cảnh cáo vi phạm của user. |
| 94 | `sanction_reviews` | `@Entity SanctionReview` | Hồ sơ khiếu nại/xem xét gỡ gậy. |
| 95 | `admin_account_operations` | SQL | Nhật ký idempotent cho thao tác quản trị tài khoản. |
| 96 | `admin_email_outbox` | SQL | Outbox gửi email hệ thống/thông báo từ `Admin`. |
| 97 | `admin_notifications` | SQL | Chiến dịch thông báo toàn hệ thống/theo gói từ `Admin`. |
| 98 | `admin_report_exports` | SQL | Lưu file xuất báo cáo `Admin` (tạm thời kèm token tải). |
| 99 | `content_moderation_reviews` | SQL | Hàng đợi & kết quả kiểm duyệt nội dung (`Admin`). |
| 100 | `user_notifications` | SQL | Hộp thư thông báo in-app của từng User (`LISTEN/NOTIFY` trigger `notify_user_notification()`). |

### 2.12 Infrastructure Migration Metadata (1 table)

| # | Entity | Source | Description |
|---|---|---|---|
| 101 | `brandhub_schema_migrations` | SQL | Theo dõi các bản migration SQL đã áp dụng trên PostgreSQL (khớp chính xác tổng **101 bảng** trong `database/init/init-postgres-v2.sql`). |

---

## 3. MongoDB Collections (59 collections)

### 3.1 Tasks, Workflow, Sections, Surveys & Moodboard (14 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 1 | `tasks` | `@Document TaskDocument` | Đơn vị công việc chung (`POST`, `SURVEY`, `EVENT_PLAN`, `PRESS_RECOMMENDATION`, `SHORT_VIDEO`, `KOL_BOOKING`, `WORKSHOP`, `EMAIL_NEWSLETTER`), hỗ trợ `creationApproval`, `partnerIds`, `finishedAt`. |
| 2 | `task_approvals` | MongoStore | Lịch sử duyệt theo từng step/round (`MANAGER` / `CLIENT`). |
| 3 | `task_comments` | MongoStore (`TaskCommentStore`) | Bình luận trong Task kèm mentions & attachments. |
| 4 | `task_comment_uploads` | MongoStore (`TaskCommentStore`) | Ảnh upload nháp/đính kèm cho bình luận Task. |
| 5 | `task_notification_outbox` | MongoStore (`TaskAssignmentOutbox`) | Outbox durable phát thông báo khi giao việc, comment, duyệt bài. |
| 6 | `task_sections` | `@Document TaskSectionDocument` | Trạng thái từng section theo vai trò trong Task (`DRAFT`, `SUBMITTED`, `INTERNAL_APPROVED`, `CLIENT_APPROVED`, `RETURNED`), kèm `versionCount`, `submittedVersionNo`, `approvedPressReleaseVersions`. |
| 7 | `task_section_versions` | `@Document TaskSectionVersionDocument` | Snapshot bất biến mỗi lần submit/checkpoint section. |
| 8 | `task_section_events` | `@Document TaskSectionEventDocument` | Nhật ký thao tác trên section (`SUBMIT`, `RESUBMIT`, `APPROVE`, `CLIENT_APPROVE`, `RETURN`, `CLIENT_RETURN`, `REOPEN`, `RESTORE`). |
| 9 | `content_requests` | `@Document ContentRequestDocument` | Yêu cầu nội dung từ `Client` (`PENDING → IN_PROGRESS → ACCEPTED / DENIED / CANCELLED`). |
| 10 | `surveys` | `@Document SurveyDocument` | Form khảo sát gắn với Task loại `SURVEY`. |
| 11 | `survey_responses` | `@Document SurveyResponseDocument` | Câu trả lời khảo sát công khai (high write throughput). |
| 12 | `event_plans` | Schema/Store | Nội dung kế hoạch sự kiện của Task `EVENT_PLAN`. |
| 13 | `press_recommendations` | Schema/Store | Gợi ý đơn vị báo chí của Task `PRESS_RECOMMENDATION`. |
| 14 | `workspace_moodboard_items` | `@Document MoodboardItemDocument` | Kho ghim ý tưởng & tư liệu tham khảo (Reference Hub & Shared Moodboard) gắn với `workspaceId`, `campaignId`, `taskId`. |

### 3.2 Social Publishing & Accounts (4 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 15 | `social_accounts` | `@Document SocialAccountDocument` | Tài khoản MXH đã kết nối (4 nền tảng: Facebook, Instagram, TikTok, Threads). |
| 16 | `posts` | `@Document PostDocument` | Bài viết gắn Task (`platform_captions`, `platform_placements`, `platform_data`) đã lên lịch hoặc đã publish lên MXH. |
| 17 | `post_versions` | Schema/Store | Snapshot bất biến nội dung bài viết phục vụ đối chiếu kiểm duyệt. |
| 18 | `publish_logs` | Schema/Publisher | Nhật ký kết quả publish lên từng nền tảng MXH. |

### 3.3 Chat & Realtime Calls (8 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 19 | `chat_channels` | `@Document ChatChannelDocument` | Kênh chat trong Workspace (`PUBLIC`, `PRIVATE`, `DIRECT`). |
| 20 | `chat_channel_reads` | `@Document ChatChannelReadDocument` | Con trỏ đã đọc theo kênh chat. |
| 21 | `chat_messages` | `@Document ChatMessageDocument` | Tin nhắn chat trong kênh/thread, hỗ trợ `richContent` & `attachmentIds`. |
| 22 | `chat_read_states` | `@Document ChatReadStateDocument` | Trạng thái đã đọc theo context chat. |
| 23 | `chat_notification_preferences` | MongoStore | Cấu hình tắt/bật thông báo chat theo user & channel. |
| 24 | `chat_calls` | `@Document ChatCallDocument` | Phiên gọi thoại/video (Agora) trong kênh chat. |
| 25 | `chat_scheduled_messages` | `@Document ChatScheduledMessageDocument` | Tin nhắn hẹn giờ gửi trong kênh chat. |
| 26 | `chat_attachments` | `@Document ChatAttachmentDocument` | Tệp đính kèm tin nhắn chat (upload trực tiếp hoặc tham chiếu Repository). |

### 3.4 Material Repository, Client Vault & Watermark (8 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 27 | `materials` | `@Document MaterialDocument` | Kho tư liệu ảnh/video/file thuộc Workspace hoặc Client Vault (`task_id`, `task_footage_only`, envelope encryption). |
| 28 | `material_folders` | `@Document MaterialFolderDocument` | Cây thư mục trong Workspace Repository và Client Vault. |
| 29 | `material_versions` | `@Document MaterialVersionDocument` | Lịch sử các phiên bản tệp của mỗi `materials` document. |
| 30 | `material_upload_sessions` | MongoStore | Phiên upload multipart/staging lên S3 cho Repository. |
| 31 | `material_references` | MongoStore | Theo dõi tham chiếu từ Post/Task/Chat tới Material để chặn xóa nhầm. |
| 32 | `material_audit_outbox` | MongoStore | Outbox đồng bộ biến động dung lượng về PostgreSQL. |
| 33 | `client_vault_shares` | `@Document ClientVaultShareDocument` | Chia sẻ tài nguyên giữa Client Vault và Workspace. |
| 34 | `watermark_presets` | `@Document WatermarkPresetDocument` | Cấu hình mẫu watermark theo Workspace / Client Profile. |

### 3.5 Video Studio, Auto-Edit & AI Execution Journals (9 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 35 | `video_projects` | `@Document VideoProjectDocument` | Dự án dựng/chỉnh sửa video (`snapshotJson`, `manifestJson`, `revision`). |
| 36 | `video_project_assets` | `@Document VideoProjectAssetDocument` | Tài nguyên media (clip, audio, image) thuộc Video Project. |
| 37 | `video_project_upload_sessions` | `@Document VideoUploadSessionDocument` | Phiên upload asset cho Video Project. |
| 38 | `video_auto_edits` | `@Document VideoAutoEditDocument` | Job AI Auto-Edit video phía `business-service` (plan, progress, lease, output). |
| 39 | `product_video_executions` | AI Motor (`product_video/store.py`) | Nhật ký thực thi bền vững (fenced lease, majority write) cho pipeline sinh video sản phẩm bên `ai-service`. |
| 40 | `product_video_references` | AI Motor (`product_video/store.py`) | Lưu trữ tách biệt dữ liệu ảnh tham chiếu của `product_video_executions` để tránh giới hạn BSON 16MB. |
| 41 | `video_edit_executions` | AI Motor (`server_video_edit/store.py`) | Hàng đợi giới hạn (`$queue`), khóa điều phối (`$executor`) và trạng thái job dựng video AI bên `ai-service`. |
| 42 | `video_edit_memory` | AI Motor (`server_video_edit/store.py`) | Ghi nhớ sở thích chỉnh sửa video theo từng cặp `workspace_id:owner_id`. |
| 43 | `video_edit_lessons` | AI Motor (`server_video_edit/store.py`) | Thống kê các lỗi bị validator từ chối để agent dựng video AI tự rút kinh nghiệm. |

### 3.6 Editorial CMS, Mail Templates & Recipient Groups (3 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 44 | `editorial_entries` | `@Document EditorialEntry` | Kho nội dung CMS cho khóa học/bài giảng Academy và bài viết blog SEO công khai (draft, published snapshot, lịch sử revision, soft-ref `entryId` ↔ PG `academy_lessons.lesson_key`). |
| 45 | `mail_templates` | `@Document MailTemplateDocument` | Mẫu email theo Workspace/Agency hoặc mẫu hệ thống (`scope`, `category`, `layoutJson`). |
| 46 | `mail_recipient_groups` | `@Document MailRecipientGroupDocument` | Nhóm danh sách người nhận email lưu sẵn theo Workspace. |

### 3.7 Infrastructure Monitoring (4 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 47 | `monitoring_servers` | `@Document MongoMonitoringServer` | Máy chủ hạ tầng được đăng ký giám sát. |
| 48 | `monitoring_collectors` | `@Document MongoMonitoringCollector` | Agent thu thập metric gắn với server. |
| 49 | `monitoring_enrollments` | `@Document MongoMonitoringEnrollment` | Token đăng ký collector (có TTL `expiresAt`). |
| 50 | `monitoring_health_targets` | `@Document MongoMonitoringHealthTarget` | Endpoint/service health check mục tiêu. |

### 3.8 AI, Knowledge, Notifications & Reports (4 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 51 | `knowledge_documents` | Schema/Seeder | Tài liệu kiến thức thương hiệu (sync metadata với ChromaDB). |
| 52 | `notifications` | Schema/Seeder | Thông báo legacy/operational phía MongoDB (TTL 30 ngày). |
| 53 | `ai_usage_logs` | Schema/Seeder | Nhật ký sử dụng tính năng AI. |
| 54 | `report_jobs` | Schema/Seeder | Job xuất báo cáo bất đồng bộ. |

### 3.9 Legacy V1 / Seed Compatibility (5 collections)

| # | Collection | Source | Description |
|---|---|---|---|
| 55 | `users` | Schema/Seeder | Bản ghi user tương thích V1 cho demo seeder. |
| 56 | `workspaces` | Schema/Seeder | Bản ghi workspace tương thích V1 cho demo seeder. |
| 57 | `workspace_members` | Schema/Seeder | Bản ghi workspace_member tương thích V1 cho demo seeder. |
| 58 | `clients` | Schema/Seeder | Bản ghi client tương thích V1 cho demo seeder. |
| 59 | `seed_runs` | Schema/Seeder | Đánh dấu trạng thái chạy Mongo demo seed. |

---

## 4. Relationship Notes

- **Identity & Organization (PostgreSQL)**: `users` là root của `user_oauth_providers`, `user_refresh_tokens`, `user_system_roles`, `account_activation_tokens`, `agencies.owner_id`, `user_subscriptions`, `user_strikes`, `user_notifications`, `academy_user_progress`, và `academy_watch_sessions`. `agencies` → `workspaces` → `workspace_members` (kết nối `client_profiles` khi `role = CLIENT`), `workspace_invitations`, `workspace_hashtags`, và `workspace_post_templates`.
- **Commerce & Collaborator (PostgreSQL)**: `media_packages` → `workspace_media_packages` → `package_negotiation_events` & `media_campaigns` → `campaign_versions`, `campaign_review_events`, `campaign_deployments`, `campaign_collaborators` → `third_party_collaborators`.
- **Billing V3 & Credit Ledger (PostgreSQL)**: `billing_plan_versions` → `billing_plan_cycle_prices`, `billing_plan_change_log`, `agency_subscriptions` → `agency_subscription_periods`; `billing_orders` → `billing_payment_attempts` / `billing_payments` / `billing_order_fulfillments`; `agency_credit_wallets` → `credit_grants` / `credit_operations` / `credit_entries`; `ai_credit_reservations` → `credit_reservation_allocations` & `product_video_attempts`.
- **Academy & Editorial CMS (PostgreSQL ↔ MongoDB)**: `academy_lessons` (PostgreSQL) liên kết khóa ngoại vật lý với `academy_user_progress(lesson_key)` và `academy_watch_sessions(lesson_key)`, đồng thời liên kết mềm (soft-ref `lesson_key = entryId`) với `editorial_entries` (`kind = 'lessons'`) bên MongoDB qua `AcademyEditorialProjection`.
- **Product Video & Server Video Edit (PostgreSQL ↔ MongoDB)**: `product_video_productions` (FK tới `workspaces`, `users`, `agencies`; soft-ref `project_id` tới Mongo `video_projects`) → `product_video_plans`, `product_video_quotes`, `product_video_attempts` (FK `ai_credit_reservations`), `product_video_requests`; đồng bộ thực thi với `product_video_executions` / `product_video_references` và `video_edit_executions` / `video_edit_memory` / `video_edit_lessons` bên `brandhub-ai-service`.
- **Storage & Drive Sync (PostgreSQL ↔ MongoDB)**: `agency_storage_usage` / `client_vault_storage_usage` đồng bộ với `materials` / `material_versions` / `material_folders` qua `material_audit_outbox` (Mongo) → `material_audit_receipts` (PostgreSQL). `agency_drive_connections` → `workspace_drive_folders` → `repository_drive_objects` / `states` / `generations` / `operations`.
- **Mail, Newsletter & Engagement Reminders (PostgreSQL ↔ MongoDB)**: `mail_batches` (PostgreSQL, soft-ref `template_id` tới Mongo `mail_templates`) → `mail_deliveries`; `newsletter_usage` gắn `agency_id`; `mail_suppressions` gắn `workspace_id` và `client_profile_id`; `engagement_reminders` đối chiếu mẫu M1–M5 trong `mail_templates`.
- **Tasks, Sections & Moodboard (MongoDB)**: `tasks` là trung tâm liên kết `task_approvals`, `task_comments` (→ `task_comment_uploads`), `task_notification_outbox`, `task_sections` (→ `task_section_versions`, `task_section_events`), `workspace_moodboard_items` (`taskId`, `campaignId`, `workspaceId`), `surveys` (→ `survey_responses`), `event_plans`, `press_recommendations`, `posts` (→ `post_versions`, `publish_logs`).
