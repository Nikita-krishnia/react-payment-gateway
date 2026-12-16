import { create } from 'zustand';
import { loadTransactions, saveTransactions } from '../services/storage';
import type {
  PaymentPayload,
  PaymentStatus,
  Transaction,
} from '../types/payment';
import { getLast4Digits } from '../utils/cardUtils';

export const MAX_PAYMENT_ATTEMPTS = 3;

interface PaymentState {
  status: PaymentStatus;
  currentTransactionId: string | null;
  attemptCount: number;
  maxAttempts: number;
  failureReason: string | null;
  lastPayload: PaymentPayload | null;
  transactions: Transaction[];
  selectedTransactionId: string | null;

  startAttempt: (payload: PaymentPayload) => void;
  markSuccess: () => void;
  markFailed: (reason: string) => void;
  markTimeout: (reason: string) => void;
  resetPayment: () => void;
  selectTransaction: (id: string | null) => void;
  clearHistory: () => void;
}

/**
 * Inserts a new transaction at the top or updates an existing one in place
 * so retries with the same transactionId never create duplicate history entries.
 */
function upsertTransaction(
  transactions: Transaction[],
  updated: Transaction,
): Transaction[] {
  const existingIndex = transactions.findIndex((tx) => tx.id === updated.id);
  if (existingIndex === -1) {
    return [updated, ...transactions];
  }

  return transactions.map((tx, index) =>
    index === existingIndex ? updated : tx,
  );
}

/**
 * Updates a transaction's outcome fields by ID and saves to localStorage.
 */
function updateTransactionOutcome(
  transactions: Transaction[],
  transactionId: string | null,
  status: Exclude<PaymentStatus, 'idle'>,
  failureReason?: string,
): Transaction[] {
  if (!transactionId) {
    return transactions;
  }

  const next = transactions.map((tx) =>
    tx.id === transactionId
      ? {
          ...tx,
          status,
          failureReason,
          timestamp: new Date().toISOString(),
        }
      : tx,
  );

  saveTransactions(next);
  return next;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  status: 'idle',
  currentTransactionId: null,
  attemptCount: 0,
  maxAttempts: MAX_PAYMENT_ATTEMPTS,
  failureReason: null,
  lastPayload: null,
  transactions: loadTransactions(),
  selectedTransactionId: null,

  startAttempt: (payload) =>
    set((state) => {
      const nextTransaction: Transaction = {
        id: payload.transactionId,
        cardholderName: payload.cardholderName,
        cardLast4: getLast4Digits(payload.cardNumber),
        cardType: payload.cardType,
        amount: payload.amount,
        currency: payload.currency,
        status: 'processing',
        attempts: payload.attempt,
        timestamp: new Date().toISOString(),
      };

      const nextTransactions = upsertTransaction(
        state.transactions,
        nextTransaction,
      );
      saveTransactions(nextTransactions);

      return {
        status: 'processing',
        currentTransactionId: payload.transactionId,
        attemptCount: payload.attempt,
        failureReason: null,
        lastPayload: payload,
        transactions: nextTransactions,
      };
    }),

  markSuccess: () =>
    set((state) => ({
      status: 'success',
      failureReason: null,
      transactions: updateTransactionOutcome(
        state.transactions,
        state.currentTransactionId,
        'success',
      ),
    })),

  markFailed: (reason) =>
    set((state) => ({
      status: 'failed',
      failureReason: reason,
      transactions: updateTransactionOutcome(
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
      transactions: updateTransactionOutcome(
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

  selectTransaction: (id) => set({ selectedTransactionId: id }),

  clearHistory: () => {
    saveTransactions([]);
    set({ transactions: [], selectedTransactionId: null });
  },
}));
