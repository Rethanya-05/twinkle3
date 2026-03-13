import { supabase } from '../lib/supabase';
import { Star } from '../types/star';

export const starService = {
    async getAllStars(): Promise<Star[]> {
        const { data, error } = await supabase.from('stars').select('*').order('created_at', { ascending: false });
        if (error) {
            console.error('Error fetching stars:', error);
            return [];
        }
        return data || [];
    },

    async createStar(star: Omit<Star, 'id' | 'created_at' | 'likes'>): Promise<Star | null> {
        const { data, error } = await supabase.from('stars').insert([{ ...star, likes: 0, created_at: new Date().toISOString() }]).select().single();
        if (error) {
            console.error('Error creating star:', error);
            return null;
        }
        return data;
    },

    async updateLikes(starId: string, likes: number): Promise<boolean> {
        const { error } = await supabase.from('stars').update({ likes }).eq('id', starId);
        if (error) {
            console.error('Error updating likes:', error);
            return false;
        }
        return true;
    },

    async deleteStar(starId: string): Promise<boolean> {
        const { error } = await supabase.from('stars').delete().eq('id', starId);
        if (error) {
            console.error('Error deleting star:', error);
            return false;
        }
        return true;
    }
};