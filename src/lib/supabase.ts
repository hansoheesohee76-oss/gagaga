import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http'));

export const supabase = isSupabaseConfigured 
    ? createClient(supabaseUrl, supabaseAnonKey) 
    : (null as any);

export type UserRole = 'admin' | 'guru' | 'siswa';

export interface Profile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  class?: string;
  created_at: string;
}

export const handleFirestoreError = (error: any) => {
  console.error('Database Error:', error);
  // Custom error formatting if needed
  return error.message || 'An unknown error occurred';
};
