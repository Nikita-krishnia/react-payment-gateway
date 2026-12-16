import type { GatewayResponse, PaymentPayload } from '../types/payment';

const NORMAL_RESPONSE_DELAY_MS = 2000;
const SLOW_RESPONSE_DELAY_MS = 8000;

const FAILURE_REASONS = [
  'Insufficient funds.',
  'Card declined by issuing bank.',
  'Transaction exceeded daily card limit.',
] as const;

/**
 * Picks a human-readable failure reason from the list.
 */
function pickFailureReason(): string {
  const index = Math.floor(Math.random() * FAILURE_REASONS.length);
  return FAILURE_REASONS[index];
}

/**
 * Creates a standard AbortError so callers can distinguish timeouts from network failures.
 */
function createAbortError(): DOMException {
  return new DOMException('The payment request was aborted.', 'AbortError');
}

/**
 * Simulates a payment gateway API call.
 *
 * Outcomes (randomised on each call):
 * - ~60%: Success after ~2 seconds
 * - ~25%: Failed with a reason string after ~2 seconds
 * - ~15%: Delayed response after 8 seconds (triggers frontend 6s AbortController timeout)
 */
export function processPayment(
  payload: PaymentPayload,
  signal: AbortSignal,
): Promise<GatewayResponse> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }

    const roll = Math.random();
    const isSlowTimeout = roll >= 0.85;
    const isSuccess = roll < 0.6;
    const delayMs = isSlowTimeout
      ? SLOW_RESPONSE_DELAY_MS
      : NORMAL_RESPONSE_DELAY_MS;

    const handleAbort = () => {
      clearTimeout(timerId);
      reject(createAbortError());
    };

    const timerId = window.setTimeout(() => {
      signal.removeEventListener('abort', handleAbort);

      if (isSuccess || isSlowTimeout) {
        resolve({
          ok: true,
          transactionId: payload.transactionId,
          message: 'Payment authorized successfully.',
        });
        return;
      }

      resolve({
        ok: false,
        transactionId: payload.transactionId,
        reason: pickFailureReason(),
      });
    }, delayMs);

    signal.addEventListener('abort', handleAbort, { once: true });
  });
}

