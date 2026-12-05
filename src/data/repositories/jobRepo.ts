import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore, type Job } from '@/store/cv-builder';
import { createProfileEntryId } from '@/features/profile/types';

export interface JobRepo {
  listJobs(): Promise<Job[]>;
  getActiveJob(): Promise<Job | null>;
  saveJob(input: string | { title?: string; text: string }): Promise<Job>;
  setActiveJob(id: string | null): Promise<void>;
  removeJob(id: string): Promise<void>;
}

const getUserId = () => useAuthStore.getState().user?.id ?? 'default-user';

export const localJobRepo: JobRepo = {
  async listJobs() {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const jobs = state.jobs;
    const filtered = jobs.map((j) => (!j.ownerId || j.ownerId === 'default-user' ? { ...j, ownerId: userId } : j));
    if (filtered.some((j, idx) => j.ownerId !== jobs[idx].ownerId)) {
      useCvBuilderStore.setState({ jobs: filtered });
    }
    return filtered.filter((j) => !j.ownerId || j.ownerId === 'default-user' || j.ownerId === userId);
  },

  async getActiveJob() {
    const jobs = await this.listJobs();
    const state = useCvBuilderStore.getState();
    const activeId = state.activeJobId;
    if (activeId) {
      const found = jobs.find((j) => j.id === activeId);
      if (found) return found;
    }
    return jobs[0] ?? null;
  },

  async saveJob(input) {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const text = typeof input === 'string' ? input.trim() : (input.text || '').trim();
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const title = (typeof input === 'object' && input !== null && input.title) ? input.title : (lines[0] || 'Job posting').slice(0, 60);
    const now = new Date().toISOString();
    const id = createProfileEntryId();
    const newJob: Job = {
      id,
      ownerId: userId,
      createdAt: now,
      updatedAt: now,
      savedAt: now,
      title,
      text,
    };
    useCvBuilderStore.setState({
      jobFitPosting: text,
      jobs: [newJob, ...state.jobs],
      activeJobId: id,
    });
    return newJob;
  },

  async setActiveJob(id) {
    useCvBuilderStore.setState({
      activeJobId: id,
      ...(id ? (() => {
        const job = useCvBuilderStore.getState().jobs.find((j) => j.id === id);
        return job ? { jobFitPosting: job.text } : {};
      })() : {}),
    });
  },

  async removeJob(id) {
    const state = useCvBuilderStore.getState();
    const nextJobs = state.jobs.filter((j) => j.id !== id);
    const activeJobId = state.activeJobId === id ? (nextJobs[0]?.id ?? null) : state.activeJobId;
    useCvBuilderStore.setState({
      jobs: nextJobs,
      activeJobId,
      jobFitPosting: activeJobId === null ? '' : (nextJobs.find((j) => j.id === activeJobId)?.text || state.jobFitPosting),
    });
  },
};
