import * as Crypto from 'expo-crypto';
import { supabase } from '@/lib/supabase';
import { useCvBuilderStore, type Job } from '@/store/cv-builder';
import { mapJobToDb, mapDbToJob } from '../mappers';

export interface JobRepo {
  listJobs(): Promise<Job[]>;
  getActiveJob(): Promise<Job | null>;
  saveJob(input: string | { title?: string; text: string }): Promise<Job>;
  updateJob(id: string, patch: {
    title?: string;
    text?: string;
    company?: string;
    status?: 'saved' | 'applied' | 'interview' | 'offer' | 'rejected';
    appliedOn?: string | null;
    followUpOn?: string | null;
    notes?: string;
  }): Promise<Job>;
  setActiveJob(id: string | null): Promise<void>;
  removeJob(id: string): Promise<void>;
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

export const localJobRepo: JobRepo = {
  async listJobs() {
    const userId = await getUserIdOrThrow(false);
    if (!userId) {
      return useCvBuilderStore.getState().jobs;
    }
    try {
      const { data, error } = await supabase
        .from('saved_jobs')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      const jobs = (data || []).map(mapDbToJob);
      const activeJobRow = (data || []).find((r: any) => r.is_active);
      const activeJobId = activeJobRow?.id || jobs[0]?.id || null;

      useCvBuilderStore.setState({
        jobs,
        activeJobId,
        jobFitPosting: activeJobId ? (jobs.find((j) => j.id === activeJobId)?.text || '') : '',
      });
      return jobs;
    } catch {
      return useCvBuilderStore.getState().jobs;
    }
  },

  async getActiveJob() {
    const jobs = await localJobRepo.listJobs();
    const state = useCvBuilderStore.getState();
    const activeId = state.activeJobId;
    if (activeId) {
      const found = jobs.find((j) => j.id === activeId);
      if (found) return found;
    }
    return jobs[0] ?? null;
  },

  async saveJob(input) {
    const userId = await getUserIdOrThrow(true);
    const text = typeof input === 'string' ? input.trim() : (input.text || '').trim();
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const title = (typeof input === 'object' && input !== null && input.title) ? input.title : (lines[0] || 'Job posting').slice(0, 60);

    const id = Crypto.randomUUID();
    const dbPayload = {
      id,
      user_id: userId!,
      title,
      body: text,
      is_active: false,
    };

    const { error: insertError } = await supabase.from('saved_jobs').insert(dbPayload);
    if (insertError) {
      const errorText = `${insertError.message || ''} ${insertError.details || ''} ${insertError.hint || ''}`.toLowerCase();
      if (errorText.includes('job_limit')) {
        throw new Error('job_limit');
      }
      throw new Error('No connection. Try again.');
    }

    const { error: rpcError } = await (supabase.rpc as any)('activate_job', { p_id: id });
    if (rpcError) {
      throw new Error('No connection. Try again.');
    }

    await localJobRepo.listJobs();
    useCvBuilderStore.setState({ jobFitPosting: text, activeJobId: id, jobFitDecision: null });

    const jobs = useCvBuilderStore.getState().jobs;
    const saved = jobs.find((j) => j.id === id);
    if (!saved) {
      return {
        id,
        ownerId: userId || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        savedAt: new Date().toISOString(),
        title,
        text,
      };
    }
    return saved;
  },

  async updateJob(id, patch) {
    const userId = await getUserIdOrThrow(true);
    const jobs = await localJobRepo.listJobs();
    const job = jobs.find((j) => j.id === id);
    if (!job) throw new Error(`Job not found: ${id}`);

    const text = patch.text !== undefined ? patch.text.trim() : job.text;
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const title = patch.title !== undefined && patch.title.trim() ? patch.title.trim() : (lines[0] || job.title || 'Job posting').slice(0, 60);

    const dbPayload: {
      title: string;
      body: string;
      company?: string | null;
      status?: 'saved' | 'applied' | 'interview' | 'offer' | 'rejected';
      applied_on?: string | null;
      follow_up_on?: string | null;
      notes?: string | null;
    } = { title, body: text };
    if (patch.company !== undefined) dbPayload.company = patch.company.trim().slice(0, 120);
    if (patch.status !== undefined) {
      dbPayload.status = patch.status;
      if (patch.status === 'applied' && !patch.appliedOn && !job.appliedOn) {
        dbPayload.applied_on = new Date().toISOString().slice(0, 10);
      }
    }
    if (patch.appliedOn !== undefined) dbPayload.applied_on = patch.appliedOn || null;
    if (patch.followUpOn !== undefined) dbPayload.follow_up_on = patch.followUpOn || null;
    if (patch.notes !== undefined) dbPayload.notes = patch.notes.slice(0, 2000);

    const { error } = await supabase
      .from('saved_jobs')
      .update(dbPayload)
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localJobRepo.listJobs();
    useCvBuilderStore.setState({ jobFitPosting: text });
    const updatedJobs = useCvBuilderStore.getState().jobs;
    const updated = updatedJobs.find((j) => j.id === id);
    if (!updated) throw new Error(`Job not found after update: ${id}`);
    return updated;
  },
  async setActiveJob(id) {
    const userId = await getUserIdOrThrow(true);
    if (!id) {
      const { error } = await supabase
        .from('saved_jobs')
        .update({ is_active: false })
        .eq('user_id', userId!);
      if (error) throw new Error('No connection. Try again.');
      useCvBuilderStore.setState({ activeJobId: null, jobFitPosting: '' });
      await localJobRepo.listJobs();
      return;
    }

    const { error } = await (supabase.rpc as any)('activate_job', { p_id: id });
    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localJobRepo.listJobs();
    const job = useCvBuilderStore.getState().jobs.find((j) => j.id === id);
    if (job) {
      useCvBuilderStore.setState({ activeJobId: id, jobFitPosting: job.text });
    }
  },

  async removeJob(id) {
    const userId = await getUserIdOrThrow(true);
    const { error } = await supabase
      .from('saved_jobs')
      .delete()
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localJobRepo.listJobs();
  },
};

