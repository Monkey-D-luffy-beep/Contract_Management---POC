import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config.js';

let supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!config.supabase.url || !config.supabase.serviceKey) {
    console.warn('Supabase not configured - using local storage');
    return null;
  }
  
  if (!supabase) {
    supabase = createClient(config.supabase.url, config.supabase.serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  
  return supabase;
}

// Database types
export interface DbSOW {
  id: string;
  sow_number: string;
  client_name: string;
  version: number;
  status: string;
  effective_start_date: string | null;
  effective_end_date: string | null;
  minimum_engagement_months: number | null;
  scope: string | null;
  hourly_rates: { profile: string; rate: number }[] | null;
  pdf_url: string | null;
  extracted_data: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface DbStatusHistory {
  id: string;
  sow_id: string;
  old_status: string | null;
  new_status: string;
  changed_at: string;
}

export interface DbSignatory {
  id: string;
  sow_id: string;
  party: string;
  name: string;
  title: string;
  email: string;
  signed_at: string | null;
  status: string;
  signature_data?: string | null;
}

export interface DbComparison {
  id: string;
  sow_1_id: string;
  sow_2_id: string;
  changes: Record<string, unknown>;
  created_at: string;
}
