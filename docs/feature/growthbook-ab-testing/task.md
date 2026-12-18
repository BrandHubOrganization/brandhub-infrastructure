# GrowthBook SDK A/B Testing & Behavioral Analytics — Sequential Implementation Checklist (`task.md`)

> **Version:** v2.0 — 100% Coverage (**8 Macro Flows + 6 Canonical Roles + 98 Route Components + 18 Admin Sub-Views = 115 Screens**)  
> **Reference:** [`spec.md`](./spec.md) · [`web-page-catalog.md`](./web-page-catalog.md) · [`plan.md`](./plan.md) · [`test.md`](./test.md)  
> **Execution Rule:** Execute Phase-by-Phase in strict order using TDD. Strictly use canonical roles (`Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`).

---

## Phase 0 — Infrastructure, Database & API Gateway

- [ ] **0.1. PostgreSQL Migration**
  - Create `brandhub-infrastructure/database/migrations/2026-12-07-ab-testing-experiments.sql` defining `ab_experiments` (with `scope`, `flow_id`, `flow_steps`, `attribution_window_days`), `ab_experiment_variants`, `ab_experiment_daily_stats`, `ab_flow_funnel_stats`, `ab_trigger_daily_stats`, `ab_journey_daily_stats`.
  - Apply migration locally and verify table constraints, unique keys, and indexes.
- [ ] **0.2. MongoDB Collection & TTL Index**
  - Update `brandhub-infrastructure/database/init/init-mongo.js` to create `ab_events` with 90-day TTL on `createdAt` and compound indexes `{ processed: 1, createdAt: 1 }`, `{ experimentKey: 1, variantKey: 1, eventType: 1, createdAt: -1 }`, `{ flowId: 1, stepKey: 1, variantKey: 1, createdAt: -1 }`, `{ triggerId: 1, pagePath: 1, role: 1, createdAt: -1 }`.
- [ ] **0.3. API Gateway Routing & Rate Limiting**
  - Update `brandhub-api-gateway/src/main/resources/application.yml` and `application-prod.yml`:
    - Add public route `experiments-public` for `/api/v1/public/experiments/**` (`GET,POST`) with IP `RateLimit` (`publicIp: true`).
    - Verify `/api/v1/admin/experiments/**` enforces `JwtAuthFilter` + `ADMIN` role.

---

## Phase 1 — Backend GrowthBook Payload, Event Ingest, Funnel & Statistics Engine (`brandhub-business-service`)

- [ ] **1.1. Entities, Mongo Document & Repositories**
  - Create JPA entities: `AbExperiment`, `AbExperimentVariant`, `AbExperimentDailyStat`, `AbFlowFunnelStat`, `AbTriggerDailyStat`, `AbJourneyDailyStat`.
  - Create Mongo document `AbEventDocument` and Spring Data repositories.
- [ ] **1.2. GrowthBook Feature JSON Payload Service + Redis Cache**
  - Implement `GrowthBookFeaturePayloadService` exporting both `MACRO_FLOW` and `MICRO_PAGE` experiments into valid GrowthBook SDK JSON (`defaultValue`, `rules`, `condition`, `hashAttribute`, `seed`, `weights`, `coverage`, `namespace`).
  - Cache in Redis `ab:features:v1` (TTL 60s) with immediate eviction on Admin mutations.
- [ ] **1.3. Event Batch Ingestion Service**
  - Implement `AbEventIngestionService` for `POST /api/v1/public/experiments/events/batch` (max 50/batch, PII strip, `:id` path normalization, bot UA filter, `identity_stitch` handling, `isQaOverride` stamping for `Admin`).
- [ ] **1.4. Rollup Scheduler & Statistical Engine**
  - Implement `AbRollupScheduler` (5-min schedule) aggregating unprocessed non-QA `ab_events` into `ab_experiment_daily_stats`, `ab_flow_funnel_stats` (cross-page funnel steps + median cycle time), `ab_trigger_daily_stats`, and `ab_journey_daily_stats`.
  - Implement `AbStatisticsEngine` (Two-Proportion Z-test, 95% CI, Chi-Square SRM `p < 0.001`, Peeking Gate `minSampleSize` & `minDurationDays`).
- [ ] **1.5. Public & Admin REST Controllers + Tests**
  - Implement `PublicExperimentController` and `AdminExperimentController` (all 10 endpoints including `/flows/{flowId}/funnel` and `/behavior/roles`).
  - Write unit & MockMvc tests (`mvn test` green).

---

## Phase 2 — GrowthBook SDK, Registry, Auto-Tracking & `Admin → A/B Testing` Console (`brandhub-web`)

- [ ] **2.1. Install SDK & Build Typed Experiment Registry**
  - Run `npm install @growthbook/growthbook-react` in `brandhub-web`.
  - Create `src/lib/experiments/experimentRegistry.ts` registering **100% of 8 Macro Flows + 98 Route Components + 18 Admin Sub-Views** matching [`web-page-catalog.md`](./web-page-catalog.md).
  - Create `growthbookClient.ts` (300ms timeout, Control fallback, `trackingCallback` → `AbEventQueue` + GA4 + Clarity), `abEventQueue.ts` (5s batch + `pagehide` beacon, Decree 13/2023 opt-out, Rage Click & Back Bounce detectors), `ExperimentProvider.tsx`, `useBrandHubExperiment.ts`, `useMacroFlowExperiment.ts`.
- [ ] **2.2. Wire Global Auto-Instrumentation**
  - Mount `<ExperimentProvider>` in `src/App.tsx`; connect `[data-ab-trigger]` click delegation, `AnalyticsTracker` page transitions, `analytics.ts` conversion forwarding, and `identity_stitch` on login/register success.
- [ ] **2.3. Build `Admin → A/B Testing` Console (6 Sub-Tabs)**
  - Add `"abTesting"` view to `src/pages/admin/index.tsx` and Admin navigation sidebar.
  - Create `adminAbTestingService.ts` and `src/pages/admin/components/ab-testing/AdminAbTestingPanel.tsx` with 6 sub-tabs:
    1. **Experiment Manager** (`ExperimentCreateEditDialog.tsx`, `MACRO_FLOW` / `MICRO_PAGE` filter, Domain D1–D12 filter, Kill-Switch).
    2. **Statistical Scorecard** (`ExperimentScorecardView.tsx`: Z-test, 95% CI, SRM alert, Guardrails, Peeking Gate, Rollout Winner 100%).
    3. **Macro System Flows (`FLOW-01` → `FLOW-08`)** (`MacroFlowFunnelView.tsx`: step-by-step Variant A vs B funnel & median cycle time).
    4. **6-Role Behavior Matrix** (`RoleBehaviorMatrixView.tsx`: dedicated tabs/cards for `Guest`, `Owner`, `Manager`, `Creator`, `Client`, `Admin`).
    5. **CTA & Friction Leaderboard** (`TriggerLeaderboardView.tsx`: top `data-ab-trigger`, CTR, post-click conversion, Rage/Dead Click & Back Bounce).
    6. **QA Override Debugger** (`QaOverrideDrawer.tsx`).
  - Add key-parallel `vi.json` & `en.json` translations and verify Light/Dark mode tokens.

---

## Phase 3 — 100% Web Page & Macro Flow Instrumentation (`brandhub-web`)

### Wave 3A — D1 Public/SEO/Academy/Fallback (17) + D2 Auth/Onboarding/Invites (10) + D10 Billing (3) + `FLOW-01` & `FLOW-02`
- [ ] **3A.1. Macro Flows `FLOW-01` & `FLOW-02`:** Wire `flow_01_guest_activation` (`ns_acquisition`, `identity_stitch`) and `flow_02_agency_monetization` (`ns_monetization`) funnel step emitters across all constituent pages.
- [ ] **3A.2. D1 Public & Viral Share (6):** `LandingPage` (`pub_landing_hero_cta`), `GuestMediaPackagePage` (`pub_guest_pkg_review`), `PublicSurveyPage` (`pub_survey_format`), `MailUnsubscribePage` (`pub_mail_unsub_prefs`), `PrivacyPolicyPage` (`pub_privacy_summary`), `TermsOfServicePage` (`pub_terms_toc_nav`).
- [ ] **3A.3. D1 SEO, Help, Academy & Fallback (11):** `HelpFaqPage` (`pub_faq_role_filter`), `BlogHubPage` (`pub_blog_hub_layout`), `BlogPostPage` (`pub_blog_post_cta`), `ToolsHubPage` (`pub_tools_hub_filter`), `PublicToolDetailPage` (`pub_tool_result_gate`), `SolutionsHubPage` (`pub_solutions_compare`), `SolutionDetailPage` (`pub_solution_roi_calc`), `GlossaryHubPage` (`pub_glossary_search`), `AcademyHubPage` (`pub_academy_path_ui`), `AcademyLessonPage` (`pub_academy_lesson_action`), `NotFoundRoute` (`pub_404_recovery`).
- [ ] **3A.4. D2 Auth, Onboarding & Invites (10):** `LoginPage` (`auth_login_sso_order`), `RegisterPage` (`auth_register_friction`), `VerifyOtpPage` (`auth_otp_ux`), `TwoFactorVerifyPage` (`auth_2fa_input_ux`), `ForgotPasswordPage` (`auth_forgot_guidance`), `ResetPasswordPage` (`auth_reset_strength_ui`), `ActivateAccountPage` (`auth_activate_welcome`), `OAuthCallbackPage` (`auth_oauth_handoff`), `OnboardingPage` (`onboard_flow_mode`), `AcceptInvitationPage` (`invite_accept_preview`).
- [ ] **3A.5. D10 Subscription & SePay Billing (3):** `SubscriptionPlansPage` (`billing_plans_anchoring`), `SubscriptionCheckoutPage` (`billing_sepay_qr_ux`), `SubscriptionInvoicesPage` (`billing_invoices_export`).

### Wave 3B — D3 Dashboards/Workspace (10) + D4 Agency/Clients (14) + D5 Commercial/Requests (4) + `FLOW-03`
- [ ] **3B.1. Macro Flow `FLOW-03`:** Wire `flow_03_commercial_delivery` (`ns_commercial`) connecting Client → MediaPackage → Guest Share → Campaign Deploy → Task List.
- [ ] **3B.2. D3 Dashboards & Workspace Core (10):** `DashboardRoute` (`dash_global_priority`), `WorkspacePage` (`ws_list_layout`), `CreateWorkspacePage` (`ws_create_template_first`), `WorkspaceDashboardPage` (`ws_dash_widgets`), `WorkspaceSettingsPage` (`ws_settings_brand_setup`), `WorkspaceMembersPage` (`ws_members_invite_ux`), `WorkspaceClientsPage` (`ws_clients_portal_cta`), `WorkspaceClientProfilePage` (`ws_client_profile_ai_sync`), `WorkspaceTemplatesPage` (`ws_templates_preview`), `PortalPage` (`ws_client_portal_view`).
- [ ] **3B.3. D4 Agency Management (9):** `AgencyPage` (`agency_hub_cards`), `CreateAgencyPage` (`agency_create_guided`), `AgencyDashboardPage` (`agency_dash_health`), `AgencyDetailPage` (`agency_detail_nav`), `DirectoryPage` (`agency_collab_filter`), `AgencyMediaPackagePage` (`agency_pkg_pipeline`), `AgencyInvitationsPage` (`agency_invites_manage`), `AgencyMembersPage` (`agency_members_roles`), `AgencyCreditPage` (`agency_credit_topup`).
- [ ] **3B.4. D4 Client Management (5):** `ClientListPage` (`client_list_view`), `ClientCreatePage` (`client_create_express`), `ClientDetailPage` (`client_detail_360`), `ClientInvitationsPage` (`client_invites_clarity`), `ClientProfileListPage` (`client_profiles_switcher`).
- [ ] **3B.5. D5 Media Package, Campaign & Requests (4):** `MediaPackagePage` (`pkg_builder_flow`), `CampaignPage` (`campaign_board_view`), `CampaignPartnersPage` (`campaign_partners_match`), `WorkspaceRequestPage` (`req_brief_composer`).

### Wave 3C — D6 Tasks & 8 Specialized Editors (12) + D7 AI/Trends/Video (7) + D8 Publishing/Social (4) + `FLOW-04`, `FLOW-05`, `FLOW-06`
- [ ] **3C.1. Macro Flows `FLOW-04`, `FLOW-05` & `FLOW-06`:** Wire `flow_04_content_production` (`ns_production`), `flow_05_approval_to_publish` (`ns_publishing`), and `flow_06_trend_to_remix` (`ns_ai_trends`).
- [ ] **3C.2. D6 Task Core & Approvals (4):** `TaskListPage` (`task_list_default_view`), `TaskApprovalsPage` (`approvals_inline_review`), `TaskDetailPage` (`task_detail_action_bar`), `EditorPage` (`standalone_editor_quick_pub`).
- [ ] **3C.3. D6 All 8 Specialized Task Editors (8):** `TaskEditorPage` (`task_editor_ai_copilot`), `EventEditorPage` (`editor_event_checklist`), `PressEditorPage` (`editor_press_structure`), `KolEditorPage` (`editor_kol_brief_pack`), `WorkshopEditorPage` (`editor_workshop_agenda`), `NewsletterEditorPage` (`editor_newsletter_preview`), `SurveyEditorPage` (`editor_survey_templates`), `TaskVideoWorkspacePage` (`editor_video_storyboard`).
- [ ] **3C.4. D7 AI Studio, Trends & Video Templates (7):** `StudioPage` (`ai_studio_prompt_ux`), `WorkspaceTrendsPage` (`ws_trends_action_cta`), `WorkspaceTrendGraphPage` (`ws_trend_graph_controls`), `TrendsPage` (`global_trends_digest`), `AmbassadorsPage` (`ai_ambassador_wizard`), `KnowledgeBasePage` (`ai_kb_ingest_ux`), `ProductVideoTemplatesPage` (`ai_video_tpl_preview`).
- [ ] **3C.5. D8 Publishing, Calendar & Social (4):** `CalendarPage` (`pub_calendar_density`), `PostDashboardPage` (`pub_dashboard_triage`), `PostDetailPage` (`pub_post_detail_insights`), `SocialAccountsPage` (`social_connect_guided` — strictly Facebook, Instagram, TikTok, Threads).

### Wave 3D — D9 Library/Chat/Mail (8) + D11 Settings/Notifications (5) + D12 Admin (5 Standalone + 18 Sub-Views) + `FLOW-07`, `FLOW-08`
- [ ] **3D.1. Macro Flows `FLOW-07` & `FLOW-08`:** Wire `flow_07_collab_assets` (`ns_collaboration`) and `flow_08_admin_ops_triage` (`ns_admin_ops`).
- [ ] **3D.2. D9 Library, Chat & Mail Hub (8):** `ContentLibraryPage` (`lib_asset_discovery`), `WorkspaceChatPage` (`chat_task_bridge`), `MailTemplatesPage` (`mail_ws_tpl_gallery`), `MailTemplateEditPage` (`mail_editor_var_helper`), `MailBatchesPage` (`mail_batches_funnel`), `MailSuppressionsPage` (`mail_suppress_clarity`), `AgencyMailTemplatesPage` (`mail_agency_sync_ws`), `AgencyMailSuppressionsPage` (`mail_agency_suppress_scope`).
- [ ] **3D.3. D11 Account Settings & Notifications (5):** `ProfilePage` (`settings_profile_lang_ux`), `SecurityPage` (`settings_2fa_nudge`), `ConnectionsPage` (`settings_connections_health`), `NotificationSettingsPage` (`settings_notif_presets`), `NotificationsPage` (`notif_inbox_triage`).
- [ ] **3D.4. D12 Standalone Admin Routes (5):** `AdminInvoicesPage` (`admin_invoices_reconcile`), `SystemHealthPage` (`admin_health_alert_first`), `CreditPricesPage` (`admin_credit_margin_sim`), `WorkspaceTemplateLibraryPage` (`admin_ws_tpl_adoption`), `AdminGuidePage` (`admin_guide_runbook`).
- [ ] **3D.5. D12 All 18 `/admin?view=...` Sub-Views (18):** Wire `admin_v_overview_layout` (`overview`), `admin_v_users_triage` (`users`), `admin_v_agency_health` (`agency`), `admin_v_mod_split_queue` (`moderation`), `admin_v_rev_cohort` (`revenue`), `admin_v_plans_diff` (`plans`), `admin_v_inv_quick_search` (`invoices`), `admin_v_email_audience` (`email`), `admin_v_mail_tpl_grid` (`mailTemplates`), `admin_v_mail_batch_kpi` (`mailBatches`), `admin_v_suppress_bulk` (`mailSuppressions`), `admin_v_crawl_status` (`crawl`), `admin_v_trend_replay_ux` (`trendReplay`), `admin_v_pipeline_dag` (`trendPipeline`), `admin_v_trends_curate` (`trends`), `admin_v_tgraph_inspect` (`trendGraph`), `admin_v_academy_stats` (`academy`), `admin_v_blog_seo_check` (`blog`).

---

## Phase 4 — Mobile SDK Parity & Production QA Hardening (`brandhub-mobile-app` + CI Parity)

- [ ] **4.1.** Install `@growthbook/growthbook-react` in `brandhub-mobile-app` and create `growthbookClient.ts` + `ExperimentProvider.tsx` (`platform: "MOBILE"`, `AsyncStorage` `anonymousId`, Decree 13/2023 `setAnalyticsConsent`).
- [ ] **4.2.** Add optional `abTrigger?: string` prop to `ThemedButton` and `HeroHeader`; forward `brandhub-mobile-app/src/lib/analytics.ts` conversions to `abEventQueue`.
- [ ] **4.3.** Instrument core Mobile screens (`DashboardScreen`, `TaskListScreen`, `TaskDetailScreen`, `TaskUploadScreen`, `ApprovalScreen`, `AiPostStudioScreen`, `SocialTrendsScreen`, `SubscriptionPlansScreen`, `MediaLibraryScreen`) and add A/B summary link in `AdminMoreScreen`.
- [ ] **4.4.** Add Vitest **100% Route Coverage Parity Test (`COV-AB-01`)** asserting 98/98 routes in `AppRoutes.tsx` and 18/18 sub-views in `pages/admin/index.tsx` are registered in `experimentRegistry.ts`.
- [ ] **4.5.** Execute full QA verification matrix in [`test.md`](./test.md) including 7-day A/A sanity check and SRM verification.
