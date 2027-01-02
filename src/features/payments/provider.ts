import { supabase } from '@/lib/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired';

export interface PaymentProvider {
  startPayment(input: { phone: string; plan: 'pro30' | 'pro90' }): Promise<{ reference: string }>;
  getStatus(reference: string): Promise<PaymentStatus>;
}

export class FapshiPaymentProvider implements PaymentProvider {
  async startPayment({ phone, plan }: { phone: string; plan: 'pro30' | 'pro90' }): Promise<{ reference: string }> {
    const { data, error } = await supabase.functions.invoke('payments', {
      body: { action: 'create', phone, plan },
    });

    if (error) {
      if (error instanceof FunctionsHttpError) {
        const body = await error.context.json().catch(() => null);
        throw new Error(body?.error ?? 'failed');
      }
      throw new Error('failed');
    }

    if (!data?.ok) {
      throw new Error(data?.error ?? 'failed');
    }

    return { reference: data.reference };
  }

  async getStatus(reference: string): Promise<PaymentStatus> {
    const { data, error } = await supabase.functions.invoke('payments', {
      body: { action: 'status', reference },
    });

    if (error) {
      if (error instanceof FunctionsHttpError) {
        const body = await error.context.json().catch(() => null);
        throw new Error(body?.error ?? 'failed');
      }
      throw new Error('failed');
    }

    if (!data?.ok) {
      throw new Error(data?.error ?? 'failed');
    }

    return data.status;
  }
}

export const fapshiPaymentProvider = new FapshiPaymentProvider();

