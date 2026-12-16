import type { Transaction } from '../types/payment';
import {
  formatCurrency,
  formatTimestamp,
  shortenTransactionId,
} from '../utils/formatters';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onSelectTransaction: (id: string, triggerElement: HTMLButtonElement) => void;
  onClearHistory: () => void;
}

const STATUS_LABELS: Record<Transaction['status'], string> = {
  processing: 'Processing',
  success: 'Success',
  failed: 'Failed',
  timeout: 'Timeout',
};

/**
 * Displays persistent transaction history from localStorage.
 * Clicking any row opens its full details.
 */
export function TransactionHistory({
  transactions,
  onSelectTransaction,
  onClearHistory,
}: TransactionHistoryProps) {
  return (
    <aside className="history-panel" aria-label="Transaction history">
      <div className="history-header">
        <div className="history-title-group">
          <h2 className="section-heading">Transaction History</h2>
          <span className="history-count">{transactions.length}</span>
        </div>

        {transactions.length > 0 && (
          <button
            type="button"
            className="btn-link"
            onClick={onClearHistory}
          >
            Clear
          </button>
        )}
      </div>

      {transactions.length === 0 ? (
        <div className="history-empty">
          <p>No transactions yet.</p>
          <span>Submitted payments will appear here and persist on reload.</span>
        </div>
      ) : (
        <ul className="history-list">
          {transactions.map((tx) => (
            <li key={tx.id}>
              <button
                type="button"
                className="history-item"
                onClick={(event) =>
                  onSelectTransaction(tx.id, event.currentTarget)
                }
              >
                <div className="history-item-top">
                  <span className="history-amount">
                    {formatCurrency(tx.amount, tx.currency)}
                  </span>
                  <span className={`status-pill pill-${tx.status}`}>
                    {STATUS_LABELS[tx.status]}
                  </span>
                </div>

                <div className="history-item-bottom">
                  <span className="mono history-id" title={tx.id}>
                    {shortenTransactionId(tx.id)}
                  </span>
                  <span className="history-time">
                    {formatTimestamp(tx.timestamp)}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
