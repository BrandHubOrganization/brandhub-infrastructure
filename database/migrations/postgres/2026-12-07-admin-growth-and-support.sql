-- BrandHub Admin Growth, Commercial Launch & Live Support System
-- Covers:
-- 1. Vouchers & Flash Sales (SePay VietQR Subscription & AI Credit discounts)
-- 2. UTM Attribution & Ads ROI (CAC / ROAS)
-- 3. In-App Growth Banners & Announcement Bar
-- 4. Referral & Affiliate Program
-- 5. Retention Radar & Audited Trial/Credit Grants
-- 6. Enterprise Leads & NPS Feedback
-- 7. Live Support Messaging (User/Guest <-> Admin)

CREATE TABLE IF NOT EXISTS growth_vouchers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    discount_type VARCHAR(24) NOT NULL DEFAULT 'PERCENT',   -- PERCENT | FIXED_VND | BONUS_CREDITS
    discount_value NUMERIC(14,2) NOT NULL DEFAULT 0,
    max_discount_vnd NUMERIC(14,2),
    min_order_vnd NUMERIC(14,2) DEFAULT 0,
    applicable_scope VARCHAR(32) NOT NULL DEFAULT 'ALL',    -- ALL | SUBSCRIPTION | CREDIT_TOPUP | ANNUAL_ONLY
    max_uses INT NOT NULL DEFAULT 100,
    max_uses_per_agency INT NOT NULL DEFAULT 1,
    used_count INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    starts_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS growth_voucher_redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    voucher_id UUID NOT NULL REFERENCES growth_vouchers(id) ON DELETE CASCADE,
    voucher_code VARCHAR(64) NOT NULL,
    agency_id UUID,
    user_id UUID,
    order_id VARCHAR(120),
    discount_amount_vnd NUMERIC(14,2) NOT NULL DEFAULT 0,
    net_revenue_vnd NUMERIC(14,2) NOT NULL DEFAULT 0,
    redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS growth_ad_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    channel VARCHAR(64) NOT NULL,                           -- FACEBOOK_ADS | TIKTOK_ADS | GOOGLE_ADS | SEO | AFFILIATE
    utm_campaign VARCHAR(120) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    spend_vnd NUMERIC(16,2) NOT NULL DEFAULT 0,
    impressions BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',           -- ACTIVE | PAUSED | ENDED
    started_at DATE,
    ended_at DATE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS growth_utm_attributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    anonymous_id VARCHAR(128) NOT NULL,
    user_id UUID,
    agency_id UUID,
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(120),
    utm_content VARCHAR(120),
    click_id VARCHAR(160),                                  -- fbclid / ttclid / gclid
    landing_path VARCHAR(200),
    referral_code VARCHAR(64),
    signed_up BOOLEAN NOT NULL DEFAULT FALSE,
    activated_workspace BOOLEAN NOT NULL DEFAULT FALSE,
    paid_sepay BOOLEAN NOT NULL DEFAULT FALSE,
    revenue_vnd NUMERIC(16,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_growth_utm_anon ON growth_utm_attributions (anonymous_id);
CREATE INDEX IF NOT EXISTS idx_growth_utm_campaign ON growth_utm_attributions (utm_campaign);

CREATE TABLE IF NOT EXISTS growth_banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    message VARCHAR(500) NOT NULL,
    cta_label VARCHAR(80),
    cta_url VARCHAR(255),
    voucher_code VARCHAR(64),
    placement VARCHAR(32) NOT NULL DEFAULT 'TOP_BAR',       -- TOP_BAR | DASHBOARD_CARD | MODAL
    theme_tone VARCHAR(24) NOT NULL DEFAULT 'BRAND',        -- BRAND | PROMO | INFO | WARNING
    target_roles TEXT NOT NULL DEFAULT '[]',                -- JSON array of canonical roles
    active BOOLEAN NOT NULL DEFAULT TRUE,
    starts_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    impressions BIGINT NOT NULL DEFAULT 0,
    clicks BIGINT NOT NULL DEFAULT 0,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS growth_referrals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    referrer_user_id UUID,
    referrer_label VARCHAR(160) NOT NULL,
    referral_code VARCHAR(64) NOT NULL UNIQUE,
    referred_signups INT NOT NULL DEFAULT 0,
    referred_paid_orders INT NOT NULL DEFAULT 0,
    reward_type VARCHAR(24) NOT NULL DEFAULT 'AI_CREDITS',  -- AI_CREDITS | COMMISSION_VND
    reward_amount NUMERIC(14,2) NOT NULL DEFAULT 200,
    pending_payout_vnd NUMERIC(16,2) NOT NULL DEFAULT 0,
    paid_out_vnd NUMERIC(16,2) NOT NULL DEFAULT 0,
    status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',           -- ACTIVE | PAUSED
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS growth_retention_grants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_agency_id UUID,
    target_user_email VARCHAR(160),
    grant_type VARCHAR(32) NOT NULL,                        -- TRIAL_PRO_14D | BONUS_AI_CREDITS | WINBACK_VOUCHER
    grant_value INT NOT NULL DEFAULT 0,
    reason VARCHAR(400) NOT NULL,
    granted_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS growth_leads_nps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kind VARCHAR(24) NOT NULL,                              -- ENTERPRISE_LEAD | NPS_FEEDBACK | CHECKOUT_EXIT
    role VARCHAR(24) NOT NULL DEFAULT 'Guest',
    contact_name VARCHAR(160),
    contact_email VARCHAR(160),
    contact_phone VARCHAR(40),
    company_name VARCHAR(200),
    team_size VARCHAR(64),
    nps_score INT,                                          -- 0..10
    message TEXT,
    status VARCHAR(24) NOT NULL DEFAULT 'NEW',              -- NEW | CONTACTED | DEMO | WON | LOST | REVIEWED
    admin_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_growth_leads_kind_status ON growth_leads_nps (kind, status);

CREATE TABLE IF NOT EXISTS support_conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    guest_session_token VARCHAR(128),
    user_id UUID,
    sender_name VARCHAR(160) NOT NULL,
    sender_email VARCHAR(160),
    sender_role VARCHAR(24) NOT NULL DEFAULT 'Guest',       -- Guest | Owner | Manager | Creator | Client | Admin
    subject VARCHAR(255) NOT NULL,
    category VARCHAR(48) NOT NULL DEFAULT 'GENERAL',        -- GENERAL | BILLING_SEPAY | TECHNICAL | ENTERPRISE
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',             -- OPEN | PENDING_USER | RESOLVED
    unread_admin_count INT NOT NULL DEFAULT 1,
    unread_user_count INT NOT NULL DEFAULT 0,
    last_message_preview VARCHAR(300),
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_conv_status_last ON support_conversations (status, last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_support_conv_user ON support_conversations (user_id);
CREATE INDEX IF NOT EXISTS idx_support_conv_guest ON support_conversations (guest_session_token);

CREATE TABLE IF NOT EXISTS support_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(16) NOT NULL,                       -- USER | ADMIN | SYSTEM
    sender_id UUID,
    sender_name VARCHAR(160) NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_support_msg_conv_created ON support_messages (conversation_id, created_at ASC);
