const CASHFREE_SDK_URL = 'https://sdk.cashfree.com/js/v3/cashfree.js';

interface CashfreeCheckoutResult {
  error?: { message?: string; code?: string };
  redirect?: boolean;
  paymentDetails?: { paymentMessage?: string };
}

interface CashfreeInstance {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget?: '_self' | '_blank' | '_top' | '_modal';
  }) => Promise<CashfreeCheckoutResult>;
}

declare global {
  interface Window {
    Cashfree?: (options: { mode: 'sandbox' | 'production' }) => CashfreeInstance;
  }
}

let sdkLoadPromise: Promise<void> | null = null;

export function loadCashfreeSdk(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Cashfree SDK requires a browser environment.'));
  }
  if (typeof window.Cashfree === 'function') {
    return Promise.resolve();
  }
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${CASHFREE_SDK_URL}"]`
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          sdkLoadPromise = null;
          reject(new Error('Failed to load Cashfree checkout SDK.'));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = CASHFREE_SDK_URL;
    script.async = true;
    script.onload = () => {
      if (typeof window.Cashfree === 'function') {
        resolve();
      } else {
        sdkLoadPromise = null;
        reject(new Error('Cashfree SDK loaded without initializing window.Cashfree.'));
      }
    };
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error('Unable to load Cashfree checkout SDK. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export interface OpenCheckoutOutput {
  outcome: 'NEEDS_BACKEND_VERIFY' | 'REDIRECTED' | 'CANCELLED_OR_ERROR';
  message?: string;
}

/**
 * Opens the official Cashfree v3 checkout modal with a backend-generated payment_session_id.
 * IMPORTANT: Never treats client checkout callback as final proof of payment — callers must
 * always verify the order directly with GET /api/v1/payments/verify/:orderId.
 */
export async function openCashfreeCheckout({
  paymentSessionId,
  checkoutMode,
}: {
  paymentSessionId: string;
  checkoutMode: 'sandbox' | 'production';
}): Promise<OpenCheckoutOutput> {
  if (!paymentSessionId) {
    return { outcome: 'CANCELLED_OR_ERROR', message: 'Missing Cashfree payment session ID.' };
  }

  await loadCashfreeSdk();
  if (typeof window.Cashfree !== 'function') {
    return { outcome: 'CANCELLED_OR_ERROR', message: 'Cashfree checkout SDK is unavailable.' };
  }

  const cashfree = window.Cashfree({ mode: checkoutMode });
  const result = await cashfree.checkout({
    paymentSessionId,
    redirectTarget: '_modal',
  });

  if (result?.redirect) {
    return { outcome: 'REDIRECTED' };
  }

  if (result?.error) {
    return {
      outcome: 'CANCELLED_OR_ERROR',
      message: result.error.message || 'Payment window was closed or payment failed.',
    };
  }

  return {
    outcome: 'NEEDS_BACKEND_VERIFY',
    message: result?.paymentDetails?.paymentMessage,
  };
}
