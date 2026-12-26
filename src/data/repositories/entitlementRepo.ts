import { supabase } from '@/lib/supabase';
import { useCvBuilderStore } from '@/store/cv-builder';

export type Entitlement = {
  startsAt: string | null;
  expiresAt: string | null;
  source: string | null;
  reference: string | null;
};

export const localEntitlementRepo = {
  async getEntitlement(): Promise<Entitlement | null> {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;
    if (!userId) {
      useCvBuilderStore.setState({ entitlement: null });
      useCvBuilderStore.setState((state) => ({
        exportSettings: { ...state.exportSettings, exportsUnlocked: false },
      }));
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('entitlements')
        .select('*')
        .eq('user_id', userId)
        .order('expires_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error || !data) {
        useCvBuilderStore.setState({ entitlement: null });
        useCvBuilderStore.setState((state) => ({
          exportSettings: { ...state.exportSettings, exportsUnlocked: false },
        }));
        return null;
      }

      const entitlement: Entitlement = {
        startsAt: data.starts_at,
        expiresAt: data.expires_at,
        source: data.source,
        reference: data.reference,
      };

      const now = Date.now();
      const isActive = Boolean(data.expires_at && Date.parse(data.expires_at) > now);

      useCvBuilderStore.setState({ entitlement });
      useCvBuilderStore.setState((state) => ({
        exportSettings: { ...state.exportSettings, exportsUnlocked: isActive },
      }));

      return entitlement;
    } catch {
      return useCvBuilderStore.getState().entitlement;
    }
  },

  async clearEntitlement(): Promise<void> {
    useCvBuilderStore.setState({
      entitlement: null,
      exportSettings: {
        ...useCvBuilderStore.getState().exportSettings,
        exportsUnlocked: false,
      },
    });
  },
};

