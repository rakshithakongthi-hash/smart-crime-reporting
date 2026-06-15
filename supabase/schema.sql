-- =============================================
-- Smart Crime Reporting System — Supabase Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Drop existing tables (if any) ────────────────────
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS messages CASCADE;
DROP TABLE IF EXISTS complaint_assignments CASCADE;
DROP TABLE IF EXISTS evidence_files CASCADE;
DROP TABLE IF EXISTS complaints CASCADE;
DROP TABLE IF EXISTS police_officers CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ─── Enums ───────────────────────────────────────────
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS complaint_status CASCADE;
DROP TYPE IF EXISTS notification_type CASCADE;

CREATE TYPE user_role AS ENUM ('citizen', 'police', 'admin');
CREATE TYPE complaint_status AS ENUM (
  'submitted', 'under_review', 'assigned',
  'investigation', 'evidence', 'processing',
  'resolved', 'closed'
);
CREATE TYPE notification_type AS ENUM (
  'fir_submitted', 'fir_accepted', 'fir_assigned',
  'status_changed', 'case_closed', 'message', 'system'
);

-- ─── Profiles table ───────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        user_role   NOT NULL DEFAULT 'citizen',
  full_name   TEXT        NOT NULL,
  email       TEXT        UNIQUE NOT NULL,
  phone       TEXT,
  address     TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Police Officers table ────────────────────────────
CREATE TABLE IF NOT EXISTS police_officers (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  officer_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name        TEXT        NOT NULL,
  badge_number TEXT       UNIQUE,
  rank        TEXT        NOT NULL,
  station     TEXT        NOT NULL,
  phone       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Complaints table ─────────────────────────────────
CREATE TABLE IF NOT EXISTS complaints (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fir_number        TEXT UNIQUE NOT NULL,
  citizen_id        UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  description       TEXT NOT NULL,
  crime_type        TEXT NOT NULL,
  crime_category    TEXT,
  location          TEXT NOT NULL,
  incident_date     DATE NOT NULL,
  incident_time     TIME,
  status            complaint_status NOT NULL DEFAULT 'submitted',
  risk_score        INTEGER DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
  ai_category       TEXT,
  witness_name      TEXT,
  witness_contact   TEXT,
  witness_details   TEXT,
  investigation_notes TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Evidence Files table ─────────────────────────────
CREATE TABLE IF NOT EXISTS evidence_files (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  file_url    TEXT NOT NULL,
  file_type   TEXT NOT NULL,
  file_name   TEXT,
  file_size   BIGINT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Complaint Assignments table ──────────────────────
CREATE TABLE IF NOT EXISTS complaint_assignments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  officer_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (complaint_id, officer_id)
);

-- ─── Messages table ───────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complaint_id UUID REFERENCES complaints(id) ON DELETE CASCADE,
  sender_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content     TEXT NOT NULL,
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Notifications table ──────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  body        TEXT,
  type        notification_type NOT NULL DEFAULT 'system',
  is_read     BOOLEAN NOT NULL DEFAULT FALSE,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Audit Logs table ─────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action      TEXT NOT NULL,
  table_name  TEXT,
  record_id   UUID,
  old_data    JSONB,
  new_data    JSONB,
  ip_address  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes for performance ─────────────────────────
CREATE INDEX IF NOT EXISTS idx_complaints_citizen    ON complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status     ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_crime_type ON complaints(crime_type);
CREATE INDEX IF NOT EXISTS idx_complaints_created    ON complaints(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_complaint    ON messages(complaint_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender       ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user    ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read    ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_evidence_complaint    ON evidence_files(complaint_id);

-- ─── Drop update trigger/function if they already exist ───
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS update_complaints_updated_at ON complaints;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- ─── Updated_at trigger function ─────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at
  BEFORE UPDATE ON complaints
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─── Auto-create profile on signup ───────────────────
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user() CASCADE;

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Wrapped in exception block so ANY failure is silent:
  -- the auth.users INSERT always succeeds, client handles profile creation.
  BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
      COALESCE(NEW.raw_user_meta_data->>'role', 'citizen')::user_role
    )
    ON CONFLICT (id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    -- Silently ignore — client-side upsert will create the profile row
    NULL;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── Notification on complaint status change ─────────
DROP TRIGGER IF EXISTS on_complaint_status_change ON complaints;
DROP FUNCTION IF EXISTS notify_on_status_change() CASCADE;

CREATE OR REPLACE FUNCTION notify_on_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO notifications (user_id, title, body, type)
    VALUES (
      NEW.citizen_id,
      'Complaint Status Updated',
      'Your complaint ' || NEW.fir_number || ' status changed to: ' || NEW.status,
      'status_changed'
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_complaint_status_change
  AFTER UPDATE OF status ON complaints
  FOR EACH ROW EXECUTE FUNCTION notify_on_status_change();

-- =============================================
-- Row Level Security (RLS) Policies
-- =============================================

ALTER TABLE profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints             ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence_files         ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_assignments  ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages               ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications          ENABLE ROW LEVEL SECURITY;
ALTER TABLE police_officers        ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs             ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read own; admins can read all
CREATE POLICY "profiles_own_read"    ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_own_update"  ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_own_insert"  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_admin_all"   ON profiles FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Complaints: citizens see own; police/admin see all
CREATE POLICY "complaints_citizen_own" ON complaints FOR SELECT
  USING (citizen_id = auth.uid());
CREATE POLICY "complaints_citizen_insert" ON complaints FOR INSERT
  WITH CHECK (citizen_id = auth.uid());
CREATE POLICY "complaints_police_read" ON complaints FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('police','admin')));
CREATE POLICY "complaints_police_update" ON complaints FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('police','admin')));

-- Evidence: linked complaint owner or police/admin
CREATE POLICY "evidence_citizen_own" ON evidence_files FOR SELECT
  USING (EXISTS (SELECT 1 FROM complaints WHERE complaints.id = evidence_files.complaint_id AND complaints.citizen_id = auth.uid()));
CREATE POLICY "evidence_police_read" ON evidence_files FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('police','admin')));
CREATE POLICY "evidence_insert_own"  ON evidence_files FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM complaints WHERE complaints.id = complaint_id AND complaints.citizen_id = auth.uid()));

-- Messages: sender or receiver can read
CREATE POLICY "messages_read" ON messages FOR SELECT
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());
CREATE POLICY "messages_insert" ON messages FOR INSERT
  WITH CHECK (sender_id = auth.uid());

-- Notifications: own only
CREATE POLICY "notifications_own" ON notifications FOR SELECT
  USING (user_id = auth.uid());
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE
  USING (user_id = auth.uid());

-- Police officers: readable by all authenticated
CREATE POLICY "officers_readable" ON police_officers FOR SELECT
  USING (auth.role() = 'authenticated');
CREATE POLICY "officers_admin_manage" ON police_officers FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Audit logs: admin only
CREATE POLICY "audit_admin_only" ON audit_logs FOR SELECT
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
