import { syncService } from './syncService';

export type PaidTier = 'pro' | 'premium';

export async function startSubscriptionCheckout(userId: string, tier: PaidTier): Promise<string> {
  if (!userId) throw new Error('Please sign in before subscribing.');

  const checkoutBaseUrl = import.meta.env.VITE_PAYMENT_CHECKOUT_URL;
  const requestId = await syncService.createSubscriptionRequest(userId, tier);

  if (!checkoutBaseUrl) {
    throw new Error('Payment checkout is not configured. Set VITE_PAYMENT_CHECKOUT_URL after connecting Stripe, Razorpay, RevenueCat, or app-store billing.');
  }

  const url = new URL(checkoutBaseUrl);
  url.searchParams.set('tier', tier);
  url.searchParams.set('requestId', requestId);
  url.searchParams.set('uid', userId);

  return url.toString();
}
