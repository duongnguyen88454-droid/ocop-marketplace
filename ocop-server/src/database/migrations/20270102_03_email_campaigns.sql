-- Migration: Chiến dịch Email giới thiệu đặc sản theo mùa
-- Bổ sung cờ đồng ý nhận email quảng bá trên users và tạo 2 bảng email_campaigns, email_campaign_recipients.

BEGIN;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS marketing_email_opt_in boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS email_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NULL REFERENCES collections(id) ON DELETE SET NULL,
  created_by uuid NOT NULL REFERENCES users(id),
  subject varchar(255) NOT NULL,
  headline varchar(255) NOT NULL,
  body_text text NOT NULL,
  banner_url text NULL,
  cta_label varchar(120) NOT NULL DEFAULT 'Khám phá Bộ sưu tập ngay',
  cta_url text NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'DRAFT'
    CHECK (status IN ('DRAFT', 'SCHEDULED', 'SENDING', 'COMPLETED', 'CANCELLED')),
  scheduled_at timestamptz NULL,
  sent_at timestamptz NULL,
  cancel_reason text NULL,
  total_recipients integer NOT NULL DEFAULT 0,
  sent_count integer NOT NULL DEFAULT 0,
  failed_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_campaigns_status_scheduled
  ON email_campaigns (status, scheduled_at);

CREATE INDEX IF NOT EXISTS idx_email_campaigns_collection_id
  ON email_campaigns (collection_id);

CREATE TABLE IF NOT EXISTS email_campaign_recipients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES email_campaigns(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email varchar(255) NOT NULL,
  recipient_name varchar(255) NOT NULL,
  status varchar(20) NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
  error_message text NULL,
  sent_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_email_campaign_recipients_campaign_user UNIQUE (campaign_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_email_campaign_recipients_campaign_status
  ON email_campaign_recipients (campaign_id, status);

COMMIT;

