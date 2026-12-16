import { useRef, useState } from 'react';
import type { Transaction } from '../types/payment';
import { getCardBrandLabel } from '../utils/cardUtils';
import { formatCurrency, formatTimestamp } from '../utils/formatters';

interface TransactionHistoryProps {
  transactions: Transaction[];
}

/**
 * Displays persisted transaction history and an inline details panel on click.
 */
export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const selectedTx = transactions.find((tx) => tx.id === selectedId) ?? null;

  function handleSelect(id: string) {
    setSelectedId(id);
    window.requestAnimationFrame(() => detailRef.current?.focus());
  }

  return (
    <aside className="history-panel" aria-label="Transaction history">
      <div className="history-header">
        <h2>Transaction History</h2>
        <span className="count-badge">{transactions.length}</span>
      </div>

      {selectedTx && (
        <div
          ref={detailRef}
          tabIndex={-1}
          className="tx-detail-box"
          aria-label="Selected transaction details"
        >
          <div className="tx-detail-header">
            <h3>Transaction Details</h3>
            <button
              type="button"
              className="btn-link"
              onClick={() => setSelectedId(null)}
            >
              Close
            </button>
          </div>
          <dl className="detail-list">
            <div>
              <dt>ID</dt>
              <dd className="mono">{selectedTx.id}</dd>
            </div>
            <div>
              <dt>Amount</dt>
              <dd>{formatCurrency(selectedTx.amount, selectedTx.currency)}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{selectedTx.status.toUpperCase()}</dd>
            </div>
            <div>
              <dt>Cardholder</dt>
              <dd>{selectedTx.cardholderName}</dd>
            </div>
            <div>
              <dt>Card</dt>
              <dd>
                {getCardBrandLabel(selectedTx.cardType)} ••••{' '}
                {selectedTx.cardLast4}
              </dd>
            </div>
            <div>
              <dt>Attempts</dt>
              <dd>{selectedTx.attempts} of 3</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{formatTimestamp(selectedTx.timestamp)}</dd>
            </div>
            {selectedTx.failureReason && (
              <div>
                <dt>Reason</dt>
                <dd>{selectedTx.failureReason}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {transactions.length === 0 ? (
        <p className="history-empty">
          No transactions yet. Submit a payment to see it here.
        </p>
      ) : (
        <ul className="history-list">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                className={`history-item ${selectedId === tx.id ? 'is-selected' : ''}`}
                onClick={() => handleSelect(tx.id)}
              >
                <div className="history-row">
                  <strong>{formatCurrency(tx.amount, tx.currency)}</strong>
                  <span className={`status-pill pill-${tx.status}`}>
                    {tx.status}
                  </span>
                </div>
                <div className="history-row history-sub">
                  <span className="mono">{tx.id.slice(0, 8)}...</span>
                  <span>{formatTimestamp(tx.timestamp)}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
