-- Add student signup fields to profiles (run in Supabase SQL Editor if the table already exists without these columns)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS first_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_name text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS date_of_birth date;

-- Keep handle_new_user in sync with frontend/student-app signUp metadata:
-- first_name, last_name, phone, date_of_birth (optional: birthday, phone_number)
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
