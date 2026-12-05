import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore } from '@/store/cv-builder';
import type { CvProfile } from '@/features/profile/types';

export interface ProfileRepo {
  getProfile(): Promise<CvProfile>;
  saveProfile(patch: Partial<CvProfile>): Promise<CvProfile>;
  addItem(section: string, item: any): Promise<CvProfile>;
  updateItem(section: string, id: string, patch: any): Promise<CvProfile>;
  removeItem(section: string, id: string): Promise<CvProfile>;
  reorderItems(section: string, ids: string[]): Promise<CvProfile>;
}

const getUserId = () => useAuthStore.getState().user?.id ?? 'default-user';

export const localProfileRepo: ProfileRepo = {
  async getProfile() {
    const userId = getUserId();
    const p = useCvBuilderStore.getState().profile;
    if (!p.ownerId || p.ownerId === 'default-user') {
      const updated = { ...p, ownerId: userId };
      useCvBuilderStore.getState().updateProfile(updated);
      return updated;
    }
    return p;
  },

  async saveProfile(patch) {
    const userId = getUserId();
    const p = useCvBuilderStore.getState().profile;
    const now = new Date().toISOString();
    const updated = { ...p, ...patch, ownerId: p.ownerId || userId, updatedAt: now };
    useCvBuilderStore.getState().updateProfile(updated);
    return updated;
  },

  async addItem(section, item) {
    const p = await this.getProfile();
    const now = new Date().toISOString();
    const newItem = typeof item === 'object' && item !== null ? { ...item, id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2)}`, createdAt: item.createdAt || now, updatedAt: now } : item;
    const updated = { ...p, updatedAt: now };

    if (section === 'experience') updated.experience = [...p.experience, newItem];
    else if (section === 'education') updated.education = [newItem, ...p.education];
    else if (section === 'projects') updated.projects = [...p.projects, newItem];
    else if (['frontend', 'backend', 'mobile', 'other'].includes(section)) {
      updated.skills = { ...p.skills, [section]: [...(p.skills[section as keyof typeof p.skills] || []), newItem] };
    } else if (['certifications', 'awards', 'languages', 'publications', 'grants'].includes(section)) {
      updated.more = { ...p.more, [section]: [...(p.more[section as keyof typeof p.more] || []), newItem] };
    }
    useCvBuilderStore.getState().updateProfile(updated);
    return updated;
  },

  async updateItem(section, id, patch) {
    const p = await this.getProfile();
    const now = new Date().toISOString();
    const updated = { ...p, updatedAt: now };
    const updateArr = (arr: any[]) => arr.map((i) => (i.id === id || i === id ? (typeof i === 'object' && i !== null ? { ...i, ...patch, updatedAt: now } : patch) : i));

    if (section === 'experience') updated.experience = updateArr(p.experience);
    else if (section === 'education') updated.education = updateArr(p.education);
    else if (section === 'projects') updated.projects = updateArr(p.projects);
    else if (['frontend', 'backend', 'mobile', 'other'].includes(section)) {
      updated.skills = { ...p.skills, [section]: updateArr(p.skills[section as keyof typeof p.skills] || []) };
    } else if (['certifications', 'awards', 'languages', 'publications', 'grants'].includes(section)) {
      updated.more = { ...p.more, [section]: updateArr(p.more[section as keyof typeof p.more] || []) };
    }
    useCvBuilderStore.getState().updateProfile(updated);
    return updated;
  },

  async removeItem(section, id) {
    const p = await this.getProfile();
    const now = new Date().toISOString();
    const updated = { ...p, updatedAt: now };
    const filterArr = (arr: any[]) => arr.filter((i) => (typeof i === 'object' && i !== null ? i.id !== id : i !== id));

    if (section === 'experience') updated.experience = filterArr(p.experience);
    else if (section === 'education') updated.education = filterArr(p.education);
    else if (section === 'projects') updated.projects = filterArr(p.projects);
    else if (['frontend', 'backend', 'mobile', 'other'].includes(section)) {
      updated.skills = { ...p.skills, [section]: filterArr(p.skills[section as keyof typeof p.skills] || []) };
    } else if (['certifications', 'awards', 'languages', 'publications', 'grants'].includes(section)) {
      updated.more = { ...p.more, [section]: filterArr(p.more[section as keyof typeof p.more] || []) };
    }
    useCvBuilderStore.getState().updateProfile(updated);
    return updated;
  },

  async reorderItems(section, ids) {
    const p = await this.getProfile();
    const now = new Date().toISOString();
    const updated = { ...p, updatedAt: now };
    const reorderArr = (arr: any[]) => {
      const map = new Map(arr.map((i) => [typeof i === 'object' && i !== null ? i.id : i, i]));
      const res: any[] = [];
      for (const id of ids) { if (map.has(id)) { res.push(map.get(id)); map.delete(id); } }
      for (const [, i] of map) res.push(i);
      return res;
    };

    if (section === 'experience') updated.experience = reorderArr(p.experience);
    else if (section === 'education') updated.education = reorderArr(p.education);
    else if (section === 'projects') updated.projects = reorderArr(p.projects);
    else if (['frontend', 'backend', 'mobile', 'other'].includes(section)) {
      updated.skills = { ...p.skills, [section]: reorderArr(p.skills[section as keyof typeof p.skills] || []) };
    } else if (['certifications', 'awards', 'languages', 'publications', 'grants'].includes(section)) {
      updated.more = { ...p.more, [section]: reorderArr(p.more[section as keyof typeof p.more] || []) };
    }
    useCvBuilderStore.getState().updateProfile(updated);
    return updated;
  },
};
