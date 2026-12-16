import type { Transaction } from '../types/payment';

const HISTORY_STORAGE_KEY = 'dscribe_payment_history_v1';

/**
 * Loads saved transactions from localStorage safely.
 * Any transaction interrupted mid-flight by a page refresh is marked as failed.
 */
export function loadTransactions(): Transaction[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map((item) => {
      const tx = item as Transaction;
      if (tx.status === 'processing') {
        return {
          ...tx,
          status: 'failed',
          failureReason: 'Payment session was interrupted before completion.',
        };
      }
      return tx;
    });
  } catch {
    // Return empty history if storage is blocked or contains invalid JSON
    return [];
  }
}

/**
 * Persists transaction history to localStorage safely.
 */
export function saveTransactions(transactions: Transaction[]): void {
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(transactions),
    );
  } catch {
    // Ignore quota/storage errors so the payment UI keeps working
  }
}

