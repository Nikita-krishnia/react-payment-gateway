import { useEffect, useRef } from 'react';
import type { PaymentPayload, PaymentStatus } from '../types/payment';
import { getCardBrandLabel } from '../utils/cardUtils';
import { formatCurrency } from '../utils/formatters';

interface StatusScreenProps {
  status: Exclude<PaymentStatus, 'idle'>;
  transactionId: string | null;
  attemptCount: number;
  maxAttempts: number;
  failureReason: string | null;
  lastPayload: PaymentPayload | null;
  canRetry: boolean;
  onRetry: () => void;
  onReset: () => void;
}

/**
 * Renders distinct screens for Processing, Success, Failed, and Timeout states.
 * Moves keyboard focus to the container whenever the state changes.
 */
export function StatusScreen({
  status,
  transactionId,
  attemptCount,
  maxAttempts,
  failureReason,
  lastPayload,
  canRetry,
  onRetry,
  onReset,
}: StatusScreenProps) {
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    containerRef.current?.focus();
  }, [status, attemptCount]);

  if (status === 'processing') {
    return (
      <section
        ref={containerRef}
        tabIndex={-1}
        className="status-screen status-processing"
        aria-live="polite"
      >
        <div className="spinner" aria-hidden="true" />
        <h2>Processing Payment...</h2>
        <p>Attempt {attemptCount} of {maxAttempts}</p>
        <p className="tx-id">Transaction ID: {transactionId}</p>
      </section>
    );
  }

  if (status === 'success') {
    return (
      <section
        ref={containerRef}
        tabIndex={-1}
        className="status-screen status-success"
        aria-live="polite"
      >
        <h2>Payment Successful</h2>
        <p>Your transaction has been completed.</p>
        {lastPayload && (
          <dl className="detail-list">
            <div>
              <dt>Amount</dt>
              <dd>{formatCurrency(lastPayload.amount, lastPayload.currency)}</dd>
            </div>
            <div>
              <dt>Card</dt>
              <dd>
                {getCardBrandLabel(lastPayload.cardType)} ••••{' '}
                {lastPayload.cardNumber.slice(-4)}
              </dd>
            </div>
            <div>
              <dt>Transaction ID</dt>
              <dd className="mono">{transactionId}</dd>
            </div>
          </dl>
        )}
        <button type="button" className="btn-primary" onClick={onReset}>
          Make Another Payment
        </button>
      </section>
    );
  }

  const attemptsExhausted = attemptCount >= maxAttempts;

  return (
    <section
      ref={containerRef}
      tabIndex={-1}
      className={`status-screen status-${status}`}
      aria-live="polite"
    >
      <h2>{status === 'timeout' ? 'Payment Timed Out' : 'Payment Failed'}</h2>
      <p>{failureReason || 'The payment could not be completed.'}</p>
      <p className="attempt-badge">Attempt {attemptCount} of {maxAttempts}</p>
      <p className="tx-id">Transaction ID: {transactionId}</p>

      {attemptsExhausted && (
        <p className="final-failure" role="alert">
          Maximum retry attempts reached ({maxAttempts} of {maxAttempts}). Please
          start a new payment.
        </p>
      )}

      <div className="status-actions">
        <button
          type="button"
          className="btn-primary"
          disabled={!canRetry}
          onClick={onRetry}
        >
          Retry Payment
        </button>
        <button type="button" className="btn-secondary" onClick={onReset}>
          Start New Payment
        </button>
      </div>
    </section>
  );
}
