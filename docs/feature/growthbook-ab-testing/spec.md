# GrowthBook SDK A/B Testing & Behavioral Analytics — Feature Specification (`spec.md`)

> **Feature Slug:** `growthbook-ab-testing` (v2.0 — 100% Role, Macro-Flow & Page Coverage)  
> **Scope:** Polyrepo (`brandhub-infrastructure`, `brandhub-api-gateway`, `brandhub-business-service`, `brandhub-web`, `brandhub-mobile-app`)  
> **Canonical Roles:** `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`  
> **Page-by-Page Catalog:** [`web-page-catalog.md`](./web-page-catalog.md) (100% coverage: **98/98 route components + 18/18 Admin sub-views = 115 screens**)  
> **Payment / Social Constraints:** Payment gateway is **SePay (VietQR)** only (Upgrade-only per FR 3.9.1, no downgrade); Social platforms are **Facebook, Instagram, TikTok, Threads** only; strictly excludes de-scoped features (Livestream, Downgrade Plan, Plagiarism/Copyright check, Zalo OA, VNPay/Stripe).

---

## 1. Business Goals & Two-Layer Experimentation Architecture

1. **Đo lường hành vi toàn diện ở cả 2 tầng (Macro System Flows + Micro Page-Level)**:
   - **Tầng 1 — Macro End-to-End System Flows (`FLOW-01` → `FLOW-08`)**: Chạy A/B testing xuyên suốt **luồng tổng của hệ thống** (nhiều trang nối tiếp nhau từ điểm bắt đầu đến đích cuối cùng), giúp trả lời câu hỏi nghiệp vụ cấp sản phẩm (VD: *Luồng từ Landing → Register → OTP → Onboarding → Tạo Workspace đầu tiên rút gọn 2 bước có tăng tỷ lệ kích hoạt 24h không?*, hoặc *Luồng Creator từ TaskDetail → Specialized Editor → Compliance Check → Submit có tăng tỷ lệ duyệt ngay lần đầu không?*).
   - **Tầng 2 — Micro Page-by-Page Experiments (115 màn hình — 100% Web)**: Mọi trang độc lập trong `brandhub-web/src/routes/AppRoutes.tsx` (98 route components) và toàn bộ 18 sub-view trong `/admin` đều có `feature_key` GrowthBook riêng, biến thể A/B, danh sách `data-ab-trigger`, Primary Metric và Guardrail Metric (chi tiết từng màn hình tại [`web-page-catalog.md`](./web-page-catalog.md)).
2. **Dùng chuẩn công nghiệp `@growthbook/growthbook-react` (Self-hosted Payload Mode)**:
   - GrowthBook SDK xử lý **Deterministic Sticky Bucketing (FNV-1a hash)**, targeting theo thuộc tính (`role`, `planCode`, `platform`, `companyType`, `language`, `workspaceId`, `agencyId`), traffic rollout và **Namespace Mutual Exclusion** (đảm bảo Macro Flow và Micro Page trên cùng một vùng UI không đè lên nhau gây nhiễu số liệu).
   - `brandhub-business-service` đóng vai trò **Feature Payload Server + Event Ingestion + Rollup & Statistical Engine**, chạy trên hạ tầng sẵn có (**PostgreSQL + MongoDB + Redis**).
3. **Báo cáo trực quan theo Role, Luồng tổng & Nút bấm trong `Admin → A/B Testing`**:
   - `Admin` có bảng điều khiển thống nhất để bật/tắt/chỉnh % traffic, xem Scorecard (Z-test, p-value, 95% CI, cảnh báo SRM, Peeking Gate), **Phễu Luồng Tổng (8 Macro Flows)**, **Ma trận Hành vi 6 Vai trò**, **Bảng xếp hạng Trigger/CTA & Rage/Dead Click**, và chế độ **QA Override**.

---

## 2. Canonical Role Access & Governance Matrix

| Vai trò | Nhận biến thể A/B (Evaluation) | Ghi nhận Exposure / Trigger / Conversion | Quyền trong `Admin → A/B Testing` |
| :--- | :---: | :---: | :--- |
| **`Guest`** | Có (`anonymousId` / `token_hash` ở trang Public, Auth, Share) | Có (tuân thủ `ConsentBanner` Nghị định 13/2023) | Không |
| **`Owner`** | Có (`userId` / `agencyId` / `workspaceId`) | Có | Không |
| **`Manager`** | Có (`userId` / `workspaceId`) | Có | Không |
| **`Creator`** | Có (`userId` / `workspaceId`) | Có | Không |
| **`Client`** | Có (`userId` / `workspaceId`) | Có | Không |
| **`Admin`** | Có (18 sub-views + 5 standalone admin routes) + quyền **QA Override** (`X-AB-Override`) | Có (tự động gắn `is_qa_override=true` và loại trừ khỏi thống kê khi bật QA Override) | **Toàn quyền** CRUD thí nghiệm, Kill-Switch, chốt Winner, xem báo cáo 6 Role & 8 Macro Flows, xuất CSV |

---

## 3. Macro End-to-End System Flow A/B Tests (`FLOW-01` → `FLOW-08`)

> Mỗi Macro Flow dùng chung 1 `experiment_key` và 1 `namespace` (`ns_flow_01` .. `ns_flow_08`) xuyên suốt nhiều trang. Khi một user/workspace rơi vào Variant B của một Macro Flow, **toàn bộ các trang thuộc chặng đó đều đồng bộ nhận Variant B** để trải nghiệm liền mạch từ đầu tới cuối, và hệ thống tính tỷ lệ chuyển đổi theo từng bước (Step-by-Step Funnel Drop-off) + Tổng thời gian hoàn tất luồng (End-to-End Cycle Time).

| Flow ID | Tên Luồng Tổng (End-to-End System Flow) | Vai trò tham gia | Chuỗi trang đi qua (Cross-Page Journey) | GrowthBook `experiment_key` & `namespace` | Biến thể A (Control — Hiện tại) | Biến thể B (Treatment — Trải nghiệm liền mạch) | Bucketing Unit | Funnel Steps & Attribution Window | Primary Metric & Guardrail |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`FLOW-01`** | **Acquisition → First Workspace Activation** | `Guest` → `Owner` / `Creator` | `/` (`LandingPage`) hoặc `/blog/:slug`, `/tools/:toolSlug`, `/solutions/:solutionSlug`, `/academy/**` → `/register` → `/verify-otp` → `/onboarding` → `/workspaces/create` → `/workspaces/:id/dashboard` | `flow_01_guest_activation`<br>`ns_acquisition` | Mỗi bước độc lập: Landing CTA chung → Register đầy đủ → OTP 1 ô → Onboarding 4 bước → Tạo Workspace trống | **Role-Aware Guided Funnel**: Landing chọn vai trò (`Agency` / `Creator`) → truyền context sang Register (Google-first) → OTP 6 ô tự submit → Onboarding 2 bước tự tạo sẵn Workspace mẫu theo ngành | `anon_id` *(stitch sang `user_id` khi đăng ký)* | `landing_cta` → `register_submit` → `otp_verified` → `onboarding_done` → `ws_created` *(7 ngày)* | **Primary**: Guest-to-Active-Workspace Rate (24h)<br>**Guardrail**: OTP/Onboarding drop-off rate |
| **`FLOW-02`** | **Agency Setup → Team Invite → SePay Monetization** | `Owner` | `/agency/create` → `/workspaces/create` → `/workspaces/:id/members` → `/subscription/plans` → `/subscription/checkout` (SePay VietQR) → `/subscription/invoices` & `/agency/:id/credit` | `flow_02_agency_monetization`<br>`ns_monetization` | Tạo Agency xong phải tự đi từng menu tạo Workspace, mời nhóm, tự tìm trang Nâng cấp gói & bấm thêm bước sinh QR | **Setup Progress Bar + Value-Trigger Upgrade**: Checklist tiến độ Agency (Tạo WS → Mời 1 thành viên → Kết nối MXH) + gói Năm mặc định + hiển thị SePay VietQR ngay lập tức kèm polling real-time | `agency_id` | `agency_created` → `member_invited` → `plan_viewed` → `checkout_started` → `sepay_paid` *(14 ngày)* | **Primary**: Agency-to-Paid Conversion Rate (SePay)<br>**Guardrail**: Checkout abandonment & credit refund rate |
| **`FLOW-03`** | **Commercial Proposal → Client Approval → Campaign Deploy** | `Owner`, `Manager`, `Client`, `Guest` | `/clients/create` → `/workspaces/:id/media-package` → `/packages/share/:token` (`GuestMediaPackagePage`) → `/workspaces/:id/campaigns` → `/workspaces/:id/tasks` | `flow_03_commercial_delivery`<br>`ns_commercial` | Nhập gói thủ công → gửi link dài → Client cuộn cuối trang mới thấy nút duyệt → Manager vào Campaign tạo từng Task thủ công | **One-Flow Commercial Pipeline**: Gói mẫu kèm Sticky Bar duyệt/góp ý 1 chạm cho `Guest`/`Client` → ngay khi duyệt hiện banner **"Triển khai toàn bộ Task 1 chạm"** nhảy thẳng sang Campaign & Task List | `workspace_id` | `pkg_created` → `pkg_shared` → `pkg_approved` → `campaign_deployed` → `first_task_started` *(14 ngày)* | **Primary**: Package-to-Deployed-Campaign Time & Rate<br>**Guardrail**: Tỷ lệ xóa/sửa Task tự sinh |
| **`FLOW-04`** | **Content Production → Compliance → Submit Review** | `Creator`, `Manager`, `Owner` | `/dashboard` → `/workspaces/:id/tasks` → `/workspaces/:id/tasks/:taskId` → 8 Specialized Editors (`TaskEditorPage`, `Event/Press/Kol/Workshop/Newsletter/Survey/Video`) hoặc `/workspaces/:id/studio` → Compliance Check → Submit | `flow_04_content_production`<br>`ns_production` | Dashboard hiện KPI trước → TaskList mặc định List → Mở Editor toàn màn hình riêng → Chạy Compliance riêng rồi mới bấm Submit | **Action-First Studio Pipeline**: Dashboard ưu tiên "Việc cần làm hôm nay" → TaskList Kanban → Sticky Action Bar → Editor 2 cột (AI Copilot + Live Preview + auto-Compliance pre-check trước Submit) | `workspace_id` | `task_opened` → `editor_entered` → `compliance_passed` → `content_submitted` *(7 ngày)* | **Primary**: First-Pass Approval Rate & Task Completion Velocity<br>**Guardrail**: Draft loss = 0%, Compliance fail rate |
| **`FLOW-05`** | **Approval Queue → Multi-Platform Publishing** | `Manager`, `Client`, `Owner`, `Creator` | `/notifications` → `/workspaces/:id/task-approvals` hoặc `/workspaces/:id/portal` → `/workspaces/:id/calendar` → `/workspaces/:id/publish/dashboard` → `/workspaces/:id/posts/:postId` | `flow_05_approval_to_publish`<br>`ns_publishing` | Thông báo phẳng → Bấm vào từng TaskDetail để duyệt → Vào Calendar chọn giờ thủ công → Đăng bài trên FB/IG/TikTok/Threads | **Fast-Track Approve & Golden-Hour Schedule**: Thông báo gom nhóm "Cần duyệt" → Inline Split-Pane Approve 1 chạm → Sau khi duyệt gợi ý ngay **"Lên lịch Giờ Vàng"** lên 4 nền tảng (FB, IG, TikTok, Threads) | `workspace_id` | `notif_clicked` → `content_approved` → `post_scheduled` → `post_published` *(7 ngày)* | **Primary**: Approval-to-Publish SLA (giờ) & Scheduled Posts/WS/Week<br>**Guardrail**: Post-approval revision rate & publish failure rate |
| **`FLOW-06`** | **Trend Discovery → AI Creation → Post Performance Remix** | `Owner`, `Manager`, `Creator`, `Client` | `/ai-studio/trends` hoặc `/workspaces/:id/trends` & `/workspaces/:id/trend-graph` → `/workspaces/:id/requests` (Client) hoặc `/workspaces/:id/studio` (Creator) → Publish → `/workspaces/:id/posts/:postId` | `flow_06_trend_to_remix`<br>`ns_ai_trends` | Xem Trend dạng thẻ tĩnh → Tự copy ý tưởng mở Studio/Request nhập tay → Xem chỉ số bài đăng tĩnh trên PostDetail | **Closed-Loop Trend-to-Remix**: Trend Graph/Cards có nút **"Tạo bài / Gửi yêu cầu từ Trend"** đổ sẵn ngữ cảnh vào Studio/Request (bật sẵn Knowledge Base) → Bài đăng hiệu quả cao có nút **"Remix sang nền tảng khác"** | `workspace_id` | `trend_viewed` → `trend_to_studio_or_req` → `post_published` → `post_remixed` *(14 ngày)* | **Primary**: Trend-to-Published-Post Conversion Rate<br>**Guardrail**: AI Credit waste / regen ratio |
| **`FLOW-07`** | **Asset Library ↔ Workspace Chat ↔ Mail Hub Collaboration** | `Owner`, `Manager`, `Creator`, `Client` | `/workspaces/:id/library` ↔ `/workspaces/:id/chat` ↔ `/workspaces/:id/tasks/:taskId` ↔ `/workspaces/:id/mail-templates/**` | `flow_07_collab_assets`<br>`ns_collaboration` | Tải tệp rời rạc trong Library, chat văn bản riêng, soạn mail chuyển tab Preview thủ công | **Connected Workspace Fabric**: Hover tư liệu Library dùng ngay trong Studio/Task + Biến tin nhắn Chat thành Task 1 chạm + Mail Editor chia đôi màn hình kèm Variable Chips | `workspace_id` | `asset_uploaded_or_chat_sent` → `asset_reused_or_task_bridged` → `mail_batch_sent` *(7 ngày)* | **Primary**: Cross-tool Asset Reuse & Chat-to-Task Rate<br>**Guardrail**: Message/upload error rate |
| **`FLOW-08`** | **Admin Operations, Moderation & Growth Governance** | `Admin` | `/admin?view=overview` → `moderation` / `users` / `revenue` / `invoices` / `crawl` / `trendPipeline` / `abTesting` → `/admin/system-health` & `/admin/invoices` | `flow_08_admin_ops_triage`<br>`ns_admin_ops` | Chuyển từng tab quản trị riêng, mở modal duyệt từng mục kiểm duyệt, đối soát hóa đơn thủ công | **Risk-Radar + Keyboard Split Queue**: Overview ghim cảnh báo rủi ro (Moderation tồn đọng, SePay lỗi, SRM A/B) → Nhảy thẳng Split Queue phím tắt (`A`/`R`/`S`) & SePay Reconciliation 1 chạm | `user_id` | `overview_alert_click` → `triage_panel_open` → `admin_action_completed` *(1 ngày)* | **Primary**: Admin Mean-Time-to-Triage (giây) & Moderation Items/Min<br>**Guardrail**: Action rollback / error rate |

---

## 4. Six Canonical Role Matrices (Ma Trận A/B Testing Theo 6 Vai Trò Chuẩn)

Mỗi một trong **6 vai trò chuẩn** trong BrandHub đều có báo cáo riêng trong `Admin → A/B Testing → Role Behavior Matrix` để trả lời: *"Vai trò này có thói quen dùng tính năng nào, thích giao diện A hay B, và rớt ở đâu?"*

### 4.1. `Guest` (Khách truy cập chưa đăng nhập / Người xem link chia sẻ)
- **Macro Flows tham gia:** `FLOW-01` (Acquisition → Activation), `FLOW-03` (Guest Media Package Review).
- **Phạm vi màn hình (26 trang):** Toàn bộ 17 trang D1 (`LandingPage`, `GuestMediaPackagePage`, `PublicSurveyPage`, `MailUnsubscribePage`, `PrivacyPolicyPage`, `TermsOfServicePage`, `HelpFaqPage`, `BlogHubPage`, `BlogPostPage`, `ToolsHubPage`, `PublicToolDetailPage`, `SolutionsHubPage`, `SolutionDetailPage`, `GlossaryHubPage`, `AcademyHubPage`, `AcademyLessonPage`, `NotFoundRoute`) + 8 trang Auth D2 (`LoginPage`, `RegisterPage`, `VerifyOtpPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `ActivateAccountPage`, `OAuthCallbackPage`, `AcceptInvitationPage`).
- **Xu hướng hành vi `Admin → A/B Testing` đo cho `Guest`:**
  - Kênh nào chuyển đổi đăng ký cao nhất: Landing Hero, SEO Blog, Free Tools hay Viral Share (`GuestMediaPackagePage` / `PublicSurveyPage`)?
  - Tỷ lệ chuộng **Google OAuth** vs **Email/Password**, và tỷ lệ rớt ở màn hình OTP (`VerifyOtpPage`).
  - Mức độ đồng ý `ConsentBanner` (Nghị định 13/2023) khi có TL;DR Privacy vs văn bản thuần.

### 4.2. `Owner` (Chủ Agency / Chủ sở hữu Workspace & Thanh toán)
- **Macro Flows tham gia:** `FLOW-01`, `FLOW-02` (Chủ đạo — Monetization), `FLOW-03`, `FLOW-04`, `FLOW-05`, `FLOW-06`, `FLOW-07`.
- **Phạm vi màn hình (69 trang):** D2 (`OnboardingPage`, `TwoFactorVerifyPage`, `AcceptInvitationPage`), D3 (10 trang Dashboard & Workspace), D4 (13 trang Agency & Client), D5 (4 trang Media Package/Campaign/Requests), D6 (12 trang Tasks/Approvals/Editors), D7 (7 trang AI/Trends/Video), D8 (4 trang Publishing/Calendar/Social), D9 (8 trang Library/Chat/Mail), D10 (3 trang Subscription & SePay Billing — **độc quyền `Owner`**), D11 (5 trang Settings/Notifications) + D1 (`Academy`, `Help`, `Blog`, `Tools`).
- **Xu hướng hành vi `Admin → A/B Testing` đo cho `Owner`:**
  - Thói quen khởi tạo: tạo Workspace từ Template ngành hay tạo trống? Mời team ngay hay làm một mình trước?
  - Độ nhạy cảm giá & chu kỳ thanh toán (Tháng vs Năm tiết kiệm 20%), tốc độ quét mã **SePay VietQR**, và ngưỡng credit thấp kích hoạt nạp thêm AI Credit.
  - Cách theo dõi tiến độ đa Workspace trên `AgencyDashboardPage` (Bottleneck Radar vs KPI tổng).

### 4.3. `Manager` (Quản lý vận hành Workspace, Campaign & Phê duyệt nội bộ)
- **Macro Flows tham gia:** `FLOW-03` (Commercial Delivery), `FLOW-04`, `FLOW-05` (Chủ đạo — Approval & Publish), `FLOW-06`, `FLOW-07`.
- **Phạm vi màn hình (64 trang):** Tương tự `Owner` trừ các trang độc quyền tạo Agency / Billing (`CreateAgencyPage`, `SubscriptionPlansPage`, `SubscriptionCheckoutPage`, `SubscriptionInvoicesPage`). Tập trung mạnh nhất vào `WorkspaceDashboardPage`, `MediaPackagePage`, `CampaignPage`, `CampaignPartnersPage`, `WorkspaceRequestPage`, `TaskListPage`, `TaskApprovalsPage`, `CalendarPage`, `PostDashboardPage`, `SocialAccountsPage`, `MailTemplatesPage*`, `WorkspaceMembersPage`.
- **Xu hướng hành vi `Admin → A/B Testing` đo cho `Manager`:**
  - Ưa chuộng duyệt bài **Inline Split-Pane** trên `TaskApprovalsPage` hay mở từng `TaskDetailPage`?
  - Ưa chuộng **Kanban Board** hay **List Table** khi điều phối tiến độ nhóm `Creator`?
  - Tỷ lệ dùng tính năng **1-click Deploy Campaign → Tasks** và **Lên lịch Giờ Vàng** (Facebook/Instagram/TikTok/Threads).

### 4.4. `Creator` (Người sáng tạo nội dung & Thực thi Task)
- **Macro Flows tham gia:** `FLOW-01` (nếu đăng ký cá nhân/được mời), `FLOW-04` (Chủ đạo — Content Production), `FLOW-05`, `FLOW-06` (Trend → AI Studio), `FLOW-07`.
- **Phạm vi màn hình (42 trang):** `DashboardRoute`, `WorkspacePage`, `WorkspaceDashboardPage`, `TaskListPage`, `TaskDetailPage`, toàn bộ **8 Specialized Editors** (`TaskEditorPage`, `EditorPage`, `EventEditorPage`, `PressEditorPage`, `KolEditorPage`, `WorkshopEditorPage`, `NewsletterEditorPage`, `SurveyEditorPage`, `TaskVideoWorkspacePage`), toàn bộ **7 trang AI Studio & Trends** (`StudioPage`, `WorkspaceTrendsPage`, `WorkspaceTrendGraphPage`, `TrendsPage`, `AmbassadorsPage`, `KnowledgeBasePage`, `ProductVideoTemplatesPage`), `CalendarPage`, `PostDashboardPage`, `PostDetailPage`, `ContentLibraryPage`, `WorkspaceChatPage`, `CampaignPage`, `WorkspaceRequestPage`, `Academy*`, `Settings*`, `NotificationsPage`.
- **Xu hướng hành vi `Admin → A/B Testing` đo cho `Creator`:**
  - Thói quen bắt đầu viết bài: đi từ `TaskDetailPage` → `TaskEditorPage`, đi từ `StudioPage` (AI), hay bắt đầu từ `WorkspaceTrendsPage` / `WorkspaceTrendGraphPage`?
  - Hiệu quả của **Prompt Presets** & **Brand Knowledge Base** (giảm số lần bấm "Tạo lại", tăng tỷ lệ duyệt ngay lần đầu `first_pass_approval_rate`).
  - Mức độ sử dụng 8 trình soạn thảo chuyên biệt (Event, Press, KOL, Workshop, Newsletter, Survey, Video, Post) và điểm hay bị kẹt khi chạy **Check Compliance Content** (`3.6.33`).

### 4.5. `Client` (Khách hàng thương hiệu — Gửi yêu cầu & Duyệt bài)
- **Macro Flows tham gia:** `FLOW-03` (Duyệt Media Package), `FLOW-05` (Duyệt bài trên Portal/Approvals), `FLOW-06` (Xem Trend → Gửi Request), `FLOW-07` (Chat & Library).
- **Phạm vi màn hình (28 trang):** `ClientInvitationsPage`, `AcceptInvitationPage`, `DashboardRoute`, `WorkspacePage`, `WorkspaceDashboardPage`, `PortalPage`, `WorkspaceClientProfilePage`, `ClientProfileListPage`, `MediaPackagePage`, `GuestMediaPackagePage`, `CampaignPage`, `WorkspaceRequestPage`, `TaskListPage`, `TaskApprovalsPage`, `TaskDetailPage`, `TaskVideoWorkspacePage` (review video pins), `WorkspaceTrendsPage`, `WorkspaceTrendGraphPage`, `TrendsPage`, `CalendarPage`, `PostDashboardPage`, `PostDetailPage`, `ContentLibraryPage`, `WorkspaceChatPage`, `Academy*`, `Settings*`, `NotificationsPage`.
- **Xu hướng hành vi `Admin → A/B Testing` đo cho `Client`:**
  - Tốc độ phản hồi duyệt bài trên `PortalPage` (Executive Board 1 chạm) vs `TaskApprovalsPage` vs link `GuestMediaPackagePage`.
  - Tỷ lệ dùng **Structured Brief Wizard** khi tạo yêu cầu trên `WorkspaceRequestPage` (giảm tỷ lệ phải hỏi lại brief).
  - Mức độ quan tâm báo cáo hiệu quả bài đăng trên `PostDetailPage` & `CalendarPage`.

### 4.6. `Admin` (Quản trị viên hệ thống & Vận hành nền tảng)
- **Macro Flows tham gia:** `FLOW-08` (Admin Operations, Moderation & Growth Governance).
- **Phạm vi màn hình (28 trang):** 5 trang Admin độc lập (`AdminInvoicesPage`, `SystemHealthPage`, `CreditPricesPage`, `WorkspaceTemplateLibraryPage`, `AdminGuidePage`) + **18 sub-views hiện tại** trong `/admin?view=...` (`overview`, `users`, `agency`, `moderation`, `revenue`, `plans`, `invoices`, `email`, `mailTemplates`, `mailBatches`, `mailSuppressions`, `crawl`, `trendReplay`, `trendPipeline`, `trends`, `trendGraph`, `academy`, `blog`) + **1 sub-view mới** `abTesting` + 5 trang Settings/Notifications.
- **Xu hướng hành vi `Admin → A/B Testing` đo cho `Admin`:**
  - Tốc độ xử lý hàng đợi kiểm duyệt (`AdminModerationPanel` Split Queue phím tắt vs Modal cũ).
  - Thời gian phát hiện sự cố (`SystemHealthPage` & `AdminOverviewPanel` Risk Radar) và tốc độ đối soát hóa đơn SePay (`AdminInvoicesPage`).
  - Hiệu suất quản trị thử nghiệm A/B (`experiment_decision_velocity`).

---

## 5. 100% Page-by-Page Catalog Summary (12 Domains — 115 Screens)

Toàn bộ bảng đặc tả chi tiết từng trang một (từng Route, Component, `feature_key`, Variant A vs B, `bucketing_unit`, `target_roles`, `data-ab-trigger`, Primary Metric, Guardrail Metric — **không gộp chung, không bỏ sót bất kỳ trang nào**) được lưu trong tài liệu đi kèm **[`web-page-catalog.md`](./web-page-catalog.md)**:

| Domain | Số trang (`AppRoutes.tsx`) | Số Admin Sub-Views | Tổng màn hình | Macro Flow chính |
| :--- | :---: | :---: | :---: | :--- |
| **D1.** Public, SEO, Academy & Fallback | 17 | — | 17 | `FLOW-01`, `FLOW-03` |
| **D2.** Authentication, Onboarding & Invitations | 10 | — | 10 | `FLOW-01`, `FLOW-02` |
| **D3.** Dashboards & Workspace Core | 10 | — | 10 | `FLOW-01`, `FLOW-02`, `FLOW-04` |
| **D4.** Agency & Client Management | 14 | — | 14 | `FLOW-02`, `FLOW-03` |
| **D5.** Media Package, Campaign & Requests | 4 | — | 4 | `FLOW-03`, `FLOW-06` |
| **D6.** Tasks, Approvals & 8 Specialized Editors | 12 | — | 12 | `FLOW-04`, `FLOW-05` |
| **D7.** AI Studio, Trends & Video Templates | 7 | — | 7 | `FLOW-04`, `FLOW-06` |
| **D8.** Publishing, Calendar & Social Accounts | 4 | — | 4 | `FLOW-05`, `FLOW-06` |
| **D9.** Content Library, Chat & Mail Hub | 8 | — | 8 | `FLOW-07` |
| **D10.** Subscription & SePay Billing | 3 | — | 3 | `FLOW-02` |
| **D11.** Account Settings & Notifications | 5 | — | 5 | `FLOW-05`, `FLOW-07` |
| **D12.** Admin Portal (6 Routes + 18 Sub-Views) | 6 | 18 | 23* | `FLOW-08` |
| **TỔNG CỘNG (100% `brandhub-web`)** | **98** | **18** | **115** | **`FLOW-01` → `FLOW-08`** |

---

## 6. Non-Functional Requirements, Statistical Rigor, i18n & Privacy

1. **Nghị định 13/2023 (Privacy by Design)**:
   - Tuyệt đối không lưu PII (email, họ tên, SĐT, nội dung bài viết/chat) trong `ab_events`. Chỉ lưu `anonymousId` (UUID ngẫu nhiên) hoặc `userId` nội bộ, `workspaceId`, `agencyId`, `role` (1 trong 6 role chuẩn), `pagePath` đã chuẩn hóa (`:id`).
   - Khi người dùng từ chối consent trên `ConsentBanner` (Web) hoặc `setAnalyticsConsent(false)` (Mobile): dừng gửi event hành vi về server; SDK tự fallback về Control A cục bộ để giao diện ổn định.
2. **Đa ngôn ngữ (`vi.json` & `en.json`) & Light/Dark Mode**:
   - Mọi UI của `Admin → A/B Testing` và mọi biến thể copy trên 115 màn hình phải có đủ key song song `vi.json` / `en.json` và hỗ trợ Light/Dark Mode theo CSS token hệ thống.
3. **Fail-Safe & Zero-Flicker**:
   - `GET /api/v1/experiments/features` trả về từ Redis (`ab:features:v1`) dưới `< 50ms`; client timeout `300ms`, tự fallback về Control A nếu API lỗi.
4. **Namespace Mutual Exclusion & Cross-Page Sticky Attribution**:
   - Các Macro Flow (`FLOW-01`..`FLOW-08`) chạy trên namespace riêng (`ns_acquisition`, `ns_monetization`, `ns_commercial`, `ns_production`, `ns_publishing`, `ns_ai_trends`, `ns_collaboration`, `ns_admin_ops`).
   - Nếu một Micro Page experiment sửa đổi cùng vùng UI với một Macro Flow đang `RUNNING`, chúng **bắt buộc dùng chung `namespace`** để GrowthBook SDK tự động loại trừ lẫn nhau (một user không bao giờ bị chồng 2 biến thể xung đột).
5. **Statistical Guardrails**:
   - **SRM Check** (Chi-Square `p < 0.001`) cảnh báo đỏ nếu tỷ lệ chia mẫu thực tế lệch khỏi cấu hình.
   - **Peeking Gate**: Khóa nút *"Declare Winner"* cho tới khi đạt đủ `min_sample_size` AND `min_duration_days` (mặc định ≥ 7 ngày) hoặc `Admin` phải nhập lý do Override.
   - **Admin-only Experiments (`D12` & `FLOW-08`)**: Đánh giá bằng chỉ số hiệu suất thao tác (*Median Time-on-Task*, *Items/Min*, *Error Rate*) kết hợp Feature Flag rollout thay vì đòi hỏi cỡ mẫu lớn như end-user.
