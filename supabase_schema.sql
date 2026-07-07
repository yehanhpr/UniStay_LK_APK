-- SQL Database Schema for UniStay LK Application
-- Run this in your Supabase SQL Editor to set up tables, triggers, and Row Level Security.

-- ========================================================
-- 1. Profiles Table (Shared across all user roles)
-- ========================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'owner', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Allow public read access to profiles" 
    ON public.profiles FOR SELECT 
    USING (true);

CREATE POLICY "Allow users to update own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id);

-- ========================================================
-- 2. Student Details Table
-- ========================================================
CREATE TABLE IF NOT EXISTS public.student_details (
    id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    university TEXT NOT NULL,
    faculty TEXT, -- Optional
    student_id TEXT, -- Optional
    preferred_room_types TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.student_details ENABLE ROW LEVEL SECURITY;

-- Student Details Policies
CREATE POLICY "Allow profiles to select student details" 
    ON public.student_details FOR SELECT 
    USING (true);

CREATE POLICY "Allow students to insert own details" 
    ON public.student_details FOR INSERT 
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow students to update own details" 
    ON public.student_details FOR UPDATE 
    USING (auth.uid() = id);

-- ========================================================
-- 3. Owner Details Table
-- ========================================================
CREATE TABLE IF NOT EXISTS public.owner_details (
    id UUID REFERENCES public.profiles(id) ON DELETE CASCADE PRIMARY KEY,
    nic_number TEXT NOT NULL,
    whatsapp_number TEXT, -- Optional
    property_address TEXT NOT NULL,
    nic_proof_url TEXT, -- URL of uploaded proof document
    status TEXT DEFAULT 'pending_review' NOT NULL CHECK (status IN ('pending_review', 'approved', 'rejected')),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.owner_details ENABLE ROW LEVEL SECURITY;

-- Owner Details Policies
CREATE POLICY "Allow profiles to select owner details" 
    ON public.owner_details FOR SELECT 
    USING (true);

CREATE POLICY "Allow owners to insert own details" 
    ON public.owner_details FOR INSERT 
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Allow owners to update own details" 
    ON public.owner_details FOR UPDATE 
    USING (auth.uid() = id);

-- ========================================================
-- 4. Auth Triggers for Profiling
-- ========================================================
-- Automatically create profile entry on User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, phone_number, role)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', ''),
        new.email,
        COALESCE(new.raw_user_meta_data->>'phone_number', ''),
        COALESCE(new.raw_user_meta_data->>'role', 'student')
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
