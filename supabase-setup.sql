-- ============================================================
-- ELYSIAN JOURNEYS — SUPABASE DATABASE SETUP
-- Run this entire script in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ============================================================
-- 1. TABLES
-- ============================================================

-- USERS
CREATE TABLE IF NOT EXISTS public.users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name     TEXT,
    phone         TEXT,
    role          TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref      TEXT UNIQUE,
    user_id          UUID REFERENCES public.users(id) ON DELETE SET NULL,
    tour_name        TEXT,
    destination      TEXT,
    duration         TEXT,
    price_per_person NUMERIC,
    check_in         DATE,
    check_out        DATE,
    adults           INTEGER,
    children         INTEGER,
    infants          INTEGER,
    base_price       NUMERIC,
    extra_price      NUMERIC,
    service_fee      NUMERIC,
    total_price      NUMERIC,
    currency         TEXT,
    first_name       TEXT,
    last_name        TEXT,
    email            TEXT,
    phone            TEXT,
    special_requests TEXT,
    status           TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'pending', 'cancelled')),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CONTACT MESSAGES
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name TEXT,
    last_name  TEXT,
    email      TEXT,
    phone      TEXT,
    subject    TEXT,
    message    TEXT,
    status     TEXT NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

    subscribed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- TOUR AVAILABILITY
CREATE TABLE IF NOT EXISTS public.tour_availability (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tour_id    INTEGER NOT NULL,
    date       DATE NOT NULL,
    slots      INTEGER NOT NULL DEFAULT 5,
    UNIQUE(tour_id, date)
);

-- ============================================================
-- 2. ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE public.users               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tour_availability     ENABLE ROW LEVEL SECURITY;
In TargetContent, specify the precise lines of code to edit. These lines MUST EXACTLY MATCH text in the existing file content. In ReplacementContent, specify the replacement content for the specified target content. This must be a complete drop-in replacement of the TargetContent, with necessary modifications made.
6. If you are making multiple edits across a single file, specify multiple separate ReplacementChunks. DO NOT try to replace the entire existing content with the new content, this is very expensive.
7. You may not edit file extensions: [.ipynb]
IMPORTANT: You must generate the following arguments first, before any others: [TargetFile]
-- ---- USERS ----
-- Public: allow insert for signup
CREATE POLICY "users_public_insert" ON public.users
    FOR INSERT TO anon WITH CHECK (true);

-- Public: allow select by email for login lookup
CREATE POLICY "users_public_select_by_email" ON public.users
    FOR SELECT TO anon USING (true);

-- ---- BOOKINGS ----
-- Anyone (anon/auth) can insert a booking (guest & logged-in)
CREATE POLICY "bookings_public_insert" ON public.bookings
    FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Anyone can read bookings (admin reads all; guests see confirmation)
CREATE POLICY "bookings_public_select" ON public.bookings
    FOR SELECT TO anon, authenticated USING (true);

-- Anyone can update booking status (admin panel uses anon key)
CREATE POLICY "bookings_public_update" ON public.bookings
    FOR UPDATE TO anon, authenticated USING (true);

-- ---- CONTACT MESSAGES ----
-- Anyone can insert a contact message
CREATE POLICY "contact_public_insert" ON public.contact_messages
    FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Anyone can read messages (admin panel)
CREATE POLICY "contact_public_select" ON public.contact_messages
    FOR SELECT TO anon, authenticated USING (true);

-- Anyone can update message status (mark as read)
CREATE POLICY "contact_public_update" ON public.contact_messages
    FOR UPDATE TO anon, authenticated USING (true);

-- ---- NEWSLETTER SUBSCRIBERS ----
-- Anyone can subscribe
CREATE POLICY "newsletter_public_insert" ON public.newsletter_subscribers
    FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Anyone can read subscriber list (admin panel)
CREATE POLICY "newsletter_public_select" ON public.newsletter_subscribers
    FOR SELECT TO anon, authenticated USING (true);

-- ============================================================
-- 3. SEED ADMIN USER
-- Password: umarhunais2023!
-- Hash generated with bcrypt, salt rounds = 12
-- ============================================================

INSERT INTO public.users (email, password_hash, full_name, role)
VALUES (
    'admin@elysian.com',
    '$2b$12$1H1IfOOgkTnQjXFXYamPDeSeqE9/g2OIyHafcvAo10QBFXrPgEmUa', -- Updated verified hash
    'Admin',
    'admin'
)
ON CONFLICT (email) DO NOTHING;

-- ============================================================
-- DONE — All tables, RLS policies, and admin user are ready.
-- ============================================================
