import { useEffect, useRef } from 'react';
import type { Transaction } from '../types/payment';
import { getCardBrandLabel } from '../utils/cardUtils';
import { formatCurrency, formatTimestamp } from '../utils/formatters';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

/**
 * Accessible detail modal for inspecting a past transaction.
 * Moves focus inside on open and closes on Escape key.
 */
export function TransactionDetailModal({
  transaction,
  onClose,
}: TransactionDetailModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!transaction) {
      return;
    }

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transaction, onClose]);

  if (!transaction) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-detail-title"
      onClick={onClose}
    >
      <div
        className="modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3 id="tx-detail-title">Transaction Details</h3>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close transaction details"
          >
            ✕
          </button>
        </div>

        <dl className="modal-details">
          <div>
            <dt>Transaction ID</dt>
            <dd className="mono">{transaction.id}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`status-pill pill-${transaction.status}`}>
                {transaction.status.toUpperCase()}
              </span>
            </dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>{formatCurrency(transaction.amount, transaction.currency)}</dd>
          </div>
          <div>
            <dt>Cardholder</dt>
            <dd>{transaction.cardholderName}</dd>
          </div>
          <div>
            <dt>Card</dt>
            <dd>
              {getCardBrandLabel(transaction.cardType)} ••••{' '}
              {transaction.cardLast4}
            </dd>
          </div>
          <div>
            <dt>Attempts</dt>
            <dd>{transaction.attempts} of 3</dd>
          </div>
          <div>
            <dt>Timestamp</dt>
            <dd>{formatTimestamp(transaction.timestamp)}</dd>
          </div>
          {transaction.failureReason && (
            <div>
              <dt>Failure Reason</dt>
              <dd className="detail-error">{transaction.failureReason}</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
