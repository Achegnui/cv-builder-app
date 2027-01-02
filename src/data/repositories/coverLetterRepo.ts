import * as Crypto from 'expo-crypto';
import { supabase } from '@/lib/supabase';

export type CoverLetter = {
  id: string;
  userId: string;
  cvId: string;
  jobId: string;
  title: string;
  body: string;
  language: 'en' | 'fr';
  createdAt: string;
  updatedAt: string;
};

async function getUserIdOrThrow(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) throw new Error('No session. Please log in.');
  return session.user.id;
}

function mapRow(row: any): CoverLetter {
  return {
    id: row.id,
    userId: row.user_id,
    cvId: row.cv_id,
    jobId: row.job_id,
    title: row.title,
    body: row.body,
    language: row.language === 'fr' ? 'fr' : 'en',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export const localCoverLetterRepo = {
  async listCoverLetters(): Promise<CoverLetter[]> {
    const userId = await getUserIdOrThrow();
    const { data, error } = await (supabase as any)
      .from('cover_letters')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (error) throw new Error('Could not load cover letters.');
    return (data || []).map(mapRow);
  },

  async createCoverLetter(input: {
    cvId: string;
    jobId: string;
    title: string;
    body: string;
    language: 'en' | 'fr';
  }): Promise<CoverLetter> {
    const userId = await getUserIdOrThrow();
    const id = Crypto.randomUUID();
    const { data, error } = await (supabase as any)
      .from('cover_letters')
      .insert({
        id,
        user_id: userId,
        cv_id: input.cvId,
        job_id: input.jobId,
        title: input.title.trim().slice(0, 120),
        body: input.body.slice(0, 6000),
        language: input.language,
      })
      .select('*')
      .single();
    if (error) {
      if (`${error.message} ${error.details}`.includes('pro_required')) throw new Error('pro_required');
      throw new Error('Could not save cover letter.');
    }
    return mapRow(data);
  },

  async updateCoverLetter(id: string, patch: { title?: string; body?: string; language?: 'en' | 'fr' }): Promise<CoverLetter> {
    const userId = await getUserIdOrThrow();
    const dbPatch: Record<string, unknown> = {};
    if (patch.title !== undefined) dbPatch.title = patch.title.trim().slice(0, 120);
    if (patch.body !== undefined) dbPatch.body = patch.body.slice(0, 6000);
    if (patch.language !== undefined) dbPatch.language = patch.language;
    const { data, error } = await (supabase as any)
      .from('cover_letters')
      .update(dbPatch)
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (error) throw new Error('Could not update cover letter.');
    return mapRow(data);
  },

  async deleteCoverLetter(id: string): Promise<void> {
    const userId = await getUserIdOrThrow();
    const { error } = await (supabase as any)
      .from('cover_letters')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (error) throw new Error('Could not delete cover letter.');
  },

  async draftCoverLetter(input: { jobId: string; cvId: string; language: 'en' | 'fr' }) {
    const { data, error } = await supabase.functions.invoke('draft-cover-letter', {
      body: { jobId: input.jobId, cvId: input.cvId, language: input.language },
    });
    if (error) {
      const status = (error as any)?.context?.status;
      if (status === 403) throw new Error('pro_required');
      if (status === 429) throw new Error('limit_reached');
      throw new Error('Could not draft cover letter.');
    }
    if (!data?.ok) throw new Error(data?.error || 'Could not draft cover letter.');
    return { title: String(data.title), body: String(data.body).slice(0, 6000) };
  },
};
