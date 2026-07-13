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
DROP POLICY IF EXISTS "Allow public read access to profiles" ON public.profiles;
CREATE POLICY "Allow public read access to profiles" 
    ON public.profiles FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Allow users to update own profile" ON public.profiles;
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
DROP POLICY IF EXISTS "Allow profiles to select student details" ON public.student_details;
CREATE POLICY "Allow profiles to select student details" 
    ON public.student_details FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Allow students to insert own details" ON public.student_details;
CREATE POLICY "Allow students to insert own details" 
    ON public.student_details FOR INSERT 
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Allow students to update own details" ON public.student_details;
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
DROP POLICY IF EXISTS "Allow profiles to select owner details" ON public.owner_details;
CREATE POLICY "Allow profiles to select owner details" 
    ON public.owner_details FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Allow owners to insert own details" ON public.owner_details;
CREATE POLICY "Allow owners to insert own details" 
    ON public.owner_details FOR INSERT 
    WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Allow owners to update own details" ON public.owner_details;
CREATE POLICY "Allow owners to update own details" 
    ON public.owner_details FOR UPDATE 
    USING (auth.uid() = id);

-- ========================================================
-- 4. Auth Triggers for Profiling
-- ========================================================
-- Automatically create profile entry on User Signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
DECLARE
    user_role TEXT;
    pref_rooms TEXT[];
BEGIN
    user_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
    
    -- 1. Insert into public.profiles
    INSERT INTO public.profiles (id, full_name, email, phone_number, role, avatar_url)
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'full_name', ''),
        new.email,
        COALESCE(new.raw_user_meta_data->>'phone_number', ''),
        user_role,
        COALESCE(new.raw_user_meta_data->>'avatar_url', '')
    );
    
    -- 2. Insert into respective details table depending on the role
    IF user_role = 'student' THEN
        IF new.raw_user_meta_data ? 'preferred_room_types' AND jsonb_typeof(new.raw_user_meta_data->'preferred_room_types') = 'array' THEN
            SELECT ARRAY(SELECT jsonb_array_elements_text(new.raw_user_meta_data->'preferred_room_types')) INTO pref_rooms;
        ELSE
            pref_rooms := '{}'::text[];
        END IF;

        INSERT INTO public.student_details (id, university, preferred_room_types)
        VALUES (
            new.id,
            COALESCE(new.raw_user_meta_data->>'university', ''),
            pref_rooms
        );
    ELSIF user_role = 'owner' THEN
        INSERT INTO public.owner_details (id, nic_number, whatsapp_number, property_address, nic_proof_url, status)
        VALUES (
            new.id,
            COALESCE(new.raw_user_meta_data->>'nic_number', ''),
            new.raw_user_meta_data->>'whatsapp_number',
            COALESCE(new.raw_user_meta_data->>'property_address', ''),
            'uploads/nic_proofs/' || new.id || '/NIC_Proof_Document.pdf',
            'pending_review'
        );
    END IF;

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================================================
-- 5. Listings Table
-- ========================================================
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    price NUMERIC NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    photos TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    rating NUMERIC DEFAULT 5.0 NOT NULL,
    views INTEGER DEFAULT 0 NOT NULL,
    inquiries INTEGER DEFAULT 0 NOT NULL,
    status TEXT DEFAULT 'active' NOT NULL CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;

-- Listings Policies
DROP POLICY IF EXISTS "Allow public read access to listings" ON public.listings;
CREATE POLICY "Allow public read access to listings" 
    ON public.listings FOR SELECT 
    USING (true);

DROP POLICY IF EXISTS "Allow owners to insert own listings" ON public.listings;
CREATE POLICY "Allow owners to insert own listings" 
    ON public.listings FOR INSERT 
    WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Allow owners to update own listings" ON public.listings;
CREATE POLICY "Allow owners to update own listings" 
    ON public.listings FOR UPDATE 
    USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Allow owners to delete own listings" ON public.listings;
CREATE POLICY "Allow owners to delete own listings" 
    ON public.listings FOR DELETE 
    USING (auth.uid() = owner_id);

-- ========================================================
-- 6. Inquiries Table
-- ========================================================
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID REFERENCES public.listings(id) ON DELETE CASCADE NOT NULL,
    sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new' NOT NULL CHECK (status IN ('new', 'replied', 'pending')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Inquiries Policies
DROP POLICY IF EXISTS "Allow users to read related inquiries" ON public.inquiries;
CREATE POLICY "Allow users to read related inquiries" 
    ON public.inquiries FOR SELECT 
    USING (
        auth.uid() = sender_id OR 
        auth.uid() IN (SELECT owner_id FROM public.listings WHERE id = listing_id)
    );

DROP POLICY IF EXISTS "Allow students to insert inquiries" ON public.inquiries;
CREATE POLICY "Allow students to insert inquiries" 
    ON public.inquiries FOR INSERT 
    WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Allow related users to update inquiries" ON public.inquiries;
CREATE POLICY "Allow related users to update inquiries" 
    ON public.inquiries FOR UPDATE 
    USING (
        auth.uid() = sender_id OR 
        auth.uid() IN (SELECT owner_id FROM public.listings WHERE id = listing_id)
    );

-- ========================================================
-- 7. Notifications Table
-- ========================================================
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    read BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Notifications Policies
DROP POLICY IF EXISTS "Allow users to select own notifications" ON public.notifications;
CREATE POLICY "Allow users to select own notifications" 
    ON public.notifications FOR SELECT 
    USING (auth.uid() = user_id);

-- Allow system inserts for any verified users
DROP POLICY IF EXISTS "Allow users to insert notifications" ON public.notifications;
CREATE POLICY "Allow users to insert notifications" 
    ON public.notifications FOR INSERT 
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow users to update own notifications" ON public.notifications;
CREATE POLICY "Allow users to update own notifications" 
    ON public.notifications FOR UPDATE 
    USING (auth.uid() = user_id);


-- ========================================================
-- 9. User Self Deletion RPC
-- ========================================================
CREATE OR REPLACE FUNCTION public.delete_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;


-- ========================================================
-- 10. Update Listings Table with Category, Room Type, and Capacity
-- ========================================================
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'co-ed' CHECK (category IN ('boys', 'girls', 'co-ed'));
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS room_type TEXT DEFAULT 'single' CHECK (room_type IN ('single', 'shared'));
ALTER TABLE public.listings ADD COLUMN IF NOT EXISTS available_count INTEGER DEFAULT 1;

-- Update profiles table with avatar_url
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- ========================================================
-- 11. Schema Cache Reload RPC
-- ========================================================
CREATE OR REPLACE FUNCTION public.reload_schema_cache()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    NOTIFY pgrst, 'reload schema';
END;
$$;



