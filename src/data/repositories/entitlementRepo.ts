import { useCvBuilderStore } from '@/store/cv-builder';
import { PASS_DAYS } from '@/config/pricing';

export type Entitlement = {
  startsAt: string | null;
  expiresAt: string | null;
  source: string | null;
  reference: string | null;
};

export const localEntitlementRepo = {
  async getEntitlement(): Promise<Entitlement | null> {
    return useCvBuilderStore.getState().entitlement;
  },
  async grantPass(reference: string): Promise<void> {
    const store = useCvBuilderStore.getState();
    const now = Date.now();
    const currentExpires = store.entitlement?.expiresAt ? Date.parse(store.entitlement.expiresAt) : Number.NaN;
    const baseTime = Number.isFinite(currentExpires) && currentExpires > now ? currentExpires : now;
    const newExpires = new Date(baseTime + PASS_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const startsAt = store.entitlement?.expiresAt && Number.isFinite(currentExpires) && currentExpires > now
      ? (store.entitlement.startsAt || new Date(now).toISOString())
      : new Date(now).toISOString();

    useCvBuilderStore.setState({
      entitlement: {
        startsAt,
        expiresAt: newExpires,
        source: 'mobile-money',
        reference,
      },
      exportSettings: {
        ...store.exportSettings,
        exportsUnlocked: true,
      },
    });
  },
  async clearEntitlement(): Promise<void> {
    const store = useCvBuilderStore.getState();
    useCvBuilderStore.setState({
      entitlement: null,
      exportSettings: {
        ...store.exportSettings,
        exportsUnlocked: false,
      },
    });
  },
};
