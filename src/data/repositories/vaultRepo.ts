import * as Crypto from 'expo-crypto';
import { supabase } from '@/lib/supabase';
import { useCvBuilderStore, type VaultFact } from '@/store/cv-builder';
import { mapFactToDb, mapDbToFact } from '../mappers';

export interface VaultRepo {
  listFacts(): Promise<VaultFact[]>;
  addFact(input: Omit<VaultFact, 'id' | 'verified' | 'ownerId' | 'createdAt' | 'updatedAt'> | Partial<VaultFact>): Promise<VaultFact>;
  updateFact(id: string, patch: Partial<VaultFact>): Promise<VaultFact>;
  setVerified(id: string, verified: boolean): Promise<VaultFact>;
  removeFact(id: string): Promise<void>;
  addImportedFacts(facts: Array<Omit<VaultFact, 'id' | 'verified' | 'ownerId' | 'createdAt' | 'updatedAt'> | Partial<VaultFact>>): Promise<VaultFact[]>;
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

export const localVaultRepo: VaultRepo = {
  async listFacts() {
    const userId = await getUserIdOrThrow(false);
    if (!userId) {
      return useCvBuilderStore.getState().vaultFacts;
    }
    try {
      const { data, error } = await supabase
        .from('vault_facts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      const vaultFacts = (data || []).map(mapDbToFact);
      useCvBuilderStore.setState({ vaultFacts });
      return vaultFacts;
    } catch {
      return useCvBuilderStore.getState().vaultFacts;
    }
  },

  async addFact(input) {
    const userId = await getUserIdOrThrow(true);
    const id = Crypto.randomUUID();
    const dbPayload = {
      id,
      user_id: userId!,
      ...mapFactToDb(input),
    };

    const { error } = await supabase.from('vault_facts').insert(dbPayload as any);
    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localVaultRepo.listFacts();
    const facts = useCvBuilderStore.getState().vaultFacts;
    const added = facts.find((f) => f.id === id);
    if (!added) {
      return {
        id,
        label: input.label || '',
        category: input.category || 'General',
        verified: false,
      };
    }
    return added;
  },

  async updateFact(id, patch) {
    const userId = await getUserIdOrThrow(true);
    const dbPatch = mapFactToDb(patch);
    const { error } = await supabase
      .from('vault_facts')
      .update(dbPatch as any)
      .eq('id', id)
      .eq('user_id', userId!);

    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localVaultRepo.listFacts();
    const facts = useCvBuilderStore.getState().vaultFacts;
    const updated = facts.find((f) => f.id === id);
    if (!updated) throw new Error(`Vault fact not found: ${id}`);
    return updated;
  },

  async setVerified(id, verified) {
    const state = useCvBuilderStore.getState();
    const previousFacts = state.vaultFacts;
    const target = previousFacts.find((f) => f.id === id);

    useCvBuilderStore.setState({
      vaultFacts: previousFacts.map((f) => (f.id === id ? { ...f, verified } : f)),
    });

    try {
      const userId = await getUserIdOrThrow(true);
      const { error } = await supabase
        .from('vault_facts')
        .update({ verified })
        .eq('id', id)
        .eq('user_id', userId!);

      if (error) {
        throw new Error('No connection. Try again.');
      }
      return target ? { ...target, verified } : { id, label: '', category: 'General', verified };
    } catch (err: any) {
      useCvBuilderStore.setState({ vaultFacts: previousFacts });
      throw new Error(err?.message || 'Could not update fact. Try again.');
    }
  },

  async removeFact(id) {
    const state = useCvBuilderStore.getState();
    const previousFacts = state.vaultFacts;

    useCvBuilderStore.setState({
      vaultFacts: previousFacts.filter((f) => f.id !== id),
    });

    try {
      const userId = await getUserIdOrThrow(true);
      const { error } = await supabase
        .from('vault_facts')
        .delete()
        .eq('id', id)
        .eq('user_id', userId!);

      if (error) {
        throw new Error('No connection. Try again.');
      }
    } catch (err: any) {
      useCvBuilderStore.setState({ vaultFacts: previousFacts });
      throw new Error(err?.message || 'Could not delete fact. Try again.');
    }
  },

  async addImportedFacts(facts) {
    const userId = await getUserIdOrThrow(true);
    const rows = facts.map((fact) => ({
      id: Crypto.randomUUID(),
      user_id: userId!,
      ...mapFactToDb({ ...fact, verified: false, imported: true }),
    }));

    const { error } = await supabase.from('vault_facts').insert(rows as any);
    if (error) {
      throw new Error('No connection. Try again.');
    }

    await localVaultRepo.listFacts();
    const allFacts = useCvBuilderStore.getState().vaultFacts;
    const addedIds = new Set(rows.map((r) => r.id));
    return allFacts.filter((f) => addedIds.has(f.id));
  },
};

