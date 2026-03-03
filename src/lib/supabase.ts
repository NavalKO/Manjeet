import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseInstance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (supabaseInstance) return supabaseInstance;

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 'https://lvbuhjiqslvzzyxdljnl.supabase.co';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx2YnVoamlxc2x2enp5eGRsam5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE3NDIwNTcsImV4cCI6MjA4NzMxODA1N30.49uNCSoAMR5Fb5Jc6vqemhf6250DnFMV37dGUQXIC5w';

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase URL and Anon Key are required. Please configure them in the Secrets panel.');
  }

  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
  return supabaseInstance;
};
