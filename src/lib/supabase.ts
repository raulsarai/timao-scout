import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

const supabaseUrl =
  Platform.OS === 'android'
    ? rawUrl.replace('127.0.0.1', '10.0.2.2').replace('localhost', '10.0.2.2')
    : rawUrl;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});