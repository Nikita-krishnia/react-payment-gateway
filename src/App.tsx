import { useRef } from 'react';
import './App.css';
import { CardPreview } from './components/CardPreview';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { TransactionHistory } from './components/TransactionHistory';
import { usePaymentFlow } from './hooks/usePaymentFlow';
import { usePaymentForm } from './hooks/usePaymentForm';
import { usePaymentStore } from './store/usePaymentStore';

function App() {
  const form = usePaymentForm();
  const flow = usePaymentFlow();

  const transactions = usePaymentStore((state) => state.transactions);
  const selectedTransactionId = usePaymentStore(
    (state) => state.selectedTransactionId,
  );
  const selectTransaction = usePaymentStore((state) => state.selectTransaction);
  const clearHistory = usePaymentStore((state) => state.clearHistory);

  const firstInputRef = useRef<HTMLInputElement | null>(null);
  const lastHistoryTriggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedTransaction =
    transactions.find((tx) => tx.id === selectedTransactionId) ?? null;

  function handleResetToForm() {
    flow.resetPayment();
    form.resetForm();

    // Wait for form to render before moving focus back to the first input
    window.requestAnimationFrame(() => {
      firstInputRef.current?.focus();
    });
  }

  function handleSelectTransaction(
    id: string,
    triggerElement: HTMLButtonElement,
  ) {
    lastHistoryTriggerRef.current = triggerElement;
    selectTransaction(id);
  }

  function handleCloseModal() {
    selectTransaction(null);
    window.requestAnimationFrame(() => {
      lastHistoryTriggerRef.current?.focus();
    });
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">SecurePay Gateway</h1>
          <p className="app-subtitle">
            Simulated card checkout with real-time validation, timeouts, and
            idempotent retries
          </p>
        </div>
        <span className="security-pill">256-bit Mock Checkout</span>
      </header>

      <main className="main-grid">
        <section className="payment-panel" aria-label="Payment checkout">
          <CardPreview
            cardholderName={form.values.cardholderName}
            cardNumber={form.values.cardNumber}
            expiry={form.values.expiry}
            cardType={form.cardType}
            amount={form.values.amount}
            currency={form.values.currency}
          />

          {flow.status === 'idle' ? (
            <PaymentForm
              values={form.values}
              cardType={form.cardType}
              errors={form.errors}
              isValid={form.isValid}
              isProcessing={false}
              firstInputRef={firstInputRef}
              onFieldChange={form.updateField}
              onCurrencyChange={form.handleCurrencyChange}
              onFieldBlur={form.handleBlur}
              onSubmit={() => flow.submitPayment(form.values)}
            />
          ) : (
            <StatusScreen
              status={flow.status}
              transactionId={flow.currentTransactionId}
              attemptCount={flow.attemptCount}
              maxAttempts={flow.maxAttempts}
              failureReason={flow.failureReason}
              lastPayload={flow.lastPayload}
              isTakingLong={flow.isTakingLong}
              canRetry={flow.canRetry}
              onRetry={flow.retryPayment}
              onReset={handleResetToForm}
            />
          )}
        </section>

        <TransactionHistory
          transactions={transactions}
          onSelectTransaction={handleSelectTransaction}
          onClearHistory={clearHistory}
        />
      </main>

      <TransactionDetailModal
        transaction={selectedTransaction}
        onClose={handleCloseModal}
      />
    </div>
  );
}

export default App;
