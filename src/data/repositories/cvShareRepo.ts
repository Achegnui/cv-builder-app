import { supabase } from '@/lib/supabase';

export type CvShare = {
  id: string;
  userId: string;
  cvId: string;
  token: string;
  enabled: boolean;
  showEmail: boolean;
  showPhone: boolean;
};

async function getUserIdOrThrow(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user?.id) throw new Error('No session. Please log in.');
  return session.user.id;
}

function mapShare(row: any): CvShare {
  return {
    id: row.id,
    userId: row.user_id,
    cvId: row.cv_id,
    token: row.token,
    enabled: Boolean(row.enabled),
    showEmail: Boolean(row.show_email),
    showPhone: Boolean(row.show_phone),
  };
}

export const cvShareRepo = {
  async getOrCreateShare(cvId: string): Promise<CvShare> {
    const userId = await getUserIdOrThrow();
    const existing = await (supabase as any)
      .from('cv_shares')
      .select('*')
      .eq('cv_id', cvId)
      .eq('user_id', userId)
      .maybeSingle();
    if (existing.error) throw new Error('Could not load share link.');
    if (existing.data) return mapShare(existing.data);

    const created = await (supabase as any)
      .from('cv_shares')
      .insert({ user_id: userId, cv_id: cvId })
      .select('*')
      .single();
    if (created.error) {
      if (`${created.error.message} ${created.error.details}`.includes('pro_required')) {
        throw new Error('pro_required');
      }
      throw new Error('Could not create share link.');
    }
    return mapShare(created.data);
  },

  async updateShare(id: string, cvId: string, patch: Partial<Pick<CvShare, 'enabled' | 'showEmail' | 'showPhone'>>): Promise<CvShare> {
    const userId = await getUserIdOrThrow();
    const dbPatch: Record<string, unknown> = {};
    if (patch.enabled !== undefined) dbPatch.enabled = patch.enabled;
    if (patch.showEmail !== undefined) dbPatch.show_email = patch.showEmail;
    if (patch.showPhone !== undefined) dbPatch.show_phone = patch.showPhone;

    const updated = await (supabase as any)
      .from('cv_shares')
      .update(dbPatch)
      .eq('id', id)
      .eq('cv_id', cvId)
      .eq('user_id', userId)
      .select('*')
      .single();
    if (updated.error) {
      if (`${updated.error.message} ${updated.error.details}`.includes('pro_required')) {
        throw new Error('pro_required');
      }
      throw new Error('Could not update share link.');
    }
    return mapShare(updated.data);
  },

  async newShare(cvId: string): Promise<CvShare> {
    const userId = await getUserIdOrThrow();
    const deleted = await (supabase as any)
      .from('cv_shares')
      .delete()
      .eq('cv_id', cvId)
      .eq('user_id', userId);
    if (deleted.error) throw new Error('Could not replace share link.');
    return cvShareRepo.getOrCreateShare(cvId);
  },
};
