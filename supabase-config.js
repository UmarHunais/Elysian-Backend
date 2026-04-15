// ============================================
// ELYSIAN JOURNEYS - SUPABASE CONFIGURATION
// ============================================
// Replace the two placeholder values below with your actual Supabase credentials.
// Find them in: Supabase Dashboard → Project Settings → API
// ============================================

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://viiuqskthzswyudrlfjc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_MYDWG0dXipjushOccQD3Vg_DLWBAquw';

export const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
