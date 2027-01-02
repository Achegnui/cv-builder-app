export type ProPlanId = 'pro30' | 'pro90';

export type ProPlan = {
  id: ProPlanId;
  days: 30 | 90;
  priceXaf: 1000 | 2500;
};

export const PRO_PLANS: readonly ProPlan[] = [
  { id: 'pro30', days: 30, priceXaf: 1000 },
  { id: 'pro90', days: 90, priceXaf: 2500 },
] as const;

export function getProPlan(planId?: string | null): ProPlan {
  return PRO_PLANS.find((plan) => plan.id === planId) ?? PRO_PLANS[0];
}
