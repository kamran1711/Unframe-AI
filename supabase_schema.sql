-- ==============================================================================
-- DECLUTTER AI / CLEARCROWDS: SUPABASE DATABASE INITIALIZATION SCHEMA
-- Includes Auth, Profiles, Credits/Billing, Projects (JSONB), and RLS Policies
-- ==============================================================================

-- 1. Enable necessary PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. PROFILES TABLE (Linked 1:1 with Supabase auth.users)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'starter', 'pro', 'enterprise')),
    credits_remaining INTEGER NOT NULL DEFAULT 30, -- 30 free studio credits on signup
    total_images_processed INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for email lookups
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- Enable Row Level Security (RLS) on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

-- Automatic Profile Creation Trigger on Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url, credits_remaining, tier)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
        new.raw_user_meta_data->>'avatar_url',
        30,
        'free'
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the function every time a user signs up in auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ==============================================================================
-- 3. PROJECTS TABLE (Studio History, AI Detections & Refinements)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.projects (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Nullable for guest/unregistered usage
    guest_session_id TEXT, -- Allows unauthenticated visitors to edit before signing up
    project_name TEXT NOT NULL DEFAULT 'Interior Photograph',
    original_image_path TEXT NOT NULL,
    original_image_url TEXT,
    output_image_path TEXT,
    output_image_url TEXT,
    mask_image_path TEXT,
    status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'detected', 'segmented', 'inpainting', 'completed', 'failed')),
    image_width INTEGER,
    image_height INTEGER,
    
    -- High-Performance JSONB Columns for AI pipelines
    detected_objects JSONB NOT NULL DEFAULT '[]'::jsonb, -- Grounding DINO + SAM 2 detections
    selected_objects JSONB NOT NULL DEFAULT '[]'::jsonb, -- Checked clutter item IDs
    processing_details JSONB NOT NULL DEFAULT '{}'::jsonb, -- Metrics (SSIM, PSNR, delta-E), staging, scan data
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_guest_session ON public.projects(guest_session_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_projects_detected_objects ON public.projects USING GIN (detected_objects);

-- Enable Row Level Security (RLS) on Projects
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Projects Policies:
-- 1. Authenticated users can view and manage their own projects
CREATE POLICY "Users can view their own projects"
    ON public.projects FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own projects"
    ON public.projects FOR INSERT
    WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own projects"
    ON public.projects FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
    ON public.projects FOR DELETE
    USING (auth.uid() = user_id);

-- 2. Allow guest/anonymous users to read & update their unassigned projects via guest_session_id
CREATE POLICY "Guests can access their unauthenticated session projects"
    ON public.projects FOR SELECT
    USING (user_id IS NULL);

CREATE POLICY "Guests can update their unauthenticated session projects"
    ON public.projects FOR UPDATE
    USING (user_id IS NULL);

-- ==============================================================================
-- 4. UTILITY FUNCTION: Claim Guest Projects on Login/Signup
-- When a guest signs in or signs up, attach all projects from their session to their account
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.claim_guest_projects(p_guest_session_id TEXT, p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    updated_count INTEGER;
BEGIN
    UPDATE public.projects
    SET user_id = p_user_id,
        guest_session_id = NULL,
        updated_at = timezone('utc'::text, now())
    WHERE guest_session_id = p_guest_session_id
      AND user_id IS NULL;
      
    GET DIAGNOSTICS updated_count = ROW_COUNT;
    RETURN updated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 5. STORAGE BUCKET POLICIES (Supabase Storage)
-- Creates 'project-assets' bucket for raw uploads, cleaned outputs, and PDFs
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-assets', 'project-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public Read Access for Project Assets"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'project-assets');

CREATE POLICY "Authenticated & Guest Uploads to Project Assets"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'project-assets');
