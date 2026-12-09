export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** Sin credenciales la app corre en "modo demo" con datos de ejemplo. */
export const isDemo = !SUPABASE_URL || !SUPABASE_ANON_KEY;
