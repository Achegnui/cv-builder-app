import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore, type Cv, type CvFormat, type CvStyle, type ExportSettings } from '@/store/cv-builder';

export interface CvRepo {
  listCvs(): Promise<Cv[]>;
  getCv(id: string): Promise<Cv | null>;
  createCv(input: { format?: CvFormat; regionId?: CvFormat; name?: string; templateId?: ExportSettings['template']; style?: Partial<CvStyle> } | CvFormat): Promise<Cv>;
  updateCv(id: string, patch: Partial<Omit<Cv, 'style'> & { style?: Partial<CvStyle> }>): Promise<Cv>;
  deleteCv(id: string): Promise<void>;
  duplicateCv(id: string): Promise<string | undefined>;
}

const getUserId = () => useAuthStore.getState().user?.id ?? 'default-user';

export const localCvRepo: CvRepo = {
  async listCvs() {
    const userId = getUserId();
    const cvs = useCvBuilderStore.getState().cvs;
    return cvs.filter((c) => !c.ownerId || c.ownerId === 'default-user' || c.ownerId === userId);
  },

  async getCv(id) {
    const cvs = await this.listCvs();
    return cvs.find((c) => c.id === id) ?? null;
  },

  async createCv(input) {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const format: CvFormat = typeof input === 'string' ? input : (input.format || input.regionId || 'US');
    const name = (typeof input === 'object' && input !== null && input.name) ? input.name : `${format} CV`;
    const templateId = (typeof input === 'object' && input !== null && input.templateId) ? input.templateId : state.exportSettings.template;

    state.addCv(format);
    const cvs = useCvBuilderStore.getState().cvs;
    const newCv = cvs[0];
    if (newCv) {
      const updated: Cv = {
        ...newCv,
        ownerId: newCv.ownerId || userId,
        name: name !== `${format} CV` ? name : newCv.name,
        templateId: templateId || newCv.templateId,
        style: typeof input === 'object' && input !== null && input.style ? { ...newCv.style, ...input.style } : newCv.style,
      };
      useCvBuilderStore.setState({ cvs: cvs.map((c) => (c.id === newCv.id ? updated : c)) });
      return updated;
    }
    throw new Error('Failed to create CV');
  },

  async updateCv(id, patch) {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const cvs = state.cvs;
    const cv = cvs.find((c) => c.id === id);
    if (!cv) throw new Error(`CV not found: ${id}`);

    const now = new Date().toISOString();
    const regionId = patch.regionId || cv.regionId;
    const incomingStyle = patch.style || {};
    const country = incomingStyle.country || cv.style.country;
    const paperSize = incomingStyle.paperSize || (regionId === 'US' ? 'Letter' : cv.style.paperSize);

    const style: CvStyle = {
      ...cv.style,
      ...incomingStyle,
      country: country === 'US' || country === 'UK' || country === 'German' ? country : cv.style.country,
      paperSize: paperSize === 'A4' || paperSize === 'Letter' ? paperSize : cv.style.paperSize,
    };

    const updated: Cv = {
      ...cv,
      ...patch,
      regionId,
      ownerId: cv.ownerId || userId,
      style,
      updatedAt: now,
    };

    useCvBuilderStore.setState({ cvs: cvs.map((c) => (c.id === id ? updated : c)) });
    return updated;
  },

  async deleteCv(id) {
    useCvBuilderStore.getState().deleteCv(id);
  },

  async duplicateCv(id) {
    const userId = getUserId();
    const duplicateId = useCvBuilderStore.getState().duplicateCv(id);
    if (duplicateId) {
      const cvs = useCvBuilderStore.getState().cvs;
      useCvBuilderStore.setState({
        cvs: cvs.map((c) => (c.id === duplicateId ? { ...c, ownerId: userId } : c)),
      });
    }
    return duplicateId;
  },
};
