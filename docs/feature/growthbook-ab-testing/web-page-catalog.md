# BrandHub Web — 100% Page-by-Page A/B Testing Catalog (98 Route Components + 18 Admin Sub-Views)

> **Companion to:** [`spec.md`](./spec.md) · [`plan.md`](./plan.md) · [`task.md`](./task.md) · [`test.md`](./test.md)  
> **Source of Truth:** `brandhub-web/src/routes/AppRoutes.tsx` (98 interactive route components, excluding pure layout/redirect/dev-example wrappers) + `brandhub-web/src/pages/admin/index.tsx` (18 Admin sub-views).  
> **Canonical Roles Only:** `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`.  
> **Scope Compliance:** Strictly 4 social platforms (**Facebook, Instagram, TikTok, Threads**), payment via **SePay (VietQR)**, upgrade-only billing (no downgrade), compliance check only (no plagiarism/copyright, no Livestream).

---

## Coverage Summary

| Domain | Route Components | Admin Sub-Views | Total Screens | Primary Macro Flows |
| :--- | :---: | :---: | :---: | :--- |
| **D1. Public, SEO, Academy & Fallback** | 17 | 0 | 17 | `FLOW-01`, `FLOW-03` |
| **D2. Authentication, Onboarding & Invitations** | 10 | 0 | 10 | `FLOW-01`, `FLOW-02` |
| **D3. Dashboards & Workspace Core** | 10 | 0 | 10 | `FLOW-01`, `FLOW-02`, `FLOW-04` |
| **D4. Agency & Client Management** | 14 | 0 | 14 | `FLOW-02`, `FLOW-03` |
| **D5. Media Package, Campaign & Requests** | 4 | 0 | 4 | `FLOW-03`, `FLOW-06` |
| **D6. Tasks, Approvals & 8 Specialized Editors** | 12 | 0 | 12 | `FLOW-04`, `FLOW-05` |
| **D7. AI Studio, Trends & Video Templates** | 7 | 0 | 7 | `FLOW-04`, `FLOW-06` |
| **D8. Publishing, Calendar & Social Accounts** | 4 | 0 | 4 | `FLOW-05`, `FLOW-06` |
| **D9. Content Library, Chat & Mail Hub** | 8 | 0 | 8 | `FLOW-07` |
| **D10. Subscription & SePay Billing** | 3 | 0 | 3 | `FLOW-02` |
| **D11. Account Settings & Notifications** | 5 | 0 | 5 | `FLOW-05`, `FLOW-07` |
| **D12. Admin Portal (6 Routes + 18 Sub-Views)** | 6 | 18 | 23* | `FLOW-08` |
| **TOTAL (100% of `brandhub-web`)** | **98** | **18** | **115** | **8 Macro Flows** |

*\*`AdminPage` (`/admin`) is counted as 1 route component and expands into 18 existing operational sub-views (+ 1 new `abTesting` view).*

> **Bucketing Unit Legend:** `anon_id` = anonymous pre-login cookie/UUID; `user_id` = authenticated user UUID; `workspace_id` = cluster-randomized per workspace (prevents team UX mismatch); `agency_id` = cluster-randomized per agency; `token_hash` = deterministic hash of public share/survey token.

---

## D1. Public, SEO, Academy & Fallback (17 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | `/` | `LandingPage` | `pub_landing_hero_cta` | Hero copy + "Bắt đầu miễn phí" CTA | Interactive Role Selector ("Bạn là Agency hay Doanh nghiệp?") + instant workflow preview | `anon_id` | `Guest` | `landing-hero-cta`, `landing-role-pick`, `landing-pricing-jump` | `register_completed` (7d) | Bounce rate ≤ +3% |
| 02 | `/packages/share/:token` | `GuestMediaPackagePage` | `pub_guest_pkg_review` | Long vertical package breakdown + bottom Accept button | Sticky executive summary bar + 1-click "Duyệt gói" / "Góp ý từng hạng mục" drawer | `token_hash` | `Guest`, `Client` | `guest-pkg-approve`, `guest-pkg-comment`, `guest-pkg-download` | `package_approved_by_guest` | Comment abandonment rate |
| 03 | `/public/surveys/:token` | `PublicSurveyPage` | `pub_survey_format` | All questions rendered on single long form | Step-by-step conversational card flow with progress bar | `token_hash` | `Guest`, `Client` | `survey-start`, `survey-step-next`, `survey-submit` | `survey_submitted` | Time-to-complete ≤ +15% |
| 04 | `/mail/unsubscribe` | `MailUnsubscribePage` | `pub_mail_unsub_prefs` | Direct one-button "Hủy toàn bộ email" | Granular frequency downgrade ("Chỉ nhận báo cáo tuần") before full unsubscribe | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `unsub-downgrade`, `unsub-confirm-all` | `email_retention_rate` | Spam complaint rate = 0% |
| 05 | `/privacy` | `PrivacyPolicyPage` | `pub_privacy_summary` | Full legal text (Decree 13/2023) | Plain-Vietnamese TL;DR accordion cards at top + quick consent toggle | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `privacy-tldr-expand`, `privacy-consent-toggle` | `consent_opt_in_rate` | Page exit time |
| 06 | `/terms` | `TermsOfServicePage` | `pub_terms_toc_nav` | Linear legal document | Sticky left Table of Contents + "Tóm tắt quyền lợi chính" callout | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `terms-toc-click`, `terms-back-signup` | `return_to_register_rate` | Scroll depth |
| 07 | `/help/faq` | `HelpFaqPage` | `pub_faq_role_filter` | Flat categorized FAQ accordion | Role-filtered search bar (`Owner`, `Manager`, `Creator`, `Client`) + instant answer cards | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `faq-search`, `faq-role-pill`, `faq-helpful-yes` | `faq_self_serve_resolved` | Support ticket click rate |
| 08 | `/blog` | `BlogHubPage` | `pub_blog_hub_layout` | Chronological 3-column post grid | Role-curated reading tracks ("Cho Agency", "Cho Creator") + inline newsletter capture | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `blog-track-click`, `blog-card-open`, `blog-cta-signup` | `blog_to_article_ctr` | Bounce rate |
| 09 | `/blog/:slug` | `BlogPostPage` | `pub_blog_post_cta` | Static bottom banner CTA | Contextual mid-article interactive tool widget + sticky sidebar "Thử miễn phí" | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `blog-mid-widget`, `blog-sticky-cta`, `blog-share` | `blog_to_register_rate` | Avg read duration ≥ Control |
| 10 | `/tools` | `ToolsHubPage` | `pub_tools_hub_filter` | Uniform tool cards grid | Use-case quick launcher ("Viết caption", "Tính ngân sách") + live usage counter | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `tools-category-tab`, `tools-card-launch` | `tool_detail_open_rate` | Load latency p95 |
| 11 | `/tools/:toolSlug` | `PublicToolDetailPage` | `pub_tool_result_gate` | Full free output + subtle bottom signup link | Free instant preview + "Lưu kết quả vào Workspace BrandHub" 1-click signup modal | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `tool-run`, `tool-copy-result`, `tool-save-workspace` | `tool_to_register_rate` | Tool completion rate ≥ 85% |
| 12 | `/solutions` | `SolutionsHubPage` | `pub_solutions_compare` | Card grid by industry/team | Interactive pain-point matcher ("Agency >5 người", "SME in-house", "Freelancer") | `anon_id` | `Guest`, `Owner`, `Manager`, `Client` | `solutions-matcher-pick`, `solutions-detail-cta` | `solution_detail_ctr` | Bounce rate |
| 13 | `/solutions/:solutionSlug` | `SolutionDetailPage` | `pub_solution_roi_calc` | Static feature bullets + CTA | Interactive ROI / hours-saved calculator + case-study workflow strip | `anon_id` | `Guest`, `Owner`, `Manager`, `Client` | `solution-roi-slide`, `solution-start-trial` | `solution_to_register_rate` | Time on page |
| 14 | `/glossary` | `GlossaryHubPage` | `pub_glossary_search` | A–Z static term list | Instant live search + "Áp dụng trong BrandHub" deep-link cards | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `glossary-search`, `glossary-try-feature` | `glossary_to_product_ctr` | Zero-result search rate |
| 15 | `/academy`, `/academy/:courseSlug`, `/workspaces/:id/academy*`, `/agency/:id/academy*` | `AcademyHubPage` | `pub_academy_path_ui` | Flat course grid | Role-based learning path progress bar (`Owner` / `Manager` / `Creator` / `Client`) + estimated completion minutes | `user_id` (fallback `anon_id`) | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `academy-path-select`, `academy-course-start` | `first_lesson_started` | Course drop-off rate |
| 16 | `/academy/:courseSlug/:lessonSlug` (public/ws/agency) | `AcademyLessonPage` | `pub_academy_lesson_action` | Video/text lesson + Next button | Lesson + embedded "Thực hành ngay trong Workspace" action card + quick checklist | `user_id` (fallback `anon_id`) | `Guest`, `Owner`, `Manager`, `Creator`, `Client` | `lesson-complete`, `lesson-try-in-app`, `lesson-next` | `lesson_to_feature_activation` | Lesson completion rate |
| 17 | `*` | `NotFoundRoute` | `pub_404_recovery` | Standard 404 message + Home button | Role-aware quick recovery links (Dashboard / Recent Workspace / Search Help) | `anon_id` | `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `404-go-dashboard`, `404-go-home`, `404-open-faq` | `404_session_recovery_rate` | Session exit rate |

---

## D2. Authentication, Onboarding & Invitations (10 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 18 | `/login` | `LoginPage` | `auth_login_sso_order` | Email/password form on top, Google OAuth below | Google OAuth primary button on top + "Đăng nhập nhanh" divider | `anon_id` | `Guest` | `login-google-btn`, `login-email-submit`, `login-forgot-link` | `login_success_rate` | Auth error rate ≤ 2% |
| 19 | `/register` | `RegisterPage` | `auth_register_friction` | Full multi-field form (Name, Email, Password, Confirm) | Minimal 2-field form (Email + Password) or 1-click Google OAuth with live password meter | `anon_id` | `Guest` | `register-google-btn`, `register-submit`, `register-terms-check` | `register_submitted` | Account verification rate |
| 20 | `/verify-otp` | `VerifyOtpPage` | `auth_otp_ux` | Single text input + manual Submit | 6-box auto-focus OTP input + paste-all support + auto-submit on 6th digit + "Mở Gmail nhanh" shortcut | `anon_id` | `Guest` | `otp-paste`, `otp-open-mail`, `otp-resend` | `otp_verified_rate` | Resend spam rate |
| 21 | `/2fa-verify` | `TwoFactorVerifyPage` | `auth_2fa_input_ux` | Standard 6-digit input + submit | Auto-submitting 6-slot code input + clearer backup-code recovery toggle | `user_id` | `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `2fa-code-complete`, `2fa-use-backup` | `2fa_verify_success_time` | Lockout rate |
| 22 | `/forgot-password` | `ForgotPasswordPage` | `auth_forgot_guidance` | Email input + generic confirmation text | Email input + provider-detected inbox shortcut + clear 60s countdown resend | `anon_id` | `Guest` | `forgot-submit`, `forgot-open-inbox` | `reset_link_clicked` | Support ticket rate |
| 23 | `/reset-password` | `ResetPasswordPage` | `auth_reset_strength_ui` | Plain password inputs | Live visual strength checklist + auto-login toggle after reset | `anon_id` | `Guest` | `reset-submit`, `reset-auto-login` | `password_reset_completed` | Subsequent login failure |
| 24 | `/activate-account` | `ActivateAccountPage` | `auth_activate_welcome` | Plain activation form (set password) | Personalized inviter card ("Được mời bởi Agency X với vai trò Y") + 1-step password setup | `anon_id` | `Guest` | `activate-submit`, `activate-go-workspace` | `invited_user_activated` | Activation drop-off |
| 25 | `/oauth-callback` | `OAuthCallbackPage` | `auth_oauth_handoff` | Generic spinner during token exchange | Branded progress steps ("Đang xác thực → Chuẩn bị Workspace") + retry CTA on >5s timeout | `anon_id` | `Guest` | `oauth-retry`, `oauth-fallback-login` | `oauth_completion_rate` | Timeout error rate |
| 26 | `/onboarding` | `OnboardingPage` | `onboard_flow_mode` | 4-step sequential wizard (Role → Profile → Agency/WS → Done) | Role-branched fast track (Template Workspace pre-seeded in 2 clicks + skip-to-app) | `user_id` | `Owner`, `Manager`, `Creator`, `Client` | `onboard-role-pick`, `onboard-template-pick`, `onboard-skip`, `onboard-complete` | `workspace_first_action_24h` | Onboarding completion rate |
| 27 | `/invitations/accept` | `AcceptInvitationPage` | `invite_accept_preview` | Basic "Chấp nhận lời mời" card | Workspace/Agency preview card (member count, role permissions summary) + 1-click Accept | `user_id` | `Owner`, `Manager`, `Creator`, `Client` | `invite-accept-btn`, `invite-decline-btn` | `invitation_accepted_rate` | Time-to-accept |

---

## D3. Dashboards & Workspace Core (10 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 28 | `/dashboard` | `DashboardRoute` | `dash_global_priority` | Standard KPI cards + recent workspaces grid | Role-tailored Action Queue ("Việc cần làm hôm nay" cho `Creator`, "Chờ duyệt" cho `Manager`/`Client`, "Doanh thu & Gói" cho `Owner`) | `user_id` | `Owner`, `Manager`, `Creator`, `Client` | `dash-action-click`, `dash-ws-open`, `dash-quick-create` | `dash_to_core_action_rate` | Page load LCP ≤ 2.5s |
| 29 | `/workspace` | `WorkspacePage` | `ws_list_layout` | Uniform workspace cards grid | Pinned favorites + status badges (pending approvals, overdue tasks) + quick switcher | `user_id` | `Owner`, `Manager`, `Creator`, `Client` | `ws-card-open`, `ws-pin-toggle`, `ws-create-btn` | `ws_selection_speed` | Search usage rate |
| 30 | `/workspaces/create` | `CreateWorkspacePage` | `ws_create_template_first` | Blank workspace creation form | Template-first gallery (F&B, Beauty, Tech, E-commerce) with pre-filled pillars & sample tasks | `agency_id` | `Owner`, `Manager` | `ws-create-template`, `ws-create-blank`, `ws-create-submit` | `ws_created_and_active_7d` | Creation abandonment |
| 31 | `/workspaces/:id/dashboard` | `WorkspaceDashboardPage` | `ws_dash_widgets` | Metric summary + calendar preview | Split Action Center (Pending Approvals / Due Tasks / AI Trend Alerts) + 1-click Quick Publish | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `ws-dash-approve`, `ws-dash-new-task`, `ws-dash-trend-cta` | `daily_active_workflow_actions` | Bounce rate |
| 32 | `/workspaces/:id/settings` | `WorkspaceSettingsPage` | `ws_settings_brand_setup` | Tabbed raw settings form | Brand DNA completeness meter + guided "Hoàn thiện hồ sơ thương hiệu cho AI" checklist | `workspace_id` | `Owner`, `Manager` | `ws-settings-save`, `ws-brand-dna-fill` | `brand_dna_completed_rate` | Save error rate |
| 33 | `/workspaces/:id/members` | `WorkspaceMembersPage` | `ws_members_invite_ux` | Modal invite by single email | Inline bulk email + role preset matrix (`Manager`, `Creator`, `Client`) + shareable invite link | `workspace_id` | `Owner`, `Manager` | `ws-member-invite`, `ws-member-bulk`, `ws-role-change` | `invites_sent_per_ws` | Permission error rate |
| 34 | `/workspaces/:id/clients` | `WorkspaceClientsPage` | `ws_clients_portal_cta` | Client member table | Client card with live "Trạng thái Portal" indicator + 1-click "Gửi link duyệt bài" | `workspace_id` | `Owner`, `Manager` | `ws-client-invite`, `ws-client-copy-portal` | `client_portal_activation` | Duplicate invite rate |
| 35 | `/workspaces/:id/client-profile` | `WorkspaceClientProfilePage` | `ws_client_profile_ai_sync` | Static Brand Profile form | Structured Tone-of-Voice chips + "Đồng bộ ngay vào AI Studio" preview badge | `workspace_id` | `Owner`, `Manager`, `Client` | `client-profile-save`, `client-profile-ai-test` | `client_profile_completion` | Form validation errors |
| 36 | `/workspaces/templates` | `WorkspaceTemplatesPage` | `ws_templates_preview` | Static template cards | Interactive "Xem trước cấu trúc Task & Calendar" drawer before applying | `user_id` | `Owner`, `Manager` | `ws-tpl-preview`, `ws-tpl-apply` | `template_apply_rate` | Abandonment in preview |
| 37 | `/workspaces/:id/portal` | `PortalPage` | `ws_client_portal_view` | List of deliverables & posts | Client Executive Board: "Cần duyệt ngay" hero queue + visual platform preview (Facebook/Instagram/TikTok/Threads) + 1-click Approve | `workspace_id` | `Client`, `Owner`, `Manager` | `portal-approve`, `portal-request-edit`, `portal-new-request` | `client_approval_turnaround_time` | Revision loop count |

---

## D4. Agency & Client Management (14 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 38 | `/agency` | `AgencyPage` | `agency_hub_cards` | Simple list of agencies | Agency KPI cards (Active Workspaces, Credits, Plan Tier) + quick jump to Dashboard/Billing | `user_id` | `Owner`, `Manager`, `Creator` | `agency-open`, `agency-create-cta`, `agency-upgrade-cta` | `agency_engagement_rate` | Load latency |
| 39 | `/agency/create` | `CreateAgencyPage` | `agency_create_guided` | Standard agency form | 2-step guided setup (Agency identity → Auto-create first Workspace option) | `user_id` | `Owner` | `agency-create-submit`, `agency-auto-ws-toggle` | `agency_to_first_ws_rate` | Drop-off rate |
| 40 | `/agency/:id/dashboard` | `AgencyDashboardPage` | `agency_dash_health` | Aggregate counters + charts | Cross-workspace Bottleneck Radar (workspaces with stuck approvals / low credits) + quick action links | `agency_id` | `Owner`, `Manager` | `agency-dash-bottleneck`, `agency-dash-topup`, `agency-dash-ws-jump` | `agency_bottleneck_resolved` | Page load time |
| 41 | `/agency/:id` | `AgencyDetailPage` | `agency_detail_nav` | Tabbed agency profile & settings | Overview header with quick tabs (Workspaces, Members, Packages, Credits) + branding completeness | `agency_id` | `Owner`, `Manager` | `agency-edit-save`, `agency-quick-tab` | `agency_profile_updated` | Error rate |
| 42 | `/agency/:id/collaborators` | `DirectoryPage` | `agency_collab_filter` | Flat collaborator directory table | Skill/Workload filter pills + availability badge + 1-click "Gán vào Workspace" | `agency_id` | `Owner`, `Manager` | `collab-filter`, `collab-assign-ws`, `collab-invite` | `collaborator_assigned_rate` | Search latency |
| 43 | `/agency/:id/media-packages` | `AgencyMediaPackagePage` | `agency_pkg_pipeline` | Table of agency media packages | Pipeline status board (Draft → Sent → Negotiating → Approved) + duplicate package shortcut | `agency_id` | `Owner`, `Manager` | `agency-pkg-new`, `agency-pkg-duplicate`, `agency-pkg-share` | `packages_sent_per_agency` | Filter reset rate |
| 44 | `/agency/invitations` | `AgencyInvitationsPage` | `agency_invites_manage` | Table of sent/received invites | Status tabs + 1-click "Gửi lại lời mời" with expiry badge | `user_id` | `Owner`, `Manager`, `Creator` | `agency-inv-resend`, `agency-inv-accept`, `agency-inv-revoke` | `invite_acceptance_rate` | Error rate |
| 45 | `/agency/:id/members` | `AgencyMembersPage` | `agency_members_roles` | Standard member list + role dropdown | Role permission comparison tooltip (`Owner` / `Manager` / `Creator`) + bulk workspace assignment | `agency_id` | `Owner`, `Manager` | `agency-member-invite`, `agency-member-role`, `agency-member-ws` | `team_seat_utilization` | Accidental removal rate |
| 46 | `/agency/:id/credit` | `AgencyCreditPage` | `agency_credit_topup` | Credit balance + usage log table | Usage burn-rate forecast ("Đủ dùng ~X ngày") + recommended Credit Top-up card (SePay VietQR) | `agency_id` | `Owner`, `Manager` | `credit-topup-cta`, `credit-filter-feature`, `credit-upgrade-plan` | `credit_topup_conversion` | Refund/cancel rate |
| 47 | `/clients` | `ClientListPage` | `client_list_view` | Table of clients | Card/Table toggle with active campaign count & quick "Tạo Workspace cho Client" CTA | `agency_id` | `Owner`, `Manager` | `client-new-btn`, `client-open`, `client-create-ws` | `client_to_ws_conversion` | Search speed |
| 48 | `/clients/create` | `ClientCreatePage` | `client_create_express` | Full CRM + Brand form | Express 3-field create (Tên, Ngành hàng, Email) + optional "Điền hồ sơ thương hiệu sau" | `agency_id` | `Owner`, `Manager` | `client-create-submit`, `client-create-expand-brand` | `client_created_rate` | Profile completeness 7d |
| 49 | `/clients/:id` | `ClientDetailPage` | `client_detail_360` | Vertical client info sections | Client 360° summary header (Linked Workspaces, Active Packages, Recent Approvals) + quick action bar | `agency_id` | `Owner`, `Manager` | `client-detail-pkg`, `client-detail-ws`, `client-detail-invite` | `client_repeat_package_rate` | Load latency |
| 50 | `/client/invitations` | `ClientInvitationsPage` | `client_invites_clarity` | Pending invitations list | Clear Agency sender branding + "Xem Workspace ngay" primary button | `user_id` | `Client` | `client-inv-accept`, `client-inv-decline` | `client_invite_accept_rate` | Drop-off rate |
| 51 | `/client-profiles` | `ClientProfileListPage` | `client_profiles_switcher` | Plain list of brand profiles | Brand cards with AI-readiness score badge + quick jump to Brand DNA editor | `user_id` | `Owner`, `Manager`, `Client` | `brand-profile-open`, `brand-profile-edit` | `brand_profile_update_rate` | Bounce rate |

---

## D5. Media Package, Campaign & Requests (4 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 52 | `/workspaces/:id/media-package` | `MediaPackagePage` | `pkg_builder_flow` | Tabbed package list & manual line-item form | Guided Package Builder with preset deliverable bundles + prominent "Chia sẻ link cho Client duyệt" bar | `workspace_id` | `Owner`, `Manager`, `Client` | `pkg-create`, `pkg-add-item`, `pkg-share-guest`, `pkg-deploy-campaign` | `pkg_approved_and_deployed` | Negotiation cycle time |
| 53 | `/workspaces/:id/campaigns` | `CampaignPage` | `campaign_board_view` | Table/Card list of campaigns | Timeline + Progress bar view showing Task completion % and quick "Tạo Task từ Campaign" button | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `campaign-create`, `campaign-open-tasks`, `campaign-status-change` | `campaign_task_velocity` | Page load latency |
| 54 | `/workspaces/:id/campaign-partners` | `CampaignPartnersPage` | `campaign_partners_match` | Standard partner list & add modal | Filterable KOL/Partner cards with performance tags + 1-click "Gán vào Campaign" | `workspace_id` | `Owner`, `Manager` | `partner-add`, `partner-assign`, `partner-filter` | `partner_assigned_to_campaign` | Duplicate entries |
| 55 | `/workspaces/:id/requests` | `WorkspaceRequestPage` | `req_brief_composer` | Free-text content request form | Structured Brief Wizard (Mục tiêu, Nền tảng FB/IG/TikTok/Threads, Deadline) + AI Brief Assist | `workspace_id` | `Client`, `Owner`, `Manager`, `Creator` | `req-create-open`, `req-ai-assist`, `req-submit`, `req-convert-task` | `request_to_task_conversion` | Brief rejection rate |

---

## D6. Tasks, Approvals & 8 Specialized Editors (12 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 56 | `/workspaces/:id/tasks` | `TaskListPage` | `task_list_default_view` | Default Table list view | Default Kanban Board (grouped by workflow status) with quick "Của tôi" & "Chờ duyệt" toggles | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `task-view-switch`, `task-quick-create`, `task-open-detail`, `task-filter-mine` | `task_completion_rate_7d` | View switch-back rate |
| 57 | `/workspaces/:id/task-approvals` | `TaskApprovalsPage` | `approvals_inline_review` | Click row → navigate to TaskDetail to approve | Split-pane Inline Review Queue (preview content + Compliance badge + 1-click Approve/Reject with keyboard shortcuts) | `workspace_id` | `Owner`, `Manager`, `Client` | `approval-inline-approve`, `approval-inline-reject`, `approval-open-detail` | `approval_sla_hours` | Post-approval rollback rate |
| 58 | `/workspaces/:id/tasks/:taskId` & `.../detail` | `TaskDetailPage` | `task_detail_action_bar` | Standard header buttons + scrolled sections | Sticky bottom/top Workflow Action Bar (Open Editor, Run Compliance Check, Submit Review) + collapsible Activity log | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `task-open-editor`, `task-compliance-check`, `task-submit-review`, `task-comment` | `task_submitted_for_review` | Compliance fail rate |
| 59 | `/workspaces/:id/tasks/:taskId/editor` | `TaskEditorPage` | `task_editor_ai_copilot` | Standard rich editor + separate AI modal | Split-screen AI Copilot & Live Platform Preview (Facebook/Instagram/TikTok/Threads) + 1-click Compliance Check | `workspace_id` | `Creator`, `Manager`, `Owner` | `editor-ai-gen`, `editor-platform-preview`, `editor-compliance`, `editor-save-submit` | `first_pass_approval_rate` | Unsaved draft loss = 0% |
| 60 | `/workspaces/:id/editor` | `EditorPage` | `standalone_editor_quick_pub` | Blank standalone composer | Template + Trend Hook starter bar + 1-click "Lên lịch đăng ngay" (FB/IG/TikTok/Threads) | `workspace_id` | `Creator`, `Manager`, `Owner` | `standalone-tpl-pick`, `standalone-ai-assist`, `standalone-schedule` | `standalone_post_scheduled` | Abandonment rate |
| 61 | `/workspaces/:id/tasks/:taskId/event` | `EventEditorPage` | `editor_event_checklist` | Tabbed Event form | Timeline & Run-of-Show checklist builder with auto-reminder milestones | `workspace_id` | `Creator`, `Manager`, `Owner` | `event-add-milestone`, `event-save`, `event-submit` | `event_task_completed` | Form save errors |
| 62 | `/workspaces/:id/tasks/:taskId/press` | `PressEditorPage` | `editor_press_structure` | Free-form press release editor | Structured Press Release blocks (Headline, Lead, Quote, Boilerplate) + Tone/Compliance check | `workspace_id` | `Creator`, `Manager`, `Owner` | `press-use-structure`, `press-compliance`, `press-submit` | `press_first_pass_approval` | Avg edit time |
| 63 | `/workspaces/:id/tasks/:taskId/kol` | `KolEditorPage` | `editor_kol_brief_pack` | Standard KOL brief form | Deliverable & KPI table + 1-click "Xuất Brief cho KOL" share pack | `workspace_id` | `Creator`, `Manager`, `Owner` | `kol-add-deliverable`, `kol-export-brief`, `kol-submit` | `kol_task_submitted` | Missing-field errors |
| 64 | `/workspaces/:id/tasks/:taskId/workshop` | `WorkshopEditorPage` | `editor_workshop_agenda` | Flat workshop details form | Interactive Agenda & Speaker time-slot blocks + auto-calculated total duration | `workspace_id` | `Creator`, `Manager`, `Owner` | `workshop-add-slot`, `workshop-save`, `workshop-submit` | `workshop_task_completed` | Save error rate |
| 65 | `/workspaces/:id/tasks/:taskId/newsletter` | `NewsletterEditorPage` | `editor_newsletter_preview` | HTML/text editor + preview button | Live Desktop/Mobile inbox split-preview + Subject-line AI A/B suggestion | `workspace_id` | `Creator`, `Manager`, `Owner` | `nl-subject-ai`, `nl-device-toggle`, `nl-submit` | `newsletter_approved_rate` | Preview render latency |
| 66 | `/workspaces/:id/tasks/:taskId/survey` | `SurveyEditorPage` | `editor_survey_templates` | Empty question builder | Industry survey presets (CSAT, NPS, Event Feedback) + instant Public Share Link preview | `workspace_id` | `Creator`, `Manager`, `Owner` | `survey-tpl-pick`, `survey-add-q`, `survey-publish-link` | `survey_published_with_responses` | Abandonment rate |
| 67 | `/workspaces/:id/tasks/:taskId/video` | `TaskVideoWorkspacePage` | `editor_video_storyboard` | Upload-first video workspace | Script → Scene Storyboard → Upload/Review timeline with timestamped feedback pins | `workspace_id` | `Creator`, `Manager`, `Owner`, `Client` | `video-script-ai`, `video-upload`, `video-timestamp-pin`, `video-submit` | `video_task_approved_rate` | Upload failure rate |

---

## D7. AI Studio, Trends & Video Templates (7 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 68 | `/workspaces/:id/studio` | `StudioPage` | `ai_studio_prompt_ux` | Blank prompt input + parameter sidebar | Goal-first Prompt Presets (Facebook Post, Instagram Carousel, TikTok Script, Threads Hook) + Brand Knowledge toggle ON by default | `workspace_id` | `Creator`, `Manager`, `Owner` | `studio-preset-pick`, `studio-generate`, `studio-save-to-task`, `studio-send-publish` | `ai_output_adopted_to_post` | AI credit waste / regen rate |
| 69 | `/workspaces/:id/trends` | `WorkspaceTrendsPage` | `ws_trends_action_cta` | Trend feed cards + external link | Trend cards with Brand Relevance score + 1-click "Tạo bài từ Trend này" (direct to Studio/Request) | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `ws-trend-filter`, `ws-trend-create-post`, `ws-trend-bookmark` | `trend_to_content_rate` | Load latency |
| 70 | `/workspaces/:id/trend-graph` | `WorkspaceTrendGraphPage` | `ws_trend_graph_controls` | Full interactive node graph | Guided Cluster Summary sidebar ("Top 3 cụm chủ đề đang tăng mạnh") + click-to-zoom node actions | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `graph-cluster-pick`, `graph-node-create`, `graph-export` | `graph_to_studio_ctr` | Canvas FPS / lag |
| 71 | `/ai-studio/trends` | `TrendsPage` | `global_trends_digest` | Global trend list | Industry-filtered Daily Trend Digest + 1-click "Gửi vào Workspace..." picker | `user_id` | `Owner`, `Manager`, `Creator`, `Client` | `global-trend-industry`, `global-trend-send-ws` | `global_trend_adoption` | Bounce rate |
| 72 | `/ai-studio/ambassadors` | `AmbassadorsPage` | `ai_ambassador_wizard` | Detailed persona creation form | Quick Archetype Gallery (Chuyên gia, Thân thiện, GenZ, Sang trọng) + sample output preview | `user_id` | `Owner`, `Manager`, `Creator` | `ambassador-archetype`, `ambassador-create`, `ambassador-use` | `ambassador_used_in_studio` | Abandonment rate |
| 73 | `/ai-studio/knowledge-base` | `KnowledgeBasePage` | `ai_kb_ingest_ux` | File upload dropzone + list | Multi-source ingest (PDF/Docx/URL/Brand Guidelines) + "Kiểm tra AI đã hiểu tài liệu" test prompt | `user_id` | `Owner`, `Manager`, `Creator` | `kb-upload`, `kb-add-url`, `kb-test-query` | `kb_docs_active_in_studio` | Upload error rate |
| 74 | `/workspaces/:id/product-video/templates` | `ProductVideoTemplatesPage` | `ai_video_tpl_preview` | Static thumbnail grid | Hover auto-preview + duration/platform badge (TikTok 9:16, Reels 9:16, FB 1:1) + "Dùng mẫu này" | `workspace_id` | `Creator`, `Manager`, `Owner` | `vid-tpl-filter`, `vid-tpl-preview`, `vid-tpl-use` | `video_template_selected` | Video load latency |

---

## D8. Publishing, Calendar & Social Accounts (4 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 75 | `/workspaces/:id/calendar` & `/calendar` | `CalendarPage` | `pub_calendar_density` | Standard Month Grid | Default Week Timeline with Drag-to-Reschedule + AI "Khung giờ vàng" highlight slots (FB/IG/TikTok/Threads) | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `cal-view-toggle`, `cal-drag-reschedule`, `cal-best-time-pick`, `cal-quick-post` | `scheduled_posts_per_ws_week` | Publish failure rate |
| 76 | `/workspaces/:id/publish/dashboard` | `PostDashboardPage` | `pub_dashboard_triage` | Chronological post table | Action-first Status Tabs (Failed / Scheduled Today / Published) + 1-click "Đăng lại" & multi-platform status pills (FB/IG/TikTok/Threads) | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `pub-retry-failed`, `pub-filter-platform`, `pub-open-detail` | `failed_post_recovery_rate` | API error rate |
| 77 | `/workspaces/:id/posts/:postId` | `PostDetailPage` | `pub_post_detail_insights` | Post preview + raw engagement numbers | Side-by-side Platform Performance Breakdown + "Tái sử dụng bài viết hiệu quả cao" (Remix to another platform) CTA | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `post-remix-cta`, `post-sync-metrics`, `post-edit-schedule` | `post_remix_rate` | Page load latency |
| 78 | `/workspaces/:id/social-accounts` & `/social-accounts` | `SocialAccountsPage` | `social_connect_guided` | 4 platform connect buttons (Facebook, Instagram, TikTok, Threads) | Step-by-step pre-flight permission checklist + token health status bar + 1-click Reconnect alert | `workspace_id` | `Owner`, `Manager` | `social-connect-fb`, `social-connect-ig`, `social-connect-tiktok`, `social-connect-threads`, `social-reconnect` | `social_oauth_success_rate` | Token disconnect rate |

---

## D9. Content Library, Chat & Mail Hub (8 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 79 | `/workspaces/:id/library*`, `/agency/:id/library*` | `ContentLibraryPage` | `lib_asset_discovery` | Folder tree + file list | Visual Masonry Grid + Smart Tag/Type filters + 1-click "Đính kèm vào bài viết/Task" | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `lib-upload`, `lib-filter-tag`, `lib-attach-asset`, `lib-copy-hashtag` | `library_asset_reuse_rate` | Upload failure rate |
| 80 | `/workspaces/:id/chat` | `WorkspaceChatPage` | `chat_task_bridge` | Standard workspace chat stream | Contextual right drawer showing pinned Tasks/Files + 1-click "Biến tin nhắn thành Task" action | `workspace_id` | `Owner`, `Manager`, `Creator`, `Client` | `chat-send`, `chat-msg-to-task`, `chat-attach-lib` | `chat_to_task_created` | Message delivery latency |
| 81 | `/workspaces/:id/mail-templates` | `MailTemplatesPage` | `mail_ws_tpl_gallery` | Table of workspace mail templates | Categorized visual template cards (Client Report, Approval Reminder, Campaign Launch) + 1-click Clone | `workspace_id` | `Owner`, `Manager` | `mail-tpl-new`, `mail-tpl-clone`, `mail-tpl-send-batch` | `mail_batch_sent_rate` | Bounce rate |
| 82 | `/workspaces/:id/mail-templates/new` & `.../:templateId/edit` | `MailTemplateEditPage` | `mail_editor_var_helper` | Raw variable syntax typing (`{{name}}`) | Click-to-insert Dynamic Variable chips + live Test-Send preview pane | `workspace_id` | `Owner`, `Manager` | `mail-var-insert`, `mail-test-send`, `mail-tpl-save` | `mail_template_saved_valid` | Broken-variable error rate |
| 83 | `/workspaces/:id/mail-templates/batches` | `MailBatchesPage` | `mail_batches_funnel` | Batch send history table | Delivery/Open/Click mini-funnel bar per batch + quick "Gửi lại cho người chưa mở" filter | `workspace_id` | `Owner`, `Manager` | `mail-batch-inspect`, `mail-batch-retry` | `mail_batch_followup_rate` | Unsubscribe rate |
| 84 | `/workspaces/:id/mail-templates/suppressions` | `MailSuppressionsPage` | `mail_suppress_clarity` | Suppressed email table | Reason badges (Bounce / Unsubscribed / Manual) + CSV export & bulk cleanup | `workspace_id` | `Owner`, `Manager` | `mail-suppress-add`, `mail-suppress-remove`, `mail-suppress-export` | `list_hygiene_actions` | Accidental un-suppress |
| 85 | `/agency/:id/mail-templates` | `AgencyMailTemplatesPage` | `mail_agency_sync_ws` | Agency-level template list | "Đồng bộ mẫu xuống tất cả Workspace" toggle + agency branding header preview | `agency_id` | `Owner`, `Manager` | `agency-mail-new`, `agency-mail-sync-ws` | `agency_template_reuse` | Save error rate |
| 86 | `/agency/:id/mail-templates/suppressions` | `AgencyMailSuppressionsPage` | `mail_agency_suppress_scope` | Agency suppression table | Global vs Workspace scope filter + domain-level suppression helper | `agency_id` | `Owner`, `Manager` | `agency-suppress-filter`, `agency-suppress-add` | `agency_bounce_reduction` | Error rate |

---

## D10. Subscription & SePay Billing (3 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 87 | `/subscription/plans` | `SubscriptionPlansPage` | `billing_plans_anchoring` | Monthly billing default, equal-weight tier cards | Annual billing default ("Tiết kiệm 20%") + "Phổ biến nhất" badge on Pro tier + interactive seat/credit comparison (Upgrade-only per FR 3.9.1) | `agency_id` | `Owner` | `plan-cycle-toggle`, `plan-select-upgrade`, `plan-compare-expand` | `checkout_initiated_rate` | Support inquiries on billing |
| 88 | `/subscription/checkout` | `SubscriptionCheckoutPage` | `billing_sepay_qr_ux` | Standard SePay VietQR box + manual bank details | Prominent scannable SePay VietQR + 1-click "Tải ảnh QR" + copy-amount/memo chips + real-time payment polling progress bar | `agency_id` | `Owner` | `sepay-qr-download`, `sepay-copy-memo`, `sepay-check-status` | `sepay_payment_completed` | Payment timeout / abandoned rate |
| 89 | `/subscription/invoices` | `SubscriptionInvoicesPage` | `billing_invoices_export` | Invoice history table | Status summary + 1-click PDF/VAT receipt download + quick "Nâng cấp gói / Mua thêm Credit" banner | `agency_id` | `Owner` | `invoice-download-pdf`, `invoice-upgrade-cta` | `invoice_self_serve_download` | Support ticket rate |

---

## D11. Account Settings & Notifications (5 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 90 | `/settings/profile` | `ProfilePage` | `settings_profile_lang_ux` | Profile form + avatar upload | Profile completeness badge + quick Language (`VI`/`EN`) & Role Summary card | `user_id` | `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `profile-save`, `profile-avatar-upload`, `profile-lang-switch` | `profile_completion_rate` | Save error rate |
| 91 | `/settings/security` | `SecurityPage` | `settings_2fa_nudge` | Standard Password + 2FA toggle | Security Score banner + guided 2FA setup prompt (especially for `Owner` & `Admin`) + active sessions list | `user_id` | `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `security-enable-2fa`, `security-revoke-session`, `security-change-pw` | `2fa_adoption_rate` | Support lockout tickets |
| 92 | `/settings/connections` | `ConnectionsPage` | `settings_connections_health` | Connected OAuth list | Health status pill + 1-click "Kết nối Google" / Re-auth shortcut | `user_id` | `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `conn-link-google`, `conn-unlink` | `oauth_linked_rate` | Unlink error rate |
| 93 | `/settings/notifications` | `NotificationSettingsPage` | `settings_notif_presets` | Granular per-event checkbox matrix | 3 One-Click Presets ("Tất cả", "Chỉ việc quan trọng & Duyệt bài", "Tối giản") + expandable advanced matrix | `user_id` | `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `notif-preset-pick`, `notif-toggle-email`, `notif-save` | `notif_opt_in_retention` | Global mute rate |
| 94 | `/notifications` | `NotificationsPage` | `notif_inbox_triage` | Chronological mixed notification list | Actionable Tabs ("Cần duyệt", "Được nhắc tên", "Hệ thống") + 1-click Mark-all-read & inline jump to Task/Approval | `user_id` | `Owner`, `Manager`, `Creator`, `Client`, `Admin` | `notif-tab-switch`, `notif-item-click`, `notif-mark-all-read` | `notif_to_action_ctr` | Unread backlog age |

---

## D12. Admin Portal — 6 Routes + 18 Sub-Views (23 Screens, Role: `Admin` Only)

> **Note for `Admin` Experiments:** Because the number of `Admin` users is small, Admin-facing A/B tests use **`session_id` / `user_id` with Longer Evaluation Windows + Workflow Efficiency Metrics (Time-on-Task, Error Rate, Clicks-to-Complete)** rather than high-volume conversion Z-tests, AND can be toggled instantaneously as **Feature Flags / Progressive Rollouts** inside `Admin → A/B Testing`.

### D12.1. Standalone Admin Routes (5 Pages)

| # | Route | Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Bucketing | Target Roles | Key `data-ab-trigger` IDs | Primary Metric | Guardrail |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 95 | `/admin/invoices` | `AdminInvoicesPage` | `admin_invoices_reconcile` | Paginated invoice list | SePay Reconciliation filter ("Chờ đối soát / Đã khớp / Quá hạn") + 1-click CSV accounting export | `user_id` | `Admin` | `admin-inv-filter`, `admin-inv-export`, `admin-inv-inspect` | `reconciliation_time_sec` | Export error rate |
| 96 | `/admin/system-health` | `SystemHealthPage` | `admin_health_alert_first` | Full service cards grid | Anomaly-first top banner (degraded services/queues pinned first) + auto-refresh interval picker | `user_id` | `Admin` | `admin-health-refresh`, `admin-health-inspect` | `incident_triage_time_sec` | False alert clicks |
| 97 | `/admin/credit-prices` | `CreditPricesPage` | `admin_credit_margin_sim` | Direct credit price edit table | Inline Margin Simulator preview before saving price changes | `user_id` | `Admin` | `admin-credit-sim`, `admin-credit-save` | `price_update_accuracy` | Rollback count |
| 98 | `/admin/workspace-templates` | `WorkspaceTemplateLibraryPage` | `admin_ws_tpl_adoption` | Template CRUD table | Usage/Adoption counter column + 1-click Publish/Unpublish toggle | `user_id` | `Admin` | `admin-wstpl-create`, `admin-wstpl-toggle` | `template_curation_speed` | Error rate |
| 99 | `/admin/guide` | `AdminGuidePage` | `admin_guide_runbook` | Static SOP text | Interactive Runbook search + quick links to corresponding `/admin?view=...` panels | `user_id` | `Admin` | `admin-guide-search`, `admin-guide-jump` | `runbook_to_panel_ctr` | Bounce rate |

### D12.2. `/admin` (`AdminPage`) — 18 Existing Sub-Views + New `abTesting` View

| # | Query View (`/admin?view=...`) | Sub-Panel Component | `feature_key` | Variant A (Control) | Variant B (Treatment) | Target Roles | Key `data-ab-trigger` IDs | Primary Metric |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| A01 | `overview` | `AdminOverviewPanel` | `admin_v_overview_layout` | Static KPI cards | Actionable Risk Radar (Pending Moderation + Failed Payments + SRM A/B Alerts) | `Admin` | `adm-ov-jump-mod`, `adm-ov-jump-ab`, `adm-ov-refresh` | `triage_click_rate` |
| A02 | `users` | `AdminAccountsPanel` | `admin_v_users_triage` | Flat user table | Role filter pills (`Owner`/`Manager`/`Creator`/`Client`/`Admin`) + inline strike/status drawer | `Admin` | `adm-usr-filter-role`, `adm-usr-action` | `user_action_time_sec` |
| A03 | `agency` | `AdminAgencySubscriptionsPanel` | `admin_v_agency_health` | Agency subscription table | Expiring-soon & Low-credit quick filters + inline plan summary | `Admin` | `adm-ag-filter-expiring`, `adm-ag-inspect` | `agency_lookup_time_sec` |
| A04 | `moderation` | `AdminModerationPanel` | `admin_v_mod_split_queue` | Table + modal inspect | Keyboard-driven Split Queue (`A` Approve / `R` Reject / `S` Strike) + AI compliance highlight | `Admin` | `adm-mod-approve`, `adm-mod-reject`, `adm-mod-strike` | `moderation_items_per_min` |
| A05 | `revenue` | `AdminRevenuePanel` | `admin_v_rev_cohort` | Total revenue chart | MRR / Credit Top-up breakdown + SePay conversion funnel overlay | `Admin` | `adm-rev-range`, `adm-rev-export` | `report_export_rate` |
| A06 | `plans` | `AdminPlansPanel` | `admin_v_plans_diff` | Plan edit modal | Side-by-side Plan Quota Comparison matrix with live active-agency count | `Admin` | `adm-plan-edit`, `adm-plan-toggle` | `plan_edit_error_rate` |
| A07 | `invoices` | `AdminInvoicesPanel` | `admin_v_inv_quick_search` | Paginated table | Instant SePay reference code search + bulk export | `Admin` | `adm-inv-search`, `adm-inv-csv` | `invoice_lookup_speed` |
| A08 | `email` | `AdminEmailHubPanel` | `admin_v_email_audience` | Manual recipient composer | Role-segmented Audience Picker (`Owner` / `Manager` / `Creator` / `Client`) + test preview | `Admin` | `adm-mail-segment`, `adm-mail-send` | `campaign_compose_time` |
| A09 | `mailTemplates` | `AdminEmailHubPanel` (templates) | `admin_v_mail_tpl_grid` | Table list | Visual thumbnail gallery + variable validation badge | `Admin` | `adm-mtpl-edit`, `adm-mtpl-clone` | `template_edit_speed` |
| A10 | `mailBatches` | `AdminEmailHubPanel` (batches) | `admin_v_mail_batch_kpi` | Batch table | Delivery/Open rate progress bars + failed-recipient drilldown | `Admin` | `adm-mbatch-drill` | `issue_detection_speed` |
| A11 | `mailSuppressions` | `AdminMailSuppressionsPanel` | `admin_v_suppress_bulk` | Single-row actions | Bulk domain/reason filter + 1-click CSV export | `Admin` | `adm-sup-bulk`, `adm-sup-export` | `cleanup_time_sec` |
| A12 | `crawl` | `AdminCrawlConfigPanel` | `admin_v_crawl_status` | Raw config form | Live Source Health indicators + 1-click "Chạy test crawl" button | `Admin` | `adm-crawl-test`, `adm-crawl-save` | `crawl_config_success` |
| A13 | `trendReplay` | `AdminTrendReplayPanel` | `admin_v_trend_replay_ux` | Date-range replay form | Preset Replay scenarios + real-time job progress tracker | `Admin` | `adm-replay-preset`, `adm-replay-run` | `replay_completion_rate` |
| A14 | `trendPipeline` | `AdminCrawlConfigPanel` (pipeline) | `admin_v_pipeline_dag` | Step status list | Visual Pipeline Stage bar (Crawl → Clean → Score → Publish) with stage retry | `Admin` | `adm-pipe-retry-stage` | `pipeline_recovery_time` |
| A15 | `trends` | `AdminTrendPanel` | `admin_v_trends_curate` | Trend moderation table | Quick Pin/Hide toggles + Workspace adoption count column | `Admin` | `adm-trend-pin`, `adm-trend-hide` | `curation_actions_per_min` |
| A16 | `trendGraph` | `AdminTrendGraphPanel` | `admin_v_tgraph_inspect` | Full graph view | Cluster Anomaly Inspector + node quality filter | `Admin` | `adm-tgraph-filter`, `adm-tgraph-node` | `graph_audit_speed` |
| A17 | `academy` | `AdminAcademyPanel` | `admin_v_academy_stats` | Course CRUD table | Inline Completion Rate & Drop-off Lesson badge per course | `Admin` | `adm-acad-edit`, `adm-acad-publish` | `course_update_speed` |
| A18 | `blog` | `AdminBlogPanel` | `admin_v_blog_seo_check` | Editorial table | Inline SEO Score + Blog-to-Register attribution column | `Admin` | `adm-blog-edit`, `adm-blog-publish` | `editorial_publish_rate` |
| A19 | `abTesting` *(NEW)* | `AdminAbTestingPanel` | `admin_v_ab_console` | *(Baseline Control — Phase 2 deliverable)* | Unified A/B Console: Overview, Experiments, 8 Macro Flows, 6 Role Matrices, Trigger Heatmap, Journeys | `Admin` | `adm-ab-create`, `adm-ab-rollout`, `adm-ab-stop` | `experiment_decision_velocity` |

---

## Automated 100% Route Parity Contract

In Phase 4 (`test.md` TC-COV-01), a Vitest unit test reads `brandhub-web/src/routes/AppRoutes.tsx` and `brandhub-web/src/pages/admin/index.tsx` and asserts that **every non-redirect route component (98/98) and every Admin sub-view (18/18)** is registered in `brandhub-web/src/lib/ab/experimentRegistry.ts` with a valid `feature_key`, canonical `targetRoles`, and at least one `data-ab-trigger` selector. Any newly added page without an A/B registration fails CI until registered or explicitly exempted.
