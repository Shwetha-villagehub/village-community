import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Prevent crash if env vars are missing during dev
const fallbackUrl = "https://your-project.supabase.co";
const fallbackKey = "your-anon-key";

export const supabase = createClient(supabaseUrl || fallbackUrl, supabaseAnonKey || fallbackKey);