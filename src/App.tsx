import { useRef } from 'react';
import './App.css';
import { CardPreview } from './components/CardPreview';
import { PaymentForm } from './components/PaymentForm';
import { StatusScreen } from './components/StatusScreen';
import { TransactionHistory } from './components/TransactionHistory';
import { usePaymentFlow } from './hooks/usePaymentFlow';
import { usePaymentForm } from './hooks/usePaymentForm';
import { usePaymentStore } from './store/usePaymentStore';

function App() {
  const form = usePaymentForm();
  const flow = usePaymentFlow();
  const transactions = usePaymentStore((state) => state.transactions);

  const firstInputRef = useRef<HTMLInputElement | null>(null);

  function handleReset() {
    flow.resetPayment();
    form.resetForm();
    window.requestAnimationFrame(() => firstInputRef.current?.focus());
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Payment Gateway</h1>
        <p>Simulated checkout with real-time validation and retry handling</p>
      </header>

      <main className="main-grid">
        <section className="payment-panel" aria-label="Payment checkout">
          <CardPreview
            cardholderName={form.values.cardholderName}
            cardNumber={form.values.cardNumber}
            expiry={form.values.expiry}
            cardType={form.cardType}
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
              onCurrencyChange={form.setCurrency}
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
              canRetry={flow.canRetry}
              onRetry={flow.retryPayment}
              onReset={handleReset}
            />
          )}
        </section>

        <TransactionHistory transactions={transactions} />
      </main>
    </div>
  );
}

export default App;
