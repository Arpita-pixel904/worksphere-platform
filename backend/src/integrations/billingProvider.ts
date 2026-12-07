import crypto from 'crypto';

const VALID_PLANS: Record<string, { seats: number; priceMonthlyUsd: number }> = {
  FREE: { seats: 5, priceMonthlyUsd: 0 },
  PRO: { seats: 25, priceMonthlyUsd: 49 },
  ENTERPRISE: { seats: 250, priceMonthlyUsd: 199 },
};

export function createSandboxCheckoutSession({
  organizationId,
  plan,
}: {
  organizationId: string;
  plan: string;
}) {
  const normalizedPlan = String(plan || '').toUpperCase();
  if (!VALID_PLANS[normalizedPlan]) {
    const err: any = new Error('Invalid subscription plan. Allowed: FREE, PRO, ENTERPRISE');
    err.statusCode = 400;
    throw err;
  }

  return {
    provider: 'sandbox-stripe',
    sessionId: `cs_test_${crypto.randomBytes(10).toString('hex')}`,
    organizationId,
    plan: normalizedPlan,
    details: VALID_PLANS[normalizedPlan],
    checkoutUrl: `https://billing.sandbox.worksphere.local/checkout/${organizationId}?plan=${normalizedPlan}`,
  };
}

export function verifyWebhookSignature(rawPayload: unknown, signatureHeader?: string): boolean {
  if (!signatureHeader) return false;
  const secret = process.env.WEBHOOK_SIGNING_SECRET || 'worksphere-webhook-secret';
  const expected = crypto
    .createHmac('sha256', secret)
    .update(typeof rawPayload === 'string' ? rawPayload : JSON.stringify(rawPayload))
    .digest('hex');

  const provided = signatureHeader.replace(/^sha256=/, '');
  if (provided.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}