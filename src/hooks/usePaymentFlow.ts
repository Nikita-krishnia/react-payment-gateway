import { useEffect, useRef, useState } from 'react';
import { processPayment } from '../services/mockGateway';
import { usePaymentStore } from '../store/usePaymentStore';
import type { PaymentFormValues, PaymentPayload } from '../types/payment';
import { detectCardType, stripNonDigits } from '../utils/cardUtils';

const REQUEST_TIMEOUT_MS = 6000;
const SLOW_NETWORK_NOTICE_MS = 3000;

/**
 * Orchestrates payment submission, 6-second AbortController timeouts,
 * retry logic with idempotency, and separation of API vs network errors.
 */
export function usePaymentFlow() {
  const status = usePaymentStore((state) => state.status);
  const currentTransactionId = usePaymentStore(
    (state) => state.currentTransactionId,
  );
  const attemptCount = usePaymentStore((state) => state.attemptCount);
  const maxAttempts = usePaymentStore((state) => state.maxAttempts);
  const failureReason = usePaymentStore((state) => state.failureReason);
  const lastPayload = usePaymentStore((state) => state.lastPayload);

  const startAttempt = usePaymentStore((state) => state.startAttempt);
  const markSuccess = usePaymentStore((state) => state.markSuccess);
  const markFailed = usePaymentStore((state) => state.markFailed);
  const markTimeout = usePaymentStore((state) => state.markTimeout);
  const resetPayment = usePaymentStore((state) => state.resetPayment);

  const [isTakingLong, setIsTakingLong] = useState(false);
  const activeControllerRef = useRef<AbortController | null>(null);

  // Cancel any in-flight payment request if the component unmounts
  useEffect(() => {
    return () => {
      activeControllerRef.current?.abort();
    };
  }, []);

  async function executeAttempt(payload: PaymentPayload) {
    // Prevent duplicate concurrent requests
    if (usePaymentStore.getState().status === 'processing') {
      return;
    }

    const controller = new AbortController();
    activeControllerRef.current = controller;
    setIsTakingLong(false);

    startAttempt(payload);

    const slowTimerId = window.setTimeout(() => {
      setIsTakingLong(true);
    }, SLOW_NETWORK_NOTICE_MS);

    const timeoutTimerId = window.setTimeout(() => {
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const response = await processPayment(payload, controller.signal);

      if (response.ok) {
        markSuccess();
      } else {
        // API-returned business failure (e.g. "Insufficient funds.")
        markFailed(response.reason);
      }
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        markTimeout(
          'The gateway did not respond within 6 seconds, so the request was cancelled safely.',
        );
      } else {
        // Unexpected network/transport failure — never expose raw error objects
        markFailed(
          'Unable to reach the payment gateway due to a network error. Please try again.',
        );
      }
    } finally {
      window.clearTimeout(slowTimerId);
      window.clearTimeout(timeoutTimerId);
      setIsTakingLong(false);
      if (activeControllerRef.current === controller) {
        activeControllerRef.current = null;
      }
    }
  }

  /**
   * Starts a brand-new payment with a fresh idempotency UUID.
   */
  function submitPayment(formValues: PaymentFormValues) {
    if (status === 'processing') {
      return;
    }

    const digits = stripNonDigits(formValues.cardNumber);
    const transactionId = crypto.randomUUID();

    const payload: PaymentPayload = {
      transactionId,
      cardholderName: formValues.cardholderName.trim(),
      cardNumber: digits,
      cardType: detectCardType(digits),
      expiry: formValues.expiry.trim(),
      cvv: stripNonDigits(formValues.cvv),
      amount: Number(formValues.amount),
      currency: formValues.currency,
      attempt: 1,
    };

    void executeAttempt(payload);
  }

  /**
   * Retries the failed/timed-out payment using the exact same transactionId.
   */
  function retryPayment() {
    if (status === 'processing' || !lastPayload) {
      return;
    }
    if (attemptCount >= maxAttempts) {
      return;
    }

    const nextPayload: PaymentPayload = {
      ...lastPayload,
      attempt: attemptCount + 1,
    };

    void executeAttempt(nextPayload);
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
    isTakingLong,
    canRetry,
    submitPayment,
    retryPayment,
    resetPayment,
  };
}
