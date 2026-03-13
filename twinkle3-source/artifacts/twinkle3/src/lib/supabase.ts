import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://cikyheqhgvwpidinglyd.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_8wiXaZXuTWrZ_L73lTIj4w_Gzyeo3Tk';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface Star {
  id: string;
  type: 'text' | 'image' | 'doodle';
  content: string;
  caption?: string;
  likes: number;
  created_at: string;
}

export async function fetchAllStars(): Promise<Star[]> {
  const { data, error } = await supabase
    .from('stars')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Error fetching stars:', error);
    return [];
  }
  return data as Star[];
}

export async function insertStar(star: Omit<Star, 'id' | 'created_at' | 'likes'>): Promise<Star | null> {
  const { data, error } = await supabase
    .from('stars')
    .insert([{ ...star, likes: 0 }])
    .select()
    .single();
  if (error) {
    console.error('Error inserting star:', error);
    return null;
  }
  return data as Star;
}

export async function incrementLike(id: string, currentLikes: number): Promise<number> {
  const { data, error } = await supabase
    .from('stars')
    .update({ likes: currentLikes + 1 })
    .eq('id', id)
    .select('likes')
    .single();
  if (error) {
    console.error('Error incrementing like:', error);
    return currentLikes;
  }
  return (data as { likes: number }).likes;
}

export async function decrementLike(id: string, currentLikes: number): Promise<number> {
  const newLikes = Math.max(0, currentLikes - 1);
  const { data, error } = await supabase
    .from('stars')
    .update({ likes: newLikes })
    .eq('id', id)
    .select('likes')
    .single();
  if (error) {
    console.error('Error decrementing like:', error);
    return currentLikes;
  }
  return (data as { likes: number }).likes;
}

export async function deleteStar(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('stars')
    .delete()
    .eq('id', id);
  if (error) {
    console.error('Error deleting star:', error);
    return false;
  }
  return true;
}

export async function updateStar(id: string, updates: Partial<Pick<Star, 'content' | 'caption'>>): Promise<Star | null> {
  const { data, error } = await supabase
    .from('stars')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    console.error('Error updating star:', error);
    return null;
  }
  return data as Star;
}
