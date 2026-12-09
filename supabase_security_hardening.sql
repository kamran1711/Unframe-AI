-- ==============================================================================
-- UNFRAME AI: SUPABASE POSTGRESQL & STORAGE SECURITY HARDENING MIGRATION
-- Review and execute in Supabase SQL Editor. Idempotent and non-destructive.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. PROFILES TABLE HARDENING
-- ------------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Prevent authenticated clients from escalating their own credits or tier via PostgREST
CREATE OR REPLACE FUNCTION public.protect_profile_billing_columns()
RETURNS TRIGGER AS $$
BEGIN
    IF auth.role() = 'authenticated' THEN
        NEW.credits_remaining := OLD.credits_remaining;
        NEW.tier := OLD.tier;
        NEW.total_images_processed := OLD.total_images_processed;
    END IF;
    NEW.updated_at := timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_protect_profile_billing ON public.profiles;
CREATE TRIGGER trg_protect_profile_billing
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE PROCEDURE public.protect_profile_billing_columns();

-- ------------------------------------------------------------------------------
-- 2. PROJECTS TABLE HARDENING (Remove unrestricted guest policies)
-- ------------------------------------------------------------------------------
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Guests can access their unauthenticated session projects" ON public.projects;
DROP POLICY IF EXISTS "Guests can update their unauthenticated session projects" ON public.projects;
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can insert their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;

CREATE POLICY "Users can view their own projects"
    ON public.projects FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects"
    ON public.projects FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
    ON public.projects FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
    ON public.projects FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- Harden claim_guest_projects so callers can only claim for their own auth.uid()
CREATE OR REPLACE FUNCTION public.claim_guest_projects(p_guest_session_id TEXT, p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
        RAISE EXCEPTION 'Unauthorized: cannot claim projects for another user.';
    END IF;

    UPDATE public.projects
    SET user_id = auth.uid(),
        guest_session_id = NULL,
        updated_at = timezone('utc'::text, now())
    WHERE guest_session_id = p_guest_session_id
      AND user_id IS NULL;

    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------------------------
-- 3. STORAGE BUCKET HARDENING (Private bucket + folder-scoped owner policies)
-- ------------------------------------------------------------------------------
UPDATE storage.buckets
SET public = false
WHERE id = 'project-assets';

DROP POLICY IF EXISTS "Public Read Access for Project Assets" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated & Guest Uploads to Project Assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own project assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own project assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own project assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own project assets" ON storage.objects;

CREATE POLICY "Users can view their own project assets"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'project-assets'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can upload their own project assets"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'project-assets'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can update their own project assets"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'project-assets'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

CREATE POLICY "Users can delete their own project assets"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'project-assets'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );
