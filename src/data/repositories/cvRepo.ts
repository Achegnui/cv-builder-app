import * as Crypto from 'expo-crypto';
import { supabase } from '@/lib/supabase';
import { useCvBuilderStore, type Cv, type CvContent, type CvFormat, type CvStyle, type ExportSettings } from '@/store/cv-builder';
import { mapCvToDb, mapDbToCv } from '../mappers';

export interface CvRepo {
  listCvs(): Promise<Cv[]>;
  getCv(id: string): Promise<Cv | null>;
  createCv(input: { format?: CvFormat; regionId?: CvFormat; name?: string; templateId?: ExportSettings['template']; style?: Partial<CvStyle>; content?: CvContent } | CvFormat): Promise<Cv>;
  updateCv(id: string, patch: Partial<Omit<Cv, 'style' | 'content'> & { style?: Partial<CvStyle>; content?: CvContent }>): Promise<Cv>;
  deleteCv(id: string): Promise<void>;
  duplicateCv(id: string): Promise<string | undefined>;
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

function getDuplicateCvName(sourceName: string, existingCvs: Cv[]): string {
  const existingNames = new Set(existingCvs.map((c) => c.name));
  const maxNameLen = 60;

  let candidate = `${sourceName} (copy)`;
  if (candidate.length > maxNameLen) {
    const allowed = maxNameLen - ' (copy)'.length;
    candidate = `${sourceName.slice(0, Math.max(1, allowed))} (copy)`;
  }
  if (!existingNames.has(candidate)) {
    return candidate;
  }

  let counter = 2;
  while (true) {
    const suffix = ` (copy ${counter})`;
    candidate = `${sourceName} (copy ${counter})`;
    if (candidate.length > maxNameLen) {
      const allowed = maxNameLen - suffix.length;
      candidate = `${sourceName.slice(0, Math.max(1, allowed))}${suffix}`;
    }
    if (!existingNames.has(candidate)) {
      return candidate;
    }
    counter++;
  }
}

export const localCvRepo: CvRepo = {
  async listCvs() {
    const userId = await getUserIdOrThrow(false);
    if (!userId) {
      return useCvBuilderStore.getState().cvs;
    }
    try {
      const { data, error } = await supabase
        .from('cvs')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      const cvs = (data || []).map(mapDbToCv);
      useCvBuilderStore.setState({ cvs });
      return cvs;
    } catch {
      return useCvBuilderStore.getState().cvs;
    }
  },

  async getCv(id) {
    const cvs = await localCvRepo.listCvs();
    return cvs.find((c) => c.id === id) ?? null;
  },

  async createCv(input) {
    const userId = await getUserIdOrThrow(true);
    const format: CvFormat = typeof input === 'string' ? input : (input.format || input.regionId || 'US');
    const rawName = (typeof input === 'object' && input !== null && input.name) ? input.name : `${format} CV`;
    const name = rawName.slice(0, 60).trim() || `${format} CV`;
    const templateId = (typeof input === 'object' && input !== null && input.templateId) ? input.templateId : 'Classic';
    const content = (typeof input === 'object' && input !== null && input.content) ? input.content : {};
    const style: CvStyle = {
      paperSize: format === 'US' ? 'Letter' : 'A4',
      accentColor: 'teal',
      spacing: 'Comfortable',
      blackOnly: false,
      country: format === 'US' || format === 'UK' || format === 'German' ? format : 'US',
      fontId: 'inter',
      ...(typeof input === 'object' && input !== null && input.style ? input.style : {}),
    };

    const id = Crypto.randomUUID();
    const { error } = await supabase.from('cvs').insert({
      id,
      user_id: userId!,
      name,
      region_id: format,
      template_id: templateId,
      font_id: style.fontId,
      style,
      content,
    } as any);

    if (error) {
      const errorText = `${error.message || ''} ${error.details || ''} ${error.hint || ''}`.toLowerCase();
      if (errorText.includes('cv_limit')) {
        throw new Error('cv_limit');
      }
      throw new Error('No connection. Try again.');
    }

    const created: Cv = {
      id,
      name,
      regionId: format,
      templateId,
      style,
      content,
      updatedAt: new Date().toISOString(),
    };

    await localCvRepo.listCvs();
    return created;
  },

  async updateCv(id, patch) {
    const userId = await getUserIdOrThrow(true);
    const cvs = await localCvRepo.listCvs();
    const cv = cvs.find((c) => c.id === id);
    if (!cv) throw new Error(`CV not found: ${id}`);

    const regionId = patch.regionId || cv.regionId;
    const incomingStyle = patch.style || {};
    const style: CvStyle = {
      ...cv.style,
      ...incomingStyle,
    };
    const content = patch.content !== undefined ? patch.content : (cv.content || {});
    const name = patch.name ? patch.name.slice(0, 60).trim() : cv.name;

    const dbPayload = {
      name,
      region_id: regionId,
      template_id: patch.templateId || cv.templateId,
      font_id: style.fontId,
      style,
      content,
    };

    const { error } = await supabase
      .from('cvs')
      .update(dbPayload as any)
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localCvRepo.listCvs();
    const updated = await localCvRepo.getCv(id);
    if (!updated) throw new Error(`CV not found after update: ${id}`);
    return updated;
  },

  async deleteCv(id) {
    const userId = await getUserIdOrThrow(true);
    const { error } = await supabase
      .from('cvs')
      .delete()
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localCvRepo.listCvs();
  },

  async duplicateCv(id) {
    const userId = await getUserIdOrThrow(true);
    const cvs = await localCvRepo.listCvs();
    const source = cvs.find((c) => c.id === id);
    if (!source) return undefined;

    const newName = getDuplicateCvName(source.name, cvs);
    const newId = Crypto.randomUUID();
    const dbPayload = {
      id: newId,
      user_id: userId!,
      name: newName,
      region_id: source.regionId,
      template_id: source.templateId,
      font_id: source.style.fontId,
      style: source.style,
      content: source.content || {},
    };

    const { error } = await supabase.from('cvs').insert(dbPayload as any);
    if (error) {
      const errorText = `${error.message || ''} ${error.details || ''} ${error.hint || ''}`.toLowerCase();
      if (errorText.includes('cv_limit')) {
        throw new Error('cv_limit');
      }
      throw new Error('No connection. Try again.');
    }

    await localCvRepo.listCvs();
    return newId;
  },
};

