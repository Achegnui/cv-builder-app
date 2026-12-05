import { useAuthStore } from '@/store/auth';
import { useCvBuilderStore, type VaultFact } from '@/store/cv-builder';
import { createProfileEntryId } from '@/features/profile/types';

export interface VaultRepo {
  listFacts(): Promise<VaultFact[]>;
  addFact(input: Omit<VaultFact, 'id' | 'verified' | 'ownerId' | 'createdAt' | 'updatedAt'> | Partial<VaultFact>): Promise<VaultFact>;
  updateFact(id: string, patch: Partial<VaultFact>): Promise<VaultFact>;
  setVerified(id: string, verified: boolean): Promise<VaultFact>;
  removeFact(id: string): Promise<void>;
  addImportedFacts(facts: Array<Omit<VaultFact, 'id' | 'verified' | 'ownerId' | 'createdAt' | 'updatedAt'> | Partial<VaultFact>>): Promise<VaultFact[]>;
}

const getUserId = () => useAuthStore.getState().user?.id ?? 'default-user';

export const localVaultRepo: VaultRepo = {
  async listFacts() {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const facts = state.vaultFacts;
    const filtered = facts.map((f) => (!f.ownerId || f.ownerId === 'default-user' ? { ...f, ownerId: userId } : f));
    if (filtered.some((f, idx) => f.ownerId !== facts[idx].ownerId)) {
      useCvBuilderStore.setState({ vaultFacts: filtered });
    }
    return filtered.filter((f) => !f.ownerId || f.ownerId === 'default-user' || f.ownerId === userId);
  },

  async addFact(input) {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const now = new Date().toISOString();
    const id = createProfileEntryId();
    const newFact: VaultFact = {
      id,
      ownerId: userId,
      createdAt: now,
      updatedAt: now,
      label: input.label || '',
      category: input.category || 'General',
      verified: false,
      ...input,
    };
    useCvBuilderStore.setState({ vaultFacts: [...state.vaultFacts, newFact] });
    return newFact;
  },

  async updateFact(id, patch) {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const now = new Date().toISOString();
    let updatedFact: VaultFact | null = null;
    const facts = state.vaultFacts.map((f) => {
      if (f.id === id) {
        updatedFact = {
          ...f,
          ...patch,
          ownerId: f.ownerId || userId,
          updatedAt: now,
        };
        return updatedFact;
      }
      return f;
    });
    if (!updatedFact) {
      throw new Error(`Vault fact not found: ${id}`);
    }
    useCvBuilderStore.setState({ vaultFacts: facts });
    return updatedFact;
  },

  async setVerified(id, verified) {
    return this.updateFact(id, { verified });
  },

  async removeFact(id) {
    const state = useCvBuilderStore.getState();
    useCvBuilderStore.setState({
      vaultFacts: state.vaultFacts.filter((f) => f.id !== id),
    });
  },

  async addImportedFacts(facts) {
    const userId = getUserId();
    const state = useCvBuilderStore.getState();
    const now = new Date().toISOString();
    const newFacts: VaultFact[] = facts.map((fact) => ({
      id: createProfileEntryId(),
      ownerId: userId,
      createdAt: now,
      updatedAt: now,
      label: fact.label || '',
      category: fact.category || 'Imported from CV',
      verified: false,
      ...fact,
    }));
    useCvBuilderStore.setState({
      vaultFacts: [...state.vaultFacts, ...newFacts],
    });
    return newFacts;
  },
};
