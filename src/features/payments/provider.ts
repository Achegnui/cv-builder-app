// replaced by the server-backed Fapshi provider later.

export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired';

export interface PaymentProvider {
  startPayment(input: { phone: string; amount: number }): Promise<{ reference: string }>;
  getStatus(reference: string): Promise<PaymentStatus>;
}

let mockOutcome: PaymentStatus = 'success';

export function setMockPaymentOutcome(outcome: PaymentStatus) {
  mockOutcome = outcome;
}

export function getMockPaymentOutcome() {
  return mockOutcome;
}

const activePayments = new Map<string, { startTime: number; phone: string; amount: number }>();

export class MockPaymentProvider implements PaymentProvider {
  async startPayment({ phone, amount }: { phone: string; amount: number }): Promise<{ reference: string }> {
    const reference = `MOMO-${Math.floor(100000 + Math.random() * 900000)}`;
    activePayments.set(reference, { startTime: Date.now(), phone, amount });
    return { reference };
  }

  async getStatus(reference: string): Promise<PaymentStatus> {
    const payment = activePayments.get(reference);
    if (!payment) {
      return 'failed';
    }
    const elapsed = Date.now() - payment.startTime;
    if (elapsed < 8000) {
      return 'pending';
    }
    return mockOutcome;
  }
}

export const mockPaymentProvider = new MockPaymentProvider();
