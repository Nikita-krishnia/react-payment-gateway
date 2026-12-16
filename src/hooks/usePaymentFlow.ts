import { useEffect, useRef } from 'react';
import { processPayment } from '../services/mockGateway';
import { usePaymentStore } from '../store/usePaymentStore';
import type { PaymentFormValues, PaymentPayload } from '../types/payment';
import { detectCardType, onlyDigits } from '../utils/cardUtils';

const TIMEOUT_MS = 6000;

/**
 * Handles payment submission, 6-second AbortController timeouts, and idempotent retries.
 */
export function usePaymentFlow() {
  const {
    status,
    currentTransactionId,
    attemptCount,
    maxAttempts,
    failureReason,
    lastPayload,
    startAttempt,
    markSuccess,
    markFailed,
    markTimeout,
    resetPayment,
  } = usePaymentStore();

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => controllerRef.current?.abort();
  }, []);

  async function runPayment(payload: PaymentPayload) {
    if (usePaymentStore.getState().status === 'processing') return;

    const controller = new AbortController();
    controllerRef.current = controller;
    startAttempt(payload);

    // Abort the request if the gateway does not respond within 6 seconds
    const timeoutId = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const result = await processPayment(payload, controller.signal);

      if (result.ok) {
        markSuccess();
      } else {
        // API-returned failure (e.g. "Insufficient funds.")
        markFailed(result.reason);
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        markTimeout('Payment timed out after 6 seconds. Please try again.');
      } else {
        markFailed('Network error while contacting the gateway. Please try again.');
      }
    } finally {
      window.clearTimeout(timeoutId);
      controllerRef.current = null;
    }
  }

  function submitPayment(formValues: PaymentFormValues) {
    const digits = onlyDigits(formValues.cardNumber);
    const payload: PaymentPayload = {
      transactionId: crypto.randomUUID(), // Idempotency key for this payment
      cardholderName: formValues.cardholderName.trim(),
      cardNumber: digits,
      cardType: detectCardType(digits),
      expiry: formValues.expiry.trim(),
      cvv: onlyDigits(formValues.cvv),
      amount: Number(formValues.amount),
      currency: formValues.currency,
      attempt: 1,
    };

    void runPayment(payload);
  }

  function retryPayment() {
    if (!lastPayload || attemptCount >= maxAttempts) return;

    void runPayment({
      ...lastPayload,
      attempt: attemptCount + 1,
    });
  }

  const canRetry =
    (status === 'failed' || status === 'timeout') && attemptCount < maxAttempts;

  return {
    status,
    currentTransactionId,
    attemptCount,
    maxAttempts,
    failureReason,
    lastPayload,
    canRetry,
    submitPayment,
    retryPayment,
    resetPayment,
  };
}
