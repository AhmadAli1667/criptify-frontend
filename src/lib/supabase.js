// Supabase client. Used only for login; all data goes through the backend.
// The session (access + refresh token) is kept in the browser and refreshed automatically.
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  { auth: { persistSession: true, autoRefreshToken: true } },
)
