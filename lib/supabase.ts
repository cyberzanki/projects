import { createClient } from '@supabase/supabase-js';

// Public values only (URL + publishable/anon key). Never put a secret key here.
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://xvmyeoxmexjruinzlgdv.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh2bXllb3htZXhqcnVpbnpsZ2R2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU1MjU1ODEsImV4cCI6MjEwMTEwMTU4MX0.aCh4ekaYNuA2RLS2EVNTyRTGQ7CqAWBzNwVHPpn7flM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getUserData(userId: string, collectionName: string = 'profile') {
  const { data, error } = await supabase
    .from('user_data')
    .select('data')
    .eq('user_id', userId)
    .eq('collection', collectionName)
    .maybeSingle();

  if (error) {
    console.error('Error fetching user data from Supabase:', error);
    return null;
  }
  return data?.data || null;
}

export async function saveUserData(userId: string, dataContent: any, collectionName: string = 'profile') {
  const { error } = await supabase
    .from('user_data')
    .upsert(
      {
        user_id: userId,
        collection: collectionName,
        data: dataContent,
      },
      { onConflict: 'user_id,collection' }
    );

  if (error) {
    console.error('Error saving user data to Supabase:', error);
  }
}
