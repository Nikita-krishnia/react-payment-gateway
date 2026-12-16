import { useEffect, useRef } from 'react';
import type { PaymentPayload, PaymentStatus } from '../types/payment';
import { getCardBrandLabel, getLast4Digits } from '../utils/cardUtils';
import { formatCurrency } from '../utils/formatters';

interface StatusScreenProps {
  status: Exclude<PaymentStatus, 'idle'>;
  transactionId: string | null;
  attemptCount: number;
  maxAttempts: number;
  failureReason: string | null;
  lastPayload: PaymentPayload | null;
  isTakingLong: boolean;
  canRetry: boolean;
  onRetry: () => void;
  onReset: () => void;
}

/**
 * Displays distinct UI screens for Processing, Success, Failed, and Timeout states.
 * Automatically moves keyboard/screen-reader focus when transitioning states.
 */
export function StatusScreen({
  status,
  transactionId,
  attemptCount,
  maxAttempts,
  failureReason,
  lastPayload,
  isTakingLong,
  canRetry,
  onRetry,
  onReset,
}: StatusScreenProps) {
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    containerRef.current?.focus();
  }, [status, attemptCount]);

  const attemptsExhausted = attemptCount >= maxAttempts;

  return (
    <section
      ref={containerRef}
      tabIndex={-1}
      className={`status-screen status-${status}`}
      aria-live="polite"
      aria-label={`Payment status: ${status}`}
    >
      {status === 'processing' && (
        <div className="status-body">
          <div className="spinner" aria-hidden="true" />
          <h2 className="status-title">Processing Payment</h2>
          <p className="status-message">
            Communicating securely with the payment gateway...
          </p>
          <p className="attempt-pill">
            Attempt {attemptCount} of {maxAttempts}
          </p>
          {isTakingLong && (
            <p className="slow-notice">
              Taking a little longer than usual. Request will auto-cancel at 6
              seconds if no response arrives.
            </p>
          )}
          {transactionId && (
            <p className="status-tx-id">Transaction ID: {transactionId}</p>
          )}
        </div>
      )}

      {status === 'success' && (
        <div className="status-body">
          <div className="status-icon icon-success" aria-hidden="true">
            ✓
          </div>
          <h2 className="status-title">Payment Successful</h2>
          <p className="status-message">
            Your payment has been authorized and recorded.
          </p>

          {lastPayload && (
            <dl className="status-details">
              <div>
                <dt>Amount Paid</dt>
                <dd>
                  {formatCurrency(lastPayload.amount, lastPayload.currency)}
                </dd>
              </div>
              <div>
                <dt>Card Used</dt>
                <dd>
                  {getCardBrandLabel(lastPayload.cardType)} ••••{' '}
                  {getLast4Digits(lastPayload.cardNumber)}
                </dd>
              </div>
              <div>
                <dt>Transaction ID</dt>
                <dd className="mono">{transactionId}</dd>
              </div>
              <div>
                <dt>Attempt</dt>
                <dd>
                  {attemptCount} of {maxAttempts}
                </dd>
              </div>
            </dl>
          )}

          <div className="status-actions">
            <button type="button" className="btn-primary" onClick={onReset}>
              Make Another Payment
            </button>
          </div>
        </div>
      )}

      {(status === 'failed' || status === 'timeout') && (
        <div className="status-body">
          <div
            className={`status-icon ${
              status === 'timeout' ? 'icon-timeout' : 'icon-failed'
            }`}
            aria-hidden="true"
          >
            {status === 'timeout' ? '⏱' : '!'}
          </div>

          <h2 className="status-title">
            {status === 'timeout' ? 'Payment Timed Out' : 'Payment Failed'}
          </h2>

          <p className="status-message">
            {failureReason ||
              'The payment could not be completed. Please try again.'}
          </p>

          <p className="attempt-pill">
            Attempt {attemptCount} of {maxAttempts}
          </p>

          {transactionId && (
            <p className="status-tx-id">Transaction ID: {transactionId}</p>
          )}

          {attemptsExhausted && (
            <div className="final-failure-banner" role="alert">
              Maximum retry attempts ({maxAttempts} of {maxAttempts}) reached.
              Please start a new payment transaction.
            </div>
          )}

          <div className="status-actions">
            <button
              type="button"
              className="btn-primary"
              disabled={!canRetry}
              onClick={onRetry}
            >
              {canRetry
                ? `Retry Payment (Attempt ${attemptCount + 1} of ${maxAttempts})`
                : 'Retry Limit Reached'}
            </button>

            <button type="button" className="btn-secondary" onClick={onReset}>
              Start New Payment
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
