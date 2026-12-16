import { create } from 'zustand';
import { loadTransactions, saveTransactions } from '../services/storage';
import type {
  PaymentPayload,
  PaymentStatus,
  Transaction,
} from '../types/payment';

export const MAX_ATTEMPTS = 3;

interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  attemptCount: number;
  maxAttempts: number;
  failureReason: string | null;
  lastPayload: PaymentPayload | null;
  transactions: Transaction[];

  startAttempt: (payload: PaymentPayload) => void;
  markSuccess: () => void;
  markFailed: (reason: string) => void;
  markTimeout: (reason: string) => void;
  resetPayment: () => void;
}

/**
 * Updates an existing transaction (same ID on retry) or inserts a new one at the top.
 */
function upsertTransaction(
  list: Transaction[],
  entry: Transaction,
): Transaction[] {
  const exists = list.some((tx) => tx.id === entry.id);
  if (!exists) return [entry, ...list];
  return list.map((tx) => (tx.id === entry.id ? entry : tx));
}

function updateOutcome(
  list: Transaction[],
  id: string | null,
  status: Exclude<PaymentStatus, 'idle'>,
  failureReason?: string,
): Transaction[] {
  if (!id) return list;

  const updated = list.map((tx) =>
    tx.id === id
      ? { ...tx, status, failureReason, timestamp: new Date().toISOString() }
      : tx,
  );
  saveTransactions(updated);
  return updated;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  status: 'idle',
  currentTransactionId: null,
  attemptCount: 0,
  maxAttempts: MAX_ATTEMPTS,
  failureReason: null,
  lastPayload: null,
  transactions: loadTransactions(),

  startAttempt: (payload) =>
    set((state) => {
      const entry: Transaction = {
        id: payload.transactionId,
        cardholderName: payload.cardholderName,
        cardLast4: payload.cardNumber.slice(-4),
        cardType: payload.cardType,
        amount: payload.amount,
        currency: payload.currency,
        status: 'processing',
        attempts: payload.attempt,
        timestamp: new Date().toISOString(),
      };

      const transactions = upsertTransaction(state.transactions, entry);
      saveTransactions(transactions);

      return {
        status: 'processing',
        currentTransactionId: payload.transactionId,
        attemptCount: payload.attempt,
        failureReason: null,
        lastPayload: payload,
        transactions,
      };
    }),

  markSuccess: () =>
    set((state) => ({
      status: 'success',
      failureReason: null,
      transactions: updateOutcome(
        state.transactions,
        state.currentTransactionId,
        'success',
      ),
    })),

  markFailed: (reason) =>
    set((state) => ({
      status: 'failed',
      failureReason: reason,
      transactions: updateOutcome(
        state.transactions,
        state.currentTransactionId,
        'failed',
        reason,
      ),
    })),

  markTimeout: (reason) =>
    set((state) => ({
      status: 'timeout',
      failureReason: reason,
      transactions: updateOutcome(
        state.transactions,
        state.currentTransactionId,
        'timeout',
        reason,
      ),
    })),

  resetPayment: () =>
    set({
      status: 'idle',
      currentTransactionId: null,
      attemptCount: 0,
      failureReason: null,
      lastPayload: null,
    }),
}));
