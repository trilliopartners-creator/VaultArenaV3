import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface PageHeader {
  id: string;
  page_key: string;
  video_url: string | null;
  is_video_active: boolean;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export async function getPageHeader(pageKey: string): Promise<PageHeader | null> {
  const { data, error } = await supabase
    .from('page_headers')
    .select('*')
    .eq('page_key', pageKey)
    .maybeSingle();

  if (error) {
    console.error('Error fetching page header:', error);
    return null;
  }

  return data;
}

export async function getAllPageHeaders(): Promise<PageHeader[]> {
  const { data, error } = await supabase
    .from('page_headers')
    .select('*')
    .order('page_key');

  if (error) {
    console.error('Error fetching page headers:', error);
    return [];
  }

  return data || [];
}

export async function updatePageHeader(
  pageKey: string,
  updates: Partial<Omit<PageHeader, 'id' | 'page_key' | 'created_at' | 'updated_at'>>
): Promise<PageHeader | null> {
  const { data, error } = await supabase
    .from('page_headers')
    .update(updates)
    .eq('page_key', pageKey)
    .select()
    .single();

  if (error) {
    console.error('Error updating page header:', error);
    return null;
  }

  return data;
}

export async function uploadVideo(
  file: File,
  pageKey: string,
  uploadedBy: string
): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${pageKey}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('page-videos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    console.error('Error uploading video:', uploadError);
    return null;
  }

  const { data: publicUrlData } = supabase.storage
    .from('page-videos')
    .getPublicUrl(filePath);

  const videoUrl = publicUrlData.publicUrl;

  await updatePageHeader(pageKey, {
    video_url: videoUrl,
    is_video_active: true,
    uploaded_by: uploadedBy
  });

  return videoUrl;
}

export async function deleteVideo(pageKey: string, videoUrl: string): Promise<boolean> {
  const fileName = videoUrl.split('/').pop();
  if (!fileName) return false;

  const { error: deleteError } = await supabase.storage
    .from('page-videos')
    .remove([fileName]);

  if (deleteError) {
    console.error('Error deleting video:', deleteError);
    return false;
  }

  await updatePageHeader(pageKey, {
    video_url: null,
    is_video_active: false
  });

  return true;
}

export async function getMatchVotes(matchId: string) {
  const { data, error } = await supabase
    .from('predictions')
    .select('choice')
    .eq('match_id', matchId);

  if (error) {
    console.error('Error fetching match votes:', error);
    return { total: 0, home: 0, away: 0, draw: 0 };
  }

  const votes = data || [];
  const homeVotes = votes.filter(v => v.choice === 'home').length;
  const awayVotes = votes.filter(v => v.choice === 'away').length;
  const drawVotes = votes.filter(v => v.choice === 'draw').length;

  return {
    total: votes.length,
    home: homeVotes,
    away: awayVotes,
    draw: drawVotes
  };
}

export async function getAllMatches() {
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('start_time', { ascending: true });

  if (error) {
    console.error('Error fetching matches:', error);
    return [];
  }

  return data || [];
}

export async function createMatch(matchData: any) {
  const { data, error } = await supabase
    .from('matches')
    .insert([matchData])
    .select()
    .single();

  if (error) {
    console.error('Error creating match:', error);
    return null;
  }

  return data;
}

export async function updateMatch(matchId: string, updates: any) {
  const { data, error } = await supabase
    .from('matches')
    .update(updates)
    .eq('id', matchId)
    .select()
    .single();

  if (error) {
    console.error('Error updating match:', error);
    return null;
  }

  return data;
}

export async function deleteMatch(matchId: string) {
  const { error } = await supabase
    .from('matches')
    .delete()
    .eq('id', matchId);

  if (error) {
    console.error('Error deleting match:', error);
    return false;
  }

  return true;
}

export async function getUserPrediction(userId: string, matchId: string) {
  const { data, error } = await supabase
    .from('predictions')
    .select('*')
    .eq('user_id', userId)
    .eq('match_id', matchId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching user prediction:', error);
    return null;
  }

  return data;
}

export async function createPrediction(predictionData: any) {
  const { data, error } = await supabase
    .from('predictions')
    .insert([predictionData])
    .select()
    .single();

  if (error) {
    console.error('Error creating prediction:', error);
    return null;
  }

  return data;
}
