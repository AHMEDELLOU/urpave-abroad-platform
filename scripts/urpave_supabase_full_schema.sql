-- =============================================================================
-- Urpave Abroad — full Supabase schema (paste into SQL Editor)
-- Derived from: docker-compose, api_gateway, generate_docs, student/admin UIs
-- Includes: auth-linked profiles, catalog, applications, documents, payments,
--            notifications, recommendations, AI assistant threads, appointments,
--            support tickets, Storage bucket policies, RLS.
-- =============================================================================
-- Run once on a fresh project, or adjust names if objects already exist.
-- After run: set your first admin with:
--   UPDATE public.profiles SET role = 'admin' WHERE id = '<auth-user-uuid>';
-- =============================================================================

-- Extensions (gen_random_uuid; harmless if already present)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- ENUM types
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('student', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.application_status AS ENUM (
    'draft', 'submitted', 'under_review', 'missing_documents',
    'approved', 'rejected', 'withdrawn'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.document_review_status AS ENUM (
    'pending', 'accepted', 'rejected', 'needs_update'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.payment_status AS ENUM (
    'pending', 'processing', 'paid', 'failed', 'refunded', 'cancelled'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.appointment_status AS ENUM (
    'scheduled', 'completed', 'cancelled', 'no_show'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.support_ticket_status AS ENUM (
    'open', 'assigned', 'resolved', 'closed'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- -----------------------------------------------------------------------------
-- Helper: role lookup (SECURITY DEFINER — bypasses RLS on profiles)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.role
  FROM public.profiles p
  WHERE p.id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- Profiles (1:1 with auth.users — RBAC for student vs admin apps)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email text,
  first_name text,
  last_name text,
  full_name text,
  phone text,
  date_of_birth date,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'student',
  nationality text,
  preferred_locale text DEFAULT 'en',
  onboarding_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS profiles_role_idx ON public.profiles (role);

-- -----------------------------------------------------------------------------
-- Universities & programs (university_service + browse flows)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.universities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  country text NOT NULL,
  city text,
  website_url text,
  description text,
  is_partner boolean NOT NULL DEFAULT false,
  ranking_hint int,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id uuid NOT NULL REFERENCES public.universities (id) ON DELETE CASCADE,
  title text NOT NULL,
  degree_level text NOT NULL,
  field_of_study text,
  language_of_instruction text,
  tuition_currency text DEFAULT 'USD',
  tuition_amount_cents int,
  intake_terms text[],
  is_active boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS programs_university_idx ON public.programs (university_id);
CREATE INDEX IF NOT EXISTS programs_active_idx ON public.programs (is_active);

-- -----------------------------------------------------------------------------
-- Applications (application_service + ApplicationWizard / dashboards)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  program_id uuid REFERENCES public.programs (id) ON DELETE SET NULL,
  status public.application_status NOT NULL DEFAULT 'draft',
  wizard_step int NOT NULL DEFAULT 1 CHECK (wizard_step >= 1 AND wizard_step <= 10),
  progress_percent int NOT NULL DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
  personal_details jsonb NOT NULL DEFAULT '{}'::jsonb,
  study_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  academic_background jsonb NOT NULL DEFAULT '{}'::jsonb,
  target_countries text[] NOT NULL DEFAULT '{}'::text[],
  primary_destination text,
  ai_fit_score int CHECK (ai_fit_score IS NULL OR (ai_fit_score >= 0 AND ai_fit_score <= 100)),
  admin_notes text,
  submitted_at timestamptz,
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS applications_student_idx ON public.applications (student_id);
CREATE INDEX IF NOT EXISTS applications_status_idx ON public.applications (status);
CREATE INDEX IF NOT EXISTS applications_program_idx ON public.applications (program_id);

-- -----------------------------------------------------------------------------
-- Documents (document metadata; files live in Storage bucket `documents`)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.applications (id) ON DELETE SET NULL,
  storage_bucket text NOT NULL DEFAULT 'documents',
  storage_path text NOT NULL,
  original_filename text NOT NULL,
  mime_type text,
  size_bytes bigint CHECK (size_bytes IS NULL OR size_bytes >= 0),
  document_category text,
  review_status public.document_review_status NOT NULL DEFAULT 'pending',
  admin_note text,
  reviewed_by uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (storage_bucket, storage_path)
);

CREATE INDEX IF NOT EXISTS documents_student_idx ON public.documents (student_id);
CREATE INDEX IF NOT EXISTS documents_application_idx ON public.documents (application_id);
CREATE INDEX IF NOT EXISTS documents_review_idx ON public.documents (review_status);

-- -----------------------------------------------------------------------------
-- Payments (student/admin APIs reference payments)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.applications (id) ON DELETE SET NULL,
  amount_cents int NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  status public.payment_status NOT NULL DEFAULT 'pending',
  installment_index int NOT NULL DEFAULT 1 CHECK (installment_index >= 1),
  due_date date,
  paid_at timestamptz,
  provider text,
  provider_reference text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payments_student_idx ON public.payments (student_id);
CREATE INDEX IF NOT EXISTS payments_status_idx ON public.payments (status);

-- -----------------------------------------------------------------------------
-- Notifications (in-app; email can be driven by Edge Functions / workers)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title text NOT NULL,
  body text,
  category text NOT NULL DEFAULT 'application',
  read_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_user_idx ON public.notifications (user_id);
CREATE INDEX IF NOT EXISTS notifications_unread_idx ON public.notifications (user_id) WHERE read_at IS NULL;

-- -----------------------------------------------------------------------------
-- Program recommendations (recommendation_service cache / explainability)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.program_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  program_id uuid NOT NULL REFERENCES public.programs (id) ON DELETE CASCADE,
  score numeric(6,3) NOT NULL CHECK (score >= 0),
  rank int NOT NULL DEFAULT 0,
  reason text,
  model_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, program_id)
);

CREATE INDEX IF NOT EXISTS program_recommendations_student_idx ON public.program_recommendations (student_id);

-- -----------------------------------------------------------------------------
-- AI assistant (Agent service — persisted threads/messages)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.applications (id) ON DELETE SET NULL,
  title text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.ai_conversations (id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system', 'tool')),
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ai_messages_conversation_idx ON public.ai_messages (conversation_id, created_at);

-- -----------------------------------------------------------------------------
-- Appointments (visa prep / consultations from student dashboard)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  status public.appointment_status NOT NULL DEFAULT 'scheduled',
  location text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS appointments_student_idx ON public.appointments (student_id);

-- -----------------------------------------------------------------------------
-- Support tickets (admin dashboard “tickets” style workflows)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.support_tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  subject text NOT NULL,
  body text,
  status public.support_ticket_status NOT NULL DEFAULT 'open',
  assigned_to uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  priority int NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 4),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS support_tickets_status_idx ON public.support_tickets (status);

-- -----------------------------------------------------------------------------
-- Activity log (timeline / “Recent activity” feeds, optional Kafka mirror)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles (id) ON DELETE SET NULL,
  subject_user_id uuid REFERENCES public.profiles (id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.applications (id) ON DELETE CASCADE,
  event_type text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS activity_events_subject_idx ON public.activity_events (subject_user_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- updated_at trigger
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS universities_set_updated_at ON public.universities;
CREATE TRIGGER universities_set_updated_at BEFORE UPDATE ON public.universities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS programs_set_updated_at ON public.programs;
CREATE TRIGGER programs_set_updated_at BEFORE UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS applications_set_updated_at ON public.applications;
CREATE TRIGGER applications_set_updated_at BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS documents_set_updated_at ON public.documents;
CREATE TRIGGER documents_set_updated_at BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS payments_set_updated_at ON public.payments;
CREATE TRIGGER payments_set_updated_at BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS ai_conversations_set_updated_at ON public.ai_conversations;
CREATE TRIGGER ai_conversations_set_updated_at BEFORE UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS appointments_set_updated_at ON public.appointments;
CREATE TRIGGER appointments_set_updated_at BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS support_tickets_set_updated_at ON public.support_tickets;
CREATE TRIGGER support_tickets_set_updated_at BEFORE UPDATE ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Auth: auto-create profile on signup
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_first text;
  v_last text;
  v_phone text;
  v_dob date;
  v_full text;
BEGIN
  v_first := NULLIF(trim(NEW.raw_user_meta_data->>'first_name'), '');
  v_last := NULLIF(trim(NEW.raw_user_meta_data->>'last_name'), '');
  v_phone := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data->>'phone'), ''),
    NULLIF(trim(NEW.raw_user_meta_data->>'phone_number'), '')
  );
  IF (NEW.raw_user_meta_data->>'date_of_birth') ~ '^\d{4}-\d{2}-\d{2}$' THEN
    v_dob := (NEW.raw_user_meta_data->>'date_of_birth')::date;
  ELSIF (NEW.raw_user_meta_data->>'birthday') ~ '^\d{4}-\d{2}-\d{2}$' THEN
    v_dob := (NEW.raw_user_meta_data->>'birthday')::date;
  ELSE
    v_dob := NULL;
  END IF;

  v_full := NULLIF(trim(concat_ws(' ', v_first, v_last)), '');
  IF v_full IS NULL THEN
    v_full := split_part(COALESCE(NEW.email, ''), '@', 1);
  END IF;

  INSERT INTO public.profiles (
    id, email,
    first_name, last_name, full_name, phone, date_of_birth,
    avatar_url, role
  )
  VALUES (
    NEW.id,
    NEW.email,
    v_first,
    v_last,
    v_full,
    v_phone,
    v_dob,
    NEW.raw_user_meta_data->>'avatar_url',
    'student'::public.user_role
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    first_name = COALESCE(EXCLUDED.first_name, public.profiles.first_name),
    last_name = COALESCE(EXCLUDED.last_name, public.profiles.last_name),
    full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
    date_of_birth = COALESCE(EXCLUDED.date_of_birth, public.profiles.date_of_birth),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
    updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.program_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_events ENABLE ROW LEVEL SECURITY;

-- profiles
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update"
  ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- universities: public read (landing + browse), admin write
DROP POLICY IF EXISTS "universities_read_all" ON public.universities;
CREATE POLICY "universities_read_all"
  ON public.universities FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "universities_admin_insert" ON public.universities;
CREATE POLICY "universities_admin_insert"
  ON public.universities FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "universities_admin_update" ON public.universities;
CREATE POLICY "universities_admin_update"
  ON public.universities FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "universities_admin_delete" ON public.universities;
CREATE POLICY "universities_admin_delete"
  ON public.universities FOR DELETE TO authenticated
  USING (public.is_admin());

-- programs: public read, admin write
DROP POLICY IF EXISTS "programs_read_all" ON public.programs;
CREATE POLICY "programs_read_all"
  ON public.programs FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "programs_admin_insert" ON public.programs;
CREATE POLICY "programs_admin_insert"
  ON public.programs FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "programs_admin_update" ON public.programs;
CREATE POLICY "programs_admin_update"
  ON public.programs FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "programs_admin_delete" ON public.programs;
CREATE POLICY "programs_admin_delete"
  ON public.programs FOR DELETE TO authenticated
  USING (public.is_admin());

-- applications: student owns; admin all
DROP POLICY IF EXISTS "applications_select_own_or_admin" ON public.applications;
CREATE POLICY "applications_select_own_or_admin"
  ON public.applications FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "applications_insert_own_student" ON public.applications;
CREATE POLICY "applications_insert_own_student"
  ON public.applications FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid() AND public.get_my_role() = 'student');

DROP POLICY IF EXISTS "applications_insert_admin" ON public.applications;
CREATE POLICY "applications_insert_admin"
  ON public.applications FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "applications_update_own_or_admin" ON public.applications;
CREATE POLICY "applications_update_own_or_admin"
  ON public.applications FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin())
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "applications_delete_own_draft" ON public.applications;
CREATE POLICY "applications_delete_own_draft"
  ON public.applications FOR DELETE TO authenticated
  USING (student_id = auth.uid() AND status = 'draft');

DROP POLICY IF EXISTS "applications_admin_delete" ON public.applications;
CREATE POLICY "applications_admin_delete"
  ON public.applications FOR DELETE TO authenticated
  USING (public.is_admin());

-- documents
DROP POLICY IF EXISTS "documents_select_own_or_admin" ON public.documents;
CREATE POLICY "documents_select_own_or_admin"
  ON public.documents FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "documents_insert_own" ON public.documents;
CREATE POLICY "documents_insert_own"
  ON public.documents FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "documents_update_own_or_admin" ON public.documents;
CREATE POLICY "documents_update_own_or_admin"
  ON public.documents FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin())
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "documents_delete_own_pending" ON public.documents;
CREATE POLICY "documents_delete_own_pending"
  ON public.documents FOR DELETE TO authenticated
  USING (student_id = auth.uid() AND review_status = 'pending');

DROP POLICY IF EXISTS "documents_admin_delete" ON public.documents;
CREATE POLICY "documents_admin_delete"
  ON public.documents FOR DELETE TO authenticated
  USING (public.is_admin());

-- payments
DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin"
  ON public.payments FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "payments_insert_admin" ON public.payments;
CREATE POLICY "payments_insert_admin"
  ON public.payments FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_update_own_or_admin" ON public.payments;
CREATE POLICY "payments_update_own_or_admin"
  ON public.payments FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin())
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

-- notifications
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own"
  ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "notifications_update_own_read" ON public.notifications;
CREATE POLICY "notifications_update_own_read"
  ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_insert_admin" ON public.notifications;
CREATE POLICY "notifications_insert_admin"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "notifications_insert_system" ON public.notifications;
CREATE POLICY "notifications_insert_system"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- program_recommendations
DROP POLICY IF EXISTS "recs_select_own_or_admin" ON public.program_recommendations;
CREATE POLICY "recs_select_own_or_admin"
  ON public.program_recommendations FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "recs_insert_admin" ON public.program_recommendations;
CREATE POLICY "recs_insert_admin"
  ON public.program_recommendations FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "recs_update_admin" ON public.program_recommendations;
CREATE POLICY "recs_update_admin"
  ON public.program_recommendations FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "recs_delete_admin" ON public.program_recommendations;
CREATE POLICY "recs_delete_admin"
  ON public.program_recommendations FOR DELETE TO authenticated
  USING (public.is_admin());

-- ai_conversations
DROP POLICY IF EXISTS "ai_conv_select_own_or_admin" ON public.ai_conversations;
CREATE POLICY "ai_conv_select_own_or_admin"
  ON public.ai_conversations FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "ai_conv_insert_own" ON public.ai_conversations;
CREATE POLICY "ai_conv_insert_own"
  ON public.ai_conversations FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "ai_conv_update_own_or_admin" ON public.ai_conversations;
CREATE POLICY "ai_conv_update_own_or_admin"
  ON public.ai_conversations FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin())
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "ai_conv_delete_own" ON public.ai_conversations;
CREATE POLICY "ai_conv_delete_own"
  ON public.ai_conversations FOR DELETE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

-- ai_messages (inherit via conversation ownership)
DROP POLICY IF EXISTS "ai_msg_select" ON public.ai_messages;
CREATE POLICY "ai_msg_select"
  ON public.ai_messages FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND (c.student_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "ai_msg_insert" ON public.ai_messages;
CREATE POLICY "ai_msg_insert"
  ON public.ai_messages FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND (c.student_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "ai_msg_delete" ON public.ai_messages;
CREATE POLICY "ai_msg_delete"
  ON public.ai_messages FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.ai_conversations c
      WHERE c.id = conversation_id AND (c.student_id = auth.uid() OR public.is_admin())
    )
  );

-- appointments
DROP POLICY IF EXISTS "appt_select_own_or_admin" ON public.appointments;
CREATE POLICY "appt_select_own_or_admin"
  ON public.appointments FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "appt_insert_own_or_admin" ON public.appointments;
CREATE POLICY "appt_insert_own_or_admin"
  ON public.appointments FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "appt_update_own_or_admin" ON public.appointments;
CREATE POLICY "appt_update_own_or_admin"
  ON public.appointments FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin())
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "appt_delete_own_or_admin" ON public.appointments;
CREATE POLICY "appt_delete_own_or_admin"
  ON public.appointments FOR DELETE TO authenticated
  USING (student_id = auth.uid() OR public.is_admin());

-- support_tickets: students see own; admins see/manage all
DROP POLICY IF EXISTS "tickets_select" ON public.support_tickets;
CREATE POLICY "tickets_select"
  ON public.support_tickets FOR SELECT TO authenticated
  USING (public.is_admin() OR student_id = auth.uid());

DROP POLICY IF EXISTS "tickets_insert_by_student" ON public.support_tickets;
CREATE POLICY "tickets_insert_by_student"
  ON public.support_tickets FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "tickets_update" ON public.support_tickets;
CREATE POLICY "tickets_update"
  ON public.support_tickets FOR UPDATE TO authenticated
  USING (public.is_admin() OR student_id = auth.uid())
  WITH CHECK (public.is_admin() OR student_id = auth.uid());

-- activity_events: readable by subject or admin; inserts typically via service role / Edge
DROP POLICY IF EXISTS "activity_select_own_or_admin" ON public.activity_events;
CREATE POLICY "activity_select_own_or_admin"
  ON public.activity_events FOR SELECT TO authenticated
  USING (subject_user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "activity_insert_own" ON public.activity_events;
CREATE POLICY "activity_insert_own"
  ON public.activity_events FOR INSERT TO authenticated
  WITH CHECK (
    subject_user_id = auth.uid()
    OR public.is_admin()
  );

-- -----------------------------------------------------------------------------
-- Storage: private bucket for application documents
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  false,
  10485760,
  ARRAY['application/pdf','image/jpeg','image/png','application/vnd.openxmlformats-officedocument.wordprocessingml.document']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- storage.objects policies (path convention: {user_id}/{...})
DROP POLICY IF EXISTS "documents_select_own_or_admin" ON storage.objects;
CREATE POLICY "documents_select_own_or_admin"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "documents_insert_own" ON storage.objects;
CREATE POLICY "documents_insert_own"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "documents_update_own_or_admin" ON storage.objects;
CREATE POLICY "documents_update_own_or_admin"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

DROP POLICY IF EXISTS "documents_delete_own_or_admin" ON storage.objects;
CREATE POLICY "documents_delete_own_or_admin"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

-- -----------------------------------------------------------------------------
-- Grants (authenticated client; service_role bypasses RLS automatically)
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- -----------------------------------------------------------------------------
-- Optional: expose tables to Supabase Realtime (uncomment if needed)
-- -----------------------------------------------------------------------------
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
-- ALTER PUBLICATION supabase_realtime ADD TABLE public.applications;

-- =============================================================================
-- Done. Next steps:
-- 1) Promote an admin: UPDATE public.profiles SET role = 'admin' WHERE email = 'you@...';
-- 2) Seed universities/programs for your catalog.
-- 3) Point uploads to bucket `documents` using path: `${user.id}/filename.ext`
--    then insert a row into public.documents with the same storage_path.
-- =============================================================================
