import * as Crypto from 'expo-crypto';
import { supabase } from '@/lib/supabase';
import { useCvBuilderStore } from '@/store/cv-builder';
import type { CvProfile } from '@/features/profile/types';
import { mapProfileToDb, mapDbToProfile } from '../mappers';

export interface ProfileRepo {
  getProfile(): Promise<CvProfile>;
  saveProfile(patch: Partial<CvProfile>): Promise<CvProfile>;
  addItem(section: string, item: any): Promise<CvProfile>;
  updateItem(section: string, id: string, patch: any): Promise<CvProfile>;
  removeItem(section: string, id: string): Promise<CvProfile>;
  reorderItems(section: string, ids: string[]): Promise<CvProfile>;
  saveAvatar(photoPath: string | null): Promise<CvProfile>;
}

async function getUserIdOrThrow(isWrite = false): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  let userId = session?.user?.id;
  if (!userId && isWrite) {
    await new Promise((res) => setTimeout(res, 200));
    const { data: { session: retrySession } } = await supabase.auth.getSession();
    userId = retrySession?.user?.id;
  }
  if (!userId) {
    if (isWrite) {
      throw new Error('No session. Please log in.');
    }
    return null;
  }
  return userId;
}

export const localProfileRepo: ProfileRepo = {
  async getProfile() {
    const userId = await getUserIdOrThrow(false);
    if (!userId) {
      return useCvBuilderStore.getState().profile;
    }
    try {
      const [{ data: profileRow, error: profileErr }, { data: itemsRows, error: itemsErr }, { data: { user } }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase.from('profile_items').select('*').eq('user_id', userId).order('section').order('sort_order', { ascending: true }),
        supabase.auth.getUser(),
      ]);

      if (profileErr) throw profileErr;
      if (itemsErr) throw itemsErr;

      const profile = mapDbToProfile(profileRow, itemsRows || [], user?.email || '');
      (profile as any).photoPath = profileRow?.photo_path || null;
      useCvBuilderStore.setState({ profile });
      return profile;
    } catch {
      return useCvBuilderStore.getState().profile;
    }
  },

  async saveAvatar(photoPath: string | null) {
    const userId = await getUserIdOrThrow(true);
    const { error } = await supabase
      .from('profiles')
      .update({ photo_path: photoPath, updated_at: new Date().toISOString() })
      .eq('id', userId!);

    if (error) {
      throw new Error('Upload failed. Try again.');
    }

    return await localProfileRepo.getProfile();
  },

  async saveProfile(patch) {
    const userId = await getUserIdOrThrow(true);
    const dbPatch = mapProfileToDb(patch);
    if ((patch as any).photo_path !== undefined) {
      (dbPatch as any).photo_path = (patch as any).photo_path;
    }
    const { error } = await supabase
      .from('profiles')
      .update(dbPatch as any)
      .eq('id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    return await localProfileRepo.getProfile();
  },

  async addItem(section, item) {
    const userId = await getUserIdOrThrow(true);
    const id = Crypto.randomUUID();
    const { id: _, user_id: __, created_at: ___, updated_at: ____, createdAt, updatedAt, ...cleanData } = item || {};

    const { data: existing } = await supabase
      .from('profile_items')
      .select('sort_order')
      .eq('user_id', userId!)
      .eq('section', section)
      .order('sort_order', { ascending: false })
      .limit(1);

    const nextSort = (existing?.[0]?.sort_order ?? -1) + 1;

    const { error } = await supabase.from('profile_items').insert({
      id,
      user_id: userId!,
      section,
      sort_order: nextSort,
      data: cleanData,
    });

    if (error) {
      throw new Error('No connection. Try again.');
    }

    return await localProfileRepo.getProfile();
  },

  async updateItem(section, id, patch) {
    const userId = await getUserIdOrThrow(true);
    const { id: _, user_id: __, created_at: ___, updated_at: ____, createdAt, updatedAt, ...cleanPatch } = patch || {};

    const { data: current } = await supabase
      .from('profile_items')
      .select('data')
      .eq('id', id)
      .single();

    const mergedData = { ...((current?.data as Record<string, any>) || {}), ...cleanPatch };

    const { error } = await supabase
      .from('profile_items')
      .update({ data: mergedData })
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    return await localProfileRepo.getProfile();
  },

  async removeItem(section, id) {
    const userId = await getUserIdOrThrow(true);
    const { error } = await supabase
      .from('profile_items')
      .delete()
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    return await localProfileRepo.getProfile();
  },

  async reorderItems(section, ids) {
    const userId = await getUserIdOrThrow(true);
    const { data: existingRows } = await supabase
      .from('profile_items')
      .select('id, data')
      .in('id', ids);

    const dataMap = new Map((existingRows || []).map((r) => [r.id, r.data]));

    const fullUpsertRows = ids.map((id, index) => ({
      id,
      user_id: userId!,
      section,
      sort_order: index,
      data: dataMap.get(id) || {},
    }));

    const { error } = await supabase
      .from('profile_items')
      .upsert(fullUpsertRows);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    return await localProfileRepo.getProfile();
  },
};

